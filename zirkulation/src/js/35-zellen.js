// Zellen: Lehrbuch als Schleifen (Hadley, Ferrel, polar oder eine einzige), gemessen als Linien der Massenstromfunktion aus ERA5.
// Dazu der Schnitt entlang eines Meridians (Vorhang bis 18 km) mit Wind oder Temperatur und die Tropopause.
const CCOL = { had: '#ff8f3a', fer: '#4fdc8c', pol: '#6cb8ff', one: '#ff8f3a' };
const CELL = flowTubes(4.6, 0.32), HEADS = group(scene), TROP = tubes(2.4), CUR = group(scene); CELL.renderOrder = 12; TROP.renderOrder = 11; scene.add(CELL, TROP); CELL.material.uniforms.uB.value = 0.55;
const hdG = new T.ConeGeometry(1.25, 3.4, 14), hdM = {}; for (const k in CCOL) hdM[k] = new T.MeshBasicMaterial({ color: CCOL[k], transparent: true, depthWrite: false });
const MERS = () => S.view === 'cut' ? [S.lon, S.lon + 180] : S.src === 'real' ? [S.lon, S.lon + 60, S.lon - 60, S.lon + 120, S.lon + 180, S.lon - 120] : [0, 60, 120, 180, 240, 300].map(x => S.lon + x);
// geschlossene Schleife mit runden Ecken in Breite und Höhe, vom Aufsteigen zum Absinken
function loop(c, i) {
  const d = Math.sign(c.dn - c.up), w = Math.abs(c.dn - c.up), a = c.up + d * (w * 0.07 + i * w * 0.13), b = c.dn - d * (w * 0.07 + i * w * 0.13), z0 = 1.6 + i * 2.1, z1 = c.top - 0.9 - i * 2.1, rl = Math.min(w * 0.13, 5), rz = Math.min(2.4, (z1 - z0) / 2.2), P = [];
  const arc = (cx, cy, q) => { for (let k = 0; k <= 5; k++) { const u = (q + k / 5) * Math.PI / 2; P.push([cx + d * rl * Math.cos(u) * -1, cy + rz * Math.sin(u) * 1]); } }, line = (x0, y0, x1, y1, n) => { for (let k = 1; k < n; k++) P.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); };
  line(a, z0 + rz, a, z1 - rz, 6); arc(a + d * rl, z1 - rz, 0); line(a + d * rl, z1, b - d * rl, z1, 18);
  for (let k = 0; k <= 5; k++) { const u = k / 5 * Math.PI / 2; P.push([b - d * rl + d * rl * Math.sin(u), z1 - rz + rz * Math.cos(u)]); }
  line(b, z1 - rz, b, z0 + rz, 6); for (let k = 0; k <= 5; k++) { const u = k / 5 * Math.PI / 2; P.push([b - d * rl + d * rl * Math.cos(u), z0 + rz - rz * Math.sin(u)]); }
  line(b - d * rl, z0, a + d * rl, z0, 18); for (let k = 0; k <= 5; k++) { const u = k / 5 * Math.PI / 2; P.push([a + d * rl - d * rl * Math.sin(u), z0 + rz - rz * Math.cos(u)]); }
  return P;
}
// gemessen: Linien gleichen Massenstroms (1e10 kg/s); die Luft umkreist ein Maximum so, dass sie südlich davon steigt
const PSL = [0.6, 1.5, 3, 5, 8, 12, 16, 20, 24];
function psiLines(t) {
  const F = GC.field('psi', t), W = GC.NL, Z = 46, G = new Float32Array(W * Z), out = []; for (let j = 0; j < Z; j++) { const p = GC.pOf(j * 0.4); for (let i = 0; i < W; i++) G[j * W + i] = GC.sec('psi', -90 + 1.5 * i, p, t); }
  const f = (x, y) => [x * 1.5 - 90, y * 0.4]; for (const s of [1, -1]) for (const l of PSL) for (const c of contours(G, s * l, W, Z, f)) {
    let P = c.map(q => f(q[0], q[1])); if (P.length < 8) continue; const la = P.reduce((a, q) => a + q[0], 0) / P.length, h = P.reduce((a, q) => a + q[1], 0) / P.length; if (la < -61) continue;   // Antarktis: Linien unter dem Eis
    let A = 0; for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; A += P[i][0] * q[1] - q[0] * P[i][1]; } if ((A > 0) === (s > 0)) P = P.reverse();   // Maximum: oben nordwärts
    const kind = Math.abs(la) < 31 ? 'had' : la > 60 ? 'pol' : 'fer'; out.push({ P, closed: c.closed, kind, l, s, la, h }); }
  return out;
}
let cKey = '';
function updCells() {
  const on = S.cells && (S.mode === 'cells' || S.mode === 'winds'); CELL.visible = HEADS.visible = on; TROP.visible = S.trop && S.mode === 'cells';
  const M = MERS(), id = ideal(), key = [on, id, S.spin, S.m.toFixed(1), M.join(), S.trop].join(); if (key === cKey) return; cKey = key;
  if (on) {
    HEADS.clear(); const L = [], head = (p, q, k, s) => { const h = new T.Mesh(hdG, hdM[k]); h.position.copy(q); h.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); h.scale.setScalar(s || 1); h.renderOrder = 13; HEADS.add(h); };
    const C = id ? GC.cells(S.m, S.spin).flatMap(c => (c.top > 9.5 ? [0, 1] : [0]).map(i => ({ P: loop(c, i), kind: c.id, i }))) : psiLines(S.m);
    for (const lo of M) for (const c of C) { const p = c.P.map(q => P3(lo, q[0], q[1])), n = p.length; L.push({ p, c: CCOL[c.kind], a: id ? (c.i ? 0.55 : 0.95) : clamp(0.45 + c.l / 14, 0.5, 1), closed: id || c.closed, al: p.map((_, k) => k / n * (id ? 5 : 4)) });
      if (id ? !c.i : c.l === 0.6 || c.l === 3 || c.l === 12) for (const u of id ? [0.06, 0.3, 0.56, 0.8] : [0.1, 0.6]) { const k = Math.floor(u * n); head(p[k], p[(k + 1) % n], c.kind, id ? 1 : 0.75); } }
    CELL.geometry = tubeGeo(L, CELL.geometry);
  }
  if (S.trop) { const T0 = []; for (const lo of M) { const p = []; for (let a = -90; a <= 90; a += 1) p.push(P3(lo, a, GC.trop(a, S.m))); T0.push({ p, c: '#ffffff', a: 0.95, dash: 60 }); } TROP.geometry = tubeGeo(T0, TROP.geometry); }
}

/* ---------- Vorhang: Schnitt bis 18 km am Meridian S.lon und gegenüber ---------- */
const CW = 720, CH = 144, ZT = 18, curC = canvasTex(CW, CH), curI = curC.g.createImageData(CW, CH); curC.t.generateMipmaps = false; curC.t.minFilter = T.LinearFilter;
const curMat = new T.MeshBasicMaterial({ map: curC.t, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: 0.94 }); let curKey = '';
const UR = [[-20, hx('#17a2a0', 0.95)], [-8, hx('#1a6b7a', 0.88)], [0, hx('#141d33', 0.8)], [10, hx('#29418f', 0.86)], [20, hx('#5a4fd8', 0.92)], [30, hx('#c04fd6', 0.96)], [42, hx('#ff7ab8', 1)]];
const TR = [[-85, hx('#5a2ca0', 0.95)], [-65, hx('#3b54cf', 0.92)], [-45, hx('#3f98e6', 0.88)], [-25, hx('#93d8ef', 0.82)], [0, hx('#f4f7fb', 0.72)], [12, hx('#ffd873', 0.85)], [27, hx('#ee6a2c', 0.95)]];
for (let i = 0; i < 2; i++) { const m = new T.Mesh(new T.BufferGeometry(), curMat); m.frustumCulled = false; m.renderOrder = 5; CUR.add(m); }
function curCol(la, z) {
  if (ideal()) { const tr = GC.trop(la, S.m); return z > tr ? [70, 52, 130, 150] : mixC([205, 226, 250, 150], [70, 120, 200, 130], z / tr); }
  const p = GC.pOf(z); return S.sec === 'temp' ? ramp(TR, GC.sec('zt', la, p, S.m)) : ramp(UR, GC.sec('zu', la, p, S.m));
}
function updCurtain() {
  CUR.visible = S.mode === 'cells' && S.view === 'cut'; if (!CUR.visible) return; const key = [ideal(), S.sec, S.m.toFixed(1), S.lon].join(); if (key === curKey) return; curKey = key; const D = curI.data;
  for (let y = 0; y < CH; y++) { const z = ZT * (1 - (y + 0.5) / CH); for (let x = 0; x < CW; x++) { const c = curCol(-90 + (x + 0.5) / CW * 180, z), o = (y * CW + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = c[3]; } }
  curC.g.putImageData(curI, 0, 0); curC.t.needsUpdate = true;
  CUR.children.forEach((m, i) => { const p = [], uv = [], ix = [], N = 120, lo = S.lon + 180 * i; for (let k = 0; k <= N; k++) { const a = -90 + 180 * k / N; for (const z of [0.05, ZT]) { const q = P3(lo, a, z); p.push(q.x, q.y, q.z); uv.push(k / N, z / ZT); } if (k) { const o = 2 * k - 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } m.geometry.dispose(); m.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(ix); });
}

/* ---------- Sonne: parallele Strahlen und der Breitenkreis, über dem sie senkrecht steht ---------- */
const RAYS = group(scene), RAYL = tubes(3), SUBL = tubes(3.4); RAYL.renderOrder = 10; SUBL.renderOrder = 9; RAYS.add(RAYL); scene.add(SUBL);
const GRID = tubes(1.2); GRID.renderOrder = 4; scene.add(GRID); let sKey = '', gKey = '';
function updSun() {
  RAYS.visible = SUBL.visible = S.sun && S.mode === 'cells'; if (RAYS.visible) { const key = sunDir.toArray().map(x => x.toFixed(3)).join(); if (key !== sKey) { sKey = key; const d = GC.decl(S.m), L = [], up = V(0, 1, 0).addScaledVector(sunDir, -sunDir.y).normalize();
    for (const h of [-0.94, -0.7, -0.4, 0, 0.4, 0.7, 0.94]) { const s = Math.sqrt(1 - h * h), hit = sunDir.clone().multiplyScalar(s * RE).addScaledVector(up, h * RE), a = hit.clone().addScaledVector(sunDir, 150 - s * RE); L.push({ p: seg(a, hit, 24), c: '#ffd24a', a: 0.1, a1: 1 }); for (const w of [4, -4]) { const b = hit.clone().addScaledVector(sunDir, 8).addScaledVector(up, w); L.push({ p: [b, b.clone().lerp(hit, 0.5), hit], c: '#ffd24a' }); } }
    RAYL.geometry = tubeGeo(L, RAYL.geometry); SUBL.geometry = tubeGeo([{ p: ring(() => d, 0.8), c: '#ffd24a', closed: true }], SUBL.geometry); } }
  const g = [S.src, S.mode, S.spin].join(); if (g !== gKey) { gKey = g; GRID.geometry = tubeGeo([0, 23.44, -23.44, 66.56, -66.56].map(a => ({ p: ring(() => a, 0.35), c: '#ffffff', a: a ? 0.38 : 0.7, closed: true, dash: a ? 140 : 0 })), GRID.geometry); }
}
