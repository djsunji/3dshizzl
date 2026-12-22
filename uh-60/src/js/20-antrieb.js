/* UH-60L, Teil 20: Hauptrotor (vier Blätter, voll gelenkig auf Elastomerlagern), Taumelscheibe, Hauptgetriebe mit Eingangs- und Geräteträgermodulen,
   Rotorbremse, Heckwelle, Umlenkgetriebe und gekippter Heckrotor. setRotor(phi, E) stellt alles nach dem Drehwinkel phi (rad) und dem Zustand E.
   Der Hauptrotor dreht von oben gesehen gegen den Uhrzeigersinn. Mast und Getriebe sind 3° nach vorn geneigt: sie hängen in der Gruppe MAST, die um die Rotornabe gekippt ist. */
const HUB = { y: 3.51, ph: 0.381 }, TILT = 3 * D2R;                                                          // Höhe der Blattebene; Radius des gemeinsamen Schlag- und Schwenkgelenks (4,7 %)
const MAST = new T.Group(), MASTI = new T.Group(); MAST.position.y = HUB.y; MAST.rotation.z = -TILT; MASTI.position.y = -HUB.y; MAST.add(MASTI); root.add(MAST);
const inMast = { parent: MASTI };
const P_BLADE = part('blades', 'rotor', inMast), P_HUB = part('hub', 'rotor', inMast), P_SPIN = part('spindles', 'rotor', inMast), P_DAMP = part('dampers', 'rotor', inMast), P_BIF = part('bifilar', 'rotor', inMast), P_SWASH = part('swashplate', 'rotor', inMast), P_LINK = part('pitch-links', 'rotor', inMast);
const SPIN = { hub: new T.Group(), bif: new T.Group(), rs: new T.Group(), blades: [], spin: [], damp: [], links: [] };
SPIN.hub.position.y = SPIN.bif.position.y = HUB.y; P_HUB.g.add(SPIN.hub); P_BIF.g.add(SPIN.bif);
const HORN = V(0.17, -0.02, -0.245);                                                                       // Steuerhorn vor der Vorderkante, im Blattsystem ab dem Gelenk
(function () {
  /* Nabe aus Titan: Mastrohr, zwei Platten, vier Augen für die Elastomerlager */
  SPIN.hub.add(mesh(revolve([[0, 0.13], [0.12, 0.13], [0.15, 0.10], [0.15, -0.10], [0.12, -0.15], [0.095, -0.20], [0.088, -0.62], [0, -0.62]], { seg: 40 }), MAT.titan));
  const plate = new T.Shape(); for (let i = 0; i < 4; i++) { const a = i * PI / 2, q = (r, d) => [r * Math.cos(a + d), r * Math.sin(a + d)]; [[0.20, -0.62], [0.395, -0.335], [0.43, -0.22], [0.43, 0.22], [0.395, 0.335], [0.20, 0.62]].forEach((p, k) => { const z = q(p[0], p[1]); if (i + k === 0) plate.moveTo(z[0], z[1]); else plate.lineTo(z[0], z[1]); }); }
  [0.085, -0.125].forEach(y => { const g = new T.ExtrudeGeometry(plate, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, y, 0); SPIN.hub.add(new T.Mesh(g, MAT.titan)); });
  for (let i = 0; i < 4; i++) { const g = new T.Group(); g.rotation.y = i * PI / 2; [1, -1].forEach(k => { g.add(mesh(new T.CylinderGeometry(0.026, 0.026, 0.21, 14), MAT.titan, 0.36, 0, k * 0.105)); g.add(mesh(new T.CylinderGeometry(0.016, 0.016, 0.03, 8), MAT.steel, 0.36, 0.135, k * 0.105)); }); SPIN.hub.add(g); }
  /* Bifilar-Schwingungstilger oben auf der Nabe: vier Arme mit frei pendelnden Gewichten */
  SPIN.bif.add(mesh(new T.CylinderGeometry(0.10, 0.12, 0.05, 28), MAT.steel, 0, 0.165, 0)); SPIN.bif.w = [];
  for (let i = 0; i < 4; i++) { const g = new T.Group(); g.rotation.y = i * PI / 2 + PI / 4; const s = new T.Shape(); s.moveTo(0.05, -0.06); s.lineTo(0.42, -0.035); s.lineTo(0.50, -0.10); s.lineTo(0.56, -0.10); s.lineTo(0.56, 0.10); s.lineTo(0.50, 0.10); s.lineTo(0.42, 0.035); s.lineTo(0.05, 0.06); const e = new T.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }); e.rotateX(-PI / 2); e.translate(0, 0.18, 0); g.add(new T.Mesh(e, MAT.drabS));
    const w = new T.Group(); w.position.set(0.53, 0.19, 0); [1, -1].forEach(k => w.add(mesh(new T.CylinderGeometry(0.068, 0.068, 0.034, 24), MAT.steel, 0.01, k * 0.036, 0))); [1, -1].forEach(k => w.add(mesh(new T.CylinderGeometry(0.013, 0.013, 0.115, 10), MAT.dark, 0, 0, k * 0.04))); g.add(w); SPIN.bif.w.push(w); SPIN.bif.add(g); }
  /* Blatt: Holm aus Titan, Haut aus Verbundwerkstoff, Profil ab 1,17 m, Tiefe 0,53 m, Blattspitze ab 92,9 % um 20° gepfeilt */
  const R = ROT.R, SWP = 0.929 * R, chord = curve([[1.02, 0.17], [1.17, 0.36], [1.42, 0.527], [8.0, 0.527], [8.18, 0.50]]), swp = r => r > SWP ? (r - SWP) * Math.tan(20 * D2R) : 0, thick = curve([[1.02, 0.42], [1.17, 0.22], [1.45, 0.11], [2.2, 0.095], [8.18, 0.09]]);
  const TW = curve([[0, 0], [0.2, -0.2], [0.35, -2.7], [0.5, -5.4], [0.65, -7.9], [0.8, -10.2], [0.86, -10.8], [0.95, -13.1], [1, -11.0]]), tw = r => TW(r / R)[0] + 9;
  const bladeP = (r, a, o) => { const c = chord(r)[0], xc = 0.5 + 0.5 * Math.cos(a), th = (foil(xc, thick(r)[0]) * c + (o || 0)) * (Math.sin(a) >= 0 ? 1 : -1), k = tw(r) * D2R, q = (xc - 0.27) * c + swp(r), cam = 0.012 * c * 4 * xc * (1 - xc); return V(r - HUB.ph, (th + cam) * Math.cos(k) - q * Math.sin(k), q * Math.cos(k) + th * Math.sin(k)); };
  const bg = (r0, r1, nu, o) => surf((u, v) => bladeP(lerp(r0, r1, u), v * TAU, o), nu, 30, { out: p => V(0, p.y, 0) });
  const seg = [[1.02, 7.60, 40, MAT.blade], [7.60, 8.18, 14, MAT.bladeD]].map(q => [bg(q[0], q[1], q[2]), q[3]]), cap = surf((u, w) => bladeP(R, u * PI).lerp(bladeP(R, TAU - u * PI), w), 20, 2, { out: V(1, 0, 0) });
  const bead = surf((u, v) => { const r = lerp(1.6, 8.1, u), a = v * PI - PI / 2, k = tw(r) * D2R, q = -0.268 * 0.527 + swp(r); return V(r - HUB.ph, 0.0105 * Math.sin(a) - q * Math.sin(k), q * Math.cos(k) - 0.002 + 0.016 * (1 - Math.cos(a))); }, 40, 6, { out: V(0, 0, -1) });                                   // Erosionsschutz aus Titan und Nickel
  for (let i = 0; i < 4; i++) {
    const mk = P => { const spin = new T.Group(), flap = new T.Group(), feather = new T.Group(); spin.position.y = HUB.y; flap.position.x = HUB.ph; spin.add(flap); flap.add(feather); P.g.add(spin); return { spin: spin, flap: flap, feather: feather }; };
    const b = mk(P_BLADE); seg.forEach(q => b.feather.add(new T.Mesh(q[0], q[1]))); b.feather.add(new T.Mesh(cap, MAT.bladeD)); b.feather.add(new T.Mesh(bead, MAT.dark)); [3.4, 5.9].forEach(r => { const g = bg(r, r + 0.06, 1, 0.0012); b.feather.add(new T.Mesh(g, MAT.bladeD)); });
    b.feather.add(box(0.22, 0.09, 0.12, MAT.titan, 0.62, 0, 0)); [1, -1].forEach(k => { b.feather.add(mesh(new T.CylinderGeometry(0.024, 0.024, 0.17, 14), MAT.steel, 0.58, 0, k * 0.035)); b.feather.add(box(0.16, 0.025, 0.15, MAT.titan, 0.55, k * 0.055, 0)); }); SPIN.blades.push(b);        // Blattgabel mit zwei Bolzen, zum Beifalten einen ziehen
    const s = mk(P_SPIN); s.feather.add(mesh(revolve([[0, -0.10], [0.085, -0.10], [0.095, -0.06], [0.07, 0.02], [0.062, 0.12], [0.06, 0.34], [0.075, 0.42], [0.08, 0.48], [0, 0.48]], { seg: 32, axis: 'x' }), MAT.steel)); s.feather.add(rod(V(0.14, 0, -0.03), HORN.clone(), 0.032, MAT.steel, 12, 0.022)); s.feather.add(ball(0.03, MAT.dark, HORN.x, HORN.y, HORN.z, 10));
    for (let k = 0; k < 5; k++) s.flap.add(mesh(revolve([[0.075, 0], [0.108 - k * 0.003, 0], [0.108 - k * 0.003, 0.012], [0.075, 0.012]], { seg: 32, axis: 'x' }), k % 2 ? MAT.alu : MAT.rubber, -0.065 + k * 0.013, 0, 0));                                    // Elastomerlager: Gummi und Metall im Wechsel
    s.flap.add(box(0.05, 0.03, 0.09, MAT.dark, 0.10, -0.092, 0)); SPIN.spin.push(s);                                                                                                               // Anschlag gegen das Durchhängen
    const d = P_DAMP.g, cy = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 1, 18), MAT.kase), ro = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1, 12), MAT.chrome), e1 = ball(0.028, MAT.dark, 0, 0, 0, 10), e2 = ball(0.028, MAT.dark, 0, 0, 0, 10); [cy, ro, e1, e2].forEach(m => { m.userData.keep = true; d.add(m); }); SPIN.damp.push([cy, ro, e1, e2]);
    const l = new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 1, 12), MAT.steel), l1 = ball(0.03, MAT.dark, 0, 0, 0, 10), l2 = ball(0.03, MAT.dark, 0, 0, 0, 10); [l, l1, l2].forEach(m => { m.userData.keep = true; P_LINK.g.add(m); }); SPIN.links.push([l, l1, l2]);
  }
})();
/* Taumelscheibe: feststehender und drehender Ring auf einer Kugelführung um den Mast */
const SW = { y: 3.13, r: 0.27, tilt: new T.Group(), fix: new T.Group() };
SW.tilt.position.y = SW.y; P_SWASH.g.add(SW.tilt); SW.tilt.add(SW.fix); SW.tilt.add(SPIN.rs);
SW.fix.add(mesh(revolve([[0.13, -0.05], [0.235, -0.05], [0.235, 0], [0.13, 0]], { seg: 44 }), MAT.dark)); [0, 2.09, 4.19].forEach(a => SW.fix.add(rod(V(0.18 * Math.cos(a), -0.03, 0.18 * Math.sin(a)), V(0.29 * Math.cos(a), -0.03, 0.29 * Math.sin(a)), 0.026, MAT.dark, 10)));
SPIN.rs.add(mesh(revolve([[0.135, 0.008], [0.25, 0.008], [0.25, 0.055], [0.135, 0.055]], { seg: 44 }), MAT.alu)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.42; SPIN.rs.add(rod(V(0.22 * Math.cos(a), 0.03, -0.22 * Math.sin(a)), V(0.31 * Math.cos(a), 0.03, -0.31 * Math.sin(a)), 0.024, MAT.alu, 8)); }
P_SWASH.g.add(mesh(revolve([[0.10, -0.14], [0.125, -0.14], [0.125, 0.10], [0.10, 0.10]], { seg: 32 }), MAT.steel, 0, SW.y - 0.02, 0));

/* ---------- Hauptgetriebe: zwei Eingangsmodule vor den Triebwerken, Kegelräder, Planetenstufe, zwei Geräteträger. Gehäuse durchsichtig schaltbar ---------- */
const P_MGB = part('main-gearbox', 'drive', inMast), P_GEARS = part('gear-train', 'drive', inMast), P_INMOD = part('input-modules', 'drive'), P_FREE = part('freewheels', 'drive'), P_ACC = part('accessory-modules', 'drive'), P_RBRK = part('rotor-brake', 'drive'), P_TDS = part('tail-drive-shaft', 'drive'), P_IGB = part('intermediate-gearbox', 'drive'), P_COOL = part('oil-cooler', 'drive');
const GT = { sun: new T.Group(), carrier: new T.Group(), planets: [], coll: new T.Group(), pin: [], shaft: [], fw: [], acc: [], tail: null };
function gearGeo(r, h, z, bore) { const s = new T.Shape(), d = Math.min(0.014, r * 0.14); for (let i = 0; i < z; i++) [[0, -d], [0.28, -d], [0.42, 0], [0.62, 0], [0.8, -d]].forEach((q, k) => { const a = (i + q[0]) / z * TAU, R = r + q[1], x = R * Math.cos(a), y = R * Math.sin(a); if (i + k === 0) s.moveTo(x, y); else s.lineTo(x, y); }); if (bore) { const p = new T.Path(); p.absarc(0, 0, bore, 0, TAU, true); s.holes.push(p); } const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }); g.rotateX(-PI / 2); g.translate(0, -h / 2, 0); return g; }
const RING = { y: 2.79, sun: 0.073, pl: 0.0975, r: 0.1705, ring: 0.268 }, COLL = { y: 2.56, r: 0.30 };       // Planetenstufe 1 + 0,268/0,073 = 4,67 : 1
const INP = [-1, 1].map(s => { const A = V(-0.42, ENG.y, s * ENG.z), B = V(-0.10, COLL.y - 0.06, s * 0.335); return { A: A, B: B, dir: B.clone().sub(A).normalize(), len: A.distanceTo(B) }; });
(function () {
  P_MGB.g.add(mesh(revolve([[0.105, 3.06], [0.135, 3.06], [0.17, 2.98], [0.27, 2.90], [0.315, 2.87], [0.32, 2.71], [0.40, 2.68], [0.42, 2.58], [0.38, 2.48], [0.32, 2.36], [0, 2.36], [0, 2.39], [0.30, 2.39], [0.36, 2.49], [0.395, 2.58], [0.38, 2.655], [0.295, 2.69], [0.295, 2.855], [0.255, 2.875], [0.15, 2.955], [0.105, 3.03]], { seg: 56 }), MAT.mag));
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P_MGB.g.add(mesh(new T.CylinderGeometry(0.010, 0.010, 0.024, 6), MAT.steel, 0.36 * Math.cos(a), 2.70, 0.36 * Math.sin(a))); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, r = box(0.02, 0.10, 0.10, MAT.mag, 0.195 * Math.cos(a), 2.875, 0.195 * Math.sin(a)); r.rotation.y = -a + PI / 2; P_MGB.g.add(r); }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { P_MGB.g.add(rod(V(q[0] * 0.28, 2.46, q[1] * 0.16), V(q[0] * 0.44, 2.36, q[1] * 0.30), 0.045, MAT.mag, 12)); P_MGB.g.add(box(0.12, 0.03, 0.12, MAT.dark, q[0] * 0.45, 2.35, q[1] * 0.31)); });       // Füsse auf dem Kabinendach
  P_MGB.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.012, 16).rotateZ(PI / 2), MAT.s_oil, 0.37, 2.47, 0.10));
  /* Planetenstufe: Sonne treibt, Hohlrad steht, Steg dreht den Mast */
  GT.sun.position.y = RING.y; GT.sun.add(new T.Mesh(gearGeo(RING.sun, 0.09, 22), MAT.gear2)); GT.sun.add(mesh(new T.CylinderGeometry(0.045, 0.045, 0.22, 16), MAT.gear2, 0, -0.12, 0)); P_GEARS.g.add(GT.sun);
  GT.carrier.position.y = RING.y; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = new T.Group(); p.position.set(RING.r * Math.cos(a), 0, RING.r * Math.sin(a)); p.add(new T.Mesh(gearGeo(RING.pl, 0.075, 29, 0.034), MAT.gear)); GT.carrier.add(p); GT.planets.push(p); GT.carrier.add(mesh(new T.CylinderGeometry(0.032, 0.032, 0.14, 12), MAT.steel, p.position.x, 0.03, p.position.z)); }
  GT.carrier.add(mesh(revolve([[0.05, 0.075], [0.23, 0.075], [0.23, 0.10], [0.10, 0.11], [0.09, 0.26], [0.05, 0.26]], { seg: 36 }), MAT.titan)); P_GEARS.g.add(GT.carrier);
  P_GEARS.g.add(mesh(revolve([[RING.ring, -0.05], [RING.ring + 0.016, -0.05], [RING.ring + 0.016, 0.05], [RING.ring, 0.05]], { seg: 64 }), MAT.steel, 0, RING.y, 0));
  /* grosses Kegelrad: beide Triebwerke treiben es an, es treibt Sonne und Heckwelle */
  GT.coll.position.y = COLL.y; GT.coll.add(new T.Mesh(gearGeo(COLL.r, 0.04, 81, 0.20), MAT.gear)); GT.coll.add(mesh(revolve([[0.035, 0.03], [0.09, 0.03], [0.21, -0.012], [0.21, 0.016], [0.10, 0.055], [0.035, 0.055]], { seg: 36 }), MAT.gear)); P_GEARS.g.add(GT.coll);
  /* je Seite: Eingangsmodul vor dem Triebwerk, Freilauf, schräge Welle zum Ritzel */
  INP.forEach((q, i) => {
    const s = i ? 1 : -1, qn = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.dir), mk = P => { const g = new T.Group(); g.position.copy(q.A); g.quaternion.copy(qn); const sp = new T.Group(); g.add(sp); P.g.add(g); return sp; }, L = q.len;
    const h = mk(P_INMOD); h.add(mesh(revolve([[0, -0.10], [0.06, -0.095], [0.115, -0.06], [0.135, 0], [0.125, 0.10], [0.10, 0.17], [0.09, 0.17], [0.112, 0.10], [0.122, 0], [0.10, -0.05], [0, -0.085]], { seg: 40 }), MAT.mag)); h.add(mesh(revolve([[0.07, 0.17], [0.13, 0.17], [0.13, 0.19], [0.085, 0.20], [0.075, L * 0.86], [0.065, L * 0.86], [0.065, 0.19]], { seg: 32 }), MAT.mag)); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; h.add(mesh(new T.CylinderGeometry(0.007, 0.007, 0.03, 6), MAT.steel, 0.118 * Math.cos(a), 0.18, 0.118 * Math.sin(a))); }
    P_INMOD.g.add(rod(V(-0.56, ENG.y, s * ENG.z), V(-0.42, ENG.y, s * ENG.z), 0.075, MAT.mag, 24, 0.10));
    const sh = mk(P_FREE); sh.add(mesh(new T.CylinderGeometry(0.026, 0.026, 0.13, 16), MAT.titan, 0, -0.02, 0)); GT.shaft.push(sh);
    const o = mk(P_FREE), n = mk(P_FREE); o.add(mesh(revolve([[0.062, 0.03], [0.078, 0.03], [0.078, 0.12], [0.03, 0.14], [0.03, 0.13], [0.062, 0.115]], { seg: 32 }), MAT.s_drive)); o.add(mesh(new T.CylinderGeometry(0.022, 0.022, L - 0.13, 14), MAT.steel, 0, L * 0.5 + 0.065, 0)); o.add(mesh(new T.ConeGeometry(0.05, 0.06, 22), MAT.gear, 0, L - 0.01, 0)); for (let k = 0; k < 8; k++) o.add(mesh(new T.BoxGeometry(0.016, 0.07, 0.012), MAT.steel, 0.081 * Math.cos(k / 8 * TAU), 0.075, 0.081 * Math.sin(k / 8 * TAU)));
    n.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.09, 22), MAT.titan, 0, 0.072, 0)); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; n.add(mesh(new T.CylinderGeometry(0.0098, 0.0098, 0.07, 8), MAT.chrome, 0.051 * Math.cos(a), 0.075, 0.051 * Math.sin(a))); } GT.fw.push([o, n]);
    /* Geräteträger vorn am Hauptmodul: trägt Generator und Hydraulikpumpe */
    P_ACC.g.add(box(0.16, 0.26, 0.20, MAT.mag, 0.40, 2.52, s * 0.30)); P_ACC.g.add(rod(V(0.18, 2.52, s * 0.22), V(0.36, 2.52, s * 0.28), 0.06, MAT.mag, 18)); const ag = new T.Group(); ag.position.set(0.30, 2.56, s * 0.30); ag.rotation.z = PI / 2; const at = new T.Group(); ag.add(at); at.add(new T.Mesh(gearGeo(0.075, 0.03, 26, 0.02), MAT.gear)); P_ACC.g.add(ag); GT.acc.push(at);
  });
  /* Ölkühler mit Gebläse: die Heckwelle treibt das Gebläserad direkt an */
  P_COOL.g.add(box(0.16, 0.20, 0.52, MAT.kase, -2.18, 2.70, 0)); for (let k = 0; k < 14; k++) P_COOL.g.add(box(0.165, 0.004, 0.50, MAT.alu, -2.18, 2.61 + k * 0.0138, 0)); P_COOL.g.add(mesh(revolve([[0.155, -0.06], [0.175, -0.06], [0.175, 0.06], [0.155, 0.06]], { seg: 40, axis: 'x' }), MAT.dark, -2.02, 2.455, 0)); P_COOL.g.add(rod(V(-2.05, 2.54, 0), V(-2.16, 2.64, 0), 0.09, MAT.dark, 16));
  const fan = new T.Group(); fan.position.set(-2.02, 2.455, 0); for (let k = 0; k < 11; k++) { const b = box(0.014, 0.10, 0.045, MAT.alu, 0, 0.10, 0), g = new T.Group(); b.rotation.y = 0.6; g.add(b); g.rotation.x = k / 11 * TAU; fan.add(g); } fan.add(mesh(new T.CylinderGeometry(0.055, 0.055, 0.05, 18).rotateZ(PI / 2), MAT.dark)); P_COOL.g.add(fan); GT.cfan = fan;
  [1, -1].forEach(s => pipe(P_COOL, [[-2.12, 2.68 + s * 0.04, s * 0.18], [-1.8, 2.72, s * 0.34], [-0.7, 2.70, s * 0.36], [-0.36, 2.50, s * 0.16]], 0.016, MAT.s_oil, { rad: 0.1, rev: s > 0, flow: { col: SYS.oil, on: () => E.nr > 10, rate: () => E.nr / 100, v: 0.6, gap: 0.16, size: 0.008 } }));
})();
/* ---------- Heckantrieb: Rotorbremse, Welle in Abschnitten, Umlenkgetriebe am Fuss des Leitwerksträgers, schräge Welle, Heckgetriebe ---------- */
const TS = { pts: [V(-0.42, 2.52, 0), V(-3.05, 2.30, 0), V(-7.70, 1.49, 0)], seg: [] }, IGB = V(-7.92, 1.40, 0);
const TRG = new T.Group(); TRG.position.set(TR.x, TR.y, TR.z); TRG.rotation.x = -TR.cant;                    // lokale z-Achse = Drehachse: nach rechts und 20° nach oben
(function () {
  const seg = (a, b, n) => { const d = b.clone().sub(a), len = d.length(), g = new T.Group(); g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const s = new T.Group(); g.add(s); P_TDS.g.add(g); s.add(mesh(new T.CylinderGeometry(0.043, 0.043, len, 20), MAT.s_drive, 0, len / 2, 0)); for (let k = 0; k <= n; k++) { const y = len * k / n; s.add(mesh(new T.CylinderGeometry(0.066, 0.066, 0.014, 6), MAT.steel, 0, clamp(y, 0.02, len - 0.02), 0)); if (k && k < n) { const h = a.clone().lerp(b, k / n); P_TDS.g.add(box(0.06, 0.08, 0.13, MAT.dark, h.x + 0.12, h.y - 0.03, 0)); } } TS.seg.push(s); };
  seg(TS.pts[0], TS.pts[1], 2); seg(TS.pts[1], TS.pts[2], 4); seg(V(-8.03, 1.52, 0), V(-9.80, 3.42, 0.04), 1);
  P_IGB.g.add(mesh(revolve([[0, -0.14], [0.08, -0.13], [0.115, -0.06], [0.12, 0.05], [0.09, 0.12], [0, 0.13]], { seg: 32 }), MAT.mag, IGB.x, IGB.y, 0)); P_IGB.g.add(rod(IGB, V(-7.72, 1.485, 0), 0.075, MAT.mag, 20, 0.06)); P_IGB.g.add(rod(IGB, V(-8.05, 1.54, 0), 0.075, MAT.mag, 20, 0.06)); for (let k = 0; k < 5; k++) P_IGB.g.add(mesh(revolve([[0.10, 0], [0.135, 0], [0.135, 0.006], [0.10, 0.006]], { seg: 32 }), MAT.mag, IGB.x, IGB.y - 0.07 + k * 0.03, 0));
  const disc = new T.Group(); disc.position.set(-0.56, 2.512, 0); disc.add(mesh(revolve([[0.045, -0.008], [0.16, -0.008], [0.16, 0.008], [0.045, 0.008]], { seg: 44, axis: 'x' }), MAT.steel)); for (let k = 0; k < 8; k++) disc.add(mesh(new T.CylinderGeometry(0.011, 0.011, 0.018, 8).rotateZ(PI / 2), MAT.dark, 0, 0.12 * Math.cos(k / 8 * TAU), 0.12 * Math.sin(k / 8 * TAU))); P_RBRK.g.add(disc); GT.disc = disc;
  GT.cal = [box(0.04, 0.09, 0.10, MAT.redS, -0.53, 2.645, 0), box(0.04, 0.09, 0.10, MAT.redS, -0.59, 2.645, 0)]; GT.cal.forEach(b => { b.userData.keep = true; P_RBRK.g.add(b); }); P_RBRK.g.add(box(0.13, 0.025, 0.11, MAT.redS, -0.56, 2.70, 0));
})();
/* ---------- Heckrotor: vier Blätter auf zwei gekreuzten biegsamen Trägern ohne Lager, zieht das Heck nach rechts und etwas nach oben ---------- */
const P_TROT = part('tail-rotor', 'tail'), P_TGB = part('tail-gearbox', 'tail');
const FA = { rot: new T.Group(), bl: [], rod: null, spider: null };
(function () {
  P_TROT.g.add(TRG); TRG.add(FA.rot); const R = ROT.trR;
  FA.rot.add(mesh(revolve([[0, 0.10], [0.05, 0.10], [0.13, 0.07], [0.13, 0.03], [0.05, 0.0], [0.05, -0.12], [0, -0.12]], { seg: 32, axis: 'z' }), MAT.dark)); [0, 1].forEach(k => { const b = box(0.62, 0.075, 0.028, MAT.fan, 0, 0, 0.022 + k * 0.032); b.rotation.z = k * PI / 2; FA.rot.add(b); });                        // die gekreuzten Träger
  const c = 0.247, tw = u => lerp(-7, 7, u), pt = (u, v) => { const r = lerp(0.30, R, u), a = v * TAU, xc = 0.5 + 0.5 * Math.cos(a), ch = c * sstep(-0.05, 0.10, u), th = foil(xc, lerp(0.16, 0.095, sstep(0, 0.2, u))) * (Math.sin(a) >= 0 ? 1 : -1) * ch, k = tw(u) * D2R, q = (xc - 0.27) * ch; return V(r, -q * Math.cos(k) + th * Math.sin(k), th * Math.cos(k) + q * Math.sin(k)); };        // Vorderkante in Drehrichtung (+y)
  const g0 = surf(pt, 22, 26, { u1: 0.86, out: p => V(0, 0, p.z) }), g1 = surf(pt, 6, 26, { u0: 0.86, out: p => V(0, 0, p.z) }), cp = surf((u, w) => pt(1, u * 0.5).lerp(pt(1, 1 - u * 0.5), w), 16, 2, { out: V(1, 0, 0) });
  for (let i = 0; i < 4; i++) { const g = new T.Group(), f = new T.Group(); g.rotation.z = i * PI / 2; g.position.z = 0.022 + (i % 2) * 0.032; g.add(f); f.add(new T.Mesh(g0, MAT.blade)); f.add(new T.Mesh(g1, MAT.bladeD)); f.add(new T.Mesh(cp, MAT.bladeD)); f.add(mesh(revolve([[0.03, 0.12], [0.055, 0.14], [0.06, 0.34], [0.03, 0.40]], { seg: 20, axis: 'x', open: true }), MAT.dark)); f.add(rod(V(0.20, 0, 0), V(0.20, 0.13, 0), 0.014, MAT.steel, 8)); FA.rot.add(g); FA.bl.push(f); }
  const sp = new T.Group(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.55; sp.add(rod(V(0, 0, 0), V(0.23 * Math.cos(a), 0.23 * Math.sin(a), 0), 0.013, MAT.steel, 8)); sp.add(rod(V(0.23 * Math.cos(a), 0.23 * Math.sin(a), 0), V(0.23 * Math.cos(a), 0.23 * Math.sin(a), -0.10), 0.009, MAT.steel, 8)); } sp.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.05, 16).rotateX(PI / 2), MAT.steel)); sp.position.z = 0.16; FA.rot.add(sp); FA.spider = sp;                                          // Spinne: verstellt alle vier Blätter gemeinsam
  const h = new T.Group(); h.position.copy(TRG.position); h.rotation.copy(TRG.rotation); P_TGB.g.add(h); h.add(mesh(revolve([[0, -0.41], [0.07, -0.405], [0.12, -0.38], [0.14, -0.32], [0.135, -0.24], [0.095, -0.15], [0.07, -0.09], [0, -0.09]], { seg: 36, axis: 'z' }), MAT.mag)); h.add(mesh(revolve([[0.155, -0.22], [0.12, -0.13], [0.085, -0.085], [0.08, -0.085], [0.112, -0.135], [0.147, -0.22]], { seg: 36, axis: 'z' }), MAT.drabS)); P_TGB.g.add(rod(V(-9.98, 3.50, 0.05), V(-9.80, 3.42, 0.04), 0.09, MAT.mag, 20, 0.075));
})();

/* ---------- Bewegung ---------- */
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0);
const RS = { cone: 0, tx: 0, tz: 0, coll: 0 };                                                              // Kegelwinkel, Neigung der Rotorebene nach vorn und rechts (rad), Pitch
/* Schlagwinkel eines Blatts im Azimut a (0 = vorn, positiv in Drehrichtung nach links) */
function flapAt(a) { return RS.cone - RS.tx * Math.cos(a) + RS.tz * Math.sin(a); }
const putRod = (m, a, b, f0, f1) => { const d = _c.copy(b).sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, (f0 + f1) / 2); m.scale.y = L * (f1 - f0); m.quaternion.setFromUnitVectors(_Y, d.normalize()); };
function setRotor(phi, E, exag) {
  const x = exag || 1, spin = E.nr / 100;
  RS.cone = (lerp(-2.4, 0.2, sstep(0.1, 0.8, spin)) + 3.4 * E.lift * sstep(0.3, 0.9, spin)) * D2R * (x > 1 ? 1.7 : 1); RS.tx = E.cycX * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.tz = E.cycY * 6 * D2R * x * sstep(0.15, 0.8, spin); RS.coll = (-4 + 16 * E.coll) * D2R;
  const cx = E.cycX * 9 * D2R, cz = E.cycY * 9 * D2R;
  [SPIN.hub, SPIN.bif, SPIN.rs].forEach(g => { g.rotation.y = phi; }); SPIN.bif.w.forEach((w, i) => { w.rotation.y = 0.10 * spin * Math.sin(phi * 3 + i * PI / 2); });
  SW.tilt.position.y = SW.y + 0.07 * E.coll; SW.tilt.rotation.set(cz, 0, -cx); SW.tilt.updateMatrix();
  for (let i = 0; i < 4; i++) {
    const a = phi + i / 4 * TAU, fl = flapAt(a), pt = RS.coll + 1.6 * ((E.cycX * 6 * D2R) * Math.sin(a) + (E.cycY * 6 * D2R) * Math.cos(a));
    [SPIN.blades[i], SPIN.spin[i]].forEach(b => { b.spin.rotation.y = a; b.flap.rotation.z = fl; b.feather.rotation.x = pt; });
    /* Steuerstange vom drehenden Ring zum Steuerhorn, Dämpfer vom Blatt zur Nabe (hinter der Hinterkante). Alles im System des Mastes gerechnet */
    const ca = Math.cos(a), sa = Math.sin(a), at = (o, r, y, z) => o.set(r * ca + z * sa, y, -r * sa + z * ca);
    const cp = Math.cos(pt), sp = Math.sin(pt), hy = HORN.y * cp - HORN.z * sp, hz = HORN.y * sp + HORN.z * cp, r = HUB.ph + HORN.x * Math.cos(fl) - hy * Math.sin(fl); at(_b, r, HUB.y + HORN.x * Math.sin(fl) + hy * Math.cos(fl), hz);
    const al = a + 0.42; _a.set(0.31 * Math.cos(al), 0.03, -0.31 * Math.sin(al)).applyMatrix4(SW.tilt.matrix);
    const L = SPIN.links[i]; putRod(L[0], _a, _b, 0, 1); L[1].position.copy(_a); L[2].position.copy(_b);
    const D = SPIN.damp[i]; at(_b, HUB.ph + 0.30, HUB.y + 0.30 * Math.sin(fl) + 0.02, 0.09); at(_a, 0.17, HUB.y + 0.0, 0.33); putRod(D[0], _a, _b, 0.04, 0.62); putRod(D[1], _a, _b, 0.5, 1); D[2].position.copy(_a); D[3].position.copy(_b);
  }
}
/* Getriebe und Wellen: Winkel laufen eigene Wege, weil die Freiläufe Triebwerk und Rotor trennen */
function setGears(phi, e1, e2, fan) {
  GT.carrier.rotation.y = phi; const sun = phi * (1 + RING.ring / RING.sun); GT.sun.rotation.y = sun; GT.planets.forEach(p => { p.rotation.y = -phi * (RING.ring / RING.pl); }); GT.coll.rotation.y = sun;
  GT.fw.forEach((f, i) => { f[0].rotation.y = sun * 6; const e = i ? e2 : e1; f[1].rotation.y = e; GT.shaft[i].rotation.y = e; GT.acc[i].rotation.y = sun * 4; });
  TS.seg.forEach(s => { s.rotation.y = fan * 1.3; }); GT.disc.rotation.x = -fan * 1.3; GT.cfan.rotation.x = -fan * 1.3; FA.rot.rotation.z = fan;
}
