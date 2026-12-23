// Die Anlagen in echten Massen (m, Halter mit Massstab 0.001): GBAS mit vier Referenzempfängern, Rechner und VDB-Mast; MLS mit
// Azimut-, Höhenwinkel- und Rück-Azimut-Antenne samt DME/P; zum Vergleich Localizer und Gleitwegmast des ILS. Störsender im Lieferwagen.
const G0Y = THR_FT * FTK + 0.0004;
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#b7bec6', { metalness: 0.55, roughness: 0.4, envMapIntensity: 0.6 }), hut: mStd('#dcdfe1', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }), gl: mStd('#24323f', { roughness: 0.15, metalness: 0.4, envMapIntensity: 0.8 }), van: mStd('#f2f3f4', { roughness: 0.35, envMapIntensity: 0.5 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r, h, x, y, z, r2, n) => { const g = new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, n || 14); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
const site = (p, par) => { const g = group(par || ENV, [p.x, G0Y, p.z]); g.scale.setScalar(0.001); return g; };
const EQ = { gls: group(ENV), mls: group(ENV), ils: group(ENV) };
/* ---------- GBAS ---------- */
// Referenzempfänger: Betonsockel, Mast mit weisser Stabantenne (dämpft Reflexionen vom Boden), kleiner Schaltkasten, rote Hindernislampe
GREF.forEach(p => {
  const g = site(p, EQ.gls); mesh(mergeGeo([boxG(1.6, 0.25, 1.6, 0, 0.12, 0)]), AM.con, g);
  mesh(mergeGeo([cylG(0.09, 1.7, 0, 1.1, 0), cylG(0.22, 0.12, 0, 1.98, 0)]), AM.al, g); mesh(mergeGeo([cylG(0.12, 1.9, 0, 3.0, 0, 0.1), cylG(0.19, 0.2, 0, 4.02, 0, 0.04)]), AM.wh, g);
  mesh(mergeGeo([boxG(0.6, 0.9, 0.35, 0.8, 0.7, 0)]), AM.hut, g); mesh(mergeGeo([1, 2, 3].map(i => cylG(0.15, 0.05, 0, 2.2 + i * 0.4, 0))), AM.or, g);
});
{ const g = site(GHUT, EQ.gls); mesh(mergeGeo([boxG(7, 2.7, 3.2, 0, 1.35, 0), boxG(7.4, 0.2, 3.6, 0, 2.8, 0)]), AM.hut, g); mesh(mergeGeo([boxG(1, 2, 0.06, -2, 1, 1.63), boxG(1.4, 0.7, 0.06, 1.4, 1.7, 1.63)]), AM.dk, g); mesh(boxG(9, 0.2, 5, 0, 0.05, 0), AM.con, g); }
// VDB-Mast: Gittermast, oben drei gekreuzte Dipole übereinander
const VDBH = 9.5;
{ const g = site(VDB, EQ.gls), L = [], w = 0.28, c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of c) L.push(stab([x, 0, z], [x, 6.6, z], 0.035)); for (let k = 0; k < 9; k++) for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], y = k * 6.6 / 9; L.push(stab([a[0], y, a[1]], [b[0], y + 6.6 / 9, b[1]], 0.02)); } mesh(mergeGeo(L), AM.wh, g); mesh(boxG(1.8, 0.4, 1.8, 0, 0.1, 0), AM.con, g);
  const D = [cylG(0.06, 5, 0, 8.6, 0)]; for (const y of [7.3, 9, 10.7]) for (const a of [0, 1, 2, 3]) { const q = a * Math.PI / 2 + 0.4, X = Math.cos(q), Z = Math.sin(q); D.push(stab([0, y, 0], [X * 0.75, y, Z * 0.75], 0.03), stab([X * 0.75 - Z * 0.4, y - 0.35, Z * 0.75 + X * 0.4], [X * 0.75 + Z * 0.4, y + 0.35, Z * 0.75 - X * 0.4], 0.035)); } mesh(mergeGeo(D), AM.or, g); }
/* ---------- MLS ---------- */
// Azimut: breite, leicht zurückgeneigte Fläche, die elektronisch schwenkt; daneben DME/P-Mast und Technikhaus. dir: +1 strahlt nach Osten
function azAnt(p, dir) {
  const g = site(p, EQ.mls), q = group(g); q.rotation.y = dir > 0 ? 0 : Math.PI; mesh(boxG(3.4, 0.3, 6.6, 0, 0.1, 0), AM.con, q);
  mesh(mergeGeo([boxG(1.1, 2.5, 5.4, -0.2, 1.7, 0), boxG(1.3, 0.16, 5.7, -0.2, 3.03, 0)]), AM.or, q); mesh(boxG(0.12, 2.2, 5.1, 0.42, 1.7, 0), AM.wh, q);
  const S1 = []; for (let i = 0; i < 24; i++) S1.push(boxG(0.03, 2.1, 0.05, 0.49, 1.7, -2.4 + i * 0.2087)); mesh(mergeGeo(S1), AM.dk, q); mesh(mergeGeo([stab([-0.7, 2.6, -2.4], [-1.6, 0.2, -2.4], 0.06), stab([-0.7, 2.6, 2.4], [-1.6, 0.2, 2.4], 0.06), cylG(0.06, 1.3, -0.2, 3.7, 2.3)]), AM.al, q); mesh(cylG(0.13, 0.5, -0.2, 4.5, 2.3), AM.wh, q); return q;
}
const AZA = azAnt(MAZ, 1), BZA = azAnt(MBZ, -1);
{ mesh(mergeGeo([boxG(5, 2.6, 3, -9, 1.3, -15), boxG(5.4, 0.2, 3.4, -9, 2.7, -15)]), AM.hut, AZA); mesh(mergeGeo([boxG(0.9, 1.9, 0.06, -8, 0.95, -13.47), boxG(0.9, 0.5, 0.06, -10.2, 1.9, -13.47)]), AM.dk, AZA); mesh(cylG(0.09, 6, -4, 3, -9.5), AM.al, AZA); mesh(mergeGeo([cylG(0.16, 1.7, -4, 6.8, -9.5)]), AM.wh, AZA); }
// Höhenwinkel: schmale hohe Fläche
const ELA = site(MEL, EQ.mls); { mesh(boxG(2.6, 0.3, 2.6, 0, 0.1, 0), AM.con, ELA); mesh(mergeGeo([boxG(0.9, 4.6, 1.2, -0.2, 2.8, 0), boxG(1.1, 0.16, 1.4, -0.2, 5.15, 0)]), AM.or, ELA); mesh(boxG(0.12, 4.3, 0.95, 0.32, 2.8, 0), AM.wh, ELA); const L = []; for (let i = 0; i < 26; i++) L.push(boxG(0.03, 0.05, 0.85, 0.39, 0.85 + i * 0.156, 0)); mesh(mergeGeo(L), AM.dk, ELA); mesh(mergeGeo([boxG(3, 2.5, 2.4, -5, 1.25, -8), boxG(3.4, 0.2, 2.8, -5, 2.6, -8)]), AM.hut, ELA); mesh(boxG(0.9, 1.9, 0.06, -4.4, 0.95, -6.77), AM.dk, ELA); mesh(stab([-0.6, 4.6, 0], [-2.2, 0.2, 0], 0.07), AM.al, ELA); }
/* ---------- ILS zum Vergleich ---------- */
{ const g = site(LOC, EQ.ils), A = [], B = []; for (let i = 0; i < 20; i++) { const z = (i - 9.5) * 2.7; A.push(boxG(2.9, 0.07, 0.07, 0.2, 3, z)); for (let k = 0; k < 7; k++) { const u = k / 6; A.push(boxG(0.05, 0.05, 1.45 - 0.85 * u, -1.1 + 2.6 * Math.pow(u, 0.85), 3.05, z)); } B.push(stab([0, 0, z - 0.35], [0, 3, z], 0.05), stab([0, 0, z + 0.35], [0, 3, z], 0.05)); } mesh(mergeGeo(A), AM.or, g); mesh(mergeGeo(B), AM.wh, g); mesh(mergeGeo([boxG(6, 2.7, 3, -8, 1.35, 62), boxG(6.4, 0.2, 3.4, -8, 2.8, 62)]), AM.hut, g);
  const m = site(GS, EQ.ils), L = [], w = 0.42, c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of c) L.push(stab([x, 0, z], [x, 11.4, z], 0.045)); for (let k = 0; k < 11; k++) for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], y = k * 11.4 / 11; L.push(stab([a[0], y, a[1]], [b[0], y + 11.4 / 11, b[1]], 0.025)); } mesh(mergeGeo(L), AM.wh, m); for (const y of [4.3, 8.6]) mesh(mergeGeo([boxG(0.35, 0.55, 4.2, 0.75, y, 0), boxG(0.5, 0.12, 0.12, 0.5, y, 0)]), AM.or, m); mesh(mergeGeo([boxG(3.4, 2.6, 2.6, -9, 1.3, 5), boxG(3.8, 0.2, 3, -9, 2.7, 5)]), AM.hut, m); }
/* ---------- Lieferwagen mit Störsender auf der Strasse südlich des Platzes ---------- */
const VAN = { x: -0.75, z: 0.42 }, VANG = site(VAN, ENV); VANG.rotation.y = 0.07;
{ mesh(mergeGeo([boxG(3.6, 1.9, 1.95, -0.8, 1.45, 0), boxG(1.9, 1.1, 1.9, 1.75, 1.0, 0)]), AM.van, VANG); { const g = new T.BoxGeometry(1.2, 0.8, 1.75); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getX(i) > 0) p.setX(i, -0.1); g.computeVertexNormals(); g.translate(1.5, 1.9, 0); mesh(g, AM.gl, VANG); } const w = []; for (const x of [-1.7, 1.7]) for (const z of [-0.9, 0.9]) { const c = new T.CylinderGeometry(0.36, 0.36, 0.25, 16); c.rotateX(Math.PI / 2); c.translate(x, 0.36, z); w.push(c); } mesh(mergeGeo(w), AM.dk, VANG); mesh(cylG(0.05, 0.6, -0.2, 2.7, 0), AM.or, VANG); }
// Schnee vor dem Gleitwegmast (nur im Vergleich)
const SNOWM = mesh(boxG(0.38, 0.001, 0.15, 0.19, 0.0005, 0), mStd('#f6f9fd', { roughness: 0.95, envMapIntensity: 0.25 }), ENV, [GS.x + 0.002, G0Y, GS.z]);
function placeAntennas() { for (const k in EQ) EQ[k].visible = S.sys === k || S.cmp; SNOWM.visible = S.snow > 0.01; SNOWM.scale.y = Math.max(0.01, S.snow); VANG.visible = S.failE === 'jam'; }
