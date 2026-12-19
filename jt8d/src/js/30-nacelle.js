/* ====================== GONDEL (Boeing 737-200, linkes Triebwerk) ====================== */
/* Aussenkontur als Radius um eine nach unten versetzte Mitte: Unter dem Triebwerk liegen Getriebe und Anbaugeräte, die Gondel ist deshalb unten tiefer als oben */
const NAO = [[-1.02, 0.545], [-1.014, 0.570], [-0.985, 0.598], [-0.92, 0.628], [-0.80, 0.658], [-0.55, 0.695], [-0.25, 0.722], [0.1, 0.734], [0.6, 0.737], [1.5, 0.737], [2.4, 0.737],
  [3.0, 0.722], [3.5, 0.685], [3.9, 0.640], [4.2, 0.600], [4.45, 0.565], [4.7, 0.528], [4.95, 0.482], [5.2, 0.430], [5.32, 0.402]];
const fNaO = curveFn(NAO);
const naOff = s => -0.125 * sstep(-0.98, -0.25, s) * (1 - sstep(3.3, 4.35, s));
/* Abstand der Aussenhaut von der Triebwerksachse bei Uhrposition h, d = Tiefe unter der Haut */
function naR(s, h, d) { const o = naOff(s), R = fNaO(s) - (d || 0), ca = Math.cos(h * H2R); return o * ca + Math.sqrt(Math.max(0, o * o * ca * ca + R * R - o * o)); }
/* Rotationskörper der Gondel nach unten schieben: Anteil w(s, r) zwischen 0 (Triebwerksseite) und 1 (Aussenhaut), Normalen werden nachgeführt */
function nacShift(g, wfn) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = wfn ? wfn(x, Math.hypot(y, z)) : 1;
    if (w <= 0) continue;
    p.setY(i, y + naOff(x) * w);
    const d = (naOff(x + 0.01) - naOff(x - 0.01)) / 0.02 * w, nx = n.getX(i) - d * n.getY(i), ny = n.getY(i), nz = n.getZ(i), l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(i, nx / l, ny / l, nz / l);
  }
  return g;
}

c = comp({
  id: 'inlet', name: 'Air intake', ata: '71-60', color: 0xcfd5da, anchor: [-0.55, naR(-0.55, 0), 0], lift: 34,
  text: 'The intake leads the air evenly and with little loss to the inlet case. Its thick, rounded lip keeps the flow attached in crosswind and on the ground. In icing conditions hot air from the 13th compressor stage flows through its own valve into the cavity behind the lip. On the Boeing 737-200 the nacelle sits directly under the wing without a pylon. It is deeper at the bottom than at the top, because the accessory gearbox with its units is there.',
  facts: [['Abbreviation', 'Nose cowl'], ['Lip anti-ice', '13th-stage air, own valve'], ['Installation', 'Boeing 737-200, directly under the wing'], ['Shape', 'deeper at the bottom than at the top'], ['In the model', 'contour approximated from photos']],
  parts: ['Intake lip', 'Cavity for the anti-ice air', 'Intake duct', 'Outer skin']
});
(function () {
  const sL = -0.86, sq = (fn, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const s = a + (b - a) * Math.pow(i / n, 2); o.push([s, fn(s)]); } return o; };
  const wI = (x, r) => { const ri = fInl(x), ro = fNaO(x); return sstep(ri + 0.004, Math.max(ri + 0.03, ro - 0.045), r); };
  /* Lippe mit Hohlraum */
  const a = sq(fInl, S_LIP, sL, 18).reverse(), b = sq(fNaO, S_LIP, sL, 18).slice(1);
  const ci = sample(s => fInl(s) + 0.010, -0.992, sL - 0.008, 10).reverse(), co = sample(s => fNaO(s) - 0.010, -0.992, sL - 0.008, 10);
  c.add(nacShift(merge([revolve(a.concat(b), { seg: 120, crease: 50 }), revolve(ci.concat(co), { seg: 120, inv: true, crease: 50 })]), wI), c.ms(0xd9dee3, { metal: 0.95, rough: 0.2 }));
  /* Einlaufkanal und Aussenhaut mit Hohlraum */
  const ib = sample(fInl, sL, -0.004, 16), ob = sample(fNaO, sL, -0.004, 16).reverse();
  const hi = sample(s => fInl(s) + 0.03, sL + 0.008, -0.016, 12), ho = sample(s => fNaO(s) - 0.01, sL + 0.008, -0.016, 12).reverse();
  c.add(nacShift(merge([revolve(ib.concat(ob), { seg: 120 }), revolve(hi.concat(ho), { seg: 120, inv: true })]), wI), c.ms(c.color, { metal: 0.6, rough: 0.36 }));
})();

c = comp({
  id: 'cowl', name: 'Engine cowling', ata: '71-10', color: 0xc9d0d6, anchor: [1.5, naR(1.5, 0), 0], lift: 50,
  text: 'The cowling encloses the engine from the inlet case to behind the rear flange. It consists of two fixed upper parts and two lower doors that open for maintenance. Underneath, on the outside of the bypass duct, are all pipes, valves and accessories. Because on the JT8D the bypass duct belongs to the engine itself, the cowling is just a shell: it forms the outer contour and closes off the space that fire detection and extinguishing watch over.',
  facts: [['Abbreviation', 'Engine cowling'], ['Design', '2 fixed upper parts, 2 lower maintenance doors'], ['Underneath', 'gearbox, accessories, pipes, valves'], ['In the model', 'contour and joints approximated']],
  parts: ['Fixed upper parts', 'Lower maintenance doors', 'Latches on the underside']
});
m = c.ms(c.color, { metal: 0.6, rough: 0.36 });
c.add(nacShift(revolve(shellPts(fNaO, -0.002, 3.0, -0.018, 44), { seg: 120 })), m);
(function () {
  const seam = h => nacShift(revolve(shellPts(s => fNaO(s) - 0.0185, 0.03, 2.97, 0.020, 30), { a0: h * H2R - 0.004, a1: h * H2R + 0.004, seg: 1 }));
  c.add(merge([seam(3), seam(9), seam(6)]), c.ms(0x4a545d, { metal: 0.3, rough: 0.6 }));
})();

c = comp({
  id: 'tailpipe', name: 'Tailpipe with nozzle', ata: '78-10', color: 0xa39c92, anchor: [3.7, fTpI(3.7) + 0.005, 0], lift: 60,
  text: 'The tailpipe begins at the rear flange of the engine. In it the hot core jet and the cold bypass flow meet and leave the engine through a common, fixed nozzle. When the Boeing 737-200 received the target thrust reverser in 1969, the tailpipe was lengthened by 48 inches (1.22 m). Since then the two reverser doors sit at the end of the pipe. The rear nacelle fairing covers the pipe up to the doors.',
  facts: [['Abbreviation', 'Tailpipe, exhaust nozzle'], ['Nozzle', 'fixed, common for core and bypass flow'], ['Extension 1969', '48 in (1.22 m), with the target reverser'], ['Thrust indication', 'pressure ratio Pt7 / Pt2 (EPR)'], ['In the model', 'length and contour approximated']],
  parts: ['Tailpipe', 'Nozzle', 'Rear nacelle fairing', 'Frames']
});
(function () {
  const mP = c.ms(c.color, { metal: 0.8, rough: 0.38 }), mF = c.ms(0xc9d0d6, { metal: 0.6, rough: 0.36 });
  c.add(revolve(casePts(fTpI, 2.826, S_NOZ, 0.005, [[2.834, 0.026, 0.016], [3.42, 0.010, 0.012], [3.98, 0.010, 0.012], [4.41, 0.010, 0.012], [4.985, 0.005, 0.03]], 44), { seg: 120 }), mP);
  c.add(nacShift(revolve(shellPts(fNaO, 3.004, 4.43, -0.016, 26), { seg: 120 })), mF);
  const fr = [3.42, 3.98, 4.41].map(s => revolve([[s - 0.005, fTpI(s) + 0.004], [s + 0.005, fTpI(s) + 0.004], [s + 0.005, fNaO(s) - 0.015], [s - 0.005, fNaO(s) - 0.015]], { seg: 96 }));
  c.add(nacShift(merge(fr), (x, r) => clamp((r - fTpI(x) - 0.004) / (fNaO(x) - 0.019 - fTpI(x)), 0, 1)), c.ms(0x8d969e, { metal: 0.6, rough: 0.5 }));
})();

/* ---------- Zielschubumkehrer: zwei Klappen am Viergelenk ----------
   Klappen-Lokalsystem: x = s, y = zur Klappenmitte, Drehung um z. Die Endlage ist eine Drehung um -th um den Pol (Px, Py);
   jeder feste Lenkerpunkt Q liegt auf der Geraden durch den Pol, die den Winkel zum Klappenpunkt B halbiert. */
const TR = (function () {
  const th = 60 * PI / 180, s0 = S_NOZ, sD = 5.48;
  const Py = -(sD - s0) / (Math.sin(th) + Math.tan(th / 2) * (1 - Math.cos(th))), Px = s0 - Py * Math.tan(th / 2);
  const piv = (B, qy) => { const al = Math.atan2(B[1] - Py, B[0] - Px) - th / 2, t = (qy - Py) / Math.sin(al); return [Px + t * Math.cos(al), qy]; };
  const rot = p => { const x = p[0] - Px, y = p[1] - Py, cs = Math.cos(th), sn = -Math.sin(th); return [Px + x * cs - y * sn, Py + x * sn + y * cs]; };
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), crs = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  const B1 = [4.56, 0.04], B2 = [4.90, 0.04], Q1 = piv(B1, 0.03), Q2 = piv(B2, 0.03), E = rot(B1);
  const a0 = Math.atan2(B1[1] - Q1[1], B1[0] - Q1[0]); let a1 = Math.atan2(E[1] - Q1[1], E[0] - Q1[0]); while (a1 > a0) a1 -= TAU;
  return {
    th, s0, sF: 4.45, yr: 0.06, zL: 0.45, B1, B2, Q1, Q2, L1: d(B1, Q1), L2: d(B2, Q2), LC: d(B1, B2), a0, a1, crs, sgn: Math.sign(crs(B1, B2, Q2)),
    dp: 0.16, Lp: 0.20, xr: 4.62, doors: [], l1: [], l2: [], push: [], heads: [], rods: []
  };
})();
function trPose(k) {
  const a = lerp(TR.a0, TR.a1, k), b1 = [TR.Q1[0] + TR.L1 * Math.cos(a), TR.Q1[1] + TR.L1 * Math.sin(a)];
  const dx = TR.Q2[0] - b1[0], dy = TR.Q2[1] - b1[1], d = Math.hypot(dx, dy);
  const aa = (TR.LC * TR.LC - TR.L2 * TR.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TR.LC * TR.LC - aa * aa));
  const mx = b1[0] + aa * dx / d, my = b1[1] + aa * dy / d;
  let b2 = [mx + h * dy / d, my - h * dx / d];
  if (Math.sign(TR.crs(b1, b2, TR.Q2)) !== TR.sgn) b2 = [mx - h * dy / d, my + h * dx / d];      // immer derselbe Ast des Viergelenks
  return { a, b1, b2, del: Math.atan2(b2[1] - b1[1], b2[0] - b1[0]) - Math.atan2(TR.B2[1] - TR.B1[1], TR.B2[0] - TR.B1[0]) };
}
c = comp({
  id: 'reverser', name: 'Thrust reverser', ata: '78-30', color: 0xaab3ba, anchor: [4.85, fNaO(4.85), 1.167], lift: 44,
  text: 'In flight two doors form the tail of the nacelle. After touchdown they swing aft, guided by links, meet behind the nozzle and throw the whole exhaust jet forwards at an angle, the hot core jet as well as the bypass flow. The doors are turned 35° from the vertical: the upper one deflects the jet upwards and inboard, the lower one downwards and outboard. They are moved hydraulically. This target type replaced the original reversers with internal doors in 1969, which had worked poorly on the 737. At a pressure ratio of 1.5 it is about twice as effective.',
  facts: [['Type', 'Target thrust reverser, 2 doors'], ['Introduced', '1969, with the lengthened tailpipe'], ['Door position', 'turned 35° from the vertical'], ['Guidance', 'four-bar linkage with links on both side beams'], ['Actuation', 'hydraulic, with locks'], ['Acts on', 'core jet and bypass flow'], ['In the model', 'links, actuators and swing angle approximated']],
  parts: ['Upper reverser door', 'Lower reverser door', 'Side beams with fairing', 'Drag links', 'Hydraulic actuators']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.75, rough: 0.4 }), mK = c.ms(0x7f8b95, { metal: 0.6, rough: 0.5 }), mL = c.ms(0xd7dde2, { metal: 0.9, rough: 0.25 });
  const mF = c.ms(0xc9d0d6, { metal: 0.6, rough: 0.36 }), mA = c.ms(0x9aa6b1, { metal: 0.7, rough: 0.4 });
  const RG = new T.Group(); RG.rotation.x = -35 * PI / 180; c.stat.add(RG);
  /* Klappe: Stück der Gondelhaut. Die Hinterkante liegt in der Ebene s = s0 + y / tan(th), die ausgefahren zur Trennebene der beiden Klappen wird */
  const tD = s => lerp(0.030, 0.014, sstep(TR.sF, 5.25, s)), rS = (s, sd) => fNaO(s) - (sd ? tD(s) : 0);
  const doorGeo = panelGeo(44, 16, (u, v, sd) => {
    const f = 2 * u - 1;
    let sT = 5.1; for (let i = 0; i < 12; i++) { const r = rS(sT, sd); sT = TR.s0 + r * Math.cos(f * Math.acos(TR.yr / r)) / Math.tan(TR.th); }
    const s = lerp(TR.sF, sT, v), r = rS(s, sd), a = f * Math.acos(TR.yr / r);
    return new T.Vector3(s - TR.B1[0], r * Math.cos(a) - TR.B1[1], -r * Math.sin(a));
  });
  const lug = (B, sg) => { const zi = Math.sqrt(Math.pow(rS(B[0], 1), 2) - 0.0049) + 0.01, z0 = TR.zL + 0.008; return new T.BoxGeometry(0.05, 0.066, zi - z0).translate(B[0] - TR.B1[0], 0.052 - TR.B1[1], sg * (zi + z0) / 2); };
  const lugs = merge([lug(TR.B1, 1), lug(TR.B1, -1), lug(TR.B2, 1), lug(TR.B2, -1)]);
  const eye = (x, rad, len) => { const g2 = new T.CylinderGeometry(rad, rad, len, 14); g2.rotateX(PI / 2); g2.translate(x, 0, 0); return g2; };
  const bar = (L, h, t, extra) => merge([new T.BoxGeometry(L, h, t).translate(L / 2, 0, 0), eye(0, h * 0.72, t * 1.3), eye(L, h * 0.72, t * 1.3)].concat(extra || []));
  const g1 = bar(TR.L1, 0.024, 0.011, [eye(TR.dp, 0.008, 0.05)]), g2 = bar(TR.L2, 0.024, 0.011), gp = bar(TR.Lp, 0.014, 0.007);
  function half(parent) {
    const piv = new T.Group(); parent.add(piv); TR.doors.push(piv);
    piv.add(new T.Mesh(doorGeo, mD)); piv.add(new T.Mesh(lugs, mK));
    [1, -1].forEach(sg => {
      const a = new T.Mesh(g1, mL); a.position.set(TR.Q1[0], TR.Q1[1], sg * TR.zL); parent.add(a); TR.l1.push(a);
      const b = new T.Mesh(g2, mL); b.position.set(TR.Q2[0], TR.Q2[1], sg * TR.zL); parent.add(b); TR.l2.push(b);
      const p = new T.Mesh(gp, mL); p.position.set(0, 0, sg * (TR.zL + 0.016)); parent.add(p); TR.push.push(p);
    });
  }
  half(RG);
  const LO = new T.Group(); LO.rotation.x = PI; RG.add(LO); half(LO);
  /* Seitenträger: Schiene am Schubrohr, Verkleidung mit spitzem Ende, Lagerböcke der Lenker, Hydraulikzylinder mit Kreuzkopf (Rahmen: x = s, y = seitlich nach aussen, z = Höhe) */
  const zi = s => fTpI(Math.min(s, S_NOZ)) + 0.006;
  const hb = s => s <= 5.0 ? 0.058 : 0.058 * Math.pow(Math.max(0, 1 - Math.pow((s - 5.0) / 0.5, 2)), 0.8);
  const zo = curveFn([[4.40, fNaO(4.40)], [4.6, fNaO(4.6)], [4.85, 0.522], [5.1, 0.497], [5.3, 0.468], [5.5, 0.430]]);
  const S = []; for (let i = 0; i <= 44; i++) S.push(4.40 + 1.10 * i / 44);
  const rail = loftGeo(S.map(s => ({ s, y0: zi(s), y1: lerp(zi(s) + 0.02, zo(s) - 0.007, sstep(5.2, 5.3, s)), w: Math.max(0.004, Math.min(0.045, hb(s))) })), 16);
  const skin = loftGeo(S.map(s => ({ s, y0: zo(s) - 0.007, y1: zo(s), w: Math.max(0.004, hb(s)) })), 16);
  const boss = [];
  [TR.Q1, TR.Q2].forEach(Q => [1, -1].forEach(sg => { const y0 = zi(Q[0]), y1 = TR.zL + 0.012; boss.push(new T.CylinderGeometry(0.014, 0.014, y1 - y0, 12).translate(Q[0], (y0 + y1) / 2, sg * Q[1])); }));
  const cyl = new T.CylinderGeometry(0.022, 0.022, 0.34, 16); cyl.rotateZ(-PI / 2); cyl.translate(4.45, 0.49, 0);
  const cylEnd = new T.BoxGeometry(0.04, 0.07, 0.04).translate(4.275, 0.475, 0);
  const rodG = new T.CylinderGeometry(0.009, 0.009, 1, 10); rodG.rotateZ(-PI / 2); rodG.translate(0.5, 0, 0);
  const headG = new T.BoxGeometry(0.05, 0.062, 0.03);
  const fixK = merge([rail].concat(boss)), fixA = merge([cyl, cylEnd]);
  [-1, 1].forEach(sg => {
    const SG = new T.Group(); SG.rotation.x = sg * PI / 2; RG.add(SG);
    SG.add(new T.Mesh(fixK, mK)); SG.add(new T.Mesh(skin, mF)); SG.add(new T.Mesh(fixA, mA));
    const rod = new T.Mesh(rodG, mL); rod.position.set(TR.xr, 0.49, 0); SG.add(rod); TR.rods.push(rod);
    const hd = new T.Mesh(headG, mA); hd.position.set(TR.xr, 0.471, 0); SG.add(hd); TR.heads.push(hd);
  });
})();
/* Stellung des Schubumkehrers: k = 0 (verstaut) .. 1 (ausgefahren) */
function setReverser(k) {
  const P = trPose(clamp(k, 0, 1)), a2 = Math.atan2(P.b2[1] - TR.Q2[1], P.b2[0] - TR.Q2[0]);
  TR.doors.forEach(d => { d.position.set(P.b1[0], P.b1[1], 0); d.rotation.z = P.del; });
  TR.l1.forEach(l => { l.rotation.z = P.a; }); TR.l2.forEach(l => { l.rotation.z = a2; });
  /* Kreuzkopf auf der Mittellinie, Schubstange zum Zapfen auf dem vorderen Lenker */
  const px = TR.Q1[0] + TR.dp * Math.cos(P.a), py = TR.Q1[1] + TR.dp * Math.sin(P.a), xc = px - Math.sqrt(Math.max(0, TR.Lp * TR.Lp - py * py));
  TR.heads.forEach(h => { h.position.x = xc; }); TR.rods.forEach(r => { r.scale.x = Math.max(0.02, xc - TR.xr); });
  TR.push.forEach(p => { p.position.x = xc; p.rotation.z = Math.atan2(py, px - xc); });
}
setReverser(0);
