// Baukasten für die festen Bauten: Körper sammeln und nach Werkstoff zu wenigen Netzen verschmelzen. Dazu Gitterträger, Geländer und Menschen.
function mergeGeos(L) {
  let nv = 0, ni = 0; for (const g of L) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), I = new Uint32Array(ni); let v = 0, k = 0;
  for (const g of L) { const c = g.attributes.position.count; p.set(g.attributes.position.array, v * 3); n.set(g.attributes.normal.array, v * 3); if (g.attributes.uv) u.set(g.attributes.uv.array, v * 2); if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[k++] = a[i] + v; } else for (let i = 0; i < c; i++) I[k++] = i + v; v += c; g.dispose(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
const _bm = new T.Matrix4(), _bq = new T.Quaternion(), _be = new T.Euler(), _b1 = new T.Vector3(1, 1, 1), _bv = new T.Vector3(), _bw = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function bauer() {
  const M = new Map();
  const add = (geo, mat, pos, rot, scl) => { _be.set(...(rot || [0, 0, 0])); _bq.setFromEuler(_be); _bv.set(...(pos || [0, 0, 0])); _bw.set(...(scl || [1, 1, 1])); geo.applyMatrix4(_bm.compose(_bv, _bq, _bw)); if (!M.has(mat)) M.set(mat, []); M.get(mat).push(geo); };
  const box = (mat, w, h, d, x, y, z, rot) => add(new T.BoxGeometry(w, h, d), mat, [x, y, z], rot), cyl = (mat, r0, r1, h, x, y, z, n, rot) => add(new T.CylinderGeometry(r1, r0, h, n || 14), mat, [x, y, z], rot);
  const beam = (mat, a, b, r, n) => { const A = _bv.set(...a).clone(), B = _bw.set(...b).clone(), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r, r, L, n || 6, 1, (n || 6) < 6); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); if (!M.has(mat)) M.set(mat, []); M.get(mat).push(g); };
  // Gitterträger zwischen a und b mit quadratischem Querschnitt w0 → w1
  const truss = (mat, a, b, w0, w1, n, r, rd) => {
    const A = V(...a), B = V(...b), d = B.clone().sub(A).normalize(), u = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : UP.clone(), s = d.clone().cross(u).normalize(), q = s.clone().cross(d).normalize(), P = [];
    for (let i = 0; i <= n; i++) { const k = i / n, w = lerp(w0, w1, k) / 2, c = A.clone().lerp(B, k); P.push([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([e, f]) => c.clone().addScaledVector(s, e * w).addScaledVector(q, f * w).toArray())); }
    for (let j = 0; j < 4; j++) { beam(mat, P[0][j], P[n][j], r, 6); for (let i = 0; i < n; i++) { const j2 = (j + 1) % 4; beam(mat, P[i][j], P[i + 1][j2], rd || r * 0.55, 5); if (i % 2) beam(mat, P[i][j2], P[i + 1][j], rd || r * 0.55, 5); beam(mat, P[i + 1][j], P[i + 1][j2], rd || r * 0.55, 5); } }
  };
  // Geländer entlang einer Linie auf Höhe y
  const rail = (mat, pts, y, h, closed) => { const H = h || 1.1, L = closed ? [...pts, pts[0]] : pts; for (let i = 1; i < L.length; i++) { const [x0, z0] = L[i - 1], [x1, z1] = L[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2)); for (const k of [1, 0.55]) beam(mat, [x0, y + H * k, z0], [x1, y + H * k, z1], 0.035, 5); for (let j = 0; j <= n; j++) { const x = lerp(x0, x1, j / n), z = lerp(z0, z1, j / n); beam(mat, [x, y, z], [x, y + H, z], 0.035, 4); } } };
  const end = (parent, sh) => { const out = []; for (const [mat, L] of M) { const m = new T.Mesh(mergeGeos(L), mat); m.castShadow = sh !== false && !mat.transparent; m.receiveShadow = true; m.raycast = () => {}; parent.add(m); out.push(m); } M.clear(); return out; };
  return { add, box, cyl, beam, truss, rail, end };
}
const rbox = (w, h, d, r) => { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, TAU); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r * 0.6, bevelEnabled: true, bevelSize: 0, bevelThickness: r * 0.6, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r * 0.6) / 2); return g; };
// Leuchtpunkte (Lampen): weicher Schein, nachts stärker
const GLOWT = (() => { const k = canvasTex(64, 64), r = k.g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = r; k.g.fillRect(0, 0, 64, 64); k.t.needsUpdate = true; return k.t; })();
function lampen(parent, L, size) {   // L: [[x, y, z, Farbe], …]
  const P = [], K = [], c = new T.Color(); for (const [x, y, z, f] of L) { P.push(x, y, z); c.set(f); K.push(c.r, c.g, c.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  const m = new T.Points(g, new T.PointsMaterial({ size: size || 1.2, map: GLOWT, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); m.raycast = () => {}; m.renderOrder = 5; parent.add(m); themeHooks.push(d => { m.material.opacity = d ? 1 : 0.55; m.material.size = (size || 1.2) * (d ? 1.6 : 0.8); }); return m;
}
/* ---------- Menschen, 1.8 m: Gelenke an Schulter, Ellbogen, Hüfte und Knie. Nase nach +x ---------- */
const HAUT = mStd('#cf9a7a', { roughness: 0.75 });
function mensch(o) {
  o = Object.assign({ suit: '#e4531d', helm: '#f2f4f5', vest: '#e9c614', visor: true }, o); const g = new T.Group(), su = mStd(o.suit, { roughness: 0.85 }), dk = mStd('#1d2227', { roughness: 0.8 }), ve = mStd(o.vest, { roughness: 0.75 }), he = mStd(o.helm, { roughness: 0.35, envMapIntensity: 0.8 }), rf = mStd('#d9dee2', { roughness: 0.4, metalness: 0.3 });
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 5, 12), hip = group(g, [0, 0.93, 0]);
  const to = mesh(cap(0.155, 0.32), su, hip, [0, 0.3, 0]); to.scale.set(0.82, 1, 1.12); const v = mesh(cap(0.165, 0.2), ve, hip, [0.01, 0.37, 0]); v.scale.set(0.95, 1, 1.13); for (const y of [0.2, 0.31]) { const b = mesh(new T.TorusGeometry(0.163, 0.014, 6, 22), rf, hip, [0, y, 0], [PI / 2, 0, 0]); b.scale.set(0.86, 1.14, 1); }
  mesh(new T.CylinderGeometry(0.055, 0.065, 0.1, 10), HAUT, hip, [0.005, 0.6, 0]); const head = group(hip, [0.01, 0.73, 0]); const f = mesh(new T.SphereGeometry(0.098, 18, 14), HAUT, head); f.scale.set(1, 1.18, 0.88); const h = mesh(new T.SphereGeometry(0.128, 20, 14, 0, TAU, 0, 1.75), he, head, [-0.012, 0.025, 0]); h.scale.set(1.05, 1.05, 0.98); if (o.visor) mesh(new T.SphereGeometry(0.119, 18, 8, PI * 0.72, PI * 0.56, 1.05, 0.62), mStd('#15202c', { roughness: 0.1, metalness: 0.4, envMapIntensity: 1 }), head, [0.012, 0.03, 0]); for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.045, 0.045, 0.03, 12), dk, head, [0, 0, s * 0.118], [PI / 2, 0, 0]);
  const arm = s => { const a = group(hip, [0, 0.5, s * 0.21]); mesh(cap(0.053, 0.2), su, a, [0, -0.14, 0]); const e = group(a, [0, -0.29, 0]); mesh(cap(0.045, 0.19), su, e, [0, -0.12, 0]); mesh(new T.SphereGeometry(0.05, 10, 8), dk, e, [0, -0.28, 0]); return [a, e]; }, leg = s => { const a = group(hip, [0, 0.02, s * 0.095]); mesh(cap(0.078, 0.28), su, a, [0, -0.21, 0]); const k = group(a, [0, -0.44, 0]); mesh(cap(0.062, 0.27), su, k, [0, -0.19, 0]); const b = mesh(cap(0.055, 0.14), dk, k, [0.045, -0.425, 0], [0, 0, PI / 2]); b.scale.y = 1; return [a, k]; };
  const A = [arm(-1), arm(1)], B = [leg(-1), leg(1)]; g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.raycast = () => {}; } });
  g.userData = { hip, head, A, B, su };
  // Haltung: Winkel in Grad, vor = nach vorn, aus = seitlich, ell = Ellbogen, hu = Hüfte, kn = Knie
  g.pose = p => { p = Object.assign({ l: [0, 6, 8], r: [0, 6, 8], hu: [0, 0], kn: [0, 0], y: 0.93, neig: 0 }, p); hip.position.y = p.y; hip.rotation.z = -p.neig * DEG; [p.l, p.r].forEach((q, i) => { const s = i ? 1 : -1; A[i][0].rotation.set(-s * q[1] * DEG, 0, q[0] * DEG); A[i][1].rotation.set(0, 0, q[2] * DEG); }); B.forEach((b, i) => { b[0].rotation.z = p.hu[i] * DEG; b[1].rotation.z = -p.kn[i] * DEG; }); return g; };
  g.pose({}); return g;
}
const HALT = { steh: {}, wink: { l: [0, 160, 5], r: [0, 160, 5] }, hang: { l: [70, 12, 70], r: [70, 12, 70], hu: [38, 30], kn: [46, 40] }, hang2: { l: [55, 25, 60], r: [60, 20, 70], hu: [30, 44], kn: [40, 58] }, zieh: { l: [62, 4, 30], r: [48, 4, 55], hu: [14, -12], kn: [10, 4], neig: 6 }, knie: { l: [60, 10, 40], r: [75, 14, 20], hu: [88, 6], kn: [92, 96], y: 0.5, neig: 22 }, schau: { l: [0, 12, 10], r: [100, 20, 95] } };
