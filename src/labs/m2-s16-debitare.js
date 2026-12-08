// M II · S16 · 11.01.2027 — Alegerea pânzei. Calculul lungimilor de debitare pentru clemă (LT)
import * as THREE from 'three';
import { runLab, h, W } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as SW from '../models/saw.js';
import { benchVise } from '../models/fixtures.js';

const STOCK = [
  { k: 'pl30', name: 'platbandă 30 × 5 (S235JR)', make: () => SW.flatBar(30, 5, 260), contact: 30, ok: [1.4, 1.8], why: 'oțel obișnuit; profilul se taie pe latura cea mai lată (30 mm)' },
  { k: 'b8', name: 'bară Ø8 (S235JR)', make: () => SW.roundStock(8, 260), contact: 8, ok: [1.4], why: 'oțel obișnuit; 3 × 1,4 = 4,2 mm < 8 mm' },
  { k: 't20', name: 'țeavă Ø20 × 1,5', make: () => SW.tube(20, 1.5, 260), contact: 1.5, ok: [1.0, 0.8], why: 'perete subțire: pas mic (1,0; se acceptă și 0,8); țeava se rotește după ce tăietura a trecut de perete' },
  { k: 'c30', name: 'cornier 30 × 30 × 3', make: () => SW.angleBar(30, 3, 260), contact: 3, ok: [1.0, 0.8], why: 'profil cu pereți subțiri: 3 × 1,0 = 3 mm (se acceptă și 0,8)' },
  { k: 'pl40', name: 'platbandă 40 × 6 (S235JR)', make: () => SW.flatBar(40, 6, 260), contact: 40, ok: [1.4, 1.8], why: 'oțel obișnuit, tăiat pe latura lată' },
];
const PITCH_LBL = SW.PITCHES.map((p) => `pas ${String(p.p).replace('.', ',')} mm (${p.tpi} dinți/țol)`);
const GRIP = ['menghină, fălci obișnuite', 'menghină cu prisme sau fălci moi', 'mandrina mașinii de găurit', 'clește universal'];

function fmt(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }

runLab({
  id: 'm2-s16-debitare',
  module: 'Modulul II – Lăcătușărie generală',
  week: 'S16',
  date: '11.01.2027',
  title: 'Fierăstrăul de mână: alegerea pânzei și lungimile de debitare pentru clemă',
  goal: 'Montezi corect pânza, alegi pasul dinților după regula celor 3 dinți în contact și calculezi lungimile de debitare, cu adaosuri, pentru piesele clemei.',
  paperTask: 'Treci fișa de debitare în caietul de practică; în atelier (IP) debitezi semifabricatele R1 și R2 cu fierăstrăul de mână.',
  teorie: `<p><b>Fierăstrăul de mână</b> are rama (fixă sau reglabilă), mânerul, pânza și dispozitivul de întindere (șurub-fluture). Pânza are 300 mm între găurile de fixare și se montează cu <b>dinții orientați spre înainte</b> – tăierea se face la împingere.</p>
<p>Dinții sunt <b>ceaprazuiți</b> (îndoiți alternativ stânga–dreapta), ca tăietura să fie mai lată decât pânza și aceasta să nu se înțepenească. Pasul se alege după material și grosime: la tăiere trebuie să fie în contact <b>cel puțin 3 dinți</b>.</p>
<table class="tabel"><tr><th>Pas</th><th>Dinți/țol</th><th>Se folosește la</th></tr><tr><td>1,8 mm</td><td>14</td><td>materiale moi, secțiuni groase</td></tr><tr><td>1,4 mm</td><td>18</td><td>oțel obișnuit, profile</td></tr><tr><td>1,0 mm</td><td>24</td><td>țevi și profile cu pereți subțiri</td></tr><tr><td>0,8 mm</td><td>32</td><td>table și țevi foarte subțiri</td></tr></table>
<h3>Tehnica tăierii</h3><p>Piesa se prinde în menghină cu linia de tăiere la 10…15 mm de fălci; tăietura se începe ușor înclinat, pe o crestătură făcută cu pila; se lucrează cu toată lungimea pânzei, cu 40…60 de curse pe minut; se apasă numai la împingere. Lățimea tăieturii este de circa 1,5…2 mm și se lasă <b>în afara liniei trasate</b>.</p>
<div class="nssm"><h3>NSSM</h3><ul><li>Pânza bine întinsă – o pânză slabă se rupe și poate răni mâna.</li><li>Piesa bine strânsă; spre sfârșitul tăieturii se susține capătul care cade.</li></ul></div>`,
  intrebari(ctx) {
    const r = ctx.rng;
    const t = r.pick([3, 4, 5, 6]), L = r.pick([48, 56, 64, 85]), a = r.pick([1, 1.5]), B = r.pick([600, 900, 1200]);
    const Ld = L + 2 * a;
    return [
      { id: 'pmax', text: `Un profil are grosimea în contact de ${t} mm. Care este pasul maxim al pânzei care respectă regula celor 3 dinți? (grosime / 3)`, u: 'mm', ans: Math.round(t / 3 * 100) / 100, tol: 0.011 },
      { id: 'ld', text: `Piesa finită are ${L} mm, cu adaos de ${String(a).replace('.', ',')} mm la fiecare capăt. Lungimea de debitat:`, u: 'mm', ans: Ld, tol: 0.01 },
      { id: 'n', text: `Câte piese de ${String(Ld).replace('.', ',')} mm ies dintr-o bară de ${B} mm, dacă fiecare tăietură consumă 2 mm?`, u: 'buc.', ans: Math.floor(B / (Ld + 2)), tol: 0.01 },
    ];
  },
  data(rng) {
    const ex = [];
    for (let i = 0; i < 3; i++) {
      const L = rng.pick([45, 52, 60, 68, 75, 84, 96, 110, 125]);
      const a = rng.pick([0.5, 1, 1.5, 2]);
      const B = rng.pick([500, 600, 750, 800, 1000]);
      ex.push({ L, a, B, t: 2 });
    }
    return { ex };
  },

  async setup(ctx) {
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [-60, 420, 520], target: [0, 60, 0] });
    const vise = benchVise(40);
    vise.position.set(-260, 0, -120);
    st.add(vise);
    ctx.vise = vise;
    const saw = SW.hacksaw(SW.PITCHES[1]);
    saw.rotation.x = -Math.PI / 2;
    saw.position.set(60, 7, -150);
    st.add(saw);
    ctx.saw = saw;
    st.pickable(saw, () => ctx.info('Fierăstrău de mână', 'Pânza de 300 mm se montează cu dinții spre înainte (spre vârful ramei): tăierea se face la împingere.'));
    ctx.blades = SW.PITCHES.map((p, i) => {
      const b = SW.sawBlade(p);
      b.rotation.x = -Math.PI / 2;
      b.position.set(90, 0.4 + i * 0.7, 10 + i * 22);
      st.add(b);
      st.pickable(b, () => ctx.info(`Pânză ${p.tpi} dinți/țol`, `Pas ${String(p.p).replace('.', ',')} mm – ${p.use}.`));
      return b;
    });
    ctx.stockObjs = STOCK.map((s, i) => {
      const o = s.make();
      o.position.set(-120, 22, 120 + i * 48);
      st.add(o);
      st.label(o, s.name, { offset: [-150, 8, 0] });
      st.pickable(o, () => ctx.info(s.name, 'Semifabricat laminat la cald (cu țunder).'));
      return o;
    });
  },

  steps: [
    {
      id: 'montare', title: 'Montează pânza corect', points: 15,
      intro: 'Privește dinții pânzei în imaginea apropiată. Alege orientarea corectă și răspunde la întrebări.',
      render(el, ctx) {
        const saw = ctx.saw, blade = saw.userData.blade;
        let flipped = false;
        const setDir = (f) => { flipped = f; blade.rotation.y = f ? Math.PI : 0; blade.position.z = f ? 0 : 0; };
        setDir(ctx.rng.next() < 0.5);
        const b1 = h('button', { class: 'btn', onclick: () => { if (!el.classList.contains('locked')) setDir(!flipped); } }, 'Întoarce pânza');
        const q1 = W.choice(['Dinții sunt acum spre vârful ramei (spre înainte)', 'Dinții sunt acum spre mâner']);
        const q2 = W.choice(['la împingere (cursa înainte)', 'la tragere (cursa înapoi)', 'în ambele sensuri']);
        const q3 = W.choice(['10…20 curse pe minut', '40…60 curse pe minut', '120…150 curse pe minut']);
        const q4 = W.choice(['ca tăietura să fie mai lată decât pânza și aceasta să nu se înțepenească', 'ca pânza să fie mai ușoară', 'ca să se vadă mai bine linia trasată']);
        el.append(h('div', { class: 'q' }, 'Așază pânza cu dinții spre înainte (poți apăsa de mai multe ori):'), b1,
          h('div', { class: 'q' }, 'Cum sunt dinții acum?'), q1,
          h('div', { class: 'q' }, 'Când se apasă pe fierăstrău?'), q2,
          h('div', { class: 'q' }, 'Cu ce ritm se lucrează?'), q3,
          h('div', { class: 'q' }, 'De ce sunt dinții ceaprazuiți (îndoiți alternativ)?'), q4);
        const x = saw.position.x, z = saw.position.z;
        ctx.stage.view([x + 150, 60, z + 40], [x + 140, 6, z - 14]);
        return { get flipped() { return flipped; }, qs: [q1, q2, q3, q4], showSolution() { setDir(false); q1.setValue([0]); q2.setValue([0]); q3.setValue([1]); q4.setValue([0]); } };
      },
      check(ctx, api) {
        const v = api.qs.map((q) => q.value()[0]);
        if (v.some((x) => x == null)) return { incomplete: true };
        // dinții spre vârf: pânza neîntoarsă (dinții modelului au vârful spre +x = spre piulița-fluture)
        const okMount = !api.flipped;
        const okDesc = v[0] === (api.flipped ? 1 : 0);
        const good = [okMount, okDesc, v[1] === 0, v[2] === 1, v[3] === 0].filter(Boolean).length;
        return { ok: good === 5, frac: good / 5, msg: okMount ? '' : 'Pânza nu este montată cu dinții spre înainte.', record: v };
      },
      solution: () => 'Dinții spre <b>vârful ramei</b>; se apasă <b>la împingere</b>; <b>40…60 curse/min</b> pe toată lungimea pânzei; dinții ceaprazuiți fac tăietura mai lată decât pânza.',
    },
    {
      id: 'pas', title: 'Regula celor 3 dinți: alege pasul pânzei', points: 30,
      intro: 'La tăiere trebuie să fie în contact <b>cel puțin 3 dinți</b>: grosimea în contact ≥ 3 × pas. Pentru fiecare semifabricat scrie grosimea materialului care vine în contact cu pânza și alege pasul. Folosește desenul: vezi câți dinți intră în contact.',
      render(el, ctx) {
        const cv = h('canvas', { width: 820, height: 300, style: 'width:100%;background:#fff;border:1px solid #e2ded6;border-radius:8px' });
        const draw = (contact, pitch, name) => {
          const c = cv.getContext('2d');
          c.clearRect(0, 0, cv.width, cv.height);
          const scale = Math.min(18, 700 / Math.max(contact, 12));
          const x0 = 60, y0 = 150;
          c.fillStyle = '#6b7078'; c.fillRect(x0, y0, contact * scale, 110);
          c.fillStyle = '#c9cdd1'; c.fillRect(x0, y0, contact * scale, 4);
          c.fillStyle = '#e07028'; c.fillRect(0, y0 - 90, cv.width, 60);
          c.fillStyle = '#d6dade';
          const p = pitch * scale;
          let n = 0;
          for (let x = -p; x < cv.width; x += p) {
            c.beginPath(); c.moveTo(x, y0 - 30); c.lineTo(x + p, y0 - 30); c.lineTo(x + p * 0.92, y0 - 30 + p * 0.62 + 6); c.closePath(); c.fill();
            const tip = x + p * 0.92;
            if (tip >= x0 && tip <= x0 + contact * scale) { n++; c.fillStyle = '#1e7a46'; c.beginPath(); c.arc(tip, y0 - 30 + p * 0.62 + 12, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = '#d6dade'; }
          }
          c.fillStyle = '#111'; c.font = 'bold 22px Arial';
          c.fillText(`${name} – în contact: ${fmt(contact)} mm`, 14, 28);
          c.fillStyle = n >= 3 ? '#1e7a46' : '#b3261e';
          c.fillText(`Pas ${fmt(pitch)} mm → ${n} dinți în contact ${n >= 3 ? '✔' : '✘ (sub 3)'}`, 14, 290);
        };
        const rows = STOCK.map((s) => {
          const t = W.number({ width: 5 });
          const p = W.select(PITCH_LBL);
          const show = () => { const tv = t.value(); const pi = p.valueIdx(); if (!Number.isNaN(tv) && tv > 0 && pi >= 0) draw(tv, SW.PITCHES[pi].p, s.name); };
          t.input.addEventListener('input', show); p.addEventListener('change', show);
          return { s, t, p };
        });
        el.append(cv, h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Semifabricat'), h('th', {}, 'Grosime în contact'), h('th', {}, 'Pasul ales')),
          rows.map((r) => h('tr', {}, h('td', {}, r.s.name), h('td', {}, r.t), h('td', {}, r.p)))));
        draw(5, 1.8, 'exemplu: platbandă tăiată pe latura îngustă');
        ctx.stage.view([-120, 260, 420], [-120, 20, 200]);
        return { rows, showSolution() { rows.forEach((r) => { r.t.set(r.s.contact); r.p.set(SW.PITCHES.findIndex((x) => x.p === r.s.ok[0])); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const t = r.t.value(), pi = r.p.valueIdx();
          if (Number.isNaN(t) || pi < 0) return { incomplete: true };
          if (Math.abs(t - r.s.contact) < 0.01) good++;
          if (r.s.ok.includes(SW.PITCHES[pi].p)) good++;
        }
        return { ok: good === 10, frac: good / 10, msg: `${good} din 10 căsuțe corecte.`, record: good };
      },
      solution: () => STOCK.map((s) => `${s.name}: contact <b>${fmt(s.contact)} mm</b>, pas <b>${s.ok.map(fmt).join(' sau ')} mm</b> – ${s.why}`).join('<br>'),
    },
    {
      id: 'fisa', title: 'Fișa de debitare pentru clema de fixare', points: 30,
      intro: 'Completează fișa pentru cele trei piese. Tăietura (circa 2 mm) se face <b>în afara liniei</b>, în restul barei.<br>• R1 – corpul clemei: lungimea desfășurată <b>131 mm</b> + adaos de finisare <b>1 mm la fiecare capăt</b>.<br>• R2 – șurubul: lungimea finită <b>70 mm</b> + <b>2 mm</b> adaos pentru pilirea capetelor.<br>• Placa de fixare: lungimea finită <b>70 mm</b> + <b>2 mm</b> adaos de pilire.',
      render(el) {
        const parts = [
          { n: 'R1 – corpul clemei', semi: 'platbandă 30 × 5', L: 133, pitch: [1.4], grip: [0] },
          { n: 'R2 – șurubul de strângere', semi: 'bară Ø8', L: 72, pitch: [1.4], grip: [1] },
          { n: 'Placa de fixare', semi: 'platbandă 40 × 6', L: 72, pitch: [1.4], grip: [0] },
        ];
        const rows = parts.map((p) => ({ p, L: W.number({ width: 5 }), pitch: W.select(PITCH_LBL), grip: W.select(GRIP) }));
        el.append(h('table', { class: 'grid' }, h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Semifabricat'), h('th', {}, 'Lungimea de debitat'), h('th', {}, 'Pânza / prinderea')),
          rows.map((r) => h('tr', {}, h('td', {}, r.p.n), h('td', {}, r.p.semi), h('td', {}, r.L), h('td', {}, r.pitch, h('br'), r.grip)))));
        return { rows, showSolution() { rows.forEach((r) => { r.L.set(r.p.L); r.pitch.set(SW.PITCHES.findIndex((x) => x.p === r.p.pitch[0])); r.grip.set(r.p.grip[0]); }); } };
      },
      onShow(ctx) {
        ctx.vise.userData.setOpening(8.2);
        ctx.stage.view([-180, 260, 160], [-260, 100, -120]);
      },
      check(ctx, api) {
        let good = 0;
        for (const r of api.rows) {
          const L = r.L.value(), pi = r.pitch.valueIdx(), gi = r.grip.valueIdx();
          if (Number.isNaN(L) || pi < 0 || gi < 0) return { incomplete: true };
          if (Math.abs(L - r.p.L) < 0.01) good++;
          if (r.p.pitch.includes(SW.PITCHES[pi].p)) good++;
          if (r.p.grip.includes(gi)) good++;
        }
        return { ok: good === 9, frac: good / 9, msg: `${good} din 9 căsuțe corecte.`, record: good };
      },
      solution: () => 'R1: 131 + 2 × 1 = <b>133 mm</b>, pas 1,4, menghină · R2: 70 + 2 = <b>72 mm</b>, pas 1,4, <b>menghină cu prisme / fălci moi</b> (bara rotundă nu se strivește) · Placa: 70 + 2 = <b>72 mm</b>, pas 1,4, menghină.',
    },
    {
      id: 'exercitii', title: 'Exerciții de calcul (datele tale)', points: 25,
      intro: 'Din bara de lungime B se debitează piese cu lungimea finită L și adaos a la fiecare capăt. Fiecare tăietură consumă t = 2 mm.',
      render(el, ctx) {
        const items = ctx.data.ex.map((e, i) => {
          const ld = W.number({ width: 5 }), n = W.number({ unit: 'buc.', width: 4 }), rest = W.number({ width: 5 });
          el.append(h('div', { class: 'q' }, `${i + 1}. L = ${e.L} mm, a = ${fmt(e.a)} mm, B = ${e.B} mm`),
            h('div', {}, 'Lungimea de debitat Ld = ', ld), h('div', {}, 'Câte piese ies din bară? n = ', n), h('div', {}, 'Ce rest rămâne? ', rest));
          return { e, ld, n, rest };
        });
        el.append(W.note('Indiciu: fiecare piesă consumă Ld + t (lungimea ei plus tăietura). n = partea întreagă a lui B / (Ld + t); restul = B − n × (Ld + t).'));
        return { items, showSolution() { items.forEach((it) => { const { L, a, B, t } = it.e; const Ld = L + 2 * a, n = Math.floor(B / (Ld + t)); it.ld.set(Ld); it.n.set(n); it.rest.set(+(B - n * (Ld + t)).toFixed(2)); }); } };
      },
      check(ctx, api) {
        let good = 0;
        for (const it of api.items) {
          const { L, a, B, t } = it.e;
          const Ld = L + 2 * a;
          const n = Math.floor(B / (Ld + t));
          const rest = B - n * (Ld + t);
          const v = [it.ld.value(), it.n.value(), it.rest.value()];
          if (v.some(Number.isNaN)) return { incomplete: true };
          if (Math.abs(v[0] - Ld) < 0.01) good++;
          if (v[1] === n || v[1] === Math.floor((B + t) / (Ld + t))) good++;
          if (Math.abs(v[2] - rest) < 0.05 || Math.abs(v[2] - (B - Math.floor((B + t) / (Ld + t)) * (Ld + t) + t)) < 0.05) good++;
        }
        return { ok: good === 9, frac: good / 9, msg: `${good} din 9 rezultate corecte.`, record: good };
      },
      solution: (ctx) => ctx.data.ex.map((e, i) => {
        const Ld = e.L + 2 * e.a, n = Math.floor(e.B / (Ld + e.t)), r = e.B - n * (Ld + e.t);
        return `${i + 1}. Ld = ${e.L} + 2 × ${fmt(e.a)} = <b>${fmt(Ld)}</b> mm; n = [${e.B} / ${fmt(Ld + e.t)}] = <b>${n}</b> buc.; rest = ${e.B} − ${n} × ${fmt(Ld + e.t)} = <b>${fmt(r)}</b> mm`;
      }).join('<br>'),
    },
  ],
  fisaExtra() {
    return h('div', {}, h('b', {}, 'Fișa de debitare:'),
      h('table', {}, h('tr', {}, h('th', {}, 'Piesa'), h('th', {}, 'Semifabricat'), h('th', {}, 'Lungime de debitat'), h('th', {}, 'Pânza'), h('th', {}, 'SDV de prindere')),
        h('tr', {}, h('td', {}, 'R1 corpul clemei'), h('td', {}, 'platbandă 30 × 5'), h('td', {}, '133 mm'), h('td', {}, 'pas 1,4'), h('td', {}, 'menghină')),
        h('tr', {}, h('td', {}, 'R2 șurubul'), h('td', {}, 'bară Ø8'), h('td', {}, '72 mm'), h('td', {}, 'pas 1,4'), h('td', {}, 'menghină cu prisme / fălci moi')),
        h('tr', {}, h('td', {}, 'Placa de fixare'), h('td', {}, 'platbandă 40 × 6'), h('td', {}, '72 mm'), h('td', {}, 'pas 1,4'), h('td', {}, 'menghină'))));
  },
});
