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
