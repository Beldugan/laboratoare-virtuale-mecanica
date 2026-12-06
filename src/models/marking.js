// SDV-uri pentru trasare, la dimensiuni reale (mm): placa de trasat, acul de trasat,
// punctatorul, ciocanul de 200 g, compasul de trasat, trasatorul paralel cu coloană
// gradată, echerul și rigla de oțel.
import * as THREE from 'three';
import * as MAT from '../core/materials.js';
import * as T from '../core/textures.js';
import { sharpLathe, smoothLathe, knurledCylinder, chamferBox, extrude, roundedRectShape } from '../core/geo.js';

const Y = new THREE.Vector3(0, 1, 0);

// Placa (masa) de trasat din fontă, suprafața șăbuită, laturi vopsite, nervuri.
export function surfacePlate(w = 400, d = 300, h = 70) {
  const g = new THREE.Group();
  g.name = 'Placa de trasat';
  const top = new THREE.Mesh(chamferBox(w, 14, d, 1.2), MAT.castIronScraped());
  top.position.y = h - 7;
  g.add(top);
  const body = new THREE.Mesh(chamferBox(w - 6, h - 14, d - 6, 2), MAT.castIronPainted(0x3d5a48));
  body.position.y = (h - 14) / 2;
  g.add(body);
  // mânere laterale (găuri de prindere)
  for (const s of [-1, 1]) {
    const lug = new THREE.Mesh(chamferBox(30, 24, 60, 3), MAT.castIronPainted(0x3d5a48));
    lug.position.set(s * (w / 2 + 12), h / 2 - 6, 0);
    g.add(lug);
  }
  g.userData.topY = h;
  return g;
}

// Acul de trasat: corp moletat Ø6, vârf drept și vârf îndoit, oțel călit
export function scriber() {
  const g = new THREE.Group();
  g.name = 'Ac de trasat';
  const body = new THREE.Mesh(knurledCylinder(3, 110, { pitch: 1, depth: 0.18 }), MAT.steelTurned());
  g.add(body);
  const tipA = new THREE.Mesh(smoothLathe([[3, 0], [2.2, 10], [0.25, 51.5], [0, 52]]), MAT.steelBlued());
  tipA.position.y = 55;
  g.add(tipA);
  const tipB = new THREE.Mesh(smoothLathe([[3, 0], [2.4, 8], [0.3, 30], [0, 30.4]]), MAT.steelBlued());
  tipB.rotation.z = Math.PI; tipB.position.y = -55;
  g.add(tipB);
  g.rotation.z = Math.PI / 2;
  const wrap = new THREE.Group(); wrap.add(g); wrap.name = g.name;
  return wrap;
}

// Punctatorul: Ø10, moletat, vârf conic la 60°, cap teșit
export function centerPunch() {
  const g = new THREE.Group();
  g.name = 'Punctator';
  const knurl = new THREE.Mesh(knurledCylinder(5, 60, { pitch: 1.2 }), MAT.steelTurned());
  g.add(knurl);
  const head = new THREE.Mesh(sharpLathe([[0, 0], [3.8, 0], [4.4, 1.2], [4.6, 10], [5, 14]]), MAT.steelBlack());
  head.rotation.x = Math.PI; head.position.y = 30 + 14;
  g.add(head);
  // con de trecere + vârf 60° (semiunghi 30°: înălțimea vârfului = r / tan 30°)
  const rTip = 1.3;
  const hTip = rTip / Math.tan(Math.PI / 6);
  const taper = new THREE.Mesh(sharpLathe([[5, 0], [3.4, 26], [rTip, 40], [0, 40 + hTip]]), MAT.steelBlued());
  taper.rotation.x = Math.PI; taper.position.y = -30;
  g.add(taper);
  const wrap = new THREE.Group(); g.rotation.z = Math.PI / 2; wrap.add(g); wrap.name = g.name;
  return wrap;
}

// Ciocan de lăcătușerie 200 g: cap de oțel cu pană, coadă de lemn ovală
export function hammer200() {
  const g = new THREE.Group();
  g.name = 'Ciocan 200 g';
  const head = new THREE.Group();
  const block = new THREE.Mesh(chamferBox(62, 20, 20, 1.8), MAT.steelBlack());
  head.add(block);
  const face = new THREE.Mesh(sharpLathe([[11, 0], [10.6, 12], [9.6, 14], [0, 14]]), MAT.steelGround());
  face.rotation.set(0, 0, Math.PI / 2); face.position.set(-31, 0, 0);
  head.add(face);
  const peenShape = new THREE.Shape();
  peenShape.moveTo(0, -10); peenShape.lineTo(26, -3); peenShape.lineTo(27, 0); peenShape.lineTo(26, 3); peenShape.lineTo(0, 10); peenShape.closePath();
  const peen = new THREE.Mesh(extrude(peenShape, 20, 0.6, 4), MAT.steelBlack());
  peen.position.x = 31;
  head.add(peen);
  head.position.y = 300;
  g.add(head);
  // coadă din lemn de frasin, ovală, cu gât subțiat și zonă de prindere îngroșată
  const prof = [[0, 0], [10.5, 0.5], [11.6, 6], [12, 40], [11.2, 110], [8.6, 200], [8.0, 250], [8.6, 285], [9.6, 300]];
  const handle = new THREE.Mesh(smoothLathe(prof, 48), MAT.varnishedWood());
  handle.scale.z = 0.72;
  g.add(handle);
  const wedge = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 16), MAT.steelBlack());
  wedge.position.y = 310.5;
  g.add(wedge);
  g.rotation.z = Math.PI / 2;
  const mid = new THREE.Group(); mid.add(g);
  mid.rotation.x = Math.PI / 2; // culcat pe banc, pe o latură a capului
  const wrap = new THREE.Group(); wrap.add(mid); wrap.name = g.name;
  return wrap;
}

// Compasul de trasat cu arc (150 mm): două brațe conice cu vârfuri călite, arc semicircular
// din oțel de arc, mâner moletat sus, tijă filetată cu piuliță moletată pentru reglarea deschiderii.
export function dividers(openingMm = 40) {
  const g = new THREE.Group();
  g.name = 'Compas de trasat';
  const L = 150, top = 7.5;
  const legs = [];
  for (const s of [-1, 1]) {
    const tipX = s * openingMm / 2;
    const from = new THREE.Vector3(s * top, 0, 0), to = new THREE.Vector3(tipX, -L, 0);
    const len = from.distanceTo(to);
    const leg = new THREE.Mesh(sharpLathe([[0, 0], [0.35, 1.2], [1.6, 18], [2.6, len * 0.55], [2.8, len - 4], [2.4, len]], 40), MAT.steelSatin());
    const tipMat = MAT.steelBlued();
    const tip = new THREE.Mesh(smoothLathe([[0, 0], [0.35, 1.2], [1.4, 16], [1.62, 18.2]], 40), tipMat);
    const holder = new THREE.Group();
    holder.add(leg); holder.add(tip);
    holder.position.copy(to);
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
    g.add(holder);
    legs.push({ from, to });
  }
  // arcul (semicerc din bandă de oțel de arc)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(top, 1.7, 14, 48, Math.PI), MAT.steelBlued());
  bow.scale.z = 1.8;
  g.add(bow);
  const handle = new THREE.Mesh(knurledCylinder(3.6, 20, { pitch: 0.9, depth: 0.15 }), MAT.steelTurned());
  handle.position.y = top + 11;
  g.add(handle);
  const cap = new THREE.Mesh(smoothLathe([[3.6, 0], [3.4, 1.2], [2.2, 2.4], [0, 2.8]]), MAT.steelTurned());
  cap.position.y = top + 21;
  g.add(cap);
  // tija filetată + piulița de reglare (la ~1/3 din lungime)
  const yS = -L * 0.32;
  const xL = legs[0].from.x + (legs[0].to.x - legs[0].from.x) * 0.32;
  const xR = legs[1].from.x + (legs[1].to.x - legs[1].from.x) * 0.32;
  const rodLen = xR - xL + 16;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, rodLen, 16), MAT.steelTurned());
  rod.rotation.z = Math.PI / 2; rod.position.set((xL + xR) / 2 + 4, yS, 0);
  g.add(rod);
  const nut = new THREE.Mesh(knurledCylinder(5.5, 5, { pitch: 0.8 }), MAT.steelTurned());
  nut.rotation.z = Math.PI / 2; nut.position.set(xR + 5.5, yS, 0);
  g.add(nut);
  // culcat pe banc: planul compasului orizontal
  g.rotation.x = -Math.PI / 2;
  const wrap = new THREE.Group(); wrap.add(g); wrap.name = g.name;
  wrap.userData.tipSpan = openingMm;
  return wrap;
}

// Trasatorul paralel cu coloană gradată (șubler de înălțime 300 mm): talpă grea cu bază
// rectificată, coloană din inox cu scală, cursor cu vernier și ac de trasat cu plăcuță din carbură.
export function heightGauge(heightMm = 30) {
  const g = new THREE.Group();
  g.name = 'Trasator paralel';
  const baseMat = MAT.castIronPainted(0x4a5560);
  const base = new THREE.Mesh(chamferBox(100, 26, 64, 3), baseMat);
  base.position.y = 2 + 13;
  g.add(base);
  const sole = new THREE.Mesh(chamferBox(100, 2, 64, 0.4), MAT.steelGround());
  sole.position.y = 1;
  g.add(sole);
  const colH = 330;
  const steel = MAT.steelSatin();
  const col = new THREE.Mesh(chamferBox(26, colH, 9, 0.6), steel);
  col.position.set(0, 28 + colH / 2, 0);
  g.add(col);
  const tex = T.rulerScale({ lengthMm: 300, pxPerMm: 10, heightPx: 128 });
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(300 + 4, 12.8), new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.75, roughness: 0.32 }));
  scale.rotation.z = Math.PI / 2;
  scale.position.set(-5, 28 + 150 + 2, 4.52);
  g.add(scale);
  // cursorul: îmbracă coloana, are vernier, șurub de blocare și braț pentru acul de trasat
  const slider = new THREE.Group();
  const sb = new THREE.Mesh(chamferBox(42, 52, 16, 1.2), steel);
  slider.add(sb);
  const vern = new THREE.Mesh(chamferBox(14, 40, 1, 0.2), steel);
  vern.position.set(-12, 0, 8.4);
  slider.add(vern);
  const knob = new THREE.Mesh(knurledCylinder(6, 9, { pitch: 1 }), MAT.steelTurned());
  knob.rotation.x = Math.PI / 2; knob.position.set(13, 12, 12);
  slider.add(knob);
  const clampBlock = new THREE.Mesh(chamferBox(16, 18, 20, 1), steel);
  clampBlock.position.set(0, -14, 18);
  slider.add(clampBlock);
  const scrBar = new THREE.Mesh(chamferBox(9, 5, 70, 0.4), MAT.steelGround());
  scrBar.position.set(0, -20, 52);
  slider.add(scrBar);
  const tipShape = new THREE.Shape();
  tipShape.moveTo(-4.5, 0); tipShape.lineTo(4.5, 0); tipShape.lineTo(4.5, 6); tipShape.lineTo(0, 12); tipShape.lineTo(-4.5, 6); tipShape.closePath();
  const tip = new THREE.Mesh(extrude(tipShape, 2.5, 0.2, 1), MAT.steelBlack());
  tip.rotation.x = -Math.PI / 2; tip.position.set(0, -21.2, 87);
  slider.add(tip);
  g.add(slider);
  g.userData.slider = slider;
  // h = înălțimea muchiei de trasare deasupra bazei
  g.userData.setHeight = (h) => { slider.position.set(0, h + 21.2 - 1.25, 0); };
  g.userData.setHeight(heightMm);
  return g;
}

// Echer de lăcătușerie 100 × 70 cu talpă
export function engineerSquare() {
  const g = new THREE.Group();
  g.name = 'Echer 90°';
  const stock = new THREE.Mesh(chamferBox(70, 20, 10, 0.6), MAT.steelBlack());
  stock.position.set(35, 10, 0);
  g.add(stock);
  const blade = new THREE.Mesh(chamferBox(100, 20, 1.8, 0.2), MAT.steelBrushed());
  blade.rotation.z = Math.PI / 2;
  blade.position.set(10, 50 + 20 - 10, 0);
  blade.position.set(10, 20 + 50, 0);
  g.add(blade);
  const rivets = [20, 50];
  for (const x of rivets) {
    const rv = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 10.4, 20), MAT.brass());
    rv.rotation.x = Math.PI / 2; rv.position.set(x, 10, 0);
    g.add(rv);
  }
  g.rotation.x = -Math.PI / 2;
  const wrap = new THREE.Group(); wrap.add(g); wrap.name = g.name;
  return wrap;
}

// Riglă de oțel 300 mm, gradată în milimetri
export function steelRule(len = 300) {
  const g = new THREE.Group();
  g.name = 'Riglă de oțel';
  const body = new THREE.Mesh(chamferBox(len + 20, 1, 25, 0.15), MAT.steelBrushed());
  g.add(body);
  const tex = T.rulerScale({ lengthMm: len, pxPerMm: 12, heightPx: 140 });
  const W = (len * 12 + 40) / 12;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, 12), new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.85, roughness: 0.28 }));
  face.rotation.x = -Math.PI / 2;
  face.position.set(-len / 2 - 20 / 12 + W / 2, 0.52, -6);
  g.add(face);
  return g;
}

// Pensulă și borcan cu soluție de sulfat de cupru (pentru vopsirea suprafeței)
export function copperSulfateJar() {
  const g = new THREE.Group();
  g.name = 'Soluție de sulfat de cupru';
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transmission: 0.95, thickness: 2, ior: 1.5, transparent: true });
  const jar = new THREE.Mesh(sharpLathe([[0, 0], [28, 0], [30, 3], [30, 72], [24, 80], [24, 86]]), glass);
  g.add(jar);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 44, 48), new THREE.MeshPhysicalMaterial({ color: 0x1f6fd1, roughness: 0.1, transmission: 0.6, transparent: true, opacity: 0.85 }));
  liquid.position.y = 24;
  g.add(liquid);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(25, 25, 10, 48), MAT.plastic(0xffffff));
  lid.position.y = 91;
  g.add(lid);
  return g;
}
