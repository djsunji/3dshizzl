// Das Tal zwischen Spital und Unfallstelle: Strasse, Unfall mit Rettungskräften, Hochspannungsleitung, zwei Sendemasten, Dörfer, Bäume, Autos.
const roadZ = x => -650 + 26 * Math.sin((x - 6500) * 0.0021);
const TAL = group(scene), WIRES = [];
/* ---------- Hochspannungsleitung quer durch das Tal, 45 m hoch ---------- */
{
  const b = bau(), m = '#8c959c', zs = []; for (let z = LINE.z0; z <= LINE.z1; z += LINE.sp) zs.push(z);
  for (const z of zs) { const x = LINE.x; for (const [dx, dz] of [[-3, -3], [3, -3], [3, 3], [-3, 3]]) b.stab(m, [x + dx, 0, z + dz], [x + dx * 0.16, LINE.h + 2, z + dz * 0.16], 0.17);
    for (let i = 0; i < 8; i++) { const h = (LINE.h + 2) / 8, a = 3 - 2.52 * i / 8, c = 3 - 2.52 * (i + 1) / 8; for (const [p, q] of [[[-a, -a], [c, -c]], [[a, -a], [c, c]], [[a, a], [-c, c]], [[-a, a], [-c, -c]]]) b.stab(m, [x + p[0], i * h, z + p[1]], [x + q[0], (i + 1) * h, z + q[1]], 0.09); }
    for (const [y, w] of [[33, 9], [39, 7]]) { b.stab(m, [x - w, y, z], [x + w, y, z], 0.2); b.stab(m, [x - w, y, z], [x, y + 3, z], 0.1); b.stab(m, [x + w, y, z], [x, y + 3, z], 0.1); for (const s of [-1, 1]) b.stab('#5d4a3a', [x + s * w, y, z], [x + s * w, y - 2.4, z], 0.14); } }
  for (let i = 0; i < zs.length - 1; i++) for (const [dx, y] of [[-9, 30.6], [9, 30.6], [-7, 36.6], [7, 36.6], [0, LINE.h + 1.5]]) { const p = []; for (let k = 0; k <= 14; k++) { const u = k / 14; p.push(V(LINE.x + dx, y - 4 * (dx ? LINE.sag : 6) * u * (1 - u), lerp(zs[i], zs[i + 1], u))); } WIRES.push(p); }
  b.fertig(TAL, MMET);
}
/* ---------- Kleine Leitung auf Holzmasten hinter dem Landeplatz ---------- */
{
  const b = bau(), zs = []; for (let z = -1000; z <= -300; z += 50) zs.push(z); for (const z of zs) { b.zyl('#6b5138', POLES.x, 0, z, 0.15, POLES.h + 0.6, 8); b.box('#6b5138', POLES.x, POLES.h - 0.2, z, 2.4, 0.14, 0.14); for (const s of [-1, 0, 1]) b.zyl('#d9dcd6', POLES.x + s * 1.05, POLES.h - 0.05, z, 0.05, 0.22, 6); }
  for (let i = 0; i < zs.length - 1; i++) for (const s of [-1, 0, 1]) { const p = []; for (let k = 0; k <= 8; k++) { const u = k / 8; p.push(V(POLES.x + s * 1.05, POLES.h + 0.1 - 2.8 * u * (1 - u), lerp(zs[i], zs[i + 1], u))); } WIRES.push(p); } b.fertig(TAL);
}
// Drähte dünn und ohne Schein: am Tag knapp sichtbar, in der Brille kaum
const WIRE = tubes(1, { transparent: false, depthWrite: true }); tubeGeo(WIRES.map(p => ({ p, c: '#1d2125', a: 1 })), WIRE.geometry); TAL.add(WIRE);
/* ---------- Zwei Sendemasten, 130 m: einer mit roten LED, einer mit roten Glühlampen ---------- */
for (const q of MASTS) {
  const b = bau(), w = 1.1; for (let i = 0; i < 26; i++) { const c = i % 6 < 3 ? '#c9402c' : '#eceeee', y = i * 5; for (const a of [0, 1, 2]) { const A = [Math.cos(a / 3 * TAU) * w, Math.sin(a / 3 * TAU) * w], B = [Math.cos((a + 1) / 3 * TAU) * w, Math.sin((a + 1) / 3 * TAU) * w]; b.stab(c, [q.x + A[0], y, q.z + A[1]], [q.x + A[0], y + 5, q.z + A[1]], 0.11); b.stab(c, [q.x + A[0], y, q.z + A[1]], [q.x + B[0], y + 5, q.z + B[1]], 0.06); } }
  for (const y of [62, 124]) for (const a of [0, 1, 2]) b.stab('#7d858c', [q.x, y, q.z], [q.x + Math.cos(a / 3 * TAU + 0.5) * y * 0.72, 0, q.z + Math.sin(a / 3 * TAU + 0.5) * y * 0.72], 0.035);
  for (const y of [110, 118]) for (const a of [0, 1, 2]) b.box('#e3e5e6', q.x + Math.cos(a / 3 * TAU) * 1.7, y, q.z + Math.sin(a / 3 * TAU) * 1.7, 0.5, 3.4, 0.5); b.box('#c4c9cc', q.x + 6, 0, q.z + 4, 5, 3, 3.4); b.zyl('#9aa1a6', q.x, 130, q.z, 0.08, 3); b.fertig(TAL, MMET);
}
/* ---------- Dörfer und Höfe ---------- */
const DOERFER = [[4700, 760, 210, 46], [2500, 1080, 180, 30], [7700, -1500, 200, 34], [7900, 520, 170, 28], [2700, -1350, 130, 18], [6350, 330, 34, 4]];
dorf(TAL, DOERFER);
/* ---------- Unfallstelle an der Strasse, Landeplatz im Feld daneben ---------- */
const EINSATZ = group(TAL, [SITE.x, 0, SITE.z]), rz = x => roadZ(SITE.x + x) - SITE.z;
function wagen(b, c, L, W, H, x, z, ry, o) {       // Kastenwagen oder Personenwagen mit Rädern, Scheiben und Streifen
  o = o || {}; const cs = Math.cos(ry), sn = Math.sin(ry), at = (u, v) => [x + cs * u + sn * v, z - sn * u + cs * v], bx = (f, u, y, v, w, h, d) => { const [X, Z] = at(u, v); b.box(f, X, y, Z, w, h, d, ry); };
  if (o.pkw) { bx(c, 0, 0.32, 0, L, 0.62, W); bx(c, -L * 0.04, 0.94, 0, L * 0.5, 0.5, W * 0.86); bx('#1a2229', -L * 0.04, 1.0, 0, L * 0.515, 0.34, W * 0.875); bx('#1a2229', -L * 0.04, 1.0, 0, L * 0.4, 0.34, W * 0.885); }
  else { bx(c, -L * 0.13, 0.45, 0, L * 0.74, H - 0.45, W); bx(c, L * 0.36, 0.45, 0, L * 0.28, H * 0.42, W * 0.96); bx(c, L * 0.29, H * 0.42, 0, L * 0.13, H * 0.34, W * 0.94); bx('#1a2229', L * 0.35, H * 0.5, 0, L * 0.05, H * 0.24, W * 0.88); bx('#1a2229', L * 0.27, H * 0.52, 0, L * 0.1, H * 0.2, W * 0.965); }
  if (o.st) { bx(o.st, -L * 0.04, o.pkw ? 0.6 : 1.05, 0, L * 0.86, o.pkw ? 0.16 : 0.32, W * 1.012); } if (o.bl) bx('#2660d8', o.pkw ? -L * 0.04 : L * 0.2, o.pkw ? 1.45 : H, 0, 0.35, 0.16, W * 0.62);
  for (const u of [-0.32, 0.32]) for (const s of [-1, 1]) { const [X, Z] = at(L * u, s * (W / 2 - 0.1)); b.add(new T.CylinderGeometry(0.34, 0.34, 0.24, 16), '#15181b', [X, 0.34, Z], [PI / 2, 0, ry ? 0 : 0]); b.add(new T.CylinderGeometry(0.19, 0.19, 0.26, 12), '#b4babf', [X, 0.34, Z], [PI / 2, 0, 0]); }
}
const RTW = [-37, rz(-37) - 1.6, 0], POL = [-58, rz(-58) + 1.7, 0.0], TLF = [-19, rz(-19) - 2.2, 0];
{
  const b = bau(); wagen(b, '#f3c81c', 6.2, 2.1, 2.7, RTW[0], RTW[1], RTW[2], { st: '#d4212b', bl: 1 }); wagen(b, '#eef0f1', 4.7, 1.85, 1.5, POL[0], POL[1], POL[2], { pkw: 1, st: '#ef6a1f', bl: 1 }); wagen(b, '#c0251c', 7.8, 2.45, 3.1, TLF[0], TLF[1], TLF[2], { st: '#f1f3f3', bl: 1 });
  wagen(b, '#5b6670', 4.3, 1.8, 1.45, -44, rz(-44) + 6.6, 0.7, { pkw: 1 }); wagen(b, '#a8452e', 4.2, 1.8, 1.45, -49.5, rz(-49) + 3.9, -0.5, { pkw: 1 });
  b.zyl('#aab1b6', TLF[0] - 2, 3.1, TLF[1], 0.07, 3.4); b.box('#d9dde0', TLF[0] - 2, 6.4, TLF[1], 0.3, 0.45, 1.8);                                                                       // Lichtmast der Feuerwehr
  for (const [x, z] of [[-26, -13], [-26, 13], [26, -13], [26, 13]]) { b.add(new T.ConeGeometry(0.2, 0.55, 12), '#ef6a1f', [x, 0.28, z]); }                                             // Leitkegel an den Ecken
  b.fertig(EINSATZ, MMET);
  const M = [mensch({ suit: '#d8451e', helm: '#f4f5f5', vest: '#e6d21c' }), mensch({ suit: '#25384f', helm: '#f4f5f5', vest: '#e6d21c' }), mensch({ suit: '#33302c', helm: '#e9c614', vest: '#e6d21c' }), mensch({ suit: '#d8451e', helm: '#f4f5f5', vest: '#e6d21c' })];
  [[-40, rz(-40) + 3.4, 0.4, 'knie'], [-60, rz(-60) - 1.6, -1.2, 'steh'], [-24, 17.5, 1.3, 'wink'], [-41.6, rz(-41) + 4.4, 1.6, 'schau']].forEach((q, i) => { EINSATZ.add(M[i]); M[i].position.set(q[0], 0, q[1]); M[i].rotation.y = q[2]; M[i].pose(HALT[q[3]]); });
}
/* ---------- Bäume um die Unfallstelle, Hecken, Uferwald ---------- */
{
  const R = rnd(77), L = [], g = group(TAL, [SITE.x, 0, SITE.z]); const nadel = p => R() < p ? 0 : 1;
  for (let i = 0; i < (COARSE ? 500 : 1100); i++) { const x = -260 + R() * 760, z = -120 - R() * 330; if (vnoise(x * 0.008 + 4, z * 0.008 + 9) < 0.42 || (Math.abs(x - 92) < 8) || z > -120 - 40 * vnoise(x * 0.03, 3)) continue; L.push([x, z, 12 + R() * 9, R(), nadel(0.55)]); }
  for (let i = 0; i < 60; i++) { const x = -520 + i * 17 + R() * 9; if (Math.abs(x) < 70 || Math.abs(x - 92) < 9) continue; L.push([x, rz(x) + 9 + R() * 3, 6 + R() * 6, R(), 1]); }
  for (let i = 0; i < 26; i++) L.push([150 + R() * 30, -90 + i * 6 + R() * 3, 8 + R() * 6, R(), 1]);
  for (let i = 0; i < (COARSE ? 400 : 1300); i++) { const x = -3600 + R() * 5600, z = -900 + R() * 3000; if (Math.abs(z - rz(x)) < 24 || Math.abs(x + 900) < 26 || Math.hypot(x, z) < 320 || (Math.abs(z) < 60 && x > -1300 && x < 200)) continue; if (vnoise(x * 0.0026 + 20, z * 0.0026 + 5) < 0.6 && R() > 0.05) continue; L.push([x, z, 11 + R() * 9, R(), nadel(0.5)]); }
  BAUM.setz(g, L, 420);
}
// Laub leuchtet im nahen Infrarot: in der Brille werden Bäume heller gezeichnet (24-licht.js)
const LAUBM = []; scene.traverse(o => { if (o.isInstancedMesh && o.customDepthMaterial === TIEF && !LAUBM.includes(o.material)) LAUBM.push(o.material); });
/* ---------- Autos auf der Strasse ---------- */
const AUTOS = [[2200, 1], [3400, -1], [5100, 1], [7600, -1], [4300, 1]].map(([x, d], i) => { const b = bau(); wagen(b, ['#d9dcdf', '#1f2428', '#27476e', '#8a1c1c', '#5b6168'][i], 4.4, 1.8, 1.45, 0, 0, 0, { pkw: 1 }); const g = group(TAL); b.fertig(g, MMET); return { g, d, x }; });
function autoStep(dt) { for (const a of AUTOS) { a.x += a.d * 19 * dt; if (a.d > 0 && a.x > 6300) a.x = 1900; if (a.d < 0 && a.x < 1900) a.x = 8200; if (a.d < 0 && a.x < 6640 && a.x > 6400) a.x = 6400 - 60; a.g.position.set(a.x, 0, roadZ(a.x) + a.d * 1.7); a.g.rotation.y = (a.d < 0 ? PI : 0) - Math.atan(26 * 0.0021 * Math.cos((a.x - 6500) * 0.0021)); } }
