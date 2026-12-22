// Bugfahrwerk des A321neo: um 9° geneigte Lenkachse, Zahnstange, Lenkhülse, Schere, Zentriernocken im Zylinder, zwei Räder 30 x 8.8 R15.
const NG = group(scene), NCUT = cutSet([new T.Plane(V(0, 0, -1), 0)]), NN = {}, NR = 3.81, NT = Math.tan(R.N.rake * DEG);
/* Nockenring: Rand als Welle a·cos θ, up: Welle oben, sonst unten */
function camGeo(ri, ro, a, h, up) {
  const N = 96, pos = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N * TAU, w = a * Math.cos(t), y0 = up ? -h : w, y1 = up ? w : h; for (const [r, y] of [[ri, y0], [ro, y0], [ro, y1], [ri, y1]]) pos.push(r * Math.cos(t), y, -r * Math.sin(t)); }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a0 = i * 4 + k, b0 = i * 4 + (k + 1) % 4, a1 = a0 + 4, b1 = b0 + 4; idx.push(a0, a1, b0, b0, a1, b1); } let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
(function () {
  const b = NN.body = group(NG), ax = NN.ax = group(b); ax.rotation.z = R.N.rake * DEG;                       // y des Halters = Lenkachse, unten nach vorn
  const cy = group(ax); NN.cy = cy; solid(cy, [[0.53, 0], [1.02, 0], [1.02, 0.6], [0.9, 0.75], [0.9, 10.2], [0, 10.2], [0, 9.6], [0.7, 9.6], [0.7, 0.55], [0.53, 0.55]], MATS.leg, { seg: 56, crease: 20 }); slice(NCUT, cy, '#7f93b0');
  const top = group(ax); rbox(top, 2.0, 1.9, 1.9, MATS.leg, [0, 10.9, 0], null, 0.3, 0.1); rod(top, [0, 11, -3.4], [0, 11, 3.4], 0.5, MATS.legD, 30); rod(top, [0.4, 8.6, 0], [8.4, 11.6, 0], 0.34, MATS.leg, 22); rbox(top, 0.8, 0.9, 1.5, MATS.leg, [0.95, 8.6, 0], null, 0.15, 0.06); NN.top = top;
  // Nocke am Zylinder: Welle nach oben
  NN.camF = add(cy, new T.Mesh(camGeo(0.52, 0.69, R.N.cam * 10, 0.95, true), MATS.brass), [0, 1.52, 0]); shadow(NN.camF);
  const st = NN.st = group(ax), pi = NN.pi = group(st); rod(pi, [0, 0.4, 0], [0, 10.4, 0], 0.5, MATS.chrome, 40); NN.camP = add(pi, new T.Mesh(camGeo(0.52, 0.69, R.N.cam * 10, 0.95, false), MATS.pin), [0, 7.2, 0]); shadow(NN.camP);
  rbox(pi, 1.3, 1.1, 1.3, MATS.leg, [-0.15, 0.25, 0], null, 0.25, 0.1); const xo = -R.N.trail * 10; rod(pi, [xo, 0, -2.0], [xo, 0, 2.0], 0.34, MATS.shaft, 28); rbox(pi, 0.7, 0.4, 0.5, MATS.legD, [-1.0, 0.45, 0], null, 0.08, 0.03); NN.tj = add(pi, new T.Mesh(new T.TorusGeometry(0.3, 0.1, 10, 24), MATS.red), [0.95, 0.1, 0], [Math.PI / 2, 0, 0]);
  NN.w = [1, -1].map(s => { const w = makeWheel({ axIn: -1.2 }); w.U.uR0.value = NR; w.U.uRb.value = WR.rb * 0.6; w.text.visible = false; const h = group(pi, [xo, 0, s * 2.5]); h.rotation.set(0, s < 0 ? Math.PI : 0, 0); const q = group(h); q.scale.set(0.6, 0.6, 0.49); q.add(w.g); w.h = h; w.sg = s; w.q = q; return w; });
  NN.ghost = glassMat('#8aa3c4', 0.8, 0.06); NN.gw = add(NN.w[0].h, rev(LAY.rub.map(p => [p[0] * 0.6, p[1] * 0.49]), NN.ghost, { seg: 72 }), null, [Math.PI / 2, 0, 0]); NN.gw.visible = false;
  // Lenkhülse mit Ritzel (dreht), Zahnstange mit zwei Kolben (vorn, Richtung z)
  const sl = NN.sl = group(st, [0, 6.6, 0]); solid(sl, [[0.93, -1.0], [1.22, -1.0], [1.22, 0.9], [0.93, 0.9]], MATS.green, { seg: 48 }); add(sl, gear(1.46, 26, 0.7, MATS.pin), null, [Math.PI / 2, 0, 0]).children[1].visible = false; rbox(sl, 0.8, 0.8, 0.9, MATS.green, [-1.35, -0.6, 0], null, 0.12, 0.05); slice(NCUT, sl, '#1f9d57');
  const rk = NN.rack = group(ax, [1.86, 6.6, 0]); rbox(rk, 0.34, 0.62, 5.6, MATS.shaft, [0.12, 0, 0], null, 0.04, 0.02); for (let i = -11; i <= 11; i++) rbox(rk, 0.3, 0.62, 0.15, MATS.shaft, [-0.14, 0, i * TAU * 1.46 / 26], null, 0.02, 0.01);
  const hc = NN.hc = group(ax, [1.98, 6.6, 0]); for (const s of [-1, 1]) { rod(hc, [0, 0, s * 2.5], [0, 0, s * 6.0], 0.5, M.glass, 30); rod(hc, [0, 0, s * 6.0], [0, 0, s * 6.2], 0.56, MATS.hyd, 30); rod(hc, [0, 0, s * 2.35], [0, 0, s * 2.55], 0.56, MATS.hyd, 30); } NN.hp = [1, -1].map(s => { const p = rod(rk, [0.12, 0, s * 2.7], [0.12, 0, s * 3.0], 0.46, MATS.brass, 28); return p; }); NN.oil = [1, -1].map(s => { const m = new T.Mesh(new T.CylinderGeometry(0.44, 0.44, 1, 24), MATS['yo' + s] = new T.MeshStandardMaterial({ color: lin('#e3b51c'), transparent: true, opacity: 0.7, roughness: 0.3 })); m.rotation.x = Math.PI / 2; hc.add(m); return m; });
  NN.L = 2.75; const lg = linkGeo(NN.L, 0.4, 0.3, 0.26), mk = p => { const h = group(p), m = new T.Mesh(lg, MATS.legD); shadow(m); h.add(m); return h; }; NN.tu = mk(st); NN.tl = mk(st); NN.pin = add(st, new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.6, 14), MATS.bolt), null, [Math.PI / 2, 0, 0]);
  // Schwingungsdämpfer an der Hülse
  const dm = NN.damp = group(ax, [-1.7, 7.4, 0]); rod(dm, [0, 0, -1.5], [0, 0, 1.5], 0.3, MATS.brass, 24); rod(dm, [0, 0, -2.2], [0, 0, 2.2], 0.12, MATS.chrome, 14); rod(dm, [0, 0, 0], [0.8, 0, 0], 0.16, MATS.hyd, 12);
  /* Schleppstange */
  const tb = NN.tb = group(pi, [1.1, 0.1, 0]); rod(tb, [0.2, 0, 0], [15, -0.2, 0], 0.22, MATS.yellow, 20); rbox(tb, 1.2, 0.5, 0.8, MATS.red, [0.4, 0, 0], null, 0.1, 0.04); NN.bp = group(ax, [-0.1, 8.6, 0.55]); NN.bb = group(ax, [-0.1, 8.6, 0.55]); rbox(NN.bb, 0.8, 0.9, 0.8, MATS.house, [0, 0, 0.62], null, 0.12, 0.05); rod(NN.bp, [0, 0, 0.9], [0, 0, 1.7], 0.09, MATS.red, 12); const fl = rbox(NN.bp, 0.16, 1.1, 0.05, MATS.red, [0, -0.55, 1.75], null, 0.02, 0.01); fl.castShadow = false;
  /* Nachlauf: Lenkachse bis zum Boden */
  const tr = NN.tr = group(b); NN.la = rod(tr, [0, 0, 0], [0, 1, 0], 0.045, new T.MeshBasicMaterial({ color: lin('#d6246e') }), 10); NN.pA = add(tr, new T.Mesh(new T.SphereGeometry(0.17, 20, 14), NN.la.material)); NN.pB = add(tr, new T.Mesh(new T.SphereGeometry(0.17, 20, 14), new T.MeshBasicMaterial({ color: lin('#1d6fe0') }))); NN.bar = rod(tr, [0, 0, 0], [0, 1, 0], 0.07, new T.MeshBasicMaterial({ color: lin('#e8590c') }), 10); NN.arr = arrow('#1d6fe0', 0.11); tr.add(NN.arr);
})();
// o: { st: Lenkwinkel °, gap: Abstand der Nocken (m), lift: Rad über dem Boden (dm), trail, roll, tow }
function setNose(o) {
  const def = o.lift > 0 ? 0 : 0.45, yA = NR - def + o.lift, d = o.st * DEG, e = o.gap * 10;    // ganz ausgefahren (e = 0) berühren sich die Nocken
  const xo = R.N.trail * 10; NN.ax.position.set(xo, yA, 0); NN.st.rotation.y = d; const cyl = 7.2 - 1.52 - e; NN.cy.position.y = cyl; const lift = cyl - 4.2; NN.top.position.y = lift; for (const q of [NN.rack, NN.hc]) q.position.y = 6.6 + lift; NN.sl.position.y = 6.6 + lift; NN.damp.position.y = 7.4 + lift; NN.bp.position.y = NN.bb.position.y = 8.6 + lift;
  const mv = 1.46 * d; NN.rack.position.z = -clamp(mv, -2.1, 2.1); NN.oil.forEach((m, i) => { const s = i ? -1 : 1, f = s * 3.0 + NN.rack.position.z, L = Math.max(0.02, 6.0 - Math.abs(f)); m.scale.y = L; m.position.z = s * (6.0 - L / 2); });
  const P0 = V(-1.7, 6.0 + lift, 0), P1 = V(-1.1, 0.5, 0), k = kneeAt(P0, P1, NN.L, V(-1, 0, 0)); seg2(NN.tu, P0, k); seg2(NN.tl, P1, k); NN.pin.position.copy(k);
  NN.tb.visible = NN.bp.visible = !!o.tow; NN.damp.visible = !!o.damp; NN.tr.visible = !!o.trail; NN.gw.visible = !!o.trail; NN.w[0].q.visible = !o.trail; NG.updateMatrixWorld(true);
  for (const w of NN.w) { w.h.getWorldPosition(w.U.uC.value); w.U.uAx.value.set(0, 0, 1).transformDirection(w.h.matrixWorld); if (w.sg < 0) w.U.uAx.value.negate(); w.U.uDef.value = Math.max(0, NR - w.U.uC.value.y); w.spin.rotation.z = -w.sg * (o.roll || 0); }
  if (o.trail) { const O = NN.st.localToWorld(V(0, 0, 0)), T0 = NN.st.localToWorld(V(0, 13.5, 0)), u = O.clone().sub(T0).normalize(), A = O.clone().addScaledVector(u, O.y / -u.y), C = NN.w[0].h.getWorldPosition(V(0, 0, 0)).add(NN.w[1].h.getWorldPosition(V(0, 0, 0))).multiplyScalar(0.5); C.y = 0.02; A.y = 0.02; line3(NN.la, T0, A); NN.pA.position.copy(A).setY(0.12); NN.pB.position.copy(C).setY(0.12); line3(NN.bar, A.clone().setY(0.06), C.clone().setY(0.06)); NN.A = A; NN.C = C; NN.arr.set(C.clone().add(V(0, 0.35, 0)), V(-1, 0, 0), 3.4); }
}
function line3(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(yUp, d.normalize()); m.scale.y = L / (m.geometry.parameters.height || 1); }
const camGap = air => air ? 0 : 0.2;
