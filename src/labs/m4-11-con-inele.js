// M IV · IP · 12.04 și 19.04.2027 — Asamblări prin frecare: capăt conic cu tuș, inele tronconice, brățări
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, knurledCylinder } from '../core/geo.js';

const CONTACT = ['contact uniform pe toată lungimea (peste 75%)', 'contact doar la capătul mare al conului', 'contact doar la capătul mic al conului'];
const DECIZIE = ['se acceptă, se montează roata', 'se rodează / se ajustează conul și se verifică din nou'];
const BRATARI = ['brățară cu șurub melcat', 'brățară elastică (din sârmă de arc)', 'brățară de strângere cu două urechi și șurub'];

// textura de tuș pe con: zonele de contact sunt șterse (metal), restul rămân albastre
function tusTex(kind, applied, removed) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b9bec4'; x.fillRect(0, 0, 512, 256);
  if (applied) {
    x.fillStyle = 'rgba(25,55,150,0.85)'; x.fillRect(0, 0, 512, 256);
    if (removed) {
      // v = 0 → capătul mic (sus), v = 1 → capătul mare
      const [a, b] = kind === 0 ? [0.06, 0.96] : kind === 1 ? [0.62, 1] : [0, 0.36];
      x.fillStyle = '#c2c7cc';
      for (let i = 0; i < 2600; i++) { const v = a + Math.random() * (b - a); const w = 4 + Math.random() * 14; x.globalAlpha = 0.85; x.fillRect(Math.random() * 512, v * 256 - 2, w, 4 + Math.random() * 3); }
      x.globalAlpha = 1;
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function wormClamp(R) {
  const g = new THREE.Group(); g.name = BRATARI[0];
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 0.5, 6, 64, Math.PI * 1.85), MAT.steelSatin()); band.scale.z = 12; g.add(band);
  for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 4), MAT.steelBlack()); const a = 0.3 + i * 0.18; s.position.set(Math.cos(a) * (R + 0.4), Math.sin(a) * (R + 0.4), 0); s.rotation.z = a; g.add(s); }
  const house = new THREE.Mesh(chamferBox(16, 7, 14, 1), MAT.steelSatin()); house.position.set(R * Math.cos(-0.15), R * Math.sin(-0.15) - 2, 0); g.add(house);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 22, 6), MAT.steelSatin()); screw.rotation.z = Math.PI / 2; screw.position.set(R * Math.cos(-0.15), R * Math.sin(-0.15) - 6, 0); g.add(screw);
  return g;
}
function springClamp(R) {
  const g = new THREE.Group(); g.name = BRATARI[1];
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 1.3, 10, 64, Math.PI * 1.8), MAT.steelBlack()); ring.rotation.z = -Math.PI * 0.4; g.add(ring);
  for (const a of [-Math.PI * 0.4, Math.PI * 1.4]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 12, 10), MAT.steelBlack()); e.position.set(Math.cos(a) * (R + 6), Math.sin(a) * (R + 6), 0); e.rotation.z = a + Math.PI / 2; g.add(e); }
  return g;
}
function earClamp(R) {
  const g = new THREE.Group(); g.name = BRATARI[2];
  const band = new THREE.Mesh(new THREE.TorusGeometry(R, 1.5, 6, 64, Math.PI * 1.85), MAT.steelSatin()); band.scale.z = 6; band.rotation.z = Math.PI / 2 + 0.25; g.add(band);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(chamferBox(3, 14, 16, 0.5), MAT.steelSatin()); ear.position.set(s * 5, R + 7, 0); g.add(ear); }
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 26, 16), MAT.steelBlack()); bolt.rotation.z = Math.PI / 2; bolt.position.y = R + 9; g.add(bolt);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 4, 6), MAT.steelBlack()); nut.rotation.z = Math.PI / 2; nut.position.set(10, R + 9, 0); g.add(nut);
  return g;
}

runLab({
  id: 'm4-11-con-inele',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '12.04.2027',
  title: 'Asamblări prin frecare: con cu tuș, inele tronconice, brățări',
  goal: 'Calculezi conicitatea unui capăt de arbore, verifici cu tuș contactul conului cu butucul, stabilești cum se strâng inelele tronconice și recunoști brățările.',
  paperTask: 'În atelier: montezi roata pe capătul conic și verifici contactul cu tuș (12.04); montezi inelele tronconice pe stand și brățările pe panou, zona F (19.04).',
  teorie: `<p>La <b>asamblările prin frecare</b> momentul se transmite prin frecarea dintre suprafețele strânse una pe alta.</p>
<p><b>Strângerea pe con</b>: capătul de arbore conic (de obicei conicitate <b>1:10</b>) intră în alezajul conic al butucului și este strâns axial cu o piuliță. Conicitatea C = (D − d) / L. Contactul se verifică cu <b>tuș</b> (vopsea albastră subțire): se întinde pe con, se montează butucul, se rotește puțin, se scoate. Unde tușul s-a șters, suprafețele s-au atins. Contactul trebuie să fie uniform, pe cel puțin <b>75%</b> din suprafață; altfel conul se rodează (cu pastă abrazivă fină) sau se ajustează.</p>
<p><b>Inelele tronconice</b> (perechi de inele conice, interior + exterior) se așază între arbore și butuc; strânse axial cu șuruburi, se dilată/se contractă radial și blochează prin frecare. Șuruburile se strâng <b>în cruce, în mai multe trepte</b>, cu cheia dinamometrică; la demontare se slăbesc tot treptat.</p>
<p><b>Brățările</b> strâng prin frecare furtunuri și țevi pe racorduri: cu șurub melcat (reglabile), elastice din sârmă de arc, de strângere cu urechi și șurub.</p>`,
  data(rng) {
    const D = rng.pick([30, 35, 40, 45]), L = rng.pick([40, 50, 60]);
    const kind = rng.pick([0, 0, 1, 2]);
    const clamps = rng.shuffle([0, 1, 2]);
    return { D, L, d: D - L / 10, kind, clamps };
  },
  intrebari(ctx) {
    const r = ctx.rng; const D = r.pick([25, 32]), L = r.pick([30, 45]);
    return [
      { id: 'd', text: `Con 1:10, diametrul mare ${D} mm, lungimea ${L} mm. Diametrul mic d = D − L/10:`, u: 'mm', ans: D - L / 10, tol: 0.001 },
      { id: 'pct', text: 'Ce procent minim de contact trebuie să arate proba cu tuș pentru a accepta conul?', u: '%', ans: 75, tol: 0 },
    ];
  },
  varianta: (ctx) => `Con D = ${ctx.data.D} mm, L = ${ctx.data.L} mm (1:10).`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [80, 200, 260], target: [0, 60, 0], bench: 'lab', minDist: 20 });
    const ax = 70;
    // arborele: corp cilindric + capăt conic (axa x, conul spre +x)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(d.D / 2 + 3, d.D / 2 + 3, 160, 64), MAT.steelGround()); body.rotation.z = Math.PI / 2; body.position.set(-80, ax, 0); st.add(body);
    const coneMat = new THREE.MeshStandardMaterial({ map: tusTex(d.kind, false, false), metalness: 0.75, roughness: 0.32 });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(d.d / 2, d.D / 2, d.L, 64, 1, true), coneMat); cone.rotation.z = -Math.PI / 2; cone.position.set(d.L / 2, ax, 0); st.add(cone);
    const thr = new THREE.Mesh(new THREE.CylinderGeometry(d.d / 2 - 4, d.d / 2 - 4, 22, 32), MAT.steelTurned()); thr.rotation.z = Math.PI / 2; thr.position.set(d.L + 11, ax, 0); st.add(thr);
    for (const x of [-140, -30]) { const s = new THREE.Mesh(chamferBox(26, ax - d.D / 2, 50, 3), MAT.castIronPainted(0x3b4a58)); s.position.set(x, (ax - d.D / 2) / 2, 0); st.add(s); }
    // roata cu alezaj conic
    const hub = new THREE.Group();
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(d.D * 1.1, d.D * 1.1, d.L - 2, 64, 1, true), MAT.steelTurned()); hb.rotation.z = Math.PI / 2; hub.add(hb);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(d.d / 2 + 0.2, d.D / 2 + 0.2, d.L - 2, 64, 1, true), MAT.steelGround()); inner.material.side = THREE.BackSide; inner.rotation.z = -Math.PI / 2; hub.add(inner);
    for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.RingGeometry(s < 0 ? d.D / 2 + 0.2 : d.d / 2 + 0.2, d.D * 1.1, 64), MAT.steelTurned()); ring.rotation.y = s * Math.PI / 2; ring.position.x = s * (d.L - 2) / 2; hub.add(ring); }
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(d.D * 2.4, d.D * 2.4, 14, 72), MAT.steelTurned()); disc.rotation.z = Math.PI / 2; hub.add(disc);
    st.add(hub); ctx.hub = hub; ctx.ax = ax;
    const home = () => hub.position.set(d.L / 2 + 160, ax, 0);
    home();
    ctx.cone = cone; ctx.applied = false; ctx.removed = false;
    ctx.applyTus = () => { ctx.applied = true; ctx.removed = false; cone.material.map = tusTex(d.kind, true, false); cone.material.needsUpdate = true; st.view([40, ax + 70, 110], [d.L / 2, ax, 0]); };
    ctx.setHub = (t) => { hub.position.x = d.L / 2 + 1 + (1 - t) * 160; if (t >= 0.99) ctx.mounted = true; if (t < 0.02 && ctx.mounted && ctx.applied) { ctx.removed = true; cone.material.map = tusTex(d.kind, true, true); cone.material.needsUpdate = true; } };
    // brățările
    ctx.clampObjs = d.clamps.map((k, i) => { const o = [wormClamp, springClamp, earClamp][k](16); o.rotation.x = -Math.PI / 2; o.position.set(-150 + i * 80, 2, 150); st.add(o); st.label(o, `${i + 1}`, { offset: [0, 10, -28], cls: 'acc' }); return o; });
  },

  steps: [
    {
      id: 'conicitate', title: 'Conicitatea capătului de arbore', points: 20,
      render(el, ctx) {
        const d = ctx.data; const x = W.number({ width: 5 });
        el.append(W.note(`Capătul conic are conicitatea <b>1:10</b>, diametrul mare <b>${d.D} mm</b> și lungimea <b>${d.L} mm</b>.`), h('div', { class: 'q' }, 'Diametrul mic d = D − L/10 ='), x);
        return { x, showSolution() { x.set(+d.d.toFixed(2)); } };
      },
      check(ctx, api) { const v = api.x.value(); if (Number.isNaN(v)) return { incomplete: true }; return { ok: Math.abs(v - ctx.data.d) < 0.01, record: v }; },
      solution: (ctx) => `d = ${ctx.data.D} − ${ctx.data.L}/10 = <b>${fmt(ctx.data.d)} mm</b>`,
    },
    {
      id: 'tus', title: 'Proba cu tuș', points: 40,
      intro: 'Întinde tușul pe con, împinge roata pe con până la capăt (glisorul la dreapta), apoi scoate-o (glisorul la stânga) și privește conul.',
      render(el, ctx) {
        const sl = h('input', { type: 'range', min: 0, max: 100, value: 0, style: 'width:100%' });
        sl.addEventListener('input', () => ctx.setHub(+sl.value / 100));
        const c = W.select(CONTACT), dz = W.select(DECIZIE);
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.applyTus() }, 'Întinde tușul pe con')), h('div', { class: 'q' }, 'Montează / scoate roata:'), sl,
          h('div', { class: 'q' }, 'Contactul:'), c, h('div', { class: 'q' }, 'Decizia:'), dz);
        ctx.stage.view([60, 180, 260], [40, 70, 0]);
        return { c, dz, showSolution() { ctx.applyTus(); ctx.setHub(1); ctx.setHub(0); c.set(ctx.data.kind); dz.set(ctx.data.kind ? 1 : 0); } };
      },
      check(ctx, api) {
        const a = api.c.valueIdx(), b = api.dz.valueIdx(); if (a < 0 || b < 0) return { incomplete: true };
        if (!ctx.removed) return { incomplete: true, msg: 'Fă întâi proba cu tuș (întinde, montează, scoate).' };
        const good = (a === ctx.data.kind) + (b === (ctx.data.kind ? 1 : 0));
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => `<b>${CONTACT[ctx.data.kind]}</b> → ${DECIZIE[ctx.data.kind ? 1 : 0]}`,
    },
    {
      id: 'inele', title: 'Inelele tronconice', points: 20,
      render(el) {
        const q1 = W.choice(['în cruce, în mai multe trepte, cu cheia dinamometrică', 'pe rând, fiecare complet, de jur împrejur', 'doar un șurub, cât mai tare']);
        const q2 = W.choice(['prin frecare: inelele conice se dilată/contractă radial și strâng arborele și butucul', 'prin formă, ca o pană']);
        el.append(h('div', { class: 'q' }, '1. Șuruburile de strângere ale inelelor se strâng:'), q1, h('div', { class: 'q' }, '2. Inelele tronconice transmit momentul:'), q2);
        return { q1, q2, showSolution() { q1.setValue([0]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'în cruce, în trepte · prin frecare',
    },
    {
      id: 'bratari', title: 'Recunoaște brățările', points: 20,
      render(el, ctx) {
        const rows = ctx.data.clamps.map((k, i) => ({ k, i, s: W.select(BRATARI) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, r.s)))));
        ctx.stage.view([-70, 230, 360], [-70, 0, 150]);
        return { rows, showSolution() { rows.forEach((r) => r.s.set(r.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.clamps.map((k, i) => `${i + 1}. ${BRATARI[k]}`).join(' · '),
    },
  ],
});
