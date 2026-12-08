// M III · S15 + S16 (recuperare) · 13.01.2027 — Verificarea bătăii radiale. Recunoașterea cuplajelor (LT)
import * as THREE from 'three';
import { runLab, h, W, fmt, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as SH from '../models/shafts.js';
import { vBlock } from '../models/fixtures.js';
import { dialIndicator, magneticStand } from '../models/indicator.js';
import * as CP from '../models/couplings.js';
import { studentShaft } from './shaft-common.js';

const ORD = [
  'Curăț arborele cu petrol și laveta',
  'Așez arborele pe prisme, sprijinit pe fusuri',
  'Fixez comparatorul cu palpatorul perpendicular pe suprafață, cu o pretensionare de circa 0,5 mm',
  'Rotesc cadranul până când acul arată zero',
  'Rotesc încet arborele o rotație completă și citesc valoarea maximă și minimă',
  'Repet în celelalte secțiuni și trec valorile în tabel',
];
const SECT = ['capăt roată de curea', 'mijloc (corp)', 'capăt cuplaj'];
const COUP = [
  { k: 'flanse', make: CP.flangeCoupling, grupa: 0, comp: 1, amort: 1, ex: [2] },
  { k: 'bolturi', make: CP.pinCoupling, grupa: 2, comp: 0, amort: 0, ex: [0] },
  { k: 'stea', make: CP.jawCoupling, grupa: 2, comp: 0, amort: 0, ex: [0] },
  { k: 'dintat', make: CP.gearCoupling, grupa: 1, comp: 0, amort: 1, ex: [3] },
  { k: 'cardanic', make: CP.cardanJoint, grupa: 1, comp: 0, amort: 1, ex: [1] },
  { k: 'oldham', make: CP.oldhamCoupling, grupa: 1, comp: 0, amort: 1, ex: [4] },
];
const O_GR = ['permanent fix (rigid)', 'permanent mobil rigid', 'permanent elastic'];
const O_DN = ['da', 'nu'];
const O_EX = ['motor electric – pompă centrifugă (standul de transmisie)', 'transmisia cardanică a autovehiculului', 'arbori perfect coaxiali, transmisii rigide', 'laminoare și macarale (momente mari)', 'arbori cu deplasări radiale mici (mașini-unelte)'];

runLab({
  id: 'm3-s15-16-bataie-cuplaje',
  module: 'Modulul III – Organe de mașini',
  week: 'S15 + S16',
  date: '13.01.2027',
  title: 'Bătaia radială cu comparatorul. Recunoașterea cuplajelor',
  goal: 'Verifici cu comparatorul bătaia radială a arborelui standului în trei secțiuni, decizi dacă poate fi montat și recunoști cuplajele din colecție după grupă și rol.',
  paperTask: 'Treci în caiet tabelul bătăilor și concluzia; desenează schița cuplajului elastic cu stea (părțile componente).',
  teorie: `<p>Înainte de montare, arborele se curăță și se verifică dimensional (fusurile cu micrometrul) și ca formă: <b>bătaia radială</b> se verifică cu <b>comparatorul</b>, cu arborele rotit pe prisme (sprijinit pe fusuri) sau între vârfuri. Comparatorul se fixează pe un suport magnetic, cu palpatorul perpendicular pe suprafață și o pretensionare de circa 0,5 mm; acul se aduce la zero rotind cadranul.</p>
<p>Se rotește încet arborele o rotație completă și se citesc valoarea maximă și minimă: <b>bătaia radială = max − min</b>. Pe cadranul mare o diviziune = 0,01 mm, o rotație a acului = 1 mm; cadranul mic numără milimetrii. Bătaia admisă este de ordinul sutimilor de milimetru (la standul de transmisie: 0,03 mm).</p>
<h3>Cuplajele</h3><p>Leagă doi arbori pentru a transmite momentul de torsiune; pot compensa abaterile de poziție dintre arbori, pot amortiza șocurile, pot cupla/decupla sau proteja la suprasarcină.</p>
<ul><li><b>permanente fixe (rigide)</b>: cu manșon, cu flanșe – cer arbori perfect coaxiali;</li><li><b>permanente mobile rigide</b>: dințate (abateri mici în toate direcțiile), cu disc intermediar Oldham (abateri radiale), cardanice (arbori înclinați – autovehicule);</li><li><b>permanente elastice</b>: cu bolțuri și bucșe de cauciuc, cu stea (cu gheare), cu bandaj – amortizează șocurile și compensează abateri mici;</li><li><b>intermitente (ambreiaje)</b> și <b>automate</b> (de siguranță, centrifugale, unisens).</li></ul>
<div class="nssm"><h3>NSSM</h3><p>Mașina se oprește și se scoate de sub tensiune înainte de lucrul la arbori și cuplaje; loviturile se dau numai prin dornuri sau cu ciocane moi.</p></div>`,
  data(rng, ident) {
    const sh = studentShaft(ident);
    const runs = SECT.map(() => rng.pick([0.01, 0.02, 0.02, 0.03, 0.04, 0.05]));
    if (runs.every((r) => r <= 0.03) && rng.next() < 0.5) runs[rng.int(0, 2)] = rng.pick([0.04, 0.05, 0.06]);
    const base = SECT.map(() => +(0.45 + rng.int(0, 8) * 0.01).toFixed(2));
    const phase = SECT.map(() => rng.next() * Math.PI * 2);
    const coup = rng.shuffle(COUP).slice(0, 5);
    return { sh, runs, base, phase, coup };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const mn = +(0.40 + r.int(0, 10) * 0.01).toFixed(2), e = r.pick([0.02, 0.03, 0.04, 0.06]);
    const rev = r.int(1, 3), div = r.int(5, 95);
    return [
      { id: 'b', text: `La o rotație completă comparatorul arată minim ${fmt(mn)} mm și maxim ${fmt(mn + e)} mm. Cât este bătaia radială?`, u: 'mm', ans: e, tol: 0.001 },
      { id: 'c', text: `Cadranul mic arată ${rev} mm, iar acul mare este în dreptul diviziunii ${div}. Ce deplasare a palpatorului citești?`, u: 'mm', ans: +(rev + div * 0.01).toFixed(2), tol: 0.001 },
    ];
  },
  varianta: (ctx) => `Bătăile reale ale arborelui tău sunt diferite de ale colegilor; colecția de cuplaje: ${ctx.data.coup.map((c) => c.k).join(', ')}.`,

  async setup(ctx) {
    const { sh } = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [-40, 260, 340], target: [0, 60, 0] });
    const vb = [vBlock(), vBlock()];
    const axisY = vb[0].userData.axisHeight(sh.v.dFus / 2) + 0;
    // prismele sub fusuri
    vb.forEach((b, i) => { b.position.set(sh.pos[i === 0 ? 1 : 5].mid, 0, 0); b.scale.set(0.5, 1, 1); st.add(b); });
    const pivot = new THREE.Group(); pivot.position.y = axisY; st.add(pivot);
    const shaft = SH.steppedShaft(sh.spec, { fillet: 1.4 }); pivot.add(shaft);
    st.add(pivot);
    ctx.pivot = pivot; ctx.axisY = axisY;
    const stand = magneticStand(); stand.position.set(-200, 0, -40); st.add(stand);
    const ind = dialIndicator(); st.add(ind);
    ctx.stand = stand; ctx.ind = ind;
    ctx.placeIndicator = (k) => {
      const segIdx = [0, 2, 6][k];
      const x = sh.pos[segIdx].mid + (k === 1 ? 10 : 0);
      const r = sh.spec[segIdx].d / 2;
      ind.position.set(x, axisY + r + ind.userData.tipOffset - 0.5, 0);
      ind.rotation.set(0, 0, 0);
      stand.position.set(x - 125, 0, 120);
      stand.rotation.y = 0;
      ctx.curSect = k;
      st.view([x - 40, axisY + 120, 150], [x, axisY + 50, 0]);
    };
    ctx.reading = (k, ang) => {
      const e = ctx.data.runs[k], b = ctx.data.base[k], ph = ctx.data.phase[k];
      return b + e * (1 - Math.cos(ang - ph)) / 2;
    };
    ctx.placeIndicator(0);
    st.view([-40, 260, 340], [0, 60, 0], 1);
    // colecția de cuplaje, în spate
    ctx.coupObjs = ctx.data.coup.map((c, i) => { const o = c.make(); o.position.set(-260 + i * 130, 60, -260); o.visible = false; st.add(o); return o; });
  },

  steps: [
    {
      id: 'ordine', title: 'Pregătirea verificării bătăii', points: 15,
      intro: 'Atinge operațiile în ordinea în care le execuți la verificarea bătăii radiale.',
      render(el, ctx) {
        const order = ctx.rng.shuffle(ORD.map((t, i) => ({ label: t, i })));
        const w = W.order(order.map((o) => o.label));
        el.append(w);
        return { w, order, showSolution() { w.setValue(ORD.map((_, k) => order.findIndex((o) => o.i === k))); } };
      },
      check(ctx, api) {
        const v = api.w.value();
        if (v.length < ORD.length) return { incomplete: true };
        const seq = v.map((k) => api.order[k].i);
        const so = scorOrdine(seq, [[0, 1]]);
        return { ok: so.ok, frac: so.frac, msg: so.msg, record: seq };
      },
      solution: () => '<ol>' + ORD.map((o) => `<li>${o}</li>`).join('') + '</ol>',
    },
    {
      id: 'masurare', title: 'Măsoară bătaia radială în trei secțiuni', points: 35,
      intro: 'Alege secțiunea, apoi rotește arborele cu glisorul (o rotație completă). Urmărește acul comparatorului și notează <b>valoarea maximă și minimă</b> citite (cu două zecimale). Cadranul mic arată milimetrii întregi.',
      render(el, ctx) {
        const rows = SECT.map((s, k) => ({ s, k, mx: W.number({ width: 5 }), mn: W.number({ width: 5 }) }));
        const slider = h('input', { type: 'range', min: 0, max: 360, value: 0, step: 1, style: 'width:100%' });
        const angLbl = h('span', { class: 'eticheta' }, '0°');
        const upd = () => {
          const a = +slider.value * Math.PI / 180;
          ctx.pivot.rotation.x = a;
          if (ctx.curSect != null) ctx.ind.userData.setValue(ctx.reading(ctx.curSect, a));
          angLbl.textContent = `${slider.value}°`;
        };
        slider.addEventListener('input', upd);
        const btns = SECT.map((s, k) => h('button', { type: 'button', onclick: () => { ctx.placeIndicator(k); slider.value = 0; upd(); btns.forEach((b, j) => b.classList.toggle('on', j === k)); } }, s));
        btns.forEach((b) => b.classList.add('chip'));
        el.append(h('div', { class: 'q' }, 'Secțiunea:'), h('div', { class: 'chips' }, btns),
          h('div', { class: 'q' }, 'Rotirea arborelui: ', angLbl), slider,
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Secțiunea'), h('th', {}, 'Max (mm)'), h('th', {}, 'Min (mm)')),
            rows.map((r) => h('tr', {}, h('td', {}, r.s), h('td', {}, r.mx), h('td', {}, r.mn)))));
        ctx.placeIndicator(0); btns[0].classList.add('on'); upd();
        return { rows, showSolution() { rows.forEach((r) => { r.mx.set(+(ctx.data.base[r.k] + ctx.data.runs[r.k]).toFixed(2)); r.mn.set(+ctx.data.base[r.k].toFixed(2)); }); } };
      },
      check(ctx, api) {
        let good = 0;
        const rec = [];
        for (const r of api.rows) {
          const a = r.mx.value(), b = r.mn.value();
          if (Number.isNaN(a) || Number.isNaN(b)) return { incomplete: true };
          const mx = ctx.data.base[r.k] + ctx.data.runs[r.k], mn = ctx.data.base[r.k];
          // se acceptă și citirile față de zeroul fixat de elev (cadranul adus la zero, ca în pașii de pregătire): contează diferența max − min
          if (Math.abs(a - mx) <= 0.0101 && Math.abs(b - mn) <= 0.0101) good += 2;
          else if (Math.abs((a - b) - (mx - mn)) <= 0.0101 && Math.abs(b) < mn - 0.05) good += 2;
          else { if (Math.abs(a - mx) <= 0.0101) good++; if (Math.abs(b - mn) <= 0.0101) good++; }
          rec.push([a, b]);
        }
        ctx.measured = rec;
        return { ok: good === 6, frac: good / 6, msg: `${good} din 6 citiri corecte (toleranță: o diviziune).`, record: rec };
      },
      solution: (ctx) => SECT.map((s, k) => `${s}: max <b>${fmt(ctx.data.base[k] + ctx.data.runs[k])}</b>, min <b>${fmt(ctx.data.base[k])}</b> mm`).join('<br>'),
    },
    {
      id: 'concluzie', title: 'Calculează bătăile și decide montarea', points: 20,
      intro: 'Bătaia = max − min. Bătaia admisă: <b>0,03 mm</b> în fiecare secțiune.',
      render(el, ctx) {
        const ins = SECT.map(() => W.number({ width: 5 }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Secțiunea'), h('th', {}, 'Bătaia (mm)'), h('th', {}, 'Admis')), SECT.map((s, k) => h('tr', {}, h('td', {}, s), h('td', {}, ins[k]), h('td', {}, '0,03')))));
        const d = W.choice(['Arborele se poate monta', 'Arborele NU se poate monta: se îndreaptă sau se înlocuiește']);
        el.append(h('div', { class: 'q' }, 'Decizia:'), d);
        return { ins, d, showSolution() { ins.forEach((x, k) => x.set(+ctx.data.runs[k].toFixed(2))); d.setValue([ctx.data.runs.every((r) => r <= 0.03 + 1e-9) ? 0 : 1]); } };
      },
      check(ctx, api) {
        const v = api.ins.map((i) => i.value()); const d = api.d.value()[0];
        if (v.some(Number.isNaN) || d == null) return { incomplete: true };
        // bătaia se acceptă și calculată corect din citirile proprii ale elevului (pasul anterior)
        const m = ctx.measured || ctx.results.masurare?.answer || [];
        const okB = v.map((x, k) => Math.abs(x - ctx.data.runs[k]) < 0.0051 || (m[k] && Math.abs(x - (m[k][0] - m[k][1])) < 0.0051));
        let good = okB.filter(Boolean).length;
        const ok = ctx.data.runs.every((r) => r <= 0.03 + 1e-9) ? 0 : 1;
        const okProp = v.every((x) => x <= 0.03 + 1e-9) ? 0 : 1;
        if (d === ok || (okB.every(Boolean) && d === okProp)) good++;
        return { ok: good === 4, frac: good / 4, msg: `${good} din 4 corecte.`, record: { v, d } };
      },
      solution: (ctx) => SECT.map((s, k) => `${s}: <b>${fmt(ctx.data.runs[k])} mm</b>`).join(' · ') + `<br>Decizia: <b>${ctx.data.runs.every((r) => r <= 0.03 + 1e-9) ? 'se poate monta' : 'NU se poate monta'}</b>.`,
    },
    {
      id: 'cuplaje', title: 'Recunoaște cuplajele din colecție', points: 30,
      intro: 'Pe banc sunt cinci cuplaje (numerotate). Atinge un cuplaj ca să-l vezi de aproape, apoi completează tabelul.',
      render(el, ctx) {
        const st = ctx.stage;
        ctx.coupObjs.forEach((o) => (o.visible = true));
        (ctx.coupLbl || []).forEach((l) => l.remove());
        ctx.coupLbl = ctx.coupObjs.map((o, i) => st.label(o, `Cuplajul ${i + 1}`, { offset: [0, 75, 0], cls: 'acc' }));
        ctx.coupObjs.forEach((o) => st.pickable(o, () => st.focus(o, { dist: 260, dir: [0.4, 0.5, 0.8] })));
        st.view([0, 320, 140], [0, 40, -260]);
        const rows = ctx.data.coup.map((c) => ({ c, gr: W.select(O_GR), comp: W.select(O_DN), am: W.select(O_DN), ex: W.select(O_EX) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', { style: 'width:3em' }, 'Nr.'), h('th', {}, 'Clasificare')),
          rows.map((r, i) => h('tr', {}, h('td', {}, h('b', {}, String(i + 1))), h('td', {}, h('div', {}, 'Grupa: ', r.gr), h('div', {}, 'Compensează abateri de poziție? ', r.comp), h('div', {}, 'Amortizează șocuri? ', r.am), h('div', {}, 'Exemplu: ', r.ex))))));
        const q = W.choice(['cuplaj cu flanșe', 'cuplaj elastic cu bolțuri', 'cuplaj cardanic', 'ambreiaj cu fricțiune']);
        el.append(h('div', { class: 'q' }, 'Ce cuplaj leagă motorul de arborele standului de transmisie?'), q);
        return { rows, q, showSolution() { rows.forEach((r) => { r.gr.set(r.c.grupa); r.comp.set(r.c.comp); r.am.set(r.c.amort); r.ex.set(r.c.ex[0]); }); q.setValue([1]); } };
      },
      check(ctx, api) {
        let good = 0, n = 0;
        for (const r of api.rows) {
          const v = [r.gr.valueIdx(), r.comp.valueIdx(), r.am.valueIdx(), r.ex.valueIdx()];
          if (v.some((x) => x < 0)) return { incomplete: true };
          good += [v[0] === r.c.grupa, v[1] === r.c.comp, v[2] === r.c.amort, r.c.ex.includes(v[3])].filter(Boolean).length; n += 4;
        }
        const qv = api.q.value()[0]; if (qv == null) return { incomplete: true };
        if (qv === 1) good++; n++;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n} corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.coup.map((c, i) => `${i + 1}: <b>${c.make().name}</b> – ${O_GR[c.grupa]}, compensează: ${O_DN[c.comp]}, amortizează: ${O_DN[c.amort]}, ex.: ${O_EX[c.ex[0]]}`).join('<br>') + '<br>Standul: <b>cuplaj elastic cu bolțuri</b>.',
    },
  ],
});
