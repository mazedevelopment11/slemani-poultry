import { t, tr, num, fmtDate, getLang } from './i18n.js';
import { typeById, regionById } from './data.js';
import { getMedia, putMedia } from './store.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const P = {
  dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
  projects: '<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  inspect: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  queue: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  log: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  video: '<path d="M23 7l-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  chevron: '<path d="M9 18l6-6-6-6"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  award: '<circle cx="12" cy="8" r="7"/><path d="M8.2 13.9L7 23l5-3 5 3-1.2-9.1"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  layers: '<path d="M12 2L2 7l10 5 10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
  sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  refresh: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  sign: '<path d="M3 17c3-3 5-9 7-9s0 9 3 9 3-5 5-5 3 3 3 3"/>',
};
export const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

export function typeChip(typeId, short = true) {
  const tp = typeById(typeId);
  return `<span class="tchip" style="--c:${tp.color}"><span class="tchip-i">${tp.icon}</span>${esc(t((short ? 'ptShort_' : 'pt_') + typeId))}</span>`;
}
export function statusBadge(st) {
  const map = { licensed: 'ok', construction: 'info', review: 'warn', violation: 'bad', rejected: 'bad' };
  return `<span class="badge ${map[st] || ''}">${esc(t('st_' + st))}</span>`;
}
export function stageBadge(st) {
  const map = { approved: 'ok', pending: 'warn', rejected: 'bad', waiting: 'mute', na: 'mute' };
  const ic = st === 'approved' ? ' ✓' : st === 'rejected' ? ' ✕' : '';
  return `<span class="badge sm ${map[st] || ''}">${esc(t('ss_' + st))}${ic}</span>`;
}
export const regionName = id => tr(regionById(id)?.name);
export const fmtGps = g => g ? `${g[0].toFixed(4)}° N, ${g[1].toFixed(4)}° E` : '—';

// ---------- toast / modal ----------
export function toast(msg, kind = 'ok') {
  let box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = `${icon(kind === 'bad' ? 'x' : 'check')}<span>${esc(msg)}</span>`;
  box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 3200);
  setTimeout(() => el.remove(), 3700);
}
export function modal(html, { wide = false, onClose } = {}) {
  const root = $('#modal-root');
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true"><button class="modal-x" data-close aria-label="${t('close')}">${icon('x')}</button>${html}</div>`;
  root.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('in'));
  const close = () => { wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 200); onClose && onClose(); };
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  hydrateMedia(wrap);
  return { el: wrap.querySelector('.modal'), close };
}
export function confirmBox(msg) {
  return new Promise(res => {
    const m = modal(`<p class="confirm-msg">${esc(msg)}</p><div class="row end gap"><button class="btn ghost" data-no>${t('cancel')}</button><button class="btn danger" data-yes>${t('yes')}</button></div>`, { onClose: () => res(false) });
    m.el.querySelector('[data-yes]').onclick = () => { res(true); m.close(); };
    m.el.querySelector('[data-no]').onclick = () => m.close();
  });
}

// ---------- GPS ----------
export function getGps(fallback) {
  return new Promise(res => {
    if (!navigator.geolocation) return res({ gps: fallback, real: false });
    const to = setTimeout(() => res({ gps: fallback, real: false }), 6000);
    navigator.geolocation.getCurrentPosition(
      pos => { clearTimeout(to); res({ gps: [+pos.coords.latitude.toFixed(5), +pos.coords.longitude.toFixed(5)], real: true }); },
      () => { clearTimeout(to); res({ gps: fallback, real: false }); },
      { enableHighAccuracy: true, timeout: 5500, maximumAge: 60000 });
  });
}

// ---------- media ----------
export async function fileToMedia(file, stamp) {
  if (file.type.startsWith('video')) return putMedia(file);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const max = 1280; const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
  if (stamp) { // burn time + GPS into the photo
    const h = Math.max(28, c.height * 0.055);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, c.height - h, c.width, h);
    x.fillStyle = '#fff'; x.font = `${Math.round(h * 0.45)}px system-ui, sans-serif`; x.textBaseline = 'middle';
    x.fillText(stamp, h * 0.35, c.height - h / 2);
  }
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
  return putMedia(blob);
}

function hashStr(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
// Procedural placeholder "photos" so the demo has evidence without assets
export function genPhoto(ref) {
  const [, kind, n] = ref.split(':');
  const h = hashStr(ref);
  const sky = ['#9ec9e8', '#b7d4ea', '#f3d9b1', '#a9c6de'][h % 4];
  const ground = ['#a8a060', '#8f9a58', '#b79b6b', '#7f9152'][(h >> 3) % 4];
  const hill = ['#7b8f5c', '#6d8a6a', '#94886a'][(h >> 5) % 3];
  let body = '';
  if (kind === 'inside' || kind === 'chicks') {
    body = `<rect width="320" height="200" fill="#d9c9a3"/><path d="M0 0h320v70L160 40 0 70z" fill="#efe6cf"/>` +
      [...Array(9)].map((_, i) => `<rect x="${i * 38 - 4}" y="44" width="4" height="40" fill="#bfae86"/>`).join('') +
      `<rect y="110" width="320" height="90" fill="#cdb98a"/>` +
      [...Array(kind === 'chicks' ? 60 : 30)].map((_, i) => { const hh = hashStr(ref + i); return `<ellipse cx="${hh % 320}" cy="${115 + (hh >> 8) % 80}" rx="${kind === 'chicks' ? 4 : 7}" ry="${kind === 'chicks' ? 3.4 : 5.5}" fill="${kind === 'chicks' ? '#f5d76e' : '#fafafa'}"/>`; }).join('') +
      `<rect x="20" y="120" width="280" height="5" rx="2" fill="#8a8a8a" opacity=".6"/>`;
  } else if (kind === 'vaccine') {
    body = `<rect width="320" height="200" fill="#e9eef0"/><rect x="40" y="40" width="240" height="120" rx="10" fill="#fff" stroke="#c9d3d6"/>` +
      [...Array(6)].map((_, i) => `<rect x="${62 + i * 34}" y="70" width="18" height="60" rx="4" fill="${['#5aa9e6', '#e4572e', '#7fc8a9', '#f0a202', '#8e5bd6', '#5aa9e6'][i]}" opacity=".85"/><rect x="${64 + i * 34}" y="62" width="14" height="10" rx="2" fill="#555"/>`).join('');
  } else if (kind === 'feed') {
    body = `<rect width="320" height="200" fill="${sky}"/><rect y="140" width="320" height="60" fill="${ground}"/>` +
      `<rect x="60" y="40" width="50" height="110" fill="#c8ccd0"/><path d="M60 40l25-20 25 20z" fill="#aab0b6"/><rect x="120" y="30" width="50" height="120" fill="#d3d7db"/><path d="M120 30l25-22 25 22z" fill="#b2b8be"/><rect x="190" y="80" width="100" height="70" fill="#eef0f2"/><rect x="205" y="110" width="30" height="40" fill="#7d8790"/>`;
  } else if (kind === 'truck') {
    body = `<rect width="320" height="200" fill="${sky}"/><rect y="130" width="320" height="70" fill="#9a9a92"/><rect x="60" y="80" width="150" height="60" fill="#f1f1f1"/><rect x="210" y="98" width="50" height="42" rx="4" fill="#1d7fc4"/><circle cx="90" cy="145" r="12" fill="#333"/><circle cx="235" cy="145" r="12" fill="#333"/>`;
  } else {
    const barns = kind === 'site' ? 1 : 2 + (h % 2);
    body = `<rect width="320" height="200" fill="${sky}"/><path d="M0 120 Q60 ${70 + h % 30} 130 105 T320 ${90 + (h >> 4) % 30} V200H0z" fill="${hill}"/><rect y="135" width="320" height="65" fill="${ground}"/>` +
      [...Array(barns)].map((_, i) => `<g transform="translate(${30 + i * 95},${100 + i * 12})"><rect width="${kind === 'site' ? 120 : 90}" height="32" fill="#f4f1ea"/><path d="M-4 0 L${kind === 'site' ? 60 : 45} -16 L${kind === 'site' ? 124 : 94} 0z" fill="#b5473a"/>${[...Array(6)].map((_, j) => `<rect x="${6 + j * 14}" y="10" width="8" height="5" fill="#8aa"/>`).join('')}</g>`).join('') +
      (kind === 'site' ? `<rect x="200" y="140" width="70" height="20" fill="#c9b38a"/><rect x="215" y="120" width="8" height="22" fill="#e0a64a"/>` : '');
  }
  return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
}
export function mediaThumb(ref, cls = '') {
  if (ref.startsWith('gen:')) return `<div class="thumb ${cls}" data-gen="${esc(ref)}">${genPhoto(ref)}</div>`;
  return `<div class="thumb ${cls} loading" data-media="${esc(ref)}"></div>`;
}
const urlCache = new Map();
export async function hydrateMedia(root = document) {
  for (const el of $$('[data-media]', root)) {
    if (el.dataset.hy) continue; el.dataset.hy = 1;
    const id = el.dataset.media;
    let entry = urlCache.get(id);
    if (!entry) {
      const b = await getMedia(id);
      if (!b) { el.classList.remove('loading'); el.classList.add('missing'); continue; }
      entry = { url: URL.createObjectURL(b), video: b.type.startsWith('video') };
      urlCache.set(id, entry);
    }
    el.classList.remove('loading');
    el.innerHTML = entry.video ? `<video src="${entry.url}" muted playsinline preload="metadata"></video><span class="vbadge">${icon('play')}</span>` : `<img src="${entry.url}" alt="">`;
    el.dataset.url = entry.url; el.dataset.video = entry.video ? 1 : '';
  }
}
export function openLightbox(el) {
  const gen = el.dataset.gen;
  const inner = gen ? `<div class="lb-gen">${genPhoto(gen)}</div>` : el.dataset.video ? `<video src="${el.dataset.url}" controls autoplay playsinline></video>` : `<img src="${el.dataset.url}" alt="">`;
  const cap = el.dataset.cap ? `<div class="lb-cap">${el.dataset.cap}</div>` : '';
  modal(`<div class="lightbox">${inner}${cap}</div>`, { wide: true });
}

// ---------- signature pad ----------
export function signaturePad(canvas) {
  const ctx = canvas.getContext('2d');
  const ratio = window.devicePixelRatio || 1;
  const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = r.width * ratio; canvas.height = r.height * ratio; ctx.scale(ratio, ratio); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#173d2c'; };
  fit();
  let drawing = false, dirty = false, last;
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke(); last = p; dirty = true; });
  const up = () => drawing = false;
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  return { isEmpty: () => !dirty, clear: () => { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; }, data: () => canvas.toDataURL('image/png') };
}

// ---------- 360 panorama (procedural equirectangular) ----------
export function makePanorama(seed) {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const W = 4096, H = 2048;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, H / 2);
  sky.addColorStop(0, '#3f7fc0'); sky.addColorStop(0.7, '#a9cfee'); sky.addColorStop(1, '#e8eef0');
  x.fillStyle = sky; x.fillRect(0, 0, W, H / 2);
  // clouds
  x.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 26; i++) { const cx = rnd() * W, cy = 200 + rnd() * 600; for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(cx + j * 40, cy + Math.sin(j) * 12, 90 + rnd() * 60, 30 + rnd() * 20, 0, 0, 7); x.fill(); } }
  // mountains (wrap seamlessly)
  const ridge = (base, amp, col, f) => {
    x.fillStyle = col; x.beginPath(); x.moveTo(0, H / 2);
    const ph = rnd() * 6;
    for (let i = 0; i <= W; i += 8) { const a = (i / W) * Math.PI * 2; x.lineTo(i, base - amp * (0.5 + 0.3 * Math.sin(a * f + ph) + 0.2 * Math.sin(a * f * 3.1 + ph * 2))); }
    x.lineTo(W, H / 2); x.closePath(); x.fill();
  };
  ridge(H / 2, 260, '#8a9fb0', 3); ridge(H / 2, 170, '#6f8a68', 5); ridge(H / 2, 90, '#7d9257', 7);
  // ground
  const g = x.createLinearGradient(0, H / 2, 0, H);
  g.addColorStop(0, '#9aa463'); g.addColorStop(1, '#6f6a45');
  x.fillStyle = g; x.fillRect(0, H / 2, W, H / 2);
  x.fillStyle = 'rgba(80,70,40,.25)';
  for (let i = 0; i < 400; i++) x.fillRect(rnd() * W, H / 2 + rnd() * H / 2, 6 + rnd() * 20, 3);
  // gravel yard
  x.fillStyle = '#c9b892'; x.fillRect(0, H / 2 + 260, W, 220);
  // barns around the viewer
  const nb = 4 + Math.floor(rnd() * 3);
  for (let i = 0; i < nb; i++) {
    const cx = (i + 0.3 + rnd() * 0.3) / nb * W, w = 420 + rnd() * 380, hgt = 120 + rnd() * 50, base = H / 2 + 120 + rnd() * 70;
    x.fillStyle = '#f2efe6'; x.fillRect(cx - w / 2, base - hgt, w, hgt);
    x.fillStyle = '#b5473a'; x.beginPath(); x.moveTo(cx - w / 2 - 20, base - hgt); x.lineTo(cx, base - hgt - 70); x.lineTo(cx + w / 2 + 20, base - hgt); x.fill();
    x.fillStyle = '#7f9aa3'; for (let j = 0; j < w / 60 - 1; j++) x.fillRect(cx - w / 2 + 30 + j * 60, base - hgt + 40, 34, 22);
    x.fillStyle = '#5c5c5c'; x.fillRect(cx - 40, base - 80, 80, 80);
    x.fillStyle = '#c8ccd0'; x.fillRect(cx + w / 2 - 70, base - hgt - 100, 46, hgt + 100);
  }
  // fence
  x.strokeStyle = '#6b5a3a'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, H / 2 + 300); x.lineTo(W, H / 2 + 300); x.stroke();
  for (let i = 0; i < W; i += 70) { x.fillStyle = '#6b5a3a'; x.fillRect(i, H / 2 + 270, 8, 60); }
  return c.toDataURL('image/jpeg', 0.82);
}

export function qrSvg(text, size = 120) {
  if (!window.qrcode) return `<div class="qr-fallback">${esc(text)}</div>`;
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: Math.max(2, Math.floor(size / q.getModuleCount())), margin: 0, scalable: true });
}

export function bars(rows, { color = 'var(--brand)', fmt = num } = {}) {
  const max = Math.max(1, ...rows.map(r => r.v));
  return `<div class="bars">${rows.map(r => `<div class="bar-row"><div class="bar-l">${r.label}</div><div class="bar-t"><div class="bar-f" style="width:${(r.v / max * 100).toFixed(1)}%;background:${r.color || color}"></div></div><div class="bar-v">${fmt(r.v)}</div></div>`).join('')}</div>`;
}
export function donut(rows, size = 132) {
  const total = rows.reduce((a, r) => a + r.v, 0) || 1;
  let a0 = 0; const R = 50, C = 2 * Math.PI * R;
  const segs = rows.map(r => { const len = r.v / total * C; const s = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${r.color}" stroke-width="18" stroke-dasharray="${len - 1.5} ${C}" stroke-dashoffset="${-a0}" transform="rotate(-90 60 60)"/>`; a0 += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 120 120" width="${size}" height="${size}">${segs}<text x="60" y="58" text-anchor="middle" class="donut-n">${num(total)}</text><text x="60" y="76" text-anchor="middle" class="donut-s">${t('totalProjects')}</text></svg><ul class="legend">${rows.map(r => `<li><i style="background:${r.color}"></i>${r.label}<b>${num(r.v)}</b></li>`).join('')}</ul></div>`;
}

// avatar initials in the current language
export function ini(u) {
  if (!u) return '?';
  if (getLang() === 'ku') return u.initials;
  const n = tr(u.name).replace(/^(Dr\.|د\.)\s*/, '').split(/\s+/);
  return n.slice(0, 2).map(w => w[0]).join(getLang() === 'en' ? '' : '.');
}
