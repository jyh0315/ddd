// =====================================================================
//  먹이사슬 — 소리
//  인터넷 없이 브라우저에서 직접 만드는 배경음악 + 효과음.
//  bgm 폴더에 mp3를 넣으면 그 단계에서는 mp3가 대신 나옵니다 (index.html의 BGM_FILES 참고).
// =====================================================================
window.Sound = (() => {
  let ctx, master, music, sfx, revSend, sched, files = {}, fileNow = null, moodNow = 'silent';
  let level = 0.8, muted = false;
  const L = {};            // 악기별 볼륨
  const BPM = 90, S16 = 60 / BPM / 4;
  let step = 0, nextAt = 0;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // 가단조 화성단음계: Am  F  Dm  E
  const CH = [
    { root: 45, tones: [57, 60, 64, 69] },
    { root: 41, tones: [57, 60, 65, 69] },
    { root: 38, tones: [57, 62, 65, 69] },
    { root: 40, tones: [56, 59, 64, 68] },
  ];
  const ARP = [3, null, 1, 2, null, 1, 0, null, 3, null, 1, 2, null, 2, 1, null];
  const MOODS = {
    silent:      {},
    drone:       { drone: .4 },
    theme:       { pad: .5, pluck: 1, bass: 1, tick: .55 },
    brief:       { pad: .55, pluck: .45, bass: .55 },
    investigate: { pad: .4, pluck: 1, bass: 1, tick: .7 },
    discuss:     { pad: .55, pluck: .4, bass: 1, drive: 1, tick: .75 },
    vote:        { pad: .35, heart: 1, tick: 1 },
    ending:      { pad: .85 },
    reset:       { pad: .25 },
  };
  const LAYERS = ['pad', 'pluck', 'bass', 'drive', 'tick', 'heart', 'drone'];

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = level;
    master.connect(comp).connect(ctx.destination);
    music = ctx.createGain(); music.connect(master);
    sfx = ctx.createGain(); sfx.connect(master);
    // 잔향
    const rev = ctx.createConvolver(), len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir; revSend = ctx.createGain(); revSend.gain.value = .32; revSend.connect(rev).connect(master);
    music.connect(revSend); sfx.connect(revSend);
    for (const k of LAYERS) { L[k] = ctx.createGain(); L[k].gain.value = 0; L[k].connect(music); }
    // 지속음(드론)
    const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 220; dl.Q.value = 4;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 90; lfo.connect(lg).connect(dl.frequency); lfo.start();
    for (const [m, det] of [[33, -7], [33, 7], [45, 0], [40, 3]]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det;
      const g = ctx.createGain(); g.gain.value = m === 40 ? .12 : .25; o.connect(g).connect(dl); o.start();
    }
    dl.connect(L.drone);
    nextAt = ctx.currentTime + .1;
    sched = setInterval(schedule, 25);
  }

  const noiseBuf = () => {
    if (noiseBuf.b) return noiseBuf.b;
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (noiseBuf.b = b);
  };
  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // ---------------- 악기
  function pluck(m, t, vol, out) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + .35);
    const g = ctx.createGain(); env(g, t, .004, vol, .9);
    for (const [type, det, v] of [['triangle', 0, 1], ['square', 7, .18]]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(m); o.detune.value = det;
      const og = ctx.createGain(); og.gain.value = v; o.connect(og).connect(f); o.start(t); o.stop(t + 1);
    }
    f.connect(g).connect(out);
  }
  function bass(m, t, dur, vol, out) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
    const g = ctx.createGain(); env(g, t, .01, vol, dur);
    for (const [type, mm] of [['triangle', m], ['sine', m - 12]]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(mm); o.connect(f); o.start(t); o.stop(t + dur + .05);
    }
    f.connect(g).connect(out);
  }
  function pad(tones, t, dur, out) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 850; f.Q.value = .4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + 1.1);
    g.gain.setValueAtTime(.09, t + dur - .6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .9);
    for (const m of tones) for (const det of [-6, 6]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m - 12); o.detune.value = det;
      o.connect(f); o.start(t); o.stop(t + dur + 1);
    }
    f.connect(g).connect(out);
  }
  function tick(t, vol, out, hp = 5200) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf();
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = ctx.createGain(); env(g, t, .001, vol, .05);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5, .06);
  }
  function thump(t, vol, out, f0 = 110, f1 = 42, dur = .4) {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + .16);
    const g = ctx.createGain(); env(g, t, .004, vol, dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  }

  // ---------------- 순서기
  function schedule() {
    while (nextAt < ctx.currentTime + .15) {
      const t = nextAt, s = step % 16, bar = Math.floor(step / 16) % 4, ch = CH[bar], M = MOODS[moodNow] || {};
      if (M.pad && s === 0) pad(ch.tones, t, S16 * 16, L.pad);
      if (M.pluck && ARP[s] !== null) pluck(ch.tones[ARP[s]] + 12, t, .22, L.pluck);
      if (M.bass && !M.drive && (s === 0 || s === 8 || s === 14)) bass(s === 14 ? ch.root + 7 : ch.root, t, S16 * (s === 14 ? 2 : 6), .5, L.bass);
      if (M.drive && s % 2 === 0) bass(s % 8 === 4 ? ch.root + 12 : ch.root, t, S16 * 1.6, .42, L.drive);
      if (M.tick && (M.drive ? s % 2 === 0 : s % 4 === 0)) tick(t, s === 0 ? .32 : .16, L.tick);
      if (M.heart && s % 4 === 0) { thump(t, .9, L.heart); thump(t + .2, .5, L.heart, 90, 40, .3); }
      nextAt += S16; step++;
    }
  }

  // ---------------- mp3 바꿔 끼우기
  function registerFiles(map) {
    for (const [mood, path] of Object.entries(map || {})) {
      const a = new Audio(); a.loop = true; a.preload = 'auto';
      a.addEventListener('canplaythrough', () => { files[mood] = a; if (mood === moodNow) setMood(mood, true); }, { once: true });
      a.src = path;
    }
  }
  function fadeEl(a, to, ms, done) {
    const from = a.volume, t0 = performance.now();
    const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k < 1) requestAnimationFrame(f); else done && done(); };
    f();
  }

  function setMood(m, force) {
    if (!ctx) return;
    if (m === moodNow && !force) return;
    moodNow = m;
    const t = ctx.currentTime, file = files[m];
    if (fileNow && fileNow !== file) { const old = fileNow; fadeEl(old, 0, 900, () => old.pause()); fileNow = null; }
    if (file) {
      music.gain.setTargetAtTime(0, t, .3);
      if (fileNow !== file) { file.currentTime = 0; file.volume = 0; file.play().catch(() => {}); fileNow = file; }
      fadeEl(file, muted ? 0 : level, 1200);
      return;
    }
    music.gain.setTargetAtTime(1, t, .3);
    const M = MOODS[m] || {};
    for (const k of LAYERS) L[k].gain.setTargetAtTime(M[k] || 0, t, .6);
  }

  // ---------------- 효과음
  const fx = {
    type() { if (!ctx) return; const t = ctx.currentTime; tick(t, .16 + Math.random() * .08, sfx, 1800 + Math.random() * 1600); thump(t, .08, sfx, 300, 120, .05); },
    boom() { if (!ctx) return; const t = ctx.currentTime + .02; thump(t, 1, sfx, 70, 28, 2.2);
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1600, t); f.frequency.exponentialRampToValueAtTime(80, t + 1.4);
      const g = ctx.createGain(); env(g, t, .005, .5, 1.6); s.connect(f).connect(g).connect(sfx); s.start(t); },
    hit() { if (!ctx) return; const t = ctx.currentTime + .01; thump(t, .9, sfx, 160, 45, .9);
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7;
      const g = ctx.createGain(); env(g, t, .002, .35, .35); s.connect(f).connect(g).connect(sfx); s.start(t); },
    chime() { if (!ctx) return; const t = ctx.currentTime;
      [[76, 0], [83, .22]].forEach(([m, d]) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m); const g = ctx.createGain(); env(g, t + d, .01, .28, 1.8); o.connect(g).connect(sfx); o.start(t + d); o.stop(t + d + 2); }); },
    sec() { if (!ctx) return; tick(ctx.currentTime, .3, sfx, 3200); },
    // 범인 공개용
    clunk() { if (!ctx) return; const t = ctx.currentTime; thump(t, .7, sfx, 180, 60, .25); tick(t, .5, sfx, 900);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 120; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; const g = ctx.createGain(); env(g, t, .01, .06, .5); o.connect(f).connect(g).connect(sfx); o.start(t); o.stop(t + .6); },
    heart(vol = 1) { if (!ctx) return; const t = ctx.currentTime; thump(t, vol, sfx, 95, 38, .35); thump(t + .17, vol * .55, sfx, 80, 36, .3); },
    blip(hi) { if (!ctx) return; const t = ctx.currentTime; const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hi ? 1320 : 880; const g = ctx.createGain(); env(g, t, .002, .16, .12); o.connect(g).connect(sfx); o.start(t); o.stop(t + .15); },
    riser(dur) { if (!ctx) return; const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 6;
      f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(5000, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + dur); g.gain.setValueAtTime(0.0001, t + dur + .01);
      s.connect(f).connect(g).connect(sfx); s.start(t); s.stop(t + dur + .05);
      for (const [m, det] of [[45, 0], [46, 0], [57, 8]]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.setValueAtTime(det, t); o.detune.linearRampToValueAtTime(det + 120, t + dur);
        const lf = ctx.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.setValueAtTime(200, t); lf.frequency.exponentialRampToValueAtTime(2400, t + dur);
        const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(.07, t + dur); og.gain.setValueAtTime(0.0001, t + dur + .01);
        o.connect(lf).connect(og).connect(sfx); o.start(t); o.stop(t + dur + .05); } },
    stinger() { if (!ctx) return; const t = ctx.currentTime + .01; fx.boom();
      for (const m of [33, 45, 46, 52, 58, 63]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(300, t + 4);
        const g = ctx.createGain(); env(g, t, .01, .07, 5); o.connect(f).connect(g).connect(sfx); o.start(t); o.stop(t + 5.1); } },
    bell() { if (!ctx) return;
      for (let k = 0; k < 3; k++) { const t = ctx.currentTime + k * 1.1;
        for (const [r, v] of [[1, .4], [2.01, .22], [2.76, .16], [5.4, .07]]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 220 * r; const g = ctx.createGain(); env(g, t, .004, v, 3); o.connect(g).connect(sfx); o.start(t); o.stop(t + 3.1); } } },
  };

  function setLevel(v) { level = Math.max(0, Math.min(1, v)); if (master) master.gain.setTargetAtTime(muted ? 0 : level, ctx.currentTime, .05); if (fileNow) fileNow.volume = muted ? 0 : level; return level; }
  function toggleMute() { muted = !muted; setLevel(level); return muted; }

  return { init, setMood, registerFiles, setLevel, toggleMute, get level() { return level; }, get muted() { return muted; }, ...fx };
})();
