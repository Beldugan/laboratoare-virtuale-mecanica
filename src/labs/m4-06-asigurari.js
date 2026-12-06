// M IV · IP · 08.02.2027 — Asigurarea piulițelor împotriva autodesfacerii
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { hexBolt, hexNut, washer, KEY } from '../models/threads.js';

const D = 12;
const TIPURI = [
  { n: 'contrapiuliță', g: 0 },
  { n: 'șaibă elastică (Grower)', g: 0 },
  { n: 'piuliță autoblocantă cu inel de poliamidă', g: 0 },
  { n: 'piuliță crenelată cu splint', g: 1 },
  { n: 'șaibă de siguranță cu aripioare (îndoită pe piuliță)', g: 1 },
  { n: 'sârmă de asigurare', g: 1 },
  { n: 'adeziv de blocare a filetului', g: 2 },
];
const GRUPE = ['prin frecare suplimentară (elastică)', 'prin formă (blocare pozitivă)', 'chimică (cu adeziv)'];
const SIT = [
  { t: 'articulația unei bielete de direcție (siguranță totală, nu are voie să se desfacă)', a: 3 },
  { t: 'șurub de reglaj care trebuie fixat după reglare și se mai reglează uneori', a: 0 },
  { t: 'grup de șuruburi de pe un capac, legate între ele, la utilaje care vibrează puternic', a: 5 },
  { t: 'șurub mic într-o carcasă, care nu se demontează des', a: 6 },
  { t: 'piuliță pe o bucșă, la care se poate îndoi o aripioară pe o față a piuliței', a: 4 },
];
const ORD = ['strâng piulița de bază la momentul cerut', 'înșurubez contrapiulița cu mâna până la contact', 'țin piulița de bază cu o cheie', 'strâng contrapiulița cu a doua cheie, contra piuliței de bază'];

function assembly(k) {
  const g = new THREE.Group();
  const block = new THREE.Mesh(chamferBox(60, 24, 60, 2), MAT.castIronPainted(0x445565)); block.position.y = 12; g.add(block);
  const bolt = hexBolt(D, k === 0 ? 52 : k === 3 ? 56 : 46, { partial: false }); bolt.rotation.x = Math.PI; bolt.position.y = 0; g.add(bolt); // capul dedesubt, tija în sus
  let y = 24;
  const put = (o, hgt) => { o.position.y = y; g.add(o); y += hgt; return o; };
  const loctite = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + 0.25, D / 2 + 0.25, 14, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x1565c0, transparent: true, opacity: 0.65, roughness: 0.3, side: THREE.DoubleSide }));
  switch (k) {
    case 0: put(washer(D), 2.5); put(hexNut(D), 0.8 * D); put(hexNut(D), 0.8 * D); break;
    case 1: put(washer(D, { grower: true }), 3.9); put(hexNut(D), 0.8 * D); break;
    case 2: { put(washer(D), 2.5); const n = put(hexNut(D), 0.8 * D); n.scale.y = 1.25; const ring = new THREE.Mesh(new THREE.CylinderGeometry(KEY[D] / 2 * 0.86, KEY[D] / 2 * 0.86, 2, 32), MAT.plastic(0x1e88e5, 0.4)); ring.position.y = y + 1.5; g.add(ring); y += 3.5; break; }
    case 3: {
      put(washer(D), 2.5); put(hexNut(D, { castle: true }), 1.3 * D);
      // splintul: buclă + două brațe, unul îndoit în sus, altul în jos
      const yy = 24 + 2.5 + 0.8 * D + 0.33 * D;
      const pts = [new THREE.Vector3(-14, 0, 0), new THREE.Vector3(-11, 2.4, 0), new THREE.Vector3(-8.5, 0, 0), new THREE.Vector3(8, 0, 0), new THREE.Vector3(10, 6, 0)];
      const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 1.2, 10), MAT.steelSatin()); sp.position.y = yy; g.add(sp);
      const arm2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-8.5, -0.5, 1.8), new THREE.Vector3(8, -0.5, 1.8), new THREE.Vector3(10, -6, 1.8)]), 40, 1.2, 10), MAT.steelSatin()); arm2.position.y = yy; g.add(arm2);
      break;
    }
    case 4: {
      const tw = new THREE.Group(); const plate = new THREE.Mesh(new THREE.CylinderGeometry(D * 1.15, D * 1.15, 1, 40), MAT.steelSatin()); tw.add(plate);
      const tab = new THREE.Mesh(chamferBox(10, 10, 1, 0.2), MAT.steelSatin()); tab.position.set(0, 5, -KEY[D] / 2 - 0.6); tw.add(tab);
      const tab2 = new THREE.Mesh(chamferBox(8, 1, 12, 0.2), MAT.steelSatin()); tab2.position.set(0, -10, KEY[D] / 2 + 6); tw.add(tab2);
      const tab2d = new THREE.Mesh(chamferBox(8, 12, 1, 0.2), MAT.steelSatin()); tab2d.position.set(0, -16, KEY[D] / 2 + 12); tw.add(tab2d);
      tw.position.y = y + 0.5; g.add(tw); y += 1; put(hexNut(D), 0.8 * D); break;
    }
    case 5: {
      put(washer(D), 2.5); put(hexNut(D), 0.8 * D);
      const top = 24 + 2.5 + 0.8 * D;
      const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, top + 6, 0), new THREE.Vector3(10, top + 7, 4), new THREE.Vector3(24, top + 5, 6), new THREE.Vector3(36, top - 2, 2), new THREE.Vector3(48, top - 6, 0)]), 60, 0.6, 8), MAT.steelGround()); g.add(wire);
      const twist = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => new THREE.Vector3(14 + i * 1.2, top + 6.5 + Math.sin(i * 1.6) * 0.8, 4 + Math.cos(i * 1.6) * 0.8))), 60, 0.55, 8), MAT.steelGround()); g.add(twist);
      break;
    }
    case 6: put(washer(D), 2.5); loctite.position.y = y + 4; g.add(loctite); put(hexNut(D), 0.8 * D); break;
  }
  return g;
}

runLab({
  id: 'm4-06-asigurari',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '08.02.2027',
  title: 'Asigurarea piulițelor împotriva autodesfacerii',
  goal: 'Recunoști pe stand elementele de asigurare, le clasifici după principiu, alegi asigurarea potrivită pentru o situație dată și stabilești cum se pune contrapiulița.',
  paperTask: 'În atelier: aplici asigurările pe panou (zona D) și pe standul de asigurări: contrapiuliță, șaibă Grower, splint, șaibă cu aripioare.',
  teorie: `<p>Sub vibrații și șocuri, piulițele se pot <b>autodesface</b>. Asigurarea împiedică rotirea piuliței față de șurub:</p>
<ul><li><b>prin frecare suplimentară</b>: contrapiuliță, șaibă elastică Grower, piuliță autoblocantă cu inel de poliamidă – simple, dar nu sigure la vibrații foarte mari;</li>
<li><b>prin formă (pozitivă)</b>: piuliță crenelată cu splint, șaibă cu aripioare îndoite pe fața piuliței, sârmă de asigurare legată între mai multe șuruburi – cele mai sigure (organe de direcție, frâne);</li>
<li><b>chimică</b>: adeziv de blocare pus pe filet înainte de montare.</li></ul>
<p><b>Contrapiulița</b>: piulița de bază se strânge la moment, apoi contrapiulița se strânge <b>contra</b> ei, ținând piulița de bază fixă cu o a doua cheie. Splintul și piulițele autoblocante se folosesc <b>o singură dată</b>.</p>`,
  data(rng) {
    const stand = rng.shuffle(TIPURI.map((_, i) => i)).slice(0, 5);
    const sits = rng.shuffle(SIT).slice(0, 3);
    return { stand, sits };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    return [
      { id: 'n', text: 'Câte chei fixe îți trebuie ca să strângi corect o contrapiuliță?', u: '', ans: 2, tol: 0 },
      { id: 'key', text: `Ce deschidere de cheie folosești pentru piulițele M${r.pick([12])} de pe stand?`, u: 'mm', ans: KEY[12], tol: 0 },
    ];
  },
  varianta: (ctx) => `Standul tău: ${ctx.data.stand.length} asigurări; ${ctx.data.sits.length} situații.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 300, 520], target: [0, 30, 0], bench: 'lab', minDist: 25 });
    const base = new THREE.Mesh(chamferBox(480, 10, 110, 3), MAT.castIronPainted(0x2f3b46)); base.position.y = -5; st.add(base);
    ctx.objs = d.stand.map((k, i) => { const a = assembly(k); a.position.set(-190 + i * 95, 0, 0); st.add(a); st.label(a, `${i + 1}`, { offset: [0, 70, 0], cls: 'acc' }); return a; });
    ctx.look = (i) => { const o = ctx.objs[i]; st.view([o.position.x + 35, 75, 70], [o.position.x, 40, 0]); };
  },

  steps: [
    {
      id: 'recunoastere', title: 'Recunoaște asigurările de pe stand', points: 30,
      render(el, ctx) {
        const rows = ctx.data.stand.map((k, i) => ({ k, i, s: W.select(TIPURI.map((t) => t.n)), gr: W.select(GRUPE) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, ''), h('th', {}, 'Asigurarea'), h('th', {}, 'Principiul')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.s), h('td', {}, r.gr)))));
        return { rows, showSolution() { rows.forEach((r) => { r.s.set(r.k); r.gr.set(TIPURI[r.k].g); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.s.valueIdx(), b = r.gr.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; good += (a === r.k) + (b === TIPURI[r.k].g); }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.stand.map((k, i) => `${i + 1}. ${TIPURI[k].n} – ${GRUPE[TIPURI[k].g]}`).join('<br>'),
    },
    {
      id: 'alegere', title: 'Alege asigurarea potrivită', points: 30,
      render(el, ctx) {
        const rows = ctx.data.sits.map((s) => ({ s, sel: W.select(TIPURI.map((t) => t.n)) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.s.t), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(r.s.a)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.s.a).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.sits.map((s) => `${s.t} → <b>${TIPURI[s.a].n}</b>`).join('<br>'),
    },
    {
      id: 'contrapiulita', title: 'Montarea contrapiuliței', points: 25,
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
      id: 'reutilizare', title: 'Ce se poate refolosi?', points: 15,
      render(el) {
        const m = W.choice(['splintul', 'piulița autoblocantă cu inel de poliamidă', 'contrapiulița', 'șaiba plată'], { multi: true });
        el.append(h('div', { class: 'q' }, 'Bifează elementele care se înlocuiesc obligatoriu la fiecare demontare:'), m);
        return { m, showSolution() { m.setValue([0, 1]); } };
      },
      check(ctx, api) {
        const v = api.m.value(); if (!v.length) return { incomplete: true };
        const good = [0, 1, 2, 3].filter((i) => v.includes(i) === (i < 2)).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => 'splintul și piulița autoblocantă',
    },
  ],
});
