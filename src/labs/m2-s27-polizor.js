// M II · S27 · 05.04.2027 — Polizarea: marcajul pietrelor, turația maximă, verificarea montării (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { benchGrinder } from '../models/machines.js';

const ABR = { A: 'corindon (electrocorindon) – pentru oțeluri', C: 'carbură de siliciu – pentru fontă, metale neferoase, carburi' };
const DUR = { H: 'moale', K: 'moale', L: 'medie', M: 'medie', N: 'medie', P: 'tare' };
const LIANT = { V: 'ceramic (vitrificat)', B: 'bachelită (rășină)' };
const FAULTS = [
  { k: 'rest', t: 'reazemul este prea departe de piatră (> 3 mm)' },
  { k: 'gasket', t: 'lipsesc garniturile de carton dintre flanșe și piatră' },
  { k: 'flange', t: 'flanșele sunt prea mici (diametrul < D/3)' },
  { k: 'shield', t: 'lipsește ecranul de protecție transparent' },
];

runLab({
  id: 'm2-s27-polizor',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S27',
  date: '05.04.2027',
  title: 'Polizarea: marcajul pietrelor și verificarea montării',
  goal: 'Descifrezi marcajul unei pietre abrazive, calculezi turația maximă admisă și verifici montarea pietrei pe polizor înainte de pornire.',
  paperTask: 'Scrie în caiet marcajul pietrei tale descifrat termen cu termen, calculul turației maxime și lista de verificări înainte de pornire.',
  teorie: `<p>Marcajul unei pietre abrazive, de exemplu <b>200 × 25 × 32 A 60 K 5 V – 35 m/s</b>, înseamnă:</p>
<table class="tabel"><tr><td>200 × 25 × 32</td><td>diametrul exterior D × lățimea × diametrul alezajului (mm)</td></tr>
<tr><td>A</td><td>materialul abraziv: A – corindon (oțeluri), C – carbură de siliciu (fontă, neferoase, carburi metalice)</td></tr>
<tr><td>60</td><td>granulația: număr mic – granule mari (degroșare); număr mare – granule fine (finisare)</td></tr>
<tr><td>K</td><td>duritatea liantului: H…K moale, L…N medie, O…R tare</td></tr>
<tr><td>5</td><td>structura (cât de deasă e piatra)</td></tr>
<tr><td>V</td><td>liantul: V – ceramic, B – bachelită</td></tr>
<tr><td>35 m/s</td><td>viteza periferică maximă admisă</td></tr></table>
<p><b>Turația maximă</b>: n<sub>max</sub> = v · 60 · 1000 / (π · D). Pentru D = 200 și 35 m/s: ≈ 3340 rot/min. Turația motorului trebuie să fie mai mică.</p>
<h3>Verificări la montare</h3><ul><li>piatra se verifică la sunet (lovită ușor cu un ciocan de lemn sună clar; dacă sună „spart”, are fisuri și nu se montează);</li>
<li>flanșele egale, cu diametrul ≥ D/3, cu <b>garnituri de carton</b> între flanșe și piatră; piuliță strânsă moderat;</li>
<li><b>reazemul</b> reglat la cel mult 3 mm de piatră (altfel piesa poate fi prinsă între reazem și piatră);</li>
<li>apărătoarea și <b>ecranul de protecție</b> montate; proba de mers în gol 1–2 minute, stând lateral.</li></ul>`,
  data(rng) {
    const D = rng.pick([150, 175, 200, 250]);
    const w = rng.pick([20, 25]), bore = 32;
    const abr = rng.pick(['A', 'C']);
    const gr = rng.pick([36, 46, 60, 80]);
    const dur = rng.pick(['K', 'L', 'M']);
    const str = rng.pick([5, 6, 7]);
    const lia = rng.pick(['V', 'B']);
    const vmax = rng.pick([35, 40]);
    const label = `${D} × ${w} × ${bore}  ${abr} ${gr} ${dur} ${str} ${lia}  –  ${vmax} m/s`;
    const n = 2850;
    const nmax = vmax * 60000 / (Math.PI * D);
    const faults = rng.shuffle(FAULTS.map((f) => f.k)).slice(0, rng.int(1, 3));
    return { D, w, bore, abr, gr, dur, str, lia, vmax, label, n, nmax, faults };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const D = r.pick([125, 300, 350]), v = r.pick([35, 40]);
    return [
      { id: 'nmax', text: `Ce turație maximă (rot/min, rotunjită în jos) are o piatră Ø${D} cu viteza admisă ${v} m/s?`, u: 'rot/min', ans: Math.floor(v * 60000 / (Math.PI * D)), tol: 3 },
      { id: 'fl', text: `Ce diametru minim (mm, rotunjit în sus) trebuie să aibă flanșele unei pietre Ø${D}?`, u: 'mm', ans: Math.ceil(D / 3), tol: 0 },
    ];
  },
  varianta: (ctx) => `Piatra: ${ctx.data.label.replace(/ {2}/g, ' ')}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 330, 640], target: [0, 140, 40], maxDist: 2000 });
    const f = new Set(d.faults);
    const gr = benchGrinder({ D: d.D, label: d.label, n: d.n, flangeD: f.has('flange') ? Math.round(d.D / 5) : Math.round(d.D / 3 + 6), gaskets: !f.has('gasket'), shield: !f.has('shield') });
    gr.userData.setRest(f.has('rest') ? 8 : 2);
    st.add(gr);
    ctx.gr = gr;
    const bx = 145 + d.w / 2;
    ctx.views = {
      eticheta: () => st.view([bx + 240, 160, 40], [bx, 155, 40]),
      placuta: () => st.view([0, 165, 330], [0, 155, 76]),
      montaj: () => st.view([bx + 160, 230, 200], [bx - 10, 150, 20]),
      reazem: () => st.view([145 + 150, 240, d.D / 2 + 190], [145, 150, d.D / 2]),
      tot: () => st.view([0, 330, 640], [0, 140, 40]),
    };
    // ciocanul de lemn pentru proba de sunet
    const mallet = new THREE.Group();
    const head = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 70, 24), new THREE.MeshStandardMaterial({ color: 0xb08850, roughness: 0.8 })); head.rotation.z = Math.PI / 2; mallet.add(head);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 220, 16), MAT.wood()); handle.position.y = -110; mallet.add(handle);
    mallet.rotation.x = Math.PI / 2; mallet.position.set(-150, 22, 230); st.add(mallet);
  },

  steps: [
    {
      id: 'marcaj', title: 'Descifrează marcajul pietrei', points: 35,
      intro: 'Apasă „Eticheta pietrei” și citește marcajul de pe piatra din dreapta.',
      render(el, ctx) {
        const v = ctx.views;
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: v.eticheta }, 'Eticheta pietrei'), h('button', { type: 'button', onclick: v.tot }, 'Tot polizorul')));
        const D = W.number({ width: 5 }), w = W.number({ width: 5 }), b = W.number({ width: 5 });
        const abr = W.select(Object.values(ABR)), dur = W.select(['moale', 'medie', 'tare']), lia = W.select(Object.values(LIANT));
        const gr = W.choice(['granule mari – degroșare', 'granule fine – finisare']);
        el.append(h('table', { class: 'tabel grid' },
          h('tr', {}, h('td', {}, 'Diametrul exterior D'), h('td', {}, D)), h('tr', {}, h('td', {}, 'Lățimea'), h('td', {}, w)), h('tr', {}, h('td', {}, 'Diametrul alezajului'), h('td', {}, b)),
          h('tr', {}, h('td', {}, 'Materialul abraziv'), h('td', {}, abr)), h('tr', {}, h('td', {}, 'Duritatea'), h('td', {}, dur)), h('tr', {}, h('td', {}, 'Liantul'), h('td', {}, lia))),
          h('div', { class: 'q' }, `Granulația ${ctx.data.gr} față de 120 înseamnă:`), gr);
        v.eticheta();
        const d = ctx.data;
        return { D, w, b, abr, dur, lia, gr, showSolution() { D.set(d.D); w.set(d.w); b.set(d.bore); abr.set(d.abr === 'A' ? 0 : 1); dur.set(['moale', 'medie', 'tare'].indexOf(DUR[d.dur])); lia.set(d.lia === 'V' ? 0 : 1); gr.setValue([0]); } };
      },
      check(ctx, api) {
        const d = ctx.data;
        const v = [api.D.value(), api.w.value(), api.b.value()], s = [api.abr.valueIdx(), api.dur.valueIdx(), api.lia.valueIdx()], g = api.gr.value()[0];
        if (v.some(Number.isNaN) || s.some((x) => x < 0) || g == null) return { incomplete: true };
        const good = (v[0] === d.D) + (v[1] === d.w) + (v[2] === d.bore) + (s[0] === (d.abr === 'A' ? 0 : 1)) + (s[1] === ['moale', 'medie', 'tare'].indexOf(DUR[d.dur])) + (s[2] === (d.lia === 'V' ? 0 : 1)) + (g === 0);
        return { ok: good === 7, frac: good / 7, msg: `${good} din 7.`, record: { v, s, g } };
      },
      solution: (ctx) => { const d = ctx.data; return `D = ${d.D}, lățime ${d.w}, alezaj ${d.bore} · ${d.abr} = ${ABR[d.abr]} · ${d.dur} = ${DUR[d.dur]} · ${d.lia} = ${LIANT[d.lia]} · ${d.gr} – granule mari, degroșare.`; },
    },
    {
      id: 'turatie', title: 'Turația maximă admisă', points: 20,
      render(el, ctx) {
        const v = ctx.views;
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: v.placuta }, 'Plăcuța motorului'), h('button', { type: 'button', onclick: v.eticheta }, 'Eticheta pietrei')));
        const n = W.number({ unit: 'rot/min', width: 6 });
        const c = W.choice(['piatra se poate monta pe acest polizor', 'piatra NU se poate monta (turația motorului e prea mare)']);
        el.append(h('div', { class: 'q' }, 'n max = v · 60 000 / (π · D) ='), n, h('div', { class: 'q' }, 'Compară cu turația motorului:'), c);
        const d = ctx.data;
        return { n, c, showSolution() { n.set(Math.floor(d.nmax)); c.setValue([d.n <= d.nmax ? 0 : 1]); } };
      },
      check(ctx, api) {
        const d = ctx.data; const n = api.n.value(), c = api.c.value()[0]; if (Number.isNaN(n) || c == null) return { incomplete: true };
        const good = (Math.abs(n - d.nmax) <= 5) + (c === (d.n <= d.nmax ? 0 : 1));
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: { n, c } };
      },
      solution: (ctx) => { const d = ctx.data; return `n max = ${d.vmax} · 60 000 / (π · ${d.D}) ≈ <b>${Math.floor(d.nmax)} rot/min</b>; motorul are ${d.n} rot/min → ${d.n <= d.nmax ? '<b>se poate monta</b>' : '<b>NU se poate monta</b>'}`; },
    },
    {
      id: 'montare', title: 'Verifică montarea înainte de pornire', points: 35,
      intro: 'Inspectează polizorul din toate unghiurile (flanșe, garnituri, reazem, ecran). Bifează toate defectele pe care le găsești. Diametrul flanșei se compară cu D/3.',
      render(el, ctx) {
        const v = ctx.views;
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: v.montaj }, 'Flanșele'), h('button', { type: 'button', onclick: v.reazem }, 'Reazemul'), h('button', { type: 'button', onclick: v.tot }, 'Tot polizorul')));
        const m = W.choice([...FAULTS.map((f) => f.t), 'nu am găsit niciun defect'], { multi: true });
        el.append(h('div', { class: 'q' }, 'Defectele găsite:'), m);
        v.montaj();
        return { m, showSolution() { m.setValue(ctx.data.faults.map((k) => FAULTS.findIndex((f) => f.k === k))); } };
      },
      check(ctx, api) {
        const v = api.m.value(); if (!v.length) return { incomplete: true };
        const want = new Set(ctx.data.faults.map((k) => FAULTS.findIndex((f) => f.k === k)));
        let good = 0; for (let i = 0; i < FAULTS.length; i++) if (v.includes(i) === want.has(i)) good++;
        if (v.includes(FAULTS.length)) good = Math.max(0, good - 1);
        return { ok: good === FAULTS.length, frac: good / FAULTS.length, msg: `${good} din ${FAULTS.length} verificări corecte.`, record: v };
      },
      solution: (ctx) => 'Defecte: ' + ctx.data.faults.map((k) => `<b>${FAULTS.find((f) => f.k === k).t}</b>`).join('; '),
    },
    {
      id: 'nssm', title: 'Proba de sunet și securitatea muncii', points: 10,
      render(el) {
        const q1 = W.choice(['sună clar – piatra e bună', 'sună „spart”, înfundat – piatra e bună', 'sunetul nu contează']);
        const q2 = W.choice(['în fața pietrei', 'lateral, în afara planului pietrei']);
        el.append(h('div', { class: 'q' }, '1. La lovirea ușoară cu ciocanul de lemn, o piatră fără fisuri:'), q1, h('div', { class: 'q' }, '2. La proba de mers în gol stai:'), q2);
        return { q1, q2, showSolution() { q1.setValue([0]); q2.setValue([1]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 1);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'Sună clar · stai lateral, în afara planului pietrei.',
    },
  ],
});
