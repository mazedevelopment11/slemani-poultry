// App state: localStorage for records, IndexedDB for photos/videos
import { buildSeed, typeById, CONSTRUCTION_STEPS, REQUEST_FLOW, APPROVAL_STEPS, USERS, userById, DEPT_ROLE } from './data.js';

const KEY = 'sp.state.v4';
export let state;
export let me = null;
const listeners = new Set();
export const onChange = fn => listeners.add(fn);
const emit = () => listeners.forEach(fn => fn());

export function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 4) state = buildSeed();
  try { me = userById(localStorage.getItem('sp.user')) || null; } catch (e) { me = null; }
  persist();
}
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('storage full', e); }
}
export function reset() {
  state = buildSeed(); persist();
  idbClear();
  emit();
}
export function login(uid) {
  me = userById(uid);
  try { localStorage.setItem('sp.user', uid); } catch (e) {}
  audit('a_login', me.name);
}
export function logout() {
  me = null;
  try { localStorage.removeItem('sp.user'); } catch (e) {}
}

// ---------- helpers ----------
export const project = id => state.projects.find(p => p.id === id);
export const request = id => state.requests.find(r => r.id === id);
export const myProjects = () => {
  if (!me) return [];
  if (me.role === 'owner') return state.projects.filter(p => p.ownerId === me.id);
  if (me.role === 'staff') return state.projects.filter(p => p.supervisors.includes(me.id));
  return state.projects;
};
export const isMinistry = () => me && ['licensing', 'vet', 'planning'].includes(me.role);
export const isInspector = () => me && ['inspector', 'freelancer'].includes(me.role);
export const isCertified = uid => !!state.training[uid]?.cert;
export const currentCycle = p => p.cycles[p.cycles.length - 1];
export const constructionDone = p => CONSTRUCTION_STEPS.every(s => p.construction[s]?.status === 'done');

export function currentStage(req) {
  const flow = REQUEST_FLOW[req.kind];
  if (flow.some(s => req.stages[s] === 'rejected')) return 'rejected';
  const s = flow.find(s => req.stages[s] === 'pending');
  return s || 'approved';
}
export function awaitingMe(req) {
  if (!me) return false;
  const s = currentStage(req);
  if (s === 'approved' || s === 'rejected') return false;
  if (s === 'inspection') return isInspector() && req.assignedTo === me.id;
  return DEPT_ROLE[s].includes(me.role);
}

export function audit(action, target) {
  state.audit.unshift({ at: Date.now(), user: me?.id, role: me?.role, action, target });
  state.audit = state.audit.slice(0, 400);
  persist();
}
export function notify(to, key, ref, sms = false) {
  state.notifications.unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), to, at: Date.now(), key, ref, read: false, sms });
  persist();
}
export const myNotifications = () => state.notifications.filter(n => n.to === me?.id);
export function markAllRead() { myNotifications().forEach(n => n.read = true); persist(); emit(); }

async function seal(obj) {
  const data = new TextEncoder().encode(JSON.stringify(obj));
  try {
    const h = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let x = 0; for (const b of data) x = (x * 31 + b) >>> 0; return x.toString(16).padStart(16, '0');
  }
}

function nextReqId() { state.seq += 1; return `SLM-2026-${String(state.seq).padStart(4, '0')}`; }

export function createRequest(p, kind, extra = {}) {
  const flow = REQUEST_FLOW[kind];
  const stages = {};
  flow.forEach((s, i) => stages[s] = i === 0 ? 'pending' : 'waiting');
  const req = { id: nextReqId(), projectId: p.id, kind, createdAt: Date.now(), stages, assignedTo: flow[0] === 'inspection' ? pickInspector() : null, history: [], ...extra };
  state.requests.unshift(req);
  // notify first department
  const first = flow[0];
  if (first === 'inspection') notify(req.assignedTo, 'n_assigned', p.name);
  else USERS.filter(u => DEPT_ROLE[first].includes(u.role)).forEach(u => notify(u.id, 'n_newRequest', p.name));
  audit('a_request', p.name);
  persist(); emit();
  return req;
}
function pickInspector() {
  // round-robin between certified supervisors
  const certified = USERS.filter(u => ['inspector', 'freelancer'].includes(u.role) && isCertified(u.id));
  const pool = certified.length ? certified : USERS.filter(u => u.role === 'inspector');
  const counts = pool.map(u => state.requests.filter(r => r.assignedTo === u.id && currentStage(r) === 'inspection').length);
  return pool[counts.indexOf(Math.min(...counts))].id;
}

// ---------- projects ----------
export function createProject({ type, name, region, lat, lng, data, docs, media }) {
  const t = typeById(type);
  const id = 'P' + (1000 + state.projects.length + 1 + Math.floor(Math.random() * 50));
  const p = {
    id, type, name: { ku: name, ar: name, en: name }, ownerName: me.name, ownerId: me.id, region, lat, lng,
    status: 'review', createdAt: Date.now(), licenseNo: null, data, supervisors: [], docs,
    construction: {}, cycles: [], seed360: Math.floor(Math.random() * 99999), lastInspection: null, siteMedia: media || [],
  };
  CONSTRUCTION_STEPS.forEach((s, i) => p.construction[s] = { status: i === 0 ? 'current' : 'pending', records: [] });
  state.projects.push(p);
  audit('a_create_project', p.name);
  const req = createRequest(p, 'new_project');
  return { p, req };
}

export function startCycle(p) {
  const t = typeById(p.type);
  const prev = currentCycle(p);
  const cyc = { no: (prev?.no || 0) + 1, startedAt: Date.now(), steps: {} };
  t.ops.forEach((s, i) => cyc.steps[s] = { status: i === 0 ? 'current' : 'pending', records: [] });
  p.cycles.push(cyc);
  audit('a_new_cycle', p.name);
  persist(); emit();
}

function stepObj(p, phase, step) {
  return phase === 'construction' ? p.construction[step] : currentCycle(p)?.steps[step];
}
function advance(p, phase, step) {
  if (!stepObj(p, phase, step)) return;
  const order = phase === 'construction' ? CONSTRUCTION_STEPS : typeById(p.type).ops;
  const obj = phase === 'construction' ? p.construction : currentCycle(p).steps;
  obj[step].status = 'done';
  const nxt = order[order.indexOf(step) + 1];
  if (nxt && obj[nxt].status === 'pending') obj[nxt].status = 'current';
  if (phase === 'operation' && !nxt) { currentCycle(p).closedAt = Date.now(); }
}

export async function recordStep(p, phase, step, { data = {}, media = [], note = '', gps }) {
  const rec = { id: 'R' + Date.now(), at: Date.now(), by: me.id, role: me.role, gps, data, media, note };
  rec.hash = await seal(rec);
  const s = stepObj(p, phase, step);
  s.records.push(rec);
  audit('a_record_step', p.name);
  const kind = phase === 'operation' && APPROVAL_STEPS[step];
  let req = null;
  if (kind) { s.status = 'awaiting'; req = createRequest(p, kind, { stepRef: { phase, step } }); }
  else advance(p, phase, step);
  if (p.ownerId && p.ownerId !== me.id) notify(p.ownerId, 'n_step', p.name, true);
  persist(); emit();
  return { rec, req };
}

export function requestInspectionFor(p, phase, step) {
  const kind = step === 'final_license' ? 'final_license' : step === 'final_inspection' ? 'final_inspection' : 'construction_inspection';
  const s = stepObj(p, phase, step);
  s.status = 'awaiting';
  return createRequest(p, kind, { stepRef: { phase, step } });
}

// ---------- decisions ----------
export function decide(req, dept, decision, note = '') {
  const flow = REQUEST_FLOW[req.kind];
  req.stages[dept] = decision;
  req.history.push({ dept, decision, at: Date.now(), by: me.id, note });
  const p = project(req.projectId);
  audit(decision === 'approved' ? 'a_approve' : 'a_reject', p.name);
  if (decision === 'approved') {
    const nxt = flow[flow.indexOf(dept) + 1];
    if (nxt) {
      req.stages[nxt] = 'pending';
      USERS.filter(u => DEPT_ROLE[nxt].includes(u.role)).forEach(u => nxt !== 'inspection' && notify(u.id, 'n_newRequest', p.name));
    } else completeRequest(req, p);
  } else {
    if (req.kind === 'new_project') p.status = 'rejected';
    if (req.stepRef) { const s = stepObj(p, req.stepRef.phase, req.stepRef.step); if (s) s.status = 'current'; }
    if (p.ownerId) notify(p.ownerId, 'n_rejected', p.name, true);
  }
  persist(); emit();
}

function completeRequest(req, p) {
  const rec = { id: 'R' + Date.now(), at: Date.now(), by: me.id, role: me.role, gps: null, data: { request: req.id }, media: [], note: '', hash: (Date.now()).toString(16) + 'a1' };
  switch (req.kind) {
    case 'new_project':
      p.status = 'construction';
      p.construction.initial_license.records.push(rec);
      advance(p, 'construction', 'initial_license');
      if (p.construction.initial_inspection.records.length) advance(p, 'construction', 'initial_inspection');
      break;
    case 'final_license':
      p.construction.final_license.records.push(rec);
      advance(p, 'construction', 'final_license');
      p.status = 'licensed';
      p.licenseNo = `SUL-${p.type.slice(0, 3).toUpperCase()}-${2000 + Math.floor(Math.random() * 900 + 100)}`;
      if (!p.cycles.length) { const was = me; startCycle(p); }
      if (p.ownerId) notify(p.ownerId, 'n_license', p.name, true);
      break;
    default:
      if (req.stepRef) {
        const s = stepObj(p, req.stepRef.phase, req.stepRef.step);
        if (s && s.status !== 'done') advance(p, req.stepRef.phase, req.stepRef.step);
      }
  }
  if (p.ownerId && req.kind !== 'final_license') notify(p.ownerId, 'n_approved', p.name, true);
}

export async function submitInspection(req, report) {
  const p = project(req.projectId);
  const rec = { id: 'R' + Date.now(), at: Date.now(), by: me.id, role: me.role, gps: report.gps, data: { checklist: report.checklist, recommendation: report.recommendation, request: req.id }, media: report.media, note: report.note, signature: report.signature };
  rec.hash = await seal(rec);
  p.lastInspection = Date.now();
  // where the inspection record lives
  let target = null;
  if (req.kind === 'new_project') target = p.construction.initial_inspection;
  else if (req.stepRef) target = stepObj(p, req.stepRef.phase, req.stepRef.step);
  if (target) target.records.push(rec);
  else { p.extraInspections = p.extraInspections || []; p.extraInspections.push(rec); }
  audit('a_inspect', p.name);
  if (p.ownerId) notify(p.ownerId, 'n_inspected', p.name, true);
  decide(req, 'inspection', report.recommendation === 'rec_reject' ? 'rejected' : 'approved', report.note);
  if (report.recommendation === 'rec_reject' && req.kind !== 'new_project') p.status = p.status === 'licensed' ? 'violation' : p.status;
  persist(); emit();
}

// ---------- training ----------
export function trainingOf(uid) {
  if (!state.training[uid]) state.training[uid] = { watched: [], cert: null };
  return state.training[uid];
}
export function markWatched(lessonId) {
  const tr = trainingOf(me.id);
  if (!tr.watched.includes(lessonId)) tr.watched.push(lessonId);
  persist(); emit();
}
export function issueCert(score) {
  const tr = trainingOf(me.id);
  tr.cert = { no: `SP-CERT-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`, at: Date.now(), score };
  audit('a_certified', me.name);
  persist(); emit();
  return tr.cert;
}
export function findCert(no) {
  for (const [uid, tr] of Object.entries(state.training)) if (tr.cert?.no === no) return { user: userById(uid), cert: tr.cert };
  return null;
}

// ---------- IndexedDB media ----------
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('sp-media', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
export async function putMedia(blob) {
  const id = 'idb:' + Date.now() + Math.random().toString(36).slice(2, 7);
  const d = await db();
  await new Promise((res, rej) => { const tx = d.transaction('m', 'readwrite'); tx.objectStore('m').put(blob, id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
  return id;
}
export async function getMedia(id) {
  const d = await db();
  return new Promise(res => { const tx = d.transaction('m'); const q = tx.objectStore('m').get(id); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
}
async function idbClear() { try { const d = await db(); d.transaction('m', 'readwrite').objectStore('m').clear(); } catch (e) {} }
