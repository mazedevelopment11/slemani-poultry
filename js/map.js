import { t, tr, num, fmtDate } from './i18n.js';
import { TYPES, typeById, REGIONS } from './data.js';
import * as store from './store.js';
import { icon, esc, $, $$, statusBadge, regionName, fmtGps, typeChip } from './ui.js';
import { pinIcon, open360 } from './views.js';

export function viewMap(q = {}) {
  const P = store.state.projects;
  const html = `
  <div class="map-page">
    <div id="bigmap"></div>
    <button class="btn map-filter-btn" data-ftoggle>${icon('filter')} ${t('filters')}</button>
    <aside class="map-panel" id="mpanel">
      <div class="mp-h"><b>${t('filters')}</b><button class="icon-btn" data-ftoggle aria-label="${t('close')}">${icon('x')}</button></div>
      <label class="search">${icon('search')}<input id="msearch" type="search" placeholder="${t('search')}"></label>
      <p class="mp-l">${t('type')}</p>
      <div class="mp-types">${TYPES.map(tp => `<label class="mp-type"><input type="checkbox" value="${tp.id}" checked data-mt><i style="background:${tp.color}"></i><span>${tp.icon} ${t('ptShort_' + tp.id)}</span><em>${num(P.filter(p => p.type === tp.id).length)}</em></label>`).join('')}</div>
      <p class="mp-l">${t('region')}</p>
      <select id="mregion" class="sel-sm block"><option value="">${t('allRegions')}</option>${REGIONS.map(r => `<option value="${r.id}">${esc(tr(r.name))}</option>`).join('')}</select>
      <p class="mp-l">${t('byStatus')}</p>
      <div class="chips wrap">${['licensed', 'construction', 'review', 'violation'].map(s => `<button class="chip on" data-ms="${s}">${t('st_' + s)}</button>`).join('')}</div>
      <p class="muted sm mt" id="mcount"></p>
    </aside>
    <div class="map-layers seg">
      <button data-layer="street" class="on">${icon('map')} ${t('streets')}</button>
      <button data-layer="sat">${icon('layers')} ${t('satellite')}</button>
    </div>
  </div>`;

  const mount = view => {
    if (!window.L) { $('#bigmap', view).innerHTML = '<p class="pad">Map library failed to load (offline?)</p>'; return; }
    const map = L.map($('#bigmap', view), { zoomControl: false, attributionControl: true }).setView([35.55, 45.35], 9);
    L.control.zoom({ position: document.documentElement.dir === 'rtl' ? 'bottomright' : 'bottomleft' }).addTo(map);
    const street = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: '© Esri' });
    const cluster = L.markerClusterGroup ? L.markerClusterGroup({
      showCoverageOnHover: false, maxClusterRadius: 48,
      iconCreateFunction: c => L.divIcon({ className: 'clus', html: `<span>${num(c.getChildCount())}</span>`, iconSize: [40, 40] }),
    }) : L.layerGroup();
    map.addLayer(cluster);
    const markers = new Map();
    for (const p of P) {
      const m = L.marker([p.lat, p.lng], { icon: pinIcon(p.type) });
      m.bindPopup(() => popupHtml(p), { maxWidth: 300, minWidth: 260, className: 'ppop', ...padOpts() });
      markers.set(p.id, m);
    }
    const st = { types: new Set(TYPES.map(t => t.id)), region: '', statuses: new Set(['licensed', 'construction', 'review', 'violation']), q: '' };
    const apply = () => {
      cluster.clearLayers();
      const s = st.q.trim().toLowerCase();
      const vis = P.filter(p => st.types.has(p.type) && (!st.region || p.region === st.region) && st.statuses.has(p.status) &&
        (!s || [p.name.ku, p.name.en, p.name.ar, p.id, tr(p.ownerName)].join(' ').toLowerCase().includes(s)));
      vis.forEach(p => cluster.addLayer(markers.get(p.id)));
      $('#mcount', view).textContent = `${t('showing')}: ${num(vis.length)} / ${num(P.length)}`;
      return vis;
    };
    apply();
    view.addEventListener('change', e => {
      if (e.target.matches('[data-mt]')) { e.target.checked ? st.types.add(e.target.value) : st.types.delete(e.target.value); apply(); }
      if (e.target.id === 'mregion') {
        st.region = e.target.value; apply();
        const r = REGIONS.find(r => r.id === st.region);
        map.flyTo(r ? r.c : [35.55, 45.35], r ? 11 : 9, { duration: 0.8 });
      }
    });
    $('#msearch', view).addEventListener('input', e => { st.q = e.target.value; const vis = apply(); if (st.q && vis.length === 1) { const m = markers.get(vis[0].id); cluster.zoomToShowLayer ? cluster.zoomToShowLayer(m, () => m.openPopup()) : m.openPopup(); } });
    view.addEventListener('click', e => {
      const sBtn = e.target.closest('[data-ms]');
      if (sBtn) { const s = sBtn.dataset.ms; st.statuses.has(s) ? st.statuses.delete(s) : st.statuses.add(s); sBtn.classList.toggle('on'); apply(); }
      const l = e.target.closest('[data-layer]');
      if (l) { $$('[data-layer]', view).forEach(b => b.classList.toggle('on', b === l)); if (l.dataset.layer === 'sat') { map.removeLayer(street); sat.addTo(map); } else { map.removeLayer(sat); street.addTo(map); } }
      if (e.target.closest('[data-ftoggle]')) $('#mpanel', view).classList.toggle('open');
      const b360 = e.target.closest('[data-p360]');
      if (b360) open360(store.project(b360.dataset.p360));
    });
    // Leaflet stops click propagation inside popups, so bind directly
    map.on('popupopen', e => {
      e.popup.getElement().querySelectorAll('[data-p360]').forEach(b => b.onclick = () => open360(store.project(b.dataset.p360)));
    });
    if (q.p && markers.get(q.p)) {
      const p = store.project(q.p); const m = markers.get(q.p);
      map.setView([p.lat, p.lng], 14);
      setTimeout(() => cluster.zoomToShowLayer ? cluster.zoomToShowLayer(m, () => m.openPopup()) : m.openPopup(), 300);
    }
    if (!q.p) map.fitBounds(L.latLngBounds(P.map(p => [p.lat, p.lng])), { padding: [30, 30] });
    setTimeout(() => map.invalidateSize(), 80);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe($('#bigmap', view));
    return () => { ro.disconnect(); map.remove(); };
  };
  return { title: t('nav_map'), html, mount, cls: 'full' };
}

function padOpts() {
  const wide = innerWidth > 860, rtl = document.documentElement.dir === 'rtl';
  const side = wide ? 310 : 16;
  return { autoPanPaddingTopLeft: [rtl ? side : 16, 16], autoPanPaddingBottomRight: [rtl ? 16 : side, 70] };
}

function popupHtml(p) {
  const tp = typeById(p.type);
  const d = p.data;
  const cap = d.capacity || d.hens || d.mothers || d.chicks || d.incubator || d.dailySlaughter || d.grandparents || (d.tph ? d.tph + ' t/h' : '') || d.quantity || '';
  return `<div class="pop">
    <div class="pop-img" data-p360="${p.id}"><div class="pop-sky" style="--c:${tp.color}"><span>${tp.icon}</span></div><span class="pop-360">${icon('rotate')} 360°</span></div>
    <div class="pop-b">
      <div class="row between gap-s"><b>${esc(tr(p.name))}</b>${statusBadge(p.status)}</div>
      ${typeChip(p.type, false)}
      <dl>
        <dt>${t('owner')}</dt><dd>${esc(tr(p.ownerName))}</dd>
        <dt>${t('capacity')}</dt><dd>${typeof cap === 'number' ? num(cap) : esc(cap) || '—'}</dd>
        <dt>${t('region')}</dt><dd>${esc(regionName(p.region))}</dd>
        <dt>${t('lastInspection')}</dt><dd>${p.lastInspection ? fmtDate(p.lastInspection) : '—'}</dd>
        <dt>GPS</dt><dd dir="ltr">${fmtGps([p.lat, p.lng])}</dd>
      </dl>
      <div class="row gap-s"><a class="btn sm" href="#/project/${p.id}">${t('openProject')}</a><button class="btn ghost sm" data-p360="${p.id}">${icon('rotate')} 360°</button></div>
    </div>
  </div>`;
}
