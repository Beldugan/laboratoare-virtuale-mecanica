// M IV · IP · 25.01.2027 — Identificarea și verificarea organelor filetate. Asamblarea cu șuruburi și piulițe
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { METRIC, KEY, hexBolt, socketCap, countersunk, stud, hexNut, washer, pitchLeaf } from '../models/threads.js';
import { makeCaliper } from './measure-common.js';

const PIESE = [
  { n: 'șurub cu cap hexagonal', make: (d) => hexBolt(d, 5 * d) },
  { n: 'șurub cu cap cilindric și locaș hexagonal (imbus)', make: (d) => socketCap(d, 4 * d) },
  { n: 'șurub cu cap înecat și crestătură', make: (d) => countersunk(d, 4 * d) },
  { n: 'prezon', make: (d) => stud(d, 6 * d) },
  { n: 'piuliță hexagonală', make: (d) => hexNut(d) },
  { n: 'piuliță crenelată', make: (d) => hexNut(d, { castle: true }) },
  { n: 'șaibă plată', make: (d) => washer(d) },
  { n: 'șaibă elastică (Grower)', make: (d) => washer(d, { grower: true }) },
];
const LEAVES = [0.7, 0.8, 1, 1.25, 1.5, 1.75, 2];
const LSTD = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80];
const ORD = ['introduc șurubul prin găurile pieselor, cu șaiba sub cap', 'pun șaiba (și șaiba elastică) pe capătul filetat', 'înșurubez piulița cu mâna până la contact', 'strâng cu cheia fixă potrivită (contra-țin capul cu a doua cheie)', 'verific că șurubul depășește piulița cu 1–2 pași'];

runLab({
  id: 'm4-04-organe-filetate',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '25.01.2027',
  title: 'Organe filetate: identificare, verificare, asamblare',
  goal: 'Recunoști organele de asamblare filetate, identifici filetul unui șurub (diametru și pas), alegi lungimea șurubului și cheia potrivită și stabilești ordinea asamblării.',
  paperTask: 'În atelier: sortezi organele filetate din trusa standului, verifici filetele cu calibrul pieptene și asamblezi plăcile cu șuruburi și piulițe pe panou (zona D).',
  teorie: `<p><b>Asamblările filetate</b> sunt demontabile: se montează și se demontează fără distrugerea pieselor. Elementele: <b>șurubul</b> (cap + tijă filetată), <b>piulița</b>, <b>șaiba</b> (repartizează apăsarea și protejează suprafața), elementele de asigurare.</p>
<ul><li>șurub cu cap hexagonal + piuliță (asamblare cu șurub trecut);</li><li>șurub cu cap cilindric și locaș hexagonal (imbus) – capul poate fi îngropat într-un lamaj;</li><li>șurub cu cap înecat – capul nu iese din suprafață;</li><li><b>prezonul</b> – tijă filetată la ambele capete: un capăt se înșurubează definitiv în corp, pe celălalt se pune piulița (piese care se demontează des);</li><li>piulița crenelată – se asigură cu splint.</li></ul>
<p><b>Filetul metric</b> M d: pas normal M6 – 1; M8 – 1,25; M10 – 1,5; M12 – 1,75. <b>Cheia</b>: deschiderea S – M6: 10, M8: 13, M10: 16, M12: 18 mm.</p>
<p><b>Lungimea șurubului trecut</b>: L ≥ grosimea pieselor + grosimea șaibelor + înălțimea piuliței (m ≈ 0,8·d) + 2 pași (cât trebuie să depășească piulița); se alege lungimea standard imediat superioară.</p>`,
  data(rng) {
    const d = rng.pick([8, 10, 12]);
    const pieces = rng.shuffle(PIESE.map((_, i) => i)).slice(0, 6);
    const rods = rng.shuffle([6, 8, 10, 12]).slice(0, 2);
    const s1 = rng.pick([8, 10, 12, 15]), s2 = rng.pick([6, 8, 10]);
    const dA = rng.pick([8, 10, 12]);
    const ws = dA < 8 ? 1.6 : dA < 12 ? 2 : 2.5;
    const Lmin = s1 + s2 + ws + 0.8 * dA + 2 * METRIC[dA];
    const Lstd = LSTD.find((x) => x >= Lmin - 1e-9);
    return { d, pieces, rods, s1, s2, dA, ws, Lmin, Lstd };
  },
  intrebari(ctx) {
    const r = ctx.rng; const d = r.pick([6, 8, 10, 12]);
    return [
      { id: 'cheie', text: `Ce deschidere are cheia fixă pentru un șurub M${d}?`, u: 'mm', ans: KEY[d], tol: 0 },
      { id: 'pas', text: `Ce pas are filetul metric normal M${d}?`, u: 'mm', ans: METRIC[d], tol: 0.001 },
    ];
  },
  varianta: (ctx) => `${ctx.data.pieces.length} piese de identificat; tije M${ctx.data.rods.join(', M')}; asamblare ${ctx.data.s1} + ${ctx.data.s2} mm cu M${ctx.data.dA}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 230, 260], target: [0, 0, 20], bench: 'lab', minDist: 18 });
    const tray = new THREE.Mesh(chamferBox(420, 10, 110, 3), MAT.plastic(0x31475e, 0.6)); tray.position.set(0, 5, -50); st.add(tray);
    ctx.objs = d.pieces.map((k, i) => {
      const o = PIESE[k].make(d.d);
      const lying = k <= 3;
      const w = new THREE.Group(); w.add(o);
      if (lying) { o.rotation.z = Math.PI / 2; o.position.y = 0; w.position.set(-170 + i * 68, 10 + (k === 1 ? 0.75 * d.d : KEY[d.d] / 2), -50); }
      else w.position.set(-170 + i * 68, 10, -50);
      st.add(w); st.label(w, `${i + 1}`, { offset: [0, 22, -28], cls: 'acc' });
      return w;
    });
    // două șuruburi de identificat (culcate, axa pe x)
    ctx.rods = d.rods.map((m, i) => { const b = hexBolt(m, 70, { partial: false }); const w = new THREE.Group(); b.rotation.z = -Math.PI / 2; w.add(b); w.position.set(-140 + i * 160, m / 2, 70); st.add(w); st.label(w, `Șurubul ${String.fromCharCode(65 + i)}`, { offset: [-35, 14, 0], cls: 'acc' }); return w; });
    ctx.C = makeCaliper(st, [150, 2, 170]);
    ctx.measure = (ri) => {
      const r = ctx.rods[ri], m = d.rods[ri], C = ctx.C;
      const hx = r.position.x - 8, hz = r.position.z - m / 2;
      C.holder.rotation.set(0, -Math.PI / 2, 0); C.cal.rotation.set(-Math.PI / 2, 0, 0);
      C.cal.userData.setOpening(m - 0.1); C.holder.position.set(hx, m / 2, hz);
      st.view([hx - 40, m / 2 + 75, hz + m + 8], [hx - 10, m / 2, hz + m + 8]);
    };
    ctx.leaf = null;
    ctx.showLeaf = (ri, li) => {
      if (ctx.leaf) ctx.leaf.parent?.remove(ctx.leaf);
      const r = ctx.rods[ri], m = d.rods[ri];
      const lf = pitchLeaf(LEAVES[li]); lf.position.set(r.position.x - 58, m + 0.02, r.position.z); st.add(lf); ctx.leaf = lf;
      st.view([r.position.x - 40, m + 0.5, r.position.z + 30 + 4 * m], [r.position.x - 40, m - 2, r.position.z]);
    };
    ctx.look = (i) => { const o = ctx.objs[i]; st.view([o.position.x + 20, 70, o.position.z + 60], [o.position.x, 12, o.position.z]); };
  },

  steps: [
    {
      id: 'identificare', title: 'Recunoaște organele filetate din trusă', points: 25,
      render(el, ctx) {
        const rows = ctx.data.pieces.map((k, i) => ({ k, i, s: W.select(PIESE.map((p) => p.n)) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.s)))));
        ctx.stage.view([0, 200, 170], [0, 0, -50]);
        return { rows, showSolution() { rows.forEach((r) => r.s.set(r.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.pieces.map((k, i) => `${i + 1}. ${PIESE[k].n}`).join(' · '),
    },
    {
      id: 'filet', title: 'Identifică filetul șuruburilor A și B', points: 30,
      intro: 'Măsoară diametrul exterior cu șublerul și caută foaia calibrului pieptene ai cărei dinți intră exact în golurile filetului.',
      render(el, ctx) {
        const rows = ctx.data.rods.map((m, ri) => {
          let li = 3; const lbl = h('b', {}, fmt(LEAVES[li]));
          const mv = (k) => { li = (li + k + LEAVES.length) % LEAVES.length; lbl.textContent = fmt(LEAVES[li]); ctx.showLeaf(ri, li); };
          return { m, ri, dIn: W.number({ width: 4 }), pIn: W.select(LEAVES.map((x) => fmt(x))), cheie: W.number({ width: 4 }),
            ctl: h('div', {}, h('button', { type: 'button', onclick: () => ctx.measure(ri) }, 'Șubler'), ' Pieptene: ', h('button', { type: 'button', onclick: () => mv(-1) }, '◀'), ' ', lbl, ' ', h('button', { type: 'button', onclick: () => mv(1) }, '▶')) };
        });
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, ''), h('th', {}, 'Control'), h('th', {}, 'd'), h('th', {}, 'pas'), h('th', {}, 'cheia S')),
          rows.map((r) => h('tr', {}, h('td', {}, String.fromCharCode(65 + r.ri)), h('td', {}, r.ctl), h('td', {}, r.dIn), h('td', {}, r.pIn), h('td', {}, r.cheie)))));
        return { rows, showSolution() { rows.forEach((r) => { r.dIn.set(r.m); r.pIn.set(LEAVES.indexOf(METRIC[r.m])); r.cheie.set(KEY[r.m]); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.dIn.value(), p = r.pIn.valueIdx(), k = r.cheie.value(); if (Number.isNaN(a) || p < 0 || Number.isNaN(k)) return { incomplete: true }; good += (Math.abs(a - r.m) <= 0.2) + (LEAVES[p] === METRIC[r.m]) + (k === KEY[r.m]); }
        const n = api.rows.length * 3;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.rods.map((m, i) => `${String.fromCharCode(65 + i)}: <b>M${m} × ${fmt(METRIC[m])}</b>, cheia ${KEY[m]}`).join(' · '),
    },
    {
      id: 'lungime', title: 'Alege lungimea șurubului', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const Lm = W.number({ width: 5 }), Ls = W.select(LSTD.map(String));
        el.append(W.note(`Se asamblează două plăci de <b>${d.s1}</b> și <b>${d.s2} mm</b> cu șurub M${d.dA} (pas ${fmt(METRIC[d.dA])}), o șaibă plată de <b>${fmt(d.ws)} mm</b> sub piuliță și piuliță hexagonală (m = 0,8·d).`),
          h('div', { class: 'q' }, 'L minim = s1 + s2 + șaibă + m + 2·p ='), Lm, h('div', { class: 'q' }, 'Lungimea standard aleasă:'), Ls);
        return { Lm, Ls, showSolution() { Lm.set(+d.Lmin.toFixed(2)); Ls.set(LSTD.indexOf(d.Lstd)); } };
      },
      check(ctx, api) {
        const d = ctx.data; const a = api.Lm.value(), b = api.Ls.valueIdx(); if (Number.isNaN(a) || b < 0) return { incomplete: true };
        const good = (Math.abs(a - d.Lmin) <= 0.05) + (LSTD[b] === d.Lstd);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => { const d = ctx.data; return `L = ${d.s1} + ${d.s2} + ${fmt(d.ws)} + ${fmt(0.8 * d.dA)} + 2·${fmt(METRIC[d.dA])} = <b>${fmt(d.Lmin, 2)} mm</b> → <b>M${d.dA}×${d.Lstd}</b>`; },
    },
    {
      id: 'ordine', title: 'Ordinea asamblării', points: 20,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORD.map((_, i) => i));
        const w = W.order(perm.map((i) => ORD[i]));
        el.append(w);
        return { w, perm, showSolution() { w.setValue(ORD.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < ORD.length) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === ORD.length, frac: good / ORD.length, msg: `${good} din ${ORD.length}.`, record: v };
      },
      solution: () => ORD.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
  ],
});
