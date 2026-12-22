// Schleppversuch nach Prandtl: ein Flügel wird durch ruhendes Wasser gezogen, helle Flitter zeigen die Bewegung wie auf einer Langzeitaufnahme. Beim Anfahren bleibt
// der Anfahrwirbel zurück, um den Flügel entsteht die gebundene Zirkulation. Beim Anhalten löst auch sie sich ab und bleibt als Bremswirbel im Wasser.
const TKG = group(scene), CT = 3.6, TKW = 12.2, TKY0 = -4.9, TKY1 = 4.3, KZ = 1.0;
const kX = x => x * CT - 0.6, kY = y => y * CT + 0.3;
const kGlass = new T.MeshStandardMaterial({ color: new T.Color('#bfe0ff'), transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.2, depthWrite: false });
{ const back = new T.MeshStandardMaterial({ color: new T.Color('#0c2038'), roughness: 0.8 }); mesh(new T.BoxGeometry(TKW * 2, TKY1 - TKY0, 0.1), back, TKG, [0, (TKY0 + TKY1) / 2, -1.7]); mesh(new T.BoxGeometry(TKW * 2, 0.12, 3.6), back, TKG, [0, TKY0 - 0.06, 0]);
  mesh(new T.PlaneGeometry(TKW * 2, TKY1 - TKY0), kGlass, TKG, [0, (TKY0 + TKY1) / 2, 1.75]).renderOrder = 12;
  const surf = mesh(new T.PlaneGeometry(TKW * 2, 3.4), new T.MeshStandardMaterial({ color: new T.Color('#4aa3e8'), transparent: true, opacity: 0.45, roughness: 0.08, metalness: 0.3, side: T.DoubleSide, depthWrite: false }), TKG, [0, TKY1 - 0.35, 0], [-Math.PI / 2, 0, 0]); surf.renderOrder = 11;
  for (const s of [-1, 1]) for (const z of [-1.75, 1.75]) mesh(new T.BoxGeometry(0.3, TKY1 - TKY0 + 0.9, 0.25), TM.navy, TKG, [s * (TKW + 0.1), (TKY0 + TKY1) / 2, z]);
  for (const z of [-1.75, 1.75]) { mesh(new T.BoxGeometry(TKW * 2 + 0.5, 0.28, 0.25), TM.navy, TKG, [0, TKY0 - 0.2, z]); mesh(new T.CylinderGeometry(0.09, 0.09, TKW * 2 + 0.5, 14), TM.steel, TKG, [0, TKY1 + 0.55, z], [0, 0, Math.PI / 2]); }
  for (const s of [-1, 1]) for (const z of [-1.5, 1.5]) mesh(new T.BoxGeometry(0.4, 12, 0.4), TM.steel, TKG, [s * (TKW - 1), TKY0 - 6.3, z]); }
// Wagen mit Stange und Flügel
const CAR = group(TKG); mesh(new T.BoxGeometry(2.3, 0.35, 4), TM.shell, CAR, [0, TKY1 + 0.9, 0]); for (const x of [-0.8, 0.8]) for (const z of [-1.75, 1.75]) mesh(new T.CylinderGeometry(0.24, 0.24, 0.16, 20), TM.dark, CAR, [x, TKY1 + 0.72, z], [Math.PI / 2, 0, 0]);
const STR = mesh(new T.CylinderGeometry(0.07, 0.07, 1, 12), TM.steel, CAR, [0, 0, -0.9]);
const TW = group(TKG); { const a = AU.TANK.alpha * DEG, R = [...WX.slice().reverse().map(x => [x, AU.surf('s0', x, 1)[1] * 0.75]), ...WX.slice(1).map(x => [x, AU.surf('s0', x, 0)[1] * 0.75])], sh = new T.Shape(); R.forEach((p, i) => i ? sh.lineTo(p[0] * CT, p[1] * CT) : sh.moveTo(p[0] * CT, p[1] * CT)); const g = new T.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false }); const m = mesh(g, [capM, M.wing], TW, [0, 0, KZ - 2.5]); m.rotation.z = -a; const l = tubes(2); tubeGeo([{ p: R.map(p => V(p[0] * CT, p[1] * CT, KZ + 0.02)), c: '#eaf4ff', a: 0.9, closed: true }], l.geometry); l.rotation.z = -a; l.renderOrder = 7; TW.add(l); }
// Flitter
const FK_ = (() => { const L = []; for (let j = 0; j < 30; j++) for (let i = 0; i < 66; i++) { const n = j * 66 + i, x = -3.15 + (i + hash(n)) / 66 * 6.65, y = -1.42 + (j + hash(n + 5000)) / 30 * 2.38; L.push([x, y]); } return L; })();
const FLK = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }), FK_.length); FLK.frustumCulled = false; FLK.renderOrder = 6; FLK.setColorAt(0, _c.set('#fff')); TKG.add(FLK);
let TK = null; const cSl = new T.Color('#6f93ba'), cFa = new T.Color('#fff6cf'), _z = V(0, 0, 1);
const stA = arcArrow('#ff9a1f'), spA = arcArrow('#e24dd0'), bdA = arcArrow('#22c7b8'); TKG.add(stA, spA, bdA);
const KP = { st: V(0, 0, 0), sp: V(0, 0, 0), bd: V(0, 0, 0), st1: null, sp1: null, g: 0 };
function tankPlace() {
  if (!TK) TK = AU.tank(FK_);
  const q = TK.at(S.t), X = lerp(q.a.X, q.b.X, q.u), al = AU.TANK.alpha * DEG, F0 = TK.fr[Math.max(0, q.i - 2)], F1 = TK.fr[Math.min(TK.steps, q.i + 3)], A = TK.fr[q.i], B = TK.fr[q.i + 1], dT = (Math.min(TK.steps, q.i + 3) - Math.max(0, q.i - 2)) * TK.dt;
  TW.position.set(kX(X), kY(0), 0); CAR.position.x = kX(X) + 0.5 * CT * Math.cos(al); const ys = kY(0) - 0.5 * CT * Math.sin(al); STR.scale.y = TKY1 + 0.9 - ys; STR.position.y = (TKY1 + 0.9 + ys) / 2;
  for (let i = 0; i < FK_.length; i++) {
    const x = lerp(A[2 * i], B[2 * i], q.u), y = lerp(A[2 * i + 1], B[2 * i + 1], q.u), u = (F1[2 * i] - F0[2 * i]) / dT, v = (F1[2 * i + 1] - F0[2 * i + 1]) / dT, s = Math.hypot(u, v), len = 0.055 + Math.min(1.5, s * 2.1), k = smooth(s, 0.02, 0.32), px = kX(x), py = kY(y), out = Math.abs(px) > TKW - 0.1 || py > TKY1 - 0.4 || py < TKY0 + 0.05;
    _q.setFromAxisAngle(_z, Math.atan2(v, u)); _s.set(out ? 0 : len, 0.045 + 0.02 * k, 1); _m.compose(_p.set(px, py, KZ + 0.04), _q, _s); FLK.setMatrixAt(i, _m); FLK.setColorAt(i, _c.copy(cSl).lerp(cFa, k));
  }
  FLK.instanceMatrix.needsUpdate = FLK.instanceColor.needsUpdate = true;
  const r = (g, m) => Math.min(0.1, Math.abs(g) * 0.2) * m, st = q.b.st, sp = q.b.sp, gm = lerp(q.a.gam, q.b.gam, q.u); KP.g = gm; KP.st1 = st; KP.sp1 = sp;
  if (st) KP.st.set(kX(st.x), kY(st.y), KZ + 0.12); if (sp) KP.sp.set(kX(sp.x), kY(sp.y), KZ + 0.12); KP.bd.set(kX(X + 0.42), kY(-0.08), KZ + 0.12);
  stA.position.copy(KP.st); stA.set(1.05, -60, 210, st ? r(st.g, 1) : 0); stA.visible = !!st && Math.abs(st.g) > 0.06; spA.position.copy(KP.sp); spA.set(1.05, 240, -30, sp ? r(sp.g, 1) : 0); spA.visible = !!sp && sp.g > 0.1; bdA.position.copy(KP.bd); bdA.set(2.35, 150, 30, r(gm, 1)); bdA.visible = gm > 0.06;
}
const inTank = () => isTank() && front();
label('Starting vortex', 'stays where the wing started', '#ff9a1f', () => _lv.copy(KP.st).add(_d.set(0, 1.1, 0)), () => inTank() && stA.visible, 1);
label('Bound circulation', 'travels with the wing', '#22c7b8', () => _lv.copy(KP.bd).add(_d.set(0, 2.35, 0)), () => inTank() && bdA.visible && KP.g > 0.2, 2);
label('Stopping vortex', 'the circulation leaves the wing', '#e24dd0', () => _lv.copy(KP.sp).add(_d.set(0, 1.1, 0)), () => inTank() && spA.visible && KP.sp1.g > 0.2, 1);
