// M II · S17 · 18.01.2027 — Analiza defectelor de debitare. Fișa de control (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import * as MK from '../models/marking.js';
import { benchVise } from '../models/fixtures.js';
import { normalizeUV } from '../core/geo.js';
import { makeCaliper, caliperOnLength, caliperHome } from './measure-common.js';

const DEF = ['fără defect', 'tăietură înclinată (neperpendiculară)', 'lungime prea mică', 'bavuri mari', 'margine ondulată'];
const DK = ['ok', 'inclinat', 'scurt', 'bavuri', 'ondulat'];
const CAUZA = ['—', 'pânză neîntinsă sau forță laterală la tăiere', 'trasare greșită sau tăiere peste linia trasată', 'pânză uzată / foarfecă cu joc mare între lame', 'tablă neprinsă corect sau foarfecă cu joc mare'];
const DECIZIE = ['se folosește așa', 'se remediază (pilire, debavurare sau îndreptare)', 'rebut'];
const DEC_OK = { ok: 0, inclinat: 1, bavuri: 1, ondulat: 1, scurt: 2 };
const CAUZA_OK = { ok: 0, inclinat: 1, scurt: 2, bavuri: 3, ondulat: 4 };

const PIECES = [
  { k: 'R1', name: 'R1 – corpul clemei (platbandă 30 × 5)', w: 30, t: 5, nom: 133, fin: 131, defs: ['inclinat', 'bavuri', 'ok', 'scurt'] },
  { k: 'R2', name: 'R2 – șurubul (bară Ø8)', d: 8, nom: 72, fin: 70, defs: ['ok', 'scurt', 'bavuri'] },
  { k: 'PL', name: 'Placa de fixare (platbandă 40 × 6)', w: 40, t: 6, nom: 72, fin: 70, defs: ['inclinat', 'ok', 'bavuri'] },
  { k: 'TB', name: 'Tablă 1 mm (exercițiu de tăiere cu foarfeca)', w: 60, t: 1, nom: 120, defs: ['ondulat', 'ok'], tabla: true },
];

function flatPiece(L, w, t, slant) {
  // contur văzut de sus (x, z): capătul din dreapta poate fi înclinat cu "slant" mm
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(L - slant / 2, 0); s.lineTo(L + slant / 2, w); s.lineTo(0, w); s.closePath();
  const g = normalizeUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 1 }), 120);
  const m = new THREE.Mesh(g, MAT.millScaleSteel());
  m.rotation.x = Math.PI / 2; m.position.y = t;
  const grp = new THREE.Group(); grp.add(m);
  // fața proaspăt tăiată
  const face = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(w, slant), t), MAT.freshCutFace());
  face.position.set(L + 0.25, t / 2, w / 2); face.rotation.y = Math.PI / 2 - Math.atan2(slant, w);
  grp.add(face);
  return grp;
}
function burrs(len, along = 'z', count = 26) {
  const g = new THREE.Group();
  const m = MAT.freshCutFace();
  for (let i = 0; i < count; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.5 + Math.random() * 0.5, 1.2 + Math.random() * 1.4, 3), m);
    const p = (i / (count - 1)) * len;
    c.position.set(0.5, 0, along === 'z' ? p : 0);
    c.rotation.z = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
    g.add(c);
  }
  return g;
}
function barPiece(L, d) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, L, 40, 1, true), MAT.millScaleSteel());
  m.rotation.z = -Math.PI / 2; m.position.set(L / 2, d / 2, d / 2); g.add(m);
  for (const x of [0, L]) { const c = new THREE.Mesh(new THREE.CircleGeometry(d / 2, 40), MAT.freshCutFace()); c.rotation.y = x ? Math.PI / 2 : -Math.PI / 2; c.position.set(x, d / 2, d / 2); g.add(c); }
  return g;
}
function sheetPiece(L, w, wavy) {
  const geo = new THREE.BoxGeometry(L, 1, w, 80, 1, 30);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), x = p.getX(i);
    const near = Math.max(0, (z - (w / 2 - 14)) / 14);
    if (wavy) p.setY(i, p.getY(i) + Math.sin(x * 0.22) * 1.6 * near * near);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xb4bac0, metalness: 1, roughness: 0.42 }));
  m.position.set(L / 2, 0.5, w / 2);
  const g = new THREE.Group(); g.add(m); return g;
}

runLab({
  id: 'm2-s17-defecte-debitare',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S17',
  date: '18.01.2027',
  title: 'Analiza defectelor de debitare. Fișa de control',
  goal: 'Controlezi semifabricatele debitate (lungime, perpendicularitatea tăieturii, bavuri, margini), stabilești cauzele defectelor și decizi dacă piesa se folosește, se remediază sau este rebut.',
  paperTask: 'Completează în caiet tabelul defect – cauză – remediere și decizia pentru fiecare semifabricat; în atelier (IP) dăltuiești în menghină și debavurezi semifabricatele.',
  teorie: `<p><b>Controlul semifabricatelor debitate</b>: lungimea (șubler, ruletă), perpendicularitatea tăieturii pe muchie (echer – „fanta de lumină”), rectilinitatea marginilor (riglă), bavurile și fisurile (vizual).</p>
<table class="tabel"><tr><th>Defect</th><th>Cauze frecvente</th><th>Remediere / prevenire</th></tr>
<tr><td>tăietură strâmbă (înclinată)</td><td>pânză neîntinsă, forță laterală</td><td>se pilește la echer (dacă adaosul permite); pânza bine întinsă</td></tr>
<tr><td>lungime greșită</td><td>trasare greșită sau tăiere peste linie</td><td>dacă e sub cota finită – rebut; tăietura se face în afara liniei</td></tr>
<tr><td>bavuri mari</td><td>pânză uzată, foarfecă cu joc mare</td><td>debavurare cu pila; pânză nouă, reglarea jocului</td></tr>
<tr><td>margine ondulată la tablă</td><td>foarfecă cu joc mare, tablă neprinsă corect</td><td>îndreptare pe placă; reglarea foarfecii</td></tr></table>
<h3>Dăltuirea</h3><p>Dalta (oțel de scule, tăiș călit și revenit) taie table și bare subțiri, îndepărtează bavuri mari și nituri. Unghiul de ascuțire β: circa <b>60…70° pentru oțel</b>, 70° pentru fontă și bronz, 35…45° pentru cupru și aluminiu. Capul dălții <b>nu se călește</b> (să nu se fisureze). Se folosește ciocanul de 500…800 g; privirea pe tăiș, nu pe cap.</p>
<div class="nssm"><h3>NSSM la debitare</h3><ul><li>ochelari sau ecran la dăltuire; plasă de protecție între bancuri;</li><li>dălțile cu capul „ciupercă” se polizează înainte de lucru.</li></ul></div>`,
  data(rng) {
    const pcs = PIECES.map((p) => {
      const def = rng.pick(p.defs);
      let L = p.nom + rng.pick([0, 0.5, 1]);
      if (def === 'scurt') L = p.fin - rng.pick([0.5, 1, 1.5]);
      if (def === 'inclinat') L = p.nom + 0.5;
      return { ...p, def, L: +L.toFixed(2), slant: def === 'inclinat' ? rng.pick([1.5, 2, 2.5]) : 0 };
    });
    if (pcs.filter((p) => p.def !== 'ok').length < 2) { pcs[0].def = 'inclinat'; pcs[0].slant = 2; pcs[0].L = pcs[0].nom + 0.5; }
    return { pcs };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const nom = r.pick([90, 110, 133, 150]), real = nom - r.pick([0.4, 0.8, 1.2]);
    const a = r.pick([1, 1.5, 2]);
    return [
      { id: 'abatere', text: `Un semifabricat trebuia debitat la ${nom} mm, dar măsori ${fmt(real)} mm. Cât este abaterea (valoare negativă dacă e mai scurt)?`, u: 'mm', ans: +(real - nom).toFixed(2), tol: 0.01 },
      { id: 'adaos', text: `Piesa finită are ${nom - 2 * a} mm, iar semifabricatul debitat are ${nom} mm. Cât adaos rămâne pentru pilire la fiecare capăt?`, u: 'mm', ans: a, tol: 0.01 },
    ];
  },
  varianta: (ctx) => ctx.data.pcs.map((p) => `${p.k}`).join(', ') + ' – fiecare elev primește alte defecte.',

  async setup(ctx) {
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [40, 330, 330], target: [40, 0, 20] });
    const vise = benchVise(40); vise.position.set(-330, 0, -150); st.add(vise);
    ctx.objs = ctx.data.pcs.map((p, i) => {
      const z0 = -110 + i * 70;
      let o;
      if (p.tabla) o = sheetPiece(p.nom, p.w, p.def === 'ondulat');
      else if (p.d) o = barPiece(p.L, p.d);
      else o = flatPiece(p.L, p.w, p.t, p.slant);
      if (p.def === 'bavuri') { const b = burrs(p.d ? p.d : p.w); b.position.set(p.L, p.d ? p.d / 2 : p.t - 0.2, 0); o.add(b); const b2 = burrs(p.d ? p.d : p.w); b2.position.set(p.L, 0.3, 0); o.add(b2); }
      o.position.set(-60, 0, z0);
      st.add(o);
      st.label(o, `${i + 1}. ${p.k}`, { offset: [-14, 8, (p.w || p.d) / 2], cls: 'acc' });
      return o;
    });
    const sq = MK.engineerSquare(); st.add(sq); ctx.square = sq; sq.position.set(220, 1, 140);
    ctx.C = makeCaliper(st, [120, 2, 230]);
    st.add(MK.steelRule()).position.set(60, 0.5, 300);
  },

  steps: [
    {
      id: 'lungimi', title: 'Măsoară lungimile semifabricatelor', points: 25,
      intro: 'Apasă „Măsoară” la fiecare piesă: șublerul se așază pe ea, iar imaginea se apropie de scală. Citește lungimea (precizie 0,05 mm).',
      render(el, ctx) {
        const rows = ctx.data.pcs.map((p, i) => ({ p, i, inp: W.number({ width: 6 }) })).filter((r) => !r.p.tabla);
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Nominal'), h('th', {}, 'Șublerul'), h('th', {}, 'Citit')),
          rows.map((r) => h('tr', {}, h('td', {}, r.p.name), h('td', {}, `${r.p.nom} mm`), h('td', {}, h('button', { type: 'button', onclick: () => {
            const o = ctx.objs[r.i];
            caliperOnLength(ctx.stage, ctx.C, { x0: o.position.x, L: r.p.L, yMid: r.p.d ? r.p.d / 2 : r.p.t / 2, zBack: o.position.z });
          } }, 'Măsoară')), h('td', {}, r.inp)))));
        return { rows, reset: () => caliperHome(ctx.C), showSolution() { rows.forEach((r) => r.inp.set(r.p.L)); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const v = r.inp.value(); if (Number.isNaN(v)) return { incomplete: true }; if (Math.abs(v - r.p.L) <= 0.051) good++; }
        api.reset();
        return { ok: good === api.rows.length, frac: good / api.rows.length, msg: `${good} din ${api.rows.length} lungimi corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.pcs.filter((p) => !p.tabla).map((p) => `${p.k}: <b>${fmt(p.L)} mm</b>`).join(' · '),
    },
    {
      id: 'defecte', title: 'Controlează cu echerul și vizual: ce defect are fiecare piesă?', points: 30,
      onShow(ctx) { caliperHome(ctx.C); },
      intro: 'Apasă „Echer” ca să așezi echerul pe capătul tăiat (privește fanta de lumină) și „Privește” ca să vezi capătul de aproape (bavuri, margini). Compară lungimea măsurată cu cea a piesei finite.',
      render(el, ctx) {
        const st = ctx.stage;
        const rows = ctx.data.pcs.map((p, i) => {
          const sel = W.select(DEF);
          const o = ctx.objs[i];
          const eq = h('button', { type: 'button', onclick: () => {
            const sq = ctx.square;
            sq.rotation.set(0, Math.PI / 2, 0);
            sq.position.set(o.position.x + (p.tabla ? p.nom : p.L) + 2 + (p.slant ? p.slant / 2 : 0), 0.5, o.position.z + (p.w || p.d) / 2);
            st.view([o.position.x + p.nom + 5, 140, o.position.z + 60], [o.position.x + p.nom, 3, o.position.z + 10]);
          } }, 'Echer');
          const look = h('button', { type: 'button', onclick: () => st.view([o.position.x + (p.tabla ? p.nom / 2 : p.L) + 30, 40, o.position.z + 70], [o.position.x + (p.tabla ? p.nom / 2 : p.L), 2, o.position.z + 15]) }, 'Privește');
          return { p, sel, tr: h('tr', {}, h('td', {}, `${i + 1}. ${p.name}${p.tabla ? '' : ` (finită: ${p.fin} mm)`}`), h('td', {}, eq, ' ', look), h('td', {}, sel)) };
        });
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Control'), h('th', {}, 'Defectul')), rows.map((r) => r.tr)));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(DK.indexOf(r.p.def))); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx());
        if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => DK[v[i]] === r.p.def).length;
        return { ok: good === api.rows.length, frac: good / api.rows.length, msg: `${good} din ${api.rows.length} corecte.`, record: v };
      },
      solution: (ctx) => ctx.data.pcs.map((p, i) => `${i + 1}. ${p.k}: <b>${DEF[DK.indexOf(p.def)]}</b>`).join('<br>'),
    },
    {
      id: 'cauze', title: 'Fișa de control: cauza și decizia', points: 30,
      intro: 'Pentru fiecare piesă alege cauza probabilă a defectului și decizia: se folosește, se remediază sau este rebut. O piesă mai scurtă decât cota finită nu mai poate fi recuperată.',
      render(el, ctx) {
        const rows = ctx.data.pcs.map((p, i) => ({ p, c: W.select(CAUZA), d: W.select(DECIZIE), i }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Cauza'), h('th', {}, 'Decizia')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}. ${r.p.k}`), h('td', {}, r.c), h('td', {}, r.d)))));
        return { rows, showSolution() { rows.forEach((r) => { r.c.set(CAUZA_OK[r.p.def]); r.d.set(DEC_OK[r.p.def]); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const c = r.c.valueIdx(), d = r.d.valueIdx();
          if (c < 0 || d < 0) return { incomplete: true };
          if (c === CAUZA_OK[r.p.def]) good++;
          if (d === DEC_OK[r.p.def]) good++;
        }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n} corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.pcs.map((p, i) => `${i + 1}. ${p.k}: cauza <b>${CAUZA[CAUZA_OK[p.def]]}</b>; decizia <b>${DECIZIE[DEC_OK[p.def]]}</b>`).join('<br>'),
    },
    {
      id: 'daltuire', title: 'Dăltuirea și securitatea muncii', points: 15,
      render(el) {
        const q1 = W.choice(['35…45°', '60…70°', '90°']);
        const q2 = W.choice(['ca să nu se fisureze și să sară așchii la lovire', 'ca să fie mai ușoară', 'pentru că nu se poate căli']);
        const q3 = W.choice(['200 g', '500…800 g', '2 kg']);
        const q4 = W.choice(['pe capul dălții', 'pe tăișul dălții']);
        el.append(h('div', { class: 'q' }, '1. Unghiul de ascuțire al dălții pentru oțel:'), q1, h('div', { class: 'q' }, '2. De ce capul dălții nu se călește?'), q2,
          h('div', { class: 'q' }, '3. Ce ciocan folosești la dăltuire?'), q3, h('div', { class: 'q' }, '4. Unde privești în timpul lovirii?'), q4);
        return { qs: [q1, q2, q3, q4], showSolution() { [1, 0, 1, 1].forEach((a, i) => [q1, q2, q3, q4][i].setValue([a])); } };
      },
      check(ctx, api) {
        const v = api.qs.map((q) => q.value()[0]);
        if (v.some((x) => x == null)) return { incomplete: true };
        const ans = [1, 0, 1, 1];
        const good = v.filter((x, i) => x === ans[i]).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => '60…70° · ca să nu se fisureze · 500…800 g · pe tăiș.',
    },
  ],
});
