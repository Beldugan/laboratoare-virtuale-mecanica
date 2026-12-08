// M I · LL28 · 19.05.2027 — Scări de reprezentare. Alegerea scării și a formatului (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import * as MK from '../models/marking.js';
import { chamferBox } from '../core/geo.js';

const SCARI = ['1:1', '1:2', '1:3', '1:5', '1:7', '1:10', '2:1', '3:1', '5:1', '10:1', '1:4', '1:20'];
const STD = new Set(['1:1', '1:2', '1:5', '1:10', '1:20', '2:1', '5:1', '10:1']);
const sval = (s) => { const [a, b] = s.split(':').map(Number); return a / b; };
const PX = 5; // px/mm pe foaie

function sheetTexture(d) {
  const c = document.createElement('canvas'); c.width = 210 * PX; c.height = 297 * PX; const x = c.getContext('2d');
  x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#111'; x.lineWidth = 0.7 * PX; x.strokeRect(20 * PX, 10 * PX, 180 * PX, 277 * PX); // chenar
  // indicatorul
  const ix = 20, iy = 287 - 30;
  x.lineWidth = 0.5 * PX; x.strokeRect(ix * PX + 60 * PX, iy * PX, 120 * PX, 30 * PX);
  x.beginPath(); x.moveTo((ix + 60) * PX, (iy + 15) * PX); x.lineTo((ix + 180) * PX, (iy + 15) * PX); x.moveTo((ix + 140) * PX, iy * PX); x.lineTo((ix + 140) * PX, (iy + 30) * PX); x.stroke();
  x.fillStyle = '#111'; x.font = `italic ${4.5 * PX}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(d.name, (ix + 100) * PX, (iy + 7.5) * PX); x.fillText('Liceul Tehnologic', (ix + 100) * PX, (iy + 22.5) * PX);
  x.font = `italic ${4 * PX}px Arial`; x.fillText(`Scara ${d.scale}`, (ix + 160) * PX, (iy + 7.5) * PX); x.fillText('A4', (ix + 160) * PX, (iy + 22.5) * PX);
  // vederea din față a piesei (desenată la scară), cu cota de înălțime scrisă, lungimea necotată
  const S = sval(d.scale); const Ld = d.L * S, Hd = d.H * S;
  const ox = d.ox, oy = d.oy;
  x.lineWidth = 0.7 * PX; x.strokeRect(ox * PX, (oy - Hd) * PX, Ld * PX, Hd * PX);
  // gaura (vedere) și axe
  x.lineWidth = 0.35 * PX; x.setLineDash([12 * PX / 5, 2 * PX / 5, 1 * PX / 5, 2 * PX / 5]);
  x.beginPath(); x.moveTo((ox - 4) * PX, (oy - Hd / 2) * PX); x.lineTo((ox + Ld + 4) * PX, (oy - Hd / 2) * PX); x.stroke(); x.setLineDash([]);
  x.lineWidth = 0.7 * PX; x.beginPath(); x.arc((ox + Ld * 0.25) * PX, (oy - Hd / 2) * PX, Hd * 0.18 * PX, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc((ox + Ld * 0.75) * PX, (oy - Hd / 2) * PX, Hd * 0.18 * PX, 0, Math.PI * 2); x.stroke();
  // cota de înălțime (valoarea reală!)
  x.lineWidth = 0.25 * PX; const cx = ox - 8;
  x.beginPath(); x.moveTo((ox - 2) * PX, oy * PX); x.lineTo((cx - 2) * PX, oy * PX); x.moveTo((ox - 2) * PX, (oy - Hd) * PX); x.lineTo((cx - 2) * PX, (oy - Hd) * PX); x.moveTo(cx * PX, oy * PX); x.lineTo(cx * PX, (oy - Hd) * PX); x.stroke();
  x.save(); x.translate((cx - 2) * PX, (oy - Hd / 2) * PX); x.rotate(-Math.PI / 2); x.font = `italic ${3.5 * PX}px Arial`; x.fillText(String(d.H), 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

runLab({
  id: 'm1-ll28-scari',
  module: 'Modulul I – Desen tehnic',
  week: 'LL28',
  date: '19.05.2027',
  title: 'Scări de reprezentare. Alegerea scării și a formatului',
  goal: 'Recunoști scările standardizate, transformi dimensiunile reale în dimensiuni desenate și invers (măsurând pe desen cu rigla) și alegi scara și așezarea proiecțiilor pe formatul A4.',
  paperTask: 'Calculează în caiet dimensiunile desenate ale piesei tale la scara aleasă și distanțele de amplasare a proiecțiilor pe A4.',
  teorie: `<p><b>Scara</b> = raportul dintre dimensiunea desenată și dimensiunea reală: <b>D<sub>d</sub> = D<sub>r</sub> × S</b>. Scări standardizate (SR EN ISO 5455): de mărire <b>2:1, 5:1, 10:1</b> (20:1, 50:1…), mărime naturală <b>1:1</b>, de micșorare <b>1:2, 1:5, 1:10</b> (1:20, 1:50…). Scara se scrie în indicator; o scară diferită pentru un detaliu se scrie lângă notarea detaliului.</p>
<p><b>Pe desen se cotează întotdeauna dimensiunea reală</b>, indiferent de scară.</p>
<p><b>Alegerea scării</b>: se preferă 1:1; se alege cea mai mare scară standardizată la care proiecțiile încap pe format, cu spații suficiente pentru cote. <b>Amplasarea</b> pe lățime: spațiul dintre proiecții și margini x = (lungimea utilă − suma dimensiunilor proiecțiilor) / (n + 1), unde n = numărul proiecțiilor pe acel rând. La A4 vertical, lățimea utilă e 180 mm (210 − 20 − 10).</p>`,
  data(rng) {
    const pick = rng.pick([
      { name: 'PLACĂ DE BAZĂ', L: 300, H: 120, B: 60 },
      { name: 'SUPORT', L: 240, H: 100, B: 80 },
      { name: 'BRIDĂ', L: 150, H: 60, B: 40 },
      { name: 'PLĂCUȚĂ', L: 60, H: 30, B: 20 },
    ]);
    const scale = pick.L >= 200 ? rng.pick(['1:2', '1:5']) : pick.L >= 100 ? rng.pick(['1:1', '1:2']) : rng.pick(['1:1', '2:1']);
    const S = sval(scale);
    const ox = 105 - (pick.L * S) / 2, oy = 120;
    // alegerea scării pentru amplasarea a două proiecții (față L × H și lateral B × H) pe lățimea 180
    const lay = rng.pick([
      { L: 320, B: 120 }, { L: 140, B: 60 }, { L: 70, B: 30 }, { L: 200, B: 100 }, { L: 45, B: 25 },
    ]);
    const cands = ['5:1', '2:1', '1:1', '1:2', '1:5', '1:10'];
    const best = cands.find((s) => (180 - (lay.L + lay.B) * sval(s)) / 3 >= 20);
    const conv = rng.shuffle([[rng.pick([45, 80, 125]), rng.pick(['1:5', '1:2', '2:1'])], [rng.pick([12, 18, 25]), rng.pick(['5:1', '2:1'])]]);
    return { ...pick, scale, ox, oy, lay, best, conv };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const D = r.pick([350, 420, 600]);
    return [
      { id: 'dd', text: `Ce lungime are pe desen o latură reală de ${D} mm desenată la scara 1:5?`, u: 'mm', ans: D / 5, tol: 0.01 },
      { id: 'cota', text: `Ce valoare se scrie în cota acelei laturi pe desen?`, u: 'mm', ans: D, tol: 0 },
    ];
  },
  varianta: (ctx) => `Desenul: ${ctx.data.name} la scara ${ctx.data.scale}; amplasare: piesă ${ctx.data.lay.L} × … cu lateral ${ctx.data.lay.B}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 560, 420], target: [0, 0, 60], bench: 'wood', minDist: 30 });
    const board = new THREE.Mesh(chamferBox(500, 18, 380, 3), new THREE.MeshStandardMaterial({ color: 0xe8dcc2, roughness: 0.8 })); board.position.y = 9; st.add(board);
    const top = 18.05;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(210, 297), new THREE.MeshStandardMaterial({ map: sheetTexture(d), roughness: 0.9 }));
    sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, top, 0); st.add(sheet);
    // colțul stânga-sus al foii în lume: (−105, top, −148,5); un punct (sx, sz) de pe foaie → (−105 + sx, top, −148,5 + sz)
    ctx.sheetPt = (sx, sz) => new THREE.Vector3(-105 + sx, top, -148.5 + sz);
    const rule = MK.steelRule(300); st.add(rule); rule.position.set(170, top + 0.6, 0); rule.rotation.y = Math.PI / 2; ctx.rule = rule;
    // piesa reală, lângă planșetă
    const part = new THREE.Mesh(chamferBox(d.L, d.B, d.H, 1), MAT.millScaleSteel()); part.rotation.x = 0; part.position.set(0, d.B / 2, 260 + d.H / 2); st.add(part);
    st.label(part, `${d.name} (piesa reală)`, { offset: [0, d.B / 2 + 10, 0] });
    ctx.measure = () => {
      const S = sval(d.scale); const Ld = d.L * S;
      const p0 = ctx.sheetPt(d.ox, d.oy);
      rule.rotation.set(0, 0, 0);
      rule.position.set(p0.x + 150, top + 0.55, p0.z + 12.5);
      st.view([p0.x + Ld / 2, top + Math.max(80, Ld * 0.9), p0.z + 40], [p0.x + Ld / 2, top, p0.z + 5]);
    };
  },

  steps: [
    {
      id: 'standard', title: 'Scările standardizate', points: 15,
      render(el) {
        const m = W.choice(SCARI, { multi: true });
        el.append(h('div', { class: 'q' }, 'Bifează toate scările standardizate:'), m);
        return { m, showSolution() { m.setValue(SCARI.map((s, i) => (STD.has(s) ? i : -1)).filter((i) => i >= 0)); } };
      },
      check(ctx, api) {
        const v = api.m.value(); if (!v.length) return { incomplete: true };
        const good = SCARI.filter((s, i) => v.includes(i) === STD.has(s)).length;
        return { ok: good === SCARI.length, frac: good / SCARI.length, msg: `${good} din ${SCARI.length} corect clasificate.`, record: v };
      },
      solution: () => [...STD].join(' · '),
    },
    {
      id: 'conversie', title: 'Dimensiune desenată ↔ dimensiune reală', points: 20,
      render(el, ctx) {
        const [a, b] = ctx.data.conv;
        const i1 = W.number({ width: 5 }), i2 = W.number({ width: 5 });
        el.append(h('div', { class: 'q' }, `1. O latură reală de ${a[0]} mm se desenează la scara ${a[1]}. Lungimea pe desen:`), i1,
          h('div', { class: 'q' }, `2. Pe un desen la scara ${b[1]}, o latură măsoară ${fmt(b[0] * sval(b[1]))} mm. Dimensiunea reală:`), i2);
        return { i1, i2, showSolution() { i1.set(+(a[0] * sval(a[1])).toFixed(2)); i2.set(b[0]); } };
      },
      check(ctx, api) {
        const [a, b] = ctx.data.conv; const v1 = api.i1.value(), v2 = api.i2.value(); if (Number.isNaN(v1) || Number.isNaN(v2)) return { incomplete: true };
        const good = (Math.abs(v1 - a[0] * sval(a[1])) < 0.01) + (Math.abs(v2 - b[0]) < 0.01);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [v1, v2] };
      },
      solution: (ctx) => { const [a, b] = ctx.data.conv; return `${a[0]} × ${sval(a[1])} = <b>${fmt(a[0] * sval(a[1]))} mm</b> · ${fmt(b[0] * sval(b[1]))} / ${sval(b[1])} = <b>${b[0]} mm</b>`; },
    },
    {
      id: 'masurare', title: 'Măsoară pe desen și află dimensiunea reală', points: 30,
      intro: 'Lungimea piesei nu e cotată pe desen. Așază rigla pe latura de jos a vederii, citește lungimea desenată, apoi calculează lungimea reală (scara e în indicator).',
      render(el, ctx) {
        const ld = W.number({ width: 5 }), lr = W.number({ width: 5 }), sc = W.select(['1:1', '1:2', '1:5', '2:1']);
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.measure() }, 'Așază rigla'), h('button', { type: 'button', onclick: () => ctx.stage.view([60, 120, 230], [60, 18, 120]) }, 'Privește indicatorul')),
          h('div', { class: 'q' }, 'Scara din indicator:'), sc, h('div', { class: 'q' }, 'Lungimea desenată ='), ld, h('div', { class: 'q' }, 'Lungimea reală ='), lr);
        ctx.stage.view([0, 560, 420], [0, 0, 60]);
        const d = ctx.data;
        return { ld, lr, sc, showSolution() { sc.set(['1:1', '1:2', '1:5', '2:1'].indexOf(d.scale)); ld.set(+(d.L * sval(d.scale)).toFixed(2)); lr.set(d.L); } };
      },
      check(ctx, api) {
        const d = ctx.data; const S = sval(d.scale);
        const a = api.ld.value(), b = api.lr.value(), c = api.sc.valueIdx(); if (Number.isNaN(a) || Number.isNaN(b) || c < 0) return { incomplete: true };
        const good = (['1:1', '1:2', '1:5', '2:1'][c] === d.scale) + (Math.abs(a - d.L * S) <= 0.5) + (Math.abs(b - d.L) <= 0.5 / S + 0.01);
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3.`, record: [a, b, c] };
      },
      solution: (ctx) => { const d = ctx.data; return `Scara ${d.scale}; desenat ${fmt(d.L * sval(d.scale))} mm → real <b>${d.L} mm</b>`; },
    },
    {
      id: 'amplasare', title: 'Alege scara și amplasează proiecțiile pe A4', points: 35,
      render(el, ctx) {
        const { L, B } = ctx.data.lay;
        const sc = W.select(['5:1', '2:1', '1:1', '1:2', '1:5', '1:10']);
        const x = W.number({ width: 5 });
        el.append(W.note(`O piesă trebuie reprezentată în vederea din față (lungime ${L} mm) și vederea laterală (lățime ${B} mm), pe același rând, pe A4 vertical (lățime utilă 180 mm). Între proiecții și margini trebuie să rămână cel puțin 20 mm pentru cote.`),
          h('div', { class: 'q' }, '1. Cea mai mare scară standardizată potrivită:'), sc, h('div', { class: 'q' }, '2. La această scară, distanța x = (180 − suma) / 3 ='), x);
        const best = ctx.data.best;
        return { sc, x, showSolution() { sc.set(['5:1', '2:1', '1:1', '1:2', '1:5', '1:10'].indexOf(best)); x.set(+((180 - (L + B) * sval(best)) / 3).toFixed(1)); } };
      },
      check(ctx, api) {
        const { L, B } = ctx.data.lay; const best = ctx.data.best;
        const s = api.sc.valueIdx(), x = api.x.value(); if (s < 0 || Number.isNaN(x)) return { incomplete: true };
        const want = (180 - (L + B) * sval(best)) / 3;
        // x se acceptă și calculat corect pentru scara aleasă de elev (eroarea nu se depunctează de două ori)
        const wantAles = (180 - (L + B) * sval(['5:1', '2:1', '1:1', '1:2', '1:5', '1:10'][s])) / 3;
        const good = (['5:1', '2:1', '1:1', '1:2', '1:5', '1:10'][s] === best) + (Math.abs(x - want) <= 0.2 || Math.abs(x - wantAles) <= 0.2);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [s, x] };
      },
      solution: (ctx) => { const { L, B } = ctx.data.lay; const b = ctx.data.best; return `Scara <b>${b}</b>; x = (180 − ${fmt((L + B) * sval(b))}) / 3 ≈ <b>${fmt((180 - (L + B) * sval(b)) / 3, 1)} mm</b>`; },
    },
  ],
});
