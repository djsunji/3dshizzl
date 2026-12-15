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
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [ENGS[0].x + 2.2, ENGS[0].y + 1.0, ENGS[0].z + 1.6],
  text: 'Die Gondel des GEnx-2B misst rund 3,5 m im Durchmesser. Vorn der Einlauf mit beheizter Lippe, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal und lenken die Luft schräg nach vorn. Erkennungszeichen der 747-8 sind die gezackten Ränder (Chevrons) an Gondel und Kerndüse: Sie mischen den Strahl sanfter mit der Umgebungsluft und machen das Triebwerk leiser.',
  facts: [['Aussendurchmesser', 'ca. 3,5 m'], ['Länge', 'ca. 5,5 m'], ['Fandurchmesser', '2,66 m (105 in)'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Chevrons', 'an Gondel und Kerndüse'], ['Bodenfreiheit', 'innen ca. 0,8 m, aussen ca. 2 m']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse mit Chevrons']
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
    c.add(eTr(latheX(NAC_OUT), E), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.80, 0.07], [1.86, 0.0], [1.94, 0.07], [2.0, 0.24]]), E), mLip, null, 'Einlauflippe (beheizt)');
    c.add(eTr(latheX(inner.slice(2).reverse()), E), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.76, 2.6], [1.80, 5.1]]), E), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), E), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.74, 6.55], [1.80, 5.5], [1.84, 5.1], [2.19, 5.06]]), E), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    c.add(eTr(cyl(2.0, 2.0, 0.72, 'x', 5.46, 0, 0, 48, true), E), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(2.45, 7.7, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), E), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.80, 7.7], [0.76, 7.56], [0.72, 7.0]]), E), mC, null, 'Kerndüse');
    /* gezackte Kerndüse (Chevrons) */
    c.add(eTr(gridGeo(range(0, 1, 96), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 14) % 1) - 0.5) * 2, x = 7.0 + v * (0.08 + 0.34 * (1 - tooth)), r = CORE_R(Math.min(x, 7.7)) + 0.01 - 0.05 * v * (1 - tooth); return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mCd, null, 'Kerndüse mit Chevrons');
    /* gezackte Hinterkante der Gondel (Chevrons) an der Schiebehülse */
    c.add(eTr(gridGeo(range(0, 1, 192), [0, 1], (u, v) => { const a = u * TAU, tooth = Math.abs(((u * 16) % 1) - 0.5) * 2, x = 6.45 + v * (0.05 + 0.55 * (1 - tooth)), r = 1.80 - 0.24 * (x - 6.45) + 0.004; return [x, r * Math.sin(a), r * Math.cos(a)]; }, {}), E), mNd, E.sleeve, 'Gondel-Chevrons');
    E.setReverser = v => { E.sleeve.position.x = 0.95 * EKX * (E.rev ? v : 0); };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-2B Triebwerke', short: 'GEnx-2B', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [ENGS[1].x + 1.4, ENGS[1].y - 0.7, ENGS[1].z - 1.1],
  text: 'Vier GEnx-2B von GE Aerospace treiben die 747-8 an, je rund 66 500 lbf (296 kN) Schub. Das GEnx-2B ist die kleinere Schwester des GEnx-1B der 787: Fan 2,66 m statt 2,82 m, damit es unter den 747-Flügel passt, und mit Zapfluft für die Klimaanlage (die 787 kommt ohne aus). Der Fan hat 18 breite Schaufeln aus CFK mit Titan-Vorderkante und ein Gehäuse aus CFK, dahinter folgen 3 Booster-Stufen, ein 10-stufiger Hochdruckverdichter, eine magere Brennkammer (TAPS) mit wenig Stickoxiden, 2 Hochdruck- und 6 Niederdruckturbinenstufen. Gegenüber dem CF6-80C2 der 747-400 braucht es rund 15 % weniger Kraftstoff.',
  facts: [['Schub', 'ca. 66 500 lbf (296 kN) je Triebwerk'], ['Fan', '2,66 m (105 in), 18 CFK-Schaufeln'], ['Verdichter', '3 Booster + 10 HD-Stufen'], ['Turbine', '2 HD + 6 ND'], ['Nebenstromverhältnis', 'ca. 8:1'], ['Nummern', '1 und 2 links, 3 und 4 rechts (von aussen gezählt)'], ['Besonderes', 'Zapfluft für Klima und Enteisung']],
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
    const side = E.side, at = V(E.x, E.y, E.z);
    const fan = new T.Group(); fan.position.copy(at); fan.scale.set(EKX, EKR, EKR); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); hp.scale.set(EKX, EKR, EKR); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (18, CFK)');
    for (let i = 0; i < EG.NB; i++) { const a = i / EG.NB * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.56, EG.Rf - 0.01, u), ch = lerp(0.62, 0.78, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.42, u), sw = 0.18 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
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
    c.add(eTr(lathe([[0.48, 4.75], [0.62, 4.85], [0.66, 5.1], [0.58, 5.3], [0.5, 5.3], [0.46, 5.1], [0.48, 4.75]].map(p => [p[0], p[1]]), 36, 'x'), E), mCmc, null, 'Brennkammer mit CMC-Auskleidung');
    c.add(eTr(latheX([[0.62, 7.25], [0.54, 7.75], [0.36, 8.12], [0.13, 8.36], [0.001, 8.42]]), E), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.22, 0.68, 0.025, 2.45, 1.36 * Math.cos(a), 1.36 * Math.sin(a), { rx: a }); })), E), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [ENGS[1].x + 4.6, ENGS[1].y + 2.0, ENGS[1].z + 0.4],
  text: 'Jeder der vier Pylone trägt ein rund 5,8 t schweres Triebwerk unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff-, Hydraulik- und Zapfluftleitungen sowie Kabel. Die inneren Triebwerke hängen tief und weit vorn, die äusseren höher, weil der Flügel dort durch die V-Stellung schon höher liegt.',
  facts: [['Anzahl', '4'], ['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Zapfluft, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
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
