// M IV · IP · 05.04.2027 — Poziționarea cu știfturi și articularea pe bolț
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, sharpLathe } from '../core/geo.js';

const PIESE = [
  { n: 'știft cilindric (de poziționare)', make: (d) => sharpLathe([[0, 0], [d / 2 - 0.4, 0], [d / 2, 0.4], [d / 2, 5 * d - 0.4], [d / 2 - 0.4, 5 * d], [0, 5 * d]]) },
  { n: 'știft conic (conicitate 1:50)', make: (d) => sharpLathe([[0, 0], [d / 2 - 0.3, 0], [d / 2, 0.3], [d / 2 + 5 * d / 100, 5 * d - 0.3], [d / 2 + 5 * d / 100 - 0.3, 5 * d], [0, 5 * d]]) },
  { n: 'știft elastic (tubular, crestat)', make: null },
  { n: 'bolț cu cap (se asigură cu splint)', make: null },
  { n: 'bolț cu canale pentru inele de siguranță', make: null },
];
const ORD = ['strâng piesele împreună în poziția de lucru (cu șuruburile sau cu o menghină)', 'găuresc ambele piese deodată, cu burghiu cu 0,2…0,3 mm mai mic', 'alezez gaura la cotă (H7) cu alezorul', 'curăț așchiile și ung ușor știftul', 'introduc știftul prin presare sau cu ciocanul de cupru'];

function pinMesh(k, d) {
  const g = new THREE.Group();
  if (PIESE[k].make) { const m = new THREE.Mesh(PIESE[k].make(d), MAT.steelGround()); g.add(m); }
  else if (k === 2) {
    const sh = new THREE.Shape(); const R = d / 2, r = R - d * 0.12, gap = 0.35;
    sh.absarc(0, 0, R, gap / R, Math.PI * 2 - gap / R, false); sh.absarc(0, 0, r, Math.PI * 2 - gap / r, gap / r, true); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 5 * d, bevelEnabled: false, curveSegments: 32 }); geo.rotateX(-Math.PI / 2);
    g.add(new THREE.Mesh(geo, MAT.steelBlack()));
  } else if (k === 3) {
    const m = new THREE.Mesh(sharpLathe([[0, 0], [d / 2, 0], [d / 2, 5 * d], [d * 0.8, 5 * d], [d * 0.8, 5.5 * d], [0, 5.5 * d]]), MAT.steelTurned()); g.add(m);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.14, d * 0.14, d * 1.02, 12), MAT.steelBlack()); hole.rotation.z = Math.PI / 2; hole.position.y = d * 0.6; g.add(hole);
  } else {
    const m = new THREE.Mesh(sharpLathe([[0, 0], [d / 2, 0], [d / 2, 0.4 * d], [d / 2 - 0.12 * d, 0.4 * d], [d / 2 - 0.12 * d, 0.55 * d], [d / 2, 0.55 * d], [d / 2, 4.45 * d], [d / 2 - 0.12 * d, 4.45 * d], [d / 2 - 0.12 * d, 4.6 * d], [d / 2, 4.6 * d], [d / 2, 5 * d], [0, 5 * d]]), MAT.steelGround()); g.add(m);
  }
  return g;
}

runLab({
  id: 'm4-10-stifturi-bolturi',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '05.04.2027',
  title: 'Poziționarea cu știfturi și articularea pe bolț',
  goal: 'Recunoști știfturile și bolțurile, stabilești tehnologia de montare a știfturilor de poziționare, calculezi diametrul mare al unui știft conic și articulezi o pârghie pe bolț.',
  paperTask: 'În atelier: poziționezi blocul cu două știfturi și articulezi pârghia pe bolț (zona E); verifici rotirea liberă.',
  teorie: `<p><b>Știfturile</b> poziționează precis două piese una față de alta (repoziționare identică după demontare) sau transmit forțe mici. <b>Bolțurile</b> realizează articulații (piese care se rotesc una față de alta).</p>
<ul><li><b>știft cilindric</b> – în gaură alezată H7, cu ușoară strângere; pentru poziționare se pun <b>două</b> știfturi, cât mai depărtate;</li>
<li><b>știft conic</b> – conicitate 1:50; se poate demonta și monta de multe ori fără să-și piardă precizia; D = d + L/50;</li>
<li><b>știft elastic</b> (tub crestat) – se montează în gaură doar găurită, fără alezare; ieftin, pentru precizie mică;</li>
<li><b>bolțul</b> – cu cap și splint, sau cu canale pentru inele de siguranță; în articulație bolțul are <b>joc</b> în una dintre piese și se unge.</li></ul>
<p><b>Montarea știfturilor de poziționare</b>: piesele se strâng împreună în poziția finală, se găuresc <b>deodată</b> și se alezează împreună, apoi se introduc știfturile.</p>`,
  data(rng) {
    const show = rng.shuffle([0, 1, 2, 3, 4]);
    const d = rng.pick([5, 6, 8, 10]), L = rng.pick([30, 40, 50, 60]);
    const art = rng.pick([0, 1]); // 0 – bolț cu splint, 1 – bolț cu inele
    return { show, d, L, D: d + L / 50, art };
  },
  intrebari(ctx) {
    const r = ctx.rng; const d = r.pick([4, 6, 8]), L = r.pick([20, 35, 50]);
    return [
      { id: 'D', text: `Știft conic d = ${d} mm, L = ${L} mm (1:50). Diametrul mare D = d + L/50:`, u: 'mm', ans: d + L / 50, tol: 0.001 },
      { id: 'n', text: 'Câte știfturi de poziționare se folosesc, minimum, ca o piesă să nu se poată roti și deplasa?', u: '', ans: 2, tol: 0 },
    ];
  },
  varianta: (ctx) => `Știft conic ${ctx.data.d} × ${ctx.data.L}; articulație cu ${ctx.data.art ? 'inele de siguranță' : 'splint'}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 340, 430], target: [0, 10, 40], bench: 'lab', minDist: 20 });
    ctx.objs = d.show.map((k, i) => { const p = pinMesh(k, 8); const w = new THREE.Group(); p.rotation.z = Math.PI / 2; p.position.set(-20, 5, 0); w.add(p); w.position.set(-160 + i * 80, 0, 140); st.add(w); st.label(w, `${i + 1}`, { offset: [0, 14, -12], cls: 'acc' }); return w; });
    // placa de bază, blocul poziționat cu două știfturi, pârghia pe bolț
    const base = new THREE.Mesh(chamferBox(300, 20, 140, 3), MAT.steelBrushed()); base.position.set(0, 10, -40); st.add(base);
    const block = new THREE.Mesh(chamferBox(90, 50, 60, 2), MAT.castIronPainted(0x4c6070)); block.position.set(-70, 45, -40); st.add(block);
    for (const x of [-105, -35]) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 2, 24), MAT.steelGround()); pin.position.set(x, 70.6, -40 + (x < -60 ? -18 : 18)); st.add(pin); }
    const ear = new THREE.Mesh(chamferBox(16, 60, 50, 2), MAT.castIronPainted(0x4c6070)); ear.position.set(80, 50, -40); st.add(ear);
    const lever = new THREE.Group(); lever.position.set(80, 65, -40 + 25 - 14.5 + 25 - 25 + 0); st.add(lever);
    const lb = new THREE.Mesh(chamferBox(160, 20, 8, 2), MAT.steelBlued()); lb.position.set(60, 0, 4); lever.add(lb);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 10, 40), MAT.steelBlued()); boss.rotation.x = Math.PI / 2; boss.position.z = 4; lever.add(boss);
    const bolt = new THREE.Group(); bolt.add(pinMesh(d.art ? 4 : 3, 10)); bolt.rotation.x = -Math.PI / 2; bolt.position.set(80, 65, 30); bolt.visible = false; st.add(bolt);
    ctx.lever = lever; ctx.bolt = bolt; ctx.pinned = false;
    ctx.insert = () => { bolt.visible = true; bolt.position.set(80, 65, -70); bolt.rotation.set(Math.PI / 2, 0, 0); ctx.pinned = true; st.view([170, 140, 120], [80, 60, -30]); };
    ctx.look = (i) => { const o = ctx.objs[i]; st.view([o.position.x, 70, o.position.z + 60], [o.position.x - 10, 5, o.position.z]); };
  },

  steps: [
    {
      id: 'recunoastere', title: 'Recunoaște știfturile și bolțurile', points: 25,
      render(el, ctx) {
        const rows = ctx.data.show.map((k, i) => ({ k, i, s: W.select(PIESE.map((p) => p.n)) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.s)))));
        return { rows, showSolution() { rows.forEach((r) => r.s.set(r.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.show.map((k, i) => `${i + 1}. ${PIESE[k].n}`).join(' · '),
    },
    {
      id: 'tehnologie', title: 'Montarea știfturilor de poziționare', points: 25,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORD.map((_, i) => i));
        const w = W.order(perm.map((i) => ORD[i]));
        el.append(w);
        ctx.stage.view([-70, 160, 120], [-70, 50, -40]);
        return { w, perm, showSolution() { w.setValue(ORD.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < ORD.length) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === ORD.length, frac: good / ORD.length, msg: `${good} din ${ORD.length}.`, record: v };
      },
      solution: () => ORD.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
    {
      id: 'conic', title: 'Știftul conic', points: 20,
      render(el, ctx) {
        const d = ctx.data; const D = W.number({ width: 5 });
        el.append(W.note(`Știft conic <b>${d.d} × ${d.L}</b> (d = ${d.d} mm, L = ${d.L} mm, conicitate 1:50).`), h('div', { class: 'q' }, 'D = d + L/50 ='), D);
        return { D };
      },
      check(ctx, api) { const v = api.D.value(); if (Number.isNaN(v)) return { incomplete: true }; return { ok: Math.abs(v - ctx.data.D) < 0.001, record: v }; },
      solution: (ctx) => `D = ${ctx.data.d} + ${ctx.data.L}/50 = <b>${fmt(ctx.data.D, 2)} mm</b>`,
    },
    {
      id: 'articulatie', title: 'Articulează pârghia pe bolț', points: 30,
      render(el, ctx) {
        const d = ctx.data;
        const sl = h('input', { type: 'range', min: -40, max: 40, value: 0, style: 'width:100%' });
        sl.addEventListener('input', () => { if (!ctx.pinned) { ctx.toast('Introdu întâi bolțul.', 'bad'); sl.value = 0; return; } ctx.lever.rotation.z = +sl.value * Math.PI / 180; });
        const fix = W.choice(['splint trecut prin gaura bolțului, cu brațele îndoite', 'inel de siguranță în canalul bolțului', 'sudură']);
        const joc = W.choice(['bolțul are joc în pârghie (se rotește liber) și se unge', 'bolțul se presează cu strângere în ambele piese']);
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.insert() }, 'Introdu bolțul')), h('div', { class: 'q' }, 'Rotește pârghia:'), sl,
          h('div', { class: 'q' }, `1. Bolțul tău se asigură axial cu:`), fix, h('div', { class: 'q' }, '2. Într-o articulație:'), joc);
        ctx.stage.view([150, 180, 200], [60, 60, -30]);
        return { fix, joc, showSolution() { ctx.insert(); fix.setValue([d.art]); joc.setValue([0]); } };
      },
      check(ctx, api) {
        const a = api.fix.value()[0], b = api.joc.value()[0]; if (a == null || b == null) return { incomplete: true };
        const good = (a === ctx.data.art) + (b === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => `${ctx.data.art ? 'inel de siguranță' : 'splint'} · bolțul are joc și se unge`,
    },
  ],
});
