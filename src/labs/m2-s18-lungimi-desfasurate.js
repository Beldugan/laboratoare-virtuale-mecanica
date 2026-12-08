// M II · S18 · 25.01.2027 — Calcule de lungimi desfășurate și verificarea lor experimentală (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { benchVise } from '../models/fixtures.js';

const KTAB = [[0.5, 0.30], [1, 0.35], [2, 0.40], [3, 0.45], [5, 0.5]];
const kOf = (rs) => (KTAB.find(([q]) => Math.abs(q - rs) < 1e-6) || [0, rs >= 5 ? 0.5 : 0.35])[1];

// bandă îndoită la unghiul th (rad) în jurul unui dorn: picior 1 (l1) + arc (raza fibrei neutre rho) + picior 2 (l2)
function bentStrip({ l1, l2, rho, th, s, w }) {
  const path = new THREE.CurvePath();
  const P = (x, y) => new THREE.Vector3(x, y, 0);
  path.add(new THREE.LineCurve3(P(-l1, 0), P(0, 0)));
  const n = 24;
  let prev = P(0, 0);
  for (let i = 1; i <= n; i++) {
    const a = (th * i) / n;
    const p = P(rho * Math.sin(a), rho * (1 - Math.cos(a)));
    if (th > 1e-4) path.add(new THREE.LineCurve3(prev, p));
    prev = p;
  }
  const end = P(prev.x + l2 * Math.cos(th), prev.y + l2 * Math.sin(th));
  path.add(new THREE.LineCurve3(prev, end));
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, -s / 2); sh.lineTo(w / 2, -s / 2); sh.lineTo(w / 2, s / 2); sh.lineTo(-w / 2, s / 2); sh.closePath();
  const pts = path.getSpacedPoints(160);
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0);
  const g = new THREE.ExtrudeGeometry(sh, { steps: 200, bevelEnabled: false, extrudePath: curve });
  return new THREE.Mesh(g, MAT.steelBrushed());
}

runLab({
  id: 'm2-s18-lungimi-desfasurate',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S18',
  date: '25.01.2027',
  title: 'Îndoirea: fibra neutră și lungimile desfășurate',
  goal: 'Calculezi lungimile desfășurate (colțar, inel din sârmă, corpul clemei) cu ajutorul fibrei neutre și verifici calculul printr-o îndoire virtuală pe dorn.',
  paperTask: 'Treci fișa de calcul în caiet; în atelier (IP) trasezi liniile de îndoire și îndoi un colțar de probă din bandă 20 × 3, apoi măsori laturile.',
  teorie: `<p>La îndoire, fibrele interioare se comprimă, cele exterioare se întind, iar între ele există un strat care nu își schimbă lungimea – <b>fibra neutră</b>. La razele mici folosite în lăcătușerie ea se deplasează spre interiorul îndoiturii: <b>ρ = r + x</b>, cu <b>x = k · s</b> (r – raza interioară, s – grosimea).</p>
<table class="tabel"><tr><th>r / s</th><th>0,5</th><th>1</th><th>2</th><th>3</th><th>≥ 5</th></tr><tr><th>k</th><td>0,30</td><td>0,35</td><td>0,40</td><td>0,45</td><td>0,5</td></tr></table>
<p>Lungimea desfășurată = suma porțiunilor drepte + suma arcelor fibrei neutre. Arcul de 90°: <b>l = π · ρ / 2</b>; în general l = π · ρ · α / 180°.</p>
<p><b>Exemplu – colțar</b>: laturile interioare 30 și 20 mm, s = 3, r = 3 → r/s = 1, k = 0,35, ρ = 3 + 1,05 = 4,05; drepte (30 − 3) + (20 − 3) = 44; arc π · 4,05 / 2 ≈ 6,4; <b>L ≈ 50,4 mm</b>.</p>
<p><b>Inel din sârmă</b> (r mare față de grosime – fibra neutră la mijloc): L = π · (D<sub>interior</sub> + d<sub>sârmă</sub>).</p>
<p><b>Corpul clemei (R1)</b>: s = 5, r = 5 → ρ = 6,75; baza dreaptă 40 − 2 × 5 = 30; brațe 2 × (45 − 5) = 80; arce 2 × π × 6,75 / 2 ≈ 21,2 → <b>L ≈ 131 mm</b>.</p>
<p>Raza minimă de îndoire (oțel moale, la rece): r<sub>min</sub> ≈ (0,5…1) · s. După îndoire piesa se deschide puțin (<b>revenire elastică</b>): se îndoaie puțin peste unghi sau se folosesc șabloane.</p>`,
  data(rng) {
    const s = rng.pick([2, 3, 4]);
    const rs = rng.pick([0.5, 1, 2]);
    const r = s * rs;
    const a = rng.pick([25, 30, 35, 40]), b = rng.pick([15, 20, 25]);
    const k = kOf(rs), rho = r + k * s;
    const Lc = (a - r) + (b - r) + Math.PI * rho / 2;
    const dw = rng.pick([2, 3, 4]), Di = rng.pick([16, 20, 25, 30]);
    const Li = Math.PI * (Di + dw);
    return { s, rs, r, a, b, k, rho, Lc, dw, Di, Li };
  },
  intrebari(ctx) {
    const R = ctx.rng;
    const s = R.pick([2, 4, 5]), rs = R.pick([1, 2, 3]), r = s * rs, k = kOf(rs);
    const rho = r + k * s;
    return [
      { id: 'rho', text: `O tablă de ${s} mm se îndoaie cu raza interioară r = ${r} mm. Calculează raza fibrei neutre ρ.`, u: 'mm', ans: +rho.toFixed(2), tol: 0.02 },
      { id: 'arc', text: `Cât este lungimea arcului fibrei neutre pentru o îndoire de 90° cu această rază (π · ρ / 2), rotunjită la 0,1 mm?`, u: 'mm', ans: Math.round(Math.PI * rho / 2 * 10) / 10, tol: 0.11 },
    ];
  },
  varianta: (ctx) => { const d = ctx.data; return `Colțar: laturi interioare ${d.a} și ${d.b} mm, s = ${d.s} mm, r = ${fmt(d.r)} mm; inel: sârmă Ø${d.dw}, Dint = ${d.Di} mm.`; },

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [-60, 260, 220], target: [-30, 120, 0] });
    const vise = benchVise(d.s); vise.position.set(0, 0, 0); st.add(vise);
    vise.userData.setOpening(d.s);
    const top = vise.userData.jawTopY;
    const sx = -30 + d.s / 2; // axa benzii, între fălci
    // dornul de îndoire (raza = raza interioară r), așezat pe falca fixă
    const rr = Math.max(d.r, 0.8);
    const mandrel = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 60, 48), MAT.steelGround());
    mandrel.rotation.x = Math.PI / 2;
    mandrel.position.set(sx - d.rho, top, 0);
    st.add(mandrel);
    const blk = new THREE.Mesh(new THREE.BoxGeometry(18, rr, 60), MAT.steelGround());
    blk.position.set(sx - d.rho - 9 + 0.01, top - rr / 2, 0); st.add(blk);
    ctx.mandrel = mandrel;
    ctx.top = top;
    ctx.stripHolder = new THREE.Group(); st.add(ctx.stripHolder);
    ctx.showStrip = (L, th) => {
      ctx.stripHolder.clear();
      const l1 = d.a - d.r;
      const arcLen = Math.PI * d.rho / 2 * (th / (Math.PI / 2));
      const l2 = Math.max(0, L - l1 - arcLen);
      const m = bentStrip({ l1, l2, rho: d.rho, th, s: d.s, w: 20 });
      ctx.stripHolder.add(m);
      ctx.stripHolder.rotation.z = Math.PI / 2;
      ctx.stripHolder.position.set(sx, top, 0);
      return l2;
    };
    ctx.showStrip(d.Lc, 0);
  },

  steps: [
    {
      id: 'fibra', title: 'Fibra neutră și coeficientul k', points: 15,
      render(el, ctx) {
        const d = ctx.data;
        const q1 = W.choice(['la jumătatea grosimii, întotdeauna', 'deplasată spre interiorul îndoiturii, la raze mici', 'pe fața exterioară']);
        const k = W.number({ unit: '', width: 4 });
        const x = W.number({ unit: 'mm', width: 4 });
        el.append(h('div', { class: 'q' }, '1. Unde se află fibra neutră la îndoirile din lăcătușerie (raze mici)?'), q1,
          h('div', { class: 'q' }, `2. Colțarul tău: s = ${d.s} mm, r = ${fmt(d.r)} mm. Raportul r/s = ${fmt(d.rs)}. Coeficientul k din tabel:`), k,
          h('div', { class: 'q' }, '3. Deplasarea fibrei neutre x = k · s:'), x);
        return { q1, k, x, showSolution() { q1.setValue([1]); k.set(d.k); x.set(+(d.k * d.s).toFixed(2)); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.k.value(), api.x.value()];
        if (v[0] == null || Number.isNaN(v[1]) || Number.isNaN(v[2])) return { incomplete: true };
        const d = ctx.data;
        const good = [v[0] === 1, Math.abs(v[1] - d.k) < 0.001, Math.abs(v[2] - d.k * d.s) < 0.011].filter(Boolean).length;
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: v };
      },
      solution: (ctx) => `deplasată spre interior · k = <b>${fmt(ctx.data.k)}</b> · x = <b>${fmt(ctx.data.k * ctx.data.s)} mm</b>`,
    },
    {
      id: 'coltar', title: 'Lungimea desfășurată a colțarului', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const rho = W.number({ width: 5 }), dr = W.number({ width: 5 }), arc = W.number({ width: 5 }), L = W.number({ width: 5 });
        el.append(W.note(`Colțar: laturile interioare <b>${d.a}</b> și <b>${d.b}</b> mm, s = <b>${d.s}</b> mm, r = <b>${fmt(d.r)}</b> mm, unghi 90°.`),
          h('div', { class: 'q' }, 'ρ = r + k · s = '), rho, h('div', { class: 'q' }, 'Porțiunile drepte (a − r) + (b − r) = '), dr,
          h('div', { class: 'q' }, 'Arcul π · ρ / 2 = '), arc, h('div', { class: 'q' }, 'Lungimea desfășurată L = '), L);
        ctx.stage.view([-60, ctx.top + 120, 200], [-35, ctx.top + 10, 0]);
        return { ins: [rho, dr, arc, L], showSolution() { rho.set(+d.rho.toFixed(2)); dr.set(d.a + d.b - 2 * d.r); arc.set(+(Math.PI * d.rho / 2).toFixed(1)); L.set(+d.Lc.toFixed(1)); } };
      },
      check(ctx, api) {
        const v = api.ins.map((i) => i.value());
        if (v.some(Number.isNaN)) return { incomplete: true };
        const d = ctx.data;
        const want = [d.rho, d.a + d.b - 2 * d.r, Math.PI * d.rho / 2, d.Lc];
        const tol = [0.02, 0.01, 0.15, 0.3];
        const good = v.filter((x, i) => Math.abs(x - want[i]) <= tol[i]).length;
        ctx.userL = v[3];
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: (ctx) => { const d = ctx.data; return `ρ = ${fmt(d.r)} + ${fmt(d.k)} · ${d.s} = <b>${fmt(d.rho)}</b>; drepte = <b>${fmt(d.a + d.b - 2 * d.r)}</b>; arc = <b>${fmt(Math.PI * d.rho / 2, 1)}</b>; L ≈ <b>${fmt(d.Lc, 1)} mm</b>`; },
    },
    {
      id: 'proba', title: 'Verificarea experimentală: îndoaie banda pe dorn', points: 20,
      intro: 'Banda de probă (20 × s) are exact lungimea pe care ai calculat-o. Prinde-o pe dorn și îndoaie la 90°. Apoi citește latura obținută și calculează eroarea față de latura cerută. Calculul e bun dacă eroarea este de cel mult 1 mm.',
      render(el, ctx) {
        const d = ctx.data;
        const L = Number.isFinite(ctx.userL) ? ctx.userL : d.Lc;
        const slider = h('input', { type: 'range', min: 0, max: 90, value: 0, style: 'width:100%' });
        const lbl = h('div', { class: 'note' }, `Lungimea benzii: ${fmt(L, 1)} mm. Unghi: 0°`);
        let l2 = 0;
        slider.addEventListener('input', () => {
          const th = +slider.value * Math.PI / 180;
          l2 = ctx.showStrip(L, th);
          lbl.innerHTML = `Lungimea benzii: ${fmt(L, 1)} mm. Unghi: ${slider.value}°` + (+slider.value === 90 ? ` · <b>Latura a doua, măsurată la interior: ${fmt(l2 + d.r, 1)} mm</b>` : '');
        });
        const err = W.number({ width: 5 });
        const ok = W.choice(['calculul este bun (|eroare| ≤ 1 mm)', 'calculul trebuie refăcut']);
        el.append(slider, lbl, h('div', { class: 'q' }, `Eroarea = latura obținută − ${d.b} mm =`), err, h('div', { class: 'q' }, 'Concluzia:'), ok);
        ctx.stage.view([-40, ctx.top + 40, 150], [-45, ctx.top + 10, 0]);
        return { err, ok, get L() { return L; }, d, showSolution() { const real = +(L - (d.a - d.r) - Math.PI * d.rho / 2 + d.r - d.b).toFixed(1); err.set(real); ok.setValue([Math.abs(real) <= 1 ? 0 : 1]); } };
      },
      check(ctx, api) {
        const e = api.err.value(), c = api.ok.value()[0];
        if (Number.isNaN(e) || c == null) return { incomplete: true };
        const d = ctx.data;
        const l1 = d.a - d.r, l2 = api.L - l1 - Math.PI * d.rho / 2;
        const real = +(l2 + d.r - d.b).toFixed(1);
        const good = [Math.abs(e - real) <= 0.11, c === (Math.abs(real) <= 1 ? 0 : 1)].filter(Boolean).length;
        return { ok: good === 2, frac: good / 2, msg: `Latura obținută: ${fmt(l2 + d.r, 1)} mm.`, record: e };
      },
      solution: () => 'Eroarea = latura citită după îndoire − latura cerută; dacă |eroare| ≤ 1 mm, calculul este bun.',
    },
    {
      id: 'inel', title: 'Inelul din sârmă', points: 15,
      render(el, ctx) {
        const d = ctx.data;
        const L = W.number({ width: 6 });
        el.append(W.note(`Inel din sârmă Ø${d.dw} mm, diametrul interior ${d.Di} mm. Raza este mare față de grosime, deci fibra neutră e la mijlocul sârmei.`), h('div', { class: 'q' }, 'L = π · (Dint + d) ='), L);
        return { L, showSolution() { L.set(+d.Li.toFixed(1)); } };
      },
      check(ctx, api) {
        const v = api.L.value(); if (Number.isNaN(v)) return { incomplete: true };
        return { ok: Math.abs(v - ctx.data.Li) <= 0.2, record: v };
      },
      solution: (ctx) => `L = π · (${ctx.data.Di} + ${ctx.data.dw}) ≈ <b>${fmt(ctx.data.Li, 1)} mm</b>`,
    },
    {
      id: 'clema', title: 'Verifică lungimea corpului clemei (R1)', points: 25,
      intro: 'Corpul clemei: platbandă 30 × 5, r = 5 mm, baza <b>interioară</b> 40 mm, brațele <b>interioare</b> 45 mm (cote măsurate pe interiorul îndoiturii), două îndoiri la 90°.',
      render(el) {
        const ins = [W.number({ width: 5 }), W.number({ width: 5 }), W.number({ width: 5 }), W.number({ width: 5 }), W.number({ width: 5 })];
        el.append(h('div', { class: 'q' }, 'ρ = r + k · s (r/s = 1) ='), ins[0], h('div', { class: 'q' }, 'Baza dreaptă 40 − 2 · 5 ='), ins[1],
          h('div', { class: 'q' }, 'Brațele drepte 2 · (45 − 5) ='), ins[2], h('div', { class: 'q' }, 'Cele două arce 2 · π · ρ / 2 ='), ins[3], h('div', { class: 'q' }, 'L ='), ins[4]);
        return { ins, showSolution() { [6.75, 30, 80, 21.2, 131.2].forEach((x, i) => ins[i].set(x)); } };
      },
      check(ctx, api) {
        const v = api.ins.map((i) => i.value()); if (v.some(Number.isNaN)) return { incomplete: true };
        const want = [6.75, 30, 80, Math.PI * 6.75, 30 + 80 + Math.PI * 6.75]; const tol = [0.01, 0.01, 0.01, 0.15, 0.6];
        const good = v.filter((x, i) => Math.abs(x - want[i]) <= tol[i]).length;
        return { ok: good === 5, frac: good / 5, msg: `${good} din 5.`, record: v };
      },
      solution: () => 'ρ = 6,75 · baza 30 · brațe 80 · arce ≈ 21,2 · <b>L ≈ 131 mm</b>',
    },
  ],
});
