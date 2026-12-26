(function () {
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dbn = (f, ms) => { let t = 0; return e => { clearTimeout(t); t = setTimeout(() => f(e), ms); }; };
const fmt = ms => {
  ms = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(ms / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
};
const ICONS = {
  play: 'M8 5v14l11-7z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
  next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
  prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
  shuffle: 'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  repeat1: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z',
  queue: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
  clock: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  down: 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  note: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  lib: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z',
  list: 'M14 10H2v2h12v-2zm0-4H2v2h12V6zM2 16h8v-2H2v2zm19.5-4.5L17 16.5l-2.5-2.5-1.5 1.5 4 4 6-6-1.5-1.5z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  sort: 'M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z',
  refresh: 'M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  drag: 'M20 9H4v2h16V9zM4 15h16v-2H4v2z',
  image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  hearto: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'
};
const ic = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24"><path d="' + ICONS[n] + '"/></svg>';

let toastT = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('act');
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 1900);
}

function snack(msg, undo) {
  const t = $('#toast');
  t.innerHTML = '<span>' + esc(msg) + '</span><button id="tundo">Desfazer</button>';
  t.classList.add('show', 'act');
  clearTimeout(toastT);
  $('#tundo').onclick = () => { clearTimeout(toastT); t.classList.remove('show'); undo(); };
  toastT = setTimeout(() => t.classList.remove('show'), store.data.settings.ap.snackSec * 1000);
}
function copyText(txt) {
  const done = () => toast('Copiado');
  const fallback = () => {
    const a = document.createElement('textarea');
    a.value = txt; a.style.cssText = 'position:fixed;opacity:0;-webkit-user-select:text;user-select:text';
    document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); } catch (e) {  }
    a.remove(); done();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
  else fallback();
}
function marquee(el, text) {
  const A = store.data.settings.ap, spd = A.marquee;
  if (spd === 'off') { el.textContent = text; el.style.textOverflow = 'ellipsis'; return; }
  el.style.textOverflow = '';
  el.innerHTML = '<span>' + esc(text) + '</span>';
  const sp = el.firstChild;
  requestAnimationFrame(() => {
    const o = sp.scrollWidth - el.clientWidth;
    if (o <= 2) return;
    if (A.mqStyle === 'loop') {
      const gap = 44, w = sp.scrollWidth + gap, pps = { slow: 22, normal: 34, fast: 55 }[spd] || 34;
      const part = '<span style="padding-right:' + gap + 'px">' + esc(text) + '</span>';
      el.innerHTML = '<span class="mqt" style="--w:' + (-w) + 'px;animation-duration:' + (w / pps / 0.88).toFixed(2) + 's">' + part + part + '</span>';
      return;
    }
    sp.style.setProperty('--mx', -o + 'px');
    sp.style.animationDuration = Math.max(5, o / 22 + 4) * ({ slow: 1.6, normal: 1, fast: 0.6 }[spd] || 1) + 's';
    sp.classList.add('mq');
  });
}

function searchBox(id, ph, val) {
  return '<div class="search">' + ic('search') + '<input id="' + id + '" placeholder="' + ph + '" value="' + esc(val) + '"><button class="xb' + (val ? '' : ' off') + '" data-x="' + id + '">' + ic('close') + '</button></div>';
}

const VERSION = '1.0.0';
const ACC = [['#ff4a4a', 'Vermelho'], ['#ff8a3d', 'Laranja'], ['#f2b632', 'Âmbar'], ['#3ecf8e', 'Verde'], ['#2bc4c4', 'Turquesa'], ['#4a9dff', 'Azul'], ['#9b7bff', 'Violeta'], ['#ff6fae', 'Rosa']];
let coverRGB = null, coverImg = '';
const AP = () => store.data.settings.ap;
let paintedMode = '';
function themeMode() {
  const A = AP();
  if (A.mode !== 'auto') return A.mode;
  const d = new Date(), now = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const light = A.dayAt <= A.nightAt ? now >= A.dayAt && now < A.nightAt : now >= A.dayAt || now < A.nightAt;
  return light ? 'light' : A.night;
}
function followClock() { if (AP().mode === 'auto' && themeMode() !== paintedMode) applyTheme(); }
function rgbHS(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  const l = (mx + mn) / 2;
  return [h, d ? d / (1 - Math.abs(2 * l - 1)) : 0];
}
function coverAccent() {
  if (!coverRGB) return null;
  const hs = rgbHS(coverRGB[0], coverRGB[1], coverRGB[2]);
  if (hs[1] < 0.15) return null;
  return 'hsl(' + Math.round(hs[0]) + ',' + Math.round(Math.max(hs[1], 0.5) * 100) + '%,' + (themeMode() === 'light' ? 42 : 62) + '%)';
}
function setAccent() {
  const A = AP(), ca = coverAccent(), root = document.documentElement.style;
  const col = A.accentCover && ca ? ca : A.accent;
  root.setProperty('--ac', col);
  root.setProperty('--cacc', ca || A.accent);
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  root.setProperty('--onac', col.charAt(0) === '#' ? (lum(col) > 0.62 ? '#111' : '#fff') : '#111');
}
const BLUR = 18;
function blurTex(src, light) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => {
      const S = 240, r = BLUR, m = r * 3, c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.filter = 'blur(' + r + 'px)';
      x.drawImage(im, -m, -m, S + m * 2, S + m * 2);
      x.filter = 'none';
      x.fillStyle = light ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.45)';
      x.fillRect(0, 0, S, S);
      res(c.toDataURL('image/jpeg', 0.92));
    };
    im.onerror = () => res('');
    im.src = src;
  });
}
function applyInsets(o) {
  const st = document.documentElement.style;
  const top = +o.top || 0, bottom = +o.bottom || 0, kb = +o.kb || 0;
  st.setProperty('--sat', top + 'px');
  st.setProperty('--sab', (kb > 0 ? 0 : bottom) + 'px');
  st.setProperty('--kb', kb + 'px');
  document.body.classList.toggle('typing', kb > 0);
}
function paintBg() {
  const A = AP(), el = $('#fbg'), light = themeMode() === 'light', c = coverRGB;
  el.className = ''; el.style.background = ''; el.style.backgroundImage = '';
  if (c) {
    document.documentElement.style.setProperty('--glow', 'rgba(' + c.join(',') + ',.5)');
    const mf = v => Math.round(v * (light ? 0.3 : 0.32) + (light ? 178 : 12));
    document.documentElement.style.setProperty('--mcov', 'rgb(' + mf(c[0]) + ',' + mf(c[1]) + ',' + mf(c[2]) + ')');
  }
  if (A.bg === 'plain') return;
  if (A.bg === 'blur' && coverImg) { const src = coverImg; el.className = 'blur'; blurTex(src, light).then(u => { if (el.className === 'blur' && coverImg === src && u) el.style.backgroundImage = 'url("' + u + '")'; }); return; }
  if (c) {
    const f = v => Math.round(v * (light ? 0.35 : 0.55) + (light ? 166 : 0));
    el.style.background = 'linear-gradient(180deg, rgb(' + f(c[0]) + ',' + f(c[1]) + ',' + f(c[2]) + ') 0%, var(--bg) 75%)';
  }
}
function applyTheme() {
  const A = AP(), d = document.documentElement.dataset;
  const mode = paintedMode = themeMode();
  d.heart = A.heart ? '1' : '0';
  d.mode = mode; d.shape = A.shape; d.radius = A.radius; d.anim = A.anim; d.seek = A.seek;
  d.cpause = A.cpause ? '1' : '0'; d.glow = A.glow ? '1' : '0';
  d.mprev = A.miniPrev ? '1' : '0'; d.danger = A.danger ? '1' : '0';
  d.sides = A.neighbors;
  d.lshape = A.lshape; d.lthumb = A.lthumb; d.lcolor = A.lcolor;
  d.mshape = A.mshape; d.msize = A.msize; d.mnext = A.mnext ? '1' : '0'; d.martist = A.martist ? '1' : '0';
  d.mbg = A.mbg; d.mcorner = A.mcorner; d.mprog = A.mprog;
  d.ldens = A.ldens; d.lcov = A.lcov; d.lsep = A.lsep ? '1' : '0'; d.gcols = String(A.gcols);
  if (A.lcolor === 'custom') document.documentElement.style.setProperty('--lc', A.lcustom);
  else document.documentElement.style.removeProperty('--lc');
  setAccent(); paintBg();
  if (Lib) Lib.setBars({ color: mode === 'light' ? '#fafafa' : mode === 'black' ? '#000000' : '#0e0e0e', light: mode === 'light' }).catch(() => {});
}
function applyOptions() {
  const B = store.data.settings.pb;
  if (Lib) Lib.setOptions({ fadeMs: B.fadeMs, unplug: B.unplug, pauseMute: B.pauseMute, resumeMute: B.resumeMute }).catch(() => {});
}

const Cap = window.Capacitor;
const native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());

function plugin(name) {
  return new Proxy({}, {
    get: (_, m) => {
      if (m === 'then') return undefined;
      if (m === 'addListener') return (ev, cb) => Promise.resolve(Cap.addListener(name, ev, cb));
      return (opts, cb) => typeof cb === 'function'
        ? Promise.resolve(Cap.nativeCallback(name, m, opts || {}, cb))
        : Cap.nativePromise(name, m, opts || {});
    }
  });
}
const Lib = native ? plugin('Library') : null;

const store = {
  data: null,
  load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem('mp.v1')); } catch (e) { d = null; }
    this.data = Object.assign({ folders: [], playlists: [], session: null, sort: 'az', settings: {} }, d || {});
    const st = this.data.settings = Object.assign({ split: true, nosplit: [] }, this.data.settings);
    st.seps = Object.assign({ comma: true, feat: false, semi: false, amp: false, x: false, slash: false }, st.seps);
    st.ap = Object.assign({ mode: 'dark', accent: '#ff4a4a', accentCover: false, shape: 'rounded', cpause: false, glow: false, bg: 'cover', swipe: true, seek: 'thin', radius: 'normal', anim: 'normal', marquee: 'normal', mqStyle: 'loop', miniPrev: true, danger: true, snackSec: 5,
      gup: true, gdown: true, qrm: 'both', multi: true, mdown: 'close', dtap: 0, pview: true, heart: true, confirm: true, preview: true, neighbors: 'off', dayAt: '07:00', nightAt: '19:00', night: 'dark', tap: 'none', ltotal: true, lcolor: 'text', lcustom: '#ff4a4a', lshape: 'straight', lthumb: 'dot',
      mshape: 'rounded', msize: 'normal', mnext: true, martist: true, mbg: 'solid', mcorner: 'normal', mprog: 'bottom',
      ldens: 'normal', lcov: 'rounded', lsep: false, lartist: true, lalbum: true, ldur: false, gcols: 2 }, st.ap);
    if (st.ap.tap === 'like') st.ap.tap = 'none';
    if (st.ap.sides) st.ap.neighbors = 'side';
    delete st.ap.sides;
    if (st.ap.qswipe === false) st.ap.qrm = 'x';
    delete st.ap.qswipe; delete st.ap.lswipe;
    if (st.ap.lshape === 'wave') st.ap.lshape = 'round';
    st.ap.lay = Object.assign({ songs: 'list', artists: 'list', albums: 'grid', playlists: 'list' }, st.ap.lay);
    st.nav = Object.assign({ order: ['lib', 'se', 'pl', 'fo'], off: {} }, st.nav);
    st.pb = Object.assign({ fadeMs: 0, unplug: true, sleepDef: 0, pauseMute: false, resumeMute: false }, st.pb);
    delete st.pb.closeBtn;
    this.data.edits = this.data.edits || {};
    st.lb = Object.assign({ auto: true, minSec: 0, titleFrom: 'tags', shuf: true }, st.lb);
    if (st.lb.shufBtn === 'off') st.lb.shuf = false;
    delete st.lb.shufBtn; delete st.lb.share;
  },
  save() {
    try { localStorage.setItem('mp.v1', JSON.stringify(this.data)); } catch (e) {  }
  }
};

const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('mp-covers', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('c');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  return {
    get: k => open().then(db => new Promise(res => {
      const q = db.transaction('c').objectStore('c').get(k);
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(undefined);
    })).catch(() => undefined),
    set: (k, v) => open().then(db => { db.transaction('c', 'readwrite').objectStore('c').put(v, k); }).catch(() => {}),
    clearCovers: () => open().then(db => new Promise(res => {
      const tx = db.transaction('c', 'readwrite'), rq = tx.objectStore('c').openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { if (String(c.key).indexOf('pl:') !== 0) c.delete(); c.continue(); } };
      tx.oncomplete = () => res(); tx.onerror = () => res();
    })).catch(() => {})
  };
})();

let all = [];
let lib = [];
const byPath = new Map();
let lastScan = 0;

const fileName = p => p.split('/').pop().replace(/\.[^.]+$/, '');
const shortPath = p => p.replace(/^\/storage\/emulated\/0\/?/, '') || 'Armazenamento interno';
const inFolder = (t, f) => t.folder === f.path || (f.sub && t.folder.indexOf(f.path + '/') === 0);
const countIn = f => all.filter(t => inFolder(t, f)).length;

function applyEdit(t) {
  if (t.ra === undefined) { t.ra = t.artist; t.rl = t.album; }
  const e = store.data.edits[t.path] || {};
  t.title = e.title || (store.data.settings.lb.titleFrom === 'file' ? '' : t.tag) || fileName(t.path);
  t.artist = e.artist !== undefined ? e.artist : t.ra;
  t.album = e.album !== undefined ? e.album : t.rl;
}

function rebuild() {
  all.forEach(applyEdit);
  const fs = store.data.folders;
  const mn = store.data.settings.lb.minSec * 1000;
  lib = all.filter(t => t.duration >= mn && fs.some(f => f.on !== false && inFolder(t, f)));
  byPath.clear();
  all.forEach(t => byPath.set(t.path, t));
  lib = sortTracks(lib, store.data.sort);
}

async function scan() {
  const r = await Lib.scan();
  all = (r.tracks || []).map(t => ({
    id: t.id, uri: t.uri, path: t.path, folder: t.folder,
    tag: t.title || '', title: (store.data.settings.lb.titleFrom === 'file' ? '' : t.title) || fileName(t.path), artist: t.artist || '', album: t.album || '',
    duration: t.duration | 0, added: t.added | 0
  }));
  lastScan = Date.now();
  rebuild();
  idb.set('lib', all);
}

const sig = a => a.length + ':' + a.reduce((x, t) => (x * 31 + t.id) | 0, 7);

function groupBy(arr, fn) {
  const m = new Map();
  arr.forEach(t => { const k = fn(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); });
  return m;
}
const byName = new Intl.Collator('pt', { sensitivity: 'base' }).compare;
const plain = new Map();
const norm = x => {
  let v = plain.get(x);
  if (v === undefined) {
    v = x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    plain.set(x, v);
  }
  return v;
};
function artistsOf(t) {
  const raw = (t.artist || '').trim();
  if (!raw) return ['Artista desconhecido'];
  const S = store.data.settings;
  if (!S.split) return [raw];
  let txt = raw;
  const keep = [];
  S.nosplit.slice().sort((a, b) => b.length - a.length).forEach(n => {
    const i = txt.toLowerCase().indexOf(n.toLowerCase());
    if (i >= 0) { keep.push(txt.substr(i, n.length)); txt = txt.slice(0, i) + '\u0002' + (keep.length - 1) + '\u0003' + txt.slice(i + n.length); }
  });
  const parts = [];
  if (S.seps.comma) parts.push(',');
  if (S.seps.semi) parts.push(';');
  if (S.seps.slash) parts.push('/');
  if (S.seps.amp) parts.push('&');
  if (S.seps.feat) parts.push('\\s+(?:feat\\.?|ft\\.?|featuring)\\s+');
  if (S.seps.x) parts.push('\\s+x\\s+');
  let out = parts.length ? txt.split(new RegExp(parts.join('|'), 'i')) : [txt];
  out = out.map(x => x.replace(/\u0002(\d+)\u0003/g, (m, k) => keep[+k]).trim()).filter(Boolean);
  return out.length ? out : [raw];
}
function artistGroups(list) {
  const m = new Map();
  list.forEach(t => artistsOf(t).forEach(n => {
    const k = norm(n);
    let g = m.get(k);
    if (!g) { g = { name: n, tracks: [] }; m.set(k, g); }
    if (g.tracks.indexOf(t) < 0) g.tracks.push(t);
  }));
  return m;
}
const albumKey = t => (t.album || 'Sem álbum') + '\u0001' + (t.artist || '');

const coverMem = new Map();
const coverPend = new Map();
const coverQ = [];
let coverActive = 0;

const dataToBlob = u => fetch(u).then(r => r.blob());
function getCover(t) {
  if (coverMem.has(t.path)) return Promise.resolve(coverMem.get(t.path));
  if (coverPend.has(t.path)) return coverPend.get(t.path);
  const p = new Promise(resolve => { coverQ.push({ t: t, resolve: resolve }); pump(); });
  coverPend.set(t.path, p);
  return p;
}
function pump() {
  while (coverActive < 3 && coverQ.length) {
    const job = coverQ.pop();
    coverActive++;
    (async () => {
      let d = await idb.get(job.t.path);
      if (d === undefined) {
        try { const r = await Lib.cover({ uri: job.t.uri, size: 200, quality: 72 }); d = r.data ? await dataToBlob(r.data) : ''; } catch (e) { d = ''; }
        idb.set(job.t.path, d);
      } else if (typeof d === 'string' && d) {
        try { d = await dataToBlob(d); } catch (e) { d = ''; }
      }
      const url = d ? URL.createObjectURL(d) : '';
      coverMem.set(job.t.path, url);
      coverPend.delete(job.t.path);
      coverActive--;
      job.resolve(url);
      pump();
    })();
  }
}
const bigMem = new Map();
const bigPend = new Map();
const decode = u => {
  if (!u || !window.Image) return Promise.resolve(u);
  const im = new Image();
  im.src = u;
  return im.decode ? im.decode().then(() => u, () => u) : Promise.resolve(u);
};
function getBigCover(t) {
  if (bigMem.has(t.path)) {
    const u = bigMem.get(t.path);
    bigMem.delete(t.path); bigMem.set(t.path, u);
    return Promise.resolve(u);
  }
  if (bigPend.has(t.path)) return bigPend.get(t.path);
  const p = Lib.cover({ uri: t.uri, size: 720, quality: 85 })
    .then(r => r.data ? dataToBlob(r.data).then(b => URL.createObjectURL(b)) : '')
    .catch(() => '')
    .then(decode)
    .then(u => {
      bigPend.delete(t.path);
      bigMem.set(t.path, u);
      if (bigMem.size > 10) { const k = bigMem.keys().next().value, old = bigMem.get(k); if (old) URL.revokeObjectURL(old); bigMem.delete(k); }
      return u;
    });
  bigPend.set(t.path, p);
  return p;
}
function preloadAround() {
  const n = P.order.length;
  [1, -1, 2].forEach(d => {
    let i = P.qi + d;
    if (P.repeat === 1 && n) i = (i + n) % n;
    const t = i >= 0 && i < n ? byPath.get(P.order[i]) : null;
    if (t) getCover(t).then(decode).then(() => getBigCover(t));
  });
}
function setCover(el, d) {
  if (!el) return;
  if (d) { el.style.backgroundImage = 'url("' + d + '")'; el.classList.add('has'); }
  else { el.style.backgroundImage = ''; el.classList.remove('has'); }
}
const onSeen = (es, io) => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  const el = e.target;
  const t = byPath.get(el.dataset.p);
  if (t) getCover(t).then(d => setCover(el, d));
});
const coverIO = new IntersectionObserver(es => onSeen(es, coverIO), { rootMargin: '300px' });
const listIO = new IntersectionObserver(es => onSeen(es, listIO), { root: document.querySelector('#main'), rootMargin: '500px 0px' });
let onScreen = new Set();
function noteOnScreen(m) {
  const edge = window.innerHeight;
  onScreen = new Set();
  m.querySelectorAll('.cov.has[data-p]').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < edge) onScreen.add(el.dataset.p);
  });
}
function lazyCovers(root) {
  root.querySelectorAll('.cov[data-p]:not([data-o])').forEach(el => {
    el.dataset.o = '1';
    const ready = onScreen.has(el.dataset.p) && coverMem.get(el.dataset.p);
    if (ready) setCover(el, ready);
    else (el.closest('#main') ? listIO : coverIO).observe(el);
  });
}
function tint(src) {
  return new Promise(res => {
    if (!src) return res(null);
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 8;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0, 8, 8);
        const d = x.getImageData(0, 0, 8, 8).data;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
        const n = d.length / 4;
        res([r / n | 0, g / n | 0, b / n | 0]);
      } catch (e) { res(null); }
    };
    im.onerror = () => res(null);
    im.src = src;
  });
}

const PL = {
  liked(path) { const p = this.find('fav'); return !!p && p.tracks.indexOf(path) >= 0; },
  like(path) {
    let p = this.find('fav');
    if (!p) { p = { id: 'fav', name: 'Curtidas', tracks: [] }; this.all.unshift(p); }
    const i = p.tracks.indexOf(path);
    if (i >= 0) p.tracks.splice(i, 1); else p.tracks.push(path);
    store.save(); return i < 0;
  },
  get all() { return store.data.playlists; },
  find(id) { return this.all.find(p => p.id === id); },
  create(name) {
    const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name, tracks: [] };
    this.all.push(p); store.save(); return p;
  },
  add(id, paths) {
    const p = this.find(id); if (!p) return 0;
    let n = 0;
    paths.forEach(x => { if (p.tracks.indexOf(x) < 0) { p.tracks.push(x); n++; } });
    store.save(); return n;
  },
  remove(id, path) { const p = this.find(id); if (p) { p.tracks = p.tracks.filter(x => x !== path); store.save(); } },
  rename(id, name) { const p = this.find(id); if (p) { p.name = name; store.save(); } },
  del(id) { store.data.playlists = this.all.filter(p => p.id !== id); store.save(); },
  tracks(p) { return p.tracks.map(x => byPath.get(x)).filter(Boolean); }
};

const P = { base: [], order: [], qi: 0, shuffle: false, repeat: 0, playing: false, pos: 0, dur: 0, sleepEnd: 0, sleepEOT: false };
const cur = () => byPath.get(P.order[P.qi]);
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
const meta = () => {
  const o = { uris: [], titles: [], artists: [], albums: [] };
  P.order.forEach(p => { const t = byPath.get(p); o.uris.push(t.uri); o.titles.push(t.title); o.artists.push(t.artist); o.albums.push(t.album); });
  return o;
};
const syncQueue = () => Lib.updateQueue({ ...meta(), index: P.qi }).catch(() => {});

let miniHidden = false;

function dismissMini() {
  if (!cur()) return;
  if (AP().mdown === 'hide') {
    const was = P.playing;
    miniHidden = true;
    P.playing = false;
    if (was) Lib.pause();
    lastRk = ''; refresh(); saveSession();
    snack(was ? 'Música pausada' : 'Mini player escondido', () => {
      miniHidden = false; lastRk = ''; refresh();
      if (was) Lib.play();
    });
    return;
  }
  const keep = { order: P.order, base: P.base, qi: P.qi, pos: P.pos, playing: P.playing };
  P.order = []; P.base = []; P.qi = 0; P.pos = 0; P.dur = 0; P.playing = false;
  shownPath = ''; lastRk = '';
  Lib.stop();
  store.data.session = null; store.save();
  refresh(); markCurrent(); prog();
  snack('Música fechada', () => {
    if (P.order.length) return;
    P.order = keep.order; P.base = keep.base; P.qi = keep.qi; P.pos = keep.pos; P.playing = keep.playing;
    Lib.setQueue({ ...meta(), index: P.qi, play: keep.playing, position: Math.round(keep.pos) }).catch(() => toast('Erro ao tocar'));
    lastRk = ''; refresh(); saveSession();
  });
}

const Player = {
  async playList(ts, i, sh) {
    if (!ts.length) return;
    if (sh !== undefined) P.shuffle = sh;
    miniHidden = false;
    P.base = ts.map(t => t.path);
    const first = ts[i];
    if (P.shuffle) { P.order = [first.path].concat(shuf(P.base.filter(p => p !== first.path))); P.qi = 0; }
    else { P.order = P.base.slice(); P.qi = i; }
    P.playing = true;
    refresh();
    try { await Lib.setQueue({ ...meta(), index: P.qi, play: true, position: 0 }); } catch (e) { toast('Erro ao tocar'); }
  },
  toggle() { Lib.toggle(); },
  next() { Lib.next(); },
  prev() { Lib.prev(); },
  seek(ms) { Lib.seek({ position: Math.round(ms) }); },
  jump(i) { P.qi = i; Lib.jump({ index: i }); },
  step(dir) {
    const n = P.order.length;
    let i = P.qi + dir;
    if (i < 0) i = P.repeat === 1 ? n - 1 : -1;
    if (i >= n) i = P.repeat === 1 ? 0 : -1;
    if (i >= 0) Player.jump(i);
  },
  setShuffle(on) {
    const c = cur();
    if (c) {
      if (on) { P.order = [c.path].concat(shuf(P.base.filter(p => p !== c.path))); P.qi = 0; }
      else { P.order = P.base.filter(p => byPath.has(p)); P.qi = Math.max(0, P.order.indexOf(c.path)); }
      syncQueue();
    }
    P.shuffle = on; refresh(); saveSession();
  },
  cycleRepeat() { P.repeat = (P.repeat + 1) % 3; Lib.setRepeat({ mode: P.repeat }); refresh(); saveSession(); }
};

const Q = {
  playNext(ts) {
    if (!P.order.length) return Player.playList(ts, 0, false);
    const c = cur();
    P.order.splice.apply(P.order, [P.qi + 1, 0].concat(ts.map(t => t.path)));
    const bi = c ? P.base.indexOf(c.path) : P.base.length - 1;
    P.base.splice.apply(P.base, [bi + 1, 0].concat(ts.map(t => t.path)));
    syncQueue(); toast('Toca a seguir');
  },
  add(ts) {
    if (!P.order.length) return Player.playList(ts, 0, false);
    ts.forEach(t => { P.order.push(t.path); P.base.push(t.path); });
    syncQueue(); toast('Adicionada à fila');
  },
  remove(i) {
    const p = P.order.splice(i, 1)[0];
    const bi = P.base.indexOf(p);
    if (bi >= 0) P.base.splice(bi, 1);
    if (i < P.qi) P.qi--;
    syncQueue();
  }
};

function saveSession() {
  if (!P.order.length) return;
  store.data.session = { order: P.order, base: P.base, qi: P.qi, shuffle: P.shuffle, repeat: P.repeat, pos: P.pos };
  store.save();
}
function restoreSession() {
  const s = store.data.session;
  if (!s || !s.order || !s.order.length) return;
  const order = s.order.filter(p => byPath.has(p));
  if (!order.length) return;
  const curPath = s.order[s.qi];
  P.order = order;
  P.base = (s.base || order).filter(p => byPath.has(p));
  P.qi = Math.max(0, order.indexOf(curPath));
  P.shuffle = !!s.shuffle;
  P.repeat = s.repeat | 0;
  P.pos = s.pos | 0;
  Lib.setRepeat({ mode: P.repeat });
  Lib.setQueue({ ...meta(), index: P.qi, play: false, position: P.pos }).catch(() => {});
  refresh();
}

let shownPath = '', lastRk = '';
let seeking = false;

function refresh() {
  const t = cur();
  const rk = (t ? t.path : '') + '|' + P.playing + '|' + P.shuffle + '|' + P.repeat + '|' + P.qi + '|' + P.order.length;
  if (rk === lastRk) return;
  lastRk = rk;
  $('#mini').classList.toggle('hide', !t || miniHidden);
  document.body.classList.toggle('playing', P.playing);
  document.body.classList.toggle('hasmini', !!t && !miniHidden);
  $('#fshuf').classList.toggle('on', P.shuffle);
  $('#frep').classList.toggle('on', P.repeat > 0);
  $('#frep').innerHTML = ic(P.repeat === 2 ? 'repeat1' : 'repeat');
  $('#mplay').innerHTML = ic(P.playing ? 'pause' : 'play');
  $('#fplay').innerHTML = ic(P.playing ? 'pause' : 'play', 'big');
  if (!t) return;
  if (shownPath !== t.path) {
    shownPath = t.path;
    marquee($('#mt'), t.title); marquee($('#ma'), t.artist); marquee($('#ft'), t.title); marquee($('#fa'), t.artist || 'Artista desconhecido');
    const big = bigMem.get(t.path), small = coverMem.get(t.path);
    if (small !== undefined) setCover($('#mcov'), small);
    if (big || small !== undefined) setCover($('#fcov'), big || small);
    getCover(t).then(decode).then(d => {
      if (shownPath !== t.path) return;
      setCover($('#mcov'), d);
      if (!bigMem.get(t.path)) setCover($('#fcov'), d);
      tint(d).then(c => { if (shownPath !== t.path) return; coverRGB = c; coverImg = d; paintBg(); setAccent(); });
      getBigCover(t).then(b => { if (shownPath === t.path && b) setCover($('#fcov'), b); });
    });
  }
  markCurrent();
  setSides();
  preloadAround();
  paintHeart();
}

function setSides() {
  const n = P.order.length;
  const pi = P.qi > 0 ? P.qi - 1 : (P.repeat === 1 ? n - 1 : -1);
  const ni = P.qi + 1 < n ? P.qi + 1 : (P.repeat === 1 ? 0 : -1);
  [['#fprevc', pi], ['#fnextc', ni]].forEach(x => {
    const el = $(x[0]), t = x[1] >= 0 ? byPath.get(P.order[x[1]]) : null;
    el.classList.toggle('void', !t);
    if (!t) { setCover(el, ''); return; }
    const have = bigMem.get(t.path) || coverMem.get(t.path);
    if (have !== undefined) setCover(el, have);
    getCover(t).then(decode).then(d => getBigCover(t).then(b => { if (P.order[x[1]] === t.path) setCover(el, b || d); }));
  });
}

function holdSelect(el) {
  let tm = 0, x = 0, y = 0;
  const stop = () => clearTimeout(tm);
  el.addEventListener('pointerdown', e => {
    stop();
    const row = e.target.closest('.row[data-i], .card[data-i]');
    if (!row || ui.sel || !AP().multi || e.target.closest('button')) return;
    x = e.clientX; y = e.clientY;
    tm = setTimeout(() => {
      if (!row.isConnected) return;
      if (navigator.vibrate) navigator.vibrate(12);
      ui.sel = new Set([row.dataset.path]); ui.selBox = el;
      el._held = true;
      paintSelect();
    }, 450);
  });
  el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) stop(); });
  el.addEventListener('pointerup', () => { stop(); if (el._held) { el._held = false; swallowClick(); } });
  el.addEventListener('pointercancel', () => { stop(); el._held = false; });
}

function paintSelect() {
  const sel = ui.sel;
  document.querySelectorAll('#main [data-i][data-path]').forEach(r => r.classList.toggle('picked', !!sel && sel.has(r.dataset.path)));
  const bar = $('#selbar');
  bar.classList.toggle('hide', !sel);
  document.body.classList.toggle('selecting', !!sel);
  if (sel) $('#selcount').textContent = sel.size + (sel.size === 1 ? ' selecionada' : ' selecionadas');
}
function endSelect() {
  if (!ui.sel) return;
  ui.sel = null; ui.selBox = null;
  paintSelect();
}
function selected() {
  const ts = (ui.selBox && ui.selBox._tracks) || [];
  return ts.filter(t => ui.sel.has(t.path));
}
function setupSelectBar() {
  $('#selbar').onclick = e => {
    const b = e.target.closest('[data-sel]');
    if (!b || !ui.sel) return;
    const a = b.dataset.sel;
    if (a === 'close') endSelect();
    else if (a === 'all') { ((ui.selBox && ui.selBox._tracks) || []).forEach(t => ui.sel.add(t.path)); paintSelect(); }
    else {
      const ts = selected();
      if (!ts.length) return toast('Nada selecionado');
      endSelect();
      if (a === 'queue') Q.add(ts); else pickPlaylist(ts.map(t => t.path));
    }
  };
}

function markCurrent() {
  if (ui.sel) paintSelect();
  const c = P.order[P.qi];
  document.querySelectorAll('[data-path]').forEach(r => r.classList.toggle('cur', r.dataset.path === c));
}

let lastPos = '', lastDur = '', lastSleep = '';
function prog() {
  const pct = P.dur ? Math.min(100, P.pos / P.dur * 100) : 0;
  $('#mfill').style.width = pct + '%';
  if (!seeking) {
    const s = $('#fseek');
    s.max = P.dur || 1; s.value = P.pos;
    s.style.setProperty('--p', pct + '%');
    const pt = fmt(P.pos);
    if (pt !== lastPos) { lastPos = pt; $('#fpos').textContent = pt; }
  }
  const dt = fmt(P.dur);
  if (dt !== lastDur) { lastDur = dt; $('#fdur').textContent = dt; }
  let label = 'Timer';
  if (P.sleepEnd) {
    const left = P.sleepEnd - Date.now();
    if (left <= 0) P.sleepEnd = 0; else label = fmt(left);
  } else if (P.sleepEOT) label = 'Fim da faixa';
  if (label !== lastSleep) {
    lastSleep = label;
    const sb = $('#fsleep');
    sb.innerHTML = ic('clock') + '<span>' + label + '</span>';
    sb.classList.toggle('on', !!(P.sleepEnd || P.sleepEOT));
  }
}

let sheetOpen = false, fullOpen = false;

function confirmAsk(title, text, okLabel, onOk, onNo, always) {
  if (!always && !AP().confirm) { closeSheet(); onOk(); return; }
  openSheet('<div class="grab"></div><div class="sh-title">' + esc(title) + '</div><p class="hint">' + esc(text) + '</p><div class="ask"><button class="pill ghost" data-no="1">Cancelar</button><button class="pill warn" data-yes="1">' + esc(okLabel) + '</button></div>', e => {
    if (e.target.closest('[data-no]')) { closeSheet(); if (onNo) onNo(); }
    else if (e.target.closest('[data-yes]')) { closeSheet(); onOk(); }
  });
}

function paintHeart() {
  const t = cur(), b = $('#fheart'), on = !!t && PL.liked(t.path);
  b.innerHTML = ic(on ? 'heart' : 'hearto');
  b.classList.toggle('on', on);
  b.setAttribute('aria-label', on ? 'Remover das curtidas' : 'Curtir');
}

function toggleLike(t) {
  if (!t) return;
  const on = PL.like(t.path), v = nav.stack[nav.stack.length - 1];
  paintHeart();
  toast(on ? 'Adicionada às curtidas' : 'Removida das curtidas');
  if ((v && v.id === 'fav') || (!v && nav.tab === 'pl')) render();
}

function openSheet(html, handler) {
  const p = $('#panel');
  p.className = '';
  p.innerHTML = html; p.onclick = handler || null; p.scrollTop = 0;
  sheetOpen = true;
  $('#sheetwrap').classList.remove('hide');
}
function closeSheet() { sheetOpen = false; $('#sheetwrap').classList.add('hide'); }
function setupSheetDrag() {
  const panel = $('#panel');
  let y = 0, at = 0, dist = 0, armed = false;
  panel.addEventListener('touchstart', e => {
    const top = panel.getBoundingClientRect().top;
    armed = e.touches.length === 1 && panel.scrollTop <= 0 && e.touches[0].clientY - top < 56 && !e.target.closest('button, input');
    y = armed ? e.touches[0].clientY : 0;
    at = performance.now(); dist = 0;
  }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (!armed) return;
    dist = Math.max(0, e.touches[0].clientY - y);
    panel.style.transition = 'none';
    panel.style.transform = 'translate3d(0,' + dist + 'px,0)';
  }, { passive: true });
  const end = () => {
    if (!armed) return;
    armed = false;
    const shut = dist > 80 || (dist > 30 && dist / Math.max(1, performance.now() - at) > 0.5);
    panel.style.transition = shut ? 'none' : 'transform .16s ease-out';
    panel.style.transform = '';
    if (shut) closeSheet();
  };
  panel.addEventListener('touchend', end);
  panel.addEventListener('touchcancel', end);
}
function openFull() {
  if (fullOpen || !cur()) return;
  fullOpen = true;
  $('#full').classList.add('open');
}
function closeFull() { fullOpen = false; $('#full').classList.remove('open'); }
let viewerOpen = false, viewerTrack = null, viewerName = '';

const blobToData = b => new Promise((res, rej) => {
  const f = new FileReader();
  f.onload = () => res(f.result);
  f.onerror = () => rej(f.error);
  f.readAsDataURL(b);
});
const safeName = s => String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'capa';

async function saveCover() {
  const src = $('#vimg').src, t = viewerTrack;
  try {
    let data = '';
    if (t) data = (await Lib.cover({ uri: t.uri, size: 1600, quality: 95 })).data || '';
    if (!data) data = src.indexOf('data:') === 0 ? src : await blobToData(await (await fetch(src)).blob());
    const r = await Lib.saveImage({ name: safeName(viewerName) + '.jpg', data: data });
    if (!r || !r.cancelled) toast(r && r.gallery ? 'Salva na galeria, pasta Nogaudio' : 'Capa salva');
  } catch (e) { toast('Não consegui salvar a capa'); }
}

function openViewer(src, track, name) {
  if (!src) return;
  viewerTrack = track || null;
  viewerName = name || (track ? (track.artist ? track.artist + ' - ' : '') + track.title : '');
  $('#vimg').src = src;
  viewerOpen = true;
  $('#viewer').classList.remove('hide');
}
function closeViewer() { viewerOpen = false; $('#viewer').classList.add('hide'); }
let miniSuppress = false;

function goBack() {
  if (viewerOpen) closeViewer();
  else if (sheetOpen) closeSheet();
  else if (fullOpen) closeFull();
  else if (ui.sel) endSelect();
  else if (ui.picked) { ui.picked = null; paintPicked(); }
  else if (nav.stack.length) { endSelect(); nav.stack.pop(); ui.pvShut = false; render(); }
  else if (nav.tab !== homeTab()) go(homeTab());
  else if (native) Cap.nativePromise('App', 'minimizeApp', {}).catch(() => {});
}

function askText(title, value, okLabel, onOk) {
  openSheet('<div class="grab"></div><div class="sh-title">' + esc(title) + '</div><input class="txt" id="tin" maxlength="60" value="' + esc(value) + '"><button class="pill" id="tok" style="width:100%">' + esc(okLabel) + '</button>', null);
  const inp = $('#tin');
  setTimeout(() => { inp.focus(); inp.select(); }, 60);
  $('#tok').onclick = () => { const v = inp.value.trim(); if (!v) return; closeSheet(); onOk(v); };
  inp.onkeydown = e => { if (e.key === 'Enter') $('#tok').click(); };
}
function trackMenu(t, opts) {
  opts = opts || {};
  openSheet('<div class="grab"></div><div class="sh-title">' + esc(t.title) + '</div>' +
    '<button class="mi" data-a="next">' + ic('next') + 'Tocar a seguir</button>' +
    '<button class="mi" data-a="queue">' + ic('queue') + 'Adicionar à fila</button>' +
    '<button class="mi" data-a="pl">' + ic('plus') + 'Adicionar à playlist</button>' +
    '<button class="mi" data-a="edit">' + ic('edit') + 'Editar informações</button>' +
    '<button class="mi" data-a="like">' + (PL.liked(t.path) ? ic('heart') + 'Remover das curtidas' : ic('hearto') + 'Curtir') + '</button>' +
    (opts.plId ? '<button class="mi danger" data-a="rm">' + ic('del') + 'Remover desta playlist</button>' : ''),
    e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'next') { Q.playNext([t]); closeSheet(); }
      else if (a === 'queue') { Q.add([t]); closeSheet(); }
      else if (a === 'pl') pickPlaylist([t.path]);
      else if (a === 'like') { closeSheet(); toggleLike(t); }
      else if (a === 'edit') editSheet(t);
      else if (a === 'rm') { const pl = PL.find(opts.plId), i = pl.tracks.indexOf(t.path); PL.remove(opts.plId, t.path); closeSheet(); render(); snack('Removida da playlist', () => { pl.tracks.splice(i, 0, t.path); store.save(); render(); }); }
    });
}

function pickPlaylist(paths) {
  const pls = PL.all;
  openSheet('<div class="grab"></div><div class="sh-title">Adicionar à playlist</div>' +
    '<button class="mi" data-new="1">' + ic('plus') + 'Nova playlist</button>' +
    pls.map(p => '<button class="mi" data-id="' + p.id + '">' + ic('list') + esc(p.name) + '<small>' + p.tracks.length + '</small></button>').join(''),
    e => {
      if (e.target.closest('[data-new]')) {
        askText('Nova playlist', '', 'Criar e adicionar', name => {
          const p = PL.create(name); PL.add(p.id, paths); toast('Adicionada a "' + name + '"'); render();
        });
        return;
      }
      const b = e.target.closest('[data-id]'); if (!b) return;
      const p = PL.find(b.dataset.id);
      const n = PL.add(p.id, paths);
      toast(n ? 'Adicionada a "' + p.name + '"' : 'Já estava na playlist');
      closeSheet(); render();
    });
}

function sleepSheet() {
  const opts = [[15, '15 minutos'], [30, '30 minutos'], [45, '45 minutos'], [60, '1 hora'], [-1, 'Até o fim da música']];
  const sd = store.data.settings.pb.sleepDef;
  if (sd > 0) opts.unshift([sd, 'Padrão: ' + sd + ' minutos']);
  openSheet('<div class="grab"></div><div class="sh-title">Timer de sono</div>' +
    opts.map(o => '<button class="mi" data-m="' + o[0] + '">' + ic('clock') + o[1] + '</button>').join('') +
    ((P.sleepEnd || P.sleepEOT) ? '<button class="mi danger" data-m="0">' + ic('close') + 'Cancelar timer</button>' : ''),
    async e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      const m = +b.dataset.m;
      try {
        const r = await Lib.setSleep({ minutes: m });
        P.sleepEOT = m === -1; P.sleepEnd = r.endAt || 0;
        toast(m > 0 ? 'A música para em ' + m + ' min' : m === -1 ? 'Para no fim da música' : 'Timer cancelado');
      } catch (er) { toast('Não foi possível definir o timer'); }
      prog(); closeSheet();
    });
}

function pickImage(size, done) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const k = Math.max(size / im.width, size / im.height), w = im.width * k, h = im.height * k;
      c.getContext('2d').drawImage(im, (size - w) / 2, (size - h) / 2, w, h);
      URL.revokeObjectURL(url);
      done(c.toDataURL('image/jpeg', 0.88));
    };
    im.onerror = () => toast('Não consegui abrir essa imagem');
    im.src = url;
  };
  inp.click();
}

function dropCover(path) {
  const a = coverMem.get(path), b = bigMem.get(path);
  if (a) URL.revokeObjectURL(a);
  if (b) URL.revokeObjectURL(b);
  coverMem.delete(path); bigMem.delete(path);
  return idb.set(path, undefined);
}

function afterEdit() {
  rebuild(); idb.set('lib', all); shownPath = ''; lastRk = '';
  if (P.order.length) syncQueue();
  refresh(); render();
}

function editSheet(t) {
  let art = null;
  const field = (label, id, val) => '<div class="flabel">' + label + '</div><input class="txt" id="' + id + '" maxlength="120" value="' + esc(val) + '">';
  openSheet('<div class="grab"></div><div class="sh-title">Editar informações</div><p class="hint">Muda só dentro do Nogaudio. O arquivo da música continua igual.</p>' +
    field('Título', 'etitle', t.title) + field('Artista', 'eartist', t.artist) + field('Álbum', 'ealbum', t.album) +
    '<button class="mi" data-e="art">' + ic('image') + '<span id="eartl">Escolher capa</span></button>' +
    '<button class="mi" data-e="noart">' + ic('close') + 'Usar a capa do arquivo</button>' +
    '<button class="mi" data-e="reset">' + ic('refresh') + 'Restaurar tudo do arquivo</button>' +
    '<button class="pill" data-e="save" style="width:100%">Salvar</button>', e => {
    const b = e.target.closest('[data-e]'); if (!b) return;
    const a = b.dataset.e;
    if (a === 'art') pickImage(720, d => { art = d; const l = $('#eartl'); if (l) l.textContent = 'Capa escolhida'; });
    else if (a === 'noart') { art = ''; $('#eartl').textContent = 'Escolher capa'; toast('Salve para aplicar'); }
    else if (a === 'reset') confirmAsk('Restaurar as informações?', 'Título, artista, álbum e capa voltam a ser os do arquivo.', 'Restaurar', async () => {
      delete store.data.edits[t.path]; store.save();
      try { await Lib.customArt({ uri: t.uri, data: '' }); } catch (er) {  }
      await dropCover(t.path); afterEdit(); toast('Informações restauradas');
    });
    else saveEdit();
  });
  async function saveEdit() {
    applyEdit(t);
    const e = Object.assign({}, store.data.edits[t.path]);
    const title = $('#etitle').value.trim(), artist = $('#eartist').value.trim(), album = $('#ealbum').value.trim();
    if (title !== t.title) { if (title) e.title = title; else delete e.title; }
    if (artist !== t.artist) { if (artist === t.ra) delete e.artist; else e.artist = artist; }
    if (album !== t.album) { if (album === t.rl) delete e.album; else e.album = album; }
    if (Object.keys(e).length) store.data.edits[t.path] = e; else delete store.data.edits[t.path];
    store.save(); closeSheet();
    if (art !== null) {
      try { await Lib.customArt({ uri: t.uri, data: art }); await dropCover(t.path); } catch (er) { toast('Não consegui salvar a capa'); }
    }
    afterEdit(); toast('Informações salvas');
  }
}

async function buildBackup() {
  const d = store.data, photos = {};
  for (const p of d.playlists) {
    if (!p.photo) continue;
    const u = await idb.get('pl:' + p.id);
    if (u) photos[p.id] = u;
  }
  const art = await Lib.customExport({ paths: all.map(t => t.path) });
  return { app: 'nogaudio', format: 1, data: { folders: d.folders, playlists: d.playlists, sort: d.sort, settings: d.settings, edits: d.edits }, photos: photos, covers: (art && art.covers) || {} };
}

async function saveBackup() {
  try {
    const text = JSON.stringify(await buildBackup());
    const data = await blobToData(new Blob([text], { type: 'application/json' }));
    const day = new Date().toISOString().slice(0, 10);
    const r = await Lib.saveFile({ name: 'nogaudio-backup-' + day + '.json', mime: 'application/json', data: data });
    if (!r || !r.cancelled) toast('Backup salvo');
  } catch (e) { toast('Não consegui salvar o backup'); }
}

function pickBackup() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.onchange = () => {
    const f = inp.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      let b = null;
      try { b = JSON.parse(rd.result); } catch (e) {  }
      if (!b || b.app !== 'nogaudio' || !b.data || !Array.isArray(b.data.playlists) || !Array.isArray(b.data.folders)) return toast('Esse arquivo não é um backup do Nogaudio');
      confirmAsk('Restaurar este backup?', 'Playlists, curtidas e configurações atuais serão substituídas.', 'Restaurar', () => restoreBackup(b));
    };
    rd.onerror = () => toast('Não consegui ler o arquivo');
    rd.readAsText(f);
  };
  inp.click();
}

async function restoreBackup(b) {
  const d = b.data, ids = {};
  const clean = s => String(s).replace(/[^a-z0-9]/gi, '');
  d.playlists.forEach(p => { const id = clean(p.id); ids[p.id] = id; p.id = id; p.tracks = Array.isArray(p.tracks) ? p.tracks : []; });
  saveSession();
  store.data.folders = d.folders;
  store.data.playlists = d.playlists;
  store.data.sort = d.sort || 'az';
  store.data.settings = d.settings || {};
  store.data.edits = d.edits || {};
  store.save();
  toast('Restaurando…');
  const photos = b.photos || {};
  Object.keys(photos).forEach(k => { if (ids[k]) idb.set('pl:' + ids[k], photos[k]); });
  const covers = b.covers || {}, byFile = new Map(all.map(t => [t.path, t]));
  for (const path of Object.keys(covers)) {
    const t = byFile.get(path);
    if (t) try { await Lib.customArt({ uri: t.uri, data: covers[path] }); } catch (e) {  }
  }
  await idb.clearCovers();
  location.reload();
}

function sampleTrack() { return cur() || lib[0] || null; }

function previewHTML(kind) {
  if (!AP().preview) return '';
  const t = sampleTrack(), A = AP();
  const title = esc(t ? t.title : 'Sua música'), artist = esc(t ? t.artist || 'Artista desconhecido' : 'Artista');
  const cov = cls => '<div class="cov ' + cls + '"' + (t ? ' data-pv="' + esc(t.path) + '"' : '') + '>' + ic('note') + '</div>';
  const line = '<div class="pvline"><i></i><b></b></div>';
  let body = '';
  if (kind === 'player') body = '<div class="pvplayer"><div class="pvbg"></div><div class="fart">' + (A.neighbors !== 'off' ? cov('pvside pvprev2') : '') + cov('pvmain pvdisc') + (A.neighbors !== 'off' ? cov('pvside pvnext2') : '') + '</div><div class="pvinfo"><div class="rt"><div class="t1">' + title + '</div><div class="t2">' + artist + '</div></div>' + (A.heart ? ic('hearto') : '') + '</div>' + line + '<div class="pvctl">' + ic('shuffle') + ic('prev') + '<span class="pvplay">' + ic('play') + '</span>' + ic('next') + ic('repeat') + '</div></div>';
  else if (kind === 'mini') body = '<div class="pvmini">' + cov('') + '<div class="rt"><div class="t1">' + title + '</div><div class="t2 pvartist">' + artist + '</div></div><span class="ib pvprev">' + ic('prev') + '</span><span class="ib">' + ic('play') + '</span><span class="ib pvnext">' + ic('next') + '</span><div class="mbar"><i style="width:40%"></i></div></div>';
  else if (kind === 'line') body = '<div class="pvbox">' + line + '</div>';
  else {
    const list = (lib.length ? lib : []).slice(0, 2);
    body = list.length ? '<div class="pvrows">' + list.map((x, i) => rowHTML(x, i, false).replace(/data-path/g, 'data-pv-row')).join('') + '</div>' : '';
  }
  return body ? '<div class="pv">' + body + '</div>' : '';
}

function paintPreview(root) {
  root.querySelectorAll('[data-pv]').forEach(el => {
    const t = byPath.get(el.dataset.pv);
    if (t) getCover(t).then(d => setCover(el, d));
  });
  lazyCovers(root);
  const bg = root.querySelector('.pvbg'), A = AP(), c = coverRGB, light = themeMode() === 'light';
  if (!bg || A.bg === 'plain') return;
  if (A.bg === 'blur' && coverImg) blurTex(coverImg, light).then(u => { if (u) bg.style.backgroundImage = 'url("' + u + '")'; });
  else if (c) {
    const f = v => Math.round(v * (light ? 0.35 : 0.55) + (light ? 166 : 0));
    bg.style.background = 'linear-gradient(180deg, rgb(' + f(c[0]) + ',' + f(c[1]) + ',' + f(c[2]) + ') 0%, var(--bg) 85%)';
  }
}

const QPAGE = 150;
let queueShown = QPAGE;

function queueRow(i) {
  const t = byPath.get(P.order[i]);
  if (!t) return '';
  const now = i === P.qi;
  return '<div class="row ' + (now ? 'cur' : '') + '" data-i="' + i + '" data-path="' + esc(t.path) + '"><div class="cov" data-p="' + esc(t.path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(t.title) + '</div><div class="t2">' + esc(t.artist) + '</div></div>' + (now ? '' : '<button class="ib drag">' + ic('drag') + '</button>' + (AP().qrm === 'swipe' ? '' : '<button class="ib" data-rm="' + i + '">' + ic('close') + '</button>')) + '</div>';
}
function queueRows(from, to) {
  let h = '';
  for (let i = from; i < to; i++) h += queueRow(i);
  return h;
}
function queueCovers(panel) {
  panel.querySelectorAll('.row .cov[data-p]').forEach(el => { const u = coverMem.get(el.dataset.p); if (u) setCover(el, u); });
  lazyCovers(panel);
}
function removeFromQueue(i) {
  const pth = P.order[i];
  Q.remove(i);
  queueSheet(true);
  snack('Removida da fila', () => { P.order.splice(i, 0, pth); P.base.push(pth); syncQueue(); if (sheetOpen) queueSheet(true); });
}
function saveQueue() {
  const paths = P.order.slice();
  askText('Salvar fila como playlist', '', 'Salvar', name => {
    const pl = PL.create(name);
    PL.add(pl.id, paths); render(); toast('Playlist "' + name + '" criada');
  });
}
function clearQueue() {
  const c = P.order[P.qi];
  if (P.order.length < 2) return toast('A fila já está limpa');
  confirmAsk('Tem certeza?', 'As próximas músicas saem da fila.', 'Limpar', () => emptyQueue(c), queueSheet);
}
function emptyQueue(c) {
  const keep = { order: P.order, base: P.base, qi: P.qi };
  P.order = [c]; P.base = [c]; P.qi = 0;
  syncQueue(); queueSheet(true);
  snack('Fila limpa', () => {
    const now = cur();
    P.order = keep.order; P.base = keep.base;
    P.qi = now ? Math.max(0, P.order.indexOf(now.path)) : keep.qi;
    syncQueue(); if (sheetOpen) queueSheet(true);
  });
}
function queueSheet(keep) {
  const panel = $('#panel');
  const again = keep === true && panel.classList.contains('queue');
  const top = again ? panel.scrollTop : 0;
  if (!again) queueShown = QPAGE;
  const end = () => Math.min(P.order.length, P.qi + queueShown);
  openSheet('<div class="grab"></div><div class="sh-title">Fila de reprodução</div><div class="qtools"><button class="pill ghost sm" data-q="save">Salvar como playlist</button><button class="pill ghost sm" data-q="clear">Limpar fila</button></div><div class="qlist">' + queueRows(P.qi, end()) + '</div>', e => {
    if (e.target.closest('.drag')) return;
    const tool = e.target.closest('[data-q]');
    if (tool) { if (tool.dataset.q === 'save') saveQueue(); else clearQueue(); return; }
    const rm = e.target.closest('[data-rm]');
    if (rm) { removeFromQueue(+rm.dataset.rm); return; }
    const r = e.target.closest('.row[data-i]');
    if (r) { Player.jump(+r.dataset.i); closeSheet(); }
  });
  panel.classList.add('queue');
  panel.scrollTop = top;
  panel.onscroll = () => {
    if (!panel.classList.contains('queue') || panel.scrollTop + panel.clientHeight < panel.scrollHeight - 600) return;
    const from = end();
    if (from >= P.order.length) return;
    queueShown += QPAGE;
    panel.querySelector('.qlist').insertAdjacentHTML('beforeend', queueRows(from, end()));
    queueCovers(panel);
  };
  if (!panel._sortable) {
    panel._sortable = true;
    const isQueue = () => panel.classList.contains('queue');
    makeSortable(panel, '.qlist .row[data-i]', '.drag', rows => {
      const ids = rows.map(r => +r.dataset.i), s0 = Math.min.apply(null, ids);
      if (ids[0] !== P.qi) { queueSheet(true); return; }
      const curPath = P.order[P.qi];
      const seg = ids.map(i => P.order[i]);
      P.order.splice.apply(P.order, [s0, ids.length].concat(seg));
      P.qi = Math.max(0, s0 + seg.indexOf(curPath));
      if (!P.shuffle) P.base = P.order.slice();
      syncQueue(); queueSheet(true);
    }, null, true);
    makeSwipeOut(panel, '.qlist .row[data-i]:not(.cur)', () => isQueue() && AP().qrm !== 'x', row => removeFromQueue(+row.dataset.i));
  }
  queueCovers(panel);
}

const SORTS = [['orig', 'Original (a ordem em que adicionei)', 'Original'], ['az', 'Título A–Z', 'A–Z'], ['za', 'Título Z–A', 'Z–A'], ['artist', 'Artista', 'Artista'], ['album', 'Álbum', 'Álbum'], ['new', 'Mais novas no celular', 'Mais novas'], ['dur', 'Duração (curtas primeiro)', 'Duração'], ['rev', 'Última adicionada primeiro', 'Invertida']];
function sortTracks(ts, mode) {
  const c = (a, b) => byName(a, b);
  const a = ts.slice();
  if (mode === 'az') a.sort((x, y) => c(x.title, y.title));
  else if (mode === 'za') a.sort((x, y) => c(y.title, x.title));
  else if (mode === 'artist') a.sort((x, y) => c(x.artist || '~', y.artist || '~') || c(x.title, y.title));
  else if (mode === 'album') a.sort((x, y) => c(x.album || '~', y.album || '~') || c(x.title, y.title));
  else if (mode === 'new') a.sort((x, y) => y.added - x.added);
  else if (mode === 'dur') a.sort((x, y) => x.duration - y.duration);
  else if (mode === 'rev') a.reverse();
  return a;
}

const phMem = new Map();
function loadPhotos(root) {
  root.querySelectorAll('[data-ph]').forEach(el => {
    const id = el.dataset.ph;
    if (phMem.has(id)) { setCover(el, phMem.get(id)); return; }
    idb.get('pl:' + id).then(d => { phMem.set(id, d || ''); setCover(el, d || ''); });
  });
}
function plCover(p, ts, big) {
  const cls = 'cov' + (big ? ' big' : '');
  if (p.photo) return '<div class="' + cls + '" data-ph="' + p.id + '">' + ic('list') + '</div>';
  if (ts.length >= 4) return '<div class="' + cls + ' mos">' + ts.slice(0, 4).map(t => '<div class="cov" data-p="' + esc(t.path) + '"></div>').join('') + '</div>';
  return '<div class="' + cls + '" data-p="' + (ts[0] ? esc(ts[0].path) : '') + '">' + ic('list') + '</div>';
}
function pickPhoto(id) {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const S = 480, c = document.createElement('canvas'); c.width = c.height = S;
      const k = Math.max(S / im.width, S / im.height), w = im.width * k, h = im.height * k;
      c.getContext('2d').drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
      const d = c.toDataURL('image/jpeg', 0.85);
      URL.revokeObjectURL(url);
      idb.set('pl:' + id, d); phMem.set(id, d);
      PL.find(id).photo = true; store.save(); render(); toast('Foto atualizada');
    };
    im.onerror = () => toast('Não consegui abrir essa imagem');
    im.src = url;
  };
  inp.click();
}

function swallowClick() {
  const stop = e => { e.stopPropagation(); e.preventDefault(); };
  window.addEventListener('click', stop, true);
  setTimeout(() => window.removeEventListener('click', stop, true), 60);
}

function makeSortable(box, itemSel, handleSel, done, scroller, hold) {
  let busy = false;
  box.addEventListener('touchmove', e => { if (busy && e.cancelable) e.preventDefault(); }, { passive: false });
  const begin = (row, pid, startY) => {
    busy = true;
    const rows = [...box.querySelectorAll(itemSel)];
    const idx = rows.indexOf(row), rh = row.offsetHeight, sc = scroller || box;
    const startS = sc.scrollTop, shifts = new Array(rows.length).fill(0);
    let y = startY, target = idx, raf = 0, last = 0;
    row.classList.add('dragging');
    try { row.setPointerCapture(pid); } catch (er) {  }
    const apply = () => {
      const dy = y - startY + (sc.scrollTop - startS);
      row.style.transform = 'translate3d(0,' + dy + 'px,0)';
      const next = Math.max(hold ? 1 : 0, Math.min(rows.length - 1, Math.round(idx + dy / rh)));
      if (next === target) return;
      target = next;
      rows.forEach((r, k) => {
        if (r === row) return;
        let sh = 0;
        if (idx < target && k > idx && k <= target) sh = -rh;
        else if (idx > target && k < idx && k >= target) sh = rh;
        if (sh === shifts[k]) return;
        shifts[k] = sh;
        r.style.transition = 'transform .18s cubic-bezier(.2,.8,.2,1)';
        r.style.transform = sh ? 'translate3d(0,' + sh + 'px,0)' : '';
      });
    };
    const tick = now => {
      const dt = Math.min(48, now && last ? now - last : 16), r = sc.getBoundingClientRect(), zone = 90;
      last = now || 0;
      const up = Math.min(1, Math.max(0, (r.top + zone - y) / zone)), down = Math.min(1, Math.max(0, (y - (r.bottom - zone)) / zone));
      if (up || down) sc.scrollTop += (down * down - up * up) * dt * 1.1;
      apply(); raf = requestAnimationFrame(tick);
    };
    const move = ev => { if (ev.pointerId === pid) y = ev.clientY; };
    const end = ev => {
      if (ev.pointerId !== pid) return;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      y = ev.type === 'pointerup' ? ev.clientY : y;
      apply();
      swallowClick();
      row.style.transition = 'transform .14s ease';
      row.style.transform = 'translate3d(0,' + (target - idx) * rh + 'px,0)';
      setTimeout(() => {
        rows.forEach(r => { r.style.transform = ''; r.style.transition = ''; });
        row.classList.remove('dragging');
        busy = false;
        if (target !== idx) { const a = rows.slice(); a.splice(idx, 1); a.splice(target, 0, row); done(a); }
      }, 140);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    tick();
  };
  box.addEventListener('pointerdown', e => {
    if (busy) return;
    const h = e.target.closest(handleSel);
    const row = e.target.closest(itemSel);
    if (!row) return;
    if (h) { e.preventDefault(); begin(row, e.pointerId, e.clientY); return; }
    if (!hold || e.target.closest('button') || !row.querySelector(handleSel)) return;
    const x0 = e.clientX, y0 = e.clientY, pid = e.pointerId;
    const stop = () => {
      clearTimeout(tm);
      window.removeEventListener('pointermove', watch); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop);
    };
    const watch = ev => { if (Math.abs(ev.clientX - x0) > 8 || Math.abs(ev.clientY - y0) > 8) stop(); };
    const tm = setTimeout(() => {
      stop();
      if (!row.isConnected) return;
      if (navigator.vibrate) navigator.vibrate(12);
      begin(row, pid, y0);
    }, 280);
    window.addEventListener('pointermove', watch); window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop);
  });
}

function makeSwipeOut(box, itemSel, allowed, done) {
  box.addEventListener('pointerdown', e => {
    if (!allowed() || e.target.closest('button')) return;
    const row = e.target.closest(itemSel);
    if (!row) return;
    const x0 = e.clientX, y0 = e.clientY, t0 = performance.now(), pid = e.pointerId;
    let on = false;
    const off = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    const move = ev => {
      if (ev.pointerId !== pid) return;
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (row.classList.contains('dragging')) { off(); return; }
      if (!on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { off(); return; }
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        on = true;
        row.style.transition = 'none';
        try { row.setPointerCapture(pid); } catch (er) {  }
      }
      row.style.transform = 'translate3d(' + dx + 'px,0,0)';
      row.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / row.offsetWidth));
    };
    const end = ev => {
      if (ev.pointerId !== pid) return;
      off();
      if (!on) return;
      swallowClick();
      const dx = ev.clientX - x0, speed = Math.abs(dx) / Math.max(1, performance.now() - t0);
      const go = ev.type === 'pointerup' && (Math.abs(dx) > row.offsetWidth * 0.35 || (speed > 0.6 && Math.abs(dx) > 50));
      row.style.transition = 'transform .16s ease, opacity .16s ease';
      row.style.transform = go ? 'translate3d(' + (dx < 0 ? -110 : 110) + '%,0,0)' : '';
      row.style.opacity = go ? '0' : '';
      if (go) setTimeout(() => done(row), 160);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  });
}

const ui = { seg: 'songs', q: '', sq: '', pvShut: false, sel: null, selBox: null };
const nav = { tab: 'lib', stack: [] };
let permOK = false;
const places = new Map();
let shownView = '', rowsShown = 0, rowsWanted = 0;

const TABS = { lib: ['Biblioteca', 'note'], se: ['Buscar', 'search'], pl: ['Playlists', 'list'], fo: ['Pastas', 'folder'] };
const shownTabs = () => { const N = store.data.settings.nav; return N.order.filter(k => TABS[k] && !N.off[k]); };
const homeTab = () => shownTabs()[0] || 'lib';

function applyNav() {
  const N = store.data.settings.nav, bar = $('.nav');
  N.order.forEach(k => {
    const b = bar.querySelector('[data-tab="' + k + '"]');
    if (!b) return;
    b.style.display = N.off[k] ? 'none' : '';
    bar.appendChild(b);
  });
  document.body.classList.toggle('nonav', shownTabs().length < 2);
}

function go(tab) { nav.stack = []; nav.tab = tab; endSelect(); ui.picked = null; ui.pvShut = false; render(); }
function push(v) { nav.stack.push(v); endSelect(); ui.picked = null; ui.pvShut = false; render(); }
function tapTab(tab) {
  if (nav.stack.length || nav.tab !== tab || !permOK) return go(tab);
  endSelect();
  if (ui.picked) { ui.picked = null; paintPicked(); }
  const m = $('#main');
  if (m.scrollTop > 0) glideTop(m);
}
let gliding = 0;
function glideTop(m) {
  cancelAnimationFrame(gliding);
  if (AP().anim === 'off') { m.scrollTop = 0; return; }
  const from = m.scrollTop, total = Math.min(650, 250 + from / 60);
  let start = 0;
  const stop = () => cancelAnimationFrame(gliding);
  m.addEventListener('touchstart', stop, { once: true, passive: true });
  const step = now => {
    if (!start) start = now;
    const k = Math.min(1, (now - start) / total);
    m.scrollTop = from * Math.pow(1 - k, 3);
    if (k < 1) gliding = requestAnimationFrame(step);
  };
  gliding = requestAnimationFrame(step);
}
function openTab(tab) { if (shownTabs().indexOf(tab) >= 0) go(tab); else push({ type: 'tab', tab: tab }); }

function addBack(m) {
  const v = nav.stack[nav.stack.length - 1], top = m.querySelector('.top');
  if (!v || v.type !== 'tab' || !top) return;
  top.insertAdjacentHTML('afterbegin', '<button class="ib" id="tabback">' + ic('back') + '</button>');
  $('#tabback').onclick = goBack;
}

function bindGear() { $('#gear').onclick = () => push({ type: 'settings' }); }
const gearBtn = () => '<button class="ib" id="gear" aria-label="Configurações">' + ic('gear') + '</button>';

function viewKey() {
  if (!permOK) return 'perm';
  const v = nav.stack[nav.stack.length - 1];
  if (v) return v.type + ':' + (v.id || v.key || v.tab || v.page || '') + (v.tab === 'lib' ? ui.seg : '');
  return nav.tab === 'lib' ? 'lib:' + ui.seg : nav.tab;
}

const markTab = () => document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === nav.tab));

let depth = 0;
function render() {
  const m = $('#main'), key = viewKey(), same = key === shownView, deeper = Math.sign(nav.stack.length - depth);
  depth = nav.stack.length;
  const here = { y: m.scrollTop, n: rowsShown };
  if (shownView && !same) places.set(shownView, here);
  const spot = same ? here : places.get(key) || { y: 0, n: 0 };
  if (same) noteOnScreen(m);
  listIO.disconnect();
  shownView = key;
  rowsShown = 0;
  rowsWanted = spot.y ? spot.n : 0;
  drawView(m);
  rowsWanted = 0;
  m.scrollTop = spot.y;
  onScreen = new Set();
  if (!same && AP().anim === 'normal' && m.animate) m.animate([{ opacity: .5, transform: 'translate3d(' + deeper * 28 + 'px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: deeper ? 180 : 120, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

function drawView(m) {
  markTab();
  if (!permOK) return renderPerm(m);
  const v = nav.stack[nav.stack.length - 1];
  if (v && v.type !== 'tab') return v.type === 'settings' ? renderSettings(m) : renderDetail(m, v);
  const tab = v ? v.tab : nav.tab;
  if (tab === 'lib') renderLib(m);
  else if (tab === 'se') renderSearch(m);
  else if (tab === 'pl') renderPlaylists(m);
  else renderFolders(m);
  markCurrent();
}

function renderPerm(m) {
  m.innerHTML = '<div class="empty">Para tocar suas músicas, o app precisa de acesso aos arquivos de áudio do aparelho.<br><button class="pill" id="perm">Permitir acesso</button></div>';
  $('#perm').onclick = async () => {
    const r = await Lib.ensurePermissions();
    permOK = !!r.granted;
    if (permOK) { await scan(); restoreSession(); }
    render();
  };
}

function tally(ts) {
  const n = ts.length + (ts.length === 1 ? ' música' : ' músicas');
  return AP().ltotal && ts.length ? n + ' • ' + fmt(ts.reduce((s, t) => s + (t.duration || 0), 0)) : n;
}

function rowHTML(t, i, drag) {
  const A = AP(), sub = [A.lartist ? t.artist : '', A.lalbum ? t.album : ''].filter(Boolean).join(' • ');
  return '<div class="row" data-i="' + i + '" data-path="' + esc(t.path) + '"><div class="cov" data-p="' + esc(t.path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(t.title) + '</div>' + (sub ? '<div class="t2">' + esc(sub) + '</div>' : '') + '</div>' + (A.ldur ? '<span class="dur">' + fmt(t.duration) + '</span>' : '') + (drag ? '<button class="ib drag">' + ic('drag') + '</button>' : '') + '<button class="ib more" data-i="' + i + '">' + ic('more') + '</button></div>';
}

function cardHTML(t, i) {
  return '<div class="card" data-i="' + i + '" data-path="' + esc(t.path) + '"><div class="cov" data-p="' + esc(t.path) + '">' + ic('note') + '</div><div class="t1">' + esc(t.title) + '</div><div class="t2">' + esc(t.artist) + '</div><button class="ib more cm" data-i="' + i + '">' + ic('more') + '</button></div>';
}

function renderTracks(el, tracks, opts) {
  opts = opts || {};
  el.innerHTML = '';
  el.className = opts.grid ? 'grid' : '';
  let n = 0;
  const CH = opts.drag ? 1e9 : 24, MORE = 80;
  const sent = document.createElement('div');
  sent.style.height = '1px';
  sent.style.gridColumn = '1 / -1';
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); sent.remove(); add(); } }, { root: el.closest('#main'), rootMargin: '1200px 0px' });
  const inMain = !!el.closest('#main');
  const first = Math.max(CH, inMain ? rowsWanted : 0);
  function add() {
    const size = n ? Math.max(MORE, CH) : first;
    el.insertAdjacentHTML('beforeend', tracks.slice(n, n + size).map((t, k) => opts.grid ? cardHTML(t, n + k) : rowHTML(t, n + k, opts.drag)).join(''));
    n += size;
    if (inMain) rowsShown = Math.min(n, tracks.length);
    lazyCovers(el); markCurrent();
    if (n < tracks.length) { el.appendChild(sent); io.observe(sent); }
  }
  el._tracks = tracks;
  if (!el._hold) {
    el._hold = true;
    holdSelect(el);
  }
  el.onclick = e => {
    if (e.target.closest('.drag')) return;
    if (ui.sel) {
      const r = e.target.closest('.row[data-i], .card[data-i]');
      if (!r) return;
      const k = r.dataset.path;
      ui.selBox = el;
      if (ui.sel.has(k)) ui.sel.delete(k); else ui.sel.add(k);
      if (ui.sel.size) paintSelect(); else endSelect();
      return;
    }
    const more = e.target.closest('.more');
    if (more) { trackMenu(tracks[+more.dataset.i], opts); return; }
    const row = e.target.closest('.row[data-i], .card[data-i]');
    if (row) Player.playList(tracks, +row.dataset.i);
  };
  add();
  if (opts.drag && opts.onReorder && !el._sortable) {
    el._sortable = true;
    makeSortable(el, '.row[data-path]', '.drag', rows => opts.onReorder(rows.map(r => r.dataset.path)), $('#main'));
  }
}

function renderLib(m) {
  if (!store.data.folders.length) {
    m.innerHTML = '<header class="top"><h1>Biblioteca</h1>' + gearBtn() + '</header><div class="empty">Sua biblioteca está vazia.<br>Escolha de quais pastas do celular o app vai puxar as músicas.<br><button class="pill" id="gofo">Escolher pastas</button></div>';
    $('#gofo').onclick = () => openTab('fo');
    bindGear(); addBack(m);
    return;
  }
  m.innerHTML = '<header class="top"><h1>Biblioteca</h1>' + (store.data.settings.lb.shuf ? '<button class="ib" id="lshuf" aria-label="Aleatório">' + ic('shuffle') + '</button>' : '') + '<button class="ib" id="sortb">' + ic('sort') + '</button><button class="ib" id="gear">' + ic('gear') + '</button></header>' +
    '<div class="segrow"><div class="seg">' + [['songs', 'Músicas'], ['artists', 'Artistas'], ['albums', 'Álbuns']].map(x => '<button data-s="' + x[0] + '" class="' + (ui.seg === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div></div>' +
    searchBox('q', 'Buscar na biblioteca', ui.q) + '<p class="hint" id="tally"></p><div id="list"></div>';
  $('#sortb').onclick = () => {
    store.data.sort = store.data.sort === 'az' ? 'new' : 'az'; store.save(); rebuild(); renderLibList();
    toast(store.data.sort === 'az' ? 'Ordem: A–Z' : 'Ordem: mais recentes');
  };
  m.querySelectorAll('.seg button').forEach(b => b.onclick = () => { ui.seg = b.dataset.s; render(); });
  $('#q').oninput = dbn(e => { ui.q = e.target.value; renderLibList(); }, 120);
  const ls = $('#lshuf');
  if (ls) ls.onclick = () => { if (lib.length) Player.playList(lib, Math.random() * lib.length | 0, true); };
  bindGear();
  renderLibList();
  addBack(m);
}

function renderLibList() {
  const el = $('#list');
  if (!el) return;
  const lay = AP().lay;
  const q = ui.q.trim().toLowerCase();
  const match = t => !q || (t.title + ' ' + t.artist + ' ' + t.album).toLowerCase().indexOf(q) >= 0;
  const src = lib.filter(match);
  $('#tally').textContent = AP().ltotal && src.length ? tally(src) : '';
  el.className = '';
  if (!src.length) { el.onclick = null; el.innerHTML = '<div class="empty">Nenhuma música encontrada.</div>'; return; }
  if (ui.seg === 'songs') { renderTracks(el, src, { grid: lay.songs === 'grid' }); return; }
  const grid = lay[ui.seg] === 'grid';
  const cnt = n => n + (n === 1 ? ' música' : ' músicas');
  const item = (k, path, t1, t2, art) => grid
    ? '<div class="card' + (art ? ' art' : '') + '" data-k="' + esc(k) + '"><div class="cov" data-p="' + esc(path) + '">' + ic('note') + '</div><div class="t1">' + esc(t1) + '</div><div class="t2">' + esc(t2) + '</div></div>'
    : '<div class="row" data-k="' + esc(k) + '"><div class="cov" data-p="' + esc(path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(t1) + '</div><div class="t2">' + esc(t2) + '</div></div></div>';
  const cmp = (a, b) => byName(a, b);
  let html, type;
  if (ui.seg === 'artists') {
    const g = [...artistGroups(src)].map(x => [x[0], x[1].name, x[1].tracks]).sort((a, b) => cmp(a[1], b[1]));
    html = g.map(x => item(x[0], x[2][0].path, x[1], cnt(x[2].length), true));
    type = 'artist';
  } else {
    const g = [...groupBy(src, albumKey)].sort((a, b) => cmp(a[0], b[0]));
    html = g.map(x => item(x[0], x[1][0].path, x[0].split('\u0001')[0], x[0].split('\u0001')[1] || 'Vários artistas', false));
    type = 'album';
  }
  el.className = grid ? 'grid' : '';
  appendInChunks(el, html);
  el.onclick = e => { const r = e.target.closest('[data-k]'); if (r) push({ type: type, key: r.dataset.k }); };
  lazyCovers(el);
}

function appendInChunks(el, items) {
  const sent = document.createElement('div'), inMain = !!el.closest('#main');
  sent.style.height = '1px';
  sent.style.gridColumn = '1 / -1';
  let n = 0;
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); sent.remove(); add(); } }, { root: el.closest('#main'), rootMargin: '900px 0px' });
  function add() {
    const size = n ? 60 : Math.max(24, inMain ? rowsWanted : 0);
    el.insertAdjacentHTML('beforeend', items.slice(n, n + size).join(''));
    n += size;
    if (inMain) rowsShown = Math.min(n, items.length);
    lazyCovers(el);
    if (n < items.length) { el.appendChild(sent); io.observe(sent); }
  }
  el.innerHTML = '';
  add();
}

function detailInfo(v) {
  let tracks = [], title = '', sub = '';
  if (v.type === 'artist') { const g = artistGroups(lib).get(v.key); tracks = g ? g.tracks : []; title = g ? g.name : ''; }
  else if (v.type === 'album') { tracks = lib.filter(t => albumKey(t) === v.key); title = v.key.split('\u0001')[0]; sub = v.key.split('\u0001')[1]; }
  else { const p = PL.find(v.id); if (p) { tracks = sortTracks(PL.tracks(p), p.sort || 'orig'); title = p.name; } }
  const n = tally(tracks);
  return { title: title, sub: sub ? sub + ' • ' + n : n, tracks: tracks };
}

function renderDetail(m, v) {
  const d = detailInfo(v);
  const pl = v.type === 'playlist' ? PL.find(v.id) : null;
  if (v.type === 'playlist' && !pl) { nav.stack.pop(); return render(); }
  if (!pl && !d.tracks.length) { nav.stack.pop(); return render(); }
  const mode = pl ? (pl.sort || 'orig') : '';
  const kind = v.type === 'artist' ? 'Artista' : v.type === 'album' ? 'Álbum' : '';
  const cover = pl ? plCover(pl, d.tracks, true) : '<div class="cov big' + (v.type === 'artist' ? ' person' : '') + '" data-p="' + (d.tracks[0] ? esc(d.tracks[0].path) : '') + '">' + ic('note') + '</div>';
  m.innerHTML = '<header class="top"><button class="ib" id="back">' + ic('back') + '</button><h1 class="small">' + esc(d.title) + '</h1>' + (pl ? '<button class="ib" id="plmore">' + ic('more') + '</button>' : '') + '</header>' +
    '<div class="dhead">' + cover + '<div>' + (kind ? '<div class="kind">' + kind + '</div>' : '') + '<div class="dt">' + esc(d.title) + '</div><div class="ds">' + esc(d.sub) + '</div></div></div>' +
    '<div class="actions"><button class="pill" id="dplay">' + ic('play') + 'Tocar</button><button class="pill ghost" id="dshuf">' + ic('shuffle') + 'Aleatório</button>' +
    (pl ? '<button class="pill ghost" id="padd">' + ic('plus') + 'Adicionar</button><button class="pill ghost" id="psort">' + ic('sort') + esc(SORTS.find(x => x[0] === mode)[2]) + '</button>' : '') + '</div>' +
    '<div id="list"></div>';
  $('#back').onclick = goBack;
  if (!d.tracks.length) $('#list').innerHTML = '<div class="empty">' + (pl ? 'Esta playlist está vazia.<br>Use "Adicionar músicas" ali em cima.' : 'Nenhuma música aqui.') + '</div>';
  else renderTracks($('#list'), d.tracks, pl ? { plId: v.id, drag: mode === 'orig', onReorder: order => { const missing = pl.tracks.filter(x => !byPath.has(x)); pl.tracks = order.concat(missing); store.save(); render(); } } : {});
  $('#dplay').onclick = () => d.tracks.length && Player.playList(d.tracks, 0, false);
  $('#dshuf').onclick = () => d.tracks.length && Player.playList(d.tracks, Math.random() * d.tracks.length | 0, true);
  lazyCovers(m); loadPhotos(m);
  const hc = m.querySelector('.dhead .cov.big');
  if (hc && AP().pview) hc.onclick = () => {
    if (pl) {
      if (!pl.photo) return;
      const u = phMem.get(pl.id);
      if (u) openViewer(u, null, pl.name); else idb.get('pl:' + pl.id).then(d => openViewer(d, null, pl.name));
    } else if (d.tracks[0]) getBigCover(d.tracks[0]).then(u => openViewer(u || coverMem.get(d.tracks[0].path), d.tracks[0]));
  };
  if (!pl) return;
  $('#padd').onclick = () => addSongsSheet(pl.id);
  $('#psort').onclick = () => openSheet('<div class="grab"></div><div class="sh-title">Ordenar playlist</div><p class="hint">Só muda como a playlist aparece e toca. A ordem original fica guardada.</p>' +
    SORTS.map(x => '<button class="mi" data-o="' + x[0] + '">' + (mode === x[0] ? ic('check') : '<span style="width:24px;flex:none"></span>') + x[1] + '</button>').join(''), e => {
    const b = e.target.closest('[data-o]'); if (!b) return;
    pl.sort = b.dataset.o; store.save(); closeSheet(); render();
  });
  $('#plmore').onclick = () => openSheet('<div class="grab"></div><div class="sh-title">' + esc(d.title) + '</div>' +
    '<button class="mi" data-a="photo">' + ic('image') + (pl.photo ? 'Trocar foto' : 'Escolher foto') + '</button>' +
    (pl.photo ? '<button class="mi" data-a="nophoto">' + ic('close') + 'Remover foto</button>' : '') +
    (pl.id === 'fav' ? '<button class="mi danger" data-a="unlikeall">' + ic('del') + 'Remover todas as curtidas</button>' : '<button class="mi" data-a="ren">' + ic('edit') + 'Renomear</button><button class="mi danger" data-a="del">' + ic('del') + 'Excluir playlist</button>'), e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'photo') { closeSheet(); pickPhoto(pl.id); }
    else if (a === 'nophoto') confirmAsk('Remover a foto?', 'A playlist volta a usar as capas das músicas.', 'Remover', () => { pl.photo = false; idb.set('pl:' + pl.id, ''); phMem.set(pl.id, ''); store.save(); render(); });
    else if (a === 'ren') askText('Renomear playlist', d.title, 'Salvar', name => { PL.rename(v.id, name); render(); });
    else if (a === 'unlikeall') clearLikes();
    else deletePlaylists([v.id], () => { nav.stack.pop(); render(); });
  });
}

function addSongsSheet(plId) {
  const pl = PL.find(plId); if (!pl) return;
  const sel = new Set();
  const rootPath = all.length && all.every(t => t.folder.indexOf('/storage/emulated/0') === 0) ? '/storage/emulated/0' : '/storage';
  let src = 'lib', q = '', cwd = rootPath, more = null;
  const has = p => pl.tracks.indexOf(p) >= 0;
  const byTitle = (a, b) => byName(a.title, b.title);
  const under = dir => all.filter(t => t.folder === dir || t.folder.indexOf(dir + '/') === 0);
  const foot = () => {
    const b = $('#pkadd');
    b.textContent = sel.size ? 'Adicionar ' + sel.size + (sel.size === 1 ? ' música' : ' músicas') : 'Selecione músicas';
    b.classList.toggle('dis', !sel.size);
  };
  const trow = t => {
    const had = has(t.path);
    return '<div class="row' + (had ? ' had' : '') + (sel.has(t.path) ? ' sel' : '') + '" data-path="' + esc(t.path) + '"><div class="cov" data-p="' + esc(t.path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(t.title) + '</div><div class="t2">' + (had ? 'Já está na playlist' : esc(t.artist)) + '</div></div><span class="chk">' + ic('check') + '</span></div>';
  };
  const drawDirs = () => {
    const dirs = new Map(), files = [];
    all.forEach(t => {
      if (t.folder === cwd) files.push(t);
      else if (t.folder.indexOf(cwd + '/') === 0) {
        const name = t.folder.slice(cwd.length + 1).split('/')[0], d = dirs.get(name) || { n: 0, paths: [] };
        d.n++; d.paths.push(t.path); dirs.set(name, d);
      }
    });
    let acc = rootPath, crumbs = '<button data-cd="' + esc(rootPath) + '">Celular</button>';
    cwd.slice(rootPath.length).split('/').filter(Boolean).forEach(p => { acc += '/' + p; crumbs += '<button data-cd="' + esc(acc) + '">' + esc(p) + '</button>'; });
    const names = [...dirs.keys()].sort((a, b) => byName(a, b));
    $('#pk').innerHTML = '<div class="crumbs">' + crumbs + '</div>' +
      (files.length ? '<button class="mi" data-all="1">' + ic('check') + 'Selecionar as ' + files.length + ' músicas desta pasta</button>' : '') +
      names.map(nm => {
        const d = dirs.get(nm), free = d.paths.filter(p => !has(p)), on = free.length && free.every(p => sel.has(p));
        return '<div class="row dirrow" data-dir="' + esc(nm) + '"><div class="cov">' + ic('folder') + '</div><div class="rt"><div class="t1">' + esc(nm) + '</div><div class="t2">' + d.n + (d.n === 1 ? ' música' : ' músicas') + '</div></div><span class="chk' + (on ? ' on' : '') + '" data-seld="' + esc(nm) + '">' + ic('check') + '</span></div>';
      }).join('') +
      files.sort(byTitle).map(trow).join('') +
      (names.length || files.length ? '' : '<div class="empty">Nenhuma música nesta pasta.</div>');
    lazyCovers($('#pk'));
  };
  const draw = () => {
    if (!$('#pk')) return;
    if (more) more.disconnect();
    const nq = norm(q);
    if (src === 'all' && !nq) { drawDirs(); return; }
    let ts = (src === 'lib' ? lib : all).filter(t => !nq || norm(t.title + ' ' + t.artist + ' ' + t.album).indexOf(nq) >= 0);
    if (src === 'all') ts = ts.slice().sort(byTitle);
    const box = $('#pk'), sent = document.createElement('div');
    let n = 0;
    sent.style.height = '1px';
    box.innerHTML = ts.length ? '' : '<div class="empty">Nenhuma música encontrada.</div>';
    box.scrollTop = 0;
    const grow = () => {
      sent.remove();
      box.insertAdjacentHTML('beforeend', ts.slice(n, n + 120).map(trow).join(''));
      n += 120;
      lazyCovers(box);
      if (n < ts.length) { box.appendChild(sent); more.observe(sent); }
    };
    more = new IntersectionObserver(es => { if (es[0].isIntersecting) { more.unobserve(sent); grow(); } }, { root: box, rootMargin: '600px' });
    grow();
  };
  openSheet('<div class="grab"></div><div class="sh-title">Adicionar a "' + esc(pl.name) + '"</div>' +
    '<div class="seg"><button data-src="lib" class="on">Biblioteca</button><button data-src="all">Do celular</button></div>' +
    searchBox('pkq', 'Buscar', '') + '<div id="pk"></div>' +
    '<div class="pkfoot"><button class="pill" id="pkadd" style="width:100%"></button></div>', e => {
    const sb = e.target.closest('[data-src]');
    if (sb) { src = sb.dataset.src; $('#panel').querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b === sb)); draw(); return; }
    const sd = e.target.closest('[data-seld]');
    if (sd) {
      const free = under(cwd + '/' + sd.dataset.seld).map(t => t.path).filter(p => !has(p)), allOn = free.every(p => sel.has(p));
      free.forEach(p => { if (allOn) sel.delete(p); else sel.add(p); });
      drawDirs(); foot(); return;
    }
    const dr = e.target.closest('.dirrow');
    if (dr) { cwd = cwd + '/' + dr.dataset.dir; drawDirs(); $('#pk').scrollTop = 0; return; }
    const cd = e.target.closest('[data-cd]');
    if (cd) { cwd = cd.dataset.cd; drawDirs(); return; }
    if (e.target.closest('[data-all]')) {
      const free = all.filter(t => t.folder === cwd && !has(t.path));
      const allOn = free.every(t => sel.has(t.path));
      free.forEach(t => { if (allOn) sel.delete(t.path); else sel.add(t.path); });
      drawDirs(); foot(); return;
    }
    const r = e.target.closest('.row[data-path]');
    if (r && !r.classList.contains('had')) { const k = r.dataset.path; if (sel.has(k)) sel.delete(k); else sel.add(k); r.classList.toggle('sel'); foot(); return; }
    if (e.target.closest('#pkadd') && sel.size) { const n = PL.add(plId, [...sel]); closeSheet(); render(); toast(n + (n === 1 ? ' música adicionada' : ' músicas adicionadas')); }
  });
  $('#panel').classList.add('pick');
  $('#pkq').oninput = dbn(e => { q = e.target.value; draw(); }, 120);
  draw(); foot();
}

function deletePlaylists(ids, after) {
  ids = ids.filter(id => id !== 'fav');
  const names = PL.all.filter(p => ids.indexOf(p.id) >= 0).map(p => p.name);
  if (!names.length) return;
  const one = names.length === 1;
  confirmAsk(one ? 'Excluir "' + names[0] + '"?' : 'Excluir ' + names.length + ' playlists?', 'As músicas continuam no celular.', 'Excluir', () => {
    const gone = PL.all.map((p, i) => [p, i]).filter(x => ids.indexOf(x[0].id) >= 0);
    store.data.playlists = PL.all.filter(p => ids.indexOf(p.id) < 0);
    store.save();
    after();
    snack(one ? 'Playlist excluída' : 'Playlists excluídas', () => {
      gone.forEach(x => { if (!PL.find(x[0].id)) PL.all.splice(x[1], 0, x[0]); });
      store.save(); render();
    });
  });
}

function clearLikes() {
  confirmAsk('Remover todas as curtidas?', 'A playlist Curtidas é apagada. As músicas continuam no celular.', 'Remover', () => {
    const i = PL.all.findIndex(p => p.id === 'fav'), gone = PL.all[i];
    if (!gone) return;
    PL.del('fav'); nav.stack.pop(); paintHeart(); render();
    snack('Curtidas removidas', () => {
      const now = PL.find('fav');
      if (now) now.tracks = gone.tracks.concat(now.tracks.filter(x => gone.tracks.indexOf(x) < 0));
      else PL.all.splice(i, 0, gone);
      store.save(); paintHeart(); render();
    });
  });
}

const pickMark = (p, sel) => !sel || p === 'fav' ? '' : '<span class="chk' + (sel.has(p) ? ' on' : '') + '">' + ic('check') + '</span>';

function paintPlaylistHead() {
  const m = $('#main'), top = m.querySelector('.top'), sel = ui.picked;
  if (!top) return;
  const free = PL.all.filter(p => p.id !== 'fav');
  top.innerHTML = sel
    ? '<button class="ib" id="pclose">' + ic('close') + '</button><h1 class="small">' + sel.size + (sel.size === 1 ? ' selecionada' : ' selecionadas') + '</h1><button class="pill ghost sm" id="pall">Todas</button><button class="ib" id="pdel" aria-label="Excluir">' + ic('del') + '</button>'
    : '<h1>Playlists</h1><button class="ib" id="newpl">' + ic('plus') + '</button>' + gearBtn();
  if (sel) {
    $('#pclose').onclick = () => { ui.picked = null; paintPicked(); };
    $('#pall').onclick = () => { ui.picked = new Set(sel.size === free.length ? [] : free.map(p => p.id)); paintPicked(); };
    $('#pdel').onclick = () => { if (!sel.size) return toast('Selecione uma playlist'); deletePlaylists([...sel], () => { ui.picked = null; render(); }); };
  } else {
    $('#newpl').onclick = newPlaylist;
    bindGear();
    addBack(m);
  }
}

function newPlaylist() {
  askText('Nova playlist', '', 'Criar', name => { PL.create(name); render(); });
}

function paintPicked() {
  const sel = ui.picked;
  $('#main').querySelectorAll('.pli').forEach(r => {
    const id = r.dataset.id, mark = r.querySelector('.chk');
    if (!sel || id === 'fav') { if (mark) mark.remove(); }
    else if (mark) mark.classList.toggle('on', sel.has(id));
    else r.insertAdjacentHTML('beforeend', pickMark(id, sel));
  });
  paintPlaylistHead();
}

function renderPlaylists(m) {
  const pls = PL.all, grid = AP().lay.playlists === 'grid';
  if (ui.picked && !pls.length) ui.picked = null;
  const items = pls.map(p => {
    const n = tally(PL.tracks(p)), body = '<div class="t1">' + esc(p.name) + '</div><div class="t2">' + n + '</div>';
    return grid
      ? '<div class="card pli" data-id="' + p.id + '">' + plCover(p, PL.tracks(p), false) + body + pickMark(p.id, ui.picked) + '</div>'
      : '<div class="row pli" data-id="' + p.id + '">' + plCover(p, PL.tracks(p), false) + '<div class="rt">' + body + '</div>' + pickMark(p.id, ui.picked) + '</div>';
  }).join('');
  m.innerHTML = '<header class="top"></header>' +
    (pls.length ? '<div class="' + (grid ? 'grid' : '') + '">' + items + '</div>' : '<div class="empty">Você ainda não criou nenhuma playlist.<br><button class="pill" id="newpl2">Criar playlist</button></div>');
  const n2 = $('#newpl2'); if (n2) n2.onclick = newPlaylist;
  paintPlaylistHead();
  const toggle = id => { if (ui.picked.has(id)) ui.picked.delete(id); else ui.picked.add(id); paintPicked(); };
  m.onclick = null;
  m.querySelectorAll('.pli').forEach(r => {
    const id = r.dataset.id;
    let timer = 0, held = false, x = 0, y = 0;
    const stop = () => clearTimeout(timer);
    r.addEventListener('pointerdown', e => {
      held = false; x = e.clientX; y = e.clientY;
      if (ui.picked || id === 'fav') return;
      timer = setTimeout(() => { held = true; ui.picked = new Set([id]); paintPicked(); }, 500);
    });
    r.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) stop(); });
    r.addEventListener('pointerup', stop);
    r.addEventListener('pointercancel', stop);
    r.onclick = () => { if (held) return; if (ui.picked) { if (id !== 'fav') toggle(id); } else push({ type: 'playlist', id: id }); };
  });
  lazyCovers(m); loadPhotos(m);
}

function renderSearch(m) {
  m.innerHTML = '<header class="top"><h1>Buscar</h1>' + gearBtn() + '</header>' + searchBox('sq', 'Músicas, artistas, álbuns, playlists', ui.sq) + '<div id="sres"></div>';
  bindGear(); addBack(m);
  $('#sq').oninput = dbn(e => { ui.sq = e.target.value; drawSearch(); }, 120);
  drawSearch();
}
function drawSearch() {
  const el = $('#sres'), q = norm(ui.sq);
  if (!el) return;
  if (!q) { el.onclick = null; el.innerHTML = '<div class="empty">Busque nas suas músicas, artistas, álbuns e playlists.</div>'; return; }
  const hit = x => norm(x).indexOf(q) >= 0;
  const songs = lib.filter(t => hit(t.title + ' ' + t.artist + ' ' + t.album));
  const arts = [...artistGroups(lib)].filter(x => hit(x[1].name)).slice(0, 5);
  const albs = [...groupBy(lib, albumKey)].filter(x => hit(x[0].split('\u0001')[0])).slice(0, 5);
  const pls = PL.all.filter(p => hit(p.name));
  if (!songs.length && !arts.length && !albs.length && !pls.length) { el.onclick = null; el.innerHTML = '<div class="empty">Nada encontrado.</div>'; return; }
  let h = '';
  if (arts.length) h += '<div class="sh-title sec">Artistas</div>' + arts.map(x => '<div class="row" data-ak="' + esc(x[0]) + '"><div class="cov" data-p="' + esc(x[1].tracks[0].path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(x[1].name) + '</div><div class="t2">' + x[1].tracks.length + (x[1].tracks.length === 1 ? ' música' : ' músicas') + '</div></div></div>').join('');
  if (albs.length) h += '<div class="sh-title sec">Álbuns</div>' + albs.map(x => '<div class="row" data-bk="' + esc(x[0]) + '"><div class="cov" data-p="' + esc(x[1][0].path) + '">' + ic('note') + '</div><div class="rt"><div class="t1">' + esc(x[0].split('\u0001')[0]) + '</div><div class="t2">' + esc(x[0].split('\u0001')[1] || 'Vários artistas') + '</div></div></div>').join('');
  if (pls.length) h += '<div class="sh-title sec">Playlists</div>' + pls.map(p => { const ts = PL.tracks(p); return '<div class="row" data-pid="' + p.id + '">' + plCover(p, ts, false) + '<div class="rt"><div class="t1">' + esc(p.name) + '</div><div class="t2">' + tally(ts) + '</div></div></div>'; }).join('');
  if (songs.length) h += '<div class="sh-title sec">Músicas</div><div id="sg"></div>';
  el.innerHTML = h;
  el.onclick = e => {
    const a = e.target.closest('[data-ak]'), b = e.target.closest('[data-bk]'), c = e.target.closest('[data-pid]');
    if (a) push({ type: 'artist', key: a.dataset.ak });
    else if (b) push({ type: 'album', key: b.dataset.bk });
    else if (c) push({ type: 'playlist', id: c.dataset.pid });
  };
  if (songs.length) renderTracks($('#sg'), songs, {});
  lazyCovers(el); loadPhotos(el);
}

function renderFolders(m) {
  const fs = store.data.folders;
  m.innerHTML = '<header class="top"><h1>Pastas</h1><button class="ib" id="rescan">' + ic('refresh') + '</button><button class="ib" id="gear">' + ic('gear') + '</button></header>' +
    '<p class="hint">As pastas ativas formam a sua biblioteca. Playlists são separadas e podem misturar músicas de qualquer pasta.</p>' +
    fs.map((f, i) => '<div class="fcard' + (f.on === false ? ' off' : '') + '"><div class="l"><div class="rt"><div class="t1">' + esc(f.name) + '</div><div class="t2">' + esc(shortPath(f.path)) + ' • ' + countIn(f) + ' músicas</div></div><button class="ib" data-fs="' + i + '">' + ic('shuffle') + '</button><button class="sw ' + (f.on === false ? '' : 'on') + '" data-on="' + i + '"></button><button class="ib" data-del="' + i + '">' + ic('del') + '</button></div><div class="l" style="margin-top:10px"><span class="t2" style="flex:1;margin:0">Incluir subpastas</span><button class="sw ' + (f.sub ? 'on' : '') + '" data-sub="' + i + '"></button></div></div>').join('') +
    '<button class="pill" id="addf">' + ic('plus') + 'Adicionar pasta</button>';
  m.querySelectorAll('[data-on]').forEach(b => b.onclick = () => { const f = fs[+b.dataset.on]; f.on = f.on === false; store.save(); rebuild(); renderFolders(m); });
  m.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { const f = fs[+b.dataset.fs], ts = all.filter(t => inFolder(t, f)); if (ts.length) Player.playList(ts, Math.random() * ts.length | 0, true); });
  m.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const i = +b.dataset.del;
    confirmAsk('Remover a pasta "' + fs[i].name + '"?', 'Ela sai da biblioteca. Os arquivos continuam no celular.', 'Remover', () => {
      const f = fs.splice(i, 1)[0];
      store.save(); rebuild(); render();
      snack('Pasta removida', () => { fs.splice(i, 0, f); store.save(); rebuild(); render(); });
    });
  });
  m.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { const f = fs[+b.dataset.sub]; f.sub = !f.sub; store.save(); rebuild(); renderFolders(m); });
  $('#addf').onclick = addFolderSheet;
  bindGear(); addBack(m);
  $('#rescan').onclick = async () => { try { await scan(); renderFolders(m); toast('Biblioteca atualizada'); } catch (e) { toast('Erro ao atualizar'); } };
}

function renderSettings(m) {
  const S = store.data.settings, A = S.ap, B = S.pb, L = S.lb, keep = m.scrollTop;
  const page = nav.stack[nav.stack.length - 1].page || '';
  const sw = (k, on) => '<button class="sw ' + (on ? 'on' : '') + '" data-sw="' + k + '"></button>';
  const swRow = (label, k, on, hint) => '<div class="fcard"><div class="l"><div class="rt"><div class="t1">' + label + '</div>' + (hint ? '<div class="t2" style="white-space:normal">' + hint + '</div>' : '') + '</div>' + sw(k, on) + '</div></div>';
  const seg = (label, k, cur, opts) => {
    const n = opts.length, mx = Math.max.apply(null, opts.map(o => String(o[1]).length)), cols = n <= 3 ? n : (mx <= 8 ? n : 2);
    return '<div class="fcard"><div class="t1" style="margin-bottom:10px">' + label + '</div><div class="seg eq" style="grid-template-columns:repeat(' + cols + ',1fr)">' + opts.map(o => '<button data-seg="' + k + '" data-v="' + o[0] + '" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div></div>';
  };
  const colorCard = (label, inId, hexId, okId, val) => '<div class="fcard"><div class="t1" style="margin-bottom:10px">' + label + '</div><div class="l"><input type="color" id="' + inId + '" class="cinp" value="' + val + '"><input class="txt" id="' + hexId + '" placeholder="#RRGGBB" maxlength="7" style="margin:0;flex:1;min-width:0"><button class="pill ghost" id="' + okId + '">Aplicar</button></div></div>';
  const LS = [['list', 'Lista'], ['grid', 'Grade']];
  const seps = [['comma', 'Vírgula ( , )'], ['feat', 'feat. / ft.'], ['semi', 'Ponto e vírgula ( ; )'], ['amp', 'E comercial ( & )'], ['x', 'Letra x'], ['slash', 'Barra ( / )']];

  const clock = (label, id, val) => '<div class="l" style="padding:4px 0"><span class="t1" style="flex:1">' + label + '</span><input type="time" class="tinp" id="' + id + '" value="' + val + '"></div>';
  const N = S.nav;
  const bn = '<p class="hint">Escolha o que aparece e arraste pelas linhas para mudar a ordem. Com um item só, a barra some.</p><div class="fcard" id="navlist">' +
    N.order.map(k => '<div class="l navrow" data-k="' + k + '"><button class="ib drag">' + ic('drag') + '</button><span class="t1" style="flex:1">' + TABS[k][0] + '</span>' + (N.off[k] ? '<button class="pill ghost sm" data-open="' + k + '">Abrir</button>' : '') + '<button class="sw ' + (N.off[k] ? '' : 'on') + '" data-tabsw="' + k + '"></button></div>').join('') + '</div>';

  const ap = seg('Tema', 'ap.mode', A.mode, [['dark', 'Escuro'], ['black', 'Preto total'], ['light', 'Claro'], ['auto', 'Por horário']]) +
    (A.mode === 'auto' ? '<div class="fcard">' + clock('Claro a partir de', 'dayat', A.dayAt) + clock('Escuro a partir de', 'nightat', A.nightAt) + '</div>' + seg('Tema da noite', 'ap.night', A.night, [['dark', 'Escuro'], ['black', 'Preto total']]) : '') +
    '<div class="fcard"><div class="t1" style="margin-bottom:10px">Cor principal</div><div class="sws">' +
    ACC.map(c => '<button class="swatch' + (A.accent.toLowerCase() === c[0] ? ' on' : '') + '" data-acc="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '"></button>').join('') +
    '</div><div class="l"><input type="color" id="acin" class="cinp" value="' + A.accent + '"><input class="txt" id="hex" placeholder="#RRGGBB" maxlength="7" style="margin:0;flex:1;min-width:0"><button class="pill ghost" id="hexok">Aplicar</button></div></div>' +
    swRow('Usar a cor da capa como cor principal', 'ap.accentCover', A.accentCover, 'A cor muda a cada música.') +
    seg('Cantos', 'ap.radius', A.radius, [['sharp', 'Retos'], ['normal', 'Normais'], ['soft', 'Arredondados']]) +
    seg('Animações', 'ap.anim', A.anim, [['normal', 'Normais'], ['reduced', 'Reduzidas'], ['off', 'Desligadas']]) +
    seg('Rolar títulos longos', 'ap.marquee', A.marquee, [['off', 'Desligado'], ['slow', 'Lento'], ['normal', 'Normal'], ['fast', 'Rápido']]) +
    seg('Jeito de rolar o título', 'ap.mqStyle', A.mqStyle, [['loop', 'Contínuo'], ['pingpong', 'Vai e volta']]) +
    swRow('Ações de excluir em vermelho', 'ap.danger', A.danger) +
    seg('Tempo do aviso de desfazer', 'ap.snackSec', A.snackSec, [[3, '3 s'], [5, '5 s'], [8, '8 s']]) +
    swRow('Mostrar prévia nas configurações', 'ap.preview', A.preview, 'Miniatura que muda junto com as opções.');

  const look = seg('Formato da capa', 'ap.shape', A.shape, [['rounded', 'Arredondada'], ['square', 'Quadrada'], ['circle', 'Redonda'], ['disc', 'Disco girando']]) +
    seg('Fundo do player', 'ap.bg', A.bg, [['cover', 'Cor da capa'], ['blur', 'Capa desfocada'], ['plain', 'Liso']]) +
    seg('Capas vizinhas', 'ap.neighbors', A.neighbors, [['off', 'Desligadas'], ['side', 'Lado a lado'], ['stack', 'Atrás da atual']]) +
    swRow('Botão de coração no player', 'ap.heart', A.heart) +
    swRow('Capa encolhe ao pausar', 'ap.cpause', A.cpause, 'Não vale pro formato Disco.') +
    swRow('Sombra na cor da capa', 'ap.glow', A.glow);

  const touch = swRow('Arrastar a capa pra trocar de música', 'ap.swipe', A.swipe, 'Arraste pro lado na tela do player.') +
    swRow('Arrastar o player pra baixo fecha', 'ap.gdown', A.gdown) +
    seg('Tirar música da fila', 'ap.qrm', A.qrm, [['both', 'X e deslizar'], ['x', 'Só o X'], ['swipe', 'Só deslizar']]) +
    seg('Toque duplo na capa', 'ap.dtap', String(A.dtap), [['0', 'Desligado'], ['5', '5 s'], ['10', '10 s'], ['15', '15 s']]) +
    seg('Tocar na capa do player', 'ap.tap', A.tap, [['none', 'Nada'], ['play', 'Tocar ou pausar'], ['view', 'Ver em tela cheia'], ['album', 'Abrir o álbum'], ['artist', 'Abrir o artista']]);
  const miniTouch = swRow('Arrastar o mini player pra cima abre o player', 'ap.gup', A.gup) +
    seg('Deslizar o mini player para baixo', 'ap.mdown', A.mdown, [['hide', 'Pausar e esconder'], ['close', 'Fechar de vez'], ['off', 'Nada']]);
  const photoTouch = swRow('Tocar na foto abre em tela cheia', 'ap.pview', A.pview, 'Foto da playlist e capa do álbum.');

  const mn = seg('Formato da capa', 'ap.mshape', A.mshape, [['rounded', 'Arredondada'], ['square', 'Quadrada'], ['circle', 'Redonda']]) +
    seg('Tamanho', 'ap.msize', A.msize, [['compact', 'Compacto'], ['normal', 'Normal'], ['large', 'Grande']]) +
    swRow('Botão anterior', 'ap.miniPrev', A.miniPrev) +
    swRow('Botão próxima', 'ap.mnext', A.mnext) +
    swRow('Mostrar o artista', 'ap.martist', A.martist) +
    seg('Fundo', 'ap.mbg', A.mbg, [['solid', 'Sólido'], ['cover', 'Cor da capa'], ['glass', 'Translúcido']]) +
    seg('Cantos', 'ap.mcorner', A.mcorner, [['sharp', 'Retos'], ['normal', 'Normais'], ['pill', 'Cápsula']]) +
    seg('Linha de progresso', 'ap.mprog', A.mprog, [['bottom', 'Embaixo'], ['top', 'Em cima'], ['off', 'Escondida']]);

  const ln = seg('Cor', 'ap.lcolor', A.lcolor, [['text', 'Texto'], ['accent', 'Principal'], ['cover', 'Da capa'], ['custom', 'Outra']]) +
    (A.lcolor === 'custom' ? colorCard('Cor da linha', 'lcin', 'lhex', 'lhexok', A.lcustom) : '') +
    seg('Formato', 'ap.lshape', A.lshape, [['straight', 'Reta'], ['round', 'Arredondada']]) +
    seg('Espessura', 'ap.seek', A.seek, [['thin', 'Fina'], ['normal', 'Média'], ['thick', 'Grossa']]) +
    seg('Bolinha', 'ap.lthumb', A.lthumb, [['dot', 'Círculo'], ['bar', 'Barra'], ['none', 'Nenhuma']]);

  const ls = seg('Densidade', 'ap.ldens', A.ldens, [['compact', 'Compacta'], ['normal', 'Normal'], ['comfy', 'Confortável']]) +
    seg('Formato das capas', 'ap.lcov', A.lcov, [['rounded', 'Arredondada'], ['square', 'Quadrada'], ['circle', 'Redonda']]) +
    swRow('Mostrar o artista', 'ap.lartist', A.lartist) +
    swRow('Mostrar o álbum', 'ap.lalbum', A.lalbum) +
    swRow('Mostrar a duração', 'ap.ldur', A.ldur) +
    swRow('Segurar uma música seleciona várias', 'ap.multi', A.multi) +
    swRow('Mostrar o tempo total', 'ap.ltotal', A.ltotal, 'Ao lado da quantidade de músicas.') +
    swRow('Linhas separadoras', 'ap.lsep', A.lsep) +
    seg('Músicas', 'ap.lay.songs', A.lay.songs, LS) +
    seg('Artistas', 'ap.lay.artists', A.lay.artists, LS) +
    seg('Álbuns', 'ap.lay.albums', A.lay.albums, LS) +
    seg('Playlists', 'ap.lay.playlists', A.lay.playlists, LS) +
    seg('Colunas das grades', 'ap.gcols', A.gcols, [[2, '2 colunas'], [3, '3 colunas']]);

  const pb = seg('Fade ao pausar e continuar', 'pb.fadeMs', B.fadeMs, [[0, 'Desligado'], [300, 'Curto'], [800, 'Médio'], [1500, 'Longo']]) +
    swRow('Pausar ao desconectar o fone', 'pb.unplug', B.unplug) +
    swRow('Pausar quando o volume chegar a zero', 'pb.pauseMute', B.pauseMute) +
    (B.pauseMute ? swRow('Voltar a tocar quando aumentar', 'pb.resumeMute', B.resumeMute) : '') +
    seg('Timer de sono padrão', 'pb.sleepDef', B.sleepDef, [[0, 'Nenhum'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 h']]);

  const lb = swRow('Atualizar a biblioteca ao abrir o app', 'lb.auto', L.auto) +
    swRow('Pedir confirmação antes de apagar', 'ap.confirm', A.confirm) +
    seg('Ordem padrão das músicas', 'sort', store.data.sort, [['az', 'A–Z'], ['za', 'Z–A'], ['artist', 'Artista'], ['new', 'Mais novas']]) +
    seg('Título da música', 'lb.titleFrom', L.titleFrom, [['tags', 'Pelas tags'], ['file', 'Pelo nome do arquivo']]) +
    seg('Ignorar áudios curtos', 'lb.minSec', L.minSec, [[0, 'Não'], [30, '30 s'], [60, '1 min'], [120, '2 min']]) +
    swRow('Botão aleatório no topo da biblioteca', 'lb.shuf', L.shuf) +
    '<button class="pill ghost" id="clrc" style="margin:4px 0 6px">Limpar cache de capas</button>';

  const ar = '<p class="hint">Quando uma música tem mais de um artista na tag, cada nome vira um artista separado na biblioteca. O texto original da música não muda.</p>' +
    swRow('Separar artistas', 'split', S.split) +
    (S.split ? '<div class="fcard">' + seps.map(x => '<div class="l" style="padding:6px 0"><span class="t1" style="flex:1">' + x[1] + '</span>' + sw('s:' + x[0], S.seps[x[0]]) + '</div>').join('') + '</div>' +
      '<div class="t1" style="margin:14px 0 4px">Nunca separar</div><p class="hint">Nomes que têm vírgula ou símbolo de verdade, como "Tyler, The Creator".</p>' +
      '<div class="fcard">' + S.nosplit.map((n, i) => '<div class="l"><span class="t1" style="flex:1">' + esc(n) + '</span><button class="ib" data-ns="' + i + '">' + ic('close') + '</button></div>').join('') +
      '<div class="l" style="margin-top:8px"><input class="txt" id="nsin" placeholder="Digite o nome exato" style="margin:0;flex:1;min-width:0"><button class="pill" id="nsadd">Adicionar</button></div></div>' : '');

  const title = t => '<div class="group">' + t + '</div>';
  const peek = kind => {
    if (!A.preview) return '';
    if (ui.pvShut) return '<button class="pvbar" data-peek="1">Mostrar prévia</button>';
    return previewHTML(kind).replace('<div class="pv">', '<div class="pv" data-peek="1">');
  };
  const PAGES = [
    ['look', 'image', 'Aparência', 'Tema, cores, cantos e animações', () => ap],
    ['player', 'play', 'Tela do player', 'Capa, fundo, toques e linha de progresso', () => peek('player') + title('Capa e fundo') + look + title('Toques e gestos') + touch + title('Linha de progresso') + ln],
    ['mini', 'queue', 'Mini player', 'Formato, botões e fundo', () => peek('mini') + mn + miniTouch],
    ['bar', 'lib', 'Barra de baixo', 'O que aparece e em que ordem', () => bn],
    ['lists', 'list', 'Listas e grades', 'Capas, linhas e grades', () => peek('list') + ls + photoTouch],
    ['play', 'clock', 'Reprodução', 'Fade, fone, volume e timer', () => pb],
    ['library', 'note', 'Biblioteca e artistas', 'Ordem, filtros e nomes', () => lb + title('Artistas') + ar],
    ['backup', 'refresh', 'Backup e restauração', 'Salvar uma cópia ou redefinir o app', () => '<div class="fcard"><div class="t1">Backup</div><p class="hint">Guarda playlists, curtidas, configurações e edições de músicas num arquivo. As músicas em si não entram.</p><button class="pill" id="bksave">Salvar backup</button> <button class="pill ghost" id="bkload">Restaurar backup</button></div><div class="fcard"><div class="t1">Redefinir aparência</div><p class="hint">Volta aparência, gestos e barra ao original. Playlists e curtidas continuam.</p><button class="pill ghost" id="defs">Redefinir</button></div><div class="fcard"><div class="t1">Redefinir configurações</div><p class="hint">Volta tudo desta tela ao original. Músicas, pastas, playlists, curtidas, capas e edições continuam.</p><button class="pill ghost" id="defall">Redefinir</button></div><div class="fcard"><div class="t1">Apagar todos os dados</div><p class="hint">Apaga tudo, como limpar os dados do app: configurações, pastas, playlists, curtidas, capas e edições. Suas músicas continuam no celular.</p><button class="pill ghost" id="wipe">Apagar tudo</button></div>'],
    ['about', 'check', 'Sobre', 'Versão ' + VERSION, () => '<div class="fcard about"><div class="t1">Nogaudio Player</div><div class="t2">por Kleber A.</div><div class="t2">Versão ' + VERSION + '</div></div>' +
      '<a class="cat" href="https://github.com/kleberbluth/nogaudio-player"><span class="rt"><span class="t1">GitHub</span><span class="t2">Código, versões e sugestões</span></span></a>' +
      '<a class="cat" href="mailto:kleberbluth@gmail.com"><span class="rt"><span class="t1">E-mail</span><span class="t2">kleberbluth@gmail.com</span></span></a>']
  ];
  const open = PAGES.find(x => x[0] === page);
  const body = open ? open[4]() : PAGES.map(x => '<button class="cat" data-page="' + x[0] + '">' + ic(x[1]) + '<span class="rt"><span class="t1">' + x[2] + '</span><span class="t2">' + x[3] + '</span></span></button>').join('');
  m.innerHTML = '<header class="top"><button class="ib" id="back">' + ic('back') + '</button><h1 class="small">' + (open ? open[2] : 'Configurações') + '</h1></header>' + body;
  m.querySelectorAll('[data-page]').forEach(b => b.onclick = () => push({ type: 'settings', page: b.dataset.page }));
  const pk = m.querySelector('[data-peek]');
  if (pk) pk.onclick = () => { ui.pvShut = !ui.pvShut; renderSettings(m); };
  $('#back').onclick = goBack;
  paintPreview(m);
  const saveNav = () => { store.save(); applyNav(); render(); };
  m.querySelectorAll('[data-tabsw]').forEach(b => b.onclick = () => {
    const k = b.dataset.tabsw;
    if (!N.off[k] && shownTabs().length < 2) return toast('Deixe pelo menos um item');
    if (N.off[k]) delete N.off[k]; else N.off[k] = true;
    if (N.off[nav.tab]) nav.tab = homeTab();
    saveNav();
  });
  m.querySelectorAll('[data-open]').forEach(b => b.onclick = () => push({ type: 'tab', tab: b.dataset.open }));
  if ($('#navlist')) makeSortable($('#navlist'), '.navrow', '.drag', rows => { N.order = rows.map(r => r.dataset.k); saveNav(); }, m);
  const bindClock = (id, key) => { const el = $(id); if (el) el.onchange = () => { if (el.value) { A[key] = el.value; store.save(); applyTheme(); } }; };
  bindClock('#dayat', 'dayAt'); bindClock('#nightat', 'nightAt');

  const walk = k => { const p = k.split('.'); let o = S; for (let i = 0; i < p.length - 1; i++) o = o[p[i]]; return [o, p[p.length - 1]]; };
  const setKey = (k, v) => {
    if (k === 'sort') store.data.sort = v;
    else { const r = walk(k); r[0][r[1]] = v; }
    store.save();
    if (k.indexOf('ap.') === 0) {
      applyTheme();
      if (k === 'ap.marquee' || k === 'ap.mqStyle') { shownPath = ''; lastRk = ''; refresh(); }
    }
    else if (k.indexOf('pb.') === 0) applyOptions();
    else if (k === 'lb.titleFrom' || k === 'lb.minSec' || k === 'sort') rebuild();
    renderSettings(m);
  };
  m.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { let v = b.dataset.v; if (v !== '' && !isNaN(v)) v = +v; setKey(b.dataset.seg, v); });
  m.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => {
    const k = b.dataset.sw;
    if (k === 'split') { S.split = !S.split; store.save(); renderSettings(m); }
    else if (k.indexOf('s:') === 0) { S.seps[k.slice(2)] = !S.seps[k.slice(2)]; store.save(); renderSettings(m); }
    else { const r = walk(k); setKey(k, !r[0][r[1]]); }
  });
  m.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { A.accent = b.dataset.acc; store.save(); applyTheme(); renderSettings(m); });
  const hexOk = (inp, key) => {
    const v = $(inp).value.trim();
    if (/^#?[0-9a-f]{6}$/i.test(v)) { A[key] = (v[0] === '#' ? v : '#' + v).toLowerCase(); store.save(); applyTheme(); renderSettings(m); }
    else toast('Use o formato #RRGGBB');
  };
  const ac = $('#acin');
  if (ac) {
    ac.oninput = e => { A.accent = e.target.value; store.save(); applyTheme(); };
    ac.onchange = () => renderSettings(m);
    $('#hexok').onclick = () => hexOk('#hex', 'accent');
  }
  const lc = $('#lcin');
  if (lc) {
    lc.oninput = e => { A.lcustom = e.target.value; store.save(); applyTheme(); };
    lc.onchange = () => renderSettings(m);
    $('#lhexok').onclick = () => hexOk('#lhex', 'lcustom');
  }
  if ($('#bksave')) {
    $('#bksave').onclick = saveBackup;
    $('#bkload').onclick = pickBackup;
    $('#defs').onclick = () => confirmAsk('Redefinir a aparência?', 'Suas escolhas de aparência e gestos serão apagadas.', 'Redefinir', () => {
      delete store.data.settings.ap; delete store.data.settings.nav;
      saveSession(); store.save(); location.reload();
    });
  }
  const everything = $('#defall');
  if (everything) everything.onclick = () => confirmAsk('Redefinir as configurações?', 'Aparência, gestos, barra, reprodução e biblioteca voltam ao original.', 'Redefinir', () => {
    store.data.settings = {}; store.data.sort = 'az';
    saveSession(); store.save(); location.reload();
  });
  const wipeBtn = $('#wipe');
  if (wipeBtn) wipeBtn.onclick = () => confirmAsk('Apagar todos os dados?', 'Não dá para desfazer. O app vai fechar, é só abrir de novo.', 'Apagar tudo', () => {
    Lib.wipe().catch(() => toast('Não consegui apagar os dados'));
  }, null, true);
  const clr = $('#clrc');
  if (clr) clr.onclick = () => confirmAsk('Limpar o cache de capas?', 'As capas serão lidas de novo das músicas.', 'Limpar', () => idb.clearCovers().then(() => { coverMem.forEach(u => { if (u) URL.revokeObjectURL(u); }); coverMem.clear(); shownPath = ''; lastRk = ''; refresh(); toast('Cache de capas limpo'); }));
  m.querySelectorAll('[data-ns]').forEach(b => b.onclick = () => { S.nosplit.splice(+b.dataset.ns, 1); store.save(); renderSettings(m); });
  const add = $('#nsadd');
  if (add) add.onclick = () => {
    const v = $('#nsin').value.trim();
    if (v && !S.nosplit.some(n => n.toLowerCase() === v.toLowerCase())) { S.nosplit.push(v); store.save(); }
    renderSettings(m);
  };
  m.scrollTop = keep;
}

function addFolderSheet() {
  const counts = new Map();
  all.forEach(t => counts.set(t.folder, (counts.get(t.folder) || 0) + 1));
  const added = new Set(store.data.folders.map(f => f.path));
  const items = [...counts].filter(x => !added.has(x[0])).sort((a, b) => b[1] - a[1]);
  openSheet('<div class="grab"></div><div class="sh-title">Escolha uma pasta</div>' + (items.length
    ? items.map(x => '<button class="mi" data-p="' + esc(x[0]) + '">' + ic('folder') + '<span class="rt"><span class="t1" style="display:block">' + esc(x[0].split('/').pop() || x[0]) + '</span><span class="t2" style="display:block">' + esc(shortPath(x[0])) + '</span></span><small>' + x[1] + '</small></button>').join('')
    : '<p class="hint">Nenhuma pasta nova com músicas foi encontrada. Se acabou de baixar músicas, use o botão de atualizar.</p>'),
  e => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const p = b.dataset.p;
    store.data.folders.push({ path: p, name: p.split('/').pop() || p, sub: false });
    store.save(); rebuild(); closeSheet(); render();
  });
}

function openFromPlayer(view) {
  closeSheet();
  closeFull();
  const top = nav.stack[nav.stack.length - 1];
  if (!top || top.type !== view.type || top.key !== view.key) push(view);
}

let tapTm = 0, tapSide = 0;

function seekBy(dir, secs) {
  const at = Math.max(0, Math.min(Math.max(0, P.dur - 500), P.pos + dir * secs * 1000));
  Player.seek(at); P.pos = at; prog();
  const art = $('.fart'), old = art.querySelector('.seekflash');
  if (old) old.remove();
  const f = document.createElement('div');
  f.className = 'seekflash ' + (dir < 0 ? 'left' : 'right');
  f.textContent = (dir < 0 ? '-' : '+') + secs + 's';
  art.appendChild(f);
  setTimeout(() => f.remove(), 600);
}

function coverTap(e) {
  const secs = +AP().dtap;
  if (!secs || !cur()) return singleTap();
  const r = $('#fcov').getBoundingClientRect(), side = e.clientX < r.left + r.width / 2 ? -1 : 1;
  if (tapTm && tapSide === side) { clearTimeout(tapTm); tapTm = 0; seekBy(side, secs); return; }
  clearTimeout(tapTm);
  tapSide = side;
  tapTm = setTimeout(() => { tapTm = 0; if (fullOpen) singleTap(); }, 280);
}

function singleTap() {
  const t = cur(), mode = AP().tap;
  if (!t || mode === 'none') return;
  if (mode === 'play') Player.toggle();
  else if (mode === 'view') getBigCover(t).then(u => { const src = u || coverMem.get(t.path); if (src) openViewer(src, t); else toast('Esta música não tem capa'); });
  else if (lib.indexOf(t) < 0) toast('Música fora da biblioteca ativa');
  else if (mode === 'album') { if (t.album) openFromPlayer({ type: 'album', key: albumKey(t) }); else toast('Esta música não tem álbum'); }
  else {
    const names = artistsOf(t), open = name => openFromPlayer({ type: 'artist', key: norm(name) });
    if (names.length === 1) open(names[0]);
    else openSheet('<div class="grab"></div><div class="sh-title">Abrir artista</div>' + names.map((n, i) => '<button class="mi" data-ar="' + i + '">' + esc(n) + '</button>').join(''), e => {
      const b = e.target.closest('[data-ar]');
      if (b) open(names[+b.dataset.ar]);
    });
  }
}

function setupGestures() {
  const full = $('#full'), strip = $('#fstrip'), mini = $('#mini');
  const sideW = () => $('#fcov').offsetWidth + 18;
  const setDx = v => strip.style.setProperty('--dx', v + 'px');
  const hasN = () => P.qi + 1 < P.order.length || P.repeat === 1;
  const hasP = () => P.qi > 0 || P.repeat === 1;
  let g = null, rest = 0;
  const settle = () => { rest = setTimeout(() => strip.classList.remove('moving'), 230); };
  $('#fcov').onclick = coverTap;
  full.addEventListener('pointerdown', e => {
    if (e.target.closest('button, input, .times')) return;
    g = { x: e.clientX, y: e.clientY, t: performance.now(), mode: '', art: !!e.target.closest('.fart') };
  });
  full.addEventListener('pointermove', e => {
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.mode) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (g.art && AP().swipe && Math.abs(dx) > Math.abs(dy)) g.mode = 'h';
      else if (dy > 0 && AP().gdown) g.mode = 'v';
      else { g = null; return; }
      try { full.setPointerCapture(e.pointerId); } catch (er) {  }
      (g.mode === 'h' ? strip : full).style.transition = 'none';
      if (g.mode === 'h') { clearTimeout(rest); strip.classList.add('moving'); }
    }
    if (g.mode === 'h') setDx((dx < 0 && !hasN()) || (dx > 0 && !hasP()) ? dx * 0.25 : dx);
    else full.style.transform = 'translate3d(0,' + Math.max(0, dy) + 'px,0)';
  });
  const finish = e => {
    if (!g) return;
    const s = g;
    g = null;
    if (!s.mode) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y, dt = Math.max(1, performance.now() - s.t);
    if (s.mode === 'h') {
      const far = Math.abs(dx) > $('#fcov').offsetWidth * 0.25 || Math.abs(dx) / dt > 0.5;
      const dir = dx < 0 ? 1 : -1;
      strip.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
      if (e.type === 'pointerup' && far && (dir === 1 ? hasN() : hasP())) {
        setDx(-dir * sideW());
        setTimeout(() => {
          const cov = $('#fcov'), src = $(dir === 1 ? '#fnextc' : '#fprevc');
          cov.style.backgroundImage = src.style.backgroundImage;
          cov.classList.toggle('has', src.classList.contains('has'));
          strip.style.transition = 'none';
          setDx(0);
          strip.classList.remove('moving');
          Player.step(dir);
        }, 230);
      } else { setDx(0); settle(); }
    } else {
      full.style.transition = '';
      void full.offsetHeight;
      full.style.transform = '';
      if (e.type === 'pointerup' && (dy > 110 || dy / dt > 0.6)) closeFull();
    }
  };
  full.addEventListener('pointerup', finish);
  full.addEventListener('pointercancel', finish);

  let m = null;
  mini.addEventListener('pointerdown', e => {
    if (!AP().gup && AP().mdown === 'off') return;
    mini.style.transition = '';
    m = { y: e.clientY, t: performance.now(), on: false, down: false };
  });
  mini.addEventListener('pointermove', e => {
    if (!m) return;
    const dy = e.clientY - m.y;
    if (!m.on) {
      if (!m.down && dy > 8 && AP().mdown !== 'off') {
        m.down = true; miniSuppress = true;
        try { mini.setPointerCapture(e.pointerId); } catch (er) {  }
      }
      if (m.down) {
        mini.style.transform = 'translate3d(0,' + Math.max(0, dy) + 'px,0)';
        mini.style.opacity = String(Math.max(0.25, 1 - Math.max(0, dy) / 130));
        return;
      }
      if (dy > -8 || !AP().gup) return;
      m.on = true; miniSuppress = true;
      try { mini.setPointerCapture(e.pointerId); } catch (er) {  }
      full.style.transition = 'none';
      full.style.visibility = 'visible';
    }
    full.style.transform = 'translate3d(0,' + Math.max(0, window.innerHeight + dy) + 'px,0)';
  });
  const mEnd = e => {
    if (!m) return;
    const s = m;
    m = null;
    if (s.down) {
      const dy = e.clientY - s.y, dt = Math.max(1, performance.now() - s.t);
      mini.style.transition = 'transform .18s ease, opacity .18s ease';
      mini.style.transform = ''; mini.style.opacity = '';
      if (e.type === 'pointerup' && (dy > 45 || (dy > 20 && dy / dt > 0.5))) { mini.style.transition = ''; dismissMini(); }
      setTimeout(() => { miniSuppress = false; }, 50);
      return;
    }
    if (!s.on) return;
    const dy = e.clientY - s.y, dt = Math.max(1, performance.now() - s.t);
    full.style.transition = '';
    void full.offsetHeight;
    full.style.transform = '';
    if (e.type === 'pointerup' && (-dy > 90 || -dy / dt > 0.6)) { full.style.visibility = ''; openFull(); }
    else setTimeout(() => { full.style.visibility = ''; }, 300);
    setTimeout(() => { miniSuppress = false; }, 50);
  };
  mini.addEventListener('pointerup', mEnd);
  mini.addEventListener('pointercancel', mEnd);
}

function setupStatic() {
  const nb = document.querySelectorAll('.nav button');
  nb[0].innerHTML = ic('note') + 'Biblioteca';
  nb[1].innerHTML = ic('search') + 'Buscar';
  nb[2].innerHTML = ic('list') + 'Playlists';
  nb[3].innerHTML = ic('folder') + 'Pastas';
  nb.forEach(b => b.onclick = () => tapTab(b.dataset.tab));
  $('#fclose').innerHTML = ic('down');
  $('#fmore').innerHTML = ic('more');
  $('#fheart').onclick = () => toggleLike(cur());
  applyNav();
  $('#fshuf').innerHTML = ic('shuffle');
  $('#fprev').innerHTML = ic('prev');
  $('#fnext').innerHTML = ic('next');
  $('#frep').innerHTML = ic('repeat');
  $('#fqueue').innerHTML = ic('queue') + '<span>Fila</span>';
  $('#mnext').innerHTML = ic('next');
  $('#mprev').innerHTML = ic('prev');
  $('#mplay').innerHTML = ic('play');
  $('#fplay').innerHTML = ic('play', 'big');
  prog();

  $('#mini').onclick = e => {
    if (miniSuppress) { miniSuppress = false; return; }
    if (!e.composedPath().some(n => n.tagName === 'BUTTON')) openFull();
  };
  $('#viewer').onclick = closeViewer;
  $('#vsave').innerHTML = ic('download');
  $('#vsave').onclick = e => { e.stopPropagation(); saveCover(); };
  setupSelectBar();
  setupGestures();
  setupPull();
  setupSheetDrag();
  $('#pull').innerHTML = ic('refresh');
  $('#mplay').onclick = () => Player.toggle();
  $('#mnext').onclick = () => Player.next();
  $('#mprev').onclick = () => Player.prev();
  $('#fclose').onclick = () => closeFull();
  $('#fplay').onclick = () => Player.toggle();
  $('#fnext').onclick = () => Player.next();
  $('#fprev').onclick = () => Player.prev();
  $('#fshuf').onclick = () => Player.setShuffle(!P.shuffle);
  $('#frep').onclick = () => Player.cycleRepeat();
  $('#fsleep').onclick = sleepSheet;
  $('#fqueue').onclick = queueSheet;
  $('#fmore').onclick = () => { const t = cur(); if (t) trackMenu(t); };
  $('#sheetwrap .back').onclick = closeSheet;
  ['#ft', '#fa'].forEach(sel => {
    const el = $(sel); let tm = 0;
    ['touchstart', 'mousedown'].forEach(ev => el.addEventListener(ev, () => { clearTimeout(tm); tm = setTimeout(() => copyText(el.textContent), 600); }, { passive: true }));
    ['touchend', 'touchmove', 'touchcancel', 'mouseup', 'mouseleave'].forEach(ev => el.addEventListener(ev, () => clearTimeout(tm), { passive: true }));
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.xb');
    if (!b) return;
    const inp = document.getElementById(b.dataset.x);
    inp.value = '';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.focus();
  });
  document.addEventListener('input', e => {
    const x = document.querySelector('.xb[data-x="' + e.target.id + '"]');
    if (x) x.classList.toggle('off', !e.target.value);
  });
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input')) e.preventDefault(); });

  const sk = $('#fseek');
  sk.addEventListener('input', () => {
    seeking = true;
    $('#fpos').textContent = fmt(+sk.value);
    sk.style.setProperty('--p', (P.dur ? +sk.value / P.dur * 100 : 0) + '%');
   
  });
  sk.addEventListener('change', () => { Player.seek(+sk.value); P.pos = +sk.value; seeking = false; });
}

function setupPull() {
  const m = $('#main'), tip = $('#pull'), LIMIT = 80;
  let x = 0, y = 0, armed = false, dist = 0, busy = false;
  const ready = () => !busy && permOK && !ui.sel && m.scrollTop <= 0 && viewKey().indexOf('lib:') === 0 && store.data.folders.length > 0;
  const shift = (d, smooth) => {
    tip.style.transition = smooth && AP().anim !== 'off' ? 'transform .2s ease-out, opacity .2s ease-out' : 'none';
    tip.style.transform = 'translate3d(0,' + d + 'px,0)';
    tip.style.opacity = Math.min(1, d / LIMIT);
  };
  const reset = () => { armed = false; dist = 0; tip.style.transition = 'opacity .2s'; tip.style.opacity = 0; tip.classList.remove('spin', 'go'); };
  m.addEventListener('touchstart', e => {
    armed = e.touches.length === 1 && ready();
    dist = 0;
    if (armed) { x = e.touches[0].clientX; y = e.touches[0].clientY; }
  }, { passive: true });
  m.addEventListener('touchmove', e => {
    if (!armed) return;
    const dx = e.touches[0].clientX - x, dy = e.touches[0].clientY - y;
    if (ui.sel || m.scrollTop > 0 || dy <= 0 || (!dist && Math.abs(dx) > dy)) { if (dist) reset(); else armed = false; return; }
    if (dy < 10) return;
    dist = Math.min(LIMIT * 1.3, (dy - 10) * .5);
    tip.classList.toggle('go', dist >= LIMIT);
    shift(dist, false);
  }, { passive: true });
  m.addEventListener('touchend', async () => {
    if (!armed) return;
    armed = false;
    if (dist < LIMIT) { if (dist) reset(); return; }
    busy = true;
    tip.classList.add('spin');
    const before = sig(all), started = Date.now();
    let failed = false;
    try { await scan(); } catch (e) { failed = true; }
    await new Promise(done => setTimeout(done, Math.max(0, 500 - (Date.now() - started))));
    reset();
    setTimeout(() => {
      busy = false;
      if (!failed && sig(all) !== before) render();
      toast(failed ? 'Erro ao atualizar' : 'Biblioteca atualizada');
    }, 220);
  });
  m.addEventListener('touchcancel', () => { if (!busy) reset(); });
}

function setupListeners() {
  Cap.addListener('App', 'backButton', goBack);
  Lib.addListener('insets', applyInsets);
  Lib.addListener('trackChanged', e => { if (miniHidden) { miniHidden = false; lastRk = ''; } P.qi = e.index; P.pos = 0; refresh(); saveSession(); });
  Lib.addListener('state', s => {
    if (miniHidden && s.playing && !P.playing) { miniHidden = false; lastRk = ''; }
    P.playing = s.playing; P.dur = s.duration; P.pos = s.position;
    if (s.index < P.order.length) P.qi = s.index;
    refresh(); prog();
    if (!s.playing) saveSession();
  });
  Lib.addListener('sleep', () => { P.sleepEnd = 0; P.sleepEOT = false; prog(); toast('Timer de sono encerrado'); });
  setInterval(followClock, 30000);
  let lastTick = Date.now();
  setInterval(() => {
    const now = Date.now(), dt = now - lastTick;
    lastTick = now;
    if (document.hidden || !P.order.length || (!P.playing && !P.sleepEnd)) return;
    if (P.playing && !seeking) P.pos = Math.min(P.dur || Infinity, P.pos + dt);
    prog();
  }, 250);
  setInterval(async () => {
    if (document.hidden || !P.order.length) return;
    try {
      const st = await Lib.getState();
      P.playing = st.playing; P.pos = st.position; P.dur = st.duration;
      if (st.index !== P.qi && st.index < P.order.length) { P.qi = st.index; refresh(); }
    } catch (e) {  }
  }, 3000);
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { saveSession(); return; }
    followClock();
    if (permOK && store.data.settings.lb.auto && Date.now() - lastScan > 60000) {
      const before = all.length;
      try { await scan(); if (all.length !== before && !sheetOpen && !fullOpen) render(); } catch (e) {  }
    }
  });
}

async function init() {
  store.load();
  applyTheme();
  setupStatic();
  if (!native) {
    $('#main').innerHTML = '<div class="empty">Este player funciona dentro do app Android.</div>';
    return;
  }
  setupListeners();
  Lib.getInsets().then(applyInsets).catch(() => {});
  applyOptions();
  nav.tab = homeTab();
  if (!store.data.folders.length) { if (shownTabs().indexOf('fo') >= 0) nav.tab = 'fo'; else nav.stack = [{ type: 'tab', tab: 'fo' }]; }
  const cached = await idb.get('lib');
  let drawn = false;
  if (cached && cached.length) {
    all = cached; rebuild(); permOK = true; restoreSession(); render(); drawn = true;
  }
  try { const r = await Lib.ensurePermissions(); permOK = !!r.granted; } catch (e) { permOK = false; }
  if (permOK) {
    try {
      const before = sig(all);
      await scan();
      if (!drawn) restoreSession();
      if (!drawn || sig(all) !== before) { render(); drawn = true; }
    } catch (e) { toast('Erro ao ler a biblioteca'); }
  }
  if (!drawn || !permOK) render();
}

init();
})();
