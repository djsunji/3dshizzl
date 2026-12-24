// Rotoren mit gepfeilten Blättern, die sich um ihre eigene Achse verstellen lassen. Achse x, vorn liegt −x, s = Drehsinn (+1: von oben nach +z).
const BLADEM = new T.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.1, roughness: 0.36, side: T.DoubleSide, clearcoat: 0.5, clearcoatRoughness: 0.3 });
const CF = '#1d6fe0', CR = '#ee7a12', CV = '#1fa58a';                           // vorderer Rotor blau, hinterer orange, stehende Schaufeln grün: überall gleich
/* Ein Blatt entlang y. o: r0, r1, ch [[u, Sehne/m]], b75 Blattwinkel bei 75 % in Grad, sw Pfeilung an der Spitze in Grad, s, tc [[u, Dicke/Sehne]], cam */
function bladeGeo(o) {
  const nr = o.nr || 34, nc = 14, s = o.s || 1, L = o.r1 - o.r0, k75 = 0.75 * o.r1 * Math.tan(o.b75 * DEG), pos = [], col = [], au = [], idx = [], st = []; let acc = 0, mean = 0;
  const sweepAt = u => (o.sw || 0) * smooth(u, 0.18, 0.86) - (o.sw || 0) * 0.28 * smooth(u, 0.0, 0.16) * (1 - smooth(u, 0.2, 0.46));
  for (let i = 0; i <= nr; i++) { const u = 1 - Math.pow(1 - i / nr, 1.35), r = o.r0 + L * u; if (i) acc += Math.tan(sweepAt((u + st[i - 1].u) / 2) * DEG) * (r - st[i - 1].r); st.push({ u, r, off: acc }); mean += acc / (nr + 1); }
  const cD = lin(o.col || '#2a3038'), cE = lin(o.edge || '#8d97a3'), cT = lin(o.tip || '#f2c21a');
  for (const side of [1, -1]) for (const q of st) {
    const b = o.flat ? o.b75 * DEG : Math.atan(k75 / q.r), c = tab(o.ch, q.u) * (q.u > 0.94 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((q.u - 0.94) / 0.0605, 2))) * 0.94 + 0.06 : 1), tc = tab(o.tc || [[0, 0.16], [0.12, 0.07], [0.5, 0.035], [1, 0.02]], q.u), dx = Math.sin(b), dz = -s * Math.cos(b), nx = -Math.cos(b), nz = -s * Math.sin(b);
    for (let j = 0; j <= nc; j++) { const v = 0.5 - 0.5 * Math.cos(Math.PI * j / nc), a = (v - 0.45) * c + q.off - mean, th = tc * c * (1.4845 * Math.sqrt(v) - 0.63 * v - 1.758 * v * v + 1.4215 * v * v * v - 0.5075 * v * v * v * v), cm = (o.cam === undefined ? 0.03 : o.cam) * c * 4 * v * (1 - v), h = cm + side * th; pos.push(a * dx + h * nx, q.r, a * dz + h * nz); au.push(q.u, v); const w = q.u > (o.tipU || 0.93) ? cT : v < 0.05 && q.u > 0.1 ? cE : cD; col.push(w.r, w.g, w.b); }
  }
  const N = (nr + 1) * (nc + 1); for (let k = 0; k < 2; k++) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const a = k * N + i * (nc + 1) + j, b = a + nc + 1; if ((k ? 1 : -1) * s > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('au', new T.Float32BufferAttribute(au, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* Ganzer Rotor. turnTo(d): alle Blätter um d Grad gegenüber dem Reiseflug verstellt; skip: Blatt i fehlt */
function rotor(parent, o) {
  const g = group(parent, [o.x || 0, 0, 0]), im = new T.InstancedMesh(bladeGeo(o), o.mat || BLADEM, o.n), s = o.s || 1, a = new T.Matrix4(), b = new T.Matrix4(); im.frustumCulled = false; im.castShadow = true; g.add(im); let last = null, skip = -1;
  const U = { g, im, o, s, d: 0, turnTo(d) { U.d = d; const k = d + '_' + skip; if (last === k) return; last = k; b.makeRotationY(-s * d * DEG); for (let i = 0; i < o.n; i++) { a.makeRotationX(i / o.n * TAU); a.multiply(b); if (i === skip) a.scale(V(0.0001, 0.0001, 0.0001)); im.setMatrixAt(i, a); } im.instanceMatrix.needsUpdate = true; }, skip(i) { skip = i; U.turnTo(U.d); }, spin(w) { g.rotation.x = (g.rotation.x + s * w) % TAU; } };
  // Blattfüsse: runde Teller im Ring
  if (o.ring) { const r = o.r0, w = o.ring; turn(g, [[r - 0.03, -w], [r + 0.012, -w + 0.01], [r + 0.012, w - 0.01], [r - 0.03, w]], mStd(o.ringC || CF, { metalness: 0.35, roughness: 0.35 }), { seg: 72 }); const c = new T.CylinderGeometry(w * 0.8, w * 0.8, 0.03, 24), q = new T.InstancedMesh(c, M.steel, o.n), m = new T.Matrix4(), t = new T.Matrix4().makeTranslation(0, r + 0.012, 0); for (let i = 0; i < o.n; i++) q.setMatrixAt(i, m.makeRotationX(i / o.n * TAU).multiply(t)); g.add(q); }
  U.turnTo(0); return U;
}
/* Blattformen der drei Triebwerke, Sehne in Metern */
const CHORD = (D, k) => [[0, 0.085], [0.12, 0.115], [0.35, 0.145], [0.6, 0.15], [0.8, 0.128], [0.93, 0.09], [1, 0.05]].map(p => [p[0], p[1] * D * k]);
const SHAPE = {
  rise: { D: 4.0, r0: 0.6, n: 12, k: 0.88, b75: 57, sw: 42, col: '#23282f', edge: '#a9b3be', tip: '#e9eef3' },
  ge36: { D: 3.56, r0: 0.757, n: 8, k: 1.0, b75: 58, sw: 46, col: '#1c2026', edge: '#8f979f', tip: '#e8a63a' },
  d27: { D: 4.5, r0: 0.585, n: 8, k: 0.98, b75: 57, sw: 40, col: '#5c6168', edge: '#7d5a45', tip: '#f2c21a' },
};
const PIT = { cruise: { n: 'Cruise', d: 0, v: 0 }, to: { n: 'Take-off', d: -18, v: -5 }, feather: { n: 'Feathered', d: 31, v: 6 }, rev: { n: 'Reverse', d: -72, v: 0 } };
const mkRotor = (p, k, o) => { const q = SHAPE[k], D = o.D || q.D; return rotor(p, Object.assign({ r0: q.r0, r1: D / 2, n: q.n, ch: CHORD(D, q.k * (o.kc || 1)), b75: q.b75, sw: q.sw, s: 1, col: q.col, edge: q.edge, tip: q.tip }, o)); };
/* Stehende Leitschaufeln hinter einem Rotor: fast in Flugrichtung, verstellbar */
const mkVanes = (p, o) => rotor(p, Object.assign({ n: 10, r0: 0.80, r1: 1.72, ch: [[0, 0.40], [0.5, 0.36], [0.9, 0.27], [1, 0.16]], b75: 86, flat: true, sw: 14, s: -1, col: '#5d6b78', edge: '#c3ccd5', tip: '#5d6b78', cam: 0.05, tc: [[0, 0.09], [1, 0.05]], nr: 20 }, o));
