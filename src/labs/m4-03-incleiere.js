// M IV · IP · 11.01 și 18.01.2027 — Încleierea cu adeziv epoxidic. Încercarea epruvetei încleiate (E4)
import * as THREE from 'three';
import { runLab, h, W, fmt, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, knurledCylinder } from '../core/geo.js';
import { plateTex } from '../models/machines.js';

const ORDINE = ['șlefuiesc suprafețele de lipit (hârtie abrazivă) ca să fie aspre', 'degresez suprafețele (acetonă / alcool) și le las să se usuce', 'amestec cele două componente în raportul indicat (1:1)', 'aplic un strat subțire și uniform pe ambele suprafețe', 'suprapun plăcuțele și le aliniez', 'le fixez cu clema, cu presiune moderată', 'las adezivul să se întărească (polimerizare) timpul indicat', 'îndepărtez adezivul ieșit și controlez îmbinarea'];
const RUP = ['rupere coezivă – adezivul a rămas pe ambele plăcuțe (îmbinare bine făcută)', 'rupere adezivă – o plăcuță a rămas curată (suprafață nepregătită)'];

function displayTex(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#16231b'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#8cff9e'; x.font = 'bold 84px "Courier New", monospace'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(text, 470, 84);
  x.font = '28px Arial'; x.textAlign = 'left'; x.fillStyle = '#6fd383'; x.fillText('N', 478, 120);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function plates({ b, l, ok }) {
  const g = new THREE.Group();
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xc7ccd1, metalness: 1, roughness: 0.35 });
  const L = 100, s = 2;
  const a = new THREE.Group(), c = new THREE.Group();
  const pa = new THREE.Mesh(chamferBox(L, s, b, 0.2), alu); pa.position.set(-L / 2 + l / 2, s / 2, 0); a.add(pa);
  const pc = new THREE.Mesh(chamferBox(L, s, b, 0.2), alu); pc.position.set(L / 2 - l / 2, s * 1.5 + 0.2, 0); c.add(pc);
  const epoxy = new THREE.MeshPhysicalMaterial({ color: 0xd9b25c, roughness: 0.25, clearcoat: 1, transmission: 0.2 });
  const glue = new THREE.Mesh(chamferBox(l, 0.2, b, 0.05), epoxy); glue.position.set(0, s + 0.1, 0); g.add(glue);
  // după rupere: stratul rămâne pe ambele (coezivă) sau doar pe una (adezivă)
  const gA = new THREE.Mesh(chamferBox(l, 0.12, b * 0.98, 0.03), epoxy); gA.position.set(0, s + 0.06, 0); gA.visible = false; a.add(gA);
  const gC = new THREE.Mesh(chamferBox(l, 0.12, b * 0.98, 0.03), epoxy); gC.position.set(0, s + 0.14, 0); gC.visible = false; c.add(gC);
  for (const e of [-1, 1]) { const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, b, 10), epoxy); bead.rotation.x = Math.PI / 2; bead.position.set(e * l / 2, s + 0.3, 0); g.add(bead); }
  g.add(a); g.add(c);
  g.userData.rupe = () => { glue.visible = false; g.children.filter((m) => m.geometry?.type === 'CylinderGeometry').forEach((m) => (m.visible = false)); gA.visible = true; gC.visible = ok; a.position.x = -6; c.position.x = 6; };
  g.userData.reset = () => { glue.visible = true; gA.visible = gC.visible = false; a.position.x = c.position.x = 0; };
  return g;
}

runLab({
  id: 'm4-03-incleiere',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '11.01.2027',
  title: 'Încleierea cu adeziv epoxidic. Încercarea epruvetei',
  goal: 'Stabilești tehnologia încleierii, încerci la forfecare o epruvetă încleiată, calculezi rezistența îmbinării și interpretezi felul ruperii.',
  paperTask: 'În atelier: încleiezi două plăcuțe de aluminiu cu adeziv epoxidic (zona C) și, la ora următoare (E4), încerci epruveta și notezi rezultatul.',
  teorie: `<p><b>Încleierea</b> = îmbinare nedemontabilă cu un <b>adeziv</b> care se întărește între piese. Avantaje: îmbină materiale diferite (metal, lemn, plastic), nu slăbește piesele cu găuri, etanșează, nu deformează termic. Dezavantaje: rezistență mică la cojire și la temperatură, necesită pregătire atentă și timp de întărire.</p>
<p><b>Adezivul epoxidic</b> are două componente (rășină + întăritor) amestecate într-un raport precis; se întărește în câteva ore (rapid) până la 24 h.</p>
<p><b>Pregătirea suprafețelor</b> este cea mai importantă: suprafețele se fac aspre (șlefuire) și se degresează; stratul de adeziv trebuie să fie subțire și uniform; piesele se fixează cu presiune moderată până la întărire.</p>
<p><b>Încercarea la forfecare</b> a epruvetei suprapuse: aria lipită A = b · l (lățime × lungimea suprapunerii); rezistența la forfecare <b>τ = F<sub>rupere</sub> / A</b> (N/mm² = MPa). Ruperea <b>coezivă</b> (prin adeziv, adezivul rămâne pe ambele piese) arată o pregătire bună; ruperea <b>adezivă</b> (o suprafață rămâne curată) arată suprafețe nepregătite.</p>
<div class="nssm"><h3>NSSM</h3><ul><li>mănuși de nitril (adezivul irită pielea); ventilație;</li><li>solvenții de degresare sunt inflamabili – departe de flacără.</li></ul></div>`,
  data(rng) {
    const b = rng.pick([20, 25]), l = rng.pick([10, 12, 15]);
    const ok = rng.next() < 0.6;
    const tau = ok ? rng.pick([14, 16, 18, 20]) : rng.pick([5, 6, 7]);
    const F = Math.round(tau * b * l / 10) * 10;
    return { b, l, ok, F, tau: F / (b * l) };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const b = r.pick([20, 30]), l = r.pick([10, 20]), F = r.pick([3000, 4500, 6000]);
    return [
      { id: 'A', text: `Aria lipită a unei epruvete cu lățimea ${b} mm și suprapunerea ${l} mm:`, u: 'mm²', ans: b * l, tol: 0 },
      { id: 'tau', text: `Epruveta s-a rupt la ${F} N. Rezistența la forfecare τ = F/A (o zecimală):`, u: 'MPa', ans: Math.round(F / (b * l) * 10) / 10, tol: 0.06 },
    ];
  },
  varianta: (ctx) => `Epruveta ta: lățime ${ctx.data.b} mm, suprapunere ${ctx.data.l} mm.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [60, 380, 560], target: [40, 60, 0], bench: 'lab', minDist: 20, maxDist: 2000 });
    // aparatul de încercat la tracțiune, de banc: batiu, două bacuri, șurub cu roată de manevră și afișaj
    const frame = new THREE.Group(); st.add(frame);
    const blue = MAT.castIronPainted(0x2f4f7f);
    const base = new THREE.Mesh(chamferBox(420, 30, 120, 4), blue); base.position.y = 15; frame.add(base);
    for (const x of [-190, 190]) { const col = new THREE.Mesh(chamferBox(30, 90, 90, 4), blue); col.position.set(x, 75, 0); frame.add(col); }
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 360, 24), MAT.steelGround()); rail.rotation.z = Math.PI / 2; rail.position.set(0, 100, -30); frame.add(rail);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 160, 24), MAT.steelTurned()); screw.rotation.z = Math.PI / 2; screw.position.set(250, 70, 0); frame.add(screw);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(45, 6, 12, 48), MAT.steelBlack()); wheel.rotation.y = Math.PI / 2; wheel.position.set(320, 70, 0); frame.add(wheel);
    const knob = new THREE.Mesh(knurledCylinder(8, 40, { pitch: 1.4 }), MAT.plastic(0x111111, 0.3)); knob.rotation.z = Math.PI / 2; knob.position.set(340, 110, 0); frame.add(knob);
    const grip = (x) => { const gg = new THREE.Group(); const jb = new THREE.Mesh(chamferBox(50, 50, 60, 3), MAT.steelSatin()); gg.add(jb); for (const y of [-6, 6]) { const jw = new THREE.Mesh(chamferBox(40, 8, 40, 1), MAT.steelBlack()); jw.position.set(x < 0 ? 30 : -30, y, 0); gg.add(jw); } gg.position.set(x, 70, 0); return gg; };
    const gL = grip(-120), gR = grip(120); frame.add(gL); frame.add(gR);
    const disp = new THREE.Mesh(chamferBox(110, 60, 20, 4), MAT.plastic(0xd8d8d0, 0.4)); disp.position.set(-190, 155, 30); frame.add(disp);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshBasicMaterial({ map: displayTex('0') })); screen.position.set(-190, 160, 40.2); frame.add(screen);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(90, 12), new THREE.MeshStandardMaterial({ map: plateTex(['FORȚĂ MAX'], { w: 512, h: 70, bg: '#d8d8d0' }) })); lab.position.set(-190, 137, 40.2); frame.add(lab);
    const ep = plates(d); ep.position.set(0, 70 - 3, 0); frame.add(ep); ctx.ep = ep;
    ctx.setF = (F, max) => { screen.material.map = displayTex(String(Math.round(max))); screen.material.needsUpdate = true; gR.position.x = 120 + F / 2000; };
    // adezivul (două tuburi), spatula și o clemă
    const tubes = new THREE.Group(); for (const [z, c] of [[-10, 0xe8e2d0], [10, 0x2f2f2f]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 90, 24), MAT.plastic(c, 0.4)); t.rotation.z = Math.PI / 2; t.position.set(0, 9, z); tubes.add(t); }
    tubes.position.set(-120, 0, 140); st.add(tubes);
    const spat = new THREE.Mesh(chamferBox(120, 2, 14, 0.8), MAT.wood()); spat.position.set(30, 1, 150); spat.rotation.y = 0.2; st.add(spat);
    ctx.lookDisp = () => st.view([-190, 170, 150], [-190, 155, 40]);
    ctx.lookEp = () => st.view([20, 120, 90], [0, 68, 0]);
  },

  steps: [
    {
      id: 'ordine', title: 'Tehnologia încleierii', points: 25,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORDINE.map((_, i) => i));
        const w = W.order(perm.map((i) => ORDINE[i]));
        el.append(W.note('Apasă operațiile în ordinea corectă.'), w);
        return { w, perm, showSolution() { w.setValue(ORDINE.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < ORDINE.length) return { incomplete: true };
        const so = scorOrdine(v, []);
        return { ok: so.ok, frac: so.frac, msg: so.msg, record: v };
      },
      solution: () => ORDINE.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
    {
      id: 'incercare', title: 'Încearcă epruveta la forfecare (E4)', points: 45,
      intro: 'Rotește roata aparatului (glisorul) ca să crești forța, până se rupe epruveta. Afișajul păstrează forța maximă. Apoi calculează aria și rezistența.',
      render(el, ctx) {
        const d = ctx.data; let max = 0, rupt = false;
        const sl = h('input', { type: 'range', min: 0, max: Math.ceil(d.F * 1.3 / 100) * 100, value: 0, step: 10, style: 'width:100%' });
        sl.addEventListener('input', () => {
          if (rupt) return; const F = +sl.value;
          if (F >= d.F) { rupt = true; max = d.F; ctx.ep.userData.rupe(); ctx.setF(0, max); ctx.toast('Epruveta s-a rupt!'); return; }
          max = Math.max(max, F); ctx.setF(F, max);
        });
        const A = W.number({ unit: 'mm²', width: 5 }), F = W.number({ unit: 'N', width: 6 }), tau = W.number({ unit: 'MPa', width: 5 });
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.lookDisp() }, 'Privește afișajul'), h('button', { type: 'button', onclick: () => ctx.lookEp() }, 'Privește epruveta')), sl,
          W.note(`Epruveta: lățime <b>${d.b} mm</b>, suprapunere <b>${d.l} mm</b>.`),
          h('div', { class: 'q' }, 'Aria lipită A = b · l ='), A, h('div', { class: 'q' }, 'Forța de rupere (citită pe afișaj) ='), F, h('div', { class: 'q' }, 'τ = F / A (o zecimală) ='), tau);
        ctx.stage.view([60, 300, 480], [40, 70, 0]);
        return { A, F, tau, showSolution() { A.set(d.b * d.l); F.set(d.F); tau.set(Math.round(d.tau * 10) / 10); } };
      },
      check(ctx, api) {
        const d = ctx.data; const a = api.A.value(), f = api.F.value(), t = api.tau.value();
        if ([a, f, t].some(Number.isNaN)) return { incomplete: true };
        const good = (a === d.b * d.l) + (Math.abs(f - d.F) < 1) + (Math.abs(t - d.tau) <= 0.06 || (a > 0 && Math.abs(t - f / a) <= 0.06)); // τ și din valorile proprii ale elevului
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: [a, f, t] };
      },
      solution: (ctx) => { const d = ctx.data; return `A = ${d.b} · ${d.l} = <b>${d.b * d.l} mm²</b>; F = <b>${d.F} N</b>; τ = <b>${fmt(d.tau, 1)} MPa</b>`; },
    },
    {
      id: 'rupere', title: 'Interpretează ruperea', points: 20,
      intro: 'Privește cele două plăcuțe după rupere: unde a rămas adezivul?',
      render(el, ctx) {
        const q = W.choice(RUP);
        const c = W.choice(['îmbinarea e corect executată', 'suprafețele nu au fost șlefuite și degresate corect']);
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => { ctx.ep.userData.rupe(); ctx.lookEp(); } }, 'Privește plăcuțele rupte')), h('div', { class: 'q' }, '1. Tipul ruperii:'), q, h('div', { class: 'q' }, '2. Concluzia:'), c);
        return { q, c, showSolution() { const w = ctx.data.ok ? 0 : 1; q.setValue([w]); c.setValue([w]); } };
      },
      check(ctx, api) {
        const v = [api.q.value()[0], api.c.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const want = ctx.data.ok ? 0 : 1;
        const good = (v[0] === want) + (v[1] === want);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: (ctx) => `<b>${RUP[ctx.data.ok ? 0 : 1]}</b>`,
    },
    {
      id: 'nssm', title: 'Securitatea muncii', points: 10,
      render(el) {
        const q = W.choice(['mănuși de nitril și ventilație', 'nimic, adezivul e inofensiv', 'flacără deschisă ca să se întărească mai repede']);
        el.append(h('div', { class: 'q' }, 'La lucrul cu adezivi epoxidici și solvenți:'), q);
        return { q, showSolution() { q.setValue([0]); } };
      },
      check(ctx, api) { const v = api.q.value()[0]; if (v == null) return { incomplete: true }; return { ok: v === 0, record: v }; },
      solution: () => 'mănuși de nitril și ventilație',
    },
  ],
});
