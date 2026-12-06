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
    this.clock = new THREE.Clock();
    r.setAnimationLoop(() => this._frame());
  }

  addBench(kind) {
    const g = new THREE.Group();
    const topMat = kind === 'lab' ? MAT.varnishedWood() : MAT.wood();
    const top = new THREE.Mesh(new RoundedBoxGeometry(1700, 45, 850, 3, 4), topMat);
    top.position.y = -22.5;
    top.receiveShadow = true;
    g.add(top);
    const legMat = MAT.castIronPainted(0x34495e);
    for (const [x, z] of [[-800, -380], [800, -380], [-800, 380], [800, 380]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(50, 820, 50), legMat);
      leg.position.set(x, -455, z);
      leg.castShadow = true;
      g.add(leg);
    }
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
