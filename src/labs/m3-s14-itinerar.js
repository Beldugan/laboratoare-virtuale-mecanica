// M III · S14 · 16.12.2026 — Alegerea materialului și a itinerarului tehnologic pentru arborele standului (LT)
import * as THREE from 'three';
import { runLab, h, W, scorOrdine } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as SH from '../models/shafts.js';
import * as MS from '../models/measuring.js';
import { vBlock } from '../models/fixtures.js';
import { studentShaft } from './shaft-common.js';

const BARS = [25, 30, 35, 36, 40];
const MATS = ['C45 îmbunătățit (oțel carbon de calitate)', 'E335 (oțel de uz general)', 'S235JR (oțel de construcții)', '42CrMo4 (oțel aliat pentru îmbunătățire)', '16MnCr5 (oțel de cementare)', 'Fontă cu grafit nodular'];
const WHY = [
  'Arborele transmite putere mică, iar fusurile lucrează în rulmenți: un oțel carbon de calitate, îmbunătățit, este suficient și ieftin',
  'Trebuie oțelul cel mai scump, ca să fie sigur',
  'Fonta se prelucrează cel mai ușor, deci e cea mai bună pentru arbori în trepte',
  'Oțelul de cementare este obligatoriu pentru orice arbore',
];
const OPS = [
  { op: 'Debitarea semifabricatului', m: 0 },
  { op: 'Frezarea capetelor și centruirea', m: 1, alt: [2] }, // la școală se face des pe strung
  { op: 'Strunjirea de degroșare între vârfuri', m: 2 },
  { op: 'Tratamentul termic de îmbunătățire (călire + revenire înaltă)', m: 3 },
  { op: 'Strunjirea de finisare: trepte, teșiri, racordări', m: 2 },
  { op: 'Frezarea canalelor de pană', m: 4 },
  { op: 'Rectificarea fusurilor', m: 5 },
  { op: 'Controlul final', m: 6 },
];
const MACH = ['fierăstrău mecanic alternativ', 'mașină de frezat și centruit', 'strung normal (între vârfuri)', 'cuptor de tratament termic', 'mașină de frezat cu freză deget', 'mașină de rectificat rotund', 'șubler, micrometru, comparator', 'mașină de găurit cu coloană'];

runLab({
  id: 'm3-s14-itinerar',
  module: 'Modulul III – Organe de mașini',
  week: 'S14',
  date: '16.12.2026',
  title: 'Arborele standului: materialul, semifabricatul și itinerarul tehnologic',
  goal: 'Pe baza arborelui măsurat la S13 alegi semifabricatul și materialul și ordonezi operațiile tehnologice, cu mașina-unealtă pentru fiecare.',
  paperTask: 'Treci în caiet fișa: material, semifabricat (Ø × lungime) și itinerarul tehnologic cu mașinile-unelte.',
  teorie: `<p>Materialul arborelui se alege după solicitări, turație, uzura fusurilor și cost:</p><ul><li>oțeluri carbon de uz general (S275, E295, E335) – arbori puțin solicitați, fără tratament;</li><li>oțeluri carbon de calitate (C35, <b>C45</b>) – cei mai folosiți; se îmbunătățesc (călire + revenire înaltă); fusurile se pot căli superficial (CIF);</li><li>oțeluri aliate (41Cr4, 42CrMo4; 16MnCr5 pentru cementare) – arbori puternic solicitați;</li><li>fonte cu grafit nodular – arbori cotiți mari, turnați.</li></ul>
<p><b>Semifabricatele</b>: bare laminate (diferențe mici de diametru), piese forjate (trepte mari), piese turnate. Bara se alege cu diametrul imediat superior diametrului maxim, cu un adaos de 2…5 mm pe diametru; lungimea de debitare = lungimea arborelui + 2…3 mm la fiecare capăt.</p>
<h3>Itinerarul tehnologic al unui arbore în trepte</h3><ol><li>debitarea semifabricatului (fierăstrău);</li><li>frezarea capetelor și centruirea;</li><li>strunjirea de degroșare între vârfuri;</li><li>tratamentul termic de îmbunătățire;</li><li>strunjirea de finisare, teșiri, racordări;</li><li>frezarea canalelor de pană;</li><li>rectificarea fusurilor și a porțiunilor de calare;</li><li>controlul final.</li></ol><p>Rectificarea se face <b>după</b> tratamentul termic (care deformează piesa); canalul de pană se frezează <b>înaintea</b> rectificării.</p>`,
  intrebari(ctx) {
    const r = ctx.rng;
    const dmax = r.pick([28, 32, 38, 42]), L = r.pick([180, 210, 260, 320]), a = r.pick([2, 2.5, 3]);
    const bars = [25, 30, 32, 35, 36, 40, 45, 50];
    const bar = bars.find((b) => b - dmax >= 2);
    return [
      { id: 'bar', text: `Un arbore are diametrul maxim Ø${dmax}. Din barele Ø${bars.join(', Ø')} alegi bara cea mai mică cu adaos de cel puțin 2 mm pe diametru. Ce diametru are?`, u: 'mm', ans: bar, tol: 0.01 },
      { id: 'L', text: `Arborele are ${L} mm lungime și lași ${String(a).replace('.', ',')} mm adaos la fiecare capăt. Lungimea de debitare:`, u: 'mm', ans: L + 2 * a, tol: 0.01 },
    ];
  },
  varianta: (ctx) => `Arborele tău: ${ctx.data.sh.spec.map((s) => `Ø${s.d}×${s.l}`).join(' · ')} (L = ${ctx.data.sh.L} mm)`,
  data(rng, code) { return { sh: studentShaft(code) }; },

  async setup(ctx) {
    const { sh } = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [260, 420, 560], target: [-20, 20, 80] });
    // arborele finit pe prisme (modelul de la S13)
    const vb = [vBlock(), vBlock()];
    const axisY = vb[0].userData.axisHeight(sh.v.dBody / 2);
    vb.forEach((b, i) => { b.position.set(sh.pos[i === 0 ? 2 : 4].mid, 0, -60); st.add(b); });
    ctx.axisY = axisY;
    ctx.piece = new THREE.Group();
    ctx.piece.position.set(0, axisY, -60);
    st.add(ctx.piece);
    ctx.showStage = (k) => {
      ctx.piece.clear();
      const spec = sh.spec.map((s) => ({ ...s }));
      let obj;
      if (k <= 0) { obj = SH.roundBar(ctx.barD || 35, sh.L + 120); }
      else if (k === 1) { obj = SH.roundBar(ctx.barD || 35, sh.L + 5); }
      else if (k === 2) {
        obj = SH.steppedShaft([{ key: 'corp', name: 'Semifabricat frezat și centruit', d: ctx.barD || 35, l: sh.L, mat: 'turned' }], { chamfer: [0, 0], centerHoles: 4 });
        obj.traverse((o) => { if (o.isMesh) o.material = (Array.isArray(o.material) ? o.material : [o.material]).map(() => new THREE.MeshStandardMaterial({ color: 0x5b6067, metalness: 0.75, roughness: 0.65 })); });
      } else {
        const rough = k === 3 || k === 4;
        const s2 = spec.map((s) => ({ ...s, d: rough ? s.d + 1.6 : s.d, mat: k >= 7 ? s.mat : 'turned', keyway: k >= 6 ? s.keyway : undefined }));
        obj = SH.steppedShaft(s2, { fillet: rough ? 0 : 1.4, chamfer: rough ? [0, 0] : [1, 1], centerHoles: 4 });
        if (k === 4) obj.traverse((o) => { if (o.isMesh) o.material = (Array.isArray(o.material) ? o.material : [o.material]).map(() => new THREE.MeshPhysicalMaterial({ color: 0x4d5560, metalness: 0.85, roughness: 0.5 })); });
      }
      ctx.piece.add(obj);
      if (k === 8) {
        const mic = MS.micrometer({ opening: 20.01 });
        const g = new THREE.Group(); g.add(mic); g.rotation.y = -Math.PI / 2; g.position.set(sh.pos[1].mid, 0, -10);
        ctx.piece.add(g);
      }
    };
    ctx.showStage(7);

    // stelajul cu bare laminate (semifabricate)
    ctx.bars = BARS.map((d, i) => {
      const b = SH.roundBar(d, 300);
      b.position.set(-30, d / 2, 90 + i * 52);
      b.userData.d = d;
      st.add(b);
      st.label(b, `Ø${d}`, { offset: [165, 0, 0] });
      return b;
    });
  },

  steps: [
    {
      id: 'semif', title: 'Alege semifabricatul (bara laminată)', points: 20,
      intro: 'Arborele tău (cel măsurat la S13) se execută dintr-o bară laminată rotundă. Diametrul barei trebuie să fie <b>imediat mai mare</b> decât diametrul maxim al arborelui, cu un adaos de prelucrare de <b>2…5 mm pe diametru</b>.',
      render(el, ctx) {
        const { sh } = ctx.data;
        const dmax = W.number();
        const chosen = h('span', { class: 'chip on' }, 'nicio bară aleasă');
        let pick = null;
        ctx.bars.forEach((b) => ctx.stage.pickable(b, (o) => {
          if (el.classList.contains('locked')) return;
          pick = o.userData.d; ctx.barD = pick; chosen.textContent = `bara Ø${pick}`;
          ctx.bars.forEach((x) => { x.userData.locked = x === o; ctx.stage.setTint(x, x === o ? 0xc8551b : null, 0.4); });
        }));
        el.append(h('div', { class: 'note' }, `Arborele tău: ${sh.spec.map((s) => `Ø${s.d}×${s.l}`).join(' · ')} (lungime totală ${sh.L} mm).`),
          h('div', { class: 'q' }, 'Diametrul maxim al arborelui:'), dmax,
          h('div', { class: 'q' }, 'Atinge în imagine bara pe care o alegi:'), chosen);
        ctx.stage.view([260, 420, 560], [-20, 20, 120]);
        return { dmax, get pick() { return pick; }, showSolution() { dmax.set(sh.v.dGuler); pick = 35; ctx.barD = 35; chosen.textContent = 'bara Ø35'; } };
      },
      check(ctx, api) {
        const { sh } = ctx.data;
        const v = api.dmax.value();
        if (Number.isNaN(v) || api.pick == null) return { incomplete: true, msg: 'Scrie diametrul maxim și alege o bară din imagine.' };
        const okD = Math.abs(v - sh.v.dGuler) < 0.01;
        const okBar = [35, 36].includes(api.pick);
        return { ok: okD && okBar, frac: (okD ? 0.4 : 0) + (okBar ? 0.6 : 0), msg: okBar ? '' : `Bara Ø${api.pick} dă un adaos de ${api.pick - sh.v.dGuler} mm pe diametru.`, record: { dmax: v, bar: api.pick } };
      },
      solution: (ctx) => `Diametrul maxim este al gulerului: <b>Ø${ctx.data.sh.v.dGuler}</b>. Bara: <b>Ø35</b> (adaos ${35 - ctx.data.sh.v.dGuler} mm) sau Ø36.`,
    },
    {
      id: 'lungime', title: 'Lungimea de debitare', points: 15,
      intro: 'Lungimea de debitare = lungimea arborelui + un adaos de <b>2…3 mm la fiecare capăt</b> (pentru frezarea capetelor).',
      render(el, ctx) {
        const { sh } = ctx.data;
        const L = W.number();
        el.append(h('div', { class: 'note' }, `Lungimea totală a arborelui: ${sh.spec.map((s) => s.l).join(' + ')} = ? mm`),
          h('div', { class: 'q' }, 'Lungimea de debitare a semifabricatului:'), L);
        ctx.showStage(1);
        ctx.stage.view([0, 300, 420], [0, ctx.axisY - 20, -60]);
        return { L, showSolution() { L.set(sh.L + 5); } };
      },
      check(ctx, api) {
        const v = api.L.value();
        if (Number.isNaN(v)) return { incomplete: true };
        const L = ctx.data.sh.L;
        const ok = v >= L + 4 - 1e-6 && v <= L + 6 + 1e-6;
        return { ok, msg: ok ? '' : (v < L + 4 ? 'Prea puțin adaos.' : 'Prea mult adaos (risipă de material).'), record: v };
      },
      solution: (ctx) => `L = ${ctx.data.sh.L} + 2 × (2…3) = <b>${ctx.data.sh.L + 4}…${ctx.data.sh.L + 6} mm</b>.`,
    },
    {
      id: 'material', title: 'Materialul arborelui', points: 15,
      intro: 'Alege materialul și motivul.',
      render(el) {
        const m = W.choice(MATS);
        const w = W.choice(WHY);
        el.append(h('div', { class: 'q' }, 'Materialul:'), m, h('div', { class: 'q' }, 'De ce?'), w);
        return { m, w, showSolution() { m.setValue([0]); w.setValue([0]); } };
      },
      check(ctx, api) {
        const m = api.m.value()[0], w = api.w.value()[0];
        if (m == null || w == null) return { incomplete: true };
        const okM = [0, 1].includes(m), okW = w === 0;
        return { ok: okM && okW, frac: (okM ? 0.6 : 0) + (okW ? 0.4 : 0), record: { m, w } };
      },
      solution: () => '<b>C45 îmbunătățit</b> (sau E335): arborele transmite putere mică, iar fusurile lucrează în rulmenți.',
    },
    {
      id: 'itinerar', title: 'Itinerarul tehnologic', points: 30,
      intro: 'Atinge operațiile în ordinea corectă. După verificare poți vedea în 3D cum arată piesa după fiecare operație.',
      render(el, ctx) {
        const order = ctx.rng.shuffle(OPS.map((o, i) => ({ label: o.op, i })));
        const w = W.order(order.map((o) => o.label));
        el.append(w);
        const viewer = h('div', { class: 'pillrow' });
        el.append(h('div', { class: 'q' }, 'Piesa după operația:'), viewer);
        const labels = ['semifabricat', ...OPS.map((o, i) => `${i + 1}`)];
        labels.forEach((t, k) => viewer.append(h('button', { class: 'chip', onclick: () => { ctx.showStage(k); viewer.querySelectorAll('.chip').forEach((c, j) => c.classList.toggle('on', j === k)); } }, t)));
        viewer.style.display = 'none';
        ctx.stage.view([0, 300, 420], [0, ctx.axisY - 20, -60]);
        return {
          w, order,
          showSolution() { w.setValue(OPS.map((_, k) => order.findIndex((o) => o.i === k))); viewer.style.display = ''; },
          onDone() { viewer.style.display = ''; ctx.showStage(0); },
          restore() { viewer.style.display = ''; },
        };
      },
      check(ctx, api) {
        const v = api.w.value();
        if (v.length < OPS.length) return { incomplete: true, msg: 'Așază toate cele 8 operații.' };
        const seq = v.map((k) => api.order[k].i);
        const so = scorOrdine(seq, []);
        return { ok: so.ok, frac: so.frac, msg: so.msg, record: seq };
      },
      solution: () => '<ol>' + OPS.map((o) => `<li>${o.op}</li>`).join('') + '</ol>Rectificarea se face <b>după</b> tratamentul termic (care deformează piesa); canalul de pană se frezează <b>înaintea</b> rectificării.',
    },
    {
      id: 'masini', title: 'Mașina-unealtă pentru fiecare operație', points: 20,
      intro: 'Completează fișa: pentru fiecare operație alege mașina-unealta (sau mijlocul de control).',
      render(el) {
        const sels = OPS.map(() => W.select(MACH));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Nr.'), h('th', {}, 'Operația'), h('th', {}, 'Mașina / SDV')),
          OPS.map((o, i) => h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, o.op), h('td', {}, sels[i])))));
        return { sels, showSolution() { sels.forEach((s, i) => s.set(OPS[i].m)); } };
      },
      check(ctx, api) {
        const v = api.sels.map((s) => s.valueIdx());
        if (v.some((x) => x < 0)) return { incomplete: true };
        const good = v.filter((x, i) => x === OPS[i].m || (OPS[i].alt || []).includes(x)).length;
        return { ok: good === OPS.length, frac: good / OPS.length, msg: `${good} din 8 corecte.`, record: v };
      },
      solution: () => OPS.map((o, i) => `${i + 1}. ${o.op} – <b>${MACH[o.m]}</b>`).join('<br>'),
    },
  ],
  fisaExtra(ctx) {
    const { sh } = ctx.data;
    const r = ctx.results;
    return h('div', {}, h('b', {}, 'Fișa tehnologică (rezumat):'),
      h('table', {},
        h('tr', {}, h('td', {}, 'Material'), h('td', {}, 'C45 îmbunătățit (sau E335)')),
        h('tr', {}, h('td', {}, 'Semifabricat'), h('td', {}, `bară laminată Ø${r.semif?.answer?.bar ?? '…'} × ${r.lungime?.answer ?? '…'} mm`)),
        h('tr', {}, h('td', {}, 'Arborele'), h('td', {}, `${sh.spec.map((s) => `Ø${s.d}×${s.l}`).join(' · ')} (L = ${sh.L} mm)`))),
      h('ol', {}, OPS.map((o) => h('li', {}, `${o.op} – ${MACH[o.m]}`))));
  },
});
