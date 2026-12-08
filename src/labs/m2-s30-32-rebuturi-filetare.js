// M II · S30 (recuperată în S32) + S32 · 17.05.2027 — Rebuturi la găurire, controlul cu calibre. Elementele filetului (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { threadedRod, plugGauge, pitchLeaf, METRIC } from '../models/threads.js';
import { makeCaliper } from './measure-common.js';

const DEC = ['bună', 'remediabilă (se alezează la cotă)', 'rebut'];
const LEAVES = [0.7, 0.8, 1, 1.25, 1.5, 1.75, 2];
const TABEL = { 6: { p: 1, tija: '5,8…5,9', b: 5 }, 8: { p: 1.25, tija: '7,8…7,9', b: 6.8 }, 10: { p: 1.5, tija: '9,8…9,9', b: 8.5 }, 12: { p: 1.75, tija: '11,8…11,9', b: 10.2 } };

runLab({
  id: 'm2-s30-32-rebuturi-filetare',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S30-32',
  date: '17.05.2027',
  title: 'Controlul găurilor cu calibre. Elementele filetului',
  goal: 'Controlezi găuri Ø8H7 cu calibrul tampon T/NT și decizi bun / remediabil / rebut, identifici filete metrice (diametru cu șublerul, pas cu calibrul pieptene) și alegi tija și burghiul pentru filetare.',
  paperTask: 'Completează în caiet fișa de control a găurilor și tabelul filetelor identificate (M, pas, tijă, burghiu).',
  teorie: `<h3>Controlul găurilor cu calibrul tampon</h3><p>Calibrul tampon are două capete: <b>T (trece)</b>, cu diametrul egal cu dimensiunea minimă a găurii, și <b>NT (nu trece)</b>, mai scurt și marcat cu roșu, cu diametrul egal cu dimensiunea maximă. Gaura este <b>bună</b> dacă T intră și NT nu intră. Dacă nici T nu intră, gaura e prea mică – <b>remediabilă</b> (se alezează). Dacă intră și NT, gaura e prea mare – <b>rebut</b>.</p>
<p>Rebuturi frecvente la găurire: gaură mai mare (tăișuri inegale, burghiu descentrat), gaură deplasată (trasaj greșit, fără punctare), gaură înclinată (piesa prinsă strâmb), suprafață rugoasă (burghiu tocit, avans mare, fără răcire).</p>
<h3>Elementele filetului metric</h3><p>Diametrul exterior d (nominal, M8 → d = 8), <b>pasul p</b> (distanța dintre două spire vecine), unghiul profilului 60°, diametrul interior d₁ ≈ d − 1,23·p. Pasul se măsoară cu <b>calibrul pieptene</b>: se caută foaia ai cărei dinți intră exact în golurile filetului, fără fantă de lumină.</p>
<table class="tabel"><tr><th>Filet</th><th>Pas</th><th>Tija pentru filetare exterioară</th><th>Burghiu pentru filetare interioară (≈ d − p)</th></tr>
${Object.entries(TABEL).map(([d, t]) => `<tr><td>M${d}</td><td>${fmt(t.p)}</td><td>${t.tija}</td><td>${fmt(t.b)}</td></tr>`).join('')}</table>`,
  data(rng) {
    const kinds = rng.shuffle([0, 0, 1, 2]);
    const holes = kinds.map((k) => ({ k, D: k === 0 ? 8 + rng.pick([0.004, 0.008, 0.012]) / 1 : k === 1 ? 8 - 0.02 : 8 + 0.03 }));
    const rods = rng.shuffle([6, 8, 10, 12]).slice(0, 2);
    const ask = rng.pick([6, 8, 10, 12]);
    return { holes, rods, ask };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const d = r.pick([16, 20]), p = d === 16 ? 2 : 2.5;
    return [
      { id: 'burghiu', text: `Ce burghiu (≈ d − p) folosești pentru o gaură filetată M${d} (pas ${fmt(p)})?`, u: 'mm', ans: d - p, tol: 0.051 },
      { id: 'd1', text: `Diametrul interior aproximativ al filetului M${d} (d₁ ≈ d − 1,23·p, o zecimală):`, u: 'mm', ans: Math.round((d - 1.23 * p) * 10) / 10, tol: 0.06 },
    ];
  },
  varianta: (ctx) => `Plăcuța cu 4 găuri Ø8H7 · tije filetate M${ctx.data.rods.join(' și M')}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 240, 300], target: [0, 10, 40], bench: 'lab', minDist: 20 });
    // plăcuța cu 4 găuri
    const s = new THREE.Shape(); s.moveTo(-90, -35); s.lineTo(90, -35); s.lineTo(90, 35); s.lineTo(-90, 35); s.closePath();
    ctx.holeX = [-60, -20, 20, 60];
    ctx.holeX.forEach((x) => { const ho = new THREE.Path(); ho.absarc(x, 0, 4, 0, Math.PI * 2, true); s.holes.push(ho); });
    const pg = new THREE.ExtrudeGeometry(s, { depth: 15, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, curveSegments: 40 });
    const plate = new THREE.Mesh(pg, [MAT.steelBrushed(), MAT.steelGround()]); plate.rotation.x = -Math.PI / 2; plate.position.set(0, 0.5, -20); st.add(plate);
    ctx.holeX.forEach((x, i) => { const o = new THREE.Object3D(); o.position.set(x, 16, -20); st.add(o); st.label(o, `${i + 1}`, { offset: [0, 4, -10], cls: 'acc' }); });
    const gauge = plugGauge(8); st.add(gauge); gauge.position.set(130, 12, 60); gauge.rotation.z = Math.PI / 2; ctx.gauge = gauge;
    ctx.tryHole = (i, end) => {
      const hole = d.holes[i];
      const fits = end === 'T' ? hole.D >= 8 : hole.D > 8.015;
      gauge.rotation.set(end === 'T' ? 0 : Math.PI, 0, 0);
      const tipOff = end === 'T' ? -gauge.userData.goBottom : gauge.userData.nogoTop; // distanța de la centru la vârf
      const depth = fits ? (end === 'T' ? 14 : 8) : -0.5;
      const top = 16;
      gauge.position.set(ctx.holeX[i], top - depth + tipOff, -20);
      st.view([ctx.holeX[i] + 60, 70, 70], [ctx.holeX[i], 20, -20]);
      return fits;
    };
    // tijele filetate + șubler + pieptene
    ctx.rodObjs = d.rods.map((m, i) => { const r = threadedRod(m, 90); r.rotation.z = Math.PI / 2; r.position.set(-150 + i * 120, m / 2, 110); st.add(r); st.label(r, `Tija ${String.fromCharCode(65 + i)}`, { offset: [-55, 8, 0], cls: 'acc' }); return r; });
    ctx.C = makeCaliper(st, [120, 2, 200]);
    ctx.measureRod = (ri) => {
      const r = ctx.rodObjs[ri], m = d.rods[ri], C = ctx.C;
      // șublerul culcat, perpendicular pe tijă (măsoară pe direcția z)
      const hx = r.position.x + 30, hz = r.position.z - m / 2;
      C.holder.rotation.set(0, -Math.PI / 2, 0); C.cal.rotation.set(-Math.PI / 2, 0, 0);
      C.cal.userData.setOpening(m - 0.1);
      C.holder.position.set(hx, m / 2, hz);
      st.view([hx - 40, m / 2 + 75, hz + m + 8], [hx - 10, m / 2, hz + m + 8]);
    };
    ctx.leaf = null; ctx.leafIdx = 3;
    ctx.showLeaf = (ri, li) => {
      if (ctx.leaf) ctx.leaf.parent?.remove(ctx.leaf);
      const rod = ctx.rodObjs[ri]; const m = d.rods[ri];
      const lf = pitchLeaf(LEAVES[li]);
      // foaia stă vertical, cu dinții pe creasta de sus a filetului
      lf.position.set(rod.position.x - 15, m + 0.02, 110);
      st.add(lf); ctx.leaf = lf;
      st.view([rod.position.x + 5, m + 0.5, 110 + 38], [rod.position.x + 5, m - 3, 110]);
    };
  },

  steps: [
    {
      id: 'calibru', title: 'Controlează găurile Ø8H7 cu calibrul tampon', points: 35,
      intro: 'Ø8H7 = 8,000…8,015 mm. Încearcă la fiecare gaură capătul T și capătul NT, observă dacă intră și decide.',
      render(el, ctx) {
        const d = ctx.data;
        const rows = d.holes.map((ho, i) => {
          const res = h('span', { class: 'note' }, '');
          const t = h('button', { type: 'button', onclick: () => { res.textContent = ctx.tryHole(i, 'T') ? 'T intră' : 'T nu intră'; } }, 'T');
          const nt = h('button', { type: 'button', onclick: () => { res.textContent = ctx.tryHole(i, 'NT') ? 'NT intră' : 'NT nu intră'; } }, 'NT');
          return { ho, i, sel: W.select(DEC), tr: null, t, nt, res };
        });
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Gaura'), h('th', {}, 'Încercare'), h('th', {}, 'Decizie')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, r.t, ' ', r.nt, ' ', r.res), h('td', {}, r.sel)))));
        ctx.stage.view([0, 140, 160], [0, 10, -20]);
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(r.ho.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.ho.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.holes.map((ho, i) => `${i + 1}: <b>${DEC[ho.k]}</b>`).join(' · '),
    },
    {
      id: 'filet', title: 'Identifică filetele: diametrul și pasul', points: 35,
      intro: 'Măsoară cu șublerul diametrul exterior și caută foaia pieptenelui care se potrivește cu spirele (dinții intră în goluri pe toată lungimea).',
      render(el, ctx) {
        const d = ctx.data;
        const rows = d.rods.map((m, ri) => {
          let li = 3;
          const lbl = h('b', {}, `${fmt(LEAVES[li])}`);
          const prev = h('button', { type: 'button', onclick: () => { li = (li + LEAVES.length - 1) % LEAVES.length; lbl.textContent = fmt(LEAVES[li]); ctx.showLeaf(ri, li); } }, '◀');
          const next = h('button', { type: 'button', onclick: () => { li = (li + 1) % LEAVES.length; lbl.textContent = fmt(LEAVES[li]); ctx.showLeaf(ri, li); } }, '▶');
          const cal = h('button', { type: 'button', onclick: () => ctx.measureRod(ri) }, 'Șubler');
          return { m, ri, dIn: W.number({ width: 4 }), pIn: W.select(LEAVES.map((x) => fmt(x))), mIn: W.select(Object.keys(METRIC).map((k) => `M${k}`)), ctl: h('div', {}, cal, ' Pieptene: ', prev, ' ', lbl, ' ', next) };
        });
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Tija'), h('th', {}, 'Control'), h('th', {}, 'd'), h('th', {}, 'pas'), h('th', {}, 'filet')),
          rows.map((r) => h('tr', {}, h('td', {}, String.fromCharCode(65 + r.ri)), h('td', {}, r.ctl), h('td', {}, r.dIn), h('td', {}, r.pIn), h('td', {}, r.mIn)))));
        return { rows, showSolution() { rows.forEach((r) => { r.dIn.set(r.m); r.pIn.set(LEAVES.indexOf(METRIC[r.m])); r.mIn.set(Object.keys(METRIC).indexOf(String(r.m))); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const dv = r.dIn.value(), p = r.pIn.valueIdx(), m = r.mIn.valueIdx();
          if (Number.isNaN(dv) || p < 0 || m < 0) return { incomplete: true };
          if (Math.abs(dv - r.m) <= 0.2) good++;
          if (LEAVES[p] === METRIC[r.m]) good++;
          if (Object.keys(METRIC)[m] === String(r.m)) good++;
        }
        const n = api.rows.length * 3;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.rods.map((m, i) => `${String.fromCharCode(65 + i)}: d ≈ ${m}, pas ${fmt(METRIC[m])} → <b>M${m}</b>`).join(' · '),
    },
    {
      id: 'tabel', title: 'Tija și burghiul pentru filetare', points: 30,
      render(el, ctx) {
        const a = ctx.data.ask;
        const tija = W.select(['5,8…5,9', '7,8…7,9', '9,8…9,9', '11,8…11,9']);
        const b = W.number({ width: 5 });
        const q = W.choice(['tija puțin mai mică decât d, ca materialul refulat să nu rupă filiera', 'tija egală exact cu d', 'tija mai mare decât d']);
        el.append(W.note(`Trebuie filetat <b>M${a}</b> (pas ${fmt(TABEL[a].p)}): un șurub cu filiera și o gaură cu tarodul.`),
          h('div', { class: 'q' }, '1. Diametrul tijei pentru filetarea exterioară:'), tija, h('div', { class: 'q' }, '2. Burghiul pentru gaura care se tarodează (≈ d − p):'), b, h('div', { class: 'q' }, '3. De ce?'), q);
        return { tija, b, q, showSolution() { tija.set([6, 8, 10, 12].indexOf(a)); b.set(TABEL[a].b); q.setValue([0]); } };
      },
      check(ctx, api) {
        const a = ctx.data.ask; const t = api.tija.valueIdx(), b = api.b.value(), q = api.q.value()[0];
        if (t < 0 || Number.isNaN(b) || q == null) return { incomplete: true };
        const good = (t === [6, 8, 10, 12].indexOf(a)) + (Math.abs(b - TABEL[a].b) < 0.01 || Math.abs(b - (a - TABEL[a].p)) < 0.01) + (q === 0);
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: [t, b, q] };
      },
      solution: (ctx) => { const t = TABEL[ctx.data.ask]; return `M${ctx.data.ask}: tija <b>${t.tija}</b>, burghiu <b>Ø${fmt(t.b)}</b>`; },
    },
  ],
});
