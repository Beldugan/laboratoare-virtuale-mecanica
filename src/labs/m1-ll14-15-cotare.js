// M I · LL14 + LL15 · 13.01.2027 — Simboluri de cotare. Metode de dispunere a cotelor. Greșeli de cotare (LT)
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { Sheet } from '../core/drawing.js';
import { chamferBox, extrude } from '../core/geo.js';
import * as SH from '../models/shafts.js';
import * as MS from '../models/measuring.js';

const SYM = ['Ø … (diametru)', '□ … (pătrat)', 'R … (rază)', 'SØ … (diametrul sferei)', '… × 45° (teșitură)', 'fără simbol (lungime)'];
const METH = ['în serie (în lanț)', 'față de o bază comună (în paralel)', 'mixtă', 'supracotată (lanț închis) – greșit'];
const ERRS = [
  { k: 'contur', t: 'Linia de cotă este trasă chiar pe conturul piesei' },
  { k: 'lant', t: 'Lanț de cote închis: piesa este supracotată' },
  { k: 'phi', t: 'Lipsește simbolul Ø la cota unui diametru' },
  { k: 'orient', t: 'Cota este orientată greșit (se citește din dreapta)' },
  { k: 'axa', t: 'Axa de simetrie este folosită ca linie de cotă' },
  { k: 'dubla', t: 'Aceeași cotă este scrisă de două ori' },
  { k: 'sageti', t: 'Linia de cotă nu are săgeți' },
];
const f = (v) => String(v).replace('.', ',');

function shaftWithSquare(d) {
  const g = new THREE.Group();
  const cylL = d.L - d.Lsq;
  const sh = SH.steppedShaft([{ key: 'corp', name: 'Corp Ø', d: d.D, l: cylL, mat: 'turned' }], { chamfer: [d.ch, 0], centerHoles: 3 });
  sh.position.x = -d.L / 2 + cylL / 2;
  g.add(sh);
  const sq = new THREE.Mesh(chamferBox(d.Lsq, d.s, d.s, 0.6), MAT.steelBrushed());
  sq.position.x = d.L / 2 - d.Lsq / 2;
  g.add(sq);
  return g;
}

runLab({
  id: 'm1-ll14-15-cotare',
  module: 'Modulul I – Bazele desenului tehnic',
  week: 'S16 (LL14 + LL15)',
  date: '13.01.2027',
  title: 'Simboluri de cotare, metode de dispunere a cotelor și greșeli de cotare',
  goal: 'Folosești simbolurile de cotare (Ø, □, R, teșitură, conicitate, înclinare), recunoști metodele de dispunere a cotelor și găsești greșelile de cotare.',
  paperTask: 'Pe format A4: desenezi și cotezi piesa a) cu simbolurile corecte, apoi redesenezi corect placa din exercițiul cu greșeli (LL15).',
  teorie: `<p>Simbolul se scrie <b>înaintea</b> cotei, cu aceeași înălțime: <b>Ø</b> diametru; <b>R</b> rază; <b>□</b> latura unui pătrat; <b>SØ</b> diametrul unei sfere; <b>SR</b> raza unei sfere.</p>
<p>Teșitura la 45° se cotează simplificat: lungimea × unghiul, de exemplu <b>2 × 45°</b>; teșiturile la alte unghiuri se cotează cu două cote (lungimea și unghiul).</p>
<p><b>Conicitatea</b> C = (D − d) / L și <b>înclinarea</b> I = (H − h) / L se notează ca raport 1 : x, cu simbolul grafic orientat spre capătul mic (conicitate) sau în sensul înclinării.</p>
<h3>Metode de dispunere a cotelor</h3><ul><li><b>În serie (în lanț)</b>: cotele se înșiră una după alta; simplă, dar erorile de execuție se adună.</li><li><b>Față de o bază comună (în paralel)</b>: toate cotele pornesc de la aceeași suprafață de referință; erorile nu se mai adună.</li><li><b>Mixtă</b>: combinația celor două – cea mai folosită.</li></ul>
<p>Un lanț de cote <b>nu se închide</b>: dacă ai cotat toate treptele, nu mai cotezi și lungimea totală (sau lași una dintre trepte necotată). Altfel piesa este <b>supracotată</b>.</p>`,
  intrebari(ctx) {
    const r = ctx.rng;
    const D = r.pick([30, 40, 50]), k = r.pick([5, 10, 20]), L = r.pick([40, 60, 80, 100]);
    const d = D - L / k;
    const n = r.pick([3, 4, 5]), p = r.pick([12, 15, 20, 25]);
    return [
      { id: 'd', text: `Un con are D = ${D} mm, lungimea L = ${L} mm și conicitatea 1 : ${k}. Cât este diametrul mic d?`, u: 'mm', ans: d, tol: 0.01 },
      { id: 'L', text: `O piesă are ${n} trepte egale, fiecare de ${p} mm, cotate în serie. Ce lungime totală are piesa (cota care NU se mai trece pe desen)?`, u: 'mm', ans: n * p, tol: 0.01 },
    ];
  },
  data(rng) {
    const a = { s: rng.pick([16, 18, 20, 22]), D: rng.pick([28, 30, 32]), L: rng.pick([80, 85, 90]), Lsq: rng.pick([20, 25, 30]), ch: rng.pick([1, 1.5, 2]), R: rng.pick([2, 3]) };
    const k = rng.pick([5, 10]), Lc = rng.pick([40, 50, 60]), dc = rng.pick([16, 20, 24]);
    const cone = { k, L: Lc, d: dc, D: dc + Lc / k };
    const k2 = rng.pick([10, 20]), Lw = rng.pick([60, 80, 100]), h2 = rng.pick([10, 12, 15]);
    const wedge = { k: k2, L: Lw, h2, h1: h2 + Lw / k2 };
    const meth = rng.shuffle([0, 1, 2, 3]);
    let errs = rng.shuffle(ERRS.map((_, i) => i));
    // „linia pe contur” și „fără săgeți” s-ar desena pe aceeași cotă: nu le punem împreună
    const ic = ERRS.findIndex((e) => e.k === 'contur'), is = ERRS.findIndex((e) => e.k === 'sageti');
    errs = errs.slice(0, 4).includes(ic) && errs.slice(0, 4).includes(is) ? errs.filter((x) => x !== is).slice(0, 4) : errs.slice(0, 4);
    return { a, cone, wedge, meth, errs };
  },

  async setup(ctx) {
    const { a, cone, wedge } = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { bench: 'lab', camPos: [0, 300, 330], target: [0, 20, 20] });
    // foaie A4 pe planșetă
    const board = new THREE.Mesh(chamferBox(420, 14, 300, 2), MAT.varnishedWood());
    board.position.set(0, 7, -120); st.add(board);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(297, 210), new THREE.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.95 }));
    paper.rotation.x = -Math.PI / 2; paper.position.set(0, 14.1, -120); st.add(paper);
    // piesele din atelier
    const p1 = shaftWithSquare(a); p1.position.set(-150, a.D / 2, 70); st.add(p1);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(cone.d / 2, cone.D / 2, cone.L, 72), MAT.steelTurned());
    c.rotation.z = Math.PI / 2; c.position.set(10, cone.D / 2, 80); c.name = 'Con';
    st.add(c);
    const ws = new THREE.Shape();
    ws.moveTo(0, 0); ws.lineTo(wedge.L, 0); ws.lineTo(wedge.L, wedge.h2); ws.lineTo(0, wedge.h1); ws.closePath();
    const w = new THREE.Mesh(extrude(ws, 30, 0.4, 1), MAT.steelBrushed());
    w.position.set(100, 0, 80); w.name = 'Piesă înclinată';
    st.add(w);
    const cal = MS.caliper({ opening: a.D }); cal.rotation.x = -Math.PI / 2;
    const cw = new THREE.Group(); cw.add(cal); cw.position.set(-60, 2, 170); st.add(cw);
    ctx.p1 = p1; ctx.cone3d = c; ctx.wedge3d = w;
    st.pickable(p1, () => ctx.info('Piesa a): arbore cu capăt pătrat', 'Porțiune cilindrică, capăt pătrat (suprafețe plane), teșitură la capăt și racordare între trepte.'));
    st.pickable(c, () => ctx.info('Con', 'Conicitatea C = (D − d) / L.'));
    st.pickable(w, () => ctx.info('Piesă înclinată', 'Înclinarea I = (H − h) / L.'));
  },

  steps: [
    {
      id: 'simboluri', title: 'Simbolurile de cotare (LL14)', points: 25,
      intro: 'Piesa a) este pe banc (atinge-o). În desen lipsesc simbolurile: alege pentru fiecare cotă simbolul corect. Reține: simbolul se scrie <b>înaintea</b> cotei, cu aceeași înălțime.',
      render(el, ctx) {
        const { a } = ctx.data;
        const s = new Sheet({ w: 118, h: 64, scale: 4, textSize: 5 });
        const x0 = 12, y0 = 30, D = a.D * 0.9, S = a.s * 0.9, L = a.L * 1.0, Lsq = a.Lsq;
        const cylL = L - Lsq;
        // vederea: corp cilindric + capăt pătrat (diagonale = suprafețe plane)
        s.poly([[x0 + a.ch, y0 - D / 2], [x0 + cylL, y0 - D / 2], [x0 + cylL, y0 - S / 2], [x0 + L, y0 - S / 2], [x0 + L, y0 + S / 2], [x0 + cylL, y0 + S / 2], [x0 + cylL, y0 + D / 2], [x0 + a.ch, y0 + D / 2], [x0, y0 + D / 2 - a.ch], [x0, y0 - D / 2 + a.ch]]);
        s.line(x0 + a.ch, y0 - D / 2, x0 + a.ch, y0 + D / 2, 'thick');
        s.line(x0 + cylL, y0 - S / 2, x0 + L, y0 + S / 2, 'thin'); s.line(x0 + cylL, y0 + S / 2, x0 + L, y0 - S / 2, 'thin');
        s.line(x0 - 4, y0, x0 + L + 4, y0, 'axis');
        s.dim(x0, y0 - D / 2, x0 + L, y0 - D / 2, -10, `[5] ${a.L}`);
        s.dim(x0 + cylL - 6, y0 - D / 2, x0 + cylL - 6, y0 + D / 2, 0, `[1] ${a.D}`, { horizontal: false });
        s.dim(x0 + L, y0 - S / 2, x0 + L, y0 + S / 2, 10, `[2] ${a.s}`, { horizontal: false });
        s.leaderDim(x0 + a.ch / 2, y0 + D / 2 - a.ch / 2, x0 + 14, y0 + D / 2 + 12, `[3] ${f(a.ch)}`);
        s.leaderDim(x0 + cylL - 0.5, y0 + S / 2 + 0.8, x0 + cylL + 10, y0 + D / 2 + 12, `[4] ${a.R}`);
        s.mount(el);
        const items = [
          { n: 1, txt: `${a.D}`, ans: 0 }, { n: 2, txt: `${a.s}`, ans: 1 }, { n: 3, txt: `${f(a.ch)}`, ans: 4 }, { n: 4, txt: `${a.R}`, ans: 2 }, { n: 5, txt: `${a.L}`, ans: 5 },
        ];
        const sels = items.map(() => W.select(SYM));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Cota'), h('th', {}, 'Simbolul')),
          items.map((it, i) => h('tr', {}, h('td', {}, `[${it.n}] ${it.txt}`), h('td', {}, sels[i])))));
        ctx.stage.focus(ctx.p1, { dist: 220, dir: [0.2, 0.8, 0.8] });
        return { items, sels, showSolution() { sels.forEach((s, i) => s.set(items[i].ans)); } };
      },
      check(ctx, api) {
        const v = api.sels.map((x) => x.valueIdx());
        if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => x === api.items[i].ans).length;
        return { ok: good === 5, frac: good / 5, msg: `${good} din 5 corecte.`, record: v };
      },
      solution: (ctx) => { const a = ctx.data.a; return `[1] <b>Ø${a.D}</b> · [2] <b>□${a.s}</b> · [3] <b>${f(a.ch)} × 45°</b> · [4] <b>R${a.R}</b> · [5] <b>${a.L}</b> (lungime, fără simbol)`; },
    },
    {
      id: 'conicitate', title: 'Conicitatea și înclinarea (datele tale)', points: 20,
      intro: 'Conicitatea C = (D − d) / L; înclinarea I = (H − h) / L. Rezultatul se scrie ca raport <b>1 : x</b>, cu simbolul orientat spre capătul mic (la con) sau în sensul înclinării.',
      render(el, ctx) {
        const { cone, wedge } = ctx.data;
        const c1 = W.number({ unit: '', width: 4 }), c2 = W.number({ unit: '', width: 4 });
        el.append(h('div', { class: 'q' }, `Conul de pe banc: D = ${cone.D} mm, d = ${cone.d} mm, L = ${cone.L} mm. Conicitatea = 1 : `, c1),
          h('div', { class: 'q' }, `Piesa înclinată: H = ${wedge.h1} mm, h = ${wedge.h2} mm, L = ${wedge.L} mm. Înclinarea = 1 : `, c2));
        const q = W.choice(['spre capătul mic al conului', 'spre capătul mare al conului', 'oricum, nu contează']);
        el.append(h('div', { class: 'q' }, 'Simbolul conicității se orientează:'), q);
        ctx.stage.view([60, 160, 260], [50, 10, 80]);
        return { c1, c2, q, showSolution() { c1.set(cone.k); c2.set(wedge.k); q.setValue([0]); } };
      },
      check(ctx, api) {
        const v1 = api.c1.value(), v2 = api.c2.value(), q = api.q.value()[0];
        if (Number.isNaN(v1) || Number.isNaN(v2) || q == null) return { incomplete: true };
        const good = [Math.abs(v1 - ctx.data.cone.k) < 0.01, Math.abs(v2 - ctx.data.wedge.k) < 0.01, q === 0].filter(Boolean).length;
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3 corecte.`, record: [v1, v2, q] };
      },
      solution: (ctx) => { const { cone, wedge } = ctx.data; return `C = (${cone.D} − ${cone.d}) / ${cone.L} = ${cone.D - cone.d}/${cone.L} = <b>1 : ${cone.k}</b> · I = (${wedge.h1} − ${wedge.h2}) / ${wedge.L} = <b>1 : ${wedge.k}</b> · simbolul spre capătul mic.`; },
    },
    {
      id: 'metode', title: 'Metode de dispunere a cotelor (LL15)', points: 25,
      intro: 'Aceeași piesă în trepte (70 × 30, trepte la 25 și 50 mm) este cotată în patru feluri. Recunoaște metoda fiecărei variante.',
      render(el, ctx) {
        const draw = (kind) => {
          const s = new Sheet({ w: 92, h: 48, scale: 3.2, textSize: 5 });
          const x0 = 14, y0 = 26;
          s.poly([[x0, y0 - 15], [x0 + 25, y0 - 15], [x0 + 25, y0 - 11], [x0 + 50, y0 - 11], [x0 + 50, y0 - 7], [x0 + 70, y0 - 7], [x0 + 70, y0 + 7], [x0 + 50, y0 + 7], [x0 + 50, y0 + 11], [x0 + 25, y0 + 11], [x0 + 25, y0 + 15], [x0, y0 + 15]]);
          s.line(x0 + 25, y0 - 11, x0 + 25, y0 + 11, 'thick'); s.line(x0 + 50, y0 - 7, x0 + 50, y0 + 7, 'thick');
          s.line(x0 - 4, y0, x0 + 74, y0, 'axis');
          const yb = y0 - 15;
          if (kind === 0) { s.dim(x0, yb, x0 + 25, yb, -6, '25'); s.dim(x0 + 25, yb, x0 + 50, yb, -6, '25'); s.dim(x0 + 50, yb, x0 + 70, yb, -6, '20'); }
          if (kind === 1) { s.dim(x0, yb, x0 + 25, yb, -5, '25'); s.dim(x0, yb, x0 + 50, yb, -11, '50'); s.dim(x0, yb, x0 + 70, yb, -17, '70'); }
          if (kind === 2) { s.dim(x0, yb, x0 + 25, yb, -5, '25'); s.dim(x0 + 25, yb, x0 + 50, yb, -5, '25'); s.dim(x0, yb, x0 + 70, yb, -12, '70'); }
          if (kind === 3) { s.dim(x0, yb, x0 + 25, yb, -5, '25'); s.dim(x0 + 25, yb, x0 + 50, yb, -5, '25'); s.dim(x0 + 50, yb, x0 + 70, yb, -5, '20'); s.dim(x0, yb, x0 + 70, yb, -12, '70'); }
          return s;
        };
        const sels = ctx.data.meth.map((kind, i) => {
          el.append(h('div', { class: 'q' }, `Varianta ${String.fromCharCode(65 + i)}`));
          draw(kind).mount(el);
          const sel = W.select(METH);
          el.append(sel);
          return sel;
        });
        const base = W.choice(['fața frontală din stânga a piesei', 'axa piesei', 'fața din dreapta a treptei din mijloc']);
        el.append(h('div', { class: 'q' }, 'La cotarea în paralel, care este baza de cotare?'), base);
        return { sels, base, showSolution() { sels.forEach((s, i) => s.set(ctx.data.meth[i])); base.setValue([0]); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx()), b = api.base.value()[0];
        if (v.some((x) => x < 0) || b == null) return { incomplete: true };
        const good = v.filter((x, i) => x === ctx.data.meth[i]).length + (b === 0 ? 1 : 0);
        return { ok: good === 5, frac: good / 5, msg: `${good} din 5 corecte.`, record: v };
      },
      solution: (ctx) => ctx.data.meth.map((k, i) => `Varianta ${String.fromCharCode(65 + i)}: <b>${METH[k]}</b>`).join('<br>') + '<br>Baza: <b>fața frontală din stânga</b>. La cotarea în serie erorile se adună; un lanț închis înseamnă supracotare.',
    },
    {
      id: 'greseli', title: 'Găsește greșelile de cotare (LL15)', points: 30,
      intro: 'Placa de mai jos are <b>patru greșeli de cotare</b>, marcate cu numere roșii. Pentru fiecare număr alege regula încălcată.',
      render(el, ctx) {
        const E = ctx.data.errs.map((i) => ERRS[i].k);
        const has = (k) => E.includes(k);
        const num = (k) => E.indexOf(k) + 1;
        const s = new Sheet({ w: 132, h: 92, scale: 3.6, textSize: 5 });
        const x0 = 26, y0 = 24, Lp = 80, Hp = 50;
        s.poly([[x0, y0], [x0 + Lp, y0], [x0 + Lp, y0 + Hp], [x0, y0 + Hp]]);
        const cx = x0 + 40, cy = y0 + 25;
        s.circle(cx, cy, 10, 'thick');
        s.line(cx - 15, cy, cx + 15, cy, 'axis'); s.line(cx, cy - 15, cx, cy + 15, 'axis');
        // lungimea 80
        if (has('contur')) { s.dim(x0, y0, x0 + Lp, y0, 0, '80'); s.badge(x0 + 62, y0 - 6, num('contur')); }
        else if (has('sageti')) {
          const g = s.dim(x0, y0, x0 + Lp, y0, -8, '80');
          g.querySelectorAll('line').forEach((l) => { l.removeAttribute('marker-start'); l.removeAttribute('marker-end'); });
          s.badge(x0 + 62, y0 - 14, num('sageti'));
        } else s.dim(x0, y0, x0 + Lp, y0, -8, '80');
        // înălțimea 50
        if (has('orient')) {
          const g = s.dim(x0, y0, x0, y0 + Hp, -8, '50', { horizontal: false });
          const t = g.querySelector('text'); const tr = t.getAttribute('transform').replace('rotate(-90', 'rotate(90'); t.setAttribute('transform', tr);
          s.badge(x0 - 16, y0 + 40, num('orient'));
        } else s.dim(x0, y0, x0, y0 + Hp, -8, '50', { horizontal: false });
        if (has('dubla')) { s.dim(x0 + Lp, y0, x0 + Lp, y0 + Hp, 8, '50', { horizontal: false }); s.badge(x0 + Lp + 16, y0 + 40, num('dubla')); }
        // poziția găurii: 40 de la stânga
        if (has('axa')) {
          s.add('line', { x1: s.X(x0), y1: s.Y(cy), x2: s.X(cx), y2: s.Y(cy), ...s.style('thin'), 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' });
          s.text(x0 + 20, cy + 1.2, '40');
          s.badge(x0 + 8, cy + 6, num('axa'));
        } else s.dim(x0, y0 + Hp, cx, y0 + Hp, 8, '40');
        s.dim(x0 + Lp, y0, x0 + Lp, cy, has('dubla') ? 18 : 8, '25', { horizontal: false });
        // diametrul găurii
        s.leaderDim(cx + 7, cy + 7, cx + 24, cy + 30, has('phi') ? '20' : 'Ø20');
        if (has('phi')) s.badge(cx + 40, cy + 36, num('phi'));
        // lanț pe sus
        if (has('lant')) {
          s.dim(x0, y0 + Hp, cx - 10, y0 + Hp, 16, '30'); s.dim(cx - 10, y0 + Hp, cx + 10, y0 + Hp, 16, '20'); s.dim(cx + 10, y0 + Hp, x0 + Lp, y0 + Hp, 16, '30');
          s.badge(x0 + Lp + 8, y0 + Hp + 18, num('lant'));
        }
        s.mount(el);
        const sels = E.map(() => W.select(ERRS.map((e) => e.t)));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Regula încălcată')),
          sels.map((sl, i) => h('tr', {}, h('td', {}, h('b', { style: 'color:#c62828' }, String(i + 1))), h('td', {}, sl)))));
        return { sels, E, showSolution() { sels.forEach((s, i) => s.set(ctx.data.errs[i])); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx());
        if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => ERRS[x].k === api.E[i]).length;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4 greșeli identificate corect.`, record: v };
      },
      solution: (ctx) => ctx.data.errs.map((i, n) => `${n + 1}: <b>${ERRS[i].t}</b>`).join('<br>'),
    },
  ],
});
