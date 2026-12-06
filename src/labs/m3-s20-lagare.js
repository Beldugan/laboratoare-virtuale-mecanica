// M III · S20 · 10.02.2027 — Lagăre cu alunecare. Frecarea de alunecare și de rostogolire (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, subtract } from '../core/geo.js';

const bronze = () => new THREE.MeshPhysicalMaterial({ color: 0xb98a4e, metalness: 1, roughness: 0.32, clearcoat: 0.2 });
const tube = (ro, ri, L, mat, seg = 64) => {
  const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 2, curveSegments: seg });
  g.translate(0, 0, -L / 2);
  return new THREE.Mesh(g, mat);
};
function bolt(len) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 6, 6), MAT.steelBlack()); head.position.y = len; g.add(head);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, len, 20), MAT.steelBlack()); sh.position.y = len / 2; g.add(sh);
  return g;
}

// lagăr cu corp monobloc (bucșă de bronz presată)
function solidHousing() {
  const g = new THREE.Group(); g.name = 'Lagăr cu corp monobloc';
  const D = 50;
  const foot = new THREE.Mesh(chamferBox(150, 18, 50, 2), MAT.castIronPainted(0x3b4a58)); foot.position.y = 9; g.add(foot);
  const bodyShape = new THREE.Shape(); bodyShape.moveTo(-45, 18); bodyShape.lineTo(45, 18); bodyShape.lineTo(42, 60); bodyShape.absarc(0, 60, 42, 0, Math.PI, false); bodyShape.lineTo(-45, 18);
  const hole = new THREE.Path(); hole.absarc(0, 60, D / 2, 0, Math.PI * 2, true); bodyShape.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(bodyShape, { depth: 44, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 48 }); bg.translate(0, 0, -22);
  g.add(new THREE.Mesh(bg, MAT.castIronPainted(0x3b4a58)));
  const bush = tube(D / 2, 17, 50, bronze()); bush.position.set(0, 60, 0); g.add(bush);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 10, 16), MAT.brass()); cup.position.set(0, 106, 0); g.add(cup);
  for (const x of [-58, 58]) { const b = bolt(24); b.position.set(x, 0, 0); g.add(b); }
  return g;
}
// lagăr secționat (corp + capac + cuzineți)
function splitHousing() {
  const g = new THREE.Group(); g.name = 'Lagăr secționat (cu capac)';
  const foot = new THREE.Mesh(chamferBox(170, 20, 55, 2), MAT.castIronPainted(0x5b4636)); foot.position.y = 10; g.add(foot);
  const half = (up) => {
    const s = new THREE.Shape();
    if (!up) { s.moveTo(-60, 20); s.lineTo(60, 20); s.lineTo(60, 62); s.lineTo(30, 62); s.absarc(0, 62, 30, 0, Math.PI, true); s.lineTo(-60, 62); s.lineTo(-60, 20); }
    else { s.moveTo(-60, 63); s.lineTo(-30, 63); s.absarc(0, 63, 30, Math.PI, 0, true); s.lineTo(60, 63); s.lineTo(60, 78); s.absarc(0, 78, 60, 0, Math.PI, false); s.lineTo(-60, 63); }
    const ge = new THREE.ExtrudeGeometry(s, { depth: 50, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 48 }); ge.translate(0, 0, -25);
    return new THREE.Mesh(ge, MAT.castIronPainted(0x5b4636));
  };
  g.add(half(false)); g.add(half(true));
  // cuzineții (două semibucșe) și inelul de separație
  const cz = tube(30, 22, 54, bronze()); cz.position.y = 62.5; g.add(cz);
  for (const x of [-45, 45]) { const b = bolt(98); b.position.set(x, 20, 0); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 7, 6), MAT.steelBlack()); n.position.set(x, 20 + 98 - 12, 0); }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 12, 16), MAT.brass()); cup.position.set(0, 144, 0); g.add(cup);
  return g;
}
function flangedBush() {
  const g = new THREE.Group(); g.name = 'Bucșă cu guler (bronz)';
  const b = tube(18, 12, 46, bronze()); g.add(b);
  const f = tube(28, 12, 6, bronze()); f.position.z = 23; g.add(f);
  const groove = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.8, 8, 48), MAT.steelBlack()); g.add(groove);
  g.rotation.x = -Math.PI / 2; g.position.y = 26;
  const w = new THREE.Group(); w.add(g); w.name = g.name; return w;
}
function thrustPivot() {
  const g = new THREE.Group(); g.name = 'Lagăr axial (pivot)';
  const base = new THREE.Mesh(new THREE.CylinderGeometry(48, 52, 40, 48), MAT.castIronPainted(0x3b4a58)); base.position.y = 20; g.add(base);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 8, 48), bronze()); disc.position.y = 41; g.add(disc);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 110, 48), MAT.steelGround()); shaft.position.y = 45 + 55; g.add(shaft);
  return g;
}
function camShaftHalves() {
  const g = new THREE.Group(); g.name = 'Cuzineți de motor (semicuzineți)';
  for (const [i, x] of [[0, -35], [1, 35]]) {
    const s = new THREE.Shape(); s.absarc(0, 0, 30, Math.PI, 2 * Math.PI, false); s.absarc(0, 0, 27.5, 2 * Math.PI, Math.PI, true);
    const ge = new THREE.ExtrudeGeometry(s, { depth: 22, bevelEnabled: false, curveSegments: 48 });
    const m = new THREE.Mesh(ge, [MAT.steelSatin(), new THREE.MeshPhysicalMaterial({ color: 0xc9c5b8, metalness: 1, roughness: 0.25 })]);
    m.rotation.x = -Math.PI / 2 * 0; m.position.set(x, 31, -11); m.rotation.z = i ? 0 : 0; g.add(m);
  }
  return g;
}

const PIECES = [
  { make: solidHousing, n: 'lagăr radial cu corp monobloc și bucșă', tip: 0 },
  { make: splitHousing, n: 'lagăr radial secționat (corp + capac + cuzineți)', tip: 0 },
  { make: thrustPivot, n: 'lagăr axial (pivot)', tip: 1 },
  { make: flangedBush, n: 'bucșă cu guler (radial-axială)', tip: 2 },
  { make: camShaftHalves, n: 'semicuzineți cu strat antifricțiune (motor)', tip: 0 },
];
const NAMES = PIECES.map((p) => p.n);
const SARC = ['radială (perpendicular pe arbore)', 'axială (în lungul arborelui)', 'radială și axială'];

// dinamometru cu arc, 0…20 N, gradat la 0,5 N
function scaleTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#f3efe3'; x.fillRect(0, 0, 128, 1024); x.fillStyle = '#111'; x.strokeStyle = '#111';
  for (let i = 0; i <= 40; i++) { const y = 40 + i * 23.5; x.lineWidth = i % 2 ? 2 : 3; x.beginPath(); x.moveTo(0, y); x.lineTo(i % 2 ? 36 : 60, y); x.stroke(); if (i % 2 === 0) { x.save(); x.translate(92, y); x.rotate(-Math.PI / 2); x.font = 'bold 30px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i / 2), 0, 0); x.restore(); } }
  x.save(); x.translate(92, 1008); x.rotate(-Math.PI / 2); x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('N', 0, 8); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function dynamometer() {
  const g = new THREE.Group(); g.name = 'Dinamometru 20 N';
  const body = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 240, 40, 1, true, 0.55, Math.PI * 2 - 1.1), MAT.steelSatin()); body.position.y = 120; g.add(body);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(13, 240), new THREE.MeshStandardMaterial({ map: scaleTex(), roughness: 0.7 })); back.position.set(0, 120, 6.5); g.add(back);
  // tija interioară, cu index roșu
  const rod = new THREE.Group();
  const r = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 230, 24), MAT.steelGround()); r.position.y = 115; rod.add(r);
  const idx = new THREE.Mesh(new THREE.BoxGeometry(12, 2, 3), new THREE.MeshStandardMaterial({ color: 0xc62828 })); idx.position.set(0, 230 - 0, 7); rod.add(idx);
  g.add(rod);
  for (const y of [0, 240]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 6, 32), MAT.steelGround()); cap.position.y = y; g.add(cap); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 2, 10, 32), MAT.steelGround()); ring.position.y = 252; g.add(ring);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(7, 1.6, 10, 32, Math.PI * 1.4), MAT.steelGround()); hook.position.y = -24; hook.rotation.z = -0.5; g.add(hook);
  // y-ul scalei: 0 N la y_tex=40 px din 1024 (sus) → poziție rod
  const pxToY = (px) => 240 - px / 1024 * 240;
  g.userData.setForce = (F) => {
    const yIdx = pxToY(40 + F * 2 * 23.5);
    idx.position.y = yIdx; rod.position.y = 0; g.userData.yIdx = yIdx;
    hook.position.y = -24 - (230 - yIdx) * 0.15;
  };
  g.userData.setForce(0);
  return g;
}

runLab({
  id: 'm3-s20-lagare',
  module: 'Modulul III – Organe de mașini',
  week: 'S20',
  date: '10.02.2027',
  title: 'Lagăre cu alunecare. Frecarea de alunecare și de rostogolire',
  goal: 'Recunoști tipurile de lagăre cu alunecare și măsori cu dinamometrul forța de frecare în trei situații (uscat, uns, pe role), apoi calculezi coeficientul de frecare.',
  paperTask: 'Completează în caiet tabelul cu lagărele recunoscute și tabelul experimentului (F, μ); în atelier recunoști lagărele de pe utilajele școlii.',
  teorie: `<p><b>Lagărele</b> susțin arborii și osiile în mișcarea de rotație și preiau forțele care acționează asupra lor. La <b>lagărele cu alunecare</b>, fusul arborelui alunecă direct pe o bucșă sau pe cuzineți, separat de un strat de lubrifiant.</p>
<ul><li>după direcția forței: <b>radiale</b> (forța perpendiculară pe arbore), <b>axiale</b> (pivoți, forța în lungul arborelui), <b>radial-axiale</b>;</li>
<li>după construcție: cu <b>corp monobloc</b> (bucșa se introduce axial) și <b>secționate</b> – corp și capac strânse cu șuruburi, cu cuzineți; se montează și la arbori cotiți.</li></ul>
<p>Bucșele și cuzineții se fac din <b>materiale antifricțiune</b>: bronz, aliaje de staniu sau plumb (babbit), fontă antifricțiune, materiale plastice, materiale sinterizate impregnate cu ulei. Ungerea se face prin gresor, ungător cu fitil sau baie de ulei.</p>
<p><b>Avantaje</b>: funcționare liniștită, preiau șocuri, gabarit radial mic, pot fi secționate. <b>Dezavantaje</b>: frecare mai mare la pornire, nevoie de ungere continuă, uzură.</p>
<h3>Frecarea</h3><p>Forța de frecare F = μ · N (N – apăsarea normală, pe orizontală N = G = m · g). <b>Frecarea de rostogolire</b> este mult mai mică decât frecarea de alunecare – de aceea există și <b>rulmenții</b>. Lubrifiantul micșorează mult frecarea de alunecare.</p>`,
  data(rng) {
    const m = rng.pick([1.5, 2, 2.5]);
    const G = +(m * 9.81).toFixed(1);
    const mu = { uscat: rng.pick([0.18, 0.2, 0.22]), uns: rng.pick([0.08, 0.1]), role: rng.pick([0.02, 0.03]) };
    const F = Object.fromEntries(Object.entries(mu).map(([k, v]) => [k, Math.round(v * G * 2) / 2]));
    const order = rng.shuffle([0, 1, 2, 3, 4]);
    return { m, G, F, order };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const G = r.pick([20, 30, 40, 50]), F = r.pick([4, 5, 6, 8]);
    return [
      { id: 'mu', text: `Un corp cu greutatea ${G} N este tras uniform pe o placă orizontală cu forța de ${F} N. Cât este coeficientul de frecare μ = F / G?`, u: '', ans: +(F / G).toFixed(3), tol: 0.005 },
      { id: 'G', text: `Ce greutate are un corp cu masa de ${r.pick([3, 4, 5])} kg? (g = 9,81 m/s², rotunjit la 0,1 N)`, u: 'N', ans: null, tol: 0.06 },
    ].map((q) => { if (q.id === 'G') { const m = +q.text.match(/masa de (\d+)/)[1]; q.ans = +(m * 9.81).toFixed(1); } return q; });
  },
  varianta: (ctx) => `Corpul de probă: ${fmt(ctx.data.m)} kg (G = ${fmt(ctx.data.G)} N).`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 460, 700], target: [0, 50, -60] });
    ctx.objs = d.order.map((k, i) => {
      const o = PIECES[k].make();
      o.position.set(-250 + i * 125, 0, -120);
      st.add(o);
      st.label(o, `${i + 1}`, { offset: [0, 170, 0], cls: 'acc' });
      return o;
    });
    // placa de alunecare, corpul de probă (bloc de oțel cu cârlig), rolele și dinamometrul
    const plank = new THREE.Mesh(chamferBox(520, 14, 110, 1.5), MAT.varnishedWood()); plank.position.set(0, 7, 120); st.add(plank);
    const oilFilm = new THREE.Mesh(new THREE.PlaneGeometry(520, 110), new THREE.MeshPhysicalMaterial({ color: 0x8a6a10, transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1 }));
    oilFilm.rotation.x = -Math.PI / 2; oilFilm.position.set(0, 14.2, 120); oilFilm.visible = false; st.add(oilFilm);
    const block = new THREE.Group();
    const blk = new THREE.Mesh(chamferBox(90, 40, 70, 1), MAT.steelBrushed()); blk.position.y = 20; block.add(blk);
    const eye = new THREE.Mesh(new THREE.TorusGeometry(8, 2.2, 12, 32), MAT.steelGround()); eye.position.set(53, 20, 0); eye.rotation.x = Math.PI / 2; block.add(eye);
    st.add(block);
    st.label(block, `${fmt(d.m)} kg`, { offset: [0, 48, 0] });
    const rollers = new THREE.Group();
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 90, 32), MAT.steelGround()); r.rotation.x = Math.PI / 2; r.position.set(-36 + i * 24, 6, 0); rollers.add(r); }
    st.add(rollers);
    const dyn = dynamometer(); dyn.rotation.z = -Math.PI / 2; st.add(dyn);
    ctx.block = block; ctx.rollers = rollers; ctx.oil = oilFilm; ctx.dyn = dyn;
    ctx.setCase = (k, prog = 1) => {
      const onR = k === 'role';
      rollers.visible = onR; oilFilm.visible = k === 'uns';
      const by = 14 + (onR ? 12 : 0);
      const x = -150 + prog * 100;
      block.position.set(x, by, 120);
      rollers.position.set(x + 0, 14, 120); rollers.position.x = -150 + prog * 50;
      // dinamometrul trage spre dreapta, orizontal, de inelul corpului
      dyn.position.set(x + 61 + 25, by + 20, 120);
      dyn.userData.setForce(prog > 0 ? ctx.data.F[k] : 0);
      ctx.dynX = x + 86; ctx.dynY = by + 20;
    };
    ctx.lookDyn = () => { const xi = ctx.dynX + dyn.userData.yIdx; st.view([xi, ctx.dynY + 25, 120 + 110], [xi, ctx.dynY, 120]); };
    ctx.setCase('uscat', 0);
  },

  steps: [
    {
      id: 'recunoastere', title: 'Recunoaște lagărele din colecție', points: 30,
      intro: 'Rotește scena și apropie-te de fiecare lagăr. Alege denumirea și forța pe care o preia.',
      onShow(ctx) { ctx.stage.view([0, 460, 700], [0, 50, -60]); },
      render(el, ctx) {
        const rows = ctx.data.order.map((k, i) => ({ k, i, n: W.select(NAMES), t: W.select(SARC) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Denumire'), h('th', {}, 'Preia forța')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, r.n), h('td', {}, r.t)))));
        return { rows, showSolution() { rows.forEach((r) => { r.n.set(r.k); r.t.set(PIECES[r.k].tip); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.n.valueIdx(), b = r.t.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; if (a === r.k) good++; if (b === PIECES[r.k].tip) good++; }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.order.map((k, i) => `${i + 1}. ${PIECES[k].n} – ${SARC[PIECES[k].tip]}`).join('<br>'),
    },
    {
      id: 'experiment', title: 'Măsoară forța de frecare cu dinamometrul', points: 40,
      intro: 'Alege situația și trage uniform corpul cu glisorul. Citește pe dinamometru forța (diviziunea 0,5 N) cât timp corpul se mișcă, apoi calculează μ = F / G.',
      render(el, ctx) {
        const d = ctx.data;
        const CASES = [['uscat', 'alunecare, uscat'], ['uns', 'alunecare, suprafață unsă'], ['role', 'rostogolire (pe role)']];
        let cur = 'uscat';
        const sl = h('input', { type: 'range', min: 0, max: 100, value: 0, style: 'width:100%' });
        const btns = CASES.map(([k, t]) => h('button', { type: 'button', onclick: () => { cur = k; sl.value = 0; ctx.setCase(k, 0); btns.forEach((b) => b.classList.toggle('on', b === btns[CASES.findIndex((c) => c[0] === k)])); } }, t));
        sl.addEventListener('input', () => ctx.setCase(cur, +sl.value / 100));
        const ins = CASES.map(() => [W.number({ unit: 'N', width: 5 }), W.number({ unit: '', width: 5 })]);
        const look = h('button', { type: 'button', onclick: () => ctx.lookDyn() }, '🔍 Privește dinamometrul');
        const over = h('button', { type: 'button', onclick: () => ctx.stage.view([-40, 160, 380], [-40, 30, 120]) }, 'Vedere generală');
        el.append(h('div', { class: 'chips' }, btns), sl, h('div', { class: 'chips' }, look, over), W.note(`G = m · g = ${fmt(d.m)} · 9,81 ≈ <b>${fmt(d.G)} N</b>`),
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Situația'), h('th', {}, 'F citit'), h('th', {}, 'μ = F / G')),
            CASES.map(([, t], i) => h('tr', {}, h('td', {}, t), h('td', {}, ins[i][0]), h('td', {}, ins[i][1])))));
        btns[0].classList.add('on');
        ctx.stage.view([-40, 160, 380], [-40, 30, 120]);
        return { ins, CASES, showSolution() { CASES.forEach(([k], i) => { ins[i][0].set(d.F[k]); ins[i][1].set(+(d.F[k] / d.G).toFixed(3)); }); } };
      },
      check(ctx, api) {
        const d = ctx.data; let good = 0;
        for (const [i, [k]] of api.CASES.entries()) {
          const F = api.ins[i][0].value(), mu = api.ins[i][1].value();
          if (Number.isNaN(F) || Number.isNaN(mu)) return { incomplete: true };
          if (Math.abs(F - d.F[k]) < 0.01) good++;
          if (Math.abs(mu - F / d.G) < 0.006 && Math.abs(F - d.F[k]) < 0.01) good++;
        }
        return { ok: good === 6, frac: good / 6, msg: `${good} din 6.`, record: good };
      },
      solution: (ctx) => { const d = ctx.data; return ['uscat', 'uns', 'role'].map((k) => `${k}: F = <b>${fmt(d.F[k])} N</b>, μ ≈ ${fmt(d.F[k] / d.G, 3)}`).join(' · '); },
    },
    {
      id: 'concluzii', title: 'Concluzii', points: 30,
      render(el) {
        const q1 = W.choice(['alunecare uscată > alunecare cu ungere > rostogolire', 'rostogolire > alunecare uscată > alunecare cu ungere', 'toate trei sunt aproximativ egale']);
        const q2 = W.choice(['ca să micșorăm frecarea, încălzirea și uzura', 'ca să fie mai greu de rotit arborele', 'numai pentru protecția împotriva ruginii']);
        const q3 = W.choice(['oțel călit', 'bronz', 'aluminiu pur', 'cauciuc']);
        const q4 = W.choice(['lagărul secționat', 'lagărul cu corp monobloc']);
        el.append(h('div', { class: 'q' }, '1. Ordinea forțelor de frecare măsurate:'), q1, h('div', { class: 'q' }, '2. De ce se ung lagărele cu alunecare?'), q2,
          h('div', { class: 'q' }, '3. Un material antifricțiune folosit pentru bucșe:'), q3, h('div', { class: 'q' }, '4. Ce lagăr se poate monta pe fusul unui arbore cotit?'), q4);
        return { qs: [q1, q2, q3, q4] };
      },
      check(ctx, api) {
        const v = api.qs.map((q) => q.value()[0]); if (v.some((x) => x == null)) return { incomplete: true };
        const ans = [0, 0, 1, 0]; const good = v.filter((x, i) => x === ans[i]).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4.`, record: v };
      },
      solution: () => 'uscat > uns > rostogolire · micșorăm frecarea și uzura · bronz · lagărul secționat.',
    },
  ],
});
