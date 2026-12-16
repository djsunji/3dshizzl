/* ====================== PROPELLER ====================== */
let c, m, m2, m3, g;
const SPIN = [];                                   // {g, spool}
const PROP = { R: 2.0575, piv: [] };               // piv: Drehpunkte der Blattverstellung (Drehung um die Blattachse)
const C_CARBON = lin(0x20262c), C_NICKEL = lin(0xc2c9cf), C_BOOT = lin(0x07090b), C_TIPW = lin(0xe8ecef);
const fSpn = curveFn([[-0.66, 0], [-0.645, 0.03], [-0.60, 0.085], [-0.5, 0.17], [-0.35, 0.265], [-0.2, 0.34], [-0.05, 0.395], [0.1, 0.425], [0.27, 0.43]]);
/* Zylinder, Quader und Drehteil längs der Achse an beliebiger Stelle (s, y, z) */
function cylS(rad, len, s, y, z, seg, r2) { const q = new T.CylinderGeometry(r2 == null ? rad : r2, rad, len, seg || 16); q.rotateZ(-PI / 2); q.translate(s, y, z); return q; }
function boxS(w, h, d, s, y, z) { const q = new T.BoxGeometry(w, h, d); q.translate(s, y, z); return q; }
function latheS(prof, s, y, z, seg) { const q = revolve([[prof[0][0], 0]].concat(prof, [[prof[prof.length - 1][0], 0]]), { seg: seg || 20, crease: 35 }); q.translate(s, y, z); return q; }
const hrOf = (y, z) => [Math.hypot(y, z), Math.atan2(-z, y) / H2R];     // (y, z) -> Radius und Uhrposition

c = comp({
  id: 'spinner', name: 'Spinner', ata: '61-10', color: 0xd5dbe0, spool: 4, axis: [HP, 0], anchor: [-0.36, HP + 0.262, 0], lift: 30,
  text: 'The spinner covers the propeller hub with the pitch change mechanism. It guides the air smoothly past the blade roots to the air intake, which lies directly below it. The spinner turns with the propeller; a bulkhead closes it off towards the nacelle.',
  facts: [['Material', 'Aluminium, in some versions composite'], ['Turns with', 'Propeller, 100 % = 1,020 rpm'], ['Propeller with spinner', 'about 252 kg']]
});
(function () {
  const out = sample(fSpn, -0.66, 0.27, 40), inn = [];
  for (let i = out.length - 1; i >= 2; i--) inn.push([out[i][0], Math.max(0, out[i][1] - 0.006)]);
  inn.push([-0.652, 0]);
  c.add(revolve(out.concat(inn), { seg: 72, crease: 50 }), c.mr(c.color, { metal: 0.45, rough: 0.34, cut: 0x6c7781 }));
  c.add(revolve([[0.258, 0.125], [0.258, 0.424], [0.266, 0.424], [0.266, 0.125]], { seg: 72 }), c.mr(0x9aa6b1, { metal: 0.7, rough: 0.4 }));
})();

/* Propellerblatt: Blattachse = lokale Y-Achse, Vorderkante in Drehrichtung (-Z), Saugseite nach vorn (-X).
   Bei Drehwinkel 0 liegt die Sehne bei 0,7 R in der Drehebene; rotation.y des Drehpunkts = Blattwinkel */
function propBladeGeo() {
  const R = PROP.R, r0 = 0.33, nu = 12, M = 2 * nu, lam = 0.98, pos = [], col = [], idx = [];
  const fC = curveFn([[0, 0.13], [0.08, 0.175], [0.18, 0.25], [0.32, 0.32], [0.48, 0.36], [0.64, 0.355], [0.78, 0.315], [0.88, 0.26], [0.95, 0.19], [1, 0.075]]);
  const fT = curveFn([[0, 0.96], [0.06, 0.62], [0.13, 0.30], [0.22, 0.165], [0.36, 0.105], [0.55, 0.068], [0.78, 0.045], [1, 0.036]]);
  const fS = curveFn([[0, 0], [0.2, -0.006], [0.4, -0.018], [0.58, -0.014], [0.74, 0.012], [0.88, 0.058], [1, 0.125]]);
  let V = []; for (let j = 0; j <= 30; j++) V.push(1 - Math.pow(1 - j / 30, 1.5));
  V = V.concat([0.05, 0.051, 0.44, 0.441, 0.905, 0.906, 0.93, 0.931, 0.955, 0.956, 0.98, 0.981]).sort((a, b) => a - b).filter((v, i, a) => !i || v - a[i - 1] > 3e-4);
  const nv = V.length - 1;
  const xs = []; for (let k = 0; k <= nu; k++) xs.push(0.5 * (1 - Math.cos(PI * k / nu)));
  const loop = []; for (let k = nu; k >= 0; k--) loop.push([xs[k], 1]); for (let k = 1; k < nu; k++) loop.push([xs[k], -1]);
  const naca = (x, t) => t / 0.2 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  function pt(x, sd, v) {
    const cc = fC(v), t = fT(v), e = sstep(0.22, 0.7, t), yt = lerp(naca(x, t), t * Math.sqrt(Math.max(0, x * (1 - x))), e) + 0.0012 / cc;
    const cam = (1 - e) * 0.03 * sstep(0.1, 0.4, v), u = (x - 0.36) * cc + fS(v), w = (4 * cam * x * (1 - x) + sd * yt) * cc;
    const r = r0 + (R - r0) * v, ph = Math.atan(lam / Math.max(r / R, 0.22)) - Math.atan(lam / 0.7), cs = Math.cos(ph), sn = Math.sin(ph);
    return [-w * cs + u * sn, r, w * sn + u * cs];
  }
  const colOf = (x, v) => (v > 0.4405 && x < 0.085) ? C_NICKEL : (v > 0.0505 && v < 0.4405 && x < 0.15) ? C_BOOT : ((v > 0.9055 && v < 0.9305) || (v > 0.9555 && v < 0.9805)) ? C_TIPW : C_CARBON;
  const put = (x, sd, v) => { const q = pt(x, sd, v), k = colOf(x, v); pos.push(q[0], q[1], q[2]); col.push(k.r, k.g, k.b); };
  for (let j = 0; j <= nv; j++) for (let k = 0; k < M; k++) put(loop[k][0], loop[k][1], V[j]);
  for (let j = 0; j < nv; j++) for (let k = 0; k < M; k++) { const a = j * M + k, b = j * M + (k + 1) % M, d = b + M, e = a + M; idx.push(a, b, d, a, d, e); }
  [0, nv].forEach((j, end) => {
    const base = pos.length / 3; let cx = 0, cy = 0, cz = 0;
    for (let k = 0; k < M; k++) { put(loop[k][0], loop[k][1], V[j]); cx += pos[(base + k) * 3]; cy += pos[(base + k) * 3 + 1]; cz += pos[(base + k) * 3 + 2]; }
    pos.push(cx / M, cy / M, cz / M); col.push(C_CARBON.r, C_CARBON.g, C_CARBON.b);
    for (let k = 0; k < M; k++) { const a = base + k, b = base + (k + 1) % M; if (end) idx.push(base + M, a, b); else idx.push(base + M, b, a); }
  });
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  q.setIndex(idx); fixWinding(q); q.computeVertexNormals();
  q.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return q;
}
c = comp({
  id: 'blades', name: 'Propeller blades', ata: '61-10', color: 0x2c333a, spool: 4, axis: [HP, 0], nofit: true, anchor: [-0.03, HP + 0.62, 0], lift: 44,
  text: 'Six swept composite blades turn the shaft power into thrust. Dowty builds its composite blades around a foam-filled carbon-fibre spar. Over it lies a braided shell of carbon and glass fibre, impregnated by resin transfer moulding. On the outside a nickel strip protects the leading edge against erosion, and inside sits a rubber mat for electrical de-icing. The blades can turn about their long axis: from feather through the flight range into reverse. In flight the control uses this to hold the selected speed; on the ground the power lever sets the blade angle directly.',
  facts: [['Blades', '6, composite'], ['Diameter', '4.115 m'], ['Direction', 'clockwise, seen from behind'], ['100 % speed', '1,020 rpm, in cruise 850 rpm'], ['Feather', '84.45° (at 0.7 R)'], ['Flight idle stop', '16.0°'], ['Maximum reverse', '−19.3°'], ['Aerofoils', 'ARA-D-A, blade tip swept 18°'], ['Anti-ice', 'electric, timer-controlled']],
  parts: ['Carbon-fibre spar', 'Braided shell', 'Nickel-Vorderkante', 'De-icing mat', 'Blade root with metal sleeve', 'Lightning strip']
});
(function () {
  const geo = propBladeGeo(), mB = c.mr(0xffffff, { vc: true, metal: 0.3, rough: 0.4, cut: 0x4a535c }), mS = c.mr(0xb4bcc4, { metal: 0.85, rough: 0.3 });
  const cuff = new T.CylinderGeometry(0.07, 0.079, 0.13, 24); cuff.translate(0, 0.365, 0);
  for (let k = 0; k < 6; k++) {
    const arm = new T.Group(); arm.rotation.x = -k * TAU / 6; c.rot.add(arm);
    const piv = new T.Group(); arm.add(piv); PROP.piv.push(piv);
    c.add(geo, mB, piv); c.add(cuff, mS, piv);
  }
})();

c = comp({
  id: 'hub', name: 'Propeller hub with pitch change', ata: '61-10 / 61-20', color: 0x8d99a5, spool: 4, axis: [HP, 0], anchor: [0.0, HP + 0.2, 0], lift: 30,
  text: 'The one-piece hub holds the six blades in bearings in which they can turn about their long axis. Each blade can be changed on its own. Pitch is changed hydraulically: the propeller control unit (PCU) meters the oil pressure, and a piston in the hub turns all blades together. The beta tube connects hub and control unit through the hollow propeller shaft. Counterweights on the blade roots turn the blades towards coarse pitch if oil pressure fails, so the propeller cannot overspeed. The heating current for blade de-icing reaches the turning hub through a brush block. Actuator, links and counterweights are simplified in the model; their exact layout is assumed.',
  facts: [['Hub', 'one piece, blades changeable one by one'], ['Pitch change', 'hydraulic, with counterweights'], ['Counterweights', 'on each blade root, turn towards coarse pitch'], ['Flange to the propeller shaft', '15 studs, 3 dowels'], ['Feedback', 'beta tube through the propeller shaft']],
  parts: ['Hub body', 'Blade bearings', 'Pitch change actuator', 'Counterweights', 'Beta tube', 'Slip ring and brush block']
});
(function () {
  const mH = c.mr(c.color, { metal: 0.8, rough: 0.36 }), mC = c.mr(0xc9d0d6, { metal: 0.9, rough: 0.25 }), mW = c.mr(0x5f6a75, { metal: 0.8, rough: 0.4 });
  c.add(revolve([[-0.13, 0.05], [-0.13, 0.15], [-0.105, 0.20], [0.105, 0.20], [0.13, 0.15], [0.16, 0.118], [0.188, 0.118], [0.188, 0.05]], { seg: 48 }), mH);
  ring(c.rot, cylAt(0.09, 0.14, 0, 0.245, 0, { ax: 'r', seg: 24 }), mH, 6);
  c.add(revolve([[-0.41, 0], [-0.41, 0.055], [-0.392, 0.08], [-0.15, 0.08], [-0.13, 0.1], [-0.13, 0]], { seg: 32 }), mC);
  c.add(cylS(0.011, 0.56, 0.468, 0, 0, 10), mC);                                           // Beta-Rohr
  c.add(revolve([[0.166, 0.125], [0.166, 0.192], [0.176, 0.192], [0.176, 0.125]], { seg: 48 }), c.mr(0xc7813f, { metal: 0.9, rough: 0.3 }));   // Schleifring
  const cw = merge([boxS(0.11, 0.026, 0.03, -0.07, 0.322, 0), new T.CylinderGeometry(0.03, 0.03, 0.042, 14).translate(-0.125, 0.322, 0)]);
  for (let k = 0; k < 6; k++) {
    const arm = new T.Group(); arm.rotation.x = -k * TAU / 6; c.rot.add(arm);
    const piv = new T.Group(); arm.add(piv); PROP.piv.push(piv); c.add(cw, mW, piv);
  }
  /* Bürstenblock am Getriebegehäuse (steht) */
  const st = new T.Group(); st.position.set(0, HP, 0); c.stat.add(st);
  c.add(merge([boxAt(0.05, 0.05, 0.07, 0.212, 0.16, 1.5), boxAt(0.07, 0.014, 0.05, 0.245, 0.135, 1.5)]), c.ms(0x3b434c, { metal: 0.4, rough: 0.6 }), st);
})();

/* ====================== UNTERSETZUNGSGETRIEBE ====================== */
/* Umriss des Getriebegehäuses um die Propellerachse: Hüllkurve um Grossrad, Vorgelegeräder und Eingang, Kehlen ausgerundet */
const RGBO = (function () {
  const n = 120, C = [[HP, 0, 0.300], [GEAR.ly, GEAR.lz, 0.164], [GEAR.ly, -GEAR.lz, 0.164], [0, 0, 0.096]];
  let F = [];
  for (let k = 0; k < n; k++) {
    const th = k / n * TAU, dy = Math.cos(th), dz = Math.sin(th); let t = 0.62;
    for (; t > 0.05; t -= 0.001) { const y = HP + dy * t, z = dz * t; if (C.some(q => Math.hypot(y - q[0], z - q[1]) <= q[2])) break; }
    F.push(t);
  }
  for (let p = 0; p < 2; p++) F = F.map((_, k) => { let s = 0, w = 0; for (let d = -3; d <= 3; d++) { const q = 4 - Math.abs(d); s += F[(k + d + n) % n] * q; w += q; } return s / w; });
  return { n, F };
})();
/* Spant des Gehäuses bei s: Umriss (um off aufgeweitet), mit f zum Kreis rc um die Propellerachse überblendet */
function rgbLoop(s, f, rc, off) {
  const row = [];
  for (let k = 0; k < RGBO.n; k++) { const th = k / RGBO.n * TAU, r = lerp(RGBO.F[k] + (off || 0), rc || 0, f || 0); row.push(new T.Vector3(s, HP + r * Math.cos(th), r * Math.sin(th))); }
  return row;
}
c = comp({
  id: 'rgb', name: 'Reduction gearbox (housing)', ata: '72-10', color: 0x77838f, anchor: [0.52, HP + 0.298, 0], lift: 40,
  text: 'The reduction gearbox turns the fast rotation of the power turbine into the slow, powerful rotation of the propeller: about 17,500 revolutions per minute become 1,020. The propeller shaft lies above the engine axis, leaving room for the air intake below. The gearbox is a module of its own and carries aircraft accessories and propeller control units on its rear face. A magnetic chip detector collects metal particles from the oil; maintenance reads from it whether gears or bearings are wearing.',
  facts: [['Abbreviation', 'Reduction gearbox (RGB)'], ['Ratio', '17.16 : 1'], ['Output', '1,020 rpm at 100 %'], ['Torque at 100 %', '35,404 Nm'], ['Type', 'two-stage, offset axes, helical gears throughout'], ['Accessories at the rear', 'AC generator, hydraulic pump, PCU, overspeed governor']],
  parts: ['Front housing with propeller shaft bearing', 'Rear housing', 'Accessory pads', 'Magnetic chip detector']
});
(function () {
  const mR = c.ms(c.color, { metal: 0.55, rough: 0.5 });
  const L = [[0.215, 1, 0.080], [0.232, 1, 0.104], [0.262, 1, 0.124], [0.300, 0.55, 0.20], [0.335, 0.12, 0.24], [0.365, 0, 0], [0.47, 0, 0], [0.60, 0, 0], [0.705, 0, 0], [0.732, 0.05, 0.2], [0.743, 0.3, 0.15], [0.747, 0.65, 0.09], [0.747, 1, 0.05]];
  c.add(shellGeo(L.map(q => rgbLoop(q[0], q[1], q[2])), 0.009), mR);
  c.add(shellGeo([rgbLoop(0.462, 0, 0, 0.016), rgbLoop(0.476, 0, 0, 0.016)], 0.024), mR);          // Teilfuge mit Flansch
  /* Geräteflansche an der Rückwand und Eingangsstutzen zum Triebwerk */
  const pads = [[HP + 0.14, 0.17, 0.06], [HP + 0.14, -0.17, 0.06], [HP - 0.02, 0.215, 0.04], [HP - 0.02, -0.215, 0.04]].map(q => cylS(q[2], 0.022, 0.756, q[0], q[1], 20));
  pads.push(revolve([[0.74, 0.058], [0.74, 0.098], [0.80, 0.112], [0.862, 0.112], [0.862, 0.104], [0.80, 0.104], [0.752, 0.09], [0.752, 0.058]], { seg: 40 }));
  c.add(merge(pads), mR);
})();

c = comp({
  id: 'gears', name: 'Gears and propeller shaft', ata: '72-10', color: 0xcda349, anchor: [GEAR.s2, HP + GEAR.r4, 0], lift: 56, turn: 'turns with power turbine and propeller',
  text: 'The power of the power turbine enters the gearbox through the small input pinion on the engine axis. It drives two layshafts that share the load. Their pinions mesh together with the large output gear on the propeller shaft. Two stages in a row give the overall ratio of 17.16 : 1. All gears are helical, which runs smoother and quieter than spur gears. In the model all gears turn at the correct ratio to each other. Shaft layout and tooth counts are approximated.',
  facts: [['Stages', '2, with two layshafts (in the model)'], ['Teeth', 'helical throughout'], ['Ratio', '17.16 : 1 (model: 86/23 × 101/22 = 17.17)'], ['Propeller shaft', 'hollow, flange with 15 studs'], ['Direction', 'input and propeller the same way, layshafts the other way']],
  parts: ['Input pinion', '2 layshafts', 'Output gear', 'Propeller shaft', 'Rolling bearings']
});
(function () {
  const mG = c.mr(c.color, { metal: 0.9, rough: 0.3 }), mG2 = c.mr(0xb98f3c, { metal: 0.9, rough: 0.32 }), mSh = c.mr(0xaab4bd, { metal: 0.9, rough: 0.28 });
  const mIn = c.mr(0xd9b040, { metal: 0.9, rough: 0.28 }), mOut = c.ms(0xd9b040, { metal: 0.9, rough: 0.28 }), mB = c.mr(0xf6e7b4, { metal: 0.95, rough: 0.2 });
  const h1 = 0.30, h2 = 0.27, G = GEAR;
  const gI = c.spin(3), gA = c.spin(5, G.ly, G.lz), gB = c.spin(5, G.ly, -G.lz), gP = c.spin(4, HP, 0);
  const stat = (y, z) => { const q = new T.Group(); q.position.set(0, y, z); c.stat.add(q); return q; };
  const sA = stat(G.ly, G.lz), sB = stat(G.ly, -G.lz), sP = stat(HP, 0);
  const at = (geo, s) => { geo.translate(s, 0, 0); return geo; };
  /* Stufe 1: Eingangsritzel -> zwei Vorgelegeräder */
  const I = { y: 0, z: 0, n: G.z1, ph: 0 };
  c.add(at(gearGeo(G.z1, G.r1, 0.058, { helix: h1, phase: 0, bore: 0.014 }), G.s1), mG, gI);
  c.add(revolve([[0.585, 0.014], [0.585, 0.022], [0.70, 0.022], [0.70, 0.014]], { seg: 24 }), mSh, gI);
  [[gA, sA, G.lz], [gB, sB, -G.lz]].forEach(q => {
    const lay = { y: G.ly, z: q[2], n: G.z2 };
    c.add(at(gearGeo(G.z2, G.r2, 0.05, { helix: -h1, phase: meshPhase(I, lay), bore: 0.024, web: 0.012, hub: 0.04, hubW: 0.062 }), G.s1), mG2, q[0]);
    c.add(revolve([[0.345, 0.014], [0.345, 0.024], [0.70, 0.024], [0.70, 0.014]], { seg: 24 }), mSh, q[0]);
    bearing(c, q[0], 0.356, 0.024 + 0.009 * 1.75, 'R', 0.009, mIn, mOut, mB, q[1]);
    bearing(c, q[0], 0.692, 0.024 + 0.009 * 1.75, 'B', 0.009, mIn, mOut, mB, q[1]);
  });
  /* Stufe 2: Ritzel der Vorgelegewellen -> Abtriebsrad */
  const pA = { y: G.ly, z: G.lz, n: G.z3, ph: 0 }, bull = { y: HP, z: 0, n: G.z4 };
  bull.ph = meshPhase(pA, bull);
  c.add(at(gearGeo(G.z3, G.r3, 0.094, { helix: h2, phase: 0, bore: 0.024 }), G.s2), mG, gA);
  c.add(at(gearGeo(G.z3, G.r3, 0.094, { helix: h2, phase: meshPhase(bull, { y: G.ly, z: -G.lz, n: G.z3 }), bore: 0.024 }), G.s2), mG, gB);
  c.add(at(gearGeo(G.z4, G.r4, 0.086, { helix: -h2, phase: bull.ph, bore: 0.062, web: 0.016, hub: 0.092, hubW: 0.11 }), G.s2), mG2, gP);
  /* Propellerwelle mit Flansch und 15 Stehbolzen */
  c.add(revolve([[0.188, 0.045], [0.188, 0.118], [0.204, 0.118], [0.204, 0.078], [0.232, 0.062], [0.565, 0.062], [0.565, 0.045]], { seg: 48 }), mSh, gP);
  ring(gP, cylAt(0.006, 0.03, 0.192, 0.096, 0, { seg: 6 }), mB, 15);
  bearing(c, gP, 0.305, 0.062 + 0.012 * 1.75, 'R', 0.012, mIn, mOut, mB, sP);
  bearing(c, gP, 0.542, 0.062 + 0.012 * 1.75, 'B', 0.012, mIn, mOut, mB, sP);
  bearing(c, gI, 0.598, 0.022 + 0.008 * 1.75, 'R', 0.008, mIn, mOut, mB);
  bearing(c, gI, 0.688, 0.022 + 0.008 * 1.75, 'B', 0.008, mIn, mOut, mB);
})();

c = comp({
  id: 'tq', name: 'Drive shaft with torque measurement', ata: '72-10 / 77', color: 0x62c98f, spool: 3, anchor: [0.83, 0.024, 0], lift: 26,
  text: 'This shaft connects the power turbine shaft with the input pinion of the gearbox. All the power the propeller absorbs flows through it. The torque here is the most important power indication of a turboprop (TRQ in per cent). Together with propeller speed it gives the shaft power by which the control runs the engine. In the model the measurement is shown as a sleeve with two toothed wheels that twist against each other under load. This design is assumed.',
  facts: [['Connects', 'Power turbine with gearbox'], ['Speed at 100 %', 'about 17,500 rpm (calculated from the ratio)'], ['100 % torque at the propeller', '35,404 Nm'], ['Take-off limit', '37,529 Nm (106 %)'], ['Short-term (20 s)', '47,795 Nm'], ['Measurement in the model', 'twist of the shaft, design assumed']],
  parts: ['Drive shaft', 'Reference sleeve', 'Toothed wheels', 'Coupling to the turbine shaft']
});
(function () {
  const mT = c.mr(c.color, { metal: 0.85, rough: 0.3 }), mR = c.mr(0x3f9b6b, { metal: 0.85, rough: 0.32 });
  c.add(revolve([[0.70, 0.008], [0.70, 0.0145], [0.905, 0.0145], [0.912, 0.03], [0.945, 0.03], [0.945, 0.008]], { seg: 32 }), mT);
  c.add(revolve([[0.722, 0.019], [0.722, 0.0235], [0.905, 0.0235], [0.905, 0.019]], { seg: 32 }), mR);
  c.add(merge([at(0.709, 0.2), at(0.728, 0)]), mR);
  function at(s, ph) { const q = gearGeo(30, 0.041, 0.007, { phase: ph, bore: 0.0145 }); q.translate(s, 0, 0); return q; }
})();
