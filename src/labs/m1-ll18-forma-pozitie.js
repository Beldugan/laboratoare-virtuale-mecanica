// M I · LL18 · 03.02.2027 — Toleranțe de formă și de poziție (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import * as MK from '../models/marking.js';
import { dialIndicator } from '../models/indicator.js';
import { chamferBox } from '../core/geo.js';
import { Sheet } from '../core/drawing.js';

const SYM = [
  { k: 'rect', n: 'rectilinitate', f: true },
  { k: 'plan', n: 'planitate', f: true },
  { k: 'circ', n: 'circularitate', f: true },
  { k: 'cil', n: 'cilindricitate', f: true },
  { k: 'par', n: 'paralelism', f: false },
  { k: 'perp', n: 'perpendicularitate', f: false },
  { k: 'coax', n: 'coaxialitate (concentricitate)', f: false },
  { k: 'bat', n: 'bătaie radială', f: false },
];
const UNI = { rect: '⏤', plan: '▱', circ: '○', cil: '⌭', par: '∥', perp: '⊥', coax: '◎', bat: '↗' };

function drawSym(s, k, cx, cy, r = 6) {
  switch (k) {
    case 'rect': s.line(cx - r, cy, cx + r, cy); break;
    case 'plan': s.poly([[cx - r, cy - r * 0.45], [cx + r * 0.55, cy - r * 0.45], [cx + r, cy + r * 0.45], [cx - r * 0.55, cy + r * 0.45]]); break;
    case 'circ': s.circle(cx, cy, r * 0.75); break;
    case 'cil': s.circle(cx, cy, r * 0.55); s.line(cx - r * 0.95, cy - r * 0.8, cx - r * 0.25, cy + r * 0.8); s.line(cx + r * 0.25, cy - r * 0.8, cx + r * 0.95, cy + r * 0.8); break;
    case 'par': s.line(cx - r * 0.7, cy - r * 0.8, cx - r * 0.1, cy + r * 0.8); s.line(cx + r * 0.1, cy - r * 0.8, cx + r * 0.7, cy + r * 0.8); break;
    case 'perp': s.line(cx - r * 0.8, cy - r * 0.7, cx + r * 0.8, cy - r * 0.7); s.line(cx, cy - r * 0.7, cx, cy + r * 0.8); break;
    case 'coax': s.circle(cx, cy, r * 0.8); s.circle(cx, cy, r * 0.4); break;
    case 'bat': s.line(cx - r * 0.7, cy - r * 0.7, cx + r * 0.7, cy + r * 0.7); s.poly([[cx + r * 0.7, cy + r * 0.7], [cx + r * 0.05, cy + r * 0.6], [cx + r * 0.6, cy + r * 0.05]], 'thick', true, { fill: '#111' }); break;
  }
}
function frame(s, x, y, k, val, base) {
  const hgt = 10, w1 = 12, w2 = 22, w3 = base ? 10 : 0;
  s.poly([[x, y], [x + w1 + w2 + w3, y], [x + w1 + w2 + w3, y + hgt], [x, y + hgt]], 'thin');
  s.line(x + w1, y, x + w1, y + hgt, 'thin'); if (base) s.line(x + w1 + w2, y, x + w1 + w2, y + hgt, 'thin');
  drawSym(s, k, x + w1 / 2, y + hgt / 2, 4);
  s.text(x + w1 + w2 / 2, y + hgt / 2 - 1.8, val, { size: 4.5, italic: false });
  if (base) s.text(x + w1 + w2 + w3 / 2, y + hgt / 2 - 1.8, base, { size: 4.5, italic: false });
}

runLab({
  id: 'm1-ll18-forma-pozitie',
  module: 'Modulul I – Desen tehnic',
  week: 'LL18',
  date: '03.02.2027',
  title: 'Toleranțe de formă și de poziție',
  goal: 'Recunoști simbolurile toleranțelor geometrice, citești cadrul de toleranță și verifici paralelismul unei plăci cu comparatorul pe placa de control.',
  paperTask: 'Desenează în caiet cadrele de toleranță din fișă și notează-le pe schița plăcii (cu baza A).',
  teorie: `<p>Pe lângă dimensiuni, piesele trebuie să aibă și o anumită <b>formă</b> și <b>poziție reciprocă</b> a suprafețelor. Abaterile admise se înscriu într-un <b>cadru dreptunghiular</b>: <b>simbol | valoarea toleranței (mm) | litera bazei</b>. Cadrul se leagă cu o linie cu săgeată de suprafața controlată; baza se marchează cu un triunghi înnegrit și o literă (A, B…).</p>
<table class="tabel"><tr><th>Toleranțe de formă (fără bază)</th><th>Toleranțe de orientare / poziție / bătaie (cu bază)</th></tr>
<tr><td>⏤ rectilinitate<br>▱ planitate<br>○ circularitate<br>⌭ cilindricitate</td><td>∥ paralelism<br>⊥ perpendicularitate<br>◎ coaxialitate / concentricitate<br>↗ bătaie radială sau frontală</td></tr></table>
<p>Exemplu: cadrul <b>∥ | 0,05 | A</b> cere ca fața indicată să fie paralelă cu baza A, cu abatere de cel mult 0,05 mm. <b>▱ | 0,02</b> cere o planitate de 0,02 mm, deci nu are nevoie de bază.</p>
<p><b>Verificarea paralelismului</b>: piesa se așază cu baza A pe placa de control; comparatorul, prins în suport, palpează fața de sus în mai multe puncte. Abaterea = citirea maximă − citirea minimă. Piesa e conformă dacă abaterea ≤ toleranța din cadru.</p>`,
  data(rng) {
    const syms = rng.shuffle(SYM).slice(0, 6);
    const tol = rng.pick([0.02, 0.03, 0.05]);
    const conf = rng.next() < 0.5;
    const n = 5;
    const dev = conf ? Math.round(tol * 100 * rng.pick([0.5, 0.67, 1])) / 100 : tol + rng.pick([0.01, 0.02]);
    // profil: înclinare liniară + mic zgomot; citiri la 0,01
    const base = rng.pick([0.2, 0.35, 0.5]);
    const up = rng.next() < 0.5;
    const reads = Array.from({ length: n }, (_, i) => +(base + (up ? i : n - 1 - i) / (n - 1) * dev).toFixed(2));
    if (n > 2) { const j = rng.int(1, n - 2); reads[j] = +(Math.min(Math.max(reads[j] + rng.pick([-0.01, 0, 0.01]), Math.min(...reads)), Math.max(...reads))).toFixed(2); }
    const dv = +(Math.max(...reads) - Math.min(...reads)).toFixed(2);
    const req = rng.pick([
      { t: `Fața superioară trebuie să fie paralelă cu baza A, cu abatere de cel mult ${fmt(tol)} mm.`, ok: 0 },
      { t: `Fața laterală trebuie să fie perpendiculară pe baza A, cu abatere de cel mult ${fmt(tol)} mm.`, ok: 1 },
      { t: `Fața superioară trebuie să fie plană, cu abatere de cel mult ${fmt(tol)} mm.`, ok: 2 },
    ]);
    return { syms, tol, reads, dv, conf: dv <= tol + 1e-9, req };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const a = r.pick([0.12, 0.25, 0.4]), d = r.pick([0.03, 0.04, 0.06]);
    return [
      { id: 'abat', text: `La verificarea paralelismului, comparatorul a indicat între ${fmt(a)} și ${fmt(+(a + d).toFixed(2))} mm. Cât este abaterea de la paralelism?`, u: 'mm', ans: d, tol: 0.001 },
      { id: 'nr', text: 'Câte căsuțe are cadrul unei toleranțe de paralelism (simbol, valoare, bază)?', u: '', ans: 3, tol: 0 },
    ];
  },
  varianta: (ctx) => `Simboluri: ${ctx.data.syms.map((s) => UNI[s.k]).join(' ')} · toleranța de paralelism ${fmt(ctx.data.tol)} mm.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [40, 300, 380], target: [0, 70, 0], bench: 'lab' });
    const sp = MK.surfacePlate(460, 320, 70); st.add(sp);
    const top = sp.userData.topY;
    const T = 25, Lp = 180, Bp = 70;
    const piece = new THREE.Mesh(chamferBox(Lp, T, Bp, 0.6), MAT.steelGround());
    piece.position.set(0, top + T / 2, 20); st.add(piece);
    st.label(piece, 'A = fața de jos', { offset: [-Lp / 2, -T / 2 + 3, Bp / 2 + 6] });
    // suport cu coloană și comparator
    const stand = new THREE.Group();
    const base = new THREE.Mesh(chamferBox(70, 30, 55, 3), MAT.castIronPainted(0x2a2d31)); base.position.y = 15; stand.add(base);
    const grnd = new THREE.Mesh(chamferBox(71, 3, 56, 0.5), MAT.steelGround()); grnd.position.y = 1.5; stand.add(grnd);
    const postH = 160;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, postH, 24), MAT.steelGround()); post.position.y = 30 + postH / 2; stand.add(post);
    const ind = dialIndicator();
    const tipY = top + T; // vârful palpatorului pe fața de sus
    const indY = tipY + ind.userData.tipOffset - 0.5 - top;
    const clamp = new THREE.Mesh(chamferBox(20, 20, 20, 2), MAT.steelSatin()); clamp.position.set(0, indY + 40, 0); stand.add(clamp);
    const armL = 95;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, armL - 26, 20), MAT.steelGround()); arm.rotation.x = Math.PI / 2; arm.position.set(0, indY + 40, (armL - 26) / 2); stand.add(arm);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 44, 16), MAT.steelGround()); drop.position.set(0, indY + 40 - 22 + 4, armL - 28); stand.add(drop);
    ind.position.set(0, indY, armL - 12); stand.add(ind);
    stand.position.set(0, top, 20 - armL + 12 + 0);
    st.add(stand);
    ctx.stand = stand; ctx.ind = ind; ctx.top = top;
    ctx.xs = d.reads.map((_, i) => -Lp / 2 + 18 + i * ((Lp - 36) / (d.reads.length - 1)));
    ctx.placeAt = (i) => {
      stand.position.x = ctx.xs[i];
      ind.userData.setValue(d.reads[i]);
      const p = new THREE.Vector3(ctx.xs[i], top + indY, 20 + 0);
      st.view([p.x + 25, p.y + 20, p.z + 140], [p.x, p.y - 15, p.z]);
    };
    ind.userData.setValue(d.reads[0]); stand.position.x = ctx.xs[0];
  },

  steps: [
    {
      id: 'simboluri', title: 'Recunoaște simbolurile', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const s = new Sheet({ w: 150, h: 26, scale: 3.4, textSize: 5 });
        d.syms.forEach((sy, i) => { const x = 4 + i * 24; s.poly([[x, 4], [x + 20, 4], [x + 20, 22], [x, 22]], 'thin'); drawSym(s, sy.k, x + 10, 15, 6); s.text(x + 2.5, 5, `${i + 1}`, { size: 3.5, anchor: 'start', italic: false }); });
        s.mount(el);
        const rows = d.syms.map((sy, i) => ({ sy, sel: W.select(SYM.map((x) => x.n)), fb: W.select(['de formă (fără bază)', 'de orientare / poziție (cu bază)']) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Toleranța'), h('th', {}, 'Grupa')),
          rows.map((r, i) => h('tr', {}, h('td', {}, `${i + 1}`), h('td', {}, r.sel), h('td', {}, r.fb)))));
        return { rows, showSolution() { rows.forEach((r) => { r.sel.set(SYM.indexOf(r.sy)); r.fb.set(r.sy.f ? 0 : 1); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const a = r.sel.valueIdx(), b = r.fb.valueIdx();
          if (a < 0 || b < 0) return { incomplete: true };
          if (SYM[a] === r.sy) good++;
          if (b === (r.sy.f ? 0 : 1)) good++;
        }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.syms.map((s, i) => `${i + 1}. ${s.n} (${s.f ? 'formă' : 'cu bază'})`).join(' · '),
    },
    {
      id: 'cadru', title: 'Citește cadrul de toleranță de pe desen', points: 15,
      render(el, ctx) {
        const d = ctx.data;
        const s = new Sheet({ w: 120, h: 50, scale: 3.4, textSize: 5 });
        s.poly([[10, 10], [80, 10], [80, 22], [10, 22]]);
        s.hatch([[10, 10], [80, 10], [80, 22], [10, 22]], 3);
        // baza A (triunghi) pe fața de jos
        s.poly([[40, 10], [46, 10], [43, 6]], 'thick', true, { fill: '#111' }); s.line(43, 6, 43, 2, 'thin');
        s.poly([[39, -4], [47, -4], [47, 2], [39, 2]], 'thin'); s.text(43, -2.5, 'A', { size: 4.5, italic: false });
        s.line(60, 22, 60, 30, 'thin'); s.poly([[58.8, 24.5], [61.2, 24.5], [60, 22]], 'thin', true, { fill: '#111' });
        frame(s, 60, 30, 'par', fmt(d.tol), 'A');
        s.mount(el);
        const q1 = W.choice(['fața de sus trebuie să fie plană', `fața de sus trebuie să fie paralelă cu baza A, abatere ≤ ${fmt(d.tol)} mm`, `fața de sus trebuie să fie perpendiculară pe A`]);
        const q2 = W.choice(['fața de jos (A)', 'fața de sus', 'fața laterală']);
        el.append(h('div', { class: 'q' }, '1. Ce cere cadrul?'), q1, h('div', { class: 'q' }, '2. Pe ce față se așază piesa pe placa de control?'), q2);
        return { q1, q2, showSolution() { q1.setValue([1]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 1) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: (ctx) => `Paralelism ≤ ${fmt(ctx.data.tol)} mm față de baza A; piesa se așază pe fața A.`,
    },
    {
      id: 'masurare', title: 'Verifică paralelismul cu comparatorul', points: 40,
      intro: 'Comparatorul are diviziunea 0,01 mm (acul mare face o rotație pe 1 mm). Mută suportul în fiecare din cele 5 puncte și citește indicația, apoi calculează abaterea și decide.',
      render(el, ctx) {
        const d = ctx.data;
        const ins = d.reads.map(() => W.number({ width: 5 }));
        const btns = d.reads.map((_, i) => h('button', { type: 'button', onclick: () => { ctx.placeAt(i); btns.forEach((b, j) => b.classList.toggle('on', j === i)); } }, `Punctul ${i + 1}`));
        const dv = W.number({ width: 5 });
        const c = W.choice(['piesa este conformă', 'piesa nu este conformă']);
        el.append(h('div', { class: 'chips' }, btns), h('table', { class: 'tabel grid' }, h('tr', {}, d.reads.map((_, i) => h('th', {}, `P${i + 1}`))), h('tr', {}, ins.map((x) => h('td', {}, x)))),
          h('div', { class: 'q' }, 'Abaterea de la paralelism = max − min ='), dv, h('div', { class: 'q' }, `Toleranța din cadru: ${fmt(d.tol)} mm. Concluzia:`), c);
        ctx.placeAt(0); btns[0].classList.add('on');
        return { ins, dv, c, showSolution() { ins.forEach((x, i) => x.set(d.reads[i])); dv.set(d.dv); c.setValue([d.conf ? 0 : 1]); } };
      },
      check(ctx, api) {
        const d = ctx.data;
        const v = api.ins.map((x) => x.value()); const dv = api.dv.value(); const c = api.c.value()[0];
        if (v.some(Number.isNaN) || Number.isNaN(dv) || c == null) return { incomplete: true };
        // citirile se acceptă și relativ la un zero ales de elev (comparatorul adus la zero într-un punct)
        const off = v[0] - d.reads[0];
        const rel = v.every((x, i) => Math.abs(x - d.reads[i] - off) < 0.006);
        let good = rel ? v.length : v.filter((x, i) => Math.abs(x - d.reads[i]) < 0.006).length;
        const dvProp = Math.max(...v) - Math.min(...v);
        const okDv = Math.abs(dv - d.dv) < 0.006 || Math.abs(dv - dvProp) < 0.006;
        if (okDv) good += 2;
        if (c === (d.conf ? 0 : 1) || (okDv && c === (dv <= d.tol + 1e-9 ? 0 : 1))) good += 2;
        const n = v.length + 4;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n} puncte.`, record: { v, dv, c } };
      },
      solution: (ctx) => { const d = ctx.data; return `Citiri: ${d.reads.map((x) => fmt(x, 2)).join(' · ')} → abaterea = <b>${fmt(d.dv, 2)} mm</b> → <b>${d.conf ? 'conformă' : 'neconformă'}</b>`; },
    },
    {
      id: 'scrie', title: 'Alege cadrul potrivit pentru cerință', points: 20,
      render(el, ctx) {
        const d = ctx.data;
        const t = fmt(d.tol);
        const opts = [`∥ | ${t} | A`, `⊥ | ${t} | A`, `▱ | ${t}`, `∥ | ${t}`];
        const q = W.choice(opts);
        const q2 = W.choice(['planitatea', 'paralelismul', 'perpendicularitatea']);
        el.append(W.note(d.req.t), h('div', { class: 'q' }, '1. Cadrul corect:'), q, h('div', { class: 'q' }, '2. Care dintre acestea NU are nevoie de bază?'), q2);
        return { q, q2, showSolution() { q.setValue([d.req.ok]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === ctx.data.req.ok) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: (ctx) => `${['∥', '⊥', '▱'][ctx.data.req.ok]} | ${fmt(ctx.data.tol)}${ctx.data.req.ok === 2 ? '' : ' | A'} · planitatea nu are bază.`,
    },
  ],
});
