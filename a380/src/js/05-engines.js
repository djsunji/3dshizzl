/* ====================== TRIEBWERKE ROLLS-ROYCE TRENT 900 ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,95 m (116 in), 24 hohle, gepfeilte Titanschaufeln, Nebenstromverhältnis rund 8,5:1.
   Die Teile werden in einem Grundmass gebaut und mit eMap auf die Trent-900-Gondel der Airbus-Zeichnung gebracht: radial × 0,83
   (Gondel 3,88 m Aussendurchmesser), bis zur Hinterkante der Fanhaube axial × 0,93 (6,1 m), dahinter gestreckt, so dass die Kerndüse
   8,2 m hinter der Lippe endet (Seitenansicht Bild 2-2-0, äusseres Triebwerk). Unterkante der inneren Gondel 1,1 m über Grund. */
const EG = { fan: 1.55, Rf: 1.76, NB: 24 };
/* Längen nach Airbus «Nacelle Dimensions – Trent 900» (AC A380, Bild 2-12-0): Nose Cowl 1,30 m unten und 1,63 m oben (der Einlauf ist
   schräg angeschnitten, die Oberlippe steht 0,33 m weiter vorn), Fan Cowl 2,18 m, Schubumkehrer 2,39 m, Kerndüse und Konus 2,19 m.
   Ab der Mitte der Lippe gemessen: Stoss Nose Cowl 1,465 m, Stoss Fan Cowl/Umkehrer 3,645 m, Ende der Gondel 6,035 m, Kerndüse rund 6,8 m,
   Spitze des Konus 8,22 m. */
const EKR = 0.83, EKX = 0.93, EX1 = 6.55, EX2 = 7.7, EX3 = 8.42, EXN = 6.80, EXP = 8.22, SCARF = 0.085;
const NAC_S1 = 1.465 / EKX, NAC_S2 = 3.645 / EKX;          // Stösse der Hauben im Grundmass
const eX = x => x <= EX1 ? EKX * x : x <= EX2 ? lerp(EKX * EX1, EXN, (x - EX1) / (EX2 - EX1)) : EXN + (EXP - EXN) * (x - EX2) / (EX3 - EX2);
const eXi = xl => xl <= EKX * EX1 ? xl / EKX : xl <= EXN ? EX1 + (EX2 - EX1) * (xl - EKX * EX1) / (EXN - EKX * EX1) : EX2 + (EX3 - EX2) * (xl - EXN) / (EXP - EXN);
/* schräger Einlauf: vor dem Fan wird die Gondel geschert, oben nach vorn, unten nach hinten */
function eMap(g) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = eX(a.getX(i)), y = a.getY(i) * EKR; a.setXYZ(i, x - SCARF * y * (1 - sstep(0, 1.42, x)), y, a.getZ(i) * EKR); } a.needsUpdate = true; g.computeVertexNormals(); return g; }
const ENG = [];
const eTr = (g, E) => { eMap(g); g.translate(E.x, E.y, E.z); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_R = pchip([[1.86, 0.0], [1.96, 0.10], [2.03, 0.42], [2.14, 1.0], [2.275, 2.0], [2.335, 2.9], [2.34, 3.5], [2.305, 4.3], [2.235, 5.0], [2.14, 5.6], [1.99, 6.05], [1.78, 6.55]].map(p => [p[1], p[0]]));
const nacProf = (a, b, d) => stepsBy(a, b, d || 0.12).map(x => [NAC_R(x), x]);
const LIP_X = 0.46;                                         // blanke, beheizte Einlauflippe reicht aussen so weit nach hinten
const NAC_OUT = nacProf(LIP_X, NAC_S2 - 0.012), NAC_SLV = nacProf(NAC_S2 + 0.012, 6.55);
const CORE_R = pchip([[2.45, 0.98], [2.9, 1.08], [3.6, 1.14], [5.0, 1.16], [6.2, 1.10], [6.9, 0.92], [7.7, 0.68]]);
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'The Trent 900 nacelle is about 3.9 m in diameter, as much as the fuselage of an A320. At the front the intake with its heated lip, then the fan cowls, which swing up for maintenance. Only the two inner engines have thrust reversers: a translating sleeve moves aft, exposes cascades, and blocker doors turn the bypass flow forwards at an angle. The outer engines hang so far outboard and so high that their reversed flow would throw up stones and dirt from the runway edge; it also saves weight.',
  facts: [['Outer diameter', 'approx. 3.9 m'], ['Nacelle length', 'approx. 6.1 m, 8.2 m to the core nozzle'], ['Fan diameter', '2.95 m (116 in)'], ['Thrust reverser', 'engines 2 and 3 only, translating sleeve with cascades'], ['Ground clearance', 'inner approx. 1.1 m, outer approx. 2.2 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mNd = c.m(NIGHT, paint({ rough: 0.36, side: T.DoubleSide })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xd4d7da, { metal: 0.9, rough: 0.2 }), mLin = c.m(0x24282d, { metal: 0.2, rough: 0.78 }), mSeam = c.m(0x04091f, { metal: 0.2, rough: 0.6, side: T.FrontSide }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCd = c.m(0x9299a1, { metal: 0.85, rough: 0.36, side: T.DoubleSide }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  ENGS.forEach(D => {
    const side = D.z > 0 ? 1 : -1, E = { no: D.no, side, x: D.x, y: D.y, z: D.z, rev: D.no === 2 || D.no === 3, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), E), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.74, 6.55], [1.80, 5.4], [1.76, 2.6], [1.72, 1.4], [1.73, 0.7], [1.76, 0.28], [1.80, 0.07], [1.86, 0.0]];
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Nose cowl and fan cowls');
    c.add(eTr(latheX([[1.745, 0.34], [1.76, 0.2], [1.78, 0.11], [1.805, 0.05], [1.83, 0.012], [1.86, 0.0], [1.895, 0.012], [1.93, 0.045], [1.96, 0.10], [1.99, 0.2], [2.012, 0.32]].concat(nacProf(0.38, LIP_X, 0.04))), E), mLip, null, 'Intake lip (heated)');
    c.add(eTr(latheX([[1.745, 0.34], [1.73, 0.7], [1.72, 1.15]]), E), mLin, null, 'Intake duct with acoustic liner');
    c.add(eTr(latheX([[1.72, 1.15], [1.72, 1.4], [1.76, 2.6]]), E), mIn, null, 'Fan case');
    c.add(eTr(latheX([[NAC_R(NAC_S1) + 0.004, NAC_S1 - 0.012], [NAC_R(NAC_S1) + 0.004, NAC_S1 + 0.012]]), E), mSeam, null, 'Nose cowl joint', { cast: false });
    /* Strake innen oben an der Gondel: sein Wirbel hält bei grossem Anstellwinkel die Strömung hinter dem Pylon am Flügel */
    { const PH = 0.72, x0 = 1.95, L = 1.7, zs = -side;
      const sg = gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const x = x0 + L * u, h = 0.42 * Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 0.8), r = NAC_R(x) - 0.02 + v * h; return [x, r * Math.sin(PH), zs * r * Math.cos(PH)]; });
      c.add(eTr(sg, E), mNd, null, 'Nacelle strake'); }
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, E.rev ? 'Thrust reverser translating sleeve' : 'Fan cowl, aft part'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, NAC_S2 + 0.1], [NAC_R(NAC_S2) - 0.02, NAC_S2 + 0.03]]), E), mIn, E.sleeve, E.rev ? 'Thrust reverser, inside' : 'Bypass duct');
    if (E.rev) c.add(eTr(cyl(2.04, 2.04, 0.92, 'x', NAC_S2 + 0.52, 0, 0, 48, true), E), mCas, null, 'Cascades');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Core cowl'); 
    c.add(eTr(latheX([[0.70, 7.66], [0.68, 7.7], [0.66, 7.66]]), E), mCd, null, 'Core nozzle');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent 900 engines', short: 'Trent 900', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Most A380s fly with the Rolls-Royce Trent 900 (the other choice was the Engine Alliance GP7200). It is a three-shaft engine: the fan sits alone on the low-pressure shaft with 5 turbine stages, an 8-stage intermediate-pressure compressor and a 6-stage high-pressure compressor run on their own shafts with one turbine stage each. The high-pressure shaft turns in the opposite direction. This lets the engine manage with fewer stages and stay short and stiff. The fan has 24 hollow, swept titanium blades.',
  facts: [['Thrust', '70,000 to 76,500 lbf (311 to 340 kN) per engine'], ['Fan', '2.95 m (116 in), 24 hollow titanium blades'], ['Shafts', '3: low, intermediate and high pressure'], ['Compressor', '8 IP + 6 HP stages'], ['Turbine', '1 HP + 1 IP + 5 LP stages'], ['Bypass ratio', 'approx. 8.5:1'], ['Numbers', '1 and 2 left, 3 and 4 right (counted from outboard)']],
  parts: ['Fan and spinner', 'Guide vanes', 'Intermediate-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x565c64, { metal: 0.8, rough: 0.36 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0x15171a, { metal: 0.2, rough: 0.42 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  /* Die Vorderkante läuft von der Nabe erst nach vorn und zur Spitze hin deutlich nach hinten (Säbelform), die Schaufel lehnt sich in Drehrichtung */
  const bladeCh = u => lerp(0.60, 0.84, Math.sin(u * PI * 0.72));
  function bladeP(u, s, a0) {
    const r = lerp(0.56, EG.Rf - 0.01, u), tw = lerp(1.0, 0.40, u), sw = -0.07 * Math.sin(PI * Math.min(1, u * 1.25)) + 0.30 * u * u * u, lean = -0.16 * Math.sin(PI * u * 0.85) + 0.10 * u * u;   // negativer Winkel = Drehrichtung (von vorn gesehen gegen den Uhrzeiger)
    const th = a0 + lean + (s * Math.sin(tw)) / r;
    return [EG.fan + 0.06 + sw + s * Math.cos(tw), r * Math.cos(th), r * Math.sin(th)];
  }
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => bladeP(u, (v - 0.5) * bladeCh(u), a0));
  }
  ENG.forEach(E => {
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (24, titanium)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => bladeP(u, -bladeCh(u) / 2 + v * 0.04, a))); }
    c.add(merge(ED), mEdge, fan, 'Fan blade leading edges');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0xe9e1bf, { metal: 0, rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Intermediate-pressure compressor (simplified)'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Low-pressure turbine'); c.add(LP[12], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'High- and intermediate-pressure turbine');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Annular combustor');
    c.add(eTr(latheX([[0.62, 7.25], [0.56, 7.7], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Each of the four pylons carries an engine of about 6.3 t under the wing and transfers thrust, weight and gyroscopic loads into the wing box. Fuel, hydraulic and bleed air lines and cables run through it. The inner engines hang low and far forward, the outer ones higher, because the wing is already higher there due to the dihedral.',
  facts: [['Number', '4'], ['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase und unter dem Flügel nach hinten; unten folgt er der Kernverkleidung. */
  const nacR = xl => EKR * NAC_R(clamp(eXi(xl), 0, 6.55)), coreR = xl => EKR * CORE_R(clamp(eXi(xl), 2.45, 7.7));
  const m = c.m(0xe6e9ec, paint()), G = [];
  ENGS.filter(D => D.z > 0).forEach(D => {
    const s = D.z, XE = D.x, YE = D.y, xLE = W.le(s), fW = x => clamp((x - xLE) / W.ch(s), 0, 1), yTop = foilPt(W, s, 0.07, 1)[1] + 0.03;
    const X0 = XE + 1.3, X1 = Math.min(XE + 9.6, W.te(s) - 0.4), xN = EKX * EX1 - 0.05, xC = eX(7.6);
    const yLow = x => x < XE + xN ? YE + nacR(x - XE) - 0.25 : x < XE + xC ? YE + coreR(x - XE) - 0.05 : lerp(YE + coreR(xC) - 0.05, foilPt(W, s, fW(X1), -1)[1] + 0.02, sstep(XE + xC, X1, x));
    const yUp = x => x < xLE + 0.55 ? lerp(YE + nacR(x - XE) + 0.05, yTop, sstep(XE + 2.6, xLE + 0.55, x)) : foilPt(W, s, fW(x), -1)[1] + 0.2;
    const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.54, xLE + 0.56])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.30 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.03 }; });
    const g = loft(secs, 3.2, 20); G.push(g.clone().translate(0, 0, s), g.clone().translate(0, 0, -s));
  });
  c.add(merge(G), m, null, 'Pylon');
})();
