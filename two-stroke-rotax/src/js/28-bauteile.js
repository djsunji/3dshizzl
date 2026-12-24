// Bauteile (aus turbolader/): Drehkörper (auch aufgeschnitten), Rohre, Zahnräder, Federn, Strömung mit Pfeilchen, Schatten am Boden.
const MATS = {
  gold: mStd('#b59248', { metalness: 0.35, roughness: 0.42 }), nickel: mStd('#8f979f', { metalness: 0.85, roughness: 0.42 }), head: mStd('#a9b0b6', { metalness: 0.8, roughness: 0.46 }),
  cast: mStd('#b4bac0', { metalness: 0.7, roughness: 0.5 }), iron: mStd('#4a4f55', { metalness: 0.6, roughness: 0.55 }), rust: mStd('#7c6353', { metalness: 0.65, roughness: 0.5 }), inox: mStd('#a99a8c', { metalness: 0.95, roughness: 0.3 }),
  cut: new T.MeshStandardMaterial({ color: lin('#dba63c'), roughness: 0.62, metalness: 0.05 }), cutB: new T.MeshStandardMaterial({ color: lin('#d98a2b'), roughness: 0.62, metalness: 0.05 }),
  rubber: mStd('#1d2024', { roughness: 0.85, metalness: 0 }), bolt: mStd('#bfc5cb', { metalness: 0.7, roughness: 0.34 }), shaft: mStd('#d2d7dc', { metalness: 0.78, roughness: 0.26 }),
  plastic: mStd('#23272c', { roughness: 0.6, metalness: 0.05 }), pcb: mStd('#1c6b45', { roughness: 0.55, metalness: 0.1 }), lead: mStd('#2b2f36', { roughness: 0.6, metalness: 0.1 }), leadB: mStd('#2a56b8', { roughness: 0.5, metalness: 0.1 }),
  inconel: new T.MeshStandardMaterial({ color: lin('#7b6a5e'), metalness: 0.95, roughness: 0.34, emissive: lin('#ff4a12'), emissiveIntensity: 0, side: T.DoubleSide }),
  wheel: new T.MeshStandardMaterial({ color: lin('#d6dbe0'), metalness: 1, roughness: 0.24, side: T.DoubleSide }),
  comp: mStd('#c6ccd2', { metalness: 0.82, roughness: 0.36 }), turb: new T.MeshStandardMaterial({ color: lin('#7a5b49'), metalness: 0.6, roughness: 0.55, emissive: lin('#ff3d08'), emissiveIntensity: 0 }),
  oilG: new T.MeshPhysicalMaterial({ color: lin('#e0971a'), roughness: 0.12, metalness: 0, transparent: true, opacity: 0.72, depthWrite: false, emissive: lin('#7a4300'), emissiveIntensity: 0.35 }),
  fuel: mStd('#e6c619', { roughness: 0.35, metalness: 0.2 }), rail: mStd('#d8b21c', { metalness: 0.55, roughness: 0.3 }), water: mStd('#2f86d8', { roughness: 0.4, metalness: 0.1 }),
};
const FL = { ex: '#ff5a1f', exLow: '#b9714c', air: '#49b2ff', hot: '#ff8f5c', cool: '#7fd0ff', oil: '#ffb02e', fuel: '#ffd83d', cold: '#3d8cff', warm: '#ff5b4d' };
/* Drehkörper um die eigene y-Achse. prof: [[r, y], …] geschlossen; a0, len: Bogen; bei weniger als 360° bekommen die Schnittflächen die Farbe cut */
function rev(prof, mat, o) {
  o = o || {}; const len = o.len === undefined ? TAU : o.len, a0 = o.a0 || 0, g = new T.Group(), pts = prof.map(p => new T.Vector2(Math.max(0, p[0]), p[1])); if (!o.open) pts.push(pts[0].clone());
  // jede Kante eigene Normalen: Profil in Einzelstrecken mit weichem Übergang nur bei flachen Winkeln
  const P = [], seg = o.seg || 48; let run = [pts[0]]; const crease = Math.cos((o.crease || 32) * DEG);
  for (let i = 1; i < pts.length; i++) { run.push(pts[i]); if (i < pts.length - 1) { const a = pts[i].clone().sub(pts[i - 1]).normalize(), b = pts[i + 1].clone().sub(pts[i]).normalize(); if (a.dot(b) < crease) { P.push(run); run = [pts[i]]; } } } P.push(run);
  let area = 0; for (let i = 0; i < pts.length - 1; i++) area += pts[i].x * pts[i + 1].y - pts[i + 1].x * pts[i].y;
  const pos = [], nor = [], idx = []; for (const r of P) if (r.length > 1) { const L = new T.LatheGeometry(area < 0 ? r.slice().reverse() : r, Math.max(6, Math.round(seg * len / TAU)), a0, len), b = pos.length / 3; pos.push(...L.attributes.position.array); nor.push(...L.attributes.normal.array); for (const i of L.index.array) idx.push(i + b); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx); const m = new T.Mesh(G, mat); g.add(m);
  if (len < TAU - 0.001 && !o.open) for (const [a, side] of [[a0, 1], [a0 + len, -1]]) { const sh = new T.Shape(pts.map(p => p.clone())), sg = new T.ShapeGeometry(sh); if (side < 0) { const ix = sg.index.array, nz = sg.attributes.normal; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } for (let i = 0; i < nz.count; i++) nz.setZ(i, -1); } const c = new T.Mesh(sg, o.cut || CUT2); { const q = sg.attributes.position, mx = Math.max(...pts.map(p => p.x)), u = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) { u[i * 2] = q.getX(i) / mx; u[i * 2 + 1] = 1; } sg.setAttribute('aU', new T.BufferAttribute(u, 2)); if (!o.cut) { const e = new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => V(p.x, p.y, side * 0.004))), EDGE); c.add(e); } } c.rotation.y = a - Math.PI / 2; c.position.y = 0; g.add(c); }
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
const DUCTS = [];
function duct(parent, pts, r, tint, o) {                                      // durchsichtiges Rohr mit Schellen an den Enden
  o = o || {}; const c = pts.getPointAt ? pts : way(pts, o.rad || r * 2.4), n = Math.min(260, Math.max(20, Math.round(c.getLength() / (r * 0.35)))), g = new T.TubeGeometry(c, n, r, 28, false);
  const glass = new T.MeshPhysicalMaterial({ color: lin(tint), roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6, clearcoat: 1 }), solid = o.solid || MATS.inox, m = new T.Mesh(g, glass); m.renderOrder = 3; parent.add(m);
  for (const u of o.bands === false ? [] : (o.bands || [0.004, 0.996])) { const p = c.getPointAt(u), t = c.getTangentAt(u), b = rev([[r * 0.99, -0.07], [r * 1.16, -0.07], [r * 1.16, 0.07], [r * 0.99, 0.07]], MATS.bolt, { seg: 32 }); b.position.copy(p); b.quaternion.setFromUnitVectors(V(0, 1, 0), t); b.scale.y = Math.min(1, r * 2.6); b.traverse(m => { m.castShadow = false; }); parent.add(b); }
  DUCTS.push({ m, glass, solid }); m.userData.curve = c; return m;
}
function seeThrough(on) { DUCTS.forEach(d => { d.m.material = on ? d.glass : d.solid; d.m.castShadow = !on; }); renderer.shadowMap.needsUpdate = true; }
function hose(parent, pts, r, mat, rad) { const c = pts.getPointAt ? pts : way(pts, rad || 0.35), m = new T.Mesh(new T.TubeGeometry(c, Math.min(240, Math.max(20, Math.round(c.getLength() / (r * 1.2)))), r, 10, false), mat); shadow(m); parent.add(m); m.userData.curve = c; return m; }
function helix(r, L, turns, wire, mat) { const p = []; for (let i = 0; i <= turns * 18; i++) { const a = i / 18 * TAU; p.push(V(r * Math.cos(a), i / (turns * 18) * L, r * Math.sin(a))); } const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), turns * 22, wire, 8, false), mat || MATS.bolt); shadow(m); return m; }
function gear(r, n, w, mat, o) {                                              // Achse z
  o = o || {}; const s = new T.Shape(), m = TAU * r / n / 3.1; for (let i = 0; i < n; i++) for (const [q, d] of [[-0.5, -1.15], [-0.3, -1.15], [-0.13, 0.95], [0.13, 0.95], [0.3, -1.15]]) { const a = (i + q) / n * TAU, k = r + d * m; if (!i && q === -0.5) s.moveTo(k * Math.cos(a), k * Math.sin(a)); else s.lineTo(k * Math.cos(a), k * Math.sin(a)); }
  if (o.holes) for (let i = 0; i < o.holes; i++) { const a = (i + 0.5) / o.holes * TAU, h = new T.Path(); h.absarc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.18, 0, TAU, true); s.holes.push(h); }
  const g = new T.ExtrudeGeometry(s, { depth: w - 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -w / 2 + 0.02); const G = new T.Group(), M0 = new T.Mesh(g, mat || MATS.shaft); shadow(M0); G.add(M0);
  add(G, rev([[0, -w * 0.8], [r * 0.25, -w * 0.8], [r * 0.25, w * 0.8], [0, w * 0.8]], MATS.steelD || M.steel, { seg: 24 }), null, [Math.PI / 2, 0, 0]); return G;
}
/* Gussteil aus einer Abstandsfunktion, sauber aufgeschnitten: ax = Achse (0 x, 1 y, 2 z), at = Lage des Schnitts, keep = +1 behält die grössere Seite.
   Der Körper wird an der Ebene genau geteilt, die Schnittfläche kommt aus einem feinen Raster (Marching Squares) */
function cast(f, lo, hi, h, mat, ax, at, keep, cutMat, o) {
  o = o || {}; const G = new T.Group(), L = lo.slice(), H = hi.slice(); if (ax >= 0) { if (keep > 0) L[ax] = at - 2.5 * h; else H[ax] = at + 2.5 * h; }
  const g = netz(f, L, H, h);
  if (ax >= 0) {
    const p = Array.from(g.attributes.position.array), n = Array.from(g.attributes.normal.array), I = g.index.array, out = [], mid = {}, s = i => (p[i * 3 + ax] - at) * keep;
    const cross = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] !== undefined) return mid[k]; const u = s(a) / (s(a) - s(b)), q = p.length / 3; for (let c = 0; c < 3; c++) { p.push(lerp(p[a * 3 + c], p[b * 3 + c], u)); } for (let c = 0; c < 3; c++) n.push(lerp(n[a * 3 + c], n[b * 3 + c], u)); return mid[k] = q; };
    for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]], poly = []; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], sa = s(a) >= 0, sb = s(b) >= 0; if (sa) poly.push(a); if (sa !== sb) poly.push(cross(a, b)); } for (let k = 1; k < poly.length - 1; k++) out.push(poly[0], poly[k], poly[k + 1]); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(out);
    if (o.sdf) { G.add(G.cap = sdfCap(f, lo, hi, o.cap || h * 0.42)); } else {
    // Schnittfläche
    const u = (ax + 1) % 3, w = (ax + 2) % 3, q = o.cap || h * 0.42, nu = Math.ceil((hi[u] - lo[u]) / q), nw = Math.ceil((hi[w] - lo[w]) / q), val = new Float32Array((nu + 1) * (nw + 1)), pt = [0, 0, 0], cp = [], ci = []; pt[ax] = at;
    for (let j = 0; j <= nw; j++) for (let i = 0; i <= nu; i++) { pt[u] = lo[u] + i * q; pt[w] = lo[w] + j * q; val[j * (nu + 1) + i] = f(pt[0], pt[1], pt[2]); }
    const vert = (a, b) => { const e = [0, 0, 0]; e[ax] = at; e[u] = lo[u] + a * q; e[w] = lo[w] + b * q; cp.push(...e); return cp.length / 3 - 1; };
    for (let j = 0; j < nw; j++) { let run = -1; const flush = i => { if (run >= 0) { const a = vert(run, j), b = vert(i, j), c = vert(i, j + 1), d = vert(run, j + 1); ci.push(a, b, c, a, c, d); run = -1; } };
      for (let i = 0; i < nu; i++) { const C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = C.map(c => val[c[1] * (nu + 1) + c[0]]), m = v.filter(x => x < 0).length; if (m === 4) { if (run < 0) run = i; continue; } flush(i); if (!m) continue; const P = []; for (let k = 0; k < 4; k++) { const b = (k + 1) % 4; if (v[k] < 0) P.push(vert(...C[k])); if ((v[k] < 0) !== (v[b] < 0)) { const t = v[k] / (v[k] - v[b]); P.push(vert(lerp(C[k][0], C[b][0], t), lerp(C[k][1], C[b][1], t))); } } for (let k = 1; k < P.length - 1; k++) ci.push(P[0], P[k], P[k + 1]); } flush(nu); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); const nn = new Float32Array(cp.length); for (let i = ax; i < nn.length; i += 3) nn[i] = -keep; cg.setAttribute('normal', new T.BufferAttribute(nn, 3));
    if (keep > 0) for (let i = 0; i < ci.length; i += 3) { const t = ci[i]; ci[i] = ci[i + 1]; ci[i + 1] = t; } cg.setIndex(ci); const cm = new T.Mesh(cg, cutMat || MATS.cut); cm.receiveShadow = true; G.add(cm); G.cap = cm; }
  }
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); G.body = m; return G;
}

/* ---------- Strömung: kleine Pfeilspitzen auf einem Weg ---------- */
const FLOWS = [];
const DART = (function () { const g = new T.LatheGeometry([[0, -0.3], [0.44, -0.72], [0.47, -0.6], [0.24, 0.2], [0, 0.95]].map(p => new T.Vector2(...p)), 12); g.rotateX(Math.PI / 2); return g; })();     // Spitze nach +z
// o: { n, size, stops: [[u, '#farbe'], …], v (Wege je Sekunde bei Stärke 1), lanes, rad: Streuung quer }
const flowLook = m => { m.onBeforeCompile = s => { s.vertexShader = 'varying float vSh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 fn = normalize(mat3(viewMatrix * modelMatrix * instanceMatrix) * normal); vSh = 0.8 + 0.34 * dot(fn, vec3(-0.3, 0.75, 0.59));'); s.fragmentShader = 'varying float vSh;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vSh;'); }; m.customProgramCacheKey = () => 'flow'; return m; };
function flow(parent, curves, o) {
  curves = Array.isArray(curves) ? curves : [curves]; const n = o.n || 40, N = 90, mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: o.a || 0.95 }), im = flowLook(mat) && new T.InstancedMesh(DART, mat, n), rnd = rng(o.seed || 77), it = [];
  const S0 = curves.map(c => { const fr = c.computeFrenetFrames(N, false), P = c.getSpacedPoints(N); return { P, T: fr.tangents, A: fr.normals, B: fr.binormals, L: c.getLength() }; });
  for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * (o.rad || 0); it.push({ c: i % curves.length, u: (Math.floor(i / curves.length) + (o.even ? 0 : 0.6 * rnd())) / Math.ceil(n / curves.length), x: Math.cos(a) * q, y: Math.sin(a) * q, k: o.even ? 1 : 0.8 + 0.4 * rnd() }); }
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
/* Boden: weicher Schatten */
const FLOOR = (function () {
  const c = canvasTex(256, 256), gr = c.g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(12,20,34,.42)'); gr.addColorStop(0.55, 'rgba(12,20,34,.2)'); gr.addColorStop(1, 'rgba(12,20,34,0)'); c.g.fillStyle = gr; c.g.fillRect(0, 0, 256, 256);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; scene.add(m);
  const s = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.3 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.renderOrder = -1; scene.add(s); return { put(x, y, z, w, d) { ROOM.put(x, y - 0.02, z); m.position.set(x, y, z); m.scale.set(w, d, 1); s.position.set(x, y + 0.004, z); }, m, s };
})();
