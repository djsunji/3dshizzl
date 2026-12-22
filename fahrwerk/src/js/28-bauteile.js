// Bauteile: Drehkörper, Stangen, Schrauben, Strömung mit Pfeilchen (aus turbolader/) und der Schnitt mit Ebenen für geschlossene Körper.
const MATS = {
  bolt: mStd('#bfc5cb', { metalness: 0.7, roughness: 0.34 }), shaft: mStd('#d2d7dc', { metalness: 0.78, roughness: 0.26 }), cut: new T.MeshStandardMaterial({ color: lin('#c2402c'), roughness: 0.62, metalness: 0.05 }),
  leg: mStd('#d9dde1', { metalness: 0.25, roughness: 0.42 }), legD: mStd('#a4adb6', { metalness: 0.6, roughness: 0.4 }), chrome: mStd('#eef1f4', { metalness: 1, roughness: 0.12 }), rim: mStd('#c3c9cf', { metalness: 0.7, roughness: 0.36 }), rimB: mStd('#aab4be', { metalness: 0.7, roughness: 0.38 }),
  tyre: mStd('#1d2024', { roughness: 0.88, metalness: 0 }), seal: mStd('#d6246e', { roughness: 0.6 }), brass: M.brass, hyd: mStd('#8a949e', { metalness: 0.8, roughness: 0.34 }), house: mStd('#7f8a95', { metalness: 0.65, roughness: 0.42 }),
  green: mStd('#1f9d57', { roughness: 0.4, metalness: 0.15 }), yellow: mStd('#e3b51c', { roughness: 0.4, metalness: 0.15 }), hose: mStd('#24282d', { roughness: 0.7 }), pin: mStd('#ff8a1f', { roughness: 0.35, emissive: '#ff8a1f', emissiveIntensity: 0.25 }), white: mStd('#f3f5f7', { roughness: 0.5 }), red: mStd('#d8262e', { roughness: 0.45 }),
};
const CUT2 = MATS.cut.clone(); CUT2.side = T.DoubleSide;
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
function helix(r, L, turns, wire, mat) { const p = []; for (let i = 0; i <= turns * 18; i++) { const a = i / 18 * TAU; p.push(V(r * Math.cos(a), i / (turns * 18) * L, r * Math.sin(a))); } const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), turns * 22, wire, 8, false), mat || MATS.bolt); shadow(m); return m; }
function gear(r, n, w, mat, o) {                                              // Achse z
  o = o || {}; const s = new T.Shape(), m = TAU * r / n / 3.1; for (let i = 0; i < n; i++) for (const [q, d] of [[-0.5, -1.15], [-0.3, -1.15], [-0.13, 0.95], [0.13, 0.95], [0.3, -1.15]]) { const a = (i + q) / n * TAU, k = r + d * m; if (!i && q === -0.5) s.moveTo(k * Math.cos(a), k * Math.sin(a)); else s.lineTo(k * Math.cos(a), k * Math.sin(a)); }
  if (o.holes) for (let i = 0; i < o.holes; i++) { const a = (i + 0.5) / o.holes * TAU, h = new T.Path(); h.absarc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.18, 0, TAU, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: w - 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -w / 2 + 0.02); const G = new T.Group(), M0 = new T.Mesh(g, mat || MATS.shaft); shadow(M0); G.add(M0);
  add(G, rev([[0, -w * 0.8], [r * 0.25, -w * 0.8], [r * 0.25, w * 0.8], [0, w * 0.8]], MATS.steelD || M.steel, { seg: 24 }), null, [Math.PI / 2, 0, 0]); return G;
}
/* ---------- Strömung: kleine Pfeilspitzen auf einem Weg ---------- */
const FLOWS = [];
const DART = (function () { const g = new T.ConeGeometry(0.5, 1.6, 7, 1); g.rotateX(Math.PI / 2); return g; })();     // Spitze nach +z
// o: { n, size, stops: [[u, '#farbe'], …], v (Wege je Sekunde bei Stärke 1), lanes, rad: Streuung quer }
function flow(parent, curves, o) {
  curves = Array.isArray(curves) ? curves : [curves]; const n = o.n || 40, N = 90, mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: o.a || 0.95 }), im = new T.InstancedMesh(DART, mat, n), rnd = rng(o.seed || 77), it = [];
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
    const e = Math.min(1, p.u * 14, (1 - p.u) * 14); fO.scale.setScalar(i * 0.6180339 % 1 * F.it.length < lim && !(fO.position.y < F.lo || fO.position.y > F.hi) ? F.size * (0.25 + 0.75 * e) : 0.0001); fO.updateMatrix(); F.im.setMatrixAt(i, fO.matrix);
    let q = 0; while (q < st.length - 1 && p.u > st[q + 1][0]) q++; const a = st[q], b = st[Math.min(q + 1, st.length - 1)]; fC.copy(a[1]).lerp(b[1], b[0] > a[0] ? clamp((p.u - a[0]) / (b[0] - a[0]), 0, 1) : 0); F.im.setColorAt(i, fC);
  });
  F.im.instanceMatrix.needsUpdate = true; F.im.instanceColor.needsUpdate = true;
}
/* Boden: weicher Schatten */
const FLOOR = (function () {
  const c = canvasTex(256, 256), gr = c.g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(12,20,34,.42)'); gr.addColorStop(0.55, 'rgba(12,20,34,.2)'); gr.addColorStop(1, 'rgba(12,20,34,0)'); c.g.fillStyle = gr; c.g.fillRect(0, 0, 256, 256);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; scene.add(m);
  const s = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.16, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.renderOrder = -1; scene.add(s); return { put(x, y, z, w, d) { m.position.set(x, y, z); m.scale.set(w, d, 1); s.position.set(x, y + 0.004, z); }, m, s };
})();

// Glas wie im Röntgenbild: am Rand hell, in der Mitte fast durchsichtig
function glassMat(c, k, a) {
  return new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uK: { value: k || 0.6 }, uA: { value: a === undefined ? 0.05 : a } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uK, uA; varying vec3 vN; varying vec3 vP; void main(){ vec3 v = normalize(-vP); float f = 1.0 - abs(dot(normalize(vN), v)); float s = pow(max(dot(normalize(vN), normalize(vec3(-0.4, 0.8, 0.5))), 0.0), 18.0); gl_FragColor = vec4(uC + s * 0.35, clamp(uA + uK * pow(f, 2.2) + s * 0.25, 0.0, 1.0)); }' });
}

/* ---------- Schnitt mit Ebenen: geschlossene Körper bekommen eine zweite Haut (Rückseiten) in der Schnittfarbe. Wo der Körper weggeschnitten
   ist, sieht man diese Rückseiten, und das wirkt wie eine glatte Schnittfläche. Geht auch bei drehenden Teilen. ---------- */
function cutSet(planes) { const CS = { planes, on: true, mats: new Map(), caps: new Map(), pairs: [], set(v) { if (CS.on === v) return; CS.on = v; const f = m => { m.clippingPlanes = v ? planes : null; m.needsUpdate = true; }; CS.mats.forEach(f); CS.pairs.forEach(c => { c.visible = v; }); renderer.shadowMap.needsUpdate = true; } }; return CS; }
function clipM(CS, m) { if (!CS.mats.has(m)) { const c = m.clone(); if (m.onBeforeCompile) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; } if (m.userData.u) c.userData.u = m.userData.u; c.clippingPlanes = CS.planes; c.clipIntersection = true; c.clipShadows = true; CS.mats.set(m, c); } return CS.mats.get(m); }
function capM(CS, col, deform) { const k = (typeof col === 'string' ? col : col.uuid) + (deform ? 'd' : ''); if (!CS.caps.has(k)) { const c = typeof col === 'string' ? new T.MeshBasicMaterial({ color: lin(col), side: T.BackSide, polygonOffset: true, polygonOffsetFactor: -0.4, polygonOffsetUnits: -40 }) : col; c.side = T.BackSide; c.clippingPlanes = CS.planes; c.clipIntersection = true; if (deform) deform(c); CS.caps.set(k, c); } return CS.caps.get(k); }
// alle Netze unter o schneiden; col: Schnittfarbe oder eigener Werkstoff
function slice(CS, o, col, deform) { const L = []; o.traverse(m => { if (m.isMesh && !m.userData.cap) L.push(m); }); for (const m of L) { m.material = clipM(CS, m.material); const c = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, capM(CS, col, deform), m.count) : new T.Mesh(m.geometry, capM(CS, col, deform)); if (m.isInstancedMesh) c.instanceMatrix = m.instanceMatrix; c.userData.cap = true; c.visible = CS.on; m.add(c); CS.pairs.push(c); } return o; }
const solid = (parent, prof, mat, o) => add(parent, rev(prof, mat, o));
const zsolid = (parent, prof, mat, o) => add(parent, rev(prof, mat, o), null, [Math.PI / 2, 0, 0]);   // Profil als [r, z]
/* Ringscheibe (Achse z, Mitte z = 0, Dicke 1) mit Nuten: n Nuten am Rand (out) oder an der Bohrung (in) */
function discGeo(ri, ro, n, where, w, dep) {
  const s = new T.Shape(), h = new T.Path(), ring = (P, r, notch, sgn, rev) => { const N = n * 12, pts = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, q = ((i / 12) % 1 + 1) % 1, on = notch && Math.abs(q - 0.5) < w; pts.push([(r + (on ? sgn * dep : 0)) * Math.cos(a), (r + (on ? sgn * dep : 0)) * Math.sin(a)]); } if (rev) pts.reverse(); pts.forEach((p, i) => i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); P.closePath(); };
  ring(s, ro, where === 'out', -1, false); ring(h, ri, where === 'in', 1, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g;
}
/* Ring mit Löchern (Achse z), Dicke d ab z0 */
function plateGeo(ri, ro, holes, d) { const s = new T.Shape(); s.absarc(0, 0, ro, 0, TAU, false); const h = new T.Path(); h.absarc(0, 0, ri, 0, TAU, true); s.holes.push(h); for (const [r, a, q, k] of holes) { const p = new T.Path(); p.absellipse(r * Math.cos(a), r * Math.sin(a), q * (k || 1), q, 0, TAU, true, a); s.holes.push(p); } return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 40 }); }
/* flache Fläche in der Schnittebene x = const: Rechteck von z0 bis z1, y0 bis y1 (Flüssigkeit und Gas) */
function pane(parent, mat, x) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), mat); m.rotation.y = Math.PI / 2; parent.add(m); m.userData.x = x; m.put = (z0, z1, y0, y1) => { m.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(Math.max(1e-3, Math.abs(z1 - z0)), Math.max(1e-3, y1 - y0), 1); m.visible = y1 > y0; }; return m; }
const flat = c => new T.MeshBasicMaterial({ color: lin(c), side: T.DoubleSide });
