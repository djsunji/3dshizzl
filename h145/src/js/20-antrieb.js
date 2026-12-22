/* H145, Teil 20: Hauptrotor (fünf Blätter, lagerlos), Taumelscheibe, Hauptgetriebe mit Zahnrädern, Rotorbremse, Heckantrieb und Fenestron.
   setRotor(phi, E) stellt alles nach dem Drehwinkel phi (rad) und dem Zustand E. Der Rotor dreht von oben gesehen gegen den Uhrzeigersinn. */
const HUB = { y: 3.33, ph: 0.34 };                                                                          // Höhe der Blattebene, Radius der gedachten Schlagstelle im biegsamen Blatthals
const P_BLADE = part('blades', 'rotor'), P_HUB = part('hub-shaft', 'rotor'), P_CUFF = part('control-cuffs', 'rotor'), P_DAMP = part('dampers', 'rotor'), P_CAP = part('hub-cap', 'rotor'), P_SWASH = part('swashplate', 'rotor'), P_LINK = part('pitch-links', 'rotor');
const SPIN = { hub: new T.Group(), cap: new T.Group(), rs: new T.Group(), blades: [], cuffs: [], damp: [], links: [] };
SPIN.hub.position.y = SPIN.cap.position.y = HUB.y; P_HUB.g.add(SPIN.hub); P_CAP.g.add(SPIN.cap);
(function () {
  /* Hub-shaft: Mast und Rotorstern aus einem Stück, fünf Arme mit je zwei Bolzen */
  SPIN.hub.add(mesh(revolve([[0.10, 0.045], [0.115, 0.02], [0.115, -0.03], [0.085, -0.07], [0.068, -0.14], [0.062, -0.52], [0.075, -0.56], [0.075, -0.60], [0, -0.60], [0, 0.045]], { seg: 32 }), MAT.titan));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU, g = new T.Group(); g.rotation.y = a;
    const s = new T.Shape(); s.moveTo(0.05, -0.085); s.lineTo(0.2, -0.062); s.lineTo(0.25, -0.05); s.lineTo(0.25, 0.05); s.lineTo(0.2, 0.062); s.lineTo(0.05, 0.085); const arm = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); arm.rotateX(-PI / 2); arm.translate(0, -0.03, 0);
    g.add(new T.Mesh(arm, MAT.titan)); [1, -1].forEach(k => g.add(mesh(new T.CylinderGeometry(0.014, 0.014, 0.10, 12), MAT.steel, 0.215, 0, k * 0.032))); SPIN.hub.add(g);
  }
  SPIN.cap.add(mesh(revolve([[0, 0.285], [0.08, 0.28], [0.18, 0.257], [0.27, 0.21], [0.335, 0.145], [0.36, 0.09], [0.362, 0.068], [0.34, 0.064], [0.26, 0.10], [0, 0.18]], { seg: 48 }), MAT.red));
  /* Blatt: Hals mit Torsionselement, tragendes Profil ab 1,35 m, Spitze zurückgezogen und zugespitzt */
  const chord = curve([[0.24, 0.10], [0.34, 0.10], [0.6, 0.11], [1.1, 0.15], [1.45, 0.285], [1.8, 0.31], [4.75, 0.31], [5.1, 0.265], [5.3, 0.19], [5.4, 0.10]]), sweepX = curve([[0.34, 0], [4.85, 0], [5.1, 0.03], [5.3, 0.10], [5.4, 0.165]]), thick = curve([[0.34, 0.28], [1.1, 0.24], [1.5, 0.15], [2.2, 0.12], [5.4, 0.095]]), tw = r => (r < 1.4 ? 0 : -10 * (r - 1.4) / 4) + 6;
  const bladeGeo = (r0, r1, nu) => surf((u, v) => {                                                          // Blatt entlang +x, Vorderkante zur Drehrichtung (-z)
    const r = lerp(r0, r1, u), c = chord(r)[0], a = v * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, thick(r)[0]) * (Math.sin(a) >= 0 ? 1 : -1) * c, k = tw(r) * D2R, q = (xc - 0.27) * c + sweepX(r)[0], cam = 0.018 * c * 4 * xc * (1 - xc);
    return V(r - HUB.ph, (th + cam) * Math.cos(k) - q * Math.sin(k), q * Math.cos(k) + th * Math.sin(k)); }, nu, 30, { out: p => V(0, 1, 0).multiplyScalar(p.y) });
  const parts0 = [[1.2, 2.85, MAT.blade, 16], [2.85, 3.35, MAT.bladeY, 4], [3.35, 3.95, MAT.blade, 4], [3.95, 4.45, MAT.bladeY, 4], [4.45, 4.95, MAT.blade, 6], [4.95, 5.4, MAT.bladeY, 14]].map(q => [bladeGeo(q[0], q[1], q[3]), q[2]]);
  const neck = bladeGeo(0.24, 1.2, 14), bead = surf((u, v) => { const r = lerp(1.5, 5.05, u), c = chord(r)[0], a = v * PI - PI / 2, k = tw(r) * D2R, q = -0.268 * c + sweepX(r)[0]; return V(r - HUB.ph, 0.013 * Math.sin(a) - q * Math.sin(k), q * Math.cos(k) - 0.004 + 0.012 * (1 - Math.cos(a))); }, 24, 6, { out: V(0, 0, -1) });       // Erosionsschutz an der Vorderkante
  /* Steuertüte: steife Hülle um den biegsamen Hals, leitet den Einstellwinkel ins Blatt */
  const cuff = surf((u, v) => { const r = lerp(0.275, 1.5, u), w = curveCuff(r), a = v * TAU, k = tw(r) * D2R * sstep(1, 1.5, r), z = w[0] * Math.cos(a) + w[2], y = w[1] * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.8); return V(r - HUB.ph, y * Math.cos(k) - z * Math.sin(k), z * Math.cos(k) + y * Math.sin(k)); }, 30, 28, { out: p => V(0, p.y, p.z) });
  for (let i = 0; i < 5; i++) {
    const mk = P => { const spin = new T.Group(), flap = new T.Group(), feather = new T.Group(); spin.position.y = HUB.y; flap.position.x = HUB.ph; spin.add(flap); flap.add(feather); P.g.add(spin); return { spin: spin, flap: flap, feather: feather }; };
    const b = mk(P_BLADE); parts0.forEach(q => b.feather.add(new T.Mesh(q[0], q[1]))); b.feather.add(new T.Mesh(neck, MAT.blade)); b.feather.add(new T.Mesh(bead, MAT.steel)); b.feather.add(rod(V(4.72, 0.0, 0.2), V(4.72, 0.004, 0.235), 0.02, MAT.blade, 4)); SPIN.blades.push(b);
    const c = mk(P_CUFF); c.feather.add(new T.Mesh(cuff, MAT.cuff)); c.feather.add(new T.Mesh(sweep(rline([V(0.14, -0.01, -0.09), V(0.12, -0.03, -0.17), V(0.02, -0.03, -0.19)], 0.03), 0.02, 8), MAT.steel)); SPIN.cuffs.push(c);                                                                           // Steuerhorn vor der Vorderkante
    const d = mk(P_DAMP); [1, -1].forEach(k => { d.flap.add(mesh(new T.CylinderGeometry(0.048, 0.055, 0.035, 20), MAT.rubber, 0.09, k * 0.082, 0)); d.flap.add(mesh(new T.CylinderGeometry(0.036, 0.036, 0.014, 20), MAT.alu, 0.09, k * 0.105, 0)); }); SPIN.damp.push(d);
    const l = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 1, 10), MAT.steel), e1 = ball(0.021, MAT.dark, 0, 0, 0, 10), e2 = ball(0.021, MAT.dark, 0, 0, 0, 10); [l, e1, e2].forEach(m => { m.userData.keep = true; P_LINK.g.add(m); }); SPIN.links.push([l, e1, e2]);
  }
})();
function curveCuff(r) { if (!curveCuff.c) curveCuff.c = curve([[0.275, 0.075, 0.052, 0], [0.36, 0.092, 0.068, 0], [0.5, 0.115, 0.075, 0], [0.8, 0.105, 0.058, 0.005], [1.15, 0.125, 0.044, 0.03], [1.5, 0.150, 0.026, 0.065]]); return curveCuff.c(r); }
/* Taumelscheibe: feststehender und drehender Ring um das Mastrohr */
const SW = { y: 3.015, r: 0.19, tilt: new T.Group(), fix: new T.Group() };
SW.tilt.position.y = SW.y; P_SWASH.g.add(SW.tilt); SW.tilt.add(SW.fix); SW.tilt.add(SPIN.rs);
SW.fix.add(mesh(revolve([[0.10, -0.035], [0.165, -0.035], [0.165, 0], [0.10, 0]], { seg: 40 }), MAT.dark)); [0, 2.09, 4.19].forEach(a => SW.fix.add(rod(V(0.13 * Math.cos(a), -0.02, 0.13 * Math.sin(a)), V(0.21 * Math.cos(a), -0.02, 0.21 * Math.sin(a)), 0.018, MAT.dark, 10)));
SPIN.rs.add(mesh(revolve([[0.105, 0.006], [0.18, 0.006], [0.18, 0.04], [0.105, 0.04]], { seg: 40 }), MAT.alu)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; SPIN.rs.add(rod(V(0.16 * Math.cos(a), 0.023, -0.16 * Math.sin(a)), V(0.225 * Math.cos(a), 0.023, -0.225 * Math.sin(a)), 0.016, MAT.alu, 8)); }
P_SWASH.g.add(mesh(revolve([[0.098, -0.10], [0.115, -0.10], [0.115, 0.02], [0.098, 0.02]], { seg: 32 }), MAT.steel, 0, SW.y - 0.03, 0));

/* ---------- Hauptgetriebe: zwei Eingänge, Sammelrad, Planetenstufe. Gehäuse durchsichtig schaltbar ---------- */
const P_MGB = part('main-gearbox', 'drive'), P_GEARS = part('gear-train', 'drive'), P_FREE = part('freewheels', 'drive'), P_INPUT = part('input-shafts', 'drive'), P_RBRK = part('rotor-brake', 'drive'), P_TDS = part('tail-drive-shaft', 'drive'), P_COOL = part('oil-cooler', 'drive'), P_MOUNT = part('gearbox-mounts', 'drive');
const GT = { sun: new T.Group(), carrier: new T.Group(), planets: [], coll: new T.Group(), pin: [], bev: [], shaft: [], fw: [], tail: null };
function gearGeo(r, h, z, bore) { const s = new T.Shape(), d = Math.min(0.012, r * 0.14); for (let i = 0; i < z; i++) [[0, -d], [0.28, -d], [0.42, 0], [0.62, 0], [0.8, -d]].forEach((q, k) => { const a = (i + q[0]) / z * TAU, R = r + q[1], x = R * Math.cos(a), y = R * Math.sin(a); if (i + k === 0) s.moveTo(x, y); else s.lineTo(x, y); }); if (bore) { const p = new T.Path(); p.absarc(0, 0, bore, 0, TAU, true); s.holes.push(p); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }); g.rotateX(-PI / 2); g.translate(0, -h / 2, 0); return g; }
const RING = { y: 2.735, sun: 0.066, pl: 0.062, r: 0.128 }, COLL = { y: 2.60, r: 0.21 };
(function () {
  P_MGB.g.add(mesh(revolve([[0.082, 2.99], [0.10, 2.99], [0.125, 2.93], [0.17, 2.85], [0.215, 2.80], [0.22, 2.66], [0.30, 2.64], [0.31, 2.55], [0.26, 2.50], [0.22, 2.38], [0, 2.38], [0, 2.41], [0.20, 2.41], [0.235, 2.51], [0.285, 2.56], [0.28, 2.62], [0.20, 2.64], [0.20, 2.79], [0.155, 2.83], [0.11, 2.91], [0.082, 2.95]], { seg: 48 }), MAT.mag));
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; P_MGB.g.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.02, 6), MAT.steel, 0.265 * Math.cos(a), 2.652, 0.265 * Math.sin(a))); }
  [1, -1].forEach(s => { P_MGB.g.add(rod(V(-0.12, 2.6, s * 0.24), V(-0.42, 2.6, s * 0.40), 0.085, MAT.mag, 24, 0.07)); P_MGB.g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.01, 16).rotateX(PI / 2), MAT.s_oil, 0.16, 2.44, s * 0.19)); });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { P_MOUNT.g.add(rod(V(q[0] * 0.2, 2.7, q[1] * 0.12), V(q[0] * 0.36, 2.42, q[1] * 0.30), 0.018, MAT.steel, 10)); P_MOUNT.g.add(box(0.09, 0.03, 0.09, MAT.dark, q[0] * 0.37, 2.43, q[1] * 0.31)); P_MOUNT.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.04, 16), MAT.rubber, q[0] * 0.37, 2.465, q[1] * 0.31)); });
  /* Planetenstufe: Sonne treibt, Hohlrad steht, Steg dreht den Mast */
  GT.sun.position.y = RING.y; GT.sun.add(new T.Mesh(gearGeo(RING.sun, 0.05, 24), MAT.gear2)); GT.sun.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.15, 16), MAT.gear2, 0, -0.08, 0)); P_GEARS.g.add(GT.sun);
  GT.carrier.position.y = RING.y; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = new T.Group(); p.position.set(RING.r * Math.cos(a), 0, RING.r * Math.sin(a)); p.add(new T.Mesh(gearGeo(RING.pl, 0.045, 22, 0.02), MAT.gear)); GT.carrier.add(p); GT.planets.push(p); GT.carrier.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.09, 12), MAT.steel, p.position.x, 0.02, p.position.z)); }
  GT.carrier.add(mesh(revolve([[0.03, 0.05], [0.16, 0.05], [0.16, 0.068], [0.065, 0.075], [0.055, 0.2], [0.03, 0.2]], { seg: 32 }), MAT.titan)); P_GEARS.g.add(GT.carrier);
  P_GEARS.g.add(mesh(revolve([[0.192, -0.035], [0.199, -0.035], [0.199, 0.035], [0.192, 0.035]], { seg: 60 }), MAT.steel, 0, RING.y, 0));
  GT.coll.position.y = COLL.y; GT.coll.add(new T.Mesh(gearGeo(COLL.r, 0.035, 72, 0.12), MAT.gear)); GT.coll.add(mesh(revolve([[0.025, -0.012], [0.125, -0.012], [0.125, 0.012], [0.025, 0.012]], { seg: 32 }), MAT.gear)); P_GEARS.g.add(GT.coll);
  /* je Seite: Eingangswelle, Freilauf, Kegelrad und Ritzel am Sammelrad */
  [-1, 1].forEach((s, i) => {
    const pin = new T.Group(); pin.position.set(-0.09, COLL.y, s * 0.235); pin.add(new T.Mesh(gearGeo(0.043, 0.04, 15), MAT.gear2)); pin.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.13, 12), MAT.steel, 0, -0.03, 0)); pin.add(mesh(new T.ConeGeometry(0.062, 0.03, 28), MAT.gear, 0, -0.075, 0)); P_GEARS.g.add(pin); GT.pin.push(pin);
    const A = V(-0.60, ENG.y, s * ENG.z), B = V(-0.14, COLL.y - 0.075, s * 0.262), dir = B.clone().sub(A).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), len = A.distanceTo(B);
    const mk = P => { const g = new T.Group(); g.position.copy(A); g.quaternion.copy(q); const sp = new T.Group(); g.add(sp); P.g.add(g); return sp; };
    const sh = mk(P_INPUT); sh.add(mesh(new T.CylinderGeometry(0.02, 0.02, len * 0.42, 16), MAT.steel, 0, len * 0.21, 0)); [0.02, len * 0.4].forEach(y => { sh.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.012, 24), MAT.steel, 0, y, 0)); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; sh.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.035, 8), MAT.dark, 0.034 * Math.cos(a), y, 0.034 * Math.sin(a))); } }); GT.shaft.push(sh);
    const o = mk(P_FREE), n = mk(P_FREE); o.add(mesh(revolve([[0.046, len * 0.44], [0.058, len * 0.44], [0.058, len * 0.60], [0.046, len * 0.60]], { seg: 32 }), MAT.s_drive)); o.add(mesh(new T.CylinderGeometry(0.014, 0.014, len * 0.38, 14), MAT.steel, 0, len * 0.79, 0)); o.add(mesh(new T.ConeGeometry(0.03, 0.04, 20), MAT.gear, 0, len * 0.985, 0)); for (let k = 0; k < 8; k++) o.add(mesh(new T.BoxGeometry(0.014, len * 0.12, 0.01), MAT.steel, 0.06 * Math.cos(k / 8 * TAU), len * 0.52, 0.06 * Math.sin(k / 8 * TAU)));
    n.add(mesh(new T.CylinderGeometry(0.03, 0.03, len * 0.19, 20), MAT.titan, 0, len * 0.51, 0)); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; n.add(mesh(new T.CylinderGeometry(0.0075, 0.0075, len * 0.14, 8), MAT.chrome, 0.0378 * Math.cos(a), len * 0.52, 0.0378 * Math.sin(a))); }
    GT.fw.push([o, n]);
  });
  /* Ölkühler mit Gebläse hinter dem Getriebe */
  P_COOL.g.add(box(0.13, 0.26, 0.34, MAT.kase, -0.72, 2.72, 0)); for (let k = 0; k < 12; k++) P_COOL.g.add(box(0.135, 0.004, 0.32, MAT.alu, -0.72, 2.61 + k * 0.02, 0)); P_COOL.g.add(mesh(revolve([[0.115, -0.05], [0.13, -0.05], [0.13, 0.05], [0.115, 0.05]], { seg: 36, axis: 'x' }), MAT.dark, -0.60, 2.72, 0));
  const fan = new T.Group(); fan.position.set(-0.60, 2.72, 0); for (let k = 0; k < 9; k++) { const b = box(0.012, 0.085, 0.035, MAT.alu, 0, 0.07, 0), g = new T.Group(); b.rotation.y = 0.6; g.add(b); g.rotation.x = k / 9 * TAU; fan.add(g); } fan.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.05, 16).rotateZ(PI / 2), MAT.dark)); P_COOL.g.add(fan); GT.cfan = fan;
  [1, -1].forEach(s => pipe(P_COOL, [[-0.66, 2.66 + s * 0.05, s * 0.1], [-0.45, 2.55, s * 0.13], [-0.24, 2.47, s * 0.1]], 0.012, MAT.s_oil, { rad: 0.06, rev: s > 0, flow: { col: SYS.oil, on: () => E.nr > 10, rate: () => E.nr / 100, v: 0.35, gap: 0.07 } }));
})();
/* ---------- Heckantrieb: Bremsscheibe, Welle mit Lagern und Kupplungen auf dem Ausleger, Heckgetriebe ---------- */
const TS = { g: new T.Group(), pts: [V(-0.28, 2.56, 0), V(-2.5, 2.572, 0), V(-6.05, 2.572, 0)], seg: [] };
(function () {
  const seg = (a, b, n) => { const d = b.clone().sub(a), len = d.length(), g = new T.Group(); g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const s = new T.Group(); g.add(s); P_TDS.g.add(g); s.add(mesh(new T.CylinderGeometry(0.024, 0.024, len, 18), MAT.s_drive, 0, len / 2, 0)); for (let k = 0; k <= n; k++) { const y = len * k / n; s.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.01, 6), MAT.steel, 0, clamp(y, 0.02, len - 0.02), 0)); if (k && k < n) { const h = a.clone().lerp(b, k / n); P_TDS.g.add(box(0.05, 0.05, 0.11, MAT.dark, h.x + 0.09, h.y - 0.03, 0)); } } TS.seg.push(s); };
  seg(TS.pts[0], TS.pts[1], 3); seg(TS.pts[1], TS.pts[2], 5); seg(TS.pts[2], V(FAN.x + 0.12, FAN.y + 0.01, -0.06), 1);
  const disc = new T.Group(); disc.position.set(-0.40, 2.565, 0); disc.add(mesh(revolve([[0.03, -0.006], [0.115, -0.006], [0.115, 0.006], [0.03, 0.006]], { seg: 40, axis: 'x' }), MAT.steel)); for (let k = 0; k < 8; k++) disc.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.014, 8).rotateZ(PI / 2), MAT.dark, 0, 0.085 * Math.cos(k / 8 * TAU), 0.085 * Math.sin(k / 8 * TAU))); P_RBRK.g.add(disc); GT.disc = disc;
  GT.cal = [box(0.03, 0.07, 0.07, MAT.redS, -0.375, 2.665, 0), box(0.03, 0.07, 0.07, MAT.redS, -0.425, 2.665, 0)]; GT.cal.forEach(b => { b.userData.keep = true; P_RBRK.g.add(b); }); P_RBRK.g.add(box(0.09, 0.02, 0.08, MAT.redS, -0.40, 2.708, 0));
})();
/* ---------- Fenestron: zehn Blätter mit ungleichen Abständen (vom Airbus-Foto abgemessen), zehn Statoren, Getriebe in der Nabe ---------- */
const P_FAN = part('fenestron', 'tail'), P_STAT = part('stators', 'tail'), P_TGB = part('tail-gearbox', 'tail');
const FANG = [7, 41.6, 67, 96, 141, 185, 217, 243.3, 272, 320.4];                                   // Blattwinkel in Grad, Blick von rechts, Bug rechts
const FA = { rot: new T.Group(), bl: [] };
(function () {
  FA.rot.position.set(FAN.x, FAN.y, 0.045); P_FAN.g.add(FA.rot);
  FA.rot.add(mesh(revolve([[0, 0.055], [0.10, 0.055], [0.165, 0.045], [0.183, 0.02], [0.187, -0.05], [0.17, -0.05], [0.16, 0.0], [0, 0.0]], { seg: 48, axis: 'z' }), MAT.red));
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; FA.rot.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.012, 10).rotateX(PI / 2), MAT.steel, 0.06 * Math.cos(a), 0.06 * Math.sin(a), 0.056)); }
  const bg = surf((u, v) => { const r = lerp(0.18, 0.575, u), c = 0.062, a = v * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, 0.12) * (Math.sin(a) >= 0 ? 1 : -1) * c, k = lerp(14, 5, u) * D2R, q = (xc - 0.35) * c; return V(r, q * Math.cos(k) - th * Math.sin(k), th * Math.cos(k) + q * Math.sin(k)); }, 8, 22, { out: p => V(0, 0, p.z) });
  FANG.forEach(a => { const g = new T.Group(), f = new T.Group(); g.rotation.z = a * D2R; g.add(f); f.add(new T.Mesh(bg, MAT.fan)); f.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.04, 14).rotateZ(PI / 2), MAT.dark, 0.195, 0, 0)); f.add(mesh(new T.BoxGeometry(0.36, 0.006, 0.006), MAT.white, 0.375, -0.02, 0)); FA.rot.add(g); FA.bl.push(f); });
  /* Statoren sitzen auf der linken Seite hinter dem Rotor; einer ist die Verkleidung der Antriebswelle */
  for (let k = 1; k < 11; k++) { const a = (k * 360 / 11 + (k % 2 ? 4 : -3)) * D2R; P_STAT.g.add(new T.Mesh(surf((u, v) => { const r = lerp(0.12, 0.585, u), b = v * TAU; const q = 0.026 * Math.cos(b), t = 0.009 * Math.sin(b); return V(FAN.x + r * Math.cos(a) - (q * 0.5 + t) * Math.sin(a), FAN.y + r * Math.sin(a) + (q * 0.5 + t) * Math.cos(a), -0.075 + q * 0.85); }, 4, 14, { out: p => V(0, 0, p.z + 0.075) }), MAT.red)); }
  P_STAT.g.add(rod(V(FAN.x + 0.62, FAN.y + 0.128, -0.018), V(FAN.x + 0.08, FAN.y + 0.005, -0.063), 0.036, MAT.red, 18));                                    // Verkleidung der Antriebswelle
  P_TGB.g.add(mesh(revolve([[0, -0.21], [0.05, -0.205], [0.10, -0.17], [0.125, -0.11], [0.13, 0.0], [0, 0.0]], { seg: 40, axis: 'z' }), MAT.mag, FAN.x, FAN.y, 0));
  P_TGB.g.add(mesh(revolve([[0, -0.235], [0.06, -0.225], [0.12, -0.18], [0.145, -0.11], [0.146, -0.075], [0.138, -0.075], [0.137, -0.11], [0.115, -0.172], [0, -0.222]], { seg: 40, axis: 'z' }), MAT.red, FAN.x, FAN.y, 0));
})();

/* ---------- Bewegung ---------- */
const _a = V(0, 0, 0), _b = V(0, 0, 0), _q = new T.Quaternion(), _e = new T.Euler();
const RS = { cone: 0, tx: 0, tz: 0, coll: 0 };                                                              // Kegelwinkel, Neigung der Rotorebene nach vorn und rechts (rad), Pitch
/* Schlagwinkel und Einstellwinkel eines Blatts im Azimut psi (0 = vorn, positiv in Drehrichtung nach links) */
function flapAt(a) { return RS.cone - RS.tx * Math.cos(a) + RS.tz * Math.sin(a); }
function pitchAt(a) { return RS.coll + RS.tx * 1.5 * Math.sin(a) + RS.tz * 1.5 * Math.cos(a); }                 // die Steuerung greift 90° vor der gewünschten Auslenkung ein
function setRotor(phi, E, exag) {
  const x = exag || 1, spin = E.nr / 100;
  RS.cone = (lerp(-1.6, 0.2, sstep(0.1, 0.8, spin)) + 3.6 * E.lift * sstep(0.3, 0.9, spin)) * D2R * (x > 1 ? 1.9 : 1); RS.tx = E.cycX * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.tz = E.cycY * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.coll = (-3 + 15 * E.coll) * D2R;
  const cx = E.cycX * 9 * D2R, cz = E.cycY * 9 * D2R;
  [SPIN.hub, SPIN.cap, SPIN.rs].forEach(g => { g.rotation.y = phi; });
  SW.tilt.position.y = SW.y + 0.05 * E.coll; SW.tilt.rotation.set(-cz * -1, 0, -cx); SW.tilt.updateMatrix();
  for (let i = 0; i < 5; i++) {
    const a = phi + i / 5 * TAU, fl = flapAt(a), pt = RS.coll + 1.6 * ((E.cycX * 6 * D2R) * Math.sin(a) + (E.cycY * 6 * D2R) * Math.cos(a));
    [SPIN.blades[i], SPIN.cuffs[i], SPIN.damp[i]].forEach(b => { b.spin.rotation.y = a; b.flap.rotation.z = fl; b.feather.rotation.x = pt; });
    /* Stange vom drehenden Ring zum Steuerhorn */
    SPIN.cuffs[i].feather.updateWorldMatrix(true, false); _b.set(0.02, -0.03, -0.19).applyMatrix4(SPIN.cuffs[i].feather.matrixWorld); P_LINK.g.worldToLocal(_b);
    const al = a + 0.56; _a.set(0.225 * Math.cos(al), 0.023, -0.225 * Math.sin(al)).applyMatrix4(SW.tilt.matrix);
    const L = SPIN.links[i], d = _b.clone().sub(_a); L[0].position.copy(_a).addScaledVector(d, 0.5); L[0].scale.y = d.length(); L[0].quaternion.setFromUnitVectors(_Y, d.normalize()); L[1].position.copy(_a); L[2].position.copy(_b);
  }
  for (let i = 0; i < 5; i++) SPIN.rs.children[i + 1].rotation.y = 0;
}
/* Getriebe und Wellen: Winkel laufen eigene Wege, weil die Freiläufe Triebwerk und Rotor trennen */
function setGears(phi, e1, e2, fan) {
  GT.carrier.rotation.y = phi; const sun = phi * (1 + 0.192 / RING.sun); GT.sun.rotation.y = sun; GT.planets.forEach(p => { p.rotation.y = -phi * (0.192 / RING.pl); }); GT.coll.rotation.y = sun;
  GT.pin.forEach((p, i) => { p.rotation.y = -sun * COLL.r / 0.043; GT.fw[i][0].rotation.y = sun * 6; const e = i ? e2 : e1; GT.fw[i][1].rotation.y = e; GT.shaft[i].rotation.y = e; });
  TS.seg.forEach(s => { s.rotation.y = fan * 0.77; }); GT.disc.rotation.x = -fan * 0.77; GT.cfan.rotation.x = fan * 1.4; FA.rot.rotation.z = fan;
}
