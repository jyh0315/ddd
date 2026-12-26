(function () {
'use strict';
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const C = window.CONFIG;
let FILM = null;   // 결말 재연 영상 재생 중
const OPEN = C.mode === 'open';   // 상시 오픈 모드
const OP = { i: 0, t: null, run: 0, arm: 0 };
document.body.classList.toggle('mode-open', OPEN);
document.body.classList.toggle('no-reveal', !C.allowReveal);
const inEnding = () => S.screen === 'open' || (S.screen === 'stage' && PH().key === 'ending');

// ---------------------------------------------------------------- 내용
const LAW = {
  h1: '약사법',
  h2: '제47조',
  body: '의약품 도매상은 다음 각 호의 어느 하나에 해당하는 특수한 관계에 있는 의료기관이나 약국에 직접 또는 다른 의약품 도매상을 통하여 의약품을 판매하여서는 아니 된다.',
  items: ['1. 의약품 도매상이 법인인 경우 해당 법인의 임원 및 그의 2촌 이내의 친족', '2. 의약품 도매상이 법인인 경우 해당 법인을 사실상 지배하고 있는 자'],
  mark: '사실상 지배하고 있는 자',
};
const PEOPLE = [
  { n: '최혜민', a: 28, r: '13병동 간호사', img: 'img/hyemin.jpg' },
  { n: '최민성', a: 38, r: '위클리메디컬 기자', img: 'img/minseong.jpg' },
  { n: '김득진', a: 62, r: '진 병원 원장', img: 'img/deukjin.jpg' },
  { n: '김가원', a: 30, r: '마취통증의학과 전문의, 원장의 막내딸', img: 'img/gawon.jpg' },
];
const CULPRIT = 0;   // 웹 공개본
const PUBLIC_TL = [
  ['오후 6:00', '담당 구역 점검 시작, CCTV 꺼짐. 최혜민은 13층 간호사실, 김가원은 14층 마취과, 김득진은 14층 원장실'],
  ['오후 6:30', '최혜민, 13층 휴게실에 잠깐 들름'],
  ['오후 6:55', '최민성, 병원 도착'],
  ['오후 7:00', '최혜민, 13층 격리병실에서 처음으로 시체 발견'],
  ['오후 7:01', '최민성, 비명 소리를 듣고 격리병실 도착'],
  ['오후 7:04', '김득진, 최혜민의 전화를 받고 격리병실 도착'],
  ['오후 7:06', '김가원, 웅성거리는 소리를 듣고 격리병실 도착'],
];
const TRUTH_TL = [];   // 웹 공개본에서는 정답을 뺐습니다
const RESET_LIST = [
  '32 사망 보고서를 파쇄기에 다시 반쯤 끼우기', '5 봉투 비워서 격리병실 제자리', '3 모형폰 화면 확인',
  '크롬북 Ctrl+Shift+R, 검은 화면으로', '17 스케줄러, 55 동의서 원위치', '33 손수건 원장실 서랍에',
  '휴게실과 원장실 기사 순서 정리', '캐릭터 시트 4장 회수 후 다시 배치', '투표지와 투표함 비우기', 'QR 카드가 제자리에 있는지',
];

// ---------------------------------------------------------------- 상태
const KEY = 'meogi-state-v1';
const S = { screen: 'standby', round: 1, idx: 0, endAt: 0, left: 0, paused: false, votes: [0, 0, 0, 0], endStep: 0, warned: [], timeUp: false, revealed: false };
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })();
const phasesOf = r => C.phases.filter(p => !(p.key === 'reset' && r >= C.rounds));
const PH = () => phasesOf(S.round)[S.idx];
const leftMs = () => S.paused ? S.left : S.endAt - Date.now();

if (C.sound !== false) Sound.registerFiles(window.BGM_FILES);
$('#bgsvg').innerHTML = window.CORRIDOR_SVG || '';

// ---------------------------------------------------------------- 사진 서버 (진행서버 프로그램으로 열었을 때만)
const SERVER = !OPEN && location.protocol.startsWith('http');   // 상시 오픈 모드에서는 사진 서버를 쓰지 않음
const NET = { url: '', st: SERVER ? 'wait' : 'file', photos: { 0: [], 1: [], 2: [], 3: [] }, sig: '' };
async function api(path, opt) { const r = await fetch(path, opt); if (!r.ok) throw new Error(r.status); return r.json(); }
// 노트북의 와이파이 주소를 받아 QR을 만든다. 와이파이/핫스팟을 나중에 켜도 몇 초 안에 QR이 뜬다.
async function netInfo() {
  if (!SERVER) return;
  const before = NET.st + NET.url;
  try {
    const j = await api('api/info');
    if (j.ips && j.ips.length) { NET.url = `http://${j.ips[0]}:${j.port}/up.html`; NET.st = 'ok'; }
    else { NET.url = ''; NET.st = 'nolan'; }
  } catch (e) { NET.st = 'wait'; }
  if (before !== NET.st + NET.url && S.screen === 'stage' && PH().key === 'investigate') { $('#panel').innerHTML = PANELS.investigate(); }
  setTimeout(netInfo, NET.st === 'ok' ? 15000 : 3000);
}
function pushSession() { if (SERVER && S.session) fetch('api/state', { method: 'POST', body: JSON.stringify({ session: S.session, round: S.round }) }).catch(() => {}); }
async function pullPhotos() {
  if (!SERVER || !S.session) return;
  try {
    const j = await api('api/photos?session=' + encodeURIComponent(S.session));
    const sig = JSON.stringify(j.photos);
    if (sig === NET.sig) return;
    NET.sig = sig; NET.photos = j.photos;
    onPhotos();
  } catch (e) {}
}
netInfo();
setInterval(() => { if (S.screen === 'stage' && ['investigate', 'discuss'].includes(PH().key)) pullPhotos(); }, 3000);
const photoCount = () => [0, 1, 2, 3].reduce((a, i) => a + (NET.photos[i] || []).length, 0);

function show(id) {
  ['standby', 'opening', 'stage', 'open', 'finale'].forEach(s => $('#' + s).classList.toggle('hidden', s !== id)); S.screen = id;
  if (id !== 'open') clearInterval(OP.t);
}

// ---------------------------------------------------------------- 대기 화면
function standby() {
  show('standby');
  if (OPEN) { S.revealed = false; $('#sb-round').textContent = '상시 오픈 · Enter를 누르면 시작합니다'; $('#sb-start').textContent = '시작'; }
  else $('#sb-round').textContent = S.round > 1 ? `${S.round}회차 시작 전` : `${C.rounds}회차 중 1회차 시작 전`;
  if (window._ctxStarted) Sound.setMood('reset');
  save();
}
function resumeLabel(st) {
  const p = phasesOf(st.round)[st.idx]; if (!p) return '';
  const l = Math.max(0, st.paused ? st.left : st.endAt - Date.now());
  return `이어서 진행: ${st.round}회차 ${p.name} (남은 시간 ${fmt(l)})`;
}
$('#sb-start').onclick = () => opening();
if (OPEN && saved && saved.screen === 'open') {
  const b = $('#sb-resume'); b.textContent = saved.revealed ? '이어서 열기 (정답 공개 화면)' : '이어서 열기'; b.classList.remove('hidden');
  b.onclick = () => { S.revealed = !!saved.revealed; startAudio(); enterOpen(); };
} else if (!OPEN && saved && saved.screen === 'stage' && phasesOf(saved.round)[saved.idx]) {
  const b = $('#sb-resume'); b.textContent = resumeLabel(saved); b.classList.remove('hidden');
  b.onclick = () => {
    Object.assign(S, saved); startAudio(); pushSession();
    if (!S.paused && S.endAt - Date.now() < 0 && C.autoAdvanceDelay >= 0) S.timeUp = true;
    enterStage(false);
  };
}
if (saved && saved.round) { S.round = saved.screen === 'finale' ? 1 : saved.round; }
if (OPEN && C.autoStart) {
  // 오프닝 없이 바로 안내 화면. 브라우저는 클릭 전에는 소리를 막으므로 첫 클릭/키 입력 때 음악을 켠다
  S.revealed = C.allowReveal && saved && saved.screen === 'open' ? !!saved.revealed : false;
  setTimeout(enterOpen, 0);   // 아래쪽 함수들이 다 준비된 뒤에
  const kick = () => { if (window._ctxStarted) return; startAudio(); if (S.screen === 'open') Sound.setMood(S.revealed ? 'ending' : 'investigate'); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, kick, { once: true, capture: true }));
} else standby();

function startAudio() { if (C.sound === false) return; Sound.init(); window._ctxStarted = true; }

// ---------------------------------------------------------------- 오프닝
let openingRun = 0;
async function opening() {
  startAudio();
  const run = ++openingRun;
  const alive = () => run === openingRun && S.screen === 'opening';
  S.idx = 0; S.votes = [0, 0, 0, 0]; S.endStep = 0;
  S.session = `r${S.round}-${Date.now().toString(36)}`; NET.sig = ''; NET.photos = { 0: [], 1: [], 2: [], 3: [] }; pushSession();
  show('opening'); $('#opening').classList.remove('lift'); save();
  Sound.setMood('drone');
  const law = $('#law'); law.className = 'law'; law.innerHTML = '';
  $('#t-chars').innerHTML = ''; $('#t-sub').classList.remove('on');
  const chars = [];
  const para = (cls, text) => {
    const p = document.createElement(cls === 'h1' || cls === 'h2' ? 'div' : 'p'); p.className = cls;
    const mi = text.indexOf(LAW.mark);
    [...text].forEach((ch, i) => {
      let host = p;
      if (mi >= 0 && i >= mi && i < mi + LAW.mark.length) {
        host = p.querySelector('.mark') || p.appendChild(Object.assign(document.createElement('span'), { className: 'mark' }));
      }
      const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; host.appendChild(s); chars.push(s);
    });
    chars.push('pause');
    law.appendChild(p);
  };
  para('h1', LAW.h1); para('h2', LAW.h2); para('', LAW.body); LAW.items.forEach(t => para('item', t));
  const cur = document.createElement('span'); cur.className = 'cur';
  await sleep(1600); if (!alive()) return;
  for (const s of chars) {
    if (!alive()) return;
    if (s === 'pause') { await sleep(650); continue; }
    s.classList.add('on'); s.after(cur);
    if (s.textContent.trim()) Sound.type();
    await sleep(/[.,]/.test(s.textContent) ? 380 : 52);
  }
  await sleep(900); if (!alive()) return;
  law.querySelector('.mark').classList.add('on'); Sound.boom();
  await sleep(2800); if (!alive()) return;
  cur.remove(); law.classList.add('out');
  await sleep(1500); if (!alive()) return;
  Sound.setMood('theme');                // 여기서 음악 시작
  $('#opening').classList.add('lift');
  await sleep(1400); if (!alive()) return;
  const tc = $('#t-chars');
  for (const ch of '먹이사슬') { const s = document.createElement('span'); s.textContent = ch; tc.appendChild(s); }
  for (const s of tc.children) { if (!alive()) return; s.classList.add('on'); Sound.hit(); await sleep(560); }
  $('#t-sub').classList.add('on');
  await sleep(5200); if (!alive()) return;
  afterOpening();
}
function skipOpening() { if (S.screen !== 'opening') return; openingRun++; Sound.setMood('theme'); afterOpening(); }
function afterOpening() { OPEN ? enterOpen() : startPhase(0); }

// ---------------------------------------------------------------- 상시 오픈 화면
const OPEN_RULES = [
  ['이동', '시간 제한은 없습니다. 두 방을 자유롭게 오가며 조사하세요.'],
  ['증거', '보고 나서 꼭 제자리에 두세요. 다음 사람도 봐야 합니다.'],
  ['크롬북', '이찬호 진료실 책상 위에 있습니다.'],
  ['증언', '증언 QR 코드를 휴대폰 카메라로 찍으면 들을 수 있습니다.'],
  ['답안', '추리가 끝나면 폼으로 답을 보내 주세요. 한 사람당 한 번입니다.'],
];
const SLIDES = [
  { t: '사건', h: () => `<p class="lead">2018년 4월 17일 저녁 7시경, 내과 전문의 이찬호가 진 병원 신관 13층 격리병실에서 숨진 채 발견됐다. 사인은 질식사로 추정된다. 그날 6시부터 7시까지 CCTV는 꺼져 있었다.</p>
    ${whoGrid()}<p class="tally" style="margin-top:calc(var(--u)*1.8)">용의자는 이 네 사람입니다.</p>` },
  { t: '조사', h: () => `<div class="floors">
      <div class="floor"><span class="f">13층</span><span class="rm">격리병실, 이찬호 진료실, 간호사실, 휴게실<em>유레카실 1</em></span></div>
      <div class="floor"><span class="f">14층</span><span class="rm">원장실, 마취과<em>유레카실 2</em></span></div>
      <div class="floor"><span class="f">지하 1층</span><span class="rm">경비보안실, 최민성의 차<em>유레카실 2</em></span></div>
    </div><ul class="rules">${OPEN_RULES.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>` },
  { t: '그날 저녁', h: () => `<p class="lead">모두가 알고 있는 그날 저녁의 일</p>${tlList(PUBLIC_TL)}` },
  { t: '답안', h: () => `<p class="lead">답안에는 이렇게 써 주세요</p>
    <ol class="op-q"><li><b>범인</b>이찬호를 죽인 사람은 누구인가</li><li><b>방법</b>어떻게 죽였는가</li><li><b>동기</b>왜 죽였는가</li><li><b>근거</b>그렇게 생각한 증거와 증언</li></ol>
    <p class="tally">이름만 맞히는 것보다 방법, 동기, 근거까지 맞을수록 유리합니다.${C.prizeText ? '<br>' + C.prizeText : ''}</p>` },
];
function formBox() {
  if (!C.formUrl) return `<div class="qr off op-qr"><b>답안 폼 QR 자리</b><small>index.html 의 formUrl 에 구글 폼 주소를 넣으면 여기에 QR이 뜹니다.</small></div>`;
  let img = '';
  try { const q = qrcode(0, 'M'); q.addData(C.formUrl); q.make(); img = q.createDataURL(10, 2); } catch (e) {}
  return `<div class="qr op-qr"><img src="${img}" alt=""><b>카메라로 찍어서<br>답안 제출</b></div>`;
}
function enterOpen() {
  if (FILM) closeFilm(true);
  show('open');
  Sound.setMood(S.revealed ? 'ending' : 'investigate');
  renderOpen(); save();
}
function renderOpen() {
  clearInterval(OP.t);
  $('#op-state').textContent = S.revealed ? '정답 공개' : '상시 조사 중';
  $('#op-clock').textContent = new Date().toTimeString().slice(0, 5);
  if (S.revealed) {
    $('#op-left').innerHTML = `<h2 class="op-h">답안 접수가<br>끝났습니다</h2><p class="op-sub">참여해 주셔서 고맙습니다.${C.prizeText ? '<br>가장 정확하게 추리한 사람은 곧 발표합니다.' : ''}</p>`;
    $('#op-slide').innerHTML = truthHTML(); $('#op-slide').classList.add('on'); $('#op-dots').innerHTML = '';
    setTimeout(() => { const t = document.querySelector('#op-slide .truth'); t && t.classList.add('on'); }, 600);
    return;
  }
  $('#op-left').innerHTML = `<h2 class="op-h">범인을 찾아<br>답을 보내 주세요</h2>
    <p class="op-sub">시간 제한 없이 언제든 조사할 수 있습니다. 증거와 증언으로 정황을 맞춰 범인을 추리하세요.</p>
    ${formBox()}${C.revealText ? `<p class="op-when">정답 발표 <b>${C.revealText}</b></p>` : ''}`;
  showSlide(OP.i, false, true);
}
function showSlide(i, user, now) {
  const n = SLIDES.length; OP.i = (i + n) % n;
  const run = ++OP.run, el = $('#op-slide');
  const put = () => { if (run !== OP.run || S.screen !== 'open' || S.revealed) return;
    el.innerHTML = `<div class="op-kick">${SLIDES[OP.i].t}</div>${SLIDES[OP.i].h()}`; el.classList.add('on'); };
  el.classList.remove('on');
  now ? put() : setTimeout(put, 450);
  $('#op-dots').innerHTML = SLIDES.map((q, k) => `<span class="${k === OP.i ? 'on' : ''}">${q.t}</span>`).join('');
  if (user || now) { clearInterval(OP.t); OP.t = setInterval(() => showSlide(OP.i + 1), Math.max(4, C.slideSec || 14) * 1000); }
}
setInterval(() => { if (S.screen === 'open') $('#op-clock').textContent = new Date().toTimeString().slice(0, 5); }, 1000);
// 실수로 정답이 나가지 않도록 R을 두 번 눌러야 공개
function armReveal() {
  if (!C.allowReveal) return;
  if (RV) return reveal();
  if (Date.now() - OP.arm < 2500) { OP.arm = 0; return reveal(); }
  OP.arm = Date.now(); toast('R을 한 번 더 누르면 범인이 공개됩니다', true);
}

// ---------------------------------------------------------------- 단계
function startPhase(i) {
  const list = phasesOf(S.round);
  S.idx = Math.max(0, Math.min(i, list.length - 1));
  S.endAt = Date.now() + list[S.idx].min * 60000; S.left = list[S.idx].min * 60000; S.paused = false;
  S.warned = []; S.timeUp = false; S.endStep = 0;
  enterStage(true);
}
function enterStage(fresh) {
  if (FILM) closeFilm(true);
  if (RV) { RV.skip = true; RV = null; $('#reveal').className = 'hidden'; document.body.classList.remove('dark', 'redalert', 'revealing'); document.querySelectorAll('#bg .lamp').forEach(l => l.classList.remove('off')); }
  show('stage');
  const p = PH();
  Sound.setMood(p.key === 'reset' ? 'reset' : p.key);
  if (fresh) { Sound.chime(); toast(`${p.name} 시작`); }
  renderStage(); save();
}
function advance() {
  const list = phasesOf(S.round);
  if (S.idx < list.length - 1) return startPhase(S.idx + 1);
  if (S.round >= C.rounds) { show('finale'); Sound.setMood('ending'); localStorage.removeItem(KEY); return; }
  S.round++; S.idx = 0; standby();
}
function back() { if (S.screen === 'stage' && S.idx > 0) startPhase(S.idx - 1); }

function fmt(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function timerHTML(ms) { return [...fmt(ms)].map(c => c === ':' ? '<span class="c">:</span>' : `<span class="d">${c}</span>`).join(''); }

function renderStage() {
  if (GAL.open) closeGal();
  const p = PH(), list = phasesOf(S.round);
  $('#st-round').textContent = `${C.rounds}회차 중 ${S.round}회차`;
  $('#ph-name').textContent = p.name;
  const nx = list[S.idx + 1];
  $('#ph-next').innerHTML = nx ? `다음 단계 <b>${nx.name}</b> ${nx.min}분`
    : (S.round < C.rounds ? `다음은 <b>${S.round + 1}회차</b>` : `<b>마지막 회차</b>입니다`);
  // 아래 줄
  $('#chain').innerHTML = list.map((q, k) => `<div class="link ${k < S.idx ? 'done' : ''} ${k === S.idx ? 'now' : ''}" style="flex-grow:${q.min}">
    <div class="bar"><div class="fill"></div></div><div class="nm">${q.name}<i>${q.min}분</i></div></div>`).join('');
  $('#panel').innerHTML = PANELS[p.key]();
  bindPanel(p.key);
  lastSec = -1; tick();
}

// ---------------------------------------------------------------- 오른쪽 내용
const whoGrid = (cls = '') => `<div class="who ${cls}">${PEOPLE.map((q, i) => `<div class="p" data-i="${i}">
  <img src="${q.img}" alt="">${cls ? `<span class="cnt hidden"></span>` : ''}<div class="n">${q.n}</div><div class="r">${q.r}, ${q.a}세</div></div>`).join('')}</div>`;
const tlList = (rows, cls = 'tl') => `<ul class="${cls}">${rows.map(([t, s]) => `<li><span class="tm">${t}</span><span>${s}</span></li>`).join('')}</ul>`;
let discussTab = 'photo';
function qrBox() {
  let img = '';
  const msg = {
    file: ['사진 QR이 꺼져 있습니다', 'index.html을 바로 열었습니다. progress 폴더의 START_windows.exe (맥은 START_mac_…)를 실행해 열면 여기에 QR이 뜹니다.'],
    nolan: ['와이파이 연결 대기 중', '노트북을 와이파이에 연결하거나 모바일 핫스팟을 켜면 몇 초 안에 QR이 뜹니다.'],
    wait: ['QR 준비 중', 'START 프로그램 창이 켜져 있는지 확인하세요.'],
  }[NET.st];
  if (msg) return `<div class="qr off"><b>${msg[0]}</b><small>${msg[1]}</small></div>`;
  try { const q = qrcode(0, 'M'); q.addData(NET.url); q.make(); img = q.createDataURL(8, 2); } catch (e) {}
  const wifi = C.wifiName ? `와이파이 ${C.wifiName}${C.wifiPass ? ` / 비밀번호 ${C.wifiPass}` : ''}` : '';
  return `<div class="qr"><img src="${img}" alt=""><b>증거 사진 올리기</b><small>${wifi ? wifi + '<br>' : ''}${NET.url}</small><div class="cnt" id="pcount">올라온 사진 ${photoCount()}장</div></div>`;
}
function tilesHTML() {
  return `<div class="ptiles">${PEOPLE.map((q, i) => { const l = (NET.photos[i] || []).slice(-3).reverse();
    return `<div class="ptile" data-i="${i}"><div class="ph"><img src="${q.img}" alt=""><b>${q.n}</b><span class="c">${(NET.photos[i] || []).length}장</span><span class="key">${i + 1}</span></div>
      <div class="strip">${l.length ? l.map(u => `<img src="${u}" loading="lazy" alt="">`).join('') : '<span class="none">사진 없음</span>'}</div></div>`; }).join('')}</div>`;
}
function onPhotos() {
  const k = PH() && PH().key;
  if (k === 'investigate') { const c = $('#pcount'); if (c) c.textContent = `올라온 사진 ${photoCount()}장`; }
  if (k === 'discuss' && discussTab === 'photo' && $('#dpane')) { $('#dpane').innerHTML = tilesHTML(); bindTiles(); }
  if (GAL.open) renderGal();
}
function bindTiles() { document.querySelectorAll('.ptile').forEach(t => t.onclick = () => openGal(+t.dataset.i)); }
function setTab(t) {
  if (!SERVER || PH().key !== 'discuss') return;
  discussTab = t; $('#panel').innerHTML = PANELS.discuss(); bindPanel('discuss');
}

// ---------------------------------------------------------------- 사진 크게 보기
const GAL = { open: false, who: 0, i: 0 };
function openGal(who) {
  if (!SERVER) return;
  GAL.open = true; GAL.who = who; GAL.i = Math.max(0, (NET.photos[who] || []).length - 1);
  $('#gal').classList.remove('hidden'); renderGal();
}
function closeGal() { GAL.open = false; $('#gal').classList.add('hidden'); }
function renderGal() {
  const list = NET.photos[GAL.who] || [], q = PEOPLE[GAL.who];
  GAL.i = Math.min(GAL.i, Math.max(0, list.length - 1));
  $('#gal').innerHTML = `<div class="g-top"><img src="${q.img}" alt=""><b>${q.n}</b><span class="n">${list.length ? `${GAL.i + 1} / ${list.length}` : ''}</span>
      <div class="who">${PEOPLE.map((p, i) => `<span data-i="${i}" class="${i === GAL.who ? 'on' : ''}">${i + 1} ${p.n} ${(NET.photos[i] || []).length}</span>`).join('')}</div>
      <span class="t" id="g-t"></span></div>
    <div class="g-main">${list.length ? `<img src="${list[GAL.i]}" alt="">` : '<span class="none">올린 사진이 없습니다</span>'}<div class="nav l"></div><div class="nav r"></div></div>
    <div class="g-thumbs">${list.map((u, i) => `<img src="${u}" data-i="${i}" class="${i === GAL.i ? 'on' : ''}" loading="lazy" alt="">`).join('')}</div>
    <div class="g-hint">← → 넘기기 &nbsp; 1~4 사람 바꾸기 &nbsp; Delete 지우기 &nbsp; Esc 닫기</div>`;
  $('#gal').querySelectorAll('.who span').forEach(e => e.onclick = () => { GAL.who = +e.dataset.i; GAL.i = Math.max(0, (NET.photos[GAL.who] || []).length - 1); renderGal(); });
  $('#gal').querySelectorAll('.g-thumbs img').forEach(e => e.onclick = () => { GAL.i = +e.dataset.i; renderGal(); });
  $('#gal .nav.l').onclick = () => galMove(-1); $('#gal .nav.r').onclick = () => galMove(1);
  const th = $('#gal .g-thumbs img.on'); if (th) th.scrollIntoView({ inline: 'center', block: 'nearest' });
  galTimer();
}
function galMove(d) { const n = (NET.photos[GAL.who] || []).length; if (!n) return; GAL.i = (GAL.i + d + n) % n; renderGal(); }
function galTimer() { const t = $('#g-t'); if (!t || S.screen !== 'stage') return; const ms = leftMs(); t.textContent = fmt(ms); t.classList.toggle('last', ms <= 60000); }
async function galDelete() {
  const list = NET.photos[GAL.who] || []; const u = list[GAL.i]; if (!u) return;
  if (!confirm('이 사진을 지울까요? (photos/_지운사진 폴더로 옮겨집니다)')) return;
  try { await api('api/delete?path=' + encodeURIComponent(u), { method: 'POST' }); } catch (e) {}
  NET.sig = ''; await pullPhotos();
}

const PANELS = {
  brief: () => `<p class="lead">2018년 4월 17일 저녁 7시경, 내과 전문의 이찬호가 진 병원 신관 13층 격리병실에서 숨진 채 발견됐다. 사인은 질식사로 추정된다. 그날 6시부터 7시까지 CCTV는 꺼져 있었다.</p>
    ${whoGrid()}
    <p class="tally" style="margin-top:calc(var(--u)*1.8)">자기 캐릭터 시트를 읽으세요. 비밀과 승리 조건은 다른 사람에게 보여주지 마세요.</p>`,
  investigate: () => { const q = SERVER; return `<div class="inv">
    <div class="floors">
      <div class="floor"><span class="f">13층</span><span class="rm">격리병실, 이찬호 진료실, 간호사실, 휴게실<em>유레카실 1</em></span></div>
      <div class="floor"><span class="f">14층</span><span class="rm">원장실, 마취과<em>유레카실 2</em></span></div>
      <div class="floor"><span class="f">지하 1층</span><span class="rm">경비보안실, 최민성의 차<em>유레카실 2</em></span></div>
    </div>${qrBox()}</div>
    <ul class="rules">
      <li><b>이동</b><span>정해진 순서는 없습니다. 두 방을 마음껏 오가며 조사하세요.</span></li>
      <li><b>증거</b><span>보고 나서 제자리에 두세요. 가져가거나 찢지 마세요.</span></li>
      <li><b>크롬북</b><span>이찬호 진료실 책상 위에 있습니다.</span></li>
      <li><b>증언</b><span>증언 QR 코드를 휴대폰 카메라로 찍으면 들을 수 있습니다.</span></li>
      ${q ? '<li><b>사진</b><span>중요한 증거는 찍어서 올려 두세요. 토론 때 큰 화면에 띄웁니다.</span></li>' : ''}
    </ul>`; },
  discuss: () => `<p class="lead${SERVER ? ' sm' : ''}">한 사람씩 돌아가며 6시부터 7시 사이에 어디에 있었는지 말하세요. ${SERVER ? '찍어 온 사진' : '찾은 증거'}으로 서로의 말을 따져 보세요.</p>
    ${SERVER ? `<div class="tabs"><span data-tab="photo" class="${discussTab === 'photo' ? 'on' : ''}">사진</span><span data-tab="tl" class="${discussTab === 'tl' ? 'on' : ''}">타임라인</span><span class="k">T 전환</span></div>` : ''}
    <div id="dpane">${SERVER && discussTab === 'photo' ? tilesHTML() : tlList(PUBLIC_TL)}</div>`,
  vote: () => `<p class="lead">범인이라고 생각하는 사람을 한 명씩 지목하세요.</p>${whoGrid('vote')}<p class="tally" id="tally"></p>`,
  ending: () => S.endStep === 0 ? resultHTML() : truthHTML(),
  reset: () => `<span class="staff">진행요원용</span><p class="lead">다음 회차 전에 정리할 것</p>
    <ul class="checklist">${RESET_LIST.map(t => `<li>${t}</li>`).join('')}</ul>
    <p class="tally">정리가 끝나면 → 를 눌러 대기 화면으로 넘어가세요.</p>`,
};
function topIdx() {
  const mx = Math.max(...S.votes); if (!mx) return [];
  return S.votes.map((v, i) => v === mx ? i : -1).filter(i => i >= 0);
}
function resultHTML() {
  const total = S.votes.reduce((a, b) => a + b, 0), mx = Math.max(1, ...S.votes), top = topIdx();
  const say = !total ? '입력된 투표 결과가 없습니다.'
    : top.length > 1 ? `${top.map(i => PEOPLE[i].n).join(', ')}이(가) 같은 표를 받았습니다.`
    : `가장 많은 표를 받은 사람은 ${PEOPLE[top[0]].n}입니다.`;
  return `<div class="result"><p class="lead" style="margin-bottom:calc(var(--u)*2)">투표 결과</p>
    ${PEOPLE.map((q, i) => `<div class="row ${top.includes(i) ? 'top' : ''}"><span class="n">${q.n}</span><span class="b"><i data-w="${S.votes[i] / mx * 100}"></i></span><span class="v">${S.votes[i]}</span></div>`).join('')}
    <p class="say">${say}</p><p class="op">진행자: R을 누르면 진실이 공개됩니다.</p></div>`;
}
function truthHTML() {
  const top = topIdx(), caught = top.length === 1 && top[0] === CULPRIT;
  const verdict = !top.length ? '' : caught ? '범인을 찾아냈습니다.' : '범인이 빠져나갔습니다. 김가원의 승리입니다.';
  return `<div class="truth"><div class="th"><img src="${PEOPLE[CULPRIT].img}" alt=""><div>
    <div class="who-is">이찬호를 죽인 사람은</div><div class="name">${PEOPLE[CULPRIT].n}</div>
    ${verdict ? `<p class="verdict">${verdict}</p>` : ''}</div></div>${tlList(TRUTH_TL)}</div>`;
}
function bindPanel(key) {
  if (key === 'discuss') { document.querySelectorAll('.tabs span[data-tab]').forEach(t => t.onclick = () => setTab(t.dataset.tab)); bindTiles(); pullPhotos(); }
  if (key === 'vote') {
    document.querySelectorAll('.vote .p').forEach(el => {
      el.onclick = () => vote(+el.dataset.i, 1);
      el.oncontextmenu = e => { e.preventDefault(); vote(+el.dataset.i, -1); };
    });
    updateTally();
  }
  if (key === 'ending' && S.endStep === 0) requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.result .b i').forEach(i => i.style.width = i.dataset.w + '%')));
  if (key === 'ending' && S.endStep === 1) setTimeout(() => { const t = document.querySelector('.truth'); t && t.classList.add('on'); }, 600);
}
function vote(i, d) {
  if (!['vote', 'ending'].includes(PH().key) || S.screen !== 'stage') return;
  S.votes[i] = Math.max(0, S.votes[i] + d); save();
  if (PH().key === 'vote') updateTally(); else if (S.endStep === 0) { $('#panel').innerHTML = resultHTML(); bindPanel('ending'); }
}
function updateTally() {
  const t = $('#tally'); if (!t) return;
  const total = S.votes.reduce((a, b) => a + b, 0);
  t.textContent = total ? `집계된 표 ${total}` : '진행자: 지목된 사람의 사진을 누르거나 1~4를 눌러 표를 세세요.';
}
let RV = null;   // 공개 연출 진행 상태
function reveal() {
  if (!inEnding()) return;
  if (RV && RV.running) { RV.skip = true; return; }          // 연출 중 R: 바로 결과로
  if (RV && RV.done) return closeReveal();                   // 연출 끝난 뒤 R: 닫기
  if (S.screen === 'open' || S.endStep === 0) revealSeq();
}
function closeReveal() {
  RV = null; $('#reveal').classList.add('hidden'); $('#reveal').className = 'hidden';
  document.body.classList.remove('dark', 'redalert', 'revealing');
  document.querySelectorAll('#bg .lamp').forEach(l => l.classList.remove('off'));
  if (S.screen === 'open') return enterOpen();
  $('#panel').innerHTML = truthHTML(); bindPanel('ending');
}
async function revealSeq() {
  RV = { running: true, skip: false, done: false };
  const me = RV, w = async ms => { if (!me.skip) await sleep(ms); if (RV !== me) throw 0; };
  try { await revealRun(me, w); } catch (e) { if (e !== 0) throw e; }
}
async function revealRun(me, w) {
  S.endStep = 1; if (S.screen === 'open') { S.revealed = true; clearInterval(OP.t); } save();
  const R = $('#reveal'), top = topIdx(), caught = top.length === 1 && top[0] === CULPRIT;
  const verdict = S.screen === 'open' ? (C.prizeText ? '가장 정확하게 추리한 사람은 곧 발표합니다.' : '')
    : !top.length ? '' : caught ? '여러분은 범인을 찾아냈습니다.' : '범인은 빠져나갔습니다. 김가원의 승리입니다.';
  R.className = '';
  R.innerHTML = `<div class="rv-q">이찬호를 죽인 사람은</div>
    <div class="rv-line">${PEOPLE.map((q, i) => `<div class="rv-p" data-i="${i}"><img src="${q.img}" alt=""><span>${q.n}</span></div>`).join('')}</div>
    <div class="rv-final"><div class="pic"><img src="${PEOPLE[CULPRIT].img}" alt=""></div>
      <div><div class="q">이찬호를 죽인 사람은</div><div class="nm">${PEOPLE[CULPRIT].n}</div>
      <ul>${TRUTH_TL.map(([t, x]) => `<li><span class="tm">${t}</span><span>${x}</span></li>`).join('')}</ul>
      <p class="vd">${verdict}</p></div></div>
    <div class="flash"></div><div class="rv-op">R 건너뛰기</div>`;
  Sound.setMood('silent');
  // 1. 복도 불이 멀리서부터 하나씩 꺼진다
  document.body.classList.add('dark', 'revealing');
  const lamps = [...document.querySelectorAll('#bg .lamp')].reverse();
  for (const l of lamps) { if (me.skip) break; l.classList.add('off'); Sound.clunk(); await w(480); }
  lamps.forEach(l => l.classList.add('off'));
  await w(1100);
  // 2. 질문, 네 사람
  R.querySelector('.rv-q').classList.add('on'); Sound.heart(.8);
  await w(2200);
  R.querySelector('.rv-line').classList.add('on'); Sound.heart(.9);
  await w(1500);
  // 3. 불빛이 네 사람 사이를 오가다 멈춘다. 심장 소리는 점점 빨라진다
  const ps = [...R.querySelectorAll('.rv-p')], N = 26, seq = [];
  let prev = -1;
  for (let k = 0; k < N - 1; k++) { let n; do { n = Math.floor(Math.random() * 4); } while (n === prev || (k === N - 2 && n === CULPRIT)); seq.push(n); prev = n; }
  seq.push(CULPRIT);
  const delays = seq.map((_, k) => 70 + 720 * Math.pow(k / (N - 1), 2.3));
  const total = delays.reduce((a, b) => a + b, 0);
  if (!me.skip) Sound.riser(total / 1000);
  let beat = 950, hb = true;
  (async () => { while (hb && !me.skip) { Sound.heart(1); await sleep(beat); beat = Math.max(360, beat * .9); } })();
  for (let k = 0; k < N; k++) {
    if (me.skip) break;
    ps.forEach(p => p.classList.remove('lit')); ps[seq[k]].classList.add('lit'); Sound.blip(k === N - 1);
    await w(delays[k]);
  }
  hb = false;
  // 4. 정적
  ps.forEach(p => p.classList.remove('lit'));
  await w(1500);
  // 5. 공개
  Sound.stinger();
  R.querySelector('.flash').classList.add('go');
  R.classList.add('final'); R.querySelector('.nm').classList.add('slam');
  document.body.classList.remove('dark'); document.body.classList.add('redalert');
  await w(2600);
  for (const li of R.querySelectorAll('.rv-final li')) { li.classList.add('on'); Sound.blip(false); await w(900); }
  R.querySelectorAll('.rv-final li').forEach(li => li.classList.add('on'));
  await w(600);
  R.querySelector('.vd').classList.add('on');
  R.querySelector('.rv-op').textContent = 'R 닫기';
  Sound.setMood('ending');
  me.running = false; me.done = true;
  if (C.endingVideo) setTimeout(() => { if (RV === me && !FILM && inEnding()) playFilm(); }, (C.endingVideoDelay ?? 5) * 1000);
}

// ---------------------------------------------------------------- 결말 재연 영상
function playFilm() {
  if (!C.endingVideo) return;
  if (FILM) closeFilm(true);
  const el = document.createElement('div'); el.id = 'film';
  el.innerHTML = `<video src="${C.endingVideo}" playsinline preload="auto"></video><div class="film-op">Esc 건너뛰기</div>`;
  document.body.appendChild(el);
  const v = el.querySelector('video'); v.volume = Sound.level; v.muted = Sound.muted;
  FILM = { el, v };
  Sound.setMood('silent');
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  v.addEventListener('ended', () => closeFilm());
  v.addEventListener('error', () => { toast(`결말 영상을 열 수 없습니다 (${C.endingVideo})`, true); closeFilm(); });
  v.play().catch(() => { el.querySelector('.film-op').textContent = '화면을 클릭하면 재생됩니다'; el.onclick = () => { v.play(); el.onclick = () => closeFilm(); el.querySelector('.film-op').textContent = 'Esc 건너뛰기'; }; });
  el.onclick = () => closeFilm();
}
function closeFilm(quiet) {
  if (!FILM) return;
  const f = FILM; FILM = null; f.el.classList.remove('on');
  setTimeout(() => { f.v.pause(); f.el.remove(); }, 800);
  if (!quiet && inEnding()) Sound.setMood(S.screen === 'open' && !S.revealed ? 'investigate' : 'ending');
}

// ---------------------------------------------------------------- 타이머
let lastSec = -1, autoTimer = null;
function tick() {
  if (S.screen !== 'stage') return;
  const p = PH(), ms = leftMs(), sec = Math.ceil(ms / 1000);
  const total = p.min * 60000;
  const f = document.querySelector('.link.now .fill'); if (f) f.style.width = Math.min(100, (1 - Math.max(0, ms) / total) * 100) + '%';
  $('#st-clock').textContent = new Date().toTimeString().slice(0, 5);
  if (sec === lastSec) return;
  lastSec = sec;
  if (GAL.open) galTimer();
  const tm = $('#timer'); tm.innerHTML = timerHTML(ms);
  tm.classList.toggle('warn', sec <= 300 && sec > 60); tm.classList.toggle('last', sec <= 60 && sec > 0); tm.classList.toggle('over', sec <= 0);
  $('#paused').classList.toggle('hidden', !S.paused);
  if (S.paused) return;
  for (const w of C.warnAt) if (sec <= w && sec > 0 && !S.warned.includes(w) && total > w * 1000) {
    S.warned.push(w); Sound.chime(); toast(w >= 60 ? `${Math.round(w / 60)}분 남았습니다` : `${w}초 남았습니다`); save();
  }
  if (sec <= 10 && sec > 0) Sound.sec();
  if (sec <= 0 && !S.timeUp) {
    S.timeUp = true; save();
    Sound.bell(); toast(`${p.name} 시간이 끝났습니다`, true);
    if ($('#d-auto').checked) { clearTimeout(autoTimer); const at = S.idx; const r = S.round; autoTimer = setTimeout(() => { if (S.screen === 'stage' && S.idx === at && S.round === r && !S.paused) advance(); }, C.autoAdvanceDelay * 1000); }
  }
}
setInterval(tick, 200);
setInterval(() => { if (S.screen === 'stage') save(); }, 5000);

function pause() {
  if (S.screen !== 'stage') return;
  if (S.paused) { S.endAt = Date.now() + S.left; S.paused = false; }
  else { S.left = S.endAt - Date.now(); S.paused = true; }
  $('#d-pause').textContent = S.paused ? '계속' : '일시정지';
  lastSec = -1; tick(); save();
}
function addMin(d) {
  if (S.screen !== 'stage') return;
  if (S.paused) S.left = Math.max(0, S.left + d * 60000); else S.endAt = Math.max(Date.now(), S.endAt + d * 60000);
  if (leftMs() > 0) { S.timeUp = false; clearTimeout(autoTimer); }
  S.warned = S.warned.filter(w => leftMs() <= w * 1000);
  lastSec = -1; tick(); save();
}

// ---------------------------------------------------------------- 알림, 조작
let toastT;
function toast(text, red) { const t = $('#toast'); t.textContent = text; t.className = 'toast' + (red ? ' red' : ''); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 3800); }

const dock = $('#dock'); let dockT;
function wake() { dock.classList.remove('off'); document.body.classList.remove('nocursor'); clearTimeout(dockT); dockT = setTimeout(() => { if (!dock.matches(':hover')) { dock.classList.add('off'); document.body.classList.add('nocursor'); } }, 2600); }
document.addEventListener('mousemove', wake); wake();
const volText = () => { $('#d-vol').textContent = Sound.muted ? '소리 꺼짐' : `소리 ${Math.round(Sound.level * 100)}%`; $('#d-mute').textContent = Sound.muted ? '소리 켜기' : '소리 끄기'; };
volText();
dock.addEventListener('click', e => {
  const a = e.target.closest('button'); if (!a) return;
  ({ prev: back, next: () => S.screen === 'stage' ? advance() : S.screen === 'standby' ? opening() : skipOpening(), pause, minus: () => addMin(-1), plus: () => addMin(1),
     mute: () => { Sound.toggleMute(); volText(); },
     reveal: () => { if (S.screen !== 'open' || !C.allowReveal) return; if (RV || confirm('범인을 공개할까요? 화면에 정답이 나옵니다.')) reveal(); },
     film: () => { if (S.screen !== 'open' || !C.allowReveal) return; S.revealed || confirm('아직 범인을 공개하지 않았습니다. 영상을 틀면 정답이 나옵니다. 틀까요?') ? playFilm() : 0; },
     opening: () => { if (S.screen === 'open' && !RV) opening(); },
     standby: () => { if (confirm('대기 화면으로 갈까요? 지금 회차의 타이머는 멈춥니다.')) { openingRun++; standby(); } } })[a.dataset.act]();
  a.blur();
});

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key;
  if (k === '?' || k === '/') { $('#help').classList.toggle('hidden'); return; }
  if (FILM) {
    if (k === 'Escape' || k === 'v' || k === 'V' || k === 'ㅍ') { e.preventDefault(); return closeFilm(); }
    if (k === 'm' || k === 'M' || k === 'ㅡ') { Sound.toggleMute(); volText(); FILM.v.muted = Sound.muted; return; }
    if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); Sound.setLevel(Sound.level + (k === 'ArrowUp' ? .1 : -.1)); volText(); FILM.v.volume = Sound.level; return; }
    if (k === 'f' || k === 'F' || k === 'ㄹ') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }
    return;
  }
  if (k === 'Escape') { if (!$('#help').classList.contains('hidden')) return $('#help').classList.add('hidden'); if (GAL.open) return closeGal(); if (RV && RV.done) return closeReveal(); return skipOpening(); }
  if (GAL.open) {
    if (k === 'ArrowRight') return galMove(1);
    if (k === 'ArrowLeft') return galMove(-1);
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); return galDelete(); }
    const g = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (g !== undefined) { GAL.who = g; GAL.i = Math.max(0, (NET.photos[g] || []).length - 1); return renderGal(); }
    if (k !== ' ') return;
  }
  if (RV && RV.running && k !== 'r' && k !== 'R' && k !== 'ㄱ') return;
  if (k === 'f' || k === 'F' || k === 'ㄹ') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); return; }
  if (k === 'b' || k === 'B' || k === 'ㅠ') { $('#black').classList.toggle('hidden'); return; }
  if (k === 'm' || k === 'M' || k === 'ㅡ') { Sound.toggleMute(); volText(); return; }
  if (k === 'ArrowUp') { e.preventDefault(); Sound.setLevel(Sound.level + .1); volText(); return; }
  if (k === 'ArrowDown') { e.preventDefault(); Sound.setLevel(Sound.level - .1); volText(); return; }
  if (S.screen === 'standby' && k === 'Enter') return opening();
  if (S.screen === 'open') {
    if (k === 'r' || k === 'R' || k === 'ㄱ') return armReveal();
    if (RV) return;
    if (k === 'ArrowRight' || k === 'ArrowLeft') { if (!S.revealed) showSlide(OP.i + (k === 'ArrowRight' ? 1 : -1), true); return; }
    if (k === 'v' || k === 'V' || k === 'ㅍ') return !C.allowReveal ? 0 : S.revealed ? playFilm() : toast('범인을 공개(R)한 뒤에 볼 수 있습니다');
    if (k === 'o' || k === 'O' || k === 'ㅐ') return opening();
    return;
  }
  if (S.screen !== 'stage') return;
  if (k === ' ') { e.preventDefault(); return pause(); }
  if (k === 'ArrowRight') return advance();
  if (k === 'ArrowLeft') return back();
  if (k === '+' || k === '=') return addMin(1);
  if (k === '-' || k === '_') return addMin(-1);
  if (k === 'r' || k === 'R' || k === 'ㄱ') return reveal();
  if ((k === 'v' || k === 'V' || k === 'ㅍ') && PH().key === 'ending') return playFilm();
  const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
  if (n !== undefined) { if (PH().key === 'discuss') return openGal(n); vote(n, e.shiftKey ? -1 : 1); }
  if ((k === 't' || k === 'T' || k === 'ㅅ') && PH().key === 'discuss') setTab(discussTab === 'photo' ? 'tl' : 'photo');
});
$('#reveal').addEventListener('click', () => { if (RV && RV.running) RV.skip = true; else if (RV && RV.done) closeReveal(); });
})();
