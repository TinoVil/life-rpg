// Life RPG: clothing items as skinned meshes on the hunter's own skeleton (Tino's rule, job 113, 23 Dec).
// Each garment is cut from the model's own skin or clothes (VRoid AvatarSample_C), keeps their bone weights,
// and is pushed out just past every layer that can be under it, so it bends with him and cannot cut in.
// Layers, inner to outer: skin, trousers (cargo, greaves), top (shirt, plate), boots, hands, coat, hood, cloak.
// tools/fitcheck.cjs checks every item; only the ones in js/fit-pass.js are ever shown in the app.

export function makeGarments(ctx) {
  const THREE = ctx.THREE, vrm = ctx.vrm, M = ctx.M, INK = ctx.INK;
  const V3 = THREE.Vector3;

  // ---------- the human bone each vertex follows ----------
  const humanOf = new Map();
  Object.keys(vrm.humanoid.humanBones || {}).forEach(function (n) { const nd = vrm.humanoid.getRawBoneNode(n); if (nd) { humanOf.set(nd, n); } });
  const hbMemo = new Map();
  function hbOf(bone) {
    if (hbMemo.has(bone)) { return hbMemo.get(bone); }
    let b = bone, r = '';
    while (b) { if (humanOf.has(b)) { r = humanOf.get(b); break; } b = b.parent; }
    hbMemo.set(bone, r);
    return r;
  }
  const skel = (ctx.skin[0] || ctx.cloth.chest[0]).skeleton;
  // bone positions in bind space (from the skeleton's inverse bind matrices)
  const boneBind = new Map();
  function bindOf(name) {
    if (boneBind.has(name)) { return boneBind.get(name); }
    const nd = vrm.humanoid.getRawBoneNode(name);
    let p = null;
    if (nd) { const j = skel.bones.indexOf(nd); if (j >= 0) { p = new V3().setFromMatrixPosition(skel.boneInverses[j].clone().invert()); } }
    boneBind.set(name, p);
    return p;
  }

  // ---------- vertex data of a source mesh, in bind space ----------
  const infoMemo = new Map();
  function info(o) {
    if (infoMemo.has(o)) { return infoMemo.get(o); }
    const g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const n = pos.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), HB = new Array(n);
    const v = new V3(), nm = new THREE.Matrix3().getNormalMatrix(o.bindMatrix);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.bindMatrix); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
      if (nor) { v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); } else { v.set(0, 1, 0); }
      N[i * 3] = v.x; N[i * 3 + 1] = v.y; N[i * 3 + 2] = v.z;
      let j = 0, w = -1;
      for (let c = 0; c < 4; c++) { const ww = sw.getComponent(i, c); if (ww > w) { w = ww; j = si.getComponent(i, c); } }
      HB[i] = hbOf(o.skeleton.bones[j]);
    }
    // VRoid primitives share one vertex buffer: only the vertices this primitive indexes are its own
    const used = new Uint8Array(n);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) { used[a[i]] = 1; } } else { used.fill(1); }
    const r = { o: o, n: n, P: P, N: N, HB: HB, used: used, idx: g.index ? g.index.array : null };
    infoMemo.set(o, r);
    return r;
  }

  // ---------- region tests ----------
  const TORSO = { hips: 1, spine: 1, chest: 1, upperChest: 1, leftShoulder: 1, rightShoulder: 1 };
  const isUA = function (h) { return h === 'leftUpperArm' || h === 'rightUpperArm'; };
  const isLA = function (h) { return h === 'leftLowerArm' || h === 'rightLowerArm'; };
  const isHand = function (h) { return /^(left|right)(Hand|Thumb|Index|Middle|Ring|Little)/.test(h); };
  const isPalm = function (h) { return h === 'leftHand' || h === 'rightHand'; };
  const isUL = function (h) { return h === 'leftUpperLeg' || h === 'rightUpperLeg'; };
  const isLL = function (h) { return h === 'leftLowerLeg' || h === 'rightLowerLeg'; };
  const isFoot = function (h) { return /^(left|right)(Foot|Toes)$/.test(h); };
  const isHead = function (h) { return h === 'head' || /Eye$/.test(h) || h === 'jaw'; };
  const side = function (h) { return /^left/.test(h) ? 'left' : (/^right/.test(h) ? 'right' : ''); };
  // how far along a limb bone a vertex is: 0 at the bone's start, 1 at its child joint
  const NEXT = { UpperArm: 'LowerArm', LowerArm: 'Hand', UpperLeg: 'LowerLeg', LowerLeg: 'Foot' };
  function along(h, p) {
    const m = /^(left|right)(UpperArm|LowerArm|UpperLeg|LowerLeg)$/.exec(h);
    if (!m) { return -1; }
    const a = bindOf(h), b = bindOf(m[1] + NEXT[m[2]]);
    if (!a || !b) { return -1; }
    const ab = new V3().subVectors(b, a), t = new V3().subVectors(p, a).dot(ab) / ab.lengthSq();
    return t;
  }

  // ---------- inner layers: spatial index of every vertex that can be under a garment ----------
  function grid(infos, cell) {
    const map = new Map();
    infos.forEach(function (I) {
      for (let i = 0; i < I.n; i++) {
        if (I.used && !I.used[i]) { continue; }
        const k = Math.floor(I.P[i * 3] / cell) + ',' + Math.floor(I.P[i * 3 + 1] / cell) + ',' + Math.floor(I.P[i * 3 + 2] / cell);
        if (!map.has(k)) { map.set(k, []); }
        map.get(k).push(I.P[i * 3], I.P[i * 3 + 1], I.P[i * 3 + 2]);
      }
    });
    return { map: map, cell: cell };
  }
  // the distance out along the normal needed to clear every inner vertex near this point
  function clearance(G, x, y, z, nx, ny, nz, lat, maxT) {
    const c = G.cell, cx = Math.floor(x / c), cy = Math.floor(y / c), cz = Math.floor(z / c);
    let need = 0;
    for (let a = -1; a <= 1; a++) { for (let b = -1; b <= 1; b++) { for (let d = -1; d <= 1; d++) {
      const L = G.map.get((cx + a) + ',' + (cy + b) + ',' + (cz + d));
      if (!L) { continue; }
      for (let i = 0; i < L.length; i += 3) {
        const dx = L[i] - x, dy = L[i + 1] - y, dz = L[i + 2] - z;
        const t = dx * nx + dy * ny + dz * nz;
        if (t <= need || t > maxT) { continue; }
        const ex = dx - t * nx, ey = dy - t * ny, ez = dz - t * nz;
        if (ex * ex + ey * ey + ez * ez < lat * lat) { need = t; }
      }
    } } }
    return need;
  }

  // the band along an opening (sleeve end, collar, hem) where what is inside may be seen, as with real clothes
  const EDGE_ZONE = 0.025;
  // ---------- one shell: cut, weld, push out, colour ----------
  // spec: { src: [meshes], keep(h, p, i, I) -> bool, base: m, inner: [infos], gap: m, color(p, h, edgeDist) -> [r,g,b], mat }
  function shell(spec) {
    const out = [];
    spec.src.forEach(function (o) {
      const I = info(o), idx = I.idx;
      if (!idx) { return; }
      const keep = new Uint8Array(I.n), p = new V3();
      for (let i = 0; i < I.n; i++) { p.set(I.P[i * 3], I.P[i * 3 + 1], I.P[i * 3 + 2]); keep[i] = spec.keep(I.HB[i], p, i, I) ? 1 : 0; }
      const tris = [];
      for (let t = 0; t < idx.length; t += 3) { if (keep[idx[t]] && keep[idx[t + 1]] && keep[idx[t + 2]]) { tris.push(idx[t], idx[t + 1], idx[t + 2]); } }
      if (tris.length < 30) { return; }
      // compact the vertices
      const map = new Map(), old = [];
      tris.forEach(function (v) { if (!map.has(v)) { map.set(v, old.length); old.push(v); } });
      const n = old.length, src = o.geometry.attributes;
      // weld by position: one normal per point, and the true border of the piece
      const wkey = new Int32Array(n), wid = new Map();
      for (let i = 0; i < n; i++) {
        const v = old[i], k = Math.round(I.P[v * 3] * 2e4) + ',' + Math.round(I.P[v * 3 + 1] * 2e4) + ',' + Math.round(I.P[v * 3 + 2] * 2e4);
        if (!wid.has(k)) { wid.set(k, wid.size); }
        wkey[i] = wid.get(k);
      }
      const W = wid.size, wn = new Float32Array(W * 3), wp = new Float32Array(W * 3);
      for (let i = 0; i < n; i++) {
        const v = old[i], w = wkey[i];
        wn[w * 3] += I.N[v * 3]; wn[w * 3 + 1] += I.N[v * 3 + 1]; wn[w * 3 + 2] += I.N[v * 3 + 2];
        wp[w * 3] = I.P[v * 3]; wp[w * 3 + 1] = I.P[v * 3 + 1]; wp[w * 3 + 2] = I.P[v * 3 + 2];
      }
      for (let w = 0; w < W; w++) { const l = Math.hypot(wn[w * 3], wn[w * 3 + 1], wn[w * 3 + 2]) || 1; wn[w * 3] /= l; wn[w * 3 + 1] /= l; wn[w * 3 + 2] /= l; }
      const edges = new Map(), nbr = [];
      for (let w = 0; w < W; w++) { nbr.push([]); }
      for (let t = 0; t < tris.length; t += 3) {
        for (let e = 0; e < 3; e++) {
          const a = wkey[map.get(tris[t + e])], b = wkey[map.get(tris[t + (e + 1) % 3])];
          if (a === b) { continue; }
          const k = a < b ? a + ',' + b : b + ',' + a;
          edges.set(k, (edges.get(k) || 0) + 1);
          nbr[a].push(b); nbr[b].push(a);
        }
      }
      // softer normals (spec.nsmooth rounds): in the body's deep folds (the spine, under the chest) the ink shell, pushed out
      // along sharp normals, would come through the front of a close top as black marks
      for (let it = 0; it < (spec.nsmooth || 0); it++) {
        const nx = new Float32Array(W * 3);
        for (let w = 0; w < W; w++) {
          let x = wn[w * 3], y = wn[w * 3 + 1], z = wn[w * 3 + 2];
          nbr[w].forEach(function (b) { x += wn[b * 3]; y += wn[b * 3 + 1]; z += wn[b * 3 + 2]; });
          const l = Math.hypot(x, y, z) || 1; nx[w * 3] = x / l; nx[w * 3 + 1] = y / l; nx[w * 3 + 2] = z / l;
        }
        wn.set(nx);
      }
      const border = new Uint8Array(W);
      edges.forEach(function (c, k) { if (c === 1) { const ab = k.split(','); border[+ab[0]] = 1; border[+ab[1]] = 1; } });
      // distance to the border (along the surface, by hops of real length), for the edge zone and trims
      const ed = new Float32Array(W).fill(1e9);
      const queue = [];
      for (let w = 0; w < W; w++) { if (border[w]) { ed[w] = 0; queue.push(w); } }
      for (let q = 0; q < queue.length; q++) {
        const a = queue[q];
        nbr[a].forEach(function (b) {
          const d = ed[a] + Math.hypot(wp[a * 3] - wp[b * 3], wp[a * 3 + 1] - wp[b * 3 + 1], wp[a * 3 + 2] - wp[b * 3 + 2]);
          if (d < ed[b] - 1e-6) { ed[b] = d; queue.push(b); }
        });
      }
      // how far out: the base, and past every inner layer here, then smoothed (never below what is needed)
      const off = new Float32Array(W), need = new Float32Array(W);
      for (let w = 0; w < W; w++) {
        let nd = 0;
        (spec.inner || []).forEach(function (G) { nd = Math.max(nd, clearance(G, wp[w * 3], wp[w * 3 + 1], wp[w * 3 + 2], wn[w * 3], wn[w * 3 + 1], wn[w * 3 + 2], spec.lat || 0.022, spec.maxT || 0.05)); });
        need[w] = nd > 0 ? nd + (spec.gap || 0.004) : 0;
        off[w] = Math.max(typeof spec.base === 'function' ? spec.base(wp[w * 3], wp[w * 3 + 1], wp[w * 3 + 2]) : spec.base, need[w]);
      }
      for (let it = 0; it < (spec.smooth == null ? 6 : spec.smooth); it++) {
        const nx = new Float32Array(W);
        for (let w = 0; w < W; w++) {
          let s = off[w], c = 1;
          nbr[w].forEach(function (b) { s += off[b]; c++; });
          nx[w] = Math.max(s / c, need[w], typeof spec.base === 'function' ? spec.base(wp[w * 3], wp[w * 3 + 1], wp[w * 3 + 2]) : spec.base);
        }
        off.set(nx);
      }
      // the new geometry, in the source mesh's own space
      const g = new THREE.BufferGeometry();
      const P2 = new Float32Array(n * 3), N2 = new Float32Array(n * 3), C = new Float32Array(n * 3);
      const inv = o.bindMatrix.clone().invert(), nmInv = new THREE.Matrix3().getNormalMatrix(inv);
      const edgeFlag = new Uint8Array(n);
      const q = new V3(), nn = new V3();
      for (let i = 0; i < n; i++) {
        const w = wkey[i];
        q.set(wp[w * 3] + wn[w * 3] * off[w], wp[w * 3 + 1] + wn[w * 3 + 1] * off[w], wp[w * 3 + 2] + wn[w * 3 + 2] * off[w]).applyMatrix4(inv);
        P2[i * 3] = q.x; P2[i * 3 + 1] = q.y; P2[i * 3 + 2] = q.z;
        nn.set(wn[w * 3], wn[w * 3 + 1], wn[w * 3 + 2]).applyMatrix3(nmInv).normalize();
        N2[i * 3] = nn.x; N2[i * 3 + 1] = nn.y; N2[i * 3 + 2] = nn.z;
        edgeFlag[i] = ed[w] < (spec.edgeZone || EDGE_ZONE) ? 1 : 0;
        const col = spec.color(new V3(wp[w * 3], wp[w * 3 + 1], wp[w * 3 + 2]), I.HB[old[i]], ed[w]);
        C[i * 3] = col[0]; C[i * 3 + 1] = col[1]; C[i * 3 + 2] = col[2];
      }
      g.setAttribute('position', new THREE.BufferAttribute(P2, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(N2, 3));
      g.setAttribute('gcolor', new THREE.BufferAttribute(C, 3));
      ['uv', 'skinIndex', 'skinWeight'].forEach(function (a) {
        const s = src[a]; if (!s) { return; }
        const arr = new s.array.constructor(n * s.itemSize);
        for (let i = 0; i < n; i++) { for (let c = 0; c < s.itemSize; c++) { arr[i * s.itemSize + c] = s.array[old[i] * s.itemSize + c]; } }
        g.setAttribute(a, new THREE.BufferAttribute(arr, s.itemSize, s.normalized));
      });
      g.setIndex(tris.map(function (v) { return map.get(v); }));
      g.computeBoundingSphere();
      out.push({ geo: g, src: o, edge: edgeFlag });
    });
    return out;
  }

  // garment materials: the hunter's toon look, coloured per vertex (trims, plates)
  const gmats = {};
  function gmat(key, metal) {
    if (!gmats[key]) {
      const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: metal ? ctx.GRAD_M : ctx.GRAD, side: THREE.DoubleSide, vertexColors: true });
      m.onBeforeCompile = function (sh) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 gcolor;').replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.xyz = gcolor;');
      };
      m.customProgramCacheKey = function () { return 'garment'; };
      gmats[key] = m;
    }
    return gmats[key];
  }
  function inkFor(src) {
    // an ink outline for a skinned piece: the hunter's own ink material pushes back faces out along the normal
    return INK;
  }
  // put the pieces on the model: same skeleton, same bind, same parent as the mesh they came from
  function place(pieces, metal, id) {
    const objs = [];
    pieces.forEach(function (pc) {
      const mesh = new THREE.SkinnedMesh(pc.geo, gmat(id + (metal ? 'm' : ''), metal));
      mesh.bind(pc.src.skeleton, pc.src.bindMatrix);
      mesh.bindMode = pc.src.bindMode;
      mesh.frustumCulled = false;
      mesh.userData.edge = pc.edge;
      mesh.userData.garment = id;
      mesh.renderOrder = 1;
      pc.src.parent.add(mesh);
      mesh.position.copy(pc.src.position); mesh.quaternion.copy(pc.src.quaternion); mesh.scale.copy(pc.src.scale);
      objs.push(mesh);
      const ink = new THREE.SkinnedMesh(pc.geo, inkFor(pc.src));
      ink.bind(pc.src.skeleton, pc.src.bindMatrix);
      ink.bindMode = pc.src.bindMode;
      ink.frustumCulled = false;
      ink.userData.ink = true;
      pc.src.parent.add(ink);
      ink.position.copy(mesh.position); ink.quaternion.copy(mesh.quaternion); ink.scale.copy(mesh.scale);
      objs.push(ink);
    });
    return objs;
  }

  // ---------- the sources ----------
  const SKIN = ctx.skin.filter(function (o) { return o.isSkinnedMesh && o.geometry.index; });
  const TOPS = ctx.cloth.chest.filter(function (o) { return o.isSkinnedMesh; });
  const BOTTOMS = ctx.cloth.legs.filter(function (o) { return o.isSkinnedMesh; });
  const SHOES = ctx.cloth.feet.filter(function (o) { return o.isSkinnedMesh; });
  const HAIR = (ctx.hair || []).filter(function (o) { return o.isSkinnedMesh; });
  const SKIN_I = SKIN.map(info), TOPS_I = TOPS.map(info), BOT_I = BOTTOMS.map(info), SHOE_I = SHOES.map(info), HAIR_I = HAIR.map(info);
  const head = bindOf('head'), neck = bindOf('neck'), hips = bindOf('hips'), uchest = bindOf('upperChest') || bindOf('chest');
  const kneeL = bindOf('leftLowerLeg'), footL = bindOf('leftFoot');

  function rgb(hex) { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }
  function trim(base, tr, w) { const B = rgb(base), T = rgb(tr); return function (p, h, ed) { return ed < w ? T : B; }; }

  const built = {};       // geometry is made once per item, the first time it (or an outer layer) needs it
  function lazy(id, metal, make, key) {
    const L = {}, k = key || id;
    L.make = function () { if (!built[k]) { built[k] = make(); } return built[k]; };
    L.build = function () { return place(L.make(), metal, id); };
    return L;
  }
  // which way the model faces in bind space (+1: +z, -1: -z), from where the face is
  let fz = 1;
  (function () {
    let s = 0, c = 0;
    ctx.vrm.scene.traverse(function (o) {
      if (!o.isSkinnedMesh || !o.material || !/EyeIris|EyeWhite/i.test(o.material.name || '')) { return; }
      const I = info(o); for (let i = 0; i < I.n; i++) { if (I.used[i]) { s += I.P[i * 3 + 2]; c++; } }
    });
    if (c && head) { fz = s / c > head.z ? 1 : -1; }
  })();

  const G = {};
  // layer 1, legs: greaves (steel on thighs, knees and shins), over the skin; the cargo trousers are the model's own
  const L1 = [grid(SKIN_I, 0.03)];
  G.greaves = lazy('greaves', true, function () {
    return shell({
      src: SKIN, base: 0.009, inner: L1, gap: 0.003,
      keep: function (h, p) {
        if (isUL(h)) { const t = along(h, p); return t > 0.3; }
        if (isLL(h)) { const t = along(h, p); return t < 0.62; }
        return false;
      },
      color: function (p, h, ed) {
        if (ed < 0.012) { return rgb(0x2c3240); }
        if (isLL(h) && Math.abs(along(h, p)) < 0.08) { return rgb(0x8fa3b8); }    // knee cop
        return rgb(0xc4ced8);
      }
    });
  });
  // layer 2, top: the steel breastplate with shoulder guards, over the skin and the trouser waist
  const L2 = [grid(SKIN_I, 0.03), grid(BOT_I, 0.03)];
  G.plate = lazy('plate', true, function () {
    return shell({
      src: SKIN, base: 0.011, inner: L2, gap: 0.004,
      keep: function (h, p) {
        if (TORSO[h]) { return !(neck && p.y > neck.y + 0.01) && !(hips && p.y < hips.y - 0.06); }
        if (isUA(h)) { return along(h, p) < 0.32; }
        return false;
      },
      color: function (p, h, ed) {
        if (ed < 0.014) { return rgb(0x2c3240); }
        if (hips && uchest && p.y < uchest.y - 0.05 && Math.floor((p.y - hips.y) / 0.045) % 2 === 0) { return rgb(0xa9b5c2); }   // the plated belly
        return rgb(0xc4ced8);
      }
    });
  });
  // layer 3, feet: steel boots up to the shin, over the trouser legs and the greaves
  let L3 = null;
  function innerFeet() {
    if (!L3) { L3 = [grid(SKIN_I, 0.03), grid(BOT_I, 0.03), grid(G.greaves.make().map(pieceInfo), 0.03)]; }
    return L3;
  }
  G.boots = lazy('boots', true, function () {
    const shaft = shell({
      src: SKIN, base: 0.008, inner: innerFeet(), gap: 0.004,
      keep: function (h, p) { return (isLL(h) && along(h, p) > 0.55) || isFoot(h); },
      color: function (p, h, ed) { if (ed < 0.012) { return rgb(0xc4ced8); } return rgb(0x23262e); }
    });
    const shoe = shell({
      src: SHOES, base: 0.003, inner: innerFeet(), gap: 0.003,
      keep: function () { return true; },
      color: function (p, h, ed) { return p.y < 0.025 ? rgb(0x111318) : rgb(0x2c3240); }
    });
    return shaft.concat(shoe);
  });
  // layer 4, hands: close on the arm, over the plate's arm guards. The long sleeves of the jacket and
  // the coat hang over the glove cuffs (they are loose enough to go over), so only the hand shows then
  let L4 = null;
  function innerHands() {
    if (!L4) { L4 = [grid(SKIN_I, 0.03), grid(G.plate.make().map(pieceInfo), 0.03)]; }
    return L4;
  }
  function wrapsOf() {
    return function () {
      return shell({
        src: SKIN, base: 0.004, inner: innerHands(), gap: 0.003, lat: 0.015,
        keep: function (h, p) { return (isLA(h) && along(h, p) > 0.6) || isPalm(h); },
        color: function (p, h, ed) {
          const b = Math.floor((p.x + p.y * 0.7) / 0.018) % 2 === 0;
          return b ? rgb(0xcfc6b2) : rgb(0xb3a991);
        }
      });
    };
  }
  function gauntOf() {
    return function () {
      return shell({
        src: SKIN, base: 0.006, inner: innerHands(), gap: 0.003, lat: 0.015,
        keep: function (h, p) { return (isLA(h) && along(h, p) > 0.12) || isHand(h); },
        color: function (p, h, ed) {
          if (ed < 0.01) { return rgb(0x8a6cff); }
          if (isLA(h)) { const t = along(h, p); if (Math.abs(t - 0.45) < 0.03 || Math.abs(t - 0.8) < 0.03) { return rgb(0x8a6cff); } }
          return rgb(0x2c3240);
        }
      });
    };
  }
  G.wraps = lazy('wraps', false, wrapsOf());
  G.gaunt = lazy('gaunt', true, gauntOf());
  // layer 5, the coat: the model's jacket made long and black, over the trousers and greaves
  let L5 = null;
  function innerCoat() {
    if (!L5) { L5 = [grid(SKIN_I, 0.03), grid(BOT_I, 0.03), grid(G.greaves.make().map(pieceInfo), 0.03)]; }
    return L5;
  }
  G.coat = lazy('coat', false, function () {
    // the jacket is already over the skin by design: only the trousers and greaves at the waist are cleared
    const jacket = shell({
      src: TOPS, base: 0.003, inner: innerCoat().slice(1), gap: 0.003, smooth: 2, maxT: 0.03,
      keep: function () { return true; },
      color: function (p, h, ed) { return ed < 0.012 ? rgb(0x2f86c0) : rgb(0x101219); }
    });
    // the long skirt: one closed ring of cloth from the jacket hem down past the knees, falling straight
    // (a skirt made per leg would open between the legs)
    const skirt = ringSkirt(innerCoat().concat([grid(jacket.map(pieceInfo), 0.03)]));
    return jacket.concat(skirt);
  });
  function ringSkirt(inner) {
    const src = SKIN[0], sk = src.skeleton;
    const bi = function (n) { const nd = vrm.humanoid.getRawBoneNode(n); return nd ? sk.bones.indexOf(nd) : -1; };
    const iHip = bi('hips'), iL = bi('leftUpperLeg'), iR = bi('rightUpperLeg'), legL = bindOf('leftUpperLeg');
    if (!hips || !kneeL || !legL || iHip < 0 || iL < 0 || iR < 0) { return []; }
    const yTop = hips.y + 0.03, yBot = kneeL.y - 0.12, cz = hips.z;
    const NA = 40, NY = Math.max(12, Math.ceil((yTop - yBot) / 0.02) + 1), dRow = (yTop - yBot) / (NY - 1);
    const YB = 0.02, bins = new Map();
    inner.forEach(function (Gd) {
      Gd.map.forEach(function (L) {
        for (let i = 0; i < L.length; i += 3) {
          const y = L[i + 1];
          if (y > yTop + 0.06 || y < yBot - 0.06) { continue; }
          const dx = L[i], dz = L[i + 2] - cz, a = Math.atan2(dx, dz), r = Math.hypot(dx, dz);
          const k = Math.floor(((a + Math.PI) / (2 * Math.PI)) * NA) % NA + ',' + Math.floor(y / YB);
          if (!bins.has(k) || r > bins.get(k)) { bins.set(k, r); }
        }
      });
    });
    const R = new Float32Array(NA * NY), Yv = new Float32Array(NY);
    for (let r = 0; r < NY; r++) {
      const t = r / (NY - 1), y = yTop + (yBot - yTop) * t; Yv[r] = y;
      for (let c = 0; c < NA; c++) {
        let m = 0;
        for (let da = -1; da <= 1; da++) { for (let dy = -2; dy <= 2; dy++) { const v = bins.get(((c + da + NA) % NA) + ',' + (Math.floor(y / YB) + dy)); if (v != null && v > m) { m = v; } } }
        R[r * NA + c] = m + 0.015 + 0.02 * t;
        if (r > 0) { R[r * NA + c] = Math.max(R[r * NA + c], R[(r - 1) * NA + c]); }    // cloth falls: never back in
      }
      // smooth round the ring, never inside what it must clear
      for (let it = 0; it < 3; it++) {
        const row = R.slice(r * NA, r * NA + NA);
        for (let c = 0; c < NA; c++) { R[r * NA + c] = Math.max(row[c], (row[(c + NA - 1) % NA] + row[c] + row[(c + 1) % NA]) / 3); }
      }
    }
    const n = NA * NY, P = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), C = new Float32Array(n * 3), edge = new Uint8Array(n);
    const inv = src.bindMatrix.clone().invert(), q = new V3(), trimC = rgb(0x2f86c0), bodyC = rgb(0x0c0e13);
    for (let r = 0; r < NY; r++) {
      const t = r / (NY - 1);
      for (let c = 0; c < NA; c++) {
        const i = r * NA + c, a = (c + 0.5) / NA * 2 * Math.PI - Math.PI, x = Math.sin(a) * R[i], z = cz + Math.cos(a) * R[i];
        q.set(x, Yv[r], z).applyMatrix4(inv);
        P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = q.z;
        // the hips carry it; lower down it follows the leg on its side more and more
        const leg = 0.55 * t * t, left = Math.sign(x) === Math.sign(legL.x), mid = Math.max(0, 1 - Math.abs(x) / 0.06);
        SI[i * 4] = iHip; SW[i * 4] = 1 - leg;
        SI[i * 4 + 1] = left ? iL : iR; SW[i * 4 + 1] = leg * (1 - mid * 0.5);
        SI[i * 4 + 2] = left ? iR : iL; SW[i * 4 + 2] = leg * mid * 0.5;
        edge[i] = Math.min(r, NY - 1 - r) * dRow < EDGE_ZONE ? 1 : 0;
        const cc = (NY - 1 - r) * dRow < 0.03 ? trimC : bodyC;
        C[i * 3] = cc[0]; C[i * 3 + 1] = cc[1]; C[i * 3 + 2] = cc[2];
      }
    }
    const idx = [];
    for (let r = 0; r < NY - 1; r++) { for (let c = 0; c < NA; c++) { const a = r * NA + c, b = r * NA + (c + 1) % NA, d = a + NA, e = b + NA; idx.push(a, d, b, b, d, e); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('gcolor', new THREE.BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    // normals out, away from his legs
    const nm = new THREE.Matrix3().getNormalMatrix(src.bindMatrix), nv = new V3(), no = g.attributes.normal;
    let s = 0;
    for (let i = 0; i < n; i++) { nv.fromBufferAttribute(no, i).applyMatrix3(nm); const a = (i % NA + 0.5) / NA * 2 * Math.PI - Math.PI; s += nv.x * Math.sin(a) + nv.z * Math.cos(a); }
    if (s < 0) { for (let i = 0; i < no.array.length; i++) { no.array[i] = -no.array[i]; } }
    g.computeBoundingSphere();
    return [{ geo: g, src: src, edge: edge }];
  }
  // layer 6, the hood: over the hair, the head and the shoulders
  let L6 = null;
  function innerHood() {
    if (!L6) { L6 = [grid(SKIN_I, 0.03), grid(HAIR_I, 0.03), grid(TOPS_I, 0.03), grid(G.plate.make().concat(G.coat.make()).map(pieceInfo), 0.03)]; }
    return L6;
  }
  G.hood = lazy('hood', false, function () {
    const headSkin = [];
    ctx.vrm.scene.traverse(function (o) { if (o.isSkinnedMesh && o.material && /Face_00_SKIN/i.test(o.material.name || '') && o.geometry.index) { headSkin.push(o); } });
    const src = headSkin.concat(SKIN);
    return shell({
      src: src, base: 0.012, inner: innerHood(), gap: 0.008, lat: 0.03, smooth: 14,
      keep: function (h, p) {
        if (isHead(h)) {
          // leave the face open: the front of the head below the brow
          if (head && (p.z - head.z) * fz > 0.035 && p.y < head.y + 0.13) { return false; }
          return true;
        }
        // the neck: back and sides only, so the hood is open in front down to the collar
        if (h === 'neck') { return !(neck && (p.z - neck.z) * fz > 0.012); }
        if (TORSO[h] && uchest && neck) { return p.y > uchest.y + 0.02 && Math.abs(p.x) < 0.16; }
        return false;
      },
      color: function (p, h, ed) { return ed < 0.012 ? rgb(0x2a3346) : rgb(0x1c212c); }
    });
  });
  // layer 7, the cloak: one sheet that hangs straight down the back from the shoulders to the calves,
  // behind every layer (it never moves in again once it has gone out, like real cloth falling)
  G.cloak = lazy('cloak', false, function () {
    const src = SKIN[0], sk = src.skeleton;
    const bi = function (n) { const nd = vrm.humanoid.getRawBoneNode(n); return nd ? sk.bones.indexOf(nd) : -1; };
    const iCh = bi('upperChest') >= 0 ? bi('upperChest') : bi('chest'), iSp = bi('spine'), iHip = bi('hips'), iL = bi('leftUpperLeg'), iR = bi('rightUpperLeg');
    const sh = bindOf('leftUpperArm'), sp = bindOf('spine'), ch = uchest, kn = kneeL, legL = bindOf('leftUpperLeg');
    if (!sh || !sp || !ch || !kn || !hips || iCh < 0 || iSp < 0 || iHip < 0 || iL < 0 || iR < 0) { return []; }
    // how far back every layer reaches, per 2 cm column (in "behind" units: s = z * fz, smaller is further back)
    const CC = 0.02, col = new Map();
    innerHood().concat(innerCoat(), innerFeet()).forEach(function (Gd) {
      Gd.map.forEach(function (L) {
        for (let i = 0; i < L.length; i += 3) {
          const k = Math.floor(L[i] / CC) + ',' + Math.floor(L[i + 1] / CC), s = L[i + 2] * fz;
          if (!col.has(k) || s < col.get(k)) { col.set(k, s); }
        }
      });
    });
    const back = function (x, y) {
      const cx = Math.floor(x / CC), cy = Math.floor(y / CC);
      let b = 1e9;
      for (let a = -2; a <= 2; a++) { for (let c = -2; c <= 2; c++) { const v = col.get((cx + a) + ',' + (cy + c)); if (v != null && v < b) { b = v; } } }
      return b;
    };
    const yTop = sh.y + 0.035, yBot = kn.y - 0.16, hw0 = Math.abs(sh.x) * 0.95, hw1 = Math.abs(sh.x) * 1.4;
    const NX = 17, NY = Math.max(16, Math.ceil((yTop - yBot) / 0.02) + 1), dRow = (yTop - yBot) / (NY - 1);
    const S = new Float32Array(NX * NY), X = new Float32Array(NX * NY), Y = new Float32Array(NX * NY);
    for (let r = 0; r < NY; r++) {
      const t = r / (NY - 1), y = yTop + (yBot - yTop) * t, hw = hw0 + (hw1 - hw0) * Math.sqrt(t);
      for (let c = 0; c < NX; c++) {
        const u = c / (NX - 1) * 2 - 1, x = u * hw, i = r * NX + c;
        X[i] = x; Y[i] = y;
        let b = back(x, y);
        if (b > 1e8) { b = (r > 0 ? S[i - NX] : hips.z * fz - 0.1); }
        S[i] = b - (0.025 + 0.025 * t);
        if (r > 0) { S[i] = Math.min(S[i], S[i - NX]); }      // the cloth falls straight: never back in
      }
    }
    // smooth across, keeping it behind what it must clear
    for (let it = 0; it < 4; it++) {
      for (let r = 0; r < NY; r++) {
        const row = S.slice(r * NX, r * NX + NX);
        for (let c = 0; c < NX; c++) {
          const a = row[Math.max(0, c - 1)], b = row[Math.min(NX - 1, c + 1)];
          S[r * NX + c] = Math.min(row[c], (a + row[c] + b) / 3);
        }
      }
    }
    // the sides fold forward a little, round the body
    for (let r = 0; r < NY; r++) { for (let c = 0; c < NX; c++) { const u = Math.abs(c / (NX - 1) * 2 - 1); S[r * NX + c] += 0.05 * u * u * u; } }
    const n = NX * NY, P = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), C = new Float32Array(n * 3), edge = new Uint8Array(n);
    const inv = src.bindMatrix.clone().invert(), q = new V3();
    const lerpW = function (i, a, b, t) { SI[i * 4] = a; SW[i * 4] = 1 - t; SI[i * 4 + 1] = b; SW[i * 4 + 1] = t; };
    const trimC = rgb(0x6a5cff), bodyC = rgb(0x0a0912);
    for (let i = 0; i < n; i++) {
      const x = X[i], y = Y[i], r = Math.floor(i / NX), c = i % NX;
      q.set(x, y, S[i] * fz).applyMatrix4(inv);
      P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = q.z;
      if (y >= ch.y) { lerpW(i, iCh, iCh, 0); }
      else if (y >= sp.y) { lerpW(i, iSp, iCh, (y - sp.y) / (ch.y - sp.y)); }
      else if (y >= hips.y) { lerpW(i, iHip, iSp, (y - hips.y) / (sp.y - hips.y)); }
      else {
        // below the hips the cloth follows the hips, and a little of the leg on its side
        const t = Math.min(1, (hips.y - y) / Math.max(0.05, hips.y - kn.y)), leg = 0.35 * t;
        const left = legL && Math.sign(x) === Math.sign(legL.x), mid = Math.max(0, 1 - Math.abs(x) / 0.05);
        SI[i * 4] = iHip; SW[i * 4] = 1 - leg;
        SI[i * 4 + 1] = left ? iL : iR; SW[i * 4 + 1] = leg * (1 - mid * 0.5);
        SI[i * 4 + 2] = left ? iR : iL; SW[i * 4 + 2] = leg * mid * 0.5;
      }
      const hwR = hw0 + (hw1 - hw0) * Math.sqrt(r / (NY - 1)), dCol = 2 * hwR / (NX - 1);
      const isEdge = Math.min(r, NY - 1 - r) * dRow < EDGE_ZONE || Math.min(c, NX - 1 - c) * dCol < EDGE_ZONE;
      edge[i] = isEdge ? 1 : 0;
      const cc = (r === 0 || c === 0 || c === NX - 1 || (NY - 1 - r) * dRow < 0.03) ? trimC : bodyC;
      C[i * 3] = cc[0]; C[i * 3 + 1] = cc[1]; C[i * 3 + 2] = cc[2];
    }
    const idx = [];
    for (let r = 0; r < NY - 1; r++) { for (let c = 0; c < NX - 1; c++) { const a = r * NX + c, b = a + 1, d = a + NX, e = d + 1; idx.push(a, d, b, b, d, e); } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('gcolor', new THREE.BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    // normals out, away from his back
    const nm = new THREE.Matrix3().getNormalMatrix(src.bindMatrix), nv = new V3(), no = g.attributes.normal;
    let s = 0; for (let i = 0; i < n; i++) { nv.fromBufferAttribute(no, i).applyMatrix3(nm); s += nv.z * fz; }
    if (s > 0) { for (let i = 0; i < no.array.length; i++) { no.array[i] = -no.array[i]; } }
    g.computeBoundingSphere();
    return [{ geo: g, src: src, edge: edge }];
  });

  // ---------- the shop's clothing (job 113, 23 Dec): 25 more items on the same layers ----------
  // Made like the ones above: cut from his skin, his jacket or his shoes (or the ring skirt and the back sheet), keeping
  // their bone weights, and pushed out past every layer that can be under it, the new ones too:
  //   trousers: the new cloth (waist down, 5 mm) and the leg plates (where the greaves are, over the cloth)
  //   top: vest and cuirass over the skin, the cargo waist and the new cloth; the jacket over the trousers and every plate
  //   boots: the shaft over the skin, the trousers and every leg plate (to the knee for mboots), the shoe over the shaft
  //   hands: as the gauntlets; coat: his jacket and a ring skirt over every leg plate; cloak: the capes are its back sheet
  // Shapes that several items share are made once and only painted per item, so a whole set costs little to build.
  const GOLD = 0xd8be7e;
  const shapes = {};
  function shapeOf(key, make) { if (!shapes[key]) { shapes[key] = make(); } return shapes[key]; }
  // a shell painted later: per vertex it keeps where it came from (bind position, bone, distance to the border)
  function shape(spec) {
    const P = [], H = [], E = [];
    const pcs = shell(Object.assign({}, spec, { color: function (p, h, ed) { P.push(p.x, p.y, p.z); H.push(h); E.push(ed); return [1, 1, 1]; } }));
    let k = 0;
    pcs.forEach(function (pc) {
      const n = pc.geo.attributes.position.count;
      pc.meta = { P: P.slice(k * 3, (k + n) * 3), H: H.slice(k, k + n), E: E.slice(k, k + n) };
      k += n;
    });
    return pcs;
  }
  // a piece made another way (the ring skirt, the back sheet): only its bind positions are known
  function metaOf(pc) {
    if (pc.meta) { return pc.meta; }
    const pos = pc.geo.attributes.position, n = pos.count, P = new Float32Array(n * 3), v = new V3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(pc.src.bindMatrix); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    pc.meta = { P: P, H: new Array(n).fill(''), E: new Float32Array(n).fill(1e9) };
    return pc.meta;
  }
  // a limb bone's length, so along() can be turned into metres
  function boneLen(h) {
    const m = /^(left|right)(UpperArm|LowerArm|UpperLeg|LowerLeg)$/.exec(h);
    const a = m && bindOf(h), b = m && bindOf(m[1] + NEXT[m[2]]);
    return a && b ? a.distanceTo(b) : 0;
  }
  // the same shape in an item's colours: a new geometry that shares every attribute but the colour.
  // fn(p, h, ed, ext): ext has the lowest and highest point (y0, y1) and, per arm, how far down a sleeve reaches (cuff)
  function paint(pcs, fn) {
    const ext = { y0: 1e9, y1: -1e9, cuff: { left: -1e9, right: -1e9 } }, p = new V3();
    pcs.forEach(function (pc) {
      const m = metaOf(pc);
      for (let i = 0; i < m.H.length; i++) {
        const y = m.P[i * 3 + 1];
        if (y < ext.y0) { ext.y0 = y; }
        if (y > ext.y1) { ext.y1 = y; }
        if (isLA(m.H[i])) { p.set(m.P[i * 3], y, m.P[i * 3 + 2]); const s = side(m.H[i]); ext.cuff[s] = Math.max(ext.cuff[s], along(m.H[i], p)); }
      }
    });
    return pcs.map(function (pc) {
      const m = pc.meta, s = pc.geo, n = s.attributes.position.count, g = new THREE.BufferGeometry(), C = new Float32Array(n * 3);
      Object.keys(s.attributes).forEach(function (a) { if (a !== 'gcolor') { g.setAttribute(a, s.attributes[a]); } });
      g.setIndex(s.index);
      for (let i = 0; i < n; i++) {
        p.set(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]);
        const c = fn(p, m.H[i], m.E[i], ext);
        C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2];
      }
      g.setAttribute('gcolor', new THREE.BufferAttribute(C, 3));
      g.computeBoundingSphere();
      return { geo: g, src: pc.src, edge: pc.edge };
    });
  }
  const gridOf = function (pcs) { return grid(pcs.map(pieceInfo), 0.03); };
  // which vertices of his own clothes are seen: VRoid cuts clothes to length with the texture's alpha (his jacket and his
  // shoes are longer meshes than they look), so a garment made from them keeps only what is seen
  const seenMemo = new Map();
  function seen(o) {
    if (seenMemo.has(o)) { return seenMemo.get(o); }
    const I = info(o), out = new Uint8Array(I.n).fill(1);
    const mat = Array.isArray(o.material) ? o.material[0] : o.material, tex = mat && mat.map, img = tex && tex.image, uv = o.geometry.attributes.uv;
    if (img && uv && typeof document !== 'undefined') {
      try {
        const w = Math.min(512, img.width || 0), h = Math.min(512, img.height || 0);
        if (w > 0 && h > 0) {
          const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
          const a = g.getImageData(0, 0, w, h).data, cut = 255 * (mat.alphaTest > 0 ? mat.alphaTest : 0.5);
          let any = 0;
          for (let i = 0; i < I.n; i++) {
            let u = uv.getX(i), v = uv.getY(i);
            u -= Math.floor(u); v -= Math.floor(v);
            if (tex.flipY) { v = 1 - v; }
            out[i] = a[(Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4 + 3] >= cut ? 1 : 0;
            if (out[i] && I.used[i]) { any++; }
          }
          if (!any) { out.fill(1); }        // a texture with no alpha in it: all of it is seen
        }
      } catch (e) { out.fill(1); }
    }
    seenMemo.set(o, out);
    return out;
  }
  // info() of a source mesh with only its seen vertices, as an inner layer
  function seenInfo(o) {
    const I = info(o), s = seen(o), u = new Uint8Array(I.n);
    for (let i = 0; i < I.n; i++) { u[i] = I.used[i] && s[i] ? 1 : 0; }
    return Object.assign({}, I, { used: u });
  }
  const keepSeen = function (h, p, i, I) { return !!seen(I.o)[i]; };
  // how near a point of the jacket is to an opening: the hem, the top of the collar, a cuff (or the shell's own border)
  function opening(p, h, ed, ext) {
    let d = Math.min(ed, p.y - ext.y0, ext.y1 - p.y);
    if (isLA(h)) { d = Math.min(d, (ext.cuff[side(h)] - along(h, p)) * boneLen(h)); }
    if (isHand(h)) { d = 0; }
    return d;
  }

  // trousers layer: the cloth from the waist down, close on the skin (it clears only his own folds, never the other leg)
  const ulL = bindOf('leftUpperLeg');
  const waist = hips ? hips.y + 0.04 : 1e9;
  function legKeep(end) {
    return function (h, p) {
      if (h === 'hips' || h === 'spine') { return p.y < waist; }
      if (isUL(h)) { return true; }
      if (isLL(h)) { return along(h, p) < end; }
      return false;
    };
  }
  const legCloth = function () { return shapeOf('cloth', function () { return shape({ src: SKIN, base: 0.005, inner: L1, gap: 0.003, maxT: 0.01, keep: legKeep(9) }); }); };
  const legShin = function () { return shapeOf('cloth95', function () { return shape({ src: SKIN, base: 0.005, inner: L1, gap: 0.003, maxT: 0.01, keep: legKeep(0.95) }); }); };
  // the leg plates: where the greaves are (thigh over 0.3, shin under 0.62), over the cloth
  const legPlates = function () {
    return shapeOf('plates', function () {
      return shape({
        src: SKIN, base: 0.009, inner: L1.concat([gridOf(legCloth())]), gap: 0.003,
        keep: function (h, p) { if (isUL(h)) { return along(h, p) > 0.3; } if (isLL(h)) { return along(h, p) < 0.62; } return false; }
      });
    });
  };
  // the centre line of the leg a point is on, at its height
  function legAxis(p) {
    const s = ulL && Math.sign(p.x) === Math.sign(ulL.x) ? 'left' : 'right';
    const a = bindOf(s + 'UpperLeg'), b = bindOf(s + 'LowerLeg'), c = bindOf(s + 'Foot');
    if (!a || !b || !c) { return null; }
    if (p.y >= a.y) { return a; }
    if (p.y >= b.y) { return new V3().lerpVectors(a, b, (a.y - p.y) / Math.max(1e-6, a.y - b.y)); }
    return new V3().lerpVectors(b, c, Math.min(1, (b.y - p.y) / Math.max(1e-6, b.y - c.y)));
  }
  // top layer from the skin (vest, cuirass): over the skin, the cargo waist and the new cloth's waist
  let L2b = null;
  function topIn() { if (!L2b) { L2b = [grid(SKIN_I, 0.03), grid(BOTTOMS.map(seenInfo), 0.03), gridOf(legCloth())]; } return L2b; }
  const torsoKeep = function (h, p) { return !!TORSO[h] && !(neck && p.y > neck.y + 0.01) && !(hips && p.y < hips.y - 0.06); };
  // coat layer: his own jacket (as far as it is seen) and the ring skirt, over the trousers and every leg plate
  let L5b = null;
  function coatIn() { if (!L5b) { L5b = [grid(SKIN_I, 0.03), grid(BOTTOMS.map(seenInfo), 0.03), gridOf(G.greaves.make()), gridOf(legCloth()), gridOf(legPlates())]; } return L5b; }
  const jacketShape = function () { return shapeOf('jacket', function () { return shape({ src: TOPS, base: 0.003, inner: coatIn().slice(1), gap: 0.003, smooth: 2, maxT: 0.03, keep: keepSeen }); }); };
  const skirtShape = function () { return shapeOf('skirt', function () { return ringSkirt(coatIn().concat([gridOf(jacketShape())])); }); };
  // boots layer: the shaft over the skin, the trousers and every leg plate (the cargo hangs over a boot); the shoe over the shaft.
  // A plain shoe goes over the new trousers' cuffs only
  let L3b = null;
  function feetIn() { if (!L3b) { L3b = [grid(SKIN_I, 0.03), gridOf(G.greaves.make()), gridOf(legCloth()), gridOf(legPlates())]; } return L3b; }
  const shaftShape = function (cut) {
    return shapeOf('shaft' + cut, function () {
      return shape({ src: SKIN, base: 0.008, inner: feetIn(), gap: 0.004, keep: function (h, p) { return (isLL(h) && along(h, p) > cut) || isFoot(h); } });
    });
  };
  // kind: 'low' (his shoes as seen), 'high' (his shoe mesh up to 12 cm) or a boot's shaft cut (the shoe as seen, over that shaft)
  const shoeShape = function (kind) {
    return shapeOf('shoe' + kind, function () {
      const boot = typeof kind === 'number', inner = [grid(SKIN_I, 0.03), gridOf(legCloth())].concat(boot ? [gridOf(shaftShape(kind))] : []);
      const keep = kind === 'high' ? function (h, p, i, I) { return p.y < 0.12 || !!seen(I.o)[i]; } : keepSeen;
      return shape({ src: SHOES, base: 0.003, inner: inner, gap: 0.003, keep: keep });
    });
  };
  // hands layer: as the gauntlets, over the skin and the arm guards
  const gloveShape = function (cut, base) {
    return shapeOf('glove' + cut, function () {
      return shape({ src: SKIN, base: base, inner: innerHands(), gap: 0.003, lat: 0.015, keep: function (h, p) { return (isLA(h) && along(h, p) > cut) || isHand(h); } });
    });
  };
  // the kinds that several items share
  function bootsOf(id, cut, metal, body, sole, tr, soleTop) {
    G[id] = lazy(id, metal, function () {
      const A = rgb(body), S = rgb(sole), T = rgb(tr), top = soleTop || 0.025;
      return paint(shaftShape(cut), function (p, h, ed) { if (p.y < top) { return S; } return ed < 0.012 ? T : A; })
        .concat(paint(shoeShape(cut), function (p) { return p.y < top ? S : A; }));
    });
  }
  function runeGloves(id, body, rune, withTrim) {
    G[id] = lazy(id, true, function () {
      const A = rgb(body), R = rgb(rune);
      return paint(gloveShape(0.12, 0.006), function (p, h, ed) {
        if (withTrim && ed < 0.01) { return R; }
        if (isLA(h)) { const t = along(h, p); if (Math.abs(t - 0.45) < 0.03 || Math.abs(t - 0.8) < 0.03) { return R; } }   // rune rings
        return A;
      });
    });
  }
  function platedLegs(id, cloth, plate, cop, tr) {
    G[id] = lazy(id, true, function () {
      const A = rgb(cloth), P = rgb(plate), K = rgb(cop), T = tr == null ? null : rgb(tr);
      return paint(legCloth(), function () { return A; }).concat(paint(legPlates(), function (p, h, ed) {
        if (T && ed < 0.012) { return T; }
        if (isLL(h) && Math.abs(along(h, p)) < 0.08) { return K; }      // the knee cop, as on the greaves
        return P;
      }));
    });
  }
  function capeOf(id, body, hem, w) {
    G[id] = lazy(id, false, function () {
      const A = rgb(body), H = rgb(hem);
      return paint(G.cloak.make(), function (p, h, ed, ext) { return p.y < ext.y0 + w ? H : A; });
    });
  }
  function longCoat(id, body, band, tr) {
    G[id] = lazy(id, false, function () {
      const A = rgb(body), B = band == null ? null : rgb(band), T = rgb(tr);
      // scale bands every 4.5 cm: round the sleeves, across the body
      const scale = function (p, h) {
        if (isUA(h) || isLA(h)) { return Math.floor(along(h, p) * boneLen(h) / 0.045) % 2 === 0; }
        return hips ? Math.floor((p.y - hips.y) / 0.045) % 2 === 0 : false;
      };
      return paint(jacketShape(), function (p, h, ed, ext) {
        if (opening(p, h, ed, ext) < 0.015) { return T; }
        return B && scale(p, h) ? B : A;
      }).concat(paint(skirtShape(), function (p, h, ed, ext) { return p.y < ext.y0 + 0.03 ? T : A; }));
    });
  }
  // E-Rank
  G.vest = lazy('vest', false, function () {
    const A = rgb(0x2b303a), T = rgb(0xaeb6c2);
    // round arm holes (a ball round each shoulder joint), so the edge does not follow the bone weights in spikes
    const ua = [bindOf('leftUpperArm'), bindOf('rightUpperArm')].filter(Boolean), R = 0.06;
    const hole = function (p) { let d = 1e9; ua.forEach(function (j) { d = Math.min(d, p.distanceTo(j)); }); return d; };
    const hem = hips ? hips.y - 0.06 : -1e9;
    // trim on the arm holes and a straight band at the hem, not round the neck
    return paint(shape({ src: SKIN, base: 0.009, inner: topIn(), gap: 0.004, nsmooth: 6, smooth: 8, keep: function (h, p) { return torsoKeep(h, p) && hole(p) > R; } }), function (p, h, ed) {
      if (p.y < hem + 0.03) { return T; }
      return hole(p) < R + 0.014 && ed < 0.02 ? T : A;
    });
  });
  G.track = lazy('track', false, function () {
    const A = rgb(0x3a414f), S = rgb(0xdfe3ea), K = rgb(0x22252c);
    return paint(legShin(), function (p, h, ed) {
      if (isLL(h) && ed < 0.02) { return K; }                                     // the cuff
      const ax = legAxis(p);                                                       // a 2 cm stripe down the outer side
      return ax && (p.x - ax.x) * Math.sign(ax.x) > 0 && Math.abs(p.z - ax.z) < 0.01 ? S : A;
    });
  });
  G.hightops = lazy('hightops', false, function () {
    const A = rgb(0xdfe3ea), S = rgb(0x22252c), T = rgb(0xb23b3b);
    return paint(shoeShape('high'), function (p, h, ed, ext) { if (p.y < 0.025) { return S; } return (ed < 0.012 && p.y > ext.y1 - 0.035) || p.y > ext.y1 - 0.012 ? T : A; });
  });
  // D-Rank
  G.sjacket = lazy('sjacket', false, function () {
    const A = rgb(0x4a5a3a), Y = rgb(0x39452d), T = rgb(0xb89b6a);
    return paint(jacketShape(), function (p, h, ed, ext) {
      if (opening(p, h, ed, ext) < 0.02) { return T; }
      return TORSO[h] && uchest && p.y > uchest.y ? Y : A;                          // the shoulder yoke
    });
  });
  G.lgloves = lazy('lgloves', false, function () {
    const A = rgb(0x5a3d28), T = rgb(0xb89b6a);
    return paint(gloveShape(0.85, 0.004), function (p, h, ed) { return ed < 0.01 ? T : A; });
  });
  G.trail = lazy('trail', false, function () {
    const A = rgb(0x6b6248), K = rgb(0x4d4734);
    return paint(legCloth(), function (p, h) {
      const t = isUL(h) || isLL(h) ? along(h, p) : -1;
      if (!((isUL(h) && t > 0.85) || (isLL(h) && t < 0.15))) { return A; }
      const ax = legAxis(p);                                                       // the knee patch, on the front
      return ax && (p.z - ax.z) * fz > -0.01 ? K : A;
    });
  });
  bootsOf('tboots', 0.65, false, 0x4b3423, 0x1c1a18, 0xb89b6a);
  // C-Rank
  G.bracers = lazy('bracers', true, function () {
    const A = rgb(0xc4ced8), B = rgb(0x2c3240);
    return paint(gloveShape(0.15, 0.006), function (p, h, ed) { return ed < 0.01 || (isLA(h) && Math.abs(along(h, p) - 0.5) < 0.03) ? B : A; });
  });
  capeOf('gcape', 0x24427a, 0x8fa3b8, 0.04);
  // B-Rank
  G.sleggings = lazy('sleggings', false, function () {
    const A = rgb(0x14161d), B = rgb(0x5a3fb8), K = rgb(0x2c3240);
    return paint(legCloth(), function (p, h) {
      if (isLL(h) && Math.abs(along(h, p)) < 0.08) { return K; }                                   // the knee cop
      if ((isUL(h) || isLL(h)) && Math.abs(along(h, p) - 0.5) * boneLen(h) < 0.01) { return B; }  // 2 cm bands half way
      return A;
    });
  });
  bootsOf('sboots', 0.45, false, 0x14161d, 0x0a0b0e, 0x5a3fb8);
  // A-Rank
  G.ecuirass = lazy('ecuirass', true, function () {
    const A = rgb(0x1a1c24), B = rgb(0x2c3240), T = rgb(0xc2501f);
    return paint(shape({ src: SKIN, base: 0.011, inner: topIn(), gap: 0.004, nsmooth: 6, keep: function (h, p) { return torsoKeep(h, p) || (isUA(h) && along(h, p) < 0.35); } }), function (p, h, ed) {
      if (ed < 0.014) { return T; }
      if (hips && uchest && p.y < uchest.y - 0.05 && Math.floor((p.y - hips.y) / 0.045) % 2 === 0) { return B; }   // the belly bands
      return A;
    });
  });
  runeGloves('efists', 0x1a1c24, 0xc2501f, false);
  platedLegs('egreaves', 0x101219, 0x2c3240, 0xc2501f, 0xc2501f);
  bootsOf('eboots', 0.45, true, 0x1a1c24, 0xc2501f, 0x2c3240);
  capeOf('ecape', 0x0c0e13, 0xc2501f, 0.05);
  // S-Rank
  longCoat('mmail', 0x0b0c10, null, GOLD);
  runeGloves('mhands', 0x0b0c10, GOLD, true);
  platedLegs('mlegs', 0x0b0c10, 0x1a1c24, GOLD, GOLD);
  bootsOf('mboots', 0.1, true, 0x0b0c10, GOLD, GOLD, 0.02);
  capeOf('mmantle', 0x0b0c10, GOLD, 0.06);
  // chest only
  G.windrun = lazy('windrun', false, function () {
    const A = rgb(0xeaf6f4), S = rgb(0x22252c), T = rgb(0x2fd6c0);
    return paint(shoeShape('low'), function (p, h, ed, ext) {
      if (p.y < 0.025) { return S; }
      return (ed < 0.012 && p.y > ext.y1 - 0.035) || p.y > ext.y1 - 0.012 || (p.y > 0.036 && p.y < 0.048) ? T : A;   // trim, and a stripe round the side
    });
  });
  runeGloves('stormbr', 0x5d7fa3, 0xffd84a, false);
  platedLegs('wraith', 0x14161d, 0xcfc6ee, 0xffffff, null);
  longCoat('dragon', 0x5c0f1a, 0x3f0a12, GOLD);

  // info() for a made piece (so it can be an inner layer of another)
  function pieceInfo(pc) {
    const fake = { geometry: pc.geo, bindMatrix: pc.src.bindMatrix, skeleton: pc.src.skeleton };
    return info(fake);
  }
  return G;
}
