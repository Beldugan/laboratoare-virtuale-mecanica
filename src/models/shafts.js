// Arbori și osii la dimensiuni reale, cu canal de pană, găuri de centrare,
// teșituri și racordări reale (operații booleene), plus colecția laboratorului:
// arbore neted, canelat, arbore-pinion, arbore cotit, ax flexibil, arbore tubular, osie.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { brush, subtract, intersect, toMesh, extrude, roundedRectShape, smoothLathe, arcPoints, sharpLathe } from '../core/geo.js';

const RAD = 72;

// materiale distincte pentru fețele speciale (identificate la clic)
function tagged(base, part) { const m = base.clone(); m.userData.part = part; return m; }
const PARTMAT = {};
function pm(kind, part) {
  const k = kind + part;
  return PARTMAT[k] ??= tagged(kind === 'ground' ? MAT.steelGround() : MAT.steelTurned(), part);
}

// gaură de centrare 60° pe o față frontală (cilindru cu axa y, fața la y = yFace)
function centerHoleBrushes(d, yFace, dirIn) {
  const r = d / 2;
  const h = r / Math.tan(Math.PI / 6);
  const cone = brush(new THREE.ConeGeometry(r, h, 32), pm('turned', 'gaura'));
  // vârful conului spre interiorul piesei
  if (dirIn < 0) { cone.rotation.x = Math.PI; }
  cone.position.y = yFace + dirIn * (h / 2) - dirIn * 0.02;
  const pilot = brush(new THREE.CylinderGeometry(r * 0.42, r * 0.42, r * 2.2, 24), pm('turned', 'gaura'));
  pilot.position.y = yFace + dirIn * (h + r * 0.9);
  return [cone, pilot];
}

// canal de pană (freză deget): fantă cu capete rotunde, adâncime t1, pe fața +z
function keywayBrush(r, kw) {
  const shape = roundedRectShape(kw.b, kw.len, kw.b / 2 - 0.01);
  const g = extrude(shape, kw.t1 * 2, 0, 24);
  const b = brush(g, pm('turned', 'canal'));
  b.position.set(0, kw.center ?? 0, r);
  return b;
}

/**
 * Arbore în trepte din segmente (de la stânga la dreapta).
 * seg = { key, name, d, l, mat: 'ground'|'turned', keyway?: {b, t1, len, center} }
 * opts = { chamfer: [cSt, cDr], fillet, centerHoles: d }
 * Axa pe X; fiecare porțiune e un grup selectabil (userData.part / name);
 * fețele speciale (teșitură, gaură de centrare, canal de pană) au materiale etichetate.
 */
export function steppedShaft(segs, opts = {}) {
  const { chamfer = [1, 1], fillet = 1, centerHoles = 4 } = opts;
  const g = new THREE.Group();
  g.name = opts.name || 'Arbore';
  const total = segs.reduce((s, x) => s + x.l, 0);
  let x = -total / 2;
  const parts = [];
  segs.forEach((s, i) => {
    const r = s.d / 2;
    const first = i === 0, last = i === segs.length - 1;
    const mat = s.mat === 'ground' ? MAT.steelGround() : MAT.steelTurned();
    const geo = new THREE.CylinderGeometry(r, r, s.l, RAD, 1, false);
    let mesh;
    if (s.keyway || first || last) {
      let b = brush(geo, mat);
      const ends = [];
      if (first) ends.push({ y: -s.l / 2, dirIn: 1, c: chamfer[0] });
      if (last) ends.push({ y: s.l / 2, dirIn: -1, c: chamfer[1] });
      for (const e of ends) {
        if (e.c > 0) {
          // teșitură 45°: intersecție cu un trunchi de con
          const H = s.l + 4;
          const fr = new THREE.CylinderGeometry(r - e.c - 1, r - e.c - 1 + H, H, RAD, 1, false);
          const fb = brush(fr, pm('turned', 'tesitura'));
          if (e.dirIn > 0) fb.rotation.x = Math.PI;
          fb.position.y = e.y - e.dirIn * 1 + e.dirIn * (H / 2);
          b = intersect(b, fb);
        }
        if (centerHoles) for (const h of centerHoleBrushes(centerHoles, e.y, e.dirIn)) b = subtract(b, h);
      }
      if (s.keyway) b = subtract(b, keywayBrush(r, s.keyway));
      mesh = toMesh(b);
    } else {
      mesh = new THREE.Mesh(geo, mat);
    }
    const holder = new THREE.Group();
    holder.add(mesh);
    holder.position.x = x + s.l / 2;
    // Euler XYZ: întâi Rz (axa y -> x), apoi Rx (fața +z a canalului -> sus)
    mesh.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
    holder.userData = { part: s.key, name: s.name, seg: s, index: i };
    g.add(holder);
    parts.push(holder);

    const next = segs[i + 1];
    if (next && fillet && Math.abs(next.d - s.d) > 0.5) {
      const small = Math.min(s.d, next.d) / 2;
      const rf = Math.min(fillet, Math.abs(next.d - s.d) / 2 - 0.2);
      const growing = next.d > s.d;
      const pts = growing
        ? arcPoints(small + rf, -rf, rf, Math.PI, Math.PI / 2, 10)
        : arcPoints(small + rf, rf, rf, -Math.PI / 2, -Math.PI, 10).reverse();
      const fm = (growing ? s : next).mat === 'ground' ? MAT.steelGround() : MAT.steelTurned();
      const m = new THREE.Mesh(smoothLathe(pts, RAD), tagged(fm, 'racordare'));
      m.material.side = THREE.DoubleSide;
      const hold = new THREE.Group();
      m.rotation.z = -Math.PI / 2;
      hold.add(m);
      hold.position.x = x + s.l;
      hold.userData = { part: 'racordare', name: 'Racordare' };
      g.add(hold);
      parts.push(hold);
    }
    x += s.l;
  });
  g.userData.parts = parts;
  g.userData.length = total;
  g.userData.maxD = Math.max(...segs.map((q) => q.d));
  return g;
}

// Arborele standului de transmisie: dimensiuni de bază + variația elevului
export function standShaftSpec(v = {}) {
  const L1 = v.L1 ?? 40, L2 = v.L2 ?? 18, L3 = v.L3 ?? 62, L4 = v.L4 ?? 10, L5 = v.L5 ?? 62, L6 = v.L6 ?? 18, L7 = v.L7 ?? 36;
  const dEnd = v.dEnd ?? 18, dFus = v.dFus ?? 20, dBody = v.dBody ?? 25, dGuler = v.dGuler ?? 30, dEnd2 = v.dEnd2 ?? 16;
  return [
    { key: 'capat', name: 'Capăt de arbore (roata de curea)', d: dEnd, l: L1, mat: 'turned', keyway: { b: 6, t1: 3.5, len: L1 - 10, center: 0 } },
    { key: 'fus', name: 'Fus (rulment 6204)', d: dFus, l: L2, mat: 'ground' },
    { key: 'corp', name: 'Corpul arborelui', d: dBody, l: L3, mat: 'turned' },
    { key: 'guler', name: 'Guler', d: dGuler, l: L4, mat: 'turned' },
    { key: 'corp', name: 'Corpul arborelui', d: dBody, l: L5, mat: 'turned' },
    { key: 'fus', name: 'Fus (rulment 6204)', d: dFus, l: L6, mat: 'ground' },
    { key: 'capat', name: 'Capăt de arbore (semicuplaj)', d: dEnd2, l: L7, mat: 'turned', keyway: { b: 5, t1: 3, len: L7 - 10, center: 0 } },
  ];
}

// --------- colecția laboratorului ---------
export function plainShaft(d = 30, L = 260) {
  return steppedShaft([{ key: 'corp', name: 'Arbore neted', d, l: L, mat: 'turned' }], { chamfer: [1.5, 1.5], name: 'Arbore neted' });
}

export function splinedShaft() {
  const g = new THREE.Group(); g.name = 'Arbore canelat';
  const ends = steppedShaft([
    { key: 'fus', name: 'Fus', d: 25, l: 30, mat: 'ground' },
    { key: 'canelat', name: 'Porțiune canelată', d: 32, l: 150, mat: 'turned' },
    { key: 'fus', name: 'Fus', d: 25, l: 30, mat: 'ground' },
  ], { chamfer: [1.5, 1.5] });
  // canelurile: 6 caneluri dreptunghiulare frezate pe porțiunea din mijloc
  const holder = ends.children.find((c) => c.userData.part === 'canelat');
  const mesh = holder.children[0];
  let b = brush(mesh.geometry, mesh.material);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const cut = brush(new THREE.BoxGeometry(7, 140, 8), MAT.steelTurned());
    cut.position.set(Math.cos(a) * 16.5, 0, Math.sin(a) * 16.5);
    cut.rotation.y = -a;
    b = subtract(b, cut);
  }
  const m2 = toMesh(b);
  m2.rotation.copy(mesh.rotation);
  holder.remove(mesh); holder.add(m2);
  g.add(ends);
  return g;
}

function gearShape(z, m) {
  const rp = (z * m) / 2, ra = rp + m, rf = rp - 1.25 * m;
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / z;
  for (let i = 0; i < z; i++) {
    const a = i * step;
    const pts = [
      [rf, a - step * 0.32], [rp * 0.995, a - step * 0.22], [ra, a - step * 0.12],
      [ra, a + step * 0.12], [rp * 0.995, a + step * 0.22], [rf, a + step * 0.32],
    ];
    pts.forEach(([r, t], k) => {
      const X = r * Math.cos(t), Yy = r * Math.sin(t);
      if (i === 0 && k === 0) s.moveTo(X, Yy); else s.lineTo(X, Yy);
    });
  }
  s.closePath();
  return s;
}

export function pinionShaft() {
  const g = new THREE.Group(); g.name = 'Arbore-pinion';
  const sh = steppedShaft([
    { key: 'capat', name: 'Capăt', d: 22, l: 50, mat: 'turned', keyway: { b: 6, t1: 3.5, len: 36 } },
    { key: 'fus', name: 'Fus', d: 25, l: 22, mat: 'ground' },
    { key: 'corp', name: 'Corp', d: 30, l: 30, mat: 'turned' },
    { key: 'pinion', name: 'Danturare', d: 30, l: 40, mat: 'turned' },
    { key: 'corp', name: 'Corp', d: 30, l: 20, mat: 'turned' },
    { key: 'fus', name: 'Fus', d: 25, l: 22, mat: 'ground' },
  ], { chamfer: [1, 1] });
  // înlocuim porțiunea "pinion" cu danturarea propriu-zisă (z = 14, m = 3)
  const holder = sh.children.find((c) => c.userData.part === 'pinion');
  holder.clear();
  const gear = new THREE.Mesh(extrude(gearShape(14, 3), 40, 0.5, 6), MAT.steelGround());
  gear.rotation.y = Math.PI / 2;
  holder.add(gear);
  g.add(sh);
  return g;
}

export function crankshaft() {
  const g = new THREE.Group(); g.name = 'Arbore cotit';
  const forged = new THREE.MeshPhysicalMaterial({ color: 0x55585c, metalness: 0.9, roughness: 0.55 });
  const journal = (len, d, x, y = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, len, RAD), MAT.steelGround());
    m.rotation.z = Math.PI / 2; m.position.set(x, y, 0);
    g.add(m); return m;
  };
  const throwR = 22;
  journal(70, 28, -68);
  journal(70, 28, 68);
  journal(34, 26, 0, throwR);
  for (const sx of [-1, 1]) {
    const web = new THREE.Shape();
    web.absarc(0, throwR, 22, 0, Math.PI, false);
    web.absarc(0, -12, 38, Math.PI, 2 * Math.PI, false);
    web.closePath();
    const m = new THREE.Mesh(extrude(web, 16, 1.2, 32), forged);
    m.rotation.y = Math.PI / 2;
    m.position.x = sx * 25;
    g.add(m);
  }
  const keyEnd = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 40, RAD), MAT.steelTurned());
  keyEnd.rotation.z = Math.PI / 2; keyEnd.position.x = -123;
  g.add(keyEnd);
  return g;
}

export function flexibleShaft() {
  const g = new THREE.Group(); g.name = 'Ax flexibil';
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-150, 0, 0), new THREE.Vector3(-80, 0, 40), new THREE.Vector3(0, 0, -30),
    new THREE.Vector3(80, 0, 30), new THREE.Vector3(150, 0, -10),
  ]);
  // armătură exterioară din bandă de oțel înfășurată (spirală vizibilă)
  const c = document.createElement('canvas'); c.width = 64; c.height = 512;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 512; y += 16) {
    const gr = ctx.createLinearGradient(0, y, 0, y + 16);
    gr.addColorStop(0, '#5a5f64'); gr.addColorStop(0.5, '#c9ced2'); gr.addColorStop(1, '#4a4f54');
    ctx.fillStyle = gr; ctx.fillRect(0, y, 64, 16);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); t.rotation = 0.15;
  t.colorSpace = THREE.SRGBColorSpace;
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 7, 24, false), new THREE.MeshPhysicalMaterial({ map: t, metalness: 1, roughness: 0.35 }));
  g.add(tube);
  for (const [p, dir] of [[curve.getPoint(0), curve.getTangent(0)], [curve.getPoint(1), curve.getTangent(1)]]) {
    const fit = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 34, 6), MAT.brass());
    fit.position.copy(p);
    fit.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.add(fit);
  }
  return g;
}

export function tubularShaft() {
  const g = new THREE.Group(); g.name = 'Arbore tubular';
  const outer = 22, inner = 17, L = 260;
  const m = new THREE.Mesh(sharpLathe([[inner, -L / 2], [inner, L / 2], [outer, L / 2], [outer, -L / 2], [inner, -L / 2]].map(([r, y]) => [r, y])), MAT.steelTurned());
  m.rotation.z = Math.PI / 2;
  g.add(m);
  // furcile cardanice sudate la capete
  for (const sx of [-1, 1]) {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(outer + 2, outer + 2, 20, RAD), MAT.steelBlack());
    yoke.rotation.z = Math.PI / 2; yoke.position.x = sx * (L / 2 + 10);
    g.add(yoke);
    for (const sz of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 10), MAT.steelBlack());
      ear.position.set(sx * (L / 2 + 34), 0, sz * 16);
      g.add(ear);
    }
  }
  return g;
}

export function axle() {
  const g = steppedShaft([
    { key: 'fus', name: 'Fus', d: 25, l: 30, mat: 'ground' },
    { key: 'calare', name: 'Porțiune de calare (roată)', d: 32, l: 30, mat: 'turned' },
    { key: 'corp', name: 'Corp', d: 36, l: 140, mat: 'turned' },
    { key: 'calare', name: 'Porțiune de calare (roată)', d: 32, l: 30, mat: 'turned' },
    { key: 'fus', name: 'Fus', d: 25, l: 30, mat: 'ground' },
  ], { chamfer: [1.5, 1.5], name: 'Osie' });
  g.name = 'Osie rotitoare';
  return g;
}

// bară laminată rotundă (semifabricat), cu capete debitate cu fierăstrăul
export function roundBar(d, L) {
  const g = new THREE.Group(); g.name = `Bară laminată Ø${d}`;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, L, 64, 1, true), MAT.millScaleSteel());
  body.rotation.z = Math.PI / 2;
  g.add(body);
  for (const sx of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CircleGeometry(d / 2, 64), MAT.freshCutFace());
    cap.rotation.y = sx * Math.PI / 2;
    cap.position.x = sx * L / 2;
    g.add(cap);
  }
  // marcaj cu vopsea pe capăt (calitatea oțelului), ca în magazie
  const paint = new THREE.Mesh(new THREE.CylinderGeometry(d / 2 + 0.05, d / 2 + 0.05, 25, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8b020, roughness: 0.7 }));
  paint.rotation.z = Math.PI / 2; paint.position.x = L / 2 - 12.5;
  g.add(paint);
  return g;
}
