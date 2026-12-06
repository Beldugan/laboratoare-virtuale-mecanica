// Mijloace de măsurat cu scale reale: șublerul de 150 mm (vernier 0,05 sau 0,1 mm)
// și micrometrul de exterior (0–25 / 25–50 mm, precizie 0,01 mm).
// setOpening(mm) mișcă fizic cursorul / tamburul, iar scalele sunt texturi
// trasate la scară, deci citirea din 3D este cea reală.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { chamferBox, extrude, knurledCylinder, sharpLathe } from '../core/geo.js';

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }
function steelBg(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#dfe2e5'); g.addColorStop(0.5, '#c9cdd1'); g.addColorStop(1, '#d9dcdf');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < w; i += 3) { ctx.fillStyle = i % 2 ? '#fff' : '#000'; ctx.fillRect(i, 0, 1, h); }
  ctx.globalAlpha = 1;
}

// ---------------- ȘUBLER ----------------
const PX = 20; // pixeli pe mm în texturi

function beamScaleTexture(lenMm) {
  const pad = 20 * PX;
  const w = Math.min(8192, (lenMm + 20 + 15) * PX), h = 16 * PX / 2;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  ctx.fillStyle = '#111';
  ctx.textAlign = 'center';
  ctx.font = `bold ${PX * 3}px Arial`;
  for (let mm = 0; mm <= lenMm; mm++) {
    const x = pad + mm * PX;
    const L = mm % 10 === 0 ? 0.42 : mm % 5 === 0 ? 0.3 : 0.2;
    ctx.fillRect(x - 1.5, h * (1 - L), 3, h * L);
    if (mm % 10 === 0) ctx.fillText(String(mm / 10), x, h * 0.45);
  }
  ctx.font = `${PX * 1.6}px Arial`; ctx.textAlign = 'left';
  ctx.fillText('0,05 mm', pad - 18 * PX, h * 0.85);
  ctx.fillText('INOX  150 mm', pad + (lenMm - 40) * PX, h * 0.2);
  return { tex: tex(c), w: w / PX, h: h / PX, zeroOffsetMm: 20 };
}

function vernierTexture(resolution) {
  // 0,05: 20 diviziuni pe 39 mm; 0,1: 10 diviziuni pe 19 mm
  const n = resolution === 0.05 ? 20 : 10;
  const span = resolution === 0.05 ? 39 : 19;
  const pad = 3 * PX;
  const w = (span + 6) * PX, h = 8 * PX;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.font = `bold ${PX * 2.2}px Arial`;
  for (let i = 0; i <= n; i++) {
    const x = pad + (i * span / n) * PX;
    const major = resolution === 0.05 ? i % 2 === 0 : true;
    const L = (i % (resolution === 0.05 ? 10 : 5) === 0) ? 0.5 : major ? 0.38 : 0.26;
    ctx.fillRect(x - 1.5, 0, 3, h * L);
    if (resolution === 0.05 && i % 2 === 0) ctx.fillText(String(i / 2), x, h * 0.85);
    if (resolution === 0.1 && (i % 2 === 0)) ctx.fillText(String(i), x, h * 0.85);
  }
  return { tex: tex(c), w: w / PX, h: h / PX, padMm: 3 };
}

export function caliper({ resolution = 0.05, opening = 0 } = {}) {
  const g = new THREE.Group();
  g.name = 'Șubler';
  const steel = MAT.steelSatin();
  const lenMm = 150;
  const beamL = lenMm + 20 + 15;
  // rigla (corpul) cu scala principală
  const beam = new THREE.Mesh(chamferBox(beamL, 16, 3.5, 0.3), steel);
  beam.position.set(beamL / 2 - 20, 0, 0);
  g.add(beam);
  const bs = beamScaleTexture(lenMm);
  const beamFace = new THREE.Mesh(new THREE.PlaneGeometry(bs.w, 8), new THREE.MeshPhysicalMaterial({ map: bs.tex, metalness: 0.8, roughness: 0.3 }));
  beamFace.position.set(bs.w / 2 - 20, -4, 1.76);
  g.add(beamFace);
  // falca fixă (exterior) și ciocul fix (interior)
  const fixedJaw = new THREE.Shape();
  fixedJaw.moveTo(-20, -8); fixedJaw.lineTo(0, -8); fixedJaw.lineTo(0, -46); fixedJaw.lineTo(-3, -50);
  fixedJaw.lineTo(-8, -50); fixedJaw.quadraticCurveTo(-20, -30, -20, -8);
  const fj = new THREE.Mesh(extrude(fixedJaw, 3.5, 0.25, 12), steel);
  g.add(fj);
  const fixedUp = new THREE.Shape();
  fixedUp.moveTo(-9, 8); fixedUp.lineTo(0, 8); fixedUp.lineTo(0, 22); fixedUp.lineTo(-2, 24); fixedUp.quadraticCurveTo(-9, 16, -9, 8);
  const fu = new THREE.Mesh(extrude(fixedUp, 2.4, 0.2, 8), steel);
  g.add(fu);

  // cursorul
  const slider = new THREE.Group();
  // cursorul înconjoară rigla: placă în spate, punte sus, corp jos (scala riglei rămâne vizibilă)
  const back = new THREE.Mesh(chamferBox(62, 24, 2.2, 0.4), steel);
  back.position.set(31, -2, -3.0);
  slider.add(back);
  const topBridge = new THREE.Mesh(chamferBox(62, 3.2, 7.6, 0.5), steel);
  topBridge.position.set(31, 9.6, -0.4);
  slider.add(topBridge);
  const lower = new THREE.Mesh(chamferBox(62, 10, 7.6, 0.8), steel);
  lower.position.set(31, -13, -0.4);
  slider.add(lower);
  const vs = vernierTexture(resolution);
  // fereastra vernierului (sub scala riglei)
  const vplate = new THREE.Mesh(chamferBox(vs.w + 2, 9, 1, 0.2), steel);
  vplate.position.set(vs.w / 2 - vs.padMm, -12.2, 3.6);
  slider.add(vplate);
  const vface = new THREE.Mesh(new THREE.PlaneGeometry(vs.w, vs.h), new THREE.MeshPhysicalMaterial({ map: vs.tex, metalness: 0.8, roughness: 0.3 }));
  vface.position.set(vs.w / 2 - vs.padMm, -8 - vs.h / 2, 4.15);
  slider.add(vface);
  // falca mobilă
  const movJaw = new THREE.Shape();
  movJaw.moveTo(0, -18); movJaw.lineTo(22, -18); movJaw.quadraticCurveTo(14, -36, 3, -50);
  movJaw.lineTo(0.0, -46); movJaw.closePath();
  const mj = new THREE.Mesh(extrude(movJaw, 3.5, 0.25, 12), steel);
  slider.add(mj);
  const movUp = new THREE.Shape();
  movUp.moveTo(0, 8); movUp.lineTo(9, 8); movUp.quadraticCurveTo(9, 16, 2, 24); movUp.lineTo(0, 22); movUp.closePath();
  const mu = new THREE.Mesh(extrude(movUp, 2.4, 0.2, 8), steel);
  slider.add(mu);
  // rola de deplasare și șurubul de blocare
  const roller = new THREE.Mesh(knurledCylinder(4.2, 4, { pitch: 0.9 }), MAT.steelTurned());
  roller.rotation.x = Math.PI / 2; roller.position.set(50, -19, 0.5);
  slider.add(roller);
  const lock = new THREE.Mesh(knurledCylinder(3.4, 6, { pitch: 0.9 }), MAT.steelTurned());
  lock.position.set(40, 14, -0.4);
  slider.add(lock);
  g.add(slider);
  // tija de adâncime
  const rod = new THREE.Mesh(chamferBox(1, 1.6, 1.6, 0.1), steel);
  rod.position.set(0, 0, -2.2);
  g.add(rod);

  g.userData.resolution = resolution;
  g.userData.setOpening = (mm) => {
    slider.position.x = mm;
    rod.scale.x = Math.max(0.001, mm);
    rod.position.x = beamL - 20 + mm / 2;
    g.userData.opening = mm;
  };
  g.userData.setOpening(opening);
  return g;
}

// ---------------- MICROMETRU ----------------
function sleeveTexture(rangeStart) {
  const pxmm = 40;
  const w = 26 * pxmm + 80, h = 512;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  const y0 = h / 2;
  ctx.fillStyle = '#111';
  ctx.fillRect(0, y0 - 2, w, 4); // linia de referință
  ctx.font = 'bold 44px Arial'; ctx.textAlign = 'center';
  for (let i = 0; i <= 50; i++) {
    const x = 40 + i * pxmm / 2;
    if (i % 2 === 0) {
      const L = (i / 2) % 5 === 0 ? 70 : 50;
      ctx.fillRect(x - 2, y0 - L, 4, L);
      if ((i / 2) % 5 === 0) ctx.fillText(String(rangeStart + i / 2), x, y0 - 82);
    } else {
      ctx.fillRect(x - 2, y0, 4, 40);
    }
  }
  return { tex: tex(c), wMm: w / pxmm, pxmm };
}
function thimbleTexture() {
  const w = 2000, h = 400;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  ctx.fillStyle = '#111'; ctx.font = 'bold 30px Arial'; ctx.textAlign = 'left';
  for (let i = 0; i < 50; i++) {
    const y = (i / 50) * w;
    const L = i % 5 === 0 ? 70 : 42;
    // gradațiile pornesc de la marginea teșită (stânga texturii = muchia tamburului)
    // axa X a texturii = de-a lungul circumferinței; gradațiile pornesc din muchia teșită
    ctx.fillRect(y - 1.5, 0, 3, L);
    if (i % 5 === 0) { ctx.save(); ctx.translate(y, L + 14); ctx.rotate(Math.PI / 2); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(String(i), 0, 0); ctx.restore(); }
  }
  const t = tex(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function micrometer({ rangeStart = 0, opening = rangeStart + 12.5 } = {}) {
  const g = new THREE.Group();
  g.name = `Micrometru ${rangeStart}–${rangeStart + 25}`;
  const span = 25 + (rangeStart > 0 ? rangeStart : 0);
  const inner = span + 2;
  // cadrul în formă de C
  const s = new THREE.Shape();
  const cx = (inner - 2) / 2;
  const Rin = (inner + 2) / 2;
  const R = Rin + 12;
  s.moveTo(-14, 8);
  s.lineTo(-14, -22);
  s.absarc(cx, -22, R, Math.PI, 2 * Math.PI, false);
  s.lineTo(cx + R, 8);
  s.lineTo(inner, 8);
  s.lineTo(inner, -22);
  s.absarc(cx, -22, Rin, 0, Math.PI, true);
  s.lineTo(-2, 8);
  s.closePath();
  const frameMat = MAT.castIronPainted(0x7d868f);
  const frame = new THREE.Mesh(extrude(s, 9, 1.2, 48), frameMat);
  g.add(frame);
  // nicovala (fixă) și tija (mobilă)
  const anvil = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 6, 32), MAT.steelGround());
  anvil.rotation.z = Math.PI / 2; anvil.position.set(-1, 0, 0);
  g.add(anvil);
  const hubR = cx + R;
  const bush = new THREE.Mesh(sharpLathe([[6.5, 0], [6.5, hubR - inner + 6], [8, hubR - inner + 8]]), MAT.steelSatin());
  bush.rotation.z = -Math.PI / 2; bush.position.set(inner - 0.01, 0, 0);
  g.add(bush);
  const sleeveStart = hubR + 8;
  const st = sleeveTexture(rangeStart);
  const sleeveLen = 30;
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, sleeveLen, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: st.tex, metalness: 0.85, roughness: 0.28 }));
  st.tex.wrapS = THREE.ClampToEdgeWrapping;
  // orientăm textura: zona gradată pe fața din față (+z)
  st.tex.repeat.set(1, 1);
  sleeve.rotation.z = -Math.PI / 2;
  sleeve.position.set(sleeveStart + sleeveLen / 2, 0, 0);
  g.add(sleeve);
  // mapăm scala pe manta: generăm UV-uri proprii
  {
    const pos = sleeve.geometry.attributes.position, uv = sleeve.geometry.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), x = pos.getX(i), z = pos.getZ(i);
      const along = (y + sleeveLen / 2); // 0..30 mm, după rotire = de la cadru spre tambur
      const ang = Math.atan2(x, z); // 0 = față
      uv.setXY(i, (along * st.pxmm + 40 - 2 * st.pxmm) / (st.wMm * st.pxmm), 0.5 - ang / (Math.PI * 0.9));
    }
    uv.needsUpdate = true;
  }
  const zeroX = sleeveStart + 2; // gradația 0 a manșonului
  // tamburul gradat + clichetul
  const thimble = new THREE.Group();
  const tt = thimbleTexture();
  const bevel = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.6, 8, 96, 1, true), new THREE.MeshPhysicalMaterial({ map: tt, metalness: 0.85, roughness: 0.28 }));
  bevel.rotation.z = Math.PI / 2;
  bevel.position.x = 4;
  thimble.add(bevel);
  // UV implicite ale cilindrului: u = în jurul axei (0 = față), v = de-a lungul axei
  const tbody = new THREE.Mesh(sharpLathe([[9.6, 0], [9.6, 22], [10.2, 23], [10.2, 34]]), MAT.steelSatin());
  tbody.rotation.z = -Math.PI / 2; tbody.position.x = 8;
  thimble.add(tbody);
  const knurl = new THREE.Mesh(knurledCylinder(10.4, 10, { pitch: 1 }), MAT.steelTurned());
  knurl.rotation.z = Math.PI / 2; knurl.position.x = 8 + 28;
  thimble.add(knurl);
  const ratchet = new THREE.Mesh(sharpLathe([[0, 0], [6, 0], [6.5, 1], [6.5, 14], [5.5, 16], [0, 16]]), MAT.steelTurned());
  ratchet.rotation.z = -Math.PI / 2; ratchet.position.x = 8 + 34;
  thimble.add(ratchet);
  g.add(thimble);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1, 32), MAT.steelGround());
  spindle.rotation.z = Math.PI / 2;
  g.add(spindle);
  const lockLever = new THREE.Mesh(chamferBox(4, 12, 4, 0.5), MAT.steelBlack());
  lockLever.position.set(hubR - 4, 12, 0);
  g.add(lockLever);

  g.userData.range = [rangeStart, rangeStart + 25];
  g.userData.setOpening = (mm) => {
    const rel = mm - rangeStart; // 0..25
    const xs = mm; // fața tijei (nicovala are fața la x = 0)
    spindle.position.x = (xs + inner) / 2; spindle.scale.y = Math.max(0.001, inner - xs);
    thimble.position.x = zeroX + rel;
    // un pas = 0,5 mm = o rotație completă a tamburului
    thimble.rotation.x = ((rel % 0.5) / 0.5) * Math.PI * 2;
    g.userData.opening = mm;
  };
  g.userData.setOpening(opening);
  return g;
}
