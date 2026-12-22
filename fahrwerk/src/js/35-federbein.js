// Hauptfahrwerk des A321neo: Federbein mit Öl und Stickstoff (vordere Hälfte weggeschnitten), Drehmomentschere, Seitenstrebe mit
// Knickverriegelung, zwei Räder. Lage aus R.dropAt: zb Rumpf, zw Achse, s Hub (m). Der Boden liegt bei y = 0.
const LG = group(scene), LEGCUT = cutSet([new T.Plane(V(-1, 0, 0), 0.0)]);
const GL0 = 7.6, PY = 13.6, SCH = { oil: '#e39a1c', gasLo: '#bfe3f7', gasHi: '#2f8fe0' };     // Achse bis Dichtung ganz ausgefahren; Drehpunkt über der Dichtung
const LE = { body: group(LG), v: 0 };
/* flache Lenkerplatte zwischen zwei Bolzen, Länge L nach +y */
function linkGeo(L, w0, w1, d) { const s = new T.Shape(); s.absarc(0, 0, w0, Math.PI, TAU, false); s.lineTo(w1, L); s.absarc(0, L, w1, 0, Math.PI, false); s.closePath(); const h = new T.Path(); h.moveTo(-w0 * 0.42, L * 0.28); h.lineTo(w0 * 0.42, L * 0.28); h.lineTo(w1 * 0.3, L * 0.74); h.lineTo(-w1 * 0.3, L * 0.74); h.closePath(); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; }
/* zwei gleich lange Glieder zwischen A und B: Knie auf der Seite n */
function kneeAt(A, B, L, n) { const d = B.clone().sub(A), l = Math.min(d.length(), 2 * L - 1e-6), u = d.normalize(), h = Math.sqrt(Math.max(0, L * L - l * l / 4)), m = n.clone().addScaledVector(u, -n.dot(u)).normalize(); return A.clone().addScaledVector(u, l / 2).addScaledVector(m, h); }
const yUp = V(0, 1, 0);
(function buildLeg() {
  const root = LE.root = group(LE.body, [0, PY, 0]), cyl = LE.cyl = group(root, [0, -PY, 0]), sec = group(cyl);
  /* Zylinder mit Kopf und Lagerrohr (Drehachse x) */
  solid(sec, [[0.97, 0], [1.5, 0], [1.5, 0.95], [1.33, 1.15], [1.33, 12.3], [0, 12.3], [0, 11.7], [1.0, 11.7], [1.0, 9.0], [0, 9.0], [0, 8.45], [1.0, 8.45], [1.0, 1.2], [0.97, 1.2]], MATS.leg, { seg: 64, crease: 20 });
  rbox(sec, 2.5, 2.7, 2.3, MATS.leg, [0, PY - 0.1, 0], null, 0.35, 0.12); const tr = add(sec, rev([[0, -4.6], [0.72, -4.6], [0.72, 4.6], [0, 4.6]], MATS.legD, { seg: 40 }), [0, PY, 0], [0, 0, Math.PI / 2]); tr.scale.x = 1;
  rbox(sec, 0.9, 1.5, 0.9, MATS.leg, [0, 6.0, -1.55], null, 0.2, 0.08); rbox(sec, 0.8, 1.2, 0.8, MATS.leg, [0, 11.0, -1.5], null, 0.2, 0.08);
  slice(LEGCUT, sec, '#7f93b0'); for (const y of [0.3, 0.72]) { const t = new T.Mesh(new T.TorusGeometry(0.985, 0.06, 10, 60), MATS.seal); t.rotation.x = Math.PI / 2; const h = group(cyl, [0, y, 0]); h.add(t); slice(LEGCUT, h, '#ff3d8f'); }
  LE.oilA = pane(cyl, flat(SCH.oil), 0); rbox(cyl, 0.5, 0.7, 1.5, MATS.legD, [-1.55, 0.55, 0], null, 0.1, 0.04);
  /* Kolbenrohr (Bezug: Achse) */
  const pis = LE.pis = group(cyl), ps = group(pis); solid(ps, [[0, 1.0], [0.95, 1.0], [0.95, 10.15], [0.78, 10.15], [0.78, 1.5], [0, 1.5]], MATS.chrome, { seg: 56, crease: 20 }); slice(LEGCUT, ps, '#b9c4d2');
  const hd = group(pis); solid(hd, [[0.62, 10.15], [0.995, 10.15], [0.995, 10.62], [0.62, 10.62]], MATS.brass, { seg: 56 }); solid(hd, [[0.15, 10.2], [0.42, 10.2], [0.42, 10.55], [0.15, 10.55]], MATS.brass, { seg: 40 }); slice(LEGCUT, hd, '#c99a3c'); for (const a of [45, 135, 225, 315]) rod(hd, [0.4 * Math.cos(a * DEG), 10.4, 0.4 * Math.sin(a * DEG)], [0.65 * Math.cos(a * DEG), 10.4, 0.65 * Math.sin(a * DEG)], 0.07, MATS.brass, 8);
  LE.oilB = pane(pis, flat(SCH.oil), 0); LE.oilP = [pane(pis, flat(SCH.oil), 0), pane(pis, flat(SCH.oil), 0), pane(pis, flat(SCH.oil), 0)]; LE.oilP[0].put(-0.15, 0.15, 10.2, 10.62); LE.oilP[1].put(0.42, 0.62, 10.15, 10.62); LE.oilP[2].put(-0.62, -0.42, 10.15, 10.62);
  LE.flut = [pane(pis, flat('#f7fafc'), 0.03), pane(pis, flat('#f7fafc'), 0.03)]; LE.gasM = flat(SCH.gasLo); LE.gas = pane(pis, LE.gasM, 0); const sp = LE.sep = group(pis); solid(sp, [[0, 0], [0.775, 0], [0.775, 0.36], [0, 0.36]], MATS.legD, { seg: 40 }); slice(LEGCUT, sp, '#41526b'); LE.sepP = pane(pis, flat('#41526b'), 0.01);
  LE.mol = new T.InstancedMesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: lin('#0d4f93') }), 70); LE.mol.frustumCulled = false; pis.add(LE.mol); const rn = rng(41); LE.mq = [...Array(70)].map(() => ({ y: rn(), z: rn(), a: rn() * TAU, b: rn() * TAU, k: 0.6 + rn() }));
  const dn = [-0.52, 0.52, 0].map(z => way([[0.06, 12.2, z * 0.8], [0.06, 11.2, z], [0.06, 10.4, z], [0.06, 9.7, z], [0.06, 9.0, z * 0.7]], 0.1)); LE.fDn = flow(pis, dn, { n: 26, size: 0.11, v: 1, col: '#5b2c00' }); LE.fUp = flow(pis, [way([[0.06, 9.0, 0], [0.06, 10.0, 0], [0.06, 10.8, 0], [0.06, 12.0, 0]], 0.1)], { n: 10, size: 0.1, v: 1, col: '#5b2c00' });
  /* Achse, dreht mit dem Kolben (nur die Schere hält sie) */
  const axg = LE.axg = group(pis); rbox(axg, 1.9, 1.5, 2.1, MATS.leg, [0, 0.35, 0], null, 0.35, 0.12); rod(axg, [0, 0, -4.4], [0, 0, 4.4], 0.52, MATS.shaft, 36); rbox(axg, 0.5, 0.6, 1.2, MATS.legD, [-1.15, 0.6, 0], null, 0.1, 0.04);
  LE.w = [1, -1].map(s => { const w = makeWheel({ brake: true, axIn: -3.2 }); w.brake.discs.forEach(d => { d.h.visible = false; }); w.brake.lines.visible = false; const h = group(axg, [0, 0, s * 4.635]); if (s < 0) h.rotation.y = Math.PI; h.add(w.g); w.h = h; setBrake(w, { p: 0 }); return w; });
  for (const s of [1, -1]) hose(axg, [[-0.7, 1.6, s * 1.75], [-1.0, 2.6, s * 1.5], [-1.2, 3.6, s * 0.6], [-1.15, 5.2, s * 0.3]], 0.07, s > 0 ? MATS.green : MATS.yellow, 0.4);
  /* Drehmomentschere hinten */
  LE.L = 4.15; const lg = linkGeo(LE.L, 0.62, 0.42, 0.34); const mk = p => { const h = group(p), m = new T.Mesh(lg, MATS.legD); m.rotation.y = 0; shadow(m); const q = group(h); q.rotation.y = 0; q.add(m); m.rotation.y = 0; return h; }; LE.tu = mk(cyl); LE.tl = mk(axg);
  LE.pinT = add(cyl, new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 1.1, 18), MATS.bolt), null, [Math.PI / 2, 0, 0]); shadow(LE.pinT);
  /* Seitenstrebe und Knickglieder */
  LE.A = V(0, 6.0 - PY, -1.75); LE.B = V(0, 0.2, -10.8); LE.Q = V(0, 11.0 - PY, -1.75); LE.La = LE.A.distanceTo(LE.B) / 2 * 1.0004; const K0 = kneeAt(LE.A, LE.B, LE.La, V(0, 1, 1)); LE.off = 0.17; LE.Lc = Math.hypot(K0.distanceTo(LE.Q), 2 * LE.off) / 2;
  const bar = (L, w, d, mat, both) => { const h = group(LE.root), g = linkGeo(L, w, w * 0.92, d), m = new T.Mesh(g, mat); m.rotation.y = Math.PI / 2; shadow(m); h.add(m); return h; };
  LE.s1 = bar(LE.La, 0.42, 0.5, MATS.leg); LE.s2 = bar(LE.La, 0.42, 0.5, MATS.leg); LE.k1 = bar(LE.Lc, 0.26, 0.3, MATS.pin); LE.k2 = bar(LE.Lc, 0.26, 0.3, MATS.pin); LE.pins = [...Array(5)].map(() => { const p = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.95, 18), MATS.bolt); p.rotation.z = Math.PI / 2; const h = group(LE.root); h.add(p); return h; });
  LE.spr = helix(0.17, 1, 9, 0.035, MATS.green); LE.root.add(LE.spr);
  /* feste Punkte am Flügel */
  const fx = group(LE.body); for (const s of [-1, 1]) rbox(fx, 0.8, 2.6, 2.4, MATS.hyd, [s * 4.0, PY + 0.4, 0], null, 0.4, 0.1); rbox(fx, 1.7, 2.0, 1.6, MATS.hyd, [0, PY + 0.75, -10.9], null, 0.35, 0.1); const bm = group(fx); rbox(bm, 9.6, 0.7, 15.5, MATS.house, [0, PY + 2.05, -5.0], null, 0.3, 0.1); LE.fx = fx;
  /* Einfahrzylinder */
  LE.rA = V(0.9, 0.9, 0.9); LE.rB = V(0.9, 0.6, -8.6); LE.ar = group(LE.root); rbox(LE.ar, 0.6, 1.5, 0.7, MATS.leg, [0.9, 0.55, 0.45], null, 0.15, 0.06); LE.act = group(LE.body); LE.a1 = rod(LE.act, [0, 0, 0], [0, 4.6, 0], 0.42, MATS.green, 26); LE.a2 = rod(LE.act, [0, 0, 0], [0, 4.6, 0], 0.22, MATS.chrome, 22);
})();
const seg2 = (h, A, B) => { h.position.copy(A); h.quaternion.setFromUnitVectors(yUp, B.clone().sub(A).normalize()); };
const mO = new T.Object3D();
// o: { zb, zw, s, v (Hubgeschwindigkeit m/s), p (Pa), phi: Einfahrwinkel, u: Knickglieder 0 zu … 1 entriegelt, link, twist, roll }
function setLeg(o, dt, wall) {
  const s = clamp(o.s, 0, 0.47), S10 = s * 10, yb = WR.R + GL0 + o.zb * 10; LE.body.position.y = yb; LE.root.rotation.x = 0; const phi = o.phi || 0; LE.root.rotation.x = phi * DEG;
  LE.pis.position.y = -GL0 + S10; const top = -GL0 + S10 + 10.62; LE.oilA.put(-1.0, 1.0, top, 8.45);
  const gasL = 8.46 - 1.644 * S10, ys = 1.5 + Math.max(0.12, gasL); LE.gas.put(-0.78, 0.78, 1.5, ys); LE.sep.position.y = ys; LE.sepP.put(-0.775, 0.775, ys, ys + 0.36); LE.oilB.put(-0.78, 0.78, ys + 0.36, 10.15);
  const pk = clamp((o.p / 1e5 - 20) / 160, 0, 1); LE.gasM.color.copy(lin(SCH.gasLo)).lerp(lin(SCH.gasHi), Math.pow(pk, 0.7)); LE.mol.visible = LEGCUT.on; LE.mq.forEach((q, i) => { mO.position.set(0.05, 1.56 + (ys - 1.62) * clamp(q.y + 0.05 * Math.sin(q.a + wall * 2.2 * q.k), 0.01, 0.99), 1.44 * (clamp(q.z + 0.06 * Math.sin(q.b + wall * 1.9 * q.k), 0.02, 0.98) - 0.5)); mO.scale.setScalar(o.low && i % 5 > 1 ? 0.0001 : 1); mO.updateMatrix(); LE.mol.setMatrixAt(i, mO.matrix); }); LE.mol.instanceMatrix.needsUpdate = true;
  LE.v += (o.v - LE.v) * (dt ? 1 - Math.exp(-dt / 0.05) : 1); const op = LE.v > -0.02 ? 0.34 : 0.0; LE.fl = LE.fl === undefined || !dt ? op : LE.fl + (op - LE.fl) * (1 - Math.exp(-dt / 0.08)); LE.flut[0].put(0.34, 0.7, 10.02 - LE.fl, 10.12 - LE.fl); LE.flut[1].put(-0.7, -0.34, 10.02 - LE.fl, 10.12 - LE.fl);
  const show = LEGCUT.on; for (const p of [LE.oilA, LE.oilB, ...LE.oilP, ...LE.flut, LE.gas, LE.sepP]) if (!show) p.visible = false; else if (p !== LE.oilA) p.visible = true; 
  LE.fDn.lo = LE.fUp.lo = ys + 0.42; LE.fDn.hi = LE.fUp.hi = 8.4 - LE.pis.position.y;       // Pfeile nur im Öl
  LE.fDn.on = show && LE.v > 0.03; LE.fDn.v = clamp(LE.v * 5, 0, 5); LE.fUp.on = show && LE.v < -0.03; LE.fUp.v = clamp(-LE.v * 8, 0, 4);
  /* Räder */
  const def = Math.max(0, -o.zw) * 10, yaw = (o.twist || 0) * DEG; LE.axg.rotation.y = yaw; const c = Math.cos(yaw), sn = Math.sin(yaw); LG.updateMatrixWorld(true);
  LE.w.forEach((w, i) => { w.g.getWorldPosition(w.U.uC.value); w.U.uAx.value.set(sn, 0, c).applyAxisAngle(V(1, 0, 0), phi * DEG); w.U.uDef.value = phi ? 0 : Math.min(2.6, def); w.spin.rotation.z = (i ? 1 : -1) * (o.roll || 0); });
  /* Schere: obere Hälfte am Zylinder, untere am Achskopf */
  const P0 = V(-1.75, 0.55, 0), P1 = V(-1.35, -GL0 + S10 + 0.75, 0), on = o.link !== false, k = kneeAt(P0, P1, LE.L, V(-1, 0, 0)); const kd = on ? k : P0.clone().add(V(-0.35, -LE.L * 0.996, 0)); seg2(LE.tu, P0, kd); const lo = on ? k.clone().sub(V(0, -GL0 + S10, 0)) : V(-1.35, 0.75, 0).add(V(-LE.L * 0.86, LE.L * 0.5, 0)); seg2(LE.tl, V(-1.35, 0.75, 0), lo); LE.pinT.position.copy(kd); LE.pinT.visible = on;
  /* Seitenstrebe */
  const r = -phi * DEG, B = LE.B.clone().applyAxisAngle(V(1, 0, 0), r), K1 = kneeAt(LE.A, B, LE.La, V(0, 1, 0.6)), K2 = kneeAt(LE.A, B, LE.La, V(0, -1, -0.6)), K = K1.distanceTo(LE.Q) < K2.distanceTo(LE.Q) ? K1 : K2; LE.K = K;
  seg2(LE.s1, LE.A, K); seg2(LE.s2, K, B); const mid = K.clone().add(LE.Q).multiplyScalar(0.5), d = LE.Q.clone().sub(K), n = V(0, -d.z, d.y).normalize(), h = Math.sqrt(Math.max(0, LE.Lc * LE.Lc - d.lengthSq() / 4)), sg = phi > 0.01 ? 1 : lerp(-1, 1, o.u || 0), M1 = mid.addScaledVector(n, h * sg * (LE.sgn || 1)); LE.M = M1; const LcA = K.distanceTo(M1) / LE.Lc; seg2(LE.k1, K, M1); LE.k1.scale.y = LcA; seg2(LE.k2, M1, LE.Q); LE.k2.scale.y = M1.distanceTo(LE.Q) / LE.Lc;
  [LE.A, B, LE.Q, K, M1].forEach((p, i) => LE.pins[i].position.copy(p)); const sa = V(0, 12.75 - PY, -1.25); LE.spr.position.copy(sa); LE.spr.quaternion.setFromUnitVectors(yUp, M1.clone().sub(sa).normalize()); LE.spr.scale.y = M1.distanceTo(sa);
  const ra = LE.rA.clone().applyAxisAngle(V(1, 0, 0), phi * DEG).add(V(0, PY, 0)), rb = LE.rB.clone().add(V(0, PY, 0)), dir = ra.clone().sub(rb).normalize(); LE.a1.quaternion.setFromUnitVectors(yUp, dir); LE.a1.position.copy(rb).addScaledVector(dir, 2.3); LE.a2.quaternion.copy(LE.a1.quaternion); LE.a2.position.copy(ra).addScaledVector(dir, -2.3);
}
const LOCK_T = 10, lockU = t => smooth(t, 1, 2.2), lockPhi = t => 86 * smooth(t, 2.2, 8.6);
/* Platte für den Falltest */
const PAD = group(scene); { const c = canvasTex(1024, 1024), g = c.g, r = rng(7); g.fillStyle = '#6d747c'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 26000; i++) { const v = 80 + r() * 90; g.fillStyle = `rgba(${v},${v + 3},${v + 8},.5)`; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 3, 1 + r() * 3); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(0.045, 0.045); c.t.offset.set(0.5, 0.5); PAD.tex = c.t; const m = rbox(PAD, 30, 24, 0.8, [new T.MeshStandardMaterial({ map: c.t, roughness: 0.95 }), mStd('#59616a', { roughness: 0.9 })], [0, -0.4, 0], [-Math.PI / 2, 0, 0], 1.2, 0.08); m.castShadow = false; }
