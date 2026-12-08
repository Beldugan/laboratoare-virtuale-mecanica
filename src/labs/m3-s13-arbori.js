// M III · S13 · 09.12.2026 — Identificarea părților arborelui standului + clasificarea arborilor (LT)
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as SH from '../models/shafts.js';
import * as MS from '../models/measuring.js';
import { vBlock } from '../models/fixtures.js';
import { studentShaft, readAt } from './shaft-common.js';

const PARTS = {
  fus: 'fusul (pe el se montează rulmentul)',
  capat: 'capătul de arbore (pentru roata de curea sau semicuplaj)',
  guler: 'gulerul (fixează axial)',
  corp: 'corpul arborelui',
  racordare: 'racordarea dintre două trepte',
  tesitura: 'teșitura de la capăt',
  canal: 'canalul de pană',
  gaura: 'gaura de centrare din fața frontală',
};

const COLL = [
  { k: 'neted', make: () => SH.plainShaft(30, 240), axa: [0], ext: [0], sect: [0], tip: 0, ex: [0] },
  { k: 'canelat', make: () => SH.splinedShaft(), axa: [0], ext: [2], sect: [0], tip: 0, ex: [1] },
  { k: 'pinion', make: () => SH.pinionShaft(), axa: [0], ext: [3], sect: [0], tip: 0, ex: [2] },
  { k: 'cotit', make: () => SH.crankshaft(), axa: [1], ext: [4], sect: [0], tip: 0, ex: [3, 4] },
  { k: 'flexibil', make: () => SH.flexibleShaft(), axa: [2], ext: [4], sect: [0, 2], tip: 0, ex: [5] },
  { k: 'tubular', make: () => SH.tubularShaft(), axa: [0], ext: [0], sect: [1], tip: 0, ex: [6] },
  { k: 'osie', make: () => SH.axle(), axa: [0], ext: [1], sect: [0], tip: 1, ex: [7] },
];
const O_AXA = ['dreaptă', 'cotită', 'flexibilă'];
const O_EXT = ['netedă', 'în trepte', 'canelată', 'arbore-pinion', '— (nu se aplică)'];
const O_SECT = ['plină', 'tubulară', '— (nu se aplică)'];
const O_TIP = ['arbore (transmite moment de torsiune)', 'osie (doar susține, nu transmite moment)'];
const O_EX = ['transmisie lungă (linie de transport cu role)', 'cutie de viteze', 'reductor cu roți dințate', 'compresor cu piston', 'motor cu ardere internă', 'polizor de mână cu ax flexibil', 'arborele cardanic al autovehiculului', 'osia montată a unui vagonet'];

runLab({
  id: 'm3-s13-arbori',
  module: 'Modulul III – Organe de mașini',
  week: 'S13',
  date: '09.12.2026',
  title: 'Arborele standului: părțile componente, măsurarea și clasificarea arborilor',
  goal: 'Identifici pe arborele standului părțile componente, le măsori cu șublerul și cu micrometrul potrivit și clasifici arborii din colecția laboratorului.',
  paperTask: 'Cu valorile măsurate (tabelul de mai sus) desenezi în caiet schița cotată a arborelui, cu denumirea porțiunilor și locul rulmenților, al roții de curea și al semicuplajului.',
  teorie: `<p><b>Arborii</b> sunt organe de mașini în mișcare de rotație care susțin piesele montate pe ei (roți dințate, roți de curea, cuplaje) și transmit moment de torsiune. Sunt solicitați la <b>torsiune și încovoiere</b>. <b>Osiile</b> susțin piese în mișcare de rotație, dar nu transmit moment; sunt solicitate numai la încovoiere (fixe sau rotitoare).</p>
<h3>Părțile componente ale unui arbore</h3><ul><li><b>fusurile</b> – porțiunile cu care arborele se sprijină în lagăre (rulmenți, cuzineți); cele mai precise și netede (rectificate);</li><li><b>porțiunile de calare</b> – pe care se montează roțile, cuplajele; au canale de pană sau caneluri;</li><li><b>capetele de arbore</b> – la extremități, pentru roata de curea sau semicuplaj;</li><li><b>umerii și gulerele</b> – salturi de diametru care fixează axial piesele;</li><li><b>racordările</b> și degajările – la trecerea de la un diametru la altul, reduc concentrarea tensiunilor;</li><li><b>teșiturile</b> – ușurează montarea, protejează muchiile;</li><li><b>găurile de centrare</b> – pentru prelucrarea și verificarea între vârfuri.</li></ul>
<h3>Clasificarea arborilor</h3><ul><li>după forma axei: drepți, cotiți (motoare, compresoare), flexibili;</li><li>după forma exterioară: netezi, în trepte, canelați, arbori-pinion;</li><li>după secțiune: plini și tubulari (arborele cardanic);</li><li>după rol: principali, intermediari, secundari.</li></ul>
<h3>Citirea instrumentelor</h3><p><b>Șublerul 0,05</b>: milimetrii întregi pe riglă, la stânga lui 0 de pe vernier, + diviziunea vernierului aliniată × 0,05. <b>Micrometrul 0,01</b>: milimetrii și jumătățile pe manșon + diviziunea tamburului din dreptul liniei de referință × 0,01.</p>`,
  intrebari(ctx) {
    const r = ctx.rng;
    const mm = r.int(12, 22), v = r.int(1, 19);
    const mm2 = r.int(5, 22), half = r.pick([0, 0.5]), t = r.int(1, 49);
    return [
      { id: 'sub', text: `La un șubler 0,05: zero-ul vernierului este între ${mm} și ${mm + 1} mm, iar diviziunea ${v} a vernierului se aliniază cu rigla. Ce valoare citești?`, u: 'mm', ans: Math.round((mm + v * 0.05) * 100) / 100, tol: 0.001 },
      { id: 'mic', text: `La un micrometru: pe manșon se văd ${mm2} mm${half ? ' și diviziunea de jumătate' : ''}, iar pe tambur diviziunea ${t} este în dreptul liniei de referință. Ce valoare citești?`, u: 'mm', ans: Math.round((mm2 + half + t * 0.01) * 100) / 100, tol: 0.001 },
    ];
  },
  varianta: (ctx) => `Arborele tău: ${ctx.data.sh.spec.map((s) => `Ø${s.d}×${s.l}`).join(' · ')} (L = ${ctx.data.sh.L} mm)`,
  data(rng, code) {
    const sh = studentShaft(code);
    const askParts = rng.shuffle(['fus', 'capat', 'guler', 'racordare', 'tesitura', 'canal', 'gaura']).slice(0, 6);
    const special = rng.shuffle(COLL.filter((c) => ['cotit', 'flexibil', 'osie', 'tubular'].includes(c.k))).slice(0, 2);
    const rest = rng.shuffle(COLL.filter((c) => !special.includes(c))).slice(0, 2);
    const coll = rng.shuffle([...special, ...rest]);
    return { sh, askParts, coll };
  },

  async setup(ctx) {
    const { sh } = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [-60, 260, 330], target: [0, 60, 0] });
    // arborele pe două prisme în V
    const vb = [vBlock(), vBlock()];
    const rBody = sh.v.dBody / 2;
    const axisY = vb[0].userData.axisHeight(rBody);
    vb.forEach((b, i) => { b.position.set(sh.pos[i === 0 ? 2 : 4].mid, 0, 0); st.add(b); });
    const shaft = SH.steppedShaft(sh.spec, { fillet: 1.4, chamfer: [1, 1], centerHoles: 4, name: 'Arborele standului' });
    shaft.position.y = axisY;
    st.add(shaft);
    ctx.shaft = shaft; ctx.axisY = axisY;

    // instrumentele (pe banc, până sunt folosite)
    const cal = MS.caliper({ resolution: 0.05, opening: 20 });
    const calHolder = new THREE.Group(); calHolder.add(cal); calHolder.name = 'Șubler';
    cal.rotation.x = -Math.PI / 2; calHolder.position.set(-40, 2, 150);
    st.add(calHolder);
    const mic1 = MS.micrometer({ rangeStart: 0, opening: 12 });
    const m1 = new THREE.Group(); m1.add(mic1); m1.name = 'Micrometru 0–25';
    mic1.rotation.x = -Math.PI / 2; m1.position.set(130, 4.6, 140);
    st.add(m1);
    const mic2 = MS.micrometer({ rangeStart: 25, opening: 30 });
    const m2 = new THREE.Group(); m2.add(mic2); m2.name = 'Micrometru 25–50';
    mic2.rotation.x = -Math.PI / 2; m2.position.set(130, 4.6, 230);
    st.add(m2);
    ctx.tools = { cal, calHolder, mic1, m1, mic2, m2 };
    ctx.home = {
      calHolder: calHolder.position.clone(), m1: m1.position.clone(), m2: m2.position.clone(),
    };

    // colecția, pe partea din spate a bancului (vizibilă la pasul 3)
    ctx.collObjs = ctx.data.coll.map((c, i) => {
      const o = c.make();
      o.position.set(-60, 28, -170 - i * 95);
      o.visible = false;
      st.add(o);
      return o;
    });
    ctx.collLabels = [];
  },

  steps: [
    {
      id: 'parti', title: 'Identifică porțiunile arborelui', points: 20,
      intro: 'Atinge pe arborele din imagine porțiunea cerută. Poți roti și apropia imaginea ca să vezi detaliile (teșitura, racordarea și gaura de centrare sunt mici).',
      render(el, ctx) {
        const asks = ctx.data.askParts;
        let k = 0, errors = 0;
        const done = [];
        const prompt = h('div', { class: 'q' });
        const log = h('div', {});
        const upd = () => {
          prompt.innerHTML = k < asks.length ? `Atinge: <b>${PARTS[asks[k]]}</b> (${k + 1} din ${asks.length})` : 'Gata! Apasă „Verifică”.';
        };
        el.append(prompt, log);
        upd();
        const { sh } = ctx.data;
        const shaft = ctx.shaft;
        const classify = (point, object, face) => {
          const p = shaft.worldToLocal(point.clone());
          const rr = Math.hypot(p.y, p.z);
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          const mat = face && face.materialIndex != null ? mats[face.materialIndex] || mats[0] : mats[0];
          if (mat?.userData?.part === 'canal') return 'canal';
          const xL = -sh.L / 2, xR = sh.L / 2;
          if ((Math.abs(p.x - xL) < 0.6 || Math.abs(p.x - xR) < 0.6) && rr < 3.2) return 'gaura';
          if (mat?.userData?.part === 'gaura') return 'gaura';
          const endSeg = p.x < 0 ? sh.spec[0] : sh.spec[sh.spec.length - 1];
          if ((p.x - xL < 1.7 || xR - p.x < 1.7) && rr > endSeg.d / 2 - 1.8) return 'tesitura';
          for (let i = 0; i < sh.spec.length - 1; i++) {
            const xs = sh.pos[i].to;
            if (Math.abs(p.x - xs) < 1.8 && Math.abs(sh.spec[i].d - sh.spec[i + 1].d) > 0.5) {
              const small = Math.min(sh.spec[i].d, sh.spec[i + 1].d) / 2;
              if (rr < small + 1.8 && rr > small - 0.3 && Math.abs(p.x - xs) > 0.05) return 'racordare';
            }
          }
          const i = sh.pos.findIndex((q) => p.x >= q.from && p.x <= q.to);
          return i >= 0 ? sh.spec[i].key : null;
        };
        ctx.stage.pickable(shaft, (root, point, object, face) => {
          if (el.classList.contains('locked') || k >= asks.length) return;
          const got = classify(point, object, face);
          const want = asks[k];
          if (got === want) {
            done.push(want);
            const lab = ctx.stage.label(shaft, '✔ ' + PARTS[want].split(' (')[0], { offset: [shaft.worldToLocal(point.clone()).x, 22, 0], cls: 'ok' });
            ctx.labels = (ctx.labels || []).concat(lab);
            k++; upd();
          } else {
            errors++;
            ctx.toast(got ? `Ai atins ${PARTS[got].split(' (')[0]}. Caută ${PARTS[want].split(' (')[0]}.` : 'Atinge chiar pe arbore.', 'bad');
          }
          log.textContent = `Greșeli: ${errors}`;
        });
        ctx.stage.view([-60, 260, 330], [0, ctx.axisY - 10, 0]);
        return { get k() { return k; }, get errors() { return errors; }, asks };
      },
      check(ctx, api) {
        if (api.k < api.asks.length) return { incomplete: true, msg: `Mai ai ${api.asks.length - api.k} porțiuni de găsit.` };
        // porțiunile mici (teșitura, racordarea, gaura de centrare) se ating greu pe ecran: primele 2 atingeri greșite nu se depunctează, apoi −5% fiecare, cel mult −30%
        const frac = Math.max(0.7, 1 - Math.max(0, api.errors - 2) * 0.05);
        return { ok: frac >= 0.999, frac, msg: api.errors ? `Ai găsit toate porțiunile, cu ${api.errors} atingeri greșite (primele 2 nu se depunctează, apoi −5% fiecare).` : 'Toate porțiunile au fost găsite din prima.', record: { errors: api.errors } };
      },
      solution: () => 'Fusurile sunt porțiunile rectificate (lucioase) pe care stau rulmenții 6204; capetele au canale de pană; gulerul este treapta cea mai groasă; racordările sunt la fiecare salt de diametru; teșiturile și găurile de centrare sunt la capete.',
    },
    {
      id: 'masurare', title: 'Măsoară arborele cu șublerul și cu micrometrul', points: 30,
      intro: 'Pentru fiecare măsurătoare apasă „Așază instrumentul”. Imaginea se apropie de scală: <b>citește valoarea</b> și scrie-o. Șublerul are precizia 0,05 mm, micrometrul 0,01 mm. Pentru micrometru alege tu domeniul potrivit.',
      render(el, ctx) {
        const { sh } = ctx.data;
        const T = ctx.tools;
        const st = ctx.stage;
        const fusIdx = 1, endIdx = 0, gulerIdx = 3, bodyIdx = 2;
        const rows = [
          { id: 'dEnd', label: `Diametrul capătului din stânga (Ø${sh.v.dEnd})`, inst: 'cal', seg: endIdx, value: sh.act.dEnd, res: 0.05, kind: 'd' },
          { id: 'L1', label: `Lungimea capătului din stânga`, inst: 'cal', seg: endIdx, value: sh.act.L1, res: 0.05, kind: 'L' },
          { id: 'dGuler', label: 'Diametrul gulerului', inst: 'cal', seg: gulerIdx, value: sh.act.dGuler, res: 0.05, kind: 'd' },
          { id: 'dFus', label: 'Diametrul fusului (stânga)', inst: 'mic', seg: fusIdx, value: sh.act.dFus, res: 0.01, kind: 'd' },
          { id: 'dBody', label: 'Diametrul corpului arborelui', inst: 'mic', seg: bodyIdx, value: sh.act.dBody, res: 0.01, kind: 'd' },
        ];
        const reset = () => {
          T.calHolder.position.copy(ctx.home.calHolder); T.calHolder.rotation.set(0, 0, 0); T.cal.rotation.set(-Math.PI / 2, 0, 0);
          T.m1.position.copy(ctx.home.m1); T.m1.rotation.set(0, 0, 0); T.mic1.rotation.set(-Math.PI / 2, 0, 0);
          T.m2.position.copy(ctx.home.m2); T.m2.rotation.set(0, 0, 0); T.mic2.rotation.set(-Math.PI / 2, 0, 0);
        };
        const ay = ctx.axisY;
        const place = (row, micRange) => {
          reset();
          const x = sh.pos[row.seg].mid;
          const r = row.value / 2;
          if (row.inst === 'cal' && row.kind === 'd') {
            T.cal.setOpening = T.cal.userData.setOpening;
            T.cal.rotation.set(0, 0, 0);
            T.calHolder.rotation.set(0, -Math.PI / 2, 0);
            T.calHolder.position.set(x, ay + 30, -r);
            T.cal.userData.setOpening(row.value);
            // camera: din față (-x), spre fereastra vernierului
            const target = new THREE.Vector3(x - 2, ay + 22, -r + row.value + 8);
            st.view([x - 75, ay + 30, -r + row.value + 14], target.toArray());
          } else if (row.inst === 'cal' && row.kind === 'L') {
            const xL = -sh.L / 2;
            T.cal.rotation.set(0, 0, 0);
            T.calHolder.rotation.set(-Math.PI / 2, 0, 0);
            const zc = -(sh.v.dFus / 2 + 0.2) - 50;
            T.calHolder.position.set(xL, ay, zc);
            T.cal.userData.setOpening(row.value);
            st.view([xL + row.value + 10, ay + 70, zc + 40], [xL + row.value + 10, ay + 2, zc + 12]);
          } else {
            const mic = micRange === 0 ? T.mic1 : T.mic2;
            const holder = micRange === 0 ? T.m1 : T.m2;
            mic.rotation.set(0, 0, 0);
            holder.rotation.set(0, -Math.PI / 2, 0);
            holder.position.set(x, ay, -r);
            const lo = micRange === 0 ? 0 : 25;
            const fits = row.value >= lo && row.value <= lo + 25;
            if (!fits) {
              mic.userData.setOpening(lo + 25);
              ctx.toast(`Piesa (≈ Ø${Math.round(row.value)}) nu intră în domeniul ${lo}–${lo + 25} mm. Alege celălalt micrometru.`, 'bad');
            } else mic.userData.setOpening(row.value);
            const inner = (lo + 25) + 2;
            const zeroX = inner + 12 + 10;
            const thX = zeroX + (Math.min(Math.max(row.value, lo), lo + 25) - lo);
            st.view([x - 62, ay + 10, -r + thX - 2], [x - 4, ay, -r + thX - 2]);
          }
        };
        const table = h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Ce măsori'), h('th', {}, 'Instrument'), h('th', {}, 'Valoare citită')));
        const inputs = rows.map((row) => {
          const inp = W.number({ unit: 'mm' });
          let instCell;
          let micSel = null;
          if (row.inst === 'cal') instCell = h('div', {}, 'Șubler 0,05', h('br'), h('button', { class: 'btn', onclick: () => place(row) }, 'Așază instrumentul'));
          else {
            micSel = W.select(['micrometru 0–25 mm', 'micrometru 25–50 mm'], { placeholder: 'alege micrometrul' });
            instCell = h('div', {}, micSel, h('br'), h('button', { class: 'btn', onclick: () => { const v = micSel.valueIdx(); if (v < 0) { ctx.toast('Alege mai întâi micrometrul.'); return; } place(row, v); } }, 'Așază instrumentul'));
          }
          table.append(h('tr', {}, h('td', {}, row.label), h('td', {}, instCell), h('td', {}, inp)));
          return { row, inp, micSel };
        });
        el.append(table, W.note('Șublerul: citești milimetrii întregi pe riglă în stânga lui 0 de pe vernier, apoi cauți diviziunea vernierului care se aliniază cu o diviziune a riglei (× 0,05). Micrometrul: milimetrii și jumătățile pe manșon + diviziunea tamburului din dreptul liniei de referință (× 0,01).'));
        return { inputs, reset, showSolution() { inputs.forEach((it) => { it.inp.set(+readAt(it.row.value, it.row.res).toFixed(2)); if (it.micSel) it.micSel.set(it.row.value < 25 ? 0 : 1); }); } };
      },
      onShow(ctx) { ctx.stage.view([-40, 200, 260], [0, ctx.axisY, 0]); },
      check(ctx, api) {
        let good = 0;
        const rec = {};
        for (const it of api.inputs) {
          const v = it.inp.value();
          if (Number.isNaN(v)) return { incomplete: true };
          const want = readAt(it.row.value, it.row.res);
          const tol = it.row.res + 1e-6;
          let ok = Math.abs(v - want) <= tol;
          if (it.micSel) {
            const need = it.row.value < 25 ? 0 : 1;
            if (it.micSel.valueIdx() !== need) ok = false;
          }
          rec[it.row.id] = v;
          if (ok) good++;
        }
        api.reset();
        return { ok: good === api.inputs.length, frac: good / api.inputs.length, msg: `${good} din ${api.inputs.length} măsurători corecte (precizie: o diviziune).`, record: rec };
      },
      solution: (ctx) => {
        const { sh } = ctx.data;
        const f = (v, d) => v.toFixed(d).replace('.', ',');
        return `Ø capăt: <b>${f(readAt(sh.act.dEnd, 0.05), 2)}</b> · lungime capăt: <b>${f(readAt(sh.act.L1, 0.05), 2)}</b> · Ø guler: <b>${f(readAt(sh.act.dGuler, 0.05), 2)}</b> · Ø fus (micrometru 0–25): <b>${f(readAt(sh.act.dFus, 0.01), 2)}</b> · Ø corp (micrometru ${sh.act.dBody < 25 ? '0–25' : '25–50'}): <b>${f(readAt(sh.act.dBody, 0.01), 2)}</b> mm`;
      },
    },
    {
      id: 'clasificare', title: 'Clasifică arborii din colecția laboratorului', points: 30,
      intro: 'Pe banc, în spate, sunt patru piese din colecție (numerotate). Atinge o piesă ca s-o vezi de aproape, apoi completează tabelul pentru fiecare.',
      render(el, ctx) {
        const st = ctx.stage;
        ctx.collObjs.forEach((o) => (o.visible = true));
        ctx.collLabels.forEach((l) => l.remove());
        ctx.collLabels = ctx.collObjs.map((o, i) => st.label(o, `Piesa ${i + 1}`, { offset: [0, 40, 0], cls: 'acc' }));
        ctx.collObjs.forEach((o, i) => st.pickable(o, () => st.focus(o, { dist: 330, dir: [0.15, 0.9, 0.6] })));
        st.view([200, 420, 120], [-60, 20, -290]);
        const rows = ctx.data.coll.map((c, i) => ({ c, axa: W.select(O_AXA), ext: W.select(O_EXT), sect: W.select(O_SECT), tip: W.select(O_TIP), ex: W.select(O_EX) }));
        el.append(h('table', { class: 'grid' },
          h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Clasificare')),
          rows.map((r, i) => h('tr', {}, h('td', {}, h('b', {}, String(i + 1))),
            h('td', {}, h('div', {}, 'Forma axei: ', r.axa), h('div', {}, 'Forma exterioară: ', r.ext), h('div', {}, 'Secțiunea: ', r.sect), h('div', {}, 'Arbore sau osie: ', r.tip), h('div', {}, 'Exemplu de mașină: ', r.ex))))));
        return { rows, showSolution() { rows.forEach((r) => { r.axa.set(r.c.axa[0]); r.ext.set(r.c.ext[0]); r.sect.set(r.c.sect[0]); r.tip.set(r.c.tip); r.ex.set(r.c.ex[0]); }); } };
      },
      check(ctx, api) {
        let good = 0, n = 0;
        for (const r of api.rows) {
          const vals = [r.axa, r.ext, r.sect, r.tip, r.ex].map((s) => s.valueIdx());
          if (vals.some((v) => v < 0)) return { incomplete: true };
          const c = r.c;
          const oks = [c.axa.includes(vals[0]), c.ext.includes(vals[1]), c.sect.includes(vals[2]), c.tip === vals[3], c.ex.includes(vals[4])];
          good += oks.filter(Boolean).length; n += 5;
        }
        return { ok: good === n, frac: good / n, msg: `${good} din ${n} căsuțe corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.coll.map((c, i) => `Piesa ${i + 1}: axă <b>${O_AXA[c.axa[0]]}</b>, exterior <b>${O_EXT[c.ext[0]]}</b>, secțiune <b>${O_SECT[c.sect[0]]}</b>, <b>${O_TIP[c.tip].split(' (')[0]}</b>, de ex. <b>${O_EX[c.ex[0]]}</b>`).join('<br>'),
    },
    {
      id: 'osie', title: 'Arborele și osia', points: 20,
      intro: 'Compară arborele standului cu osia din colecție (dacă nu ai avut-o printre piese, gândește-te la osia unui vagonet).',
      render(el) {
        const q1 = W.choice(['Osia nu transmite moment de torsiune: susține doar piesele care se rotesc', 'Osia nu are fusuri', 'Osia este întotdeauna mai lungă', 'Osia nu se rotește niciodată']);
        const q2 = W.choice(['canalul de pană pentru roata de curea / semicuplaj', 'teșiturile de la capete', 'fusurile', 'găurile de centrare']);
        const q3 = W.choice(['torsiune și încovoiere', 'doar încovoiere', 'doar torsiune', 'doar întindere']);
        el.append(h('div', { class: 'q' }, '1. Care este deosebirea principală dintre arbore și osie?'), q1,
          h('div', { class: 'q' }, '2. Ce element are arborele standului și îi lipsește unei osii (pentru că osia nu transmite moment)?'), q2,
          h('div', { class: 'q' }, '3. La ce este solicitat arborele standului?'), q3);
        return { qs: [q1, q2, q3], showSolution() { [q1, q2, q3].forEach((q) => q.setValue([0])); } };
      },
      check(ctx, api) {
        const v = api.qs.map((q) => q.value()[0]);
        if (v.some((x) => x == null)) return { incomplete: true };
        const ans = [0, 0, 0];
        const good = v.filter((x, i) => x === ans[i]).length;
        return { ok: good === 3, frac: good / 3, msg: `${good} din 3 răspunsuri corecte.`, record: v };
      },
      solution: () => 'Osia doar susține piesele (încovoiere), nu transmite moment; de aceea nu are canal de pană pentru roata de curea. Arborele standului este solicitat la torsiune și încovoiere.',
    },
  ],
  fisaExtra(ctx) {
    const { sh } = ctx.data;
    const m = ctx.results.masurare?.answer || {};
    const f = (v) => (v == null ? '…' : String(v).replace('.', ','));
    return h('div', {}, h('b', {}, 'Valori măsurate (pentru schița cotată):'),
      h('table', {}, h('tr', {}, h('th', {}, 'Porțiunea'), h('th', {}, 'Nominal'), h('th', {}, 'Citit'), h('th', {}, 'Instrument')),
        h('tr', {}, h('td', {}, 'capăt stânga – Ø'), h('td', {}, `Ø${sh.v.dEnd}`), h('td', {}, f(m.dEnd)), h('td', {}, 'șubler')),
        h('tr', {}, h('td', {}, 'capăt stânga – lungime'), h('td', {}, `${sh.v.L1}`), h('td', {}, f(m.L1)), h('td', {}, 'șubler')),
        h('tr', {}, h('td', {}, 'fus – Ø'), h('td', {}, 'Ø20'), h('td', {}, f(m.dFus)), h('td', {}, 'micrometru 0–25')),
        h('tr', {}, h('td', {}, 'corp – Ø'), h('td', {}, `Ø${sh.v.dBody}`), h('td', {}, f(m.dBody)), h('td', {}, `micrometru ${sh.v.dBody < 25 ? '0–25' : '25–50'}`)),
        h('tr', {}, h('td', {}, 'guler – Ø'), h('td', {}, `Ø${sh.v.dGuler}`), h('td', {}, f(m.dGuler)), h('td', {}, 'șubler'))),
      h('div', { class: 'small' }, `Lungimile porțiunilor (nominal, de la stânga): ${sh.spec.map((s) => s.l).join(' – ')} mm; lungimea totală ${sh.L} mm. Canale de pană: 6 × 3,5 (stânga), 5 × 3 (dreapta).`));
  },
});
