// Platforma unui laborator virtual: cod elev, pași cu verificare automată,
// punctaj (încercări), fișa de laborator (tipărire / PDF / JSON / trimitere).
import { makeRng } from './rng.js';
import { CONFIG } from './config.js';

const $ = (sel, el = document) => el.querySelector(sel);
export const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};

const CODE_KEY = 'lvm-cod-elev';
export function getCode() {
  const url = new URLSearchParams(location.search).get('cod');
  if (url) { localStorage.setItem(CODE_KEY, url.toUpperCase()); return url.toUpperCase(); }
  return localStorage.getItem(CODE_KEY);
}

function askCode(lab) {
  return new Promise((resolve) => {
    const inp = h('input', { type: 'text', placeholder: 'de ex. 9E-07', maxlength: 12, autocomplete: 'off' });
    const err = h('div', { class: 'err' });
    const go = () => {
      const v = inp.value.trim().toUpperCase();
      if (!/^[0-9A-Z][0-9A-Z-]{1,11}$/.test(v)) { err.textContent = 'Scrie codul primit de la profesor (litere, cifre și liniuță).'; return; }
      localStorage.setItem(CODE_KEY, v);
      ov.remove();
      resolve(v);
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    const ov = h('div', { class: 'overlay' },
      h('div', { class: 'card' },
        h('div', { class: 'tag' }, `${lab.module} · ${lab.week} · ${lab.date}`),
        h('h2', {}, lab.title),
        h('p', {}, 'Introdu codul tău de elev. Fiecare cod primește alte date, deci rezultatele tale sunt doar ale tale.'),
        inp, err,
        h('button', { class: 'btn primary', onclick: go }, 'Încep laboratorul'),
        h('p', { class: 'small' }, 'Codul nu conține numele tău. Nu se trimite nimic fără acordul tău.')));
    document.body.append(ov);
    setTimeout(() => inp.focus(), 50);
  });
}

// ------------ widget-uri pentru pași ------------
export const W = {
  // întrebare cu variante (una sau mai multe corecte)
  choice(opts, { multi = false } = {}) {
    const box = h('div', { class: 'chips' + (multi ? ' multi' : '') });
    const sel = new Set();
    opts.forEach((o, i) => {
      const b = h('button', { class: 'chip', type: 'button' }, o.label ?? o);
      b.addEventListener('click', () => {
        if (box.classList.contains('locked')) return;
        if (!multi) { sel.clear(); box.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); }
        if (sel.has(i)) { sel.delete(i); b.classList.remove('on'); } else { sel.add(i); b.classList.add('on'); }
      });
      box.append(b);
    });
    box.value = () => [...sel];
    box.mark = (correctIdx) => box.querySelectorAll('.chip').forEach((c, i) => c.classList.toggle('good', correctIdx.includes(i)));
    return box;
  },
  // câmp numeric cu unitate
  number({ unit = 'mm', placeholder = '', width = 7 } = {}) {
    const inp = h('input', { type: 'text', inputmode: 'decimal', placeholder, size: width, class: 'num' });
    const wrap = h('span', { class: 'numwrap' }, inp, unit ? h('span', { class: 'unit' }, unit) : null);
    wrap.value = () => {
      const t = inp.value.trim().replace(',', '.');
      if (t === '') return NaN;
      return Number(t);
    };
    wrap.input = inp;
    return wrap;
  },
  select(options, { placeholder = 'alege…' } = {}) {
    const s = h('select', {}, h('option', { value: '' }, placeholder), ...options.map((o, i) => h('option', { value: String(i) }, o.label ?? o)));
    s.valueIdx = () => (s.value === '' ? -1 : Number(s.value));
    return s;
  },
  // ordonare prin atingere: apeși pe carduri în ordinea corectă
  order(items) {
    const pool = h('div', { class: 'pool' });
    const seq = h('ol', { class: 'seq' });
    const picked = [];
    const render = () => {
      pool.innerHTML = ''; seq.innerHTML = '';
      items.forEach((it, i) => {
        if (picked.includes(i)) return;
        pool.append(h('button', { class: 'card-item', type: 'button', onclick: () => { if (wrap.locked) return; picked.push(i); render(); } }, it.label ?? it));
      });
      picked.forEach((i, k) => {
        seq.append(h('li', {}, h('span', {}, items[i].label ?? items[i]),
          h('button', { class: 'x', type: 'button', title: 'scoate', onclick: () => { if (wrap.locked) return; picked.splice(k, 1); render(); } }, '×')));
      });
      if (!picked.length) seq.append(h('li', { class: 'ph' }, 'Atinge cardurile de mai sus în ordinea corectă…'));
    };
    const wrap = h('div', { class: 'orderw' }, pool, seq);
    render();
    wrap.value = () => picked.slice();
    wrap.setValue = (arr) => { picked.length = 0; picked.push(...arr); render(); };
    return wrap;
  },
  note(html, cls = '') { return h('div', { class: 'note ' + cls, html }); },
};

// ------------ laboratorul ------------
export async function runLab(lab) {
  document.title = `${lab.title} · Laborator virtual`;
  const code = getCode() || (await askCode(lab));
  const rng = makeRng(`${code}|${lab.id}`);
  const storeKey = `lvm:${lab.id}:${code}`;

  const app = h('div', { class: 'app' });
  const header = h('header', {},
    h('a', { class: 'back', href: '../', title: 'Toate laboratoarele' }, '←'),
    h('div', { class: 'ttl' }, h('div', { class: 'tag' }, `${lab.module} · ${lab.week} · ${lab.date}`), h('h1', {}, lab.title)),
    h('div', { class: 'who' }, h('span', { class: 'code' }, code), h('button', { class: 'link', onclick: () => { localStorage.removeItem(CODE_KEY); location.reload(); } }, 'schimbă')));
  const viewport = h('div', { class: 'viewport' });
  const hint3d = h('div', { class: 'hint3d' }, 'Rotește: trage · Zoom: rotiță / două degete · Atinge o piesă pentru detalii');
  viewport.append(hint3d);
  const panel = h('aside', { class: 'panel' });
  const steps = h('div', { class: 'steps' });
  const body = h('div', { class: 'stepbody' });
  const progress = h('div', { class: 'progress' }, h('div', { class: 'bar' }));
  panel.append(progress, steps, body);
  app.append(header, h('main', {}, viewport, panel));
  document.body.append(app);

  const ctx = { lab, code, rng, data: {}, answers: {}, results: {}, viewport, panel, h, W };
  ctx.data = lab.data ? lab.data(rng, code) : {};
  ctx.toast = (msg, kind = '') => {
    const t = h('div', { class: 'toast ' + kind }, msg);
    document.body.append(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3200);
  };
  ctx.info = (title, text) => {
    const box = h('div', { class: 'info3d' }, h('b', {}, title), text ? h('div', {}, text) : null, h('button', { class: 'x', onclick: () => box.remove() }, '×'));
    viewport.querySelectorAll('.info3d').forEach((x) => x.remove());
    viewport.append(box);
  };

  await lab.setup?.(ctx);

  const saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
  if (saved && saved.results) Object.assign(ctx.results, saved.results);

  const all = [...lab.steps, { id: '_fisa', title: 'Fișa de laborator', final: true }];
  let current = 0;
  const persist = () => localStorage.setItem(storeKey, JSON.stringify({ results: ctx.results, t: Date.now() }));

  const totalPoints = lab.steps.reduce((s, x) => s + (x.points || 10), 0);
  const score = () => lab.steps.reduce((s, x) => s + (ctx.results[x.id]?.points || 0), 0);

  function drawTabs() {
    steps.innerHTML = '';
    all.forEach((st, i) => {
      const r = ctx.results[st.id];
      const cls = ['tab', i === current ? 'cur' : '', r?.done ? (r.points >= (st.points || 10) * 0.99 ? 'ok' : 'part') : ''].join(' ');
      steps.append(h('button', { class: cls, onclick: () => show(i), title: st.title }, st.final ? '✎' : String(i + 1)));
    });
    const doneN = lab.steps.filter((s) => ctx.results[s.id]?.done).length;
    $('.bar', progress).style.width = `${(doneN / lab.steps.length) * 100}%`;
  }

  function show(i) {
    current = i;
    const st = all[i];
    drawTabs();
    body.innerHTML = '';
    if (st.final) { renderFisa(); return; }
    const pts = st.points || 10;
    body.append(h('div', { class: 'steph' }, h('span', { class: 'n' }, `Pasul ${i + 1} din ${lab.steps.length}`), h('span', { class: 'pts' }, `${pts} p`)));
    body.append(h('h2', {}, st.title));
    if (st.intro) body.append(h('div', { class: 'intro', html: st.intro }));
    const area = h('div', { class: 'area' });
    body.append(area);
    const api = st.render(area, ctx) || {};
    const fb = h('div', { class: 'fb' });
    const r = ctx.results[st.id] || { tries: 0, done: false, points: 0 };
    const checkBtn = h('button', { class: 'btn primary' }, 'Verifică');
    const nextBtn = h('button', { class: 'btn', onclick: () => show(i + 1) }, i + 1 < all.length - 1 ? 'Pasul următor →' : 'Vezi fișa de laborator →');
    const solBtn = h('button', { class: 'btn ghost' }, 'Arată rezolvarea');
    const lock = () => { area.classList.add('locked'); area.querySelectorAll('input,select').forEach((e) => (e.disabled = true)); area.querySelectorAll('.chips,.orderw').forEach((e) => { e.classList.add('locked'); e.locked = true; }); checkBtn.disabled = true; };
    const finish = (pointsEarned, msgHtml, kind) => {
      r.done = true; r.points = pointsEarned; ctx.results[st.id] = r; persist();
      fb.className = 'fb ' + kind; fb.innerHTML = msgHtml;
      lock(); drawTabs();
      api.onDone?.(r);
    };
    checkBtn.addEventListener('click', () => {
      const res = st.check(ctx, api);
      if (res.incomplete) { fb.className = 'fb warn'; fb.innerHTML = res.msg || 'Completează toate răspunsurile.'; return; }
      r.tries += 1;
      ctx.results[st.id] = r;
      const frac = res.frac ?? (res.ok ? 1 : 0);
      if (res.ok || frac >= 0.999) {
        const mult = r.tries === 1 ? 1 : r.tries === 2 ? 0.7 : 0.4;
        r.answer = res.record;
        finish(Math.round(pts * mult * 10) / 10, `✔ Corect${r.tries > 1 ? ` (încercarea ${r.tries})` : ''}. ${res.msg || ''}`, 'good');
      } else if (r.tries >= 3) {
        r.answer = res.record;
        const partial = Math.round(pts * frac * 0.4 * 10) / 10;
        finish(partial, `✘ Ai folosit cele 3 încercări. ${res.msg || ''}<div class="sol">${st.solution ? st.solution(ctx) : ''}</div>`, 'bad');
        api.showSolution?.();
      } else {
        fb.className = 'fb bad';
        fb.innerHTML = `✘ Mai încearcă (încercarea ${r.tries} din 3). ${res.msg || ''}`;
        persist();
      }
    });
    solBtn.addEventListener('click', () => {
      if (!confirm('Dacă vezi rezolvarea, primești 0 puncte la acest pas. Continui?')) return;
      finish(0, `Rezolvarea: <div class="sol">${st.solution ? st.solution(ctx) : ''}</div>`, 'bad');
      api.showSolution?.();
    });
    const actions = h('div', { class: 'actions' }, checkBtn, nextBtn, st.solution ? solBtn : null);
    body.append(fb, actions);
    if (r.done) {
      lock();
      fb.className = 'fb ' + (r.points >= pts * 0.99 ? 'good' : 'bad');
      fb.innerHTML = `Pas rezolvat: ${r.points} / ${pts} p.` + (st.solution ? `<div class="sol">${st.solution(ctx)}</div>` : '');
      api.restore?.(r);
    }
    st.onShow?.(ctx, api);
    body.scrollTop = 0;
  }

  function grade() {
    const frac = score() / totalPoints;
    return Math.max(1, Math.round((1 + 9 * frac) * 100) / 100);
  }

  function renderFisa() {
    const doneN = lab.steps.filter((s) => ctx.results[s.id]?.done).length;
    const rows = lab.steps.map((s, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, s.title),
      h('td', {}, ctx.results[s.id]?.done ? `${ctx.results[s.id].points}` : '—'), h('td', {}, String(s.points || 10)),
      h('td', {}, String(ctx.results[s.id]?.tries || 0))));
    const extra = lab.fisaExtra ? lab.fisaExtra(ctx) : null;
    const fisa = h('div', { class: 'fisa' },
      h('div', { class: 'fisa-h' },
        h('div', {}, h('b', {}, 'FIȘĂ DE LABORATOR VIRTUAL'), h("div", {}, `${lab.school || CONFIG.SCHOOL}`)),
        h('div', { class: 'right' }, `Cod elev: `, h('b', {}, code), h('br'), `Data: ${new Date().toLocaleDateString('ro-RO')}`)),
      h('h3', {}, lab.title),
      h('div', { class: 'meta' }, `${lab.module} · ${lab.week} · laborator tehnologic (LT) · ${lab.date}`),
      h('p', {}, h('b', {}, 'Scopul lucrării: '), lab.goal),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Pasul'), h('th', {}, 'Puncte'), h('th', {}, 'Max.'), h('th', {}, 'Încercări'))), h('tbody', {}, rows)),
      extra,
      h('div', { class: 'total' }, `Total: ${Math.round(score() * 10) / 10} / ${totalPoints} puncte`, h('span', { class: 'grade' }, `Nota (orientativ): ${grade().toFixed(2)}`)),
      lab.paperTask ? h('div', { class: 'paper' }, h('b', {}, 'De lucrat pe hârtie / în atelier: '), lab.paperTask) : null,
      h('div', { class: 'sign' }, h('span', {}, 'Semnătura elevului: ____________'), h('span', {}, 'Profesor: ____________')));
    body.append(h('h2', {}, 'Fișa de laborator'));
    if (doneN < lab.steps.length) body.append(W.note(`Ai rezolvat ${doneN} din ${lab.steps.length} pași. Pașii nerezolvați primesc 0 puncte.`, 'warn'));
    body.append(fisa);
    const payload = () => ({ lab: lab.id, title: lab.title, code, date: new Date().toISOString(), points: score(), max: totalPoints, grade: grade(), steps: lab.steps.map((s) => ({ id: s.id, title: s.title, ...(ctx.results[s.id] || {}) })) });
    const acts = h('div', { class: 'actions' },
      h('button', { class: 'btn primary', onclick: () => window.print() }, 'Tipărește / salvează PDF'),
      h('button', { class: 'btn', onclick: () => {
        const blob = new Blob([JSON.stringify(payload(), null, 2)], { type: 'application/json' });
        const a = h('a', { href: URL.createObjectURL(blob), download: `${lab.id}_${code}.json` }); a.click();
      } }, 'Descarcă rezultatul (.json)'));
    if (CONFIG.SUBMIT_URL) {
      const sb = h('button', { class: 'btn', onclick: async () => {
        sb.disabled = true; sb.textContent = 'Se trimite…';
        try {
          await fetch(CONFIG.SUBMIT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload()) });
          sb.textContent = 'Trimis ✔';
        } catch (e) { sb.textContent = 'Eroare – încearcă din nou'; sb.disabled = false; }
      } }, 'Trimite profesorului');
      acts.append(sb);
    }
    body.append(acts);
    body.append(h('div', { class: 'printonly' }));
  }

  show(Math.max(0, lab.steps.findIndex((s) => !ctx.results[s.id]?.done)));
  if (lab.steps.every((s) => ctx.results[s.id]?.done)) show(all.length - 1);
  return ctx;
}
