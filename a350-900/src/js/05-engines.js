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
  id: 'gondel', name: 'Triebwerksgondel', short: 'Gondel', cat: 'Triebwerke', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'Die Gondel des Trent XWB ist knapp 4 m dick, fast so viel wie der Rumpf eines A320 (3,95 m). Vorn der Einlauf mit beheizter Lippe, dann die Fanhauben, die sich zur Wartung nach oben klappen lassen, hinten die Schubumkehr: Eine Schiebehülse fährt nach hinten und legt Gitter frei, Klappen sperren den Nebenstromkanal und lenken die Luft schräg nach vorn. Innen läuft die Kernverkleidung bis zur Kerndüse, aus der der zentrale Konus ragt.',
  facts: [['Aussendurchmesser', 'ca. 3,94 m'], ['Länge', '6,06 m bis zur Fandüse, 8,1 m bis zur Konusspitze'], ['Fandurchmesser', '3,00 m (118 in)'], ['Schubumkehr', 'Schiebehülse mit Gittern, nur im Nebenstrom'], ['Achse', '10,50 m neben der Rumpfmitte, 21,97 m hinter der Nase']],
  parts: ['Einlauf', 'Fanhauben', 'Schubumkehr-Schiebehülse', 'Umlenkgitter', 'Kernverkleidung', 'Kerndüse']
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
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fanhaube'); c.add(eTr(latheX([[1.64, 0.07], [1.70, 0.0], [1.78, 0.07], [1.83, 0.24]]), side), mLip, null, 'Einlauflippe (beheizt)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Einlaufkanal');
    c.add(eTr(latheX([[1.54, 2.4], [1.56, 4.6]]), side), mIn, null, 'Nebenstromkanal');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Schubumkehr-Schiebehülse'); c.add(eTr(latheX([[1.48, 6.06], [1.55, 5.0], [1.58, 4.7], [1.80, 4.66]]), side), mIn, E.sleeve, 'Schubumkehr, Innenseite');
    c.add(eTr(cyl(1.70, 1.70, 0.62, 'x', 4.97, 0, 0, 48, true), side), mCas, null, 'Umlenkgitter');
    const core = [];
    stepsBy(2.2, 6.65, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Kernverkleidung'); c.add(eTr(latheX([[0.74, 6.65], [0.70, 6.52], [0.66, 6.0]]), side), mC, null, 'Kerndüse');
    /* Wirbelbleche (Chines) beidseits oben an der Fanhaube: halten bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [0.62, PI - 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.6, 3.1, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mLip, null, 'Wirbelblech (Chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent XWB Triebwerk', short: 'Trent XWB', cat: 'Triebwerke', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.4, YE - 0.7, ZE - 1.1],
  text: 'Das Rolls-Royce Trent XWB ist das einzige Triebwerk für die A350. Wie alle Trents hat es drei Wellen: Der Fan sitzt auf der Niederdruckwelle (6 Turbinenstufen), dahinter laufen ein 8-stufiger Mitteldruckverdichter mit 2 Turbinenstufen und ein 6-stufiger Hochdruckverdichter mit einer einzigen Turbinenstufe. Drei kürzere Wellen statt zwei langer halten das Triebwerk steif und erlauben jeder Stufengruppe ihre beste Drehzahl. Die 22 Fanschaufeln sind hohle, diffusionsgeschweisste Titanschaufeln.',
  facts: [['Schub (A350-900)', 'XWB-84: 84 200 lbf (375 kN)'], ['Fan', '3,00 m, 22 Titan-Hohlschaufeln'], ['Verdichter', '8 MD- + 6 HD-Stufen'], ['Turbine', '1 HD + 2 MD + 6 ND'], ['Gesamtdruckverhältnis', 'ca. 50:1'], ['Nebenstromverhältnis', 'ca. 9,3:1'], ['Wellen', 'drei (Fan, MD, HD)']],
  parts: ['Fan und Spinner', 'Leitschaufeln', 'Mitteldruckverdichter', 'Hochdruckverdichter', 'Brennkammer', 'Hochdruckturbine', 'Mitteldruckturbine', 'Niederdruckturbine', 'Schubdüsenkonus']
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
    const fb = merge(B); c.add(fb, mFan, fan, 'Fanschaufeln (22, Titan hohl)');
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.50, EG.Rf - 0.01, u), ch = lerp(0.50, 0.62, Math.sin(u * PI * 0.8)), tw = lerp(0.95, 0.40, u), sw = 0.14 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + s * Math.sin(tw) / r), r * Math.sin(a + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Vorderkanten der Fanschaufeln');
    const sp = latheX([[0.001, 0.80], [0.17, 0.93], [0.32, 1.12], [0.44, 1.38], [0.50, 1.65], [0.52, 1.95]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.86, 1.55, u), r = [[0.80, 0.001], [0.93, 0.17], [1.12, 0.32], [1.38, 0.44], [1.65, 0.50]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0x1b1e22, { rough: 0.6 }), fan, 'Spinner-Spirale');
    /* Niederdruckwelle: Fan vorn, ND-Turbine (6 Stufen) hinten. Mittel- und Hochdruckwelle drehen schneller (zweite Gruppe). */
    const LP = [], IP = [], HP = [];
    for (let i = 0; i < 6; i++) { const x = 5.25 + i * 0.18, r = 0.56 + i * 0.03; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 4.9, 'x', 3.75, 0, 0, 16));
    c.add(merge(LP.slice(0, 6)), mHot, fan, 'Niederdruckturbine, 6 Stufen'); c.add(LP[6], mShaft, fan, 'Niederdruckwelle');
    for (let i = 0; i < 8; i++) { const x = 2.35 + i * 0.11, r = lerp(0.74, 0.56, i / 7); IP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    IP.push(cyl(0.48, 0.42, 0.9, 'x', 2.75, 0, 0, 24, true));
    c.add(merge(IP), mDisk, hp, 'Mitteldruckverdichter, 8 Stufen');
    for (let i = 0; i < 6; i++) { const x = 3.35 + i * 0.12, r = lerp(0.52, 0.40, i / 5); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.38, 0.46, 0.8, 'x', 3.65, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'Hochdruckverdichter, 6 Stufen');
    c.add(merge([cyl(0.50, 0.50, 0.08, 'x', 4.62, 0, 0, 36), cyl(0.18, 0.18, 1.4, 'x', 3.9, 0, 0, 16)]), mHot, hp, 'Hochdruckturbine, 1 Stufe');
    c.add(merge([cyl(0.53, 0.53, 0.07, 'x', 4.82, 0, 0, 36), cyl(0.55, 0.55, 0.07, 'x', 4.98, 0, 0, 36)]), mHot, hp, 'Mitteldruckturbine, 2 Stufen');
    c.add(eTr(lathe([[0.44, 4.15], [0.58, 4.22], [0.62, 4.42], [0.54, 4.56], [0.46, 4.56], [0.42, 4.40], [0.44, 4.15]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Ringbrennkammer');
    c.add(eTr(latheX([[0.58, 6.3], [0.56, 6.75], [0.48, 7.2], [0.32, 7.65], [0.12, 7.98], [0.001, 8.1]]), side), mPlug, null, 'Schubdüsenkonus');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.20, 0.62, 0.022, 2.2, 1.20 * Math.cos(a), 1.20 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Leitschaufeln (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Triebwerksaufhängung (Pylon)', short: 'Pylon', cat: 'Triebwerke', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'Der Pylon trägt das rund 7,3 t schwere Triebwerk unter dem Flügel und leitet Schub, Gewicht und Kreiselkräfte in den Flügelkasten. In ihm laufen Kraftstoff-, Hydraulik- und Zapfluftleitungen sowie Kabel. Damit der grosse Fan genug Bodenfreiheit hat, sitzt das Trent XWB weit vor der Flügelvorderkante und hoch, eng an den Flügel gekoppelt.',
  facts: [['Anschluss', 'vorderer und hinterer Beschlag am Flügelkasten'], ['Leitungen', 'Kraftstoff, Hydraulik, Zapfluft, Strom'], ['Brandschott', 'trennt Triebwerk und Flügel']], parts: ['Pylon-Kasten', 'Aerodynamische Verkleidung', 'Brandschott']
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
