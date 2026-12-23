/* Copied from the agreed mockup by tools/extract-mockup.js, then made real by hand */

/* ================= the 3D hunter (three.js), built in code ================= */
import * as THREE from 'three';
import { makeGarments } from './garments.js';

const PI = Math.PI, V3 = THREE.Vector3;
const SL = ['head', 'chest', 'hands', 'legs', 'feet', 'back', 'main', 'off', 'neck', 'ring'];
const SIDES = [['R', -1], ['L', 1]];   // the hunter faces +z: his right side is -x
// the scene follows the look (Ember by default, Tino 23 Dec): amber rims, circle and sparks in Ember; the blue row is the locked blue.
// Gear keeps its own colours. fit.html sets no look, so the fit check always runs in blue.
const EMB = window.LOOK === 'ember';
const P3 = EMB
  ? { hemi: 0xffa066, ground: 0x0c0705, key: 0xfff0e2, rimA: 0xff8a3d, rimB: 0xff5a30, under: 0xff8a3d, spark: 0xffc590, line: 'rgba(255,197,144,0.95)', lineGlow: '#ff8a3d', dot: 'rgba(255,205,150,0.6)', shade: 0x5a2c1b, rim: 0xff8a3d, eye: ['#241008', '#7c3a16', '#ff8a3d', '#ffe0b4'] }
  : { hemi: 0x6a8cff, ground: 0x05070c, key: 0xe4f2ff, rimA: 0x3ec6ff, rimB: 0x6a7dff, under: 0x3ec6ff, spark: 0x8fe3ff, line: 'rgba(143,227,255,0.95)', lineGlow: '#3ec6ff', dot: 'rgba(160,230,255,0.6)', shade: 0x1b2c5a, rim: 0x3ec6ff, eye: ['#0a1424', '#16477c', '#3ec6ff', '#b4efff'] };

function mkR() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.15;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.setClearColor(0x000000, 0);
  r.domElement.style.cssText = 'display:block;width:100%;height:100%';
  return r;
}
const R1 = mkR(), R2 = mkR();
R1.domElement.style.touchAction = 'pan-y';
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, 0.8, 0.1, 50);
cam.position.set(0, 1.7, 4.3);
cam.lookAt(0, 0.92, 0);
const camH = new THREE.PerspectiveCamera(24, 0.83, 0.05, 20);

// light: cool key from the front, strong blue rims from behind, glow from the circle below
const hemi = new THREE.HemisphereLight(P3.hemi, P3.ground, 0.7); scene.add(hemi);
const key = new THREE.DirectionalLight(P3.key, 2.4); key.position.set(-2, 3, 3.5); scene.add(key);
const rimA = new THREE.DirectionalLight(P3.rimA, 3.4); rimA.position.set(-3, 2.5, -3); scene.add(rimA);
const rimB = new THREE.DirectionalLight(P3.rimB, 2.6); rimB.position.set(3, 2, -2.5); scene.add(rimB);
const under = new THREE.PointLight(P3.under, 4, 3, 2); under.position.set(0, 0.15, 0.5); scene.add(under);

// ---------- helpers ----------
// Anime look: cel shading (hard light steps) and ink outlines
function grad(vals) {
  const d = new Uint8Array(vals.length * 4);
  vals.forEach(function (v, i) { d[i * 4] = v; d[i * 4 + 1] = v; d[i * 4 + 2] = v; d[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(d, vals.length, 1, THREE.RGBAFormat);
  t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
}
const GRAD = grad([95, 175, 255]), GRAD_M = grad([55, 120, 200, 255]);
const mats = {};
function M(c, o) {
  o = o || {};
  const k = c + JSON.stringify(o);
  if (!mats[k]) {
    const p = { color: c, gradientMap: o.metalness > 0.5 ? GRAD_M : GRAD, side: THREE.DoubleSide };
    if (o.emissive != null) { p.emissive = o.emissive; p.emissiveIntensity = o.emissiveIntensity == null ? 1 : o.emissiveIntensity; }
    mats[k] = new THREE.MeshToonMaterial(p);
  }
  return mats[k];
}
function G(c, i) { return M(0x000000, { emissive: c, emissiveIntensity: i == null ? 2 : i }); }
function CL(c) { return M(c, { roughness: 0.85 }); }
const SKIN = M(0xeec7aa), SUIT = M(0x1d2434), SOCK = M(0x10131b), HAIR = M(0x161c2c);
const STEEL = M(0xc4ced8, { metalness: 0.9 }), DARK = M(0x2c3240, { metalness: 0.85 }), LEATHER = M(0x3a271d);
const GOLDM = M(0xd8be7e, { metalness: 0.9 });
const INK = new THREE.MeshBasicMaterial({ color: 0x05070c, side: THREE.BackSide });
INK.onBeforeCompile = function (sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normal * 0.0042;');
};
// an ink shell behind every solid part; glowing parts, tiny parts and the face decal get none
function outline(root) {
  root.traverse(function (o) {
    if (!o.isMesh || o.userData.ol || o.userData.ink || o.userData.noOL) { return; }
    o.userData.ol = true;
    const m = o.material;
    if (m.emissive && m.emissive.getHex() !== 0) { return; }
    if (!o.geometry.boundingSphere) { o.geometry.computeBoundingSphere(); }
    const s = Math.max(o.scale.x, o.scale.y, o.scale.z);
    if (o.geometry.boundingSphere.radius * s < 0.012) { return; }
    const ink = new THREE.Mesh(o.geometry, INK);
    ink.userData.ink = true;
    o.add(ink);
  });
}

function add(p, geo, m, x, y, z) { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); p.add(o); return o; }
function grp(p, x, y, z) { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; }
function sph(p, r, m, x, y, z, sx, sy, sz) { const o = add(p, new THREE.SphereGeometry(r, 28, 18), m, x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; }
function cap(p, r, len, m, x, y, z) { return add(p, new THREE.CapsuleGeometry(r, len, 8, 18), m, x, y, z); }
function cyl(p, rt, rb, h, m, x, y, z, open, t0, tl) { return add(p, new THREE.CylinderGeometry(rt, rb, h, 28, 1, !!open, t0 || 0, tl == null ? PI * 2 : tl), m, x, y, z); }
function box(p, w, h, d, m, x, y, z) { return add(p, new THREE.BoxGeometry(w, h, d), m, x, y, z); }
function tor(p, r, t, m, x, y, z) { return add(p, new THREE.TorusGeometry(r, t, 10, 40), m, x, y, z); }
function flat(o) { o.rotation.x = PI / 2; return o; }   // a torus lying flat, round a limb
function lathe(p, prof, m, depth, y, p0, pl) {
  const pts = prof.map(function (q) { return new THREE.Vector2(q[1], q[0]); });
  const o = add(p, new THREE.LatheGeometry(pts, 40, p0 || 0, pl == null ? PI * 2 : pl), m, 0, y || 0, 0);
  o.scale.z = depth || 0.7;
  return o;
}
function spike(p, pos, dir, len, r, m) {
  const o = add(p, new THREE.ConeGeometry(r, len, 8), m, 0, 0, 0);
  const d = new V3(dir[0], dir[1], dir[2]).normalize();
  o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d);
  o.position.set(pos[0], pos[1], pos[2]).addScaledVector(d, len / 2);
  return o;
}
function clear(g) { while (g.children.length) { g.remove(g.children[0]); } }
function blade(len, w, curve) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2 + curve * 0.3, len * 0.7);
  s.quadraticCurveTo(-w / 2 + curve, len * 0.93, curve * 1.2, len);
  s.quadraticCurveTo(w / 2 + curve * 0.6, len * 0.85, w / 2, len * 0.62);
  s.lineTo(w / 2, 0);
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -0.002);
  return g;
}
function tex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- the floor: a turning magic circle, a soft shadow, rising sparks ----------
const circleTex = tex(512, function (g) {
  g.translate(256, 256);
  g.strokeStyle = P3.line; g.shadowColor = P3.lineGlow; g.shadowBlur = 10;
  function ring(r, w) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.stroke(); }
  ring(240, 3); ring(224, 1.2); ring(152, 1.2); ring(140, 2.2); ring(60, 1.2);
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * PI * 2); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -224); g.lineTo(0, i % 5 === 0 ? -210 : -217); g.stroke(); g.restore(); }
  for (let i = 0; i < 20; i++) {
    g.save(); g.rotate(i / 20 * PI * 2); g.lineWidth = 1.6; g.beginPath();
    const a = (i * 7) % 5, b = (i * 3) % 4;
    g.moveTo(-6, -200); g.lineTo(-6, -176);
    if (a > 1) { g.moveTo(-6, -200); g.lineTo(6, -190); }
    if (b > 0) { g.moveTo(6, -200); g.lineTo(6, -176); }
    if (a % 2) { g.moveTo(-6, -186); g.lineTo(6, -180); }
    g.stroke(); g.restore();
  }
  g.lineWidth = 1.5;
  for (let k = 0; k < 2; k++) {
    g.beginPath();
    for (let i = 0; i <= 3; i++) { const an = k * PI / 3 + i / 3 * PI * 2 - PI / 2; const x = Math.cos(an) * 140, y = Math.sin(an) * 140; if (i) { g.lineTo(x, y); } else { g.moveTo(x, y); } }
    g.stroke();
  }
});
const circle = add(scene, new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: circleTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }), 0, 0.006, 0);
circle.rotation.x = -PI / 2;
const shadowTex = tex(128, function (g, s) {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(0,0,0,0.75)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});
const shadow = add(scene, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), 0, 0.01, 0.02);
shadow.rotation.x = -PI / 2;
const dotTex = tex(64, function (g, s) {
  const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, P3.dot); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, s, s);
});
const PN = 70, pPos = new Float32Array(PN * 3), pSpd = [];
for (let i = 0; i < PN; i++) {
  const a = Math.random() * PI * 2, r = 0.3 + Math.random() * 0.8;
  pPos[i * 3] = Math.cos(a) * r; pPos[i * 3 + 1] = Math.random() * 2.1; pPos[i * 3 + 2] = Math.sin(a) * r;
  pSpd.push(0.08 + Math.random() * 0.18);
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const sparks = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.035, map: dotTex, color: P3.spark, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(sparks);

// ---------- the body: a rig of joints, in metres; feet at 0 ----------
const hero = new THREE.Group(); scene.add(hero);
const B = {};
B.hips = grp(hero, 0, 0.95, 0);
B.spine = grp(B.hips, 0, 0.05, 0);
B.chest = grp(B.spine, 0, 0.28, 0);
B.neck = grp(B.chest, 0, 0.2, 0);
B.head = grp(B.neck, 0, 0.17, 0.005);
B.hair = grp(B.head, 0, 0, 0);
SIDES.forEach(function (a) {
  const k = a[0], s = a[1];
  B['sh' + k] = grp(B.chest, s * 0.2, 0.14, 0);
  B['el' + k] = grp(B['sh' + k], 0, -0.29, 0);
  B['ha' + k] = grp(B['el' + k], 0, -0.25, 0);
  B['hip' + k] = grp(B.hips, s * 0.095, -0.03, 0);
  B['kn' + k] = grp(B['hip' + k], 0, -0.42, 0);
  B['an' + k] = grp(B['kn' + k], 0, -0.42, 0);
});

// tapered limb, turned round its length: thick at the joint, a muscle in the middle, thin at the end
function limb(p, len, r0, rm, r1, m, depth) {
  const pts = [[0.0005, 0.6 * r0], [r0 * 0.75, 0.35 * r0], [r0, 0], [rm, -len * 0.35], [r1 * 1.05, -len * 0.8], [r1, -len], [r1 * 0.7, -len - r1 * 0.5], [0.0005, -len - r1 * 0.75]].reverse();
  const o = add(p, new THREE.LatheGeometry(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 24), m, 0, 0, 0);
  o.scale.z = depth || 1;
  return o;
}
// slim anime build: V-shaped chest, narrow waist, long neck
lathe(B.hips, [[-0.1, 0.115], [-0.05, 0.14], [0.03, 0.145], [0.1, 0.13]], SUIT, 0.72);
sph(B.hips, 0.115, SUIT, 0, -0.1, 0, 1, 0.5, 0.72).userData.noOL = true;
lathe(B.spine, [[-0.02, 0.13], [0.06, 0.122], [0.14, 0.135], [0.24, 0.165], [0.33, 0.186], [0.39, 0.18], [0.43, 0.15], [0.46, 0.09], [0.475, 0.05]], SUIT, 0.6);
SIDES.forEach(function (a) { sph(B.chest, 0.06, SUIT, a[1] * 0.19, 0.12, 0).userData.noOL = true; });
cyl(B.neck, 0.04, 0.046, 0.18, SKIN, 0, 0.06, 0);
// head: round skull, narrow jaw, pointed chin
const skull = sph(B.head, 0.1, SKIN, 0, 0.015, -0.005, 0.84, 0.98, 0.92);
const jaw = sph(B.head, 0.075, SKIN, 0, -0.035, 0.01, 0.8, 0.92, 0.95);
const chin = sph(B.head, 0.028, SKIN, 0, -0.098, 0.04, 1.05, 0.85, 0.95);
chin.userData.noOL = true;
SIDES.forEach(function (a) { sph(B.head, 0.022, SKIN, a[1] * 0.083, -0.005, -0.005, 0.45, 1, 0.75); });
// arms, hands and legs
SIDES.forEach(function (a) {
  const k = a[0], s = a[1], hd = B['ha' + k];
  limb(B['sh' + k], 0.27, 0.046, 0.045, 0.036, SUIT, 0.95);
  limb(B['el' + k], 0.235, 0.037, 0.039, 0.027, SUIT, 0.9);
  sph(hd, 0.03, SKIN, 0, -0.03, 0.002, 0.62, 1.15, 1.05);
  [-0.016, -0.0055, 0.0055, 0.016].forEach(function (z, n) { cap(hd, 0.0085, 0.038 - Math.abs(n - 1.5) * 0.004, SKIN, 0, -0.072, z); });
  cap(hd, 0.0095, 0.028, SKIN, -s * 0.006, -0.035, 0.028).rotation.x = -0.6;
  limb(B['hip' + k], 0.4, 0.068, 0.066, 0.047, SUIT, 0.95);
  limb(B['kn' + k], 0.405, 0.049, 0.053, 0.032, SUIT, 0.95);
  cap(B['an' + k], 0.036, 0.15, SOCK, 0, -0.044, 0.045).rotation.x = PI / 2;
});

// the face is drawn, like an anime model: a texture laid onto the front of the head
function faceTex() {
  const S0 = 512, W0 = 0.15;
  function X(x) { return (x + 0.075) / W0 * S0; }
  function Y(y) { return (0.06 - y) / W0 * S0; }
  return tex(S0, function (g) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    [-1, 1].forEach(function (s) {
      function P(x, y) { return [X(s * x), Y(y)]; }
      const inner = P(0.016, 0.0), outer = P(0.053, 0.004), up = P(0.031, 0.017), lo = P(0.036, -0.008);
      function almond() { g.beginPath(); g.moveTo(inner[0], inner[1]); g.quadraticCurveTo(up[0], up[1], outer[0], outer[1]); g.quadraticCurveTo(lo[0], lo[1], inner[0], inner[1]); g.closePath(); }
      almond(); g.fillStyle = '#dfe6ef'; g.fill();
      g.save(); almond(); g.clip();
      const c = P(0.034, 0.002), r = 0.0088 / W0 * S0;
      const rg = g.createRadialGradient(c[0], c[1] - r * 0.2, 0, c[0], c[1], r);
      rg.addColorStop(0, P3.eye[0]); rg.addColorStop(0.55, P3.eye[1]); rg.addColorStop(0.85, P3.eye[2]); rg.addColorStop(1, P3.eye[3]);
      g.fillStyle = rg; g.beginPath(); g.arc(c[0], c[1], r, 0, PI * 2); g.fill();
      g.fillStyle = '#03060c'; g.beginPath(); g.arc(c[0], c[1], r * 0.36, 0, PI * 2); g.fill();
      g.strokeStyle = 'rgba(10,14,24,0.45)'; g.lineWidth = 12;
      g.beginPath(); g.moveTo(inner[0], inner[1]); g.quadraticCurveTo(up[0], up[1], outer[0], outer[1]); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(c[0] - s * r * 0.35, c[1] - r * 0.35, r * 0.2, 0, PI * 2); g.fill();
      g.restore();
      const fl = P(0.06, 0.008);
      g.strokeStyle = '#06080d'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(inner[0], inner[1]); g.quadraticCurveTo(up[0], up[1], outer[0], outer[1]); g.lineTo(fl[0], fl[1]); g.stroke();
      g.strokeStyle = 'rgba(40,24,20,0.55)'; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(outer[0], outer[1]); g.quadraticCurveTo(lo[0], lo[1], inner[0], inner[1]); g.stroke();
      const c1 = P(0.02, 0.013), c2 = P(0.034, 0.024), c3 = P(0.05, 0.012);
      g.strokeStyle = 'rgba(60,34,28,0.45)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(c1[0], c1[1]); g.quadraticCurveTo(c2[0], c2[1], c3[0], c3[1]); g.stroke();
      const b1 = P(0.012, 0.027), b2 = P(0.058, 0.034), b3 = P(0.056, 0.031), b4 = P(0.013, 0.022);
      g.fillStyle = '#0b0e16';
      g.beginPath(); g.moveTo(b1[0], b1[1]); g.lineTo(b2[0], b2[1]); g.lineTo(b3[0], b3[1]); g.lineTo(b4[0], b4[1]); g.closePath(); g.fill();
    });
    g.strokeStyle = 'rgba(150,90,70,0.55)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(X(-0.004), Y(-0.012)); g.lineTo(X(-0.006), Y(-0.03)); g.stroke();
    g.beginPath(); g.moveTo(X(-0.007), Y(-0.033)); g.quadraticCurveTo(X(0), Y(-0.036), X(0.006), Y(-0.032)); g.stroke();
    g.strokeStyle = 'rgba(110,52,46,0.9)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(X(-0.012), Y(-0.066)); g.quadraticCurveTo(X(0), Y(-0.0675), X(0.012), Y(-0.066)); g.stroke();
    g.strokeStyle = 'rgba(150,90,70,0.3)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(X(-0.006), Y(-0.074)); g.lineTo(X(0.006), Y(-0.074)); g.stroke();
  });
}
(function () {
  hero.updateMatrixWorld(true);
  const fg = new THREE.PlaneGeometry(0.15, 0.15, 30, 30);
  fg.translate(0, -0.015, 0);
  const pa = fg.attributes.position, rc = new THREE.Raycaster(), v = new V3(), down = new V3(0, 0, -1), heads = [skull, jaw, chin];
  for (let i = 0; i < pa.count; i++) {
    v.set(pa.getX(i), pa.getY(i), 0.3);
    B.head.localToWorld(v);
    rc.set(v, down);
    const hit = rc.intersectObjects(heads, false)[0];
    if (hit) { pa.setZ(i, B.head.worldToLocal(hit.point.clone()).z + 0.0012); } else { pa.setZ(i, -0.04); }
  }
  pa.needsUpdate = true;
  fg.computeVertexNormals();
  const face = add(B.head, fg, new THREE.MeshBasicMaterial({ map: faceTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0, 0);
  face.userData.noOL = true;
})();
outline(hero);

// ---------- hair: flat pointed locks, three styles chosen at the Awakening ----------
const HC = new V3(0, 0.015, -0.005);
function lock(pos, dir, len, w, fl) {
  const P = new V3(pos[0], pos[1], pos[2]), d = new V3(dir[0], dir[1], dir[2]).normalize();
  const n = P.clone().sub(HC);
  n.addScaledVector(d, -n.dot(d));
  if (n.lengthSq() < 1e-8) { n.set(0, 0, 1); }
  n.normalize();
  const x = new V3().crossVectors(d, n);
  const o = add(B.hair, new THREE.ConeGeometry(w, len, 7), HAIR, 0, 0, 0);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, n));
  o.scale.set(1, 1, fl == null ? 0.45 : fl);
  o.position.copy(P).addScaledVector(d, len / 2);
  return o;
}
function hairStyle(i) {
  clear(B.hair);
  add(B.hair, new THREE.SphereGeometry(0.108, 32, 16, 0, PI * 2, 0, PI * 0.38), HAIR, 0, 0.02, -0.008).scale.set(0.87, 0.99, 0.95);
  add(B.hair, new THREE.SphereGeometry(0.106, 32, 16, PI, PI, 0, PI * 0.72), HAIR, 0, 0.016, -0.01).scale.set(0.88, 1.0, 0.95);
  const long = i === 2;
  if (i === 1) {
    // swept back, two loose strands
    for (let n = 0; n < 7; n++) { const x = -0.054 + n * 0.018; lock([x, 0.09, 0.05], [x * 1.6, 0.55, -1], 0.12, 0.022); }
    lock([0.012, 0.085, 0.06], [0.35, -1, 0.4], 0.07, 0.014);
    lock([-0.02, 0.085, 0.058], [-0.25, -1, 0.42], 0.06, 0.012);
    SIDES.forEach(function (a) { lock([a[1] * 0.078, 0.05, 0.0], [a[1] * 0.18, -1, -0.15], 0.09, 0.022); });
    for (let n = 0; n < 5; n++) { const a = PI * (0.72 + n * 0.14); lock([Math.sin(a) * 0.075, 0.03, Math.cos(a) * 0.075 - 0.01], [Math.sin(a) * 0.3, -1, Math.cos(a) * 0.4], 0.09, 0.024); }
  } else {
    // messy fringe over the forehead, locks over the ears, nape
    for (let n = 0; n < 7; n++) { const x = -0.054 + n * 0.018; lock([x, 0.085, 0.055], [x * 2.2 + (n % 2 ? 0.1 : -0.1), -1, 0.42], 0.075 + (n % 3) * 0.01, 0.019); }
    SIDES.forEach(function (a) {
      const s = a[1];
      [[0.07, 0.06, 0.035], [0.08, 0.05, 0.0], [0.078, 0.04, -0.04]].forEach(function (p, m) { lock([s * p[0], p[1], p[2]], [s * 0.22, -1, 0.12 - m * 0.08], long ? 0.19 : 0.1, 0.022); });
    });
    for (let n = 0; n < 6; n++) { const a = PI * (0.7 + n * 0.12); lock([Math.sin(a) * 0.075, 0.03, Math.cos(a) * 0.075 - 0.01], [Math.sin(a) * 0.35, -1, Math.cos(a) * 0.5], long ? 0.22 : 0.1, 0.024); }
  }
  // spiky crown
  for (let n = 0; n < 11; n++) { const a = n / 11 * PI * 2; lock([Math.sin(a) * 0.045, 0.112, Math.cos(a) * 0.045 - 0.01], [Math.sin(a), 0.45, Math.cos(a) - 0.15], 0.09, 0.028, 0.5); }
  outline(B.hair);
}

// ---------- gear: one builder per item id (the same ids as ITEMS in the app script) ----------
const FX = {};          // parts that move by themselves, per slot
function hilt(g, len, guardW, guardM) {
  cyl(g, 0.014, 0.014, len, LEATHER, 0, 0, 0);
  box(g, guardW, 0.014, 0.026, guardM, 0, len / 2 + 0.007, 0);
  sph(g, 0.018, guardM, 0, -len / 2 - 0.01, 0);
}
const VIS = {
  hood: function (a) {
    const C = CL(0x1c212c);
    const g = a('head', 0, 0.012, -0.008);
    add(g, new THREE.SphereGeometry(0.126, 32, 18, PI / 2 + 0.85, PI * 2 - 1.7, 0, PI * 0.64), C, 0, 0, 0).scale.set(0.95, 1.06, 1.05);
    cyl(a('chest', 0, 0.2, -0.005), 0.1, 0.25, 0.16, C, 0, -0.02, 0, true, 0.75, PI * 2 - 1.5).scale.z = 0.75;
  },
  helm: function (a) {
    const g = a('head', 0, 0.008, 0);
    sph(g, 0.124, STEEL, 0, 0, 0, 0.94, 1.04, 1.04);
    box(g, 0.13, 0.014, 0.02, G(0x3ec6ff, 2.5), 0, 0.008, 0.124);
    box(g, 0.016, 0.06, 0.2, STEEL, 0, 0.12, -0.01);
    box(g, 0.02, 0.09, 0.02, DARK, 0, -0.06, 0.125);
  },
  shirt: function (a) {
    const C = CL(0x3a414f);
    lathe(a('spine', 0, 0, 0), [[0, 0.152], [0.1, 0.15], [0.2, 0.17], [0.3, 0.193], [0.37, 0.194], [0.42, 0.175], [0.45, 0.13]], C, 0.64);
    SIDES.forEach(function (s) { cap(a('sh' + s[0], 0, 0, 0), 0.054, 0.06, C, 0, -0.06, 0); });
  },
  plate: function (a) {
    const sp = a('spine', 0, 0, 0);
    lathe(sp, [[0.1, 0.16], [0.18, 0.178], [0.28, 0.198], [0.36, 0.2], [0.42, 0.18], [0.45, 0.14]], STEEL, 0.66);
    lathe(sp, [[-0.02, 0.158], [0.04, 0.156], [0.1, 0.162]], DARK, 0.66);
    SIDES.forEach(function (s) {
      const p = a('sh' + s[0], 0, 0.01, 0);
      add(p, new THREE.SphereGeometry(0.088, 24, 12, 0, PI * 2, 0, PI * 0.55), STEEL, 0, 0, 0).scale.set(1.05, 0.85, 1.05);
      flat(tor(p, 0.088, 0.007, G(0x3ec6ff, 1.2), 0, -0.004, 0));
    });
  },
  coat: function (a) {
    const C = M(0x0c0e13, { roughness: 0.6 }), T = G(0x3ec6ff, 1.4);
    lathe(a('spine', 0, 0, 0), [[-0.02, 0.155], [0.1, 0.153], [0.2, 0.174], [0.3, 0.197], [0.37, 0.198], [0.42, 0.18], [0.45, 0.135]], C, 0.65);
    cyl(a('chest', 0, 0.17, 0), 0.088, 0.1, 0.12, C, 0, 0.02, 0, true, 0.5, PI * 2 - 1.0).scale.z = 0.85;
    const sk = a('hips', 0, 0.04, 0);
    FX.chest = sk;
    lathe(sk, [[-0.6, 0.27], [-0.4, 0.23], [-0.2, 0.19], [0, 0.165], [0.05, 0.16]], C, 0.78, 0, 0.22, PI * 2 - 0.44);
    const belt = a('hips', 0, 0.05, 0);
    flat(tor(belt, 0.163, 0.012, LEATHER, 0, 0, 0)).scale.set(1, 0.72, 1);
    box(belt, 0.03, 0.025, 0.01, T, 0, 0, 0.122);
    SIDES.forEach(function (s) {
      cap(a('sh' + s[0], 0, 0, 0), 0.052, 0.2, C, 0, -0.13, 0);
      const e = a('el' + s[0], 0, 0, 0);
      cap(e, 0.046, 0.17, C, 0, -0.11, 0);
      flat(tor(e, 0.046, 0.005, T, 0, -0.215, 0));
    });
  },
  wraps: function (a) {
    const W = CL(0xbfb7a6);
    SIDES.forEach(function (s) {
      cyl(a('el' + s[0], 0, 0, 0), 0.043, 0.045, 0.09, W, 0, -0.2, 0);
      sph(a('ha' + s[0], 0, 0, 0), 0.047, W, 0, -0.035, 0.004, 0.74, 0.7, 0.97);
    });
  },
  gaunt: function (a) {
    const L = G(0x8a6cff, 1.6);
    SIDES.forEach(function (s) {
      const e = a('el' + s[0], 0, 0, 0);
      cyl(e, 0.05, 0.046, 0.17, DARK, 0, -0.15, 0);
      flat(tor(e, 0.049, 0.004, L, 0, -0.08, 0));
      flat(tor(e, 0.047, 0.004, L, 0, -0.22, 0));
      const h = a('ha' + s[0], 0, 0, 0);
      sph(h, 0.05, DARK, 0, -0.045, 0.005, 0.76, 1.08, 1.0);
      [-1, 0, 1].forEach(function (n) { spike(h, [n * 0.016, -0.06, 0.045], [0, 0, 1], 0.025, 0.007, L); });
    });
  },
  cargo: function (a) {
    const P = CL(0x2c3128);
    lathe(a('hips', 0, 0, 0), [[-0.1, 0.128], [-0.05, 0.158], [0.03, 0.163], [0.1, 0.15]], P, 0.74);
    SIDES.forEach(function (s) {
      const h = a('hip' + s[0], 0, 0, 0);
      cap(h, 0.075, 0.28, P, 0, -0.21, 0);
      box(h, 0.03, 0.09, 0.075, P, s[1] * 0.075, -0.25, 0);
      cap(a('kn' + s[0], 0, 0, 0), 0.058, 0.3, P, 0, -0.2, 0);
    });
  },
  greaves: function (a) {
    SIDES.forEach(function (s) {
      const kn = a('kn' + s[0], 0, 0, 0);
      sph(kn, 0.062, STEEL, 0, 0, 0.022, 1, 0.9, 0.8);
      cyl(kn, 0.066, 0.06, 0.3, STEEL, 0, -0.2, 0, true, -1.1, 2.2);
      cyl(a('hip' + s[0], 0, 0, 0), 0.08, 0.072, 0.26, STEEL, 0, -0.22, 0, true, -1.0, 2.0);
    });
  },
  runners: function (a) {
    const W = M(0xdfe3ea, { roughness: 0.5 });
    SIDES.forEach(function (s) {
      const f = a('an' + s[0], 0, 0, 0);
      cap(f, 0.047, 0.15, W, 0, -0.035, 0.045).rotation.x = PI / 2;
      box(f, 0.1, 0.022, 0.27, M(0x22252c), 0, -0.069, 0.045);
      box(f, 0.004, 0.02, 0.1, G(0x3ec6ff, 1.5), s[1] * 0.048, -0.04, 0.05);
    });
  },
  boots: function (a) {
    SIDES.forEach(function (s) {
      const f = a('an' + s[0], 0, 0, 0);
      cyl(f, 0.066, 0.064, 0.2, DARK, 0, 0.07, 0);
      cap(f, 0.05, 0.15, DARK, 0, -0.033, 0.045).rotation.x = PI / 2;
      box(f, 0.105, 0.024, 0.28, M(0x111318), 0, -0.068, 0.045);
      flat(tor(f, 0.067, 0.005, STEEL, 0, 0.17, 0));
    });
  },
  cloak: function (a) {
    const g = a('chest', 0, 0.15, -0.03);
    FX.back = g;
    cyl(g, 0.2, 0.4, 1.12, M(0x0a0912, { roughness: 0.75 }), 0, -0.56, -0.02, true, PI * 0.5 + 0.2, PI - 0.4).scale.set(1.35, 1, 1);
    cyl(g, 0.4, 0.405, 0.03, G(0x6a5cff, 1.6), 0, -1.11, -0.02, true, PI * 0.5 + 0.2, PI - 0.4).scale.set(1.35, 1, 1);
  },
  dagger: function (a) {
    const g = a('haR', 0, -0.045, 0.012); g.rotation.x = 3.1;
    hilt(g, 0.1, 0.07, STEEL);
    add(g, blade(0.22, 0.03, 0), STEEL, 0, 0.064, 0);
  },
  fang: function (a) {
    const g = a('haR', 0, -0.045, 0.012); g.rotation.x = 3.1;
    const P = M(0x3a1d4f, { metalness: 0.6, roughness: 0.3, emissive: 0x7a3cff, emissiveIntensity: 0.5 });
    hilt(g, 0.1, 0.05, P);
    add(g, blade(0.27, 0.034, 0.035), P, 0, 0.064, 0);
    spike(g, [0.025, 0.064, 0], [1, 0.6, 0], 0.04, 0.008, P);
    spike(g, [-0.025, 0.064, 0], [-1, 0.6, 0], 0.04, 0.008, P);
  },
  sword: function (a) {
    const g = a('haR', 0, -0.045, 0.012); g.rotation.x = 2.68;
    const D = M(0x1a1c24, { metalness: 0.9, roughness: 0.25 }), F = G(0xff6a30, 2.2);
    hilt(g, 0.2, 0.22, D);
    add(g, blade(0.95, 0.055, 0), D, 0, 0.115, 0);
    box(g, 0.008, 0.78, 0.014, F, 0, 0.115 + 0.42, 0);
    sph(g, 0.022, F, 0, -0.115, 0);
  },
  shield: function (a) {
    const g = a('elL', 0.055, -0.14, 0.02); g.rotation.y = -0.6;
    cyl(g, 0.2, 0.2, 0.03, M(0x5b3d26, { roughness: 0.8 }), 0, 0, 0).rotation.z = PI / 2;
    tor(g, 0.2, 0.012, STEEL, 0, 0, 0).rotation.y = PI / 2;
    sph(g, 0.05, STEEL, 0.02, 0, 0, 0.6, 1, 1);
  },
  killer: function (a) {
    const g = a('haL', 0, -0.045, 0.012); g.rotation.x = 3.1;
    const K = M(0x14161d, { metalness: 0.9, roughness: 0.25 });
    hilt(g, 0.1, 0.06, K);
    add(g, blade(0.26, 0.03, 0), K, 0, 0.064, 0);
    box(g, 0.004, 0.2, 0.012, G(0x8a6cff, 2), 0, 0.064 + 0.11, 0);
  },
  tome: function (a) {
    const g = a('haL', 0.06, -0.06, 0.12);
    g.userData.y0 = -0.06; FX.off = g;
    const t = grp(g, 0, 0, 0); t.rotation.set(-0.3, -0.5, 0.15);
    const C = M(0x1b2744, { roughness: 0.6 });
    box(t, 0.16, 0.21, 0.008, C, 0, 0, 0.021);
    box(t, 0.16, 0.21, 0.008, C, 0, 0, -0.021);
    box(t, 0.008, 0.21, 0.05, C, -0.076, 0, 0);
    box(t, 0.148, 0.2, 0.034, M(0xe8dcc0), 0.004, 0, 0);
    tor(t, 0.035, 0.004, G(0x3ec6ff, 2.5), 0, 0, 0.026);
    box(t, 0.004, 0.05, 0.004, G(0x3ec6ff, 2.5), 0, 0, 0.026);
  },
  pendant: function (a) {
    const g = a('chest', 0, 0.17, 0.03);
    const ch = tor(g, 0.09, 0.003, GOLDM, 0, 0, 0);
    ch.rotation.x = PI / 2 + 0.75; ch.scale.set(1, 1.5, 1);
    const gem = add(g, new THREE.OctahedronGeometry(0.02), G(0x3ec6ff, 3), 0, -0.11, 0.12);
    gem.scale.set(0.8, 1.2, 0.5);
    FX.neck = gem;
  },
  ring: function (a) {
    const g = a('haL', 0, -0.07, 0.02);
    tor(g, 0.016, 0.005, GOLDM, 0, 0, 0).rotation.y = PI / 2;
    sph(g, 0.007, G(0x5fd38a, 3), 0, 0, 0.022);
  }
};

// ---------- shop and loot: the new rigid pieces (catalogue: "Life RPG - Shop and loot.md"; shapes from the approved mockup) ----------
// Each is a few shapes on ONE anchor (head, chest, haR, haL, elL), made with the helpers above. On the anime model the
// bands sit at the brow round his hair like the Knight's Circlet (browBand), the Shadow Mask follows his face (VISV.smask)
// and the back pieces sit just behind whatever he wears on his back and shoulders (eachVert, backLayers).
function MM(c) { return M(c, { metalness: 0.9 }); }
// a sword or dagger in a hand. o: hand, tilt, hl (grip length), gw (guard width), len, w, curve, blade, guard, grip, wood, rune, runeLen, pommel
function wpn(a, o) {
  const g = a(o.hand || 'haR', 0, -0.045, 0.012); g.rotation.x = o.tilt == null ? 2.68 : o.tilt;
  const gm = o.wood ? M(o.guard) : MM(o.guard);
  cyl(g, 0.014, 0.014, o.hl, M(o.grip == null ? 0x3a271d : o.grip), 0, 0, 0);
  box(g, o.gw, 0.014, 0.026, gm, 0, o.hl / 2 + 0.007, 0);
  sph(g, 0.018, o.pommel != null ? G(o.pommel, 2.2) : gm, 0, -o.hl / 2 - 0.01, 0);
  add(g, blade(o.len, o.w, o.curve || 0), o.wood ? M(o.blade) : MM(o.blade), 0, o.hl / 2 + 0.014, 0);
  if (o.rune != null) { const rl = o.len * (o.runeLen || 0.8); box(g, 0.008, rl, 0.014, G(o.rune, 2.2), 0, o.hl / 2 + 0.03 + rl / 2, 0); }
  return g;
}
// a chain round the neck with something on it. o: chain, kind (gem, tag, coin, tooth), gem, size, cage, cord
function neckv(a, o) {
  const g = a('chest', 0, 0.17, 0.03);
  const ch = tor(g, 0.09, 0.003, o.cord ? M(o.chain) : MM(o.chain), 0, 0, 0);
  ch.rotation.x = PI / 2 + 0.75; ch.scale.set(1, 1.5, 1);
  const s = o.size || 0.02;
  let gem;
  if (o.kind === 'tag') { gem = box(g, 0.02, 0.032, 0.004, MM(o.gem), 0, -0.11, 0.12); }
  else if (o.kind === 'coin') { gem = cyl(g, 0.02, 0.02, 0.004, MM(o.gem), 0, -0.11, 0.12); gem.rotation.x = PI / 2; }
  else if (o.kind === 'tooth') { gem = spike(g, [0, -0.095, 0.12], [0, -1, 0.1], 0.04, 0.009, M(o.gem)); }
  else {
    gem = add(g, new THREE.OctahedronGeometry(s), G(o.gem, 3), 0, -0.11, 0.12);
    gem.scale.set(0.8, 1.2, 0.5);
    FX.neck = gem;                                    // only a gem turns
    if (o.cage != null) { tor(g, s * 1.55, 0.003, MM(o.cage), 0, -0.11, 0.12); }
  }
}
// a ring on the left hand. o: band, thick, stone, size
function ringv(a, o) {
  const g = a('haL', 0, -0.07, 0.02);
  tor(g, 0.016, o.thick || 0.005, MM(o.band), 0, 0, 0).rotation.y = PI / 2;
  if (o.stone != null) { sph(g, o.size || 0.007, G(o.stone, 3), 0, 0, 0.022); }
}
// a shield on the left forearm. o: r, tall, face, metal, rim, boss, glow
function shieldv(a, o) {
  const g = a('elL', 0.055, -0.14, 0.02); g.rotation.y = -0.6;
  const s = grp(g, 0, 0, 0); s.scale.y = o.tall || 1;       // the stretch is on an inner group: the equip flash scales the outer one
  cyl(s, o.r, o.r, 0.03, o.metal ? MM(o.face) : M(o.face), 0, 0, 0).rotation.z = PI / 2;
  tor(s, o.r, 0.012, MM(o.rim), 0, 0, 0).rotation.y = PI / 2;
  if (o.glow != null) {
    box(s, 0.006, o.r * 1.5, 0.014, G(o.glow, 2.2), 0.017, 0, 0);
    box(s, 0.006, 0.014, o.r * 1.1, G(o.glow, 2.2), 0.017, o.r * 0.15, 0);
  } else { sph(s, 0.05, MM(o.boss == null ? o.rim : o.boss), 0.02, 0, 0, 0.6, 1, 1); }
}
// a floating book. o: cover, page, glow, corner
function tomev(a, o) {
  const g = a('haL', 0.06, -0.06, 0.12);
  g.userData.y0 = -0.06; FX.off = g;
  const t = grp(g, 0, 0, 0); t.rotation.set(-0.3, -0.5, 0.15);
  const C = M(o.cover);
  box(t, 0.16, 0.21, 0.008, C, 0, 0, 0.021);
  box(t, 0.16, 0.21, 0.008, C, 0, 0, -0.021);
  box(t, 0.008, 0.21, 0.05, C, -0.076, 0, 0);
  box(t, 0.148, 0.2, 0.034, M(o.page), 0.004, 0, 0);
  tor(t, 0.035, 0.004, G(o.glow, 2.5), 0, 0, 0.026);
  if (o.corner != null) { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { box(t, 0.026, 0.026, 0.011, MM(o.corner), c[0] * 0.068, c[1] * 0.093, 0.022); }); }
}
// On the anime model a band goes round the hair at the brow, placed and sized like the Knight's Circlet (VISV.helm).
// Returns the group to build in: it is stretched to the hair. Pieces on the band go in keep(), which moves them with the
// stretch but keeps their own shape. On the built hunter nothing is moved or stretched.
function browBand(g) {
  const f = grp(g, 0, 0, 0);
  if (!vrm) { return f; }
  const le = vb('leftEye'), re = vb('rightEye');
  if (le && re && g.parent) {
    hero.updateMatrixWorld(true);
    const e = new V3(), e2 = new V3();
    le.getWorldPosition(e); re.getWorldPosition(e2); e.add(e2).multiplyScalar(0.5);
    g.parent.worldToLocal(e);
    g.position.set(0, e.y + 0.035, 0);
    if (e.z < 0) { g.rotation.y = PI; }
  }
  let hr = hairRing(g, -0.03, 0.045);
  if (hr) {
    g.position.y += Math.sin(0.22) * (hr.rz + 0.018) + 0.012;
    hr = hairRing(g, -0.03, 0.045) || hr;
    f.position.set(0, 0, hr.cz);
    f.scale.set(Math.max(1, (hr.rx + 0.018) / 0.1008), 1, Math.max(1, (hr.rz + 0.018) / 0.112));
  }
  g.userData.hr = hr;
  return f;
}
function keep(f, x, y, z) { const u = grp(f, x, y, z); u.scale.set(1 / f.scale.x, 1 / f.scale.y, 1 / f.scale.z); return u; }
// a band over the hair with things on it. o: band, thick, cloth, glow, points, horns, tails, lens
function circv(a, o) {
  const f = browBand(a('head', 0, 0.035, 0));
  const bm = o.cloth ? M(o.band) : MM(o.band);
  const band = flat(tor(f, 0.112, o.thick || 0.007, bm, 0, 0, 0)); band.rotation.x = PI / 2 + 0.22; band.scale.set(0.9, 1, 1);
  if (o.glow != null) { const gem = add(keep(f, 0, -0.012, 0.113), new THREE.OctahedronGeometry(0.011), G(o.glow, 3), 0, 0, 0); gem.scale.set(0.8, 1.2, 0.5); }
  if (o.points) {                                             // crown points across the front
    for (let i = 0; i < o.points; i++) {
      const u = i / (o.points - 1) - 0.5, an = u * 2.0, mid = Math.abs(u) < 0.01;
      spike(keep(f, Math.sin(an) * 0.1, -0.012 + Math.abs(u) * 0.03, Math.cos(an) * 0.108), [0, 0, 0], [Math.sin(an) * 0.25, 1, Math.cos(an) * 0.2], mid ? 0.07 : 0.048, 0.012, bm);
    }
  }
  if (o.horns != null) {
    SIDES.forEach(function (s) {
      const h = keep(f, s[1] * 0.088, 0.01, 0.03);
      spike(h, [0, 0, 0], [s[1] * 0.45, 1, -0.35], 0.13, 0.017, MM(o.horns));
      if (o.glow != null) { sph(h, 0.007, G(o.glow, 3), s[1] * 0.052, 0.117, -0.041); }
    });
  }
  if (o.tails) {                                              // the knot and two tails of a headband
    const k = keep(f, 0, 0, -0.112);
    sph(k, 0.014, bm, 0, 0.022, 0);
    [-1, 1].forEach(function (s) { const t = box(k, 0.016, 0.09, 0.004, bm, s * 0.014, -0.025, -0.01); t.rotation.set(0.3, 0, s * 0.25); });
  }
  if (o.lens != null) {                                       // goggles pushed up on the forehead
    [-1, 1].forEach(function (s) {
      const l = grp(keep(f, s * 0.034, -0.012, 0.106), 0, 0, 0); l.rotation.set(-0.22, s * 0.3, 0);
      cyl(l, 0.024, 0.024, 0.016, DARK, 0, 0, 0).rotation.x = PI / 2;
      cyl(l, 0.018, 0.018, 0.004, G(o.lens, 1.2), 0, 0, 0.009).rotation.x = PI / 2;
    });
    box(keep(f, 0, -0.012, 0.112), 0.02, 0.008, 0.01, DARK, 0, 0, 0);
  }
}
// every vertex of these objects (skinned or rigid, only what is shown) as he stands now, in group g's frame
function eachVert(g, objs, fn) {
  hero.updateMatrixWorld(true); _bm.clear();
  const inv = g.matrixWorld.clone().invert(), v = new V3(), mw = new THREE.Matrix4();
  objs.forEach(function (root) {
    if (!root || !root.traverse) { return; }
    root.traverse(function (o) {
      if (!o.isMesh || o.userData.ink || !o.geometry || !o.geometry.attributes.position) { return; }
      for (let p = o; p; p = p.parent) { if (!p.visible) { return; } }
      const used = usedOf(o), list = [];
      for (let i = 0; i < used.length; i++) { if (used[i]) { list.push(i); } }
      if (o.isSkinnedMesh && o.skeleton && o.geometry.attributes.skinIndex) {
        const P = posed(o, list);
        for (let q = 0; q < list.length; q++) { v.set(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]).applyMatrix4(inv); fn(v); }
      } else {
        mw.multiplyMatrices(inv, o.matrixWorld);
        const pos = o.geometry.attributes.position;
        for (let q = 0; q < list.length; q++) { v.fromBufferAttribute(pos, list[q]).applyMatrix4(mw); fn(v); }
      }
    });
  });
  _bm.clear();
}
// what is under a back piece: his skin, his own top, what he wears on his chest, head and neck (a hood's cowl, a chain)
function backLayers(hair) {
  return [].concat(bodySkin, modelCloth.chest, parts.chest || [], parts.head || [], parts.neck || [], hair ? hairMeshes : []);
}
const BACKFIT = { pack: 1, quiver: 1, sheaths: 1 };     // put on again when the chest, head or neck piece changes
// a pack on his back, its straps over his shoulders
function packv(a) {
  const g = a('chest', 0, 0.0, -0.17);
  // the strap arcs (in g's frame): centre height, back and front ends, height of the top
  const st = [{ s: -1, yc: 0.1, zb: 0.055, zf: 0.285, ry: 0.115 }, { s: 1, yc: 0.1, zb: 0.055, zf: 0.285, ry: 0.115 }];
  if (vrm) {
    let zmin = 1e9;
    const sl = [[], []];
    eachVert(g, backLayers(false), function (v) {
      if (Math.abs(v.x) < 0.14 && v.y > -0.17 && v.y < 0.18 && v.z < zmin) { zmin = v.z; }
      st.forEach(function (q, k) { if (Math.abs(v.x - q.s * 0.11) < 0.03 && v.y > 0.08) { sl[k].push(v.y, v.z); } });
    });
    if (zmin < 1e8) {
      const dz = zmin - 0.008 - 0.055;                 // the pack's front face 8 mm behind his back
      g.position.z += dz;
      st.forEach(function (q, k) {
        const L = sl[k], t = 0.012 + 0.006;            // strap tube and room
        let zf = -1e9;
        for (let i = 0; i < L.length; i += 2) { if (L[i] < q.yc + 0.25) { zf = Math.max(zf, L[i + 1] - dz); } }
        if (zf < -1e8) { return; }
        q.zf = zf + t;
        const zc = (q.zb + q.zf) / 2, r = (q.zf - q.zb) / 2;
        // the strap follows the line of his shoulder (and of a cowl or collar on it), front to back: in 12 steps,
        // the highest point of what is under it, plus the tube and room. Only up to the shoulder's height
        // (q.yc + SH), so the side of his head, his hair or a hood's sides do not lift it into poles
        const N = 12, SH = 0.2, hb = [];
        for (let j = 0; j < N; j++) { hb.push(-1e9); }
        for (let i = 0; i < L.length; i += 2) {
          const y = L[i], z = L[i + 1] - dz, j = Math.floor((z - q.zb) / (q.zf - q.zb) * N);
          if (j >= 0 && j < N && y < q.yc + SH) { hb[j] = Math.max(hb[j], y); }
        }
        const path = [[q.yc, q.zb]];
        for (let j = 0; j < N; j++) {
          const h = Math.max(hb[j], j > 0 ? hb[j - 1] : -1e9, j < N - 1 ? hb[j + 1] : -1e9) + t + 0.004;
          path.push([Math.max(h, q.yc + 0.02), q.zb + (j + 0.5) / N * (q.zf - q.zb)]);
        }
        path.push([q.yc, q.zf]);
        q.path = path;
        q.ry = r;
      });
    }
  }
  box(g, 0.25, 0.32, 0.11, M(0x4a4f45), 0, 0, 0);
  box(g, 0.255, 0.08, 0.118, M(0x3b4038), 0, 0.125, 0);
  box(g, 0.15, 0.11, 0.03, M(0x3b4038), 0, -0.07, -0.065);
  st.forEach(function (q) {
    if (q.path) {
      add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.path.map(function (p) { return new V3(q.s * 0.11, p[0], p[1]); })), 40, 0.012, 8, false), LEATHER, 0, 0, 0);
      return;
    }
    const r = (q.zf - q.zb) / 2;
    const m = add(g, new THREE.TorusGeometry(r, 0.012, 8, 24, PI), LEATHER, q.s * 0.11, q.yc, (q.zb + q.zf) / 2);
    m.rotation.y = PI / 2; m.scale.y = q.ry / r;
  });
}
// a quiver over his right shoulder: the tube, its rim, five arrows
function quiverv(a) {
  const g = a('chest', 0.04, 0.02, -0.15);
  if (vrm) {
    // just behind his back along the whole tube; the arrows clear his hair as well
    const c = Math.cos(0.45), s = Math.sin(0.45);
    let zt = 1e9, za = 1e9;
    eachVert(g, backLayers(true), function (v) {
      const t = -v.x * s + v.y * c, d = Math.abs(v.x * c + v.y * s);     // along and across the tube
      if (t > -0.27 && t < 0.27 && d < 0.065 && v.z < zt) { zt = v.z; }
      if (t >= 0.25 && t < 0.46 && d < 0.045 && v.z < za) { za = v.z; }
    });
    const dz = Math.min(zt < 1e8 ? zt - 0.008 - 0.05 : 0, za < 1e8 ? za - 0.008 - 0.03 : 0);
    g.position.z += dz;
  }
  const q = grp(g, 0, 0, 0); q.rotation.z = 0.45;          // leans over the right shoulder
  cyl(q, 0.05, 0.042, 0.5, LEATHER, 0, 0, 0);
  flat(tor(q, 0.05, 0.006, STEEL, 0, 0.25, 0));
  for (let i = 0; i < 5; i++) {
    const an = i / 5 * PI * 2, x = Math.cos(an) * 0.022, z = Math.sin(an) * 0.022;
    cyl(q, 0.004, 0.004, 0.2, M(0x8a623c), x, 0.33, z);
    box(q, 0.02, 0.05, 0.003, M(0x5fd38a), x, 0.4, z).rotation.y = an;
  }
}
// two black sheaths crossed on his back, the grips above his shoulders
function sheathsv(a) {
  const g = a('chest', 0, 0.02, -0.15);
  if (vrm) {
    const c = Math.cos(0.6), s = Math.sin(0.6);
    let zb = 1e9, zt = 1e9;
    eachVert(g, backLayers(true), function (v) {
      [-1, 1].forEach(function (k) {
        const t = -v.x * k * s + v.y * c, d = Math.abs(v.x * c + v.y * k * s);
        if (d > 0.04 || t < -0.29 || t > 0.47) { return; }
        if (t < 0.28) { zb = Math.min(zb, v.z); } else { zt = Math.min(zt, v.z); }
      });
    });
    const dz = Math.min(zb < 1e8 ? zb - 0.006 - 0.022 : 0, zt < 1e8 ? zt - 0.006 - 0.029 : 0);
    g.position.z += dz;
  }
  SIDES.forEach(function (s) {
    const q = grp(g, 0, 0, -s[1] * 0.012); q.rotation.z = s[1] * 0.6;
    box(q, 0.045, 0.55, 0.02, M(0x14161d), 0, 0, 0);
    box(q, 0.07, 0.012, 0.026, DARK, 0, 0.285, 0);
    cyl(q, 0.013, 0.013, 0.14, LEATHER, 0, 0.36, 0);
    sph(q, 0.017, G(0x8a6cff, 2.2), 0, 0.44, 0);
  });
}
Object.assign(VIS, {
  /* main hand */
  bokken: function (a) { wpn(a, { hl: 0.18, gw: 0.05, len: 0.7, w: 0.035, curve: 0.02, blade: 0x8a623c, guard: 0x6b4a2e, grip: 0x6b4a2e, wood: true }); },
  ksword: function (a) { wpn(a, { hl: 0.18, gw: 0.2, len: 0.8, w: 0.05, blade: 0xc4ced8, guard: 0xc4ced8, rune: 0x3ec6ff, runeLen: 0.3 }); },
  nblade: function (a) { wpn(a, { hl: 0.22, gw: 0.06, len: 0.85, w: 0.035, curve: 0.05, blade: 0x1a1c24, guard: 0x2c3240, grip: 0x14161d, rune: 0x8a6cff, runeLen: 0.85 }); },
  mblade: function (a) { wpn(a, { hl: 0.26, gw: 0.3, len: 1.1, w: 0.075, blade: 0x0b0c10, guard: 0xd8be7e, grip: 0x14161d, rune: 0xff4d6d, runeLen: 0.7, pommel: 0xff4d6d }); },
  hatchet: function (a) {
    const g = a('haR', 0, -0.045, 0.012); g.rotation.x = 2.9;
    cyl(g, 0.013, 0.015, 0.4, M(0x6b4a2e), 0, 0.13, 0);
    const hd = grp(g, 0, 0.3, 0);
    box(hd, 0.035, 0.07, 0.024, STEEL, 0, 0, 0);
    const bl = add(hd, blade(0.1, 0.09, 0), STEEL, 0.012, 0, 0); bl.rotation.z = -PI / 2;
  },
  /* off hand */
  buckler: function (a) { shieldv(a, { r: 0.15, face: 0x5a3d28, rim: 0xc4ced8 }); },
  eshield: function (a) { shieldv(a, { r: 0.2, tall: 1.4, face: 0x1a1c24, metal: true, rim: 0x2c3240, glow: 0xff6a30 }); },
  mtome: function (a) { tomev(a, { cover: 0x0b0c10, page: 0xe8dcc0, glow: 0xff4d6d, corner: 0xd8be7e }); },
  lantern: function (a) {
    const g = a('haL', 0.07, -0.05, 0.12);
    g.userData.y0 = -0.05; FX.off = g;
    cyl(g, 0.02, 0.045, 0.02, DARK, 0, 0.065, 0);
    cyl(g, 0.045, 0.035, 0.014, DARK, 0, -0.065, 0);
    for (let i = 0; i < 4; i++) { const an = i * PI / 2 + PI / 4; cyl(g, 0.004, 0.004, 0.12, DARK, Math.cos(an) * 0.036, 0, Math.sin(an) * 0.036); }
    sph(g, 0.026, G(0x8a6cff, 3), 0, 0, 0);
    tor(g, 0.016, 0.003, DARK, 0, 0.092, 0);
  },
  /* neck */
  tag: function (a) { neckv(a, { chain: 0xc4ced8, kind: 'tag', gem: 0xc4ced8 }); },
  charm: function (a) { neckv(a, { chain: 0x3a271d, cord: true, kind: 'tooth', gem: 0xe8dcc0 }); },
  coin: function (a) { neckv(a, { chain: 0x3a271d, cord: true, kind: 'coin', gem: 0xd8be7e }); },
  amulet: function (a) { neckv(a, { chain: 0x2c3240, gem: 0x8a6cff }); },
  eheart: function (a) { neckv(a, { chain: 0xd8be7e, gem: 0xff6a30, size: 0.028, cage: 0x2c3240 }); },
  mneck: function (a) { neckv(a, { chain: 0xd8be7e, gem: 0xff4d6d, size: 0.03, cage: 0xd8be7e }); },
  /* ring */
  band: function (a) { ringv(a, { band: 0x2c3240 }); },
  sigring: function (a) { ringv(a, { band: 0xc4ced8, stone: 0x3ec6ff }); },
  sring: function (a) { ringv(a, { band: 0x14161d, stone: 0x8a6cff }); },
  ering: function (a) { ringv(a, { band: 0x1a1c24, thick: 0.007, stone: 0xff6a30, size: 0.009 }); },
  mring: function (a) { ringv(a, { band: 0xd8be7e, thick: 0.007, stone: 0xff4d6d, size: 0.009 }); },
  first: function (a) { ringv(a, { band: 0xe8e4dc, stone: 0xbfe8ff, size: 0.009 }); },
  /* head: all of these leave the hair and the face seen */
  goggles: function (a) { circv(a, { band: 0x3a271d, cloth: true, lens: 0x5fd38a }); },
  headband: function (a) { circv(a, { band: 0xb3122e, cloth: true, thick: 0.009, tails: true }); },
  horns: function (a) { circv(a, { band: 0x1a1c24, glow: 0xff6a30, horns: 0x1a1c24 }); },
  mcrown: function (a) { circv(a, { band: 0xd8be7e, thick: 0.009, glow: 0xff4d6d, points: 5 }); },
  smask: function (a) {
    // a half-mask over nose, mouth and chin: a part of a sphere in front of the lower face (the anime model: VISV.smask)
    const g = a('head', 0, -0.03, 0.012);
    const m = add(g, new THREE.SphereGeometry(0.082, 24, 12, PI / 2 - 0.8, 1.6, PI * 0.5, PI * 0.3), M(0x14161d), 0, 0, 0);
    m.scale.set(0.86, 1.05, 1);
    [-1, 1].forEach(function (s) { const l = box(g, 0.022, 0.004, 0.004, G(0x8a6cff, 2), s * 0.022, -0.028, 0.076); l.rotation.z = s * 0.35; });
  },
  /* back: rigid pieces on the chest bone, behind the body */
  pack: packv,
  quiver: quiverv,
  sheaths: sheathsv
});

// ---------- pets: a small rigid figure by the hunter, not on a bone ----------
// Floor pets stand by his left foot and hop; floating pets hang at his left shoulder and bob. A pet is drawn on its own
// layer, which the Status headshot camera (camH) does not draw, so it is never in the headshot.
const PET_LAYER = 1;
cam.layers.enable(PET_LAYER);
function eyes(g, x, y, z, c, r) { [-1, 1].forEach(function (s) { sph(g, r || 0.01, c == null ? M(0x0b0c10) : G(c, 3), s * x, y, z); }); }
function wing(g, s, len, w, m, y, tilt) {
  const b = add(g, blade(len, w, 0.03), m, s * 0.03, y || 0, 0);
  b.rotation.z = -s * (PI / 2 - (tilt || 0.35));
  return b;
}
// a four-legged pet facing +z. o: body, eye, tail, tip, size
function beast(g, o) {
  const k = o.size || 1, bm = M(o.body);
  const body = cap(g, 0.05 * k, 0.12 * k, bm, 0, 0.11 * k, 0); body.rotation.x = PI / 2;
  sph(g, 0.052 * k, bm, 0, 0.165 * k, 0.12 * k);
  spike(g, [0, 0.155 * k, 0.15 * k], [0, -0.15, 1], 0.06 * k, 0.024 * k, bm);
  [-1, 1].forEach(function (s) {
    spike(g, [s * 0.03 * k, 0.2 * k, 0.11 * k], [s * 0.25, 1, -0.1], 0.05 * k, 0.017 * k, bm);
    [-1, 1].forEach(function (f) { cyl(g, 0.014 * k, 0.012 * k, 0.09 * k, bm, s * 0.03 * k, 0.045 * k, f * 0.065 * k); });
  });
  spike(g, [0, 0.13 * k, -0.11 * k], [0, 0.6, -1], 0.16 * k, (o.tail || 0.022) * k, bm);
  if (o.tip != null) { sph(g, 0.018 * k, G(o.tip, 2.5), 0, 0.212 * k, -0.247 * k); }
  eyes(g, 0.022 * k, 0.178 * k, 0.16 * k, o.eye, 0.008 * k);
}
// a bird that hovers. o: body, wing, eye, beak, tail (glow colour or null), glowWing
function bird(g, o) {
  const bm = M(o.body), wm = o.glowWing ? G(o.wing, 1.3) : M(o.wing);
  sph(g, 0.05, bm, 0, 0, 0, 0.85, 0.85, 1.35);
  sph(g, 0.036, bm, 0, 0.04, 0.062);
  spike(g, [0, 0.036, 0.092], [0, -0.25, 1], 0.03, 0.011, M(o.beak == null ? 0xffd84a : o.beak));
  [-1, 1].forEach(function (s) { wing(g, s, 0.17, 0.085, wm, 0.01, 0.3); });
  [-1, 0, 1].forEach(function (n) { spike(g, [n * 0.014, -0.005, -0.06], [n * 0.3, 0.1, -1], 0.1, 0.012, o.tail != null ? G(o.tail, 2) : bm); });
  eyes(g, 0.02, 0.05, 0.088, o.eye, 0.007);
}
const PET3 = {
  slime: function (g) { sph(g, 0.1, M(0x3fc6a0), 0, 0.072, 0, 1, 0.72, 1); eyes(g, 0.034, 0.085, 0.086, null, 0.012); sph(g, 0.012, M(0xeafff6), 0.04, 0.12, 0.05); },
  bat: function (g) {
    const m = M(0x2a2233);
    sph(g, 0.048, m, 0, 0, 0);
    [-1, 1].forEach(function (s) { spike(g, [s * 0.022, 0.035, 0], [s * 0.3, 1, 0], 0.04, 0.014, m); wing(g, s, 0.16, 0.09, M(0x3a2f48), 0, 0.25); });
    eyes(g, 0.017, 0.008, 0.043, 0xff4d6d, 0.007);
  },
  wisp: function (g) {
    sph(g, 0.05, G(0xff8a3d, 3), 0, 0, 0);
    spike(g, [0, 0.03, 0], [0.1, 1, 0], 0.13, 0.04, G(0xffc590, 2));
    [[0.07, 0.05, 0.02], [-0.06, 0.09, -0.02], [0.02, 0.15, 0.04]].forEach(function (p) { sph(g, 0.011, G(0xffc590, 3), p[0], p[1], p[2]); });
    eyes(g, 0.017, 0.005, 0.046, null, 0.007);
  },
  owl: function (g) {
    sph(g, 0.07, STEEL, 0, 0, 0, 0.9, 1.15, 0.85);
    [-1, 1].forEach(function (s) {
      cyl(g, 0.026, 0.026, 0.01, DARK, s * 0.028, 0.03, 0.056).rotation.x = PI / 2;
      sph(g, 0.012, G(0x3ec6ff, 3), s * 0.028, 0.03, 0.062);
      sph(g, 0.05, DARK, s * 0.066, -0.008, 0, 0.35, 1, 0.7);
      spike(g, [s * 0.035, 0.07, 0.01], [s * 0.35, 1, 0], 0.035, 0.012, STEEL);
    });
    spike(g, [0, 0.012, 0.06], [0, -0.6, 1], 0.025, 0.009, GOLDM);
  },
  fox: function (g) { beast(g, { body: 0xe8eef5, eye: 0x3ec6ff, tail: 0.04, tip: 0x3ec6ff }); },
  wolf: function (g) { beast(g, { body: 0x14161d, eye: 0x8a6cff, size: 1.2 }); },
  hawk: function (g) { bird(g, { body: 0xb8892e, wing: 0x8a6420, eye: 0xffd84a }); },
  phoenix: function (g) { bird(g, { body: 0xd8431f, wing: 0xff8a3d, glowWing: true, eye: 0xffe08a, tail: 0xffc590 }); },
  drake: function (g) {
    const m = M(0x2a1614);
    cap(g, 0.045, 0.1, m, 0, 0, 0).rotation.x = PI / 2;
    sph(g, 0.04, m, 0, 0.035, 0.1, 0.9, 0.85, 1.2);
    spike(g, [0, 0.03, 0.13], [0, -0.1, 1], 0.05, 0.022, m);
    [-1, 1].forEach(function (s) { spike(g, [s * 0.02, 0.06, 0.085], [s * 0.3, 0.8, -0.8], 0.05, 0.009, M(0x0b0c10)); wing(g, s, 0.18, 0.1, M(0x7a1f10), 0.02, 0.5); });
    spike(g, [0, 0, -0.09], [0, -0.2, -1], 0.16, 0.022, m);
    box(g, 0.012, 0.006, 0.12, G(0xff6a30, 2.2), 0, -0.044, 0);
    eyes(g, 0.02, 0.048, 0.128, 0xff6a30, 0.007);
  },
  shade: function (g) {
    const m = M(0x0b0c10);
    // a short tail: no lower than the owl, so the shield raised in the equip move passes under it
    cyl(g, 0.05, 0.008, 0.15, m, 0, 0.0, 0);
    sph(g, 0.052, m, 0, 0.1, 0);
    eyes(g, 0.018, 0.105, 0.045, 0x8f9bff, 0.008);
    [-1, 0, 1].forEach(function (n) { spike(g, [n * 0.026, 0.14, 0.015], [n * 0.2, 1, 0], n ? 0.03 : 0.045, 0.008, GOLDM); });
    // its blade in front of it, not out to the side, where the raised shield goes in the equip move
    const bl = add(g, blade(0.11, 0.014, 0), G(0x8f9bff, 1.6), 0.03, 0.01, 0.06); bl.rotation.z = -0.3;
  }
};
const PET_FLOAT = { bat: 1, wisp: 1, owl: 1, hawk: 1, phoenix: 1, drake: 1, shade: 1 };
const petG = new THREE.Group(); hero.add(petG);
let petId = null, petFloat = false;
function petSet(id) {
  if (!PET3[id]) { id = null; }
  if (id === petId) { return; }
  petId = id; clear(petG);
  if (id) {
    const g = grp(petG, 0, 0, 0);
    PET3[id](g);
    g.rotation.y = -0.45;                                   // it looks a little towards its hunter
    outline(petG);
    petFloat = !!PET_FLOAT[id];
    petG.traverse(function (o) { o.userData.pet = id; o.layers.set(PET_LAYER); });
    petPlace(clock);
  }
}
// by the left foot it hops, at the left shoulder it bobs; sized to the hunter
function petPlace(t) {
  if (!petId) { return; }
  const pk = vrmInfo.H / 1.77;
  petG.scale.setScalar(pk);
  if (petFloat) { petG.position.set(0.31 * pk, (1.45 + 0.03 * Math.sin(t * 1.7)) * pk, 0.1 * pk); petG.rotation.z = 0.06 * Math.sin(t * 0.9); }
  else { petG.position.set(0.27 * pk, Math.abs(Math.sin(t * 2.1)) * 0.025 * pk, 0.3 * pk); petG.rotation.z = 0; }
}

const worn = {}, parts = {};
let curLook = -1;
// ---------- the anime model (VRM, through the three-vrm plugin); the hunter above is the fallback ----------
let vrm = null, vrmInfo = { H: 1.77, headH: 0.24 }, blinkT = 2;
const AD = {}, hairMeshes = [];
let bodySkin = [], otherSkin = [];
let readyRes = null;
const readyP = new Promise(function (r) { readyRes = r; });   // true when the anime model is on, false if only the built hunter
const NOVRM = { shirt: true, cargo: true, runners: true };   // starter clothes = the model's own outfit
function BN(k) { return (vrm && AD[k]) || B[k]; }

// on the anime model, a few pieces are drawn differently so the face and hair stay seen
const VISV = {
  helm: function (a) {
    // a hunter's circlet: a steel band over the hair with a glowing gem and swept-back wings
    const g = a('head', 0, 0.035, 0);
    // on the anime model: at the brow, just above the eyes, facing the way the face does
    const le = vb('leftEye'), re = vb('rightEye');
    if (vrm && le && re && g.parent) {
      hero.updateMatrixWorld(true);
      const e = new V3(), e2 = new V3();
      le.getWorldPosition(e); re.getWorldPosition(e2); e.add(e2).multiplyScalar(0.5);
      g.parent.worldToLocal(e);
      g.position.set(0, e.y + 0.035, 0);
      if (e.z < 0) { g.rotation.y = PI; }
    }
    const band = flat(tor(g, 0.112, 0.007, STEEL, 0, 0, 0)); band.rotation.x = PI / 2 + 0.22; band.scale.set(0.9, 1, 1);
    const line = flat(tor(g, 0.113, 0.0025, G(0x3ec6ff, 2.2), 0, -0.004, 0)); line.rotation.x = PI / 2 + 0.22; line.scale.set(0.9, 1, 1);
    const plate = box(g, 0.05, 0.026, 0.01, STEEL, 0, -0.012, 0.106); plate.rotation.x = -0.25;
    const gem = add(g, new THREE.OctahedronGeometry(0.011), G(0x3ec6ff, 3), 0, -0.012, 0.113);
    gem.scale.set(0.8, 1.2, 0.5);
    SIDES.forEach(function (s) {
      spike(g, [s[1] * 0.098, 0.0, 0.01], [s[1] * 0.35, 0.55, -1], 0.08, 0.012, STEEL);
      spike(g, [s[1] * 0.096, -0.012, 0.0], [s[1] * 0.3, 0.2, -1], 0.06, 0.009, DARK);
    });
    // sized to the model's own hair, so the band sits over it and is not lost inside it
    let hr = hairRing(g, -0.03, 0.045);
    if (hr && vrm) {
      // the band leans down at the front: lift it so the front sits on the brow, not over the eyes, and measure again
      g.position.y += Math.sin(0.22) * (hr.rz + 0.018) + 0.012;
      hr = hairRing(g, -0.03, 0.045) || hr;
    }
    g.userData.hr = hr;
    if (hr) {
      // on an inner group: the slot group's own scale is used by the equip flash
      const fitG = new THREE.Group();
      g.children.slice().forEach(function (k) { fitG.add(k); });
      g.add(fitG);
      fitG.position.set(0, 0, hr.cz);
      fitG.scale.set(Math.max(1, (hr.rx + 0.018) / 0.1008), 1, Math.max(1, (hr.rz + 0.018) / 0.112));
    }
  },
  hood: function (a) {
    // a bigger hood that fits over anime hair
    const C = CL(0x1c212c);
    const g = a('head', 0, 0.01, -0.012);
    add(g, new THREE.SphereGeometry(0.135, 32, 18, PI / 2 + 0.95, PI * 2 - 1.9, 0, PI * 0.64), C, 0, 0, 0).scale.set(1.08, 1.12, 1.12);
    cyl(a('chest', 0, 0.2, -0.005), 0.1, 0.25, 0.16, C, 0, -0.02, 0, true, 0.75, PI * 2 - 1.5).scale.z = 0.75;
  }
};
// how far the hair reaches round group g (in g's frame), between heights y0 and y1: half widths and the centre's z
function hairRing(g, y0, y1) {
  if (!hairMeshes.length) { return null; }
  hero.updateMatrixWorld(true); _bm.clear();
  const inv = g.matrixWorld.clone().invert(), v = new V3();
  let rx = 0, zf = -1e9, zb = 1e9, n = 0;
  hairMeshes.forEach(function (m) {
    if (!m.isSkinnedMesh) { return; }
    const used = usedOf(m), list = [];
    for (let i = 0; i < used.length; i++) { if (used[i]) { list.push(i); } }
    const p = posed(m, list);
    for (let q = 0; q < list.length; q++) {
      v.set(p[q * 3], p[q * 3 + 1], p[q * 3 + 2]).applyMatrix4(inv);
      if (v.y < y0 || v.y > y1) { continue; }
      rx = Math.max(rx, Math.abs(v.x)); zf = Math.max(zf, v.z); zb = Math.min(zb, v.z); n++;
    }
  });
  _bm.clear();
  if (n < 20) { return null; }
  return { rx: rx, rz: (zf - zb) / 2, cz: (zf + zb) / 2 };
}
// The Shadow Mask on the anime model: a shell that follows his own lower face just in front of it, from under the eyes to
// under the chin and round to where the cheeks turn away, so it sits on the face (which is smaller than the hair) and cannot
// sink in. Measured from the face as he stands; the built shape (VIS.smask) if the face cannot be found.
VISV.smask = function (a) {
  const g = a('head', 0, 0, 0);
  if (!maskShell(g)) { VIS.smask(a); }
};
function maskShell(g) {
  const le = vb('leftEye'), re = vb('rightEye');
  if (!vrm || !le || !re || !g.parent) { return false; }
  hero.updateMatrixWorld(true);
  const e = new V3(), e2 = new V3();
  le.getWorldPosition(e); re.getWorldPosition(e2); e.add(e2).multiplyScalar(0.5);
  if (g.parent.worldToLocal(e.clone()).z < 0) { g.rotation.y = PI; }    // face the way the face does
  hero.updateMatrixWorld(true);
  g.worldToLocal(e);                                                     // the eyes' middle, in g's frame
  // the bottom of the eyes: the lowest point of the eye whites and the eye lines
  const eyeM = [];
  vrm.scene.traverse(function (o) {
    if (!o.isMesh) { return; }
    const mn = (Array.isArray(o.material) ? o.material : [o.material]).map(function (m) { return (m && m.name) || ''; }).join(' ');
    if (/EyeWhite|Eyeline|Eyelash/i.test(mn)) { eyeM.push(o); }
  });
  let yEye = 1e9;
  eachVert(g, eyeM, function (v) { if (Math.abs(v.x) < 0.09 && v.y < yEye && v.y > e.y - 0.06) { yEye = v.y; } });
  if (yEye > 1e8) { yEye = e.y - 0.02; }
  // the front of the face: per 5 mm cell over x and y, the furthest z of his skin
  const C = 0.005, X0 = -0.11, NX = 44, Y0 = yEye - 0.22, NY = 46;
  const F = new Float32Array(NX * NY).fill(-1e9);
  eachVert(g, bodySkin, function (v) {
    if (v.z < e.z - 0.16) { return; }
    const ix = Math.floor((v.x - X0) / C), iy = Math.floor((v.y - Y0) / C);
    if (ix < 0 || iy < 0 || ix >= NX || iy >= NY) { return; }
    const k = iy * NX + ix; if (v.z > F[k]) { F[k] = v.z; }
  });
  // every cell at least as far out as its neighbours (no gaps), then draped: dips are filled and it is smoothed,
  // but it never goes behind the face
  const D = new Float32Array(NX * NY).fill(-1e9);
  for (let iy = 0; iy < NY; iy++) { for (let ix = 0; ix < NX; ix++) {
    let m = -1e9;
    for (let b = -1; b <= 1; b++) { for (let c = -1; c <= 1; c++) { const y = iy + b, x = ix + c; if (y >= 0 && x >= 0 && y < NY && x < NX) { m = Math.max(m, F[y * NX + x]); } } }
    D[iy * NX + ix] = m;
  } }
  let S = D.slice();
  for (let it = 0; it < 3; it++) {
    const T = new Float32Array(NX * NY);
    for (let iy = 0; iy < NY; iy++) { for (let ix = 0; ix < NX; ix++) {
      const k = iy * NX + ix;
      if (D[k] < -1e8) { T[k] = -1e9; continue; }
      let s = 0, n = 0;
      for (let b = -1; b <= 1; b++) { for (let c = -1; c <= 1; c++) { const y = iy + b, x = ix + c; if (y >= 0 && x >= 0 && y < NY && x < NX && S[y * NX + x] > -1e8) { s += S[y * NX + x]; n++; } } }
      T[k] = Math.max(D[k], s / n);
    } }
    S = T;
  }
  function at(x, y) {                                     // the draped front at (x, y), from the valid cells round it
    const fx = (x - X0) / C - 0.5, fy = (y - Y0) / C - 0.5, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, w = fy - iy;
    let s = 0, n = 0;
    [[0, 0, (1 - u) * (1 - w)], [1, 0, u * (1 - w)], [0, 1, (1 - u) * w], [1, 1, u * w]].forEach(function (q) {
      const x2 = ix + q[0], y2 = iy + q[1];
      if (x2 < 0 || y2 < 0 || x2 >= NX || y2 >= NY) { return; }
      const z = S[y2 * NX + x2]; if (z > -1e8) { s += z * q[2]; n += q[2]; }
    });
    return n > 0 ? s / n : null;
  }
  const mid = function (iy) { let m = -1e9; for (let ix = 20; ix <= 23; ix++) { m = Math.max(m, D[iy * NX + ix]); } return m; };   // |x| under 1 cm
  // the chin: going down from the eyes, where the middle of the face falls 3 cm behind its front (that is the neck)
  const iyT = Math.min(NY - 1, Math.floor((yEye - Y0) / C));
  let zN = -1e9;
  for (let iy = iyT; iy >= 0; iy--) { zN = Math.max(zN, mid(iy)); }
  let iyB = 0;
  for (let iy = iyT; iy >= 0; iy--) { if (mid(iy) < zN - 0.03) { iyB = iy + 1; break; } }
  const yTop = yEye - 0.004, yBot = Y0 + iyB * C - 0.002;
  if (zN < -1e8 || yTop - yBot < 0.04) { return false; }
  // how wide it is: out to where the cheeks are 3 cm behind the middle of the face
  function half(y) {
    const iy = clamp(Math.floor((y - Y0) / C), 0, NY - 1), zc = mid(iy);
    let r = 0;
    for (let n = 0; n < 22; n++) {
      const a = D[iy * NX + 22 + n], b = D[iy * NX + 21 - n];
      if (a < zc - 0.03 || b < zc - 0.03) { break; }
      r = (n + 1) * C;
    }
    return r;
  }
  const NR = 12, NC = 16, OFF = 0.005, hw = [];
  for (let j = 0; j <= NR; j++) { hw.push(Math.max(0.012, 0.95 * half(yTop + (yBot - yTop) * j / NR))); }
  const hs = hw.map(function (h, j) { return (hw[Math.max(0, j - 1)] + 2 * h + hw[Math.min(NR, j + 1)]) / 4; });
  const pos = [], idx = [];
  for (let j = 0; j <= NR; j++) {
    const y = yTop + (yBot - yTop) * j / NR;
    for (let i = 0; i <= NC; i++) {
      const x = hs[j] * (2 * i / NC - 1), z = at(x, y);
      pos.push(x, y, (z == null ? zN - 0.03 : z) + OFF);
    }
  }
  for (let j = 0; j < NR; j++) { for (let i = 0; i < NC; i++) {
    const p = j * (NC + 1) + i, q = p + 1, r = p + NC + 1, s = r + 1;
    idx.push(p, r, q, q, r, s);
  } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  add(g, geo, M(0x14161d), 0, 0, 0);
  // two violet slits over the mouth
  const ys = yTop + (yBot - yTop) * 0.4, js = Math.round(0.4 * NR);
  [-1, 1].forEach(function (s) {
    const x = s * 0.4 * hs[js], z = at(x, ys);
    box(g, 0.022, 0.004, 0.006, G(0x8a6cff, 2), x, ys, (z == null ? zN : z) + OFF + 0.001).rotation.z = s * 0.35;
  });
  g.userData.hr = { yEye: +yEye.toFixed(4), eye: +e.y.toFixed(4), yTop: +yTop.toFixed(4), yBot: +yBot.toFixed(4), zN: +zN.toFixed(4), hw: hs.map(function (h) { return +h.toFixed(3); }) };
  return true;
}
// clothing items: on the anime model each one is a skinned mesh on his own skeleton (js/garments.js), never a rigid shape
const CLOTH = { hood: 1, helm: 1, shirt: 1, plate: 1, coat: 1, wraps: 1, gaunt: 1, cargo: 1, greaves: 1, runners: 1, boots: 1, cloak: 1,
  // the shop's clothing (job 113)
  vest: 1, track: 1, hightops: 1, sjacket: 1, lgloves: 1, trail: 1, tboots: 1, bracers: 1, gcape: 1, sleggings: 1, sboots: 1, ecuirass: 1, efists: 1,
  egreaves: 1, eboots: 1, ecape: 1, mmail: 1, mhands: 1, mlegs: 1, mboots: 1, mmantle: 1, windrun: 1, stormbr: 1, wraith: 1, dragon: 1 };
let GAR = null;          // the garment builders for the loaded model, from makeGarments()
function wearSlot(slot, id) {
  (parts[slot] || []).forEach(function (g) { if (g.parent) { g.parent.remove(g); } });
  parts[slot] = []; FX[slot] = null; worn[slot] = id;
  // a starter item on the model is its own outfit, unless the model has no such clothes: then the drawn one is used
  const anyCloth = modelCloth.chest.length + modelCloth.legs.length + modelCloth.feet.length > 0;
  const own = vrm && NOVRM[id] && (!anyCloth || (modelCloth[slot] && modelCloth[slot].length > 0));
  if (id && vrm && !own && GAR && GAR[id]) {
    parts[slot] = GAR[id].build();
    if (GAR[id].fx) { FX[slot] = GAR[id].fx; }
  } else {
    let build = id && ((vrm && VISV[id]) || VIS[id]);
    if (vrm && CLOTH[id] && !(GAR && GAR[id]) && id !== 'helm') { build = null; }   // no rigid clothes on the model
    if (!vrm && CLOTH[id] && !NOVRM[id]) { build = null; }                          // the built stand-in wears only its starter clothes
    if (build && !own) {
      build(function (bone, x, y, z) { const g = grp(BN(bone), x, y, z); parts[slot].push(g); return g; });
      parts[slot].forEach(outline);
    }
  }
  parts[slot].forEach(function (g) { g.traverse(function (o) { o.userData.item = id; }); });
  const covered = worn.head === 'hood' || (worn.head === 'helm' && !vrm);
  B.hair.visible = !covered;
  hairMeshes.forEach(function (m) { m.visible = !covered; });
  clothShow();
  // a pack, quiver or sheaths sits just behind what he wears on his chest, head and neck: put it on again when that changes
  if (vrm && (slot === 'chest' || slot === 'head' || slot === 'neck') && BACKFIT[worn.back]) { wearSlot('back', worn.back); }
}
// the model's own clothes are the starter items. Without them the hunter is bare, so new gear never sits over them
const STARTER = { chest: 'shirt', legs: 'cargo', feet: 'runners' };
const modelCloth = { chest: [], legs: [], feet: [], hands: [], acc: [] };
function clothShow() {
  Object.keys(modelCloth).forEach(function (s) {
    const on = !!STARTER[s] && worn[s] === STARTER[s];
    modelCloth[s].forEach(function (m) { m.visible = on; });
  });
}
function clothSlot(mn) {
  if (/hair/i.test(mn)) { return 'hair'; }
  if (/(tops|onepiece|one_piece|jacket|coat|shirt|inner|outer|hoodie)/i.test(mn)) { return 'chest'; }
  if (/(bottoms|pants|skirt|shorts|trouser)/i.test(mn)) { return 'legs'; }
  if (/(shoes|boots|socks|sneaker|legwear)/i.test(mn)) { return 'feet'; }
  if (/glove/i.test(mn)) { return 'hands'; }
  if (/accessor/i.test(mn)) { return 'acc'; }
  if (/(skin|body)/i.test(mn) && !/cloth/i.test(mn)) { return 'skin'; }
  return '';
}
// measure the bare body round each bone (from the skin mesh in its rest pose), so gear can be sized to fit over it
const BODY_REF = { hips: [0.145, 0.104], torso: [0.186, 0.112], ua: [0.046, 0.044], la: [0.039, 0.035], ul: [0.068, 0.065], ll: [0.053, 0.05] };
const BODY_GROUPS = { hips: ['hips'], torso: ['spine', 'chest', 'upperChest'], ua: ['leftUpperArm', 'rightUpperArm'], la: ['leftLowerArm', 'rightLowerArm'], ul: ['leftUpperLeg', 'rightUpperLeg'], ll: ['leftLowerLeg', 'rightLowerLeg'] };
function measureBody(v, skinMeshes) {
  const raw = new Map();
  Object.keys(BODY_GROUPS).forEach(function (gk) {
    BODY_GROUPS[gk].forEach(function (n) { const rb = v.humanoid.getRawBoneNode(n); if (rb) { raw.set(rb, gk); } });
  });
  const acc = {}, p = new V3(), bp = new V3(), bpos = new Map();
  skinMeshes.forEach(function (o) {
    const ga = o.geometry.attributes, pos = ga.position, si = ga.skinIndex, sw = ga.skinWeight;
    if (!pos || !si || !sw || !o.skeleton) { return; }
    const bones = o.skeleton.bones;
    for (let i = 0; i < pos.count; i++) {
      let j = 0, w = -1;
      for (let c = 0; c < 4; c++) { const ww = sw.getComponent(i, c); if (ww > w) { w = ww; j = si.getComponent(i, c); } }
      const bone = bones[j], gk = bone && raw.get(bone);
      if (!gk) { continue; }
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (!bpos.has(bone)) { bpos.set(bone, bone.getWorldPosition(new V3())); }
      bp.copy(bpos.get(bone));
      const arm = gk === 'ua' || gk === 'la';
      if (!acc[gk]) { acc[gk] = [[], []]; }
      acc[gk][0].push(arm ? p.y - bp.y : p.x - bp.x);
      acc[gk][1].push(p.z - bp.z);
    }
  });
  const out = {};
  Object.keys(acc).forEach(function (gk) {
    if (acc[gk][0].length < 30) { return; }
    out[gk] = acc[gk].map(function (arr) {
      arr.sort(function (a, b) { return a - b; });
      return (arr[Math.floor(arr.length * 0.97)] - arr[Math.floor(arr.length * 0.03)]) / 2;
    });
  });
  return out;
}

// The hunter ships with the app: assets/hunter.vrm (VRoid AvatarSample_C, male; licence in the file: Everyone, commercial Allow).
// Tino's own VRoid hunter can be loaded with pickVRM() or dragged onto the page. No online models: the app works offline.
const VRM_URLS = [new URL('assets/hunter.vrm', document.baseURI).href];
let GLmod = null, Vmod = null, vLoader = null;
const VMAP = {
  hips: 'hips', spine: 'spine', chest: ['upperChest', 'chest'], neck: 'neck', head: 'head',
  shR: 'rightUpperArm', elR: 'rightLowerArm', haR: 'rightHand', shL: 'leftUpperArm', elL: 'leftLowerArm', haL: 'leftHand',
  hipR: 'rightUpperLeg', knR: 'rightLowerLeg', anR: 'rightFoot', hipL: 'leftUpperLeg', knL: 'leftLowerLeg', anL: 'leftFoot'
};
let vfl = 1;             // VRM 0.x models need x and z turns mirrored
let underK = 1;          // the glow from the circle below: full on the built hunter, faint on the anime model
function modelNote(txt) {
  const el = document.getElementById('mk-model');
  if (!el) { return; }
  let c = '';
  if (vrm) {
    const n = modelCloth.chest.length + modelCloth.legs.length + modelCloth.feet.length;
    c = n ? ' Its own clothes were found (top ' + modelCloth.chest.length + ', bottom ' + modelCloth.legs.length + ', shoes ' + modelCloth.feet.length + '), so it can be bare.'
      : ' Its own clothes could not be told apart, so it cannot be bare yet.';
  }
  el.textContent = txt + c;
}
function vb(name) { return vrm ? vrm.humanoid.getNormalizedBoneNode(name) : null; }

async function getLoader() {
  if (vLoader) { return vLoader; }
  GLmod = await import('three/addons/loaders/GLTFLoader.js');
  Vmod = await import('@pixiv/three-vrm');
  vLoader = new GLmod.GLTFLoader();
  vLoader.register(function (p) { return new Vmod.VRMLoaderPlugin(p); });
  return vLoader;
}
async function loadVRM() {
  let loader;
  try { loader = await getLoader(); } catch (e) { modelNote('3D model: the built hunter (the anime plugin did not load).'); readyRes(false); return; }
  for (let i = 0; i < VRM_URLS.length; i++) {
    try {
      const gltf = await loader.loadAsync(VRM_URLS[i]);
      const v = gltf.userData.vrm;
      if (!v) { continue; }
      if (vrm && i > 0) { return; }          // a model dragged in meanwhile wins
      useVRM(v, Vmod);
      modelNote('3D model: VRoid sample avatar C (in the app), a male stand-in until your own hunter is made.');
      return;
    } catch (e) { /* try the next one */ }
  }
  if (!vrm) { modelNote('3D model: the built hunter (no anime model could be loaded). Drag your .vrm file onto the page to try one.'); readyRes(false); }
}
// load a .vrm from the PC or phone: drag it onto the page, or use the demo button
async function loadFile(file) {
  if (!file) { return; }
  modelNote('3D model: loading ' + file.name + '...');
  try {
    const loader = await getLoader();
    const buf = await file.arrayBuffer();
    loader.parse(buf, '', function (gltf) {
      if (gltf.userData.vrm) { useVRM(gltf.userData.vrm, Vmod); modelNote('3D model: ' + file.name + ' (your own, three-vrm plugin).'); }
      else { modelNote('3D model: ' + file.name + ' is not a VRM model.'); }
    }, function () { modelNote('3D model: ' + file.name + ' could not be read.'); });
  } catch (e) { modelNote('3D model: ' + file.name + ' could not be read.'); }
}
function pickVRM() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.vrm';
  inp.onchange = function () { loadFile(inp.files && inp.files[0]); };
  inp.click();
}
window.addEventListener('dragover', function (e) { e.preventDefault(); });
window.addEventListener('drop', function (e) {
  e.preventDefault();
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f && /\.vrm$/i.test(f.name)) { loadFile(f); }
});

const SHADE = new THREE.Color(P3.shade);
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function useVRM(v, V) {
  // swap out a model loaded before
  if (vrm) {
    if (vrm.scene.parent) { vrm.scene.parent.remove(vrm.scene); }
    if (V.VRMUtils.deepDispose) { V.VRMUtils.deepDispose(vrm.scene); }
    Object.keys(AD).forEach(function (k) { delete AD[k]; });
    hairMeshes.length = 0;
    Object.keys(modelCloth).forEach(function (s) { modelCloth[s].length = 0; });
    vrm = null;
  }
  if (V.VRMUtils.rotateVRM0) { V.VRMUtils.rotateVRM0(v); }
  vfl = (v.meta && v.meta.metaVersion === '0') ? -1 : 1;
  const skinMeshes = [], otherMeshes = [];
  v.scene.traverse(function (o) {
    if (!o.isMesh) { return; }
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    // material names first: a VRoid body is one mesh split by material (skin, tops, bottoms, shoes)
    const mn = mats.map(function (m) { return (m && m.name) || ''; }).join(' ') + ' ' + (o.name || '');
    const cs = clothSlot(mn);
    if (cs === 'hair') { hairMeshes.push(o); }
    else if (modelCloth[cs]) { modelCloth[cs].push(o); }
    else if (cs === 'skin' && o.isSkinnedMesh) { skinMeshes.push(o); }
    else if (o.isSkinnedMesh && !/face|eye/i.test(mn)) { otherMeshes.push(o); }
    // the Solo Leveling look, kept subtle: a thin blue edge on the outline only, true colours inside
    mats.forEach(function (m) {
      if (!m || !m.isMToonMaterial) { return; }
      if (m.parametricRimColorFactor) { m.parametricRimColorFactor.set(P3.rim).multiplyScalar(0.45); }
      if ('parametricRimFresnelPowerFactor' in m) { m.parametricRimFresnelPowerFactor = 6; }
      if ('parametricRimLiftFactor' in m) { m.parametricRimLiftFactor = 0; }
      if ('rimLightingMixFactor' in m) { m.rimLightingMixFactor = 0.6; }
      if (m.shadeColorFactor) { m.shadeColorFactor.lerp(SHADE, 0.1); }
    });
  });
  hero.add(v.scene);
  const root = v.humanoid.normalizedHumanBonesRoot;
  if (root && !root.parent) { v.scene.add(root); }
  vrm = v;
  B.hips.visible = false;
  // measure the model in its rest pose, facing front
  const ry = hero.rotation.y; hero.rotation.y = 0;
  hero.updateMatrixWorld(true);
  function P(n) { const b = vb(n); if (!b) { return null; } const p = new V3(); b.getWorldPosition(p); return p; }
  function D(a, b) { const p = P(a), q = P(b); return p && q ? p.distanceTo(q) : 0; }
  const hw = P('head');
  let H = new THREE.Box3().setFromObject(v.scene).max.y;
  if (!(H > 0.5 && H < 3)) { H = hw.y * 1.12; }
  const headH = Math.max(0.12, H - hw.y);
  vrmInfo = { H: H, headH: headH };
  const g = H / 1.77;
  const pL = P('leftUpperArm'), pR = P('rightUpperArm'), lL = P('leftUpperLeg'), lR = P('rightUpperLeg'), nk = P('neck'), sp = P('spine');
  const wS = pL && pR ? clamp(Math.abs(pL.x - pR.x) / 0.4, 0.5 * g, 1.5 * g) : g;     // shoulder width
  const wH = lL && lR ? clamp(Math.abs(lL.x - lR.x) / 0.19, 0.5 * g, 1.5 * g) : g;     // hip width
  const th = nk && sp ? clamp((nk.y - sp.y) / 0.48, 0.5 * g, 1.5 * g) : g;             // torso height
  function L(a, b, n) { const d = D(a, b); return d ? clamp(d / n, 0.5 * g, 1.6 * g) : g; }
  const SC = {
    hips: [wH, g, wH], spine: [wS, th, wS], chest: [wS, th, wS], neck: [g, g, g],
    shL: [wS, L('leftUpperArm', 'leftLowerArm', 0.29), wS], shR: [wS, L('rightUpperArm', 'rightLowerArm', 0.29), wS],
    elL: [wS, L('leftLowerArm', 'leftHand', 0.25), wS], elR: [wS, L('rightLowerArm', 'rightHand', 0.25), wS],
    haL: [g, g, g], haR: [g, g, g],
    hipL: [wH, L('leftUpperLeg', 'leftLowerLeg', 0.42), wH], hipR: [wH, L('rightUpperLeg', 'rightLowerLeg', 0.42), wH],
    knL: [wH, L('leftLowerLeg', 'leftFoot', 0.42), wH], knR: [wH, L('rightLowerLeg', 'rightFoot', 0.42), wH],
    anL: [wH, g, g], anR: [wH, g, g]
  };
  // better: size the gear from the bare body itself, with a little room so it sits over the skin, not inside it
  let body = {};
  try { body = measureBody(v, skinMeshes.length ? skinMeshes : otherMeshes); } catch (e) { body = {}; }
  const ROOM = 1.07;
  function fitW(gk, i) { return body[gk] ? clamp(body[gk][i] / BODY_REF[gk][i] * ROOM, 0.4 * g, 1.8 * g) : null; }
  function over(keys, gk) {
    const sx = fitW(gk, 0), sz = fitW(gk, 1);
    if (sx == null || sz == null) { return; }
    keys.forEach(function (k) { SC[k][0] = sx; SC[k][2] = sz; });
  }
  over(['hips'], 'hips'); over(['spine', 'chest'], 'torso');
  over(['shL', 'shR'], 'ua'); over(['elL', 'elR'], 'la');
  over(['hipL', 'hipR'], 'ul'); over(['knL', 'knR'], 'll');
  if (body.ll) { const fx = fitW('ll', 0); if (fx != null) { SC.anL[0] = SC.anR[0] = Math.max(fx, g * 0.9); } }
  // gear adapters: the built hunter's joint frames, laid on the model's bones and stretched to its size
  Object.keys(VMAP).forEach(function (k) {
    let names = VMAP[k]; if (!Array.isArray(names)) { names = [names]; }
    let bone = null;
    names.some(function (n) { bone = vb(n); return !!bone; });
    if (!bone) { return; }
    const outer = grp(bone, 0, 0, 0);
    if (vfl < 0) { outer.rotation.y = PI; }      // VRM 0.x faces the other way inside its own frame
    const inner = grp(outer, 0, 0, 0);
    const s = SC[k] || [g, g, g];
    inner.scale.set(s[0], s[1], s[2]);
    if (/^(sh|el|ha)/.test(k)) { inner.rotation.z = (k.slice(-1) === 'L' ? 1 : -1) * PI / 2; }   // arms rest sideways (T-pose)
    if (k === 'head') { inner.position.y = headH * 0.48; inner.scale.setScalar(headH / 0.235); }
    if (k === 'chest' && nk) {                  // the built chest joint sits 0.2 below the neck
      const bp = new V3(); bone.getWorldPosition(bp);
      inner.position.y = nk.y - 0.2 * th - bp.y;
    }
    AD[k] = inner;
  });
  hero.rotation.y = ry;
  bodySkin = skinMeshes.slice(); otherSkin = otherMeshes.slice();
  try {
    GAR = makeGarments({ THREE: THREE, vrm: v, cloth: modelCloth, skin: skinMeshes, hair: hairMeshes, M: M, G: G, INK: INK, GRAD: GRAD, GRAD_M: GRAD_M });
  } catch (e) { GAR = null; console.error('garments', e); }
  if (v.lookAt) { v.lookAt.target = cam; }
  // full body: a little below eye level, so he looks taller
  cam.position.set(0, 0.6 * H, 2.45 * H);
  cam.lookAt(0, 0.5 * H, 0);
  // the model's own toon shader looks right without film tone mapping
  [R1, R2].forEach(function (r) { r.toneMapping = THREE.NoToneMapping; });
  // anime models are lit like a studio: one clean white key, soft neutral fill, faint blue from behind
  key.color.set(0xfff6ee); key.intensity = 2.6; key.position.set(-1.5, 3, 4);
  hemi.color.set(0xe8eeff); hemi.groundColor.set(0x22262f); hemi.intensity = 0.55;
  rimA.intensity = 0.35; rimB.intensity = 0.25;
  underK = 0.12;
  // put the worn gear back on, now on the model
  SL.forEach(function (s) { const id = worn[s]; worn[s] = undefined; wearSlot(s, id || null); });
  readyRes(true);
}

// skeletal idle on the model: breathing, weight shift, arms down, a glance round; the plugin adds hair sway and blinks
const FING = [['Index', 0.3], ['Middle', 0.42], ['Ring', 0.52], ['Little', 0.62]];
function animVRM(dt, t, br, pose) {
  const f = vfl, set = function (n, x, y, z) { const b = vb(n); if (b) { b.rotation.set(f * x, y, f * z); } };
  // a calm hero stance: weight on the left leg, right knee loose, hip tilted, shoulders level
  const sway = 0.035 + 0.012 * Math.sin(t * 0.6);
  set('hips', 0, 0.06, sway);
  set('spine', 0.02 * br - 0.05 * pose, -0.03, -0.55 * sway);
  set('chest', -0.012 * br, -0.02, -0.25 * sway);
  set('upperChest', -0.015 * br - 0.03 * pose, 0, -0.2 * sway);
  set('leftUpperLeg', 0, 0, 0.05 - sway);
  set('rightUpperLeg', -0.1, 0, -0.09 - sway);
  set('rightLowerLeg', 0.16, 0, 0);
  set('rightFoot', -0.04, 0.12, 0);
  set('leftFoot', 0, -0.08, 0);
  // head: chin a little down, a slow look round; the eyes follow the camera
  set('neck', 0.03 + 0.015 * Math.sin(t * 0.5 + 1) - 0.06 * pose, 0.07 * Math.sin(t * 0.33), 0);
  set('head', 0.04 + 0.015 * Math.sin(t * 0.5 + 1) - 0.06 * pose, 0.07 * Math.sin(t * 0.33), 0.02);
  // arms hang close to the body with a soft elbow; on equip they lift and open
  set('leftShoulder', 0, 0, -0.03 + 0.01 * br);
  set('rightShoulder', 0, 0, 0.03 - 0.01 * br);
  set('leftUpperArm', 0.04 * Math.sin(t * 0.8 + 1) + 0.06, 0.1, -1.3 + 0.012 * br + 0.65 * pose);
  set('rightUpperArm', 0.04 * Math.sin(t * 0.8 - 1) + 0.06, -0.1, 1.3 - 0.012 * br - 0.65 * pose);
  set('leftLowerArm', 0, -0.28 - 0.35 * pose, 0);
  set('rightLowerArm', 0, 0.28 + 0.35 * pose, 0);
  set('leftHand', 0, -0.1, -0.12); set('rightHand', 0, 0.1, 0.12);
  // relaxed, half-closed fingers instead of flat hands
  FING.forEach(function (fg) {
    const c = fg[1] + 0.25 * pose;
    ['Proximal', 'Intermediate', 'Distal'].forEach(function (seg, n) {
      const a = c * (n === 0 ? 0.8 : 1);
      set('left' + fg[0] + seg, 0, 0, -a);
      set('right' + fg[0] + seg, 0, 0, a);
    });
  });
  set('leftThumbProximal', 0, -0.25, -0.1); set('rightThumbProximal', 0, 0.25, 0.1);
  set('leftThumbDistal', 0, -0.2, 0); set('rightThumbDistal', 0, 0.2, 0);
  const em = vrm.expressionManager;
  if (em) {
    blinkT -= dt;
    let bl = 0;
    if (blinkT < 0.15) { bl = Math.sin(Math.max(0, blinkT) / 0.15 * PI); }
    if (blinkT <= 0) { blinkT = 2 + Math.random() * 3; }
    em.setValue('blink', bl);
    em.setValue('happy', 0.6 * pose);
  }
  vrm.update(dt);
}

// ---------- the equip flash: a ring of light runs up the body, the new piece pops in ----------
const ringFx = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: P3.spark, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
ringFx.rotation.x = PI / 2; scene.add(ringFx);
let fx = -1, fxSlot = null;
function backOut(x) { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

// ---------- turning by drag; it eases back to a three-quarter view ----------
let drag = false, lx = 0, idleT = 9, rotY = -0.3;
R1.domElement.addEventListener('pointerdown', function (e) { drag = true; lx = e.clientX; idleT = 0; });
window.addEventListener('pointermove', function (e) { if (drag) { rotY += (e.clientX - lx) * 0.012; lx = e.clientX; } });
window.addEventListener('pointerup', function () { drag = false; });
window.addEventListener('pointercancel', function () { drag = false; });

function animate(dt, t) {
  const br = Math.sin(t * 1.6);
  let pose = 0;
  if (fx >= 0) {
    fx += dt;
    const k = Math.min(1, fx / 0.9);
    pose = Math.sin(k * PI);
    ringFx.position.y = k * 1.9 * vrmInfo.H / 1.77;
    ringFx.scale.setScalar(1 - k * 0.45);
    ringFx.material.opacity = pose;
    const e = backOut(Math.min(1, fx / 0.45));
    (parts[fxSlot] || []).forEach(function (g) { g.scale.setScalar(Math.max(0.01, e)); });
    if (fx > 1) { fx = -1; ringFx.material.opacity = 0; (parts[fxSlot] || []).forEach(function (g) { g.scale.setScalar(1); }); }
  }
  B.spine.rotation.x = 0.015 * br - 0.05 * pose;
  B.chest.rotation.x = -0.01 * br;
  B.hips.rotation.z = 0.018 * Math.sin(t * 0.6);
  B.hipR.rotation.z = -B.hips.rotation.z;
  B.hipL.rotation.z = -B.hips.rotation.z;
  B.head.rotation.y = 0.16 * Math.sin(t * 0.33);
  B.head.rotation.x = 0.03 * Math.sin(t * 0.5 + 1) - 0.1 * pose;
  SIDES.forEach(function (a) {
    const k = a[0], s = a[1];
    B['sh' + k].rotation.z = s * (0.13 + 0.012 * br + 0.55 * pose);
    B['sh' + k].rotation.x = -0.06 + 0.03 * Math.sin(t * 0.8 + s);
    B['el' + k].rotation.x = -0.32 - 0.3 * pose;
  });
  if (FX.back) { FX.back.rotation.x = 0.05 + 0.035 * Math.sin(t * 1.1); }
  if (FX.chest) { FX.chest.rotation.x = 0.015 * Math.sin(t * 1.1 + 0.5); }
  if (FX.off) { FX.off.position.y = FX.off.userData.y0 + 0.012 * Math.sin(t * 2.2); }
  if (FX.neck) { FX.neck.rotation.y += dt * 1.2; }
  under.intensity = (4 + 0.8 * Math.sin(t * 1.3) + 14 * pose) * underK;
  circle.rotation.z += dt * 0.12;
  for (let i = 0; i < PN; i++) {
    pPos[i * 3 + 1] += pSpd[i] * dt * (1 + 5 * pose);
    if (pPos[i * 3 + 1] > 2.1) { pPos[i * 3 + 1] = 0; }
  }
  pGeo.attributes.position.needsUpdate = true;
  if (!drag) {
    idleT += dt;
    rotY = ((rotY + 0.3 + PI) % (PI * 2) + PI * 2) % (PI * 2) - PI - 0.3;
    if (idleT > 2.5) { rotY += (-0.3 - rotY) * Math.min(1, dt * 1.2); }
  }
  hero.rotation.y = rotY;
  petPlace(t);
  if (vrm) { animVRM(dt, t, br, pose); }
}

function fit(r, c, el) {
  const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) { return false; }
  if (r.userData_w !== w || r.userData_h !== h) {
    r.userData_w = w; r.userData_h = h;
    r.setSize(w, h, false);
    c.aspect = w / h; c.updateProjectionMatrix();
  }
  return true;
}
const hv = new V3(), hv2 = new V3();
let last = performance.now(), clock = 0;
let fitMode = false;     // the fit check drives every frame itself
function loop(now) {
  requestAnimationFrame(loop);
  if (fitMode) { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
  const a = R1.domElement, b = R2.domElement;
  const showA = a.isConnected && a.parentElement && a.parentElement.offsetParent;
  const showB = b.isConnected && b.parentElement && b.parentElement.offsetParent;
  if (vrm && vrm.lookAt) { vrm.lookAt.target = (showB && !showA) ? camH : cam; }   // the eyes look at whoever is watching
  animate(dt, clock);
  if (showA && fit(R1, cam, a.parentElement)) { R1.render(scene, cam); }
  if (showB && fit(R2, camH, b.parentElement)) {
    if (vrm && vb('head')) {
      // headshot of the model, framed on the eyes: the whole hair on top, chin, neck and a little shoulder below
      const hh = vrmInfo.headH, le = vb('leftEye'), re = vb('rightEye');
      if (le && re) { le.getWorldPosition(hv); re.getWorldPosition(hv2); hv.add(hv2).multiplyScalar(0.5); }
      else { vb('head').getWorldPosition(hv); hv.y += hh * 0.36; }
      // the camera turns with him a little, so the face is seen almost from the front
      const ang = rotY * 0.6;
      camH.position.set(hv.x + Math.sin(ang) * hh * 3.8, hv.y + hh * 0.04, hv.z + Math.cos(ang) * hh * 3.8);
      camH.lookAt(hv.x, hv.y - hh * 0.1, hv.z);
    } else {
      B.head.getWorldPosition(hv);
      camH.position.set(hv.x, hv.y + 0.03, hv.z + 0.92);
      camH.lookAt(hv.x, hv.y - 0.045, hv.z);
    }
    // no sparks or equip ring in front of the face
    sparks.visible = false; ringFx.visible = false;
    R2.render(scene, camH);
    sparks.visible = true; ringFx.visible = true;
  }
}

// ---------- the fit check: tools/fitcheck.cjs and fit.html drive it through Hero.fitCheck ----------
// Masks are rendered with flat colours into a render target and counted here, so the tool only gets numbers.
const FIT = { rt: null, w: 0, h: 0, buf: null, cam: new THREE.PerspectiveCamera(28, 1, 0.05, 20), cov: new Map(), idOf: {}, ids: [], flip: new Map(), stamp: '', eqKey: '' };
FIT.cam.layers.enable(PET_LAYER);
// the Inventory's own camera (cam) at another picture size, to check that a pet stays in its frame
const INV = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
function invCam(w, h) { INV.copy(cam); INV.aspect = w / h; INV.updateProjectionMatrix(); return INV; }
function fitRT(w, h, linear) {
  if (!FIT.rt || FIT.w !== w || FIT.h !== h) {
    if (FIT.rt) { FIT.rt.dispose(); }
    FIT.rt = new THREE.WebGLRenderTarget(w, h, { samples: 0 });
    FIT.w = w; FIT.h = h; FIT.buf = new Uint8Array(w * h * 4);
  }
  FIT.rt.texture.colorSpace = linear ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;
  return FIT.rt;
}
function fitPose(t, pose, angle) {
  blinkT = 99;
  rotY = angle; hero.rotation.y = angle;
  if (vrm) {
    // the hair's spring bones start from rest each time, so a check does not depend on the one before
    animVRM(0, t, Math.sin(t * 1.6), pose);
    if (vrm.springBoneManager && vrm.springBoneManager.reset) { vrm.springBoneManager.reset(); }
    for (let i = 0; i < 60; i++) { animVRM(1 / 30, t, Math.sin(t * 1.6), pose); }
  }
  else { animate(0, t); hero.rotation.y = angle; }
  Object.keys(FX).forEach(function (k) { if (FX[k] && FX[k].userData && FX[k].userData.y0 != null) { FX[k].position.y = FX[k].userData.y0; } });
  petPlace(t);
  scene.updateMatrixWorld(true);
  _bm.clear();
}
function fitFrame(w, h) {
  const H = vrmInfo.H;
  FIT.cam.aspect = w / h; FIT.cam.updateProjectionMatrix();
  FIT.cam.position.set(0, 0.53 * H, 2.75 * H);
  FIT.cam.lookAt(0, 0.5 * H, 0);
}
function fxOff(on) {
  sparks.visible = on; ringFx.visible = on; circle.visible = on; shadow.visible = on;
}
function maskURL(buf, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) { img.data.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); }
  for (let i = 0; i < w * h; i++) { if (img.data[i * 4 + 3] < 128) { img.data[i * 4] = 10; img.data[i * 4 + 1] = 16; img.data[i * 4 + 2] = 32; } img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}
function readRT(w, h) {
  R1.readRenderTargetPixels(FIT.rt, 0, 0, w, h, FIT.buf);
  return FIT.buf;
}
// every mesh of the hunter that can be seen, with the item it belongs to ('' = his body, face, hair); his pet is not part of him
function fitMeshes() {
  const list = [];
  hero.traverse(function (o) {
    if (!o.isMesh || o.userData.ink || o.userData.pet) { return; }
    let vis = true, p = o;
    while (p) { if (!p.visible) { vis = false; break; } if (p === hero) { break; } p = p.parent; }
    if (!vis) { return; }
    list.push(o);
  });
  return list;
}
function itemOfMesh(o) {
  if (o.userData.item) { return o.userData.item; }
  if (vrm) {
    for (const s of ['chest', 'legs', 'feet']) { if (modelCloth[s].indexOf(o) >= 0) { return STARTER[s]; } }
  }
  return '';
}
const MB = {};
function basic(key, make) { if (!MB[key]) { MB[key] = make(); } return MB[key]; }
function withMats(list, pick, fn, withPet) {
  const saved = [], inks = [], pv = petG.visible;
  hero.traverse(function (o) { if (o.isMesh && o.userData.ink && o.visible) { inks.push(o); o.visible = false; } });
  list.forEach(function (o) { saved.push([o, o.material]); o.material = pick(o); });
  petG.visible = !!withPet;                 // the item masks never see the pet
  try { return fn(); } finally {
    saved.forEach(function (s) { s[0].material = s[1]; });
    inks.forEach(function (o) { o.visible = true; });
    petG.visible = pv;
  }
}
function petMeshes() {
  const list = [];
  petG.traverse(function (o) { if (o.isMesh && !o.userData.ink) { list.push(o); } });
  return list;
}
// bind-space vertex positions (all VRoid skinned meshes share one bind space)
function bindPos(o) {
  const ud = o.geometry.userData, m = o.isSkinnedMesh ? o.bindMatrix : new THREE.Matrix4();
  if (ud.bindPos && ud.bindFor && ud.bindFor.equals(m)) { return ud.bindPos; }
  const pos = o.geometry.attributes.position, out = new Float32Array(pos.count * 3), v = new V3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; }
  ud.bindPos = out; ud.bindFor = m.clone();
  return out;
}
// the vertices a mesh really draws: VRoid primitives share one big vertex buffer, so only the indexed ones count
function usedOf(o) {
  const g = o.geometry, ud = g.userData;
  if (ud.used) { return ud.used; }
  const n = g.attributes.position.count, out = new Uint8Array(n);
  if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) { out[a[i]] = 1; } } else { out.fill(1); }
  ud.used = out;
  return out;
}
// border zone of a mesh that is not a made garment (the model's own clothes): within 1.5 cm of an open edge
function edgeFlags(o) {
  const ud = o.geometry.userData;
  if (ud.edgeFlags) { return ud.edgeFlags; }
  const P = bindPos(o), n = P.length / 3, idx = o.geometry.index ? o.geometry.index.array : null;
  const wk = new Int32Array(n), wid = new Map(), wp = [];
  for (let i = 0; i < n; i++) {
    const k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4);
    if (!wid.has(k)) { wid.set(k, wid.size); wp.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); }
    wk[i] = wid.get(k);
  }
  const W = wid.size, edges = new Map(), nb = [];
  for (let w = 0; w < W; w++) { nb.push([]); }
  if (idx) {
    for (let t = 0; t < idx.length; t += 3) {
      for (let e = 0; e < 3; e++) {
        const a = wk[idx[t + e]], b = wk[idx[t + (e + 1) % 3]];
        if (a === b) { continue; }
        const k = a < b ? a + ',' + b : b + ',' + a;
        edges.set(k, (edges.get(k) || 0) + 1); nb[a].push(b); nb[b].push(a);
      }
    }
  }
  const ed = new Float32Array(W).fill(1e9), q = [];
  edges.forEach(function (c, k) { if (c === 1) { k.split(',').forEach(function (s) { if (ed[+s]) { ed[+s] = 0; q.push(+s); } }); } });
  for (let h = 0; h < q.length; h++) {
    const a = q[h];
    nb[a].forEach(function (b) {
      const d = ed[a] + Math.hypot(wp[a * 3] - wp[b * 3], wp[a * 3 + 1] - wp[b * 3 + 1], wp[a * 3 + 2] - wp[b * 3 + 2]);
      if (d < ed[b] - 1e-6 && d < 0.03) { ed[b] = d; q.push(b); }
    });
  }
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) { out[i] = ed[wk[i]] < 0.025 ? 1 : 0; }
  ud.edgeFlags = out;
  return out;
}
// which vertices of the other meshes lie under item X (so they must never be seen while X is worn)
function coverInfo(xMeshes) {
  const cell = 0.03, grid = new Map(), gp = [], gn = [], gedge = [];
  const nm = new THREE.Matrix3();
  xMeshes.forEach(function (o) {
    if (!o.isSkinnedMesh) { return; }
    const P = bindPos(o), nor = o.geometry.attributes.normal;
    const edge = o.userData.edge || edgeFlags(o);    // vertices near the piece's border (garments.js marks its own)
    nm.getNormalMatrix(o.bindMatrix);
    const n = new V3(), used = usedOf(o);
    for (let i = 0; i < P.length / 3; i++) {
      if (!used[i]) { continue; }
      const k = gp.length / 3;
      gp.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
      if (nor) { n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); } else { n.set(0, 0, 0); }
      gn.push(n.x, n.y, n.z);
      gedge.push(edge ? edge[i] : 0);
      const key = Math.floor(P[i * 3] / cell) + ',' + Math.floor(P[i * 3 + 1] / cell) + ',' + Math.floor(P[i * 3 + 2] / cell);
      if (!grid.has(key)) { grid.set(key, []); }
      grid.get(key).push(k);
    }
  });
  const bb = new THREE.Box3();
  for (let i = 0; i < gp.length; i += 3) { bb.expandByPoint(new V3(gp[i], gp[i + 1], gp[i + 2])); }
  bb.expandByScalar(0.1);
  return { cell: cell, grid: grid, gp: gp, gn: gn, gedge: gedge, bb: bb };
}
function coverColors(o, ci, xid) {
  const key = xid + '|' + o.geometry.uuid;
  if (FIT.cov.has(key)) { return FIT.cov.get(key); }
  const P = bindPos(o), n = P.length / 3, col = new Float32Array(n * 3), bb = ci.bb;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (x < bb.min.x || y < bb.min.y || z < bb.min.z || x > bb.max.x || y > bb.max.y || z > bb.max.z) { col[i * 3 + 2] = 1; continue; }
    const cx = Math.floor(x / ci.cell), cy = Math.floor(y / ci.cell), cz = Math.floor(z / ci.cell);
    let best = -1, bd = 0.03 * 0.03;
    for (let a = -1; a <= 1; a++) { for (let b = -1; b <= 1; b++) { for (let c = -1; c <= 1; c++) {
      const L = ci.grid.get((cx + a) + ',' + (cy + b) + ',' + (cz + c));
      if (!L) { continue; }
      for (const k of L) {
        const dx = x - ci.gp[k * 3], dy = y - ci.gp[k * 3 + 1], dz = z - ci.gp[k * 3 + 2], d = dx * dx + dy * dy + dz * dz;
        if (d < bd) { bd = d; best = k; }
      }
    } } }
    let covered = false;
    if (best >= 0 && !ci.gedge[best]) {
      const dot = (x - ci.gp[best * 3]) * ci.gn[best * 3] + (y - ci.gp[best * 3 + 1]) * ci.gn[best * 3 + 1] + (z - ci.gp[best * 3 + 2]) * ci.gn[best * 3 + 2];
      covered = dot < 0.0005;
    }
    col[i * 3] = covered ? 1 : 0; col[i * 3 + 1] = 0; col[i * 3 + 2] = covered ? 0 : 1;
  }
  FIT.cov.set(key, col);
  return col;
}
// posed (world) positions of a skinned mesh's vertices, skinned the way the GPU does it
const _bm = new Map();
function boneMats(sk) {
  if (_bm.has(sk)) { return _bm.get(sk); }
  const arr = sk.bones.map(function (b, j) { return new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[j]); });
  _bm.set(sk, arr);
  return arr;
}
function posed(o, list, bpIn) {
  const bp = bpIn || bindPos(o), si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
  const C = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, o.bindMatrixInverse);
  const Ms = boneMats(o.skeleton), n = list ? list.length : bp.length / 3;
  const out = new Float32Array(n * 3), v = new V3(), acc = new V3(), t = new V3();
  for (let q = 0; q < n; q++) {
    const i = list ? list[q] : q;
    v.set(bp[i * 3], bp[i * 3 + 1], bp[i * 3 + 2]); acc.set(0, 0, 0);
    for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w) { acc.addScaledVector(t.copy(v).applyMatrix4(Ms[si.getComponent(i, c)]), w); } }
    acc.applyMatrix4(C);
    out[q * 3] = acc.x; out[q * 3 + 1] = acc.y; out[q * 3 + 2] = acc.z;
  }
  return out;
}
// for item X: the vertices of mesh o that sit inside X in the rest pose (they must stay inside in every pose)
function insideList(o, ci, xid) {
  const key = 'in|' + xid + '|' + o.geometry.uuid;
  if (FIT.cov.has(key)) { return FIT.cov.get(key); }
  const P = bindPos(o), n = P.length / 3, list = [], used = usedOf(o);
  const R = FLIP_R, cell = ci.cell, reach = Math.ceil(R / cell);
  const bb = ci.bb;
  for (let i = 0; i < n; i++) {
    if (!used[i]) { continue; }
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (x < bb.min.x || y < bb.min.y || z < bb.min.z || x > bb.max.x || y > bb.max.y || z > bb.max.z) { continue; }
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
    let best = -1, bd = R * R;
    for (let a = -reach; a <= reach; a++) { for (let b = -reach; b <= reach; b++) { for (let c = -reach; c <= reach; c++) {
      const L = ci.grid.get((cx + a) + ',' + (cy + b) + ',' + (cz + c));
      if (!L) { continue; }
      for (const k of L) {
        const dx = x - ci.gp[k * 3], dy = y - ci.gp[k * 3 + 1], dz = z - ci.gp[k * 3 + 2], d = dx * dx + dy * dy + dz * dz;
        if (d < bd) { bd = d; best = k; }
      }
    } } }
    if (best < 0 || ci.gedge[best]) { continue; }
    const s = (x - ci.gp[best * 3]) * ci.gn[best * 3] + (y - ci.gp[best * 3 + 1]) * ci.gn[best * 3 + 1] + (z - ci.gp[best * 3 + 2]) * ci.gn[best * 3 + 2];
    if (s < -0.002) { list.push(i); }
  }
  FIT.cov.set(key, list);
  return list;
}
// the garment X in this pose: positions, normals and border flags of all its vertices, in a grid
function posedGarment(xm) {
  const gp = [], gn = [], ge = [], grid = new Map(), cell = 0.06;
  xm.forEach(function (o) {
    if (!o.isSkinnedMesh) { return; }
    const p = posed(o, null), nor = o.geometry.attributes.normal, n = p.length / 3, edge = o.userData.edge;
    // posed normals: skin a point 1 cm out along the normal
    const bp = bindPos(o), nm = new THREE.Matrix3().getNormalMatrix(o.bindMatrix), v = new V3();
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); out[i * 3] = bp[i * 3] + v.x * 0.01; out[i * 3 + 1] = bp[i * 3 + 1] + v.y * 0.01; out[i * 3 + 2] = bp[i * 3 + 2] + v.z * 0.01; }
    const q = posed(o, null, out);
    const used = usedOf(o);
    for (let i = 0; i < n; i++) {
      if (!used[i]) { continue; }
      const k = gp.length / 3;
      gp.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      let nx = q[i * 3] - p[i * 3], ny = q[i * 3 + 1] - p[i * 3 + 1], nz = q[i * 3 + 2] - p[i * 3 + 2];
      const l = Math.hypot(nx, ny, nz) || 1; gn.push(nx / l, ny / l, nz / l);
      ge.push(edge ? edge[i] : 0);
      const key = Math.floor(p[i * 3] / cell) + ',' + Math.floor(p[i * 3 + 1] / cell) + ',' + Math.floor(p[i * 3 + 2] / cell);
      if (!grid.has(key)) { grid.set(key, []); }
      grid.get(key).push(k);
    }
  });
  return { gp: gp, gn: gn, ge: ge, grid: grid, cell: cell };
}
// which of o's inside vertices have come out through X in this pose
// a vertex inside an item in the rest pose is followed this far (m); the cloak hangs further off the body
const FLIP_R = 0.06;
function flipped(o, list, pg) {
  if (!list.length) { return []; }
  const p = posed(o, list), out = [], cell = pg.cell, R2 = FLIP_R * FLIP_R * 2;
  for (let q = 0; q < list.length; q++) {
    const x = p[q * 3], y = p[q * 3 + 1], z = p[q * 3 + 2];
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
    let best = -1, bd = R2;
    for (let a = -1; a <= 1; a++) { for (let b = -1; b <= 1; b++) { for (let c = -1; c <= 1; c++) {
      const L = pg.grid.get((cx + a) + ',' + (cy + b) + ',' + (cz + c));
      if (!L) { continue; }
      for (const k of L) {
        const dx = x - pg.gp[k * 3], dy = y - pg.gp[k * 3 + 1], dz = z - pg.gp[k * 3 + 2], d = dx * dx + dy * dy + dz * dz;
        if (d < bd) { bd = d; best = k; }
      }
    } } }
    if (best < 0 || pg.ge[best]) { continue; }
    const s = (x - pg.gp[best * 3]) * pg.gn[best * 3] + (y - pg.gp[best * 3 + 1]) * pg.gn[best * 3 + 1] + (z - pg.gp[best * 3 + 2]) * pg.gn[best * 3 + 2];
    if (s > 0.002) { out.push(list[q]); }
  }
  return out;
}
function covMat(o, col) {
  // a per-mesh copy of the vertex colours, put on the geometry only for this render
  const g = o.geometry;
  if (!o.userData.covAttr || o.userData.covAttr.array.length !== col.length) { o.userData.covAttr = new THREE.BufferAttribute(new Float32Array(col.length), 3); }
  o.userData.covAttr.array.set(col); o.userData.covAttr.needsUpdate = true;
  o.userData.oldColor = g.attributes.color || null;
  g.setAttribute('color', o.userData.covAttr);
  return basic('cov', function () { return new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide }); });
}
function restoreColor(list) {
  list.forEach(function (o) {
    if (!('oldColor' in o.userData)) { return; }
    if (o.userData.oldColor) { o.geometry.setAttribute('color', o.userData.oldColor); } else { o.geometry.deleteAttribute('color'); }
    delete o.userData.oldColor;
  });
}
function idColor(id) {
  if (!(id in FIT.idOf)) { FIT.ids.push(id); FIT.idOf[id] = FIT.ids.length; }
  return FIT.idOf[id];
}
// per vertex: 1 in red where the vertex follows a hand or finger bone
let HUMAN = null;
function handCol(o) {
  const ud = o.geometry.userData;
  if (ud.handCol) { return ud.handCol; }
  if (!HUMAN) {
    HUMAN = new Map();
    const hb = (vrm && vrm.humanoid && vrm.humanoid.humanBones) || {};
    Object.keys(hb).forEach(function (n) { const nd = vrm.humanoid.getRawBoneNode(n); if (nd) { HUMAN.set(nd, n); } });
  }
  const nameOf = function (b) { while (b) { if (HUMAN.has(b)) { return HUMAN.get(b); } b = b.parent; } return ''; };
  const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, n = si.count, col = new Float32Array(n * 3);
  const memo = new Map();
  for (let i = 0; i < n; i++) {
    let j = 0, w = -1;
    for (let c = 0; c < 4; c++) { const ww = sw.getComponent(i, c); if (ww > w) { w = ww; j = si.getComponent(i, c); } }
    if (!memo.has(j)) { memo.set(j, /^(left|right)(Hand|Thumb|Index|Middle|Ring|Little)/.test(nameOf(o.skeleton.bones[j]))); }
    col[i * 3] = memo.get(j) ? 1 : 0; col[i * 3 + 2] = 1;
  }
  ud.handCol = col;
  return col;
}
// camera distance written as colour: 16 bits over 3 m round the hunter (mm steps are plenty)
function depthMat() {
  return basic('depth', function () {
    const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
    m.onBeforeCompile = function (sh) {
      sh.uniforms.fitZ0 = { value: 2.75 * vrmInfo.H };   // the fit camera stands this far in front of him
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFitZ;').replace('#include <project_vertex>', '#include <project_vertex>\n  vFitZ = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFitZ;\nuniform float fitZ0;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'float fq = floor(clamp((vFitZ - fitZ0 + 1.5) / 3.0, 0.0, 1.0) * 65535.0);\n  vec4 diffuseColor = vec4(floor(fq / 256.0) / 255.0, mod(fq, 256.0) / 255.0, 0.0, 1.0);');
    };
    m.customProgramCacheKey = function () { return 'fitdepth'; };
    return m;
  });
}
function renderMask(w, h, pick, camX) {
  const rt = fitRT(w, h, true);
  const old = R1.getClearColor(new THREE.Color()), oa = R1.getClearAlpha();
  R1.setClearColor(0x000000, 0);
  R1.setRenderTarget(rt); R1.clear(); R1.render(scene, camX || FIT.cam); R1.setRenderTarget(null);
  R1.setClearColor(old, oa);
  return readRT(w, h);
}
const fitAPI = {
  ready: function () { return readyP; },
  info: function () {
    return { vrm: !!vrm, H: vrmInfo.H, garments: GAR ? Object.keys(GAR) : [], cloth: { chest: modelCloth.chest.length, legs: modelCloth.legs.length, feet: modelCloth.feet.length }, skin: bodySkin.length };
  },
  // put on exactly this set (fit check only: no FIT_PASS filter here)
  set: function (eq) {
    if (FIT.under == null) { FIT.under = under.intensity; }
    fitMode = true; fxOff(false); under.intensity = 0;
    SL.forEach(function (s) { const id = eq[s] || null; if (worn[s] !== id) { wearSlot(s, id); } });
    Object.keys(parts).forEach(function (s) { (parts[s] || []).forEach(function (g) { g.scale.setScalar(1); }); });
    FIT.eqKey = JSON.stringify(eq);
  },
  pose: function (t, pose, angle) {
    const st = FIT.eqKey + '|' + t + ',' + pose;
    if (st !== FIT.stamp) { FIT.stamp = st; FIT.flip.clear(); }
    fitPose(t, pose, angle);
  },
  // a normal picture, as a data URL (inv: through the Inventory's own camera)
  shot: function (w, h, inv) {
    fitFrame(w, h);
    const rt = fitRT(w, h, false);
    const old = R1.getClearColor(new THREE.Color()), oa = R1.getClearAlpha();
    R1.setClearColor(0x0a1020, 1);
    R1.setRenderTarget(rt); R1.clear(); R1.render(scene, inv ? invCam(w, h) : FIT.cam); R1.setRenderTarget(null);
    R1.setClearColor(old, oa);
    const buf = readRT(w, h);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) { img.data.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); }
    g.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  },
  // the pet by the hunter (fit check only: no FIT_PASS filter here); null for none
  pet: function (id) { petSet(id || null); return petId; },
  // self-test of the pet check: put the pet at this place (m, in the hunter's space); the next pose() puts it back
  petMove: function (x, y, z) { if (petId) { petG.position.set(x, y, z); scene.updateMatrixWorld(true); } },
  // how many meshes of item id he has on now (0: there is no builder for it on this model yet)
  built: function (id) { return fitMeshes().filter(function (o) { return itemOfMesh(o) === id; }).length; },
  // the pet in this pose: its pixels alone (and their box, 0..1 from the top left), how many are seen with the hunter in
  // front of it, how many lie within mm of the hunter or his gear at the same pixel (they touch or cut into each other),
  // and how many the Status headshot camera's layers would draw (it must be none). inv: through the Inventory's camera
  petView: function (w, h, mm, inv) {
    fitFrame(w, h);
    const C = inv ? invCam(w, h) : FIT.cam, pm = petMeshes();
    if (!pm.length) { return { px: 0, seen: 0, touch: 0, head: 0, box: null }; }
    const all = pm.concat(fitMeshes());
    const none = basic('none', function () { return new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); });
    const dec = function (b, i) { return Math.round(((b[i * 4] * 256 + b[i * 4 + 1]) / 65535) * 3000) - 1500; };
    const petOnly = function (o) { return o.userData.pet ? depthMat() : none; };
    const pb = withMats(all, petOnly, function () { return renderMask(w, h, null, C); }, true);
    const pd = new Int16Array(w * h), on = new Uint8Array(w * h);
    let px = 0, x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let i = 0; i < w * h; i++) {
      if (pb[i * 4 + 3] < 128) { continue; }
      on[i] = 1; px++; pd[i] = dec(pb, i);
      const x = i % w, y = h - 1 - Math.floor(i / w);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const hb = withMats(all, function (o) { return o.userData.pet ? none : depthMat(); }, function () { return renderMask(w, h, null, C); }, true);
    let touch = 0, behind = 0;
    for (let i = 0; i < w * h; i++) {
      if (!on[i] || hb[i * 4 + 3] < 128) { continue; }
      const d = dec(hb, i);
      if (Math.abs(d - pd[i]) < mm) { touch++; } else if (d < pd[i]) { behind++; }
    }
    const hc = C.clone(); hc.layers.mask = camH.layers.mask;
    const qb = withMats(all, petOnly, function () { return renderMask(w, h, null, hc); }, true);
    let head = 0;
    for (let i = 0; i < w * h; i++) { if (qb[i * 4 + 3] >= 128) { head++; } }
    return { px: px, seen: px - behind - touch, touch: touch, head: head, box: px ? [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h] : null };
  },
  // id render: how many pixels each worn item shows, and for item focus also which items cover its pixels
  ids: function (w, h) {
    fitFrame(w, h);
    const list = fitMeshes();
    const buf = withMats(list, function (o) {
      const it = itemOfMesh(o);
      const k = it ? idColor(it) : 0;
      return basic('id' + k, function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(k * 2 / 255, it ? 1 : 0, it ? 0 : 1, THREE.LinearSRGBColorSpace); return m; });
    }, function () { return renderMask(w, h); });
    // per pixel id: 0 = nothing, -1 = body, k = item k
    const px = new Int16Array(w * h), count = {};
    for (let i = 0; i < w * h; i++) {
      const r = buf[i * 4], gg = buf[i * 4 + 1], b = buf[i * 4 + 2], a = buf[i * 4 + 3];
      if (a < 128) { continue; }
      if (b > 128 && gg < 128) { px[i] = -1; continue; }
      // the item's number k is in red as 2k (room for 127 items; it was 8k, which ran over at 32)
      if (gg > 128) { const k = Math.round(r / 2); px[i] = k; const id = FIT.ids[k - 1]; if (id) { count[id] = (count[id] || 0) + 1; } }
    }
    // and how far from the camera each pixel is (mm), so a piece seen in front of another from afar is told
    // apart from two layers fighting for the same place
    const dbuf = withMats(list, function () { return depthMat(); }, function () { return renderMask(w, h); });
    const dep = new Int16Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (dbuf[i * 4 + 3] < 128) { continue; }
      dep[i] = Math.round(((dbuf[i * 4] * 256 + dbuf[i * 4 + 1]) / 65535) * 3000) - 1500;
    }
    return { px: px, count: count, dep: dep };
  },
  // poke-through of item X: pixels of the body or of other items that lie under X, seen anyway
  // outer: items that are worn over X by design (boots over the trouser legs): they are never "under" X
  poke: function (xid, w, h, outer) {
    fitFrame(w, h);
    outer = outer || [];
    const list = fitMeshes();
    const xm = list.filter(function (o) { return itemOfMesh(o) === xid; });
    if (!xm.length) { return { px: 0, poke: 0 }; }
    const ck = 'ci|' + xm.map(function (o) { return o.geometry.uuid; }).join(',');
    if (!FIT.cov.has(ck)) { FIT.cov.set(ck, coverInfo(xm)); }
    const ci = FIT.cov.get(ck);
    // the pose test does not depend on the camera angle: it is done once per set and pose
    const fk = FIT.stamp + '|' + xid;
    let pg = null;
    let flips = 0;
    const green = basic('green', function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(0, 1, 0, THREE.LinearSRGBColorSpace); return m; });
    const blue = basic('blue', function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(0, 0, 1, THREE.LinearSRGBColorSpace); return m; });
    const touched = [];
    let buf;
    try {
      buf = withMats(list, function (o) {
        if (xm.indexOf(o) >= 0) { return green; }
        if (!o.isSkinnedMesh || !o.geometry.attributes.position || outer.indexOf(itemOfMesh(o)) >= 0) { return blue; }
        touched.push(o);
        let col = coverColors(o, ci, xid);
        // and whatever has come out through X in this pose
        const mk = fk + '|' + o.geometry.uuid;
        let fl = FIT.flip.get(mk);
        if (!fl) {
          if (!pg) { pg = posedGarment(xm); }
          fl = flipped(o, insideList(o, ci, xid), pg);
          FIT.flip.set(mk, fl);
        }
        if (fl.length) {
          col = col.slice();
          fl.forEach(function (i) { col[i * 3] = 1; col[i * 3 + 2] = 0; });
          flips += fl.length;
        }
        return covMat(o, col);
      }, function () { return renderMask(w, h); });
    } finally { restoreColor(touched); }
    // red that is only a thin line along an opening (1-2 px, under 2 cm) is the seam, not the body showing:
    // only red pixels that belong to a solid 3x3 red block are counted
    let g = 0, r = 0, raw = 0;
    const red = new Uint8Array(w * h), core = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (buf[i * 4 + 3] < 128) { continue; }
      if (buf[i * 4 + 1] > 128) { g++; } else if (buf[i * 4] > 128) { red[i] = 1; raw++; }
    }
    for (let y = 1; y < h - 1; y++) { for (let x = 1; x < w - 1; x++) {
      let all = 1;
      for (let a = -1; a <= 1 && all; a++) { for (let b = -1; b <= 1; b++) { if (!red[(y + a) * w + x + b]) { all = 0; break; } } }
      core[y * w + x] = all;
    } }
    for (let y = 1; y < h - 1; y++) { for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!red[i]) { continue; }
      let hit = 0;
      for (let a = -1; a <= 1 && !hit; a++) { for (let b = -1; b <= 1; b++) { if (core[(y + a) * w + x + b]) { hit = 1; break; } } }
      if (hit) { r++; }
    } }
    if (FIT.wantMask) { FIT.lastMask = maskURL(buf, w, h); }
    return { px: g, poke: r, raw: raw, flips: flips };
  },
  // the item's pixels with the body and every other item left out (for rigid pieces: how much the body hides)
  noBody: function (xid, w, h) {
    fitFrame(w, h);
    const list = fitMeshes();
    const green = basic('green', function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(0, 1, 0, THREE.LinearSRGBColorSpace); return m; });
    const none = basic('none', function () { return new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); });
    const buf = withMats(list, function (o) { return itemOfMesh(o) === xid ? green : none; }, function () { return renderMask(w, h); });
    let g = 0;
    const on = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { if (buf[i * 4 + 3] >= 128 && buf[i * 4 + 1] > 128) { g++; on[i] = 1; } }
    // and its distance from the camera (mm), to tell "just under the skin" from "behind his head"
    const dbuf = withMats(list, function (o) { return itemOfMesh(o) === xid ? depthMat() : none; }, function () { return renderMask(w, h); });
    const dep = new Int16Array(w * h);
    for (let i = 0; i < w * h; i++) { if (on[i]) { dep[i] = Math.round(((dbuf[i * 4] * 256 + dbuf[i * 4 + 1]) / 65535) * 3000) - 1500; } }
    return { px: g, dep: dep };
  },
  // a held piece: its pixels with the body in front of it, but not his hands (a hand closes round a grip)
  sunkHeld: function (xid, w, h) {
    fitFrame(w, h);
    const list = fitMeshes(), touched = [];
    const green = basic('green', function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(0, 1, 0, THREE.LinearSRGBColorSpace); return m; });
    const blue = basic('blue', function () { const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }); m.color.setRGB(0, 0, 1, THREE.LinearSRGBColorSpace); return m; });
    const handless = basic('handless', function () {
      const m = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, vertexColors: true });
      m.color.setRGB(0, 0, 1, THREE.LinearSRGBColorSpace);
      m.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  if (vColor.r > 0.5) discard;'); };
      m.customProgramCacheKey = function () { return 'handless'; };
      return m;
    });
    let buf;
    try {
      buf = withMats(list, function (o) {
        if (itemOfMesh(o) === xid) { return green; }
        if (!o.isSkinnedMesh || !o.geometry.attributes.skinIndex) { return blue; }
        touched.push(o);
        const col = handCol(o);
        o.userData.oldColor = o.geometry.attributes.color || null;
        if (!o.userData.handAttr) { o.userData.handAttr = new THREE.BufferAttribute(col, 3); }
        o.geometry.setAttribute('color', o.userData.handAttr);
        return handless;
      }, function () { return renderMask(w, h); });
    } finally { restoreColor(touched); }
    let g = 0;
    for (let i = 0; i < w * h; i++) { if (buf[i * 4 + 3] >= 128 && buf[i * 4 + 1] > 128) { g++; } }
    return { px: g };
  },
  idNames: function () { return FIT.ids.slice(); },
  // self-test of the check: move a worn item m metres in along its normals (0 puts it back); it must then fail
  shrink: function (xid, m) {
    fitMeshes().forEach(function (o) {
      if (itemOfMesh(o) !== xid || !o.isSkinnedMesh) { return; }
      if (o.userData.origGeo) { o.geometry = o.userData.origGeo; delete o.userData.origGeo; }
      if (!m) { return; }
      const g = o.geometry.clone(), p = g.attributes.position, nn = g.attributes.normal;
      if (!nn) { return; }
      for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) - nn.getX(i) * m, p.getY(i) - nn.getY(i) * m, p.getZ(i) - nn.getZ(i) * m); }
      g.userData = {};
      o.userData.origGeo = o.geometry; o.geometry = g;
    });
  },
  // where the parts of a slot are (world centre and size of each), to check placement by hand
  where: function (slot) {
    hero.updateMatrixWorld(true);
    return (parts[slot] || []).map(function (g) {
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new V3()), s = b.getSize(new V3());
      const hd = vb('head'), hp = new V3(); if (hd) { hd.getWorldPosition(hp); }
      return { c: [c.x, c.y, c.z].map(function (v) { return +v.toFixed(3); }), s: [s.x, s.y, s.z].map(function (v) { return +v.toFixed(3); }), head: [hp.x, hp.y, hp.z].map(function (v) { return +v.toFixed(3); }), pos: [g.position.x, g.position.y, g.position.z].map(function (v) { return +v.toFixed(3); }), sc: [g.scale.x, g.scale.y, g.scale.z].map(function (v) { return +v.toFixed(2); }), hr: g.userData.hr, rotY: g.rotation.y, vis: g.visible, kids: g.children.length, hair: hairMeshes.map(function (m) { return m.name + ':' + m.isSkinnedMesh + ':' + m.visible; }) };
    });
  },
  // the poke mask of item X as a picture (green X, red what is under X yet seen, blue the rest)
  pokeShot: function (xid, w, h, outer) { FIT.wantMask = true; const r = fitAPI.poke(xid, w, h, outer); FIT.wantMask = false; r.url = FIT.lastMask; return r; },
  end: function () { fitMode = false; fxOff(true); if (FIT.under != null) { under.intensity = FIT.under; } }
};

window.Hero = {
  attach: function (stage, head) {
    if (stage) { stage.innerHTML = ''; stage.appendChild(R1.domElement); }
    if (head) { head.innerHTML = ''; head.appendChild(R2.domElement); }
  },
  // Tino's rule: an item that has not passed the fit check (js/fit-pass.js) is never put on the model
  wear: function (eq, look) {
    SL.forEach(function (s) {
      let id = eq[s] || null;
      if (id && !NOVRM[id] && !(window.FIT_PASS && window.FIT_PASS[id])) { id = null; }
      if (worn[s] !== id) { wearSlot(s, id); }
    });
    if (look !== curLook) { hairStyle(look); curLook = look; }
  },
  // one pet by the hunter (an id from the shop's PETS), or none (null). Like an item, a pet is only shown once it has
  // passed the fit check (js/fit-pass.js lists it); it is never in the Status headshot
  pet: function (id) { petSet(id && window.FIT_PASS && window.FIT_PASS[id] ? id : null); },
  fitCheck: fitAPI,
  flash: function (slot) {
    fx = 0; fxSlot = slot;
    (parts[slot] || []).forEach(function (g) { g.scale.setScalar(0.01); });
  },
  pickVRM: pickVRM
};
requestAnimationFrame(loop);
if (window.heroReady) { window.heroReady(); }
loadVRM();
