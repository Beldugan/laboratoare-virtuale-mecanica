// Arborele standului pentru fiecare elev: aceleași date la S13 (măsurare) și la S14
// (material și itinerar tehnologic). Variația vine din codul elevului.
import { makeRng } from '../core/rng.js';
import { standShaftSpec } from '../models/shafts.js';

export function studentShaft(code) {
  const r = makeRng(`${code}|arborele-standului`);
  const v = {
    L1: r.pick([36, 38, 40, 42]), L2: r.pick([16, 18, 20]), L3: r.pick([56, 58, 60, 62, 64]),
    L4: r.pick([8, 10, 12]), L5: r.pick([56, 58, 60, 62, 64]), L6: r.pick([16, 18, 20]), L7: r.pick([32, 34, 36, 38]),
    dEnd: r.pick([16, 18]), dEnd2: r.pick([14, 16]), dBody: r.pick([24, 26, 28]), dGuler: r.pick([30, 32]), dFus: 20,
  };
  v.dEnd2 = Math.min(v.dEnd2, v.dEnd);
  const spec = standShaftSpec(v);
  const L = spec.reduce((s, x) => s + x.l, 0);
  // valori „reale” ale piesei (ce arată instrumentele): mici abateri de execuție
  const act = {
    dEnd: +(v.dEnd - r.pick([0, 0.05, 0.05, 0.1])).toFixed(2),
    L1: +(v.L1 + r.pick([-0.1, -0.05, 0, 0.05, 0.1])).toFixed(2),
    dFus: +(20 + r.pick([0.002, 0.008, 0.011, 0.013]) ).toFixed(3),
    dBody: +(v.dBody - r.pick([0.02, 0.04, 0.07, 0.09, 0.13])).toFixed(2),
    dGuler: +(v.dGuler - r.pick([0, 0.05, 0.1, 0.15])).toFixed(2),
    L: +(L + r.pick([-0.1, -0.05, 0, 0.05])).toFixed(2),
  };
  // poziția (pe axa X, arborele centrat) a fiecărei porțiuni
  const pos = []; let x = -L / 2;
  for (const s of spec) { pos.push({ from: x, to: x + s.l, mid: x + s.l / 2 }); x += s.l; }
  return { v, spec, L, act, pos };
}

// valoarea citită corect la un instrument cu rezoluția dată (rotunjire la diviziune)
export function readAt(value, res) {
  return Math.round(value / res) * res;
}
