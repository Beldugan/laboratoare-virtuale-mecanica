// M I · LL27 · 05.05.2027 — Notarea tratamentului termic pe desen (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, sharpLathe } from '../core/geo.js';
import { Sheet } from '../core/drawing.js';

const NOTE = [
  { k: 'cem', t: 'Cementat 0,8…1,2 mm; călit 58…62 HRC', piesa: 'bolț articulație (suprafața dură, miezul tenace)' },
  { k: 'cif', t: 'Călit CIF 50…55 HRC', piesa: 'fusul unui arbore, pe porțiunea de sub garnitură (numai zona uzată)' },
  { k: 'imb', t: 'Îmbunătățit 28…32 HRC', piesa: 'arbore de transmisie întreg, solicitat la încovoiere și răsucire' },
  { k: 'rev', t: 'Călit 40…45 HRC', piesa: 'dalta de lăcătușerie – tăișul' },
];

function hrcDialTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#f7f5ee'; x.beginPath(); x.arc(256, 256, 250, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#111'; x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < 100; i++) {
    const a = -Math.PI / 2 + (i / 100) * Math.PI * 2; const L = i % 10 === 0 ? 30 : i % 5 === 0 ? 22 : 13;
    x.lineWidth = i % 10 === 0 ? 3.5 : 2; x.beginPath(); x.moveTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); x.lineTo(256 + Math.cos(a) * (236 - L), 256 + Math.sin(a) * (236 - L)); x.stroke();
    if (i % 10 === 0) { x.font = 'bold 34px Arial'; x.fillStyle = '#111'; x.fillText(String(i), 256 + Math.cos(a) * 178, 256 + Math.sin(a) * 178); }
  }
  x.font = 'bold 40px Arial'; x.fillStyle = '#b71c1c'; x.fillText('C', 256, 150);
  x.font = '24px Arial'; x.fillStyle = '#333'; x.fillText('ROCKWELL  HRC', 256, 345);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// aparatul Rockwell de banc: batiu în C, șurub cu masă, penetrator, cadran și manetă
function rockwell() {
  const g = new THREE.Group(); g.name = 'Durimetru Rockwell';
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x29435f, metalness: 0.2, roughness: 0.4, clearcoat: 0.6 });
  const base = new THREE.Mesh(chamferBox(260, 120, 360, 14), paint); base.position.set(0, 60, 0); g.add(base);
  const col = new THREE.Mesh(chamferBox(200, 420, 150, 20), paint); col.position.set(0, 330, -105); g.add(col);
  const head = new THREE.Mesh(chamferBox(220, 160, 300, 24), paint); head.position.set(0, 600, -30); g.add(head);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 140, 32), MAT.steelGround()); screw.position.set(0, 170, 60); g.add(screw);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(70, 9, 16, 64), MAT.steelBlack()); wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 150, 60); g.add(wheel);
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 140, 10), MAT.steelBlack()); sp.rotation.z = Math.PI / 2; sp.rotation.y = (i * Math.PI) / 4; sp.position.set(0, 150, 60); g.add(sp); }
  const anvil = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 18, 48), MAT.steelGround()); anvil.position.set(0, 249, 60); g.add(anvil);
  const ind = new THREE.Group(); ind.position.set(0, 520, 60); g.add(ind);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 40, 24), MAT.steelGround()); holder.position.y = -20; ind.add(holder);
  const cone = new THREE.Mesh(sharpLathe([[0, 0], [5, 8.7], [6, 14], [0, 14]]), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 0.6, thickness: 2 })); cone.position.y = -54; ind.add(cone);
  // cadranul
  const dial = new THREE.Group(); dial.position.set(0, 610, 121); g.add(dial);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(62, 5, 16, 64), MAT.steelGround()); dial.add(bez);
  const face = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: hrcDialTex(), roughness: 0.6 })); face.position.z = 0.5; dial.add(face);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(2, 54, 0.6), new THREE.MeshStandardMaterial({ color: 0x111111 })); needle.geometry.translate(0, 22, 0); needle.position.z = 1.5; dial.add(needle);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 2, 20), MAT.steelBlack()); hub.rotation.x = Math.PI / 2; hub.position.z = 2; dial.add(hub);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(61, 64), new THREE.MeshPhysicalMaterial({ transmission: 0.95, roughness: 0.02, transparent: true, opacity: 0.2 })); glass.position.z = 3; dial.add(glass);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 170, 16), MAT.steelGround()); lever.rotation.z = -1.1; lever.position.set(150, 560, 20); g.add(lever);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), MAT.plastic(0x111111, 0.3)); knob.position.set(225, 600, 20); g.add(knob);
  g.userData.setHRC = (v) => { needle.rotation.z = -(v / 100) * Math.PI * 2; };
  g.userData.setHRC(0);
  g.userData.anvilTop = 258; g.userData.dial = dial;
  return g;
}

runLab({
  id: 'm1-ll27-tratament',
  module: 'Modulul I – Desen tehnic',
  week: 'LL27',
  date: '05.05.2027',
  title: 'Notarea tratamentului termic pe desen',
  goal: 'Citești și scrii pe desen notarea tratamentului termic (zona, adâncimea, duritatea) și verifici duritatea unei piese cu durimetrul Rockwell.',
  paperTask: 'Înscrie pe schița arborelui din caiet zona călită CIF (linie groasă punct-linie, cotă de lungime, notă) și calculul durității medii.',
  teorie: `<p>Tratamentul termic se notează pe desen prin <b>note tehnice</b> (în câmpul desenului sau deasupra indicatorului) cu: tipul tratamentului, adâncimea stratului (dacă e cazul) și <b>duritatea</b> obținută – de obicei în unități Rockwell C (HRC), ca interval.</p>
<ul><li>tratamentul întregii piese: notă generală – „Îmbunătățit 28…32 HRC”;</li>
<li>tratament <b>local</b>: zona se marchează cu o <b>linie groasă punct-linie</b> trasată paralel cu conturul, la mică distanță de el, și se cotează poziția și lungimea zonei; nota se leagă cu o linie de indicație – „Călit CIF 50…55 HRC” (CIF – curenți de înaltă frecvență);</li>
<li>tratamente termochimice: „Cementat 0,8…1,2 mm; călit 58…62 HRC” – întâi adâncimea stratului, apoi duritatea.</li></ul>
<p><b>Verificarea durității (Rockwell C)</b>: un con de diamant de 120° pătrunde în piesă sub sarcină; aparatul afișează direct HRC. Se fac cel puțin 3 încercări în puncte diferite și se calculează media; piesa e conformă dacă media e în intervalul notat pe desen.</p>`,
  data(rng) {
    const zone = { x0: rng.pick([20, 25, 30]), L: rng.pick([30, 35, 40]) };
    const lo = rng.pick([48, 50, 52]), hi = lo + 5;
    const conf = rng.next() < 0.6;
    const mean = conf ? lo + rng.int(1, 4) : rng.pick([lo - 3, hi + 2]);
    const reads = [mean - 1, mean + 1, mean].map((v) => v + rng.pick([0, 0, 1, -1]) * 0);
    const m = (reads[0] + reads[1] + reads[2]) / 3;
    const pieces = rng.shuffle(NOTE).slice(0, 3);
    return { zone, lo, hi, reads, mean: m, conf: m >= lo && m <= hi, pieces };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const a = r.pick([52, 55, 58]);
    const vals = [a, a + 2, a - 1];
    return [
      { id: 'med', text: `Trei încercări Rockwell au dat ${vals.join(', ')} HRC. Cât este media (o zecimală)?`, u: 'HRC', ans: Math.round((vals[0] + vals[1] + vals[2]) / 3 * 10) / 10, tol: 0.06 },
      { id: 'cem', text: 'Nota „Cementat 0,8…1,2 mm” – care este adâncimea maximă a stratului cementat?', u: 'mm', ans: 1.2, tol: 0.001 },
    ];
  },
  varianta: (ctx) => `Zona călită: de la ${ctx.data.zone.x0} mm, lungime ${ctx.data.zone.L} mm, ${ctx.data.lo}…${ctx.data.hi} HRC.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [250, 560, 900], target: [0, 300, 0], maxDist: 2400, bench: 'lab' });
    const rw = rockwell(); st.add(rw); ctx.rw = rw;
    // piesa de încercat: rondelă tăiată din fusul călit, pe nicovală
    const p = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 14, 48), [new THREE.MeshPhysicalMaterial({ color: 0x6b5e52, metalness: 0.9, roughness: 0.5 }), MAT.steelGround(), MAT.steelGround()]);
    p.position.set(0, rw.userData.anvilTop + 7, 60); st.add(p);
    ctx.dots = [];
    // arborele cu zona călită CIF (nuanță de revenire)
    const shaft = new THREE.Group(); shaft.position.set(-330, 30, 160); st.add(shaft);
    const L = 160, r = 15;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 64), MAT.steelTurned()); body.rotation.z = Math.PI / 2; shaft.add(body);
    const zoneMat = new THREE.MeshPhysicalMaterial({ color: 0x8d7a64, metalness: 1, roughness: 0.38, iridescence: 0.25, iridescenceThicknessRange: [250, 450] });
    const zm = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, d.zone.L, 64, 1, true), zoneMat); zm.rotation.z = Math.PI / 2; zm.position.x = -L / 2 + d.zone.x0 + d.zone.L / 2; shaft.add(zm);
    st.label(shaft, 'arbore cu zonă călită CIF', { offset: [0, 30, 0] });
    ctx.test = (i) => {
      const v = d.reads[i];
      const a = (i / 3) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.9, 16), MAT.steelBlack()); dot.rotation.x = -Math.PI / 2; dot.position.set(Math.cos(a) * 10, rw.userData.anvilTop + 14.05, 60 + Math.sin(a) * 10);
      st.add(dot);
      rw.userData.setHRC(v);
      st.view([30, 640, 360], [0, 610, 121]);
    };
  },

  steps: [
    {
      id: 'citire', title: 'Citește notarea de pe desen', points: 25,
      render(el, ctx) {
        const d = ctx.data;
        const s = new Sheet({ w: 170, h: 60, scale: 3, textSize: 4.2 });
        const y0 = 20, R = 10, L = 120, x0 = 15;
        s.poly([[x0, y0], [x0 + L, y0], [x0 + L, y0 + 2 * R], [x0, y0 + 2 * R]]);
        s.line(x0 - 6, y0 + R, x0 + L + 6, y0 + R, 'axis');
        const z0 = x0 + d.zone.x0 * 0.75, z1 = z0 + d.zone.L * 0.75;
        s.line(z0, y0 + 2 * R + 1.6, z1, y0 + 2 * R + 1.6, 'thick', { 'stroke-dasharray': '10 2 1.5 2' });
        s.dim(x0, y0, z0, y0, -8, String(d.zone.x0));
        s.dim(z0, y0 + 2 * R + 1.6, z1, y0 + 2 * R + 1.6, 7, String(d.zone.L));
        s.line((z0 + z1) / 2, y0 + 2 * R + 1.6, (z0 + z1) / 2 + 14, y0 + 2 * R + 16, 'thin'); s.line((z0 + z1) / 2 + 14, y0 + 2 * R + 16, (z0 + z1) / 2 + 66, y0 + 2 * R + 16, 'thin');
        s.text((z0 + z1) / 2 + 40, y0 + 2 * R + 17.5, `Călit CIF ${d.lo}…${d.hi} HRC`, { size: 4, italic: false });
        s.mount(el);
        const q1 = W.choice(['călire cu curenți de înaltă frecvență, local', 'îmbunătățire a întregii piese', 'cementare']);
        const a = W.number({ width: 4 }), b = W.number({ width: 4 }), lo = W.number({ width: 4 }), hi = W.number({ width: 4 });
        const q2 = W.choice(['zona tratată (linie groasă punct-linie)', 'axa de simetrie', 'o muchie ascunsă']);
        el.append(h('div', { class: 'q' }, '1. Ce tratament se cere?'), q1, h('div', { class: 'q' }, '2. Zona începe la (mm de capăt) și are lungimea:'), h('div', {}, a, ' ', b),
          h('div', { class: 'q' }, '3. Duritatea cerută (HRC): de la … până la …'), h('div', {}, lo, ' ', hi), h('div', { class: 'q' }, '4. Ce arată linia groasă punct-linie de lângă contur?'), q2);
        ctx.stage.view([-330, 160, 340], [-330, 30, 160]);
        return { q1, a, b, lo, hi, q2, showSolution() { q1.setValue([0]); q2.setValue([0]); a.set(d.zone.x0); b.set(d.zone.L); lo.set(d.lo); hi.set(d.hi); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = [api.a.value(), api.b.value(), api.lo.value(), api.hi.value()]; const c = [api.q1.value()[0], api.q2.value()[0]];
        if (v.some(Number.isNaN) || c.some((x) => x == null)) return { incomplete: true };
        const good = (c[0] === 0) + (c[1] === 0) + (v[0] === d.zone.x0) + (v[1] === d.zone.L) + (v[2] === d.lo) + (v[3] === d.hi);
        return { ok: good === 6, frac: good / 6, msg: `${good} din 6.`, record: { v, c } };
      },
      solution: (ctx) => { const d = ctx.data; return `Călire CIF locală · zona de la ${d.zone.x0} mm, lungime ${d.zone.L} mm · ${d.lo}…${d.hi} HRC · linia punct-linie groasă = zona tratată.`; },
    },
    {
      id: 'note', title: 'Alege nota potrivită pentru fiecare piesă', points: 25,
      render(el, ctx) {
        const rows = ctx.data.pieces.map((p) => ({ p, sel: W.select(NOTE.map((n) => n.t)) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, r.p.piesa), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(NOTE.indexOf(r.p))); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => NOTE[v[i]] === r.p).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.pieces.map((p) => `${p.piesa} → <b>${p.t}</b>`).join('<br>'),
    },
    {
      id: 'duritate', title: 'Verifică duritatea cu durimetrul Rockwell', points: 50,
      intro: 'Fă trei încercări în puncte diferite ale probei (butoanele 1, 2, 3) și citește pe cadran duritatea HRC (scala C, o diviziune = 1 HRC). Calculează media și decide.',
      render(el, ctx) {
        const d = ctx.data;
        const ins = d.reads.map(() => W.number({ width: 4, unit: 'HRC' }));
        const btns = d.reads.map((_, i) => h('button', { type: 'button', onclick: () => ctx.test(i) }, `Încercarea ${i + 1}`));
        const m = W.number({ width: 5, unit: 'HRC' });
        const c = W.choice(['piesa este conformă', 'piesa NU este conformă']);
        el.append(h('div', { class: 'chips' }, btns), h('table', { class: 'tabel grid' }, h('tr', {}, ins.map((x, i) => h('td', {}, `${i + 1}: `, x)))),
          h('div', { class: 'q' }, 'Media ='), m, h('div', { class: 'q' }, `Cerința de pe desen: ${d.lo}…${d.hi} HRC. Concluzia:`), c);
        ctx.stage.view([320, 560, 1050], [0, 340, 0]);
        return { ins, m, c, showSolution() { ins.forEach((x, i) => x.set(d.reads[i])); m.set(+d.mean.toFixed(1)); c.setValue([d.conf ? 0 : 1]); } };
      },
      check(ctx, api) {
        const d = ctx.data; const v = api.ins.map((x) => x.value()); const m = api.m.value(); const c = api.c.value()[0];
        if (v.some(Number.isNaN) || Number.isNaN(m) || c == null) return { incomplete: true };
        // media se acceptă și calculată corect din citirile proprii ale elevului (eroarea de citire nu se depunctează de două ori)
        const mProp = v.reduce((s, x) => s + x, 0) / v.length;
        const okM = Math.abs(m - d.mean) <= 0.5 || Math.abs(m - mProp) <= 0.15;
        const confProp = m >= d.lo && m <= d.hi;
        const good = v.filter((x, i) => Math.abs(x - d.reads[i]) <= 0.5).length + okM + (c === (d.conf ? 0 : 1) || (okM && c === (confProp ? 0 : 1)));
        return { ok: good === 5, frac: good / 5, msg: `${good} din 5.`, record: { v, m, c } };
      },
      solution: (ctx) => { const d = ctx.data; return `${d.reads.join(' · ')} HRC → media <b>${fmt(d.mean, 1)}</b> → <b>${d.conf ? 'conformă' : 'neconformă'}</b>`; },
    },
  ],
});
