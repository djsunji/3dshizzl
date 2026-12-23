// Die Sender des ILS 27 in echten Massen (m, Halter mit Massstab 0.001): Localizer als Gruppe logarithmisch-periodischer Antennen (Zahl
// einstellbar), Gleitwegmast mit zwei Antennen (Höhe einstellbar), Spiegelbilder unter dem Boden, Monitore, Technikhäuser, Schnee.
const G0Y = THR_FT * FTK + 0.0004;
const LOCG = group(ENV, [LOC.x, G0Y, LOC.z]), GSG = group(ENV, [GS.x, G0Y, GS.z]); LOCG.scale.setScalar(0.001); GSG.scale.setScalar(0.001);
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#b7bec6', { metalness: 0.55, roughness: 0.4, envMapIntensity: 0.6 }), hut: mStd('#dcdfe1', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
// eine LPDA: Boom Richtung +x (Anflug), sieben Dipole quer (z), vorne kürzer
const LPDA = (() => { const L = [boxG(2.9, 0.07, 0.07, 0.2, 0, 0)]; for (let i = 0; i < 7; i++) { const u = i / 6, l = 1.45 - 0.85 * u; L.push(boxG(0.05, 0.05, l, -1.1 + 2.6 * Math.pow(u, 0.85), 0.05, 0)); } return mergeGeo(L); })();
const POST = mergeGeo([stab([0, 0, -0.35], [0, LOC.h, 0], 0.05), stab([0, 0, 0.35], [0, LOC.h, 0], 0.05), boxG(0.7, 0.12, 1.1, 0, 0.06, 0)]);
const MAXN = 20, lpM = new T.InstancedMesh(LPDA, AM.or, MAXN), poM = new T.InstancedMesh(POST, AM.wh, MAXN); LOCG.add(lpM, poM); lpM.frustumCulled = poM.frustumCulled = false;
const duct = mesh(boxG(0.5, 0.25, 1, 0, 0.12, 0), AM.con, LOCG, [-1.4, 0, 0]);
// Technikhaus, Monitor vor der Gruppe, Hindernisfeuer
mesh(mergeGeo([boxG(6, 2.7, 3, 0, 1.35, 0), boxG(6.4, 0.2, 3.4, 0, 2.8, 0)]), AM.hut, LOCG, [-8, 0, 62]); mesh(boxG(1, 2, 0.06, 1.6, 1.0, -1.53), AM.dk, LOCG, [-8, 0, 62]);
const locMon = group(LOCG, [75, 0, 0]); mesh(stab([0, 0, 0], [0, 2.4, 0], 0.045), AM.wh, locMon); { const m = mesh(LPDA, AM.or, locMon, [0, 2.45, 0], [0, Math.PI, 0]); m.scale.setScalar(0.5); }
// Gleitweg: Gittermast, zwei Antennen auf Schlitten, Haus, Monitor
const MASTH = 11.4;
{ const L = [], w = 0.42, c = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of c) L.push(stab([x, 0, z], [x, MASTH, z], 0.045)); for (let k = 0; k < 11; k++) for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], y = k * MASTH / 11; L.push(stab([a[0], y, a[1]], [b[0], y + MASTH / 11, b[1]], 0.025), stab([a[0], y, a[1]], [b[0], y, b[1]], 0.02)); }
  const g = mergeGeo(L); mesh(g, AM.wh, GSG); mesh(boxG(1.8, 0.4, 1.8, 0, 0.1, 0), AM.con, GSG); }
const GSA = mergeGeo([boxG(0.35, 0.55, 4.2, 0.75, 0, 0), boxG(0.5, 0.12, 0.12, 0.5, 0, 0)]), GSAF = boxG(0.04, 0.38, 3.9, 0.95, 0, 0);
const gsAnt = [0, 1].map(() => { const g = group(GSG); mesh(GSA, AM.or, g); mesh(GSAF, AM.wh, g); return g; });
mesh(mergeGeo([boxG(3.4, 2.6, 2.6, 0, 1.3, 0), boxG(3.8, 0.2, 3, 0, 2.7, 0)]), AM.hut, GSG, [-9, 0, 5]); mesh(boxG(0.9, 1.9, 0.06, 0.6, 0.95, -1.33), AM.dk, GSG, [-9, 0, 5]);
const gsMon = group(GSG, [80, 0, 0]); mesh(stab([0, 0, 0], [0, 6, 0], 0.05), AM.wh, gsMon); mesh(GSA, AM.or, gsMon, [0.4, 80 * Math.tan(GPA * DEG), 0], [0, Math.PI, 0]).scale.setScalar(0.45);
// Spiegelbild im Boden: durchscheinend, durch den Boden hindurch sichtbar
const GH = new T.MeshBasicMaterial({ color: '#ff8a4a', transparent: true, opacity: 0.55, depthTest: false }), GHM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthTest: false });
const gsImg = group(GSG); { const m = mesh(stab([0, 0, 0], [0, -MASTH, 0], 0.12), GHM, gsImg); m.renderOrder = 12; }
const gsImA = [0, 1].map(() => { const m = mesh(GSA, GH, gsImg); m.renderOrder = 12.1; return m; });
// Schnee vor dem Mast
const SNOWM = mesh(boxG(380, 1, 150, 190, 0.5, 0), mStd('#f6f9fd', { roughness: 0.95, envMapIntensity: 0.25 }), GSG, [2, 0, 0]);
let antK = '';
function placeAntennas() {
  const k = [S.n, S.h1, S.snow, S.view === 'gsv'].join(); gsImg.visible = S.view === 'gsv'; SNOWM.visible = S.snow > 0.01; SNOWM.scale.y = Math.max(0.01, S.snow); if (k === antK) return; antK = k;
  const m4 = new T.Matrix4(); for (let i = 0; i < MAXN; i++) { const z = (i - (S.n - 1) / 2) * LOC_D, on = i < S.n; m4.makeTranslation(0, on ? LOC.h : -50, on ? z : 0); lpM.setMatrixAt(i, m4); m4.makeTranslation(0, on ? 0 : -50, on ? z : 0); poM.setMatrixAt(i, m4); } lpM.instanceMatrix.needsUpdate = poM.instanceMatrix.needsUpdate = true;
  duct.scale.z = Math.max(2, S.n * LOC_D);
  gsAnt.forEach((g, i) => { g.position.y = S.h1 * (i + 1); }); gsImA.forEach((g, i) => { g.position.y = 2 * S.snow - S.h1 * (i + 1); });
}
