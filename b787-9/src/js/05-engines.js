/* ====================== TRIEBWERKE GEnx-1B ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,82 m (111 in), 18 CFK-Schaufeln, Nebenstromverhältnis ca. 9:1.
   Gondel nach der Boeing-Seitenansicht (Bild 2.3.2): Lippe bei x 20,80 m, grösster Durchmesser 3,87 m, Fanhaube und Schubumkehr enden
   bei 5,6 bis 5,9 m in den gewellten Chevrons, die glatte Kerndüse endet bei 6,3 m, der Konus bei 7,85 m (in der Seitenansicht gemessen);
   Unterkante 0,69 bis 0,76 m über Grund. Nur die Fandüse hat Chevrons, die Kerndüse ist rund (Foto von hinten, Paris 2013). */
const EG = { fan: 1.0, Rf: 1.40 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.08], [1.855, 0.35], [1.905, 0.9], [1.935, 1.6], [1.935, 2.4], [1.91, 3.2], [1.865, 3.85], [1.83, 4.2]];
const NAC_SLV = [[1.82, 4.25], [1.745, 4.8], [1.665, 5.35], [1.61, 5.62]];
const NAC_END = 5.62, CHEV = 0.30;
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[1.75, 0.80], [2.2, 0.92], [3.0, 0.98], [4.4, 1.02], [5.2, 0.96], [5.62, 0.89], [6.0, 0.79], [6.3, 0.70]]);
const CORE_END = 6.3;
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.0, YE + 1.0, ZE + 1.7],
  text: 'The most striking feature of the 787 nacelle is the serrated trailing edges (chevrons) on the fan nozzle; the core nozzle behind it is plain. The serrations mix the fast exhaust jet more gently with the ambient air and make the engine noticeably quieter. At the front the inlet with its lip, the only part of the 787 still de-iced with bleed air, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct.',
  facts: [['Outer diameter', 'approx. 3.9 m'], ['Length', 'approx. 5.9 m (7.9 m with cone)'], ['Fan diameter', '2.82 m (111 in)'], ['Chevrons', 'on the fan nozzle, against noise'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Ground clearance', '0.69 to 0.76 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Chevrons', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x2a2e33, { metal: 0.35, rough: 0.6 }), mDuct = c.m(0x1d2024, { metal: 0.4, rough: 0.55 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.45, S = 1.7, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.52, 5.62], [1.58, 4.6], [1.47, 2.2], [1.42, 1.2], [1.45, 0.6], [1.55, 0.22], [1.64, 0.06], [1.70, 0.0]];
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fan cowl'); c.add(eTr(latheX([[1.515, 0.34], [1.55, 0.22], [1.64, 0.06], [1.70, 0.0], [1.79, 0.08], [1.86, 0.36], [1.875, 0.5]].map(q => [q[0] + (q[1] > 0.02 ? (q[0] > 1.7 ? 0.004 : -0.004) : 0), q[1]])), side), mLip, null, 'Inlet lip (de-iced with bleed air)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Intake duct');
    c.add(eTr(latheX([[1.47, 2.2], [1.58, 4.4]]), side), mDuct, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Thrust reverser translating sleeve'); c.add(eTr(latheX([[1.52, 5.62], [1.58, 4.8], [1.62, 4.45], [1.81, 4.25]]), side), mDuct, E.sleeve, 'Thrust reverser, inside');
    /* Chevrons: 20 gerundete Wellen an der Fandüse (Foto von hinten), aussen nachtblau wie die Hülse; oben unterbricht sie der Pylon */
    { const nZ = 20, us = range(0, nZ * 2, nZ * 12), R0 = 1.61, R1 = 1.53;
      const zz = dr => (u, v) => { const ph = u / 2 - Math.floor(u / 2), tip = Math.pow(Math.abs(Math.sin(PI * ph)), 0.85), a = u / (nZ * 2) * TAU, L = CHEV * tip * v, r = lerp(R0, R1, L / CHEV) - dr; return [NAC_END + L, r * Math.sin(a), r * Math.cos(a)]; };
      c.add(eTr(gridGeo(us, [0, 0.5, 1], zz(0), {}), side), mN, E.sleeve, 'Fan nozzle chevrons'); c.add(eTr(gridGeo(us, [0, 0.5, 1], zz(0.012), {}), side), mDuct, E.sleeve, 'Fan nozzle chevrons'); }
    c.add(eTr(cyl(1.72, 1.72, 0.62, 'x', 4.55, 0, 0, 48, true), side), mCas, null, 'Cascades');
    const core = [];
    stepsBy(1.75, CORE_END, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Core cowl'); c.add(eTr(latheX([[0.70, CORE_END], [0.675, CORE_END - 0.02], [0.66, 6.0], [0.62, 5.6]]), side), mDuct, null, 'Core nozzle');
    /* Wirbelblech (Chine) innen oben an der Fanhaube: hält bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [PI - 0.7].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.5, 3.0, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a) * side]; }); c.add(eTr(g, side), mLip, null, 'Vortex strake (chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-1B engine', short: 'GEnx', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.3, YE - 0.7, ZE - 1.1],
  text: 'The 787 flies with either the GEnx-1B from GE Aerospace or the Rolls-Royce Trent 1000; the model has the GEnx-1B. The fan has 18 wide, swept CFRP blades, and the fan case is also composite. Behind it follow 4 booster stages, a 10-stage high-pressure compressor, a lean annular combustor (TAPS) with low nitrogen oxide, 2 high-pressure and 7 low-pressure turbine stages. Because the 787 needs no bleed air, each engine drives two large starter-generators via the gearbox: with power from the ground or from the APU they start the engine, and afterwards they supply electricity.',
  facts: [['Thrust', 'approx. 74,000 lbf (330 kN) on the 787-9'], ['Fan', '2.82 m, 18 CFRP blades'], ['Compressor', '4 booster + 10 HP stages'], ['Turbine', '2 HD + 7 ND'], ['Bypass ratio', 'approx. 9:1'], ['Alternative', 'Rolls-Royce Trent 1000'], ['Special feature', 'no bleed air for the cabin, 2 starter-generators of 250 kVA each']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x14171b, { metal: 0.3, rough: 0.38 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0x1b1e22, { metal: 0.3, rough: 0.4 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x2b2a29, { metal: 0.7, rough: 0.5 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche (an der Nabe fast axial, an der Spitze stark angestellt); von vorn sichelförmig (erst in Drehrichtung vor, zur Spitze hin zurück) */
  const LEAN = u => -(0.42 * u * (1 - u) * (1.6 - 2.4 * u) - 0.10 * u * u);   // Drehsinn ist -th (von vorn gegen den Uhrzeiger)
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.36, 1.05, u), sw = 0.16 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + LEAN(u) + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (18, CFRP)');
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.36, 1.05, u), sw = 0.16 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + LEAN(u) + s * Math.sin(tw) / r), r * Math.sin(a + LEAN(u) + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Titanium leading edges of the fan blades');
    const sp = latheX([[0.001, 0.30], [0.17, 0.44], [0.31, 0.62], [0.42, 0.86], [0.47, 1.12], [0.48, 1.40]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.38, 1.05, u), r = [[0.30, 0.001], [0.44, 0.17], [0.62, 0.31], [0.86, 0.42], [1.12, 0.47]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0xeef0f2, { rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (4 Stufen) und ND-Turbine (7 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [1.85, 2.0, 2.15, 2.3].forEach((x, i) => LP.push(cyl(0.74 - i * 0.03, 0.74 - i * 0.03, 0.06, 'x', x, 0, 0, 40), cyl(0.5, 0.5, 0.10, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 7; i++) { const x = 5.05 + i * 0.17, r = 0.5 + i * 0.025; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 5.2, 'x', 3.65, 0, 0, 16));
    c.add(merge(LP.slice(0, 8)), mDisk, fan, 'Booster, 4 stages'); c.add(merge(LP.slice(8, 15)), mHot, fan, 'Low-pressure turbine, 7 stages'); c.add(LP[15], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 10; i++) { const x = 2.6 + i * 0.12, r = lerp(0.55, 0.35, i / 9); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.35, 0.55, 1.2, 'x', 3.15, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 10 stages');
    c.add(merge([cyl(0.5, 0.5, 0.07, 'x', 4.55, 0, 0, 36), cyl(0.52, 0.52, 0.07, 'x', 4.72, 0, 0, 36), cyl(0.21, 0.21, 1.7, 'x', 3.85, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.40, 3.95], [0.52, 4.03], [0.55, 4.25], [0.48, 4.42], [0.42, 4.42], [0.38, 4.25], [0.40, 3.95]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Combustor (TAPS, lean)');
    c.add(eTr(latheX([[0.50, 6.16], [0.69, 6.16]]), side), mPlug, null, 'Turbine rear frame');
    c.add(eTr(latheX([[0.50, 5.7], [0.535, 6.1], [0.52, 6.4], [0.43, 6.85], [0.28, 7.35], [0.11, 7.74], [0.03, 7.84], [0.001, 7.85]]), side), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.18, 0.56, 0.022, 1.75, 1.13 * Math.cos(a), 1.13 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 4.6, YE + 2.3, ZE + 0.4],
  text: 'The pylon carries the engine of about 6 t ahead of and under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel and hydraulic lines as well as the thick power cables of the starter-generators run inside it; the 787 has no bleed air ducts to the cabin. So that the fan has enough ground clearance, the engine sits far forward and high; the top of the nacelle is almost level with the wing leading edge.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das Triebwerk sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügelvorderkante liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.2, X1 = XE + 12.2;
  const yLow = x => x < XE + NAC_END - 0.1 ? YE + NAC_R(x - XE) - 0.3 : x < XE + CORE_END - 0.4 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(CORE_END - 0.4) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + CORE_END - 0.4, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(Math.min(x - XE, NAC_END)) + 0.05, yTop, sstep(XE + 2.8, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.30 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
