// M IV · IP · 14.12 și 21.12.2026 — Lipirea moale: pregătirea suprafețelor, cositorirea, lipirea prin suprapunere
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { solderingIron, solderedStrips, solderCoil } from '../models/joints.js';
import { plateTex } from '../models/machines.js';

const ORDINE = ['curăț suprafețele mecanic (perie de sârmă, șmirghel) până la metal lucios', 'degresez suprafețele', 'încălzesc letconul și îi cositoresc vârful', 'aplic fluxul pe zona de lipit', 'cositoresc fâșiile pe zona de suprapunere', 'suprapun fâșiile și le fixez (clește, greutate)', 'încălzesc îmbinarea până curge aliajul în rost', 'las să se răcească fără să mișc piesele', 'spăl resturile de flux și controlez lipitura'];
const ALIAJ = ['aliaj Sn–Pb (fludor) cu flux pe bază de clorură de zinc („apă tare”)', 'aliaj Sn60 sub formă de sârmă cu miez de colofoniu', 'alamă de lipit cu borax (lipire tare, cu flacără)'];
const SIT = [
  { t: 'două fâșii de tablă zincată (oțel acoperit cu zinc)', a: 0 },
  { t: 'conductoare electrice de cupru (cablaj)', a: 1 },
  { t: 'țeavă de oțel care trebuie să reziste la temperatură și efort mare', a: 2 },
  { t: 'fund de găleată din tablă zincată care trebuie etanșat', a: 0 },
];
const STARE = ['lipitură corectă (lucioasă, continuă, cu racordare)', 'lipitură „rece” (mată, granulară)', 'lipsă de aliaj pe o porțiune', 'exces de aliaj (picături, curgeri)'];
const KS = ['ok', 'rece', 'lipsa', 'exces'];
const CAUZA = ['—', 'temperatură prea mică sau piesele mișcate în timpul solidificării', 'suprafață necurățată sau fără flux în acea zonă', 'prea mult aliaj adus, letcon ținut prea mult'];

runLab({
  id: 'm4-02-lipire',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '14.12.2026',
  title: 'Lipirea moale: cositorirea și lipirea prin suprapunere',
  goal: 'Stabilești ordinea operațiilor la lipirea moale, alegi aliajul și fluxul potrivit și controlezi vizual lipiturile.',
  paperTask: 'În atelier: cositorești fâșiile de tablă și le lipești prin suprapunere pe panou (zona B); notezi defectele observate.',
  teorie: `<p><b>Lipirea</b> este îmbinarea nedemontabilă a pieselor metalice cu ajutorul unui <b>aliaj de lipit</b> topit, care are temperatura de topire mai mică decât a pieselor (piesele nu se topesc).</p>
<ul><li><b>lipirea moale</b>: aliaje sub 450 °C (staniu–plumb, staniu–cupru; topire ≈ 183…230 °C), cu letconul; rezistență mică, bună etanșare și conductivitate;</li>
<li><b>lipirea tare</b>: aliaje peste 450 °C (alamă, argint), cu flacără; rezistență mare.</li></ul>
<p><b>Fluxul</b> curăță chimic suprafața de oxizi și o protejează în timpul încălzirii: colofoniul pentru cupru și electronică, clorura de zinc („apa tare”) pentru oțel și tablă zincată, boraxul la lipirea tare. Resturile de flux acid se spală după lipire (corodează).</p>
<p><b>Cositorirea</b> = acoperirea suprafețelor cu un strat subțire de aliaj înainte de asamblare; vârful letconului se cositorește și el. La suprapunere, rostul dintre piese trebuie să fie mic (0,05…0,2 mm), ca aliajul să pătrundă prin capilaritate.</p>
<div class="nssm"><h3>NSSM</h3><ul><li>letconul se pune numai pe suport; nu se atinge vârful (≈ 300 °C);</li><li>ventilație: vaporii de flux sunt iritanți; după lucru se spală mâinile (plumb);</li><li>„apa tare” e acidă: ochelari și mănuși.</li></ul></div>`,
  data(rng) {
    const strips = rng.shuffle(['ok', 'rece', 'lipsa', 'exces']);
    const sits = rng.shuffle(SIT).slice(0, 3);
    return { strips, sits };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const t = r.pick([183, 190, 215]);
    return [
      { id: 'temp', text: `Un aliaj se topește la ${t} °C. Ce temperatură minimă (cu 50 °C peste) ar trebui să aibă vârful letconului?`, u: '°C', ans: t + 50, tol: 0 },
      { id: 'lim', text: 'Care este limita de temperatură (°C) care desparte lipirea moale de lipirea tare?', u: '°C', ans: 450, tol: 0 },
    ];
  },
  varianta: (ctx) => `Patru fâșii lipite de controlat, în altă ordine pentru fiecare elev; ${ctx.data.sits.length} situații de ales aliajul.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 360, 420], target: [0, 0, 10], minDist: 20 });
    // suportul letconului (spirală pe bază) și letconul
    const base = new THREE.Mesh(chamferBox(90, 12, 60, 3), MAT.castIronPainted(0x2c2f33)); base.position.set(-150, 6, -60); st.add(base);
    const spiral = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => new THREE.Vector3(-150 + 10 + i * 1.3, 32 + Math.sin(i * 0.9) * 11, -60 + Math.cos(i * 0.9) * 11))), 300, 1.2, 8), MAT.steelBlack()); st.add(spiral);
    const iron = solderingIron(); iron.position.set(-120, 36, -60); iron.rotation.z = 0.25; st.add(iron);
    const sponge = new THREE.Mesh(chamferBox(30, 6, 30, 2), new THREE.MeshStandardMaterial({ color: 0xd8b24a, roughness: 1 })); sponge.position.set(-190, 15, -60); st.add(sponge);
    const coil = solderCoil(); coil.position.set(-40, 0, -90); st.add(coil);
    const flux = new THREE.Group(); const fb = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 28, 32), [new THREE.MeshStandardMaterial({ map: plateTex(['FLUX', 'colofoniu'], { w: 512, h: 160, bg: '#e8c25a' }) }), MAT.steelSatin(), MAT.steelSatin()]); fb.position.y = 14; flux.add(fb); flux.position.set(20, 0, -95); st.add(flux);
    const brush = new THREE.Group(); const bh = new THREE.Mesh(chamferBox(150, 10, 24, 3), MAT.varnishedWood()); bh.position.y = 18; brush.add(bh); const br = new THREE.Mesh(chamferBox(60, 12, 20, 1), MAT.steelSatin()); br.position.set(40, 6, 0); brush.add(br); brush.position.set(100, 0, -90); st.add(brush);
    ctx.strips = d.strips.map((k, i) => { const s = solderedStrips(k); s.position.set(-120 + i * 80, 0, 70); s.rotation.y = Math.PI / 2; st.add(s); st.label(s, `${i + 1}`, { offset: [0, 6, -52], cls: 'acc' }); return s; });
    ctx.look = (i) => st.view([-120 + i * 80 + 22, 30, 70 + 22], [-120 + i * 80, 1, 70]);
  },

  steps: [
    {
      id: 'ordine', title: 'Ordinea operațiilor la lipirea moale', points: 30,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORDINE.map((_, i) => i));
        const w = W.order(perm.map((i) => ORDINE[i]));
        el.append(W.note('Apasă operațiile în ordinea în care le faci.'), w);
        return { w, perm, showSolution() { w.setValue(ORDINE.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < ORDINE.length) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === ORDINE.length, frac: good / ORDINE.length, msg: `${good} din ${ORDINE.length} în poziția corectă.`, record: v };
      },
      solution: () => ORDINE.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
    {
      id: 'aliaj', title: 'Alege aliajul și fluxul', points: 25,
      render(el, ctx) {
        const rows = ctx.data.sits.map((s) => ({ s, sel: W.select(ALIAJ) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.s.t), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(r.s.a)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.s.a).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.sits.map((s) => `${s.t} → <b>${ALIAJ[s.a]}</b>`).join('<br>'),
    },
    {
      id: 'control', title: 'Controlează lipiturile', points: 35,
      intro: 'Privește fiecare îmbinare de aproape: o lipitură bună e lucioasă, continuă și se racordează lin între fâșii.',
      render(el, ctx) {
        const rows = ctx.data.strips.map((k, i) => ({ k, i, s: W.select(STARE), c: W.select(CAUZA) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, ''), h('th', {}, 'Starea'), h('th', {}, 'Cauza')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.look(r.i) }, 'Privește')), h('td', {}, r.s), h('td', {}, r.c)))));
        ctx.stage.view([0, 330, 380], [0, 0, 40]);
        return { rows, showSolution() { rows.forEach((r) => { r.s.set(KS.indexOf(r.k)); r.c.set(KS.indexOf(r.k)); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.s.valueIdx(), b = r.c.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; if (KS[a] === r.k) good++; if (b === KS.indexOf(r.k)) good++; }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.strips.map((k, i) => `${i + 1}: <b>${STARE[KS.indexOf(k)]}</b>${k === 'ok' ? '' : ' – ' + CAUZA[KS.indexOf(k)]}`).join('<br>'),
    },
    {
      id: 'nssm', title: 'Securitatea muncii', points: 10,
      render(el) {
        const q1 = W.choice(['pe suportul lui', 'pe banc, lângă piesă', 'în menghină']);
        const q2 = W.choice(['se spală, pentru că fluxul acid corodează', 'se lasă, protejează lipitura', 'se acoperă cu vopsea']);
        el.append(h('div', { class: 'q' }, '1. Când nu lucrezi, letconul fierbinte se pune:'), q1, h('div', { class: 'q' }, '2. Resturile de „apă tare” după lipire:'), q2);
        return { q1, q2 };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'pe suport · se spală',
    },
  ],
});
