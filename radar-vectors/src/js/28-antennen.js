// Die Radaranlagen in echten Massen (m, Halter mit Massstab 0.001): Präzisionsradar (PAR) mit zwei Antennen auf einem Drehteller
// und Rundsichtradar (ASR) auf einem Gittermast, obenauf der Balken des Sekundärradars.
const G0Y = THR_FT * FTK + 0.0004;
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#b7bec6', { metalness: 0.55, roughness: 0.4, envMapIntensity: 0.6 }), hut: mStd('#dcdfe1', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }), gr: mStd('#66725a', { roughness: 0.75, envMapIntensity: 0.2 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r, h, x, y, z, r2, n) => { const g = new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, n || 14); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
const site = p => { const g = group(ENV, [p.x, G0Y, p.z]); g.scale.setScalar(0.001); return g; };
// Reflektor: Ausschnitt einer Parabolschale, Öffnung nach +x, Breite b (z), Höhe h (y), Brennweite f; mit Rippen auf der Rückseite
function dish(b, h, f, par, mat) {
  const N = 20, M2 = 10, P = [], ix = [], X = (y, z) => (y * y + z * z) / (4 * f), rand = (u, v) => [v * h / 2 * (1 - 0.18 * u * u), u * b / 2 * (1 - 0.1 * v * v)];
  for (let j = 0; j <= M2; j++) for (let i = 0; i <= N; i++) { const [y, z] = rand(i / N * 2 - 1, j / M2 * 2 - 1); P.push(X(y, z), y, z); } for (let j = 0; j < M2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = mat.clone(); m.side = T.DoubleSide; mesh(g, m, par);
  const L = [], pt = (u, v) => { const [y, z] = rand(u, v); return [X(y, z) - 0.05, y, z]; }; for (let i = -4; i <= 4; i++) for (let j = 0; j < 6; j++) L.push(stab(pt(i / 4, j / 3 - 1), pt(i / 4, (j + 1) / 3 - 1), 0.035)); for (let j = -2; j <= 2; j++) for (let i = 0; i < 8; i++) L.push(stab(pt(i / 4 - 1, j / 2), pt((i + 1) / 4 - 1, j / 2), 0.035)); mesh(mergeGeo(L), AM.dk, par);
  mesh(mergeGeo([stab([X(h * 0.4, 0), -h * 0.42, 0], [f, -h * 0.1, 0], 0.05), boxG(0.3, 0.3, 0.4, f, -h * 0.05, 0)]), AM.al, par);
}
/* ---------- PAR ---------- */
const PARG = site(PAR), PARAZ = group(PARG, [0.4, 5.0, 0]), PAREL = group(PARG, [2.7, 3.4, -2.3]);
{ mesh(mergeGeo([boxG(12, 0.3, 9, 0, 0.1, 0), cylG(3.6, 0.35, 0, 0.42, 0, 3.6, 40)]), AM.con, PARG); mesh(mergeGeo([boxG(5.6, 2.9, 2.9, -0.4, 2.15, 0), boxG(5.8, 0.18, 3.1, -0.4, 3.68, 0)]), AM.gr, PARG);
  mesh(mergeGeo([boxG(0.95, 1.95, 0.06, -2.1, 1.75, 1.47), boxG(1.3, 0.7, 0.06, 0.6, 2.5, 1.47), boxG(0.7, 0.12, 1.2, -2.1, 0.62, 2.0)]), AM.dk, PARG); mesh(mergeGeo([cylG(0.35, 0.9, 0.4, 4.2, 0), stab([2.3, 0.6, -2.3], [2.5, 3.2, -2.3], 0.16), stab([2.4, 2.2, -1.4], [2.5, 3.2, -2.3], 0.08), cylG(0.05, 3, -2.8, 5.2, -1)]), AM.al, PARG); mesh(cylG(0.13, 0.3, -2.8, 6.8, -1), AM.or, PARG);
  dish(4.2, 1.0, 1.3, PARAZ, AM.or); const q = group(PAREL); dish(1.0, 4.6, 1.4, q, AM.wh);
  mesh(mergeGeo([boxG(4.2, 2.4, 2.2, -11, 1.3, 1), boxG(4.4, 0.14, 2.4, -11, 2.55, 1)]), AM.hut, PARG); mesh(stab([-9, 0.3, 0.8], [-3, 0.4, 0], 0.07), AM.dk, PARG); }
/* ---------- Rundsichtradar ---------- */
const ASRG = site(ASR), ASRR = group(ASRG, [0, 15.4, 0]);
{ mesh(boxG(9, 0.3, 9, 0, 0.1, 0), AM.con, ASRG); const L = [], H = 13, W = y => 2.6 - 1.3 * y / H, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const [x, z] of C) L.push(stab([x * W(0), 0, z * W(0)], [x * W(H), H, z * W(H)], 0.11)); for (let k = 0; k < 6; k++) for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], y0 = k * H / 6, y1 = (k + 1) * H / 6; L.push(stab([a[0] * W(y0), y0, a[1] * W(y0)], [b[0] * W(y1), y1, b[1] * W(y1)], 0.05), stab([a[0] * W(y1), y1, a[1] * W(y1)], [b[0] * W(y1), y1, b[1] * W(y1)], 0.05)); } mesh(mergeGeo(L), AM.or, ASRG);
  mesh(mergeGeo([boxG(3.6, 0.25, 3.6, 0, H + 0.1, 0), cylG(0.7, 1.4, 0, H + 0.9, 0, 0.5)]), AM.al, ASRG); mesh(mergeGeo([boxG(6, 2.8, 3.2, -8, 1.4, 1), boxG(6.4, 0.2, 3.6, -8, 2.9, 1)]), AM.hut, ASRG); mesh(boxG(1, 2, 0.06, -7, 1.1, 2.63), AM.dk, ASRG);
  const d = group(ASRR, [0.3, 1.5, 0]); dish(6.4, 3.0, 2.2, d, AM.or); mesh(cylG(0.4, 0.6, 0, 0.1, 0), AM.al, ASRR); mesh(boxG(0.35, 0.6, 7.2, 0.9, 3.4, 0), AM.wh, ASRR); mesh(mergeGeo([stab([0, 0.2, 0], [0.4, 3.1, 1], 0.08), stab([0, 0.2, 0], [0.4, 3.1, -1], 0.08), stab([0.4, 3.1, 1], [0.8, 3.3, 1], 0.08), stab([0.4, 3.1, -1], [0.8, 3.3, -1], 0.08)]), AM.al, ASRR); }
