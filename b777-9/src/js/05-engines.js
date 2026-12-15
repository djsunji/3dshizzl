/* ====================== TRIEBWERKE GE9X ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 3,40 m (134 in), 16 CFK-Schaufeln, Nebenstromverhältnis ca. 10:1.
   Gondel nach der Boeing-Seitenansicht: 6,5 m lang, grösster Durchmesser 4,7 m, Unterkante 0,85 m über Grund. */
const EG = { fan: 1.55, Rf: 1.70 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.86, 0.0], [1.96, 0.10], [2.03, 0.42], [2.14, 1.0], [2.275, 2.0], [2.335, 2.9], [2.34, 3.5], [2.305, 4.3], [2.235, 5.0]];
const NAC_SLV = [[2.225, 5.06], [2.14, 5.6], [1.99, 6.05], [1.78, 6.55]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.45, 0.98], [2.9, 1.08], [3.6, 1.14], [5.0, 1.16], [6.2, 1.08], [7.0, 0.94], [7.7, 0.80]]);
c = comp({
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'Die Gondel des GE9X ist mit rund 4,7 m Aussendurchmesser dicker als der Rumpf einer Boeing 737 (3,76 m). Vorn der Einlauf mit beheizter Lippe, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal und lenken die Luft schräg nach vorn. Innen läuft die Kernverkleidung bis zur Kerndüse.',
  facts: [['Aussendurchmesser', 'ca. 4,7 m'], ['Länge', 'ca. 6,5 m'], ['Fandurchmesser', '3,40 m (134 in)'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Bodenfreiheit', 'ca. 0,85 m']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x9aa2aa, { metal: 0.6, rough: 0.45 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.74, 6.55], [1.80, 5.4], [1.76, 2.6], [1.72, 1.4], [1.73, 0.7], [1.76, 0.28], [1.80, 0.07], [1.86, 0.0]];
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.80, 0.07], [1.86, 0.0], [1.94, 0.07], [2.0, 0.24]]), side), mLip, null, 'Einlauflippe (beheizt)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), side), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, 5.1], [2.19, 5.06]]), side), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    c.add(eTr(cyl(2.0, 2.0, 0.72, 'x', 5.46, 0, 0, 48, true), side), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.80, 7.7], [0.76, 7.56], [0.72, 7.0]]), side), mC, null, 'Kerndüse');
    /* Wirbelbleche (Chines) beidseits oben an der Fanhaube: halten bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [0.62, PI - 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.9, 3.6, u), r = NAC_R(x) - 0.012 + v * 0.32 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mLip, null, 'Wirbelblech (Chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.95 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GE9X Triebwerk', short: 'GE9X', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.6, YE - 0.8, ZE - 1.3],
  text: 'Das GE9X von GE Aerospace ist das grösste Verkehrsflugzeugtriebwerk der Welt; im Test erreichte es über 134 000 lbf (597 kN) Schub. Für die 777-9 ist es mit rund 105 000 lbf eingestuft. Der Fan hat nur 16 breite Schaufeln aus CFK mit Stahlvorderkante, dahinter folgen 3 Booster-Stufen, ein 11-stufiger Hochdruckverdichter mit Druckverhältnis 27:1, eine Brennkammer mit Teilen aus keramischem Verbundwerkstoff (CMC), 2 Hochdruck- und 6 Niederdruckturbinenstufen. Gesamtdruckverhältnis über 60:1 – mehr als bei jedem anderen Verkehrstriebwerk. GE nennt bis zu 10 % weniger Verbrauch als das GE90-115B.',
  facts: [['Schub', 'ca. 105 000 lbf (467 kN) eingestuft; Zulassung bis 134 300 lbf'], ['Fan', '3,40 m, 16 CFK-Schaufeln, 4. Generation'], ['Verdichter', '3 Booster + 11 HD-Stufen'], ['Turbine', '2 HD + 6 ND'], ['Gesamtdruckverhältnis', 'über 60:1'], ['Nebenstromverhältnis', 'ca. 10:1'], ['Besonderes', 'über 100 CMC-Bauteile, 3D-gedruckte Teile']],
  parts: ['Fan und Spinner', 'Leitschaufeln', 'Booster', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Niederdruckturbine', 'Schubdüsenkonus']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche */
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.56, EG.Rf - 0.01, u), ch = lerp(0.62, 0.78, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.18 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (16, CFK)');
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.56, EG.Rf - 0.01, u), ch = lerp(0.62, 0.78, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.18 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Stahl-Vorderkanten der Fanschaufeln');
    const sp = latheX([[0.001, 0.62], [0.2, 0.78], [0.38, 1.0], [0.52, 1.3], [0.58, 1.62], [0.6, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.7, 1.5, u), r = [[0.62, 0.001], [0.78, 0.2], [1.0, 0.38], [1.3, 0.52], [1.62, 0.58]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Booster (3 Stufen) und ND-Turbine (6 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [2.55, 2.75, 2.95].forEach((x, i) => LP.push(cyl(0.88 - i * 0.04, 0.88 - i * 0.04, 0.07, 'x', x, 0, 0, 40), cyl(0.6, 0.6, 0.12, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 6; i++) { const x = 5.95 + i * 0.22, r = 0.6 + i * 0.03; LP.push(cyl(r, r, 0.08, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.12, 0.12, 5.9, 'x', 4.35, 0, 0, 16));
    LP.forEach(g => g.translate(0, 0, 0));
    c.add(merge(LP.slice(0, 6)), mDisk, fan, 'Booster, 3 Stufen'); c.add(merge(LP.slice(6, 12)), mHot, fan, 'Niederdruckturbine, 6 Stufen'); c.add(LP[12], mShaft, fan, 'Niederdruckwelle');
    for (let i = 0; i < 11; i++) { const x = 3.2 + i * 0.13, r = lerp(0.66, 0.42, i / 10); HP.push(cyl(r, r, 0.06, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.42, 0.66, 1.5, 'x', 3.85, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'Hochdruckverdichter, 11 Stufen');
    c.add(merge([cyl(0.6, 0.6, 0.08, 'x', 5.45, 0, 0, 36), cyl(0.62, 0.62, 0.08, 'x', 5.65, 0, 0, 36), cyl(0.25, 0.25, 2.0, 'x', 4.6, 0, 0, 16)]), mHot, hp, 'Hochdruckturbine, 2 Stufen');
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Brennkammer mit CMC-Auskleidung');
    c.add(eTr(latheX([[0.62, 7.25], [0.54, 7.75], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), side), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'Der Pylon trägt das rund 9 t schwere Triebwerk unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff-, Hydraulik- und Zapfluftleitungen sowie Kabel. Damit der grosse Fan genug Bodenfreiheit hat, sitzt das GE9X weit vorn und hoch, eng an den Flügel gekoppelt.',
  facts: [['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Zapfluft, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das GE9X sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.5, X1 = XE + 11.2;
  const yLow = x => x < XE + 6.45 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 7.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(7.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 7.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
