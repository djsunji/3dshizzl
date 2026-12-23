// Bausteine: Drehkörper, Rohre, Quader, Strompfeile, Spulen, Blechpakete, Aufdrucke (aus elektrik/), Glasrohre und Strömung (aus apu/).
const MATS = {
  copper: mStd('#c8743a', { metalness: 0.75, roughness: 0.3 }), copperD: mStd('#9c4f22', { metalness: 0.7, roughness: 0.36 }), iron: mStd('#8b939c', { metalness: 0.7, roughness: 0.42 }), lam: mStd('#a3abb4', { metalness: 0.75, roughness: 0.36 }),
  cast: mStd('#b4bac0', { metalness: 0.7, roughness: 0.5 }), bolt: mStd('#bfc5cb', { metalness: 0.7, roughness: 0.34 }), shaft: mStd('#d2d7dc', { metalness: 0.78, roughness: 0.26 }), carbon: mStd('#2a2d31', { roughness: 0.75, metalness: 0.15 }),
  plastic: mStd('#23272c', { roughness: 0.6, metalness: 0.05 }), wireR: mStd('#b3262e', { roughness: 0.55, metalness: 0.05 }), wireK: mStd('#2b2f36', { roughness: 0.6, metalness: 0.05 }), mica: mStd('#20242a', { roughness: 0.8 }),
  north: mStd('#d23a3f', { roughness: 0.42, metalness: 0.15 }), south: mStd('#2f63c8', { roughness: 0.42, metalness: 0.15 }), board: mStd('#dfe4ea', { roughness: 0.7, metalness: 0.02 }), table: mStd('#8e98a4', { roughness: 0.62, metalness: 0.1 }),
  alu: mStd('#d5dade', { metalness: 0.8, roughness: 0.32 }), brass: mStd('#d2aa52', { metalness: 0.9, roughness: 0.26 }), ceramic: mStd('#ece8df', { roughness: 0.4, metalness: 0.02 }), cut: new T.MeshStandardMaterial({ color: lin('#c2402c'), roughness: 0.62, metalness: 0.05 }),
};
const PH = ['#e5484d', '#e59a12', '#2f7de0'], CI = '#ff9d00', CF = '#0fa695', CV = '#16a34a';            // Phasen A, B, C; Strom, Feld, Kraft
const PHM = PH.map(c => mStd(c, { roughness: 0.35, metalness: 0.35, emissive: c, emissiveIntensity: 0 }));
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

/* ---------- Spulen und Blechpakete ---------- */
// Wicklung um einen Schenkel (Achse y), Querschnitt a × b mit runden Ecken, n Windungen auf der Höhe h
function coil(a, b, n, h, r, mat, o) {
  o = o || {}; const g = new T.Group(), lay = o.layers || 1, m = 28, sh = k => rshape(a + 2 * r + k * 4.1 * r, b + 2 * r + k * 4.1 * r, r * 3 + 0.08).getSpacedPoints(m);
  for (let k = 0; k < lay; k++) { const s = sh(k), p = []; for (let i = 0; i <= n * m; i++) { const q = s[i % m]; p.push(V(q.x, -h / 2 + r + i / (n * m) * (h - 2 * r), q.y)); } const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0.3), n * m, r, 7, false), mat); t.castShadow = t.receiveShadow = true; g.add(t); g.ends = [p[0], p[p.length - 1]]; } return g;
}
// Blechring mit Nuten innen (Achse z). cut: [a0, a1] in Grad fehlt
function ringShape(ri, ro, slots, depth, cut) {
  const s = new T.Shape(), w = TAU / slots, a0 = cut ? cut[1] * DEG : 0, a1 = cut ? cut[0] * DEG + (cut[0] < cut[1] ? TAU : 0) : TAU, P = [], c = (r, a) => [r * Math.cos(a), r * Math.sin(a)], Q = [];
  const N = Math.round((a1 - a0) / w); for (let k = 0; k < N; k++) { const a = a0 + (k + 0.5) * w, d = w * 0.27; for (const [r, x] of [[ri, a0 + k * w], [ri, a - d * 0.5], [ri + 0.03, a - d], [ri + depth, a - d], [ri + depth, a + d], [ri + 0.03, a + d], [ri, a + d * 0.5]]) Q.push(c(r, x)); } if (cut) Q.push(c(ri, a1));
  const o = []; for (let k = 0; k <= 96; k++) o.push(c(ro, a0 + (a1 - a0) * k / 96)); if (cut) { o.concat(Q.reverse()).forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); } else { o.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); const h = new T.Path(); Q.forEach((p, i) => i ? h.lineTo(...p) : h.moveTo(...p)); s.holes.push(h); } return s;
}
function laminate(parent, shape, L, n, mat) {                                   // Stapel dünner Bleche, Achse z, Mitte 0
  const d = L / n, g = new T.ExtrudeGeometry(shape, { depth: d * 0.86, bevelEnabled: false, curveSegments: 40 }), im = new T.InstancedMesh(g, mat || MATS.lam, n), m = new T.Matrix4(); for (let k = 0; k < n; k++) { m.makeTranslation(0, 0, -L / 2 + (k + 0.1) * d); im.setMatrixAt(k, m); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im;
}
// Drehstromwicklung: 36 Nuten, 4 Pole, Spulenweite 9. Achse z. clip: Schnittebenen
const BELT = [[0, 1], [2, -1], [1, 1], [0, -1], [2, 1], [1, -1]];
function threePhase(parent, r, L, clip) {
  const mats = PHM.map(m => { const c = m.clone(); if (clip) { c.clippingPlanes = clip; c.clipIntersection = true; } c.side = T.DoubleSide; return c; }), w = TAU / 36;
  for (let k = 0; k < 36; k++) {
    const b = BELT[Math.floor(k / 3) % 6], a = (k + 0.5) * w, e = a + 9 * w, r1 = r + 0.09, r2 = r + 0.24, h = L / 2, p = [], q = (R0, x, z) => p.push(V(R0 * Math.cos(x), R0 * Math.sin(x), z));
    for (let i = 0; i <= 3; i++) q(r1, a, -h - 0.05 + (2 * h + 0.1) * i / 3); for (let i = 1; i < 10; i++) { const u = i / 10; q(lerp(r1, r2, smooth(u, 0.35, 0.65)) + 0.1 * Math.sin(u * Math.PI), a + (e - a) * u, h + 0.05 + 0.34 * Math.sin(u * Math.PI)); }
    for (let i = 0; i <= 3; i++) q(r2, e, h + 0.05 - (2 * h + 0.1) * i / 3); for (let i = 1; i < 10; i++) { const u = i / 10; q(lerp(r2, r1, smooth(u, 0.35, 0.65)) + 0.1 * Math.sin(u * Math.PI), e + (a - e) * u, -h - 0.05 - 0.34 * Math.sin(u * Math.PI)); }
    const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, true, 'catmullrom', 0.35), 84, 0.052, 7, true), mats[b[0]]); t.castShadow = true; parent.add(t);
  } return mats;
}

/* Boden: weicher Schatten */
const FLOOR = (function () {
  const c = canvasTex(256, 256), gr = c.g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(12,20,34,.42)'); gr.addColorStop(0.55, 'rgba(12,20,34,.2)'); gr.addColorStop(1, 'rgba(12,20,34,0)'); c.g.fillStyle = gr; c.g.fillRect(0, 0, 256, 256);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; scene.add(m);
  const s = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.16 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.renderOrder = -1; scene.add(s); return { put(x, y, z, w, d) { m.position.set(x, y, z); m.scale.set(w, d, 1); s.position.set(x, y + 0.004, z); }, m, s };
})();

const glassP = (c, o) => new T.MeshPhysicalMaterial({ color: lin(c || '#dbe7f2'), roughness: 0.08, transparent: true, opacity: o === undefined ? 0.16 : o, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.5, clearcoat: 1 });
const tint = (m, c, a) => { if (m.userData.tk === c + '|' + a) return; m.userData.tk = c + '|' + a; m.material.color.set(c).convertSRGBToLinear(); m.material.opacity = a; };
const DUCTS = [];
function duct(parent, pts, r, tint, o) {                                      // durchsichtiges Rohr mit Schellen an den Enden
  o = o || {}; const c = pts.getPointAt ? pts : way(pts, o.rad || r * 2.4), n = Math.min(260, Math.max(20, Math.round(c.getLength() / (r * 0.35)))), g = new T.TubeGeometry(c, n, r, 28, false);
  const glass = new T.MeshPhysicalMaterial({ color: lin(tint), roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6, clearcoat: 1 }), solid = o.solid || MATS.alu, m = new T.Mesh(g, glass); m.renderOrder = 3; parent.add(m);
  for (const u of o.bands === false ? [] : (o.bands || [0.004, 0.996])) { const p = c.getPointAt(u), t = c.getTangentAt(u), b = rev([[r * 0.99, -0.07], [r * 1.16, -0.07], [r * 1.16, 0.07], [r * 0.99, 0.07]], MATS.bolt, { seg: 32 }); b.position.copy(p); b.quaternion.setFromUnitVectors(V(0, 1, 0), t); b.scale.y = Math.min(1, r * 2.6); parent.add(b); }
  DUCTS.push({ m, glass, solid }); m.userData.curve = c; return m;
}
function helix(r, L, turns, wire, mat) { const p = []; for (let i = 0; i <= turns * 18; i++) { const a = i / 18 * TAU; p.push(V(r * Math.cos(a), i / (turns * 18) * L, r * Math.sin(a))); } const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), turns * 22, wire, 8, false), mat || MATS.bolt); shadow(m); return m; }
/* ---------- Strömung: kleine Pfeilspitzen auf einem Weg ---------- */
const FLOWS = [];
const PFEIL = (function () { const g = new T.ConeGeometry(0.5, 1.6, 7, 1); g.rotateX(Math.PI / 2); return g; })();     // Spitze nach +z
// o: { n, size, stops: [[u, '#farbe'], …], v (Wege je Sekunde bei Stärke 1), lanes, rad: Streuung quer }
function flow(parent, curves, o) {
  curves = Array.isArray(curves) ? curves : [curves]; const n = o.n || 40, N = 90, mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: o.a || 0.95 }), im = new T.InstancedMesh(PFEIL, mat, n), rnd = rng(o.seed || 77), it = [];
  const S0 = curves.map(c => { const fr = c.computeFrenetFrames(N, false), P = c.getSpacedPoints(N); return { P, T: fr.tangents, A: fr.normals, B: fr.binormals, L: c.getLength() }; });
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * (o.rad || 0); it.push({ c: i % curves.length, u: (Math.floor(i / curves.length) + 0.6 * rnd()) / Math.ceil(n / curves.length), x: Math.cos(a) * q, y: Math.sin(a) * q, k: 0.8 + 0.4 * rnd() }); }
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.frustumCulled = false; im.renderOrder = 4; parent.add(im);
  const F = { im, it, S0, N, o, v: 1, on: true, size: o.size || 0.07, st: [], set(stops) { const k = JSON.stringify(stops); if (F.k === k) return; F.k = k; F.st = stops.map(s => [s[0], lin(s[1])]); } }; F.set(o.stops || [[0, o.col || '#ffffff']]); F.upd = dt => stepFlow(F, dt); FLOWS.push(F); return F;
}
const fO = new T.Object3D(), fC = new T.Color(), fZ = V(0, 0, 1), fT = V();
function stepFlow(F, dt) {
  const vis = F.on && F.v > 0.001; F.im.visible = vis; if (!vis) return; const st = F.st;
  const lim = F.dens === undefined ? 1e9 : F.dens * F.it.length; F.it.forEach((p, i) => {
    const s = F.S0[p.c]; p.u = (p.u + dt * F.v * (F.o.v || 1) * p.k / Math.max(0.3, s.L)) % 1; const x = p.u * F.N, j = Math.min(F.N - 1, x | 0), w = x - j;
    fO.position.lerpVectors(s.P[j], s.P[j + 1], w).addScaledVector(s.A[j], p.x).addScaledVector(s.B[j], p.y); fT.copy(s.T[j]).lerp(s.T[j + 1], w).normalize(); fO.quaternion.setFromUnitVectors(fZ, fT);
    const e = Math.min(1, p.u * 14, (1 - p.u) * 14); fO.scale.setScalar(i * 0.6180339 % 1 * F.it.length < lim ? F.size * (0.25 + 0.75 * e) : 0.0001); fO.updateMatrix(); F.im.setMatrixAt(i, fO.matrix);
    let q = 0; while (q < st.length - 1 && p.u > st[q + 1][0]) q++; const a = st[q], b = st[Math.min(q + 1, st.length - 1)]; fC.copy(a[1]).lerp(b[1], b[0] > a[0] ? clamp((p.u - a[0]) / (b[0] - a[0]), 0, 1) : 0); F.im.setColorAt(i, fC);
  });
  F.im.instanceMatrix.needsUpdate = true; F.im.instanceColor.needsUpdate = true;
}
/* Tafel im Bild mit gross geschriebenem Wert */
function board(parent, p, w, h, rot) { const c = canvasTex(512, Math.round(512 * h / w)), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, toneMapped: false, transparent: true })); m.position.set(...p); if (rot) m.rotation.set(...rot); parent.add(m); m.cv = c; m.draw = (key, fn) => { if (m.key === key) return; m.key = key; fn(c.g, c.c.width, c.c.height); c.t.needsUpdate = true; }; return m; }
/* Lichthof für Lampen */
const HALO = (function () { const c = canvasTex(128, 128), g = c.g.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 128, 128); return c.t; })();
