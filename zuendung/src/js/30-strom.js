// Strom und Blech (aus elektrik/): Strompfeile auf Drähten, Blechpakete, Aufdrucke, Glühen. Dazu der Funke.
const CI = '#ff9d00';
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
const NORTH = mStd('#d23a3f', { roughness: 0.42, metalness: 0.15 }), SOUTH = mStd('#2f63c8', { roughness: 0.42, metalness: 0.15 }), LAM = mStd('#a3abb4', { metalness: 0.75, roughness: 0.36 }), COP = mStd('#c8743a', { metalness: 0.75, roughness: 0.3 }), WIRE = mStd('#2b2f36', { roughness: 0.6, metalness: 0.05 });
const SIDEC = { L: '#ff8f1f', R: '#3fae49' }, LEADM = { L: mStd('#e87f14', { roughness: 0.55, metalness: 0.05 }), R: mStd('#2f9a3c', { roughness: 0.55, metalness: 0.05 }) };   // linker und rechter Magnet
function box(parent, w, h, d, mat, pos, rot) { return rbox(parent, w, h, d, mat, pos, rot, Math.min(w, h) * 0.12, Math.min(w, h, d) * 0.08); }
function text(parent, s, w, h, pos, rot, o) {                                  // Aufdruck
  o = o || {}; const c = canvasTex(Math.round(256 * w / Math.max(w, h)) * 2, Math.round(256 * h / Math.max(w, h)) * 2), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6;
  const put = t => { if (m._t === t) return; m._t = t; const g = c.g, W = c.c.width, H = c.c.height, L = t.split('\n'); g.clearRect(0, 0, W, H); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } g.fillStyle = o.col || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => { let f = H / L.length * (o.fs || 0.72); g.font = `700 ${f}px ${FONT}`; const q = g.measureText(x).width; if (q > W * 0.92) { f *= W * 0.92 / q; g.font = `700 ${f}px ${FONT}`; } g.fillText(x, W / 2, H * (i + 0.53) / L.length); }); c.t.needsUpdate = true; };
  put(s); m.put = put; return add(parent, m, pos, rot);
}
const CURS = [];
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
function wire(parent, pts, r, mat, rad) { return hose(parent, pts, r || 0.05, mat || WIRE, rad || 0.25).userData.curve; }
function laminate(parent, shape, L, n, mat) {                                   // Stapel dünner Bleche, Achse z, Mitte 0
  const d = L / n, g = new T.ExtrudeGeometry(shape, { depth: d * 0.86, bevelEnabled: false, curveSegments: 40 }), im = new T.InstancedMesh(g, mat || LAM, n), m = new T.Matrix4(); for (let k = 0; k < n; k++) { m.makeTranslation(0, 0, -L / 2 + (k + 0.1) * d); im.setMatrixAt(k, m); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im;
}
const GLOW = (function () { const c = canvasTex(128, 128), g = c.g.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,205,110,.6)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 128, 128); return c.t; })();
/* Funke: vier gezackte Bögen, die im Wechsel leuchten, dazu ein heller Punkt */
function arc(parent, a, b, r, o) {
  o = o || {}; a = V(...a); b = V(...b); const g = new T.Group(), rnd = rng(o.seed || 5), mat = new T.MeshBasicMaterial({ color: o.col || 0xe4f1ff, toneMapped: false }), d = b.clone().sub(a), L = d.length(), Z = [];
  for (let k = 0; k < 4; k++) { const p = [a.clone()]; for (let i = 1; i < 6; i++) p.push(a.clone().addScaledVector(d, i / 6).add(V((rnd() - 0.5) * L * 0.34, (rnd() - 0.5) * L * 0.34, (rnd() - 0.5) * L * 0.34))); p.push(b.clone()); const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0.1), 18, r, 5, false), mat); g.add(m); Z.push(m); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: o.glow || 0x9cc4ff, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.position.copy(a).addScaledVector(d, 0.5); s.scale.setScalar(o.size || L * 4); g.add(s); g.visible = false; parent.add(g);
  g.set = v => { g.visible = v > 0.02; if (!g.visible) return; const n = Math.floor(UT.value * 24) % 4; Z.forEach((m, i) => { m.visible = i === n; }); s.material.opacity = clamp(v, 0, 1); }; return g;
}
/* Einfache Flugzeugkerze: Achse y, Elektroden unten bei y = 0. Abgeschirmt, zwei Masseelektroden */
function sparkPlug(parent, pos, rot, s) {
  const g = group(parent, pos); if (rot) g.rotation.set(...rot); g.scale.setScalar(s || 1);
  add(g, rev([[0.2, 0.06], [0.27, 0.06], [0.27, 0.7], [0.2, 0.7]], MATS.bolt, { seg: 24 })); for (let i = 0; i < 7; i++) add(g, rev([[0.26, 0], [0.295, 0.025], [0.26, 0.05]], MATS.bolt, { seg: 24 }), [0, 0.12 + i * 0.08, 0]);
  add(g, rev([[0, 0.7], [0.46, 0.7], [0.46, 1.02], [0.38, 1.06], [0, 1.06]], MATS.shaft, { seg: 6, crease: 5 })); add(g, rev([[0, 1.06], [0.29, 1.06], [0.29, 1.9], [0, 1.9]], MATS.bolt, { seg: 24 })); add(g, rev([[0, 1.7], [0.36, 1.7], [0.36, 2.05], [0.22, 2.12], [0.16, 2.4], [0, 2.4]], MATS.bolt, { seg: 6, crease: 5 }));
  add(g, rev([[0, -0.02], [0.07, -0.02], [0.07, 0.4], [0, 0.4]], MATS.iron, { seg: 16 })); add(g, rev([[0.07, 0.1], [0.12, 0.12], [0.17, 0.5], [0.07, 0.5]], M.white, { seg: 20 })); for (const x of [-1, 1]) rbox(g, 0.07, 0.16, 0.12, MATS.iron, [x * 0.2, 0.0, 0], null, 0.02, 0.01);
  g.arc = arc(g, [0.07, 0.02, 0.03], [0.165, 0.0, 0.03], 0.014, { size: 1.3 }); return g;
}
