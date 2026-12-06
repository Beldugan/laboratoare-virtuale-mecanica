// Mașini-unelte de atelier: mașina de găurit de banc, polizorul de banc, burghie elicoidale
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import { chamferBox, knurledCylinder } from '../core/geo.js';

const paint = (hex) => new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0.2, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 });

function plateTex(lines, { w = 512, h = 256, bg = '#d8d2c0', fg = '#151515', title = '' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
  x.fillStyle = fg; x.textAlign = 'center';
  let y = 46;
  if (title) { x.font = 'bold 34px Arial'; x.fillText(title, w / 2, y); y += 48; }
  x.font = 'bold 30px Arial';
  for (const l of lines) { x.fillText(l, w / 2, y); y += 40; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export { plateTex };

// burghiu elicoidal: coadă cilindrică + parte activă cu două canale elicoidale și vârf la 118°
export function twistDrill(d, L = null, { label = true, pointAngle = 118, tipOffset = 0 } = {}) {
  const g = new THREE.Group(); g.name = `Burghiu Ø${String(d).replace('.', ',')}`;
  L = L || Math.round(40 + d * 9);
  const lw = L * 0.55, ls = L - lw;
  const r = d / 2;
  // secțiunea: cerc cu două canale (lobi)
  const sec = new THREE.Shape();
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const flute = Math.pow(Math.max(0, Math.cos(2 * (a - 0.6))), 3) * 0.42;
    const rr = r * (1 - flute);
    const p = [Math.cos(a) * rr, Math.sin(a) * rr];
    if (i === 0) sec.moveTo(...p); else sec.lineTo(...p);
  }
  const geo = new THREE.ExtrudeGeometry(sec, { depth: lw, steps: 80, bevelEnabled: false, curveSegments: 4 });
  const pos = geo.attributes.position; const pitch = Math.PI * d / Math.tan(30 * Math.PI / 180);
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i), x = pos.getX(i), y = pos.getY(i);
    const a = (z / pitch) * Math.PI * 2;
    pos.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a));
  }
  geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, MAT.steelBlued()); body.rotation.x = -Math.PI / 2; body.position.y = 0; g.add(body);
  // vârful conic 118°
  const tipH = r / Math.tan((pointAngle / 2) * Math.PI / 180);
  const cg = new THREE.ConeGeometry(r * 0.98, tipH, 48, 4);
  if (tipOffset) { const pp = cg.attributes.position; for (let i = 0; i < pp.count; i++) { const k = (pp.getY(i) + tipH / 2) / tipH; pp.setZ(i, pp.getZ(i) + tipOffset * k); } cg.computeVertexNormals(); }
  const tip = new THREE.Mesh(cg, MAT.steelBlued()); tip.rotation.x = Math.PI; tip.position.y = -tipH / 2; g.add(tip);
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(r, r, ls, 40), MAT.steelGround()); shank.position.y = lw + ls / 2; g.add(shank);
  const end = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 0.6, 40), MAT.steelGround()); end.position.y = L + 0.3; g.add(end);
  g.userData.L = L; g.userData.d = d; g.userData.tipH = tipH; g.userData.lw = lw;
  return g;
}

// mașina de găurit de banc (cu coloană), cu tabelul turațiilor pe capota curelei
export function drillPress(speeds = [280, 450, 710, 1120, 1800, 2800]) {
  const g = new THREE.Group(); g.name = 'Mașina de găurit de banc';
  const body = paint(0x3d6b4f);
  const base = new THREE.Mesh(chamferBox(260, 30, 360, 4), body); base.position.set(0, 15, 40); g.add(base);
  const slots = new THREE.Mesh(chamferBox(200, 2, 2, 0.3), MAT.steelBlack()); slots.position.set(0, 30.5, 120); g.add(slots);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 640, 48), MAT.steelGround()); col.position.set(0, 30 + 320, -90); g.add(col);
  const tableArm = new THREE.Mesh(chamferBox(90, 50, 160, 6), body); tableArm.position.set(0, 260, -40); g.add(tableArm);
  const table = new THREE.Mesh(new THREE.CylinderGeometry(120, 120, 22, 64), MAT.castIronScraped()); table.position.set(0, 296, 40); g.add(table);
  const tslot = new THREE.Mesh(new THREE.BoxGeometry(18, 2, 220), MAT.steelBlack()); tslot.position.set(0, 307.2, 40); g.add(tslot);
  // capul
  const head = new THREE.Mesh(chamferBox(170, 170, 250, 18), body); head.position.set(0, 600, -20); g.add(head);
  const cover = new THREE.Mesh(chamferBox(190, 70, 320, 20), body); cover.position.set(0, 720, -40); g.add(cover);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 200, 40), paint(0x2f5a42)); motor.rotation.x = Math.PI / 2; motor.position.set(0, 610, -250); g.add(motor);
  for (let i = 0; i < 10; i++) { const fin = new THREE.Mesh(new THREE.TorusGeometry(71, 2, 6, 40), paint(0x2f5a42)); fin.position.set(0, 610, -340 + i * 18); g.add(fin); }
  // plăcuța cu turațiile, pe fața capotei
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(150, 75), new THREE.MeshStandardMaterial({ map: plateTex([speeds.slice(0, 3).join('   '), speeds.slice(3).join('   ')], { title: 'n (rot/min)' }), roughness: 0.5, metalness: 0.3 }));
  plate.position.set(0, 610, 106); g.add(plate);
  const sw = new THREE.Mesh(chamferBox(40, 60, 12, 3), MAT.plastic(0xd8d8d0)); sw.position.set(-60, 540, 106); g.add(sw);
  const btnG = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 6, 24), MAT.plastic(0x2e7d32)); btnG.rotation.x = Math.PI / 2; btnG.position.set(-60, 552, 112); g.add(btnG);
  const btnR = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 6, 24), MAT.plastic(0xc62828)); btnR.rotation.x = Math.PI / 2; btnR.position.set(-60, 528, 112); g.add(btnR);
  // pinola, arborele principal și mandrina
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 70, 40), MAT.steelGround()); quill.position.set(0, 500, 40); g.add(quill);
  const spindle = new THREE.Group(); spindle.position.set(0, 465, 40); g.add(spindle);
  const chuck = new THREE.Mesh(knurledCylinder(26, 40, { pitch: 1.6 }), MAT.steelTurned()); chuck.position.y = -22; spindle.add(chuck);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(22, 12, 24, 40), MAT.steelTurned()); nose.position.y = -54; spindle.add(nose);
  // manetele de avans (3 spițe)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 30, 32), MAT.steelGround()); hub.rotation.z = Math.PI / 2; hub.position.set(100, 600, 20); g.add(hub);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + 0.4;
    const sp = new THREE.Group(); sp.position.set(115, 600, 20); sp.rotation.x = a; g.add(sp);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 170, 16), MAT.steelGround()); rod.position.y = 85; sp.add(rod);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 16), MAT.plastic(0x111111, 0.3)); knob.position.y = 172; sp.add(knob);
  }
  g.userData.spindle = spindle; g.userData.tableTop = 307; g.userData.chuckTipY = 465 - 66;
  g.userData.mount = (drill) => { spindle.children.filter((c) => c.userData.isDrill).forEach((c) => spindle.remove(c)); if (!drill) return; drill.userData.isDrill = true; drill.position.y = -66 - drill.userData.L + 30; spindle.add(drill); };
  return g;
}

// polizorul de banc cu două pietre și apărători
export function benchGrinder({ D = 200, label = '200 × 25 × 32  A 60 K 5 V  –  35 m/s', n = 2850, flangeD = null, gaskets = true, shield: hasShield = true } = {}) {
  const fR = (flangeD ?? D / 3 + 4) / 2;
  const g = new THREE.Group(); g.name = 'Polizor de banc';
  const gray = paint(0x5a6066);
  const foot = new THREE.Mesh(chamferBox(260, 20, 150, 4), gray); foot.position.y = 10; g.add(foot);
  const ped = new THREE.Mesh(chamferBox(120, 60, 110, 10), gray); ped.position.y = 50; g.add(ped);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(75, 75, 200, 48), gray); motor.rotation.z = Math.PI / 2; motor.position.y = 80 + 75; g.add(motor);
  const ax = 155;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshStandardMaterial({ map: plateTex([`${n} rot/min`, '230 V  370 W'], { w: 512, h: 256, title: 'POLIZOR' }), roughness: 0.4, metalness: 0.4 }));
  plate.position.set(0, ax, 76); g.add(plate);
  const wheelTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#7c7a76'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '40,40,40' : '230,230,230'},${Math.random() * 0.35})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const blotter = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#7c7a76'; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#e9e2c8'; x.beginPath(); x.arc(256, 256, 200, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#7c7a76'; x.beginPath(); x.arc(256, 256, 96, 0, Math.PI * 2); x.fill();
    const p = label.split('  –  '); const dims = p[0].split('  ')[0], spec = p[0].split('  ').slice(1).join(' ');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#123f8c'; x.font = 'bold 30px Arial'; x.fillText(dims, 256, 256 - 160); x.fillText(spec, 256, 256 - 122);
    x.fillStyle = '#c62828'; x.font = 'bold 40px Arial'; x.fillText(p[1] || '', 256, 256 + 128);
    x.fillStyle = '#123f8c'; x.font = 'bold 22px Arial'; x.fillText(`max ${Math.floor(35 * 60000 / (Math.PI * D))} rot/min`, 256, 256 + 168);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.center.set(0.5, 0.5); t.rotation = Math.PI; return t;
  })();
  const wheels = [], rests = [];
  for (const s of [-1, 1]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 50, 20), MAT.steelGround()); shaft.rotation.z = Math.PI / 2; shaft.position.set(s * 125, ax, 0); g.add(shaft);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(D / 2, D / 2, 25, 72), [new THREE.MeshStandardMaterial({ map: wheelTex, roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: wheelTex, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: s > 0 ? blotter : wheelTex, roughness: 0.95 })]);
    wheel.rotation.z = Math.PI / 2; wheel.position.set(s * 145, ax, 0); g.add(wheel); wheels.push(wheel);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(fR, fR, 4, 40), MAT.steelGround()); flange.rotation.z = Math.PI / 2; flange.position.set(s * 160.5, ax, 0); g.add(flange);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 8, 6), MAT.steelBlack()); nut.rotation.z = Math.PI / 2; nut.position.set(s * 166, ax, 0); g.add(nut);
    if (gaskets) { const gk = new THREE.Mesh(new THREE.CylinderGeometry(fR + 3, fR + 3, 1, 40), new THREE.MeshStandardMaterial({ color: 0xa9875a, roughness: 0.95 })); gk.rotation.z = Math.PI / 2; gk.position.set(s * 158, ax, 0); g.add(gk); }
    // apărătoarea (carcasă deschisă în față)
    const a0 = Math.PI + 0.35, a1 = 3 * Math.PI - 1.15;
    const gs = new THREE.Shape(); gs.absarc(0, 0, D / 2 + 14, a0, a1, false); gs.absarc(0, 0, D / 2 + 6, a1, a0, true);
    const guardG = new THREE.ExtrudeGeometry(gs, { depth: 40, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, curveSegments: 64 }); guardG.translate(0, 0, -20);
    const guard = new THREE.Mesh(guardG, gray); guard.rotation.y = Math.PI / 2; guard.position.set(s * 145, ax, 0); g.add(guard);
    const back = new THREE.Mesh(new THREE.CircleGeometry(D / 2 + 14, 64), gray); back.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; back.position.set(s * 145 - s * 22, ax, 0); g.add(back);
    // suportul de sprijin (reazem) și ecranul de protecție
    const rest = new THREE.Mesh(chamferBox(40, 6, 40, 1), MAT.steelSatin()); rest.position.set(s * 145, ax - 20, D / 2 + 3 + 20); g.add(rest); rests.push(rest);
    const shield = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshPhysicalMaterial({ transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.3, thickness: 2, side: THREE.DoubleSide }));
    shield.position.set(s * 145, ax + D / 2 + 5, D / 2 - 20); shield.rotation.x = -0.6; shield.visible = hasShield; g.add(shield);
  }
  g.userData.wheels = wheels; g.userData.axisY = ax; g.userData.D = D;
  g.userData.setRest = (gap) => rests.forEach((r) => { r.position.z = D / 2 + gap + 20; });
  return g;
}
