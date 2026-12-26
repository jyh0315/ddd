(function () {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).toLowerCase().replace(/\s+/g, '');

let account = 'work';
const unlocked = { work: true, personal: !CONFIG.personalPassword };
const chatRead = {};

// ---------------------------------------------------------------- 시계
const t0 = Date.now(), base = new Date(CONFIG.clockStart).getTime();
const now = () => new Date(base + (Date.now() - t0));
const WD = ['일', '월', '화', '수', '목', '금', '토'];
function fmtTime(d) { let hh = d.getHours(), ap = hh < 12 ? '오전' : '오후'; hh = hh % 12 || 12; return `${ap} ${hh}:${String(d.getMinutes()).padStart(2, '0')}`; }
function fmtDate(d) { return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WD[d.getDay()]})`; }
function tick() {
  const d = now();
  $('#sh-clock').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${fmtTime(d)}`;
  $('#lc-time').textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  $('#lc-date').textContent = `${d.getFullYear()}년 ${fmtDate(d)}`;
}
setInterval(tick, 1000); tick();

// ---------------------------------------------------------------- 아이콘
function icon(kind, label = '') {
  const map = { browser: '', msg: label || 'JIN', files: '', photos: '', sheet: label || 'X', img: label || 'IMG', doc: label || 'DOC', ppt: label || 'P' };
  return `<div class="ico ${kind}">${map[kind] ?? label}</div>`;
}

// ---------------------------------------------------------------- 화면 전환
function show(id) { ['off', 'login', 'desktop'].forEach(s => $('#' + s).classList.toggle('hidden', s !== id)); }

$('#off').addEventListener('click', () => {
  show('desktop'); const d = $('#desktop'); d.classList.add('power-on'); d.addEventListener('animationend', () => d.classList.remove('power-on'), { once: true });
  enterAccount('work', true);
});

function wallpaperFor(acc) {
  const w = $('#wall');
  w.className = ''; w.style.backgroundImage = '';
  if (acc === 'work') w.className = 'work';
  else {
    const img = new Image();
    img.onload = () => { w.style.backgroundImage = `url('${CONFIG.personalWallpaper}')`; };
    img.onerror = () => { w.style.backgroundImage = `url('${CONFIG.personalWallpaperFallback}')`; };
    img.src = CONFIG.personalWallpaper;
  }
}
function wallpaperSrc(cb) {
  const img = new Image();
  img.onload = () => cb(CONFIG.personalWallpaper);
  img.onerror = () => cb(CONFIG.personalWallpaperFallback);
  img.src = CONFIG.personalWallpaper;
}

const state = { work: { wins: [] }, personal: { wins: [] } };

function enterAccount(acc, first) {
  account = acc;
  document.querySelectorAll('.toast').forEach(t => t.remove());
  $('#wins').innerHTML = '';
  wallpaperFor(acc);
  renderIcons();
  renderShelf();
  const av = $('#sh-avatar'); av.textContent = ACCOUNTS[acc].initial; av.style.background = ACCOUNTS[acc].color;
  // 계정별 창 복원
  state[acc].wins.forEach(w => $('#wins').appendChild(w.el));
  if (first && acc === 'work' && !state.work.started) {
    state.work.started = true;
    openApp('browser', { q: '최민성' });
    setTimeout(() => toast('JIN 메신저', '최혜민: 야 어디냐고', () => openApp('messenger', { chat: 'hyemin' })), 1800);
  }
  if (acc === 'personal' && !state.personal.started) {
    state.personal.started = true;
  }
  updateShelf();
}

// ---------------------------------------------------------------- 로그인 화면
function showLogin() {
  closeTray();
  show('login');
  const pods = $('#pods'); pods.innerHTML = '';
  for (const acc of ['work', 'personal']) {
    const a = ACCOUNTS[acc];
    const p = h(`<div class="pod"><div class="av" style="background:${a.color}">${a.initial}</div>
      <div class="nm">${esc(a.name)}</div><div class="em">${esc(a.email)}</div><div class="tagl">${a.tag}</div></div>`);
    p.addEventListener('click', () => {
      if (unlocked[acc]) { show('desktop'); enterAccount(acc); return; }
      if (p.querySelector('.pw')) return;
      const box = h(`<div><div class="pw"><input type="password" placeholder="비밀번호"><button>→</button></div>
        <div class="pw-hint">${CONFIG.personalHint ? '힌트: ' + esc(CONFIG.personalHint) : ''}</div></div>`);
      p.appendChild(box);
      const inp = box.querySelector('input');
      const tryPw = () => {
        if (inp.value === CONFIG.personalPassword) { unlocked[acc] = true; show('desktop'); enterAccount(acc); }
        else { box.querySelector('.pw-hint').innerHTML = '<span class="pw-err">비밀번호가 올바르지 않습니다.</span>'; box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); inp.select(); }
      };
      box.querySelector('button').onclick = e => { e.stopPropagation(); tryPw(); };
      inp.onkeydown = e => { if (e.key === 'Enter') tryPw(); };
      inp.onclick = e => e.stopPropagation();
      setTimeout(() => inp.focus(), 50);
    });
    pods.appendChild(p);
  }
}

// ---------------------------------------------------------------- 트레이 메뉴
$('#sh-tray').addEventListener('click', e => {
  e.stopPropagation();
  const m = $('#tray-menu');
  if (!m.classList.contains('hidden')) return closeTray();
  const a = ACCOUNTS[account];
  m.innerHTML = `<div class="tm-user"><div class="sh-avatar" style="background:${a.color}">${a.initial}</div><div><div>${esc(a.name)}</div><div style="font-size:12px;opacity:.7">${esc(a.email)}</div></div></div>
    <div class="tm-btns"><button id="tm-switch">사용자 전환</button><button id="tm-lock">잠금</button></div>
    <div class="tm-date">${now().getFullYear()}년 ${fmtDate(now())} · 배터리 23%</div>`;
  m.classList.remove('hidden');
  $('#tm-switch').onclick = showLogin;
  $('#tm-lock').onclick = showLogin;
});
function closeTray() { $('#tray-menu').classList.add('hidden'); }
document.addEventListener('click', e => { if (!e.target.closest('#tray-menu')) closeTray(); });

// ---------------------------------------------------------------- 바탕화면 아이콘
function renderIcons() {
  const box = $('#icons'); box.innerHTML = '';
  for (const it of DESKTOP[account]) {
    const d = h(`<div class="dicon"><div class="ic">${icon(it.ico, it.label)}</div><div>${esc(it.name)}</div></div>`);
    d.addEventListener('click', () => { box.querySelectorAll('.dicon').forEach(x => x.classList.remove('sel')); d.classList.add('sel'); });
    d.addEventListener('dblclick', () => activate(it));
    // 터치 화면: 한 번 탭으로도 열기
    d.addEventListener('touchend', e => { e.preventDefault(); activate(it); });
    box.appendChild(d);
  }
}
function activate(it) {
  if (it.app) openApp(it.app, it.arg ? { folder: it.arg } : {});
  else if (it.file) openFile(FILES[account][it.file[0]][it.file[1]]);
}

// ---------------------------------------------------------------- 선반
const APPS = {
  browser: { title: '브라우저', ico: 'browser', w: 1000, h: 620, only: 'work' },
  messenger: { title: 'JIN 메신저', ico: 'msg', label: 'JIN', w: 820, h: 560, only: 'work' },
  files: { title: '파일', ico: 'files', w: 860, h: 520 },
};
function pinned() { return Object.keys(APPS).filter(k => !APPS[k].only || APPS[k].only === account); }
function renderShelf() {
  const box = $('#sh-apps'); box.innerHTML = '';
  for (const k of pinned()) {
    const b = h(`<div class="sh-app" data-app="${k}" title="${APPS[k].title}">${icon(APPS[k].ico, APPS[k].label)}</div>`);
    b.onclick = () => {
      const w = state[account].wins.find(x => x.app === k);
      if (!w) return openApp(k);
      if (w.el.classList.contains('min')) { w.el.classList.remove('min'); focus(w); }
      else if (w.el.classList.contains('focus')) w.el.classList.add('min');
      else focus(w);
      updateShelf();
    };
    box.appendChild(b);
  }
  updateShelf();
}
function updateShelf() {
  document.querySelectorAll('.sh-app').forEach(b => {
    const w = state[account].wins.find(x => x.app === b.dataset.app);
    b.classList.toggle('open', !!w);
    b.classList.toggle('active', !!w && w.el.classList.contains('focus'));
  });
}

// ---------------------------------------------------------------- 창 관리
let z = 10, cascade = 0;
function makeWindow({ app, title, ico, label, w = 800, h: hh = 520 }) {
  const W = innerWidth, H = innerHeight - 48;
  w = Math.min(w, W - 40); hh = Math.min(hh, H - 30);
  const x = Math.max(10, (W - w) / 2 + (cascade % 5) * 26 - 50), y = Math.max(10, (H - hh) / 2 + (cascade % 5) * 22 - 30);
  cascade++;
  const el = h(`<div class="win" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px">
    <div class="wbar"><div class="wi">${icon(ico, label)}</div><div class="wt">${esc(title)}</div>
      <button class="wbtn mn" title="최소화">—</button><button class="wbtn mx" title="최대화">☐</button><button class="wbtn x" title="닫기">✕</button></div>
    <div class="wbody"></div></div>`);
  const win = { el, app, body: el.querySelector('.wbody'), setTitle: t => { el.querySelector('.wt').textContent = t; } };
  el.addEventListener('mousedown', () => focus(win));
  el.querySelector('.x').onclick = e => { e.stopPropagation(); closeWin(win); };
  el.querySelector('.mn').onclick = e => { e.stopPropagation(); el.classList.add('min'); el.classList.remove('focus'); updateShelf(); };
  el.querySelector('.mx').onclick = e => { e.stopPropagation(); el.classList.toggle('max'); };
  const bar = el.querySelector('.wbar');
  bar.addEventListener('dblclick', () => el.classList.toggle('max'));
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('.wbtn') || el.classList.contains('max')) return;
    const sx = e.clientX - el.offsetLeft, sy = e.clientY - el.offsetTop;
    bar.setPointerCapture(e.pointerId);
    const mv = ev => { el.style.left = Math.min(Math.max(ev.clientX - sx, -w + 120), innerWidth - 120) + 'px'; el.style.top = Math.min(Math.max(ev.clientY - sy, 0), innerHeight - 90) + 'px'; };
    const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
  });
  $('#wins').appendChild(el);
  state[account].wins.push(win);
  focus(win);
  return win;
}
function focus(win) {
  state[account].wins.forEach(w => w.el.classList.remove('focus'));
  win.el.classList.add('focus'); win.el.style.zIndex = ++z; updateShelf();
}
function closeWin(win) {
  win.el.remove();
  state[account].wins = state[account].wins.filter(w => w !== win);
  updateShelf();
}

// ---------------------------------------------------------------- 앱 열기
function openApp(app, arg = {}) {
  const existing = state[account].wins.find(w => w.app === app);
  if (existing) {
    existing.el.classList.remove('min'); focus(existing);
    if (existing.api) existing.api(arg);
    return existing;
  }
  const A = APPS[app];
  const win = makeWindow({ app, title: A.title, ico: A.ico, label: A.label, w: A.w, h: A.h });
  ({ browser: Browser, messenger: Messenger, files: Files })[app](win, arg);
  return win;
}
function openFile(f) {
  if (!f) return;
  if (f.type === 'image') {
    const isDoc = !!f.asDoc;
    const win = makeWindow({ app: 'viewer:' + f.name, title: f.name, ico: f.ico, label: f.label, w: isDoc ? 900 : 960, h: isDoc ? 640 : 620 });
    const put = src => { win.body.innerHTML = `<div class="iv ${isDoc ? 'doc' : ''}"><img src="${src}" alt=""></div>`; };
    if (f.src === 'WALLPAPER') wallpaperSrc(put); else put(f.src);
  } else if (f.type === 'sheet') {
    const win = makeWindow({ app: 'sheet:' + f.name, title: f.name + ' - 스프레드시트', ico: 'sheet', label: 'X', w: 980, h: 600 });
    Sheet(win, SHEETS[f.sheet]);
  } else if (f.type === 'doc') {
    const win = makeWindow({ app: 'doc:' + f.name, title: f.name, ico: f.ico, label: f.label, w: 820, h: 600 });
    win.body.innerHTML = `<div class="dv"><div class="pg">${DOCS[f.doc]}</div></div>`;
  } else {
    const win = makeWindow({ app: 'none:' + f.name, title: f.name, ico: f.ico, label: f.label, w: 440, h: 260 });
    win.body.innerHTML = `<div class="dlg"><div class="big">📄</div>이 파일 형식은 미리 볼 수 없습니다.<br><span style="font-size:12px;color:#888">${esc(f.name)}</span></div>`;
  }
}

// ---------------------------------------------------------------- 알림
function toast(title, text, onclick) {
  const t = h(`<div class="toast">${icon('msg', 'JIN')}<div><b>${esc(title)}</b><div>${esc(text)}</div></div></div>`);
  t.onclick = () => { t.remove(); onclick && onclick(); };
  $('#desktop').appendChild(t);
  setTimeout(() => t.remove(), 7000);
}

// =================================================================== 브라우저
function Browser(win, arg) {
  const tabs = []; let cur = 0;
  win.body.innerHTML = `<div class="br"><div class="br-tabs"></div>
    <div class="br-bar"><button class="bk" title="뒤로">←</button><button class="fw" title="앞으로">→</button><button class="rl" title="새로고침">↻</button>
      <input class="br-url" spellcheck="false"><button class="hs" title="방문 기록">⋮</button></div>
    <div class="br-page"></div></div>`;
  const tabBox = $('.br-tabs', win.body), url = $('.br-url', win.body), page = $('.br-page', win.body);

  function newTab(loc) { tabs.push({ hist: [loc], i: 0 }); cur = tabs.length - 1; render(); }
  function go(loc) { const t = tabs[cur]; t.hist = t.hist.slice(0, t.i + 1); t.hist.push(loc); t.i++; render(); }
  function locOf() { const t = tabs[cur]; return t.hist[t.i]; }

  function titleOf(loc) {
    if (loc === 'home') return '서치온';
    if (loc === 'history') return '방문 기록';
    if (loc.startsWith('search:')) return `${loc.slice(7)} - 서치온 검색`;
    return PAGES[loc] ? PAGES[loc].title : '페이지';
  }
  function urlOf(loc) {
    if (loc === 'home') return 'searchon.co.kr';
    if (loc === 'history') return 'browser://history';
    if (loc.startsWith('search:')) return 'searchon.co.kr/search?q=' + loc.slice(7);
    return PAGES[loc] ? PAGES[loc].url : '';
  }

  function render() {
    tabBox.innerHTML = '';
    tabs.forEach((t, i) => {
      const loc = t.hist[t.i];
      const el = h(`<div class="br-tab ${i === cur ? 'on' : ''}"><span>${esc(titleOf(loc))}</span><span class="tx">✕</span></div>`);
      el.onclick = () => { cur = i; render(); };
      el.querySelector('.tx').onclick = e => { e.stopPropagation(); tabs.splice(i, 1); if (!tabs.length) return closeWin(win); cur = Math.min(cur, tabs.length - 1); render(); };
      tabBox.appendChild(el);
    });
    const nb = h('<div class="br-new" title="새 탭">＋</div>'); nb.onclick = () => newTab('home'); tabBox.appendChild(nb);
    const loc = locOf(), t = tabs[cur];
    url.value = urlOf(loc);
    $('.bk', win.body).disabled = t.i === 0; $('.fw', win.body).disabled = t.i >= t.hist.length - 1;
    win.setTitle(titleOf(loc));
    page.scrollTop = 0;
    if (loc === 'home') renderHome();
    else if (loc === 'history') renderHistory();
    else if (loc.startsWith('search:')) renderSearch(loc.slice(7));
    else renderPage(loc);
  }

  $('.bk', win.body).onclick = () => { const t = tabs[cur]; if (t.i > 0) { t.i--; render(); } };
  $('.fw', win.body).onclick = () => { const t = tabs[cur]; if (t.i < t.hist.length - 1) { t.i++; render(); } };
  $('.rl', win.body).onclick = () => render();
  $('.hs', win.body).onclick = () => go('history');
  url.onkeydown = e => {
    if (e.key !== 'Enter') return;
    const v = url.value.trim(); if (!v) return;
    const hit = Object.keys(PAGES).find(k => PAGES[k].url === v.replace(/^https?:\/\//, ''));
    if (hit) go(hit); else if (/history/.test(v)) go('history'); else if (/^searchon\.co\.kr\/?$/.test(v)) go('home');
    else go('search:' + v.replace(/^searchon\.co\.kr\/search\?q=/, ''));
  };
  url.onfocus = () => url.select();

  // 검색창 + 자동완성
  function searchBox(value = '') {
    const box = h(`<div class="se-box"><input value="${esc(value)}" placeholder="검색어를 입력하세요" spellcheck="false"><button class="go">⌕</button></div>`);
    const inp = box.querySelector('input');
    let sug = null, hl = -1, opts = [];
    const close = () => { sug && sug.remove(); sug = null; hl = -1; };
    const run = q => { q = q.trim(); if (q) { close(); go('search:' + q); } };
    inp.addEventListener('input', () => {
      close();
      const v = inp.value.trim(); if (!v) return;
      const m = SUGGEST.find(s => s.match.some(k => v.toLowerCase().includes(k.toLowerCase())));
      if (!m) return;
      sug = h('<div class="se-sug"></div>'); opts = [];
      m.history.forEach(t => { const d = h(`<div><span class="k">🕘 기록</span>${esc(t)}</div>`); d.onmousedown = e => { e.preventDefault(); run(t); }; sug.appendChild(d); opts.push([d, t]); });
      if (m.related.length) sug.appendChild(h('<div class="sec">관련 검색어</div>'));
      m.related.forEach(t => { const d = h(`<div><span class="k">🔍 관련</span>${esc(t)}</div>`); d.onmousedown = e => { e.preventDefault(); run(t); }; sug.appendChild(d); opts.push([d, t]); });
      box.appendChild(sug);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') return run(hl >= 0 ? opts[hl][1] : inp.value);
      if (!sug || !opts.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); hl = (hl + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
        opts.forEach(([d], i) => d.classList.toggle('hl', i === hl));
      }
      if (e.key === 'Escape') close();
    });
    inp.addEventListener('blur', () => setTimeout(close, 150));
    box.querySelector('.go').onclick = () => run(inp.value);
    return box;
  }
  const logo = '<div class="se-logo"><b>Search</b><i>On</i></div>';

  function renderHome() {
    page.innerHTML = `<div class="se-home">${logo}</div>`;
    const sb = searchBox(); $('.se-home', page).appendChild(sb);
    setTimeout(() => sb.querySelector('input').focus(), 30);
  }
  function lookup(q) {
    let k = norm(q), r = SEARCH[k], guard = 0;
    while (r && r.alias && guard++ < 5) r = SEARCH[r.alias];
    return r;
  }
  function renderSearch(q) {
    page.innerHTML = `<div class="se-top">${logo}</div>
      <div class="se-tabs"><span class="on">통합</span><span>뉴스</span><span>이미지</span><span>블로그</span><span>카페</span></div><div class="se-res"></div>`;
    $('.se-top', page).appendChild(searchBox(q));
    const res = $('.se-res', page), r = lookup(q);
    if (!r) {
      res.innerHTML = `<div class="se-none">‘<b>${esc(q)}</b>’에 대한 검색 결과가 없습니다.<br>· 단어의 철자가 정확한지 확인해 보세요.<br>· 검색어의 단어 수를 줄이거나, 다른 검색어로 검색해 보세요.</div>`;
      return;
    }
    let out = `<div class="se-count">검색결과 ${esc(r.count || '')}</div>`;
    if (!r.results.length) out += `<div class="se-none">${esc(r.none || '검색 결과가 없습니다.')}</div>`;
    for (const id of r.results) {
      const p = PAGES[id];
      out += `<div class="se-item"><div class="u">${esc(p.site)} › ${esc(p.url)}</div><div class="t" data-id="${id}">${esc(p.title)}</div>
        <div class="s">${p.date ? `<span class="d">${esc(p.date)} — </span>` : ''}${esc(p.snippet)}</div></div>`;
    }
    if (r.related && r.related.length) out += `<div class="se-rel"><b>관련 검색어</b><div>${r.related.map(t => `<span data-q="${esc(t)}">${esc(t)}</span>`).join('')}</div></div>`;
    res.innerHTML = out;
    res.querySelectorAll('.t').forEach(el => el.onclick = () => go(el.dataset.id));
    res.querySelectorAll('.se-rel span').forEach(el => el.onclick = () => go('search:' + el.dataset.q));
  }
  function renderPage(id) {
    const p = PAGES[id];
    page.innerHTML = `<div class="art"><div class="art-mast"><span class="m">${esc(p.site)}</span><span>${esc(p.url)}</span></div>${p.body}</div>`;
  }
  function renderHistory() {
    let out = '<div class="hist"><h2>방문 기록</h2>';
    for (const d of HISTORY) {
      out += `<div class="day"><h4>${esc(d.day)}</h4>`;
      for (const [tm, loc, ttl] of d.items) {
        const title = ttl || (PAGES[loc] && PAGES[loc].title) || loc;
        const u = loc.startsWith('search:') ? 'searchon.co.kr' : (PAGES[loc] ? PAGES[loc].url.split('/')[0] : '');
        out += `<div class="row" data-loc="${esc(loc)}"><span class="tm">${tm}</span><span class="ti">${esc(title)}</span><span class="ur">${esc(u)}</span></div>`;
      }
      out += '</div>';
    }
    page.innerHTML = out + '</div>';
    page.querySelectorAll('.row').forEach(el => el.onclick = () => go(el.dataset.loc));
  }

  win.api = a => { if (a.q) go('search:' + a.q); };
  newTab(arg.q ? 'search:' + arg.q : 'home');
}

// =================================================================== 메신저
function Messenger(win, arg) {
  win.body.innerHTML = `<div class="ms"><div class="ms-list"><div class="ms-head">JIN 메신저 <span style="font-size:12px;color:#888;font-weight:400">이찬호</span></div></div>
    <div class="ms-chat"><div class="ms-empty">대화를 선택하세요</div></div></div>`;
  const list = $('.ms-list', win.body), chat = $('.ms-chat', win.body);
  let curId = null;
  const last = c => c.msgs.filter(m => m.text).slice(-1)[0];
const av = (c, st = '') => `<div class="ms-av ${c.img ? 'photo' : ''}" style="background:${c.img ? `url('${c.img}')` : c.color};${st}">${esc(c.av)}</div>`;
  function renderList() {
    list.querySelectorAll('.ms-item').forEach(x => x.remove());
    for (const c of CHATS) {
      const l = last(c), unread = c.unread && !chatRead[c.id];
      const it = h(`<div class="ms-item ${c.id === curId ? 'on' : ''}">${av(c)}
        <div class="ms-mid"><div class="ms-nm">${esc(c.name)}</div><div class="ms-pv">${esc(l ? l.text.split('\n')[0] : '')}</div></div>
        <div class="ms-rt">${esc(l ? l.t : '')}${unread ? `<br><span class="ms-badge">${c.unread}</span>` : ''}</div></div>`);
      it.onclick = () => openChat(c.id);
      list.appendChild(it);
    }
  }
  function openChat(id) {
    curId = id; chatRead[id] = true;
    const c = CHATS.find(x => x.id === id);
    let out = `<div class="ms-chat-h">${esc(c.name)}<small>${esc(c.sub || '')}</small></div><div class="ms-log">`;
    for (const m of c.msgs) {
      if (m.day) { out += `<div class="ms-day"><span>${esc(m.day)}</span></div>`; continue; }
      if (m.from === 'me') out += `<div class="ms-row me"><div class="ms-bub">${esc(m.text)}</div><div class="ms-meta">${esc(m.t)}</div></div>`;
      else out += `${m.who ? `<div class="ms-nm2">${esc(m.who)}</div>` : ''}<div class="ms-row">${av(c, 'width:36px;height:36px;font-size:13px')}<div class="ms-bub">${esc(m.text)}</div><div class="ms-meta">${esc(m.t)}</div></div>`;
    }
    out += `</div><div class="ms-input"><div>메시지를 입력할 수 없습니다 (읽기 전용)</div></div>`;
    chat.innerHTML = out;
    const log = $('.ms-log', chat); log.scrollTop = log.scrollHeight;
    renderList();
  }
  win.api = a => { if (a.chat) openChat(a.chat); };
  renderList();
  if (arg.chat) openChat(arg.chat);
}

// =================================================================== 파일
function Files(win, arg) {
  const F = FILES[account];
  const folders = Object.keys(F).filter(k => k !== '내 파일');
  win.body.innerHTML = `<div class="fm"><div class="fm-side"></div><div class="fm-main"><div class="fm-path"></div><div style="flex:1;overflow:auto"><table class="fm-table"></table></div></div></div>`;
  const side = $('.fm-side', win.body), path = $('.fm-path', win.body), table = $('.fm-table', win.body);
  let cur = arg.folder || '내 파일';
  function render() {
    side.innerHTML = '';
    ['내 파일', ...folders].forEach(f => {
      const d = h(`<div class="${f === cur ? 'on' : ''}">${f === '내 파일' ? '🖥' : '📁'} ${esc(f)}</div>`);
      d.onclick = () => { cur = f; render(); };
      side.appendChild(d);
    });
    path.textContent = cur === '내 파일' ? `내 파일 (${ACCOUNTS[account].tag})` : `내 파일 › ${cur}`;
    let rows = '<tr><th>이름</th><th>크기</th><th>수정한 날짜</th></tr>';
    if (cur === '내 파일') {
      folders.forEach(f => { rows += `<tr class="f" data-folder="${esc(f)}"><td><div class="nmc"><span class="mi">${icon('files')}</span>${esc(f)}</div></td><td>—</td><td>—</td></tr>`; });
    } else {
      F[cur].forEach((f, i) => { rows += `<tr class="f" data-i="${i}"><td><div class="nmc"><span class="mi">${icon(f.ico, f.label)}</span>${esc(f.name)}</div></td><td>${esc(f.size)}</td><td>${esc(f.date)}</td></tr>`; });
      if (!F[cur].length) rows += '<tr><td colspan="3" style="color:#999;padding:30px 16px">비어 있음</td></tr>';
    }
    table.innerHTML = rows;
    table.querySelectorAll('tr.f').forEach(tr => {
      const openIt = () => { if (tr.dataset.folder) { cur = tr.dataset.folder; render(); } else openFile(F[cur][+tr.dataset.i]); };
      tr.ondblclick = openIt; tr.addEventListener('touchend', e => { e.preventDefault(); openIt(); });
      tr.onclick = () => { table.querySelectorAll('tr').forEach(x => x.style.background = ''); tr.style.background = '#e3ecfd'; };
    });
    win.setTitle('파일 — ' + (cur === '내 파일' ? '내 파일' : cur));
  }
  win.api = a => { if (a.folder) { cur = a.folder; render(); } };
  render();
}

// =================================================================== 스프레드시트
function Sheet(win, S) {
  let ti = 0;
  const L = n => String.fromCharCode(65 + n);
  function render() {
    const T = S.tabs[ti];
    const cols = Math.max(T.head.length, 8);
    let g = '<table><tr><td class="h"></td>' + Array.from({ length: cols }, (_, i) => `<td class="h">${L(i)}</td>`).join('') + '</tr>';
    let r = 1;
    g += `<tr><td class="h">${r++}</td><td class="ttl" colspan="${cols}">${esc(T.title)}</td></tr>`;
    if (T.head.length) g += `<tr><td class="h">${r++}</td>${T.head.map(x => `<td class="th">${esc(x)}</td>`).join('')}${'<td></td>'.repeat(cols - T.head.length)}</tr>`;
    T.rows.forEach((row, ri) => {
      g += `<tr><td class="h">${r++}</td>` + row.map((v, ci) => `<td class="${(T.num || []).includes(ci) ? 'num' : ''} ${T.sel && T.sel[0] === ri && T.sel[1] === ci ? 'sel' : ''}">${esc(v)}</td>`).join('') + '<td></td>'.repeat(cols - row.length) + '</tr>';
    });
    for (let k = 0; k < 14; k++) g += `<tr><td class="h">${r++}</td>${'<td></td>'.repeat(cols)}</tr>`;
    g += '</table>';
    win.body.innerHTML = `<div class="xs"><div class="xs-rib"><span>파일</span><span><b>홈</b></span><span>삽입</span><span>수식</span><span>데이터</span><span>보기</span></div>
      <div class="xs-tool">맑은 고딕 ▾ 11 ▾ &nbsp; <b>B</b> <i>I</i> <u>U</u> &nbsp;│ 병합 │ % , │ 정렬</div>
      <div class="xs-fx"><span>A1</span><span>fx &nbsp;${esc(T.title)}</span></div>
      <div class="xs-grid">${g}</div>
      <div class="xs-tabs">${S.tabs.map((t, i) => `<span class="${i === ti ? 'on' : ''}" data-i="${i}">${esc(t.name)}</span>`).join('')}<span style="color:#999">⊕</span></div></div>`;
    win.body.querySelectorAll('.xs-tabs span[data-i]').forEach(s => s.onclick = () => { ti = +s.dataset.i; render(); });
  }
  render();
}

// 진행요원용: Ctrl + Shift + R → 처음 상태로
document.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'R' || e.key === 'r')) { e.preventDefault(); location.reload(); } });
})();
