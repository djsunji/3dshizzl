/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Air intake', cat: 'Nacelle', ata: '71-60', color: 0xcdd4da, ex: [-3.1, 0, 0], anchor: [-0.5, 1.235, 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the fan. The intake lip is made of aluminium. In flight, hot bleed air flows through a duct at the 4 o\'clock position into the ring duct behind the lip and keeps it free of ice; the used air leaves through an exhaust grille. The inner wall carries sound-absorbing honeycomb panels. At the 1 o\'clock position the T12 probe measures the inlet temperature.',
  facts: [['English name', 'Air intake cowl'], ['Lip', 'aluminium, de-iced with bleed air'], ['Anti-ice', 'bleed air, 2 control valves (PRSOV)'], ['Inner wall', 'Acoustic panels'], ['Attachment', '36 bolts on the fan case']],
  parts: ['Intake lip', 'De-icing ring duct', 'Acoustic panels', 'Outer skin']
});
(function () {
  const sL = -0.72;
  /* Lippe mit Ringkanal */
  const a = sample(fByO, -0.853, sL, 12).reverse(), b = sample(fNaO, -0.853, sL, 12).slice(1);
  const ci = sample(s => fByO(s) + 0.012, -0.84, sL - 0.008, 8).reverse(), co = sample(s => fNaO(s) - 0.010, -0.84, sL - 0.008, 8);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, -0.13, 12), ob = sample(fNaO, sL, -0.13, 12).reverse();
  const hi = sample(s => fByO(s) + 0.03, sL + 0.008, -0.142, 10), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, -0.142, 10).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0015, -0.70, -0.15, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan cowl', cat: 'Nacelle', ata: '71-13', color: 0xc8cfd6, ex: [-1.1, 2.6, 0], anchor: [0.45, 1.30, 0], lift: 56,
  text: 'Two cowl doors enclose the fan case. They are hinged at the top on the pylon, latched at the bottom with three latches and can be opened upwards for maintenance. Underneath lie the accessory gearbox, the engine control computers and the oil tank. Small strakes on the outside direct a vortex over the wing at high angles of attack.',
  facts: [['English name', 'Fan cowl doors'], ['Latches', '3 at the bottom'], ['Strakes', 'on the outside of the doors'], ['Access', 'accessories, EEC, oil tank, starter']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, -0.128, 1.048, -0.02, 18), {}), m);
(function () {
  const fin = [[0.10, 1.288], [0.80, 1.288], [0.80, 1.33], [0.62, 1.385], [0.30, 1.36]];
  c.add(merge([revolve(fin, { a0: 1.6 * H2R - 0.004, a1: 1.6 * H2R + 0.004, seg: 1 }), revolve(fin, { a0: 10.4 * H2R - 0.004, a1: 10.4 * H2R + 0.004, seg: 1 })]), m);
})();

/* hohle Trennwand im Nebenstromkanal (Bifurkation): Halbbreite hw, radiale Länge len ab Radius r0, Uhrposition */
function bifurcation(hw, len, r0, hour, nose) {
  const shp = new T.Shape(), hole = new T.Path(), n = nose || 1.6, k = 1.07 + (n - 1.07) * 0.45;
  shp.moveTo(1.07, 0); shp.bezierCurveTo(1.07, hw * 1.3, k, hw, n, hw); shp.lineTo(2.2, hw * 0.8); shp.lineTo(2.42, 0); shp.lineTo(2.2, -hw * 0.8); shp.lineTo(n, -hw); shp.bezierCurveTo(k, -hw, 1.07, -hw * 1.3, 1.07, 0);
  const w = hw - 0.008;
  hole.moveTo(1.082, 0); hole.bezierCurveTo(1.082, -w * 1.3, k, -w, n, -w); hole.lineTo(2.19, -w * 0.8); hole.lineTo(2.385, 0); hole.lineTo(2.19, w * 0.8); hole.lineTo(n, w); hole.bezierCurveTo(k, w, 1.082, w * 1.3, 1.082, 0);
  shp.holes.push(hole);
  const g = new T.ExtrudeGeometry(shp, { depth: len, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-PI / 2); g.translate(0, r0, 0); g.rotateX(-hour * H2R);
  return g;
}
/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.56, sH: 1.16, a: 0.30, len: 0.36, F: [1.579, 0], L: 0, rH: 0 };
c = comp({
  id: 'reverser', name: 'Thrust reverser', cat: 'Nacelle', ata: '78-30', color: 0xc2cad2, ex: [1.2, 2.6, 0], anchor: [1.75, 1.21, 0], lift: 34,
  text: 'The aft nacelle consists of two hinged halves (C-ducts). They form the outer wall of the bypass duct and the bypass nozzle. On landing, two translating sleeves move aft and uncover the cascades. Drag links pull ten blocker doors into the duct, which turn the cold fan stream outwards and forwards. Only the bypass flow is reversed; the core jet stays unchanged.',
  facts: [['Type', 'cascade thrust reverser, 2 translating sleeves'], ['Blocker doors', '10 (5 per half)'], ['Cascades', '20 (10 per half)'], ['Actuators', '4, hydraulic'], ['Hydraulics', 'green (engine 1), yellow (engine 2)'], ['Locking', 'including an electrical tertiary lock']],
  parts: ['Translating sleeves', 'Cascades', 'Blocker doors', 'Drag links', 'Actuators', 'Lower bifurcation']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  c.add(revolve([[1.05, 1.0], [1.118, 1.0], [1.118, 1.018], [1.072, 1.018], [1.072, 1.272], [1.118, 1.272], [1.118, fNaO(1.118)], [1.05, fNaO(1.05)]], {}), mK);
  /* Kaskadengitter */
  const cas = [];
  for (let i = 0; i < 14; i++) { const s = 1.15 + i * 0.04; cas.push(revolve([[s, 1.085], [s + 0.005, 1.085], [s - 0.012, 1.125], [s - 0.017, 1.125]], { seg: 72 })); }
  cas.push(revolve([[1.69, 1.08], [1.706, 1.08], [1.706, 1.13], [1.69, 1.13]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.575, 0.044, 0.012, 1.412, 1.105, 0), mK, 20, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const O = sample(fNaO, 1.125, 2.45, 24), I = sample(fByO, 1.14, 2.45, 18).reverse();
  const c1 = sample(s => fByO(s) + 0.012, 1.14, 1.80, 10), c2 = sample(s => fNaO(s) - 0.014, 1.125, 1.80, 12).reverse();
  const q1 = sample(s => fByO(s) + 0.012, 1.83, 2.38, 10), q2 = sample(s => fNaO(s) - 0.012, 1.83, 2.38, 10).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0015, 1.56, 2.40, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
  /* Sperrklappen mit Lenkern */
  TR.rH = fByO(TR.sH) - 0.006;
  const A0 = [TR.sH + TR.a, TR.rH]; TR.F[1] = fByI(TR.F[0]); TR.L = Math.hypot(A0[0] - TR.F[0], A0[1] - TR.F[1]);
  const dp = sample(s => fByO(s) - 0.001, TR.sH, TR.sH + TR.len, 6).concat(sample(s => fByO(s) - 0.011, TR.sH, TR.sH + TR.len, 6).reverse());
  const dg = revolve(dp, { a0: -15.5 * PI / 180, a1: 15.5 * PI / 180, seg: 8 }); dg.translate(-TR.sH, -TR.rH, 0);
  const lg = new T.CylinderGeometry(0.008, 0.008, 1, 8); lg.translate(0, 0.5, 0);
  for (let i = 0; i < 10; i++) {
    const th = (18 + 36 * i) * PI / 180, grp = new T.Group(); grp.rotation.x = -th; c.stat.add(grp);
    const piv = new T.Group(); piv.position.set(TR.sH, TR.rH, 0); grp.add(piv); piv.add(new T.Mesh(dg, mD));
    const lk = new T.Mesh(lg, mRod); grp.add(lk);
    TR.doors.push(piv); TR.links.push(lk);
  }
  /* Stellzylinder: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.011, 0.011, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 5, 7, 11].forEach(h => {
    body.push(cylAt(0.022, 0.36, 1.26, 1.19, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(1.44, 1.19, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(merge([bifurcation(0.055, 0.40, 0.61, 6)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = 1.1;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.04 + d; });
}

c = comp({
  id: 'corecowl', name: 'Core cowl', cat: 'Nacelle', ata: '78-30 / 71-13', color: 0xb6c0c9, ex: [0.9, -2.3, 0], anchor: [2.62, 0.69, 0], lift: 84,
  text: 'The core cowl surrounds the core engine and forms the inner wall of the bypass duct. It belongs to the two hinged halves of the aft nacelle. The space between it and the casings is the core compartment, which holds pipes, valves and the ignition system. At the bottom, the bifurcation at the 6 o\'clock position carries lines from the fan case to the core.',
  facts: [['English name', 'Inner fixed structure (IFS)'], ['Share of air outside the core', 'about 11 of 12 parts'], ['Ventilation', 'core compartment purged with fan air']]
});
c.add(revolve(shellPts(fByI, 1.05, 3.215, -0.012, 44), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
