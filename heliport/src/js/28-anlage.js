// Der Heliport am Boden: Hangar, Abfertigung, Tankstelle, Zaun, Dorf. Das Spital mit der Stadt kommt aus helikopter-leistung/ (siehe build.js).
const setz = BAUM.setz;
(() => {
  const G = ORT.field, b = bau(), HX = 6, HZ = 92;
  // Hangar mit Tonnendach, Tor zum Vorfeld (−z) offen
  b.box('#dfe4e8', HX, 0, HZ + 23, 40, 7, 0.4); for (const s of [-1, 1]) { b.box('#cfd6dc', HX + s * 20, 0, HZ + 11.5, 0.5, 7, 23); b.box('#4f6f8c', HX + s * 14, 0, HZ - 0.4, 12, 6.3, 0.35); } b.box('#e7ebee', HX, 6.4, HZ, 40.6, 1.5, 0.6); b.box('#30363c', HX, 0.02, HZ + 11.5, 39, 0.05, 22.6);
  { const g = new T.CylinderGeometry(1, 1, 1, 30, 1, false, -PI / 2, PI); g.rotateX(-PI / 2); b.add(g, '#8d9aa6', [HX, 7, HZ + 11.5], [0, 0, 0], [21, 5.6, 24.5]); }
  // Abfertigung, Tankstelle, Löschkasten
  b.box('#f1f0ec', -32, 0, HZ + 1, 24, 4.2, 10); b.box('#2f3e4c', -32, 1.2, HZ - 4.05, 21, 1.9, 0.12); b.box('#b8bec4', -32, 4.2, HZ + 1, 25, 0.4, 11);
  b.zyl('#f4f4f4', 56, 0, HZ + 4, 1.4, 3.6); b.box('#d6451f', 56, 0, HZ - 1, 1, 1.8, 0.8); b.box('#c8281e', 45, 0, HZ - 5, 1.8, 1.2, 0.8);
  for (let x = -160; x < 160; x += 5) if (x < 22 || x > 46) b.box('#8f979e', x, 0, 122, 0.08, 1.6, 0.08); for (const h of [0.5, 1, 1.55]) { b.box('#9aa2a9', -69, h, 122, 182, 0.03, 0.03); b.box('#9aa2a9', 103, h, 122, 114, 0.03, 0.03); }
  for (const [x, z, c] of [[-56, 107, '#b22a22'], [-51, 107, '#2f5d8f'], [-64, 107, '#e9e9e9'], [-72, 107, '#4a4f55']]) { b.box(c, x, 0.35, z, 1.8, 0.75, 4.3); b.box('#20262c', x, 1.05, z - 0.2, 1.55, 0.55, 2.3); }
  b.fertig(G);
  dorf(G, [[-1130, 40, 210, 62], [620, 760, 190, 60], [-560, -900, 200, 50], [1900, 900, 230, 50], [2300, -1100, 240, 50]]);
  // Kirche im Dorf unter dem Anflug
  const k = bau(); k.box('#efe9dc', -1120, 0, 60, 22, 9, 11); { const g = new T.CylinderGeometry(1, 1, 1, 3, 1); g.rotateZ(PI / 2); k.add(g, '#7a4031', [-1120, 11, 60], [0, 0, 0], [23, 4.4, 7]); } k.box('#f3f1ea', -1106, 0, 60, 6, 20, 6); k.add(new T.ConeGeometry(4.6, 11, 4), '#5d5a58', [-1106, 25.5, 60], [0, PI / 4, 0]); k.fertig(G);
  setz(G, (() => { const R = rnd(77), L = [], f = COARSE ? 0.4 : 1, frei = (x, z) => (Math.abs(z) < 105 && x > -3600 && x < 3600) || (x > -820 && x < 1000 && z > -330 && z < 135) || Math.hypot(x + 1130, (z - 40) / 0.7) < 230 || Math.hypot(x - 620, z - 760) < 220 || Math.hypot(x + 560, z + 900) < 220;
    for (let n = 0; n < 60000 * f; n++) { const r = 190 + 3300 * Math.pow(R(), 0.75), a = R() * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; if (frei(x, z)) continue; if (vnoise(x * 0.0024 + 20, z * 0.0024 + 5) < 0.6 && R() > 0.014) continue; L.push([x, z, 12 + R() * 9, R(), vnoise(x * 0.008, z * 0.008 + 40) > 0.45 ? 1 : 0]); if (L.length > 14000 * f) break; }
    for (const [x, z, h] of [[-90, 104, 9], [-98, 88, 11], [-112, 112, 10], [84, 106, 10], [96, 96, 12], [118, 110, 9], [-20, 128, 11], [8, 130, 9], [30, 129, 12]]) L.push([x, z, h, R(), 1]); return L; })(), 330);
  return 0;
})();
/* ---------- Windrichtungsanzeiger: am Boden 2.4 m lang, auf dem Dach 1.2 m ---------- */
const SACK = { field: group(ORT.field), deck: group(ORT.deck, [0, 32, 0]) };
(() => { for (const k in SACK) { windsack(SACK[k], 0, 0, 0); SACK[k].scale.setScalar(k === 'field' ? 2.4 / 3.6 : 1.2 / 3.6); } SACK.deck.children[0].scale.y = 1; })();
/* ---------- Hindernisse zum Aufstellen: Kran, Mast, Gebäude, Baum. Einheitshöhe 1 für Mast und Baum, der Kran wird je Höhe gebaut ---------- */
const OBG = group(scene), OBJ = {};
const OBN = { crane: 'Crane', mast: 'Mast', house: 'Building', tree: 'Tree' };
function obBuild(kind, H) {                          // H = Höhe über dem Boden
  const g = new T.Group(), k = bau();
  if (kind === 'crane') { const y = '#f0a010', J = Math.max(10, Math.min(32, H * 0.55)), top = H - 4; for (const dx of [-0.8, 0.8]) for (const dz of [-0.8, 0.8]) k.box(y, dx, 0, dz, 0.42, top, 0.42); for (let i = 0; i < top / 2 - 0.5; i++) { k.stab(y, [-0.8, i * 2, -0.8], [0.8, i * 2 + 2, -0.8], 0.07); k.stab(y, [0.8, i * 2, 0.8], [-0.8, i * 2 + 2, 0.8], 0.07); k.stab(y, [-0.8, i * 2, 0.8], [-0.8, i * 2 + 2, -0.8], 0.07); k.stab(y, [0.8, i * 2, -0.8], [0.8, i * 2 + 2, 0.8], 0.07); }
    k.box(y, 0, top - 1, 0, 2.2, 2, 2.2); k.stab(y, [0, top, 0], [0, H, 0], 0.25); for (const s of [-0.7, 0.7]) k.stab(y, [s, top, -J * 0.32], [s, top, J], 0.14); k.stab(y, [0, top + 1.5, -J * 0.3], [0, top + 1.5, J * 0.96], 0.12); for (let z = -J * 0.3; z < J - 2; z += 2) for (const s of [-0.7, 0.7]) k.stab(y, [s, top, z], [0, top + 1.5, z + 1], 0.05); k.stab('#333', [0, H, 0], [0, top + 1.5, J * 0.75], 0.06); k.stab('#333', [0, H, 0], [0, top + 1.5, -J * 0.25], 0.06); k.box('#8d8d8d', 0, top - 2.6, -J * 0.28, 2, 2.6, 2.4); k.stab('#333', [0, top, J * 0.6], [0, Math.max(3, top - 14), J * 0.6], 0.05); k.box('#dfe3e6', 1.6, top - 2.2, 0.8, 1.4, 1.8, 1.4); k.fertig(g, MMET); }
  else if (kind === 'mast') { const n = 7; for (let i = 0; i < n; i++) { const c = i % 2 ? '#f4f4f4' : '#d0261c', y0 = i / n * H, y1 = (i + 1) / n * H; for (let a = 0; a < 3; a++) { const p = q => [Math.cos(q * TAU / 3) * 0.7, Math.sin(q * TAU / 3) * 0.7], [x, z] = p(a), [x2, z2] = p(a + 1), m = Math.max(1, Math.round((y1 - y0) / 2)); k.stab(c, [x, y0, z], [x, y1, z], 0.1); for (let j = 0; j < m; j++) k.stab(c, [x, lerp(y0, y1, j / m), z], [x2, lerp(y0, y1, (j + 1) / m), z2], 0.05); } } k.fertig(g, MMET); }
  else if (kind === 'house') { const f = bau(); f.box('#d8cdb8', 0, 0, 0, 22, H, 18); f.fertig(g, fassMat({ vertexColors: true })); k.box('#9aa1a7', 0, H, 0, 22.4, 0.01, 18.4); k.fertig(g); }
  else setz(g, [[0, 0, H, 0.3, 1]], 330);
  return g;
}
let obKey = '';
function obStep() { const kd = obKind(), H = Math.max(3, S.h - groundY()), k = kd ? kd + '|' + Math.round(H * 2) + S.site : ''; if (k !== obKey) { obKey = k; for (const c of OBG.children.slice()) { OBG.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } if (kd) OBG.add(obBuild(kd, H)); } OBG.visible = !!kd; OBG.position.set(S.x, groundY(), S.z); }
