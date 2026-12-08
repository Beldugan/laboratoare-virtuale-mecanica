// M IV · IP · 01.02.2027 — Strângerea cu cheia dinamometrică, în ordinea corectă, a unui capac cu 4 (6) șuruburi
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, knurledCylinder } from '../core/geo.js';
import { hexBolt, KEY } from '../models/threads.js';

const MOM = { 6: 10, 8: 25, 10: 49, 12: 85 }; // N·m, clasa 8.8, filet uns ușor
const TREPTE = [0.3, 0.7, 1];

// cheia dinamometrică cu clichet: corp cu scală în N·m (fereastră), mâner care se înșurubează
function torqueWrench() {
  const g = new THREE.Group(); g.name = 'Cheie dinamometrică 20–100 N·m';
  const head = new THREE.Mesh(chamferBox(34, 14, 26, 4), MAT.steelSatin()); head.position.x = 0; g.add(head);
  const sq = new THREE.Mesh(new THREE.BoxGeometry(12.7, 14, 12.7), MAT.steelGround()); sq.position.set(0, -12, 0); g.add(sq);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 8, 16), MAT.steelBlack()); lever.rotation.x = Math.PI / 2; lever.position.set(-4, 9, 0); g.add(lever);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 260, 32), MAT.steelSatin()); tube.rotation.z = Math.PI / 2; tube.position.x = 150; g.add(tube);
  // scala (20…100 N·m, din 1 în 1) pe o bandă plană, deasupra tubului
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#e9e9e4'; x.fillRect(0, 0, 2048, 128); x.fillStyle = '#111'; x.font = 'bold 40px Arial'; x.textAlign = 'center';
  const px = (v) => 60 + (v - 20) * (1920 / 80);
  for (let v = 20; v <= 100; v++) { const L = v % 10 === 0 ? 60 : v % 5 === 0 ? 42 : 26; x.fillRect(px(v) - 2, 128 - L, 4, L); if (v % 10 === 0) x.fillText(String(v), px(v), 48); }
  x.font = '26px Arial'; x.textAlign = 'left'; x.fillText('N·m', 6, 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const scaleLen = 160;
  const band = new THREE.Mesh(new THREE.PlaneGeometry(scaleLen, 10), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); band.rotation.x = -Math.PI / 2; band.position.set(110, 11.2, 0); g.add(band);
  // mânerul (manșon) care glisează: muchia lui arată valoarea reglată
  const handle = new THREE.Group(); g.add(handle);
  const grip = new THREE.Mesh(knurledCylinder(14, 120, { pitch: 2.2, depth: 0.6 }), MAT.rubber(0x1c1c1c)); grip.rotation.z = Math.PI / 2; grip.position.x = 60; handle.add(grip);
  const edge = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 3, 40), MAT.plastic(0xc62828, 0.4)); edge.rotation.z = Math.PI / 2; edge.position.x = 0; handle.add(edge);
  const lock = new THREE.Mesh(knurledCylinder(10, 16, { pitch: 1 }), MAT.steelTurned()); lock.rotation.z = Math.PI / 2; lock.position.x = 130; handle.add(lock);
  const xOf = (v) => 110 - scaleLen / 2 + ((px(v)) / 2048) * scaleLen;
  g.userData.set = (v) => { handle.position.x = xOf(v) - 1.5 + 1.5; };
  g.userData.xOf = xOf;
  g.userData.set(20);
  return g;
}

runLab({
  id: 'm4-05-cheie-dinamometrica',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '01.02.2027',
  title: 'Strângerea cu cheia dinamometrică, în ordinea corectă',
  goal: 'Alegi momentul de strângere, reglezi cheia dinamometrică, strângi în trepte și în cruce șuruburile unui capac.',
  paperTask: 'În atelier: strângi capacul cu 4 (6) șuruburi cu cheia dinamometrică, în trei trepte și în ordinea „în cruce”; notezi momentele în fișă.',
  teorie: `<p>Momentul de strângere determină forța din șurub. Prea mic → asamblarea se slăbește, capacul nu etanșează; prea mare → filetul se smulge sau șurubul se rupe. Momentul se ia din tabel, după diametru și clasa de rezistență (ex. 8.8):</p>
<table class="tabel"><tr><th>Filet</th>${Object.keys(MOM).map((d) => `<th>M${d}</th>`).join('')}</tr><tr><td>M (N·m), 8.8</td>${Object.values(MOM).map((m) => `<td>${m}</td>`).join('')}</tr></table>
<p><b>Cheia dinamometrică cu clichet</b>: se reglează rotind mânerul până când muchia lui ajunge în dreptul valorii de pe scală; la atingerea momentului se aude și se simte un „clic” – atunci te oprești. Se trage de mijlocul mânerului, perpendicular pe cheie, lin. După folosire se readuce la valoarea minimă (arcul nu rămâne tensionat).</p>
<p><b>Ordinea „în cruce” (în stea)</b>: șuruburile se strâng alternativ, de o parte și de alta a capacului, ca acesta să se așeze uniform (fără să se strâmbe și fără scăpări de etanșare). Strângerea se face în <b>trepte</b>: întâi cu mâna, apoi ~30%, ~70% și 100% din moment.</p>`,
  data(rng) {
    const n = rng.pick([4, 6]);
    const d = rng.pick([8, 10, 12]);
    return { n, d, M: MOM[d] };
  },
  intrebari(ctx) {
    const r = ctx.rng; const d = r.pick([8, 10, 12]);
    return [
      { id: 'tr', text: `Pentru M${d} (8.8) momentul final este ${MOM[d]} N·m. Cât este treapta a doua (70%), rotunjit la întreg?`, u: 'N·m', ans: Math.round(0.7 * MOM[d]), tol: 0 },
      { id: 'F', text: `O cheie dinamometrică cu brațul de 0,4 m: ce forță (N) trebuie aplicată pe mâner pentru ${MOM[d]} N·m? (M = F · l, rotunjit la întreg)`, u: 'N', ans: Math.round(MOM[d] / 0.4), tol: 1 },
    ];
  },
  varianta: (ctx) => `Capac cu ${ctx.data.n} șuruburi M${ctx.data.d} (clasa 8.8).`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 300, 260], target: [0, 40, 0], bench: 'lab', minDist: 30 });
    // carcasa și capacul
    const body = new THREE.Mesh(new THREE.CylinderGeometry(105, 110, 60, 64), MAT.castIronPainted(0x3b4a58)); body.position.y = 30; st.add(body);
    const cover = new THREE.Mesh(new THREE.CylinderGeometry(100, 100, 14, 64), MAT.castIronPainted(0x56708a)); cover.position.y = 67; st.add(cover);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(40, 45, 20, 48), MAT.castIronPainted(0x56708a)); boss.position.y = 84; st.add(boss);
    const gasket = new THREE.Mesh(new THREE.CylinderGeometry(100.5, 100.5, 1.2, 64), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.9 })); gasket.position.y = 60.4; st.add(gasket);
    const Rb = 78;
    ctx.bolts = Array.from({ length: d.n }, (_, i) => {
      const a = Math.PI / 2 + (i / d.n) * Math.PI * 2;
      const b = hexBolt(d.d, 30, { partial: false }); b.position.set(Math.cos(a) * Rb, 74, -Math.sin(a) * Rb); st.add(b);
      const lbl = new THREE.Object3D(); lbl.position.set(Math.cos(a) * (Rb + 18), 80, -Math.sin(a) * (Rb + 18)); st.add(lbl); st.label(lbl, String.fromCharCode(65 + i), { cls: 'acc' });
      return b;
    });
    ctx.tw = torqueWrench(); ctx.tw.position.set(-60, 8, 170); st.add(ctx.tw);
    ctx.lookScale = () => { const x = ctx.tw.position.x + ctx.tw.userData.xOf(ctx.curM || 20); st.view([x, 70, 170 + 18], [x, 12, 170]); };
    ctx.mark = (i, k) => { const b = ctx.bolts[i]; b.children[0].material = k ? new THREE.MeshPhysicalMaterial({ color: 0x4caf50, metalness: 0.6, roughness: 0.35 }) : MAT.steelSatin(); };
  },

  steps: [
    {
      id: 'moment', title: 'Momentul de strângere și treptele', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const M = W.number({ unit: 'N·m', width: 5 }), t1 = W.number({ unit: 'N·m', width: 5 }), t2 = W.number({ unit: 'N·m', width: 5 });
        el.append(W.note(`Capacul are ${d.n} șuruburi <b>M${d.d}</b>, clasa 8.8. Momentele sunt în fila Teorie.`),
          h('div', { class: 'q' }, 'Momentul final ='), M, h('div', { class: 'q' }, 'Treapta 1 (30%, rotunjit) ='), t1, h('div', { class: 'q' }, 'Treapta 2 (70%, rotunjit) ='), t2);
        return { M, t1, t2, showSolution() { M.set(d.M); t1.set(Math.round(0.3 * d.M)); t2.set(Math.round(0.7 * d.M)); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = [api.M.value(), api.t1.value(), api.t2.value()]; if (v.some(Number.isNaN)) return { incomplete: true };
        const good = (v[0] === d.M) + (Math.abs(v[1] - Math.round(0.3 * d.M)) <= 1) + (Math.abs(v[2] - Math.round(0.7 * d.M)) <= 1);
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: v };
      },
      solution: (ctx) => { const M = ctx.data.M; return `M = <b>${M} N·m</b>; trepte ≈ ${Math.round(0.3 * M)} / ${Math.round(0.7 * M)} / ${M} N·m`; },
    },
    {
      id: 'reglare', title: 'Reglează cheia dinamometrică', points: 25,
      intro: 'Mișcă glisorul (rotești mânerul) până când muchia roșie a mânerului ajunge exact în dreptul momentului final. Apasă „Privește scala” ca să citești.',
      render(el, ctx) {
        const sl = h('input', { type: 'range', min: 20, max: 100, step: 1, value: 20, style: 'width:100%' });
        let atins = false;
        sl.addEventListener('input', () => { atins = true; ctx.curM = +sl.value; ctx.tw.userData.set(+sl.value); });
        el.append(sl, h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.lookScale() }, 'Privește scala')));
        ctx.curM = 20; ctx.lookScale();
        return { sl, get atins() { return atins; }, showSolution() { sl.value = ctx.data.M; sl.dispatchEvent(new Event('input')); } };
      },
      check(ctx, api) {
        if (!api.atins) return { incomplete: true, msg: 'Mișcă glisorul ca să reglezi cheia.' };
        const v = +api.sl.value; const ok = Math.abs(v - ctx.data.M) <= 1; // o diviziune a scalei
        return { ok, frac: ok ? 1 : Math.abs(v - ctx.data.M) <= 3 ? 0.5 : 0, msg: ok ? 'Cheia este reglată corect.' : `Cheia e reglată la ${v} N·m.`, record: v };
      },
      solution: (ctx) => `Muchia mânerului în dreptul valorii <b>${ctx.data.M} N·m</b>.`,
    },
    {
      id: 'ordine', title: 'Ordinea de strângere „în cruce”', points: 35,
      intro: 'Apasă șuruburile (literele) în ordinea în care le strângi la o treaptă. Poți începe cu oricare.',
      render(el, ctx) {
        const d = ctx.data; const seq = [];
        const out = h('div', { class: 'note' }, 'Ordinea: –');
        const btns = ctx.bolts.map((_, i) => h('button', { type: 'button', onclick: () => { if (seq.includes(i)) return; seq.push(i); ctx.mark(i, true); out.textContent = 'Ordinea: ' + seq.map((k) => String.fromCharCode(65 + k)).join(' → '); } }, String.fromCharCode(65 + i)));
        const reset = h('button', { type: 'button', onclick: () => { seq.length = 0; ctx.bolts.forEach((_, i) => ctx.mark(i, false)); out.textContent = 'Ordinea: –'; } }, 'Șterge');
        el.append(h('div', { class: 'chips' }, btns, reset), out);
        ctx.stage.view([0, 300, 160], [0, 60, 0]);
        return { seq, showSolution() { reset.click(); const n = d.n, h2 = n / 2; const o = []; for (let k = 0; k < h2; k++) o.push(k, k + h2); o.forEach((i) => btns[i].click()); } };
      },
      check(ctx, api) {
        const n = ctx.data.n, s = api.seq; if (s.length < n) return { incomplete: true };
        const h2 = n / 2;
        // în cruce: fiecare pereche (1-2, 3-4, …) e diametral opusă, iar perechile succesive sunt vecine
        let ok = true;
        for (let k = 0; k < n; k += 2) if ((s[k + 1] - s[k] + n) % n !== h2) ok = false;
        const dir = (s[2] - s[0] + n) % n; if (!(dir === 1 || dir === n - 1)) ok = false;
        for (let k = 2; k < n; k += 2) if ((s[k] - s[k - 2] + n) % n !== dir) ok = false;
        return { ok, frac: ok ? 1 : 0.3, msg: ok ? 'Ordine corectă: capacul se așază uniform.' : 'Nu este ordinea în cruce: după fiecare șurub urmează cel diametral opus.', record: s };
      },
      solution: (ctx) => { const n = ctx.data.n, h2 = n / 2; const o = []; for (let k = 0; k < h2; k++) o.push(k, k + h2); return 'De exemplu: ' + o.map((i) => String.fromCharCode(65 + i)).join(' → '); },
    },
    {
      id: 'folosire', title: 'Folosirea corectă a cheii', points: 15,
      render(el) {
        const q1 = W.choice(['te oprești imediat la „clic”', 'mai strângi puțin după „clic”, ca să fii sigur']);
        const q2 = W.choice(['se readuce la valoarea minimă a scalei', 'se lasă reglată la ultima valoare']);
        el.append(h('div', { class: 'q' }, '1. Când cheia face „clic”:'), q1, h('div', { class: 'q' }, '2. După folosire, cheia:'), q2);
        return { q1, q2, showSolution() { q1.setValue([0]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'te oprești la „clic” · se readuce la minim',
    },
  ],
});
