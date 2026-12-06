// Rulmenți: modele cu inele, corpuri de rostogolire, colivie și marcaj gravat pe fața inelului
import * as THREE from 'three';
import * as MAT from '../core/materials.js';

const V = (r, y) => new THREE.Vector2(r, y);
const lathe = (pts, mat, seg = 96) => { const g = new THREE.LatheGeometry(pts, seg); g.computeVertexNormals(); mat.side = THREE.DoubleSide; return new THREE.Mesh(g, mat); };
const ringMat = () => new THREE.MeshPhysicalMaterial({ color: 0xd7dade, metalness: 1, roughness: 0.16, clearcoat: 0.3 });
const raceMat = () => new THREE.MeshPhysicalMaterial({ color: 0xe9ecef, metalness: 1, roughness: 0.05 });
const cageMat = () => new THREE.MeshPhysicalMaterial({ color: 0x9c8f7a, metalness: 0.9, roughness: 0.4 });

// inel plat cu text circular (marcajul gravat)
function markRing(rIn, rOut, text, y) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
  x.clearRect(0, 0, 1024, 1024);
  const R = 512 * (rIn + rOut) / 2 / rOut;
  x.fillStyle = 'rgba(40,40,46,0.85)'; x.font = `bold ${Math.round(512 * (rOut - rIn) / rOut * 0.55)}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const parts = text.split('  ');
  parts.forEach((p, k) => {
    const a0 = -Math.PI / 2 + k * Math.PI * 0.75;
    const chars = [...p]; const step = (x.measureText('M').width * 0.8) / R;
    chars.forEach((ch, i) => { const a = a0 + (i - chars.length / 2) * step; x.save(); x.translate(512 + Math.cos(a) * R, 512 + Math.sin(a) * R); x.rotate(a + Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); });
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.RingGeometry(rIn, rOut, 96, 1);
  // UV plan
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * rOut) + 0.5, pos.getY(i) / (2 * rOut) + 0.5);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = y;
  return m;
}

// profilul unui inel (r între ri și ro, lățime B) cu canal de rulare semicircular pe fața indicată
function ringProfile(ri, ro, B, { groove = 0, side = 'out', ch = 0.6, grooveY = 0 } = {}) {
  const pts = [];
  pts.push(V(ri + ch, -B / 2), V(ro - ch, -B / 2), V(ro, -B / 2 + ch));
  if (side === 'out' && groove) { for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * Math.PI; pts.push(V(ro - groove * 0.45 * Math.cos(a) * 0 - Math.cos(a) * groove * 0.42 + 0, grooveY + Math.sin(a) * groove)); } }
  pts.push(V(ro, B / 2 - ch), V(ro - ch, B / 2), V(ri + ch, B / 2), V(ri, B / 2 - ch));
  if (side === 'in' && groove) { for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 - (i / 16) * Math.PI; pts.push(V(ri + Math.cos(a) * groove * 0.42, grooveY + Math.sin(a) * groove)); } }
  pts.push(V(ri, -B / 2 + ch), V(ri + ch, -B / 2));
  return pts;
}

function addMark(g, ri, ro, B, text) { g.add(markRing(ri, ro, text, B / 2 + 0.05)); }

// rulment radial cu bile, seria 62/63 (6204, 6305 …)
export function deepGrooveBall(sym, d, D, B) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const t = (D - d) / 2; const pitchR = (d + D) / 4; const db = t * 0.58;
  const riIn = d / 2, roIn = pitchR - db * 0.35; const riOut = pitchR + db * 0.35, roOut = D / 2;
  g.add(lathe(ringProfile(riIn, roIn, B, { groove: db / 2, side: 'out' }), raceMat()));
  g.add(lathe(ringProfile(riOut, roOut, B, { groove: db / 2, side: 'in' }), ringMat()));
  const n = Math.max(7, Math.floor((2 * Math.PI * pitchR) / (db * 1.45)));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(db / 2, 32, 20), raceMat(), n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR); balls.setMatrixAt(i, m4); }
  g.add(balls);
  // colivia din tablă ambutisată (două semicolivii ondulate) – aproximată cu două benzi
  // colivia din tablă ambutisată: două semicolivii ondulate prinse cu nituri între bile
  const cage = [];
  for (const s of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(pitchR, db * 0.09, 6, 160), cageMat()); band.rotation.x = Math.PI / 2; band.position.y = s * db * 0.38; g.add(band); cage.push(band);
  }
  const rivets = new THREE.InstancedMesh(new THREE.CylinderGeometry(db * 0.12, db * 0.12, db * 0.95, 10), cageMat(), n);
  const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(db * 0.42, db * 0.9, db * 0.22), cageMat(), n);
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR); rivets.setMatrixAt(i, m4); const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m4.compose(new THREE.Vector3(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR), q, new THREE.Vector3(1, 1, 1)); pads.setMatrixAt(i, m4); }
  g.add(rivets); g.add(pads); cage.push(rivets, pads);
  addMark(g, riOut + 0.4, roOut - 0.8, B, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B, parts: { inner: g.children[0], outer: g.children[1], balls, cage } };
  return g;
}

// rulment cu role cilindrice NU (inel exterior cu umeri, inel interior fără umeri)
export function cylRoller(sym, d, D, B) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const t = (D - d) / 2, pitchR = (d + D) / 4, dr = t * 0.48;
  g.add(lathe(ringProfile(d / 2, pitchR - dr / 2, B), raceMat()));
  const outer = [V(pitchR + dr / 2, -B / 2 + 2.2), V(pitchR + dr / 2 - 0.1, -B / 2 + 2.2), V(pitchR - dr * 0.2, -B / 2 + 2.2), V(pitchR - dr * 0.2, -B / 2), V(D / 2 - 0.6, -B / 2), V(D / 2, -B / 2 + 0.6), V(D / 2, B / 2 - 0.6), V(D / 2 - 0.6, B / 2), V(pitchR - dr * 0.2, B / 2), V(pitchR - dr * 0.2, B / 2 - 2.2), V(pitchR + dr / 2, B / 2 - 2.2), V(pitchR + dr / 2, -B / 2 + 2.2)];
  g.add(lathe(outer, ringMat()));
  const n = Math.floor((2 * Math.PI * pitchR) / (dr * 1.35));
  const rollers = new THREE.InstancedMesh(new THREE.CylinderGeometry(dr / 2, dr / 2, B - 4.6, 24), raceMat(), n);
  const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR); rollers.setMatrixAt(i, m4); }
  g.add(rollers);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(pitchR + dr * 0.55, pitchR + dr * 0.55, B - 5, 96, 1, true), cageMat()); cage.material.side = THREE.DoubleSide; cage.material.transparent = true; cage.material.opacity = 0.0; g.add(cage);
  addMark(g, pitchR + dr * 0.25, D / 2 - 0.8, B, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B };
  return g;
}

// rulment radial-axial cu role conice 302xx (con + cupă separabilă)
export function taperRoller(sym, d, D, T) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const pitchR = (d + D) / 4, dr = (D - d) / 2 * 0.42, ang = 0.26;
  const cone = [V(d / 2 + 0.6, -T / 2), V(pitchR - dr * 0.65, -T / 2), V(pitchR - dr * 0.65, -T / 2 + 2), V(pitchR - dr * 0.45 - T * Math.tan(ang) * 0.4, -T / 2 + 2), V(pitchR - dr * 0.45 + T * Math.tan(ang) * 0.3, T / 2 - 2.5), V(pitchR - dr * 0.25 + T * Math.tan(ang) * 0.3, T / 2 - 2.5), V(pitchR - dr * 0.25 + T * Math.tan(ang) * 0.3, T / 2), V(d / 2 + 0.6, T / 2), V(d / 2, T / 2 - 0.6), V(d / 2, -T / 2 + 0.6), V(d / 2 + 0.6, -T / 2)];
  g.add(lathe(cone, raceMat()));
  const Bc = T * 0.8;
  const cup = [V(pitchR + dr * 0.4 - Bc * Math.tan(ang) * 0.4, -T / 2 + 0.4), V(D / 2 - 0.6, -T / 2 + 0.4), V(D / 2, -T / 2 + 1), V(D / 2, -T / 2 + Bc - 0.6), V(D / 2 - 0.6, -T / 2 + Bc), V(pitchR + dr * 0.55 + Bc * Math.tan(ang) * 0.35, -T / 2 + Bc), V(pitchR + dr * 0.4 - Bc * Math.tan(ang) * 0.4, -T / 2 + 0.4)];
  g.add(lathe(cup, ringMat()));
  const n = Math.floor((2 * Math.PI * pitchR) / (dr * 1.3));
  const rg = new THREE.CylinderGeometry(dr / 2 * 0.85, dr / 2 * 1.1, T * 0.62, 24);
  const rollers = new THREE.InstancedMesh(rg, raceMat(), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; e.set(0, -a, ang); q.setFromEuler(e); m4.compose(new THREE.Vector3(Math.cos(a) * pitchR, -0.3, Math.sin(a) * pitchR), q, new THREE.Vector3(1, 1, 1)); rollers.setMatrixAt(i, m4); }
  g.add(rollers);
  addMark(g, d / 2 + 1, pitchR - dr * 0.7, T, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B: T };
  return g;
}

// rulment axial cu bile 511xx (două șaibe și o colivie plană)
export function thrustBall(sym, d, D, H) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const pitchR = (d + D) / 4, db = H * 0.45, w = (H - db * 0.7) / 2;
  const washer = (ri, ro, y, up) => { const p = [V(ri, y - w / 2), V(ro, y - w / 2), V(ro, y + w / 2), V(ri, y + w / 2), V(ri, y - w / 2)]; const m = lathe(p, up ? ringMat() : raceMat()); return m; };
  g.add(washer(d / 2, D / 2 - 0.3, -H / 2 + w / 2, false)); g.add(washer(d / 2 + 0.3, D / 2, H / 2 - w / 2, true));
  const n = Math.floor((2 * Math.PI * pitchR) / (db * 1.5));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(db / 2, 24, 16), raceMat(), n);
  const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR); balls.setMatrixAt(i, m4); } g.add(balls);
  const cage = new THREE.Mesh(new THREE.RingGeometry(pitchR - db * 0.55, pitchR + db * 0.55, 96), cageMat()); cage.rotation.x = -Math.PI / 2; cage.material.side = THREE.DoubleSide; g.add(cage);
  addMark(g, d / 2 + 1, D / 2 - 1, H, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B: H };
  return g;
}

// rulment oscilant cu bile pe două rânduri (12xx) – cale de rulare sferică în inelul exterior
export function selfAligning(sym, d, D, B) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const t = (D - d) / 2, pitchR = (d + D) / 4, db = t * 0.42;
  g.add(lathe(ringProfile(d / 2, pitchR - db * 0.3, B), raceMat()));
  const Rs = D / 2 - t * 0.28; // raza sferei
  const outer = [V(D / 2 - 0.6, -B / 2), V(D / 2, -B / 2 + 0.6), V(D / 2, B / 2 - 0.6), V(D / 2 - 0.6, B / 2)];
  for (let i = 0; i <= 20; i++) { const yy = B / 2 - (i / 20) * B; outer.push(V(Math.sqrt(Math.max(0, Rs * Rs - yy * yy)) * 0.995, yy)); }
  outer.push(V(D / 2 - 0.6, -B / 2));
  g.add(lathe(outer, ringMat()));
  const n = Math.floor((2 * Math.PI * pitchR) / (db * 1.3));
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(db / 2, 24, 16), raceMat(), 2 * n);
  const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = ((i + (s > 0 ? 0.5 : 0)) / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, s * B * 0.22, Math.sin(a) * pitchR); balls.setMatrixAt(i * 2 + (s > 0), m4); } g.add(balls);
  addMark(g, d / 2 + 1, pitchR - db * 0.45, B, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B };
  return g;
}

// rulment cu ace NA49xx
export function needle(sym, d, D, B) {
  const g = new THREE.Group(); g.name = `Rulment ${sym}`;
  const dn = 2.5, pitchR = (d / 2 + 2.2) + dn / 2;
  g.add(lathe(ringProfile(d / 2, pitchR - dn / 2, B), raceMat()));
  const outer = [V(pitchR + dn / 2, -B / 2 + 1.6), V(pitchR - dn * 0.1, -B / 2 + 1.6), V(pitchR - dn * 0.1, -B / 2), V(D / 2 - 0.6, -B / 2), V(D / 2, -B / 2 + 0.6), V(D / 2, B / 2 - 0.6), V(D / 2 - 0.6, B / 2), V(pitchR - dn * 0.1, B / 2), V(pitchR - dn * 0.1, B / 2 - 1.6), V(pitchR + dn / 2, B / 2 - 1.6), V(pitchR + dn / 2, -B / 2 + 1.6)];
  g.add(lathe(outer, ringMat()));
  const n = Math.floor((2 * Math.PI * pitchR) / (dn * 1.05));
  const ns = new THREE.InstancedMesh(new THREE.CylinderGeometry(dn / 2, dn / 2, B - 3.6, 12), raceMat(), n);
  const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m4.makeTranslation(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR); ns.setMatrixAt(i, m4); } g.add(ns);
  // gaura de ungere în inelul exterior
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 16), MAT.steelBlack()); hole.rotation.z = Math.PI / 2; hole.position.set(D / 2 + 0.05, 0, 0); g.add(hole);
  addMark(g, pitchR + dn, D / 2 - 0.8, B, `${sym}  ${sym}`);
  g.userData = { sym, d, D, B };
  return g;
}

export const BEARINGS = {
  '6204': { make: () => deepGrooveBall('6204', 20, 47, 14), tip: 'radial cu bile', d: 20, D: 47, B: 14 },
  '6305': { make: () => deepGrooveBall('6305', 25, 62, 17), tip: 'radial cu bile', d: 25, D: 62, B: 17 },
  '6206': { make: () => deepGrooveBall('6206', 30, 62, 16), tip: 'radial cu bile', d: 30, D: 62, B: 16 },
  '30205': { make: () => taperRoller('30205', 25, 52, 16.25), tip: 'radial-axial cu role conice', d: 25, D: 52, B: 16.25 },
  'NU 206': { make: () => cylRoller('NU 206', 30, 62, 16), tip: 'radial cu role cilindrice', d: 30, D: 62, B: 16 },
  '51105': { make: () => thrustBall('51105', 25, 42, 11), tip: 'axial cu bile', d: 25, D: 42, B: 11 },
  '1208': { make: () => selfAligning('1208', 40, 80, 18), tip: 'radial oscilant cu bile (două rânduri)', d: 40, D: 80, B: 18 },
  'NA 4905': { make: () => needle('NA 4905', 25, 42, 17), tip: 'radial cu ace', d: 25, D: 42, B: 17 },
};
