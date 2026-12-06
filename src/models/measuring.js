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

function beamScaleTexture(lenMm, beamL) {
  // fața riglei (16 mm înălțime): gradațiile pornesc de la muchia de jos, cifrele (în mm: 0, 10, 20 …) deasupra
  const pad = 20 * PX;
  const w = Math.min(8192, beamL * PX), h = 16 * PX;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  ctx.fillStyle = '#151515';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = `${PX * 3.1}px "Arial Narrow", Arial`;
  for (let mm = 0; mm <= lenMm; mm++) {
    const x = pad + mm * PX;
    const L = mm % 10 === 0 ? 4.6 : mm % 5 === 0 ? 3.4 : 2.4; // mm
    ctx.fillRect(x - 1.2, h - L * PX, 2.4, L * PX);
    if (mm % 10 === 0) ctx.fillText(String(mm), x, h - 5.6 * PX);
  }
  // inscripții pe capul fix
  ctx.font = `bold ${PX * 2.6}px Arial`; ctx.textAlign = 'center';
  ctx.fillText('INOX', pad - 11 * PX, h - 8.2 * PX);
  ctx.font = `${PX * 1.3}px Arial`;
  ctx.fillText('HARDENED', pad - 11 * PX, h - 5.8 * PX);
  return { tex: tex(c), w: w / PX, h: h / PX };
}

function vernierTexture(resolution) {
  // 0,05: 20 diviziuni pe 39 mm; 0,1: 10 diviziuni pe 19 mm
  const n = resolution === 0.05 ? 20 : 10;
  const span = resolution === 0.05 ? 39 : 19;
  const pad = 3 * PX;
  const w = (span + 14) * PX, h = 8 * PX;
  const c = canvas(w, h); const ctx = c.getContext('2d');
  steelBg(ctx, w, h);
  ctx.fillStyle = '#151515'; ctx.textAlign = 'center'; ctx.font = `${PX * 2.4}px "Arial Narrow", Arial`;
  for (let i = 0; i <= n; i++) {
    const x = pad + (i * span / n) * PX;
    const L = (i % (resolution === 0.05 ? 10 : 5) === 0) ? 3.4 : (resolution === 0.05 ? i % 2 === 0 : true) ? 2.6 : 1.9;
    ctx.fillRect(x - 1.2, 0, 2.4, L * PX);
    if (resolution === 0.05 && i % 2 === 0) ctx.fillText(String(i / 2), x, h - 1.4 * PX);
    if (resolution === 0.1 && i % 2 === 0) ctx.fillText(String(i), x, h - 1.4 * PX);
  }
  ctx.font = `${PX * 1.6}px Arial`; ctx.textAlign = 'left';
  ctx.fillText(resolution === 0.05 ? '0.05 mm' : '0.1 mm', pad + (span + 1.6) * PX, 2.6 * PX);
  return { tex: tex(c), w: w / PX, h: h / PX, padMm: 3 };
}

// Șubler de 150 mm, după modelul clasic (vezi fotografia de referință): cap fix lat, fălci de exterior
// lungi, trapezoidale, cu vârfurile călite (mai închise), cioc de interior subțiri deasupra riglei,
// cursor cu bară de ghidare sus și șurub moletat de blocare, plăcuța vernierului sub scala riglei
// și rola de deplasare jos, în dreapta. x = 0 este fața de măsurare a fălcii fixe.
export function caliper({ resolution = 0.05, opening = 0 } = {}) {
  const g = new THREE.Group();
  g.name = 'Șubler';
  const steel = MAT.steelSatin();
  const tipMat = new THREE.MeshPhysicalMaterial({ color: 0x75797d, metalness: 0.95, roughness: 0.26 });
  const lenMm = 150;
  const x0 = -24, beamL = lenMm + 24 + 30; // rigla: de la x = −24 până la 180 mm
  const T = 3.6; // grosimea riglei
  // rigla
  const beam = new THREE.Mesh(chamferBox(beamL, 16, T, 0.35), steel);
  beam.position.set(x0 + beamL / 2, 0, 0);
  g.add(beam);
  const bs = beamScaleTexture(lenMm, beamL);
  const faceMat = new THREE.MeshPhysicalMaterial({ map: bs.tex, metalness: 0.75, roughness: 0.34 });
  const beamFace = new THREE.Mesh(new THREE.PlaneGeometry(bs.w, 15.4), faceMat);
  beamFace.position.set(x0 + bs.w / 2 + 4, 0, T / 2 + 0.02);
  beamFace.material.map.offset.x = 0; // începutul texturii = x0 + 4 → zero la x = 0 (pad 20 mm − 4 − 24 = −8)
  // texturile încep cu 20 mm înainte de zero: le aliniem exact
  beamFace.position.x = -20 + bs.w / 2;
  g.add(beamFace);
  const capEnd = new THREE.Mesh(chamferBox(2, 16.2, T + 0.4, 0.3), steel); capEnd.position.set(x0 + beamL + 1, 0, 0); g.add(capEnd);

  // capul fix + falca de exterior (o singură piesă, mai groasă decât rigla)
  const head = new THREE.Shape();
  head.moveTo(x0, 8); head.lineTo(-4.5, 8); head.lineTo(-4.5, -8.4); head.lineTo(0, -8.4); head.lineTo(0, -42); // fața de măsurare (verticală)
  head.lineTo(-1.2, -47); head.lineTo(-6.2, -47); // vârful
  head.lineTo(-11, -16); head.quadraticCurveTo(-13.5, -11, -17, -9.5);
  head.lineTo(x0, -9.5); head.closePath();
  const hm = new THREE.Mesh(extrude(head, T + 1.4, 0.35, 16), steel); g.add(hm);
  const ft = new THREE.Shape(); ft.moveTo(0, -38); ft.lineTo(0, -42); ft.lineTo(-1.2, -47); ft.lineTo(-6.2, -47); ft.lineTo(-6.85, -42.8); ft.lineTo(-7.4, -38); ft.closePath();
  const ftm = new THREE.Mesh(extrude(ft, T + 1.5, 0.2, 4), tipMat); g.add(ftm);
  // ciocul fix de interior (sus): latura dreaptă dreaptă, stânga curbă, vârf îngust
  const up = new THREE.Shape();
  up.moveTo(-7.5, 8); up.lineTo(-0.2, 8); up.lineTo(-0.6, 24); up.lineTo(-2.4, 26); up.lineTo(-3.4, 25.5);
  up.quadraticCurveTo(-4.2, 14, -7.5, 8);
  g.add(new THREE.Mesh(extrude(up, 2.4, 0.2, 12), steel));

  // ---- cursorul
  const slider = new THREE.Group();
  const SL = 58; // lungimea cursorului
  // corpul din spate (înconjoară rigla)
  const back = new THREE.Mesh(chamferBox(SL, 26, 2.2, 0.4), steel); back.position.set(SL / 2, -1.5, -T / 2 - 1.15); slider.add(back);
  // bara de ghidare de sus (deasupra riglei)
  const gib = new THREE.Mesh(chamferBox(SL, 5.2, T + 3.4, 0.6), steel); gib.position.set(SL / 2, 10.6, 0); slider.add(gib);
  const gibTop = new THREE.Mesh(chamferBox(SL - 8, 1.2, T + 1.6, 0.3), MAT.steelGround()); gibTop.position.set(SL / 2 + 2, 13.8, 0); slider.add(gibTop);
  // corpul de jos, în care e prinsă plăcuța vernierului
  const lower = new THREE.Mesh(chamferBox(SL, 9.5, T + 3.4, 0.7), steel); lower.position.set(SL / 2, -12.6, 0); slider.add(lower);
  const vs = vernierTexture(resolution);
  const vplate = new THREE.Mesh(chamferBox(vs.w, 8.2, 0.9, 0.25), steel);
  vplate.position.set(vs.w / 2 - vs.padMm, -12.1, T / 2 + 1.7 + 0.45);
  slider.add(vplate);
  const vface = new THREE.Mesh(new THREE.PlaneGeometry(vs.w - 0.4, 7.8), new THREE.MeshPhysicalMaterial({ map: vs.tex, metalness: 0.75, roughness: 0.34 }));
  vface.position.set(vs.w / 2 - vs.padMm, -12.1, T / 2 + 1.7 + 0.92);
  slider.add(vface);
  // falca mobilă de exterior: latura stângă verticală (fața de măsurare), dreapta oblică, vârf călit
  const mj = new THREE.Shape();
  mj.moveTo(0, -17.3); mj.lineTo(15, -17.3); mj.lineTo(15, -19);
  mj.lineTo(6.2, -47); mj.lineTo(1.2, -47); mj.lineTo(0, -42); mj.closePath();
  slider.add(new THREE.Mesh(extrude(mj, T + 1.4, 0.35, 8), steel));
  const mt = new THREE.Shape(); mt.moveTo(0, -38); mt.lineTo(7.4, -38); mt.lineTo(6.2, -47); mt.lineTo(1.2, -47); mt.lineTo(0, -42); mt.closePath();
  slider.add(new THREE.Mesh(extrude(mt, T + 1.5, 0.2, 4), tipMat));
  // ciocul mobil de interior: latura dreaptă = fața de măsurare la interior (x = −0 față de cursor)
  const mu = new THREE.Shape();
  mu.moveTo(-1, 13.2); mu.lineTo(4, 13.2); mu.quadraticCurveTo(1.2, 17, 0.6, 25.5); mu.lineTo(-0.4, 26); mu.lineTo(-2.2, 24); mu.lineTo(-2.6, 13.2); mu.closePath();
  slider.add(new THREE.Mesh(extrude(mu, 2.4, 0.2, 12), steel));
  // șurubul de blocare moletat, pe bara de sus
  const lockBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 2, 20), MAT.steelGround()); lockBase.position.set(30, 15.2, 0); slider.add(lockBase);
  const lock = new THREE.Mesh(knurledCylinder(3.3, 5.5, { pitch: 0.8 }), MAT.steelTurned()); lock.position.set(30, 19, 0); slider.add(lock);
  const lockCap = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.6, 32), MAT.steelTurned()); lockCap.position.set(30, 22.05, 0); slider.add(lockCap);
  // rola de deplasare (disc moletat), jos în dreapta, în spatele plăcuței
  const roller = new THREE.Mesh(knurledCylinder(5, 3, { pitch: 0.7 }), MAT.steelTurned());
  roller.rotation.x = Math.PI / 2; roller.position.set(SL - 6, -18.5, -0.6); slider.add(roller);
  const rollerFace = new THREE.Mesh(new THREE.CircleGeometry(4.8, 40), MAT.steelGround()); rollerFace.position.set(SL - 6, -18.5, 0.92); slider.add(rollerFace);
  g.add(slider);
  // tija de adâncime (iese prin capătul riglei)
  const rod = new THREE.Mesh(chamferBox(1, 1.6, 1.4, 0.1), steel);
  rod.position.set(0, 0, -T / 2 + 0.6);
  g.add(rod);

  g.userData.resolution = resolution;
  g.userData.setOpening = (mm) => {
    slider.position.x = mm;
    rod.scale.x = Math.max(0.001, mm);
    rod.position.x = x0 + beamL + 2 + mm / 2;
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
