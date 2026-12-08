// M III · S25 · 24.03.2027 — Ungerea lagărelor cu alunecare. Alegerea lubrifiantului. Ungerea cu gresorul (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox, sharpLathe } from '../core/geo.js';
import { solidHousing } from '../models/bearings.js';
import { plateTex } from '../models/machines.js';

const paint = (hex, r = 0.35) => new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0.3, roughness: r, clearcoat: 0.6 });
const label = (lines, opt) => new THREE.MeshStandardMaterial({ map: plateTex(lines, opt), roughness: 0.6 });

// gresor (nipel de ungere) M8 – corp hexagonal, gât și cap sferic cu bilă
function greaseNipple() {
  const g = new THREE.Group(); g.name = 'Gresor';
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 8, 20), MAT.brass()); thr.position.y = -4; g.add(thr);
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 6, 6), MAT.brass()); hex.position.y = 3; g.add(hex);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 5, 20), MAT.brass()); neck.position.y = 8.5; g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16), MAT.brass()); head.position.y = 13; g.add(head);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 8), MAT.steelGround()); ball.position.y = 16.6; g.add(ball);
  return g;
}
// pompa de gresare cu pârghie
function greaseGun() {
  const g = new THREE.Group(); g.name = 'Pompă de gresare';
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 300, 48), paint(0xb71c1c, 0.3)); barrel.rotation.z = Math.PI / 2; g.add(barrel);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(26.3, 26.3, 120, 48, 1, true, -0.9, 1.8), label(['UNSOARE', 'Li – NLGI 2'], { bg: '#f1e7c9' })); lab.rotation.z = Math.PI / 2; g.add(lab);
  const capR = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 16, 48), MAT.steelSatin()); capR.rotation.z = Math.PI / 2; capR.position.x = -156; g.add(capR);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 60, 16), MAT.steelGround()); rod.rotation.z = Math.PI / 2; rod.position.x = -190; g.add(rod);
  const tee = new THREE.Mesh(new THREE.TorusGeometry(9, 3, 10, 24), MAT.steelGround()); tee.position.x = -222; tee.rotation.y = Math.PI / 2; g.add(tee);
  const headB = new THREE.Mesh(chamferBox(50, 60, 60, 6), MAT.castIronPainted(0x2a2a2a)); headB.position.x = 172; g.add(headB);
  const lever = new THREE.Group(); lever.position.set(185, 30, 0); g.add(lever);
  const lv = new THREE.Mesh(chamferBox(260, 12, 18, 3), MAT.steelBlack()); lv.position.set(-120, 10, 0); lever.add(lv);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 90, 20), MAT.rubber()); grip.rotation.z = Math.PI / 2; grip.position.set(-210, 10, 0); lever.add(grip);
  // țeava rigidă și cupla cu bacuri
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 150, 16), MAT.steelGround()); pipe.rotation.z = Math.PI / 2; pipe.position.set(272, -10, 0); g.add(pipe);
  const coupler = new THREE.Mesh(sharpLathe([[0, 0], [8, 0], [8, 22], [6.5, 26], [0, 26]]), MAT.steelTurned()); coupler.rotation.z = -Math.PI / 2; coupler.position.set(345, -10, 0); g.add(coupler);
  g.userData.lever = lever;
  g.userData.tipLocal = new THREE.Vector3(372, -10, 0);
  return g;
}
function oilCan() {
  const g = new THREE.Group(); g.name = 'Ungător cu pârghie (oiler)';
  const body = new THREE.Mesh(sharpLathe([[0, 0], [38, 0], [40, 4], [40, 40], [22, 62], [8, 66], [0, 66]]), MAT.brass()); g.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(2, 4.5, 170, 16), MAT.brass()); spout.position.set(55, 120, 0); spout.rotation.z = -0.6; g.add(spout);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 30, 16), MAT.steelSatin()); pump.position.set(-20, 70, 0); g.add(pump);
  return g;
}
function tin(lines, hex) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(55, 55, 90, 48), [label(lines, { bg: hex }), MAT.steelSatin(), MAT.steelSatin()]); body.position.y = 45; g.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(56.5, 56.5, 12, 48), MAT.steelSatin()); lid.position.y = 94; g.add(lid);
  return g;
}
function bottle(lines, hex) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(chamferBox(90, 170, 55, 10), MAT.plastic(hex, 0.4)); body.position.y = 85; g.add(body);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(76, 90), label(lines, { bg: '#ffffff' })); lab.position.set(0, 85, 27.8); g.add(lab);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 25, 24), MAT.plastic(hex, 0.4)); neck.position.y = 182; g.add(neck);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 20, 24), MAT.plastic(0x222222, 0.5)); cap.position.y = 204; g.add(cap);
  return g;
}

const ITEMS = [
  { n: 'gresor (nipel de ungere)', make: () => { const g = greaseNipple(); g.scale.setScalar(4); g.position.y = 20; const w = new THREE.Group(); w.add(g); return w; } },
  { n: 'pompă de gresare cu pârghie', make: () => { const g = greaseGun(); g.scale.setScalar(0.45); g.position.y = 30; const w = new THREE.Group(); w.add(g); return w; } },
  { n: 'ungător cu pârghie (pentru ulei)', make: () => { const g = oilCan(); g.scale.setScalar(0.9); return g; } },
  { n: 'cutie cu unsoare consistentă', make: () => tin(['UNSOARE', 'LITIU  NLGI 2', '−20…+120 °C'], '#f2c230') },
  { n: 'bidon cu ulei de ungere', make: () => bottle(['ULEI', 'ISO VG 68'], 0x1f5fa8) },
];

const LUB = ['ulei fluid (ISO VG 32)', 'ulei vâscos (ISO VG 220)', 'unsoare consistentă (NLGI 2)'];
const SIT = [
  { t: 'lagăr de arbore rapid (2 800 rot/min), sarcină mică, ungere cu ulei la ungător cu picurare', a: 0 },
  { t: 'lagăr cu turație mică și sarcină mare (reductor de macara), ungere în baie de ulei', a: 1 },
  { t: 'lagăr greu accesibil, care trebuie uns rar, cu etanșare la praf – se unge prin gresor', a: 2 },
  { t: 'ghidajele și axul mașinii de găurit de banc (ungere zilnică cu ungătorul)', a: 0 },
  { t: 'articulațiile și bolțurile unui utilaj care lucrează afară, la apă și praf', a: 2 },
  { t: 'angrenaj închis, încărcat puternic, care funcționează încet', a: 1 },
];
const ORDINE = ['opresc mașina și o asigur împotriva pornirii', 'curăț gresorul cu o cârpă', 'cuplez pompa pe gresor, perpendicular', 'pompez până iese unsoare proaspătă la marginea lagărului', 'decuplez pompa înclinând-o ușor', 'șterg unsoarea ieșită în exces'];

runLab({
  id: 'm3-s25-ungere',
  module: 'Modulul III – Organe de mașini',
  week: 'S25',
  date: '24.03.2027',
  title: 'Ungerea lagărelor. Alegerea lubrifiantului. Gresarea',
  goal: 'Recunoști dispozitivele și lubrifianții, alegi lubrifiantul potrivit pentru câteva lagăre și ungi un lagăr cu pompa de gresare, în ordinea corectă a operațiilor.',
  paperTask: 'Completează în caiet tabelul situație – lubrifiant – motiv și scrie ordinea operațiilor la gresare.',
  teorie: `<p><b>Ungerea</b> micșorează frecarea și uzura, evacuează căldura, protejează împotriva coroziunii și, la unsori, împiedică pătrunderea impurităților.</p>
<h3>Uleiuri</h3><p>Se aleg după <b>vâscozitate</b>, notată în clase ISO VG (de ex. VG 32, 68, 220 – vâscozitatea la 40 °C). <b>Turație mare + sarcină mică → ulei fluid</b> (VG mic). <b>Turație mică + sarcină mare → ulei vâscos</b> (VG mare). Uleiul se aduce cu ungătorul, prin picurare, cu fitil, prin inel sau în baie.</p>
<h3>Unsori consistente</h3><p>Ulei îngroșat cu săpunuri (de litiu, calciu…). Consistența se notează cu clasa <b>NLGI</b> (0 – semifluidă … 3 – tare; uzual NLGI 2). Unsoarea cu litiu rezistă de la circa −20 până la +120 °C și la apă. Se folosesc unde ungerea trebuie făcută rar, unde lagărul trebuie etanșat la praf și apă sau unde uleiul s-ar scurge. Se introduc prin <b>gresor</b> cu <b>pompa de gresare</b>.</p>
<h3>Gresarea</h3><p>Mașina oprită; gresorul și cupla pompei se curăță (altfel împingem praf în lagăr); cupla se pune perpendicular pe gresor; se pompează până apare <b>unsoare proaspătă</b> la marginea lagărului (unsoarea veche și murdăria sunt împinse afară); se decuplează și se șterge excesul. Prea multă unsoare încălzește lagărul.</p>`,
  data(rng) {
    const order = rng.shuffle([0, 1, 2, 3, 4]);
    const sits = rng.shuffle(SIT).slice(0, 4);
    const strokes = rng.int(4, 7);
    return { order, sits, strokes };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const g = r.pick([0.8, 1, 1.2]), m = r.pick([12, 15, 20]);
    return [
      { id: 'masa', text: `O cursă a pompei de gresare introduce aproximativ ${fmt(g)} g de unsoare. Câte grame introduci în ${m} curse?`, u: 'g', ans: +(g * m).toFixed(1), tol: 0.05 },
      { id: 'vg', text: 'Ce număr are clasa de vâscozitate a uleiului ISO VG 68? (scrie numărul)', u: '', ans: 68, tol: 0 },
    ];
  },
  varianta: (ctx) => `Situații: ${ctx.data.sits.length}; lagărul primește unsoare proaspătă după ${ctx.data.strokes} curse.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 480, 700], target: [0, 60, -60], maxDist: 2000 });
    ctx.objs = d.order.map((k, i) => { const o = ITEMS[k].make(); o.position.set(-300 + i * 150, 0, -170); st.add(o); st.label(o, `${i + 1}`, { offset: [0, 150, 0], cls: 'acc' }); return o; });
    // lagărul de pe banc, cu gresor
    const lag = solidHousing(); lag.position.set(-60, 0, 120); st.add(lag);
    lag.children.filter((c) => c.geometry?.type === 'CylinderGeometry' && c.position.y > 100).forEach((c) => (c.visible = false));
    const nip = greaseNipple(); nip.position.set(-60, 102 + 4, 120); st.add(nip);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 220, 48), MAT.steelGround()); shaft.rotation.x = Math.PI / 2; shaft.position.set(-60, 60, 120); st.add(shaft);
    // inelele de unsoare care apar la marginile lagărului
    const oldG = new THREE.MeshPhysicalMaterial({ color: 0x3b2f1e, roughness: 0.35, clearcoat: 0.8 });
    const newG = new THREE.MeshPhysicalMaterial({ color: 0xe0b23a, roughness: 0.3, clearcoat: 0.9 });
    ctx.rings = [-1, 1].map((s) => { const r = new THREE.Mesh(new THREE.TorusGeometry(18.5, 2.5, 12, 48), oldG); r.position.set(-60, 60, 120 + s * 26); r.scale.setScalar(0.01); st.add(r); return r; });
    ctx.newG = newG; ctx.oldG = oldG;
    const gun = greaseGun(); gun.scale.setScalar(0.6); st.add(gun);
    ctx.gun = gun;
    // pompa e cuplată vertical pe gresor
    gun.rotation.z = -Math.PI / 2;
    const tip = gun.userData.tipLocal.clone().multiplyScalar(0.6).applyEuler(gun.rotation);
    gun.position.set(-60 - tip.x, 102 + 4 + 13 - tip.y + 2, 120 - tip.z);
    gun.visible = false;
    ctx.nip = nip;
  },

  steps: [
    {
      id: 'recunoastere', title: 'Recunoaște dispozitivele și lubrifianții', points: 20,
      onShow(ctx) { ctx.stage.view([0, 480, 640], [0, 60, -150]); },
      render(el, ctx) {
        const rows = ctx.data.order.map((k, i) => ({ k, i, s: W.select(ITEMS.map((x) => x.n)) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Ce este')), rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, r.s)))));
        return { rows, showSolution() { rows.forEach((r) => r.s.set(r.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.order.map((k, i) => `${i + 1}. ${ITEMS[k].n}`).join(' · '),
    },
    {
      id: 'alegere', title: 'Alege lubrifiantul', points: 30,
      render(el, ctx) {
        const rows = ctx.data.sits.map((s) => ({ s, sel: W.select(LUB) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Situația'), h('th', {}, 'Lubrifiantul')), rows.map((r) => h('tr', {}, h('td', {}, r.s.t), h('td', {}, r.sel)))));
        return { rows, showSolution() { rows.forEach((r) => r.sel.set(r.s.a)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.sel.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.s.a).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.sits.map((s) => `${s.t} → <b>${LUB[s.a]}</b>`).join('<br>'),
    },
    {
      id: 'ordine', title: 'Ordinea operațiilor la gresare', points: 20,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORDINE.map((_, i) => i));
        const w = W.order(perm.map((i) => ORDINE[i]));
        el.append(W.note('Apasă operațiile în ordinea în care le faci.'), w);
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
      id: 'gresare', title: 'Unge lagărul cu pompa de gresare', points: 30,
      intro: 'Cuplează pompa pe gresor și apasă maneta, cursă cu cursă, urmărind marginile lagărului. Oprește-te când apare unsoarea proaspătă (galbenă), după ce a ieșit unsoarea veche (închisă la culoare).',
      render(el, ctx) {
        const d = ctx.data; let n = 0, coupled = false;
        const upd = () => {
          const old = Math.min(1, n / (d.strokes - 1));
          ctx.rings.forEach((r) => { r.scale.setScalar(Math.max(0.01, n === 0 ? 0.01 : 0.6 + 0.4 * old)); r.material = n >= d.strokes ? ctx.newG : ctx.oldG; if (n > d.strokes + 1) r.scale.setScalar(1.25); });
          cnt.textContent = `Curse: ${n}`;
        };
        const cnt = h('b', {}, 'Curse: 0');
        const couple = h('button', { type: 'button', onclick: () => { coupled = true; ctx.gun.visible = true; ctx.stage.view([220, 300, 560], [-60, 190, 120]); } }, 'Cuplează pompa pe gresor');
        const press = h('button', { type: 'button', onclick: () => {
          if (!coupled) { ctx.toast('Cuplează mai întâi pompa pe gresor.', 'bad'); return; }
          n++; const L = ctx.gun.userData.lever; L.rotation.z = 0.35; setTimeout(() => (L.rotation.z = 0), 220); upd();
        } }, 'Apasă maneta');
        const stop = W.choice(['după prima cursă', 'când apare unsoare proaspătă la margine', 'cât mai mult, ca să fie plin de unsoare']);
        const k = W.number({ unit: 'curse', width: 4 });
        el.append(h('div', { class: 'chips' }, couple, press, cnt), h('div', { class: 'q' }, '1. După câte curse a apărut unsoarea proaspătă?'), k, h('div', { class: 'q' }, '2. Când te oprești din pompat?'), stop);
        ctx.stage.view([60, 220, 380], [-60, 80, 120]);
        return { k, stop, get n() { return n; }, showSolution() { coupled = true; ctx.gun.visible = true; n = d.strokes; upd(); k.set(d.strokes); stop.setValue([1]); } };
      },
      check(ctx, api) {
        const k = api.k.value(), s = api.stop.value()[0]; if (Number.isNaN(k) || s == null) return { incomplete: true };
        const good = (k === ctx.data.strokes || (k === api.n && api.n === ctx.data.strokes + 1)) + (s === 1) + (api.n >= ctx.data.strokes && api.n <= ctx.data.strokes + 1);
        return { ok: good === 3, frac: good / 3, msg: good === 3 ? 'Lagărul este uns corect.' : (api.n > ctx.data.strokes + 1 ? 'Ai pompat prea mult – unsoarea în exces încălzește lagărul.' : `${good} din 3.`), record: { k, s, n: api.n } };
      },
      solution: (ctx) => `Unsoarea proaspătă apare după <b>${ctx.data.strokes} curse</b>; te oprești atunci.`,
    },
  ],
});
