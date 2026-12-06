// Fierăstrăul de mână (ramă fixă pentru pânze de 300 mm) și pânzele cu pași diferiți
// (dinți reali, ceaprazuiți alternativ), plus semifabricatele laminate din magazie.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { extrude, sharpLathe, chamferBox, roundedRectShape, normalizeUV } from '../core/geo.js';

export const PITCHES = [
  { p: 1.8, tpi: 14, color: 0x1f5fb8, use: 'materiale moi, secțiuni groase' },
  { p: 1.4, tpi: 18, color: 0xe0702a, use: 'oțel obișnuit, profile' },
  { p: 1.0, tpi: 24, color: 0x2e8b57, use: 'țevi și profile cu pereți subțiri' },
  { p: 0.8, tpi: 32, color: 0xb22222, use: 'table și țevi foarte subțiri' },
];

function bladeLabel(pitch, w = 2048, h = 96) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const col = '#' + new THREE.Color(pitch.color).getHexString();
  ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
  // zona de dinți din oțel rapid (HSS), lucioasă, pe muchia de jos
  const gr = ctx.createLinearGradient(0, h * 0.7, 0, h);
  gr.addColorStop(0, col); gr.addColorStop(0.25, '#b9bec2'); gr.addColorStop(1, '#d6dade');
  ctx.fillStyle = gr; ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 44px Arial';
  ctx.fillText(`BI-METAL HSS   300 mm   ${pitch.tpi} TPI   (pas ${String(pitch.p).replace('.', ',')} mm)   →`, 120, 54);
  ctx.fillText(`${pitch.tpi} TPI`, 1500, 54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// pânza: corp + dinți (InstancedMesh), ceaprazuire alternativă stânga/dreapta
export function sawBlade(pitch = PITCHES[1], { len = 315, h = 12.7, t = 0.64 } = {}) {
  const g = new THREE.Group();
  g.name = `Pânză ${pitch.tpi} TPI`;
  const tex = bladeLabel(pitch);
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-len / 2 + 4, 0); bodyShape.lineTo(len / 2 - 4, 0);
  bodyShape.quadraticCurveTo(len / 2, 0, len / 2, 4); bodyShape.lineTo(len / 2, h - 4);
  bodyShape.quadraticCurveTo(len / 2, h, len / 2 - 4, h); bodyShape.lineTo(-len / 2 + 4, h);
  bodyShape.quadraticCurveTo(-len / 2, h, -len / 2, h - 4); bodyShape.lineTo(-len / 2, 4);
  bodyShape.quadraticCurveTo(-len / 2, 0, -len / 2 + 4, 0);
  for (const sx of [-1, 1]) {
    const hole = new THREE.Path();
    hole.absarc(sx * 150, h / 2, 2, 0, Math.PI * 2, true);
    bodyShape.holes.push(hole);
  }
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: t, bevelEnabled: false, curveSegments: 12 });
  bodyGeo.translate(0, 0, -t / 2);
  // UV de-a lungul pânzei pentru eticheta tipărită
  const pos = bodyGeo.attributes.position, uv = bodyGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + len / 2) / len, pos.getY(i) / h);
  const paint = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.35, roughness: 0.42, clearcoat: 0.3 });
  const body = new THREE.Mesh(bodyGeo, paint);
  g.add(body);
  // dinții: profil triunghiular (unghi de degajare pozitiv), vârful spre înainte (+x)
  const tooth = new THREE.Shape();
  const p = pitch.p, th = p * 0.62;
  tooth.moveTo(0, 0); tooth.lineTo(p, 0); tooth.lineTo(p * 0.92, -th); tooth.closePath();
  const toothGeo = new THREE.ExtrudeGeometry(tooth, { depth: t, bevelEnabled: false });
  toothGeo.translate(0, 0, -t / 2);
  const n = Math.floor((len - 16) / p);
  const teeth = new THREE.InstancedMesh(toothGeo, MAT.steelGround(), n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const set = i % 3 === 0 ? 0 : i % 3 === 1 ? 0.18 : -0.18; // ceaprazuire (stânga – drept – dreapta)
    const rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(set === 0 ? 0 : -Math.sign(set) * 0.12, 0, 0));
    m.compose(new THREE.Vector3(-len / 2 + 8 + i * p, 0.02, set), rot, new THREE.Vector3(1, 1, 1));
    teeth.setMatrixAt(i, m);
  }
  g.add(teeth);
  g.userData.pitch = pitch;
  return g;
}

// rama fierăstrăului: tub oval cromat/vopsit, mâner tip pistol, piuliță-fluture de întindere
export function hacksaw(pitch = PITCHES[1]) {
  const g = new THREE.Group();
  g.name = 'Fierăstrău de mână';
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x1b4f9c, metalness: 0.5, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const curve = new THREE.CurvePath();
  const P = (x, y) => new THREE.Vector3(x, y, 0);
  curve.add(new THREE.LineCurve3(P(165, 14), P(165, 92)));
  curve.add(new THREE.QuadraticBezierCurve3(P(165, 92), P(165, 108), P(149, 108)));
  curve.add(new THREE.LineCurve3(P(149, 108), P(-150, 108)));
  curve.add(new THREE.QuadraticBezierCurve3(P(-150, 108), P(-170, 108), P(-172, 88)));
  curve.add(new THREE.LineCurve3(P(-172, 88), P(-172, 40)));
  const frameShape = new THREE.Shape(); frameShape.absellipse(0, 0, 5, 9, 0, Math.PI * 2);
  const frame = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 6, 20, false), frameMat);
  frame.scale.z = 1.15;
  g.add(frame);
  // suporturi (știfturi) pentru pânză
  for (const x of [-160, 160]) {
    const lug = new THREE.Mesh(chamferBox(14, 26, 8, 1), MAT.steelBlack());
    lug.position.set(x + (x < 0 ? -6 : 6), 14, 0);
    g.add(lug);
  }
  // mâner tip pistol din plastic
  const hs = new THREE.Shape();
  hs.moveTo(-170, 52); hs.lineTo(-176, 38);
  hs.bezierCurveTo(-180, 20, -200, -30, -222, -52);
  hs.bezierCurveTo(-230, -62, -252, -60, -250, -44);
  hs.bezierCurveTo(-246, -20, -222, 30, -204, 58);
  hs.bezierCurveTo(-198, 68, -180, 68, -170, 52);
  const handle = new THREE.Mesh(extrude(hs, 26, 3, 24), MAT.plastic(0x202020, 0.6));
  g.add(handle);
  const grip = new THREE.Mesh(extrude(hs, 26.4, 0, 24), MAT.rubber(0xc23b22));
  grip.scale.set(0.98, 0.98, 1); grip.position.set(-4.2, -0.5, 0); grip.visible = false;
  g.add(grip);
  // piulița-fluture
  const wn = new THREE.Group();
  const hub = new THREE.Mesh(sharpLathe([[0, 0], [5, 0], [5, 10], [3.5, 12], [0, 12]]), MAT.steelTurned());
  hub.rotation.z = -Math.PI / 2;
  wn.add(hub);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(chamferBox(4, 16, 2.2, 0.6), MAT.steelTurned());
    w.position.set(6, s * 11, 0); w.rotation.z = s * 0.25;
    wn.add(w);
  }
  wn.position.set(173, 14, 0);
  g.add(wn);
  const blade = sawBlade(pitch);
  blade.position.y = 8;
  g.add(blade);
  g.userData.blade = blade;
  return g;
}

// ------------ semifabricate laminate ------------
function stockMesh(geo, name) {
  const m = new THREE.Mesh(geo, [MAT.millScaleSteel(), MAT.freshCutFace()]);
  m.name = name;
  return m;
}
// profil extrudat de-a lungul axei X, cu fețele de capăt debitate
function profileBar(shape, L, name) {
  const geo = normalizeUV(new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, curveSegments: 24 }), 150);
  // grupul 0 = capete, 1 = laterale (în ExtrudeGeometry) -> inversăm materialele
  const m = new THREE.Mesh(geo, [MAT.freshCutFace(), MAT.millScaleSteel()]);
  m.rotation.y = Math.PI / 2;
  m.position.x = -L / 2;
  const g = new THREE.Group(); g.add(m); g.name = name;
  return g;
}
export function flatBar(w, t, L) {
  const s = roundedRectShape(w, t, Math.min(0.8, t / 3));
  const g = profileBar(s, L, `Platbandă ${w} × ${t}`);
  g.children[0].rotation.z = 0;
  return g;
}
export function roundStock(d, L) {
  const s = new THREE.Shape(); s.absarc(0, 0, d / 2, 0, Math.PI * 2, false);
  return profileBar(s, L, `Bară Ø${d}`);
}
export function tube(D, wall, L) {
  const s = new THREE.Shape(); s.absarc(0, 0, D / 2, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, D / 2 - wall, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return profileBar(s, L, `Țeavă Ø${D} × ${wall}`);
}
export function angleBar(a, t, L) {
  const s = new THREE.Shape();
  const r = t; // raza interioară de laminare
  s.moveTo(0, 0); s.lineTo(a, 0); s.lineTo(a, t * 0.8); s.quadraticCurveTo(a, t, a - t * 0.3, t);
  s.lineTo(t + r, t); s.quadraticCurveTo(t, t, t, t + r);
  s.lineTo(t, a - t * 0.3); s.quadraticCurveTo(t, a, t * 0.8, a); s.lineTo(0, a); s.closePath();
  const g = profileBar(s, L, `Cornier ${a} × ${a} × ${t}`);
  g.children[0].position.y = -a / 2; g.children[0].position.z = -a / 2;
  return g;
}
