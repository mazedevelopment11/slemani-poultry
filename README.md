# Slemani Poultry — سیستەمی پەلەوەری سلێمانی

Installable web app (PWA) built from *Slemani_Poultry_System_Proposal_KU_1.pdf* for the
Sulaimani Directorate of Agriculture. Kurdish Sorani (default, RTL), Arabic and English.
Works on phone, tablet and desktop; "Install app" adds it to the home screen like a native app.

## Run
    python3 -m http.server 9800 --directory slemani-poultry     # → http://localhost:9800

No build step, no backend. Data is demo data kept in the browser (localStorage + IndexedDB
for photos/videos). Settings → "Reset demo data" restores the seed.

## What's in it (mapped to the proposal)
- §2 Ten project types, each with its own fields, checklist items and operation steps (`js/data.js` → `TYPES`)
- §3 Seven demo accounts / roles: owner, project supervisor, gov supervisor, freelancer, ministry approvals / vet / planning
- §4 Construction phase (4 steps) + operation cycle per type; every record sealed with time, GPS and a SHA-256 fingerprint;
  photos/videos from the camera are stamped with time + GPS; SMS + in-app notifications (SMS is simulated)
- §5 Screens: cycle stepper, owner dashboard, field inspection (checklist + photos + signature), ministry approval queue
- §6 Map of all projects: type-coloured pins, clustering, filters, search, satellite layer, popup + 360° view
- §7 Training videos (simulated lesson player), online test (70%), e-certificate with QR + public verify page;
  freelancers can't receive inspections until certified
- Audit log, province statistics, CSV export, new-project wizard (details → map pin → documents → review)

## Files
`index.html` shell · `css/app.css` · `js/app.js` router/shell · `js/views.js` screens · `js/map.js` ·
`js/training.js` · `js/store.js` state & workflow rules · `js/data.js` reference data + seed · `js/i18n.js` translations ·
`sw.js` offline cache · `manifest.webmanifest` + `icons/`

## Next for production
Real backend + database (Postgres), real SMS gateway, user accounts/OTP, real 360° photos and training videos,
native wrappers (Capacitor) if App Store / Play Store listing is wanted.
