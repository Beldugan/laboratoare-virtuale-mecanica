// Utilitare geometrice: corpuri de revoluție cu muchii vii, operații booleene (CSG),
// moletare, profile extrudate.
import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION, ADDITION, INTERSECTION } from 'three-bvh-csg';

const evaluator = new Evaluator();
evaluator.attributes = ['position', 'normal', 'uv'];
evaluator.useGroups = true;

export function brush(geo, mat) {
  const b = new Brush(geo, mat);
  b.updateMatrixWorld();
  return b;
}
export function subtract(a, b) {
  a.updateMatrixWorld(); b.updateMatrixWorld();
  return evaluator.evaluate(a, b, SUBTRACTION);
}
export function intersect(a, b) {
  a.updateMatrixWorld(); b.updateMatrixWorld();
  return evaluator.evaluate(a, b, INTERSECTION);
}
export function union(a, b) {
  a.updateMatrixWorld(); b.updateMatrixWorld();
  return evaluator.evaluate(a, b, ADDITION);
}
// rezultatul CSG ca Mesh obișnuit (cu grupurile de materiale păstrate)
export function toMesh(br) {
  const m = new THREE.Mesh(br.geometry, br.material);
  m.position.copy(br.position); m.quaternion.copy(br.quaternion); m.scale.copy(br.scale);
  return m;
}

// corp de revoluție cu muchii vii: listă de puncte (r, y); între puncte se
// face o suprafață separată (normale corecte pe fiecare față).
export function sharpLathe(points, segments = 72) {
  const geos = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [r0, y0] = points[i], [r1, y1] = points[i + 1];
    if (Math.abs(r0 - r1) < 1e-6 && Math.abs(y0 - y1) < 1e-6) continue;
    const g = new THREE.LatheGeometry([new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)], segments);
    geos.push(g);
  }
  return mergeGeos(geos);
}

// suprafață de revoluție netedă (racordări, vârfuri rotunjite)
export function smoothLathe(points, segments = 72) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

export function arcPoints(cx, cy, rad, a0, a1, n = 8) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return pts;
}

export function mergeGeos(geos) {
  // îmbinare simplă (aceleași atribute); fiecare geometrie e convertită ne-indexat
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const attrs = ['position', 'normal', 'uv'];
  const out = new THREE.BufferGeometry();
  for (const a of attrs) {
    const arrays = parts.map((p) => p.getAttribute(a)).filter(Boolean);
    if (arrays.length !== parts.length) continue;
    const size = arrays[0].itemSize;
    const total = arrays.reduce((s, x) => s + x.array.length, 0);
    const buf = new Float32Array(total);
    let o = 0;
    for (const x of arrays) { buf.set(x.array, o); o += x.array.length; }
    out.setAttribute(a, new THREE.BufferAttribute(buf, size));
  }
  return out;
}

// suprafață moletată (mânere de punctator, ac de trasat, micrometru):
// cilindru cu relief în romburi aplicat prin deplasarea vârfurilor
export function knurledCylinder(r, len, { pitch = 1.2, depth = 0.25, radial = 96 } = {}) {
  const hSeg = Math.max(8, Math.round(len / (pitch / 2)));
  const g = new THREE.CylinderGeometry(r, r, len, radial, hSeg, true);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const circ = 2 * Math.PI * r;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ang = Math.atan2(v.z, v.x);
    const s = (ang / (2 * Math.PI)) * circ;
    const a = Math.abs(Math.sin(((s + v.y) / pitch) * Math.PI));
    const b = Math.abs(Math.sin(((s - v.y) / pitch) * Math.PI));
    const k = 1 - depth * (1 - Math.min(a, b)) / r;
    pos.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}

// dreptunghi cu colțuri rotunjite ca Shape (pentru extrudări)
export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// extrudare cu teșire fină a muchiilor (aspect de piesă reală, nu de cutie)
export function extrude(shape, depth, bevel = 0.3, curveSegments = 24) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, curveSegments,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  normalizeUV(g, 100);
  return g;
}

// ExtrudeGeometry are UV-uri în milimetri; le aducem la "o placă de textură = 100 mm"
export function normalizeUV(g, mmPerTile = 100) {
  const uv = g.attributes.uv;
  if (!uv) return g;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / mmPerTile, uv.getY(i) / mmPerTile);
  uv.needsUpdate = true;
  return g;
}

// cutie cu muchii teșite fin, cu dimensiunile exacte w × h × d (teșitura nu mărește piesa)
export function chamferBox(w, h, d, c = 0.3) {
  const bev = Math.min(c, d / 4, w / 4, h / 4);
  const W = w - 2 * bev, H = h - 2 * bev, k = Math.max(0, Math.min(c - bev, W / 4, H / 4));
  const s = new THREE.Shape();
  s.moveTo(-W / 2 + k, -H / 2); s.lineTo(W / 2 - k, -H / 2); s.lineTo(W / 2, -H / 2 + k);
  s.lineTo(W / 2, H / 2 - k); s.lineTo(W / 2 - k, H / 2); s.lineTo(-W / 2 + k, H / 2);
  s.lineTo(-W / 2, H / 2 - k); s.lineTo(-W / 2, -H / 2 + k); s.closePath();
  return extrude(s, d, bev, 1);
}
