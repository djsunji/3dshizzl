/* H125, Teil 30: Hydraulik, Steuergestänge, Kraftstoff, Elektrik, Lichter, dazu die Strömungspunkte von Luft und Gas.
   Lage der Leitungen sinnvoll angenähert. Zwei Hydrauliksysteme («dual hydraulics», Voraussetzung für 2370 kg). */
const P_SERVO = part('servos', 'hyd'), P_TSERVO = part('tail-servo', 'hyd'), P_PUMP = part('hyd-pumps', 'hyd'), P_RES = part('hyd-reservoirs', 'hyd'), P_HL1 = part('hyd-line-1', 'hyd'), P_HL2 = part('hyd-line-2', 'hyd');
const P_RODS = part('control-rods', 'ctl'), P_MIX = part('mixing-unit', 'ctl'), P_TROD = part('tail-control', 'ctl');
const P_TANK = part('fuel-tank', 'fuel'), P_BOOST = part('booster-pump', 'fuel'), P_FLINE = part('fuel-line', 'fuel'), P_FILL = part('fuel-filler', 'fuel'), P_FSOV = part('fuel-shutoff', 'fuel');
const P_BAT = part('battery', 'elec'), P_EMB = part('master-box', 'elec'), P_WIRE = part('wiring', 'elec'), P_NAV = part('nav-lights', 'elec'), P_BCN = part('beacon', 'elec'), P_LDG = part('landing-lights', 'elec'), P_GPU = part('ground-power', 'elec');
const LAMPS = [];
(function () {
  /* ---------- Hauptzylinder: drei Doppelzylinder vom Getriebegehäuse zur festen Taumelscheibe ---------- */
  MOV.servos = [];
  const lowPt = k => { const a = SERVO.az[k] * D2R; return V(-0.035 - Math.cos(a) * 0.275, 2.02, -Math.sin(a) * 0.275); };
  SERVO.az.forEach((az, k) => {
    const g = new T.Group(), rodG = mesh(new T.CylinderGeometry(0.0125, 0.0125, 1, 12), MAT.chrome); P_SERVO.g.add(g); P_SERVO.g.add(rodG); rodG.userData.keep = true;
    g.position.copy(lowPt(k)); g.add(rod(V(0, 0, 0), V(0, 0.05, 0), 0.016, MAT.steel, 12)); g.add(rod(V(0, 0.05, 0), V(0, 0.155, 0), 0.032, MAT.s_hyd, 20)); g.add(rod(V(0, 0.155, 0), V(0, 0.172, 0), 0.036, MAT.alu, 20)); g.add(rod(V(0, 0.172, 0), V(0, 0.277, 0), 0.032, MAT.s_hyd2, 20)); g.add(rod(V(0, 0.277, 0), V(0, 0.292, 0), 0.030, MAT.alu, 20)); g.add(box(0.035, 0.20, 0.035, MAT.alu, 0.0, 0.165, 0.045)); g.add(ball(0.022, MAT.steel, 0, 0, 0));
    MOV.servos.push({ g, r: rodG, lo: lowPt(k), k });
  });
  /* Pumpen, Behälter, Leitungen: System 1 (rosa) riemengetrieben an der Eingangswelle, System 2 (violett) am Hauptgetriebe */
  const PU = P_PUMP.g; PU.add(rod(V(-0.36, 2.21, -0.13), V(-0.27, 2.21, -0.13), 0.032, MAT.s_hyd, 20)); PU.add(rod(V(-0.375, 2.21, -0.13), V(-0.36, 2.21, -0.13), 0.036, MAT.dark, 24)); PU.add(rod(V(0.16, 2.06, 0.13), V(0.25, 2.06, 0.19), 0.030, MAT.s_hyd2, 20));
  { const b = [], c1 = V(-0.367, MGBIN.y, 0), c2 = V(-0.367, 2.21, -0.13), d = c2.clone().sub(c1).normalize(), n = V(0, -d.z, d.y); for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; b.push(c2.clone().addScaledVector(n, 0.037 * Math.cos(a)).addScaledVector(d, 0.037 * Math.sin(a))); } for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; b.push(c1.clone().addScaledVector(n, -0.052 * Math.cos(a)).addScaledVector(d, -0.052 * Math.sin(a))); } b.push(b[0].clone()); PU.add(mesh(sweep(b, 0.006, 6), MAT.rubber)); }
  const RS = P_RES.g; RS.add(rod(V(0.27, 2.10, -0.24), V(0.27, 2.28, -0.24), 0.055, MAT.s_hyd, 26)); RS.add(rod(V(0.27, 2.28, -0.24), V(0.27, 2.30, -0.24), 0.026, MAT.black, 18)); RS.add(rod(V(0.27, 2.10, 0.24), V(0.27, 2.28, 0.24), 0.055, MAT.s_hyd2, 26)); RS.add(rod(V(0.27, 2.28, 0.24), V(0.27, 2.30, 0.24), 0.026, MAT.black, 18));
  const hp = i => () => E.hydP[i] > 15;
  const f1 = { col: SYS.hyd, on: hp(0), v: 0.35, gap: 0.07 }, f2 = { col: SYS.hyd2, on: hp(1), v: 0.35, gap: 0.07 };
  pipe(P_HL1, [[0.27, 2.11, -0.18], [0.10, 1.985, -0.30], [-0.28, 1.985, -0.24], [-0.31, 2.18, -0.13]], 0.007, MAT.s_hyd, { flow: f1 });
  pipe(P_HL2, [[0.27, 2.11, 0.18], [0.26, 2.0, 0.22], [0.22, 2.03, 0.18]], 0.007, MAT.s_hyd2, { flow: f2 });
  SERVO.az.forEach((az, k) => { const p = lowPt(k), o = V(p.x + 0.035, 0, 0).setZ(p.z).normalize(); pipe(P_HL1, [[-0.27, 2.19, -0.13], [-0.20, 1.975, -0.26], [p.x + o.x * 0.09, 1.99, p.z + o.z * 0.09], [p.x + 0.02, 2.10, p.z + 0.05]], 0.0055, MAT.s_hyd, { flow: f1 }); pipe(P_HL2, [[0.22, 2.08, 0.17], [0.16, 1.97, 0.27], [p.x + o.x * 0.12, 1.98, p.z + o.z * 0.12], [p.x + 0.02, 2.23, p.z + 0.05]], 0.0055, MAT.s_hyd2, { flow: f2 }); });
  const TS = P_TSERVO.g; TS.add(rod(V(-1.62, 1.60, 0.10), V(-1.86, 1.60, 0.10), 0.026, MAT.s_hyd, 20)); TS.add(rod(V(-1.58, 1.60, 0.10), V(-1.95, 1.60, 0.10), 0.011, MAT.chrome, 12)); TS.add(rod(V(-1.70, 1.67, 0.10), V(-1.80, 1.67, 0.10), 0.030, MAT.alu, 18)); pipe(P_HL1, [[-0.30, 2.18, -0.14], [-0.42, 1.90, -0.22], [-1.2, 1.74, -0.16], [-1.55, 1.68, 0.05], [-1.66, 1.63, 0.10]], 0.0055, MAT.s_hyd, { flow: f1 });

  /* ---------- Steuergestänge: Knüppel → Mischhebel → Zylinder ---------- */
  const R = P_RODS.g, rd = (a, b, r) => R.add(rod(V(...a), V(...b), r || 0.0095, MAT.s_ctl, 10)); [0.42, -0.42].forEach(z => rd([2.16, 0.93, z], [2.16, 0.93, 0], 0.013)); rd([2.12, 0.90, 0.06], [0.52, 0.90, 0.06]); rd([2.12, 0.90, -0.06], [0.52, 0.90, -0.06]); [0.155, -0.685].forEach(z => rd([1.42, 1.04, z], [1.30, 0.90, 0])); rd([1.30, 0.90, 0], [0.52, 0.90, 0]);
  [0.06, 0, -0.06].forEach((z, i) => { rd([0.52, 0.90, z], [0.485, 1.90, z * 1.7]); R.add(ball(0.018, MAT.steel, 0.52, 0.90, z)); });
  const X = P_MIX.g; X.add(rod(V(0.40, 1.915, -0.16), V(0.40, 1.915, 0.16), 0.016, MAT.steel, 14)); [0.10, 0, -0.10].forEach(z => { X.add(box(0.15, 0.02, 0.014, MAT.s_ctl, 0.42, 1.915, z)); }); SERVO.az.forEach((a, k) => { const p = lowPt(k), z = [0, -0.10, 0.10][k]; X.add(rod(V(0.35, 1.915, z), V(p.x, 1.925, p.z), 0.0095, MAT.s_ctl, 10)); X.add(rod(V(p.x, 1.925, p.z), V(p.x, 2.02, p.z), 0.010, MAT.s_ctl, 10)); });
  /* Pedale → Heckrotorzylinder → Steuerspinne */
  const Q = P_TROD; { const rl = (pts, r) => Q.g.add(mesh(sweep(rline(pts, 0.08), r, 8), MAT.s_ctl)); rl([[2.72, 0.97, 0.10], [2.60, 0.885, 0.12], [0.60, 0.885, 0.12], [0.20, 1.10, 0.47], [-0.70, 1.45, 0.30], [-1.58, 1.60, 0.10]], 0.008); rl([[-1.95, 1.60, 0.10], [-3.2, 1.62, 0.09], [-5.5, 1.735, 0.05], [-5.95, 1.80, 0.07], [-5.99, 1.90, 0.16]], 0.008); Q.g.add(rod(V(-5.99, 1.88, 0.16), V(-5.99, 1.93, 0.26), 0.012, MAT.steel, 10)); Q.g.add(rod(V(-5.99, 1.93, 0.255), V(-6.04, 1.985, 0.285), 0.010, MAT.steel, 10)); }

  /* ---------- Kraftstoff: ein Tank hinter der Kabine unter dem Getriebedeck ---------- */
  const tk = (g, k, ytop, mat) => { const rr = []; [0.36, 0.30, 0.05, -0.20, -0.42, -0.47].forEach((x, i) => { const e = (i === 0 || i === 5) ? 0.92 : 1, w = Math.min(fusHalf(x, 1.3) - 0.06, 0.74) * k * e, yb = Math.max(fusBot(x, 0.35) + 0.06, 0.78), yt = Math.min(ytop, 1.78), r = []; for (let j = 0; j < 36; j++) { const a = j / 36 * TAU, c = Math.cos(a), s = Math.sin(a), y = (yb + yt) / 2 + (yt - yb) / 2 * e * Math.sign(c) * Math.pow(Math.abs(c), 0.42), z = w * Math.sign(s) * Math.pow(Math.abs(s), 0.42); r.push(V(x, y, Math.sign(z) * Math.min(Math.abs(z), Math.max(0.02, fusHalf(x, y) - 0.05)))); } rr.push(r); }); return mesh(loft(rr, { solid: true, capA: true, capB: true }), mat); };
  const t0 = tk(P_TANK.g, 1, 1.78, MAT.tank); t0.userData.keep = true; t0.renderOrder = 2; P_TANK.g.add(t0); MOV.fuelLvl = null; MOV.setFuel = kg => { const y = lerp(0.84, 1.75, clamp(kg / 430, 0.03, 1)); if (MOV.fuelLvl) { if (Math.abs(MOV.fuelY - y) < 0.012) return; P_TANK.g.remove(MOV.fuelLvl); MOV.fuelLvl.geometry.dispose(); } MOV.fuelY = y; MOV.fuelLvl = tk(P_TANK.g, 0.985, y, MAT.fuel); MOV.fuelLvl.userData.keep = true; P_TANK.g.add(MOV.fuelLvl); };
  MOV.setFuel(400);
  P_BOOST.g.add(rod(V(0.10, 0.80, 0.12), V(0.10, 0.90, 0.12), 0.040, MAT.alu, 20)); P_BOOST.g.add(rod(V(0.10, 0.79, 0.12), V(0.10, 0.80, 0.12), 0.055, MAT.dark, 24));
  const ff = { col: SYS.fuel, on: () => E.lit, rate: () => 0.4 + E.ff / 90, v: 0.3, gap: 0.09 };
  pipe(P_FLINE, [[0.10, 0.90, 0.12], [0.10, 1.70, 0.12], [-0.30, 1.84, -0.18], [-0.45, 1.97, -0.27], [-0.56, 1.99, -0.27], [-0.64, 2.03, -0.24]], 0.0085, MAT.s_fuel, { flow: ff });
  pipe(P_FLINE, [[-0.675, 2.13, -0.12], [-0.60, 2.20, -0.10], [-0.525, 2.265, -0.02], [-0.52, 2.27, 0], [-0.868, 2.27, 0]], 0.0055, MAT.s_fuel, { flow: ff });
  P_FSOV.g.add(box(0.06, 0.05, 0.05, MAT.redm, -0.36, 1.87, -0.215)); P_FSOV.g.add(rod(V(-0.36, 1.895, -0.215), V(-0.36, 1.935, -0.215), 0.010, MAT.steel, 8));
  { const x = 0.05, y = 1.62, z = -fusHalf(x, y); P_FILL.g.add(rod(V(x, y, z - 0.008), V(x, y, z + 0.05), 0.052, MAT.black, 26)); P_FILL.g.add(rod(V(x, y, z - 0.014), V(x, y, z - 0.006), 0.036, MAT.steel, 22)); P_FILL.g.add(box(0.05, 0.010, 0.006, MAT.redm, x, y, z - 0.017)); pipe(P_FILL, [[x, y, z + 0.03], [x, 1.60, -0.72], [x, 1.55, -0.66]], 0.035, MAT.s_fuel, { seg: 12 }); }

  /* ---------- Elektrik ---------- */
  P_BAT.g.add(box(0.26, 0.20, 0.17, MAT.s_elec, -0.93, 1.27, 0.17)); P_BAT.g.add(box(0.262, 0.03, 0.172, MAT.black, -0.93, 1.38, 0.17)); [0.12, 0.22].forEach(z => P_BAT.g.add(rod(V(-0.80, 1.31, z), V(-0.775, 1.31, z), 0.014, MAT.copper, 12)));
  P_EMB.g.add(box(0.20, 0.16, 0.10, MAT.black, -0.62, 1.62, 0.20)); P_EMB.g.add(box(0.16, 0.10, 0.004, MAT.s_elec, -0.62, 1.63, 0.252));
  { const x = -0.88, y = 1.12, z = fusHalf(x, y); P_GPU.g.add(rod(V(x, y, z - 0.04), V(x, y, z + 0.006), 0.036, MAT.black, 20)); [0, 1, 2].forEach(k => P_GPU.g.add(rod(V(x - 0.014 + k * 0.014, y, z), V(x - 0.014 + k * 0.014, y, z + 0.010), 0.004, MAT.brass, 8))); }
  const bus = () => E.bat || E.genOn, wf = (on, rev) => ({ flow: { col: SYS.elec, on, v: 0.6, gap: 0.10, size: 0.009 }, rev });
  pipe(P_WIRE, [[-0.775, 1.31, 0.17], [-0.70, 1.33, 0.20], [-0.62, 1.55, 0.20]], 0.008, MAT.s_elec, wf(() => E.bat && !E.genOn)); pipe(P_WIRE, [[-0.38, 2.15, 0.145], [-0.40, 1.92, 0.22], [-0.56, 1.80, 0.22], [-0.62, 1.70, 0.20]], 0.009, MAT.s_elec, wf(() => E.genOn)); pipe(P_WIRE, [[-0.60, 1.68, 0.16], [-0.52, 1.86, 0.20], [-0.36, 1.95, 0.20], [-0.33, 2.02, 0.17]], 0.009, MAT.copper, wf(() => E.starter));
  pipe(P_WIRE, [[-0.52, 1.60, 0.20], [-0.10, 1.80, 0.52], [0.40, 1.86, 0.70], [0.55, 0.90, 0.30], [2.30, 0.86, 0.05], [2.62, 0.95, 0.02], [2.66, 1.25, 0.02]], 0.006, MAT.s_elec, wf(bus)); pipe(P_WIRE, [[-0.85, 1.62, -0.11], [-0.62, 1.70, -0.20], [-0.60, 1.90, -0.20], [-0.675, 2.02, -0.19]], 0.0055, MAT.s_elec, wf(() => E.lit)); pipe(P_WIRE, [[-0.70, 1.62, 0.18], [-0.80, 1.65, -0.10]], 0.0055, MAT.s_elec, wf(bus));
  pipe(P_WIRE, [[-0.70, 1.58, 0.20], [-1.5, 1.40, 0.10], [-4.6, 1.66, 0.04], [-6.5, 1.80, 0], [-7.15, 3.1, 0]], 0.005, MAT.s_elec, wf(() => bus() && E.lights)); pipe(P_WIRE, [[-0.55, 1.55, 0.20], [-0.45, 0.80, 0.10], [1.0, 0.70, 0.10], [1.55, 0.68, 0.10]], 0.005, MAT.s_elec, wf(() => bus() && E.lights));
  /* Lichter */
  const lamp = (p, x, y, z, col, r, blink, gs) => { const m = mesh(new T.SphereGeometry(r, 14, 10), M(col, { roughness: 0.2, transparent: true, opacity: 0.92, emissive: lin(col), emissiveIntensity: 0 }), x, y, z); m.userData.keep = true; p.g.add(m); const gl = glow(col, gs || r * 14); gl.position.set(x, y, z); gl.visible = false; p.g.add(gl); LAMPS.push({ m, gl, blink }); };
  lamp(P_NAV, -4.66, 1.63, -1.285, '#ff2a1f', 0.022); lamp(P_NAV, -4.66, 1.63, 1.285, '#22e06a', 0.022); lamp(P_NAV, -7.215, 1.838, 0, '#ffffff', 0.020); P_BCN.g.add(rod(V(-7.25, 3.262, 0), V(-7.25, 3.285, 0), 0.034, MAT.dark, 20)); lamp(P_BCN, -7.25, 3.305, 0, '#ff2a1f', 0.034, true, 0.6);
  [1.70, 1.45].forEach((x, i) => { const z = i ? -0.12 : 0.12, y = fusBot(x, 0.12); P_LDG.g.add(rod(V(x - 0.02, y - 0.035, z), V(x + 0.03, y - 0.020, z), 0.058, MAT.dark, 24)); const l = rod(V(x + 0.03, y - 0.022, z), V(x + 0.036, y - 0.020, z), 0.050, M('#eef4ff', { roughness: 0.1, emissive: 0xffffff, emissiveIntensity: 0 }), 24); l.userData.keep = true; P_LDG.g.add(l); const gl = glow('#f4f8ff', 0.34); gl.position.set(x + 0.05, y - 0.02, z); gl.visible = false; P_LDG.g.add(gl); LAMPS.push({ m: l, gl, blink: false }); });

  /* ---------- Weg der Luft durch das Triebwerk ---------- */
  const air = (pts, col, on, v, rate, part_, size) => flow(rline(pts, 0.03).map(p => V(p.x, p.y + AX.y, p.z)), { col, on, v, rate, part: part_, gap: 0.045, size: size || 0.0065 });
  const run = () => E.ng > 8, hot = () => E.lit && E.ng > 20, rt = () => 0.3 + E.ng / 60;
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU + 0.2, C = (r, x, t) => [x, r * Math.cos(a + (t || 0)), r * Math.sin(a + (t || 0))];
    air([C(0.36, -0.50 - (Math.cos(a) > 0 ? 0.1 : 0)), C(0.20, -0.515), C(0.115, -0.56), C(0.112, -0.68), C(0.125, -0.715), C(0.150, -0.745, 0.3), C(0.215, -0.752, 0.7), C(0.218, -0.80, 0.75), C(0.214, -0.88, 0.8)], SYS.air, run, 0.30, rt, P_AXC);
    air([C(0.214, -0.88, 0.8), C(0.175, -0.90, 0.85), C(0.150, -0.95, 0.9), C(0.128, -0.99, 1.0)], '#ffb03a', hot, 0.25, rt, P_COMB, 0.0085);
    air([C(0.128, -0.99, 1.0), C(0.127, -1.06, 1.1), C(0.140, -1.12, 1.0), C(0.150, -1.20, 0.95), C(0.165, -1.40, 0.95).map((v, i) => i === 1 ? v + 0.04 : v), C(0.165, -1.76, 0.95).map((v, i) => i === 1 ? v + 0.10 : v), C(0.20, -2.45, 0.95).map((v, i) => i === 1 ? v + 0.24 : v)], SYS.exh, hot, 0.45, rt, P_EXH, 0.0085);
  }
})();
function setServos() { MOV.servos.forEach(s => { const a = SERVO.az[s.k] * D2R, p = _a.set(-Math.cos(a) * SERVO.r, -0.028, -Math.sin(a) * SERVO.r).applyQuaternion(MOV.swN.quaternion).add(MOV.swN.position).applyAxisAngle(V(0, 0, 1), TILT); p.y += H.hub; const d = p.clone().sub(s.lo).normalize(); s.g.quaternion.setFromUnitVectors(_Y, d); const b = s.lo.clone().addScaledVector(d, 0.20), L = p.distanceTo(b); s.r.position.copy(b).addScaledVector(d, L / 2); s.r.quaternion.setFromUnitVectors(_Y, d); s.r.scale.set(1, L, 1); }); }
function setLights(t, E) { const on = E.lights && (E.bat || E.genOn); LAMPS.forEach(l => { const v = on && (!l.blink || (t % 1.1) < 0.12) ? 1 : 0; if (l.v !== v) { l.v = v; l.m.material.emissiveIntensity = v * 2.2; l.gl.visible = !!v; } }); return on; }
