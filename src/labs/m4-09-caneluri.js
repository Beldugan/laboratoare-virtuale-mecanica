// M IV · IP · 29.03.2027 — Asamblarea canelată: alunecarea, jocul și bătaia butucului
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { dialIndicator } from '../models/indicator.js';

const SERII = [[6, 23, 26, 6], [6, 26, 30, 6], [6, 28, 32, 7], [8, 32, 36, 6], [8, 36, 40, 7]]; // n × d × D, b
const CENTRARE = ['după diametrul exterior D', 'după diametrul interior d', 'după flancuri (lățimea b)'];

// profilul canelat (n caneluri dreptunghiulare): conturul exterior al arborelui sau găurii butucului
function splineShape(n, d, D, b, c = 0, outerR = null) {
  const pts = [];
  const r = d / 2 + c, R = D / 2 + c, hb = b / 2 - c * (outerR ? -1 : 1) * 0;
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    const half = (b / 2 + (outerR ? c : 0));
    const aR = Math.asin(Math.min(0.99, half / R)), ar = Math.asin(Math.min(0.99, half / r));
    const aNext = ((k + 1) / n) * Math.PI * 2;
    // flanc stânga (de la d la D), arc pe D, flanc dreapta, arc pe d până la următoarea canelură
    pts.push([a0 - ar, r], [a0 - aR, R]);
    for (let i = 0; i <= 6; i++) pts.push([a0 - aR + (2 * aR * i) / 6, R]);
    pts.push([a0 + aR, R], [a0 + ar, r]);
    const steps = 10; for (let i = 1; i < steps; i++) pts.push([a0 + ar + ((aNext - ar - (a0 + ar)) * i) / steps, r]);
  }
  const s = new THREE.Shape(); pts.forEach(([a, rr], i) => { const p = [Math.cos(a) * rr, Math.sin(a) * rr]; if (i === 0) s.moveTo(...p); else s.lineTo(...p); }); s.closePath();
  if (outerR) { const o = new THREE.Shape(); o.absarc(0, 0, outerR, 0, Math.PI * 2, false); const hole = new THREE.Path(pts.map(([a, rr]) => new THREE.Vector2(Math.cos(a) * rr, Math.sin(a) * rr)).reverse()); o.holes.push(hole); return o; }
  return s;
}

runLab({
  id: 'm4-09-caneluri',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '29.03.2027',
  title: 'Asamblarea canelată: alunecarea, jocul și bătaia',
  goal: 'Citești simbolul canelurilor, recunoști modul de centrare, montezi butucul canelat și verifici cu comparatorul jocul de rotire și bătaia radială.',
  paperTask: 'În atelier: montezi butucul canelat pe arbore, verifici alunecarea, jocul și bătaia și completezi fișa de control.',
  teorie: `<p>La <b>asamblarea prin caneluri</b>, arborele are mai multe „pene” executate din același material (caneluri), iar butucul are canale corespunzătoare. Transmite momente mai mari decât o pană, centrează mai bine și permite <b>deplasarea axială</b> a butucului (cutii de viteze, arbori cardanici).</p>
<p><b>Simbolizare</b> (caneluri dreptunghiulare): <b>n × d × D</b> – numărul canelurilor × diametrul interior × diametrul exterior (de ex. 6 × 26 × 30, lățimea b = 6 mm).</p>
<p><b>Centrarea</b> butucului față de arbore se face după D (exterioară – cea mai precisă, suprafețe rectificate), după d (interioară) sau după flancuri b (când contează transmiterea momentului alternant, fără joc la rotire).</p>
<p><b>Controlul după montare</b>: butucul trebuie să alunece liber pe toată lungimea (la cele mobile), <b>jocul de rotire</b> (cât se rotește butucul ținând arborele fix) se măsoară cu comparatorul pe o rază cunoscută, iar <b>bătaia radială</b> a butucului se citește cu comparatorul rotind arborele o tură: bătaia = citirea maximă − citirea minimă.</p>`,
  data(rng) {
    const [n, d, D, b] = rng.pick(SERII);
    const centr = rng.int(0, 2);
    const joc = rng.pick([0.02, 0.03, 0.04, 0.08]);
    const bat = rng.pick([0.01, 0.02, 0.03, 0.06]);
    const base = rng.pick([0.2, 0.35, 0.5]);
    return { n, d, D, b, centr, joc, bat, base, jocAdm: 0.05, batAdm: 0.04 };
  },
  intrebari(ctx) {
    const r = ctx.rng; const [n, d, D] = r.pick(SERII);
    return [
      { id: 'n', text: `Câte caneluri are asamblarea simbolizată ${n} × ${d} × ${D}?`, u: '', ans: n, tol: 0 },
      { id: 'h', text: `Ce înălțime are o canelură ${n} × ${d} × ${D} ((D − d)/2)?`, u: 'mm', ans: (D - d) / 2, tol: 0.001 },
    ];
  },
  varianta: (ctx) => `Caneluri ${ctx.data.n} × ${ctx.data.d} × ${ctx.data.D}, centrare ${CENTRARE[ctx.data.centr]}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [80, 170, 240], target: [0, 70, 0], bench: 'lab', minDist: 20 });
    const ax = 70;
    const shGeo = new THREE.ExtrudeGeometry(splineShape(d.n, d.d, d.D, d.b), { depth: 180, bevelEnabled: false, curveSegments: 8 });
    shGeo.translate(0, 0, -90); shGeo.rotateY(Math.PI / 2);
    const shaft = new THREE.Mesh(shGeo, MAT.steelGround()); const sg = new THREE.Group(); sg.add(shaft); sg.position.set(0, ax, 0); st.add(sg);
    for (const x of [-100, 100]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(d.d / 2 - 1, d.d / 2 - 1, 30, 40), MAT.steelGround()); j.rotation.z = Math.PI / 2; j.position.x = x; sg.add(j); }
    for (const x of [-110, 110]) { const s = new THREE.Mesh(chamferBox(26, ax, 50, 3), MAT.castIronPainted(0x3b4a58)); s.position.set(x, ax / 2 - d.d / 2, 0); st.add(s); }
    const hubGeo = new THREE.ExtrudeGeometry(splineShape(d.n, d.d, d.D, d.b, 0.25, d.D * 0.95), { depth: 40, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, curveSegments: 40 });
    hubGeo.translate(0, 0, -20); hubGeo.rotateY(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, MAT.steelTurned()); const hg = new THREE.Group(); hg.add(hub);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(d.D * 1.6, d.D * 1.6, 10, 64, 1, true), MAT.steelTurned()); flange.rotation.z = Math.PI / 2; flange.position.x = 14; hg.add(flange);
    const fl2 = new THREE.Mesh(new THREE.RingGeometry(d.D * 0.95, d.D * 1.6, 64), MAT.steelTurned()); fl2.rotation.y = Math.PI / 2; fl2.position.x = 19; hg.add(fl2);
    const fl3 = fl2.clone(); fl3.rotation.y = -Math.PI / 2; fl3.position.x = 9; hg.add(fl3);
    hg.position.set(-30, ax, 0); sg.add; st.add(hg); ctx.hg = hg; ctx.sg = sg; ctx.ax = ax;
    const ind = dialIndicator(); st.add(ind); ctx.ind = ind; ind.visible = false;
    ctx.slide = (t) => { hg.position.x = -60 + t * 120; };
    ctx.setupJoc = () => { ind.visible = true; const R = d.D * 1.6; ind.rotation.set(0, 0, 0); ind.position.set(hg.position.x + 14, ax + R + ind.userData.tipOffset - 0.5, 0); ind.userData.setValue(d.base); st.view([hg.position.x + 60, ax + R + 60, 140], [hg.position.x + 14, ax + R + 20, 0]); };
    ctx.setupBat = () => { ind.visible = true; const R = d.D * 0.95; ind.position.set(hg.position.x - 6, ax + R + ind.userData.tipOffset - 0.5, 0); ind.userData.setValue(d.base); st.view([hg.position.x + 50, ax + R + 70, 160], [hg.position.x - 6, ax + R + 20, 0]); };
  },

  steps: [
    {
      id: 'simbol', title: 'Citește simbolul canelurilor', points: 20,
      render(el, ctx) {
        const d = ctx.data;
        const n = W.number({ width: 3 }), di = W.number({ width: 4 }), De = W.number({ width: 4 }), c = W.select(CENTRARE);
        el.append(W.note(`Pe desenul arborelui: <b>${d.n} × ${d.d} × ${d.D}</b>, cu suprafața ${['exterioară D', 'interioară d', 'flancurilor'][d.centr]} rectificată (suprafața de centrare).`),
          h('div', { class: 'q' }, 'Numărul canelurilor, d și D:'), h('div', {}, n, ' ', di, ' ', De), h('div', { class: 'q' }, 'Centrarea:'), c);
        ctx.stage.view([40, 110, 120], [60, 70, 0]);
        return { n, di, De, c, showSolution() { n.set(d.n); di.set(d.d); De.set(d.D); c.set(d.centr); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = [api.n.value(), api.di.value(), api.De.value()], c = api.c.valueIdx(); if (v.some(Number.isNaN) || c < 0) return { incomplete: true };
        const good = (v[0] === d.n) + (v[1] === d.d) + (v[2] === d.D) + (c === d.centr);
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: { v, c } };
      },
      solution: (ctx) => { const d = ctx.data; return `${d.n} caneluri, d = ${d.d}, D = ${d.D}; centrare <b>${CENTRARE[d.centr]}</b>`; },
    },
    {
      id: 'montaj', title: 'Montează butucul și verifică alunecarea', points: 15,
      render(el, ctx) {
        const sl = h('input', { type: 'range', min: 0, max: 100, value: 25, style: 'width:100%' });
        sl.addEventListener('input', () => ctx.slide(+sl.value / 100));
        const q = W.choice(['alunecă liber, fără blocări, pe toată lungimea', 'trebuie bătut cu ciocanul ca să intre']);
        el.append(h('div', { class: 'q' }, 'Deplasează butucul de-a lungul arborelui:'), sl, h('div', { class: 'q' }, 'Un butuc canelat mobil, corect montat:'), q);
        ctx.stage.view([40, 170, 250], [0, 70, 0]);
        return { q, showSolution() { q.setValue([0]); } };
      },
      check(ctx, api) { const v = api.q.value()[0]; if (v == null) return { incomplete: true }; return { ok: v === 0, record: v }; },
      solution: () => 'alunecă liber pe toată lungimea',
    },
    {
      id: 'joc', title: 'Măsoară jocul de rotire și bătaia radială', points: 50,
      intro: 'Jocul: palpatorul e pe flanșa butucului; rotești butucul înainte–înapoi (arborele blocat) și citești diferența. Bătaia: palpatorul e pe butuc; rotești arborele o tură și citești maximul și minimul.',
      render(el, ctx) {
        const d = ctx.data; let mode = null;
        const sl = h('input', { type: 'range', min: 0, max: 360, value: 0, style: 'width:100%' });
        sl.addEventListener('input', () => {
          const a = +sl.value * Math.PI / 180;
          if (mode === 'joc') { const t = Math.sin(a); ctx.ind.userData.setValue(d.base + d.joc * (t > 0 ? 1 : 0) * Math.min(1, Math.abs(t) * 3)); ctx.hg.rotation.x = (t > 0 ? 1 : -1) * Math.min(1, Math.abs(t) * 3) * 0.002; }
          if (mode === 'bat') { ctx.ind.userData.setValue(d.base + d.bat * (1 - Math.cos(a)) / 2); ctx.sg.rotation.x = a; ctx.hg.rotation.x = a; }
        });
        const jIn = W.number({ width: 5 }), bIn = W.number({ width: 5 }), c = W.choice(['asamblarea este bună', 'jocul este prea mare', 'bătaia este prea mare', 'și jocul, și bătaia sunt prea mari']);
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => { mode = 'joc'; sl.value = 0; ctx.setupJoc(); } }, 'Palpator pe flanșă (joc)'), h('button', { type: 'button', onclick: () => { mode = 'bat'; sl.value = 0; ctx.setupBat(); } }, 'Palpator pe butuc (bătaie)')), sl,
          h('div', { class: 'q' }, 'Jocul de rotire (mm) ='), jIn, h('div', { class: 'q' }, 'Bătaia radială (mm) ='), bIn, h('div', { class: 'q' }, `Admis: joc ≤ ${fmt(d.jocAdm)} mm, bătaie ≤ ${fmt(d.batAdm)} mm. Concluzia:`), c);
        return { jIn, bIn, c, showSolution() { jIn.set(d.joc); bIn.set(d.bat); c.setValue([(d.joc > d.jocAdm ? 1 : 0) + (d.bat > d.batAdm ? 2 : 0)]); } };
      },
      check(ctx, api) {
        const d = ctx.data; const j = api.jIn.value(), b = api.bIn.value(), c = api.c.value()[0]; if (Number.isNaN(j) || Number.isNaN(b) || c == null) return { incomplete: true };
        const want = (d.joc > d.jocAdm ? 1 : 0) + (d.bat > d.batAdm ? 2 : 0);
        const good = (Math.abs(j - d.joc) <= 0.006) + (Math.abs(b - d.bat) <= 0.006) + (c === want);
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: [j, b, c] };
      },
      solution: (ctx) => { const d = ctx.data; return `joc = <b>${fmt(d.joc, 2)}</b>, bătaie = <b>${fmt(d.bat, 2)} mm</b>`; },
    },
    {
      id: 'avantaje', title: 'De ce caneluri?', points: 15,
      render(el) {
        const m = W.choice(['transmit momente mai mari decât o pană', 'permit deplasarea axială a butucului', 'centrează mai bine butucul', 'sunt mai ieftine decât o pană'], { multi: true });
        el.append(h('div', { class: 'q' }, 'Bifează avantajele asamblării canelate:'), m);
        return { m, showSolution() { m.setValue([0, 1, 2]); } };
      },
      check(ctx, api) {
        const v = api.m.value(); if (!v.length) return { incomplete: true };
        const good = [0, 1, 2, 3].filter((i) => v.includes(i) === (i < 3)).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => 'moment mare, deplasare axială, centrare bună (nu sunt mai ieftine)',
    },
  ],
});
