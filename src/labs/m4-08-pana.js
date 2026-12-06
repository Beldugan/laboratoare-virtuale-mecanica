// M IV · IP · 22.03.2027 — Montarea și demontarea roții pe arbore cu pană paralelă
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { brush, subtract, union, toMesh, chamferBox } from '../core/geo.js';
import { makeCaliper } from './measure-common.js';

// pene paralele (SR ISO 773, extras): d arbore → b × h, t1 (arbore), t2 (butuc)
const PANE = [
  { lo: 17, hi: 22, b: 6, h: 6, t1: 3.5, t2: 2.8 },
  { lo: 22, hi: 30, b: 8, h: 7, t1: 4, t2: 3.3 },
  { lo: 30, hi: 38, b: 10, h: 8, t1: 5, t2: 3.3 },
  { lo: 38, hi: 44, b: 12, h: 8, t1: 5, t2: 3.3 },
];
const LSTD = [16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63];
const pana = (d) => PANE.find((p) => d > p.lo && d <= p.hi);
const ORD = ['verific canalele (lățime, adâncime) și debavurez muchiile', 'ung ușor arborele și pana', 'așez pana în canalul arborelui și o bat ușor cu ciocanul de cauciuc', 'aliniez canalul butucului cu pana și împing roata pe arbore', 'fixez roata axial (inel de siguranță / șurub cu șaibă)', 'verific că roata nu are joc la rotire și că se rotește odată cu arborele'];

function keyGeom(b, hh, L) {
  const s = new THREE.Shape(); const r = b / 2;
  s.absarc(-L / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false); s.absarc(L / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: hh, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); // înălțimea pe y
  return g;
}

runLab({
  id: 'm4-08-pana',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '22.03.2027',
  title: 'Montarea roții pe arbore cu pană paralelă',
  goal: 'Alegi pana după diametrul arborelui, verifici canalul cu șublerul, alegi pana potrivită din trusă și montezi roata în ordinea corectă.',
  paperTask: 'În atelier: montezi și demontezi roata pe arbore cu pană paralelă; notezi dimensiunile penei și ale canalelor.',
  teorie: `<p><b>Pana paralelă</b> transmite momentul de torsiune de la arbore la butuc (roată, roată de curea, cuplaj) prin fețele ei laterale. Asamblarea e demontabilă; roata poate fi fixată axial separat (inel, șurub).</p>
<table class="tabel"><tr><th>Ø arbore</th><th>b × h</th><th>t₁ (arbore)</th><th>t₂ (butuc)</th></tr>${PANE.map((p) => `<tr><td>${p.lo}…${p.hi}</td><td>${p.b} × ${p.h}</td><td>${fmt(p.t1)}</td><td>${fmt(p.t2)}</td></tr>`).join('')}</table>
<p>Lungimea penei se alege din șirul standard, puțin mai mică decât lungimea butucului (≈ 1…1,5·d). Pana trebuie să intre în canalul arborelui cu ușoară strângere (bătută ușor cu ciocanul de cauciuc), iar în butuc cu joc mic. O pană prea lată nu intră; una prea îngustă lasă joc – roata „bate” la schimbarea sensului.</p>
<p><b>Demontarea</b>: se scoate fixarea axială, roata se trage cu extractorul (nu se bate cu ciocanul de oțel), apoi se scoate pana.</p>`,
  data(rng) {
    const d = rng.pick([20, 25, 28, 32, 35, 40]);
    const p = pana(d);
    const hub = Math.round(1.3 * d / 2) * 2;
    const L = [...LSTD].reverse().find((x) => x <= hub - 4);
    const widths = rng.shuffle([p.b - 2, p.b, p.b + 2]);
    return { d, p, hub, L, widths };
  },
  intrebari(ctx) {
    const r = ctx.rng; const d = r.pick([24, 36, 42]); const p = pana(d);
    return [
      { id: 'b', text: `Ce lățime b are pana paralelă pentru un arbore Ø${d}?`, u: 'mm', ans: p.b, tol: 0 },
      { id: 't1', text: `Ce adâncime t₁ are canalul din arborele Ø${d}?`, u: 'mm', ans: p.t1, tol: 0.001 },
    ];
  },
  varianta: (ctx) => `Arbore Ø${ctx.data.d}, butuc de ${ctx.data.hub} mm lungime.`,

  async setup(ctx) {
    const d = ctx.data, p = d.p, R = d.d / 2;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [60, 180, 260], target: [0, 50, 0], bench: 'lab', minDist: 20 });
    const ax = 60; // înălțimea axei
    // arborele (axa x) cu canal de pană frezat cu freză deget
    const shGeo = new THREE.CylinderGeometry(R, R, 220, 72); shGeo.rotateZ(Math.PI / 2);
    let sb = brush(shGeo, MAT.steelGround());
    const kw = brush(keyGeom(p.b, p.t1 + 5, d.L + 1), MAT.freshCutFace()); kw.position.set(60, R - p.t1, 0); kw.updateMatrixWorld();
    sb = subtract(sb, kw);
    const shaft = toMesh(sb); shaft.position.set(0, ax, 0); st.add(shaft);
    for (const x of [-90, 90]) { const s = new THREE.Mesh(chamferBox(30, ax - R + 4, 50, 3), MAT.castIronPainted(0x3b4a58)); s.position.set(x, (ax - R + 4) / 2, 0); st.add(s); const v = new THREE.Mesh(new THREE.CylinderGeometry(R + 2, R + 2, 30, 32, 1, true, Math.PI / 2, Math.PI), MAT.castIronPainted(0x3b4a58)); v.rotation.z = Math.PI / 2; v.position.set(x, ax, 0); st.add(v); }
    // roata (butuc + disc + coroană dințată simplificată) cu canal în butuc
    const D = d.d * 3.2;
    let hb = brush(new THREE.CylinderGeometry(R * 1.8, R * 1.8, d.hub, 64).rotateZ(Math.PI / 2), MAT.steelTurned());
    const disc = brush(new THREE.CylinderGeometry(D / 2 - 6, D / 2 - 6, 12, 72).rotateZ(Math.PI / 2), MAT.steelTurned()); hb = union(hb, disc);
    const rim = brush(new THREE.CylinderGeometry(D / 2, D / 2, 24, 96).rotateZ(Math.PI / 2), MAT.steelTurned()); hb = union(hb, rim);
    const bore = brush(new THREE.CylinderGeometry(R + 0.05, R + 0.05, d.hub + 30, 64).rotateZ(Math.PI / 2), MAT.steelGround()); hb = subtract(hb, bore);
    const slot = brush(new THREE.BoxGeometry(d.hub + 30, p.t2 + 4, p.b), MAT.freshCutFace()); slot.position.set(0, R + (p.t2 + 4) / 2 - 4, 0); slot.updateMatrixWorld(); hb = subtract(hb, slot);
    const wheel = toMesh(hb); const wg = new THREE.Group(); wg.add(wheel); st.add(wg);
    for (let i = 0; i < 48; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(22, 4, 3.4), MAT.steelTurned()); const a = (i / 48) * Math.PI * 2; t.position.set(0, Math.cos(a) * (D / 2 + 1.6), Math.sin(a) * (D / 2 + 1.6)); t.rotation.x = -a; wg.add(t); }
    ctx.wheel = wg; ctx.ax = ax;
    const wheelHome = () => { wg.position.set(-260, D / 2 + 1, 120); wg.rotation.set(0, 0, 0); };
    wheelHome();
    // trei pene în trusă, de lățimi diferite
    ctx.keys = d.widths.map((b, i) => { const k = new THREE.Mesh(keyGeom(b, p.h, d.L), MAT.steelBrushed()); k.position.set(-20 + i * 50, 0, 130); st.add(k); st.label(k, `${i + 1}`, { offset: [0, 12, 0], cls: 'acc' }); return k; });
    ctx.C = makeCaliper(st, [160, 2, 200]);
    ctx.measureSlot = () => {
      const C = ctx.C; const x0 = 60 - d.L / 2 + 8;
      C.holder.rotation.set(0, -Math.PI / 2, 0); C.cal.rotation.set(0, 0, 0);
      // fălcile de interior (cioc) în canal: măsurăm lățimea pe z, ciocurile în jos
      C.holder.rotation.set(Math.PI, -Math.PI / 2, 0);
      C.cal.userData.setOpening(p.b);
      C.holder.position.set(x0, ax + R + 26, -p.b / 2 + p.b);
      st.view([x0 - 60, ax + R + 70, 40], [x0, ax + R, 0]);
    };
    ctx.placeKey = (i) => {
      ctx.keys.forEach((k, j) => { k.position.set(-20 + j * 50, 0, 130); k.rotation.set(0, 0, 0); });
      const k = ctx.keys[i]; const b = d.widths[i];
      if (b > p.b) { k.position.set(60, ax + R + 1.5, 0); ctx.toast('Pana nu intră în canal – e prea lată.', 'bad'); }
      else k.position.set(60, ax + R - p.t1, b < p.b ? (p.b - b) / 2 : 0);
      ctx.keyIn = i; ctx._vw = false;
      st.view([90, ax + 70, 80], [60, ax + R, 0]);
    };
    ctx.slideWheel = (t) => {
      const ok = ctx.keyIn != null && d.widths[ctx.keyIn] === p.b;
      const lim = ctx.keyIn == null ? 1 : ok ? 1 : 1;
      wg.position.set(-260 + (60 + 260) * Math.min(t, lim), ax, 0);
      if (t < 0.05) wheelHome();
      if (!ctx._vw) { ctx._vw = true; st.view([40, ax + 170, 300], [-40, ax, 0]); }
    };
  },

  steps: [
    {
      id: 'alegere', title: 'Alege pana din tabel', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const b = W.number({ width: 4 }), hh = W.number({ width: 4 }), t1 = W.number({ width: 4 }), L = W.select(LSTD.map(String));
        el.append(W.note(`Arbore <b>Ø${d.d}</b>, butucul roții are <b>${d.hub} mm</b> lungime.`), h('table', { class: 'tabel grid' },
          h('tr', {}, h('td', {}, 'b ='), h('td', {}, b), h('td', {}, 'h ='), h('td', {}, hh)), h('tr', {}, h('td', {}, 't₁ ='), h('td', {}, t1), h('td', {}, 'L (standard, cel mult butucul − 4) ='), h('td', {}, L))));
        return { b, hh, t1, L, showSolution() { b.set(d.p.b); hh.set(d.p.h); t1.set(d.p.t1); L.set(LSTD.indexOf(d.L)); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = [api.b.value(), api.hh.value(), api.t1.value()], l = api.L.valueIdx();
        if (v.some(Number.isNaN) || l < 0) return { incomplete: true };
        const good = (v[0] === d.p.b) + (v[1] === d.p.h) + (Math.abs(v[2] - d.p.t1) < 0.01) + (LSTD[l] === d.L);
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: { v, l } };
      },
      solution: (ctx) => { const d = ctx.data; return `Pană <b>${d.p.b} × ${d.p.h} × ${d.L}</b>, t₁ = ${fmt(d.p.t1)} mm`; },
    },
    {
      id: 'proba', title: 'Încearcă penele din trusă și montează roata', points: 40,
      intro: 'Așază pe rând penele în canal: cea prea lată nu intră, cea prea îngustă lasă joc. Alege-o pe cea corectă, apoi împinge roata pe arbore cu glisorul.',
      render(el, ctx) {
        const d = ctx.data;
        const btns = d.widths.map((b, i) => h('button', { type: 'button', onclick: () => ctx.placeKey(i) }, `Pana ${i + 1}`));
        const sl = h('input', { type: 'range', min: 0, max: 100, value: 0, style: 'width:100%' });
        sl.addEventListener('input', () => ctx.slideWheel(+sl.value / 100));
        const c = W.select(d.widths.map((_, i) => `Pana ${i + 1}`));
        const why = W.choice(['are aceeași lățime cu canalul: intră cu ușoară strângere, fără joc', 'e cea mai lată, ca să strângă bine', 'e cea mai îngustă, ca să intre ușor']);
        el.append(h('div', { class: 'chips' }, btns), h('div', { class: 'q' }, 'Împinge roata pe arbore:'), sl, h('div', { class: 'q' }, 'Pana potrivită:'), c, h('div', { class: 'q' }, 'De ce?'), why);
        return { c, why, showSolution() { c.set(d.widths.indexOf(d.p.b)); why.setValue([0]); ctx.placeKey(d.widths.indexOf(d.p.b)); } };
      },
      check(ctx, api) {
        const d = ctx.data; const a = api.c.valueIdx(), b = api.why.value()[0]; if (a < 0 || b == null) return { incomplete: true };
        const good = (d.widths[a] === d.p.b) + (b === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => `Pana ${ctx.data.widths.indexOf(ctx.data.p.b) + 1} (b = ${ctx.data.p.b} mm)`,
    },
    {
      id: 'ordine', title: 'Ordinea montării', points: 25,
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
    {
      id: 'demontare', title: 'Demontarea', points: 10,
      render(el) {
        const q = W.choice(['cu extractorul, după ce scot fixarea axială', 'cu lovituri de ciocan de oțel pe butuc', 'încălzind arborele cu flacăra']);
        el.append(h('div', { class: 'q' }, 'Roata se scoate de pe arbore:'), q);
        return { q };
      },
      check(ctx, api) { const v = api.q.value()[0]; if (v == null) return { incomplete: true }; return { ok: v === 0, record: v }; },
      solution: () => 'cu extractorul',
    },
  ],
});
