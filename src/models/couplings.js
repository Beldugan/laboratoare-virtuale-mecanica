// Cuplaje din colecția laboratorului, la dimensiuni realiste (arbori Ø20–30):
// cu flanșe, elastic cu bolțuri, elastic cu stea, dințat, cardanic, Oldham.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { sharpLathe, extrude, chamferBox } from '../core/geo.js';

const ax = (m) => { m.rotation.z = -Math.PI / 2; return m; };
function hub(r, len, bore = 10) {
  const m = new THREE.Mesh(sharpLathe([[bore, 0], [r, 0], [r, len], [bore, len], [bore, 0]], 72), MAT.steelTurned());
  return ax(m);
}
function shaftStub(d, len, x) {
  const m = ax(new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, len, 48), MAT.steelGround()));
  m.position.x = x; return m;
}

export function flangeCoupling() {
  const g = new THREE.Group(); g.name = 'Cuplaj cu flanșe';
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    const fl = ax(new THREE.Mesh(sharpLathe([[12, 0], [55, 0], [55, 16], [25, 16], [25, 50], [12, 50]], 72), MAT.castIronPainted(0x56606b)));
    p.add(fl);
    p.scale.x = s; p.position.x = s * 1;
    g.add(p);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = ax(new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 42, 16), MAT.steelBlack())); b.position.set(0, Math.cos(a) * 42, Math.sin(a) * 42); g.add(b);
    for (const s of [-1, 1]) { const n = ax(new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 6, 6), MAT.steelBlack())); n.position.set(s * 20, Math.cos(a) * 42, Math.sin(a) * 42); g.add(n); }
  }
  g.add(shaftStub(24, 80, -80), shaftStub(24, 80, 80));
  return g;
}

export function pinCoupling() {
  const g = new THREE.Group(); g.name = 'Cuplaj elastic cu bolțuri';
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.add(ax(new THREE.Mesh(sharpLathe([[12, 0], [60, 0], [60, 18], [24, 18], [24, 48], [12, 48]], 72), MAT.castIronPainted(0x3d5a48))));
    p.scale.x = s; p.position.x = s * 3;
    g.add(p);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, y = Math.cos(a) * 44, z = Math.sin(a) * 44;
    const pin = ax(new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 40, 16), MAT.steelTurned())); pin.position.set(-4, y, z); g.add(pin);
    for (let k = 0; k < 3; k++) { const bush = ax(new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 5, 20), MAT.rubber(0x161616))); bush.position.set(6 + k * 5.4, y, z); g.add(bush); }
    const nut = ax(new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 6, 6), MAT.steelBlack())); nut.position.set(-24, y, z); g.add(nut);
  }
  g.add(shaftStub(24, 80, -82), shaftStub(24, 80, 82));
  return g;
}

export function jawCoupling() {
  const g = new THREE.Group(); g.name = 'Cuplaj elastic cu stea';
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.38 });
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.add(ax(new THREE.Mesh(sharpLathe([[10, 0], [33, 0], [33, 26], [10, 26]], 64), alu)));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (s > 0 ? Math.PI / 3 : 0);
      const claw = new THREE.Mesh(new THREE.CylinderGeometry(33, 33, 16, 24, 1, false, a - 0.42, 0.84), alu);
      claw.rotation.z = -Math.PI / 2; claw.position.x = 26 + 8;
      p.add(claw);
    }
    p.scale.x = s; p.position.x = s * 2;
    g.add(p);
  }
  const spider = new THREE.Group();
  const ring = ax(new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 16, 32), MAT.plastic(0xd9302c, 0.6))); spider.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const arm = new THREE.Mesh(chamferBox(16, 7, 18, 1.5), MAT.plastic(0xd9302c, 0.6));
    arm.position.set(0, Math.cos(a) * 24, Math.sin(a) * 24); arm.rotation.x = -a;
    spider.add(arm);
  }
  g.add(spider);
  g.add(shaftStub(20, 70, -64), shaftStub(20, 70, 64));
  return g;
}

export function gearCoupling() {
  const g = new THREE.Group(); g.name = 'Cuplaj dințat';
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.add(ax(new THREE.Mesh(sharpLathe([[12, 0], [30, 0], [30, 30], [12, 30]], 64), MAT.steelTurned())));
    const sh = new THREE.Shape();
    const z = 30, rp = 36;
    for (let i = 0; i < z; i++) {
      const a = (i / z) * Math.PI * 2, st = (Math.PI * 2) / z;
      [[rp - 2.5, a - st * 0.3], [rp + 2, a - st * 0.15], [rp + 2, a + st * 0.15], [rp - 2.5, a + st * 0.3]].forEach(([r, t], k) => { const X = r * Math.cos(t), Y = r * Math.sin(t); if (!i && !k) sh.moveTo(X, Y); else sh.lineTo(X, Y); });
    }
    const teeth = new THREE.Mesh(extrude(sh, 16, 0.3, 2), MAT.steelGround()); teeth.rotation.y = Math.PI / 2; teeth.position.x = 22; p.add(teeth);
    p.scale.x = s; p.position.x = s * 2;
    g.add(p);
  }
  // manșonul cu dantură interioară (secționat pe jumătate ca să se vadă danturile)
  const sleeve = ax(new THREE.Mesh(new THREE.CylinderGeometry(52, 52, 70, 72, 1, true, 0, Math.PI * 1.3), MAT.castIronPainted(0x5b6470)));
  sleeve.material.side = THREE.DoubleSide; g.add(sleeve);
  g.add(shaftStub(24, 70, -70), shaftStub(24, 70, 70));
  return g;
}

export function cardanJoint() {
  const g = new THREE.Group(); g.name = 'Cuplaj cardanic';
  const yoke = (s) => {
    const p = new THREE.Group();
    p.add(ax(new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 30, 40), MAT.steelBlack())));
    for (const k of [-1, 1]) { const ear = new THREE.Mesh(chamferBox(34, 12, 22, 3), MAT.steelBlack()); ear.position.set(30, k * 22, 0); p.add(ear); }
    p.position.x = -15;
    const w = new THREE.Group(); w.add(p); w.scale.x = s; if (s > 0) w.rotation.x = Math.PI / 2;
    return w;
  };
  g.add(yoke(-1), yoke(1));
  const cross = new THREE.Group();
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 52, 20), MAT.steelGround()); cross.add(c1);
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 52, 20), MAT.steelGround()); c2.rotation.x = Math.PI / 2; cross.add(c2);
  for (const v of [[0, 24, 0], [0, -24, 0], [0, 0, 24], [0, 0, -24]]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 8, 20), MAT.steelTurned()); cup.position.set(...v); if (v[2]) cup.rotation.x = Math.PI / 2; cross.add(cup); }
  g.add(cross);
  g.add(shaftStub(24, 70, -60), shaftStub(24, 70, 60));
  return g;
}

export function oldhamCoupling() {
  const g = new THREE.Group(); g.name = 'Cuplaj cu disc intermediar (Oldham)';
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.add(ax(new THREE.Mesh(sharpLathe([[10, 0], [34, 0], [34, 24], [10, 24]], 64), MAT.steelTurned())));
    const tongue = new THREE.Mesh(chamferBox(8, 66, 12, 1), MAT.steelTurned()); tongue.position.x = 28; if (s > 0) tongue.rotation.x = Math.PI / 2; p.add(tongue);
    p.scale.x = s; p.position.x = s * 6;
    g.add(p);
  }
  const disc = ax(new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 12, 64), MAT.plastic(0x1a1a1a, 0.5)));
  g.add(disc);
  g.add(shaftStub(20, 70, -62), shaftStub(20, 70, 62));
  return g;
}
