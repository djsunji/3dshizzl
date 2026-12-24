// Der Simulator: Beine, Plattform, Hülle, Cockpit des A321neo, Hohlspiegel, Bildschirm, Projektoren, Arbeitsplatz des Lehrers, Menschen.
const SIM = group(scene, [0, R.HEX.y0, 0]), PLAT = group(SIM);                                      // PLAT folgt der Pose
const tmpM = new T.Matrix4();
const poseMat = (q, o) => { const [x, y, z] = [0, 1, 2].map(i => R.rot([+(i === 0), +(i === 1), +(i === 2)], q[3], q[4], q[5])); o.matrix.makeBasis(V(...x), V(...y), V(...z)).setPosition(q[0], q[1] + R.HEX.H, q[2]); o.matrixAutoUpdate = false; o.matrixWorldNeedsUpdate = true; };
const CKO = V(R.EYE[0] - 18.35, R.EYE[1] - 4.685, 0);                                              // Nullpunkt des Flugzeugs im Rahmen der Plattform
/* ---------- Werkstoffe ---------- */
const MM = { white: mStd('#f3f6f9', { roughness: 0.42 }), inner: mStd('#39424e', { roughness: 0.9, side: T.DoubleSide }), frame: mStd('#5d6977', { roughness: 0.45, metalness: 0.5 }), deck: mStd('#3f4853', { roughness: 0.75 }), blue: mStd('#123a8c', { roughness: 0.4 }), barrel: mStd('#e8edf2', { roughness: 0.35, metalness: 0.2 }), motor: mStd('#1f5fbf', { roughness: 0.45 }), rod: mStd('#dfe4e9', { metalness: 1, roughness: 0.12 }), joint: mStd('#4a5460', { metalness: 0.7, roughness: 0.35 }), seat: mStd('#2c3a55', { roughness: 0.8 }) };
/* ---------- Beine ---------- */
const beam = (parent, a, b, r, mat, box) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), m = mesh(box ? new T.BoxGeometry(r * 2, L, r * 2) : new T.CylinderGeometry(r, r, L, 14), mat, parent); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const LEGS = R.BASE.map((b, i) => {
  const g = group(SIM, b), BL = R.LMIN - 0.42;
  mesh(new T.CylinderGeometry(0.135, 0.135, BL - 0.25, 28), MM.barrel, g, [0, 0.25 + (BL - 0.25) / 2, 0]); mesh(new T.CylinderGeometry(0.165, 0.165, 0.12, 28), MM.joint, g, [0, BL, 0]); mesh(new T.CylinderGeometry(0.15, 0.1, 0.22, 24), MM.joint, g, [0, 0.16, 0]);
  mesh(new T.CylinderGeometry(0.105, 0.105, 0.6, 24), MM.motor, g, [0.24, 0.62, 0]); mesh(new T.BoxGeometry(0.42, 0.13, 0.24), MM.joint, g, [0.11, 0.28, 0]);
  const rm = mStd('#19c37d', { emissive: '#19c37d', emissiveIntensity: 0.25, roughness: 0.6 }), ring = mesh(new T.CylinderGeometry(0.172, 0.172, 0.09, 28), rm, g, [0, BL - 0.16, 0]), rod = mesh(new T.CylinderGeometry(0.075, 0.075, 1, 24), MM.rod, g), top = mesh(new T.SphereGeometry(0.13, 20, 14), MM.joint, g);
  mesh(new T.SphereGeometry(0.14, 20, 14), MM.joint, SIM, b);
  return { g, rod, top, ring, rm, BL, b: V(...b) };
});
for (let i = 0; i < 3; i++) { const a = R.BASE[i * 2], b = R.BASE[i * 2 + 1], c = V((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2), m = mesh(new T.CylinderGeometry(0.75, 0.85, 0.2, 40), HM.conc, SIM, [c.x, -0.12, c.z]); void m; mesh(new T.CylinderGeometry(0.55, 0.6, 0.08, 32), MM.joint, SIM, [c.x, -0.02, c.z]); }
const cGreen = lin('#19c37d'), cAmber = lin('#f5a51b'), cRed = lin('#f0384f'), YU = V(0, 1, 0);
const LEGU = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
function setPose(q) {
  poseMat(q, PLAT); const L = R.legs(q); SIM.updateMatrixWorld(true);
  LEGS.forEach((l, i) => { const p = V(...R.joint(q, i)), d = p.clone().sub(l.b), n = d.length(), u = clamp((L[i] - R.LMIN) / R.HEX.stroke, 0, 1), k = Math.abs(u - 0.5) * 2; LEGU[i] = u; l.g.quaternion.setFromUnitVectors(YU, d.divideScalar(n)); l.rod.scale.y = n - l.BL; l.rod.position.y = l.BL + (n - l.BL) / 2; l.top.position.y = n; const c = k > 0.985 ? cRed : k > 0.8 ? cAmber : cGreen; l.rm.color.copy(c); l.rm.emissive.copy(c); });
  cutUpdate();
}
/* ---------- Schnitt: die linke Hälfte der Hülle fehlt; die Ebene fährt mit der Plattform mit ---------- */
const CUTL = new T.Plane(V(0, 0, 1), 0.98), CUTW = new T.Plane(), CUTB = new T.Plane(V(1, 0, 0), 2.25), CUTR = new T.Plane(), CUTS = new Set(); let cutOn = null;
function cutUpdate() { CUTW.copy(CUTL).applyMatrix4(tmpM.multiplyMatrices(SIM.matrixWorld, PLAT.matrix)); CUTR.copy(CUTB).applyMatrix4(tmpM); }
/* ---------- Plattform ---------- */
const DECK = group(PLAT);
for (let i = 0; i < 3; i++) { const p = R.PLATE, a = p[i * 2], b = p[i * 2 + 1], c = p[(i * 2 + 2) % 6]; beam(DECK, a, b, 0.11, MM.frame, true); beam(DECK, b, c, 0.09, MM.frame, true); }
mesh(new T.BoxGeometry(5.0, 0.16, 3.5), MM.deck, DECK, [-0.55, 0.23, 0]); mesh(new T.BoxGeometry(4.9, 0.06, 3.4), mStd('#59636f', { roughness: 0.9 }), DECK, [-0.55, 0.385, 0]);
for (const z of [-1.2, 0, 1.2]) beam(DECK, [-3, 0.1, z], [3.75, 0.1, z], 0.07, MM.frame, true); for (const x of [2.6, 3.7]) beam(DECK, [x, 0.1, -2.1], [x, 0.1, 2.1], 0.06, MM.frame, true);
for (const z of [-1.2, 1.2]) beam(DECK, [1.5, -0.02, z], [3.65, 0.06, z], 0.05, MM.frame);
/* ---------- Hülle: Umriss von oben, nach vorn eine Trommel für den Spiegel ---------- */
const SHELL = group(PLAT), ROOF = group(PLAT);
(function () {
  const out = (r, wz, xb) => { const s = new T.Shape(), a0 = 97 * DEG; s.moveTo(xb, -wz + 0.25); s.quadraticCurveTo(xb, -wz, xb + 0.25, -wz); s.lineTo(-0.75, -wz); s.quadraticCurveTo(-0.2, -wz, R.EYE[0] + r * Math.cos(a0) - 0.1, -r * Math.sin(a0)); for (let i = 0; i <= 60; i++) { const a = -a0 + 2 * a0 * i / 60; s.lineTo(R.EYE[0] + r * Math.cos(a), r * Math.sin(a)); } s.quadraticCurveTo(-0.2, wz, -0.75, wz); s.lineTo(xb + 0.25, wz); s.quadraticCurveTo(xb, wz, xb, wz - 0.25); s.closePath(); return s; };
  const lay = (g, y) => { g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; };             // Form (x, z) → Boden, Dicke nach unten
  const Y0 = 0.12, Y1 = 4.05, W = 3.62;
  const o = out(W, 1.85, -3.02), i = out(W - 0.07, 1.78, -2.95); o.holes.push(new T.Path(i.getPoints(40).reverse()));
  const rm = [MM.white, MM.white]; const wall = mesh(lay(new T.ExtrudeGeometry(o, { depth: Y1 - Y0, bevelEnabled: false, curveSegments: 24 }), Y1), rm, SHELL);
  const liner = mesh(lay(new T.ExtrudeGeometry((() => { const a = out(W - 0.075, 1.775, -2.945); a.holes.push(new T.Path(out(W - 0.09, 1.76, -2.93).getPoints(40).reverse())); return a; })(), { depth: Y1 - Y0 - 0.02, bevelEnabled: false, curveSegments: 24 }), Y1 - 0.01), MM.inner, SHELL);
  const st = (y, h, m) => mesh(lay(new T.ExtrudeGeometry((() => { const a = out(W + 0.012, 1.862, -3.032); a.holes.push(new T.Path(out(W - 0.02, 1.83, -3.0).getPoints(40).reverse())); return a; })(), { depth: h, bevelEnabled: false, curveSegments: 24 }), y), m, SHELL); st(1.35, 0.42, MM.blue); st(0.86, 0.07, mStd('#d9a441', { roughness: 0.4 }));
  mesh(lay(new T.ExtrudeGeometry(out(W - 0.12, 1.73, -2.9), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.13, bevelSegments: 5, curveSegments: 24 }), Y1 + 0.12), MM.white, ROOF);
  // Schriftzug auf beiden Seiten der Trommel
  const k = canvasTex(1024, 176), g = k.g; g.textBaseline = 'middle'; g.font = '800 128px ' + FONT; g.fillStyle = '#0b2350'; g.fillText('ATPL', 16, 70); const w = g.measureText('ATPL').width; g.fillStyle = '#1d6fe0'; g.fillText('Ready', 18 + w, 70); g.fillStyle = '#5a6b80'; g.font = '600 40px ' + FONT; g.fillText('A321neo full flight simulator', 22, 150);
  for (const s of [-1, 1]) { const L = 58 * DEG, m = mesh(new T.CylinderGeometry(W + 0.02, W + 0.02, 0.63, 40, 1, true, (s < 0 ? 180 - 40 : 40) * DEG - L / 2, L), new T.MeshBasicMaterial({ map: k.t, transparent: true, toneMapped: false }), s > 0 ? SHELL : ROOF, [R.EYE[0], 2.75, 0]); m.userData.decal = true; }
  // Türe hinten
  mesh(new T.BoxGeometry(0.03, 2.05, 0.95), mStd('#c4ced9'), SHELL, [-3.04, 1.46, 0]);
  [wall, liner].forEach(m => [].concat(m.material).forEach(q => CUTS.add(q))); CUTS.add(MM.blue); SHELL.traverse(m => { if (m.isMesh) [].concat(m.material).forEach(q => CUTS.add(q)); });
})();
// die weisse Farbe wird auch anderswo gebraucht: eigene Fassung für die Teile, die ganz bleiben
const WHITE2 = MM.white.clone();
/* ---------- Spiegel, Bildschirm, Projektoren ---------- */
const VIS = group(PLAT), MC0 = V(...R.MIR.c);
const patch = (r, a0, a1, e0, e1, na, ne) => { const p = [], ix = [], n = []; for (let j = 0; j <= ne; j++) for (let i = 0; i <= na; i++) { const a = lerp(a0, a1, i / na) * DEG, e = lerp(e0, e1, j / ne) * DEG, d = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)]; p.push(R.MIR.c[0] + r * d[0], R.MIR.c[1] + r * d[1], R.MIR.c[2] + r * d[2]); n.push(...d); if (i < na && j < ne) { const k = j * (na + 1) + i; ix.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; };
const ME = [-41, 5];                                                                               // Höhenwinkel des Spiegels um seine Mitte (Auge liegt 1 m tiefer)
const mirM = worldMat('mirror'), MIRROR = mesh(patch(R.MIR.r, -100, 100, ME[0], ME[1], 120, 24), mirM, VIS); CUTS.add(mirM);
const backM = mStd('#aeb9c5', { roughness: 0.5, metalness: 0.4 }); mesh(patch(R.MIR.r + 0.045, -100, 100, ME[0], ME[1], 120, 16), backM, VIS); CUTS.add(backM);
const rimM = mStd('#8895a4', { roughness: 0.4, metalness: 0.6, side: T.DoubleSide }); CUTS.add(rimM);
for (const e of ME) { const p = [], ix = []; for (let i = 0; i <= 120; i++) for (const r of [R.MIR.r - 0.01, R.MIR.r + 0.05]) { const a = lerp(-100, 100, i / 120) * DEG; p.push(MC0.x + r * Math.cos(e * DEG) * Math.cos(a), MC0.y + r * Math.sin(e * DEG), r * Math.cos(e * DEG) * Math.sin(a)); } for (let i = 0; i < 120; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, rimM, VIS); }
for (let a = 0; a <= 90; a += 22.5) { const c = Math.cos(a * DEG), s = Math.sin(a * DEG), P = e => [MC0.x + 3.36 * Math.cos(e * DEG) * c, MC0.y + 3.36 * Math.sin(e * DEG), 3.36 * Math.cos(e * DEG) * s]; beam(VIS, P(-40), [P(-40)[0] * 0.99, 0.2, P(-40)[2] * 0.99], 0.035, MM.frame); }
const scrM = worldMat('screen'), SCREEN = mesh(patch(R.MIR.r * 0.5, -92, 92, -18, 21, 90, 12), scrM, VIS); const scrB = mStd('#cfd8e2', { roughness: 0.6, side: T.BackSide }); mesh(patch(R.MIR.r * 0.5 - 0.004, -92, 92, -18, 21, 90, 12), scrB, VIS);
const PROJ = [-0.62, 0, 0.62].map((z, i) => { const g = group(VIS, [-0.55, 3.3, z]); g.rotation.y = -(i - 1) * 0.75; mesh(new T.BoxGeometry(0.62, 0.26, 0.42), mStd('#20262e', { roughness: 0.4 }), g); mesh(new T.CylinderGeometry(0.075, 0.09, 0.16, 24), MM.joint, g, [0.38, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.CircleGeometry(0.066, 24), new T.MeshBasicMaterial({ color: 0xdff0ff, toneMapped: false }), g, [0.462, 0, 0], [0, Math.PI / 2, 0]); return g; });
beam(VIS, [-0.75, 3.12, -1.15], [-0.75, 3.12, 1.15], 0.05, MM.frame, true); for (const z of [-1.1, 1.1]) { beam(VIS, [-0.75, 0.4, z * 1.5], [-0.75, 3.12, z], 0.035, MM.frame); beam(VIS, [-0.75, 3.12, z], [0.85, 2.2, z * 1.44], 0.03, MM.frame); }
/* ---------- Cockpit des A321neo ---------- */
let E; try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACF = E.ROOT, CK = group(PLAT, CKO.toArray()); if (E.pose) E.pose({ gear: 0, conf: 0 });
/* Kleines Flugzeug aus denselben Netzen: Haut, Flügel, Triebwerke, Fahrwerk */
const MINI = group(scene), MINIB = group(MINI), GEARP = [], MS = 1 / 7;
(function () {
  const poseTo = on => { if (E.pose) E.pose({ gear: on, conf: 2 }); }; poseTo(1); for (const k in E.G) E.G[k].visible = ['skin', 'surf', 'doorP', 'eng', 'gear', 'nav'].includes(k); ACF.updateMatrixWorld(true); const gear = new Set(); E.G.gear.each(o => gear.add(o));
  ACF.traverseVisible(o => { if (!o.isMesh) return; const m = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, o.material, o.count) : new T.Mesh(o.geometry, o.material); if (o.isInstancedMesh) m.instanceMatrix = o.instanceMatrix; m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.raycast = () => {}; MINIB.add(m); if (gear.has(o)) GEARP.push(m); });
  MINIB.scale.setScalar(MS); poseTo(1);
})();
const NOSE = ['rumpf', 'radom'];
function showCk(nose) { for (const c of E.comps) c.g.visible = c.id === 'cockpit' || (nose && NOSE.includes(c.id)); for (const o of E.pickables) if (o.userData.pid === 'bulk' || o.userData.sub === 'Fire extinguisher') o.visible = !!nose; }
showCk(false);
// lose Kleinteile ausserhalb des Cockpits (Ablässe, Notturbine) bleiben weg
{ ACF.updateMatrixWorld(true); const b = new T.Box3(); ACF.traverse(o => { if (!o.isMesh) return; let v = true; for (let q = o; q && q !== ACF.parent; q = q.parent) if (!q.visible) { v = false; break; } if (!v) return; b.setFromObject(o); if (b.min.y < 3.3 || b.min.x < 16.5) o.visible = false; }); }
ACF.traverse(o => { if (o.isSprite) o.visible = false; o.raycast = () => {}; }); CK.add(ACF); ACF.updateMatrixWorld(true);
/* ---------- Menschen ---------- */
const GM = makeGlasmensch(T, { low: matchMedia('(pointer:coarse)').matches, linear: true });
const CREW = [GM.person({ tint: '#8fc0ff', stripes: 4, headset: true }), GM.person({ tint: '#74dcc6', stripes: 3, headset: true })];
CREW.forEach((g, i) => { ACF.add(g); g.position.set(18.15, 3.815, i ? 0.56 : -0.56); });
const HANDS = [[V(0.3, 0.335, -0.48), V(0.35, 0.185, 0.36)], [V(0.35, 0.185, -0.36), V(0.3, 0.335, 0.48)]], HEADR = [0, 0];
function poseCrew(fx, fz) { CREW.forEach((g, i) => { const l = clamp(-fx * 0.012, -0.03, 0.07); HEADR[i] += (clamp(-fx * 0.045, -0.16, 0.2) - HEADR[i]) * 0.2; GM.pose(g, { lean: l, head: [clamp(fz * 0.03, -0.2, 0.2), 0, -HEADR[i] - 0.06], hands: HANDS[i] }); }); }
poseCrew(0, 0);
const TEACH = GM.person({ tint: '#ffc36b', headset: true }); PLAT.add(TEACH); TEACH.position.set(-1.72, 0.93, 0.18); GM.pose(TEACH, { head: [0, 0.3, 0.05], hands: [V(0.36, 0.2, -0.16), V(0.5, 0.28, 0.28)] });
const TECH = GM.person({ tint: '#c9b6ff', stand: true }); HALL.add(TECH); TECH.position.set(-6.3, 2.66 + 0.93, 1.5);
/* ---------- Arbeitsplatz des Lehrers ---------- */
const IOS = group(PLAT), iosT = canvasTex(1024, 512);
(function () {
  const s = (w, h, d, x, y, z, rz) => mesh(new T.BoxGeometry(w, h, d), MM.seat, IOS, [x, y, z], [0, 0, rz || 0]); s(0.5, 0.12, 0.5, -1.64, 0.87, 0.18); s(0.11, 0.62, 0.48, -1.93, 1.2, 0.18, 0.12); s(0.09, 0.2, 0.28, -1.99, 1.62, 0.18, 0.12); mesh(new T.CylinderGeometry(0.05, 0.05, 0.4, 16), MM.joint, IOS, [-1.64, 0.61, 0.18]); mesh(new T.CylinderGeometry(0.26, 0.28, 0.05, 28), MM.joint, IOS, [-1.64, 0.44, 0.18]);
  const c = group(IOS, [-1.02, 1.0, 0.62]); c.rotation.y = -0.45; mesh(new T.BoxGeometry(0.5, 0.05, 1.0), WHITE2, c, [-0.05, 0.02, 0]); for (const z of [-0.45, 0.45]) mesh(new T.BoxGeometry(0.4, 0.56, 0.05), WHITE2, c, [0, -0.28, z]);
  const sm = new T.MeshBasicMaterial({ map: iosT.t, toneMapped: false }); const mon = mesh(new T.BoxGeometry(0.05, 0.42, 0.96), MM.joint, c, [0.17, 0.3, 0], [0, 0, -0.18]); mesh(new T.PlaneGeometry(0.92, 0.38), sm, mon, [-0.028, 0, 0], [0, -Math.PI / 2, 0]);
})();
let iosK = null; function drawIOS(k) {
  if (k === iosK) return; iosK = k; const g = iosT.g; g.fillStyle = '#0d1624'; g.fillRect(0, 0, 1024, 512); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#14243c'; g.fillRect(16, 16, 480, 480); g.strokeStyle = '#33d3ff'; g.lineWidth = 5; g.beginPath(); g.moveTo(80, 420); g.lineTo(430, 90); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.moveTo(290, 222); g.lineTo(360, 156); g.stroke(); g.fillStyle = '#ffdf1f'; g.beginPath(); g.arc(170, 335, 12, 0, TAU); g.fill();
  [['FREEZE', '#c4271d', 'frz'], ['REPOSITION', '#1f5fbf', 'rep'], ['ENGINE FAIL', '#1f5fbf', 'eng'], ['WIND 28 KT', '#1f5fbf', 'wnd'], ['FOG 125 M', '#1f5fbf', 'fog'], ['MOTION', '#12805c', 'mot'], ['STEEP TURN', '#1f5fbf', 'st'], ['REPLAY', '#1f5fbf', 'rp']].forEach(([t, c, id], i) => { const x = 516 + (i % 2) * 250, y = 16 + ((i / 2) | 0) * 122; g.fillStyle = id === k ? '#f2a516' : id === 'mot' && k === 'off' ? '#5a6474' : c; g.fillRect(x, y, 240, 112); g.fillStyle = '#fff'; g.font = '700 31px ' + FONT; g.fillText(t, x + 120, y + 58); }); iosT.t.needsUpdate = true;
}
drawIOS('');
/* ---------- Offen oder geschlossen ---------- */
function setOpen(on) { // 2 = zusätzlich ohne Rückwand (Blick über die Schulter des Instruktors)
  if (on === cutOn) return; cutOn = on; ROOF.visible = !on; CUTS.forEach(m => { m.clippingPlanes = on === 2 ? [CUTW, CUTR] : on ? [CUTW] : null; m.needsUpdate = true; }); }
