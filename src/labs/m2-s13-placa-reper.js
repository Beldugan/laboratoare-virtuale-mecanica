// M II · S13 · 07.12.2026 — Studiul desenului plăcii-reper. Fișa de trasare (LT, 1 oră)
import * as THREE from 'three';
import { runLab, h, W, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import * as MK from '../models/marking.js';
import * as MS from '../models/measuring.js';
import { chamferBox } from '../core/geo.js';
import { Sheet } from '../core/drawing.js';

// ---- geometria plăcii-reper (desenul de la S13; aceeași piesă ca în atelier) ----
const P = { L: 90, B: 55, t: 6, semi: [92, 57], holes: [[15, 15], [75, 15], [15, 40], [75, 40]], d: 8.5, ch: 10 };

function drawPlate(el, { highlightBases = false } = {}) {
  const s = new Sheet({ w: 135, h: 92, scale: 4.2, textSize: 4.5 });
  const ox = 22, oy = 16; // originea piesei (colțul stânga-jos)
  const c = P.ch;
  s.poly([[ox, oy], [ox + P.L, oy], [ox + P.L, oy + P.B - c], [ox + P.L - c, oy + P.B], [ox, oy + P.B]], 'thick');
  // axele de simetrie ale plăcii
  s.line(ox + P.L / 2, oy - 4, ox + P.L / 2, oy + P.B + 4, 'axis');
  s.line(ox - 4, oy + P.B / 2, ox + P.L + 4, oy + P.B / 2, 'axis');
  for (const [x, y] of P.holes) { s.circle(ox + x, oy + y, P.d / 2, 'thick'); s.holeAxes(ox + x, oy + y, P.d / 2); }
  // cote față de bazele de jos și din stânga
  s.dim(ox, oy, ox + 15, oy, -6, '15');
  s.dim(ox, oy, ox + 75, oy, -12, '75');
  s.dim(ox, oy, ox + P.L, oy, -18, '90');
  s.dim(ox, oy, ox, oy + 15, -6, '15', { horizontal: false });
  s.dim(ox, oy, ox, oy + 40, -12, '40', { horizontal: false });
  s.dim(ox, oy, ox, oy + P.B, -18, '55', { horizontal: false });
  s.leaderDim(ox + 15 + 3, oy + 40 + 3, ox + 26, oy + P.B + 8, '4 găuri Ø8,5');
  s.leaderDim(ox + P.L - c / 2 + 0.5, oy + P.B - c / 2 + 0.5, ox + P.L + 3, oy + P.B + 8, '10×45°');
  s.text(ox + P.L / 2, oy + P.B + 17, 'Placă-reper · S235JR · grosime 6 · toleranțe generale ±0,2', { size: 3.2, italic: false });
  if (highlightBases) {
    s.line(ox, oy, ox + P.L, oy, 'red'); s.line(ox, oy, ox, oy + P.B - 0.01, 'red');
  }
  return s.mount(el);
}

const PHASES = [
  'Vopsirea suprafeței',
  'Trasarea liniilor de bază',
  'Trasarea liniilor paralele la cotele 15 și 75, respectiv 15 și 40',
  'Trasarea axelor de simetrie',
  'Trasarea teșiturii 10 × 45°',
  'Punctarea centrelor găurilor',
  'Trasarea cercurilor Ø8,5',
  'Punctarea contururilor',
];
const SDV = [
  'soluție de sulfat de cupru și pensulă',
  'trasator paralel pe placa de trasat',
  'echer, riglă și ac de trasat',
  'compas de trasat',
  'punctator și ciocan de 200 g',
  'șubler',
  'pilă plată',
  'fierăstrău de mână',
];
const SDV_OK = [[0], [1, 2], [1, 2], [1, 2], [2], [4], [3], [4]];

const QUESTIONS = [
  { id: 'gab', q: 'Dimensiunile de gabarit ale piesei finite (lungime × lățime)', ans: [90, 55], two: true },
  { id: 'dx', q: 'Distanța dintre centrele găurilor, pe orizontală', ans: [60] },
  { id: 'dy', q: 'Distanța dintre centrele găurilor, pe verticală', ans: [25] },
  { id: 'r75', q: 'Cota centrelor găurilor din dreapta, măsurată de la baza din stânga', ans: [75] },
  { id: 'r40', q: 'Cota centrelor găurilor de sus, măsurată de la baza de jos', ans: [40] },
  { id: 'ad', q: 'Adaosul de prelucrare pe o latură (semifabricat 92 × 57 × 6)', ans: [1] },
  { id: 'ax', q: 'Distanța de la baza din stânga la axa de simetrie verticală a plăcii', ans: [45] },
  { id: 'diag', q: 'Distanța dintre centrele a două găuri opuse pe diagonală (teorema lui Pitagora)', ans: [65] },
  { id: 'ch', q: 'Lungimea catetei teșiturii', ans: [10] },
];
const TOL_COTES = [15, 25, 40, 45, 55, 60, 75, 90];

runLab({
  id: 'm2-s13-placa-reper',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S13',
  date: '07.12.2026',
  title: 'Placa-reper: citirea desenului, bazele și fișa de trasare',
  goal: 'Citești desenul plăcii-reper, alegi bazele de trasare, stabilești ordinea fazelor și SDV-urile și trasezi virtual liniile cu trasatorul paralel.',
  paperTask: 'Fișa de trasare (nr. – faza – SDV – cota – controlul) se trece în caietul de practică; în atelier (IP) trasezi placa-reper reală pe semifabricatul 92 × 57 × 6.',
  teorie: `<p><b>Trasarea</b> este operația prin care se transpun pe semifabricat, prin linii și puncte, contururile și axele piesei din desen. Liniile trasate arată unde se taie, se pilește sau se găurește. Trasarea poate fi <b>plană</b> (pe o singură suprafață – plăci, table) sau <b>spațială</b> (pe mai multe fețe ale unei piese).</p>
<h3>SDV-uri pentru trasare</h3><ul><li><b>placa (masa) de trasat</b> – suprafața de referință, din fontă șăbuită;</li><li><b>acul de trasat</b> – vârf din oțel călit;</li><li><b>punctatorul</b> – vârf conic la 60°, pentru marcarea liniilor și a centrelor găurilor;</li><li><b>compasul de trasat</b> – pentru cercuri, cu un vârf în punctaj;</li><li><b>trasatorul paralel</b> – ac reglabil pe o coloană gradată, trasează linii paralele cu placa;</li><li>echerul, rigla, șublerul; prisme și cale; ciocanul de 200 g.</li></ul>
<h3>Pregătirea semifabricatului</h3><p>Curățare, îndreptare, apoi vopsirea suprafeței ca liniile să se vadă: soluție de cretă (suprafețe brute), <b>soluție de sulfat de cupru</b> (suprafețe prelucrate de oțel – strat arămiu), lac de trasare (piese precise).</p>
<h3>Bazele de trasare</h3><p>Linii sau suprafețe de la care se măsoară toate cotele – de regulă o muchie prelucrată sau o axă de simetrie. <b>Trasarea pornește de la aceeași bază ca și cotarea</b> (legătura cu Modulul I).</p>
<div class="nssm"><h3>NSSM</h3><ul><li>Acul de trasat se ține cu protecția pe vârf când nu se folosește.</li><li>Punctatorul se ține perpendicular; se lovește ușor.</li></ul></div>`,
  intrebari(ctx) {
    const r = ctx.rng;
    const dx = r.pick([50, 60, 70, 80]), dy = r.pick([20, 25, 30, 40]);
    const a = r.pick([1, 1.5, 2]), L = r.pick([80, 90, 100]), B = r.pick([40, 50, 60]);
    const c = r.pick([12, 15, 16, 18]);
    return [
      { id: 'diag', text: `Două găuri au centrele la ${dx} mm pe orizontală și ${dy} mm pe verticală una față de alta. Cât este distanța dintre centre (Pitagora), rotunjită la 0,1 mm?`, u: 'mm', ans: Math.round(Math.hypot(dx, dy) * 10) / 10, tol: 0.11 },
      { id: 'semi', text: `O placă finită are ${L} × ${B} mm, iar adaosul de prelucrare este ${String(a).replace('.', ',')} mm pe fiecare latură. Ce lungime are semifabricatul?`, u: 'mm', ans: L + 2 * a, tol: 0.01 },
      { id: 'h', text: `Semifabricatul are 1 mm adaos pe latură. La ce înălțime reglezi trasatorul paralel pentru o linie aflată la ${c} mm de baza piesei finite?`, u: 'mm', ans: c + 1, tol: 0.01 },
    ];
  },
  data(rng) {
    const qs = rng.shuffle(QUESTIONS).slice(0, 5);
    const tol = rng.shuffle(TOL_COTES).slice(0, 3);
    return { qs, tol };
  },

  async setup(ctx) {
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [60, 560, 720], target: [0, 40, 30], maxDist: 2000 });
    const sp = st.add(MK.surfacePlate(420, 320, 70));
    const top = sp.userData.topY;
    ctx.top = top;

    // semifabricatul 92 × 57 × 6 cu strat de sulfat de cupru pe fața de lucru
    const semi = new THREE.Group();
    const body = new THREE.Mesh(chamferBox(P.semi[0], P.t, P.semi[1], 0.4), MAT.millScaleSteel());
    semi.add(body);
    const coat = new THREE.Mesh(new THREE.PlaneGeometry(P.semi[0] - 0.8, P.semi[1] - 0.8), MAT.copperSulfateCoat());
    coat.rotation.x = -Math.PI / 2; coat.position.y = P.t / 2 + 0.02;
    semi.add(coat);
    semi.position.set(-20, top + P.t / 2, 20);
    st.add(semi);
    ctx.semi = semi;
    // muchiile semifabricatului (selectabile pentru alegerea bazelor)
    const edgeDefs = [
      { key: 'jos', name: 'Muchia de jos', size: [P.semi[0], P.t + 0.4, 1.2], pos: [0, 0, P.semi[1] / 2] },
      { key: 'sus', name: 'Muchia de sus', size: [P.semi[0], P.t + 0.4, 1.2], pos: [0, 0, -P.semi[1] / 2] },
      { key: 'stanga', name: 'Muchia din stânga', size: [1.2, P.t + 0.4, P.semi[1]], pos: [-P.semi[0] / 2, 0, 0] },
      { key: 'dreapta', name: 'Muchia din dreapta', size: [1.2, P.t + 0.4, P.semi[1]], pos: [P.semi[0] / 2, 0, 0] },
    ];
    ctx.edges = edgeDefs.map((e) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...e.size), new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.0, depthWrite: false }));
      m.position.set(...e.pos);
      m.userData = { ...e, selected: false };
      semi.add(m);
      return m;
    });
    ctx.edgeLabels = [];

    // SDV-urile pe placă și pe banc
    const tools = [];
    const put = (obj, x, y, z, ry = 0, info = '') => { obj.position.set(x, y, z); obj.rotation.y = ry; st.add(obj); tools.push(obj); obj.userData.info = info; return obj; };
    put(MK.scriber(), 95, top + 3, 70, 0.3, 'Ac de trasat: vârf din oțel călit; trage linia o singură dată, înclinat spre direcția de deplasare.');
    put(MK.centerPunch(), 100, top + 5, 105, -0.2, 'Punctator: vârf conic la 60°; se ține perpendicular și se lovește ușor cu ciocanul.');
    put(MK.hammer200(), 170, 10, 205, 0.05, 'Ciocan de lăcătușerie 200 g: pentru punctare.');
    put(MK.dividers(30), -150, top + 4, 95, 0.4, 'Compas de trasat: trasează cercurile, cu un vârf așezat în punctaj.');
    const hg = put(MK.heightGauge(40), 120, top, -60, -0.6, 'Trasator paralel cu coloană gradată: se reglează la cotă și trasează linii paralele cu placa de trasat.');
    put(MK.engineerSquare(), -160, top + 1, -40, 0.2, 'Echer 90°: verifică perpendicularitatea și ghidează acul la linii perpendiculare pe bază.');
    put(MK.steelRule(), -40, top + 0.5, 110, 0.04, 'Riglă de oțel 300 mm.');
    const cal = MS.caliper({ opening: 60 }); cal.rotation.x = -Math.PI / 2;
    const calW = new THREE.Group(); calW.add(cal); calW.name = 'Șubler';
    put(calW, -290, 2, 200, Math.PI / 2, 'Șubler 0,05 mm: controlul distanțelor dintre centre (60 și 25 mm, ±0,2).');
    put(MK.copperSulfateJar(), -330, 0, -120, 0, 'Soluție de sulfat de cupru: se aplică pe suprafața curată de oțel; dă un strat arămiu pe care liniile trasate se văd clar.');
    tools.forEach((t) => st.pickable(t, (o) => ctx.info(o.name, o.userData.info)));
    ctx.hg = hg;

    // ---- trasarea virtuală (pasul 6): placa ridicată pe un echer de sprijin ----
    ctx.scribeGroup = new THREE.Group();
    semi.add(ctx.scribeGroup);
  },

  steps: [
    {
      id: 'desen', title: 'Citește desenul plăcii-reper', points: 15,
      intro: 'Studiază desenul. Toate cotele sunt în milimetri. Răspunde la întrebări (datele sunt alese pentru codul tău).',
      render(el, ctx) {
        drawPlate(el);
        const inputs = ctx.data.qs.map((q) => {
          const a = W.number(); const b = q.two ? W.number() : null;
          el.append(h('div', { class: 'q' }, q.q), h('div', {}, a, q.two ? ' × ' : '', b));
          return [a, b];
        });
        ctx.stage.view([60, 560, 720], [0, 40, 30]);
        return { inputs, showSolution() { ctx.data.qs.forEach((q, i) => q.ans.forEach((a, k) => inputs[i][k].set(a))); } };
      },
      check(ctx, api) {
        let ok = 0; const n = ctx.data.qs.length;
        for (let i = 0; i < n; i++) {
          const q = ctx.data.qs[i];
          const vals = api.inputs[i].filter(Boolean).map((x) => x.value());
          if (vals.some(Number.isNaN)) return { incomplete: true };
          const good = q.ans.every((a, k) => Math.abs(vals[k] - a) < 0.05);
          if (good) ok++;
        }
        return { ok: ok === n, frac: ok / n, msg: ok === n ? '' : `Ai ${ok} din ${n} răspunsuri corecte.`, record: ok };
      },
      solution: (ctx) => ctx.data.qs.map((q) => `${q.q}: <b>${q.ans.join(' × ')} mm</b>`).join('<br>'),
    },
    {
      id: 'baze', title: 'Alege bazele de trasare pe semifabricat', points: 15,
      intro: 'Atinge pe semifabricat (în imaginea 3D) cele <b>două muchii</b> care sunt bazele de trasare. Gândește-te: de la ce muchii pornesc cotele din desen?',
      render(el, ctx) {
        drawPlate(el);
        const picked = h('div', { class: 'pillrow' });
        const why = W.choice([
          'Pentru că sunt cele mai lungi muchii',
          'Pentru că toate cotele din desen (15, 40, 55 și 15, 75, 90) pornesc de la ele',
          'Pentru că sunt cele mai apropiate de elev',
          'Pentru că pe ele se află teșitura',
        ]);
        el.append(h('div', { class: 'q' }, 'Muchiile alese:'), picked, h('div', { class: 'q' }, 'De ce?'), why);
        const st = ctx.stage;
        const refresh = () => {
          picked.innerHTML = '';
          ctx.edges.filter((e) => e.userData.selected).forEach((e) => picked.append(h('span', { class: 'chip on' }, e.userData.name)));
          if (!picked.children.length) picked.append(h('span', { class: 'small' }, 'nicio muchie aleasă încă'));
        };
        ctx.edges.forEach((e) => {
          st.pickable(e, (m) => {
            if (el.classList.contains('locked')) return;
            m.userData.selected = !m.userData.selected;
            if (ctx.edges.filter((x) => x.userData.selected).length > 2) { m.userData.selected = false; ctx.toast('Alege doar două muchii.'); }
            m.material.opacity = m.userData.selected ? 0.75 : 0;
            refresh();
          }, { hover: true });
        });
        refresh();
        st.view([-20, 230, 180], [-20, ctx.top, 20]);
        return { why, showSolution() { ctx.edges.forEach((e) => { e.userData.selected = ['jos', 'stanga'].includes(e.userData.key); e.material.opacity = e.userData.selected ? 0.75 : 0; }); refresh(); why.setValue([1]); } };
      },
      check(ctx, api) {
        const sel = ctx.edges.filter((e) => e.userData.selected).map((e) => e.userData.key).sort();
        if (sel.length < 2 || api.why.value().length === 0) return { incomplete: true, msg: 'Alege două muchii pe piesă și răspunsul la „De ce?”.' };
        const basesOk = sel.join() === 'jos,stanga';
        const whyOk = api.why.value()[0] === 1;
        return { ok: basesOk && whyOk, frac: (basesOk ? 0.7 : 0) + (whyOk ? 0.3 : 0), msg: basesOk ? (whyOk ? '' : 'Bazele sunt corecte, dar motivul nu.') : 'Uită-te de unde pornesc liniile de cotă în desen.', record: sel };
      },
      solution: () => 'Bazele sunt <b>muchia de jos</b> și <b>muchia din stânga</b>: cotele 15, 40, 55 și 15, 75, 90 pornesc de la ele. Trasarea pornește de la aceeași bază ca și cotarea.',
    },
    {
      id: 'ordine', title: 'Ordinea fazelor de trasare', points: 20,
      intro: 'Atinge fazele <b>în ordinea în care le execuți</b> la trasarea plăcii-reper.',
      render(el, ctx) {
        const order = ctx.rng.shuffle(PHASES.map((p, i) => ({ label: p, i })));
        const w = W.order(order.map((o) => o.label));
        el.append(w);
        return { w, order, showSolution() { w.setValue(PHASES.map((_, k) => order.findIndex((o) => o.i === k))); } };
      },
      check(ctx, api) {
        const v = api.w.value();
        if (v.length < PHASES.length) return { incomplete: true, msg: 'Așază toate cele 8 faze.' };
        const seq = v.map((k) => api.order[k].i);
        const so = scorOrdine(seq, [[2, 3], [2, 4], [3, 4], [3, 5], [4, 5], [3, 6], [4, 6]]);
        return { ok: so.ok, frac: so.frac, msg: so.msg, record: seq };
      },
      solution: () => '<ol>' + PHASES.map((p) => `<li>${p}</li>`).join('') + '</ol>',
    },
    {
      id: 'sdv', title: 'SDV-urile pentru fiecare fază', points: 15,
      intro: 'Alege SDV-ul potrivit pentru fiecare fază. Atinge sculele din imaginea 3D ca să afli la ce folosesc.',
      render(el, ctx) {
        const sels = PHASES.map(() => W.select(SDV));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Faza'), h('th', {}, 'SDV')),
          PHASES.map((p, i) => h('tr', {}, h('td', {}, p), h('td', {}, sels[i])))));
        ctx.stage.view([80, 300, 360], [0, 60, 0]);
        return { sels, showSolution() { sels.forEach((s, i) => (s.value = String(SDV_OK[i][0]))); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx());
        if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => SDV_OK[i].includes(x)).length;
        return { ok: good === PHASES.length, frac: good / PHASES.length, msg: `${good} din 8 alegeri sunt corecte.`, record: v };
      },
      solution: () => PHASES.map((p, i) => `${p}: <b>${SDV_OK[i].map((k) => SDV[k]).join(' sau ')}</b>`).join('<br>'),
    },
    {
      id: 'tol', title: 'Cotele limită (toleranțe generale ±0,2 mm)', points: 15,
      intro: 'Pentru cotele de mai jos calculează dimensiunea maximă și minimă admisă. Exemplu: 30 ± 0,2 → max 30,2; min 29,8.',
      render(el, ctx) {
        const rows = ctx.data.tol.map((c) => ({ c, mx: W.number(), mn: W.number() }));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Cota nominală'), h('th', {}, 'Maximă'), h('th', {}, 'Minimă')),
          rows.map((r) => h('tr', {}, h('td', {}, `${r.c} ± 0,2`), h('td', {}, r.mx), h('td', {}, r.mn)))));
        return { rows, showSolution() { rows.forEach((r) => { r.mx.set(+(r.c + 0.2).toFixed(1)); r.mn.set(+(r.c - 0.2).toFixed(1)); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const a = r.mx.value(), b = r.mn.value();
          if (Number.isNaN(a) || Number.isNaN(b)) return { incomplete: true };
          if (Math.abs(a - (r.c + 0.2)) < 0.001) good++;
          if (Math.abs(b - (r.c - 0.2)) < 0.001) good++;
        }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n} valori corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.tol.map((c) => `${c} ± 0,2 → max <b>${(c + 0.2).toFixed(1).replace('.', ',')}</b>, min <b>${(c - 0.2).toFixed(1).replace('.', ',')}</b>`).join('<br>'),
    },
    {
      id: 'trasare', title: 'Trasează virtual cu trasatorul paralel', points: 20,
      intro: 'Placa stă pe muchie, sprijinită de un echer de trasaj. Semifabricatul are <b>1 mm adaos</b> pe fiecare latură, deci linia de bază se trasează la <b>1 mm</b> de muchie, iar celelalte linii la <b>1 + cotă</b>. Reglează înălțimea acului și apasă „Trasează”. Trasează toate liniile orizontale (contur, centrele găurilor, axa), apoi rotește placa și fă la fel pentru cealaltă bază.',
      render(el, ctx) {
        const st = ctx.stage;
        const semi = ctx.semi;
        const top = ctx.top;
        // echer de trasaj (cornieră de fontă) ca sprijin
        if (!ctx.anglePlate) {
          const ap = new THREE.Group();
          const m = MAT.castIronPainted(0x3d5a48);
          const a1 = new THREE.Mesh(chamferBox(120, 100, 14, 2), m); a1.position.set(0, 50, -7);
          const a2 = new THREE.Mesh(chamferBox(120, 14, 80, 2), m); a2.position.set(0, 7, 26);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(118, 98), MAT.castIronScraped()); face.position.set(0, 50, 0.05);
          ap.add(a1, a2, face);
          ap.position.set(-20, top, -38);
          ap.visible = false;
          st.add(ap);
          ctx.anglePlate = ap;
        }
        ctx.lines = ctx.lines || { A: [], B: [] };
        let side = 'A';
        const placeVertical = () => {
          ctx.anglePlate.visible = true;
          semi.rotation.set(0, 0, 0);
          if (side === 'A') { // stă pe muchia de jos (z+), fața de lucru spre +z
            semi.rotation.x = Math.PI / 2;
            semi.position.set(-20, top + P.semi[1] / 2, -38 + P.t / 2 + 0.5);
          } else { // stă pe muchia din stânga: întâi ca la A, apoi rotire +90° în jurul axei z
            const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
            const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
            semi.quaternion.copy(q2.multiply(q));
            semi.position.set(-20, top + P.semi[0] / 2, -38 + P.t / 2 + 0.5);
          }
          ctx.hg.position.set(-20 - 140, top, -38 + P.t + 0.5 + 87);
          ctx.hg.rotation.y = Math.PI;
          drawLines();
        };
        const drawLines = () => {
          ctx.scribeGroup.clear();
          // liniile se desenează pe fața de lucru (y local = +t/2)
          const mk = (axis, v) => {
            const len = axis === 'x' ? P.semi[0] - 1 : P.semi[1] - 1;
            const g = new THREE.BoxGeometry(axis === 'x' ? len : 0.3, 0.05, axis === 'x' ? 0.3 : len);
            const m = new THREE.Mesh(g, MAT.scribeLine());
            if (axis === 'x') m.position.set(0, P.t / 2 + 0.05, P.semi[1] / 2 - v);
            else m.position.set(-P.semi[0] / 2 + v, P.t / 2 + 0.05, 0);
            ctx.scribeGroup.add(m);
          };
          ctx.lines.A.forEach((v) => mk('x', v));
          ctx.lines.B.forEach((v) => mk('z', v));
        };
        const hInp = W.number({ unit: 'mm' });
        hInp.input.value = '1';
        const list = h('div', { class: 'pillrow' });
        const sideLbl = h('div', { class: 'note' });
        const updList = () => {
          list.innerHTML = '';
          for (const sd of ['A', 'B']) {
            ctx.lines[sd].slice().sort((a, b) => a - b).forEach((v) => list.append(h('span', { class: 'chip on' }, `${sd === 'A' ? 'orizontală' : 'verticală'} la ${String(v).replace('.', ',')} mm`)));
          }
          sideLbl.innerHTML = side === 'A' ? 'Placa stă pe <b>muchia de jos</b> (baza de jos). Liniile trasate acum sunt orizontale.' : 'Placa stă pe <b>muchia din stânga</b> (baza din stânga). Liniile trasate acum sunt verticale.';
        };
        const setH = () => { const v = hInp.value(); if (!Number.isNaN(v)) ctx.hg.userData.setHeight(v); };
        hInp.input.addEventListener('input', setH);
        const scribe = () => {
          if (el.classList.contains('locked')) return;
          const v = hInp.value();
          if (Number.isNaN(v) || v <= 0 || v >= (side === 'A' ? P.semi[1] : P.semi[0])) { ctx.toast('Înălțimea trebuie să fie pe placă.'); return; }
          if (!ctx.lines[side].some((x) => Math.abs(x - v) < 0.01)) ctx.lines[side].push(+v.toFixed(2));
          ctx.hg.userData.setHeight(v);
          // animația: trasatorul alunecă pe placa de trasat de-a lungul plăcii
          const x0 = -20 - 100, x1 = -20 + 30;
          const t0 = performance.now();
          const anim = (dt, now) => {
            const k = Math.min(1, (now - t0) / 900);
            ctx.hg.position.x = x0 + (x1 - x0) * k;
            if (k >= 1) { st.updaters = st.updaters.filter((f) => f !== anim); drawLines(); ctx.hg.position.x = x0 - 40; }
          };
          st.onFrame(anim);
          updList();
        };
        const undo = () => { if (el.classList.contains('locked')) return; ctx.lines[side].pop(); drawLines(); updList(); };
        const rotate = () => { if (el.classList.contains('locked')) return; side = side === 'A' ? 'B' : 'A'; placeVertical(); updList(); };
        el.append(sideLbl,
          h('div', { class: 'q' }, 'Înălțimea acului deasupra plăcii de trasat:'), hInp,
          h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: scribe }, 'Trasează linia'), h('button', { class: 'btn ghost', onclick: undo }, 'Șterge ultima linie'), h('button', { class: 'btn', onclick: rotate }, 'Rotește placa 90°')),
          h('div', { class: 'q' }, 'Linii trasate:'), list,
          W.note('Indiciu: pe bază de jos ai 5 linii orizontale (linia de bază, două rânduri de găuri, axa de simetrie, conturul de sus). La fel, pe baza din stânga ai 5 linii verticale.'));
        placeVertical(); updList(); setH();
        st.view([150, 210, 200], [-30, top + 28, -36]);
        // după verificare: punctajele, cercurile Ø8,5 și teșitura (cum arată placa trasată complet)
        const finishMarks = () => {
          const g = ctx.scribeGroup;
          const toLocal = (x, y) => [-P.semi[0] / 2 + 1 + x, P.semi[1] / 2 - 1 - y];
          for (const [x, y] of P.holes) {
            const [lx, lz] = toLocal(x, y);
            const ring = new THREE.Mesh(new THREE.RingGeometry(P.d / 2 - 0.15, P.d / 2 + 0.15, 64), MAT.scribeLine());
            ring.rotation.x = -Math.PI / 2; ring.position.set(lx, P.t / 2 + 0.06, lz); g.add(ring);
            const dot = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.8 }));
            dot.rotation.x = -Math.PI / 2; dot.position.set(lx, P.t / 2 + 0.07, lz); g.add(dot);
          }
          const [ax, az] = toLocal(P.L - P.ch, P.B), [bx, bz] = toLocal(P.L, P.B - P.ch);
          const len = Math.hypot(bx - ax, bz - az);
          const chl = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.3), MAT.scribeLine());
          chl.position.set((ax + bx) / 2, P.t / 2 + 0.05, (az + bz) / 2); chl.rotation.y = -Math.atan2(bz - az, bx - ax);
          g.add(chl);
        };
        return {
          showSolution() { ctx.lines.A = [1, 16, 28.5, 41, 56]; ctx.lines.B = [1, 16, 46, 76, 91]; drawLines(); updList(); finishMarks(); },
          onDone(r) { if (r.points > 0) { finishMarks(); ctx.toast('Așa arată placa trasată complet: linii, punctaje, cercuri și teșitură.'); } },
          restore() { drawLines(); finishMarks(); },
        };
      },
      check(ctx) {
        const need = { A: [1, 16, 28.5, 41, 56], B: [1, 16, 46, 76, 91] };
        let good = 0, extra = 0;
        for (const sd of ['A', 'B']) {
          for (const v of need[sd]) if (ctx.lines[sd].some((x) => Math.abs(x - v) <= 0.1)) good++;
          extra += ctx.lines[sd].filter((x) => !need[sd].some((v) => Math.abs(x - v) <= 0.1)).length;
        }
        if (good + extra === 0) return { incomplete: true, msg: 'Trasează mai întâi liniile.' };
        const frac = Math.max(0, (good - extra * 0.5) / 10);
        return { ok: good === 10 && extra === 0, frac, msg: `${good} din 10 linii corecte${extra ? `, ${extra} linii greșite (în plus)` : ''}.`, record: { ...ctx.lines } };
      },
      solution: () => 'Pe baza de jos: <b>1; 16; 28,5; 41; 56 mm</b> (bază, găuri la 15, axa la 27,5, găuri la 40, contur la 55 — toate + 1 mm adaos).<br>Pe baza din stânga: <b>1; 16; 46; 76; 91 mm</b> (bază, găuri la 15, axa la 45, găuri la 75, contur la 90).',
    },
  ],
  fisaExtra(ctx) {
    return h('div', {}, h('b', {}, 'Fișa de trasare (de copiat în caiet):'),
      h('table', {}, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Faza'), h('th', {}, 'SDV'), h('th', {}, 'Cota (mm)'), h('th', {}, 'Controlul')),
        PHASES.map((p, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, p), h('td', {}, SDV[SDV_OK[i][0]]),
          h('td', {}, ['—', '0 (bazele)', '15; 75 / 15; 40', '45 / 27,5', '10 × 45°', '4 centre', 'Ø8,5', 'la 10 mm'][i]),
          h('td', {}, ['vizual', 'echer', 'șubler ±0,2', 'șubler', 'riglă', 'vizual', 'șubler: 60 și 25', 'vizual'][i])))));
  },
});
