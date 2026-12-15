/* ====================== TRIEBWERKE GEnx-1B ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,82 m (111 in), 18 CFK-Schaufeln, Nebenstromverhältnis ca. 9:1.
   Gondel nach der Boeing-Seitenansicht (Bild 2.3.2): Lippe bei x 20,80 m, grösster Durchmesser 3,87 m, Fanhaube und Schubumkehr enden
   bei 5,8 m in den gezackten Chevrons, Kerndüse und Konus bis 8,0 m; Unterkante 0,69 bis 0,76 m über Grund. */
const EG = { fan: 1.0, Rf: 1.40 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.08], [1.855, 0.35], [1.905, 0.9], [1.935, 1.6], [1.935, 2.4], [1.91, 3.2], [1.865, 3.85], [1.83, 4.2]];
const NAC_SLV = [[1.82, 4.25], [1.745, 4.8], [1.665, 5.35], [1.61, 5.62]];
const NAC_END = 5.62, CHEV = 0.30;
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[1.75, 0.80], [2.2, 0.92], [3.0, 0.98], [4.4, 1.02], [5.6, 0.98], [6.4, 0.86], [7.05, 0.70]]);
const CORE_END = 7.05;
c = comp({
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.0, YE + 1.0, ZE + 1.7],
  text: 'Das auffälligste Merkmal der 787-Gondel sind die gezackten Hinterkanten (Chevrons) an Fan- und Kerndüse. Die Zacken mischen den schnellen Abgasstrahl sanfter mit der Umgebungsluft und machen das Triebwerk spürbar leiser. Vorn der Einlauf mit Lippe, die als einziger Teil der 787 noch mit Zapfluft enteist wird, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal.',
  facts: [['Aussendurchmesser', 'ca. 3,9 m'], ['Länge', 'ca. 5,9 m (mit Konus 8 m)'], ['Fandurchmesser', '2,82 m (111 in)'], ['Chevrons', 'an Fan- und Kerndüse, gegen Lärm'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Bodenfreiheit', '0,69 bis 0,76 m']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Chevrons', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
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
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.64, 0.06], [1.70, 0.0], [1.78, 0.07], [1.84, 0.24]]), side), mLip, null, 'Einlauflippe (mit Zapfluft enteist)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.47, 2.2], [1.58, 4.4]]), side), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.52, 5.62], [1.58, 4.8], [1.62, 4.45], [1.81, 4.25]]), side), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    /* Chevrons: 14 Zacken an der Fandüse, aussen nachtblau wie die Hülse */
    { const nZ = 14, us = range(0, nZ * 2, nZ * 8), R0 = 1.61, R1 = 1.54;
      const zz = dr => (u, v) => { const ph = u / 2 - Math.floor(u / 2), tip = 1 - Math.abs(ph * 2 - 1), a = u / (nZ * 2) * TAU, L = CHEV * tip * v, r = lerp(R0, R1, L / CHEV) - dr; return [NAC_END + L, r * Math.sin(a), r * Math.cos(a)]; };
      c.add(eTr(gridGeo(us, [0, 1], zz(0), {}), side), mN, E.sleeve, 'Chevrons der Fandüse'); c.add(eTr(gridGeo(us, [0, 1], zz(0.012), {}), side), mIn, E.sleeve, 'Chevrons der Fandüse'); }
    c.add(eTr(cyl(1.72, 1.72, 0.62, 'x', 4.55, 0, 0, 48, true), side), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(1.75, CORE_END, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.70, CORE_END], [0.66, 6.9], [0.62, 6.4]]), side), mC, null, 'Kerndüse');
    /* Chevrons der Kerndüse */
    { const nZ = 12, us = range(0, nZ * 2, nZ * 8); const zz = (u, v) => { const ph = u / 2 - Math.floor(u / 2), tip = 1 - Math.abs(ph * 2 - 1), a = u / (nZ * 2) * TAU, L = 0.2 * tip * v, r = 0.70 - 0.08 * L / 0.2; return [CORE_END + L, r * Math.sin(a), r * Math.cos(a)]; };
      c.add(eTr(gridGeo(us, [0, 1], zz, {}), side), mC, null, 'Chevrons der Kerndüse'); }
    /* Wirbelblech (Chine) innen oben an der Fanhaube: hält bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [PI - 0.7].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.5, 3.0, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a) * side]; }); c.add(eTr(g, side), mLip, null, 'Wirbelblech (Chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-1B Triebwerk', short: 'GEnx', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.3, YE - 0.7, ZE - 1.1],
  text: 'Die 787 fliegt wahlweise mit dem GEnx-1B von GE Aerospace oder dem Trent 1000 von Rolls-Royce; im Modell ist das GEnx-1B eingebaut. Der Fan hat 18 breite, gepfeilte Schaufeln aus CFK, das Fangehäuse ist ebenfalls aus Verbundwerkstoff. Dahinter folgen 4 Booster-Stufen, ein 10-stufiger Hochdruckverdichter, eine magere Ringbrennkammer (TAPS) mit wenig Stickoxid, 2 Hochdruck- und 7 Niederdruckturbinenstufen. Weil die 787 keine Zapfluft braucht, treibt jedes Triebwerk über das Getriebe zwei grosse Starter-Generatoren an: Mit Strom vom Boden oder von der APU starten sie das Triebwerk, danach liefern sie Strom.',
  facts: [['Schub', 'ca. 74 000 lbf (330 kN) an der 787-9'], ['Fan', '2,82 m, 18 CFK-Schaufeln'], ['Verdichter', '4 Booster + 10 HD-Stufen'], ['Turbine', '2 HD + 7 ND'], ['Nebenstromverhältnis', 'ca. 9:1'], ['Alternative', 'Rolls-Royce Trent 1000'], ['Besonderes', 'keine Zapfluft für die Kabine, 2 Starter-Generatoren je 250 kVA']],
  parts: ['Fan und Spinner', 'Leitschaufeln', 'Booster', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Niederdruckturbine', 'Schubdüsenkonus']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.16 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (18, CFK)');
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.16 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Titan-Vorderkanten der Fanschaufeln');
    const sp = latheX([[0.001, 0.30], [0.17, 0.44], [0.31, 0.62], [0.42, 0.86], [0.47, 1.12], [0.48, 1.40]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.38, 1.05, u), r = [[0.30, 0.001], [0.44, 0.17], [0.62, 0.31], [0.86, 0.42], [1.12, 0.47]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Booster (4 Stufen) und ND-Turbine (7 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [1.85, 2.0, 2.15, 2.3].forEach((x, i) => LP.push(cyl(0.74 - i * 0.03, 0.74 - i * 0.03, 0.06, 'x', x, 0, 0, 40), cyl(0.5, 0.5, 0.10, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 7; i++) { const x = 5.05 + i * 0.17, r = 0.5 + i * 0.025; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 5.2, 'x', 3.65, 0, 0, 16));
    c.add(merge(LP.slice(0, 8)), mDisk, fan, 'Booster, 4 Stufen'); c.add(merge(LP.slice(8, 15)), mHot, fan, 'Niederdruckturbine, 7 Stufen'); c.add(LP[15], mShaft, fan, 'Niederdruckwelle');
    for (let i = 0; i < 10; i++) { const x = 2.6 + i * 0.12, r = lerp(0.55, 0.35, i / 9); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.35, 0.55, 1.2, 'x', 3.15, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'Hochdruckverdichter, 10 Stufen');
    c.add(merge([cyl(0.5, 0.5, 0.07, 'x', 4.55, 0, 0, 36), cyl(0.52, 0.52, 0.07, 'x', 4.72, 0, 0, 36), cyl(0.21, 0.21, 1.7, 'x', 3.85, 0, 0, 16)]), mHot, hp, 'Hochdruckturbine, 2 Stufen');
    c.add(eTr(lathe([[0.40, 3.95], [0.52, 4.03], [0.55, 4.25], [0.48, 4.42], [0.42, 4.42], [0.38, 4.25], [0.40, 3.95]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Brennkammer (TAPS, mager)');
    c.add(eTr(latheX([[0.55, 6.5], [0.47, 7.1], [0.32, 7.55], [0.12, 7.88], [0.001, 7.95]]), side), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.18, 0.56, 0.022, 1.75, 1.13 * Math.cos(a), 1.13 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 4.6, YE + 2.3, ZE + 0.4],
  text: 'Der Pylon trägt das rund 6 t schwere Triebwerk vor und unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff- und Hydraulikleitungen sowie die dicken Stromkabel der Starter-Generatoren; Zapfluftleitungen zur Kabine gibt es bei der 787 nicht. Damit der Fan genug Bodenfreiheit hat, sitzt das Triebwerk weit vorn und hoch, der Gondelscheitel liegt fast auf Höhe der Flügelvorderkante.',
  facts: [['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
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
