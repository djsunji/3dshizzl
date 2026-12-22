/* Robinson R44, Teil 25: Motor und Antrieb. Lycoming IO-540 (Sechszylinder-Boxer) mit Gebläse, Keilriemen mit Spannantrieb (Kupplung),
   Freilauf, Hauptgetriebe, Rotorbremse, Heckwelle mit Kupplungen, Heckgetriebe. Lage nach dem Handbuch, Masse der Teile angenähert.
   Die Kurbelwelle liegt längs, Riemenscheibe und Gebläse sitzen hinten am Motor. */
const EY = 0.82, EZ = V(0, 0, 0), eng = (x, y, z) => KV(x, y, z);
const P_CASE = part('crankcase', 'engine'), P_CYL = part('cylinders', 'engine'), P_IND = part('induction', 'engine'), P_EXH = part('exhaust', 'engine'), P_MAG = part('magnetos', 'engine'), P_OIL = part('oil-system', 'engine'), P_FAN = part('cooling-fan', 'engine'), P_SHR = part('cooling-shroud', 'engine');
const P_SHL = part('lower-sheave', 'drive'), P_BELT = part('v-belts', 'drive'), P_ACT = part('clutch-actuator', 'drive'), P_SHU = part('upper-sheave', 'drive'), P_MGB = part('main-gearbox', 'drive'), P_RB = part('rotor-brake', 'drive'), P_TDS = part('tail-drive-shaft', 'drive'), P_TGB = part('tail-gearbox', 'drive');
const crankSpin = new T.Group(), fanSpin = new T.Group(), upSpin = new T.Group(), shaftSpin = new T.Group(), tailSpin = new T.Group();
const BX = -1.045, LOW = KV(BX, EY, 0), UP = KV(BX, 1.365, 0), RL = 0.116, RU = 0.149;                         // Riemenscheiben: Durchmesser im Verhältnis 0,778
const MGI = KV(-0.17, 1.41, 0), TGC = KV(-5.985, 1.9, -0.045);
MAT.shroud = M(0xb7bec6, { roughness: 0.5, metalness: 0.3, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false });
(function () {
  /* Kurbelgehäuse mit Ölwanne und Hilfsgeräteseite vorn */
  const slabX = (x0, x1, y0, y1, w, r, mat) => { const ring = x => { const o = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((c, k) => { for (let i = 0; i <= 4; i++) { const t = (k + i / 4) * PI / 2; o.push(KV(x, (y0 + y1) / 2 + c[1] * ((y1 - y0) / 2 - r) + r * Math.sin(t), c[0] * (w - r) + r * Math.cos(t))); } }); return o; }; return mesh(loft([ring(x0), ring(x1)], { capA: true, capB: true, solid: true }), mat); };
  P_CASE.g.add(slabX(-0.92, -0.25, 0.70, 0.96, 0.115, 0.045, MAT.kase), slabX(-0.25, -0.13, 0.68, 0.98, 0.13, 0.04, MAT.head), slabX(-0.98, -0.92, 0.75, 0.90, 0.08, 0.05, MAT.kase));
  P_OIL.g.add(slabX(-0.84, -0.26, 0.60, 0.70, 0.11, 0.03, MAT.s_oil));
  P_OIL.g.add(rod(eng(-0.13, 0.74, 0.07), eng(-0.02, 0.74, 0.07), 0.042, MAT.s_oil, 20));                          // Filter
  [1, -1].forEach(s => { P_OIL.g.add(box(0.045, 0.17, 0.2, MAT.dark, KX(-1.0), KY(1.06), s * 0.3)); for (let i = 0; i < 8; i++) P_OIL.g.add(box(0.05, 0.003, 0.19, MAT.alu, KX(-1.0), KY(0.99 + i * 0.02), s * 0.3)); pipe(P_OIL, [eng(-0.98, 0.98, s * 0.27), eng(-0.9, 0.93, s * 0.2), eng(-0.8, 0.72, s * 0.13)], 0.008, MAT.s_oil, { rad: 0.05, flow: { col: SYS.oil, v: 0.4, on: () => E.eng > 25 } }); });
  P_OIL.g.add(rod(eng(-0.35, 0.95, -0.06), eng(-0.36, 1.1, -0.14), 0.014, MAT.kase, 10), rod(eng(-0.36, 1.1, -0.14), eng(-0.361, 1.12, -0.15), 0.021, M(0xf0c419, { roughness: 0.5 }), 14));        // Einfüllstutzen mit Messstab
  /* Zylinder: drei je Seite, links etwas versetzt */
  const bar = [[0, 0.1], [0.09, 0.1], [0.09, 0.118]]; for (let k = 0; k < 9; k++) { const z = 0.128 + k * 0.0125; bar.push([0.068, z - 0.003], [0.083, z - 0.002], [0.083, z + 0.002], [0.068, z + 0.003]); }
  bar.push([0.07, 0.245]); for (let k = 0; k < 6; k++) { const z = 0.254 + k * 0.0125; bar.push([0.078, z - 0.004], [0.094, z - 0.002], [0.094, z + 0.002], [0.078, z + 0.004]); } bar.push([0.078, 0.34], [0, 0.34]);
  const bg = revolve(bar, { axis: 'z', seg: 30, crease: 30 }), cx = [-0.36, -0.545, -0.73];
  [1, -1].forEach(s => cx.forEach((x, i) => {
    const X = KX(x - (s < 0 ? 0.045 : 0)), c = mesh(bg, MAT.head, X, KY(EY), 0); if (s < 0) c.rotation.y = PI; P_CYL.g.add(c);
    P_CYL.g.add(box(0.135, 0.12, 0.05, MAT.head, X, KY(EY) + 0.035, s * 0.36), box(0.142, 0.128, 0.014, MAT.kase, X, KY(EY) + 0.035, s * 0.392));
    [-0.035, 0.035].forEach(d => P_CYL.g.add(rod(V(X + d, KY(EY) + 0.1, s * 0.1), V(X + d, KY(EY) + 0.085, s * 0.34), 0.009, MAT.dark, 8)));
    P_CYL.g.add(rod(V(X, KY(EY) + 0.09, s * 0.29), V(X + 0.01, KY(EY) + 0.14, s * 0.3), 0.009, MAT.ceramic, 8));
    P_IND.g.add(mesh(sweep(rline([V(X + 0.04, KY(0.67), s * 0.1), V(X + 0.04, KY(0.65), s * 0.2), V(X + 0.03, KY(0.7), s * 0.3)], 0.05, 5), 0.02, 10), MAT.s_air));
    const my = KY(0.60); P_EXH.g.add(mesh(sweep(rline([V(X - 0.04, KY(0.72), s * 0.32), V(X - 0.05, KY(0.63), s * 0.34), V(X - 0.12, my, s * 0.33)], 0.05, 5), 0.02, 10), MAT.rust));
  }));
  /* Abgas: Sammelrohr je Seite, Schalldämpfer quer hinten unten, Endrohr nach hinten */
  [1, -1].forEach(s => { const P = rline([eng(-0.38, 0.6, s * 0.33), eng(-0.95, 0.6, s * 0.33), eng(-1.12, 0.635, s * 0.24), eng(-1.12, 0.635, s * 0.18)], 0.07, 6); P_EXH.g.add(mesh(sweep(P, 0.026, 12), MAT.rust)); flow(P, { part: P_EXH, col: SYS.exh, v: 1, size: 0.016, gap: 0.14, on: () => E.eng > 20 && E.running }); });
  P_EXH.g.add(mesh(revolve([[0, -0.21], [0.05, -0.21], [0.062, -0.18], [0.062, 0.18], [0.05, 0.21], [0, 0.21]], { axis: 'z', seg: 24 }), MAT.rust, KX(-1.12), KY(0.635), 0));
  const tail = [eng(-1.12, 0.66, -0.1), eng(-1.4, 0.69, -0.1), eng(-1.60, 0.71, -0.1)]; P_EXH.g.add(mesh(sweep(tail, 0.031, 14), MAT.rust)); flow([tail[0], tail[2], eng(-2.3, 0.8, -0.12)], { part: P_EXH, col: SYS.exh, v: 1.2, size: 0.018, gap: 0.14, on: () => E.running });
  /* Ansaugluft: Einlass rechts, Schlauch zum Filterkasten und Einspritzregler unter dem Motor */
  const hose = rline([eng(-0.05, 1.045, 0.6), eng(-0.05, 1.0, 0.47), eng(-0.03, 0.75, 0.42), eng(-0.03, 0.6, 0.24), eng(-0.18, 0.555, 0.02)], 0.12, 8);
  P_IND.g.add(mesh(sweep(hose, 0.045, 14), MAT.black)); flow(hose, { part: P_IND, col: SYS.air, v: 0.9, size: 0.02, gap: 0.12, on: () => E.running });
  P_IND.g.add(box(0.2, 0.07, 0.16, MAT.s_air, KX(-0.26), KY(0.555), 0)); P_IND.g.add(rod(eng(-0.36, 0.555, 0), eng(-0.46, 0.6, 0), 0.04, MAT.alu, 16));
  /* zwei Magnete, Anlasser */
  [1, -1].forEach(s => { P_MAG.g.add(rod(eng(-0.13, 0.9, s * 0.085), eng(0.02, 0.9, s * 0.085), 0.042, M(s > 0 ? 0xa6d936 : 0xff8f1f, { roughness: 0.5 }), 18)); for (let i = 0; i < 3; i++) pipe(P_MAG, [eng(0.0, 0.93, s * 0.085), eng(-0.02 - i * 0.02, 1.01, s * (0.12 + i * 0.012)), eng(cx[i] + 0.03, 1.02, s * 0.24), eng(cx[i], 0.955, s * 0.3)], 0.0045, MAT.black, { rad: 0.05 }); });
  /* Gebläse: Käfigläufer in einem Schneckengehäuse, blankes Blech führt die Luft über die Zylinder */
  const FX = -1.22, FC = eng(FX, EY, 0); fanSpin.position.copy(FC); P_FAN.g.add(fanSpin);
  fanSpin.add(mesh(revolve([[0, 0.05], [0.215, 0.05], [0.215, 0.042], [0.05, 0.03], [0.05, -0.02], [0, -0.02]], { axis: 'x', seg: 36 }), MAT.alu)); fanSpin.add(mesh(new T.TorusGeometry(0.212, 0.006, 8, 40), MAT.alu, -0.06, 0, 0)); fanSpin.children[1].rotation.y = PI / 2;
  const fb = box(0.105, 0.006, 0.04, MAT.alu, 0, 0, 0).geometry; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, m = mesh(fb, MAT.alu, -0.01, Math.cos(a) * 0.198, Math.sin(a) * 0.198); m.rotation.x = a + 0.9; fanSpin.add(m); }
  P_SHR.g.add(mesh(revolve([[0.13, -0.09], [0.245, -0.085], [0.25, 0.07], [0.235, 0.075]], { axis: 'x', seg: 40, open: true }), MAT.shroud, FC.x, FC.y, 0));
  const duct = [[-1.17, 0.24, 0.18, 0.96], [-1.0, 0.36, 0.22, 1.09], [-0.86, 0.43, 0.96, 1.1], [-0.25, 0.43, 0.97, 1.08]].map(q => { const o = []; [[1, 0], [1, 1], [-1, 1], [-1, 0]].forEach(c => o.push(KV(q[0], c[1] ? q[3] : Math.max(q[2], 0.9), c[0] * q[1]))); return o; });
  P_SHR.g.add(mesh(loft(duct, { open: false }), MAT.shroud));
  [1, -1].forEach(s => { flow(rline([eng(-1.7, 1.33, s * 0.32), eng(-1.42, 1.2, s * 0.24), eng(-1.34, EY, s * 0.04), eng(-1.22, EY, s * 0.1), eng(-1.2, 1.02, s * 0.18), eng(-0.95, 1.03, s * 0.32), eng(-0.55, 1.02, s * 0.32), eng(-0.5, 0.82, s * 0.44), eng(-0.52, 0.58, s * 0.3), eng(-0.6, 0.35, s * 0.24)], 0.09, 5), { part: P_SHR, col: SYS.air, v: 1.1, size: 0.017, gap: 0.12, on: () => E.eng > 20 }); });
  /* Riemen und Scheiben */
  crankSpin.position.copy(LOW); P_SHL.g.add(crankSpin); upSpin.position.copy(UP); P_SHU.g.add(upSpin);
  const groove = R => { const p = [[0.03, -0.075]]; for (let i = 0; i < 4; i++) { const x = -0.072 + i * 0.036; p.push([R + 0.007, x], [R + 0.007, x + 0.007], [R - 0.009, x + 0.012], [R - 0.009, x + 0.024], [R + 0.007, x + 0.029]); } p.push([R + 0.007, 0.075], [0.03, 0.075]); return p; };
  crankSpin.add(mesh(revolve(groove(RL), { axis: 'x', seg: 48 }), MAT.alu)); crankSpin.add(rod(V(-0.18, 0, 0), V(0.1, 0, 0), 0.028, MAT.steel, 16)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; crankSpin.add(rod(V(-0.08, Math.cos(a) * 0.06, Math.sin(a) * 0.06), V(0.08, Math.cos(a) * 0.06, Math.sin(a) * 0.06), 0.009, MAT.dark, 6)); }
  upSpin.add(mesh(revolve(groove(RU), { axis: 'x', seg: 56 }), MAT.alu)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; upSpin.add(rod(V(-0.079, Math.cos(a) * 0.105, Math.sin(a) * 0.105), V(0.079, Math.cos(a) * 0.105, Math.sin(a) * 0.105), 0.018, MAT.dark, 14)); }
  /* Spannantrieb der Kupplung: elektrische Spindel zwischen den Lagern der beiden Scheiben */
  P_ACT.g.add(rod(V(LOW.x - 0.115, LOW.y, 0), V(LOW.x - 0.095, LOW.y, 0), 0.05, MAT.dark, 20));
  P_ACT.g.add(rod(V(LOW.x - 0.105, LOW.y + 0.05, 0), V(LOW.x - 0.105, LOW.y + 0.27, 0), 0.021, MAT.s_elec, 14), box(0.05, 0.11, 0.06, MAT.s_elec, LOW.x - 0.105, LOW.y + 0.16, 0.05));
  const scr = rod(V(0, -0.24, 0), V(0, -0.02, 0), 0.012, MAT.chrome, 12), brg = rod(V(-0.012, 0, 0), V(0.012, 0, 0), 0.052, MAT.dark, 20); P_ACT.up = new T.Group(); P_ACT.up.add(scr, brg); P_ACT.up.position.set(UP.x - 0.105, UP.y, 0); P_ACT.g.add(P_ACT.up);
  /* Wellen: vorn zum Hauptgetriebe, hinten zum Heckrotor. Der innere Teil dreht mit dem Rotor, die Scheibe mit dem Motor (Freilauf). */
  const orient = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(V(1, 0, 0), b.clone().sub(a).normalize()); const s = new T.Group(); g.add(s); return s; };
  const g1 = new T.Group(), L1 = UP.distanceTo(MGI), s1 = orient(g1, UP, MGI); P_SHU.g.add(g1); shaftSpin.userData.a = s1;
  s1.add(rod(V(-0.13, 0, 0), V(L1, 0, 0), 0.023, MAT.steel, 16)); s1.add(mesh(revolve([[0.023, 0.08], [0.05, 0.085], [0.05, 0.105], [0.023, 0.11]], { axis: 'x', seg: 24 }), MAT.s_drive));                                      // Nabe des Freilaufs
  const plate = (s, x) => { [0, 1].forEach(k => { const m = box(0.012, 0.115, 0.03, MAT.s_drive, x + k * 0.022, 0, 0); m.rotation.x = k * PI / 2; s.add(m); }); s.add(rod(V(x + 0.004, 0, 0), V(x + 0.018, 0, 0), 0.045, MAT.chrome, 24)); };
  plate(s1, L1 - 0.09);
  const TA = V(UP.x - 0.14, UP.y + 0.004, 0), TB = V(KX(-5.86), KY(1.885), -0.02), g2 = new T.Group(), L2 = TA.distanceTo(TB); const s2 = orient(g2, TA, TB); P_TDS.g.add(g2); s2.add(rod(V(0, 0, 0), V(L2, 0, 0), 0.019, MAT.alu, 14)); plate(s2, 0.03); plate(s2, L2 - 0.06); tailSpin.userData.a = s2;
  for (let i = 1; i < 14; i++) { const m = box(0.02, 0.008, 0.041, MAT.s_drive, i / 14 * L2, 0, 0); s2.add(m); }                                                          // Marken, damit man das Drehen sieht
  [0.42].forEach(t => { const c = TA.clone().lerp(TB, t); P_TDS.g.add(rod(c.clone().add(V(-0.02, 0, 0)), c.clone().add(V(0.02, 0, 0)), 0.036, MAT.dark, 18), rod(c, c.clone().add(V(0, 0.12, 0)), 0.006, MAT.steel, 6)); });         // Dämpferlager
  /* Hauptgetriebe: Gehäuse durchsichtig genug für Ritzel (11 Zähne) und Tellerrad (57 Zähne) */
  MAT.mgb = M(0x9aa6b1, { roughness: 0.45, metalness: 0.55 });
  P_MGB.g.add(mesh(revolve([[0, 1.30], [0.13, 1.30], [0.165, 1.335], [0.175, 1.40], [0.17, 1.47], [0.12, 1.53], [0.075, 1.56], [0.065, 1.68], [0, 1.68]].map(q => [q[0], KY(q[1])]), { seg: 40 }), MAT.mgb));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P_MGB.g.add(rod(V(Math.cos(a) * 0.178, KY(1.385), Math.sin(a) * 0.178), V(Math.cos(a) * 0.178, KY(1.425), Math.sin(a) * 0.178), 0.009, MAT.dark, 6)); }
  P_MGB.g.add(rod(MGI.clone().add(V(-0.03, 0, 0)), V(-0.1, KY(1.41), 0), 0.062, MAT.mgb, 24)); [[0.15, 0.15], [0.15, -0.15], [-0.15, 0.15], [-0.15, -0.15]].forEach(q => { P_MGB.g.add(rod(V(q[0], KY(1.27), q[1]), V(q[0], KY(1.32), q[1]), 0.034, MAT.rubber, 16)); P_MGB.g.add(box(0.07, 0.014, 0.07, MAT.dark, q[0], KY(1.262), q[1])); });
  P_MGB.g.add(rod(V(0.172, KY(1.38), 0.03), V(0.182, KY(1.38), 0.03), 0.022, MAT.oilLiq, 18));                                     // Ölschauglas
  /* Rotorbremse hinten am Hauptgetriebe */
  const rbx = MGI.x - 0.045; P_RB.g.add(rod(V(rbx - 0.006, MGI.y, 0), V(rbx + 0.006, MGI.y, 0), 0.078, MAT.steel, 32)); [1, -1].forEach(s => { P_RB.g.add(box(0.034, 0.05, 0.03, MAT.red, rbx, MGI.y, s * 0.075)); }); pipe(P_RB, [V(rbx, MGI.y + 0.02, 0.09), KV(0.05, 1.62, 0.12), KV(0.5, 1.73, 0.1), KV(1.05, 1.71, 0.03)], 0.004, MAT.dark, { rad: 0.06 });
  P_RB.g.add(rod(KV(1.05, 1.71, 0.03), KV(1.13, 1.68, 0.03), 0.013, MAT.red, 10));                                                    // Griff an der Kabinendecke
  /* Heckgetriebe: 90 Grad, Übersetzung 31:27 ins Schnelle */
  P_TGB.g.add(rod(TB.clone().add(V(-0.02, 0, 0)), TGC.clone().add(V(-0.02, 0, 0)), 0.045, MAT.mgb, 20), ball(0.062, MAT.mgb, TGC.x, TGC.y, TGC.z, 20), rod(TGC, V(TGC.x - 0.02, TRH.y, TRH.z + 0.13), 0.036, MAT.mgb, 20), rod(V(TRH.x, TRH.y, TGC.z - 0.03), V(TRH.x, TRH.y, TRH.z - 0.02), 0.014, MAT.chrome, 14), rod(TGC.clone().add(V(0, 0.05, 0)), TGC.clone().add(V(0, 0.085, 0)), 0.013, MAT.brass, 10));
})();
/* Keilriemen: Hülle um beide Scheiben, vier Stück; ohne Spannung hängen sie durch */
let beltMesh = null, beltNow = -1;
function setBelt(k) {
  k = Math.round(k * 20) / 20; if (k === beltNow) return; beltNow = k; const slack = 1 - k, uy = UP.y - 0.018 * slack, d = uy - LOW.y, al = Math.asin((RU - RL) / d);
  upSpin.position.y = P_ACT.up.position.y = uy; P_ACT.up.position.y = uy;
  const path = []; for (let i = 0; i <= 18; i++) { const a = lerp(-al, PI + al, i / 18); path.push([Math.cos(a) * RU, uy + Math.sin(a) * RU]); }
  const L = [Math.cos(PI + al) * RL, LOW.y + Math.sin(PI + al) * RL], a0 = path[path.length - 1]; for (let i = 1; i < 10; i++) { const t = i / 10; path.push([lerp(a0[0], L[0], t) - 0.045 * slack * Math.sin(t * PI), lerp(a0[1], L[1], t)]); }
  for (let i = 0; i <= 18; i++) { const a = lerp(PI + al, TAU - al, i / 18); path.push([Math.cos(a) * RL, LOW.y + Math.sin(a) * RL - 0.012 * slack * -Math.sin(a) * -1]); }
  const b0 = path[path.length - 1], b1 = path[0]; for (let i = 1; i <= 10; i++) { const t = i / 10; path.push([lerp(b0[0], b1[0], t) + 0.03 * slack * Math.sin(t * PI), lerp(b0[1], b1[1], t)]); }
  const pos = [], idx = [], n = path.length, prof = [[-0.0085, 0.006], [0.0085, 0.006], [0.006, -0.007], [-0.006, -0.007]];
  for (let q = 0; q < 4; q++) { const x0 = LOW.x - 0.054 + q * 0.036, o = q * n * 4; path.forEach((p, i) => { const cy = i < 23 ? uy : LOW.y, a = path[(i + n - 1) % n], b = path[(i + 1) % n]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * p[0] + ny * (p[1] - (uy + LOW.y) / 2) < 0) { nx = -nx; ny = -ny; } prof.forEach(v => pos.push(x0 + v[0], p[1] + ny * v[1], p[0] + nx * v[1])); });
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = o + i * 4 + j, b = o + i * 4 + (j + 1) % 4; idx.push(a, b, b + 4, a, b + 4, a + 4); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (!beltMesh) { MAT.beltM = M(0x23262a, { roughness: 0.85, side: T.DoubleSide }); beltMesh = mesh(g, MAT.beltM); beltMesh.userData.keep = true; P_BELT.g.add(beltMesh); } else { beltMesh.geometry.dispose(); beltMesh.geometry = g; }
}
setBelt(1);
/* Drehung: em Winkel des Motors, dr Winkel der Antriebswelle (rad) */
function setDrive(em, dr) { crankSpin.rotation.x = fanSpin.rotation.x = -em; upSpin.rotation.x = -em * R44.belt; shaftSpin.userData.a.rotation.x = -dr; tailSpin.userData.a.rotation.x = dr; }

/* gezahntes Kegelradpaar im Hauptgetriebe, sichtbar bei durchsichtigem Gehäuse */
const P_BEV = part('bevel-gears', 'drive'), bevBig = new T.Group(), bevPin = new T.Group();
(function () {
  const y = KY(1.41), bev = (n, r, h, ax) => { const g = new T.Group(), prof = [[0.02, 0], [r, 0], [r * 0.98, h * 0.25], [r * 0.72, h], [0.02, h]]; g.add(mesh(revolve(prof, { seg: 48 }), MAT.gear)); for (let i = 0; i < n; i++) { const a = i / n * TAU, t = box(r * 0.3, 0.008, TAU * r / n * 0.42, MAT.gear, Math.cos(a) * r * 0.86, h * 0.64, Math.sin(a) * r * 0.86); t.rotation.set(0, -a, 0); t.rotateZ(-Math.atan2(h * 0.75, r * 0.26)); g.add(t); } if (ax) g.rotation.z = ax; return g; };
  bevBig.position.set(0, y - 0.045, 0); bevBig.add(bev(57, 0.135, 0.03, 0)); P_BEV.g.add(bevBig);
  bevPin.position.set(-0.155, y + 0.0, 0); const p = bev(11, 0.034, 0.05, -PI / 2); bevPin.add(p); P_BEV.g.add(bevPin);
})();
