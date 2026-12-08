// M IV · IP · 17.05.2027 — Montarea arcurilor elicoidale de tracțiune și compresiune
import * as THREE from 'three';
import { runLab, h, W, fmt } from '../core/ui.js';
import { Stage } from '../core/stage.js';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';
import * as MK from '../models/marking.js';

const TIPURI = ['arc elicoidal de compresiune', 'arc elicoidal de tracțiune (cu cârlige)', 'arc de torsiune (cu brațe)', 'arc în foi (lamelar)'];
const springMat = () => new THREE.MeshPhysicalMaterial({ color: 0x3a3d40, metalness: 0.9, roughness: 0.35, clearcoat: 0.5 });

// arc elicoidal pe axa y: D – diametrul mediu, dw – sârma, n – spire, L – lungime
function helix({ D, dw, n, L, hooks = false, ground = true }) {
  const pts = []; const N = Math.round(n * 40);
  for (let i = 0; i <= N; i++) {
    const t = i / N; const a = t * n * Math.PI * 2;
    let y = t * L;
    if (ground) { const e = 1 / n; if (t < e) y = (t / e) * dw; else if (t > 1 - e) y = L - ((1 - t) / e) * dw; else y = dw + ((t - e) / (1 - 2 * e)) * (L - 2 * dw); }
    pts.push(new THREE.Vector3(Math.cos(a) * D / 2, y, Math.sin(a) * D / 2));
  }
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, dw / 2, 10), springMat()));
  if (hooks) for (const [y0, s] of [[0, -1], [L, 1]]) { const hk = new THREE.Mesh(new THREE.TorusGeometry(D / 2, dw / 2, 10, 32, Math.PI * 1.6), springMat()); hk.rotation.y = Math.PI / 2; hk.position.set(0, y0 + s * D / 2, 0); hk.rotation.z = s > 0 ? 0 : Math.PI; g.add(hk); }
  return g;
}
function torsionSpring() { const g = helix({ D: 20, dw: 2.5, n: 6, L: 16, ground: false }); for (const [y, a] of [[0, 0], [16, 1.2]]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 40, 10), springMat()); arm.rotation.z = Math.PI / 2; arm.position.set(28, y, 0); const w = new THREE.Group(); w.add(arm); w.rotation.y = a; g.add(w); } return g; }
function leafSpring() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const L = 180 - i * 40; const geo = new THREE.BoxGeometry(L, 4, 30, 40, 1, 1); const p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setY(k, p.getY(k) + (x * x) / 1400); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, springMat()); m.position.y = -i * 4.4; g.add(m); } g.position.y = 20; const w = new THREE.Group(); w.add(g); return w; }

runLab({
  id: 'm4-12-arcuri',
  module: 'Modulul IV – Asamblări mecanice',
  week: 'IP',
  date: '17.05.2027',
  title: 'Montarea arcurilor elicoidale. Rigiditatea arcului',
  goal: 'Recunoști tipurile de arcuri, determini experimental rigiditatea unui arc de tracțiune și calculezi forța unui arc de compresiune montat cu pretensionare.',
  paperTask: 'În atelier: montezi arcul de tracțiune pe panou (zona G) și arcul de compresiune cu dispozitivul de comprimare; notezi lungimile măsurate.',
  teorie: `<p><b>Asamblările elastice</b> folosesc arcuri: piese care se deformează sub sarcină și revin la forma inițială. Ele amortizează șocuri, mențin piese apăsate (supape, frâne), acumulează energie.</p>
<ul><li>arcuri elicoidale de <b>compresiune</b> (spirele de capăt apropiate și rectificate) și de <b>tracțiune</b> (cu cârlige);</li><li>arcuri de <b>torsiune</b> (cu brațe); arcuri <b>în foi</b> (lamelare, la vehicule).</li></ul>
<p><b>Rigiditatea</b> arcului: k = F / f (N/mm) – forța necesară pentru o deformație de 1 mm. Forța unui arc montat: <b>F = k · (L₀ − L<sub>m</sub>)</b> la compresiune (L₀ – lungimea liberă, L<sub>m</sub> – lungimea montată), respectiv F = k · (L − L₀) la tracțiune.</p>
<div class="nssm"><h3>NSSM</h3><ul><li>un arc comprimat acumulează energie: se montează și se demontează <b>numai cu dispozitivul de comprimare</b>, niciodată ținut cu mâna;</li><li>ochelari de protecție; nu se stă în direcția axei arcului.</li></ul></div>`,
  data(rng) {
    const k = rng.pick([1.5, 2, 2.5, 3]); // N/mm
    const L0 = rng.pick([80, 90, 100]);
    const masses = [0.5, 1, 1.5];
    const kc = rng.pick([4, 5, 6]), L0c = rng.pick([60, 70, 80]), Lm = L0c - rng.pick([12, 15, 18, 20]);
    const show = rng.shuffle([0, 1, 2, 3]);
    return { k, L0, masses, kc, L0c, Lm, show };
  },
  intrebari(ctx) {
    const r = ctx.rng; const F = r.pick([60, 90, 120]), f = r.pick([20, 30, 40]);
    return [
      { id: 'k', text: `Un arc se comprimă ${f} mm sub ${F} N. Rigiditatea k = F/f:`, u: 'N/mm', ans: F / f, tol: 0.01 },
      { id: 'F', text: `Un arc cu k = ${fmt(F / f)} N/mm, L₀ = 70 mm, se montează la 55 mm. Forța de montaj:`, u: 'N', ans: (F / f) * 15, tol: 0.1 },
    ];
  },
  varianta: (ctx) => `Arc de tracțiune L₀ = ${ctx.data.L0} mm; arc de compresiune k = ${ctx.data.kc} N/mm, L₀ = ${ctx.data.L0c} mm, montat la ${ctx.data.Lm} mm.`,

  async setup(ctx) {
    const d = ctx.data;
    const st = ctx.stage = new Stage(ctx.viewport, { camPos: [0, 220, 360], target: [0, 120, 0], bench: 'lab', minDist: 25 });
    // stativ: coloană, braț, arcul de tracțiune agățat, platan pentru greutăți, riglă verticală
    const base = new THREE.Mesh(chamferBox(160, 14, 120, 3), MAT.castIronPainted(0x2f3b46)); base.position.set(-60, 7, 0); st.add(base);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 300, 24), MAT.steelGround()); col.position.set(-120, 150, 0); st.add(col);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 90, 24), MAT.steelGround()); arm.rotation.z = Math.PI / 2; arm.position.set(-80, 290, 0); st.add(arm);
    const ruleIn = MK.steelRule(300); ruleIn.rotation.x = Math.PI / 2; const rule = new THREE.Group(); rule.add(ruleIn); rule.rotation.z = -Math.PI / 2; rule.position.set(-58, 150, -12); st.add(rule);
    ctx.top = 290 - 8;
    ctx.springHolder = new THREE.Group(); st.add(ctx.springHolder);
    const g = 9.81;
    ctx.load = (i) => {
      ctx.springHolder.clear();
      const m = i < 0 ? 0 : d.masses[i];
      const L = d.L0 + (m * g) / d.k;
      const s = helix({ D: 18, dw: 2, n: 14, L, hooks: true, ground: false });
      s.rotation.x = Math.PI; s.position.set(-40, ctx.top - 9, 0); ctx.springHolder.add(s);
      const pan = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 3, 40), MAT.steelSatin()); pan.add(p);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 30, 10), MAT.steelGround()); rod.position.y = 15; pan.add(rod);
      let yy = 1.5; for (let k = 0; k < Math.round(m / 0.5); k++) { const wgt = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 8, 40), MAT.castIronPainted(0x5a5a5a)); wgt.position.y = yy + 4; pan.add(wgt); yy += 8.5; }
      const bottomY = ctx.top - 9 - L - 18; pan.position.set(-40, bottomY - 30, 0); ctx.springHolder.add(pan);
      // indicatorul (săgeata roșie) la capătul de jos al spirelor, în dreptul riglei
      const mark = new THREE.Mesh(new THREE.BoxGeometry(12, 0.8, 2), MAT.plastic(0xc62828, 0.4)); mark.position.set(-48, ctx.top - 9 - L, -6); ctx.springHolder.add(mark);
      ctx.readL = L; ctx.markY = ctx.top - 9 - L;
      st.view([-30, ctx.markY + 10, 110], [-46, ctx.markY, -10]);
    };
    // rigla: zero aliniat cu capătul de sus al spirelor
    rule.position.y = (ctx.top - 9) - 150; // rigla de 300 mm cu zero sus
    ctx.springsShow = d.show.map((k, i) => { let o; if (k === 0) o = helix({ D: 24, dw: 3, n: 8, L: 60 }); else if (k === 1) o = helix({ D: 18, dw: 2, n: 14, L: 50, hooks: true, ground: false }); else if (k === 2) o = torsionSpring(); else o = leafSpring(); const w = new THREE.Group(); w.add(o); if (k !== 3) { o.rotation.z = Math.PI / 2; o.position.y = 14; } w.position.set(60 + (i % 2) * 120, 0, -60 + Math.floor(i / 2) * 120); w.scale.setScalar(k === 3 ? 0.6 : 1); st.add(w); st.label(w, `${i + 1}`, { offset: [0, 40, 0], cls: 'acc' }); return w; });
    ctx.load(-1);
    st.view([0, 220, 360], [0, 120, 0]);
  },

  steps: [
    {
      id: 'tipuri', title: 'Recunoaște arcurile', points: 20,
      render(el, ctx) {
        const rows = ctx.data.show.map((k, i) => ({ k, i, s: W.select(TIPURI) }));
        el.append(h('table', { class: 'tabel grid' }, rows.map((r) => h('tr', {}, h('td', {}, `${r.i + 1}`), h('td', {}, r.s)))));
        ctx.stage.view([120, 230, 260], [120, 0, 0]);
        return { rows, showSolution() { rows.forEach((r) => r.s.set(r.k)); } };
      },
      check(ctx, api) {
        const v = api.rows.map((r) => r.s.valueIdx()); if (v.some((x) => x < 0)) return { incomplete: true };
        const good = api.rows.filter((r, i) => v[i] === r.k).length;
        return { ok: good === v.length, frac: good / v.length, msg: `${good} din ${v.length}.`, record: v };
      },
      solution: (ctx) => ctx.data.show.map((k, i) => `${i + 1}. ${TIPURI[k]}`).join(' · '),
    },
    {
      id: 'rigiditate', title: 'Rigiditatea arcului de tracțiune', points: 45,
      intro: 'Pune pe rând greutățile pe platan și citește pe riglă lungimea spirelor (de la zero până la semnul roșiu). Calculează alungirea și rigiditatea (g = 9,81 m/s²).',
      render(el, ctx) {
        const d = ctx.data;
        const btns = [h('button', { type: 'button', onclick: () => ctx.load(-1) }, 'fără greutăți'), ...d.masses.map((m, i) => h('button', { type: 'button', onclick: () => ctx.load(i) }, `${fmt(m)} kg`))];
        const ins = [W.number({ width: 5 }), ...d.masses.map(() => W.number({ width: 5 }))];
        const k = W.number({ unit: 'N/mm', width: 5 });
        el.append(h('div', { class: 'chips' }, btns), h('table', { class: 'tabel grid' }, h('tr', {}, h('th', {}, 'Masa'), ...['0', ...d.masses.map((m) => fmt(m) + ' kg')].map((t) => h('th', {}, t))), h('tr', {}, h('td', {}, 'L (mm)'), ...ins.map((x) => h('td', {}, x)))),
          h('div', { class: 'q' }, `Rigiditatea k = F / (L − L₀), cu greutatea cea mai mare (${fmt(d.masses[2])} kg) =`), k);
        ctx.load(-1);
        const Ls = [d.L0, ...d.masses.map((m) => d.L0 + m * 9.81 / d.k)];
        return { ins, k, Ls, showSolution() { ins.forEach((x, i) => x.set(Math.round(Ls[i]))); k.set(d.k); } };
      },
      check(ctx, api) {
        const v = api.ins.map((x) => x.value()), k = api.k.value(); if (v.some(Number.isNaN) || Number.isNaN(k)) return { incomplete: true };
        let good = v.filter((x, i) => Math.abs(x - api.Ls[i]) <= 1).length;
        good += Math.abs(k - ctx.data.k) <= 0.12 ? 2 : 0;
        const n = v.length + 2;
        return { ok: good === n, frac: good / n, msg: `${good} din ${n}.`, record: { v, k } };
      },
      solution: (ctx) => { const d = ctx.data; const L = d.L0 + d.masses[2] * 9.81 / d.k; return `L₀ = ${d.L0} mm; cu ${fmt(d.masses[2])} kg, L ≈ ${fmt(L, 1)} mm; k = ${fmt(d.masses[2] * 9.81, 2)} / ${fmt(L - d.L0, 1)} ≈ <b>${fmt(d.k)} N/mm</b>`; },
    },
    {
      id: 'compresiune', title: 'Arcul de compresiune montat', points: 25,
      render(el, ctx) {
        const d = ctx.data; const f = W.number({ width: 5 }), F = W.number({ width: 6 });
        el.append(W.note(`Arc de compresiune: k = <b>${d.kc} N/mm</b>, lungimea liberă L₀ = <b>${d.L0c} mm</b>, se montează la L<sub>m</sub> = <b>${d.Lm} mm</b>.`),
          h('div', { class: 'q' }, 'Comprimarea f = L₀ − Lm ='), f, h('div', { class: 'q' }, 'Forța de montaj F = k · f ='), F);
        return { f, F, showSolution() { f.set(d.L0c - d.Lm); F.set(d.kc * (d.L0c - d.Lm)); } };
      },
      check(ctx, api) {
        const d = ctx.data; const a = api.f.value(), b = api.F.value(); if (Number.isNaN(a) || Number.isNaN(b)) return { incomplete: true };
        const good = (a === d.L0c - d.Lm) + (Math.abs(b - d.kc * (d.L0c - d.Lm)) < 0.5 || Math.abs(b - d.kc * a) < 0.5);
        return { ok: good === 2, frac: good / 2, msg: `${good} din 2.`, record: [a, b] };
      },
      solution: (ctx) => { const d = ctx.data; return `f = ${d.L0c - d.Lm} mm; F = ${d.kc} · ${d.L0c - d.Lm} = <b>${d.kc * (d.L0c - d.Lm)} N</b>`; },
    },
    {
      id: 'nssm', title: 'Securitatea muncii', points: 10,
      render(el) {
        const q = W.choice(['cu dispozitivul de comprimare, stând în afara axei arcului', 'ținând arcul comprimat cu mâna', 'cu cleștele']);
        el.append(h('div', { class: 'q' }, 'Un arc de compresiune puternic se montează:'), q);
        return { q, showSolution() { q.setValue([0]); } };
      },
      check(ctx, api) { const v = api.q.value()[0]; if (v == null) return { incomplete: true }; return { ok: v === 0, record: v }; },
      solution: () => 'cu dispozitivul de comprimare',
    },
  ],
});
