import { t, tr, num, fmtDate } from './i18n.js';
import { LESSONS, QUIZ } from './data.js';
import * as store from './store.js';
import { icon, esc, $, $$, modal, toast, qrSvg } from './ui.js';

const LESSON_SECONDS = 9; // demo speed: each "video" plays in a few seconds

export function viewTraining(sub) {
  const me = store.me;
  const tr_ = store.trainingOf(me.id);
  const doneN = tr_.watched.length;
  const allDone = doneN >= LESSONS.length;
  const isSup = ['inspector', 'freelancer'].includes(me.role);
  const html = `
  <div class="train-hero">
    <div><h2>${t('trainingTitle')}</h2><p>${t('trainingIntro')}</p>
      <div class="prog lg light"><i style="width:${(doneN / LESSONS.length * 100).toFixed(0)}%"></i></div>
      <small>${num(doneN)} / ${num(LESSONS.length)} ${t('videosDone')}</small></div>
    <div class="train-badge ${tr_.cert ? 'ok' : ''}">${icon('award')}<b>${tr_.cert ? t('certified') : t('notCertified')}</b></div>
  </div>
  <div class="grid-2">
    <section class="card">
      <div class="card-h"><h3>${t('nav_training')}</h3></div>
      <ol class="lessons">${LESSONS.map((l, i) => {
        const w = tr_.watched.includes(l.id);
        return `<li class="${w ? 'done' : ''}"><button data-lesson="${l.id}"><span class="les-n">${w ? icon('check') : num(i + 1)}</span><span class="les-t"><b>${esc(tr(l.title))}</b><small>${num(l.mins)} ${t('minutes')}</small></span><span class="les-p">${icon('play')} ${w ? t('rewatch') : t('watch')}</span></button></li>`;
      }).join('')}</ol>
      <p class="muted sm mt">${t('alsoFor')}</p>
    </section>
    <div class="stack">
      <section class="card quiz-card ${allDone ? '' : 'locked'}">
        <div class="card-h"><h3>${t('quiz')}</h3>${allDone ? '' : icon('lock')}</div>
        <p class="muted">${allDone ? `${num(QUIZ.length)} ${t('question')} · ٧٠٪` : t('quizLocked')}</p>
        <button class="btn block" data-quiz ${allDone ? '' : 'disabled'}>${icon('inspect')} ${t('startQuiz')}</button>
      </section>
      ${tr_.cert ? `<section class="card"><div class="card-h"><h3>${t('certificate')}</h3><button class="btn ghost sm" data-print>${icon('download')} ${t('print')}</button></div>${certHtml(me, tr_.cert)}</section>` : ''}
    </div>
  </div>`;
  return {
    title: t('nav_training'), html,
    mount: view => {
      view.addEventListener('click', e => {
        const l = e.target.closest('[data-lesson]'); if (l) playLesson(LESSONS.find(x => x.id === l.dataset.lesson));
        if (e.target.closest('[data-quiz]')) runQuiz();
        if (e.target.closest('[data-print]')) printCert();
      });
    },
  };
}

function playLesson(lesson) {
  const m = modal(`<div class="player">
    <div class="screen"><div class="slide"></div><div class="screen-brand"><img src="icons/icon.svg" alt=""> ${t('appName')}</div><button class="play-big" aria-label="play">${icon('play')}</button></div>
    <div class="ctrl"><div class="prog"><i></i></div><span class="time">0:00</span></div>
    <h2>${esc(tr(lesson.title))}</h2><p class="muted sm">${num(lesson.mins)} ${t('minutes')}</p>
  </div>`, { wide: true, onClose: () => clearInterval(timer) });
  const slide = $('.slide', m.el), bar = $('.ctrl .prog i', m.el), time = $('.time', m.el);
  let timer, s = 0;
  const total = LESSON_SECONDS * 10;
  const tick = () => {
    s++;
    const frac = s / total;
    bar.style.width = (frac * 100) + '%';
    const vs = Math.round(frac * lesson.mins * 60);
    time.textContent = `${Math.floor(vs / 60)}:${String(vs % 60).padStart(2, '0')}`;
    const idx = Math.min(lesson.slides.length - 1, Math.floor(frac * lesson.slides.length));
    if (slide.dataset.i != idx) { slide.dataset.i = idx; slide.innerHTML = `<span class="slide-n">${num(idx + 1)}</span><p>${esc(tr(lesson.slides[idx]))}</p>`; slide.classList.remove('in'); void slide.offsetWidth; slide.classList.add('in'); }
    if (s >= total) {
      clearInterval(timer);
      store.markWatched(lesson.id);
      slide.innerHTML = `<div class="slide-done">${icon('check')}<p>${t('done')}</p></div>`;
      toast(`${tr(lesson.title)} — ${t('done')}`);
      setTimeout(() => { m.close(); window.__sp.route(); }, 1100);
    }
  };
  $('.play-big', m.el).onclick = e => { e.currentTarget.remove(); timer = setInterval(tick, 100); };
}

function runQuiz() {
  let i = 0; const answers = [];
  const m = modal(`<div class="quiz"><div class="quiz-h"><span class="q-n"></span><div class="prog"><i></i></div></div><div class="q-body"></div></div>`, { wide: false });
  const render = () => {
    const q = QUIZ[i];
    $('.q-n', m.el).textContent = `${t('question')} ${num(i + 1)} / ${num(QUIZ.length)}`;
    $('.quiz-h .prog i', m.el).style.width = (i / QUIZ.length * 100) + '%';
    $('.q-body', m.el).innerHTML = `<h2>${esc(tr(q.q))}</h2><div class="answers">${q.a.map((a, j) => `<button class="ans" data-a="${j}"><i>${num(j + 1)}</i>${esc(tr(a))}</button>`).join('')}</div>`;
  };
  m.el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b) {
      answers[i] = +b.dataset.a;
      $$('.ans', m.el).forEach(x => x.classList.toggle('on', x === b));
      setTimeout(() => { i++; if (i < QUIZ.length) render(); else finish(); }, 250);
    }
    if (e.target.closest('[data-retry]')) { i = 0; answers.length = 0; render(); }
    if (e.target.closest('[data-cert]')) { m.close(); window.__sp.route(); }
  });
  const finish = () => {
    const correct = answers.filter((a, j) => a === QUIZ[j].c).length;
    const score = Math.round(correct / QUIZ.length * 100);
    $('.quiz-h .prog i', m.el).style.width = '100%';
    if (score >= 70) {
      const cert = store.issueCert(score);
      $('.q-body', m.el).innerHTML = `<div class="success"><div class="success-i">${icon('award')}</div><h2>${t('passed')}</h2><p class="big-score">${num(score)}٪</p><code class="big">${cert.no}</code><button class="btn block" data-cert>${t('certificate')}</button></div>`;
    } else {
      $('.q-body', m.el).innerHTML = `<div class="success fail"><div class="success-i">${icon('x')}</div><h2>${t('failed')}</h2><p class="big-score">${num(score)}٪</p><button class="btn block" data-retry>${t('startQuiz')}</button></div>`;
    }
  };
  render();
}

function verifyUrl(no) { return `${location.origin}${location.pathname}#/verify/${no}`; }

export function certHtml(user, cert) {
  return `<div class="cert" id="cert">
    <div class="cert-in">
      <div class="cert-top"><img src="icons/icon.svg" alt=""><div><b>${t('appSub')}</b><small>${t('appName')}</small></div></div>
      <h3>${t('certTitle')}</h3>
      <p>${t('certBody')}</p>
      <h2>${esc(tr(user.name))}</h2>
      <p class="sm">${t('certFor')}</p>
      <div class="cert-foot">
        <div><small>${t('certNo')}</small><code>${cert.no}</code><small>${t('date')}: ${fmtDate(cert.at)} · ${t('score')}: ${num(cert.score)}٪</small></div>
        <div class="cert-qr">${qrSvg(verifyUrl(cert.no), 96)}</div>
      </div>
    </div>
  </div>`;
}

function printCert() {
  const el = $('#cert');
  const w = window.open('', '_blank');
  if (!w) { window.print(); return; }
  w.document.write(`<!doctype html><html dir="${document.dir}"><head><meta charset="utf-8"><title>${t('certificate')}</title>${[...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('')}<style>body{background:#fff;padding:24px}</style></head><body>${el.outerHTML}<script>setTimeout(()=>print(),600)<\/script></body></html>`);
  w.document.close();
}

export function viewVerify(no) {
  const f = store.findCert(no);
  return {
    html: `<div class="verify card">
      <h2>${t('verifyCert')}</h2>
      ${f ? `<div class="banner ok">${icon('check')}<div><b>${t('certValid')}</b><p>${esc(tr(f.user.name))} — ${t('role_' + f.user.role)}</p></div></div>${certHtml(f.user, f.cert)}` : `<div class="banner bad">${icon('x')}<div><b>${t('certInvalid')}</b><p><code>${esc(no)}</code></p></div></div>`}
      <p class="center mt"><a class="link" href="#/">${t('appName')}</a></p>
    </div>`,
  };
}
