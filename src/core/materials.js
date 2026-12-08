// Materiale PBR (metal/rugozitate) calibrate pe aspectul real al pieselor din atelier.
import * as THREE from 'three';
import * as T from './textures.js';

const M = {};

export function steelTurned() {
  // oțel strunjit fin: urme inelare, luciu mediu
  return M.turned ??= new THREE.MeshPhysicalMaterial({
    color: 0xb9bdc1, metalness: 1, roughness: 0.32,
    ...T.streakMaps('turned', { fine: 2.2, contrast: 0.45, base: 0.9 }),
    clearcoat: 0.0,
  });
}
export function steelGround() {
  // suprafață rectificată (fusuri): aproape oglindă, urme foarte fine
  return M.ground ??= new THREE.MeshPhysicalMaterial({
    color: 0xd4d7da, metalness: 1, roughness: 0.14,
    ...T.streakMaps('ground', { fine: 4, contrast: 0.25, base: 0.9 }),
  });
}
export function steelBrushed() {
  // oțel șlefuit (rigle, echere, lame)
  return M.brushed ??= new THREE.MeshPhysicalMaterial({
    color: 0xc8ccd0, metalness: 1, roughness: 0.28,
    ...T.streakMaps('brushed', { fine: 3, contrast: 0.45, base: 0.9, axis: 'h' }),
  });
}
export function steelSatin() {
  // oțel inoxidabil satinat (șubler, micrometru)
  return M.satin ??= new THREE.MeshPhysicalMaterial({
    color: 0xd0d3d6, metalness: 1, roughness: 0.22,
    ...T.streakMaps('satin', { fine: 3.5, contrast: 0.3, base: 0.9, axis: 'h' }),
  });
}
export function steelBlued() {
  // oțel călit cu nuanță de revenire (vârfuri, punctator)
  return M.blued ??= new THREE.MeshPhysicalMaterial({ color: 0x6f7780, metalness: 1, roughness: 0.3 });
}
export function steelBlack() {
  // oțel brunat (fălci, ciocane)
  return M.black ??= new THREE.MeshPhysicalMaterial({ color: 0x2c2f33, metalness: 0.9, roughness: 0.42 });
}
export function millScaleSteel() {
  return M.mill ??= new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.75, roughness: 0.7, ...T.millScale() });
}
export function freshCutFace() {
  // fața proaspăt debitată (tăietură de fierăstrău)
  return M.cut ??= new THREE.MeshPhysicalMaterial({
    color: 0xc5c9cc, metalness: 1, roughness: 0.4,
    ...T.streakMaps('saw', { fine: 1.4, contrast: 0.6, base: 0.9, axis: 'h' }),
  });
}
export function castIronScraped() {
  return M.castIron ??= new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.65, roughness: 0.55, ...T.scrapedCastIron() });
}
export function castIronPainted(hex = 0x3f5f4a) {
  const k = `cip${hex}`;
  return M[k] ??= new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.6, ...T.hammerPaint(hex) });
}
export function wood() {
  return M.wood ??= new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0.75, ...T.woodTop() });
}
export function varnishedWood() {
  return M.vwood ??= new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.35, ...T.woodTop() });
}
export function copperSulfateCoat() {
  return M.copper ??= new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.15, roughness: 0.62, ...T.copperCoat() });
}
export function plastic(hex, rough = 0.45) {
  const k = `pl${hex}${rough}`;
  return M[k] ??= new THREE.MeshPhysicalMaterial({ color: hex, metalness: 0, roughness: rough, clearcoat: 0.3, clearcoatRoughness: 0.4 });
}
export function rubber(hex = 0x1d1d1d) {
  const k = `rb${hex}`;
  return M[k] ??= new THREE.MeshStandardMaterial({ color: hex, metalness: 0, roughness: 0.9 });
}
export function brass() {
  return M.brass ??= new THREE.MeshPhysicalMaterial({ color: 0xc9a25a, metalness: 1, roughness: 0.3 });
}
export function bluePaintedSteel() {
  return M.bluep ??= new THREE.MeshPhysicalMaterial({ color: 0x1f4fa0, metalness: 0.3, roughness: 0.35, clearcoat: 0.5 });
}
export function concreteFloor() {
  return M.floor ??= new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, ...T.concrete() });
}
export function highlight() {
  return M.hl ??= new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: 0.35, depthWrite: false });
}
export function scribeLine() {
  // linie trasată pe stratul de sulfat de cupru: metal lucios zgâriat
  return M.scribe ??= new THREE.MeshPhysicalMaterial({ color: 0xe8ecef, metalness: 1, roughness: 0.18 });
}
export function laminate() {
  return M.laminate ??= new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.6, ...T.laminateTop() });
}
export function powderCoat(hex = 0xd2d5d6) {
  const k = `pc${hex}`;
  return M[k] ??= new THREE.MeshStandardMaterial({ color: hex, metalness: 0.25, roughness: 0.48 });
}
