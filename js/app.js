import { t, tr, setLang, getLang, applyDir, num } from './i18n.js';
import { USERS } from './data.js';
import * as store from './store.js';
import { icon, esc, $, $$, modal, toast, confirmBox, hydrateMedia, openLightbox, ini } from './ui.js';
import * as V from './views.js';
import { viewMap } from './map.js';
import { viewTraining, viewVerify } from './training.js';

applyDir();
store.load();

const NAV = {
  owner: ['dashboard', 'projects', 'new', 'map', 'training', 'notifications'],
  staff: ['dashboard', 'projects', 'map', 'training', 'notifications'],
  inspector: ['dashboard', 'inspections', 'projects', 'map', 'training', 'notifications'],
  freelancer: ['dashboard', 'inspections', 'training', 'map', 'notifications'],
  licensing: ['dashboard', 'queue', 'map', 'projects', 'reports', 'audit', 'training', 'notifications'],
  vet: ['dashboard', 'queue', 'map', 'projects', 'reports', 'audit', 'training', 'notifications'],
  planning: ['dashboard', 'queue', 'map', 'projects', 'reports', 'audit', 'training', 'notifications'],
};
const NAV_ICON = { dashboard: 'dashboard', projects: 'projects', new: 'plus', inspections: 'inspect', queue: 'queue', map: 'map', reports: 'chart', training: 'play', notifications: 'bell', audit: 'log' };
const ROUTE_OF = { dashboard: 'dash', notifications: 'notifications' };

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $$('.install-btn').forEach(b => b.hidden = false); });
window.addEventListener('appinstalled', () => { toast(t('installed')); deferredInstall = null; });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function unread() { return store.myNotifications().filter(n => !n.read).length; }
function queueCount() { return store.state.requests.filter(store.awaitingMe).length; }

function langSwitch() {
  const L = getLang();
  return `<div class="seg lang" role="group" aria-label="${t('language')}">${['ku', 'ar', 'en'].map(l => `<button data-lang="${l}" class="${l === L ? 'on' : ''}">${{ ku: 'کوردی', ar: 'عربي', en: 'EN' }[l]}</button>`).join('')}</div>`;
}

function renderLogin() {
  document.body.className = 'is-login';
  $('#app').innerHTML = `
  <div class="login">
    <div class="login-hero">
      <div class="login-top">${brand()}${langSwitch()}</div>
      <div class="login-copy">
        <h1>${t('tagline')}</h1>
        <div class="login-chain">${['hatchery', 'broiler', 'feed', 'lab', 'slaughter'].map(k => `<span>${{ hatchery: '🐥', broiler: '🐔', feed: '🌾', lab: '🔬', slaughter: '🏭' }[k]} ${t('ptShort_' + k)}</span>`).join('<i>←</i>')}</div>
      </div>
      <div class="login-stats">
        <div><b>${num(store.state.projects.length)}</b><span>${t('registeredProjects')}</span></div>
        <div><b>١٠</b><span>${t('type')}</span></div>
        <div><b>${num(15)}</b><span>${t('region')}</span></div>
      </div>
    </div>
    <div class="login-panel">
      <h2>${t('chooseAccount')}</h2>
      <p class="muted sm">${t('demoNote')}</p>
      <div class="acct-list">
        ${USERS.map(u => `<button class="acct" data-login="${u.id}">
          <span class="avatar r-${u.role}">${esc(ini(u))}</span>
          <span class="acct-t"><b>${esc(tr(u.name))}</b><small>${t('role_' + u.role)}</small><em>${t('roleDesc_' + u.role)}</em></span>
          ${icon('chevron', 'flip')}
        </button>`).join('')}
      </div>
      <div class="login-foot">
        ${!standalone() ? `<button class="btn ghost sm" data-install-help>${icon('download')} ${t('installApp')}</button>` : ''}
      </div>
    </div>
  </div>`;
}

function brand(light = false) {
  return `<a class="brand ${light ? 'light' : ''}" href="#/dash"><span class="brand-mark"><img src="icons/icon.svg" alt=""></span><span class="brand-t"><b>${t('appName')}</b><small>${t('appSub')}</small></span></a>`;
}

function shell() {
  const me = store.me;
  const items = NAV[me.role];
  const badge = k => k === 'notifications' ? unread() : k === 'queue' ? queueCount() : k === 'inspections' ? (store.isCertified(me.id) ? store.state.requests.filter(store.awaitingMe).length : 0) : 0;
  const link = (k, cls = '') => { const b = badge(k); return `<a href="#/${ROUTE_OF[k] || k}" data-nav="${k}" class="${cls}">${icon(NAV_ICON[k])}<span>${t('nav_' + k)}</span>${b ? `<em class="dot">${num(b)}</em>` : ''}</a>`; };
  const mobileItems = items.filter(k => k !== 'notifications').slice(0, 4);
  return `
  <aside class="side">
    ${brand(true)}
    <nav class="side-nav">${items.map(k => link(k)).join('')}</nav>
    <div class="side-foot">
      <button class="btn ghost-light sm install-btn" ${deferredInstall ? '' : 'hidden'}>${icon('download')} ${t('installApp')}</button>
      <a href="#/settings" data-nav="settings">${icon('globe')}<span>${t('settings')}</span></a>
    </div>
  </aside>
  <div class="main">
    <header class="top">
      <div class="top-l"><a class="m-brand" href="#/dash"><img src="icons/icon.svg" alt=""></a><h1 id="page-title"></h1></div>
      <div class="top-r">
        ${langSwitch()}
        <a class="icon-btn" href="#/notifications" aria-label="${t('nav_notifications')}">${icon('bell')}${unread() ? `<em class="dot">${num(unread())}</em>` : ''}</a>
        <button class="me" data-me><span class="avatar r-${me.role}">${esc(ini(me))}</span><span class="me-t"><b>${esc(tr(me.name))}</b><small>${t('role_' + me.role)}</small></span></button>
      </div>
    </header>
    <main id="view" tabindex="-1"></main>
  </div>
  <nav class="tabbar">${mobileItems.map(k => link(k)).join('')}<a href="#/settings" data-nav="settings">${icon('more')}<span>${t('more')}</span></a></nav>`;
}

let currentCleanup = null;
async function route() {
  const hash = location.hash.slice(2) || 'dash';
  const [path, query] = hash.split('?');
  const parts = path.split('/');
  const q = Object.fromEntries(new URLSearchParams(query || ''));

  if (parts[0] === 'verify') { // public
    document.body.className = 'is-public';
    $('#app').innerHTML = `<div class="public">${brand()}<div id="view"></div></div>`;
    const v = viewVerify(parts[1]);
    $('#view').innerHTML = v.html;
    return;
  }
  if (!store.me) { renderLogin(); return; }
  document.body.className = 'is-app role-' + store.me.role;
  if (!$('.side')) $('#app').innerHTML = shell();
  else refreshChrome();

  $('#modal-root').innerHTML = '';
  if (currentCleanup) { try { currentCleanup(); } catch (e) {} currentCleanup = null; }
  let v;
  switch (parts[0]) {
    case 'dash': v = V.viewDashboard(); break;
    case 'projects': v = V.viewProjects(q); break;
    case 'project': v = V.viewProject(parts[1], parts[2] || 'overview'); break;
    case 'new': v = V.viewNew(parts[1]); break;
    case 'inspections': v = V.viewInspections(); break;
    case 'inspect': v = V.viewInspect(parts[1]); break;
    case 'queue': v = V.viewQueue(q); break;
    case 'map': v = viewMap(q); break;
    case 'reports': v = V.viewReports(); break;
    case 'training': v = viewTraining(parts[1]); break;
    case 'notifications': v = V.viewNotifications(); break;
    case 'audit': v = V.viewAudit(); break;
    case 'settings': v = viewSettings(); break;
    default: v = V.viewDashboard();
  }
  const navKey = { dash: 'dashboard', project: 'projects', inspect: 'inspections' }[parts[0]] || parts[0];
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === navKey));
  $('#page-title').textContent = v.title || '';
  document.title = `${v.title ? v.title + ' · ' : ''}${t('appName')}`;
  const view = $('#view');
  view.className = v.cls || '';
  view.innerHTML = v.html;
  view.scrollTop = 0; window.scrollTo(0, 0);
  hydrateMedia(view);
  if (v.mount) currentCleanup = v.mount(view) || null;
}

function refreshChrome() {
  // re-render shell pieces that hold counts / language
  const app = $('#app');
  const scroll = window.scrollY;
  app.innerHTML = shell();
  window.scrollTo(0, scroll);
}

function viewSettings() {
  const me = store.me;
  return {
    title: t('settings'),
    html: `<div class="narrow">
      <section class="card">
        <div class="profile"><span class="avatar lg r-${me.role}">${esc(ini(me))}</span><div><h2>${esc(tr(me.name))}</h2><p class="muted">${t('role_' + me.role)} · <span dir="ltr">${esc(me.phone)}</span></p>
        ${['inspector', 'freelancer'].includes(me.role) ? `<p>${store.isCertified(me.id) ? `<span class="badge ok">${icon('award')} ${t('certified')}</span>` : `<span class="badge warn">${t('notCertified')}</span>`}</p>` : ''}</div></div>
      </section>
      <section class="card">
        <h3>${t('language')}</h3>${langSwitch()}
      </section>
      <section class="card list-links">
        <a href="#/notifications">${icon('bell')}<span>${t('nav_notifications')}</span>${icon('chevron', 'flip end')}</a>
        <a href="#/training">${icon('play')}<span>${t('nav_training')}</span>${icon('chevron', 'flip end')}</a>
        <a href="#/map">${icon('map')}<span>${t('nav_map')}</span>${icon('chevron', 'flip end')}</a>
        ${store.isMinistry() ? `<a href="#/reports">${icon('chart')}<span>${t('nav_reports')}</span>${icon('chevron', 'flip end')}</a><a href="#/audit">${icon('log')}<span>${t('nav_audit')}</span>${icon('chevron', 'flip end')}</a>` : ''}
        ${!standalone() ? `<button data-install-help>${icon('download')}<span>${t('installApp')}</span>${icon('chevron', 'flip end')}</button>` : ''}
        <button data-reset>${icon('refresh')}<span>${t('resetDemo')}</span>${icon('chevron', 'flip end')}</button>
        <button data-logout class="danger-t">${icon('logout')}<span>${t('signOut')}</span></button>
      </section>
      <p class="muted sm center">${t('appName')} · v1.0 · ${t('demoNote')}</p>
    </div>`,
  };
}

// ---------- global events ----------
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-lang],[data-login],[data-logout],[data-me],[data-reset],.install-btn,[data-install-help],.thumb');
  if (!el) return;
  if (el.dataset.lang) { setLang(el.dataset.lang); $('#app').innerHTML = ''; route(); return; }
  if (el.dataset.login) { store.login(el.dataset.login); location.hash = '#/dash'; route(); return; }
  if (el.hasAttribute('data-logout')) { store.logout(); location.hash = '#/'; route(); return; }
  if (el.hasAttribute('data-me')) { location.hash = '#/settings'; return; }
  if (el.hasAttribute('data-reset')) { if (await confirmBox(t('resetConfirm'))) { store.reset(); toast(t('done')); route(); } return; }
  if (el.classList.contains('install-btn')) { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } return; }
  if (el.hasAttribute('data-install-help')) {
    if (deferredInstall) { deferredInstall.prompt(); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    modal(`<div class="install-help"><img src="icons/icon.svg" alt="" width="72"><h2>${t('installApp')}</h2><p>${ios ? t('installHelpIos') : t('installHelpOther')}</p></div>`);
    return;
  }
  if (el.classList.contains('thumb') && !el.closest('.no-lb') && !el.classList.contains('add')) openLightbox(el);
});

window.addEventListener('hashchange', route);
store.onChange(() => { /* views re-render themselves where needed */ });
window.__sp = { store, route };
route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
