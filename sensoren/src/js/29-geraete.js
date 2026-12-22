// Geräte: Rundanzeige, gezeichnete Tafel, Zahnräder, Teilchen, Messkammer.
function cy(parent, r, h, mat, pos, ax, r2, seg) {                              // Zylinder, ax: 'x' | 'y' | 'z'
  const g = new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, seg || 32); if (ax === 'x') g.rotateZ(-Math.PI / 2); else if (ax === 'z') g.rotateX(Math.PI / 2);
  const m = new T.Mesh(g, mat); shadow(m); if (pos) m.position.set(...pos); parent.add(m); return m;
}
const BZ = mStd('#1a1d22', { roughness: 0.55, metalness: 0.3 }), NEED = new T.MeshBasicMaterial({ color: lin('#ffffff'), toneMapped: false }), HUB = mStd('#30353c', { roughness: 0.5 });
const FACE = '#12161c', AR = { g: '#2fc26a', a: '#f4b52a', r: '#ff4a55', b: '#4aa8ff' };
/* Rundanzeige, Blick nach +z, Halbmesser 1. o: title, unit, min, max, step, sub, arcs [[von, bis, Farbe]], lines [[Wert, Farbe]], dec, a0, a1 */
function dial(parent, pos, s, o) {
  const g = group(parent, pos); g.scale.setScalar(s); const a0 = o.a0 === undefined ? 225 : o.a0, a1 = o.a1 === undefined ? -45 : o.a1, an = v => (a0 + (a1 - a0) * (v - o.min) / (o.max - o.min)) * DEG;
  const c = canvasTex(512, 512), x = c.g, M0 = 256; x.fillStyle = FACE; x.fillRect(0, 0, 512, 512); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [p, q, col] of o.arcs || []) { x.strokeStyle = AR[col]; x.lineWidth = 17; x.beginPath(); x.arc(M0, M0, 229, -an(p), -an(q)); x.stroke(); }
  x.strokeStyle = x.fillStyle = '#f2f5f9'; const sub = o.sub || 5, n = Math.round((o.max - o.min) / o.step * sub);
  for (let i = 0; i <= n; i++) { const v = o.min + i * o.step / sub, a = an(v), big = i % sub === 0, r = big ? 190 : 205; x.lineWidth = big ? 7 : 3; x.beginPath(); x.moveTo(M0 + 220 * Math.cos(a), M0 - 220 * Math.sin(a)); x.lineTo(M0 + r * Math.cos(a), M0 - r * Math.sin(a)); x.stroke(); if (big && !(o.skip && (i / sub) % o.skip)) { x.font = `700 ${o.fs || 42}px ${FONT}`; x.fillText(o.dec ? v.toFixed(o.dec) : String(Math.round(v)).replace('-', '−'), M0 + 150 * Math.cos(a), M0 - 150 * Math.sin(a)); } }
  for (const [v, col] of o.lines || []) { const a = an(v); x.strokeStyle = AR[col]; x.lineWidth = 11; x.beginPath(); x.moveTo(M0 + 240 * Math.cos(a), M0 - 240 * Math.sin(a)); x.lineTo(M0 + 186 * Math.cos(a), M0 - 186 * Math.sin(a)); x.stroke(); }
  x.fillStyle = '#f2f5f9'; x.font = `800 44px ${FONT}`; { let f = 40; const lim = o.title.length > 5 ? 190 : 210; const w = x.measureText(o.title).width * 40 / 44; if (w > lim) f *= lim / w; x.font = `800 ${f}px ${FONT}`; } x.fillText(o.title, M0, 326); x.font = `600 26px ${FONT}`; x.fillStyle = '#aeb9c8'; x.fillText(o.unit || '', M0, 404); c.t.needsUpdate = true;
  add(g, rev([[0, -0.5], [0.92, -0.5], [0.98, -0.44], [1.1, -0.04], [1.12, 0.06], [1.06, 0.12], [1.0, 0.1], [0.98, 0], [0, 0]], BZ, { seg: 64 }), null, [Math.PI / 2, 0, 0]); mesh(new T.CircleGeometry(0.99, 64), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 0, 0.012]);
  const n0 = group(g, [0, 0, 0.05]), sh = new T.Shape(); [[-0.18, -0.03], [0.62, -0.03], [0.8, 0], [0.62, 0.03], [-0.18, 0.03]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); mesh(new T.ShapeGeometry(sh), NEED, n0); cy(g, 0.085, 0.05, HUB, [0, 0, 0.06], 'z', undefined, 24);
  g.v = o.min; g.set = (v, dt, tau) => { const lo = o.min - (o.max - o.min) * 0.05, hi = o.max + (o.max - o.min) * 0.06, t = clamp(v, lo, hi); g.v = !dt ? t : g.v + (t - g.v) * (1 - Math.exp(-dt / (tau || 0.18))); n0.rotation.z = an(g.v); }; g.set(o.min); g.o = o; return g;
}
/* Tafel mit gezeichnetem Inhalt. draw(g, W, H) nur, wenn sich key ändert */
function board(parent, pos, w, h, rot) {
  const g = group(parent, pos); if (rot) g.rotation.set(...rot); const k = 512 / Math.max(w, h) * 1.6, c = canvasTex(Math.round(w * k), Math.round(h * k)); rbox(g, w + 0.18, h + 0.18, 0.14, BZ, [0, 0, -0.08], null, 0.1, 0.03); mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 0, 0.012]);
  g.k = k; g.draw = (key, f) => { if (g._k === key) return; g._k = key; const x = c.g; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0d1420'; x.fillRect(0, 0, c.c.width, c.c.height); x.setTransform(k, 0, 0, k, 0, 0); x.lineJoin = x.lineCap = 'round'; f(x, w, h); c.t.needsUpdate = true; }; return g;
}
const tx = (x, s, px, py, size, col, al, wt) => { x.font = `${wt || 700} ${size}px ${FONT}`; x.fillStyle = col || '#eaf1fb'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, px, py); };
const ln = (x, p, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); };
/* Zahnrad (Achse z). r: Teilkreis, n: Zähne, d: Zahnhöhe; arc: Bogen für ein Segment */
function gearShape(r, n, d, hole, a0, len) {
  const s = new T.Shape(), full = len === undefined, L = full ? TAU : len, A = a0 || 0, w = L / n, P = []; for (let i = 0; i < n; i++) { const a = A + i * w; for (const [u, k] of [[0.04, -0.5], [0.3, 0.5], [0.62, 0.5], [0.88, -0.5]]) P.push([(r + k * d) * Math.cos(a + u * w), (r + k * d) * Math.sin(a + u * w)]); }
  if (!full) P.push([0.16 * Math.cos(A + L + 0.5), 0.16 * Math.sin(A + L + 0.5)], [0.16 * Math.cos(A + L / 2 + Math.PI), 0.16 * Math.sin(A + L / 2 + Math.PI)], [0.16 * Math.cos(A - 0.5), 0.16 * Math.sin(A - 0.5)]); P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); if (hole) { const h = new T.Path(); h.absarc(0, 0, hole, 0, TAU, true); s.holes.push(h); } return s;
}
function gear(parent, sh, t, mat, pos) { const b = Math.min(0.02, t * 0.15), g = new T.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: true, bevelSize: b * 0.5, bevelThickness: b, bevelSegments: 1, curveSegments: 40 }); g.translate(0, 0, -(t - 2 * b) / 2); const m = new T.Mesh(g, mat); shadow(m); if (pos) m.position.set(...pos); parent.add(m); return m; }
/* Zitternde Teilchen in einem Zylinder (Achse y) zwischen r0 und r1: so dicht wie der Druck */
const rnd = (function (s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(4711), O3 = new T.Object3D();
function gas(parent, n, r0, r1, h, col, size) {
  const im = new T.InstancedMesh(new T.IcosahedronGeometry(size || 0.026, 1), new T.MeshBasicMaterial({ color: lin(col), toneMapped: false }), n), P = Array.from({ length: n }, () => ({ a: rnd() * TAU, r: Math.sqrt(lerp(r0 * r0, r1 * r1, rnd())), y: (rnd() - 0.5) * h, p: rnd() * TAU, q: 0.7 + rnd() * 0.8 })); im.frustumCulled = false; parent.add(im); let t = 0;
  const G = { im, set(k, dt, sy) { im.count = clamp(Math.round(n * k), 0, n); t += dt || 0; for (let i = 0; i < im.count; i++) { const p = P[i], w = t * 3.2 * p.q + p.p; O3.position.set((p.r + 0.03 * Math.sin(w)) * Math.cos(p.a + 0.05 * Math.cos(w * 1.3)), (p.y + 0.035 * Math.sin(w * 1.7 + 1)) * (sy || 1), (p.r + 0.03 * Math.sin(w)) * Math.sin(p.a + 0.05 * Math.cos(w * 1.3))); O3.scale.setScalar(1); O3.rotation.set(0, 0, 0); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); } im.instanceMatrix.needsUpdate = true; } }; G.set(1, 0); return G;
}
const ramp = (function () { const k = ['#1f5fe0', '#2bb5dc', '#ffd23d', '#ff3b2e'].map(c => new T.Color(c)), o = new T.Color(); return (u, out) => { u = clamp(u, 0, 1) * 3; const i = Math.min(2, Math.floor(u)); return (out || o).copy(k[i]).lerp(k[i + 1], u - i); }; })();   // Temperaturfarbe 0 … 1
const glassM = () => { const m = M.glass.clone(); m.opacity = 0.14; m.envMapIntensity = 1.4; return m; };
const BOARDS = [];
