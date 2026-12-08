// M II · S28 · 12.04.2027 — SDV-uri pentru găurire. Turațiile de găurire. Verificarea ascuțirii burghiului (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { twistDrill, drillPress } from '../models/machines.js';

const SPEEDS = [280, 450, 710, 1120, 1800, 2800];
const nOf = (v, d) => (1000 * v) / (Math.PI * d);
const pickSpeed = (n) => [...SPEEDS].reverse().find((s) => s <= n) ?? SPEEDS[0];
const STARE = ['ascuțit corect (118°, tăișuri egale)', 'unghiul la vârf prea mare', 'unghiul la vârf prea mic', 'tăișuri inegale (vârf descentrat)'];
const KINDS = [
  { k: 0, pa: 118, off: 0 },
  { k: 1, pa: 140, off: 0 },
  { k: 2, pa: 96, off: 0 },
  { k: 3, pa: 118, off: 1.1 },
];
const PARTI = ['coada', 'partea activă (cu canale elicoidale)', 'vârful (partea așchietoare)', 'faleta (fațeta de ghidare)'];
const DEFECTE = [
  { t: 'gaura iese mai mare decât burghiul', c: 'tăișuri inegale sau burghiu descentrat în mandrină' },
  { t: 'burghiul se rupe la ieșirea din piesă', c: 'avans prea mare la ieșire' },
  { t: 'gaura nu este perpendiculară', c: 'piesa nu e prinsă paralel cu masa' },
  { t: 'tăișurile se albăstresc și se tocesc repede', c: 'turație prea mare, fără răcire' },
  { t: 'gaura este deplasată față de trasaj', c: 'centrul nu a fost punctat (fără pilot)' },
];
const CAUZE = DEFECTE.map((d) => d.c);

// șablonul pentru verificarea ascuțirii: placă cu latura de referință și latura la 59° (121° între ele)
function drillGauge() {
  const s = new THREE.Shape();
  const a = 59 * Math.PI / 180, Lg = 46;
  s.moveTo(-70, 0); s.lineTo(0, 0); s.lineTo(Lg * Math.cos(a), Lg * Math.sin(a)); s.lineTo(Lg * Math.cos(a) + 34, Lg * Math.sin(a)); s.lineTo(60, -28); s.lineTo(-70, -28); s.closePath();
  const hole = new THREE.Path(); hole.absarc(-55, -14, 4, 0, Math.PI * 2, true); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x8d949b, metalness: 0.55, roughness: 0.5 }));
  // gradații pe latura de referință
  const g = new THREE.Group(); g.add(m);
  for (let i = 0; i <= 12; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.35, i % 5 ? 3 : 5, 0.2), MAT.steelBlack()); t.position.set(-65 + i * 5, -(i % 5 ? 1.5 : 2.5), 1.3); g.add(t); }
  return g;
}

runLab({
  id: 'm2-s28-gaurire',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S28',
  date: '12.04.2027',
  title: 'Găurirea: turațiile și verificarea ascuțirii burghiului',
  goal: 'Recunoști părțile burghiului elicoidal, verifici cu șablonul unghiul la vârf și simetria tăișurilor, alegi turațiile pentru o găurire în două etape și asociezi defectele de găurire cu cauzele lor.',
  paperTask: 'Notează în caiet starea fiecărui burghiu verificat, turațiile alese și tabelul defect – cauză.',
  teorie: `<p><b>Burghiul elicoidal</b> are: coada (cilindrică sau conică Morse, pentru prindere), partea activă cu două canale elicoidale (evacuează așchiile) și două fațete (faleți) care ghidează burghiul în gaură, și vârful cu cele două tăișuri principale și tăișul transversal.</p>
<p>Pentru oțel, <b>unghiul la vârf 2κ = 118°</b>. Cele două tăișuri trebuie să fie <b>egale ca lungime și înclinare</b>; altfel un singur tăiș lucrează, burghiul „fuge” și gaura iese mai mare. Verificarea se face cu <b>șablonul</b>: latura de referință pe corpul burghiului, latura înclinată la 59° pe tăiș – nu trebuie să se vadă fantă de lumină, pe ambele tăișuri.</p>
<p>Diametrul burghiului se măsoară cu micrometrul <b>pe faleți</b> (nu pe coadă, care poate fi puțin mai mică).</p>
<p><b>Găurirea în două etape</b>: pentru găuri mai mari de circa 8 mm se găurește întâi cu un burghiu mai mic (Ø4 – pilot), apoi la diametrul final, fiecare cu turația lui: n = 1000 · v / (π · d), alegând turația disponibilă imediat inferioară.</p>
<div class="nssm"><h3>NSSM</h3><ul><li>piesa se prinde în menghina mașinii, niciodată ținută cu mâna;</li><li>fără mănuși la mașina de găurit; părul strâns, mânecile încheiate;</li><li>așchiile se îndepărtează cu peria, nu cu mâna.</li></ul></div>`,
  data(rng) {
    const drills = rng.shuffle(KINDS).slice(0, 3);
    if (!drills.some((x) => x.k !== 0)) drills[0] = KINDS[3];
    const final = rng.pick([8.5, 10, 10.2, 12]);
    const pilot = rng.pick([4, 5]);
    const v = rng.pick([20, 25]);
    const defs = rng.shuffle(DEFECTE).slice(0, 4);
    return { drills, final, pilot, v, defs };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const pa = r.pick([118, 120, 130]);
    return [
      { id: 'jum', text: `Un burghiu are unghiul la vârf de ${pa}°. Ce unghi face fiecare tăiș cu axa burghiului?`, u: '°', ans: pa / 2, tol: 0 },
      { id: 'n', text: `Ce turație calculată (rot/min, rotunjit la întreg) are un burghiu Ø${r.pick([3, 4, 5])} la v = 25 m/min?`, u: 'rot/min', ans: null, tol: 3 },
    ].map((q) => { if (q.id === 'n') { const d = +q.text.match(/Ø(\d+)/)[1]; q.ans = Math.round(nOf(25, d)); } return q; });
  },
  varianta: (ctx) => `Burghie de verificat: ${ctx.data.drills.length}; găurire Ø${fmt(ctx.data.pilot)} → Ø${fmt(ctx.data.final)}, v = ${ctx.data.v} m/min.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 260, 300], target: [0, 0, 40], maxDist: 2400 });
    const dp = drillPress(SPEEDS); dp.position.set(-420, 0, -260); dp.rotation.y = 0.5; st.add(dp);
    // burghiele de verificat, culcate pe banc, cu vârful spre dreapta
    const D0 = 12;
    ctx.drillObjs = d.drills.map((k, i) => {
      const dr = twistDrill(D0, 150, { pointAngle: k.pa, tipOffset: k.off });
      const holder = new THREE.Group(); holder.add(dr);
      dr.rotation.z = Math.PI / 2; // vârful spre +x
      holder.position.set(-40, D0 / 2, -40 + i * 60);
      st.add(holder);
      st.label(holder, `${i + 1}`, { offset: [-170, 10, 0], cls: 'acc' });
      return { holder, dr, k };
    });
    // un burghiu explicat, pentru pasul cu părțile
    const demo = twistDrill(16, 200); demo.rotation.z = Math.PI / 2; const dh = new THREE.Group(); dh.add(demo); dh.position.set(-60, 8, 170); st.add(dh);
    const lw = demo.userData.lw, tH = demo.userData.tipH;
    // poziții (în lungul lui x, vârful la x = tH) pentru etichetele 1..4
    const xs = [-(lw + (200 - lw) / 2), -lw / 2, tH / 2, -lw * 0.3];
    ctx.demoLbl = xs.map((x, i) => { const o = new THREE.Object3D(); o.position.set(x * -1 * -1, 0, 0); dh.add(o); st.label(o, `${i + 1}`, { offset: [0, i === 3 ? 10 : 14, i === 3 ? 9 : 0], cls: 'acc' }); return o; });
    // corectăm pozițiile etichetelor în sistemul burghiului (axa y a burghiului → -x în lume)
    ctx.demoLbl[0].position.x = -(lw + (200 - lw) / 2); ctx.demoLbl[1].position.x = -lw / 2; ctx.demoLbl[2].position.x = tH * 0.5; ctx.demoLbl[3].position.x = -lw * 0.75;
    ctx.demoH = dh;
    // șablonul
    const gauge = drillGauge(); gauge.rotation.x = Math.PI / 2; st.add(gauge); ctx.gauge = gauge;
    gauge.position.set(200, 1.3, 120);
    const lightBox = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshBasicMaterial({ color: 0xffffff })); lightBox.rotation.x = -Math.PI / 2; lightBox.visible = false; st.add(lightBox);
    ctx.flip = {};
    ctx.check = (i) => {
      const o = ctx.drillObjs[i];
      const tipH = o.dr.userData.tipH;
      // vârful e la x = holder.x + tipH (corpul începe la x = holder.x)
      // șablonul: latura de referință pe generatoarea din spate (z = holder.z − r), colțul la începutul conului
      gauge.position.set(o.holder.position.x, 1.3, o.holder.position.z - D0 / 2 - 0.05);
      gauge.rotation.set(Math.PI / 2, 0, 0);
      lightBox.visible = true; lightBox.position.set(o.holder.position.x + 20, 0.08, o.holder.position.z);
      st.view([o.holder.position.x + 6, 80, o.holder.position.z + 1], [o.holder.position.x + 6, 0, o.holder.position.z - 2]);
    };
    ctx.rotate = (i) => { const o = ctx.drillObjs[i]; ctx.flip[i] = !ctx.flip[i]; o.dr.rotation.y = 0; o.holder.rotation.x = ctx.flip[i] ? Math.PI : 0; };
  },

  steps: [
    {
      id: 'parti', title: 'Părțile burghiului elicoidal', points: 15,
      onShow(ctx) { ctx.stage.view([-90, 260, 380], [-90, 0, 170]); },
      render(el) {
        const sels = [0, 1, 2, 3].map(() => W.select(PARTI));
        el.append(h('table', { class: 'tabel grid' }, sels.map((s, i) => h('tr', {}, h('td', {}, `${i + 1}`), h('td', {}, s)))));
        return { sels, showSolution() { sels.forEach((s, i) => s.set(i)); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => PARTI.map((p, i) => `${i + 1}. ${p}`).join(' · '),
    },
    {
      id: 'ascutire', title: 'Verifică ascuțirea cu șablonul', points: 35,
      intro: 'Apasă „Șablon” ca să așezi șablonul pe burghiu și privește de sus dacă apare fantă între latura înclinată și tăiș. Apasă „Rotește 180°” ca să verifici și celălalt tăiș.',
      render(el, ctx) {
        const rows = ctx.data.drills.map((k, i) => ({ k, i, sel: W.select(STARE) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Burghiul'), h('th', {}, 'Control'), h('th', {}, 'Starea')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.check(r.i) }, 'Șablon'), ' ', h('button', { type: 'button', onclick: () => ctx.rotate(r.i) }, 'Rotește 180°')), h('td', {}, r.sel)))));
        ctx.check(0);
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(r.k.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.drills.map((k, i) => `${i + 1}: <b>${STARE[k.k]}</b>`).join(' · '),
    },
    {
      id: 'turatii', title: 'Turațiile pentru găurirea în două etape', points: 30,
      onShow(ctx) { ctx.stage.view([-250, 680, 240], [-420, 610, -150]); },
      render(el, ctx) {
        const d = ctx.data;
        const n1 = W.number({ width: 6 }), s1 = W.select(SPEEDS.map(String)), n2 = W.number({ width: 6 }), s2 = W.select(SPEEDS.map(String));
        el.append(W.note(`Gaură Ø${fmt(d.final)} în oțel, v = ${d.v} m/min. Pilot Ø${d.pilot}. Turațiile mașinii sunt pe plăcuța de pe capotă.`),
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, ''), h('th', {}, 'n calculat'), h('th', {}, 'n ales')),
            h('tr', {}, h('td', {}, `Ø${d.pilot} (pilot)`), h('td', {}, n1), h('td', {}, s1)), h('tr', {}, h('td', {}, `Ø${fmt(d.final)}`), h('td', {}, n2), h('td', {}, s2))));
        return { n1, s1, n2, s2, showSolution() { n1.set(Math.round(nOf(d.v, d.pilot))); n2.set(Math.round(nOf(d.v, d.final))); s1.set(SPEEDS.indexOf(pickSpeed(nOf(d.v, d.pilot)))); s2.set(SPEEDS.indexOf(pickSpeed(nOf(d.v, d.final)))); } };
      },
      check(ctx, api) {
        const d = ctx.data;
        const a = api.n1.value(), b = api.n2.value(), c = api.s1.valueIdx(), e = api.s2.valueIdx();
        if (Number.isNaN(a) || Number.isNaN(b) || c < 0 || e < 0) return { incomplete: true };
        const good = (Math.abs(a - nOf(d.v, d.pilot)) <= 3) + (Math.abs(b - nOf(d.v, d.final)) <= 3) + (SPEEDS[c] === pickSpeed(nOf(d.v, d.pilot))) + (SPEEDS[e] === pickSpeed(nOf(d.v, d.final)));
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: [a, b, c, e] };
      },
      solution: (ctx) => { const d = ctx.data; return `Ø${d.pilot}: ${Math.round(nOf(d.v, d.pilot))} → <b>${pickSpeed(nOf(d.v, d.pilot))}</b> · Ø${fmt(d.final)}: ${Math.round(nOf(d.v, d.final))} → <b>${pickSpeed(nOf(d.v, d.final))}</b> rot/min`; },
    },
    {
      id: 'defecte', title: 'Defecte la găurire și cauzele lor', points: 20,
      render(el, ctx) {
        const rows = ctx.data.defs.map((x) => ({ x, sel: W.select(CAUZE) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.x.t), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(CAUZE.indexOf(r.x.c))); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => CAUZE[v[i]] === r.x.c).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.defs.map((x) => `${x.t} → <b>${x.c}</b>`).join('<br>'),
    },
  ],
});
