// M I · LL17 · 27.01.2027 — Toleranțe dimensionale și ajustaje (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import * as MS from '../models/measuring.js';
import { vBlock } from '../models/fixtures.js';
import { Sheet } from '../core/drawing.js';

// tabel ISO simplificat (µm) — domenii 10–18, 18–30, 30–50, 50–80 mm
const RANGES = [[10, 18], [18, 30], [30, 50], [50, 80]];
const IT = { 6: [11, 13, 16, 19], 7: [18, 21, 25, 30], 8: [27, 33, 39, 46] };
const ES_SHAFT = { f: [-16, -20, -25, -30], g: [-6, -7, -9, -10] }; // abaterea superioară es
const EI_SHAFT = { k: [1, 2, 2, 2], n: [12, 15, 17, 20], p: [18, 22, 26, 32] }; // abaterea inferioară ei
const ri = (D) => RANGES.findIndex(([a, b]) => D > a && D <= b);
function shaftDev(letter, it, D) {
  const i = ri(D); const T = IT[it][i];
  if (letter in ES_SHAFT) { const es = ES_SHAFT[letter][i]; return { es, ei: es - T }; }
  const ei = EI_SHAFT[letter][i]; return { es: ei + T, ei };
}
const holeH = (it, D) => ({ ES: IT[it][ri(D)], EI: 0 });
const TIP = ['cu joc', 'intermediar', 'cu strângere'];
const sgn = (v) => (v > 0 ? `+${v}` : `${v}`);
const um = (v) => (v === 0 ? '0' : sgn(fmt(v / 1000, 3)));

function groundPin(d, L) {
  const c = 0.8;
  const pts = [[0, 0], [d / 2 - c, 0], [d / 2, c], [d / 2, L - c], [d / 2 - c, L], [0, L]].map(([r, y]) => new THREE.Vector2(r, y - L / 2));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), MAT.steelGround());
  m.rotation.z = Math.PI / 2;
  const g = new THREE.Group(); g.add(m); return g;
}

runLab({
  id: 'm1-ll17-tolerante',
  module: 'Modulul I – Desen tehnic',
  week: 'LL17',
  date: '27.01.2027',
  title: 'Toleranțe dimensionale și ajustaje',
  goal: 'Calculezi dimensiunile limită și toleranța, citești abaterile ISO dintr-un tabel, stabilești tipul ajustajului și controlezi un lot de bolțuri cu micrometrul (bun / remediabil / rebut).',
  paperTask: 'Treci în caiet calculele pentru cele trei cote și ajustajul tău; scrie cotele cu toleranță pe schița piesei.',
  teorie: `<p><b>Cota nominală N</b> – valoarea de bază. <b>Abaterile</b>: superioară (ES pentru alezaj, es pentru arbore) și inferioară (EI, ei). <b>Dimensiunile limită</b>: D<sub>max</sub> = N + ES, D<sub>min</sub> = N + EI. <b>Toleranța</b> T = D<sub>max</sub> − D<sub>min</sub> = ES − EI (întotdeauna pozitivă).</p>
<p>Exemple: 40 <sup>+0,15</sup><sub>−0,05</sub> → D<sub>max</sub> = 40,15, D<sub>min</sub> = 39,95, T = 0,20 mm. Ø30 ± 0,02 → 30,02 / 29,98, T = 0,04.</p>
<p><b>Sistemul ISO</b>: poziția câmpului se notează cu o literă (majusculă la alezaje, minusculă la arbori), iar mărimea cu treapta de precizie IT. Ø25H7: ES = +21 µm, EI = 0. Ø25g6: es = −7 µm, ei = −20 µm.</p>
<p><b>Ajustajul</b> = asamblarea unui alezaj cu un arbore de aceeași cotă nominală. În sistemul <b>alezaj unitar</b> (H) avem:</p>
<ul><li><b>cu joc</b> (f, g): arborele e întotdeauna mai mic. J<sub>max</sub> = ES − ei, J<sub>min</sub> = EI − es. Ø25H7/g6: joc 0,007…0,041 mm.</li>
<li><b>intermediar</b> (k): poate rezulta joc sau strângere.</li>
<li><b>cu strângere</b> (n, p): arborele e mai mare; S<sub>max</sub> = es − EI.</li></ul>
<table class="tabel"><tr><th>Domeniu (mm)</th><th>IT6</th><th>IT7</th><th>IT8</th><th>f: es</th><th>g: es</th><th>k: ei</th><th>n: ei</th><th>p: ei</th></tr>
${RANGES.map(([a, b], i) => `<tr><td>${a}…${b}</td><td>${IT[6][i]}</td><td>${IT[7][i]}</td><td>${IT[8][i]}</td><td>${ES_SHAFT.f[i]}</td><td>${ES_SHAFT.g[i]}</td><td>+${EI_SHAFT.k[i]}</td><td>+${EI_SHAFT.n[i]}</td><td>+${EI_SHAFT.p[i]}</td></tr>`).join('')}</table>
<p class="note">Valori în µm (1 µm = 0,001 mm). Pentru H: EI = 0, ES = IT. Pentru arbore: cealaltă abatere = abaterea din tabel ± IT.</p>
<p><b>Controlul în fabricație</b>: piesa e <b>bună</b> dacă dimensiunea reală e între limite. Un arbore prea mare se poate <b>remedia</b> (se mai prelucrează), unul prea mic este <b>rebut</b>; la alezaj invers. Alezajele se verifică rapid cu <b>calibrul tampon</b> T/NT: partea „Trece” trebuie să intre, partea „Nu trece” nu.</p>`,
  data(rng) {
    const N1 = rng.pick([30, 40, 50, 60]);
    const up = rng.pick([0.1, 0.15, 0.2]), lo = rng.pick([-0.05, -0.1, 0]);
    const N2 = rng.pick([20, 25, 30]), pm = rng.pick([0.01, 0.02, 0.05]);
    const D = rng.pick([12, 16, 20, 25, 32, 40]);
    const shaft = rng.pick(['f7', 'g6', 'k6', 'n6', 'p6']);
    const sl = shaft[0], sit = +shaft[1];
    const hit = sit === 7 ? 8 : 7;
    const hole = holeH(hit, D), sd = shaftDev(sl, sit, D);
    const Jmax = hole.ES - sd.ei, Jmin = hole.EI - sd.es; // negativ = strângere
    const tip = Jmin >= 0 ? 0 : Jmax <= 0 ? 2 : 1;
    // lot de bolțuri Ø D g6 (sau f7) – 4 bucăți
    const bd = shaftDev('g', 6, D);
    const lot = [0, 1, 2, 3].map((i) => {
      const kind = [0, 0, 1, 2][i] ?? 0;
      let v;
      if (kind === 0) v = D + (bd.ei + 2 + rng.int(0, Math.max(1, bd.es - bd.ei - 4))) / 1000;
      else if (kind === 1) v = D + (bd.es + 3 + rng.int(0, 6)) / 1000;
      else v = D + (bd.ei - 3 - rng.int(0, 6)) / 1000;
      return { v: Math.round(v * 100) / 100 === v ? v : Math.round(v * 1000) / 1000, kind };
    });
    // amestecăm lotul
    for (let i = lot.length - 1; i > 0; i--) { const j = rng.int(0, i); [lot[i], lot[j]] = [lot[j], lot[i]]; }
    // valorile de citit se rotunjesc la 0,01 (rezoluția micrometrului), dar rămân de aceeași parte a limitelor
    const lim = { max: D + bd.es / 1000, min: D + bd.ei / 1000 };
    lot.forEach((p) => {
      let r = Math.round(p.v * 100) / 100;
      if (p.kind === 0) r = Math.min(Math.max(r, Math.ceil(lim.min * 100 - 1e-9) / 100), Math.floor(lim.max * 100 + 1e-9) / 100);
      if (p.kind === 1 && r <= lim.max) r = Math.ceil((lim.max + 0.001) * 100) / 100;
      if (p.kind === 2 && r >= lim.min) r = Math.floor((lim.min - 0.001) * 100) / 100;
      p.v = +r.toFixed(2);
    });
    // dacă o piesă „bună” nu poate fi rotunjită între limite (toleranță < 0,01), o lăsăm exactă
    return { N1, up, lo, N2, pm, D, shaft, sl, sit, hit, hole, sd, Jmax, Jmin, tip, bd, lot, lim };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const N = r.pick([35, 45, 55]), es = r.pick([0.1, 0.2, 0.3]), ei = r.pick([-0.1, -0.2, 0]);
    return [
      { id: 'tol', text: `Calculează toleranța cotei ${N} +${fmt(es)}/${ei === 0 ? '0' : fmt(ei)}.`, u: 'mm', ans: +(es - ei).toFixed(3), tol: 0.001 },
      { id: 'dmin', text: `Care este dimensiunea minimă admisă a cotei ${N} +${fmt(es)}/${ei === 0 ? '0' : fmt(ei)}?`, u: 'mm', ans: +(N + ei).toFixed(3), tol: 0.001 },
    ];
  },
  varianta: (ctx) => { const d = ctx.data; return `Cote: ${d.N1} +${fmt(d.up)}/${d.lo === 0 ? '0' : fmt(d.lo)} · Ø${d.N2} ±${fmt(d.pm)} · ajustaj Ø${d.D}H${d.hit}/${d.shaft} · lot de bolțuri Ø${d.D}g6.`; },

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 330, 430], target: [0, 20, 60], bench: 'lab' });
    const vb = [vBlock(), vBlock()];
    vb[0].position.set(-40, 0, 0); vb[1].position.set(40, 0, 0);
    vb.forEach((v) => st.add(v));
    const ay = vb[0].userData.axisHeight(d.D / 2);
    ctx.ay = ay;
    ctx.pins = d.lot.map((p, i) => {
      const pin = groundPin(d.D, 120);
      if (i === 0) pin.position.set(0, ay, 0);
      else pin.position.set(-120 + i * 60, d.D / 2, 130);
      pin.rotation.y = i === 0 ? 0 : Math.PI / 2;
      st.add(pin);
      st.label(pin, `${i + 1}`, { offset: [0, d.D / 2 + 6, 0], cls: 'acc' });
      return pin;
    });
    ctx.cur = 0;
    const lo = d.D < 25 ? 0 : 25;
    const mic = MS.micrometer({ rangeStart: lo, opening: lo + 20 });
    const holder = new THREE.Group(); holder.add(mic); st.add(holder);
    mic.rotation.x = -Math.PI / 2; holder.position.set(150, 4.6, 60);
    ctx.mic = mic; ctx.holder = holder; ctx.lo = lo;
    ctx.swap = (i) => {
      // bolțul i pe prismele V, celelalte pe banc
      const prev = ctx.cur;
      if (prev === i) return;
      const a = ctx.pins[prev], b = ctx.pins[i];
      const pa = b.position.clone(), ra = b.rotation.y;
      b.position.set(0, ay, 0); b.rotation.y = 0;
      a.position.copy(pa); a.rotation.y = ra;
      ctx.cur = i;
    };
    ctx.measure = (i) => {
      ctx.swap(i);
      const v = d.lot[i].v;
      mic.rotation.set(0, 0, 0);
      holder.rotation.set(0, -Math.PI / 2, 0);
      holder.position.set(0, ay, -d.D / 2);
      mic.userData.setOpening(v);
      const inner = lo + 25 + 2, zeroX = inner + 12 + 10, thX = zeroX + (v - lo);
      st.view([-62, ay + 10, -d.D / 2 + thX - 2], [-4, ay, -d.D / 2 + thX - 2]);
    };
  },

  steps: [
    {
      id: 'limite', title: 'Dimensiuni limită și toleranță', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const s = new Sheet({ w: 150, h: 46, scale: 3.2, textSize: 5 });
        s.poly([[10, 12], [90, 12], [90, 34], [10, 34]]);
        s.dim(10, 12, 90, 12, -8, `${d.N1}${d.up ? ` +${fmt(d.up)}` : ''}/${d.lo === 0 ? '0' : fmt(d.lo)}`);
        s.circle(122, 23, 14); s.holeAxes(122, 23, 14);
        s.dim(108, 23, 136, 23, 20, `Ø${d.N2} ±${fmt(d.pm)}`);
        s.mount(el);
        const ins = Array.from({ length: 6 }, () => W.number({ width: 6 }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Cota'), h('th', {}, 'Dmax'), h('th', {}, 'Dmin'), h('th', {}, 'T')),
          h('tr', {}, h('td', {}, `${d.N1} +${fmt(d.up)}/${d.lo === 0 ? '0' : fmt(d.lo)}`), h('td', {}, ins[0]), h('td', {}, ins[1]), h('td', {}, ins[2])),
          h('tr', {}, h('td', {}, `Ø${d.N2} ±${fmt(d.pm)}`), h('td', {}, ins[3]), h('td', {}, ins[4]), h('td', {}, ins[5]))));
        return { ins, showSolution() { const w = [d.N1 + d.up, d.N1 + d.lo, d.up - d.lo, d.N2 + d.pm, d.N2 - d.pm, 2 * d.pm]; ins.forEach((x, i) => x.set(+w[i].toFixed(3))); } };
      },
      check(ctx, api) {
        const v = api.ins.map((i) => i.value()); if (v.some(Number.isNaN)) return { incomplete: true };
        const d = ctx.data;
        const want = [d.N1 + d.up, d.N1 + d.lo, d.up - d.lo, d.N2 + d.pm, d.N2 - d.pm, 2 * d.pm];
        const good = v.filter((x, i) => Math.abs(x - want[i]) < 0.0011).length;
        return { ok: good === 6, frac: good / 6, msg: `${good} din 6.`, record: v };
      },
      solution: (ctx) => { const d = ctx.data; return `${fmt(d.N1 + d.up, 2)} / ${fmt(d.N1 + d.lo, 2)} / T = ${fmt(d.up - d.lo, 2)} · ${fmt(d.N2 + d.pm, 2)} / ${fmt(d.N2 - d.pm, 2)} / T = ${fmt(2 * d.pm, 2)}`; },
    },
    {
      id: 'iso', title: 'Abaterile ISO din tabel', points: 25,
      intro: 'Folosește tabelul din fila Teorie (valori în µm). Scrie abaterile în mm, cu semn (de exemplu −0,020).',
      render(el, ctx) {
        const d = ctx.data;
        const ins = Array.from({ length: 4 }, () => W.number({ width: 6 }));
        el.append(W.note(`Ajustajul tău: <b>Ø${d.D} H${d.hit}/${d.shaft}</b> (domeniul ${RANGES[ri(d.D)].join('…')} mm).`),
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, ''), h('th', {}, 'sup.'), h('th', {}, 'inf.')),
            h('tr', {}, h('td', {}, `alezaj H${d.hit}`), h('td', {}, 'ES ', ins[0]), h('td', {}, 'EI ', ins[1])),
            h('tr', {}, h('td', {}, `arbore ${d.shaft}`), h('td', {}, 'es ', ins[2]), h('td', {}, 'ei ', ins[3]))));
        return { ins, showSolution() { [d.hole.ES, d.hole.EI, d.sd.es, d.sd.ei].forEach((x, i) => ins[i].set(+(x / 1000).toFixed(3))); } };
      },
      check(ctx, api) {
        const v = api.ins.map((i) => i.value()); if (v.some(Number.isNaN)) return { incomplete: true };
        const d = ctx.data;
        const want = [d.hole.ES, d.hole.EI, d.sd.es, d.sd.ei].map((x) => x / 1000);
        // se acceptă și valoarea scrisă direct în µm, ca în tabel (de ex. −20 în loc de −0,020)
        const good = v.filter((x, i) => Math.abs(x - want[i]) < 0.0006 || Math.abs(x / 1000 - want[i]) < 0.0006).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: (ctx) => { const d = ctx.data; return `ES = ${um(d.hole.ES)}, EI = 0; es = ${um(d.sd.es)}, ei = ${um(d.sd.ei)} mm`; },
    },
    {
      id: 'ajustaj', title: 'Tipul ajustajului: joc sau strângere', points: 20,
      intro: 'Jmax = ES − ei; Jmin = EI − es. O valoare negativă înseamnă strângere.',
      render(el, ctx) {
        const jmax = W.number({ width: 6 }), jmin = W.number({ width: 6 });
        const tip = W.choice(TIP);
        el.append(h('div', { class: 'q' }, 'Jmax ='), jmax, h('div', { class: 'q' }, 'Jmin ='), jmin, h('div', { class: 'q' }, 'Ajustajul este:'), tip);
        const d = ctx.data;
        return { jmax, jmin, tip, showSolution() { jmax.set(+(d.Jmax / 1000).toFixed(3)); jmin.set(+(d.Jmin / 1000).toFixed(3)); tip.setValue([d.tip]); } };
      },
      check(ctx, api) {
        const v = [api.jmax.value(), api.jmin.value(), api.tip.value()[0]];
        if (Number.isNaN(v[0]) || Number.isNaN(v[1]) || v[2] == null) return { incomplete: true };
        const d = ctx.data;
        const mm = (x, w) => Math.abs(x - w / 1000) < 0.0006 || Math.abs(x - w) < 0.6; // mm sau µm
        const good = [mm(v[0], d.Jmax), mm(v[1], d.Jmin), v[2] === d.tip].filter(Boolean).length;
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: v };
      },
      solution: (ctx) => { const d = ctx.data; return `Jmax = ${um(d.Jmax)} mm, Jmin = ${um(d.Jmin)} mm → ajustaj <b>${TIP[d.tip]}</b>`; },
    },
    {
      id: 'lot', title: 'Controlează lotul de bolțuri cu micrometrul', points: 30,
      intro: 'Bolțurile trebuie să fie Ø D g6. Calculează limitele, apoi apasă „Măsoară” la fiecare bolț: acesta se așază pe prismele V și micrometrul se închide pe el. Citește valoarea (0,01 mm) și decide.',
      onShow(ctx) { ctx.stage.view([0, 330, 430], [0, 20, 60]); },
      render(el, ctx) {
        const d = ctx.data;
        const lmax = W.number({ width: 6 }), lmin = W.number({ width: 6 });
        const rows = d.lot.map((p, i) => ({ p, i, inp: W.number({ width: 6 }), dec: W.select(['bun', 'remediabil', 'rebut']) }));
        el.append(W.note(`Bolțuri <b>Ø${d.D} g6</b>: es = ${um(d.bd.es)}, ei = ${um(d.bd.ei)} mm.`),
          h('div', { class: 'q' }, 'dmax ='), lmax, h('div', { class: 'q' }, 'dmin ='), lmin,
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Bolț'), h('th', {}, ''), h('th', {}, 'Citit'), h('th', {}, 'Decizie')),
            rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.measure(r.i) }, 'Măsoară')), h('td', {}, r.inp), h('td', {}, r.dec)))));
        return { lmax, lmin, rows, showSolution() { lmax.set(+d.lim.max.toFixed(3)); lmin.set(+d.lim.min.toFixed(3)); rows.forEach((r) => { r.inp.set(r.p.v); r.dec.set(r.p.kind); }); } };
      },
      check(ctx, api) {
        const d = ctx.data;
        const a = api.lmax.value(), b = api.lmin.value();
        if (Number.isNaN(a) || Number.isNaN(b)) return { incomplete: true };
        let good = 0, n = 2 + api.rows.length * 2;
        if (Math.abs(a - d.lim.max) < 0.0006) good++;
        if (Math.abs(b - d.lim.min) < 0.0006) good++;
        for (const r of api.rows) {
          const v = r.inp.value(), k = r.dec.valueIdx();
          if (Number.isNaN(v) || k < 0) return { incomplete: true };
          if (Math.abs(v - r.p.v) < 0.006) good++;
          if (k === r.p.kind) good++;
        }
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => { const d = ctx.data; return `dmax = ${fmt(d.lim.max, 3)}, dmin = ${fmt(d.lim.min, 3)} · ` + d.lot.map((p, i) => `${i + 1}: ${fmt(p.v, 2)} → <b>${['bun', 'remediabil', 'rebut'][p.kind]}</b>`).join(' · '); },
    },
  ],
});
