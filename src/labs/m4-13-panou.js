// M IV · IP · 24.05 și 07.06.2027 — Panoul de asamblări: recapitulare, schema de asamblare, demontare și remontare (E7)
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { rivetedLap, solderedStrips } from '../models/joints.js';
import { hexBolt, hexNut, washer } from '../models/threads.js';

const ZONE = [
  { z: 'A', n: 'îmbinare nituită', dem: 0 },
  { z: 'B', n: 'îmbinare lipită (lipire moale)', dem: 0 },
  { z: 'C', n: 'îmbinare încleiată', dem: 0 },
  { z: 'D', n: 'asamblare filetată cu șurub și piuliță', dem: 1 },
  { z: 'E', n: 'asamblare cu știfturi și bolț (articulație)', dem: 1 },
  { z: 'F', n: 'asamblare cu brățară de strângere', dem: 1 },
  { z: 'G', n: 'asamblare elastică (arc de tracțiune)', dem: 1 },
];
const SCHEMA = ['montez rulmentul pe fusul arborelui (presare pe inelul interior)', 'introduc pana în canalul arborelui', 'montez roata dințată pe arbore, peste pană', 'pun șaiba și strâng piulița cu cheia dinamometrică', 'asigur piulița (șaibă cu aripioare / splint)', 'montez inelul de siguranță și capacul lagărului', 'verific rotirea liberă și bătaia roții'];
const SDV = [
  { op: 'presarea rulmentului pe fus', s: 'bucșă de presare și presă (sau ciocan de cauciuc pe bucșă)' },
  { op: 'scoaterea roții de pe arbore', s: 'extractor cu gheare' },
  { op: 'strângerea piuliței la moment', s: 'cheie dinamometrică' },
  { op: 'montarea inelului de siguranță', s: 'clește pentru inele de siguranță' },
  { op: 'introducerea penei în canal', s: 'ciocan de cauciuc (sau de cupru)' },
];
const SCULE = SDV.map((x) => x.s);

function zoneModel(k) {
  const g = new THREE.Group();
  switch (k) {
    case 0: { const r = rivetedLap({ n: 3, d: 4, s: 2 }); r.rotation.x = -Math.PI / 2 * 0; r.scale.setScalar(0.8); g.add(r); break; }
    case 1: { const s = solderedStrips('ok', { L: 60, w: 20 }); g.add(s); break; }
    case 2: { const alu = new THREE.MeshPhysicalMaterial({ color: 0xc7ccd1, metalness: 1, roughness: 0.35 }); const a = new THREE.Mesh(chamferBox(50, 2, 25, 0.2), alu); a.position.set(-15, 1, 0); g.add(a); const b = new THREE.Mesh(chamferBox(50, 2, 25, 0.2), alu); b.position.set(15, 3.3, 0); g.add(b); const ep = new THREE.Mesh(chamferBox(20, 0.3, 25, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xd9b25c, clearcoat: 1, roughness: 0.3 })); ep.position.set(0, 2.15, 0); g.add(ep); break; }
    case 3: { const p1 = new THREE.Mesh(chamferBox(60, 6, 30, 0.5), MAT.millScaleSteel()); p1.position.y = 3; g.add(p1); const p2 = new THREE.Mesh(chamferBox(40, 6, 30, 0.5), MAT.millScaleSteel()); p2.position.set(8, 9, 0); g.add(p2); const b = hexBolt(8, 30, { partial: false }); b.position.set(8, 12 + 5.6 * 0, 0); b.rotation.x = Math.PI; b.position.y = 0; g.add(b); const w = washer(8); w.position.set(8, 12, 0); g.add(w); const n = hexNut(8); n.position.set(8, 14, 0); g.add(n); break; }
    case 4: { const blk = new THREE.Mesh(chamferBox(40, 20, 30, 1), MAT.castIronPainted(0x4c6070)); blk.position.y = 10; g.add(blk); for (const x of [-12, 12]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.5, 16), MAT.steelGround()); p.position.set(x, 20.6, 0); g.add(p); } const lev = new THREE.Mesh(chamferBox(60, 8, 4, 1), MAT.steelBlued()); lev.position.set(30, 14, 17); lev.rotation.z = 0.3; g.add(lev); const pin = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 12, 20), MAT.steelGround()); pin.rotation.x = Math.PI / 2; pin.position.set(8, 10, 16); g.add(pin); break; }
    case 5: { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 70, 32), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.8 })); pipe.rotation.z = Math.PI / 2; pipe.position.y = 9; g.add(pipe); const band = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.5, 6, 48), MAT.steelSatin()); band.scale.z = 1; band.rotation.y = Math.PI / 2; band.position.y = 9; const bw = new THREE.Group(); bw.add(band); for (let i = 0; i < 6; i++) { const c = band.clone(); c.position.x = -2.5 + i; bw.add(c); } g.add(bw); const hs = new THREE.Mesh(chamferBox(8, 6, 12, 1), MAT.steelSatin()); hs.position.set(0, 20, 0); g.add(hs); break; }
    case 6: { const pts = []; for (let i = 0; i <= 480; i++) { const t = i / 480, a = t * 12 * Math.PI * 2; pts.push(new THREE.Vector3(t * 60 - 30, 8 + Math.cos(a) * 7, Math.sin(a) * 7)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 960, 0.9, 8), new THREE.MeshPhysicalMaterial({ color: 0x3a3d40, metalness: 0.9, roughness: 0.35 }))); for (const x of [-38, 38]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 16, 12), MAT.steelGround()); post.position.set(x, 8, 0); g.add(post); } break; }
  }
  return g;
}

runLab({
  id: 'm4-13-panou',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '24.05.2027',
  title: 'Panoul de asamblări: recapitulare și schema de asamblare',
  goal: 'Recunoști asamblările de pe panoul realizat în timpul anului, le clasifici, alcătuiești succesiunea de asamblare a unui subansamblu și alegi SDV-urile potrivite (pregătire pentru proba E7).',
  paperTask: 'În atelier: finalizezi panoul de asamblări, demontezi și remontezi subansamblul (arbore cu roată, pană, rulment), iar la E7 prezinți panoul și portofoliul.',
  teorie: `<p><b>Asamblările nedemontabile</b> (nituire, sudare, lipire, încleiere, presare cu strângere mare) nu se pot desface fără distrugerea unor elemente. <b>Asamblările demontabile</b> (filetate, cu pene, caneluri, știfturi, bolțuri, brățări, arcuri, prin frecare) se pot monta și demonta repetat.</p>
<p><b>Schema de asamblare</b> arată ordinea în care se montează piesele și subansamblurile unui produs: se pornește de la <b>piesa de bază</b> (de ex. arborele) și se adaugă, pe rând, piesele care se sprijină pe cele montate deja. Demontarea se face în ordine inversă.</p>
<p>Pentru fiecare operație se alege <b>SDV-ul</b> potrivit (scule, dispozitive, verificatoare): presă și bucșă pentru rulmenți, extractor pentru roți, cheie dinamometrică pentru strângere controlată, clește pentru inele de siguranță, ciocan de cauciuc/cupru (nu de oțel) pe piese finite.</p>`,
  data(rng) {
    const order = rng.shuffle([0, 1, 2, 3, 4, 5, 6]);
    const sdv = rng.shuffle(SDV).slice(0, 4);
    return { order, sdv };
  },
  intrebari(ctx) {
    return [
      { id: 'nd', text: 'Câte dintre zonele panoului (A–G) sunt asamblări nedemontabile?', u: '', ans: 3, tol: 0 },
      { id: 'inv', text: `Schema de asamblare are ${SCHEMA.length} operații. A câta operație de montare se desface prima la demontare?`, u: '', ans: SCHEMA.length - 1, tol: 0 },
    ];
  },
  varianta: (ctx) => 'Zonele panoului sunt amestecate pe planșă; SDV-uri: ' + ctx.data.sdv.length + '.',

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 560, 560], target: [0, 0, 20], bench: 'lab', minDist: 25 });
    const board = new THREE.Mesh(chamferBox(560, 16, 340, 4), MAT.varnishedWood()); board.position.y = 8; st.add(board);
    ctx.objs = d.order.map((k, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const m = zoneModel(k); m.position.set(-210 + col * 140, 16, -80 + row * 170); st.add(m);
      const plate = new THREE.Mesh(chamferBox(120, 1, 140, 1), MAT.steelSatin()); plate.position.set(-210 + col * 140, 16.5 - 1, -80 + row * 170); plate.visible = false; st.add(plate);
      st.label(m, `${i + 1}`, { offset: [-45, 30, -45], cls: 'acc' });
      return m;
    });
    ctx.look = (i) => { const o = ctx.objs[i]; st.view([o.position.x + 20, 120, o.position.z + 110], [o.position.x, 16, o.position.z]); };
  },

  steps: [
    {
      id: 'zone', title: 'Recunoaște asamblările de pe panou', points: 35,
      render(el, ctx) {
        const rows = ctx.data.order.map((k, i) => ({ k, i, s: W.select(ZONE.map((z) => z.n)), dm: W.select(['nedemontabilă', 'demontabilă']) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, ''), h('th', {}, 'Asamblarea'), h('th', {}, 'Tipul')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.s), h('td', {}, r.dm)))));
        return { rows, showSolution() { rows.forEach((r) => { r.s.set(r.k); r.dm.set(ZONE[r.k].dem); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.s.valueIdx(), b = r.dm.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; good += (a === r.k) + (b === ZONE[r.k].dem); }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.order.map((k, i) => `${i + 1}. ${ZONE[k].n} (${ZONE[k].dem ? 'demontabilă' : 'nedemontabilă'})`).join('<br>'),
    },
    {
      id: 'schema', title: 'Schema de asamblare a subansamblului', points: 35,
      intro: 'Subansamblul: arbore cu rulment, pană, roată dințată, șaibă, piuliță asigurată, inel de siguranță și capac. Piesa de bază este arborele.',
      render(el, ctx) {
        const perm = ctx.rng.shuffle(SCHEMA.map((_, i) => i));
        const w = W.order(perm.map((i) => SCHEMA[i]));
        el.append(w);
        return { w, perm, showSolution() { w.setValue(SCHEMA.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < SCHEMA.length) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === SCHEMA.length, frac: good / SCHEMA.length, msg: `${good} din ${SCHEMA.length}.`, record: v };
      },
      solution: () => SCHEMA.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
    {
      id: 'sdv', title: 'Alege SDV-urile', points: 30,
      render(el, ctx) {
        const rows = ctx.data.sdv.map((x) => ({ x, s: W.select(SCULE) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.x.op), h('td', {}, r.s)))));
        return { rows, showSolution() { rows.forEach((r) => r.s.set(SCULE.indexOf(r.x.s))); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => SCULE[v[i]] === r.x.s).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.sdv.map((x) => `${x.op} → <b>${x.s}</b>`).join('<br>'),
    },
  ],
});
