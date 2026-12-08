// M IV · IP · 08.03.2027 — Montarea prezoanelor și controlul asamblării filetate (E5)
import * as THREE from 'three';
import { runLab, h, W, fmt, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import { stud, hexNut, METRIC } from '../models/threads.js';

const MATERIAL = [['oțel', 1], ['fontă', 1.25], ['aliaj de aluminiu', 2]];
const ORD = ['curăț gaura filetată și verific filetul (cu un șurub sau cu tarodul)', 'înșurubez două piulițe pe capătul liber al prezonului și le contrapiulițez', 'înșurubez prezonul în corp cu cheia pe piulița de sus, până la lungimea de înșurubare', 'desfac piulițele: țin piulița de jos și o deșurubez pe cea de sus', 'verific perpendicularitatea prezonului cu echerul, din două direcții'];
const DEF = ['prezon corect montat', 'prezon înclinat (nu e perpendicular pe suprafață)', 'prezon înșurubat insuficient'];

runLab({
  id: 'm4-07-prezoane',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '08.03.2027',
  title: 'Montarea prezoanelor și controlul asamblării filetate',
  goal: 'Stabilești lungimea de înșurubare a prezonului după materialul corpului, montezi virtual un prezon cu metoda celor două piulițe, verifici perpendicularitatea și controlezi asamblarea (proba E5).',
  paperTask: 'În atelier (E5): montezi un prezon cu două piulițe, verifici cu echerul și asamblezi capacul; completezi fișa de control.',
  teorie: `<p><b>Prezonul</b> are filet la ambele capete. Capătul scurt (b₁) se înșurubează definitiv în corpul piesei, iar pe capătul lung se montează piesa și piulița. Se folosește la piese care se demontează des (capace, chiulase), ca să nu se uzeze filetul din corp.</p>
<p><b>Lungimea de înșurubare</b> depinde de materialul corpului: oțel b₁ ≈ <b>d</b>; fontă b₁ ≈ <b>1,25·d</b>; aliaje de aluminiu b₁ ≈ <b>2·d</b>. Gaura filetată trebuie să fie mai adâncă decât b₁ (cu câțiva pași), iar gaura de burghiu și mai adâncă.</p>
<p><b>Montarea cu două piulițe</b>: pe capătul liber se înșurubează două piulițe strânse una contra alteia; cu cheia pe piulița de sus se înșurubează prezonul. Se poate folosi și o cheie specială de prezoane. Prezonul trebuie să fie <b>perpendicular</b> pe suprafață – se verifică cu echerul, din două direcții.</p>
<p><b>Controlul asamblării filetate</b>: șuruburile/prezoanele perpendiculare, strânse la moment, piulițele asigurate, capetele depășesc piulița cu 1–2 pași, filetele nedeteriorate.</p>`,
  data(rng) {
    const d = rng.pick([8, 10, 12]);
    const mi = rng.int(0, 2);
    const b1 = d * MATERIAL[mi][1];
    const def = rng.pick([0, 0, 1, 2]);
    return { d, mi, b1, def };
  },
  intrebari(ctx) {
    const r = ctx.rng; const d = r.pick([10, 16]); const m = r.int(0, 2);
    return [
      { id: 'b1', text: `Lungimea de înșurubare a unui prezon M${d} într-un corp din ${MATERIAL[m][0]}:`, u: 'mm', ans: d * MATERIAL[m][1], tol: 0.01 },
      { id: 'pasi', text: `Câte rotații complete faci ca să înșurubezi ${d * 2} mm un prezon M${d} (pas ${fmt(METRIC[d])}), rotunjit la întreg?`, u: 'rot', ans: Math.round(d * 2 / METRIC[d]), tol: 0 },
    ];
  },
  varianta: (ctx) => `Prezon M${ctx.data.d} într-un corp din ${MATERIAL[ctx.data.mi][0]}.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [120, 200, 240], target: [0, 60, 0], bench: 'lab', minDist: 25 });
    const matCorp = [MAT.steelBrushed(), MAT.castIronPainted(0x50606e), new THREE.MeshPhysicalMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.4 })][d.mi];
    const block = new THREE.Mesh(chamferBox(160, 60, 110, 3), matCorp); block.position.y = 30; st.add(block);
    const face = new THREE.Mesh(new THREE.RingGeometry(d.d / 2, d.d / 2 + 1.5, 32), MAT.steelBlack()); face.rotation.x = -Math.PI / 2; face.position.y = 60.05; st.add(face);
    const L = Math.round(d.b1 + 3.5 * d.d);
    const S = stud(d.d, L); // axa y, capătul b1 în jos (y ∈ [−b1, 0])
    const holder = new THREE.Group(); holder.add(S); st.add(holder);
    const n1 = hexNut(d.d), n2 = hexNut(d.d); holder.add(n1); holder.add(n2);
    const sbody = S.userData; const top = L - sbody.b1;
    n1.position.y = top - 1.6 * d.d - 0.5; n2.position.y = top - 0.8 * d.d;
    // echerul așezat pe fața corpului: talpa spre stânga, lama verticală cu fața pe prezon
    const sq = new THREE.Group(); sq.visible = false; st.add(sq); ctx.sq = sq;
    const stock = new THREE.Mesh(chamferBox(70, 20, 12, 0.6), MAT.steelBlack()); stock.position.set(-35 - 12, 10, 0); sq.add(stock);
    const blade = new THREE.Mesh(chamferBox(1.8, 100, 20, 0.2), MAT.steelBrushed()); blade.position.set(-0.9, 50, 0); sq.add(blade);
    for (const x of [-57, -27]) { const rv = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 12.4, 20), MAT.brass()); rv.rotation.x = Math.PI / 2; rv.position.set(x, 10, 0); sq.add(rv); }
    ctx.holder = holder; ctx.L = L; ctx.b1 = sbody.b1;
    ctx.setDepth = (dep) => {
      // dep = cât a intrat filetul în corp (mm)
      const tilt = d.def === 1 ? 0.06 : 0;
      holder.position.set(0, 60 + sbody.b1 - dep, 0);
      holder.rotation.set(0, dep / METRIC[d.d] * Math.PI * 2, tilt * Math.min(1, dep / sbody.b1));
    };
    ctx.setDepth(0);
    ctx.checkSquare = () => { n1.visible = n2.visible = false; sq.visible = true; sq.position.set(-d.d / 2, 60, 0); st.view([10, 95, 150], [-10, 85, 0]); };
  },

  steps: [
    {
      id: 'lungime', title: 'Lungimea de înșurubare', points: 20,
      render(el, ctx) {
        const d = ctx.data; const b = W.number({ width: 5 });
        el.append(W.note(`Prezon <b>M${d.d}</b>, corp din <b>${MATERIAL[d.mi][0]}</b>.`), h('div', { class: 'q' }, 'b₁ ='), b);
        return { b, showSolution() { b.set(d.b1); } };
      },
      check(ctx, api) { const v = api.b.value(); if (Number.isNaN(v)) return { incomplete: true }; return { ok: Math.abs(v - ctx.data.b1) <= 0.5 /* b₁ ≈ k·d: se acceptă și rotunjit la mm */, record: v }; },
      solution: (ctx) => `b₁ = ${MATERIAL[ctx.data.mi][1] === 1 ? '' : fmt(MATERIAL[ctx.data.mi][1]) + ' · '}${ctx.data.d} = <b>${fmt(ctx.data.b1)} mm</b>`,
    },
    {
      id: 'ordine', title: 'Montarea cu două piulițe', points: 25,
      render(el, ctx) {
        const perm = ctx.rng.shuffle(ORD.map((_, i) => i));
        const w = W.order(perm.map((i) => ORD[i]));
        el.append(w);
        return { w, perm, showSolution() { w.setValue(ORD.map((_, i) => perm.indexOf(i))); } };
      },
      check(ctx, api) {
        const v = api.w.value().map((k) => api.perm[k]); if (v.length < ORD.length) return { incomplete: true };
        const so = scorOrdine(v, []);
        return { ok: so.ok, frac: so.frac, msg: so.msg, record: v };
      },
      solution: () => ORD.map((t, i) => `${i + 1}. ${t}`).join('<br>'),
    },
    {
      id: 'montare', title: 'Înșurubează prezonul și controlează-l', points: 40,
      intro: 'Rotește cheia (glisorul) ca să înșurubezi prezonul. Citește cât a intrat, apoi scoate piulițele, așază echerul și verifică perpendicularitatea (fanta de lumină dintre lamă și prezon).',
      render(el, ctx) {
        const d = ctx.data;
        const maxDep = d.def === 2 ? d.b1 * 0.55 : d.b1; // la defectul „insuficient” filetul din gaură e murdar: nu intră mai mult
        const sl = h('input', { type: 'range', min: 0, max: Math.ceil(d.b1 * 1.2), step: 0.5, value: 0, style: 'width:100%' });
        const info = h('div', { class: 'note' }, 'Înșurubat: 0 mm');
        sl.addEventListener('input', () => { const v = Math.min(+sl.value, maxDep); ctx.setDepth(v); info.textContent = `Înșurubat: ${fmt(v, 1)} mm` + (+sl.value > maxDep ? ' – prezonul nu mai intră (se blochează)' : ''); ctx.dep = v; });
        const c = W.choice(DEF);
        el.append(sl, info, h('div', { class: 'chips' }, h('button', { type: 'button', onclick: () => ctx.checkSquare() }, 'Așază echerul')), h('div', { class: 'q' }, 'Constatarea:'), c);
        ctx.stage.view([120, 160, 220], [0, 70, 0]);
        return { c, showSolution() { sl.value = maxDep; sl.dispatchEvent(new Event('input')); c.setValue([d.def]); } };
      },
      check(ctx, api) {
        const v = api.c.value()[0]; if (v == null) return { incomplete: true };
        if (ctx.dep == null || ctx.dep < Math.min(ctx.data.b1 * 0.5, 2)) return { incomplete: true, msg: 'Înșurubează întâi prezonul.' };
        return { ok: v === ctx.data.def, msg: v === ctx.data.def ? 'Corect.' : 'Mai privește: echerul și lungimea înșurubată.', record: v };
      },
      solution: (ctx) => `<b>${DEF[ctx.data.def]}</b>`,
    },
    {
      id: 'remediere', title: 'Ce faci în fiecare caz?', points: 15,
      render(el) {
        const q1 = W.choice(['se scoate, se verifică gaura și filetul, se remontează perpendicular', 'se îndreaptă cu ciocanul']);
        const q2 = W.choice(['se scoate, se curăță/se refiletează gaura cu tarodul și se reînșurubează', 'se lasă așa, piulița strânge oricum']);
        el.append(h('div', { class: 'q' }, '1. Prezon înclinat:'), q1, h('div', { class: 'q' }, '2. Prezon care nu intră până la lungimea de înșurubare:'), q2);
        return { q1, q2, showSolution() { q1.setValue([0]); q2.setValue([0]); } };
      },
      check(ctx, api) {
        const v = [api.q1.value()[0], api.q2.value()[0]]; if (v.some((x) => x == null)) return { incomplete: true };
        const good = (v[0] === 0) + (v[1] === 0);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: v };
      },
      solution: () => 'se scoate și se remontează perpendicular · se curăță/refiletează gaura',
    },
  ],
});
