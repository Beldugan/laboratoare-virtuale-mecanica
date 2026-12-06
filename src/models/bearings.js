import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';

export const bronze = () => new THREE.MeshPhysicalMaterial({ color: 0xb98a4e, metalness: 1, roughness: 0.32, clearcoat: 0.2 });
export const tube = (ro, ri, L, mat, seg = 64) => {
  const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 2, curveSegments: seg });
  g.translate(0, 0, -L / 2);
  return new THREE.Mesh(g, mat);
};
export function bolt(len) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 6, 6), MAT.steelBlack()); head.position.y = len; g.add(head);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, len, 20), MAT.steelBlack()); sh.position.y = len / 2; g.add(sh);
  return g;
}

// lagăr cu corp monobloc (bucșă de bronz presată)
export function solidHousing() {
  const g = new THREE.Group(); g.name = 'Lagăr cu corp monobloc';
  const D = 50;
  const foot = new THREE.Mesh(chamferBox(150, 18, 50, 2), MAT.castIronPainted(0x3b4a58)); foot.position.y = 9; g.add(foot);
  const bodyShape = new THREE.Shape(); bodyShape.moveTo(-45, 18); bodyShape.lineTo(45, 18); bodyShape.lineTo(42, 60); bodyShape.absarc(0, 60, 42, 0, Math.PI, false); bodyShape.lineTo(-45, 18);
  const hole = new THREE.Path(); hole.absarc(0, 60, D / 2, 0, Math.PI * 2, true); bodyShape.holes.push(hole);
  const bg = new THREE.ExtrudeGeometry(bodyShape, { depth: 44, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 48 }); bg.translate(0, 0, -22);
  g.add(new THREE.Mesh(bg, MAT.castIronPainted(0x3b4a58)));
  const bush = tube(D / 2, 17, 50, bronze()); bush.position.set(0, 60, 0); g.add(bush);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 10, 16), MAT.brass()); cup.position.set(0, 106, 0); g.add(cup);
  for (const x of [-58, 58]) { const b = bolt(24); b.position.set(x, 0, 0); g.add(b); }
  return g;
}
// lagăr secționat (corp + capac + cuzineți)
export function splitHousing() {
  const g = new THREE.Group(); g.name = 'Lagăr secționat (cu capac)';
  const foot = new THREE.Mesh(chamferBox(170, 20, 55, 2), MAT.castIronPainted(0x5b4636)); foot.position.y = 10; g.add(foot);
  const half = (up) => {
    const s = new THREE.Shape();
    if (!up) { s.moveTo(-60, 20); s.lineTo(60, 20); s.lineTo(60, 62); s.lineTo(30, 62); s.absarc(0, 62, 30, 0, Math.PI, true); s.lineTo(-60, 62); s.lineTo(-60, 20); }
    else { s.moveTo(-60, 63); s.lineTo(-30, 63); s.absarc(0, 63, 30, Math.PI, 0, true); s.lineTo(60, 63); s.lineTo(60, 78); s.absarc(0, 78, 60, 0, Math.PI, false); s.lineTo(-60, 63); }
    const ge = new THREE.ExtrudeGeometry(s, { depth: 50, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 2, curveSegments: 48 }); ge.translate(0, 0, -25);
    return new THREE.Mesh(ge, MAT.castIronPainted(0x5b4636));
  };
  g.add(half(false)); g.add(half(true));
  // cuzineții (două semibucșe) și inelul de separație
  const cz = tube(30, 22, 54, bronze()); cz.position.y = 62.5; g.add(cz);
  for (const x of [-45, 45]) { const b = bolt(98); b.position.set(x, 20, 0); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 7, 6), MAT.steelBlack()); n.position.set(x, 20 + 98 - 12, 0); }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 12, 16), MAT.brass()); cup.position.set(0, 144, 0); g.add(cup);
  return g;
}
