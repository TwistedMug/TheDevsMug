// Hero scene: a mirrorless vlog camera, a robot arm, an open laptop and puzzle pieces
// floating behind the name. Every object wanders freely, bounces off the edges and is pushed away by the cursor.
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
scene.add(new THREE.HemisphereLight(0xeef1f5, 0x202226, 1.4));
const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(-4, 6, 8); scene.add(key);
const rim = new THREE.DirectionalLight(0xff5b23, 2.4); rim.position.set(5, -2, -6); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffffff, 1.1); fill.position.set(3, 1, 10); scene.add(fill);
const back = new THREE.DirectionalLight(0xffffff, 2.0); back.position.set(-6, 3, -6); scene.add(back);   // white rim lifts silhouettes off the black

// materials
const M = {
  body: new THREE.MeshStandardMaterial({ color: 0x4a4d54, roughness: 0.5, metalness: 0.2 }),
  black: new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.4, metalness: 0.3 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x0a1018, roughness: 0.05, metalness: 0.9 }),
  metal: new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.3, metalness: 0.7 }),
  alu: new THREE.MeshStandardMaterial({ color: 0xb4b8bf, roughness: 0.35, metalness: 0.6 }),
  hot: new THREE.MeshStandardMaterial({ color: 0xff5b23, roughness: 0.45, metalness: 0.2 }),
  arm: new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.32, metalness: 0.05 }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.6, metalness: 0.05 }),
};
const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 });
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

// --- collaborative robot arm: white links, round joint housings with orange rings, steel tool flange ---
function makeArm() {
  const g = new THREE.Group(), a = new THREE.Group(); g.add(a); a.position.y = -1.25;
  const Z = (geo) => geo.rotateX(Math.PI / 2);                                       // cylinder axis toward the viewer
  const joint = (par, r, depth) => {
    par.add(mesh(Z(new THREE.CylinderGeometry(r, r, depth, 40)), M.arm));
    [1, -1].forEach(sd => {
      par.add(mesh(Z(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.05, 40)), M.hot, 0, 0, sd * (depth / 2 + 0.02)));   // orange ring
      par.add(mesh(Z(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.06, 40)), M.arm, 0, 0, sd * (depth / 2 + 0.035)));   // white cap
    });
  };
  const link = (par, dx, dy, r) => {
    const o = mesh(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy), 32), M.arm, dx / 2, dy / 2, 0);
    o.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; par.add(o);
  };
  const pivot = (par, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); par.add(p); return p; };
  a.add(mesh(new THREE.CylinderGeometry(0.26, 0.42, 0.32, 40), M.arm, 0, 0.16, 0));          // flared base (fixed)
  a.add(mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.03, 40), M.black, 0, 0.015, 0));
  const yaw = pivot(a, 0, 0.32);                                                          // base turns about the vertical axis
  yaw.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 32), M.arm, 0, 0.23, 0));          // column
  const sh = pivot(yaw, 0, 0.48); joint(sh, 0.3, 0.46); link(sh, 0.85, 0.8, 0.19);          // shoulder + lower arm
  const el = pivot(sh, 0.85, 0.8); joint(el, 0.28, 0.42); link(el, -1.1, 0.65, 0.17);       // elbow + upper arm
  const wr = pivot(el, -1.1, 0.65); joint(wr, 0.22, 0.36);                                  // wrist
  const head = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 32), M.arm, -0.25, 0, 0); head.rotation.z = Math.PI / 2; wr.add(head);
  const tool = pivot(wr, -0.5, 0);                                                         // tool flange spins on its own axis
  const ring = mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.04, 32), M.hot, 0.03, 0, 0); ring.rotation.z = Math.PI / 2; tool.add(ring);
  const fl = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 32), M.metal, -0.07, 0, 0); fl.rotation.z = Math.PI / 2; tool.add(fl);
  [[0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]].forEach(([y, z]) => tool.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 8).rotateZ(Math.PI / 2), M.black, -0.16, y, z)));   // bolt heads show the spin

  // motion: like a real controller, all joints start together, ease in and out, arrive together, then hold
  const J = [[yaw, "y", -0.7, 0.7], [sh, "z", -0.35, 0.3], [el, "z", -0.45, 0.45], [wr, "z", -0.7, 0.7], [tool, "x", -3.14, 3.14]];
  let from = J.map(() => 0), to = from.slice(), t = 0, dur = 1, hold = 0.5;
  const pick = () => { from = J.map(([o, ax]) => o.rotation[ax]); to = J.map(([, , lo, hi]) => lo + Math.random() * (hi - lo)); t = 0; dur = 1.3 + Math.random() * 1.1; hold = 0.5 + Math.random() * 1.2; };
  g.userData.anim = (dt) => {
    t += dt / 60;
    if (t > dur + hold) pick();
    const u = Math.min(1, t / dur), e = u * u * u * (u * (6 * u - 15) + 10);           // smootherstep: no jerk at start or stop
    J.forEach(([o, ax], i) => { o.rotation[ax] = from[i] + (to[i] - from[i]) * e; });
  };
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
    rot: new THREE.Vector3(...(opt.rot || [0, 0, 0])), home: new THREE.Vector3(...(opt.rot || [0, 0, 0])), ang: new THREE.Vector3(), kick: new THREE.Vector3(), bob: Math.random() * 6.28, drift: !!opt.drift, dv: new THREE.Vector2((Math.random() - 0.5) * 0.004, (Math.random() - 0.5) * 0.004), r: opt.r || 1,
    vx: 0, vy: 0, tv: new THREE.Vector2(), cruise: opt.drift ? 0.0016 : 0.0007 });
  const it = items[items.length - 1];
  it.r0 = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere()).radius / scale * (opt.drift ? 0.78 : 0.62);   // a tight circle: boxy shapes overlap their sphere less
  newCourse(it);
};
function newCourse(it) { const a = Math.random() * 6.283; it.tv.set(Math.cos(a), Math.sin(a)).multiplyScalar(it.cruise * (0.6 + Math.random() * 0.8)); }
add(makeCamera(), -0.62, 0.38, 1.25, { rot: [0.25, 0.6, -0.08], spin: [0.0008, 0.0018, 0.0004], r: 1.6 });
add(makeArm(), 0.66, -0.2, 1.2, { rot: [0.08, -0.35, 0], spin: [0.0006, -0.0016, 0.0005], r: 1.5 });
add(makeLaptop(), -0.18, -0.62, 1.05, { rot: [0.5, 0.45, 0], spin: [0.0004, 0.0012, 0.0002], z: -0.3, r: 1.7 });
const pieceMats = [M.white, M.alu, M.hot, M.white, M.body];
for (let i = 0; i < 16; i++) {
  const p = withEdges(new THREE.Mesh(pieceGeometry(i * 37 + 5), pieceMats[i % pieceMats.length]));
  let nx, ny; do { nx = Math.random() * 1.9 - 0.95; ny = Math.random() * 1.8 - 0.9; } while (Math.abs(nx) < 0.3 && Math.abs(ny) < 0.25);
  add(p, nx, ny, 0.22 + Math.random() * 0.2, { rot: [Math.random() * 6, Math.random() * 6, Math.random() * 6], spin: [(Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.008], drift: true, z: Math.random() * 0.8 - 0.4, r: 0.5 });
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
  return new THREE.Vector3(it.nx * halfW * 0.85, it.ny * halfH * 0.85, it.z);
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
    if (Math.random() < 0.003 * dt) newCourse(it);                                    // wander: change course now and then
    it.vx += (it.tv.x - it.vx) * 0.01 * dt; it.vy += (it.tv.y - it.vy) * 0.01 * dt;  // ease back to cruise after a push
    if (ptr.on && atTop) {
      v3.copy(it.obj.position).project(cam);
      const sx = rect.left + (v3.x + 1) / 2 * rect.width, sy = rect.top + (1 - v3.y) / 2 * rect.height;
      const dx = sx - ptr.x, dy = sy - ptr.y, d = Math.hypot(dx, dy), R = 120 + 90 * it.r * it.obj.scale.x;
      if (d < R && d > 0.1) {
        const f = (1 - d / R) ** 2 * dt * (it.drift ? 1.6 : 0.7);                   // px per frame; big objects are heavier
        it.vx += dx / d * f / (halfW * 0.85 * pxPerUnit); it.vy -= dy / d * f / (halfH * 0.85 * pxPerUnit);
        it.kick.z += (dx / d) * (it.drift ? 0.0006 : 0.00025) * dt;
      }
    }
    it.nx += it.vx * dt; it.ny += it.vy * dt;
    if (Math.abs(it.nx) > 1) { it.nx = Math.sign(it.nx); it.vx = -it.vx * 0.6; it.tv.x = -Math.sign(it.nx) * Math.abs(it.tv.x); }   // bounce off the edges
    if (Math.abs(it.ny) > 1) { it.ny = Math.sign(it.ny); it.vy = -it.vy * 0.6; it.tv.y = -Math.sign(it.ny) * Math.abs(it.tv.y); }
  }
  collide();
  for (const it of items) {
    const h = home(it);
    it.bob += 0.012 * dt;
    it.obj.position.set(h.x, h.y + Math.sin(it.bob) * 0.08, h.z);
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
    it.obj.userData.anim?.(dt);
  }
}
// --- collisions: every object is a circle in the screen plane; overlaps are pushed apart and velocities bounce ---
function collide() {
  const AX = halfW * 0.85, AY = halfH * 0.85;
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const ra = a.r0 * a.obj.scale.x, rb = b.r0 * b.obj.scale.x;
      const dx = (b.nx - a.nx) * AX, dy = (b.ny - a.ny) * AY, d = Math.hypot(dx, dy), min = ra + rb;
      if (d >= min || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, ma = ra * ra, mb = rb * rb, sum = ma + mb, over = min - d;
      a.nx -= nx * over * (mb / sum) / AX; a.ny -= ny * over * (mb / sum) / AY;     // heavier objects move less
      b.nx += nx * over * (ma / sum) / AX; b.ny += ny * over * (ma / sum) / AY;
      if (pass) continue;
      const rv = (b.vx - a.vx) * AX * nx + (b.vy - a.vy) * AY * ny;                  // closing speed along the contact normal
      if (rv >= 0) continue;
      const imp = -(1 + 0.75) * rv / (1 / ma + 1 / mb);                               // restitution 0.75: a soft bounce
      a.vx -= imp / ma * nx / AX; a.vy -= imp / ma * ny / AY;
      b.vx += imp / mb * nx / AX; b.vy += imp / mb * ny / AY;
      const tw = Math.min(0.02, -rv * 0.15);                                          // a glancing hit makes things tumble
      a.kick.z -= tw * (a.drift ? 1 : 0.3); b.kick.z += tw * (b.drift ? 1 : 0.3);
      a.tv.set(a.vx, a.vy).setLength(a.cruise); b.tv.set(b.vx, b.vy).setLength(b.cruise);   // carry on in the new direction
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
