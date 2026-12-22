/* A109S, Teil 20: Hauptrotor (vier Blätter, voll gelenkig mit Elastomerlagern), Taumelscheibe, Hauptgetriebe mit Zahnrädern, Rotorbremse, Heckantrieb und Heckrotor.
   setRotor(phi, E) stellt alles nach dem Drehwinkel phi (rad) und dem Zustand E. Der Rotor dreht von oben gesehen gegen den Uhrzeigersinn. */
const NB = 4, HUB = { y: 3.04, ph: 0.20 };                                                                 // Blattzahl, Höhe der Blattebene, Abstand des Elastomerlagers (Schlag-, Schwenk- und Drehachse)
const P_BLADE = part('blades', 'rotor'), P_HUB = part('hub', 'rotor'), P_GRIP = part('blade-grips', 'rotor'), P_EB = part('elastomeric-bearings', 'rotor'), P_DAMP = part('dampers', 'rotor'), P_CAP = part('hub-cap', 'rotor'), P_SWASH = part('swashplate', 'rotor'), P_LINK = part('pitch-links', 'rotor');
const SPIN = { hub: new T.Group(), cap: new T.Group(), rs: new T.Group(), arms: [], links: [], damp: [] };
SPIN.hub.position.y = SPIN.cap.position.y = HUB.y; P_HUB.g.add(SPIN.hub); P_CAP.g.add(SPIN.cap);
(function () {
  /* Titannabe: Mitte und vier Arme mit Fenster, in jedem Fenster sitzt ein Elastomerlager */
  SPIN.hub.add(mesh(revolve([[0, 0.075], [0.075, 0.075], [0.10, 0.055], [0.105, -0.06], [0.075, -0.09], [0.058, -0.13], [0.055, -0.66], [0, -0.66]], { seg: 32 }), MAT.titan));
  for (let i = 0; i < NB; i++) { const g = new T.Group(); g.rotation.y = i / NB * TAU;
    [1, -1].forEach(k => { g.add(box(0.24, 0.10, 0.028, MAT.titan, 0.20, 0, k * 0.082)); g.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.045, 8).rotateX(PI / 2), MAT.steel, 0.30, 0.028, k * 0.092)); }); g.add(box(0.035, 0.10, 0.19, MAT.titan, 0.325, 0, 0)); g.add(box(0.05, 0.05, 0.05, MAT.titan, 0.10, 0.0, 0.115)); g.add(box(0.10, 0.014, 0.05, MAT.steel, 0.29, -0.075, 0)); SPIN.hub.add(g); }        // unten der Anschlag gegen das Durchhängen
  SPIN.cap.add(mesh(revolve([[0, 0.168], [0.06, 0.163], [0.13, 0.142], [0.185, 0.108], [0.215, 0.076], [0.205, 0.070], [0.12, 0.10], [0, 0.12]], { seg: 44 }), MAT.blue)); for (let k = 0; k < 4; k++) { const a = (k + 0.5) / 4 * TAU; SPIN.cap.add(rod(V(0.085 * Math.cos(a), 0.06, 0.085 * Math.sin(a)), V(0.10 * Math.cos(a), 0.115, 0.10 * Math.sin(a)), 0.007, MAT.steel, 6)); }
  /* Blatt: Anschluss mit zwei Bolzen, gerades Profil, gepfeilte Spitze. Oben weiss, unten dunkel, Spitze gelb */
  const chord = curve([[0.62, 0.12], [0.85, 0.15], [1.15, 0.26], [1.45, 0.325], [5.0, 0.325], [5.2, 0.285], [5.415, 0.18]]), sweepX = curve([[0.62, 0], [4.98, 0], [5.15, 0.035], [5.415, 0.135]]), thick = curve([[0.62, 0.34], [0.95, 0.26], [1.45, 0.13], [5.415, 0.09]]), tw = r => 5 - 9 * clamp((r - 1.2) / 4.2, 0, 1);
  const bladeGeo = (r0, r1, nu, a0, a1) => surf((u, v) => { const r = lerp(r0, r1, u), c = chord(r)[0], a = lerp(a0, a1, v), xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, thick(r)[0]) * (Math.sin(a) >= 0 ? 1 : -1) * c, k = tw(r) * D2R, q = (xc - 0.27) * c + sweepX(r)[0], cam = 0.014 * c * 4 * xc * (1 - xc);
    return V(r - HUB.ph, (th + cam) * Math.cos(k) - q * Math.sin(k), q * Math.cos(k) + th * Math.sin(k)); }, nu, 16, { out: V(0, a0 < 1 ? 1 : -1, 0) });                               // Blatt entlang +x, Vorderkante zur Drehrichtung (-z)
  const G = [[0.62, 5.12, 40, 0], [5.12, 5.415, 8, 1]].map(q => [bladeGeo(q[0], q[1], q[2], 0, PI), bladeGeo(q[0], q[1], q[2], PI, TAU), q[3]]), bead = surf((u, v) => { const r = lerp(1.3, 5.36, u), c = chord(r)[0], a = (v - 0.5) * PI, k = tw(r) * D2R, q = -0.268 * c + sweepX(r)[0] + 0.012 * (1 - Math.cos(a)) - 0.0025, y = 0.0125 * Math.sin(a); return V(r - HUB.ph, y * Math.cos(k) - q * Math.sin(k), q * Math.cos(k) + y * Math.sin(k)); }, 30, 6, { out: V(0, 0, -1) });
  const capT = bladeP([[0, 0], [0.18, 0], [0.18, 0.012], [0, 0.012]], 0.02, MAT.bladeY);
  /* Blattgriff aus Verbundwerkstoff: zwei Laschen über und unter dem Lager, aussen fassen sie das Blatt */
  const gs = new T.Shape(); [[-0.10, -0.045], [-0.02, -0.068], [0.22, -0.062], [0.50, -0.085], [0.585, -0.07], [0.585, 0.07], [0.50, 0.085], [0.22, 0.062], [-0.02, 0.068], [-0.10, 0.045]].forEach((p, i) => i ? gs.lineTo(p[0], p[1]) : gs.moveTo(p[0], p[1])); const strap = new T.ExtrudeGeometry(gs, { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }); strap.rotateX(PI / 2);
  for (let i = 0; i < NB; i++) {
    const mk = P => { const spin = new T.Group(), flap = new T.Group(), feather = new T.Group(); spin.position.y = HUB.y; flap.position.x = HUB.ph; flap.rotation.order = 'YZX'; spin.add(flap); flap.add(feather); P.g.add(spin); return { spin: spin, flap: flap, feather: feather }; };
    const b = mk(P_BLADE); G.forEach(q => { b.feather.add(new T.Mesh(q[0], q[2] ? MAT.bladeY : MAT.bladeW)); b.feather.add(new T.Mesh(q[1], q[2] ? MAT.bladeY : MAT.bladeD)); }); b.feather.add(new T.Mesh(bead, MAT.steel)); b.feather.add(rod(V(4.72, 0.0, 0.2), V(4.72, 0.0, 0.262), 0.014, MAT.alu, 4));
    const c = mk(P_GRIP); [[0.079], [-0.061]].forEach(y => { const m = new T.Mesh(strap, MAT.cuff); m.position.y = y[0]; c.feather.add(m); }); c.feather.add(box(0.05, 0.13, 0.10, MAT.alu, -0.085, 0, 0));
    [0.45, 0.54].forEach(x => { c.feather.add(mesh(new T.CylinderGeometry(0.016, 0.016, 0.19, 14), MAT.steel, x, 0, 0)); [1, -1].forEach(k => c.feather.add(mesh(new T.CylinderGeometry(0.026, 0.026, 0.014, 6), MAT.steel, x, k * 0.094, 0))); });
    c.feather.add(new T.Mesh(sweep(rline([V(0.16, -0.03, -0.055), V(0.13, -0.035, -0.15), V(0.05, -0.035, -0.20)], 0.04), 0.02, 8), MAT.alu)); c.feather.add(box(0.05, 0.05, 0.05, MAT.alu, 0.20, 0, 0.09)); c.feather.add(box(0.06, 0.04, 0.08, MAT.steel, 0.09, -0.087, 0));                                          // Steuerhorn vor der Vorderkante, Anschluss des Dämpfers hinten, Gegenstück zum Anschlag
    const e = mk(P_EB); for (let k = 0; k < 7; k++) e.flap.add(mesh(revolve([[0, 0], [0.066 - k * 0.003, 0], [0.066 - k * 0.003, 0.0095], [0, 0.0095]], { seg: 24, axis: 'x' }), k % 2 ? MAT.steel : MAT.rubber, 0.012 + k * 0.0105 - 0.005, 0, 0)); e.flap.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.05, 20).rotateZ(PI / 2), MAT.titan, -0.035, 0, 0));
    SPIN.arms.push([b, c, e]);
    const st = (P, r, r2, m1, m2) => { const a = new T.Mesh(new T.CylinderGeometry(r, r, 1, 16), m1), q = new T.Mesh(new T.CylinderGeometry(r2, r2, 1, 10), m2), e1 = ball(0.021, MAT.dark, 0, 0, 0, 10), e2 = ball(0.021, MAT.dark, 0, 0, 0, 10); [a, q, e1, e2].forEach(m => { m.userData.keep = true; P.g.add(m); }); return [a, q, e1, e2]; };
    SPIN.damp.push(st(P_DAMP, 0.030, 0.012, MAT.dark, MAT.chrome)); SPIN.links.push(st(P_LINK, 0.013, 0.010, MAT.steel, MAT.steel));
  }
})();
/* Taumelscheibe: feststehender und drehender Ring um das Mastrohr */
const SW = { y: 2.735, r: 0.19, tilt: new T.Group(), fix: new T.Group() };
SW.tilt.position.y = SW.y; P_SWASH.g.add(SW.tilt); SW.tilt.add(SW.fix); SW.tilt.add(SPIN.rs);
SW.fix.add(mesh(revolve([[0.095, -0.035], [0.165, -0.035], [0.165, 0], [0.095, 0]], { seg: 40 }), MAT.dark)); [0, 2.09, 4.19].forEach(a => SW.fix.add(rod(V(0.13 * Math.cos(a), -0.02, 0.13 * Math.sin(a)), V(0.21 * Math.cos(a), -0.02, 0.21 * Math.sin(a)), 0.018, MAT.dark, 10)));
SPIN.rs.add(mesh(revolve([[0.10, 0.006], [0.18, 0.006], [0.18, 0.04], [0.10, 0.04]], { seg: 40 }), MAT.alu)); for (let i = 0; i < NB; i++) { const a = i / NB * TAU + SWA(); SPIN.rs.add(rod(V(0.16 * Math.cos(a), 0.023, -0.16 * Math.sin(a)), V(0.225 * Math.cos(a), 0.023, -0.225 * Math.sin(a)), 0.016, MAT.alu, 8)); }
function SWA() { return 0.68; }                                                                              // Voreilwinkel der Steuerstangen gegen das Blatt
P_SWASH.g.add(mesh(revolve([[0.080, -0.09], [0.095, -0.09], [0.095, 0.03], [0.080, 0.03]], { seg: 32 }), MAT.steel, 0, SW.y - 0.03, 0));

/* ---------- Hauptgetriebe: zwei Eingänge, Sammelrad, Planetenstufe. Gehäuse durchsichtig schaltbar ---------- */
const P_MGB = part('main-gearbox', 'drive'), P_GEARS = part('gear-train', 'drive'), P_FREE = part('freewheels', 'drive'), P_INPUT = part('input-shafts', 'drive'), P_RBRK = part('rotor-brake', 'drive'), P_TDS = part('tail-drive-shaft', 'drive'), P_COOL = part('oil-cooler', 'drive'), P_MOUNT = part('gearbox-mounts', 'drive');
const ENGO = 2.015;                                                                                          // Höhe der Abtriebswelle am vorderen Getriebe der Triebwerke
const GT = { sun: new T.Group(), carrier: new T.Group(), planets: [], coll: new T.Group(), pin: [], bev: [], shaft: [], fw: [], tail: null };
function gearGeo(r, h, z, bore) { const s = new T.Shape(), d = Math.min(0.012, r * 0.14); for (let i = 0; i < z; i++) [[0, -d], [0.28, -d], [0.42, 0], [0.62, 0], [0.8, -d]].forEach((q, k) => { const a = (i + q[0]) / z * TAU, R = r + q[1], x = R * Math.cos(a), y = R * Math.sin(a); if (i + k === 0) s.moveTo(x, y); else s.lineTo(x, y); }); if (bore) { const p = new T.Path(); p.absarc(0, 0, bore, 0, TAU, true); s.holes.push(p); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }); g.rotateX(-PI / 2); g.translate(0, -h / 2, 0); return g; }
const RING = { y: 2.415, sun: 0.066, pl: 0.062, r: 0.128 }, COLL = { y: 2.28, r: 0.21 };
(function () {
  P_MGB.g.add(mesh(revolve([[0.082, 2.670], [0.10, 2.670], [0.125, 2.610], [0.17, 2.530], [0.215, 2.480], [0.22, 2.340], [0.30, 2.320], [0.31, 2.230], [0.26, 2.180], [0.22, 2.060], [0, 2.060], [0, 2.090], [0.20, 2.090], [0.235, 2.190], [0.285, 2.240], [0.28, 2.300], [0.20, 2.320], [0.20, 2.470], [0.155, 2.510], [0.11, 2.590], [0.082, 2.630]], { seg: 48 }), MAT.mag));
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; P_MGB.g.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.02, 6), MAT.steel, 0.265 * Math.cos(a), 2.332, 0.265 * Math.sin(a))); }
  [1, -1].forEach(s => { P_MGB.g.add(rod(V(-0.12, 2.24, s * 0.24), V(-0.40, 2.16, s * 0.37), 0.085, MAT.mag, 24, 0.07)); P_MGB.g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.01, 16).rotateX(PI / 2), MAT.s_oil, 0.16, 2.120, s * 0.19)); });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { P_MOUNT.g.add(rod(V(q[0] * 0.2, 2.380, q[1] * 0.12), V(q[0] * 0.36, 2.100, q[1] * 0.30), 0.018, MAT.steel, 10)); P_MOUNT.g.add(box(0.09, 0.03, 0.09, MAT.dark, q[0] * 0.37, 2.110, q[1] * 0.31)); P_MOUNT.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.04, 16), MAT.rubber, q[0] * 0.37, 2.145, q[1] * 0.31)); });
  /* Planetenstufe: Sonne treibt, Hohlrad steht, Steg dreht den Mast */
  GT.sun.position.y = RING.y; GT.sun.add(new T.Mesh(gearGeo(RING.sun, 0.05, 24), MAT.gear2)); GT.sun.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.15, 16), MAT.gear2, 0, -0.08, 0)); P_GEARS.g.add(GT.sun);
  GT.carrier.position.y = RING.y; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = new T.Group(); p.position.set(RING.r * Math.cos(a), 0, RING.r * Math.sin(a)); p.add(new T.Mesh(gearGeo(RING.pl, 0.045, 22, 0.02), MAT.gear)); GT.carrier.add(p); GT.planets.push(p); GT.carrier.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.09, 12), MAT.steel, p.position.x, 0.02, p.position.z)); }
  GT.carrier.add(mesh(revolve([[0.03, 0.05], [0.16, 0.05], [0.16, 0.068], [0.065, 0.075], [0.055, 0.2], [0.03, 0.2]], { seg: 32 }), MAT.titan)); P_GEARS.g.add(GT.carrier);
  P_GEARS.g.add(mesh(revolve([[0.192, -0.035], [0.199, -0.035], [0.199, 0.035], [0.192, 0.035]], { seg: 60 }), MAT.steel, 0, RING.y, 0));
  GT.coll.position.y = COLL.y; GT.coll.add(new T.Mesh(gearGeo(COLL.r, 0.035, 72, 0.12), MAT.gear)); GT.coll.add(mesh(revolve([[0.025, -0.012], [0.125, -0.012], [0.125, 0.012], [0.025, 0.012]], { seg: 32 }), MAT.gear)); P_GEARS.g.add(GT.coll);
  /* je Seite: Eingangswelle, Freilauf, Kegelrad und Ritzel am Sammelrad */
  [-1, 1].forEach((s, i) => {
    const pin = new T.Group(); pin.position.set(-0.09, COLL.y, s * 0.235); pin.add(new T.Mesh(gearGeo(0.043, 0.04, 15), MAT.gear2)); pin.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.13, 12), MAT.steel, 0, -0.03, 0)); pin.add(mesh(new T.ConeGeometry(0.062, 0.03, 28), MAT.gear, 0, -0.075, 0)); P_GEARS.g.add(pin); GT.pin.push(pin);
    const A = V(-0.66, ENGO, s * ENG.z), B = V(-0.14, COLL.y - 0.075, s * 0.262), dir = B.clone().sub(A).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), len = A.distanceTo(B);
    const mk = P => { const g = new T.Group(); g.position.copy(A); g.quaternion.copy(q); const sp = new T.Group(); g.add(sp); P.g.add(g); return sp; };
    const sh = mk(P_INPUT); sh.add(mesh(new T.CylinderGeometry(0.02, 0.02, len * 0.42, 16), MAT.steel, 0, len * 0.21, 0)); [0.02, len * 0.4].forEach(y => { sh.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.012, 24), MAT.steel, 0, y, 0)); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; sh.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.035, 8), MAT.dark, 0.034 * Math.cos(a), y, 0.034 * Math.sin(a))); } }); GT.shaft.push(sh);
    const o = mk(P_FREE), n = mk(P_FREE); o.add(mesh(revolve([[0.046, len * 0.44], [0.058, len * 0.44], [0.058, len * 0.60], [0.046, len * 0.60]], { seg: 32 }), MAT.s_drive)); o.add(mesh(new T.CylinderGeometry(0.014, 0.014, len * 0.38, 14), MAT.steel, 0, len * 0.79, 0)); o.add(mesh(new T.ConeGeometry(0.03, 0.04, 20), MAT.gear, 0, len * 0.985, 0)); for (let k = 0; k < 8; k++) o.add(mesh(new T.BoxGeometry(0.014, len * 0.12, 0.01), MAT.steel, 0.06 * Math.cos(k / 8 * TAU), len * 0.52, 0.06 * Math.sin(k / 8 * TAU)));
    n.add(mesh(new T.CylinderGeometry(0.03, 0.03, len * 0.19, 20), MAT.titan, 0, len * 0.51, 0)); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; n.add(mesh(new T.CylinderGeometry(0.0075, 0.0075, len * 0.14, 8), MAT.chrome, 0.0378 * Math.cos(a), len * 0.52, 0.0378 * Math.sin(a))); }
    GT.fw.push([o, n]);
  });
  /* Ölkühler mit Gebläse hinter dem Getriebe */
  P_COOL.g.add(box(0.13, 0.26, 0.34, MAT.kase, -0.72, 2.400, 0)); for (let k = 0; k < 12; k++) P_COOL.g.add(box(0.135, 0.004, 0.32, MAT.alu, -0.72, 2.290 + k * 0.02, 0)); P_COOL.g.add(mesh(revolve([[0.115, -0.05], [0.13, -0.05], [0.13, 0.05], [0.115, 0.05]], { seg: 36, axis: 'x' }), MAT.dark, -0.60, 2.400, 0));
  const fan = new T.Group(); fan.position.set(-0.60, 2.400, 0); for (let k = 0; k < 9; k++) { const b = box(0.012, 0.085, 0.035, MAT.alu, 0, 0.07, 0), g = new T.Group(); b.rotation.y = 0.6; g.add(b); g.rotation.x = k / 9 * TAU; fan.add(g); } fan.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.05, 16).rotateZ(PI / 2), MAT.dark)); P_COOL.g.add(fan); GT.cfan = fan;
  [1, -1].forEach(s => pipe(P_COOL, [[-0.66, 2.340 + s * 0.05, s * 0.1], [-0.45, 2.230, s * 0.13], [-0.24, 2.150, s * 0.1]], 0.012, MAT.s_oil, { rad: 0.06, rev: s > 0, flow: { col: SYS.oil, on: () => E.nr > 10, rate: () => E.nr / 100, v: 0.35, gap: 0.07 } }));
})();
/* ---------- Heckantrieb: Bremsscheibe, Welle mit Lagern und Kupplungen auf dem Ausleger ---------- */
const TS = { g: new T.Group(), pts: [V(-0.28, 2.24, 0), V(-2.55, 1.862, 0), V(-5.72, 1.938, 0)], seg: [] };
(function () {
  const seg = (a, b, n) => { const d = b.clone().sub(a), len = d.length(), g = new T.Group(); g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const s = new T.Group(); g.add(s); P_TDS.g.add(g); s.add(mesh(new T.CylinderGeometry(0.022, 0.022, len, 18), MAT.s_drive, 0, len / 2, 0)); for (let k = 0; k <= n; k++) { const y = len * k / n; s.add(mesh(new T.CylinderGeometry(0.041, 0.041, 0.01, 6), MAT.steel, 0, clamp(y, 0.02, len - 0.02), 0)); if (k && k < n) { const h = a.clone().lerp(b, k / n); P_TDS.g.add(box(0.05, 0.045, 0.10, MAT.dark, h.x + 0.09, h.y - 0.03, 0)); } } TS.seg.push(s); };
  seg(TS.pts[0], TS.pts[1], 3); seg(TS.pts[1], TS.pts[2], 5); seg(TS.pts[2], V(FAN.x + 0.10, FAN.y, 0), 1);
  const disc = new T.Group(); disc.position.set(-0.40, 2.22, 0); disc.add(mesh(revolve([[0.03, -0.006], [0.115, -0.006], [0.115, 0.006], [0.03, 0.006]], { seg: 40, axis: 'x' }), MAT.steel)); for (let k = 0; k < 8; k++) disc.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.014, 8).rotateZ(PI / 2), MAT.dark, 0, 0.085 * Math.cos(k / 8 * TAU), 0.085 * Math.sin(k / 8 * TAU))); P_RBRK.g.add(disc); GT.disc = disc;
  GT.cal = [box(0.03, 0.07, 0.07, MAT.redS, -0.375, 2.32, 0), box(0.03, 0.07, 0.07, MAT.redS, -0.425, 2.32, 0)]; GT.cal.forEach(b => { b.userData.keep = true; P_RBRK.g.add(b); }); P_RBRK.g.add(box(0.09, 0.02, 0.08, MAT.redS, -0.40, 2.363, 0));
})();
/* ---------- Heckrotor links an der Flosse: zwei Blätter, halbstarr mit schräger Schlagachse (Delta-Gelenk), Winkelgetriebe, Steuerung durch die hohle Welle ---------- */
const P_FAN = part('tail-rotor', 'tail'), P_THUB = part('tail-rotor-hub', 'tail'), P_TGB = part('tail-gearbox', 'tail');
const FA = { rot: new T.Group(), hub: new T.Group(), tee: new T.Group(), teeH: new T.Group(), bl: [], sl: new T.Group() };
(function () {
  FA.rot.position.set(FAN.x, FAN.y, FAN.z); FA.hub.position.copy(FA.rot.position); P_FAN.g.add(FA.rot); P_THUB.g.add(FA.hub); FA.rot.add(FA.tee); FA.hub.add(FA.teeH);
  FA.hub.add(mesh(new T.CylinderGeometry(0.030, 0.034, 0.30, 20).rotateX(PI / 2), MAT.steel, 0, 0, 0.13)); FA.teeH.add(box(0.30, 0.09, 0.07, MAT.titan, 0, 0, 0)); FA.teeH.add(mesh(new T.CylinderGeometry(0.02, 0.02, 0.16, 14), MAT.steel)); [1, -1].forEach(k => FA.teeH.add(mesh(new T.CylinderGeometry(0.042, 0.042, 0.13, 20).rotateZ(PI / 2), MAT.alu, k * 0.20, 0, 0)));
  /* Stern der Blattverstellung aussen auf der Welle */
  FA.hub.add(FA.sl); FA.sl.add(mesh(new T.CylinderGeometry(0.028, 0.028, 0.04, 16).rotateX(PI / 2), MAT.dark, 0, 0, -0.10)); [1, -1].forEach(k => { FA.sl.add(rod(V(0, 0, -0.10), V(k * 0.22, k * -0.085, -0.10), 0.010, MAT.alu, 8)); FA.sl.add(rod(V(k * 0.22, k * -0.085, -0.10), V(k * 0.24, k * -0.085, 0.0), 0.007, MAT.steel, 8)); });
  const bg = (r0, r1) => surf((u, v) => { const r = lerp(r0, r1, u), c = r < 0.36 ? lerp(0.10, 0.20, sstep(0.24, 0.36, r)) : r > 0.90 ? lerp(0.20, 0.13, Math.pow((r - 0.90) / 0.07, 2)) : 0.20, a = v * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, lerp(0.22, 0.11, sstep(0.24, 0.4, r))) * (Math.sin(a) >= 0 ? 1 : -1) * c, k = lerp(8, 0, u) * D2R, q = (xc - 0.27) * c; return V(r, q * Math.cos(k) - th * Math.sin(k), th * Math.cos(k) + q * Math.sin(k)); }, 6, 24, { out: p => V(0, 0, p.z || -0.01) });
  [[0, 1], [180, 2]].forEach(q => { const g = new T.Group(), f = new T.Group(); g.rotation.z = q[0] * D2R; g.add(f); [[0.24, 0.50, MAT.white], [0.50, 0.58, MAT.redS], [0.58, 0.66, MAT.white], [0.66, 0.74, MAT.redS], [0.74, 0.88, MAT.white], [0.88, 0.97, MAT.bladeY]].forEach(b => f.add(new T.Mesh(bg(b[0], b[1]), b[2]))); f.add(box(0.05, 0.06, 0.02, MAT.alu, 0.24, -0.06, 0)); FA.tee.add(g); FA.bl.push(f); });
  /* Winkelgetriebe am Fuss der Seitenflosse */
  P_TGB.g.add(mesh(revolve([[0, -0.17], [0.055, -0.17], [0.075, -0.13], [0.095, -0.08], [0.10, 0.03], [0.07, 0.06], [0, 0.06]], { seg: 36, axis: 'z' }), MAT.mag, FAN.x, FAN.y, 0)); P_TGB.g.add(rod(V(FAN.x + 0.05, FAN.y, 0), V(FAN.x + 0.16, FAN.y, 0), 0.062, MAT.mag, 24, 0.05)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; P_TGB.g.add(mesh(new T.CylinderGeometry(0.006, 0.006, 0.02, 6).rotateX(PI / 2), MAT.steel, FAN.x + 0.066 * Math.cos(a), FAN.y + 0.066 * Math.sin(a), -0.155)); }
})();

/* ---------- Bewegung ---------- */
const _a = V(0, 0, 0), _b = V(0, 0, 0);
const RS = { cone: 0, tx: 0, tz: 0, coll: 0 };                                                              // Kegelwinkel, Neigung der Rotorebene nach vorn und rechts (rad), Pitch
/* Schlagwinkel eines Blatts im Azimut a (0 = vorn, positiv in Drehrichtung nach links) */
function flapAt(a) { return RS.cone - RS.tx * Math.cos(a) + RS.tz * Math.sin(a); }
const _d3 = V(0, 0, 0);
function strut(L, a, b, k) { _d3.copy(b).sub(a); const n = _d3.length(); _d3.normalize(); L[0].quaternion.setFromUnitVectors(_Y, _d3); L[1].quaternion.copy(L[0].quaternion); L[0].scale.y = n * k; L[0].position.copy(a).addScaledVector(_d3, n * k / 2); L[1].scale.y = n; L[1].position.copy(a).addScaledVector(_d3, n / 2); L[2].position.copy(a); L[3].position.copy(b); }
function setRotor(phi, E, exag) {
  const x = exag || 1, spin = E.nr / 100;
  RS.cone = (lerp(-1.9, 0.2, sstep(0.1, 0.8, spin)) + 3.6 * E.lift * sstep(0.3, 0.9, spin)) * D2R * (x > 1 ? 1.9 : 1); RS.tx = E.cycX * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.tz = E.cycY * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.coll = (-1.4 + 13.4 * E.coll) * D2R;
  const cx = E.cycX * 9 * D2R, cz = E.cycY * 9 * D2R;
  [SPIN.hub, SPIN.cap, SPIN.rs].forEach(g => { g.rotation.y = phi; });
  SW.tilt.position.y = SW.y + 0.05 * E.coll; SW.tilt.rotation.set(cz, 0, -cx); SW.tilt.updateMatrix();
  for (let i = 0; i < NB; i++) {
    const a = phi + i / NB * TAU, fl = flapAt(a), pt = RS.coll + 1.6 * ((E.cycX * 6 * D2R) * Math.sin(a) + (E.cycY * 6 * D2R) * Math.cos(a));
    const lag = -(1.6 * clamp(E.mq || 0, 0, 1.6) + (E.nr > 1 && E.nr < 30 ? 0.8 : 0)) * D2R + 0.5 * (RS.tx * Math.sin(a) + RS.tz * Math.cos(a));                  // Schwenken: das Blatt bleibt unter Last zurück und schwingt beim Schlagen vor und zurück
    SPIN.arms[i].forEach(b => { b.spin.rotation.y = a; b.flap.rotation.set(0, lag, fl); b.feather.rotation.x = pt; });
    const gr = SPIN.arms[i][1]; gr.feather.updateWorldMatrix(true, false);
    _b.set(0.05, -0.035, -0.20).applyMatrix4(gr.feather.matrixWorld); P_LINK.g.worldToLocal(_b); const al = a + SWA(); _a.set(0.225 * Math.cos(al), 0.023, -0.225 * Math.sin(al)).applyMatrix4(SW.tilt.matrix); strut(SPIN.links[i], _a, _b, 0.3);
    _b.set(0.20, 0, 0.115).applyMatrix4(gr.feather.matrixWorld); P_DAMP.g.worldToLocal(_b); _a.set(0.10, 0, 0.14).applyAxisAngle(_Y, a); _a.y += HUB.y; strut(SPIN.damp[i], _a, _b, 0.62);
  }
}
/* Getriebe und Wellen: Winkel laufen eigene Wege, weil die Freiläufe Triebwerk und Rotor trennen */
function setGears(phi, e1, e2, fan) {
  GT.carrier.rotation.y = phi; const sun = phi * (1 + 0.192 / RING.sun); GT.sun.rotation.y = sun; GT.planets.forEach(p => { p.rotation.y = -phi * (0.192 / RING.pl); }); GT.coll.rotation.y = sun;
  GT.pin.forEach((p, i) => { p.rotation.y = -sun * COLL.r / 0.043; GT.fw[i][0].rotation.y = sun * 6; const e = i ? e2 : e1; GT.fw[i][1].rotation.y = e; GT.shaft[i].rotation.y = e; });
  TS.seg.forEach(s => { s.rotation.y = fan * 2.1; }); GT.disc.rotation.x = -fan * 2.1; GT.cfan.rotation.x = fan * 1.4; FA.rot.rotation.z = fan; FA.hub.rotation.z = fan; const te = 0.02 * Math.sin(fan); FA.tee.rotation.set(te * 0.5, te, 0); FA.teeH.rotation.set(te * 0.5, te, 0);
}
