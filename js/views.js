import { t, tr, num, fmtDate, fmtTime, ago, getLang } from './i18n.js';
import { TYPES, typeById, REGIONS, regionById, USERS, userById, CONSTRUCTION_STEPS, REQUEST_FLOW, BASE_CHECKS, BREEDS, VACCINES, APPROVAL_STEPS, LESSONS } from './data.js';
import * as store from './store.js';
import { icon, esc, $, $$, typeChip, statusBadge, stageBadge, regionName, fmtGps, toast, modal, getGps, fileToMedia, mediaThumb, hydrateMedia, signaturePad, bars, donut, makePanorama, ini } from './ui.js';

const S = () => store.state;
const projUrl = (p, tab) => `#/project/${p.id}${tab ? '/' + tab : ''}`;
const isFarm = type => ['broiler', 'layer', 'pullet', 'breeder', 'grandparent'].includes(type);

function birdsOf(p) {
  const d = p.data;
  return d.chicks || d.hens || d.mothers || d.grandparents || 0;
}
function kpi(label, value, sub = '', ic = '', tone = '') {
  return `<div class="kpi ${tone}">${ic ? `<span class="kpi-i">${icon(ic)}</span>` : ''}<div><b>${value}</b><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}
function emptyState(msg, ic = 'check') { return `<div class="empty">${icon(ic)}<p>${msg}</p></div>`; }
function stepName(s) { return t('step_' + s); }
function currentStepOf(p) {
  if (p.status === 'review' || p.status === 'construction' || p.status === 'rejected') {
    const s = CONSTRUCTION_STEPS.find(s => p.construction[s].status !== 'done');
    return s ? { phase: 'construction', step: s, st: p.construction[s].status } : null;
  }
  const c = store.currentCycle(p); if (!c) return null;
  const s = typeById(p.type).ops.find(s => c.steps[s].status !== 'done');
  return s ? { phase: 'operation', step: s, st: c.steps[s].status, cycle: c.no } : { phase: 'operation', step: null, cycle: c.no };
}
function progressOf(p) {
  const steps = p.status === 'licensed' || p.status === 'violation' ? Object.values(store.currentCycle(p)?.steps || {}) : Object.values(p.construction);
  const done = steps.filter(s => s.status === 'done').length;
  return steps.length ? done / steps.length : 0;
}

// =============== DASHBOARD ===============
export function viewDashboard() {
  const me = store.me;
  const r = me.role;
  let html = `<div class="hello"><div><p class="muted">${t('hello')}</p><h2>${esc(tr(me.name))}</h2></div><span class="badge role">${t('role_' + r)}</span></div>`;
  if (r === 'owner' || r === 'staff') html += dashOwner();
  else if (r === 'inspector' || r === 'freelancer') html += dashInspector();
  else html += dashMinistry();
  return { title: t('nav_dashboard'), html };
}

function projectRow(p) {
  const cs = currentStepOf(p);
  const tp = typeById(p.type);
  return `<a class="prow" href="${projUrl(p)}">
    <span class="prow-i" style="--c:${tp.color}">${tp.icon}</span>
    <span class="prow-m"><b>${esc(tr(p.name))}</b><small>${t('ptShort_' + p.type)} · ${esc(regionName(p.region))}${p.data.capacity || birdsOf(p) ? ` · ${num(p.data.capacity || birdsOf(p))} ${isFarm(p.type) ? '🐔' : ''}` : ''}</small>
      ${cs?.step ? `<span class="prow-step">${cs.phase === 'operation' ? `${t('cycle')} ${num(cs.cycle)} · ` : ''}${stepName(cs.step)}</span>` : ''}
      <span class="prog"><i style="width:${(progressOf(p) * 100).toFixed(0)}%"></i></span>
    </span>
    <span class="prow-e">${statusBadge(p.status)}${icon('chevron', 'flip mute')}</span>
  </a>`;
}

function dashOwner() {
  const mine = store.myProjects();
  const reqs = S().requests.filter(q => mine.some(p => p.id === q.projectId));
  const pending = reqs.filter(q => !['approved', 'rejected'].includes(store.currentStage(q)));
  const birds = mine.filter(p => isFarm(p.type)).reduce((a, p) => a + birdsOf(p), 0);
  const next = pending.find(q => store.currentStage(q) === 'inspection');
  const notes = store.myNotifications().slice(0, 4);
  return `
  <div class="kpis">
    ${kpi(t('myProjects'), num(mine.length), mine.filter(p => p.status === 'licensed').length ? `${num(mine.filter(p => p.status === 'licensed').length)} ${t('st_licensed')}` : '', 'projects')}
    ${kpi(t('pendingRequests'), num(pending.length), '', 'clock', pending.length ? 'warn' : '')}
    ${kpi(t('birdsNow'), num(birds), t('pt_broiler').split(' ')[0], 'chart')}
    ${kpi(t('nextInspection'), next ? fmtDate(next.createdAt + 3 * 864e5) : '—', next ? esc(tr(store.project(next.projectId).name)) : '', 'inspect')}
  </div>
  <div class="grid-2">
    <section class="card">
      <div class="card-h"><h3>${t('myProjects')}</h3><a href="#/projects" class="link">${t('seeAll')}</a></div>
      <div class="plist">${mine.map(projectRow).join('') || emptyState(t('empty'))}</div>
    </section>
    <div class="stack">
      ${store.me.role === 'owner' ? `<section class="card">
        <div class="card-h"><h3>${t('newRequestFor')}</h3><span class="muted sm">${t('newRequestHint')}</span></div>
        <div class="type-grid">${TYPES.map(tp => `<a href="#/new/${tp.id}" class="type-tile" style="--c:${tp.color}"><span>${tp.icon}</span><b>${t('ptShort_' + tp.id)}</b></a>`).join('')}</div>
      </section>` : ''}
      <section class="card">
        <div class="card-h"><h3>${t('pendingRequests')}</h3></div>
        ${pending.length ? `<div class="mini-reqs">${pending.map(reqMini).join('')}</div>` : emptyState(t('empty'))}
      </section>
      <section class="card">
        <div class="card-h"><h3>${t('nav_notifications')}</h3><a href="#/notifications" class="link">${t('seeAll')}</a></div>
        ${notes.map(noteRow).join('') || emptyState(t('empty'), 'bell')}
      </section>
    </div>
  </div>`;
}

function reqMini(q) {
  const p = store.project(q.projectId);
  const flow = REQUEST_FLOW[q.kind];
  return `<a class="rq-mini" href="${projUrl(p, 'requests')}">
    <div class="rq-mini-h"><b>${t('rk_' + q.kind)}</b><code>${q.id}</code></div>
    <small class="muted">${esc(tr(p.name))}</small>
    <div class="flow">${flow.map(s => `<span class="fl ${q.stages[s]}">${t('dept_' + s)}</span>`).join('<i></i>')}</div>
  </a>`;
}

function noteRow(n) {
  return `<div class="note-row ${n.read ? '' : 'unread'}"><span class="note-i">${icon(n.key === 'n_rejected' ? 'x' : n.key === 'n_assigned' || n.key === 'n_newRequest' ? 'inspect' : 'check')}</span><div><p>${t(n.key)} <b>${esc(tr(n.ref))}</b></p><small>${ago(n.at)}${n.sms ? ` · ${icon('sms')} ${t('viaSms')}` : ''}</small></div></div>`;
}

function dashInspector() {
  const me = store.me;
  const certified = store.isCertified(me.id);
  const mine = S().requests.filter(q => q.assignedTo === me.id);
  const pending = mine.filter(q => store.currentStage(q) === 'inspection');
  const doneToday = S().audit.filter(a => a.user === me.id && a.action === 'a_inspect' && Date.now() - a.at < 864e5).length;
  const tr_ = store.trainingOf(me.id);
  return `
  ${!certified ? `<div class="banner warn">${icon('award')}<div><b>${t('notCertified')}</b><p>${t('certRequired')}</p><div class="prog lg"><i style="width:${(tr_.watched.length / LESSONS.length * 100).toFixed(0)}%"></i></div><small>${num(tr_.watched.length)} / ${num(LESSONS.length)} ${t('videosDone')}</small></div><a class="btn" href="#/training">${t('goTraining')}</a></div>` : ''}
  <div class="kpis">
    ${kpi(t('assignedToMe'), num(certified ? pending.length : 0), '', 'inspect', pending.length && certified ? 'warn' : '')}
    ${kpi(t('completedToday'), num(doneToday), '', 'check')}
    ${kpi(t('certificate'), certified ? t('certified') : t('notCertified'), certified ? tr_.cert.no : '', 'award', certified ? 'ok' : 'bad')}
    ${kpi(t('totalProjects'), num(S().projects.length), '', 'projects')}
  </div>
  <section class="card">
    <div class="card-h"><h3>${t('assignedToMe')}</h3><a href="#/inspections" class="link">${t('seeAll')}</a></div>
    ${certified ? (pending.length ? `<div class="insp-list">${pending.slice(0, 6).map(inspCard).join('')}</div>` : emptyState(t('noInspections'))) : emptyState(t('certRequired'), 'lock')}
  </section>`;
}

function inspCard(q) {
  const p = store.project(q.projectId);
  const tp = typeById(p.type);
  return `<a class="insp-card" href="#/inspect/${q.id}">
    <div class="insp-top"><span class="prow-i" style="--c:${tp.color}">${tp.icon}</span><div><b>${esc(tr(p.name))}</b><small>${t('rk_' + q.kind)} · <code>${q.id}</code></small></div></div>
    <div class="insp-meta"><span>${icon('pin')} ${esc(regionName(p.region))}</span><span>${icon('clock')} ${ago(q.createdAt)}</span><span>${icon('user')} ${esc(tr(p.ownerName))}</span></div>
    <span class="btn sm block">${icon('inspect')} ${t('startInspection')}</span>
  </a>`;
}

function dashMinistry() {
  const all = S().requests;
  const mine = all.filter(store.awaitingMe);
  const P = S().projects;
  const birds = P.filter(p => isFarm(p.type)).reduce((a, p) => a + birdsOf(p), 0);
  const eggs = P.filter(p => p.type === 'layer').reduce((a, p) => a + (p.data.dailyEggs || 0), 0);
  return `
  <div class="kpis">
    ${kpi(t('awaitingYou'), num(mine.length), t('dept_' + { licensing: 'licensing', vet: 'vet', planning: 'planning' }[store.me.role]), 'queue', mine.length ? 'warn' : '')}
    ${kpi(t('registeredProjects'), num(P.length), '', 'projects')}
    ${kpi(t('totalBirds'), num(birds), `${num(eggs)} ${t('dailyEggsTotal')}`, 'chart')}
    ${kpi(t('violations'), num(P.filter(p => p.status === 'violation').length), `${t('avgApproval')}: ${num(4.2)} ${t('daysUnit')}`, 'shield', 'bad')}
  </div>
  <div class="grid-2">
    <section class="card">
      <div class="card-h"><h3>${t('awaitingYou')}</h3><a href="#/queue" class="link">${t('seeAll')}</a></div>
      ${mine.length ? `<div class="mini-reqs">${mine.slice(0, 6).map(q => reqMini(q).replace(/href="[^"]+"/, `href="#/queue?open=${q.id}"`)).join('')}</div>` : emptyState(t('empty'))}
    </section>
    <section class="card">
      <div class="card-h"><h3>${t('byType')}</h3><a href="#/reports" class="link">${t('nav_reports')}</a></div>
      ${donut(TYPES.map(tp => ({ label: t('ptShort_' + tp.id), v: P.filter(p => p.type === tp.id).length, color: tp.color })))}
    </section>
  </div>
  <section class="card">
    <div class="card-h"><h3>${t('byRegion')}</h3></div>
    ${bars(REGIONS.map(r => ({ label: tr(r.name), v: P.filter(p => p.region === r.id).length })).sort((a, b) => b.v - a.v))}
  </section>`;
}

// =============== PROJECTS ===============
export function viewProjects(q = {}) {
  const list = store.myProjects();
  const mount = view => {
    const state = { q: '', type: q.type || '', status: '' };
    const render = () => {
      const s = state.q.trim().toLowerCase();
      const rows = list.filter(p => (!state.type || p.type === state.type) && (!state.status || p.status === state.status) &&
        (!s || [p.name.ku, p.name.ar, p.name.en, p.id, p.ownerName.ku, p.ownerName.en, regionName(p.region)].join(' ').toLowerCase().includes(s)));
      $('#plist', view).innerHTML = rows.slice(0, 120).map(projectRow).join('') || emptyState(t('empty'));
      $('#pcount', view).textContent = `${num(rows.length)} / ${num(list.length)}`;
    };
    $('#psearch', view).addEventListener('input', e => { state.q = e.target.value; render(); });
    view.addEventListener('click', e => {
      const c = e.target.closest('[data-ft]'); if (!c) return;
      const [k, v] = c.dataset.ft.split(':');
      state[k] = state[k] === v ? '' : v;
      $$(`[data-ft^="${k}:"]`, view).forEach(x => x.classList.toggle('on', x.dataset.ft === `${k}:${state[k]}`));
      render();
    });
    render();
  };
  return {
    title: t('nav_projects'), mount,
    html: `<div class="toolbar">
      <label class="search">${icon('search')}<input id="psearch" type="search" placeholder="${t('search')}"></label>
      <span class="muted sm" id="pcount"></span>
      ${store.me.role === 'owner' ? `<a class="btn" href="#/new">${icon('plus')} ${t('nav_new')}</a>` : ''}
    </div>
    <div class="chips scroll-x">${TYPES.filter(tp => list.some(p => p.type === tp.id)).map(tp => `<button class="chip ${q.type === tp.id ? 'on' : ''}" data-ft="type:${tp.id}" style="--c:${tp.color}"><i></i>${tp.icon} ${t('ptShort_' + tp.id)}</button>`).join('')}</div>
    <div class="chips scroll-x">${['licensed', 'construction', 'review', 'violation'].map(s => `<button class="chip" data-ft="status:${s}">${t('st_' + s)}</button>`).join('')}</div>
    <section class="card flush"><div class="plist" id="plist"></div></section>`,
  };
}

// =============== PROJECT DETAIL ===============
export function viewProject(id, tab) {
  const p = store.project(id);
  if (!p) return { title: '', html: emptyState(t('empty')) };
  const tp = typeById(p.type);
  const tabs = ['overview', 'stages', 'evidence', 'requests', 'activity'];
  const body = { overview: pOverview, stages: pStages, evidence: pEvidence, requests: pRequests, activity: pActivity }[tab](p);
  const html = `
  <a class="back" href="#/projects">${icon('back', 'flip')} ${t('nav_projects')}</a>
  <header class="phead" style="--c:${tp.color}">
    <div class="phead-i">${tp.icon}</div>
    <div class="phead-m">
      <div class="row wrap gap-s">${typeChip(p.type, false)}${statusBadge(p.status)}</div>
      <h2>${esc(tr(p.name))}</h2>
      <p class="muted">${icon('user')} ${esc(tr(p.ownerName))} · ${icon('pin')} ${esc(regionName(p.region))} · <code>${p.id}</code>${p.licenseNo ? ` · ${t('licenseNo')}: <code>${p.licenseNo}</code>` : ''}</p>
    </div>
    <div class="phead-a">
      <button class="btn ghost" data-360>${icon('rotate')} ${t('view360')}</button>
      <a class="btn ghost" href="#/map?p=${p.id}">${icon('map')} ${t('nav_map')}</a>
    </div>
  </header>
  <nav class="tabs scroll-x">${tabs.map(k => `<a href="${projUrl(p, k)}" class="${k === tab ? 'on' : ''}">${t(k)}</a>`).join('')}</nav>
  <div class="ptab">${body.html}</div>`;
  return {
    title: t('project'), html,
    mount: view => {
      $('[data-360]', view).onclick = () => open360(p);
      return body.mount && body.mount(view);
    },
  };
}

export function open360(p) {
  const m = modal(`<div class="pano-wrap"><div id="pano"></div><div class="pano-cap"><b>${esc(tr(p.name))}</b><span>${icon('rotate')} ${t('view360')} · ${fmtGps([p.lat, p.lng])}</span></div></div>`, { wide: true });
  const el = $('#pano', m.el);
  setTimeout(() => {
    const img = makePanorama(p.seed360);
    if (window.pannellum) {
      const v = window.pannellum.viewer(el, { type: 'equirectangular', panorama: img, autoLoad: true, autoRotate: -3, showControls: true, compass: false, hfov: 100 });
      setTimeout(() => v.resize(), 350);
    }
    else el.innerHTML = `<img src="${img}" style="width:100%">`;
  }, 60);
}

function fieldVal(p, k) {
  const v = p.data[k];
  if (k === 'productType') return t(v === 'egg' ? 'f_egg' : 'f_meat');
  if (k === 'destination' || k === 'source') { const q = store.project(v); return q ? tr(q.name) : (v || '—'); }
  return typeof v === 'number' ? num(v) : esc(v || '—');
}

function chainLinks(p) {
  // derive supply-chain neighbours from step records
  const from = new Set(), to = new Set();
  for (const c of p.cycles) for (const s of Object.values(c.steps)) for (const r of s.records) {
    if (r.data?.source) from.add(r.data.source);
    if (r.data?.mill) from.add(r.data.mill);
    if (r.data?.buyer) to.add(r.data.buyer);
    if (r.data?.destination) to.add(r.data.destination);
  }
  for (const q of S().projects) for (const c of q.cycles) for (const s of Object.values(c.steps)) for (const r of s.records) {
    if (r.data?.source === p.id || r.data?.mill === p.id) to.add(q.id);
    if (r.data?.buyer === p.id) from.add(q.id);
  }
  const li = id => { const q = store.project(id); return q ? `<a href="${projUrl(q)}" class="chain-item">${typeById(q.type).icon} ${esc(tr(q.name))}</a>` : ''; };
  if (!from.size && !to.size) return '';
  return `<section class="card"><div class="card-h"><h3>${t('supplyChain')}</h3></div>
    ${from.size ? `<p class="muted sm">${t('chain_from')}</p><div class="chain">${[...from].map(li).join('')}</div>` : ''}
    ${to.size ? `<p class="muted sm">${t('chain_to')}</p><div class="chain">${[...to].map(li).join('')}</div>` : ''}
  </section>`;
}

function pOverview(p) {
  const tp = typeById(p.type);
  const docs = ['doc_id', 'doc_deed', 'doc_plan', 'doc_env'];
  const html = `
  <div class="grid-2">
    <div class="stack">
      <section class="card">
        <div class="card-h"><h3>${t('pt_' + p.type)}</h3></div>
        <div class="facts">${tp.fields.map(k => `<div><span>${t('f_' + k)}</span><b>${fieldVal(p, k)}</b></div>`).join('')}
          ${p.data.area ? `<div><span>${t('f_area')}</span><b>${num(p.data.area)}</b></div>` : ''}
          <div><span>${t('date')}</span><b>${fmtDate(p.createdAt)}</b></div>
          <div><span>${t('lastInspection')}</span><b>${p.lastInspection ? fmtDate(p.lastInspection) : '—'}</b></div>
        </div>
      </section>
      ${nextActionCard(p)}
      ${chainLinks(p)}
      <section class="card">
        <div class="card-h"><h3>${t('supervisors')}</h3>${store.me.id === p.ownerId ? `<button class="btn ghost sm" data-addsup>${icon('plus')} ${t('addSupervisor')}</button>` : ''}</div>
        ${p.supervisors.length ? p.supervisors.map(uid => { const u = userById(uid); return `<div class="person"><span class="avatar r-${u.role}">${esc(ini(u))}</span><div><b>${esc(tr(u.name))}</b><small>${t('role_' + u.role)} · <span dir="ltr">${u.phone}</span></small></div></div>`; }).join('') : `<p class="muted sm">${t('none')}</p>`}
      </section>
    </div>
    <div class="stack">
      <section class="card flush">
        <div id="pmap" class="mini-map"></div>
        <div class="pad row between"><span class="muted sm">${icon('pin')} ${fmtGps([p.lat, p.lng])}</span><a class="link sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}">${t('directions')}</a></div>
      </section>
      <section class="card">
        <div class="card-h"><h3>${t('documents')}</h3></div>
        <div class="docs">${docs.map(d => `<div class="doc ${p.docs?.[d] ? 'ok' : ''}">${icon('file')}<span>${t(d)}</span>${p.docs?.[d] ? `<em>${icon('check')}</em>` : `<em class="muted">—</em>`}</div>`).join('')}</div>
        ${(p.siteMedia || []).length ? `<p class="muted sm mt">${t('sitePhotos')}</p><div class="gallery sm">${p.siteMedia.map(m => mediaThumb(m)).join('')}</div>` : ''}
      </section>
    </div>
  </div>`;
  return {
    html, mount: view => {
      if (window.L) {
        const map = L.map($('#pmap', view), { zoomControl: false, attributionControl: false, dragging: !L.Browser.mobile, scrollWheelZoom: false }).setView([p.lat, p.lng], 13);
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18 }).addTo(map);
        L.marker([p.lat, p.lng], { icon: pinIcon(p.type) }).addTo(map);
        setTimeout(() => map.invalidateSize(), 50);
      }
      const add = $('[data-addsup]', view);
      if (add) add.onclick = () => {
        const opts = USERS.filter(u => u.role === 'staff' && !p.supervisors.includes(u.id));
        const m = modal(`<h2>${t('addSupervisor')}</h2><p class="muted">${t('roleDesc_staff')}</p>
          ${opts.length ? opts.map(u => `<button class="acct" data-pick="${u.id}"><span class="avatar r-staff">${ini(u)}</span><span class="acct-t"><b>${esc(tr(u.name))}</b><small>${t('role_staff')}</small></span></button>`).join('') : `<p class="muted">${t('none')}</p>`}
          <label class="field"><span>${t('phone')}</span><input type="tel" placeholder="07xx xxx xxxx" dir="ltr"></label>`);
        m.el.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b) return; p.supervisors.push(b.dataset.pick); store.persist(); m.close(); toast(t('done')); window.__sp.route(); });
      };
      const na = $('[data-next-action]', view);
      if (na) na.onclick = () => stepAction(p, na.dataset.phase, na.dataset.step);
    },
  };
}

export function pinIcon(type, size = 26) {
  const tp = typeById(type);
  return L.divIcon({ className: 'pin', html: `<span style="--c:${tp.color}"><i>${tp.icon}</i></span>`, iconSize: [size, size + 8], iconAnchor: [size / 2, size + 6], popupAnchor: [0, -size] });
}

function pendingReqFor(p, step) {
  return S().requests.find(q => q.projectId === p.id && q.stepRef?.step === step && !['approved', 'rejected'].includes(store.currentStage(q)))
    || (step === 'initial_license' || step === 'initial_inspection' ? S().requests.find(q => q.projectId === p.id && q.kind === 'new_project' && !['approved', 'rejected'].includes(store.currentStage(q))) : null);
}
function canAct(p) { return store.me.id === p.ownerId || p.supervisors.includes(store.me.id); }
const INSPECTION_STEPS = ['initial_inspection', 'construction_inspection', 'final_inspection', 'final_license'];

function nextActionCard(p) {
  const cs = currentStepOf(p);
  if (!cs || !canAct(p)) return '';
  if (cs.phase === 'operation' && !cs.step) return `<section class="card next-card"><div><small>${t('cycle')} ${num(cs.cycle)}</small><b>${t('cycleClosed')}</b></div><button class="btn" data-next-action data-phase="operation" data-step="__new">${icon('plus')} ${t('startNewCycle')}</button></section>`;
  const pend = pendingReqFor(p, cs.step);
  if (pend || cs.st === 'awaiting') return `<section class="card next-card wait"><div><small>${cs.phase === 'operation' ? `${t('cycle')} ${num(cs.cycle)}` : t('phaseConstruction')}</small><b>${stepName(cs.step)}</b><span class="badge warn">${icon('clock')} ${t('awaitingApproval')}</span></div></section>`;
  const label = INSPECTION_STEPS.includes(cs.step) ? (cs.step === 'final_license' ? t('requestFinalLicense') : t('requestInspection')) : t('recordStep');
  return `<section class="card next-card"><div><small>${cs.phase === 'operation' ? `${t('cycle')} ${num(cs.cycle)}` : t('phaseConstruction')}</small><b>${stepName(cs.step)}</b></div><button class="btn" data-next-action data-phase="${cs.phase}" data-step="${cs.step}">${icon(INSPECTION_STEPS.includes(cs.step) ? 'inspect' : 'camera')} ${label}</button></section>`;
}

function stepAction(p, phase, step) {
  if (step === '__new') { store.startCycle(p); toast(t('startNewCycle')); window.__sp.route(); return; }
  if (INSPECTION_STEPS.includes(step)) {
    const q = store.requestInspectionFor(p, phase, step);
    toast(`${t('inspectionRequested')} · ${q.id}`);
    setTimeout(() => toast(t('smsSent'), 'info'), 600);
    window.__sp.route(); return;
  }
  openRecordModal(p, phase, step);
}

function stepper(p, phase, order, obj) {
  return `<ol class="stepper">${order.map((s, i) => {
    const st = obj[s] || { status: 'pending', records: [] };
    const pend = st.status !== 'done' && pendingReqFor(p, s);
    const cls = st.status === 'done' ? 'done' : (st.status === 'awaiting' || pend) ? 'await' : st.status === 'current' ? 'cur' : '';
    const recs = st.records.map(r => recordView(r)).join('');
    let act = '';
    if (st.status === 'current' && !pend && canAct(p) && !(phase === 'construction' && s === 'initial_license')) {
      const insp = INSPECTION_STEPS.includes(s);
      act = `<button class="btn sm" data-step-act="${phase}:${s}">${icon(insp ? 'inspect' : 'camera')} ${insp ? (s === 'final_license' ? t('requestFinalLicense') : t('requestInspection')) : t('recordStep')}</button>`;
    }
    const sub = cls === 'await' ? `<span class="badge sm warn">${t('awaitingApproval')}</span>` : cls === 'done' ? `<span class="badge sm ok">${icon('lock')} ${t('stepLocked')}</span>` : cls === 'cur' ? `<span class="badge sm info">${t('ss_inprogress')}</span>` : '';
    return `<li class="${cls}"><span class="st-n">${cls === 'done' ? icon('check') : num(i + 1)}</span><div class="st-b"><div class="st-h"><b>${stepName(s)}</b>${sub}</div>${recs}${act}</div></li>`;
  }).join('')}</ol>`;
}

function recordView(r) {
  const u = userById(r.by);
  const d = r.data || {};
  const facts = [];
  if (d.breed) facts.push(`${t('breed')}: <b>${esc(d.breed)}</b>`);
  if (d.source) facts.push(`${t('f_source')}: <b>${esc(tr(store.project(d.source)?.name) || d.source)}</b>`);
  if (d.count) facts.push(`${t('count')}: <b>${num(d.count)}</b>`);
  if (d.vaccines?.length) facts.push(`${t('vaccines')}: <b>${d.vaccines.map(esc).join('، ')}</b>`);
  if (d.medicine) facts.push(`${t('medicine')}: <b>${esc(d.medicine)}</b>`);
  if (d.mortality) facts.push(`${t('mortalityCount')}: <b>${num(d.mortality)}</b>`);
  if (d.mill) facts.push(`${t('feedMill')}: <b>${esc(tr(store.project(d.mill)?.name))}</b>`);
  if (d.tons) facts.push(`${t('tons')}: <b>${num(d.tons)}</b>`);
  if (d.avgWeight) facts.push(`${t('avgWeight')}: <b>${num(d.avgWeight)}</b>`);
  if (d.buyer) facts.push(`${t('buyer')}: <b>${esc(tr(store.project(d.buyer)?.name))}</b>`);
  if (d.destination) facts.push(`${t('f_destination')}: <b>${esc(tr(store.project(d.destination)?.name))}</b>`);
  if (d.value) facts.push(`${t('value')}: <b>${esc(d.value)}</b>`);
  if (d.recommendation) facts.push(`${t('recommendation')}: <b>${t(d.recommendation)}</b>`);
  if (d.checklist) { const pass = Object.values(d.checklist).filter(x => x.r === 'pass').length; facts.push(`${t('checklist')}: <b>${num(pass)}/${num(Object.keys(d.checklist).length)} ${t('pass')}</b>`); }
  if (d.request) facts.push(`${t('request')}: <code>${d.request}</code>`);
  return `<div class="rec">
    <div class="rec-meta"><span>${icon('clock')} ${fmtDate(r.at, true)}</span>${r.gps ? `<span dir="ltr">${icon('pin')} ${r.gps[0].toFixed(4)}, ${r.gps[1].toFixed(4)}</span>` : ''}<span>${icon('user')} ${esc(tr(u?.name))}</span></div>
    ${facts.length ? `<div class="rec-facts">${facts.map(f => `<span>${f}</span>`).join('')}</div>` : ''}
    ${r.note ? `<p class="rec-note">${esc(r.note)}</p>` : ''}
    ${r.media?.length || r.signature ? `<div class="gallery xs">${(r.media || []).map(m => mediaThumb(m)).join('')}${r.signature ? `<div class="sig-thumb"><img src="${r.signature}" alt="${t('signature')}"></div>` : ''}</div>` : ''}
    <div class="rec-hash">${icon('lock')} ${t('fingerprint')}: <code>${r.hash}</code></div>
  </div>`;
}

function pStages(p) {
  const tp = typeById(p.type);
  const cyc = store.currentCycle(p);
  const html = `
  <p class="hint">${icon('shield')} ${t('immutableNote')}</p>
  <div class="phases">
    <section class="card phase a">
      <div class="phase-h">${t('phaseConstruction')}</div>
      ${stepper(p, 'construction', CONSTRUCTION_STEPS, p.construction)}
    </section>
    <section class="card phase b">
      <div class="phase-h">${t('phaseOperation')}${cyc ? ` <span class="pill">${t('cycle')} ${num(cyc.no)}</span>` : ''}</div>
      ${cyc ? stepper(p, 'operation', tp.ops, cyc.steps) + (cyc.closedAt && canAct(p) ? `<button class="btn block" data-step-act="operation:__new">${icon('plus')} ${t('startNewCycle')}</button>` : '')
        : `<ol class="stepper ghost">${tp.ops.map((s, i) => `<li><span class="st-n">${num(i + 1)}</span><div class="st-b"><b>${stepName(s)}</b></div></li>`).join('')}</ol><p class="muted sm center">${t('constructionFirst')}</p>`}
    </section>
  </div>
  <ul class="foot-notes"><li>${icon('camera')} ${t('attachMedia')} — GPS + ${t('time')}</li><li>${icon('user')} ${t('role_owner')} / ${t('role_inspector')}</li><li>${icon('sms')} ${t('viaSms')}</li></ul>`;
  return {
    html, mount: view => view.addEventListener('click', e => {
      const b = e.target.closest('[data-step-act]'); if (!b) return;
      const [phase, step] = b.dataset.stepAct.split(':');
      stepAction(p, phase, step);
    }),
  };
}

function allRecords(p) {
  const out = [];
  CONSTRUCTION_STEPS.forEach(s => p.construction[s].records.forEach(r => out.push({ r, step: s })));
  p.cycles.forEach(c => Object.entries(c.steps).forEach(([s, o]) => o.records.forEach(r => out.push({ r, step: s, cycle: c.no }))));
  (p.extraInspections || []).forEach(r => out.push({ r, step: 'final_inspection' }));
  return out.sort((a, b) => b.r.at - a.r.at);
}

function pEvidence(p) {
  const items = allRecords(p).flatMap(({ r, step, cycle }) => (r.media || []).map(m => ({ m, r, step, cycle })));
  (p.siteMedia || []).forEach(m => items.push({ m, r: { at: p.createdAt, gps: [p.lat, p.lng] }, step: null }));
  return {
    html: items.length ? `<p class="hint">${icon('shield')} ${t('immutableNote')}</p><div class="gallery lg">${items.map(({ m, r, step, cycle }) => `<figure>${mediaThumb(m).replace('class="thumb', `data-cap="${esc((step ? stepName(step) : t('sitePhotos')) + ' · ' + fmtDate(r.at, true))}" class="thumb`)}<figcaption><b>${step ? stepName(step) : t('sitePhotos')}</b><small>${fmtDate(r.at, true)}${r.gps ? ` · <span dir="ltr">${r.gps[0].toFixed(4)}, ${r.gps[1].toFixed(4)}</span>` : ''}</small></figcaption></figure>`).join('')}</div>` : emptyState(t('empty'), 'camera'),
  };
}

function reqTable(reqs, { actions = false } = {}) {
  if (!reqs.length) return emptyState(t('empty'));
  const depts = ['inspection', 'vet', 'planning', 'licensing'];
  return `<div class="table-wrap"><table class="tbl">
    <thead><tr><th>${t('request')}</th><th>${t('project')}</th><th class="hide-s hide-m">${t('type')}</th>${depts.map(d => `<th class="hide-s">${t('dept_' + d)}</th>`).join('')}<th>${t('status')}</th>${actions ? '<th></th>' : ''}</tr></thead>
    <tbody>${reqs.map(q => {
      const p = store.project(q.projectId);
      const cur = store.currentStage(q);
      const mineNow = store.awaitingMe(q);
      return `<tr class="${mineNow ? 'hl' : ''}">
        <td><code>${q.id}</code><small class="block muted">${t('rk_' + q.kind)}</small></td>
        <td><a href="${projUrl(p)}" class="tlink">${esc(tr(p.name))}</a><small class="block muted">${esc(regionName(p.region))} · ${ago(q.createdAt)}</small></td>
        <td class="hide-s hide-m">${typeChip(p.type)}</td>
        ${depts.map(d => `<td class="hide-s">${q.stages[d] ? stageBadge(q.stages[d]) : '<span class="muted">—</span>'}</td>`).join('')}
        <td>${cur === 'approved' ? stageBadge('approved') : cur === 'rejected' ? stageBadge('rejected') : `<span class="badge sm warn">${t('dept_' + cur)}</span>`}
          <div class="flow show-s">${REQUEST_FLOW[q.kind].map(s => `<span class="fl ${q.stages[s]}">${t('dept_' + s)}</span>`).join('<i></i>')}</div></td>
        ${actions ? `<td>${mineNow ? `<button class="btn sm" data-decide="${q.id}">${t('decision')}</button>` : `<button class="btn ghost sm" data-decide="${q.id}">${t('view')}</button>`}</td>` : ''}
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

function pRequests(p) {
  const reqs = S().requests.filter(q => q.projectId === p.id);
  return { html: `<section class="card flush">${reqTable(reqs)}</section>` };
}

function pActivity(p) {
  const names = [p.name.ku, p.name.en];
  const rows = S().audit.filter(a => names.includes(a.target?.ku) || names.includes(a.target?.en));
  const recs = allRecords(p).map(({ r, step }) => ({ at: r.at, user: r.by, role: r.role, action: 'a_record_step', target: { ku: stepName(step), ar: stepName(step), en: stepName(step) } }));
  const all = [...rows, ...recs].sort((a, b) => b.at - a.at);
  return { html: `<section class="card">${auditList(all)}</section>` };
}

// =============== RECORD STEP MODAL ===============
function sourcesFor(types) { return S().projects.filter(q => types.includes(q.type) && q.status === 'licensed'); }
function selectOf(name, list, label) {
  return `<label class="field"><span>${label} *</span><select name="${name}" required><option value="">—</option>${list.map(q => `<option value="${q.id}">${esc(tr(q.name))} · ${esc(regionName(q.region))}</option>`).join('')}</select></label>`;
}
function stepFields(p, step) {
  const numF = (n, l, req = true) => `<label class="field"><span>${l}${req ? ' *' : ''}</span><input name="${n}" type="number" inputmode="decimal" min="0" step="any" ${req ? 'required' : ''}></label>`;
  const vax = `<fieldset class="field"><legend>${t('vaccines')}</legend><div class="checks">${VACCINES.map(v => `<label class="ck"><input type="checkbox" name="vaccines" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('')}</div></fieldset>`;
  switch (step) {
    case 'intake': return `<label class="field"><span>${t('breed')} *</span><select name="breed" required>${BREEDS.map(b => `<option>${b}</option>`).join('')}</select></label>${selectOf('source', sourcesFor(['hatchery', 'import', 'breeder', 'grandparent']), t('chickSource'))}${numF('count', t('count'))}`;
    case 'vaccine_day1': return vax;
    case 'rearing': return vax + `<label class="field"><span>${t('medicine')}</span><input name="medicine"></label>${numF('mortality', t('mortalityCount'), false)}`;
    case 'feed': return selectOf('mill', sourcesFor(['feed']), t('feedMill')) + numF('tons', t('tons'));
    case 'sale_request': return numF('count', t('count')) + (isFarm(p.type) ? numF('avgWeight', t('avgWeight')) : '');
    case 'sale_contract': return selectOf('buyer', sourcesFor(['slaughter']), t('buyer')) + numF('count', t('count'));
    case 'transfer': return selectOf('destination', sourcesFor(['layer']), t('f_destination')) + numF('count', t('count'));
    case 'chick_sale': case 'distribution': return selectOf('buyer', sourcesFor(['broiler', 'layer', 'pullet']), t('buyer')) + numF('count', t('count'));
    case 'egg_production': case 'hatching_eggs': case 'hatch_record': case 'eggs_receive': case 'incubation': case 'bird_receive': case 'slaughter_record': case 'fresh_sale': return numF('count', t('count'));
    case 'production': case 'raw_materials': return numF('tons', t('tons'));
    default: return `<label class="field"><span>${t('value')} *</span><input name="value" required></label>`;
  }
}

function mediaPicker(id) {
  return `<div class="media-pick" id="${id}">
    <div class="gallery sm no-lb picked"></div>
    <div class="row gap-s">
      <label class="btn ghost sm">${icon('camera')} ${t('takePhoto')}<input type="file" accept="image/*" capture="environment" multiple hidden data-pick></label>
      <label class="btn ghost sm">${icon('video')} ${t('recordVideo')}<input type="file" accept="video/*" capture="environment" hidden data-pick></label>
    </div>
  </div>`;
}
function bindMediaPicker(root, getStamp) {
  const media = [];
  const box = $('.picked', root);
  root.addEventListener('change', async e => {
    if (!e.target.matches('[data-pick]')) return;
    for (const f of e.target.files) {
      const ph = document.createElement('div'); ph.className = 'thumb loading'; box.appendChild(ph);
      try { const id = await fileToMedia(f, getStamp()); media.push(id); ph.outerHTML = mediaThumb(id); hydrateMedia(box); } catch (err) { ph.remove(); toast(String(err), 'bad'); }
    }
    e.target.value = '';
  });
  return media;
}

function gpsLine(el, p, cb) {
  el.innerHTML = `<span class="gps-line busy">${icon('pin')} ${t('gpsCapturing')}</span>`;
  getGps([p.lat, p.lng]).then(({ gps, real }) => {
    el.innerHTML = `<span class="gps-line ${real ? 'ok' : 'warn'}">${icon('pin')} <span dir="ltr">${fmtGps(gps)}</span> · ${icon('clock')} ${fmtTime(Date.now())}${real ? '' : `<small>${t('gpsFallback')}</small>`}</span>`;
    cb(gps);
  });
}

function openRecordModal(p, phase, step) {
  const m = modal(`<form class="rec-form" novalidate>
    <p class="muted sm">${esc(tr(p.name))}</p>
    <h2>${stepName(step)}</h2>
    <div class="gps-box"></div>
    ${stepFields(p, step)}
    <div class="field"><span>${t('attachMedia')}</span>${mediaPicker('mp')}</div>
    <label class="field"><span>${t('note')}</span><textarea name="note" rows="2"></textarea></label>
    ${APPROVAL_STEPS[step] ? `<p class="hint">${icon('queue')} ${t('rk_' + APPROVAL_STEPS[step])} → ${REQUEST_FLOW[APPROVAL_STEPS[step]].map(s => t('dept_' + s)).join(' ← ')}</p>` : ''}
    <p class="hint">${icon('lock')} ${t('immutableNote')}</p>
    <div class="row end gap"><button type="button" class="btn ghost" data-close>${t('cancel')}</button><button class="btn" type="submit">${icon('lock')} ${t('save')}</button></div>
  </form>`);
  const form = $('form', m.el);
  let gps = [p.lat, p.lng];
  gpsLine($('.gps-box', form), p, g => gps = g);
  const media = bindMediaPicker($('#mp', form), () => `${new Date().toLocaleString('en-GB')}  ·  ${gps[0].toFixed(5)}, ${gps[1].toFixed(5)}`);
  form.onsubmit = async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); toast(t('fillRequired'), 'bad'); return; }
    const fd = new FormData(form);
    const data = {};
    for (const [k, v] of fd.entries()) {
      if (k === 'note') continue;
      if (k === 'vaccines') (data.vaccines ||= []).push(v);
      else data[k] = ['count', 'tons', 'avgWeight', 'mortality'].includes(k) ? (v === '' ? undefined : +v) : v;
    }
    const { req } = await store.recordStep(p, phase, step, { data, media, note: fd.get('note') || '', gps });
    m.close();
    toast(req ? `${t('requestSent')} · ${req.id}` : t('recordSaved'));
    if (p.ownerId && p.ownerId !== store.me.id) setTimeout(() => toast(t('smsSent'), 'info'), 600);
    window.__sp.route();
  };
}

// =============== NEW PROJECT WIZARD ===============
export function viewNew(typeId) {
  if (!typeId || !typeById(typeId)) {
    return {
      title: t('nav_new'),
      html: `<div class="narrow"><h2 class="sec-t">${t('wizTitle')}</h2><p class="muted">${t('newRequestHint')}</p>
      <div class="type-list">${TYPES.map((tp, i) => `<a href="#/new/${tp.id}" class="type-row" style="--c:${tp.color}"><span class="type-row-i">${tp.icon}</span><span><b>${num(i + 1)}. ${t('pt_' + tp.id)}</b><small>${tp.fields.map(f => t('f_' + f)).join('، ')}</small></span>${icon('chevron', 'flip mute')}</a>`).join('')}</div></div>`,
    };
  }
  const tp = typeById(typeId);
  const steps = ['wiz2', 'wiz3', 'wiz4', 'wiz5'];
  const st = { i: 0, name: '', region: '', data: {}, lat: null, lng: null, docs: {}, media: [] };
  const html = `<div class="narrow">
    <a class="back" href="#/new">${icon('back', 'flip')} ${t('wiz1')}</a>
    <div class="wiz-head" style="--c:${tp.color}"><span>${tp.icon}</span><div><small>${t('wizTitle')}</small><h2>${t('pt_' + tp.id)}</h2></div></div>
    <ol class="wiz-steps">${steps.map((s, i) => `<li data-ws="${i}"><i>${num(i + 2)}</i><span>${t(s)}</span></li>`).join('')}</ol>
    <form class="card wiz" novalidate>
      <section data-pane="0">
        <label class="field"><span>${t('projectName')} *</span><input name="name" required placeholder="${t('pt_' + tp.id)} ..."></label>
        <label class="field"><span>${t('region')} *</span><select name="region" required><option value="">—</option>${REGIONS.map(r => `<option value="${r.id}">${esc(tr(r.name))}</option>`).join('')}</select></label>
        <div class="grid-f">${[...tp.fields, ...(isFarm(tp.id) ? ['area'] : [])].map(f => {
          if (f === 'productType') return `<label class="field"><span>${t('f_' + f)}</span><select name="d_${f}"><option value="meat">${t('f_meat')}</option><option value="egg">${t('f_egg')}</option></select></label>`;
          if (f === 'breed') return `<label class="field"><span>${t('f_' + f)}</span><select name="d_${f}">${BREEDS.map(b => `<option>${b}</option>`).join('')}</select></label>`;
          if (f === 'destination') return `<label class="field"><span>${t('f_' + f)}</span><select name="d_${f}"><option value="">—</option>${sourcesFor(['layer']).map(q => `<option value="${q.id}">${esc(tr(q.name))}</option>`).join('')}</select></label>`;
          const txt = ['formula', 'source', 'goods', 'country', 'tests'].includes(f);
          return `<label class="field"><span>${t('f_' + f)}</span><input name="d_${f}" ${txt ? '' : 'type="number" inputmode="numeric" min="0"'}></label>`;
        }).join('')}</div>
      </section>
      <section data-pane="1" hidden>
        <p class="muted sm">${t('pickOnMap')}</p>
        <div id="wmap" class="wiz-map"></div>
        <div class="row between wrap gap-s mt"><span id="wgps" class="gps-line">${icon('pin')} —</span><button type="button" class="btn ghost sm" data-myloc>${icon('pin')} ${t('useMyLocation')}</button></div>
      </section>
      <section data-pane="2" hidden>
        <div class="docs up">${['doc_id', 'doc_deed', 'doc_plan', 'doc_env'].map(d => `<label class="doc" data-doc="${d}">${icon('file')}<span>${t(d)}${d !== 'doc_env' ? ' *' : ''}</span><em>${icon('upload')} ${t('upload')}</em><input type="file" accept="image/*,application/pdf" hidden></label>`).join('')}</div>
        <div class="field mt"><span>${t('sitePhotos')}</span>${mediaPicker('wmp')}</div>
      </section>
      <section data-pane="3" hidden><div id="wreview"></div></section>
      <div class="row between wiz-nav"><button type="button" class="btn ghost" data-prev>${t('back')}</button><button type="button" class="btn" data-nextw>${t('next')}</button></div>
    </form></div>`;
  const mount = view => {
    const form = $('form.wiz', view);
    let map, marker;
    const media = bindMediaPicker($('#wmp', view), () => `${new Date().toLocaleString('en-GB')}  ·  ${st.lat?.toFixed(5) || ''}, ${st.lng?.toFixed(5) || ''}`);
    const setLoc = (lat, lng) => {
      st.lat = +lat.toFixed(5); st.lng = +lng.toFixed(5);
      if (marker) marker.setLatLng([lat, lng]); else marker = L.marker([lat, lng], { icon: pinIcon(tp.id), draggable: true }).addTo(map).on('dragend', e => setLoc(e.target.getLatLng().lat, e.target.getLatLng().lng));
      $('#wgps', view).innerHTML = `${icon('pin')} <span dir="ltr">${fmtGps([st.lat, st.lng])}</span>`;
    };
    const show = () => {
      $$('[data-pane]', view).forEach(s => s.hidden = +s.dataset.pane !== st.i);
      $$('[data-ws]', view).forEach(li => { li.classList.toggle('on', +li.dataset.ws === st.i); li.classList.toggle('done', +li.dataset.ws < st.i); });
      $('[data-prev]', view).style.visibility = st.i ? 'visible' : 'hidden';
      $('[data-nextw]', view).innerHTML = st.i === 3 ? `${icon('check')} ${t('submitApplication')}` : t('next');
      if (st.i === 1 && !map && window.L) {
        const reg = regionById(st.region) || REGIONS[0];
        map = L.map($('#wmap', view)).setView(reg.c, 11);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
        map.on('click', e => setLoc(e.latlng.lat, e.latlng.lng));
      }
      if (st.i === 1 && map) { setTimeout(() => map.invalidateSize(), 30); const reg = regionById(st.region); if (reg && !st.lat) map.setView(reg.c, 11); }
      if (st.i === 3) $('#wreview', view).innerHTML = `
        <div class="facts">
          <div><span>${t('projectName')}</span><b>${esc(st.name)}</b></div>
          <div><span>${t('type')}</span><b>${t('pt_' + tp.id)}</b></div>
          <div><span>${t('region')}</span><b>${esc(regionName(st.region))}</b></div>
          <div><span>${t('gps')}</span><b dir="ltr">${fmtGps([st.lat, st.lng])}</b></div>
          ${Object.entries(st.data).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `<div><span>${t('f_' + k)}</span><b>${typeof v === 'number' ? num(v) : esc(k === 'productType' ? t(v === 'egg' ? 'f_egg' : 'f_meat') : v)}</b></div>`).join('')}
          <div><span>${t('documents')}</span><b>${num(Object.keys(st.docs).length)} / ٤</b></div>
          <div><span>${t('sitePhotos')}</span><b>${num(media.length)}</b></div>
        </div>
        <p class="hint mt">${icon('queue')} ${t('rk_new_project')}: ${REQUEST_FLOW.new_project.map(s => t('dept_' + s)).join(' ← ')}</p>`;
      window.scrollTo(0, 0);
    };
    const validate = () => {
      if (st.i === 0) {
        st.name = form.name.value.trim(); st.region = form.region.value;
        st.data = {};
        $$('[name^="d_"]', form).forEach(i => { const k = i.name.slice(2); st.data[k] = i.type === 'number' ? (i.value === '' ? null : +i.value) : i.value; });
        if (!st.name || !st.region) { toast(t('fillRequired'), 'bad'); form.reportValidity(); return false; }
      }
      if (st.i === 1 && st.lat == null) { toast(t('pickOnMap'), 'bad'); return false; }
      if (st.i === 2 && !['doc_id', 'doc_deed', 'doc_plan'].every(d => st.docs[d])) { toast(t('fillRequired'), 'bad'); return false; }
      return true;
    };
    $('[data-prev]', view).onclick = () => { st.i = Math.max(0, st.i - 1); show(); };
    $('[data-nextw]', view).onclick = () => {
      if (!validate()) return;
      if (st.i < 3) { st.i++; show(); return; }
      const { p, req } = store.createProject({ type: tp.id, name: st.name, region: st.region, lat: st.lat, lng: st.lng, data: st.data, docs: st.docs, media });
      location.hash = projUrl(p);
      setTimeout(() => modal(`<div class="success"><div class="success-i">${icon('check')}</div><h2>${t('appSubmitted')}</h2><code class="big">${req.id}</code><p class="muted">${icon('sms')} ${t('smsSent')}</p><button class="btn block" data-close>${t('openProject')}</button></div>`), 120);
    };
    $('[data-myloc]', view).onclick = async () => { const { gps } = await getGps(regionById(st.region)?.c || REGIONS[0].c); map.setView(gps, 14); setLoc(gps[0], gps[1]); };
    view.addEventListener('change', e => {
      const lab = e.target.closest('[data-doc]'); if (!lab || !e.target.files[0]) return;
      st.docs[lab.dataset.doc] = e.target.files[0].name;
      lab.classList.add('ok'); $('em', lab).innerHTML = `${icon('check')} ${t('uploaded')}`;
    });
    show();
  };
  return { title: t('nav_new'), html, mount };
}

// =============== INSPECTIONS ===============
export function viewInspections() {
  const me = store.me;
  const certified = store.isCertified(me.id);
  const mine = S().requests.filter(q => q.assignedTo === me.id);
  const pending = mine.filter(q => store.currentStage(q) === 'inspection');
  const done = S().projects.flatMap(p => allRecords(p).filter(x => x.r.by === me.id && x.r.data?.checklist).map(x => ({ ...x, p }))).slice(0, 12);
  return {
    title: t('nav_inspections'),
    html: `${!certified ? `<div class="banner warn">${icon('lock')}<div><b>${t('notCertified')}</b><p>${t('certRequired')}</p></div><a class="btn" href="#/training">${t('goTraining')}</a></div>` : ''}
    <section class="card"><div class="card-h"><h3>${t('assignedToMe')}</h3><span class="pill">${num(certified ? pending.length : 0)}</span></div>
    ${certified ? (pending.length ? `<div class="insp-list">${pending.map(inspCard).join('')}</div>` : emptyState(t('noInspections'))) : emptyState(t('certRequired'), 'lock')}</section>
    ${done.length ? `<section class="card"><div class="card-h"><h3>${t('completedToday').split(' ')[0]} · ${t('inspection')}</h3></div><div class="plist">${done.map(({ r, step, p }) => `<a class="prow" href="${projUrl(p, 'stages')}"><span class="prow-i" style="--c:${typeById(p.type).color}">${typeById(p.type).icon}</span><span class="prow-m"><b>${esc(tr(p.name))}</b><small>${stepName(step)} · ${fmtDate(r.at, true)}</small></span><span class="prow-e"><span class="badge sm ${r.data.recommendation === 'rec_reject' ? 'bad' : 'ok'}">${t(r.data.recommendation)}</span></span></a>`).join('')}</div></section>` : ''}`,
  };
}

export function viewInspect(reqId) {
  const q = store.request(reqId);
  if (!q) return { title: '', html: emptyState(t('empty')) };
  const p = store.project(q.projectId);
  const tp = typeById(p.type);
  if (!store.isCertified(store.me.id)) return { title: t('fieldInspection'), html: `<div class="banner warn">${icon('lock')}<div><p>${t('certRequired')}</p></div><a class="btn" href="#/training">${t('goTraining')}</a></div>` };
  if (store.currentStage(q) !== 'inspection' || q.assignedTo !== store.me.id) return { title: t('fieldInspection'), html: emptyState(t('noInspections')) };
  const checks = [...BASE_CHECKS, ...tp.checks];
  const html = `
  <a class="back" href="#/inspections">${icon('back', 'flip')} ${t('nav_inspections')}</a>
  <header class="phead sm" style="--c:${tp.color}"><div class="phead-i">${tp.icon}</div><div class="phead-m"><div class="row wrap gap-s">${typeChip(p.type)}<span class="badge info">${t('rk_' + q.kind)}</span><code>${q.id}</code></div><h2>${t('fieldInspection')} — ${esc(tr(p.name))}</h2><p class="muted">${icon('user')} ${esc(tr(p.ownerName))} · ${icon('pin')} ${esc(regionName(p.region))}</p></div><div class="phead-a"><button class="btn ghost sm" data-360>${icon('rotate')} ${t('view360')}</button></div></header>
  <form class="grid-2 insp-form" novalidate>
    <section class="card">
      <div class="card-h"><h3>${t('checklist')}</h3><span class="muted sm" id="ckprog"></span></div>
      <div class="prog"><i id="ckbar" style="width:0"></i></div>
      <ol class="checklist">${checks.map(c => `<li data-ck="${c}">
        <div class="ck-t">${t(c)}</div>
        <div class="seg tri"><button type="button" data-r="pass">${icon('check')} ${t('pass')}</button><button type="button" data-r="fail">${icon('x')} ${t('fail')}</button><button type="button" data-r="na">${t('na')}</button></div>
        <input class="ck-note" placeholder="${t('note')}..." hidden>
      </li>`).join('')}</ol>
    </section>
    <div class="stack">
      <section class="card">
        <div class="card-h"><h3>${t('evidencePhotos')}</h3></div>
        <div class="gps-box"></div>
        ${mediaPicker('imp')}
      </section>
      <section class="card">
        <div class="card-h"><h3>${t('recommendation')}</h3></div>
        <div class="radios">${['rec_approve', 'rec_conditional', 'rec_reject'].map((r, i) => `<label class="radio ${['ok', 'warn', 'bad'][i]}"><input type="radio" name="rec" value="${r}" ${i === 0 ? 'checked' : ''}><span>${t(r)}</span></label>`).join('')}</div>
        <label class="field"><span>${t('notes')}</span><textarea name="note" rows="3"></textarea></label>
        <div class="field"><span>${t('signature')}</span><div class="sig"><canvas></canvas><span class="sig-ph">${icon('sign')} ${t('signHere')}</span><button type="button" class="btn ghost xs" data-clear>${t('clear')}</button></div></div>
        <button class="btn block lg" type="submit">${icon('sign')} ${t('signAndSend')}</button>
      </section>
    </div>
  </form>`;
  const mount = view => {
    $('[data-360]', view).onclick = () => open360(p);
    const form = $('form', view);
    const results = {};
    let gps = [p.lat, p.lng];
    gpsLine($('.gps-box', view), p, g => gps = g);
    const media = bindMediaPicker($('#imp', view), () => `${new Date().toLocaleString('en-GB')}  ·  ${gps[0].toFixed(5)}, ${gps[1].toFixed(5)}  ·  ${q.id}`);
    const sig = signaturePad($('.sig canvas', view));
    $('.sig canvas', view).addEventListener('pointerdown', () => $('.sig', view).classList.add('signed'));
    $('[data-clear]', view).onclick = () => { sig.clear(); $('.sig', view).classList.remove('signed'); };
    const prog = () => { const n = Object.keys(results).length; $('#ckprog', view).textContent = `${num(n)} / ${num(checks.length)}`; $('#ckbar', view).style.width = (n / checks.length * 100) + '%'; };
    prog();
    view.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const li = b.closest('[data-ck]');
      results[li.dataset.ck] = { r: b.dataset.r, n: '' };
      $$('[data-r]', li).forEach(x => x.classList.toggle('on', x === b));
      li.className = 'r-' + b.dataset.r;
      $('.ck-note', li).hidden = b.dataset.r !== 'fail';
      prog();
    });
    form.onsubmit = async e => {
      e.preventDefault();
      if (Object.keys(results).length < checks.length || sig.isEmpty()) { toast(t('completeChecklist'), 'bad'); return; }
      $$('[data-ck]', view).forEach(li => { results[li.dataset.ck].n = $('.ck-note', li).value; });
      await store.submitInspection(q, { checklist: results, recommendation: form.rec.value, note: form.note.value, media, gps, signature: sig.data() });
      toast(t('inspectionSent'));
      setTimeout(() => toast(t('smsSent'), 'info'), 600);
      location.hash = projUrl(p, 'stages');
    };
  };
  return { title: t('fieldInspection'), html, mount };
}

// =============== APPROVAL QUEUE ===============
export function viewQueue(q = {}) {
  const all = S().requests;
  const mount = view => {
    const st = { mine: true, kind: '' };
    const render = () => {
      const rows = all.filter(r => (!st.mine || store.awaitingMe(r)) && (!st.kind || r.kind === st.kind));
      $('#qtable', view).innerHTML = reqTable(rows, { actions: true });
    };
    $('#qmine', view).onchange = e => { st.mine = e.target.checked; render(); };
    $('#qkind', view).onchange = e => { st.kind = e.target.value; render(); };
    view.addEventListener('click', e => { const b = e.target.closest('[data-decide]'); if (b) openDecision(store.request(b.dataset.decide), render); });
    render();
    if (q.open) { const r = store.request(q.open); if (r) openDecision(r, render); }
  };
  const mineN = all.filter(store.awaitingMe).length;
  return {
    title: t('approvalQueue'), mount,
    html: `<div class="kpis">
      ${kpi(t('awaitingYou'), num(mineN), '', 'queue', mineN ? 'warn' : '')}
      ${kpi(t('inQueue'), num(all.filter(r => !['approved', 'rejected'].includes(store.currentStage(r))).length), '', 'clock')}
      ${kpi(t('approvedTotal'), num(all.filter(r => store.currentStage(r) === 'approved').length), '', 'check', 'ok')}
      ${kpi(t('avgApproval'), `${num(4.2)} ${t('daysUnit')}`, '', 'chart')}
    </div>
    <section class="card flush">
      <div class="pad row between wrap gap-s"><h3 class="m0">${t('queueFlow')}</h3>
        <div class="row gap-s wrap"><label class="switch"><input type="checkbox" id="qmine" checked><span></span>${t('onlyMine')}</label>
        <select id="qkind" class="sel-sm"><option value="">${t('all')}</option>${Object.keys(REQUEST_FLOW).map(k => `<option value="${k}">${t('rk_' + k)}</option>`).join('')}</select></div></div>
      <div id="qtable"></div>
    </section>`,
  };
}

function openDecision(q, rerender) {
  const p = store.project(q.projectId);
  const tp = typeById(p.type);
  const cur = store.currentStage(q);
  const mine = store.awaitingMe(q) && cur !== 'inspection';
  const insp = allRecords(p).find(x => x.r.data?.request === q.id && x.r.data?.checklist);
  const m = modal(`
    <div class="dec">
      <div class="row gap-s wrap">${typeChip(p.type)}<code>${q.id}</code><span class="badge info">${t('rk_' + q.kind)}</span></div>
      <h2>${esc(tr(p.name))}</h2>
      <p class="muted">${icon('user')} ${esc(tr(p.ownerName))} · ${icon('pin')} ${esc(regionName(p.region))} · ${fmtDate(q.createdAt, true)}</p>
      <div class="flow big">${REQUEST_FLOW[q.kind].map(s => `<span class="fl ${q.stages[s]}">${t('dept_' + s)}</span>`).join('<i></i>')}</div>
      <div class="facts sm">${tp.fields.map(k => `<div><span>${t('f_' + k)}</span><b>${fieldVal(p, k)}</b></div>`).join('')}<div><span>${t('status')}</span><b>${t('st_' + p.status)}</b></div></div>
      ${insp ? `<div class="insp-sum"><h3>${t('inspection')} — ${esc(tr(userById(insp.r.by)?.name))}</h3>
        <ul class="ck-sum">${Object.entries(insp.r.data.checklist).map(([k, v]) => `<li class="r-${v.r}"><span>${t(k)}</span><b>${t(v.r)}</b>${v.n ? `<small>${esc(v.n)}</small>` : ''}</li>`).join('')}</ul>
        ${recordView(insp.r)}</div>` : ''}
      ${q.history.length ? `<h3>${t('activity')}</h3><ul class="hist">${q.history.map(h => `<li>${stageBadge(h.decision)} <b>${t('dept_' + h.dept)}</b> · ${fmtDate(h.at, true)}${h.note ? ` — ${esc(h.note)}` : ''}</li>`).join('')}</ul>` : ''}
      ${mine ? `<label class="field"><span>${t('decisionNote')}</span><textarea id="dnote" rows="2"></textarea></label>
      <div class="row end gap"><button class="btn danger" data-d="rejected">${icon('x')} ${t('reject')}</button><button class="btn" data-d="approved">${icon('check')} ${t('approve')}</button></div>` : `<div class="row end"><a class="btn ghost" href="${projUrl(p)}" data-close>${t('openProject')}</a></div>`}
    </div>`, { wide: true });
  m.el.addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    store.decide(q, cur, b.dataset.d, $('#dnote', m.el).value);
    const done = store.currentStage(q) === 'approved';
    toast(b.dataset.d === 'approved' ? (done && q.kind === 'final_license' ? t('licenseIssued') : t('approvedMsg')) : t('rejectedMsg'), b.dataset.d === 'approved' ? 'ok' : 'bad');
    setTimeout(() => toast(t('smsSent'), 'info'), 600);
    m.close();
    window.__sp.route();
  });
}

// =============== REPORTS ===============
export function viewReports() {
  const P = S().projects;
  const birds = P.filter(p => isFarm(p.type)).reduce((a, p) => a + birdsOf(p), 0);
  const eggs = P.filter(p => p.type === 'layer').reduce((a, p) => a + (p.data.dailyEggs || 0), 0);
  const meatT = Math.round(P.filter(p => p.type === 'broiler').reduce((a, p) => a + (p.data.capacity || 0) * (p.data.cycles || 5) * 2.2 * 0.72, 0) / 12 / 1000);
  const months = ['٧', '٨', '٩', '١٠', '١١', '١٢'];
  const chain = [['hatchery', 'import'], ['broiler', 'layer', 'pullet', 'breeder', 'grandparent'], ['feed'], ['lab'], ['slaughter']];
  const csv = () => {
    const head = ['id', 'name', 'type', 'region', 'status', 'license', 'lat', 'lng', 'birds'];
    const lines = [head.join(','), ...P.map(p => [p.id, `"${tr(p.name)}"`, p.type, regionName(p.region), p.status, p.licenseNo || '', p.lat, p.lng, birdsOf(p)].join(','))];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' })); a.download = 'slemani-poultry-projects.csv'; a.click();
  };
  return {
    title: t('nav_reports'),
    mount: view => { $('[data-csv]', view).onclick = csv; },
    html: `<div class="row between wrap gap-s"><div><h2 class="sec-t m0">${t('reportsTitle')}</h2><p class="muted sm">${t('liveStats')}</p></div><button class="btn ghost" data-csv>${icon('download')} ${t('exportCsv')}</button></div>
    <div class="kpis">
      ${kpi(t('registeredProjects'), num(P.length), `${num(P.filter(p => p.status === 'licensed').length)} ${t('st_licensed')}`, 'projects')}
      ${kpi(t('totalBirds'), num(birds), '', 'chart')}
      ${kpi(t('dailyEggsTotal'), num(eggs), '', 'chart')}
      ${kpi(t('violations'), num(P.filter(p => p.status === 'violation').length), '', 'shield', 'bad')}
    </div>
    <section class="card">
      <div class="card-h"><h3>${t('supplyChain')}</h3></div>
      <div class="chain-flow">${chain.map(g => `<div class="cf-node">${g.map(id => `<span style="--c:${typeById(id).color}">${typeById(id).icon} ${t('ptShort_' + id)} <b>${num(P.filter(p => p.type === id).length)}</b></span>`).join('')}</div>`).join(`<div class="cf-arrow">${icon('chevron', 'flip')}</div>`)}</div>
    </section>
    <div class="grid-2">
      <section class="card"><div class="card-h"><h3>${t('byType')}</h3></div>${donut(TYPES.map(tp => ({ label: t('ptShort_' + tp.id), v: P.filter(p => p.type === tp.id).length, color: tp.color })))}</section>
      <section class="card"><div class="card-h"><h3>${t('byStatus')}</h3></div>${bars(['licensed', 'construction', 'review', 'violation'].map(s => ({ label: t('st_' + s), v: P.filter(p => p.status === s).length, color: { licensed: 'var(--ok)', construction: 'var(--info)', review: 'var(--warn)', violation: 'var(--bad)' }[s] })))}
        <div class="card-h mt"><h3>${t('monthlyMeat')}</h3></div>
        <div class="cols">${months.map((mo, i) => { const v = Math.round(meatT * (0.82 + 0.05 * i + (i === 3 ? -0.06 : 0))); return `<div class="col"><span class="col-v">${num(v)}</span><i style="height:${(v / (meatT * 1.1) * 100).toFixed(0)}%"></i><small>${getLang() === 'en' ? ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i] : mo}</small></div>`; }).join('')}</div>
      </section>
    </div>
    <section class="card"><div class="card-h"><h3>${t('byRegion')}</h3></div>${bars(REGIONS.map(r => ({ label: tr(r.name), v: P.filter(p => p.region === r.id).length })).sort((a, b) => b.v - a.v))}</section>`,
  };
}

// =============== NOTIFICATIONS / AUDIT ===============
export function viewNotifications() {
  const list = store.myNotifications();
  return {
    title: t('nav_notifications'),
    mount: view => { const b = $('[data-readall]', view); if (b) b.onclick = () => { store.markAllRead(); window.__sp.route(); }; },
    html: `<div class="narrow"><div class="row between"><h2 class="sec-t m0">${t('nav_notifications')}</h2>${list.some(n => !n.read) ? `<button class="btn ghost sm" data-readall>${t('markAllRead')}</button>` : ''}</div>
    <section class="card">${list.map(noteRow).join('') || emptyState(t('empty'), 'bell')}</section></div>`,
  };
}

function auditList(rows) {
  if (!rows.length) return emptyState(t('empty'), 'log');
  return `<ul class="audit">${rows.map(a => { const u = userById(a.user); return `<li><span class="avatar xs r-${a.role}">${esc(ini(u))}</span><div><p><b>${esc(tr(u?.name))}</b> <span class="muted">(${t('role_' + a.role)})</span> — ${t(a.action)}${a.target ? `: ${esc(tr(a.target))}` : ''}</p><small>${fmtDate(a.at, true)}</small></div></li>`; }).join('')}</ul>`;
}
export function viewAudit() {
  return { title: t('nav_audit'), html: `<p class="hint">${icon('shield')} ${t('auditIntro')}</p><section class="card">${auditList(S().audit.slice(0, 150))}</section>` };
}
