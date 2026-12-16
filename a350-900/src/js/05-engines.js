/* ====================== TRIEBWERKE ROLLS-ROYCE TRENT XWB ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 3,00 m (118 in), 22 Titan-Hohlschaufeln, Nebenstromverhältnis ca. 9,3:1.
   Gondel nach dem Airbus-Handbuch (Bild 2-12-0): 6,06 m von der Lippe bis zur Fandüse, grösster Durchmesser 3,94 m, Kerndüse bei 6,65 m,
   Konusspitze bei 8,1 m; Unterkante 1,94 m unter der Triebwerksachse. */
const EG = { fan: 1.60, Rf: 1.50 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.09], [1.855, 0.38], [1.92, 0.9], [1.962, 1.7], [1.972, 2.5], [1.958, 3.3], [1.918, 4.0], [1.862, 4.6]];
const NAC_SLV = [[1.852, 4.66], [1.78, 5.2], [1.665, 5.65], [1.52, 6.06]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.2, 0.84], [2.6, 0.94], [3.4, 1.01], [4.8, 1.04], [5.8, 0.98], [6.3, 0.88], [6.65, 0.74]]);
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'The Trent XWB nacelle is almost 4 m in diameter, nearly as much as the fuselage of an A320 (3.95 m). At the front the intake with its heated lip, then the fan cowls, which swing up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and exposes cascades, blocker doors close the bypass duct and turn the air forwards at an angle. Inside, the core cowl runs to the core nozzle, from which the central cone protrudes.',
  facts: [['Outer diameter', 'approx. 3.94 m'], ['Length', '6.06 m to the fan nozzle, 8.1 m to the tip of the cone'], ['Fan diameter', '3.00 m (118 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Axis', '10.50 m from the fuselage centre line, 21.97 m behind the nose']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.55, S = 1.70, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.48, 6.06], [1.55, 5.0], [1.54, 2.4], [1.51, 1.6], [1.53, 0.9], [1.58, 0.3], [1.64, 0.07], [1.70, 0.0]];
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fan cowl'); c.add(eTr(latheX([[1.64, 0.07], [1.70, 0.0], [1.78, 0.07], [1.83, 0.24]]), side), mLip, null, 'Intake lip (heated)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Intake duct');
    c.add(eTr(latheX([[1.54, 2.4], [1.56, 4.6]]), side), mIn, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Thrust reverser translating sleeve'); c.add(eTr(latheX([[1.48, 6.06], [1.55, 5.0], [1.58, 4.7], [1.80, 4.66]]), side), mIn, E.sleeve, 'Thrust reverser, inside');
    c.add(eTr(cyl(1.70, 1.70, 0.62, 'x', 4.97, 0, 0, 48, true), side), mCas, null, 'Cascades');
    const core = [];
    stepsBy(2.2, 6.65, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Core cowl'); c.add(eTr(latheX([[0.74, 6.65], [0.70, 6.52], [0.66, 6.0]]), side), mC, null, 'Core nozzle');
    /* Wirbelbleche (Chines) beidseits oben an der Fanhaube: halten bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [0.62, PI - 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.6, 3.1, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mLip, null, 'Vortex strake (chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent XWB engine', short: 'Trent XWB', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.4, YE - 0.7, ZE - 1.1],
  text: 'The Rolls-Royce Trent XWB is the only engine for the A350. Like all Trents it has three shafts: the fan sits on the low-pressure shaft (6 turbine stages), behind it run an 8-stage intermediate-pressure compressor with 2 turbine stages and a 6-stage high-pressure compressor with a single turbine stage. Three shorter shafts instead of two long ones keep the engine stiff and let each group of stages run at its best speed. The 22 fan blades are hollow, diffusion-bonded titanium blades.',
  facts: [['Thrust (A350-900)', 'XWB-84: 84 200 lbf (375 kN)'], ['Fan', '3.00 m, 22 hollow titanium blades'], ['Compressor', '8 IP + 6 HP stages'], ['Turbine', '1 HD + 2 MD + 6 ND'], ['Overall pressure ratio', 'approx. 50:1'], ['Bypass ratio', 'approx. 9.3:1'], ['Shafts', 'three (fan, IP, HP)']],
  parts: ['Fan and spinner', 'Guide vanes', 'Intermediate-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Intermediate-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0x9c8a74, { metal: 0.5, rough: 0.5 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.50, EG.Rf - 0.01, u), ch = lerp(0.50, 0.62, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.40, u), sw = 0.14 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (22, hollow titanium)');
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.50, EG.Rf - 0.01, u), ch = lerp(0.50, 0.62, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.40, u), sw = 0.14 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Fan blade leading edges');
    const sp = latheX([[0.001, 0.80], [0.17, 0.93], [0.32, 1.12], [0.44, 1.38], [0.50, 1.65], [0.52, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.86, 1.55, u), r = [[0.80, 0.001], [0.93, 0.17], [1.12, 0.32], [1.38, 0.44], [1.65, 0.50]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Niederdruckwelle: Fan vorn, ND-Turbine (6 Stufen) hinten. Mittel- und Hochdruckwelle drehen schneller (zweite Gruppe). */
    const LP = [], IP = [], HP = [];
    for (let i = 0; i < 6; i++) { const x = 5.25 + i * 0.18, r = 0.56 + i * 0.03; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 4.9, 'x', 3.75, 0, 0, 16));
    c.add(merge(LP.slice(0, 6)), mHot, fan, 'Low-pressure turbine, 6 stages'); c.add(LP[6], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 8; i++) { const x = 2.35 + i * 0.11, r = lerp(0.74, 0.56, i / 7); IP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    IP.push(cyl(0.48, 0.42, 0.9, 'x', 2.75, 0, 0, 24, true));
    c.add(merge(IP), mDisk, hp, 'Intermediate-pressure compressor, 8 stages');
    for (let i = 0; i < 6; i++) { const x = 3.35 + i * 0.12, r = lerp(0.52, 0.40, i / 5); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.38, 0.46, 0.8, 'x', 3.65, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 6 stages');
    c.add(merge([cyl(0.50, 0.50, 0.08, 'x', 4.62, 0, 0, 36), cyl(0.18, 0.18, 1.4, 'x', 3.9, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 1 stage');
    c.add(merge([cyl(0.53, 0.53, 0.07, 'x', 4.82, 0, 0, 36), cyl(0.55, 0.55, 0.07, 'x', 4.98, 0, 0, 36)]), mHot, hp, 'Intermediate-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.44, 4.15], [0.58, 4.22], [0.62, 4.42], [0.54, 4.56], [0.46, 4.56], [0.42, 4.40], [0.44, 4.15]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Annular combustor');
    c.add(eTr(latheX([[0.58, 6.3], [0.56, 6.75], [0.48, 7.2], [0.32, 7.65], [0.12, 7.98], [0.001, 8.1]]), side), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.20, 0.62, 0.022, 2.2, 1.20 * Math.cos(a), 1.20 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'The pylon carries the engine, which weighs about 7.3 t, under the wing and transfers thrust, weight and gyroscopic loads into the wing box. Fuel, hydraulic and bleed air lines and cables run through it. To give the large fan enough ground clearance, the Trent XWB sits far ahead of the wing leading edge and high, closely coupled to the wing.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das Trent XWB sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.3, X1 = XE + 10.8 - 0.0;
  const yLow = x => x < XE + 5.9 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 6.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(6.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 6.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
