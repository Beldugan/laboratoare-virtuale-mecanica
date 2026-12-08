// Texturi procedurale (generate în browser, fără fișiere imagine):
// oțel strunjit / rectificat, laminat cu țunder, fontă șăbuită, lemn, vopsea,
// strat de sulfat de cupru, scale gradate pentru riglă și șubler.
import * as THREE from 'three';

const cache = new Map();

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// zgomot "value noise" cu octave (fbm), determinist
function makeNoise(seed = 1) {
  const N = 256;
  const perm = new Uint8Array(N * 2);
  const vals = new Float32Array(N);
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < N; i++) { perm[i] = i; vals[i] = r(); }
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < N; i++) perm[N + i] = perm[i];
  const lerp = (a, b, t) => a + (b - a) * t;
  const fade = (t) => t * t * (3 - 2 * t);
  const v2 = (x, y) => {
    const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const a = vals[perm[xi + perm[yi]]], b = vals[perm[xi + 1 + perm[yi]]];
    const c = vals[perm[xi + perm[yi + 1]]], d = vals[perm[xi + 1 + perm[yi + 1]]];
    const u = fade(xf), v = fade(yf);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
  return (x, y, oct = 4) => {
    let amp = 0.5, f = 1, sum = 0, norm = 0;
    for (let o = 0; o < oct; o++) { sum += amp * v2(x * f, y * f); norm += amp; amp *= 0.5; f *= 2; }
    return sum / norm;
  };
}

function toTex(c, { srgb = true, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
}

// face o textură de zgomot fără cusături la repetare (amestec cu varianta decalată cu o jumătate)
function seamless(c) {
  const w = c.width, h = c.height;
  const ctx = c.getContext('2d');
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = ctx.createImageData(w, h);
  const d = out.data;
  for (let y = 0; y < h; y++) {
    const wy = Math.abs(y - h / 2) / (h / 2);
    for (let x = 0; x < w; x++) {
      const wx = Math.abs(x - w / 2) / (w / 2);
      const t = Math.pow(Math.max(wx, wy), 3);
      const i = (y * w + x) * 4;
      const j = (((y + h / 2) % h) * w + ((x + w / 2) % w)) * 4;
      for (let k = 0; k < 3; k++) d[i + k] = src[i + k] * (1 - t) + src[j + k] * t;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function fillPixels(w, h, fn) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fn(x, y);
      const i = (y * w + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

const clamp = (v) => Math.max(0, Math.min(255, v | 0));

// urme de prelucrare paralele (strunjire / rectificare / șlefuire)
// axis 'v' = linii care variază pe verticală (pe LatheGeometry: inelare)
export function streakMaps(key, { fine = 1, contrast = 0.35, base = 0.9, axis = 'v', size = 512 } = {}) {
  const k = `streak-${key}`;
  if (cache.has(k)) return cache.get(k);
  const noise = makeNoise(7 + fine * 13);
  const rows = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    rows[i] = noise(i * 0.9 * fine, 3.3, 3) * 0.6 + noise(i * 0.08 * fine, 9.1, 2) * 0.4;
  }
  const rough = fillPixels(size, size, (x, y) => {
    const along = axis === 'v' ? y : x;
    const across = axis === 'v' ? x : y;
    const n = rows[along] + (noise(across * 0.02, along * 0.5, 2) - 0.5) * 0.25;
    const v = (base + (n - 0.5) * contrast) * 255;
    return [clamp(v), clamp(v), clamp(v)];
  });
  const res = { roughnessMap: toTex(rough, { srgb: false }) };
  cache.set(k, res);
  return res;
}

// laminat la cald: țunder albăstrui-gri, pete, puțină rugină pe muchii
export function millScale() {
  if (cache.has('mill')) return cache.get('mill');
  const n = makeNoise(41), n2 = makeNoise(77);
  const size = 512;
  const col = fillPixels(size, size, (x, y) => {
    const a = n(x / 60, y / 60, 5);
    const b = n2(x / 14, y / 14, 3);
    const rust = Math.max(0, n2(x / 90 + 5, y / 90, 4) - 0.7) * 1.6;
    let r = 58 + a * 40 + b * 12, g = 62 + a * 38 + b * 12, bl = 70 + a * 36 + b * 10;
    r = r * (1 - rust) + 105 * rust; g = g * (1 - rust) + 72 * rust; bl = bl * (1 - rust) + 52 * rust;
    return [clamp(r), clamp(g), clamp(bl)];
  });
  const rough = fillPixels(size, size, (x, y) => {
    const v = 150 + n(x / 30, y / 30, 4) * 80;
    return [clamp(v), clamp(v), clamp(v)];
  });
  const res = { map: toTex(seamless(col)), roughnessMap: toTex(seamless(rough), { srgb: false }) };
  cache.set('mill', res);
  return res;
}

// fontă șăbuită (placa de trasat): gri închis cu "solzi" de șăbuire
export function scrapedCastIron() {
  if (cache.has('scraped')) return cache.get('scraped');
  const size = 1024;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  const n = makeNoise(5);
  const base = fillPixels(size, size, (x, y) => {
    const v = 92 + n(x / 40, y / 40, 4) * 22;
    return [clamp(v), clamp(v + 2), clamp(v + 5)];
  });
  ctx.drawImage(base, 0, 0);
  const rc = canvas(size, size);
  const rctx = rc.getContext('2d');
  rctx.fillStyle = 'rgb(120,120,120)';
  rctx.fillRect(0, 0, size, size);
  let s = 3;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let gy = 0; gy < size; gy += 26) {
    for (let gx = 0; gx < size; gx += 26) {
      const ang = (((gx + gy) / 26) % 2 ? Math.PI / 4 : -Math.PI / 4) + (r() - 0.5) * 0.6;
      const cx = gx + 13 + (r() - 0.5) * 14, cy = gy + 13 + (r() - 0.5) * 14;
      const a = 7 + r() * 8, b = 3 + r() * 3;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.fillStyle = `rgba(255,255,255,${0.025 + r() * 0.04})`;
      ctx.beginPath(); ctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      rctx.save(); rctx.translate(cx, cy); rctx.rotate(ang);
      const v = 95 + r() * 30 | 0;
      rctx.fillStyle = `rgb(${v},${v},${v})`;
      rctx.beginPath(); rctx.ellipse(0, 0, a, b, 0, 0, Math.PI * 2); rctx.fill();
      rctx.restore();
    }
  }
  const res = { map: toTex(c, { repeat: [0.4, 0.4] }), roughnessMap: toTex(rc, { srgb: false, repeat: [0.4, 0.4] }) };
  cache.set('scraped', res);
  return res;
}

// lemn de fag pentru bancul de lucru
export function woodTop() {
  if (cache.has('wood')) return cache.get('wood');
  // blat de banc din lamele de fag încleiate (lamele de ~40 mm), fibră discretă
  const n = makeNoise(11), n2 = makeNoise(23), n3 = makeNoise(5);
  const w = 2048, h = 1024;
  const strip = 48;
  const col = fillPixels(w, h, (x, y) => {
    const k = Math.floor(y / strip);
    const off = k * 91.7;
    const tone = 0.9 + n3(k * 3.1, 0.5, 1) * 0.2;
    const warp = n(x / 300 + off, y / 30, 3) * 10;
    const fib = n2((x + off * 13) / 260, (y + warp) / 2.2, 3);
    const late = Math.pow(fib, 3) * 0.35;
    const pores = n3(x / 2.5, y / 1.2, 1) > 0.78 ? 0.06 : 0;
    const seam = (y % strip) < 1 ? 0.78 : 1;
    const f = tone * seam * (1 - late - pores);
    return [clamp(205 * f), clamp(165 * f), clamp(122 * f)];
  });
  const rough = fillPixels(w, h, (x, y) => {
    const v = 200 + n2(x / 40, y / 4, 3) * 50;
    return [clamp(v), clamp(v), clamp(v)];
  });
  const res = { map: toTex(col, { repeat: [1, 1] }), roughnessMap: toTex(rough, { srgb: false }) };
  cache.set('wood', res);
  return res;
}

// perete / pardoseală de atelier (beton vopsit)
export function concrete() {
  if (cache.has('concrete')) return cache.get('concrete');
  const n = makeNoise(31);
  const size = 512;
  const col = fillPixels(size, size, (x, y) => {
    const v = 120 + n(x / 50, y / 50, 5) * 40;
    return [clamp(v * 0.92), clamp(v * 0.95), clamp(v)];
  });
  const res = { map: toTex(seamless(col), { repeat: [6, 6] }) };
  cache.set('concrete', res);
  return res;
}

// strat de sulfat de cupru (pe oțel prelucrat): arămiu, neuniform
export function copperCoat() {
  if (cache.has('copper')) return cache.get('copper');
  const n = makeNoise(51);
  const size = 512;
  const col = fillPixels(size, size, (x, y) => {
    const a = n(x / 70, y / 70, 5);
    const b = n(x / 9 + 9, y / 9, 2);
    return [clamp(128 + a * 44 + b * 10), clamp(78 + a * 26 + b * 6), clamp(62 + a * 18 + b * 4)];
  });
  const res = { map: toTex(seamless(col)) };
  cache.set('copper', res);
  return res;
}

// vopsea de ciocan / vopsea industrială granulată
export function hammerPaint(hex) {
  const k = `paint-${hex}`;
  if (cache.has(k)) return cache.get(k);
  const n = makeNoise(61);
  const R = (hex >> 16) & 255, G = (hex >> 8) & 255, B = hex & 255;
  const size = 256;
  const col = fillPixels(size, size, (x, y) => {
    const a = 0.88 + n(x / 5, y / 5, 3) * 0.24;
    return [clamp(R * a), clamp(G * a), clamp(B * a)];
  });
  const res = { map: toTex(seamless(col), { repeat: [3, 3] }) };
  cache.set(k, res);
  return res;
}

// scală milimetrică gravată (riglă de oțel / rigla șublerului)
export function rulerScale({ lengthMm = 300, pxPerMm = 8, heightPx = 96, numbersEvery = 10, flip = false } = {}) {
  const k = `ruler-${lengthMm}-${pxPerMm}-${heightPx}-${flip}`;
  if (cache.has(k)) return cache.get(k);
  const w = Math.min(8192, lengthMm * pxPerMm + 40);
  const c = canvas(w, heightPx);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, heightPx);
  grad.addColorStop(0, '#d9dcdf'); grad.addColorStop(0.5, '#c4c8cc'); grad.addColorStop(1, '#d3d6d9');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, heightPx);
  ctx.fillStyle = '#1b1b1b';
  ctx.font = `bold ${Math.round(heightPx * 0.3)}px Arial`;
  ctx.textAlign = 'center';
  for (let mm = 0; mm <= lengthMm; mm++) {
    const x = 20 + mm * pxPerMm;
    const len = mm % 10 === 0 ? 0.45 : mm % 5 === 0 ? 0.32 : 0.2;
    const y0 = flip ? heightPx * (1 - len) : 0;
    ctx.fillRect(x - 0.8, y0, 1.6, heightPx * len);
    if (mm % numbersEvery === 0 && mm > 0) {
      ctx.fillText(String(mm / 10), x, flip ? heightPx * 0.42 : heightPx * 0.82);
    }
  }
  const t = toTex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  cache.set(k, t);
  return t;
}

// blat stratificat (HPL) gri deschis, cu granulație fină de pete
export function laminateTop() {
  const k = 'laminate';
  if (cache.has(k)) return cache.get(k);
  const n = makeNoise(7);
  const size = 512;
  const col = fillPixels(size, size, (x, y) => {
    const a = 0.965 + n(x / 2.2, y / 2.2, 2) * 0.05 + n(x / 40, y / 40, 2) * 0.025;
    return [clamp(138 * a), clamp(142 * a), clamp(145 * a)];
  });
  const res = { map: toTex(seamless(col), { repeat: [4, 2] }) };
  cache.set(k, res);
  return res;
}
