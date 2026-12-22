// Ölkreislauf, auseinandergezogen auf einer Ebene: Tank, Druckpumpe mit Überdruckventil, Filter mit Umgehung, Lagerkammer mit Kugellager und
// Labyrinthdichtungen, Magnetstopfen, Rückförderpumpe, Kühler mit Treibstoff. Alles vorn aufgeschnitten. Masse frei gewählt, y nach oben.
const OILG = group(scene), OF = {}, OFLOOR = -4.35;
const O_OIL = '#f0a51e', O_HOT = '#d9541a', PR = 0.2;
const along = (g, axis) => { if (axis === 'x') g.rotation.z = -Math.PI / 2; else if (axis === 'z') g.rotation.x = Math.PI / 2; return g; };
const half = { a0: Math.PI / 2, len: Math.PI };
/* Gehäuse einer Zahnradpumpe: Langloch, vorn offen */
function pumpCase(x, y, r, gap, d, mat) {
  const s = (w, sh) => { const q = r + w; sh.absarc(0, gap, q, 0, Math.PI, false); sh.absarc(0, -gap, q, Math.PI, TAU, false); sh.closePath(); return sh; }, o = s(0.2, new T.Shape()); o.holes.push(s(0.03, new T.Path()));
  const g = group(OILG, [x, y, 0]), m = new T.Mesh(new T.ExtrudeGeometry(o, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 30 }), [MATS.cut, mat]); m.position.z = -d / 2; shadow(m); g.add(m);
  const b = new T.Mesh(new T.ExtrudeGeometry(s(0.2, new T.Shape()), { depth: 0.14, bevelEnabled: false, curveSegments: 30 }), mat); b.position.z = -d / 2 - 0.15; shadow(b); g.add(b);
  const A = gear(r * 0.86, 14, d * 0.86, MATS.shaft), B = gear(r * 0.86, 14, d * 0.86, M.brass); A.position.set(0, gap, 0); B.position.set(0, -gap, 0); g.add(A, B); return { g, A, B };
}
const OB = (function () {
  const B = {};
  // Tank
  add(OILG, rev([[0, -1.3], [1.05, -1.3], [1.2, -1.15], [1.2, 2.1], [1.02, 2.35], [0.3, 2.42], [0.3, 2.62], [0.2, 2.62], [0.2, 2.3], [0.92, 2.2], [1.06, 2.05], [1.06, -1.05], [0.95, -1.16], [0, -1.16]], MATS.cast, half), [-5.4, 0.5, 0]);
  B.oil = mesh(new T.CylinderGeometry(1.04, 1.04, 1, 48), MATS.oilG, OILG); B.oil.renderOrder = 2; B.top = mesh(new T.CylinderGeometry(1.04, 1.04, 0.02, 48), mStd('#ffc04a', { roughness: 0.15, metalness: 0.1 }), OILG);
  for (let i = 0; i <= 4; i++) rbox(OILG, i % 2 ? 0.16 : 0.26, 0.035, 0.03, M.white, [-6.32 + (i % 2 ? 0 : 0.05), -0.62 + i * 0.67, 0.12], null, 0.01, 0.005);
  add(OILG, rev([[0, 0], [0.42, 0], [0.42, 0.16], [0.3, 0.22], [0, 0.22]], M.dark, { seg: 32 }), [-5.4, 3.1, 0]);
  // Leitungen
  const pipeO = (n, pts, tint, o) => { const c = way(pts, 0.42); duct(OILG, c, PR, tint, Object.assign({ bands: false }, o)); return c; };
  const cS = pipeO('s', [[-5.4, -0.75, 0], [-5.4, -2.3, 0], [-3.95, -2.3, 0]], O_OIL), cP = pipeO('p', [[-2.65, -2.3, 0], [-0.72, -2.3, 0]], O_OIL), cR = pipeO('r', [[-1.95, -2.3, 0], [-1.95, -3.55, 0], [-4.6, -3.55, 0], [-4.6, -2.3, 0]], O_OIL), cB = pipeO('b', [[-1.15, -2.3, 0], [-1.15, -1.05, 0], [1.15, -1.05, 0], [1.15, -2.3, 0]], O_OIL);
  const cO = pipeO('o', [[0.72, -2.3, 0], [7.1, -2.3, 0], [7.1, 3.3, 0], [4.5, 3.3, 0], [4.5, 2.5, 0]], O_OIL), cH = pipeO('h', [[4.5, -0.6, 0], [4.5, -1.25, 0], [2.75, -1.25, 0], [2.75, 2.5, 0], [1.95, 2.5, 0]], O_HOT), cK = pipeO('k', [[0.65, 2.5, 0], [-0.25, 2.5, 0]], O_HOT), cT = pipeO('t', [[-3.05, 2.5, 0], [-3.7, 2.5, 0], [-3.7, 3.7, 0], [-4.75, 3.7, 0], [-4.75, 2.3, 0]], O_OIL);
  B.P1 = pumpCase(-3.3, -2.3, 0.5, 0.43, 0.8, MATS.nickel); B.P2 = pumpCase(1.3, 2.5, 0.5, 0.43, 0.9, MATS.nickel);
  // Überdruckventil: Kugel auf dem Sitz, Feder drückt zu
  add(OILG, along(rev([[0.2, -0.5], [0.36, -0.5], [0.36, 0.55], [0.2, 0.55]], MATS.nickel, half), 'x'), [-3.1, -3.55, 0]); add(OILG, along(rev([[0.12, -0.05], [0.24, -0.05], [0.24, 0.05], [0.12, 0.05]], M.brass, half), 'x'), [-2.72, -3.55, 0]);
  B.ball = mesh(new T.SphereGeometry(0.16, 24, 16), M.chrome, OILG); shadow(B.ball); B.spr = along(helix(0.12, 0.42, 5, 0.022, MATS.bolt), 'x'); B.spr.position.set(-3.52, -3.55, 0); OILG.add(B.spr);
  // Filter mit Umgehungsventil und Warnstift
  add(OILG, rev([[0, -1.55], [0.72, -1.55], [0.88, -1.4], [0.88, 0.42], [0.96, 0.42], [0.96, 0.72], [0, 0.72], [0, 0.56], [0.76, 0.56], [0.76, -1.36], [0.68, -1.43], [0, -1.43]], MATS.cast, half), [0, -2.3, 0]);
  { const s = new T.Shape(), n = 26; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, r = i % 2 ? 0.56 : 0.4; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r, 0); } const g = new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }); B.elM = mStd('#efe3bd', { roughness: 0.85, metalness: 0 }); const e = mesh(g, B.elM, OILG, [0, -3.58, 0], [-Math.PI / 2, 0, 0]); shadow(e); for (const y of [-3.62, -2.04]) mesh(new T.CylinderGeometry(0.6, 0.6, 0.08, 40), MATS.nickel, OILG, [0, y, 0]); }
  add(OILG, along(rev([[0.2, -0.32], [0.34, -0.32], [0.34, 0.32], [0.2, 0.32]], MATS.nickel, half), 'x'), [0, -1.05, 0]); B.byp = mesh(new T.CylinderGeometry(0.19, 0.19, 0.06, 28), M.brass, OILG, [-0.1, -1.05, 0], [0, 0, Math.PI / 2]); B.bspr = along(helix(0.12, 0.34, 4, 0.02, MATS.bolt), 'x'); B.bspr.position.set(-0.05, -1.05, 0); OILG.add(B.bspr);
  B.pop = mesh(new T.CylinderGeometry(0.09, 0.09, 0.3, 20), M.red, OILG, [0.72, -1.6, 0.35]);
  // Lagerkammer
  const X = 4.5, Y = 0.95, sh = new T.Group(); sh.position.set(X, Y, 0); OILG.add(sh); B.sh = sh;
  add(sh, along(rev([[0.24, -2.15], [0.46, -2.15], [0.46, 2.0], [0.24, 2.0]], MATS.shaft, { seg: 48 }), 'x')); for (const e of [-1.62, 1.62]) for (let i = -2; i <= 2; i++) add(sh, along(rev([[0.45, -0.02], [0.63, -0.012], [0.63, 0.012], [0.45, 0.02]], MATS.shaft, { seg: 40 }), 'x'), [e + i * 0.1, 0, 0]);
  add(sh, along(rev([[0.46, -0.3], [0.68, -0.3], [0.68, -0.18], [0.64, 0], [0.68, 0.18], [0.68, 0.3], [0.46, 0.3]], M.chrome, { seg: 48 }), 'x')); for (const a of [0.4, 2.5, 4.6]) mesh(new T.CylinderGeometry(0.05, 0.05, 4.18, 10), M.red, sh, [-0.06, 0.462 * Math.cos(a), 0.462 * Math.sin(a)], [0, 0, Math.PI / 2]);
  B.balls = new T.InstancedMesh(new T.SphereGeometry(0.205, 24, 16), M.chrome.clone(), 11); B.balls.material.emissive = lin('#ff3a08'); B.balls.castShadow = true; B.balls.position.set(X, Y, 0); OILG.add(B.balls);
  add(OILG, along(rev([[1.06, -0.3], [1.28, -0.3], [1.28, 0.3], [1.06, 0.3], [1.06, 0.18], [1.1, 0], [1.06, -0.18]], M.steel, half), 'x'), [X, Y, 0]);
  add(OILG, along(rev([[0.66, -1.95], [1.0, -1.95], [1.55, -1.45], [1.78, -1.2], [1.78, 1.2], [1.55, 1.45], [1.0, 1.95], [0.66, 1.95], [0.66, 1.3], [0.9, 1.3], [1.6, 1.02], [1.6, 0.3], [1.28, 0.3], [1.28, -0.3], [1.6, -0.3], [1.6, -1.02], [0.9, -1.3], [0.66, -1.3]], MATS.cast, half), 'x'), [X, Y, 0]);
  B.pool = mesh(new T.BoxGeometry(1.5, 0.12, 0.7), MATS.oilG, OILG, [X, Y - 1.45, -0.3]);
  // Magnetstopfen mit Spänen
  add(OILG, along(rev([[0, -0.5], [0.13, -0.5], [0.13, -0.05], [0.26, -0.05], [0.26, 0.22], [0, 0.22]], M.brass, { seg: 28 }), 'x'), [3.32, 0.7, 0], [0, 0, -Math.PI / 2]); { const n = 34, im = new T.InstancedMesh(new T.TetrahedronGeometry(0.055), M.chrome, n), o = new T.Object3D(), r = rng(9); B.chips = im; B.cM = []; for (let i = 0; i < n; i++) { const a = r() * TAU, q = 0.13 + r() * 0.1; o.position.set(2.78 + r() * 0.26, 0.7 + Math.cos(a) * q, Math.sin(a) * q); o.rotation.set(r() * 6, r() * 6, 0); o.scale.setScalar(0.6 + r() * 0.8); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } OILG.add(im); }
  // Kühler: Öl um die Röhren, Treibstoff darin
  add(OILG, along(rev([[0, -1.45], [0.72, -1.45], [0.72, 1.45], [0, 1.45], [0, 1.3], [0.6, 1.3], [0.6, -1.3], [0, -1.3]], MATS.alu || M.alu, half), 'x'), [-1.65, 2.5, 0]);
  for (const [y, z] of [[0, 0], [0.33, 0], [-0.33, 0], [0.17, -0.3], [-0.17, -0.3], [0.45, -0.22], [-0.45, -0.22]]) mesh(new T.CylinderGeometry(0.085, 0.085, 2.6, 18), MATS.fuel, OILG, [-1.65, 2.5 + y, z], [0, 0, Math.PI / 2]).castShadow = true;
  for (const x of [-2.4, -1.65, -0.9]) mesh(new T.CylinderGeometry(0.58, 0.58, 0.04, 40, 1, false, Math.PI / 2, Math.PI), MATS.nickel, OILG, [x, 2.5 + (x === -1.65 ? 0.12 : -0.12), 0], [0, 0, Math.PI / 2]);
  hose(OILG, [[-0.5, 2.9, -0.35], [-0.5, 4.0, -0.35], [0.6, 4.0, -0.35]], 0.11, MATS.fuel, 0.3); hose(OILG, [[-2.8, 2.9, -0.35], [-2.8, 4.0, -0.35], [-3.4, 4.35, -0.35]], 0.11, MATS.fuel, 0.3);
  // Druckanzeige
  B.dial = canvasTex(256, 256); rod(OILG, [2.0, -2.15, 0], [2.0, -1.55, 0], 0.07, M.brass); add(OILG, rev([[0, -0.12], [0.62, -0.12], [0.62, 0.12], [0.55, 0.12], [0.55, 0.05], [0, 0.05]], M.dark, { seg: 48 }), [2.0, -0.98, 0.1], [Math.PI / 2, 0, 0]); mesh(new T.CircleGeometry(0.55, 48), new T.MeshBasicMaterial({ map: B.dial.t, toneMapped: false }), OILG, [2.0, -0.98, 0.17]);
  // Leck
  B.leak = flow(OILG, [new T.CatmullRomCurve3([V(7.25, 0.4, 0.15), V(7.7, 0.35, 0.3), V(7.95, -1.2, 0.35), V(8.0, -4.2, 0.35)]), new T.CatmullRomCurve3([V(7.25, 0.35, 0.15), V(7.5, 0.3, 0.45), V(7.62, -1.4, 0.55), V(7.65, -4.2, 0.55)])], { n: 40, size: 0.075, v: 4.5, rad: 0.05, col: O_OIL }); B.pud = mesh(new T.CircleGeometry(1, 40), mStd('#b9770c', { roughness: 0.1, metalness: 0.3 }), OILG, [7.8, OFLOOR + 0.02, 0.45], [-Math.PI / 2, 0, 0]);
  // Strömung
  const oF = (n, c, col, o) => { OF[n] = flow(OILG, c, Object.assign({ n: Math.max(8, Math.round((Array.isArray(c) ? c.length * 2 : c.getLength()) * 6)), size: 0.085, v: 1.5, rad: 0.1, col }, o)); };
  oF('s', cS, O_OIL); oF('p', cP, O_OIL); oF('r', cR, O_OIL); oF('b', cB, O_OIL); oF('o', cO, O_OIL); oF('h', cH, O_HOT); oF('k', cK, O_HOT); oF('t', cT, O_OIL); const q = (...p) => new T.CatmullRomCurve3(p.map(a => V(...a)));
  oF('g1', [q([-3.9, -2.3, 0.1], [-3.75, -1.6, 0.1], [-3.3, -1.32, 0.1], [-2.85, -1.6, 0.1], [-2.7, -2.3, 0.1]), q([-3.9, -2.3, 0.1], [-3.75, -3.0, 0.1], [-3.3, -3.28, 0.1], [-2.85, -3.0, 0.1], [-2.7, -2.3, 0.1])], O_OIL, { rad: 0.03, n: 22, size: 0.075 });
  oF('g2', [q([1.9, 2.5, 0.1], [1.75, 3.2, 0.1], [1.3, 3.48, 0.1], [0.85, 3.2, 0.1], [0.7, 2.5, 0.1]), q([1.9, 2.5, 0.1], [1.75, 1.8, 0.1], [1.3, 1.52, 0.1], [0.85, 1.8, 0.1], [0.7, 2.5, 0.1])], O_HOT, { rad: 0.03, n: 22, size: 0.075 });
  oF('f', [q([-0.75, -2.3, 0.1], [-0.68, -2.7, 0.2], [-0.5, -2.9, 0.3], [-0.1, -2.9, 0.2], [0, -2.2, 0.1], [0.72, -2.3, 0.1]), q([-0.75, -2.3, 0.1], [-0.68, -3.2, 0.2], [-0.5, -3.35, 0.3], [-0.1, -3.3, 0.2], [0, -2.2, 0.1], [0.72, -2.3, 0.1])], O_OIL, { n: 26, rad: 0.05, size: 0.075 });
  oF('j', [q([4.5, 2.5, 0.05], [4.2, 2.25, 0.35], [4.12, 1.85, 0.4]), q([4.5, 2.5, 0.05], [4.8, 2.25, 0.35], [4.88, 1.85, 0.4]), q([4.12, 1.85, 0.4], [3.6, 0.9, 1.0], [3.9, -0.3, 0.6], [4.45, -0.6, 0.1]), q([4.88, 1.85, 0.4], [5.4, 0.9, 1.0], [5.1, -0.3, 0.6], [4.55, -0.6, 0.1])], O_OIL, { n: 60, size: 0.07, rad: 0.06, v: 2 });
  oF('air', [-1, 1].flatMap(k => [q([X + k * 2.5, Y + 0.85, 0.1], [X + k * 1.9, Y + 0.56, 0.1], [X + k * 1.25, Y + 0.56, 0.1]), q([X + k * 2.5, Y - 0.85, 0.1], [X + k * 1.9, Y - 0.56, 0.1], [X + k * 1.25, Y - 0.56, 0.1])]), '#49b2ff', { n: 28, size: 0.08, rad: 0.03, v: 0.8 });
  oF('c', [q([-0.3, 2.5, 0.1], [-0.6, 2.05, 0.2], [-1.2, 2.95, 0.2], [-1.9, 2.05, 0.2], [-2.6, 2.95, 0.2], [-3.0, 2.5, 0.1]), q([-0.3, 2.5, 0.1], [-0.6, 2.95, 0.3], [-1.2, 2.1, 0.3], [-1.9, 2.95, 0.3], [-2.6, 2.1, 0.3], [-3.0, 2.5, 0.1])], O_HOT, { n: 34, rad: 0.05, size: 0.075 });
  oF('fu', [q([-1.0, 2.83, 0.12], [-1.2, 2.6, 0.35], [-1.9, 2.4, 0.4], [-3.0, 2.5, 0.15]), cT], '#ffe95a', { n: 40, rad: 0.09, size: 0.085 });
  OILG.traverse(shadow); return B;
})();
const oM = new T.Matrix4(); let oa = 0;
function tempO(t) { return '#' + cT.copy(lin('#f0a51e')).lerp(lin('#d9300c'), smooth(t, 95, 165)).lerp(lin('#7a5a1c'), smooth(-t, -40, 25)).convertLinearToSRGB().getHexString(); }
function placeOil(o, f, dt) {
  const B = OB, w = 0.35 + o.n2 / 100, fl = o.flow, h = clamp(o.q / R.QT, 0.02, 1.32) * 2.42; B.oil.scale.y = h; B.oil.position.set(-5.4, -0.64 + h / 2, 0); B.top.position.set(-5.4, -0.64 + h, 0);
  oa += dt * w * 3.4; const pd = f === 'pump' ? fl : 1; if (f === 'pump') { B.pa = (B.pa || 0) + dt * w * 3.4 * pd; } else B.pa = oa; B.P1.A.rotation.z = B.pa; B.P1.B.rotation.z = -B.pa + Math.PI / 14; B.P2.A.rotation.z = -oa * 1.2; B.P2.B.rotation.z = oa * 1.2 + Math.PI / 14; B.sh.rotation.x = oa * 2.2;
  const jig = f === 'brg' ? 0.02 * o.chip : 0; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + oa * 0.95; oM.makeTranslation(jig * Math.sin(oa * 21 + i), 0.87 * Math.cos(a) + jig * Math.sin(oa * 17), 0.87 * Math.sin(a)); B.balls.setMatrixAt(i, oM); } B.balls.instanceMatrix.needsUpdate = true; B.balls.material.emissiveIntensity = f === 'brg' ? 0.9 * o.chip : f === 'pump' || f === 'leak' ? 0.7 * smooth(o.T, 115, 155) : 0;
  B.ball.position.set(-2.93 - 0.2 * o.rel, -3.55, 0); B.spr.scale.y = 1 - 0.42 * o.rel; B.byp.position.x = -0.1 + 0.2 * o.by; B.bspr.position.x = -0.05 + 0.2 * o.by; B.bspr.scale.y = 1 - 0.5 * o.by; B.elM.color.copy(lin('#efe3bd')).lerp(lin('#3b2a14'), smooth(o.dp, 0.12, 1.0) * 0.9); B.pop.position.y = -1.6 + 0.24 * smooth(o.dp, 0.75, 0.95);
  B.chips.count = Math.round(34 * o.chip); B.chips.visible = B.chips.count > 0; B.pool.visible = fl > 0.1; const lk = f === 'leak' && o.t > R.T0 && o.q > 0.7; B.leak.on = lk; B.leak.v = 1; const pk = clamp((R.QT - o.q) / R.QT, 0, 1); B.pud.visible = f === 'leak' && o.t > R.T0 + 0.5; B.pud.scale.setScalar(0.15 + 1.0 * Math.sqrt(pk));
  const hot = tempO(o.T + 14), sup = tempO(o.T - 8), v = (0.5 + 0.7 * o.n2 / 100) * (f === 'cold' ? lerp(0.35, 1, smooth(o.T, -25, 50)) : 1); for (const n in OF) { const F = OF[n]; F.v = v * (n === 'air' ? 1 : fl); F.dens = n === 'air' ? 1 : clamp(fl, 0, 1); } for (const n of ['s', 'p', 'r', 'b', 'o', 'g1', 'f', 'j']) OF[n].set([[0, sup]]); for (const n of ['h', 'k', 'g2']) OF[n].set([[0, hot]]); OF.c.set([[0, hot], [1, f === 'cool' ? hot : sup]]); OF.t.set([[0, f === 'cool' ? hot : sup]]);
  OF.r.v = v * o.rel; OF.r.dens = o.rel; OF.b.v = v * o.by; OF.b.dens = o.by; OF.f.v = v * fl * (1 - 0.9 * o.by); OF.fu.on = f === 'fuel' && o.t > R.T0; OF.fu.v = 0.7; OF.fu.dens = clamp((o.t - R.T0) / 12, 0, 1);
  if (B.dk !== Math.round(o.ind * 2)) { B.dk = Math.round(o.ind * 2); const g = B.dial.g, a = p => (-0.75 + p / 100 * 1.5) * Math.PI - Math.PI / 2; g.fillStyle = '#11161d'; g.fillRect(0, 0, 256, 256); g.lineWidth = 14; g.strokeStyle = '#e0364b'; g.beginPath(); g.arc(128, 128, 98, a(0), a(R.L.oilMin)); g.stroke(); g.strokeStyle = '#2fbf5b'; g.beginPath(); g.arc(128, 128, 98, a(R.L.oilMin), a(R.RELIEF)); g.stroke(); g.strokeStyle = '#f2a516'; g.beginPath(); g.arc(128, 128, 98, a(R.RELIEF), a(100)); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 84 * Math.cos(a(o.ind)), 128 + 84 * Math.sin(a(o.ind))); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 13, 0, TAU); g.fill(); g.font = `700 26px ${FONT}`; g.textAlign = 'center'; g.fillText('OIL psi', 128, 208); B.dial.t.needsUpdate = true; }
}
