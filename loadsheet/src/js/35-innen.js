// Im Flugzeug: Fluggäste auf ihren Sitzen, Laufende in Brücke und Gang, Leuchtkörper für die markierte Zeile, zwei Schwerpunktkugeln, Lage des Flugzeugs.
/* ---------- Lage: am Stand oder auf der Piste. Schnittebenen liegen in der Welt und müssen mit ---------- */
const MLG = V(OX - R.ARM.main, 0, 0), RWX = -255, RWZ = -1390, PLB = [[CUT[0], V(0, 0, 1), () => 0.01], [FUEL.planes[0], V(0, 0, -1), () => fuelS], [FUEL.planes[1], V(0, 0, 1), () => fuelS]];
let fuelS = -1; const _q = V(0, 0, 0), _m = new T.Matrix4();
ACF.rotation.order = 'YZX';
function poseAC(x, z, yaw, th, h) {
  ACF.rotation.set(0, yaw, th); _q.copy(MLG).applyEuler(ACF.rotation); ACF.position.set(x - _q.x, h - _q.y, z - _q.z); ACF.updateMatrixWorld(true);
  for (const [p, n, c] of PLB) { p.normal.copy(n); p.constant = c(); p.applyMatrix4(ACF.matrixWorld); }
}
E.pose({ gear: 1, conf: 0 });
/* ---------- Fluggäste: ein Satz für alle 198 Plätze, Farbe je Person; dazu durchsichtige für «auf dem Blatt, aber nicht da» ---------- */
const PAXI = (() => {
  const torso = new T.CylinderGeometry(0.15, 0.18, 0.56, 12); torso.rotateZ(-0.12); torso.translate(-0.13, 0.86, 0); const arm = new T.CapsuleGeometry(0.05, 0.3, 3, 8); arm.rotateZ(1.2); arm.translate(0.03, 0.78, 0.19); const arm2 = arm.clone(); arm2.translate(0, 0, -0.38);
  const head = new T.SphereGeometry(0.108, 16, 12); head.translate(-0.17, 1.25, 0); const hair = new T.SphereGeometry(0.118, 16, 8, 0, TAU, 0, Math.PI * 0.55); hair.rotateZ(0.45); hair.translate(-0.185, 1.265, 0); const legs = new T.BoxGeometry(0.42, 0.15, 0.34); legs.translate(0.17, 0.6, 0);
  const all = merge([torso, arm, arm2, legs]), mk = (g, m) => { const i = new T.InstancedMesh(g, m, 198); i.frustumCulled = false; i.castShadow = false; ACF.add(i); return i; };
  const body = mk(all, mStd('#ffffff', { roughness: 0.75 })), hd = mk(head, mStd('#ffffff', { roughness: 0.7 })), hr = mk(hair, mStd('#ffffff', { roughness: 0.9 })), gh = mk(merge([torso, head, legs]), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false })); gh.renderOrder = 4;
  const SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa']; for (let i = 0; i < 198; i++) { hd.setColorAt(i, lin(SK[(i * 7 + (i >> 3)) % 5])); hr.setColorAt(i, lin(HA[(i * 5 + (i >> 2)) % 5])); }
  return { body, hd, hr, gh };
})();
let paxK = ''; const Z0 = new T.Matrix4().makeScale(0, 0, 0), WHITE = lin('#ffffff');
// s: wirklich belegt { Platz: 'a' | 'c' }, col(n): Farbe, g: { Platz: Farbe } durchsichtig
function drawPax(s, col, g, key) {
  if (key === paxK) return; paxK = key; const c = new T.Color();
  for (const q of LS.SEATL) { const n = q.n, k = s[n], a = k === 'c' ? 0.74 : 1; _m.compose(V(OX - q.X, E.FLY + (k === 'c' ? 0.12 : 0), q.y), new T.Quaternion(), V(a, a, a)); PAXI.body.setMatrixAt(n, k ? _m : Z0); PAXI.hd.setMatrixAt(n, k ? _m : Z0); PAXI.hr.setMatrixAt(n, k ? _m : Z0); c.copy(lin(col(n))); if (n % 3) c.lerp(WHITE, (n % 3) * 0.1); PAXI.body.setColorAt(n, c); const h = g && g[n]; _m.makeTranslation(OX - q.X, E.FLY, q.y); PAXI.gh.setMatrixAt(n, h ? _m : Z0); PAXI.gh.setColorAt(n, lin(h || '#ffffff')); }
  for (const k in PAXI) { PAXI[k].instanceMatrix.needsUpdate = true; if (PAXI[k].instanceColor) PAXI[k].instanceColor.needsUpdate = true; }
}
/* ---------- Leuchtkörper: Kabine, Frachträume, Zonen ---------- */
const glowM = (c, o) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
const GB = {}; { const box = (id, X0, X1, y0, y1, w, c) => { const g = group(ACF), b = new T.BoxGeometry(X1 - X0, y1 - y0, w), m = mesh(b, glowM(c, 0.2), g, [OX - (X0 + X1) / 2, (y0 + y1) / 2, 0]), e = new T.LineSegments(new T.EdgesGeometry(b), new T.LineBasicMaterial({ color: lin(c).multiplyScalar(1.6), transparent: true, opacity: 0.95 })); m.add(e); m.renderOrder = 6; g.visible = false; g.m = m; g.e = e; GB[id] = g; };
  box('cabin', 5.7, 35.0, E.FLY + 0.02, E.FLY + 2.0, 3.5, C.mag); R.HOLDS.forEach((h, i) => box(i ? 'h4' : 'h1', h.X0, h.X1, E.CFLY, E.FLY - 0.16, 2.5, C.mag)); R.ZONES.forEach((z, i) => box('z' + LS.ZN[i], z.X0, z.X1, E.FLY + 0.02, E.FLY + 1.7, 3.5, ZC[i])); }
const ZFL = R.ZONES.map((z, i) => { const m = mesh(new T.BoxGeometry(z.X1 - z.X0, 0.02, 3.5), glowM(ZC[i], 0.4), ACF, [OX - (z.X0 + z.X1) / 2, E.FLY + 0.015, 0]); return m; });
/* ---------- Schwerpunkt: gedruckt (weiss) und wirklich (orange, CGB aus beladung/) ---------- */
const CG0 = group(ACF); { mesh(new T.SphereGeometry(0.3, 28, 18), mStd('#f4f7fb', { roughness: 0.3, emissive: '#dfe8f4', emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }), CG0); mesh(new T.TorusGeometry(0.42, 0.035, 10, 40), mStd('#0b2350'), CG0); }
const CGY = 3.75, CGR = mesh(new T.TorusGeometry(0.62, 0.05, 10, 48), new T.MeshBasicMaterial({ color: lin(C.cg).multiplyScalar(1.7) }), ACF);
for (const o of CGB.children) { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 8; } CGR.material.depthTest = false; CGR.material.transparent = true; CGR.renderOrder = 8;
for (const o of CG0.children) { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 7; }
/* ---------- Funken am Heck ---------- */
const SPK = new T.InstancedMesh(new T.BoxGeometry(0.4, 0.035, 0.035), new T.MeshBasicMaterial({ color: new T.Color(4, 2.1, 0.5) }), 90); SPK.frustumCulled = false; SPK.visible = false; scene.add(SPK); const SPD = Array.from({ length: 90 }, () => [rnd(), rnd() - 0.5, rnd(), 0.5 + rnd()]);
