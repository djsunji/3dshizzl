/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passagierkabine', short: 'Kabine', cat: 'Kabine und Fracht', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [14, 1.7, 0.5],
  text: 'Die Beispielkabine hat vorn 12 Sitze der ersten Klasse in 2-2-Anordnung und dahinter Economy-Sitze in 3-3 mit 79 cm (31 in) Sitzabstand. Vorn liegen Bordküche und Waschraum, hinten zwei Waschräume und eine zweite Küche. Die Reihe am Notausstieg über dem Flügel hat mehr Abstand. Boeing bot die -200 zunächst mit offenen Hutablagen an; geschlossene Gepäckfächer kamen mit dem «Advanced»-Innenraum. Die Notausgänge erlauben höchstens 136 Passagiere (Evakuierung in 90 Sekunden).',
  facts: [['Typisch', '97–130 Sitze, zwei Klassen ca. 100'], ['Höchstzahl', '136 Sitze (Notausgänge)'], ['Kabinenbreite', '3,53 m'], ['Sitzbreite Economy', 'ca. 43 cm (17 in)'], ['Gangbreite', 'ca. 50 cm']],
  parts: ['Kabinenboden', 'Business-Sitze', 'Economy-Sitze', 'Gepäckfächer', 'Deckenbeleuchtung', 'Bordküchen', 'Waschräume', 'Klassentrennung']
});
const CABIN = { j: 0, y: 0 };
(function () {
  /* Texturen: Teppich, Gepäckfachklappen mit Fugen und Griffen, Passagier-Service-Einheiten */
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#34445b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(20,28,40,0.5)' : 'rgba(90,110,140,0.35)'; x.fillRect(rr() * w, rr() * h, 2, 2); } x.strokeStyle = 'rgba(120,140,170,0.25)'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, k * 64 + 32); x.lineTo(w, k * 64 + 32); x.stroke(); } });

  const BIN = cvT(256, 256, (x, w, h) => { x.fillStyle = '#efede8'; x.fillRect(0, 0, w, h); x.fillStyle = '#a7aaad'; x.fillRect(0, 0, 3, h); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(3, 0, 6, h); x.fillStyle = '#8f959b'; x.fillRect(w / 2 - 22, h - 70, 44, 11); x.fillStyle = '#5d6369'; x.fillRect(w / 2 - 16, h - 67, 32, 5); x.fillStyle = '#d8d6d0'; x.fillRect(0, h - 24, w, 3); });
  const PSU = cvT(512, 128, (x, w, h) => { x.fillStyle = '#dedcd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c2bc'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    for (let k = 0; k < 3; k++) { const cx = 70 + k * 46; x.fillStyle = '#3a3f45'; x.beginPath(); x.arc(cx, 42, 13, 0, TAU); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(cx, 42, 6, 0, TAU); x.fill(); x.fillStyle = '#9ba1a7'; x.beginPath(); x.arc(cx, 88, 11, 0, TAU); x.fill(); x.fillStyle = '#4c5258'; x.beginPath(); x.arc(cx, 88, 4, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2f35'; x.fillRect(300, 30, 120, 40); x.strokeStyle = '#e9edf0'; x.lineWidth = 3; x.beginPath(); x.arc(334, 50, 12, 0, TAU); x.moveTo(326, 42); x.lineTo(342, 58); x.stroke(); x.strokeRect(372, 44, 30, 12); x.beginPath(); x.moveTo(387, 44); x.lineTo(387, 56); x.stroke(); x.fillStyle = '#9aa0a6'; for (let k = 0; k < 9; k++) x.fillRect(448 + (k % 3) * 14, 34 + (k / 3 | 0) * 14, 8, 8); });
  PSU.repeat.set(1, 1);
  c.add(gridGeo(stepsBy(2.64, 24.4, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.1)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Kabinenboden mit Teppich');
  /* Sitz aus abgerundeten Teilen mit Eckenfarben: Polster, Kopfteil, Armlehnen, Gestell */
  function seatGeo(w, dpt, cFab, cHead, j) {
    const L = [];
    L.push(tint(rbox(dpt, 0.13, w - 0.04, 0.05, 0, 0.47, 0), cFab));
    L.push(tint(rbox(0.12, j ? 0.82 : 0.7, w - 0.03, 0.05, dpt * 0.5 + 0.02, j ? 0.93 : 0.86, 0, { rz: -0.14 }), cFab));
    L.push(tint(rbox(0.05, 0.2, w - 0.1, 0.03, dpt * 0.5 - 0.02, j ? 1.22 : 1.1, 0, { rz: -0.14 }), cHead));
    [-1, 1].forEach(s => { L.push(tint(rbox(dpt * 0.75, j ? 0.12 : 0.05, j ? 0.1 : 0.045, 0.02, 0.02, j ? 0.6 : 0.66, s * (w / 2 - (j ? 0.04 : 0.01))), j ? cFab : 0x8c949c)); L.push(tint(box(0.04, 0.4, 0.035, -0.05, 0.2, s * (w / 2 - 0.08)), 0x6c747c)); });
    return merge(L);
  }
  const putSeats = (geo, list, nm, mat) => { const im = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => { M.makeTranslation(p[0], FLOOR, p[1]); im.setMatrixAt(i, M); }); im.userData.sub = nm; im.receiveShadow = true; c.g.add(im); return list.length; };
  const mS = c.m(0xffffff, { metal: 0, rough: 0.85, vc: true });
  const J = [], Y = [];
  for (let r = 0; r < 3; r++) [-1.25, -0.6, 0.6, 1.25].forEach(z => J.push([6.15 + r * 0.97, z]));
  const zones = [[9.15, 4], [12.45, 1], [14.0, 10]];
  zones.forEach(zn => { for (let r = 0; r < zn[1]; r++) { const x = zn[0] + r * 0.787; [-1.43, -0.95, -0.47, 0.47, 0.95, 1.43].forEach(z => Y.push([x, z])); } });
  CABIN.j = putSeats(seatGeo(0.6, 0.6, 0x1f2c3f, 0x8a6a4a, true), J, 'Sitze erste Klasse (2-2)', mS);
  CABIN.y = putSeats(seatGeo(0.44, 0.46, 0x34507a, 0xe8eaec, false), Y, 'Economy-Sitze (3-3)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.72, 1.10], [1.48, 1.10], [0.60, 1.14], [0.50, 1.26], [0.48, 1.58], [1.20, 1.64], [1.72, 1.64]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.8, 12.9], [13.7, 21.8]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.1)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.31, (p.getY(i) - 1.08) / 0.6);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    const pg = gridGeo(stepsBy(r[0], r[1], 0.5), [0.95, 1.26], (x, z) => [x, 1.10 + (1.48 - z) / 0.88 * 0.04 - 0.006, z * s], { uv: (x, z) => [x / 0.787, (z - 0.95) / 0.31] }); PS.push(pg);
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.66, 0.6 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Gepäckfächer');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passagier-Service-Einheiten');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Deckenbeleuchtung');
  c.add(gridGeo(stepsBy(4.0, 23.6, 0.6), [-0.6, 0.6], (x, z) => [x, 1.78 - (1 - (z / 0.6) * (z / 0.6)) * -0.04, z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32, side: T.DoubleSide }), null, 'Deckenverkleidung');
  /* Bordküchen, Waschräume, Klassentrennung */
  const G = [], Lv = [];
  G.push(rbox(0.55, 1.4, 0.8, 0.03, 3.75, FLOOR + 0.70, -0.68), rbox(0.7, 1.6, 2.0, 0.04, 24.0, FLOOR + 0.80, 0));
  Lv.push(rbox(0.6, 1.4, 0.8, 0.04, 3.80, FLOOR + 0.70, 0.68));
  SIDES.forEach(s => Lv.push(rbox(0.75, 1.66, 0.95, 0.04, 22.30, FLOOR + 0.83, 0.83 * s)));
  c.add(merge(G), c.m(0xbfc6cd, { metal: 0.55, rough: 0.35 }), null, 'Bordküchen');
  c.add(merge(Lv), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Waschräume');
  c.add(merge(SIDES.map(s => box(0.03, 1.3, 1.05, 8.85, FLOOR + 0.65, 1.12 * s))), c.m(0x22344f, { metal: 0, rough: 0.9 }), null, 'Klassentrennung');
})();
byId.kabine.facts.push(['Im Modell', CABIN.j + ' Business + ' + CABIN.y + ' Economy']);

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Frachträume', short: 'Fracht', cat: 'Kabine und Fracht', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [12.4, -1.0, 1.4],
  text: 'Unter dem Kabinenboden liegen vor dem Flügel ein vorderer und dahinter ein hinterer Frachtraum. Sie sind niedrig (rund 1,2 m) und werden von Hand beladen: Koffer und Post liegen lose, gesichert mit Netzen. Container passen nicht hinein, das ist bei allen 737 bis heute so. Die Frachttüren liegen rechts und öffnen nach innen oben. Bei der Advanced-Version konnte ein Zusatztank einen Teil des hinteren Frachtraums belegen.',
  facts: [['Frachtvolumen', 'ca. 24,8 m³ (875 ft³)'], ['Beladung', 'lose (bulk), von Hand'], ['Höhe', 'ca. 1,2 m'], ['Zusatztank', 'optional im hinteren Frachtraum (Advanced)']],
  parts: ['Vorderer Frachtraum', 'Hinterer Frachtraum', 'Loses Gepäck', 'Netze']
});
(function () {
  const F = [], W = [];
  [[6.3, 11.9], [17.6, 22.6]].forEach(r => {
    F.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.05)]));
    W.push(gridGeo(stepsBy(r[0], r[1], 0.4), range(-1.2, PI + 1.2, 24), (x, t) => { const y = lerp(CFLOOR, FLOOR - 0.2, (Math.sin(t) + 1) / 2), s = Math.cos(t) >= 0 ? 1 : -1; return [x, y, halfW(x, y, 0.06) * s]; }));
  });
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Frachtraumboden mit Laderollen');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  [[6.5, 11.7, 58], [17.8, 22.3, 48]].forEach(h => { for (let i = 0; i < h[2]; i++) bags.push(tint(rbox(0.5 + rnd() * 0.25, 0.22 + rnd() * 0.12, 0.34 + rnd() * 0.12, 0.05, h[0] + rnd() * (h[1] - h[0]), CFLOOR + 0.14 + (i % 3) * 0.24, (rnd() - 0.5) * 1.5, { ry: rnd() * 0.6 }), [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a][i % 5])); });
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loses Gepäck');
  c.add(merge([box(0.02, 0.95, 2.0, 11.85, CFLOOR + 0.5, 0), box(0.02, 0.95, 2.0, 17.65, CFLOOR + 0.5, 0)]), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.55 }), null, 'Netze');
  c.add(merge(W), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Frachtraumverkleidung', { recv: false });
})();
