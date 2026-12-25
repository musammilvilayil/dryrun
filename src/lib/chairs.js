import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SECTORS } from '../data/data.js';

/* A moulded shell chair, built from one side curve swept across its width. */
function shell() {
  const side = new THREE.CatmullRomCurve3([[.255, .405], [.2, .437], [.06, .428], [-.1, .425], [-.2, .455], [-.25, .54], [-.275, .66], [-.315, .83]].map(([z, y]) => new THREE.Vector3(0, y, z)));
  const NU = 72, NV = 36, L = side.getLength(), T = .013, pos = [], idx = [];
  const half = new THREE.CatmullRomCurve3([.225, .238, .236, .222, .205, .212, .205, .185].map((w, i) => new THREE.Vector3(i, w, 0)));
  const at = (u, v, out) => {
    const p = side.getPointAt(u), t = side.getTangentAt(u), n = new THREE.Vector3(0, -t.z, t.y); /* toward the sitter */
    if (n.y < 0 && u < .4) n.negate();
    const d = Math.min(u, 1 - u) * L, r = u < .5 ? .085 : .1;
    let w = half.getPoint(u).y; const full = w;
    if (d < r) w -= r * (1 - Math.sqrt(1 - ((r - d) / r) ** 2));
    const curl = (Math.abs(v) * w / full) ** 3 * (.035 + .03 * Math.exp(-(((u - .55) / .16) ** 2)));
    p.x = v * w; p.addScaledVector(n, curl + (out ? T : 0));
    return p;
  };
  const row = NV + 1, N = (NU + 1) * row;
  for (const out of [1, 0]) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) pos.push(...at(i / NU, j / NV * 2 - 1, out).toArray());
  const quad = (a, b, c, d) => idx.push(a, b, d, b, c, d);
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * row + j; quad(a, a + 1, a + row + 1, a + row); quad(N + a, N + a + row, N + a + row + 1, N + a + 1); }
  for (let i = 0; i < NU; i++) { const a = i * row, b = a + NV; quad(a, a + row, N + a + row, N + a); quad(b, N + b, N + b + row, b + row); }
  for (let j = 0; j < NV; j++) { const b = NU * row + j; quad(j, N + j, N + j + 1, j + 1); quad(b, b + 1, N + b + 1, N + b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function rod(a, b, r1, r2, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, A.distanceTo(B), 20), mat);
  m.position.lerpVectors(A, B, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), A.clone().sub(B).normalize());
  return m;
}
function parts() {
  const geo = shell(), wood = new THREE.MeshStandardMaterial({ color: '#c89a68', roughness: .55 }), steel = new THREE.MeshStandardMaterial({ color: '#26262b', roughness: .4, metalness: .7 });
  return color => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: .62, clearcoat: .08, clearcoatRoughness: .6, side: THREE.DoubleSide })));
    const top = [[-.13, .415, .13], [.13, .415, .13], [.12, .42, -.12], [-.12, .42, -.12]], foot = [[-.215, 0, .225], [.215, 0, .225], [.2, 0, -.235], [-.2, 0, -.235]];
    top.forEach((t, i) => g.add(rod(t, foot[i], .017, .011, wood)));
    const mid = (i, k) => top[i].map((v, n) => v + (foot[i][n] - v) * k);
    [[0, 2], [1, 3], [0, 1], [2, 3]].forEach(([a, b]) => g.add(rod(mid(a, .12), mid(b, .5), .0045, .0045, steel), rod(mid(b, .12), mid(a, .5), .0045, .0045, steel)));
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  };
}
function stage(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .98;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .4;
  const sun = new THREE.DirectionalLight('#fff4e6', 2.3);
  sun.position.set(-3.2, 4.2, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: .5, far: 12 });
  sun.shadow.radius = 7; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: '#1a1420', opacity: .24 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(sun, floor);
  return { r, scene, sun };
}

/* Small pictures of each chair for lists and cards */
let pics;
export function thumbs() {
  return pics ||= (async () => {
    const { r, scene, sun } = stage(document.createElement('canvas')), make = parts(), cam = new THREE.PerspectiveCamera(24, 1, .1, 20), out = {};
    sun.position.set(-.7, 4.6, 1.6); r.setPixelRatio(1); r.setSize(480, 480, false); cam.position.set(1.05, 1.1, 2.3); cam.lookAt(0, .39, 0);
    for (const s of SECTORS) {
      const c = make(s.color); scene.add(c); r.render(scene, cam); out[s.id] = r.domElement.toDataURL('image/png'); scene.remove(c);
      await new Promise(f => setTimeout(f));
    }
    r.dispose(); r.forceContextLoss();
    return out;
  })();
}

export function row(canvas, start, onPick) {
  const { r, scene } = stage(canvas), make = parts(), cam = new THREE.PerspectiveCamera(26, 1, .1, 40), line = new THREE.Group();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chairs = SECTORS.map((s, i) => { const c = make(s.color); c.userData = { i, z: 0, a: 0, hop: 0 }; line.add(c); return c; });
  scene.add(line);
  let on = start, hover = -1, raf = 0, last = 0, narrow = false, born = performance.now(), shift = 0;
  const GAP = .74, x = i => (i - 3.5) * GAP;
  const goal = i => i === on ? { z: 1.5, a: .3 - (i - 3.5) * .09 } : { z: 0, a: (i < on ? .42 : -.42) + (i === hover ? .3 * (i < on ? 1 : -1) : 0) };
  chairs.forEach((c, i) => { const g = goal(i); c.userData.z = g.z; c.userData.a = still ? g.a : g.a + 2.4; });
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const k = still ? 1 : 1 - Math.exp(-dt * 6.5); let moving = false;
    chairs.forEach((c, i) => {
      const u = c.userData, g = goal(i), wait = !still && t - born < i * 70;
      if (!wait) { u.z += (g.z - u.z) * k; u.a += (g.a - u.a) * k; }
      if (wait || Math.abs(g.z - u.z) + Math.abs(g.a - u.a) > .0015) moving = true;
      c.position.set(x(i) * (1 - .17 * u.z / 1.5), Math.sin(Math.min(1, Math.max(0, u.z / 1.5)) * Math.PI) * (still ? 0 : .05), u.z); c.rotation.y = u.a;
    });
    const want = narrow ? -x(on) * .83 : 0; shift += (want - shift) * k; if (Math.abs(want - shift) > .0015) moving = true;
    line.position.x = shift;
    r.render(scene, cam);
    raf = moving ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false);
    cam.aspect = w / h; narrow = w / h < 1.15;
    const wide = narrow ? 1.9 : 6.15, dist = Math.max(narrow ? 4.6 : 5.2, wide / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect));
    const tall = 2 * dist * Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(0, 1.25, dist + .4); cam.lookAt(0, tall * (narrow ? .2 : .215), 0); cam.updateProjectionMatrix(); wake();
  }
  const ray = new THREE.Raycaster(), hit = e => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    let o = ray.intersectObjects(chairs)[0]?.object; while (o && o.parent !== line) o = o.parent;
    return o ? o.userData.i : -1;
  };
  const move = e => { const h = hit(e); if (h !== hover) { hover = h; canvas.style.cursor = h < 0 ? '' : 'pointer'; wake(); } };
  const click = e => { const h = hit(e); if (h >= 0) onPick(h); };
  canvas.addEventListener('pointermove', move); canvas.addEventListener('click', click);
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  return { pick(i) { on = i; wake(); }, stop() { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('click', click); r.dispose(); } };
}
