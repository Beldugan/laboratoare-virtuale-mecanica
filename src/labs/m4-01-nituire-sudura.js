// M IV · IP · 07.12.2026 — Controlul îmbinării nituite (E3) și controlul vizual al sudurii cap la cap
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import { rivetedLap, buttWeld } from '../models/joints.js';
import { makeCaliper } from './measure-common.js';

const DEF_NIT = ['nit corect', 'cap deplasat (excentric)', 'cap incomplet, prea mic', 'cap fisurat', 'table nestrânse (joc între table)'];
const K_NIT = ['ok', 'excentric', 'mic', 'crapat', 'joc'];
const REM_NIT = ['se acceptă', 'se înlocuiește nitul (se găurește capul, se scoate tija, se nituiește din nou)'];
const DEF_SUD = ['cordon corect', 'pori (porozitate)', 'fisură', 'crestătură marginală', 'stropi de metal', 'cordon neuniform (lățime și înălțime variabile)'];
const K_SUD = ['ok', 'pori', 'fisura', 'crestatura', 'stropi', 'neuniform'];
const CAUZA_SUD = { ok: '—', pori: 'electrod umed, suprafețe murdare (rugină, ulei), arc prea lung', fisura: 'răcire prea rapidă, material greu sudabil, rost necorespunzător', crestatura: 'curent prea mare, viteză prea mare, înclinare greșită a electrodului', stropi: 'curent prea mare, arc prea lung, polaritate greșită', neuniform: 'viteză de sudare și lungime a arcului neconstante' };

runLab({
  id: 'm4-01-nituire-sudura',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '07.12.2026',
  title: 'Controlul îmbinării nituite și controlul vizual al sudurii',
  goal: 'Calculezi lungimea tijei nitului, controlezi vizual și cu șablonul o îmbinare nituită (proba E3) și recunoști defectele unei suduri cap la cap, cu cauzele lor.',
  paperTask: 'În atelier: execuți îmbinarea nituită de probă (E3) și completezi fișa de control; la demonstrația de sudare notezi defectele observate.',
  teorie: `<h3>Nituirea</h3><p>Diametrul nitului se alege după grosimea tablelor: <b>d ≈ 2 · s</b> (s – grosimea tablei celei mai subțiri), rotunjit la diametrele standard (3, 4, 5, 6, 8 mm). Gaura se face cu 0,1…0,2 mm mai mare decât nitul.</p>
<p><b>Lungimea tijei</b> pentru capul de închidere semirotund: <b>L = Σs + (1,5…1,7)·d</b>; pentru cap înecat: L = Σs + (0,8…1,2)·d.</p>
<p><b>Controlul</b>: capetele trebuie să fie <b>centrate</b>, complete (formă semirotundă, fără fisuri), așezate strâns pe tablă; tablele trebuie să fie strânse între ele (nu se introduce lamela de 0,1 mm). Un nit defect se <b>înlocuiește</b>: se găurește capul cu un burghiu de diametrul nitului, se taie capul, se scoate tija cu dornul și se nituiește din nou.</p>
<h3>Controlul vizual al sudurii</h3><table class="tabel"><tr><th>Defect</th><th>Cauze</th></tr>${K_SUD.slice(1).map((k, i) => `<tr><td>${DEF_SUD[i + 1]}</td><td>${CAUZA_SUD[k]}</td></tr>`).join('')}</table>
<div class="nssm"><h3>NSSM</h3><ul><li>la nituire: ochelari, nicovala stabilă, ciocanul bine fixat în coadă;</li><li>la sudare: mască cu filtru, mănuși și șorț de piele, paravane pentru cei din jur, ventilație.</li></ul></div>`,
  data(rng) {
    const s = rng.pick([2, 2.5, 3]);
    const dStd = [3, 4, 5, 6, 8];
    const d = dStd.find((x) => x >= 2 * s) ?? 6;
    const nitDefs = ['ok', ...rng.shuffle(['excentric', 'mic', 'crapat', 'joc']).slice(0, 2), 'ok', 'ok'];
    const nits = rng.shuffle(nitDefs);
    const zones = rng.shuffle(['ok', ...rng.shuffle(['pori', 'fisura', 'crestatura', 'stropi', 'neuniform']).slice(0, 3)]);
    return { s, d, L: 2 * s + 1.5 * d, nits, zones };
  },
  intrebari(ctx) {
    const r = ctx.rng;
    const s1 = r.pick([3, 4]), s2 = r.pick([2, 3]), d = r.pick([5, 6]);
    return [
      { id: 'L', text: `Table de ${s1} mm și ${s2} mm, nit Ø${d}, cap de închidere semirotund (L = Σs + 1,5·d). Lungimea tijei:`, u: 'mm', ans: s1 + s2 + 1.5 * d, tol: 0.01 },
      { id: 'd', text: `Ce diametru aproximativ de nit (d ≈ 2·s) alegi pentru table de ${r.pick([2, 3])} mm? (valoarea calculată)`, u: 'mm', ans: null, tol: 0.01 },
    ].map((q) => { if (q.id === 'd') q.ans = 2 * +q.text.match(/table de (\d)/)[1]; return q; });
  },
  varianta: (ctx) => `Table de ${fmt(ctx.data.s)} mm, nituri Ø${ctx.data.d}; ${ctx.data.nits.length} nituri și ${ctx.data.zones.length} zone de sudură de controlat.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 260, 330], target: [0, 0, 30], bench: 'lab', minDist: 25 });
    const lap = rivetedLap({ n: 5, d: d.d, s: d.s, defects: d.nits }); lap.position.set(-20, 0, -40); st.add(lap); ctx.lap = lap;
    lap.userData.xs.forEach((x, i) => { const o = new THREE.Object3D(); o.position.set(-20 + x, lap.userData.top + d.d, -40); st.add(o); st.label(o, `${i + 1}`, { offset: [0, 4, 0], cls: 'acc' }); });
    const weld = buttWeld({ L: 220, s: 6, zones: d.zones }); weld.position.set(0, 0, 110); st.add(weld); ctx.weld = weld;
    d.zones.forEach((z, i) => { const o = new THREE.Object3D(); o.position.set(-110 + (i + 0.5) * weld.userData.zl, 10, 110 - 30); st.add(o); st.label(o, String.fromCharCode(65 + i), { cls: 'acc' }); });
    ctx.C = makeCaliper(st, [170, 2, -120]);
    ctx.lookNit = (i) => { const x = -20 + lap.userData.xs[i]; st.view([x + 12, lap.userData.top + 45, -40 + 40], [x, lap.userData.top, -40]); };
    ctx.lookSide = () => st.view([-20, 10, 60], [-20, 4, -40]);
    ctx.lookZone = (i) => { const x = -110 + (i + 0.5) * weld.userData.zl; st.view([x + 15, 70, 110 + 60], [x, 6, 110]); };
  },

  steps: [
    {
      id: 'calcul', title: 'Alegerea nitului și lungimea tijei', points: 20,
      render(el, ctx) {
        const d = ctx.data;
        const dn = W.number({ width: 4 }), L = W.number({ width: 5 });
        el.append(W.note(`Se nituiesc prin suprapunere două platbande de <b>${fmt(d.s)} mm</b>, cu cap de închidere semirotund. Diametre standard: 3, 4, 5, 6, 8 mm.`),
          h('div', { class: 'q' }, '1. Diametrul nitului (d ≈ 2·s, rotunjit în sus la valoarea standard):'), dn,
          h('div', { class: 'q' }, '2. Lungimea tijei L = Σs + 1,5·d:'), L);
        return { dn, L, showSolution() { dn.set(d.d); L.set(d.L); } };
      },
      check(ctx, api) {
        const a = api.dn.value(), b = api.L.value(); if (Number.isNaN(a) || Number.isNaN(b)) return { incomplete: true };
        // L se acceptă și calculat corect cu diametrul ales de elev (eroarea nu se depunctează de două ori)
        const good = (a === ctx.data.d) + [ctx.data.d, a].some((dd) => b >= 2 * ctx.data.s + 1.5 * dd - 0.01 && b <= 2 * ctx.data.s + 1.7 * dd + 0.01) /* teoria: Σs + (1,5…1,7)·d */;
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => `d = <b>${ctx.data.d} mm</b>; L = ${fmt(2 * ctx.data.s)} + 1,5 · ${ctx.data.d} = <b>${fmt(ctx.data.L)} mm</b>`,
    },
    {
      id: 'nituri', title: 'Controlul îmbinării nituite (E3)', points: 35,
      intro: 'Privește fiecare nit de aproape și din lateral (ca să vezi dacă tablele sunt strânse). Alege defectul și decizia.',
      render(el, ctx) {
        const rows = ctx.data.nits.map((k, i) => ({ k, i, def: W.select(DEF_NIT), rem: W.select(REM_NIT) }));
        el.append(h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.lookSide() }, 'Privește din lateral')),
          h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Nit'), h('th', {}, ''), h('th', {}, 'Constatare'), h('th', {}, 'Decizie')),
            rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, h('button', { type: 'button', onclick: () => ctx.lookNit(r.i) }, 'Privește')), h('td', {}, r.def), h('td', {}, r.rem)))));
        ctx.stage.view([-20, 150, 160], [-20, 0, -40]);
        return { rows, showSolution() { rows.forEach((r) => { r.def.set(K_NIT.indexOf(r.k)); r.rem.set(r.k === 'ok' ? 0 : 1); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.def.valueIdx(), b = r.rem.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; if (K_NIT[a] === r.k) good++; if (b === (r.k === 'ok' ? 0 : 1)) good++; }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.nits.map((k, i) => `${i + 1}: <b>${DEF_NIT[K_NIT.indexOf(k)]}</b>`).join(' · '),
    },
    {
      id: 'sudura', title: 'Controlul vizual al sudurii cap la cap', points: 35,
      intro: 'Cordonul are patru zone (A–D). Privește fiecare zonă și alege ce defect are și cauza lui.',
      render(el, ctx) {
        const CAUZE = Object.values(CAUZA_SUD);
        const rows = ctx.data.zones.map((k, i) => ({ k, i, def: W.select(DEF_SUD), c: W.select(CAUZE) }));
        el.append(h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Zona'), h('th', {}, ''), h('th', {}, 'Defectul'), h('th', {}, 'Cauza')),
          rows.map((r) => h('tr', {}, h('td', {}, String.fromCharCode(65 + r.i)), h('td', {}, h('button', { type: 'button', onclick: () => ctx.lookZone(r.i) }, 'Privește')), h('td', {}, r.def), h('td', {}, r.c)))));
        ctx.stage.view([0, 170, 270], [0, 0, 110]);
        return { rows, CAUZE, showSolution() { rows.forEach((r) => { r.def.set(K_SUD.indexOf(r.k)); r.c.set(CAUZE.indexOf(CAUZA_SUD[r.k])); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) { const a = r.def.valueIdx(), b = r.c.valueIdx(); if (a < 0 || b < 0) return { incomplete: true }; if (K_SUD[a] === r.k) good++; if (api.CAUZE[b] === CAUZA_SUD[r.k]) good++; }
        const n = api.rows.length * 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: good };
      },
      solution: (ctx) => ctx.data.zones.map((k, i) => `${String.fromCharCode(65 + i)}: <b>${DEF_SUD[K_SUD.indexOf(k)]}</b> – ${CAUZA_SUD[k]}`).join('<br>'),
    },
    {
      id: 'nssm', title: 'Securitatea muncii', points: 10,
      render(el) {
        const q1 = W.choice(['mască cu filtru, mănuși și șorț de piele', 'doar ochelari de soare', 'mănuși textile subțiri']);
        const q2 = W.choice(['se găurește capul nitului și se scoate tija', 'se mai lovește peste el până se îndreaptă', 'se sudează peste']);
        el.append(h('div', { class: 'q' }, '1. Echipamentul sudorului:'), q1, h('div', { class: 'q' }, '2. Un nit cu capul fisurat:'), q2);
        return { q1, q2, showSolution() { q1.setValue([0]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'mască cu filtru, mănuși și șorț de piele · se găurește capul și se înlocuiește nitul',
    },
  ],
});
