// Bausteine: Drehkörper, Rohre, gerundete Quader (aus turbolader/), dazu Strompfeile, Schrift, Lampe und Boden (aus generatoren-parallel/).
const MATS = {
  copper: mStd('#c8743a', { metalness: 0.75, roughness: 0.3 }), copperD: mStd('#9c4f22', { metalness: 0.7, roughness: 0.36 }), iron: mStd('#8b939c', { metalness: 0.7, roughness: 0.42 }), lam: mStd('#a3abb4', { metalness: 0.75, roughness: 0.36 }),
  cast: mStd('#b4bac0', { metalness: 0.7, roughness: 0.5 }), bolt: mStd('#bfc5cb', { metalness: 0.7, roughness: 0.34 }), shaft: mStd('#d2d7dc', { metalness: 0.78, roughness: 0.26 }), carbon: mStd('#2a2d31', { roughness: 0.75, metalness: 0.15 }),
  plastic: mStd('#23272c', { roughness: 0.6, metalness: 0.05 }), wireR: mStd('#b3262e', { roughness: 0.55, metalness: 0.05 }), wireK: mStd('#2b2f36', { roughness: 0.6, metalness: 0.05 }), mica: mStd('#20242a', { roughness: 0.8 }),
  north: mStd('#d23a3f', { roughness: 0.42, metalness: 0.15 }), south: mStd('#2f63c8', { roughness: 0.42, metalness: 0.15 }), board: mStd('#dfe4ea', { roughness: 0.7, metalness: 0.02 }), table: mStd('#8e98a4', { roughness: 0.62, metalness: 0.1 }),
  alu: mStd('#d5dade', { metalness: 0.8, roughness: 0.32 }), brass: mStd('#d2aa52', { metalness: 0.9, roughness: 0.26 }), ceramic: mStd('#ece8df', { roughness: 0.4, metalness: 0.02 }), cut: new T.MeshStandardMaterial({ color: lin('#c2402c'), roughness: 0.62, metalness: 0.05 }),
};
const CI = '#ff9d00';                                                            // Strom
/* Drehkörper um die eigene y-Achse. prof: [[r, y], …] geschlossen; a0, len: Bogen; bei weniger als 360° bekommen die Schnittflächen die Farbe cut */
function rev(prof, mat, o) {
  o = o || {}; const len = o.len === undefined ? TAU : o.len, a0 = o.a0 || 0, g = new T.Group(), pts = prof.map(p => new T.Vector2(Math.max(0, p[0]), p[1])); if (!o.open) pts.push(pts[0].clone());
  // jede Kante eigene Normalen: Profil in Einzelstrecken mit weichem Übergang nur bei flachen Winkeln
  const P = [], seg = o.seg || 48; let run = [pts[0]]; const crease = Math.cos((o.crease || 32) * DEG);
  for (let i = 1; i < pts.length; i++) { run.push(pts[i]); if (i < pts.length - 1) { const a = pts[i].clone().sub(pts[i - 1]).normalize(), b = pts[i + 1].clone().sub(pts[i]).normalize(); if (a.dot(b) < crease) { P.push(run); run = [pts[i]]; } } } P.push(run);
  let area = 0; for (let i = 0; i < pts.length - 1; i++) area += pts[i].x * pts[i + 1].y - pts[i + 1].x * pts[i].y;
  const pos = [], nor = [], idx = []; for (const r of P) if (r.length > 1) { const L = new T.LatheGeometry(area < 0 ? r.slice().reverse() : r, Math.max(6, Math.round(seg * len / TAU)), a0, len), b = pos.length / 3; pos.push(...L.attributes.position.array); nor.push(...L.attributes.normal.array); for (const i of L.index.array) idx.push(i + b); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx); const m = new T.Mesh(G, mat); g.add(m);
  if (len < TAU - 0.001 && !o.open) for (const [a, side] of [[a0, 1], [a0 + len, -1]]) { const sh = new T.Shape(pts.map(p => p.clone())), sg = new T.ShapeGeometry(sh), c = new T.Mesh(sg, o.cut || CUT2); c.rotation.y = a - Math.PI / 2; c.position.y = 0; g.add(c); }
  g.traverse(shadow); return g;
}
const CUT2 = MATS.cut.clone(); CUT2.side = T.DoubleSide;
function shadow(m) { if (m.isMesh && !(m.material.transparent)) { m.castShadow = true; m.receiveShadow = true; } }
function add(parent, o, pos, rot, sc) { if (pos) o.position.set(...pos); if (rot) o.rotation.set(...rot); if (sc) o.scale.setScalar(sc); parent.add(o); return o; }
function rod(parent, a, b, r, mat, seg) { a = Array.isArray(a) ? V(...a) : a; b = Array.isArray(b) ? V(...b) : b; const d = b.clone().sub(a), L = d.length(), m = new T.Mesh(new T.CylinderGeometry(r, r, L, seg || 18), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); shadow(m); parent.add(m); return m; }
/* Quader mit runden Kanten: Rechteck mit runden Ecken, gezogen und gefast */
function rshape(w, h, r) { const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; }
function rgeo(w, h, d, r, bv) { bv = bv === undefined ? Math.min(0.05, d * 0.3) : bv; const g = new T.ExtrudeGeometry(rshape(w - 2 * bv, h - 2 * bv, r), { depth: d - 2 * bv, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * bv) / 2); return g; }
function rbox(parent, w, h, d, mat, pos, rot, r, bv) { const m = new T.Mesh(rgeo(w, h, d, r === undefined ? 0.1 : r, bv), mat); shadow(m); return add(parent, m, pos, rot); }
function bolts(parent, pts, axis, r, h, mat) { const g = new T.CylinderGeometry(r, r, h, 6), im = new T.InstancedMesh(g, mat || MATS.bolt, pts.length), o = new T.Object3D(); o.quaternion.setFromUnitVectors(V(0, 1, 0), V(...axis)); pts.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; parent.add(im); return im; }
/* Weg mit runden Ecken */
function way(pts, rad) {
  const P = pts.map(p => Array.isArray(p) ? V(...p) : p), c = new T.CurvePath(); let last = P[0];
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], d = P[i + 1], u = a.clone().sub(b), w = d.clone().sub(b), r = Math.min(rad, u.length() * 0.49, w.length() * 0.49), p = b.clone().addScaledVector(u.normalize(), r), q = b.clone().addScaledVector(w.normalize(), r); if (last.distanceTo(p) > 1e-4) c.add(new T.LineCurve3(last, p)); c.add(new T.QuadraticBezierCurve3(p, b.clone(), q)); last = q; }
  c.add(new T.LineCurve3(last, P[P.length - 1])); const n = Math.max(24, Math.round(c.getLength() / 0.09)); return new T.CatmullRomCurve3(c.getSpacedPoints(Math.min(n, 220)), false, 'centripetal');
}
function hose(parent, pts, r, mat, rad) { const c = pts.getPointAt ? pts : way(pts, rad || 0.35), m = new T.Mesh(new T.TubeGeometry(c, Math.min(240, Math.max(20, Math.round(c.getLength() / (r * 1.2)))), r, 10, false), mat); shadow(m); parent.add(m); m.userData.curve = c; return m; }
function box(parent, w, h, d, mat, pos, rot) { return rbox(parent, w, h, d, mat, pos, rot, Math.min(w, h) * 0.12, Math.min(w, h, d) * 0.08); }
function text(parent, s, w, h, pos, rot, o) {                                  // Aufdruck
  o = o || {}; const c = canvasTex(Math.round(256 * w / Math.max(w, h)) * 2, Math.round(256 * h / Math.max(w, h)) * 2), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6;
  const put = t => { if (m._t === t) return; m._t = t; const g = c.g, W = c.c.width, H = c.c.height, L = t.split('\n'); g.clearRect(0, 0, W, H); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } g.fillStyle = o.col || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => { let f = H / L.length * (o.fs || 0.72); g.font = `700 ${f}px ${FONT}`; const q = g.measureText(x).width; if (q > W * 0.92) { f *= W * 0.92 / q; g.font = `700 ${f}px ${FONT}`; } g.fillText(x, W / 2, H * (i + 0.53) / L.length); }); c.t.needsUpdate = true; };
  put(s); m.put = put; return add(parent, m, pos, rot);
}

/* ---------- Strompfeile: laufen auf dem Draht, bei Wechselstrom hin und her ---------- */
const CURS = [], DART = (function () { const g = new T.ConeGeometry(0.8, 1.7, 12, 1); g.rotateX(Math.PI / 2); return g; })();
const kO = new T.Object3D(), kT = V(0, 0, 0), kZ = V(0, 0, 1);
// curves: Kurve oder Liste; o: { col, size, gap, closed, sp }. i: Strom (Zahl oder Liste je Kurve), Vorzeichen = Richtung
function cur(parent, curves, o) {
  o = o || {}; curves = Array.isArray(curves) ? curves : [curves]; const size = o.size || 0.13, it = [];
  const P = curves.map((c, k) => { const L = c.getLength(), N = Math.max(8, Math.round(L / 0.08)), n = Math.max(1, Math.round(L / (o.gap || size * 2.7))); for (let j = 0; j < n; j++) it.push([k, j]); return { L, N, n, P: c.getSpacedPoints(N), T: Array.from({ length: N + 1 }, (_, j) => c.getTangentAt(j / N)) }; });
  const mat = new T.MeshBasicMaterial({ color: lin(o.col || CI), toneMapped: false }), im = new T.InstancedMesh(DART, mat, it.length); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); parent.add(im);
  const K = { im, P, it, i: 0, on: true, off: P.map(() => 0), size, o, mat }; CURS.push(K); return K;
}
function stepCur(K, dt) {
  K.im.visible = K.on; if (!K.on) return; const val = k => Array.isArray(K.i) ? K.i[k] || 0 : K.i;
  K.P.forEach((p, k) => { K.off[k] = ((K.off[k] + dt * clamp(val(k), -1.6, 1.6) * (K.o.sp || 1.1) / (p.L / p.n)) % 1 + 1) % 1; });
  K.it.forEach(([k, j], q) => {
    const p = K.P[k], v = val(k), a = Math.abs(v), u = ((j + K.off[k]) / p.n) % 1, x = u * p.N, m = Math.min(p.N - 1, x | 0); kO.position.lerpVectors(p.P[m], p.P[m + 1], x - m); kT.copy(p.T[m]).lerp(p.T[m + 1], x - m).normalize(); if (v < 0) kT.negate();
    kO.quaternion.setFromUnitVectors(kZ, kT); const e = K.o.closed ? 1 : Math.min(1, u * p.L / 0.12, (1 - u) * p.L / 0.12); kO.scale.setScalar(Math.max(1e-4, K.size * e * smooth(a, 0.02, 0.22) * (0.7 + 0.3 * Math.min(1.6, a)))); kO.updateMatrix(); K.im.setMatrixAt(q, kO.matrix);
  }); K.im.instanceMatrix.needsUpdate = true;
}
const line3 = (a, b) => new T.LineCurve3(V(...a), V(...b));
function wire(parent, pts, r, mat, rad) { return hose(parent, pts, r || 0.05, mat || MATS.wireK, rad || 0.25).userData.curve; }

/* ---------- Geräte ---------- */
const GLOW = (function () { const c = canvasTex(128, 128), g = c.g.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,205,110,.6)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 128, 128); return c.t; })();
function lamp(parent, pos, s) {                                                // Glühlampe; Anschlüsse bei (0, ±0.62)·s
  const g = group(parent, pos); g.scale.setScalar(s || 1); const B0 = group(g, [0, 0, 0.12]); add(B0, rev([[0, -0.1], [0.5, -0.1], [0.52, -0.04], [0.5, 0.06], [0, 0.06]], MATS.plastic), null, [Math.PI / 2, 0, 0]); add(B0, rev([[0.36, 0.05], [0.46, 0.05], [0.47, 0.2], [0.43, 0.24], [0.36, 0.1]], MATS.alu), null, [Math.PI / 2, 0, 0]);
  const gl = new T.Mesh(new T.SphereGeometry(0.4, 32, 20), M.glass.clone()); gl.position.z = 0.32; gl.renderOrder = 5; B0.add(gl); const fm = new T.MeshBasicMaterial({ color: 0x553322, toneMapped: false }); const p = []; for (let i = 0; i <= 90; i++) { const u = i / 90; p.push(V(-0.17 + 0.34 * u, 0.035 * Math.sin(u * TAU * 7), 0.36 + 0.035 * Math.cos(u * TAU * 7))); } B0.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 120, 0.011, 6), fm));
  rod(B0, [-0.17, 0, 0], [-0.17, 0, 0.36], 0.012, MATS.bolt); rod(B0, [0.17, 0, 0], [0.17, 0, 0.36], 0.012, MATS.bolt); for (const y of [0.55, -0.55]) add(B0, rev([[0, 0], [0.07, 0], [0.07, 0.1], [0, 0.1]], MATS.brass), [0, y, -0.08], [Math.PI / 2, 0, 0]);
  const sp = new T.Sprite(new T.SpriteMaterial({ map: GLOW, transparent: true, depthWrite: false, blending: T.NormalBlending, toneMapped: false })); sp.position.z = 0.42; sp.renderOrder = 6; B0.add(sp);
  g.lvl = 0; g.set = (v, dt) => { const t = clamp(v, 0, 1.8); g.lvl = dt === undefined ? t : g.lvl + (t - g.lvl) * (1 - Math.exp(-dt / 0.07)); const q = g.lvl; fm.color.setRGB(0.12 + 1.6 * q, 0.06 + 1.15 * q * q, 0.03 + 0.6 * q * q); sp.material.opacity = clamp(q * 0.95, 0, 1); sp.scale.setScalar(0.5 + 1.5 * Math.sqrt(q)); sp.visible = q > 0.01; }; g.set(0); return g;
}
/* Boden: weicher Schatten */
const FLOOR = (function () {
  const c = canvasTex(256, 256), gr = c.g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(12,20,34,.42)'); gr.addColorStop(0.55, 'rgba(12,20,34,.2)'); gr.addColorStop(1, 'rgba(12,20,34,0)'); c.g.fillStyle = gr; c.g.fillRect(0, 0, 256, 256);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; scene.add(m);
  const s = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.16 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.renderOrder = -1; scene.add(s); return { put(x, y, z, w, d) { m.position.set(x, y, z); m.scale.set(w, d, 1); s.position.set(x, y + 0.004, z); }, m, s };
})();
