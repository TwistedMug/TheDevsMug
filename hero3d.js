// Hero scene: a mirrorless vlog camera, a robotic hand, an open laptop and puzzle pieces
// floating behind the name. Pieces are pushed away from the cursor and drift back.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const cv = document.getElementById("obj");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power" }); }
catch (e) { cv.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
cam.position.set(0, 0, 12);

// light: cool key from top-left, warm orange rim from behind-right, soft fill
scene.add(new THREE.HemisphereLight(0xdfe4ea, 0x0a0a0a, 0.7));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 8); scene.add(key);
const rim = new THREE.DirectionalLight(0xff5b23, 2.4); rim.position.set(5, -2, -6); scene.add(rim);

// materials
const M = {
  body: new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.55, metalness: 0.25 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.4, metalness: 0.4 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x0a1018, roughness: 0.05, metalness: 0.9 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.3, metalness: 0.9 }),
  alu: new THREE.MeshStandardMaterial({ color: 0x6d7178, roughness: 0.35, metalness: 0.85 }),
  hot: new THREE.MeshStandardMaterial({ color: 0xff5b23, roughness: 0.45, metalness: 0.2 }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.6, metalness: 0.05 }),
};
const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const withEdges = (o) => { o.traverse(c => { if (c.isMesh) c.add(new THREE.LineSegments(new THREE.EdgesGeometry(c.geometry, 35), edgeMat)); }); return o; };

// --- camera: compact mirrorless vlog body, flip screen, mic, zoom lens ---
function makeCamera() {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(1.5, 0.82, 0.46, 3, 0.07), M.body));
  g.add(mesh(new RoundedBoxGeometry(0.36, 0.78, 0.36, 3, 0.1), M.black, 0.6, -0.02, 0.24));       // grip
  g.add(mesh(new RoundedBoxGeometry(0.08, 0.7, 0.62, 2, 0.03), M.black, -0.8, 0, 0.02));          // flip screen open to the side
  const mic = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 20), M.black, -0.15, 0.5, 0.02); mic.rotation.z = Math.PI / 2; g.add(mic);
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 24), M.metal, 0.42, 0.45, 0));             // mode dial
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), M.hot, 0.62, 0.43, 0.1));           // record button
  const lens = new THREE.Group(); lens.position.set(-0.1, -0.04, 0.23);
  [[0.34, 0.06, 0, M.metal], [0.31, 0.32, 0.19, M.black], [0.33, 0.12, 0.4, M.black], [0.315, 0.02, 0.47, M.hot], [0.3, 0.12, 0.54, M.black]]
    .forEach(([r, h, z, m]) => { const c = mesh(new THREE.CylinderGeometry(r, r, h, 40), m, 0, 0, z + h / 2); c.rotation.x = Math.PI / 2; lens.add(c); });
  const glass = mesh(new THREE.CircleGeometry(0.24, 40), M.glass, 0, 0, 0.665); lens.add(glass);
  g.add(lens);
  return withEdges(g);
}

// --- robotic hand: palm, four three-joint fingers, opposable thumb ---
function makeHand() {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(0.9, 0.95, 0.26, 3, 0.06), M.alu));
  g.add(mesh(new RoundedBoxGeometry(0.5, 0.42, 0.3, 2, 0.05), M.black, 0, -0.66, 0));              // wrist block
  const wrist = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 24), M.metal, 0, -1.05, 0); g.add(wrist);
  const seg = (len) => { const s = new THREE.Group(); s.add(mesh(new THREE.SphereGeometry(0.085, 16, 12), M.hot)); s.add(mesh(new RoundedBoxGeometry(0.15, len, 0.15, 2, 0.04), M.metal, 0, len / 2 + 0.06, 0)); return s; };
  const finger = (x, lens, curl) => {
    let parent = g, y = 0.5;
    lens.forEach((len, i) => { const s = seg(len); s.position.set(i ? 0 : x, i ? lens[i - 1] + 0.12 : y, 0); s.rotation.x = -curl * (i + 1) * 0.35; parent.add(s); parent = s; });
  };
  finger(-0.33, [0.34, 0.24, 0.18], 0.5); finger(-0.11, [0.4, 0.28, 0.2], 0.35); finger(0.11, [0.38, 0.27, 0.19], 0.45); finger(0.33, [0.3, 0.21, 0.16], 0.6);
  const th = new THREE.Group(); th.position.set(0.47, -0.15, 0.05); th.rotation.z = -0.9; g.add(th);
  let p = th; [0.3, 0.22].forEach((len, i) => { const s = seg(len); s.position.y = i ? 0.42 : 0; s.rotation.x = -0.3; p.add(s); p = s; });
  return withEdges(g);
}

// --- open laptop with a screen of abstract code lines ---
function makeLaptop() {
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(2, 0.07, 1.36, 2, 0.03), M.alu));
  g.add(mesh(new THREE.BoxGeometry(1.7, 0.01, 0.6), M.black, 0, 0.04, -0.2));                        // keyboard
  g.add(mesh(new THREE.BoxGeometry(0.62, 0.01, 0.38), M.black, 0, 0.04, 0.43));                       // trackpad
  const lid = new THREE.Group(); lid.position.set(0, 0.035, -0.68); lid.rotation.x = -0.32; g.add(lid);
  lid.add(mesh(new RoundedBoxGeometry(2, 1.32, 0.05, 2, 0.02), M.alu, 0, 0.66, 0));
  const c = document.createElement("canvas"); c.width = 512; c.height = 320; const x = c.getContext("2d");
  x.fillStyle = "#0b0c0e"; x.fillRect(0, 0, 512, 320);
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const ind = (rnd() * 4 | 0) * 22; x.fillStyle = i % 5 === 2 ? "#ff5b23" : "rgba(233,230,223,.55)"; x.fillRect(28 + ind, 22 + i * 17, 60 + rnd() * 260, 7); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const screen = mesh(new THREE.PlaneGeometry(1.84, 1.15), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.68, 0.03); lid.add(screen);
  return withEdges(g);
}

// --- puzzle piece: square with two tabs and two blanks, extruded and bevelled ---
function pieceGeometry(seed) {
  const sh = new THREE.Shape();
  // classic jigsaw edge from a to b; out = +1 knob, -1 hole
  const side = (ax, ay, bx, by, out) => {
    const dx = bx - ax, dy = by - ay, nx = dy * out, ny = -dx * out;
    const P = (u, v) => [ax + dx * u + nx * v, ay + dy * u + ny * v];
    sh.lineTo(...P(0.36, 0));
    sh.bezierCurveTo(...P(0.42, 0.04), ...P(0.3, 0.24), ...P(0.5, 0.25));
    sh.bezierCurveTo(...P(0.7, 0.24), ...P(0.58, 0.04), ...P(0.64, 0));
    sh.lineTo(bx, by);
  };
  const o = [0, 1, 2, 3].map(i => ((seed >> i) & 1 ? 1 : -1));
  sh.moveTo(-0.5, -0.5);
  side(-0.5, -0.5, 0.5, -0.5, o[0]); side(0.5, -0.5, 0.5, 0.5, o[1]); side(0.5, 0.5, -0.5, 0.5, o[2]); side(-0.5, 0.5, -0.5, -0.5, o[3]);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2, curveSegments: 12 });
  g.center(); return g;
}

// --- build scene items ---
const items = [];
const add = (obj, nx, ny, scale, opt = {}) => {
  obj.scale.setScalar(scale); scene.add(obj);
  items.push({ obj, nx, ny, z: opt.z || 0, off: new THREE.Vector3(), vel: new THREE.Vector3(), spin: new THREE.Vector3(...(opt.spin || [0.002, 0.003, 0.001])),
    rot: new THREE.Vector3(...(opt.rot || [0, 0, 0])), home: new THREE.Vector3(...(opt.rot || [0, 0, 0])), ang: new THREE.Vector3(), kick: new THREE.Vector3(), bob: Math.random() * 6.28, drift: !!opt.drift, dv: new THREE.Vector2((Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004), r: opt.r || 1 });
};
add(makeCamera(), -0.62, 0.38, 1.25, { rot: [0.25, 0.6, -0.08], spin: [0.0008, 0.0018, 0.0004], r: 1.6 });
add(makeHand(), 0.66, -0.2, 1.05, { rot: [0.2, -0.5, 0.25], spin: [0.0006, -0.0016, 0.0005], r: 1.5 });
add(makeLaptop(), -0.18, -0.62, 1.05, { rot: [0.5, 0.45, 0], spin: [0.0004, 0.0012, 0.0002], z: -1, r: 1.7 });
const pieceMats = [M.body, M.body, M.alu, M.white, M.hot];
for (let i = 0; i < 16; i++) {
  const p = withEdges(new THREE.Mesh(pieceGeometry(i * 37 + 5), pieceMats[i % pieceMats.length]));
  let nx, ny; do { nx = Math.random() * 1.9 - 0.95; ny = Math.random() * 1.8 - 0.9; } while (Math.abs(nx) < 0.3 && Math.abs(ny) < 0.25);
  add(p, nx, ny, 0.22 + Math.random() * 0.2, { rot: [Math.random() * 6, Math.random() * 6, Math.random() * 6], spin: [(Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.008], drift: true, z: Math.random() * 3 - 1.5, r: 0.5 });
}

// --- layout: map normalised positions to the visible area; on tall screens pull things in ---
let W = 1, H = 1, halfW = 1, halfH = 1, pxPerUnit = 1;
const resize = () => {
  W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
  renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z; halfW = halfH * cam.aspect;
  pxPerUnit = H / (2 * halfH);
  const k = Math.min(1, cam.aspect * 0.9 + 0.1);                                  // shrink objects on portrait screens
  items.forEach(it => { it.k = it.drift ? 1 : Math.max(0.5, k); });
};
const home = (it) => {
  const portrait = cam.aspect < 0.8;
  let nx = it.nx, ny = it.ny;
  if (portrait && !it.drift) { nx *= 0.55; ny = ny > 0 ? Math.max(ny, 0.62) : Math.min(ny, -0.6); }   // stack above and below the name
  return new THREE.Vector3(nx * halfW * 0.82, ny * halfH * 0.82, it.z);
};

// --- pointer repel ---
const ptr = { x: -1e4, y: -1e4, on: false };
addEventListener("pointermove", e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; }, { passive: true });
addEventListener("pointerleave", () => { ptr.on = false; });
document.addEventListener("pointerout", e => { if (!e.relatedTarget) ptr.on = false; });
const v3 = new THREE.Vector3();
const hero = document.getElementById("hero");

let vis = true, last = performance.now();
new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
const ro = new ResizeObserver(() => { resize(); render(0); }); ro.observe(cv);

function step(dt) {
  const rect = cv.getBoundingClientRect();
  const atTop = hero.getBoundingClientRect().top > -40;                          // only repel before the zoom starts
  for (const it of items) {
    const h = home(it);
    if (it.drift) {                                                                  // slow random wander, bounded
      it.nx += it.dv.x * dt; it.ny += it.dv.y * dt;
      if (Math.abs(it.nx) > 1) it.dv.x *= -1; if (Math.abs(it.ny) > 1) it.dv.y *= -1;
      if (Math.random() < 0.004) it.dv.set((Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004);
    }
    if (ptr.on && atTop) {
      v3.copy(it.obj.position).project(cam);
      const sx = rect.left + (v3.x + 1) / 2 * rect.width, sy = rect.top + (1 - v3.y) / 2 * rect.height;
      const dx = sx - ptr.x, dy = sy - ptr.y, d = Math.hypot(dx, dy), R = 120 + 90 * it.r * it.obj.scale.x;
      if (d < R && d > 0.1) {
        const f = (1 - d / R) ** 2 * 0.9 * dt / pxPerUnit * 40;
        const m = it.drift ? 1 : 0.45;                                               // big objects are heavier
        it.vel.x += dx / d * f * m; it.vel.y -= dy / d * f * m;
        it.kick.z += (dx / d) * (it.drift ? 0.0006 : 0.00025) * dt;
      }
    }
    it.vel.addScaledVector(it.off, -0.012 * dt);                                     // spring home
    it.vel.multiplyScalar(Math.pow(0.9, dt));
    it.off.addScaledVector(it.vel, dt);
    it.bob += 0.012 * dt;
    it.obj.position.set(h.x + it.off.x, h.y + it.off.y + Math.sin(it.bob) * 0.08, h.z);
    it.obj.scale.setScalar((it.base ??= it.obj.scale.x) * it.k);
    if (it.drift) {                                                                 // pieces tumble freely
      it.rot.addScaledVector(it.spin, dt).addScaledVector(it.kick, dt);
      it.kick.multiplyScalar(Math.pow(0.97, dt));
    } else {                                                                        // big objects sway about their hero angle
      it.ang.addScaledVector(it.kick, dt);
      it.kick.addScaledVector(it.ang, -0.004 * dt).multiplyScalar(Math.pow(0.97, dt));
      it.rot.set(it.home.x + it.ang.x + Math.sin(it.bob * 0.7) * 0.06,
                 it.home.y + it.ang.y + Math.sin(it.bob * 0.45 + 1) * 0.22,
                 it.home.z + it.ang.z + Math.sin(it.bob * 0.6 + 2) * 0.05);
    }
    it.obj.rotation.set(it.rot.x, it.rot.y, it.rot.z);
  }
}
function render(dt) { if (dt) step(dt); renderer.render(scene, cam); }
const loop = (now) => {
  const dt = Math.min(3, (now - last) / 16.67); last = now;
  if (vis && !document.hidden) render(dt);
  requestAnimationFrame(loop);
};
resize(); step(0.0001); render(0);
if (!calm) requestAnimationFrame(loop);
