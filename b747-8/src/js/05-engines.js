/* ====================== TRIEBWERKE GEnx-2B ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,66 m (105 in), 18 CFK-Schaufeln, Nebenstromverhältnis ca. 8:1.
   Die Teile werden in einem Grundmass gebaut und mit eMap auf das GEnx-2B gebracht: radial × 0,74 (Gondel 3,46 m Aussendurchmesser),
   bis zur Hinterkante der Gondel axial × 0,84 (5,5 m), dahinter gestreckt, so dass der Düsenkonus 7,8 m hinter der Lippe endet
   (Boeing-Seitenansicht Bild 2.3.2). Unterkante der inneren Gondel 0,8 m über Grund. */
const EG = { fan: 1.55, Rf: 1.70, NB: 18 };
const EKR = 0.74, EKX = 0.84, EX1 = 6.55, EKX2 = (7.8 - EKX * EX1) / (8.42 - EX1);
const eX = x => x <= EX1 ? EKX * x : EKX * EX1 + EKX2 * (x - EX1);
function eMap(g) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, eX(a.getX(i)), a.getY(i) * EKR, a.getZ(i) * EKR); a.needsUpdate = true; g.computeVertexNormals(); return g; }
const ENG = [];
const eTr = (g, E) => { eMap(g); g.translate(E.x, E.y, E.z); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.86, 0.0], [1.96, 0.10], [2.03, 0.42], [2.14, 1.0], [2.275, 2.0], [2.335, 2.9], [2.34, 3.5], [2.305, 4.3], [2.235, 5.0]];
const NAC_SLV = [[2.225, 5.06], [2.14, 5.6], [1.99, 6.05], [1.78, 6.55]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.45, 0.98], [2.9, 1.08], [3.6, 1.14], [5.0, 1.16], [6.2, 1.08], [7.0, 0.94], [7.7, 0.80]]);
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'The GEnx-2B nacelle measures about 3.5 m in diameter. At the front the inlet with heated lip, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct and turn the air forward at an angle. Hallmarks of the 747-8 are the serrated edges (chevrons) on the nacelle and core nozzle: they mix the jet more gently with the ambient air and make the engine quieter.',
  facts: [['Outer diameter', 'approx. 3.5 m'], ['Length', 'approx. 5.5 m'], ['Fan diameter', '2.66 m (105 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Chevrons', 'on nacelle and core nozzle'], ['Ground clearance', 'inboard approx. 0.8 m, outboard approx. 2 m']],
  parts: ['Intake', 'Fan cowls', 'Nacelle chine', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle with chevrons']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mNd = c.m(NIGHT, paint({ rough: 0.36, side: T.DoubleSide })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCd = c.m(0x9299a1, { metal: 0.85, rough: 0.36, side: T.DoubleSide }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  ENGS.forEach(D => {
    const side = D.z > 0 ? 1 : -1, E = { no: D.no, side, x: D.x, y: D.y, z: D.z, rev: true, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), E), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.74, 6.55], [1.80, 5.4], [1.76, 2.6], [1.72, 1.4], [1.73, 0.7], [1.76, 0.28], [1.80, 0.07], [1.86, 0.0]];
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Fan cowl'); c.add(eTr(latheX([[1.80, 0.07], [1.86, 0.0], [1.94, 0.07], [2.0, 0.24]]), E), mLip, null, 'Intake lip (heated)');
    c.add(eTr(latheX(inner.slice(2).reverse()), E), mIn, null, 'Intake duct');
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, 'Thrust reverser translating sleeve'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, 5.1], [2.19, 5.06]]), E), mIn, E.sleeve, 'Thrust reverser, inside');
    c.add(eTr(cyl(2.0, 2.0, 0.72, 'x', 5.46, 0, 0, 48, true), E), mCas, null, 'Cascades');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Core cowl'); c.add(eTr(latheX([[0.80, 7.7], [0.76, 7.56], [0.72, 7.0]]), E), mC, null, 'Core nozzle');
    /* gezackte Kerndüse (Chevrons) */
    c.add(eTr(gridGeo(range(0, 1, 96), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 14) % 1) - 0.5) * 2, x = 7.0 + v * (0.08 + 0.34 * (1 - tooth)), r = CORE_R(Math.min(x, 7.7)) + 0.01 - 0.05 * v * (1 - tooth); return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mCd, null, 'Core nozzle with chevrons');
    /* gezackte Hinterkante der Gondel (Chevrons) an der Schiebehülse */
    c.add(eTr(gridGeo(range(0, 1, 192), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 16) % 1) - 0.5) * 2, x = 6.45 + v * (0.05 + 0.55 * (1 - tooth)), r = 1.80 - 0.24 * (x - 6.45) + 0.004; return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mNd, E.sleeve, 'Nacelle chevrons');
    /* Wirbelblech (Chine) auf der Innenseite jeder Gondel: Bei grossem Anstellwinkel legt sein Wirbel die Strömung über dem Flügel hinter der Gondel wieder an */
    c.add(eTr(gridGeo(range(0, 1, 18), [0, 1], (u, v) => { const x = lerp(1.15, 3.55, u), r = NAC_R(x) - 0.01 + v * 0.34 * Math.pow(Math.sin(PI * Math.pow(u, 0.7)), 0.7), a = 0.87 + 0.05 * u; return [x, r * Math.sin(a), -side * r * Math.cos(a)]; }), E), mNd, null, 'Nacelle chine');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-2B engines', short: 'GEnx-2B', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Four GEnx-2B engines from GE Aerospace power the 747-8, each with about 66,500 lbf (296 kN) of thrust. The GEnx-2B is the smaller sister of the 787\'s GEnx-1B: fan 2.66 m instead of 2.82 m so that it fits under the 747 wing, and with bleed air for the air conditioning (the 787 does without). The fan has 18 wide CFRP blades with titanium leading edges and a CFRP case, followed by 3 booster stages, a 10-stage high-pressure compressor, a lean combustor (TAPS) with low nitrogen oxides, 2 high-pressure and 6 low-pressure turbine stages. Compared with the CF6-80C2 of the 747-400 it uses about 15% less fuel.',
  facts: [['Thrust', 'approx. 66,500 lbf (296 kN) per engine'], ['Fan', '2.66 m (105 in), 18 CFRP blades'], ['Compressor', '3 booster + 10 HP stages'], ['Turbine', '2 HP + 6 LP stages'], ['Bypass ratio', 'approx. 8:1'], ['Numbers', '1 and 2 left, 3 and 4 right (counted from outboard)'], ['Special feature', 'Bleed air for air conditioning and anti-icing']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x1c1f23, { metal: 0.25, rough: 0.42 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel des GEnx: breit, gewölbt und verwunden. An der Nabe steht sie fast in Achsrichtung, an der Spitze fast in Drehrichtung
     (Staffelungswinkel tw gegen die Achse), darum überdecken sich die 18 Schaufeln von vorn gesehen aussen fast lückenlos.
     Die Vorderkante ist in der Mitte nach vorn gewölbt und zur Spitze hin zurückgepfeilt. v = 0 Vorderkante, 1 Hinterkante. */
  function bladeP(u, v, a0) {
    const r = lerp(0.56, EG.Rf - 0.012, u), ch = lerp(0.50, 0.84, sstep(0, 0.75, u)) * (1 - 0.10 * sstep(0.88, 1, u)), tw = lerp(0.40, 1.08, Math.pow(u, 0.85));
    const le = -0.07 * Math.sin(PI * Math.min(1, u * 1.25)) + 0.20 * u * u * u, s = v * ch, cam = 0.10 * ch * (1 - 0.5 * u) * (1 - (2 * v - 1) * (2 * v - 1));
    const th = a0 + (s * Math.sin(tw) - cam * Math.cos(tw)) / r;
    return [EG.fan - 0.16 + le + s * Math.cos(tw) + cam * Math.sin(tw), r * Math.cos(th), r * Math.sin(th)];
  }
  const blade = a0 => gridGeo(range(0, 1, 16), range(0, 1, 8), (u, v) => bladeP(u, v, a0));
  ENG.forEach(E => {
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (18, CFRP)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 16), [0, 0.07], (u, v) => { const q = bladeP(u, v, a); q[0] -= 0.004; return q; })); }
    c.add(merge(ED), mEdge, fan, 'Titanium leading edges of the fan blades');
    c.add(latheX([[0.60, 1.95], [0.62, 2.3]]), mDisk, fan, 'Fan hub');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Booster, 3 stages'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Low-pressure turbine, 6 stages'); c.add(LP[12], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 11 stages');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Combustor with CMC liner');
    c.add(eTr(latheX([[0.62, 7.25], [0.54, 7.75], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Each of the four pylons carries an engine of about 5.8 t under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel, hydraulic and bleed air lines as well as cables run inside it. The inboard engines hang low and far forward, the outboard ones higher because the wing is already higher there due to dihedral.',
  facts: [['Number', '4'], ['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase und unter dem Flügel nach hinten; unten folgt er der Kernverkleidung. */
  const eXi = xl => xl <= EKX * EX1 ? xl / EKX : EX1 + (xl - EKX * EX1) / EKX2;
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
