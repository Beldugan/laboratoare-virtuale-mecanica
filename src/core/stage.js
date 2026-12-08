// Scena 3D comună: banc de atelier, lumină de atelier, reflexii realiste,
// orbitare / zoom cu mouse sau atingere, selecție de piese, etichete.
// Unitatea de lungime: 1 = 1 mm.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import workshopHdr from '@pmndrs/assets/hdri/workshop.exr.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as MAT from './materials.js';

export class Stage {
  constructor(container, { bench = 'wood', target = [0, 30, 0], camPos = [220, 260, 340], minDist = 60, maxDist = 1400 } = {}) {
    this.container = container;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(r.domElement);

    const scene = this.scene = new THREE.Scene();
    scene.background = new THREE.Color(0x24282c);
    scene.fog = new THREE.Fog(0x24282c, 1800, 4200);

    // mediu: panoramă HDR a unui atelier real (Poly Haven, CC0) -> reflexii reale pe metal
    const pmrem = new THREE.PMREMGenerator(r);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture; // provizoriu
    scene.environmentIntensity = 0.9;
    new EXRLoader().load(workshopHdr, (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = t;
      scene.background = t;
      scene.backgroundBlurriness = 0.35;
      scene.backgroundIntensity = 0.55;
      scene.fog = null;
      this.envReady = true;
    });

    this.camera = new THREE.PerspectiveCamera(35, 1, 5, 8000);
    this.camera.position.set(...camPos);

    const c = this.controls = new OrbitControls(this.camera, r.domElement);
    c.target.set(...target);
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.minDistance = minDist;
    c.maxDistance = maxDist;
    c.maxPolarAngle = Math.PI * 0.49;

    // lumini: tavan de atelier (lumină caldă difuză) + fereastră (cheie, cu umbre)
    scene.add(new THREE.HemisphereLight(0xf3efe6, 0x3a3530, 0.55));
    const key = this.keyLight = new THREE.DirectionalLight(0xfff4e3, 2.2);
    key.position.set(-420, 900, 520);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -600; key.shadow.camera.right = 600;
    key.shadow.camera.top = 600; key.shadow.camera.bottom = -600;
    key.shadow.camera.near = 100; key.shadow.camera.far = 2500;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.6;
    key.shadow.radius = 4;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
    fill.position.set(600, 300, -400);
    scene.add(fill);

    if (bench) this.addBench(bench);

    this.pickables = new Map();
    this.labels = [];
    this.updaters = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hovered = null;
    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'lbl-layer';
    container.appendChild(this.labelLayer);

    this._bindPointer();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(container);
    this.resize();
    // vedere fixă pentru capturi de ecran: #cam=x,y,z,tx,ty,tz
    const cm = /cam=([-\d.,]+)/.exec(location.hash);
    if (cm) { const v = cm[1].split(',').map(Number); this.camera.position.set(v[0], v[1], v[2]); c.target.set(v[3], v[4], v[5]); c.maxDistance = 9000; c.minPolarAngle = 0; }
    this.clock = new THREE.Clock();
    r.setAnimationLoop(() => this._frame());
  }

  // masa de laborator (după modelul din laboratorul școlii): blat stratificat gri deschis cu cant gri,
  // cadru din țeavă pătrată 40 × 40 vopsită în câmp electrostatic, panou frontal dublu pe latura din spate,
  // traverse jos pe laturile scurte, picioare cu tălpi reglabile, cârlig lateral. Blatul este la y = 0.
  addBench() {
    const g = new THREE.Group();
    const L = 1700, B = 850, T = 28, H = 780; // lungime, adâncime, grosimea blatului, înălțimea mesei
    const frame = MAT.powderCoat(0xbfc2c4), panel = MAT.powderCoat(0x9fa3a6), edge = MAT.plastic(0x767b7f, 0.55);
    const top = new THREE.Mesh(new THREE.BoxGeometry(L, T, B), [edge, edge, MAT.laminate(), edge, edge, edge]);
    top.position.y = -T / 2;
    g.add(top);
    const box = (w, h, d, x, y, z, m = frame) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(2, w / 4, h / 4, d / 4)), m); o.position.set(x, y, z); g.add(o); return o; };
    const t = 40, yTop = -T, yFloor = -H, xl = L / 2 - 70, zl = B / 2 - 45;
    const legH = yTop - yFloor - 14;
    for (const x of [-xl, xl]) for (const z of [-zl, zl]) {
      box(t, legH, t, x, yFloor + 14 + legH / 2, z);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(15, 17, 14, 24), MAT.rubber(0x1a1a1a)); foot.position.set(x, yFloor + 7, z); g.add(foot);
    }
    // ramele de sub blat: lonjeroane pe lungime și traverse pe laturile scurte
    for (const z of [-zl, zl]) box(2 * xl - t, 40, 25, 0, yTop - 20, z);
    for (const x of [-xl, xl]) {
      box(25, 40, 2 * zl - t, x, yTop - 20, 0);
      box(25, 30, 2 * zl - t, x, yFloor + 150, 0); // traversa de jos
    }
    // panoul dublu (tablă îndoită) pe latura din spate, prins pe fața exterioară a picioarelor
    const zp = -zl - t / 2 - 2;
    const panou = (h, yc) => {
      box(2 * xl + t - 6, h, 3, 0, yc, zp, panel);
      box(2 * xl + t - 6, 3, 16, 0, yc + h / 2 - 1.5, zp + 8, panel); // marginile îndoite
      box(2 * xl + t - 6, 3, 16, 0, yc - h / 2 + 1.5, zp + 8, panel);
    };
    panou(190, yTop - 18 - 95);
    panou(210, yTop - 330 - 105);
    // cârligul pentru geantă / laveta, pe traversa din stânga
    const hook = new THREE.Mesh(new THREE.TorusGeometry(9, 2.2, 10, 24, Math.PI * 1.3), MAT.steelSatin());
    hook.rotation.set(0, Math.PI / 2, Math.PI * 0.85); hook.position.set(-xl - 14, yTop - 52, zl - 120); g.add(hook);
    const hk = box(4, 30, 4, -xl - 14, yTop - 34, zl - 129, MAT.steelSatin());
    hk.castShadow = true;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.scene.add(g);
    this.bench = g;
    return g;
  }

  add(obj, { shadows = true } = {}) {
    if (shadows) obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.scene.add(obj);
    return obj;
  }

  // face un obiect selectabil; onPick(obj, hitPoint)
  pickable(obj, onPick, { hover = true } = {}) {
    obj.traverse((o) => {
      if (o.isMesh) {
        o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
        o.userData._emis = true;
      }
    });
    this.pickables.set(obj, { onPick, hover });
    return obj;
  }
  unpickable(obj) { this.pickables.delete(obj); }

  setTint(obj, hex, intensity = 0.35) {
    obj.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m.emissive) continue;
        if (hex == null) { m.emissive.set(0x000000); m.emissiveIntensity = 1; }
        else { m.emissive.set(hex); m.emissiveIntensity = intensity; }
      }
    });
  }

  _rootOf(o) {
    while (o) { if (this.pickables.has(o)) return o; o = o.parent; }
    return null;
  }

  _hit(ev) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const roots = [...this.pickables.keys()].filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(roots, true).filter((h) => h.object.visible);
    for (const h of hits) {
      const root = this._rootOf(h.object);
      if (root) return { root, point: h.point, object: h.object, face: h.face };
    }
    return null;
  }

  _bindPointer() {
    const el = this.renderer.domElement;
    let down = null;
    el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    el.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      if (moved < 6 && performance.now() - down.t < 600) {
        const h = this._hit(e);
        if (h) this.pickables.get(h.root).onPick(h.root, h.point, h.object, h.face);
      }
      down = null;
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const h = this._hit(e);
      const root = h && this.pickables.get(h.root).hover ? h.root : null;
      if (root !== this.hovered) {
        if (this.hovered && !this.hovered.userData.locked) this.setTint(this.hovered, null);
        this.hovered = root;
        if (root && !root.userData.locked) this.setTint(root, 0x3a6ea5, 0.45);
        el.style.cursor = root ? 'pointer' : 'grab';
      }
    });
  }

  // etichetă HTML ancorată pe un punct 3D (local obiectului)
  label(obj, text, { offset = [0, 0, 0], cls = '' } = {}) {
    const el = document.createElement('div');
    el.className = `lbl ${cls}`;
    el.textContent = text;
    this.labelLayer.appendChild(el);
    const L = { obj, el, offset: new THREE.Vector3(...offset) };
    this.labels.push(L);
    return {
      el,
      set: (t) => { el.textContent = t; },
      remove: () => { el.remove(); this.labels = this.labels.filter((x) => x !== L); },
    };
  }
  clearLabels() { this.labels.forEach((l) => l.el.remove()); this.labels = []; }

  // mișcare lină a camerei spre un obiect
  focus(target, { dist = null, dir = null, ms = 900 } = {}) {
    const box = new THREE.Box3().setFromObject(target);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const d = dist ?? Math.max(size * 1.6, 120);
    const direction = dir ? new THREE.Vector3(...dir).normalize()
      : this.camera.position.clone().sub(this.controls.target).normalize();
    const toPos = center.clone().add(direction.multiplyScalar(d));
    this.tween(this.camera.position.clone(), toPos, this.controls.target.clone(), center, ms);
  }
  view(pos, target, ms = 900) {
    this.tween(this.camera.position.clone(), new THREE.Vector3(...pos), this.controls.target.clone(), new THREE.Vector3(...target), ms);
  }
  tween(p0, p1, t0, t1, ms) {
    const start = performance.now();
    this._tween = (now) => {
      const k = Math.min(1, (now - start) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      this.camera.position.lerpVectors(p0, p1, e);
      this.controls.target.lerpVectors(t0, t1, e);
      if (k >= 1) this._tween = null;
    };
  }

  onFrame(fn) { this.updaters.push(fn); }

  resize() {
    const w = this.container.clientWidth || 800, h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _frame() {
    const now = performance.now();
    const dt = this.clock.getDelta();
    if (this._tween) this._tween(now);
    this.updaters.forEach((f) => f(dt, now));
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    if (this.labels.length) {
      const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
      const v = new THREE.Vector3();
      for (const L of this.labels) {
        if (!L.obj.visible) { L.el.style.display = 'none'; continue; }
        v.copy(L.offset);
        L.obj.localToWorld(v);
        v.project(this.camera);
        const behind = v.z > 1;
        L.el.style.display = behind ? 'none' : '';
        L.el.style.transform = `translate(-50%,-50%) translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
      }
    }
  }
}
