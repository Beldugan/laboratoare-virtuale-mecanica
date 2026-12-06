// Desen tehnic în SVG, după regulile din Modulul I: linie continuă groasă (contur),
// linie subțire (cote, hașuri), linie-punct (axe), cote cu săgeți închise, scriere
// standardizată. Coordonatele sunt în mm (axa y în sus), convertite la SVG.
const NS = 'http://www.w3.org/2000/svg';

export class Sheet {
  constructor({ w, h, margin = 14, scale = 3, textSize = 3.5 }) {
    this.ts = textSize;
    this.w = w; this.h = h; this.m = margin; this.s = scale;
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('viewBox', `0 0 ${(w + 2 * margin) * scale} ${(h + 2 * margin) * scale}`);
    this.svg.setAttribute('font-family', 'Arial, Helvetica, sans-serif');
    const defs = this.el('defs');
    defs.innerHTML = `<marker id="arr" viewBox="0 0 10 4" refX="10" refY="2" markerWidth="10" markerHeight="4" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0,0 L10,2 L0,4 z" fill="#111"/></marker>`;
    this.svg.append(defs);
    this.layer = this.el('g');
    this.svg.append(this.layer);
    this.clickables = [];
  }
  X(x) { return (x + this.m) * this.s; }
  Y(y) { return (this.h - y + this.m) * this.s; }
  el(tag, attrs = {}) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }
  add(tag, attrs) { const e = this.el(tag, attrs); this.layer.append(e); return e; }
  style(kind) {
    if (kind === 'thick') return { stroke: '#111', 'stroke-width': 0.7 * this.s * 1.2, fill: 'none', 'stroke-linecap': 'round' };
    if (kind === 'thin') return { stroke: '#111', 'stroke-width': 0.3 * this.s, fill: 'none' };
    if (kind === 'axis') return { stroke: '#111', 'stroke-width': 0.3 * this.s, fill: 'none', 'stroke-dasharray': `${12 * this.s / 3} ${2 * this.s / 3} ${1.5 * this.s / 3} ${2 * this.s / 3}` };
    if (kind === 'hidden') return { stroke: '#111', 'stroke-width': 0.35 * this.s, fill: 'none', 'stroke-dasharray': `${4 * this.s / 3} ${2 * this.s / 3}` };
    if (kind === 'red') return { stroke: '#c62828', 'stroke-width': 0.6 * this.s, fill: 'none' };
    return { stroke: '#111', 'stroke-width': 1, fill: 'none' };
  }
  line(x1, y1, x2, y2, kind = 'thick', extra = {}) {
    return this.add('line', { x1: this.X(x1), y1: this.Y(y1), x2: this.X(x2), y2: this.Y(y2), ...this.style(kind), ...extra });
  }
  poly(pts, kind = 'thick', close = true, extra = {}) {
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${this.X(x)},${this.Y(y)}`).join(' ') + (close ? ' Z' : '');
    return this.add('path', { d, ...this.style(kind), ...extra });
  }
  circle(cx, cy, r, kind = 'thick', extra = {}) {
    return this.add('circle', { cx: this.X(cx), cy: this.Y(cy), r: r * this.s, ...this.style(kind), ...extra });
  }
  text(x, y, t, { size = this.ts, anchor = 'middle', rotate = 0, weight = 'normal', fill = '#111', italic = true } = {}) {
    const e = this.add('text', {
      x: this.X(x), y: this.Y(y), 'font-size': size * this.s, 'text-anchor': anchor, fill, 'font-weight': weight,
      'font-style': italic ? 'italic' : 'normal',
      transform: rotate ? `rotate(${-rotate} ${this.X(x)} ${this.Y(y)})` : '',
    });
    e.textContent = t;
    return e;
  }
  // axe de simetrie ale unei găuri (cruce care depășește conturul cu 3 mm)
  holeAxes(cx, cy, r) {
    this.line(cx - r - 3, cy, cx + r + 3, cy, 'axis');
    this.line(cx, cy - r - 3, cx, cy + r + 3, 'axis');
  }
  // cotă liniară: p1, p2 = puncte măsurate; off = distanța liniei de cotă față de p1-p2 (cu semn)
  dim(x1, y1, x2, y2, off, label, { horizontal = null, textSide = 1, id = null, size = this.ts } = {}) {
    const g = this.el('g');
    if (id) g.setAttribute('data-id', id);
    this.layer.append(g);
    const hor = horizontal ?? Math.abs(y2 - y1) < Math.abs(x2 - x1);
    let a, b, lineA, lineB;
    if (hor) {
      const y = (off >= 0 ? Math.max(y1, y2) : Math.min(y1, y2)) + off;
      a = [x1, y]; b = [x2, y];
      lineA = [[x1, y1], [x1, y + Math.sign(off) * 2]];
      lineB = [[x2, y2], [x2, y + Math.sign(off) * 2]];
    } else {
      const x = (off >= 0 ? Math.max(x1, x2) : Math.min(x1, x2)) + off;
      a = [x, y1]; b = [x, y2];
      lineA = [[x1, y1], [x + Math.sign(off) * 2, y1]];
      lineB = [[x2, y2], [x + Math.sign(off) * 2, y2]];
    }
    const put = (e) => { g.append(e); return e; };
    const st = this.style('thin');
    const mk = (tag, at) => { const e = this.el(tag, at); return put(e); };
    // linii ajutătoare (cu o mică distanță față de contur)
    for (const [[px, py], [qx, qy]] of [lineA, lineB]) {
      const dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy) || 1;
      mk('line', { x1: this.X(px + dx / L * 1), y1: this.Y(py + dy / L * 1), x2: this.X(qx), y2: this.Y(qy), ...st });
    }
    mk('line', { x1: this.X(a[0]), y1: this.Y(a[1]), x2: this.X(b[0]), y2: this.Y(b[1]), ...st, 'marker-start': 'url(#arr)', 'marker-end': 'url(#arr)' });
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const t = this.el('text', {
      'font-size': size * this.s, 'text-anchor': 'middle', fill: '#111', 'font-style': 'italic',
      x: hor ? this.X(mx) : this.X(mx - size * 0.35), y: hor ? this.Y(my + size * 0.35 * textSide) : this.Y(my),
      transform: hor ? '' : `rotate(-90 ${this.X(mx - size * 0.35)} ${this.Y(my)})`,
    });
    t.textContent = label;
    put(t);
    return g;
  }
  // cotă de diametru/rază pe o linie înclinată (pentru găuri)
  leaderDim(x1, y1, x2, y2, label, size = this.ts) {
    this.add('line', { x1: this.X(x1), y1: this.Y(y1), x2: this.X(x2), y2: this.Y(y2), ...this.style('thin'), 'marker-start': 'url(#arr)' });
    this.line(x2, y2, x2 + label.length * size * 0.6, y2, 'thin');
    this.text(x2 + label.length * size * 0.3, y2 + size * 0.3, label, { size });
  }
  hatch(pts, spacing = 2.5) {
    // hașură la 45° într-un poligon (prin clipPath)
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    const cp = this.el('clipPath', { id });
    const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${this.X(x)},${this.Y(y)}`).join(' ') + ' Z';
    cp.append(this.el('path', { d }));
    this.svg.querySelector('defs').append(cp);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const g = this.add('g', { 'clip-path': `url(#${id})` });
    for (let k = minx - (maxy - miny); k < maxx; k += spacing) {
      const l = this.el('line', { x1: this.X(k), y1: this.Y(miny), x2: this.X(k + (maxy - miny)), y2: this.Y(maxy), ...this.style('thin') });
      g.append(l);
    }
    return g;
  }
  // marcaj numerotat (cerc cu cifră) pentru exerciții
  badge(x, y, n, { color = '#c62828', id = null } = {}) {
    const g = this.add('g', { class: 'badge', 'data-id': id ?? String(n), style: 'cursor:pointer' });
    g.append(this.el('circle', { cx: this.X(x), cy: this.Y(y), r: 3.2 * this.s, fill: '#fff', stroke: color, 'stroke-width': 0.5 * this.s }));
    const t = this.el('text', { x: this.X(x), y: this.Y(y) + 1.3 * this.s, 'font-size': 3.6 * this.s, 'text-anchor': 'middle', fill: color, 'font-weight': 'bold' });
    t.textContent = String(n);
    g.append(t);
    return g;
  }
  mount(el) { const wrap = document.createElement('div'); wrap.className = 'drawing'; wrap.append(this.svg); el.append(wrap); return wrap; }
}
