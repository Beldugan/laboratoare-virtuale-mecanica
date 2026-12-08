// M III · S27 · 07.04.2027 — Rulmenți: părți componente, clasificare, simbolizare (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import { BEARINGS } from '../models/rolling.js';
import { makeCaliper, caliperHome, caliperOnLength } from './measure-common.js';

const TIPURI = [...new Set(Object.values(BEARINGS).map((b) => b.tip))];
const PARTS = ['inelul interior', 'inelul exterior', 'corpurile de rostogolire (bilele)', 'colivia'];
const dFromCode = (code) => { const c = code.replace(/\D/g, '').slice(-2); const n = +c; return n === 0 ? 10 : n === 1 ? 12 : n === 2 ? 15 : n === 3 ? 17 : n * 5; };

runLab({
  id: 'm3-s27-rulmenti',
  module: 'Modulul III – Organe de mașini',
  week: 'S27',
  date: '07.04.2027',
  title: 'Rulmenți: părți componente, clasificare și simbolizare',
  goal: 'Recunoști părțile unui rulment, identifici tipul rulmenților după formă și simbol și calculezi diametrul alezajului din simbol, verificându-l cu șublerul.',
  paperTask: 'Completează fișa „mozaic” cu rulmenții identificați: simbol, tip, d, D, B și sarcina preluată.',
  teorie: `<p><b>Rulmentul</b> este un lagăr cu rostogolire: între fus și carcasă se află corpuri care se rostogolesc, deci frecarea este mult mai mică decât la lagărele cu alunecare.</p>
<p><b>Părți</b>: inelul interior (se montează pe fus, cu strângere), inelul exterior (în carcasă), corpurile de rostogolire (bile, role cilindrice, conice, butoi, ace) și colivia (le menține la distanțe egale).</p>
<p><b>Clasificare</b>: după sarcină – radiali, axiali, radial-axiali; după corpurile de rostogolire – cu bile, cu role, cu ace; după numărul de rânduri – pe un rând, pe două rânduri; oscilanți (se adaptează la încovoierea arborelui).</p>
<p><b>Simbolizarea</b> (ISO): primele cifre arată tipul și seria (6 – radial cu bile, 3 – cu role conice, NU – cu role cilindrice, 5 – axial, 1 – oscilant cu bile, NA – cu ace), iar <b>ultimele două cifre</b> dau diametrul alezajului: 00 → 10 mm, 01 → 12, 02 → 15, 03 → 17, de la 04 în sus <b>d = cifrele × 5</b>. Exemple: 6204 → d = 20 (20 × 47 × 14); 6305 → d = 25 (25 × 62 × 17); 30205 → 25 × 52 × 16,25; NU 206 → 30 × 62 × 16; 51105 → 25 × 42 × 11; 1208 → 40 × 80 × 18; NA 4905 → 25 × 42 × 17.</p>
<p><b>Avantaje</b>: frecare mică la pornire, ungere simplă, interschimbabilitate (standardizați). <b>Dezavantaje</b>: zgomot la turații mari, sensibili la șocuri și la murdărie, gabarit radial mai mare.</p>`,
  data(rng) {
    const syms = rng.shuffle(Object.keys(BEARINGS)).slice(0, 4);
    const meas = rng.pick(syms);
    const extra = rng.shuffle(['6002', '6203', '6312', '22210', '7206', '6001', '32008', 'NU 310']).slice(0, 3);
    return { syms, meas, extra };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const a = r.pick(['6208', '6310', '6003']), b = r.pick(['51110', '30212', '6014']);
    return [
      { id: 'd1', text: `Ce diametru are alezajul rulmentului ${a}?`, u: 'mm', ans: dFromCode(a), tol: 0 },
      { id: 'd2', text: `Ce diametru are alezajul rulmentului ${b}?`, u: 'mm', ans: dFromCode(b), tol: 0 },
    ];
  },
  varianta: (ctx) => `Rulmenții tăi: ${ctx.data.syms.join(', ')}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 200, 260], target: [0, 10, 0], bench: 'lab' });
    // rulmentul 6204 explodat, pentru pasul 1
    const ex = BEARINGS['6204'].make(); ex.position.set(-150, 7, -90); st.add(ex); ctx.ex = ex;
    ctx.explode = (k) => {
      const p = ex.userData.parts;
      p.inner.position.y = k * 34; p.balls.position.y = k * 17; p.cage.forEach((c, i) => { c.userData.y0 ??= c.position.y; c.position.y = c.userData.y0 + k * 17; });
      p.outer.position.y = 0;
    };
    ctx.objs = d.syms.map((s, i) => {
      const b = BEARINGS[s].make(); b.position.set(-90 + i * 95, BEARINGS[s].B / 2, 60); st.add(b);
      st.label(b, `${i + 1}`, { offset: [0, BEARINGS[s].B / 2 + 6, -BEARINGS[s].D / 2 - 6], cls: 'acc' });
      return b;
    });
    ctx.C = makeCaliper(st, [200, 2, 160]);
    ctx.look = (i) => { const o = ctx.objs[i]; st.view([o.position.x, 95, o.position.z + 45], [o.position.x, 0, o.position.z]); };
  },

  steps: [
    {
      id: 'parti', title: 'Părțile componente ale rulmentului', points: 20,
      intro: 'Desfă rulmentul 6204 cu glisorul și denumește părțile numerotate.',
      render(el, ctx) {
        const sl = h('input', { type: 'range', min: 0, max: 100, value: 0, style: 'width:100%' });
        sl.addEventListener('input', () => ctx.explode(+sl.value / 100));
        ctx.stage.view([-150, 130, 40], [-150, 18, -90]);
        const ex = ctx.ex; const p = ex.userData.parts;
        ctx.stage.label(p.inner, '1', { offset: [-12, 8, 0], cls: 'acc' });
        ctx.stage.label(p.outer, '2', { offset: [-23, 8, 0], cls: 'acc' });
        ctx.stage.label(p.balls, '3', { offset: [16, 4, 0], cls: 'acc' });
        ctx.stage.label(p.cage[1], '4', { offset: [-21, 2, 0], cls: 'acc' });
        const sels = [0, 1, 2, 3].map(() => W.select(PARTS));
        el.append(sl, h('table', { class: 'tabel grid' }, sels.map((s, i) => h('tr', {}, h('td', {}, `${i + 1}`), h('td', {}, s)))));
        return { sels, showSolution() { sels.forEach((s, i) => s.set(i)); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => '1 inelul interior · 2 inelul exterior · 3 bilele · 4 colivia',
    },
    {
      id: 'identificare', title: 'Identifică rulmenții după formă și simbol', points: 40,
      intro: 'Apasă „Privește” ca să citești simbolul gravat pe fața inelului. Alege tipul și calculează d din ultimele două cifre.',
      render(el, ctx) {
        const rows = ctx.data.syms.map((s, i) => ({ s, i, t: W.select(TIPURI), sym: h('input', { type: 'text', size: 7, placeholder: 'simbol' }), d: W.number({ width: 4 }) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, ''), h('th', {}, 'Simbol'), h('th', {}, 'Tipul'), h('th', {}, 'd')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.sym), h('td', {}, r.t), h('td', {}, r.d)))));
        return { rows, showSolution() { rows.forEach((r) => { r.sym.value = r.s; r.t.set(TIPURI.indexOf(BEARINGS[r.s].tip)); r.d.set(BEARINGS[r.s].d); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const t = r.t.valueIdx(), dv = r.d.value(), sy = r.sym.value.replace(/\s/g, '').toUpperCase();
          if (t < 0 || Number.isNaN(dv) || !sy) return { incomplete: true };
          if (sy === r.s.replace(/\s/g, '')) good++;
          if (t === TIPURI.indexOf(BEARINGS[r.s].tip)) good++;
          if (dv === BEARINGS[r.s].d) good++;
        }
        const n = api.rows.length * 3;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.syms.map((s, i) => `${i + 1}. <b>${s}</b> – ${BEARINGS[s].tip}, d = ${BEARINGS[s].d}`).join('<br>'),
    },
    {
      id: 'masurare', title: 'Verifică dimensiunile cu șublerul', points: 20,
      intro: 'Șublerul se așază pe rulmentul indicat. Citește diametrul exterior D (0,05 mm).',
      render(el, ctx) {
        const d = ctx.data; const b = BEARINGS[d.meas]; const i = d.syms.indexOf(d.meas); const o = ctx.objs[i];
        const C = ctx.C;
        const place = () => caliperOnLength(ctx.stage, C, { x0: o.position.x - b.D / 2, L: b.D, yMid: b.B / 2, zBack: o.position.z - 12 });
        const D = W.number({ width: 5 });
        el.append(W.note(`Rulmentul <b>${i + 1}</b> (${d.meas}). Măsoară diametrul exterior D și compară-l cu catalogul.`), h('div', { class: 'chips' }, h('button', { type: 'button', onclick: place }, 'Așază șublerul')),
          h('div', { class: 'q' }, 'D măsurat ='), D);
        const B = W.number({ width: 5 });
        el.append(h('div', { class: 'q' }, `Din catalog (fila Teorie), lățimea B a rulmentului ${d.meas} este:`), B);
        return { D, B, b, reset: () => caliperHome(C), showSolution() { D.set(b.D); B.set(b.B); } };
      },
      check(ctx, api) {
        const D = api.D.value(), B = api.B.value(); if (Number.isNaN(D) || Number.isNaN(B)) return { incomplete: true };
        const good = (Math.abs(D - api.b.D) <= 0.051) + (Math.abs(B - api.b.B) <= 0.01);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [D, B] };
      },
      solution: (ctx) => { const b = BEARINGS[ctx.data.meas]; return `D = <b>${fmt(b.D)}</b>, B = <b>${fmt(b.B)}</b> mm`; },
    },
    {
      id: 'mozaic', title: 'Fișa mozaic: alți rulmenți din catalog', points: 20,
      render(el, ctx) {
        const rows = ctx.data.extra.map((s) => ({ s, d: W.number({ width: 4 }) }));
        const q = W.choice(['frecare mică la pornire', 'funcționare silențioasă la orice turație', 'rezistă bine la șocuri mari']);
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.s), h('td', {}, 'd = ', r.d)))), h('div', { class: 'q' }, 'Principalul avantaj al rulmenților față de lagărele cu alunecare:'), q);
        return { rows, q, showSolution() { rows.forEach((r) => r.d.set(dFromCode(r.s))); q.setValue([0]); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.d.value()); const q = api.q.value()[0]; if (v.some(Number.isNaN) || q == null) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === dFromCode(r.s)).length + (q === 0);
        const n = api.rows.length + 1;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: v };
      },
      solution: (ctx) => ctx.data.extra.map((s) => `${s} → d = <b>${dFromCode(s)}</b>`).join(' · ') + ' · frecare mică la pornire.',
    },
  ],
});
