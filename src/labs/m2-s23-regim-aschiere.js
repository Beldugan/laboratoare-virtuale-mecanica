// M II · S23 · 08.03.2027 — Calculul regimului de așchiere pentru găurire și polizare (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { drillPress, benchGrinder, twistDrill } from '../models/machines.js';

const SPEEDS = [280, 450, 710, 1120, 1800, 2800];
const DRILLS = [5, 6, 6.6, 6.8, 8.5];
const nOf = (v, d) => (1000 * v) / (Math.PI * d);
const pickSpeed = (n) => [...SPEEDS].reverse().find((s) => s <= n) ?? SPEEDS[0];

runLab({
  id: 'm2-s23-regim-aschiere',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S23',
  date: '08.03.2027',
  title: 'Regimul de așchiere la găurire și polizare',
  goal: 'Calculezi turația burghiului din viteza de așchiere, alegi turația disponibilă pe mașina de găurit, verifici viteza periferică a pietrei de polizor și calculezi adaosul de prelucrare.',
  paperTask: 'Treci în caiet tabelul cu burghiele (d, n calculat, n ales) și verificarea polizorului.',
  teorie: `<p><b>Viteza de așchiere</b> v (m/min) este viteza cu care tăișul se deplasează față de material. La găurire ea depinde de diametrul burghiului d (mm) și de turația n (rot/min):</p>
<p style="text-align:center"><b>v = π · d · n / 1000</b> &nbsp;⇒&nbsp; <b>n = 1000 · v / (π · d)</b></p>
<p>Pentru oțel moale cu burghie din oțel rapid (HSS) se ia v ≈ <b>25 m/min</b>. Mașina nu are orice turație: se alege <b>turația disponibilă imediat inferioară</b> celei calculate (o turație mai mare încălzește și tocește burghiul).</p>
<p><b>Avansul</b> s (mm/rot) – cât pătrunde burghiul la o rotație (la mână: apăsare uniformă, fără smucituri). <b>Adâncimea de așchiere</b> la găurire în plin: t = d/2.</p>
<h3>Polizarea</h3><p>Pentru piatra de polizor, viteza periferică se dă în <b>m/s</b>: <b>v = π · D · n / 60 000</b> (D în mm). Pe eticheta pietrei este scrisă viteza maximă admisă (de ex. 35 m/s) – <b>nu se depășește niciodată</b>, altfel piatra se poate sparge. Turația maximă: n<sub>max</sub> = v<sub>max</sub> · 60 000 / (π · D).</p>
<h3>Adaosul de prelucrare</h3><p>Stratul de material îndepărtat prin prelucrare: A = dimensiunea semifabricatului − dimensiunea piesei finite. Pe o parte: A/2 (dacă se prelucrează ambele părți).</p>`,
  data(rng) {
    const drills = rng.shuffle(DRILLS).slice(0, 3).sort((a, b) => a - b);
    const v = rng.pick([20, 25, 30]);
    const D = rng.pick([150, 175, 200, 250]);
    const nG = 2850;
    const a = rng.pick([40, 50, 60]), b = rng.pick([30, 40]), ad = rng.pick([2, 3, 4]);
    return { drills, v, D, nG, vG: Math.PI * D * nG / 60000, a, b, ad };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const d = r.pick([4, 10, 12]), v = r.pick([20, 25]);
    const D = r.pick([125, 150]), n = 2850;
    return [
      { id: 'n', text: `Ce turație (rot/min, rotunjită la întreg) trebuie pentru un burghiu Ø${d} la v = ${v} m/min?`, u: 'rot/min', ans: Math.round(nOf(v, d)), tol: 3 },
      { id: 'vp', text: `Ce viteză periferică (m/s) are o piatră Ø${D} la ${n} rot/min? (0,1 m/s)`, u: 'm/s', ans: Math.round(Math.PI * D * n / 60000 * 10) / 10, tol: 0.11 },
    ];
  },
  varianta: (ctx) => { const d = ctx.data; return `Burghie Ø${d.drills.map((x) => fmt(x)).join(', Ø')} · v = ${d.v} m/min · piatra Ø${d.D}.`; },

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [250, 900, 1500], target: [40, 300, 0], maxDist: 2600 });
    const dp = drillPress(SPEEDS); dp.position.set(-200, 0, 0); st.add(dp);
    const gr = benchGrinder({ D: d.D, label: `${d.D} × 25 × 32  A 60 K 5 V  –  35 m/s`, n: d.nG }); gr.position.set(330, 0, 40); st.add(gr);
    gr.userData.setRest(2);
    // suportul de burghie
    const stand = new THREE.Mesh(chamferBox(140, 26, 50, 3), MAT.plastic(0x2a3d6b)); stand.position.set(40, 13, 220); st.add(stand);
    ctx.drillObjs = d.drills.map((dd, i) => {
      const dr = twistDrill(dd); dr.position.set(-10 + i * 45, 26 - 20, 220); st.add(dr);
      st.label(dr, `Ø${fmt(dd)}`, { offset: [0, dr.userData.L + 8, 0], cls: 'acc' });
      return dr;
    });
    // piesa în menghina mașinii
    const vise = new THREE.Mesh(chamferBox(120, 50, 90, 4), MAT.castIronPainted(0x3b4a58)); vise.position.set(-200, dp.userData.tableTop + 25, 40); st.add(vise);
    const work = new THREE.Mesh(chamferBox(d.a, 20, d.b, 0.5), MAT.millScaleSteel()); work.position.set(-200, dp.userData.tableTop + 60, 40); st.add(work);
    ctx.dp = dp; ctx.gr = gr;
    ctx.mount = (i) => {
      const dr = twistDrill(d.drills[i]);
      dp.userData.mount(dr);
      st.view([-60, 470, 330], [-200, 400, 40]);
    };
  },

  steps: [
    {
      id: 'turatii', title: 'Calculează turația pentru fiecare burghiu', points: 30,
      intro: 'Apasă pe burghiu ca să-l prinzi în mandrină. Calculează n = 1000 · v / (π · d), rotunjit la întreg.',
      render(el, ctx) {
        const d = ctx.data;
        const ins = d.drills.map(() => W.number({ unit: 'rot/min', width: 6 }));
        el.append(W.note(`Viteza de așchiere: <b>v = ${d.v} m/min</b> (oțel moale, burghiu HSS).`),
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Burghiul'), h('th', {}, 'n calculat')),
            d.drills.map((dd, i) => h('tr', {}, h('td', {}, h('button', { type: 'button', onclick: () => ctx.mount(i) }, `Ø${fmt(dd)}`)), h('td', {}, ins[i])))));
        return { ins, showSolution() { ins.forEach((x, i) => x.set(Math.round(nOf(d.v, d.drills[i])))); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = api.ins.map((x) => x.value()); if (v.some(Number.isNaN)) return { incomplete: true };
        const good = v.filter((x, i) => Math.abs(x - nOf(d.v, d.drills[i])) <= 3).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.drills.map((dd) => `Ø${fmt(dd)}: n = 1000 · ${ctx.data.v} / (π · ${fmt(dd)}) ≈ <b>${Math.round(nOf(ctx.data.v, dd))}</b>`).join('<br>'),
    },
    {
      id: 'alegere', title: 'Alege turația de pe mașină', points: 25,
      intro: 'Uită-te la plăcuța cu turații de pe capota mașinii și alege, pentru fiecare burghiu, turația disponibilă imediat inferioară celei calculate.',
      onShow(ctx) { ctx.stage.view([-150, 640, 300], [-200, 610, 66]); },
      render(el, ctx) {
        const d = ctx.data;
        const sels = d.drills.map(() => W.select(SPEEDS.map(String)));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Burghiul'), h('th', {}, 'n ales')), d.drills.map((dd, i) => h('tr', {}, h('td', {}, `Ø${fmt(dd)}`), h('td', {}, sels[i])))),
          h('div', { class: 'q' }, 'De ce nu alegem turația imediat superioară?'));
        const q = W.choice(['burghiul s-ar încălzi și s-ar toci repede', 'gaura ar ieși mai mică', 'mașina nu pornește']);
        el.append(q);
        return { sels, q, showSolution() { sels.forEach((s, i) => s.set(SPEEDS.indexOf(pickSpeed(nOf(d.v, d.drills[i]))))); q.setValue?.([0]); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = api.sels.map((s) => s.valueIdx()); const q = api.q.value()[0];
        if (v.some((x) => x < 0) || q == null) return { incomplete: true };
        let good = v.filter((x, i) => SPEEDS[x] === pickSpeed(nOf(d.v, d.drills[i]))).length + (q === 0);
        const n = v.length + 1;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: v };
      },
      solution: (ctx) => ctx.data.drills.map((dd) => `Ø${fmt(dd)}: <b>${pickSpeed(nOf(ctx.data.v, dd))} rot/min</b>`).join(' · ') + ' · altfel burghiul se încălzește și se tocește.',
    },
    {
      id: 'polizor', title: 'Verifică polizorul', points: 30,
      intro: 'Citește pe plăcuța polizorului turația motorului și pe eticheta pietrei diametrul și viteza maximă admisă.',
      onShow(ctx) { ctx.stage.view([330, 330, 640], [330, 140, 40]); },
      render(el, ctx) {
        const bx = 330 + 145 + 12.5;
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.stage.view([330, 165, 330], [330, 155, 116]) }, 'Plăcuța motorului'),
          h('button', { type: 'button', onclick: () => ctx.stage.view([bx + 230, 160, 40], [bx, 155, 40]) }, 'Eticheta pietrei'),
          h('button', { type: 'button', onclick: () => ctx.stage.view([330, 330, 640], [330, 140, 40]) }, 'Tot polizorul')));
        const v = W.number({ unit: 'm/s', width: 6 }), nmax = W.number({ unit: 'rot/min', width: 6 });
        const c = W.choice(['piatra poate fi folosită pe acest polizor', 'piatra NU poate fi folosită (se depășește viteza admisă)']);
        const g = W.choice(['≤ 3 mm', '10 mm', 'oricât, nu contează']);
        el.append(h('div', { class: 'q' }, '1. Viteza periferică v = π · D · n / 60 000 ='), v, h('div', { class: 'q' }, '2. Turația maximă admisă a pietrei n max = 35 · 60 000 / (π · D) ='), nmax,
          h('div', { class: 'q' }, '3. Concluzia:'), c, h('div', { class: 'q' }, '4. Distanța dintre reazem și piatră trebuie să fie:'), g);
        const d = ctx.data;
        return { v, nmax, c, g, showSolution() { v.set(+d.vG.toFixed(1)); nmax.set(Math.floor(35 * 60000 / (Math.PI * d.D))); c.setValue([d.vG <= 35 ? 0 : 1]); g.setValue([0]); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = api.v.value(), n = api.nmax.value(), c = api.c.value()[0], g = api.g.value()[0];
        if (Number.isNaN(v) || Number.isNaN(n) || c == null || g == null) return { incomplete: true };
        const nm = 35 * 60000 / (Math.PI * d.D);
        const good = [Math.abs(v - d.vG) <= 0.15, Math.abs(n - nm) <= 5, c === (d.vG <= 35 ? 0 : 1), g === 0].filter(Boolean).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: { v, n, c, g } };
      },
      solution: (ctx) => { const d = ctx.data; return `v = π · ${d.D} · ${d.nG} / 60 000 ≈ <b>${fmt(d.vG, 1)} m/s</b>; n max ≈ <b>${Math.floor(35 * 60000 / (Math.PI * d.D))} rot/min</b> → ${d.vG <= 35 ? '<b>se poate folosi</b>' : '<b>NU se poate folosi</b>'}; reazemul la ≤ 3 mm.`; },
    },
    {
      id: 'adaos', title: 'Adaosul de prelucrare', points: 15,
      render(el, ctx) {
        const d = ctx.data;
        const A = W.number({ width: 5 }), a2 = W.number({ width: 5 });
        el.append(W.note(`Piesa finită: <b>${d.a} × ${d.b}</b> mm. Semifabricatul debitat: <b>${d.a + d.ad} × ${d.b + d.ad}</b> mm. Se pilește pe toate laturile.`),
          h('div', { class: 'q' }, 'Adaosul total pe o dimensiune A ='), A, h('div', { class: 'q' }, 'Adaosul pe o parte A/2 ='), a2);
        ctx.stage.view([-60, 470, 330], [-200, 370, 40]);
        return { A, a2, showSolution() { A.set(d.ad); a2.set(d.ad / 2); } };
      },
      check(ctx, api) {
        const d = ctx.data; const A = api.A.value(), a2 = api.a2.value(); if (Number.isNaN(A) || Number.isNaN(a2)) return { incomplete: true };
        const good = (Math.abs(A - d.ad) < 0.01) + (Math.abs(a2 - d.ad / 2) < 0.01);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [A, a2] };
      },
      solution: (ctx) => `A = <b>${ctx.data.ad} mm</b>; pe o parte <b>${fmt(ctx.data.ad / 2)} mm</b>`,
    },
  ],
});
