// Wald als 3D-Bäume nahe den Bahnen (bis 6 km): Nadelbäume in zwei Stufen, unten im Tal auch runde Laubbäume.
// Dichte aus derselben Landbedeckung wie die Textur (land()); weit weg bleibt der Wald gemalt.
const TREES = (() => {
  const coarse = matchMedia('(pointer: coarse)').matches, MAX = coarse ? 30000 : 110000, R = rnd(77);
  // Nähe zu den Bahnen als grobes Raster (200 m)
  const G = 0.2, nG = Math.ceil(TER.L / G), near = new Uint8Array(nG * nG), RAD = 4.5;
  for (const id of ['y', 'z']) { const p = buildPath(id, {}); for (let i = 0; i < p.X.length; i += 8) {
    const ci = Math.floor((p.X[i] - TER.cx + TER.L / 2) / G), cj = Math.floor((p.Z[i] - TER.cz + TER.L / 2) / G), r = Math.ceil(RAD / G);
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (di * di + dj * dj > r * r) continue; const a = ci + di, b = cj + dj; if (a >= 0 && b >= 0 && a < nG && b < nG) near[b * nG + a] = 1; }
  } }
  const cells = []; for (let k = 0; k < near.length; k++) if (near[k]) cells.push(k);
  const isNear = (x, z) => { const a = Math.floor((x - TER.cx + TER.L / 2) / G), b = Math.floor((z - TER.cz + TER.L / 2) / G); return a >= 0 && b >= 0 && a < nG && b < nG && near[b * nG + a]; };
  const nearVill = (x, z) => VILLAGES.some(v => Math.hypot(x - v.x, z - v.z) < v.s * 0.55);
  const rwyU = (x, z) => (x - THR.x) * dirT(RWY_TRK).x + (z - THR.z) * dirT(RWY_TRK).z, rwyV = (x, z) => (x - THR.x) * dirT(RWY_TRK + 90).x + (z - THR.z) * dirT(RWY_TRK + 90).z;
  const con = [], dec = [];
  for (let tries = 0; tries < MAX * 6 && con.length + dec.length < MAX; tries++) {
    const c = cells[(R() * cells.length) | 0], x = TER.cx - TER.L / 2 + (c % nG + R()) * G, z = TER.cz - TER.L / 2 + (Math.floor(c / nG) + R()) * G;
    const L = land(x, z), f = L.forest * (1 - L.rock) * (1 - L.snow);
    if (R() > f * 1.15 || nearVill(x, z)) continue;
    const u = rwyU(x, z), v = rwyV(x, z); if (u > -1.6 && u < RWY_LEN + 1 && Math.abs(v) < 0.45) continue;
    if (Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.a * 1.25) continue;
    const hgt = (0.02 + R() * 0.016) * (1 - 0.35 * sstep(1.4, 1.9, L.h));
    (L.h < 0.9 && R() < 0.4 ? dec : con).push([x, L.h - 0.003, z, hgt, R()]);
  }
  // Nadelbaum: zwei Kegel (Höhe 1), Laubbaum: grobe Krone mit Stamm (Höhe 1)
  const cg = (() => { const a = new T.ConeGeometry(0.2, 0.62, 6, 1, true); a.translate(0, 0.42, 0); const b = new T.ConeGeometry(0.14, 0.5, 6, 1, true); b.translate(0, 0.75, 0); return mergeGeo([a, b]); })();
  const dg = (() => { const a = new T.DodecahedronGeometry(0.33, 0); a.scale(1, 0.85, 1); a.translate(0, 0.62, 0); const b = new T.CylinderGeometry(0.035, 0.05, 0.35, 5, 1, true); b.translate(0, 0.17, 0); return mergeGeo([a, b]); })();
  const mk = (geo, L, cols) => {
    const m = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.95, envMapIntensity: 0.15, flatShading: true }), L.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), c = new T.Color(), c2 = new T.Color();
    L.forEach((t, i) => { q.setFromAxisAngle(V(0, 1, 0), t[4] * TAU); sc.set(t[3] * (0.85 + 0.3 * t[4]), t[3], t[3] * (0.85 + 0.3 * t[4])); m4.compose(V(t[0], t[1], t[2]), q, sc); m.setMatrixAt(i, m4); c.set(cols[0]).lerp(c2.set(cols[1]), (t[4] * 13.7) % 1); m.setColorAt(i, c); });
    m.raycast = () => {}; ENV.add(m); return m;
  };
  return [mk(cg, con, ['#2c4a2a', '#456a36']), mk(dg, dec, ['#4d7438', '#7a9444'])];
})();
// Geometrien zusammenführen (nur Lage und Normalen)
function mergeGeo(list) {
  const pos = [], nrm = [];
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); pos.push(...g.attributes.position.array); nrm.push(...g.attributes.normal.array); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nrm, 3)); return g;
}
