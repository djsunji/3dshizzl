// Aufgeschnittene Hydraulikteile: Ölräume (Farbe = Druck), Gehäuse aus Bohrungen, Leitungen, Federn, Manometer, Strömungspfeile, Stickstoff.
const PSTOP = [[0, '#1b6ad6'], [1000, '#7f63d8'], [2000, '#d0508f'], [2900, '#d92a20'], [3800, '#ff1a08']].map(([p, c]) => [p, lin(c)]);
function pCol(p, out) { out = out || new T.Color(); let i = 0; while (i < PSTOP.length - 2 && p > PSTOP[i + 1][0]) i++; const a = PSTOP[i], b = PSTOP[i + 1]; return out.copy(a[1]).lerp(b[1], clamp((p - a[0]) / (b[0] - a[0]), 0, 1)); }
/* Knoten: alle Ölräume mit gleichem Druck teilen sich einen Werkstoff */
function node(p) {
  const m = new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.9 }), N = { m, p: p || 0, to: p || 0, set(v) { N.to = v; }, now(v) { N.to = N.p = v; paint(); }, upd(dt) { if (Math.abs(N.to - N.p) < 1) { if (N.p !== N.to) { N.p = N.to; paint(); } return; } N.p += (N.to - N.p) * (1 - Math.exp(-dt / 0.16)); paint(); } };
  const paint = () => { pCol(N.p, m.color); m.emissive.copy(m.color).multiplyScalar(0.12); }; paint(); oilLook(m); NODES.push(N); return N;
}
const NODES = [];
// halber Zylinder (hinter der Schnittebene) mit Schnittfläche, Achse y, Radius und Länge 1
const HALF = (function () { const c = new T.CylinderGeometry(1, 1, 1, 26, 1, false, Math.PI / 2, Math.PI), q = new T.PlaneGeometry(2, 1), pos = [], nor = [], idx = []; for (const g of [c, q]) { const b = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (const i of g.index.array) idx.push(i + b); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setIndex(idx); const nc = c.attributes.position.count, u = new Float32Array(pos.length / 3 * 2); for (let i = nc; i < pos.length / 3; i++) { u[i * 2] = pos[i * 3]; u[i * 2 + 1] = 1; } G.setAttribute('aU', new T.BufferAttribute(u, 2)); return G; })();
/* Ölraum von a nach b (in der Ebene), span() verschiebt die Enden */
function seg(parent, a, b, r, nd, z) {
  const m = new T.Mesh(HALF, nd.m || nd); m.receiveShadow = true; parent.add(m);
  m.span = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); m.visible = L > 0.004; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z === undefined ? -0.006 : z); m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; m.scale.set(r * 0.997, Math.max(0.004, L), r * 0.997); }; m.span(a, b); return m;
}
const sCyl = (x, y, z, a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = x - (a[0] + b[0]) / 2, py = y - (a[1] + b[1]) / 2, t = px * ux + py * uy, q = -px * uy + py * ux, d1 = Math.hypot(q, z) - r, d2 = Math.abs(t) - L / 2; return Math.max(d1, d2); };
/* Gehäuse: Quader (und runde Körper) minus Bohrungen, in z = 0 aufgeschnitten. boxes: [x0, y0, x1, y1, halbe Tiefe], cyls und bores: [a, b, r] */
const BLOCKS = {};
function block(parent, key, o) {
  let G = BLOCKS[key];
  if (!G) {
    const B = o.boxes || [], Y = o.cyls || [], H = o.bores || [], rr = o.round === undefined ? 0.12 : o.round, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, 0.2], ext = (x, y, d) => { lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x); lo[1] = Math.min(lo[1], y); hi[1] = Math.max(hi[1], y); lo[2] = Math.min(lo[2], -d); };
    for (const b of B) { ext(b[0], b[1], b[4]); ext(b[2], b[3], b[4]); } for (const c of Y) { const [a, b, r] = c, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = Math.abs(b[1] - a[1]) / L * r, ey = Math.abs(b[0] - a[0]) / L * r; for (const p of [a, b]) { ext(p[0] - ex, p[1] - ey, r); ext(p[0] + ex, p[1] + ey, r); } }
    const f = (x, y, z) => { let d = 1e9; for (const b of B) d = Math.min(d, sBox(x, y, z, [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0], [(b[2] - b[0]) / 2, (b[3] - b[1]) / 2, b[4]], rr)); for (const c of Y) d = Math.min(d, sCyl(x, y, z, c[0], c[1], c[2])); for (const h of H) d = Math.max(d, -sCyl(x, y, z, h[0], h[1], h[2])); return d; };
    const h = o.h || 0.075, m = h * 2.5; G = BLOCKS[key] = cast(f, lo.map((v, i) => i < 2 ? v - m : v - m), [hi[0] + m, hi[1] + m, m], h, o.mat || HOUSE, 2, 0, -1, null, { cap: Math.min(0.03, h * 0.36), sdf: true });
  }
  const c = G.clone(); parent.add(c); { const b = (o.boxes || [])[0]; if (b && b[2] - b[0] > 2 && o.screws !== false) { const z = -b[4] * 0.6; bolts(c, [b[0] + 0.32, b[2] - 0.32].map(x => [x, b[3] + 0.03, z]), [0, 1, 0], 0.13, 0.12, MATS.bolt); } } return c;
}
/* halber Drehkörper in der Schnittebene, Achse von a in Richtung w (Grad, 0 = +x) */
function halfRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ a0: Math.PI / 2, len: Math.PI, seg: 44 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
function fullRev(parent, prof, mat, a, w, o) { const g = rev(prof, mat, Object.assign({ seg: 36 }, o)); g.position.set(a[0], a[1], 0); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); return g; }
/* Leitungsstutzen: aufgeschnittenes Rohr mit Überwurfmutter und Öl darin */
function stub(parent, a, w, L, r, nd) {
  halfRev(parent, [[r, 0], [r + 0.07, 0], [r + 0.07, L], [r, L]], MATS.shaft, a, w); halfRev(parent, [[r + 0.07, 0.02], [r + 0.2, 0.02], [r + 0.2, 0.3], [r + 0.13, 0.36], [r + 0.07, 0.36]], MATS.gold, a, w, { seg: 12 });
  const u = [Math.cos(w * DEG), Math.sin(w * DEG)]; return seg(parent, a, [a[0] + u[0] * L, a[1] + u[1] * L], r, nd);
}
function spring(parent, r, wire, turns, w, mat) { const h = helix(r, 1, turns, wire, mat || MATS.bolt), g = new T.Group(); g.add(h); g.rotation.z = (w || 0) * DEG - Math.PI / 2; parent.add(g); g.set = (a, L) => { g.position.set(a[0], a[1], 0); g.scale.set(1, Math.max(0.05, L), 1); }; return g; }
const FL3 = pts => way(pts.map(p => V(p[0], p[1], p[2] === undefined ? 0.07 : p[2])), 0.22);
function stream(parent, pts, o) { o = o || {}; const c = pts.getPointAt ? pts : FL3(pts), L = c.getLength(); const F = flow(parent, c, Object.assign({ n: Math.max(3, Math.round(L * (o.per || 2.3))), size: 0.12, v: 2.2, rad: 0, even: true, col: '#ffffff', seed: 11 + FLOWS.length }, o)); F.v = 0; return F; }
/* Manometer: Zifferblatt nach vorn */
function gauge(parent, pos, r, max, name, col) {
  const g = group(parent, pos), c = canvasTex(256, 256), x = c.g, A = p => (-225 + 270 * clamp(p / max, 0, 1.03)) * DEG;
  x.fillStyle = '#fbfcfd'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.strokeStyle = '#17202c'; x.fillStyle = '#17202c'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 12; x.strokeStyle = '#2fae5e'; x.beginPath(); x.arc(128, 128, 112, A(2700), A(3100)); x.stroke(); x.strokeStyle = '#d6362c'; x.beginPath(); x.arc(128, 128, 112, A(3300), A(max)); x.stroke(); x.strokeStyle = '#17202c';
  for (let p = 0; p <= max; p += 250) { const a = A(p), big = p % 1000 === 0; x.lineWidth = big ? 6 : 2.5; x.beginPath(); x.moveTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); x.lineTo(128 + Math.cos(a) * (big ? 94 : 104), 128 + Math.sin(a) * (big ? 94 : 104)); x.stroke(); if (big) { x.font = `700 32px ${FONT}`; x.fillText(p / 1000, 128 + Math.cos(a) * 72, 128 + Math.sin(a) * 72); } }
  x.font = `600 16px ${FONT}`; x.fillText('× 1,000 psi', 128, 92); x.font = `700 22px ${FONT}`; x.fillStyle = col || '#17202c'; x.fillText(name || '', 128, 214);
  fullRev(g, [[r * 0.98, -0.2], [r * 1.1, -0.2], [r * 1.1, 0.06], [r * 1.0, 0.06], [r * 1.0, 0], [r * 0.98, 0]], MATS.bolt, [0, 0], 90).rotation.set(Math.PI / 2, 0, 0); const back = mesh(new T.CylinderGeometry(r, r, 0.18, 36), MATS.iron, g, [0, 0, -0.1], [Math.PI / 2, 0, 0]); back.castShadow = true;
  mesh(new T.CircleGeometry(r * 0.99, 44), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 0, 0.002]);
  const s = new T.Shape(); s.moveTo(-0.045 * r, -0.2 * r); s.lineTo(0.045 * r, -0.2 * r); s.lineTo(0.012 * r, 0.82 * r); s.lineTo(-0.012 * r, 0.82 * r); const n = mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: lin('#d6362c'), toneMapped: false, side: T.DoubleSide }), g, [0, 0, 0.02]); mesh(new T.CircleGeometry(0.09 * r, 20), MATS.iron, g, [0, 0, 0.024]);
  g.set = p => { n.rotation.z = -A(p) - Math.PI / 2; }; g.set(0); return g;
}
/* Stickstoff: feste Zahl von Teilchen in einem Raum, der sich ändert. where(u, v, i) → [x, y] */
const N2M = oilLook( new T.MeshStandardMaterial({ color: lin('#a9d9bf'), roughness: 0.6, side: T.DoubleSide })), N2D = new T.MeshBasicMaterial({ color: lin('#0a6b3f'), toneMapped: false });
function gasDots(parent, n, r) {
  const im = new T.InstancedMesh(new T.SphereGeometry(r || 0.045, 8, 6), N2D, n), o = new T.Object3D(), rd = rng(515), P = []; for (let i = 0; i < n; i++) P.push([rd(), rd(), rd() * TAU, 0.6 + rd() * 0.8]); im.frustumCulled = false; parent.add(im);
  return { im, set(where, t) { P.forEach((p, i) => { const u = 0.5 + 0.5 * Math.sin(p[2] + t * p[3] * 2.1 + p[0] * 6), v = 0.5 + 0.5 * Math.sin(p[2] * 2.3 + t * p[3] * 1.7 + p[1] * 6), q = where(0.75 * p[0] + 0.25 * u, 0.75 * p[1] + 0.25 * v, i); o.position.set(q[0], q[1], 0.05); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } };
}
/* Kraftpfeil: Länge nach Kraft */
const FARR = [];
function force(parent, col, r) { const a = arrow(col, r || 0.09); parent.add(a); return a; }
const nut = (parent, p, w, r, h, mat) => fullRev(parent, [[0, 0], [r, 0], [r, h], [0, h]], mat || MATS.bolt, p, w, { seg: 6 });
const oring = (parent, r, x, t, mat) => { const m = mesh(new T.TorusGeometry(r, t, 10, 40), mat || MATS.rubber, parent, [x, 0, 0], [0, Math.PI / 2, 0]); shadow(m); return m; };
