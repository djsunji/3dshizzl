// Die Anlagen in echten Massen (m, Halter mit Massstab 0.001): DVOR mit DME-Antenne, Gleitwegmast mit dem DME des ILS, DME auf dem Berg.
const G0Y = THR_FT * FTK + 0.0004;
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#b7bec6', { metalness: 0.55, roughness: 0.4, envMapIntensity: 0.6 }), hut: mStd('#dcdfe1', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r, h, x, y, z, r2, n) => { const g = new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, n || 14); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
const site = (p, y) => { const g = group(ENV, [p.x, y, p.z]); g.scale.setScalar(0.001); return g; };
// DME-Antenne: schlanker weisser Stab (senkrecht polarisiert) auf einem Rohr
const dmeStick = (g, x, y0, z, y1) => { mesh(cylG(0.07, y1 - y0, x, (y0 + y1) / 2, z), AM.al, g); mesh(mergeGeo([cylG(0.11, 2.2, x, y1 + 1.2, z, 0.09), cylG(0.2, 0.16, x, y1 + 0.08, z)]), AM.wh, g); mesh(cylG(0.09, 0.14, x, y1 + 2.4, z, 0.03), AM.or, g); };
const lattice = (w, H, n, r) => { const L = [], c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of c) L.push(stab([x, 0, z], [x, H, z], r)); for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], y = k * H / n; L.push(stab([a[0], y, a[1]], [b[0], y + H / n, b[1]], r * 0.55)); } return mergeGeo(L); };
/* ---------- WAL: Doppler-VOR mit DME ---------- */
const WALY = Math.max(...[[0, 0], [0.016, 0], [-0.016, 0], [0, 0.016], [0, -0.016]].map(q => hAt(STN.WAL.x + q[0], STN.WAL.z + q[1])));
{ const g = site(STN.WAL, WALY); STN.WAL.ft = WALY / FTK + 32;
  mesh(cylG(15, 0.35, 0, 3.6, 0, 15, 64), AM.al, g); mesh(mergeGeo([cylG(15.15, 0.12, 0, 3.82, 0, 15.15, 64)]), AM.wh, g);
  const L = []; for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = i % 2 ? 14 : 8; L.push(stab([Math.cos(a) * r, -3, Math.sin(a) * r], [Math.cos(a) * r, 3.5, Math.sin(a) * r], 0.1)); } mesh(mergeGeo(L), AM.al, g);
  const A = []; for (let i = 0; i < 48; i++) { const a = i * TAU / 48; A.push(cylG(0.32, 0.9, Math.cos(a) * 6.75, 4.6, Math.sin(a) * 6.75, 0.32, 12)); } A.push(cylG(0.45, 1.1, 0, 4.7, 0, 0.45, 16)); mesh(mergeGeo(A), AM.wh, g); mesh(mergeGeo([...Array(48)].map((_, i) => cylG(0.34, 0.1, Math.cos(i * TAU / 48) * 6.75, 5.08, Math.sin(i * TAU / 48) * 6.75, 0.2, 12))), AM.or, g);
  mesh(mergeGeo([boxG(7, 2.8, 3.2, 21, 1.3, 0), boxG(7.4, 0.2, 3.6, 21, 2.8, 0)]), AM.hut, g); mesh(mergeGeo([boxG(1, 2, 0.06, 19.4, 1, 1.63), boxG(1.6, 0.8, 0.06, 22.6, 1.7, 1.63)]), AM.dk, g); mesh(boxG(12, 3, 7, 21, -1.5, 0), AM.con, g); dmeStick(g, 18.6, 2.8, -1.2, 7.4); }
/* ---------- IWAL: Gleitwegmast mit DME ---------- */
{ const g = site(STN.IWAL, G0Y); STN.IWAL.ft = THR_FT + 42; mesh(lattice(0.42, 11.4, 11, 0.045), AM.wh, g); for (const y of [4.3, 8.6]) mesh(mergeGeo([boxG(0.35, 0.55, 4.2, 0.75, y, 0), boxG(0.5, 0.12, 0.12, 0.5, y, 0)]), AM.or, g); mesh(mergeGeo([boxG(3.4, 2.6, 2.6, -9, 1.3, 5), boxG(3.8, 0.2, 3, -9, 2.7, 5)]), AM.hut, g); mesh(boxG(0.9, 1.9, 0.06, -9, 0.95, 6.33), AM.dk, g); dmeStick(g, 0, 11.2, 0, 11.9); }
/* ---------- BRG: DME auf dem nächsten Gipfel ---------- */
{ let b = [STN.BRG.x, STN.BRG.z, -1]; for (let x = -2.5; x <= 2.5; x += 0.1) for (let z = -2.5; z <= 2.5; z += 0.1) { const h = hAt(STN.BRG.x + x, STN.BRG.z + z); if (h > b[2]) b = [STN.BRG.x + x, STN.BRG.z + z, h]; } STN.BRG.x = b[0]; STN.BRG.z = b[1]; STN.BRG.ft = b[2] / FTK + 45;
  const g = site(STN.BRG, b[2] - 0.001); mesh(mergeGeo([boxG(7, 3, 4, 0, 1.4, 0), boxG(7.5, 0.25, 4.5, 0, 3, 0)]), AM.hut, g); mesh(boxG(10, 14, 7, 0, -6.6, 0), AM.con, g); mesh(boxG(1, 2, 0.08, -1.5, 1.1, 2.04), AM.dk, g); { const m = mesh(lattice(0.5, 10, 9, 0.06), AM.or, g); m.position.set(6, 0, 0); } dmeStick(g, 6, 9.8, 0, 11); }
