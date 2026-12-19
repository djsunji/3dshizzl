/* ====================== GONDEL ====================== */
c = comp({
  id: 'inlet', name: 'Air intake', cat: 'Nacelle', ata: '71-60', color: 0xcdd4da, ex: [-3.1, 0, 0], anchor: [-0.85, fNaO(-0.85), 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the fan. The lip is rounded so that the flow stays attached in crosswind and at high angles of attack. In flight hot air from the compressor keeps it free of ice; the routing of the duct is assumed in the model. The inner wall carries sound-absorbing honeycomb panels. Boeing designed the nacelle itself. At take-off thrust the suction is so strong that a hazard area with a radius of 14.3 m applies in front of the intake.',
  facts: [['Abbreviation', 'Inlet cowl'], ['Nacelle design', 'Boeing'], ['Anti-ice', 'hot bleed air in the lip'], ['Inner wall', 'Acoustic panels'], ['Hazard area at take-off thrust', '14.3 m in front of the intake']],
  parts: ['Intake lip', 'Enteisungs-Ringkanal', 'Acoustic panels', 'Outer skin']
});
const INL = { sL: -1.18 };                      // hinteres Ende der Einlauflippe (Schott)
(function () {
  const sL = INL.sL, n = 18, lipS = i => X.lip + (sL - X.lip) * Math.pow(i / n, 2);
  /* Lippe mit Ringkanal: zur Nase hin dichter abgetastet, damit sie rund wird */
  const a = [], b = [];
  for (let i = n; i >= 0; i--) a.push([lipS(i), fByO(lipS(i))]);
  for (let i = 1; i <= n; i++) b.push([lipS(i), fNaO(lipS(i))]);
  const ci = sample(s => fByO(s) + 0.018, X.lip + 0.03, sL - 0.012, 10).reverse(), co = sample(s => fNaO(s) - 0.016, X.lip + 0.03, sL - 0.012, 10);
  c.add(merge([revolve(a.concat(b), { crease: 50 }), revolve(ci.concat(co), { inv: true, crease: 50 })]), c.ms(0xcfd6dc, { metal: 0.95, rough: 0.22 }));
  /* Fass mit Hohlraum */
  const ib = sample(fByO, sL, X.fcA, 14), ob = sample(fNaO, sL, X.fcA, 14).reverse();
  const hi = sample(s => fByO(s) + 0.05, sL + 0.014, X.fcA - 0.02, 12), ho = sample(s => fNaO(s) - 0.016, sL + 0.014, X.fcA - 0.02, 12).reverse();
  c.add(merge([revolve(ib.concat(ob), {}), revolve(hi.concat(ho), { inv: true })]), c.ms(c.color, { metal: 0.15, rough: 0.42 }));
  c.add(revolve(shellPts(s => fByO(s) - 0.0025, sL + 0.03, X.fcA - 0.03, 0.006, 12), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 }));
})();

c = comp({
  id: 'fancowl', name: 'Fan cowl', cat: 'Nacelle', ata: '71-13', color: 0xc8cfd6, ex: [-1.8, 4.6, 0], anchor: [0.8, fNaO(0.8), 0], lift: 56,
  text: 'Two cowl doors enclose the fan case. They are hinged at the top, latched at the bottom and can be opened upwards for maintenance. Underneath, in the model, are the engine control unit and the oil tank. At its widest point the nacelle measures 4.67 m, about 90 cm wider than the fuselage of a Boeing 737.',
  facts: [['Abbreviation', 'Fan cowl doors'], ['Largest nacelle diameter', '4.67 m (184 in)'], ['For comparison', 'Boeing 737 fuselage: 3.76 m, GE90 nacelle: 4.22 m'], ['Access', 'Units on the fan case']]
});
m = c.ms(c.color, { metal: 0.15, rough: 0.42 });
c.add(revolve(shellPts(fNaO, X.fcA + 0.002, X.ogv1 - 0.002, -0.03, 22), {}), m);

/* hohle Trennwand im Nebenstromkanal (Bifurkation) bei einer Uhrposition. Grundriss: Nase bei s0, volle Halbbreite hw von n bis s1, Hinterkante bei s2.
   Unten und oben folgt sie den Kanalwänden rb(s) und rt(s) */
function bifurcation(hw, hour, o) {
  const t = 0.014;
  const outline = (w, s0, s2) => {
    const up = [];
    for (let i = 0; i <= 10; i++) { const a = PI / 2 * i / 10; up.push([o.n - (o.n - s0) * Math.cos(a), w * Math.pow(Math.sin(a), 0.75)]); }
    const nm = Math.max(2, Math.round((o.s1 - o.n) / 0.16)), nt = Math.max(2, Math.round((o.s2 - o.s1) / 0.14));
    for (let i = 1; i <= nm; i++) up.push([lerp(o.n, o.s1, i / nm), lerp(w, w * 0.8, i / nm)]);
    for (let i = 1; i <= nt; i++) up.push([lerp(o.s1, s2, i / nt), lerp(w * 0.8, 0, i / nt)]);
    return up.concat(up.slice(1, -1).reverse().map(p => [p[0], -p[1]]));          // Umlauf: Nase, +z-Seite, Hinterkante, -z-Seite
  };
  const A = outline(hw, o.s0, o.s2), B = outline(hw - t, o.s0 + t, o.s2 - 3 * t), N = A.length, pos = [], idx = [];
  const add = (L, top) => L.map(p => { pos.push(p[0], top ? o.rt(p[0]) : o.rb(p[0]), p[1]); return pos.length / 3 - 1; });
  const Ab = add(A, 0), At = add(A, 1), Bb = add(B, 0), Bt = add(B, 1);                // Wände
  const cAt = add(A, 1), cBt = add(B, 1), cAb = add(A, 0), cBb = add(B, 0);            // eigene Punkte für die Ränder oben und unten
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    idx.push(Ab[i], Ab[j], At[j], Ab[i], At[j], At[i]);
    idx.push(Bb[i], Bt[j], Bb[j], Bb[i], Bt[i], Bt[j]);
    idx.push(cAt[i], cAt[j], cBt[j], cAt[i], cBt[j], cBt[i]);
    idx.push(cAb[i], cBb[j], cAb[j], cAb[i], cBb[i], cBb[j]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.rotateX(-hour * H2R);
  return g;
}
/* gewölbte Klappe entlang r(s) von s0 bis s1: Dicke t nach innen, halbe Winkelbreite hw(u) mit u = 0 (vorn) bis 1 (hinten) */
function panelGeo(fn, s0, s1, t, hw, ns, na) {
  const pos = [], idx = [];
  const grid = dr => { const G = []; for (let i = 0; i <= ns; i++) { const u = i / ns, s = s0 + (s1 - s0) * u, h = hw(u), r = fn(s) + dr, row = []; for (let j = 0; j <= na; j++) { const a = -h + 2 * h * j / na; pos.push(s, r * Math.cos(a), -r * Math.sin(a)); row.push(pos.length / 3 - 1); } G.push(row); } return G; };
  const quad = (a, b, c2, d) => { idx.push(a, b, c2, a, c2, d); };
  const A = grid(0), B = grid(-t);
  for (let i = 0; i < ns; i++) for (let j = 0; j < na; j++) { quad(A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1]); quad(B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j]); }
  for (let j = 0; j < na; j++) { quad(A[0][j], A[0][j + 1], B[0][j + 1], B[0][j]); quad(A[ns][j + 1], A[ns][j], B[ns][j], B[ns][j + 1]); }
  for (let i = 0; i < ns; i++) { quad(A[i][0], B[i][0], B[i + 1][0], A[i + 1][0]); quad(A[i][na], A[i + 1][na], B[i + 1][na], B[i][na]); }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g;
}

/* ---------- Schubumkehrer ---------- */
const TR = { doors: [], links: [], rods: [], sleeve: null, D: 0.95, sH: 1.95, a: 0.42, len: 0.52, F: [2.517, 0], L: 0, rH: 0, phMax: 1.3, sRod: 2.40, cas: [1.955, 2.885] };
const BIF = { s0: 1.80, s1: 3.6, s2: 4.06, rb: s => fByI(s) - 0.008, rt: s => fByO(s) + 0.008 };
c = comp({
  id: 'reverser', name: 'Thrust reverser', cat: 'Nacelle', ata: '78-30', color: 0xc2cad2, ex: [-0.5, 4.6, 0], anchor: [2.9, fNaO(2.9), 0], lift: 34,
  text: 'The rear nacelle consists of two halves that open like doors. They form the outer wall of the bypass duct and the bypass nozzle. On landing the translating sleeve moves aft and uncovers the cascades. At the same time blocker doors swing into the duct and turn the cold fan stream outwards and forwards; in the model drag links pull them. Only the bypass flow is reversed; the core jet stays as it is. The thrust reverser is built in Middle River near Baltimore, and Woodward supplies the actuation. The nozzle edge is smooth: the chevron edge planned at first was dropped.',
  facts: [['Type', 'Cascade thrust reverser with translating sleeve'], ['Manufacturer', 'Middle River Aerostructure Systems'], ['Actuation', 'Woodward'], ['Acts on', 'the bypass flow only'], ['Nozzle edge', 'smooth, no chevrons'], ['Number of doors and actuators', 'assumed in the model']],
  parts: ['Translating sleeve', 'Cascades', 'Blocker doors', 'Drag links', 'Actuators', 'Lower bifurcation']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), mK = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 }), mD = c.ms(0x7f8b95, { metal: 0.4, rough: 0.55 });
  const mRod = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  /* fester Vorderrahmen (Torque Box) */
  const s0 = X.ogv1, sT = 1.87;
  c.add(revolve([[s0, fByO(s0)], [sT, fByO(sT)], [sT, fByO(sT) + 0.03], [s0 + 0.04, fByO(s0) + 0.03], [s0 + 0.04, fNaO(sT) - 0.05], [sT, fNaO(sT) - 0.05], [sT, fNaO(sT) - 0.012], [s0, fNaO(s0) - 0.012]], {}), mK);
  c.add(revolve(shellPts(fNaO, s0, sT, -0.012, 3), {}), mS);
  /* Kaskadengitter */
  const cas = [], r0 = 1.815, r1 = 1.885;
  for (let i = 0; i < 15; i++) { const s = TR.cas[0] + i * 0.062; cas.push(revolve([[s, r0], [s + 0.008, r0], [s - 0.022, r1], [s - 0.03, r1]], { seg: 72 })); }
  cas.push(revolve([[TR.cas[1] - 0.025, r0 - 0.01], [TR.cas[1], r0 - 0.01], [TR.cas[1], r1 + 0.01], [TR.cas[1] - 0.025, r1 + 0.01]], { seg: 72 }));
  c.add(merge(cas), mK);
  ring(c.stat, boxAt(0.97, 0.078, 0.02, 2.385, (r0 + r1) / 2, 0), mK, 24, 0.5);
  /* Schiebehülse */
  const sl = new T.Group(); c.stat.add(sl); TR.sleeve = sl;
  const sA = 1.885, sB = 1.91, sE = X.fnz;
  const O = sample(fNaO, sA, sE, 30), I = sample(fByO, sB, sE, 24).reverse();
  const c1 = sample(s => fByO(s) + 0.02, sB, 2.95, 12), c2 = sample(s => fNaO(s) - 0.022, sA, 2.95, 14).reverse();
  const q1 = sample(s => fByO(s) + 0.02, 3.0, 3.96, 10), q2 = sample(s => fNaO(s) - 0.02, 3.0, 3.96, 10).reverse();
  sl.add(new T.Mesh(merge([revolve(O.concat(I, c1, c2), {}), revolve(q1.concat(q2), { inv: true })]), mS));
  sl.add(new T.Mesh(revolve(shellPts(s => fByO(s) - 0.0025, 2.55, 4.0, 0.006, 12), {}), c.ms(0x74808a, { metal: 0.2, rough: 0.8 })));
  /* Sperrklappen mit Lenkern: nach hinten schmaler, damit sie sich ausgeschwenkt nicht berühren */
  TR.rH = fByO(TR.sH) - 0.008;
  const A0 = [TR.sH + TR.a, TR.rH]; TR.F[1] = fByI(TR.F[0]); TR.L = Math.hypot(A0[0] - TR.F[0], A0[1] - TR.F[1]);
  const dg = panelGeo(s => fByO(s) - 0.002, TR.sH, TR.sH + TR.len, 0.016, u => lerp(12.6, 9.2, u) * PI / 180, 6, 8); dg.translate(-TR.sH, -TR.rH, 0);
  const lg = new T.CylinderGeometry(0.013, 0.013, 1, 8); lg.translate(0, 0.5, 0);
  for (let k = 0; k < 12; k++) {
    const th = (k < 6 ? 1 : -1) * (20 + 28.4 * (k % 6)) * PI / 180, grp = new T.Group(); grp.rotation.x = -th; c.stat.add(grp);
    const piv = new T.Group(); piv.position.set(TR.sH, TR.rH, 0); grp.add(piv); piv.add(new T.Mesh(dg, mD));
    const lk = new T.Mesh(lg, mRod); grp.add(lk);
    TR.doors.push(piv); TR.links.push(lk);
  }
  /* Stellzylinder: Gehäuse fest, Kolbenstange fährt mit der Hülse */
  const body = [], rg = new T.CylinderGeometry(0.018, 0.018, 1, 8); rg.rotateZ(-PI / 2); rg.translate(0.5, 0, 0);
  [1, 3, 5, 7, 9, 11].forEach(h => {
    body.push(cylAt(0.036, 0.6, TR.sRod - 0.3, 2.0, h));
    const rod = new T.Mesh(rg, mRod), gq = new T.Group(); gq.rotation.x = -h * H2R; rod.position.set(TR.sRod, 2.0, 0); gq.add(rod); c.stat.add(gq); TR.rods.push(rod);
  });
  c.add(merge(body), mK);
  /* untere Trennwand (Bifurkation) */
  c.add(bifurcation(0.09, 6, Object.assign({ n: 2.5 }, BIF)), c.ms(0xb4bdc5, { metal: 0.3, rough: 0.5 }));
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const d = TR.D * k; TR.sleeve.position.x = d;
  /* Klappenwinkel aus der Lenkerlänge (Bisektion) */
  let lo = 0, hi = TR.phMax;
  const err = ph => Math.hypot(TR.sH + d + TR.a * Math.cos(ph) - TR.F[0], TR.rH - TR.a * Math.sin(ph) - TR.F[1]) - TR.L;
  if (d < 1e-4) hi = 0; else for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (err(mid) > 0) lo = mid; else hi = mid; }
  const ph = hi, ax = TR.sH + d + TR.a * Math.cos(ph), ay = TR.rH - TR.a * Math.sin(ph);
  TR.doors.forEach(p => { p.position.x = TR.sH + d; p.rotation.z = -ph; });
  TR.links.forEach(l => { l.position.set(TR.F[0], TR.F[1], 0); l.scale.y = Math.hypot(ax - TR.F[0], ay - TR.F[1]); l.rotation.z = Math.atan2(ay - TR.F[1], ax - TR.F[0]) - PI / 2; });
  TR.rods.forEach(r => { r.scale.x = 0.06 + d; });
}

c = comp({
  id: 'corecowl', name: 'Core cowl', cat: 'Nacelle', ata: '78-30 / 71-13', color: 0xb6c0c9, ex: [3.1, 4.6, 0], anchor: [4.6, 1.14, 0], lift: 84,
  text: 'The core cowl wraps the core engine and forms the inner wall of the bypass duct. It belongs to the two opening halves of the rear nacelle. The space between it and the cases is the core zone. In the model the accessory gearbox with its units, pipes, valves and the ignition system are there. About ten of every eleven parts of the air flow past it on the outside, through the bypass duct.',
  facts: [['Abbreviation', 'Core cowl'], ['Share of air outside', 'about 10 of 11 parts'], ['Underneath', 'Core zone with accessories and pipes'], ['Position of the units', 'assumed in the model']]
});
c.add(revolve(shellPts(fByI, X.ogv1, X.trf1 + 0.015, -0.02, 50), {}), c.ms(c.color, { metal: 0.3, rough: 0.45 }));

setReverser(0);
