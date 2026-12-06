// Așezarea instrumentelor de măsură pe piese (folosită în mai multe laboratoare).
import * as THREE from 'three';
import * as MS from '../models/measuring.js';

export function makeCaliper(stage, home = [0, 2, 200]) {
  const cal = MS.caliper({ resolution: 0.05, opening: 50 });
  const holder = new THREE.Group(); holder.add(cal); holder.name = 'Șubler';
  cal.rotation.x = -Math.PI / 2;
  holder.position.set(...home);
  stage.add(holder);
  holder.userData.home = new THREE.Vector3(...home);
  return { cal, holder };
}

// șubler culcat (scala în sus), cu fălcile pe capetele unei piese așezate de-a lungul axei X:
// piesa începe la x0, are lungimea L, mijlocul grosimii la yMid, latura din spate la zBack
export function caliperOnLength(stage, C, { x0, L, yMid, zBack }) {
  C.holder.rotation.set(0, 0, 0);
  C.cal.rotation.set(-Math.PI / 2, 0, 0);
  C.holder.position.set(x0, yMid, zBack - 16);
  C.cal.userData.setOpening(L);
  const zs = zBack - 16 + 10;
  stage.view([x0 + L + 8, yMid + 75, zs + 30], [x0 + L + 8, yMid, zs]);
}

export function caliperHome(C) {
  C.holder.position.copy(C.holder.userData.home);
  C.holder.rotation.set(0, 0, 0);
  C.cal.rotation.set(-Math.PI / 2, 0, 0);
}
