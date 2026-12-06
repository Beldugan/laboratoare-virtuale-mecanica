// Dispozitive de sprijin: prisme în V (rectificate), suport pentru piese.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { extrude } from '../core/geo.js';

// prismă în V la 90°, din oțel călit și rectificat (L = lungime pe axa X)
export function vBlock({ w = 60, hgt = 64, L = 50, vDepth = 14 } = {}) {
  const s = new THREE.Shape();
  const half = w / 2;
  s.moveTo(-half, 0); s.lineTo(half, 0); s.lineTo(half, hgt);
  s.lineTo(vDepth, hgt); s.lineTo(0, hgt - vDepth); s.lineTo(-vDepth, hgt); s.lineTo(-half, hgt); s.closePath();
  // canalele laterale de prindere (aspect real)
  const g = new THREE.Group();
  const m = new THREE.Mesh(extrude(s, L, 0.6, 1), MAT.steelGround());
  m.rotation.y = Math.PI / 2;
  g.add(m);
  for (const sx of [-1, 1]) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(L + 0.2, 6, 3), MAT.steelBlack());
    slot.position.set(0, hgt * 0.42, sx * (half - 1.2));
    g.add(slot);
  }
  g.name = 'Prismă în V';
  g.userData.axisHeight = (r) => hgt - vDepth + r / Math.sin(Math.PI / 4);
  return g;
}

// Menghină paralelă de banc (fălci 125 mm), fontă vopsită, fălci din oțel cu striații,
// șurub cu manivelă. opening = deschiderea fălcilor (mm). Fălcile sunt pe axa X.
import { chamferBox, knurledCylinder, sharpLathe } from '../core/geo.js';
export function benchVise(opening = 40, { prismJaws = false } = {}) {
  const g = new THREE.Group();
  g.name = prismJaws ? 'Menghină cu fălci-prismă' : 'Menghină paralelă';
  const paint = MAT.castIronPainted(0x2f5d8a);
  const base = new THREE.Mesh(chamferBox(150, 18, 130, 3), paint);
  base.position.y = 9; g.add(base);
  const body = new THREE.Mesh(chamferBox(70, 60, 120, 4), paint);
  body.position.set(-60, 48, 0); g.add(body);
  const rail = new THREE.Mesh(chamferBox(200, 26, 50, 2), MAT.steelGround());
  rail.position.set(20, 56, 0); g.add(rail);
  const jawY = 96;
  const jawMat = MAT.steelBlack();
  const fixedJaw = new THREE.Group();
  const fjBody = new THREE.Mesh(chamferBox(34, 50, 130, 3), paint); fjBody.position.set(-17, 0, 0); fixedJaw.add(fjBody);
  const plateF = new THREE.Mesh(chamferBox(8, 26, 125, 0.6), jawMat); plateF.position.set(-4, 8, 0); fixedJaw.add(plateF);
  fixedJaw.position.set(-30, jawY - 25, 0);
  g.add(fixedJaw);
  const movJaw = new THREE.Group();
  const mjBody = new THREE.Mesh(chamferBox(40, 50, 130, 3), paint); mjBody.position.set(20, 0, 0); movJaw.add(mjBody);
  const plateM = new THREE.Mesh(chamferBox(8, 26, 125, 0.6), jawMat); plateM.position.set(4, 8, 0); movJaw.add(plateM);
  const slide = new THREE.Mesh(chamferBox(150, 22, 46, 2), paint); slide.position.set(80, -30, 0); movJaw.add(slide);
  const nose = new THREE.Mesh(chamferBox(26, 44, 60, 3), paint); nose.position.set(150, -24, 0); movJaw.add(nose);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 120, 24), MAT.steelTurned()); screw.rotation.z = Math.PI / 2; screw.position.set(190, -24, 0); movJaw.add(screw);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 22, 32), MAT.steelBlack()); hub.rotation.z = Math.PI / 2; hub.position.set(176, -24, 0); movJaw.add(hub);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 190, 24), MAT.steelTurned()); bar.position.set(178, -24, 0); bar.rotation.x = Math.PI / 2; movJaw.add(bar);
  for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), MAT.steelTurned()); k.position.set(178, -24, s * 96); movJaw.add(k); }
  g.add(movJaw);
  if (prismJaws) {
    for (const [grp, sx] of [[fixedJaw, 1], [movJaw, -1]]) {
      const pj = new THREE.Mesh(chamferBox(6, 26, 125, 0.4), MAT.brass());
      pj.position.set(sx * 3 + (sx > 0 ? 0 : 0), 8, 0);
      grp.add(pj);
    }
  }
  g.userData.jawTopY = jawY + 8 + 13;
  g.userData.setOpening = (o) => { movJaw.position.set(-30 + o, jawY - 25, 0); g.userData.opening = o; };
  g.userData.setOpening(opening);
  return g;
}
