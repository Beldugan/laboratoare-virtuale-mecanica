// M I · LL22-23 · 31.03.2027 — Rugozitatea suprafețelor: parametri, simboluri, înscrierea pe desen (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { Sheet } from '../core/drawing.js';
import { plateTex } from '../models/machines.js';

const RA = [0.4, 0.8, 1.6, 3.2, 6.3, 12.5];
const SERIE = [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.3, 12.5, 25, 50];
const SIMB = ['√ simbol de bază (orice procedeu)', '√ cu bară – cu îndepărtare de material (așchiere)', '√ cu cerc – fără îndepărtare de material'];

// textura unei suprafețe strunjite: striuri (pasul avansului) – bump + rugozitate
function finishMaterial(ra, depth = 46) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const P = 8; // px pe un pas al avansului
  for (let y = 0; y < 512; y++) {
    const ph = (y % P) / P;
    const v = 0.5 + 0.45 * Math.cos(ph * Math.PI * 2) + (Math.random() - 0.5) * 0.06;
    const g = Math.max(0, Math.min(255, Math.round(v * 255)));
    x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(0, y, 256, 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const feed = { 0.4: 0.04, 0.8: 0.06, 1.6: 0.1, 3.2: 0.16, 6.3: 0.25, 12.5: 0.4 }[ra] ?? 0.1; // mm/rot
  t.repeat.set(1, depth / (feed * 512 / P));
  return new THREE.MeshPhysicalMaterial({ color: 0xd2d5d8, metalness: 1, roughness: 0.06 + 0.42 * Math.min(1, ra / 12.5) ** 0.7, bumpMap: t, bumpScale: 0.15 + ra * 0.09, anisotropy: 0.8 });
}

function sample(ra, w = 50, d = 26, t = 8) {
  const mats = [MAT.steelSatin(), MAT.steelSatin(), finishMaterial(ra, d), MAT.steelSatin(), MAT.steelSatin(), MAT.steelSatin()];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), mats);
  m.position.y = t / 2;
  const g = new THREE.Group(); g.add(m); return g;
}

function drawSymbol(s, x, y, kind, ra, size = 5) {
  // simbolul: două linii la 60°, latura scurtă stânga
  const a = [x - size * 0.6, y + size], b = [x, y], c = [x + size * 1.2, y + size * 2];
  s.line(a[0], a[1], b[0], b[1], 'thin'); s.line(b[0], b[1], c[0], c[1], 'thin');
  if (kind === 1) s.line(a[0], a[1], x + size * 0.6, y + size, 'thin');
  if (kind === 2) s.circle(x, y + size * 0.62, size * 0.38, 'thin');
  if (ra != null) { s.line(c[0], c[1], c[0] + size * 2.4, c[1], 'thin'); s.text(c[0] + size * 1.2, c[1] + 1, `Ra ${fmt(ra)}`, { size: 3.6, italic: false }); }
}

runLab({
  id: 'm1-ll22-23-rugozitate',
  module: 'Modulul I – Desen tehnic',
  week: 'LL22-23',
  date: '31.03.2027',
  title: 'Rugozitatea suprafețelor și înscrierea ei pe desen',
  goal: 'Compari probe prelucrate cu etaloanele de rugozitate, citești simbolurile de rugozitate și le înscrii pe desenul unei piese după rolul fiecărei suprafețe.',
  paperTask: 'Desenează în caiet cele trei simboluri de bază și înscrie rugozitatea pe schița bucșei din fișă, inclusiv indicația generală.',
  teorie: `<p><b>Rugozitatea</b> = ansamblul neregularităților fine ale suprafeței (urmele sculei). Se măsoară cu rugozimetrul sau se apreciază prin comparare cu <b>etaloane de rugozitate</b> (vizual și la pipăit cu unghia).</p>
<p>Parametrul folosit cel mai des este <b>Ra</b> – abaterea medie aritmetică a profilului, în µm. Valori preferate: ${SERIE.map((v) => fmt(v)).join('; ')} µm.</p>
<table class="tabel"><tr><th>Simbol</th><th>Semnificație</th></tr>
<tr><td>√ simplu</td><td>suprafață obținută prin orice procedeu</td></tr>
<tr><td>√ cu bară</td><td>obligatoriu cu îndepărtare de material (strunjire, frezare, rectificare)</td></tr>
<tr><td>√ cu cerc</td><td>fără îndepărtare de material (turnare, laminare, forjare) sau suprafața rămâne ca la semifabricat</td></tr></table>
<p><b>Înscrierea pe desen</b>: simbolul se așază pe linia de contur, pe linia ajutătoare sau pe o linie de indicație, cu vârful pe suprafață, citibil de jos sau din dreapta. Valoarea Ra se scrie deasupra liniei orizontale a simbolului. Rugozitatea care se repetă pe majoritatea suprafețelor se dă ca <b>indicație generală</b> lângă indicator: Ra 12,5 (√) – simbolul în paranteză înseamnă „celelalte suprafețe”.</p>
<p><b>Valori uzuale după rol</b>: suprafețe de montaj (fusuri, alezaje pentru rulmenți) Ra 1,6…3,2; suprafețe de așezare (umeri, fețe de contact) Ra 3,2…6,3; suprafețe libere Ra 12,5. Cu cât Ra e mai mic, cu atât prelucrarea e mai scumpă.</p>`,
  data(rng) {
    const samples = rng.shuffle(RA).slice(0, 3);
    const roles = rng.shuffle([
      { s: 'alezajul Ø32 în care intră rulmentul', role: 'montaj', ok: [1.6, 3.2], sym: 1, p: [92, 48] },
      { s: 'umărul interior pe care se sprijină rulmentul', role: 'așezare', ok: [3.2, 6.3], sym: 1, p: [70, 45] },
      { s: 'diametrul exterior Ø60, care rămâne liber', role: 'liberă', ok: [12.5], sym: 1, p: [60, 60] },
      { s: 'fața frontală din stânga, turnată, neprelucrată', role: 'brută', ok: [12.5, 25, 50], sym: 2, p: [20, 50] },
    ]).slice(0, 3);
    return { samples, roles };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const i = r.int(2, SERIE.length - 3);
    return [
      { id: 'next', text: `În seria preferată, ce valoare Ra urmează după ${fmt(SERIE[i])} µm?`, u: 'µm', ans: SERIE[i + 1], tol: 0.001 },
      { id: 'ratio', text: `De câte ori este mai mare Ra ${fmt(SERIE[i + 2])} decât Ra ${fmt(SERIE[i])}? (aproximativ, număr întreg)`, u: '', ans: Math.round(SERIE[i + 2] / SERIE[i]), tol: 0 },
    ];
  },
  varianta: (ctx) => `Probe necunoscute: ${ctx.data.samples.length}; suprafețe de cotat: ${ctx.data.roles.map((r) => r.role).join(', ')}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 260, 260], target: [0, 0, 20], bench: 'lab' });
    // trusa cu etaloane
    const caseB = new THREE.Mesh(chamferBox(400, 14, 120, 4), MAT.plastic(0x1d2733, 0.5)); caseB.position.y = 7; st.add(caseB);
    const lid = new THREE.Mesh(new THREE.PlaneGeometry(390, 40), new THREE.MeshStandardMaterial({ map: plateTex(['ETALOANE DE RUGOZITATE · STRUNJIRE · Ra (µm)'], { w: 1024, h: 110, bg: '#1d2733', fg: '#e8e8e8' }), roughness: 0.5 }));
    lid.rotation.x = -Math.PI / 2; lid.position.set(0, 14.1, -38); st.add(lid);
    RA.forEach((ra, i) => {
      const s = sample(ra, 52, 46, 4); s.position.set(-162 + i * 65, 14, 16); st.add(s);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(50, 14), new THREE.MeshStandardMaterial({ map: plateTex([fmt(ra)], { w: 256, h: 80, bg: '#1d2733', fg: '#ffffff' }), roughness: 0.5 }));
      tag.rotation.x = -Math.PI / 2; tag.position.set(-162 + i * 65, 14.1, 50); st.add(tag);
    });
    ctx.unknown = d.samples.map((ra, i) => {
      const s = sample(ra, 60, 30, 10); s.position.set(-100 + i * 100, 0, 150); st.add(s);
      st.label(s, `Proba ${String.fromCharCode(65 + i)}`, { offset: [0, 16, 0], cls: 'acc' });
      return s;
    });
    ctx.compare = (i) => {
      ctx.unknown.forEach((u, j) => u.position.set(-100 + j * 100, 0, 150));
      const u = ctx.unknown[i]; u.position.set(0, 14, 80);
      st.view([0, 90, 170], [0, 14, 50]);
    };
  },

  steps: [
    {
      id: 'comparare', title: 'Compară probele cu etaloanele', points: 35,
      intro: 'Apasă „Compară”: proba se așază lângă etaloane. Rotește scena ca lumina să cadă pe striuri – urmele mai rare și mai adânci înseamnă Ra mai mare.',
      render(el, ctx) {
        const rows = ctx.data.samples.map((ra, i) => ({ ra, i, sel: W.select(RA.map((v) => `Ra ${fmt(v)}`)) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Proba'), h('th', {}, ''), h('th', {}, 'Rugozitatea')),
          rows.map((r) => h('tr', {}, h('td', {}, String.fromCharCode(65 + r.i)), h('td', {}, h('button', { type: 'button', onclick: () => ctx.compare(r.i) }, 'Compară')), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(RA.indexOf(r.ra))); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        let pts = 0;
        api.rows.forEach((r, i) => { const dIdx = Math.abs(v[i] - RA.indexOf(r.ra)); pts += dIdx === 0 ? 1 : dIdx === 1 ? 0.5 : 0; });
        return { ok: pts === v.length, frac: pts / v.length, msg: `Punctaj ${fmt(pts)} din ${v.length} (o clasă alăturată primește jumătate).`, record: v };
      },
      solution: (ctx) => ctx.data.samples.map((ra, i) => `${String.fromCharCode(65 + i)}: <b>Ra ${fmt(ra)}</b>`).join(' · '),
    },
    {
      id: 'simboluri', title: 'Citește simbolurile', points: 20,
      render(el, ctx) {
        const s = new Sheet({ w: 120, h: 30, scale: 3.4, textSize: 5 });
        drawSymbol(s, 12, 8, 0, null, 6); drawSymbol(s, 52, 8, 1, 3.2, 6); drawSymbol(s, 92, 8, 2, null, 6);
        s.text(10, 2, '1', { size: 4, italic: false }); s.text(50, 2, '2', { size: 4, italic: false }); s.text(90, 2, '3', { size: 4, italic: false });
        s.mount(el);
        const sels = [0, 1, 2].map(() => W.select(SIMB));
        const q = W.choice(['Ra ≤ 3,2 µm, cu îndepărtare de material', 'Ra = 3,2 mm, orice procedeu', 'Ra ≥ 3,2 µm, fără așchiere']);
        el.append(h('table', { class: 'tabel grid' }, [0, 1, 2].map((i) => h('tr', {}, h('td', {}, `${i + 1}`), h('td', {}, sels[i])))), h('div', { class: 'q' }, 'Ce cere simbolul 2?'), q);
        return { sels, q, showSolution() { sels.forEach((s, i) => s.set(i)); q.setValue([0]); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx()); const q = api.q.value()[0]; if (v.some((x) => x < 0) || q == null) return { incomplete: true };
        const good = v.filter((x, i) => x === i).length + (q === 0);
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => '1 – simbol de bază · 2 – cu îndepărtare de material, Ra max 3,2 µm · 3 – fără îndepărtare de material.',
    },
    {
      id: 'inscriere', title: 'Înscrie rugozitatea pe desenul bucșei', points: 45,
      intro: 'Alege pentru fiecare suprafață valoarea Ra și simbolul, după rolul ei. Apoi alege indicația generală.',
      render(el, ctx) {
        const d = ctx.data;
        const s = new Sheet({ w: 140, h: 70, scale: 3.2, textSize: 4.5 });
        const pts = [[20, 15], [70, 15], [70, 55], [20, 55]];
        const top = [[20, 42], [70, 42], [70, 48], [110, 48], [110, 60], [20, 60]];
        const bot = [[20, 28], [70, 28], [70, 22], [110, 22], [110, 10], [20, 10]];
        s.poly(top); s.poly(bot); s.hatch(top, 3); s.hatch(bot, 3);
        s.line(10, 35, 120, 35, 'axis');
        d.roles.forEach((r, i) => s.badge(r.p[0], r.p[1], String.fromCharCode(97 + i)));
        s.mount(el);
        const rows = d.roles.map((r, i) => ({ r, i, ra: W.select(SERIE.slice(4).map((v) => `Ra ${fmt(v)}`)), sy: W.select(SIMB.map((x) => x.split(' – ')[0].replace('√ ', '√ '))) }));
        const gen = W.choice(['Ra 12,5 (√) – pentru celelalte suprafețe', 'Ra 0,4 pe toate suprafețele', 'nu e nevoie de indicație generală']);
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, ''), h('th', {}, 'Suprafața'), h('th', {}, 'Ra'), h('th', {}, 'Simbol')),
          rows.map((x) => h('tr', {}, h('td', {}, String.fromCharCode(97 + x.i)), h('td', {}, x.r.s), h('td', {}, x.ra), h('td', {}, x.sy)))),
          h('div', { class: 'q' }, 'Indicația generală lângă indicator:'), gen);
        return { rows, gen, showSolution() { rows.forEach((x) => { x.ra.set(SERIE.slice(4).indexOf(x.r.ok[x.r.ok.length - 1])); x.sy.set(x.r.sym); }); gen.setValue([0]); } };
      },
      check(ctx, api) {
        const g = api.gen.value()[0]; let good = 0;
        for (const x of api.rows) {
          const a = x.ra.valueIdx(), b = x.sy.valueIdx(); if (a < 0 || b < 0 || g == null) return { incomplete: true };
          if (x.r.ok.includes(SERIE.slice(4)[a])) good++;
          if (b === x.r.sym) good++;
        }
        good += g === 0;
        const n = api.rows.length * 2 + 1;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.roles.map((r, i) => `${String.fromCharCode(97 + i)}) ${r.role}: Ra ${r.ok.map((v) => fmt(v)).join(' sau ')}, ${SIMB[r.sym].split(' – ')[0]}`).join('<br>') + '<br>Indicația generală: Ra 12,5 (√).',
    },
  ],
});
