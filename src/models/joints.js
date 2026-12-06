// Îmbinări nedemontabile: nituri (cap semirotund), cordoane de sudură cap la cap cu defecte, fâșii lipite
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { chamferBox } from '../core/geo.js';

const V = (x, y) => new THREE.Vector2(x, y);

// capul semirotund al unui nit (calotă): D = 1,75 d, h = 0,6 d; „def” modifică forma
export function rivetHead(d, { def = 'ok', mat = null } = {}) {
  const g = new THREE.Group();
  const D = 1.75 * d, H = 0.6 * d;
  const k = def === 'mic' ? 0.72 : 1;
  const hk = def === 'mic' ? 0.55 : def === 'turtit' ? 0.45 : 1;
  const R = D / 2 * k, Hh = H * hk, N = 24;
  const pts = [];
  for (let i = 0; i <= N; i++) { const a = Math.PI / 2 - (i / N) * Math.PI / 2; pts.push(V(Math.max(0.001, Math.cos(a) * R), Math.sin(a) * Hh)); }
  pts[0] = V(0, Hh);
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat || MAT.steelTurned()); m.material.side = THREE.DoubleSide;
  g.add(m);
  if (def === 'excentric') m.position.x = d * 0.32;
  if (def === 'crapat') {
    const c = new THREE.Mesh(new THREE.BoxGeometry(D * 0.75, 0.25, 0.35), MAT.steelBlack());
    c.position.y = H * 0.82; c.rotation.y = 0.5; c.rotation.z = 0.12; g.add(c);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(D * 0.35, 0.22, 0.3), MAT.steelBlack());
    c2.position.set(D * 0.18, H * 0.6, D * 0.12); c2.rotation.y = -0.8; c2.rotation.z = -0.4; g.add(c2);
  }
  if (def === 'mic') { const tija = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, H * 0.3, 24), MAT.steelTurned()); tija.position.y = 0.1; g.add(tija); }
  return g;
}

// două platbande suprapuse cu un rând de nituri; defects[i] ∈ ok | excentric | mic | crapat | joc
export function rivetedLap({ n = 5, d = 4, s = 3, defects = [] } = {}) {
  const g = new THREE.Group(); g.name = 'Îmbinare nituită prin suprapunere';
  const L = 40 + (n - 1) * 3 * d * 2;
  const w = 40;
  const p1 = new THREE.Mesh(chamferBox(L, s, w, 0.4), MAT.millScaleSteel()); p1.position.set(0, s / 2, -w / 2 + 12); g.add(p1);
  const p2 = new THREE.Mesh(chamferBox(L, s, w, 0.4), MAT.millScaleSteel());
  const gapAll = defects.includes('joc') ? 0.9 : 0;
  p2.position.set(0, s + s / 2 + gapAll, w / 2 - 12); g.add(p2);
  const pitch = 3 * d * 2;
  const xs = Array.from({ length: n }, (_, i) => -((n - 1) * pitch) / 2 + i * pitch);
  g.userData.xs = xs; g.userData.top = 2 * s + gapAll;
  xs.forEach((x, i) => {
    const def = defects[i] || 'ok';
    const head = rivetHead(d, { def: def === 'joc' ? 'ok' : def });
    head.position.set(x, 2 * s + gapAll, 0); g.add(head);
    const under = rivetHead(d); under.rotation.x = Math.PI; under.position.set(x, 0, 0); g.add(under);
    if (def === 'joc') { // tablele nu sunt strânse local: pană de lumină vizibilă
      const shim = new THREE.Mesh(new THREE.BoxGeometry(pitch * 0.9, 0.05, 1), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }));
      shim.position.set(x, s + 0.45, 12 - w / 2 + w - 12 - 0.2); g.add(shim);
    }
  });
  return g;
}

// cordon de sudură cap la cap, cu solzi; zonele pot avea defecte: pori | fisura | crestatura | stropi | neuniform
export function buttWeld({ L = 200, s = 6, zones = [] } = {}) {
  const g = new THREE.Group(); g.name = 'Îmbinare sudată cap la cap';
  const w = 70, gap = 1.5;
  for (const sd of [-1, 1]) { const p = new THREE.Mesh(chamferBox(L, s, w, 0.5), MAT.millScaleSteel()); p.position.set(0, s / 2, sd * (w / 2 + gap / 2)); g.add(p); }
  // zona influențată termic (nuanțe de revenire)
  const hc = document.createElement('canvas'); hc.width = 4; hc.height = 256; const hx = hc.getContext('2d');
  const gr = hx.createLinearGradient(0, 0, 0, 256);
  [[0, 'rgba(60,62,66,0)'], [0.18, 'rgba(150,120,70,0.55)'], [0.32, 'rgba(70,75,110,0.7)'], [0.42, 'rgba(45,45,52,0.85)'], [0.5, 'rgba(40,40,44,0.9)'], [0.58, 'rgba(45,45,52,0.85)'], [0.68, 'rgba(70,75,110,0.7)'], [0.82, 'rgba(150,120,70,0.55)'], [1, 'rgba(60,62,66,0)']].forEach(([o, c]) => gr.addColorStop(o, c));
  hx.fillStyle = gr; hx.fillRect(0, 0, 4, 256);
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const haz = new THREE.Mesh(new THREE.PlaneGeometry(L, 30), new THREE.MeshStandardMaterial({ map: ht, transparent: true, metalness: 0.6, roughness: 0.5, depthWrite: false }));
  haz.rotation.x = -Math.PI / 2; haz.position.y = s + 0.02; g.add(haz);
  const nz = zones.length || 4; const zl = L / nz;
  const bead = new THREE.Group(); g.add(bead);
  const beadMat = new THREE.MeshPhysicalMaterial({ color: 0x8b8f93, metalness: 0.85, roughness: 0.42 });
  zones.forEach((z, i) => {
    const x0 = -L / 2 + i * zl;
    const segs = 80, rad = 24;
    const geo = new THREE.CylinderGeometry(1, 1, zl, rad, segs, true, 0, Math.PI);
    const pos = geo.attributes.position;
    const bw = 5, bh = 1.6;
    for (let k = 0; k < pos.count; k++) {
      let y = pos.getY(k); // de-a lungul cordonului
      const x = pos.getX(k), zz = pos.getZ(k);
      const along = y + zl / 2;
      let ripple = 0.12 * Math.cos(along * 2.2);
      let wid = bw, hh = bh;
      if (z === 'neuniform') { wid = bw * (1 + 0.45 * Math.sin(along * 0.35)); hh = bh * (1 + 0.6 * Math.sin(along * 0.27 + 1)); ripple *= 2.5; }
      pos.setXYZ(k, x * hh * (1 + ripple), y, zz * wid * (1 + ripple * 0.3));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, beadMat); m.material.side = THREE.DoubleSide;
    m.rotation.z = Math.PI / 2; // axa cordonului de-a lungul lui x, cupola în sus
    const holder = new THREE.Group(); holder.add(m); holder.position.set(x0 + zl / 2, s, 0);
    bead.add(holder);
    const dark = MAT.steelBlack();
    if (z === 'pori') for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.35 + Math.random() * 0.35, 12), dark); p.rotation.x = -Math.PI / 2; p.position.set(x0 + 4 + Math.random() * (zl - 8), s + 1.62, (Math.random() - 0.5) * 3); g.add(p); }
    if (z === 'fisura') { const c = new THREE.Mesh(new THREE.BoxGeometry(zl * 0.7, 0.12, 0.35), dark); c.position.set(x0 + zl / 2, s + 1.62, 0.2); c.rotation.y = 0.05; g.add(c); }
    if (z === 'crestatura') for (const sd of [-1, 1]) { const u = new THREE.Mesh(new THREE.BoxGeometry(zl * 0.85, 0.06, 0.9), dark); u.position.set(x0 + zl / 2, s + 0.04, sd * 5.4); g.add(u); }
    if (z === 'stropi') for (let k = 0; k < 26; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.3 + Math.random() * 0.5, 10, 8), beadMat); b.position.set(x0 + Math.random() * zl, s + 0.15, (Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * 16)); g.add(b); }
  });
  g.userData.zl = zl; g.userData.L = L;
  return g;
}

// letcon electric (ciocan de lipit) cu vârf de cupru, tub de oțel și mâner de lemn; axa în lungul lui x
export function solderingIron() {
  const g = new THREE.Group(); g.name = 'Letcon electric 100 W';
  const copper = new THREE.MeshPhysicalMaterial({ color: 0xb66a3c, metalness: 1, roughness: 0.35 });
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(3, 4.2, 40, 24), copper); tip.rotation.z = Math.PI / 2; tip.position.x = 20; g.add(tip);
  const wedge = new THREE.Mesh(new THREE.ConeGeometry(3, 12, 4), new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.25 })); wedge.rotation.z = -Math.PI / 2; wedge.position.x = 46; wedge.scale.z = 0.45; g.add(wedge);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 90, 24), MAT.steelBlued()); tube.rotation.z = Math.PI / 2; tube.position.x = -45; g.add(tube);
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.6, 6, 24), MAT.steelBlack()); r.rotation.y = Math.PI / 2; r.position.x = -10 - i * 12; g.add(r); }
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(14, 8, 10, 32), MAT.steelSatin()); guard.rotation.z = Math.PI / 2; guard.position.x = -95; g.add(guard);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(11, 13, 110, 32), MAT.varnishedWood()); handle.rotation.z = Math.PI / 2; handle.position.x = -155; g.add(handle);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-210, 0, 0), new THREE.Vector3(-250, -4, 10), new THREE.Vector3(-300, -8, 40), new THREE.Vector3(-360, -8, 50)]), 40, 3.2, 10), MAT.rubber(0x202020)); g.add(cable);
  return g;
}

// fâșii de tablă zincată lipite prin suprapunere; stare: ok | rece | lipsa | exces
export function solderedStrips(stare = 'ok', { L = 90, w = 25, s = 0.8, ov = 12 } = {}) {
  const g = new THREE.Group(); g.name = 'Fâșii lipite';
  const zinc = new THREE.MeshPhysicalMaterial({ color: 0xb9c0c6, metalness: 1, roughness: 0.38 });
  const a = new THREE.Mesh(chamferBox(L, s, w, 0.1), zinc); a.position.set(-L / 2 + ov / 2, s / 2, 0); g.add(a);
  const b = new THREE.Mesh(chamferBox(L, s, w, 0.1), zinc); b.position.set(L / 2 - ov / 2, s * 1.5 + 0.1, 0); g.add(b);
  const shiny = new THREE.MeshPhysicalMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.12 });
  const dull = new THREE.MeshPhysicalMaterial({ color: 0x9a9da0, metalness: 0.7, roughness: 0.75 });
  const x = -ov / 2; // muchia fâșiei de sus
  const segs = stare === 'lipsa' ? [[-w / 2, -w / 6], [w / 8, w / 2]] : [[-w / 2, w / 2]];
  segs.forEach(([z0, z1]) => {
    const len = z1 - z0;
    const fillet = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, len, 16, 1, false, 0, Math.PI / 2), stare === 'rece' ? dull : shiny);
    fillet.rotation.x = Math.PI / 2; const fg = new THREE.Group(); fg.add(fillet); fg.rotation.z = Math.PI; fg.position.set(x, s, (z0 + z1) / 2); g.add(fg);
    if (stare === 'rece') for (let i = 0; i < 18; i++) { const gr = new THREE.Mesh(new THREE.SphereGeometry(0.35 + Math.random() * 0.3, 8, 6), dull); gr.position.set(x - 0.6 - Math.random() * 0.8, s + 0.4, z0 + Math.random() * len); g.add(gr); }
  });
  if (stare === 'exces') for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(1.6 + Math.random(), 16, 12), shiny); d.scale.y = 0.55; d.position.set(x - 2 - Math.random() * 6, s + 0.6, -w / 2 + 3 + i * (w - 6) / 3); g.add(d); }
  if (stare === 'ok' || stare === 'exces') { const tin = new THREE.Mesh(new THREE.PlaneGeometry(ov + 6, w), new THREE.MeshPhysicalMaterial({ color: 0xcfd3d6, metalness: 1, roughness: 0.18, transparent: true, opacity: 0.55 })); tin.rotation.x = -Math.PI / 2; tin.position.set(x - 3, s + 0.02, 0); g.add(tin); }
  return g;
}

export function solderCoil() {
  const g = new THREE.Group(); g.name = 'Aliaj de lipit (fludor)';
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 30, 32), MAT.plastic(0x2e5aa8, 0.4)); g.add(spool);
  const wire = new THREE.Mesh(new THREE.TorusGeometry(20, 1.2, 8, 48), new THREE.MeshPhysicalMaterial({ color: 0xd0d3d6, metalness: 1, roughness: 0.25 }));
  for (let i = 0; i < 8; i++) { const w = wire.clone(); w.rotation.x = Math.PI / 2; w.position.y = -12 + i * 3.3; g.add(w); }
  for (const y of [-16, 16]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 2, 40), MAT.plastic(0x2e5aa8, 0.4)); f.position.y = y; g.add(f); }
  g.position.y = 17;
  const w = new THREE.Group(); w.add(g); w.name = g.name; return w;
}
