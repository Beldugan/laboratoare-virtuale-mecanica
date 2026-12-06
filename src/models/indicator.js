// Comparatorul cu cadran (0,01 mm, cursa 10 mm) și suportul magnetic articulat.
// setValue(mm) rotește acul mare (1 rotație = 1 mm) și acul mic (contorul de rotații).
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { sharpLathe, knurledCylinder, chamferBox } from '../core/geo.js';

function dialTexture() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#f7f6f1'; x.beginPath(); x.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); x.fill();
  x.translate(S / 2, S / 2);
  x.fillStyle = '#111';
  for (let i = 0; i < 100; i++) {
    const a = (i / 100) * Math.PI * 2;
    const L = i % 10 === 0 ? 70 : i % 5 === 0 ? 52 : 34;
    x.save(); x.rotate(a); x.fillRect(-2.2, -S / 2 + 28, 4.4, L); x.restore();
  }
  x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < 100; i += 10) {
    const a = (i / 100) * Math.PI * 2;
    const r = S / 2 - 150;
    const lbl = i <= 50 ? i : 100 - i;
    x.fillText(String(lbl), Math.sin(a) * r, -Math.cos(a) * r);
  }
  // contorul de rotații (cadranul mic)
  x.strokeStyle = '#111'; x.lineWidth = 4; x.beginPath(); x.arc(0, 150, 95, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; x.save(); x.translate(0, 150); x.rotate(a); x.fillRect(-2, -92, 4, 22); x.restore(); }
  x.font = 'bold 30px Arial';
  for (let i = 0; i < 10; i += 2) { const a = (i / 10) * Math.PI * 2; x.fillText(String(i), Math.sin(a) * 52, 150 - Math.cos(a) * 52); }
  x.font = 'bold 40px Arial'; x.fillText('0,01 mm', 0, -170); x.font = '28px Arial'; x.fillText('0 – 10 mm', 0, -125);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function dialIndicator() {
  const g = new THREE.Group(); g.name = 'Comparator cu cadran 0,01 mm';
  const R = 29;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 18, 72), MAT.steelSatin());
  body.rotation.x = Math.PI / 2; g.add(body);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(R - 1, 2.6, 16, 72), MAT.steelGround());
  bezel.position.z = 9; g.add(bezel);
  const face = new THREE.Mesh(new THREE.CircleGeometry(R - 3, 72), new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.6 }));
  face.position.z = 9.05; g.add(face);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(R - 2, 72), new THREE.MeshPhysicalMaterial({ transmission: 0.95, roughness: 0.02, thickness: 1, transparent: true, opacity: 0.25 }));
  glass.position.z = 11; g.add(glass);
  // acele
  const needle = new THREE.Group();
  const nm = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
  const nb = new THREE.Mesh(new THREE.BoxGeometry(1.1, R - 6, 0.4), nm); nb.position.y = (R - 6) / 2 - 4; needle.add(nb);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.8, 24), MAT.steelBlack()); hub.rotation.x = Math.PI / 2; needle.add(hub);
  needle.position.z = 9.6; g.add(needle);
  const small = new THREE.Group();
  const sb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 0.3), new THREE.MeshStandardMaterial({ color: 0xb00000 })); sb.position.y = 2.6; small.add(sb);
  small.position.set(0, -(150 / 512) * (R - 3), 9.4); g.add(small);
  // tija, bucșa de prindere și palpatorul
  const stem = new THREE.Mesh(sharpLathe([[4, 0], [4, 14], [3, 15]]), MAT.steelGround());
  stem.rotation.z = Math.PI; stem.position.y = -R + 1; g.add(stem);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 22, 24), MAT.steelGround());
  spindle.position.y = -R - 20; g.add(spindle);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 16), MAT.steelBlack());
  tip.position.y = -R - 31.5; g.add(tip);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 6, 20), MAT.steelSatin());
  cap.position.y = R + 3; g.add(cap);
  const lug = new THREE.Mesh(chamferBox(10, 14, 6, 1), MAT.steelSatin()); lug.position.set(0, 0, -11); g.add(lug);
  g.userData.tipOffset = R + 33;
  g.userData.setValue = (mm) => {
    needle.rotation.z = -mm * Math.PI * 2;
    small.rotation.z = -(mm / 10) * Math.PI * 2;
    spindle.position.y = -R - 20 + Math.max(-3, Math.min(5, -mm + 0.5));
    tip.position.y = spindle.position.y - 11.5;
  };
  g.userData.setValue(0.5);
  return g;
}

// suport magnetic cu brațe articulate; comparatorul se prinde la capătul brațului
export function magneticStand() {
  const g = new THREE.Group(); g.name = 'Suport magnetic';
  const base = new THREE.Mesh(chamferBox(60, 50, 50, 3), MAT.castIronPainted(0x2a2d31));
  base.position.y = 25; g.add(base);
  const plates = new THREE.Mesh(chamferBox(61, 8, 51, 1), MAT.steelGround()); plates.position.y = 4; g.add(plates);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 10, 24), MAT.plastic(0xb22222)); knob.rotation.z = Math.PI / 2; knob.position.set(34, 30, 0); g.add(knob);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 170, 24), MAT.steelGround()); post.position.y = 50 + 85; g.add(post);
  const clamp1 = new THREE.Mesh(chamferBox(18, 18, 18, 2), MAT.steelSatin()); clamp1.position.y = 190; g.add(clamp1);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 130, 20), MAT.steelGround()); arm.rotation.z = Math.PI / 2; arm.position.set(60, 190, 0); g.add(arm);
  const k1 = new THREE.Mesh(knurledCylinder(7, 8, { pitch: 1 }), MAT.steelTurned()); k1.position.set(0, 190, 12); k1.rotation.x = Math.PI / 2; g.add(k1);
  g.userData.armEnd = new THREE.Vector3(125, 190, 0);
  return g;
}
