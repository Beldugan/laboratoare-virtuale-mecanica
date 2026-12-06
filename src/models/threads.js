// Filete metrice reale (elice), calibre tampon T/NT și calibrul pieptene pentru pasul filetului
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { knurledCylinder } from '../core/geo.js';

export const METRIC = { 4: 0.7, 5: 0.8, 6: 1, 8: 1.25, 10: 1.5, 12: 1.75, 16: 2 };

// suprafață filetată: r(θ, y) = r_ext − h · profil(fracțiunea elicei); axa = Y
export function threadGeometry(d, p, L, { seg = 72, perPitch = 18 } = {}) {
  const H = 0.866 * p, h = 0.6134 * p; // adâncimea filetului exterior
  const rows = Math.max(2, Math.ceil(L / p * perPitch));
  const g = new THREE.BufferGeometry();
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const y = -L / 2 + (j / rows) * L;
    for (let i = 0; i <= seg; i++) {
      const th = (i / seg) * Math.PI * 2;
      let f = ((y / p - th / (2 * Math.PI)) % 1 + 1) % 1; // 0…1 de-a lungul unui pas
      // profil trapezoidal: creastă plată p/8, flancuri la 60°, fund rotunjit p/4
      let k;
      if (f < 0.0625 || f > 0.9375) k = 0; else if (f < 0.4375) k = (f - 0.0625) / 0.375; else if (f < 0.5625) k = 1; else k = (0.9375 - f) / 0.375;
      const r = d / 2 - h * k;
      pos.push(Math.cos(th) * r, y, Math.sin(th) * r); uv.push(i / seg, y / 10);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

// tijă filetată (șurub fără cap) cu teșituri la capete
export function threadedRod(d, L = 80, p = METRIC[d]) {
  const g = new THREE.Group(); g.name = `Tijă filetată M${d}`;
  const m = new THREE.Mesh(threadGeometry(d, p, L), MAT.steelTurned()); g.add(m);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(d / 2 - 0.62 * p, 48), MAT.freshCutFace()); c.rotation.x = s * -Math.PI / 2; c.position.y = s * L / 2; g.add(c); }
  g.userData = { d, p, L };
  return g;
}

// calibru tampon T/NT (capătul NT cu inel roșu), axa = Y, capătul T în jos
export function plugGauge(D = 8, { tol = [0, 0.015] } = {}) {
  const g = new THREE.Group(); g.name = `Calibru tampon Ø${D}H7`;
  const handle = new THREE.Mesh(knurledCylinder(D * 0.75 + 4, 70, { pitch: 1.2 }), MAT.steelTurned()); g.add(handle);
  const go = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + tol[0] / 2, D / 2 + tol[0] / 2, 22, 48), MAT.steelGround()); go.position.y = -35 - 11; g.add(go);
  const nogo = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + tol[1] / 2, D / 2 + tol[1] / 2, 10, 48), MAT.steelGround()); nogo.position.y = 35 + 5; g.add(nogo);
  const red = new THREE.Mesh(new THREE.CylinderGeometry(D * 0.75 + 4.3, D * 0.75 + 4.3, 6, 48), MAT.plastic(0xc62828, 0.4)); red.position.y = 32; g.add(red);
  for (const [y, t] of [[-35 - 22, 'T'], [35 + 10, 'NT']]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(D / 2, 32), MAT.steelGround()); cap.rotation.x = y < 0 ? Math.PI / 2 : -Math.PI / 2; cap.position.y = y; g.add(cap); }
  g.userData = { goBottom: -57, nogoTop: 45 };
  return g;
}

// foaie de calibru pieptene: placă subțire cu dinți triunghiulari la pasul p (lungime de dinți 30 mm)
export function pitchLeaf(p) {
  const s = new THREE.Shape();
  const n = Math.floor(30 / p);
  s.moveTo(0, 0);
  for (let i = 0; i < n; i++) { s.lineTo(i * p + p / 2, -0.866 * p * 0.62); s.lineTo((i + 1) * p, 0); }
  s.lineTo(n * p + 18, 0); s.lineTo(n * p + 18, 12); s.lineTo(-30, 12); s.lineTo(-30, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x6f767d, metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide }));
  const g = new THREE.Group(); g.add(m); g.name = `Pieptene ${p}`;
  // textul cu pasul
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#222'; x.font = 'bold 64px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(p).replace('.', ','), 128, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshBasicMaterial({ map: t, transparent: true })); lab.position.set(-16, 6, 0.45); g.add(lab);
  g.userData.n = n;
  return g;
}

// piese de asamblare filetate (axa = Y, capul sus)
const hexShape = (s) => { const sh = new THREE.Shape(); const R = s / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const p = [Math.cos(a) * R, Math.sin(a) * R]; if (i === 0) sh.moveTo(...p); else sh.lineTo(...p); } sh.closePath(); return sh; };
export const KEY = { 4: 7, 5: 8, 6: 10, 8: 13, 10: 16, 12: 18, 16: 24 }; // deschiderea cheii (ISO 4032)

function hexPrism(s, k, hole = 0, mat = MAT.steelSatin()) {
  const sh = hexShape(s);
  if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole / 2, 0, Math.PI * 2, true); sh.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: k, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0, 0);
  return new THREE.Mesh(g, mat);
}

export function hexBolt(d, L, { partial = true } = {}) {
  const g = new THREE.Group(); g.name = `Șurub cu cap hexagonal M${d}×${L}`;
  const p = METRIC[d]; const k = 0.7 * d;
  const head = hexPrism(KEY[d], k); head.position.y = 0; g.add(head);
  const lt = partial && L > 6 * d ? 2 * d + 6 : L;
  const smooth = L - lt;
  if (smooth > 0) { const sm = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, smooth, 40), MAT.steelTurned()); sm.position.y = -smooth / 2; g.add(sm); }
  const th = new THREE.Mesh(threadGeometry(d, p, lt), MAT.steelTurned()); th.position.y = -smooth - lt / 2; g.add(th);
  const end = new THREE.Mesh(new THREE.CircleGeometry(d / 2 - 0.62 * p, 32), MAT.freshCutFace()); end.rotation.x = Math.PI / 2; end.position.y = -L; g.add(end);
  g.userData = { d, p, L, k };
  return g;
}
export function socketCap(d, L) {
  const g = new THREE.Group(); g.name = `Șurub cu cap cilindric și locaș hexagonal M${d}×${L}`;
  const p = METRIC[d];
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.75 * d, 0.75 * d, d, 40), MAT.steelBlack()); head.position.y = d / 2; g.add(head);
  const sock = hexPrism(d * 0.5 * 1.0, 0.2, 0, new THREE.MeshStandardMaterial({ color: 0x050505 })); sock.position.y = d + 0.02; g.add(sock);
  const th = new THREE.Mesh(threadGeometry(d, p, L), MAT.steelBlack()); th.position.y = -L / 2; g.add(th);
  g.userData = { d, p, L };
  return g;
}
export function countersunk(d, L) {
  const g = new THREE.Group(); g.name = `Șurub cu cap înecat și crestătură M${d}×${L}`;
  const p = METRIC[d];
  const head = new THREE.Mesh(new THREE.CylinderGeometry(d, d / 2, d * 0.55, 40), MAT.steelTurned()); head.position.y = -d * 0.275 + d * 0.55; g.add(head);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(d * 2.05, d * 0.3, d * 0.22), new THREE.MeshStandardMaterial({ color: 0x111111 })); slot.position.y = d * 0.55; g.add(slot);
  const th = new THREE.Mesh(threadGeometry(d, p, L - d * 0.55), MAT.steelTurned()); th.position.y = -(L - d * 0.55) / 2; g.add(th);
  g.userData = { d, p, L };
  return g;
}
export function stud(d, L) {
  const g = new THREE.Group(); g.name = `Prezon M${d}×${L}`;
  const p = METRIC[d], b1 = 1.25 * d, b2 = 2 * d;
  const t1 = new THREE.Mesh(threadGeometry(d, p, b1), MAT.steelTurned()); t1.position.y = -b1 / 2; g.add(t1);
  const mid = L - b1 - b2; const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2 - 0.4 * p, d / 2 - 0.4 * p, mid, 32), MAT.steelTurned()); m.position.y = mid / 2; g.add(m);
  const t2 = new THREE.Mesh(threadGeometry(d, p, b2), MAT.steelTurned()); t2.position.y = mid + b2 / 2; g.add(t2);
  g.userData = { d, p, L, b1, b2 };
  return g;
}
export function hexNut(d, { castle = false } = {}) {
  const g = new THREE.Group(); g.name = castle ? `Piuliță crenelată M${d}` : `Piuliță hexagonală M${d}`;
  const m = 0.8 * d;
  const n = hexPrism(KEY[d], m, d * 0.85); g.add(n);
  const bore = new THREE.Mesh(threadGeometry(d * 0.86, METRIC[d], m - 0.4), MAT.steelGround()); bore.material.side = THREE.BackSide; bore.position.y = m / 2; g.add(bore);
  if (castle) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(KEY[d] / 2 * 0.95, KEY[d] / 2 * 0.95, 0.5 * d, 6), MAT.steelSatin()); c.position.y = m + 0.25 * d; c.rotation.y = Math.PI / 6; g.add(c);
    for (let i = 0; i < 3; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(KEY[d] * 1.2, 0.36 * d, 0.3 * d), new THREE.MeshStandardMaterial({ color: 0x101010 })); sl.position.y = m + 0.33 * d; sl.rotation.y = i * Math.PI / 3; g.add(sl); }
  }
  g.userData = { d, m: castle ? 1.3 * d : m };
  return g;
}
export function washer(d, { grower = false } = {}) {
  const g = new THREE.Group(); g.name = grower ? `Șaibă elastică (Grower) ${d}` : `Șaibă plată ${d}`;
  if (grower) {
    const s = 0.25 * d, rIn = d / 2 + 0.2, rOut = rIn + 0.35 * d * 1.4;
    const pts = []; for (let i = 0; i <= 64; i++) { const a = 0.15 + (i / 64) * (Math.PI * 2 - 0.3); pts.push(new THREE.Vector3(Math.cos(a) * (rIn + rOut) / 2, (i / 64) * s * 0.8, Math.sin(a) * (rIn + rOut) / 2)); }
    const sh = new THREE.Shape(); const hw = (rOut - rIn) / 2; sh.moveTo(-hw, -s / 2); sh.lineTo(hw, -s / 2); sh.lineTo(hw, s / 2); sh.lineTo(-hw, s / 2); sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { steps: 120, bevelEnabled: false, extrudePath: new THREE.CatmullRomCurve3(pts) }), MAT.steelBlack()); m.position.y = s / 2; g.add(m);
    g.userData = { d, h: s * 1.3 };
  } else {
    const s = d < 8 ? 1.6 : d < 12 ? 2 : 2.5; const D = 2 * d + (d < 8 ? 0 : 0);
    const sh = new THREE.Shape(); sh.absarc(0, 0, D / 2, 0, Math.PI * 2, false); const hp = new THREE.Path(); hp.absarc(0, 0, d / 2 + 0.3, 0, Math.PI * 2, true); sh.holes.push(hp);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: s, bevelEnabled: false, curveSegments: 40 }); geo.rotateX(-Math.PI / 2);
    g.add(new THREE.Mesh(geo, MAT.steelTurned()));
    g.userData = { d, h: s };
  }
  return g;
}
