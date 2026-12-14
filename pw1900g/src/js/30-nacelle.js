/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Air intake', ata: '71-60', color: 0xcdd4da, anchor: [-0.55, 1.156, 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the fan. The bare metal lip is kept free of ice in flight; the inner wall carries sound-absorbing panels. The intake is bolted to the front flange of the fan case. Like the whole nacelle it is not part of the engine itself but comes from Collins Aerospace.',
  facts: [['Abbreviation', 'Inlet cowl'], ['Lip', 'Metal, kept free of ice in flight'], ['Inner wall', 'Acoustic panels'], ['Attachment', 'front flange of the fan case'], ['Supplier', 'Collins Aerospace']],
  parts: ['Intake lip', 'Annular duct behind the lip', 'Acoustic panels', 'Outer skin']
});
(function () {
  const s0 = BYO[0][0], sL = -0.77, sE = -0.282;
  /* Lippe mit Ringkanal */
  const a = sample(fByO, s0, sL, 12).reverse(), b = sample(fNaO, s0, sL, 12).slice(1);
  const ci = sample(s => fByO(s) + 0.012, s0 + 0.013, sL - 0.008, 8).reverse(), co = sample(s => fNaO(s) - 0.010, s0 + 0.013, sL - 0.008, 8);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, sE, 12), ob = sample(fNaO, sL, sE, 12).reverse();
  const hi = sample(s => fByO(s) + 0.03, sL + 0.008, sE - 0.012, 10), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, sE - 0.012, 10).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0015, sL + 0.03, sE - 0.02, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan cowl', ata: '71-10', color: 0xc8cfd6, anchor: [0.30, 1.178, 0], lift: 56,
  text: 'Two cowl doors enclose the fan case. They are hinged to the pylon at the top and open upwards for maintenance. The nacelle of the PW1900G is strikingly slim and round: the accessory gearbox does not sit on the outside of the fan case but on the core, so only a few units lie under the fan cowl. In the model these are the control computers and the oil tank.',
  facts: [['Abbreviation', 'Fan cowl'], ['Shape', 'slim and round because the gearbox sits on the core'], ['Design', 'two doors, hinged at the top'], ['Supplier', 'Collins Aerospace']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, -0.278, 0.898, -0.02, 18), {}), m);

/* hohle Trennwand im Nebenstromkanal (Bifurkation): Halbbreite hw, radiale Länge len ab Radius r0, Uhrposition; Nase bei x0, volle Breite von xn bis x1, Spitze bei x2 */
function bifurcation(hw, len, r0, hour, x0, xn, x1, x2) {
  const shp = new T.Shape(), hole = new T.Path(), k = x0 + (xn - x0) * 0.45, w = hw - 0.008, y0 = x0 + 0.012;
  shp.moveTo(x0, 0); shp.bezierCurveTo(x0, hw * 1.3, k, hw, xn, hw); shp.lineTo(x1, hw * 0.8); shp.lineTo(x2, 0); shp.lineTo(x1, -hw * 0.8); shp.lineTo(xn, -hw); shp.bezierCurveTo(k, -hw, x0, -hw * 1.3, x0, 0);
  hole.moveTo(y0, 0); hole.bezierCurveTo(y0, -w * 1.3, k, -w, xn, -w); hole.lineTo(x1 - 0.01, -w * 0.8); hole.lineTo(x2 - 0.035, 0); hole.lineTo(x1 - 0.01, w * 0.8); hole.lineTo(xn, w); hole.bezierCurveTo(k, w, y0, w * 1.3, y0, 0);
  shp.holes.push(hole);
  const g = new T.ExtrudeGeometry(shp, { depth: len, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-PI / 2); g.translate(0, r0, 0); g.rotateX(-hour * H2R);
  return g;
}
/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.46, sH: 1.0, a: 0.26, len: 0.31, F: [1.27, 0], L: 0, rH: 0 };
c = comp({
  id: 'reverser', name: 'Thrust reverser', ata: '78-30', color: 0xc2cad2, anchor: [1.45, 1.105, 0], lift: 34,
  text: 'The rear nacelle consists of two halves that open like doors (C-ducts). They form the outer wall of the bypass duct and the fan nozzle. On landing the translating sleeve moves aft and uncovers the cascades. Drag links pull blocker doors into the duct, which turn the cold fan stream outwards and forwards. Only the bypass flow is reversed; the core jet stays as it is. The thrust reverser is not part of the engine type certificate; it is certified together with the aircraft.',
  facts: [['Type', 'Thrust reverser with translating sleeve and cascades'], ['Design', 'two halves (C-ducts)'], ['Actuation', 'Actuators (TRAS) with locks'], ['Certification', 'with the aircraft, not with the engine type'], ['Supplier', 'Collins Aerospace'], ['In the model', 'Number of doors, cascades and actuators approximated']],
  parts: ['Translating sleeve', 'Cascades', 'Blocker doors', 'Drag links', 'Actuators', 'Lower bifurcation']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  c.add(revolve([[0.90, fByO(0.90)], [0.968, fByO(0.968)], [0.968, fByO(0.968) + 0.018], [0.922, fByO(0.922) + 0.018], [0.922, fNaO(0.922) - 0.026], [0.968, fNaO(0.968) - 0.026], [0.968, fNaO(0.968)], [0.90, fNaO(0.90)]], {}), mK);
  /* Kaskadengitter */
  const cas = [];
  for (let i = 0; i < 12; i++) { const s = 1.0 + i * 0.04; cas.push(revolve([[s, 0.992], [s + 0.005, 0.992], [s - 0.012, 1.03], [s - 0.017, 1.03]], { seg: 72 })); }
  cas.push(revolve([[1.468, 0.988], [1.484, 0.988], [1.484, 1.034], [1.468, 1.034]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.50, 0.04, 0.012, 1.228, 1.011, 0), mK, 20, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const O = sample(fNaO, 0.975, 2.08, 24), I = sample(fByO, 0.99, 2.08, 18).reverse();
  const c1 = sample(s => fByO(s) + 0.012, 0.99, 1.52, 10), c2 = sample(s => fNaO(s) - 0.014, 0.975, 1.52, 12).reverse();
  const q1 = sample(s => fByO(s) + 0.012, 1.55, 1.93, 8), q2 = sample(s => fNaO(s) - 0.012, 1.55, 1.93, 8).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0015, 1.34, 2.02, 0.004, 10), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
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
  /* Stellantriebe: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.010, 0.010, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 5, 7, 11].forEach(h => {
    body.push(cylAt(0.02, 0.30, 1.13, 1.068, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(1.28, 1.068, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(merge([bifurcation(0.05, 0.37, 0.575, 6, 0.93, 1.35, 1.72, 1.9)]), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = 1.15;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.04 + d; });
}

c = comp({
  id: 'corecowl', name: 'Core cowl', ata: '78-30 / 71-10', color: 0xb6c0c9, anchor: [2.35, 0.545, 0], lift: 84,
  text: 'The core cowl encloses the core and forms the inner wall of the bypass duct (inner fixed structure). It belongs to the two opening halves of the rear nacelle. In the space between it and the cases, the core zone, the PW1900G carries the accessory gearbox with its units, plus pipes, valves and the ignition system. At the bottom the bifurcation at 6 o\'clock leads lines from the fan case to the core.',
  facts: [['Abbreviation', 'Inner fixed structure (IFS)'], ['Underneath', 'Core zone with accessory gearbox'], ['Share of air outside', 'about 12 of 13 parts'], ['Supplier', 'Collins Aerospace']]
});
c.add(revolve(shellPts(fByI, 0.90, 2.765, -0.012, 40), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
