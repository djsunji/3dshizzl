/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten: Cockpitfenster nach der Airbus-Seitenansicht (Scheibenunterkante 6,85 m über Grund), Augpunkt rund 7,15 m über Grund
   (Bodenfreiheit CP1 7,13 m), 1,2 m hinter der Unterkante der Frontscheibe. Das Cockpit liegt zwischen Haupt- und Oberdeck.
   Die Einbauten werden in einem örtlichen System gebaut (Auge bei 2,30 / 0,78) und als Ganzes um DX, DY an den richtigen Ort geschoben;
   Rumpfabfragen (halfW, FT, fpt, tOf) rechnen dafür in der Cockpit-Gruppe um. */
const CK = { DX: 0.75, DY: -0.03, panelX: 1.46 + 0.75, eyeX: 3.05, eyeY: 0.75, eyeZ: 0.53, bulk: 4.30 + 0.75, fl: -0.48 - 0.03 };
const _halfW = halfW, _FT = FT, _fpt = fpt, _tOf = tOf;
/* Anzeigen: einfache Canvas-Bilder im Stil des 777X-Cockpits (PFD, ND, EICAS, Mitte unten Multifunktion) */
function duTex(kind) {
  const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = Math.round(N * 0.72) * 2; const q = cv.getContext('2d'), H = cv.height / 2; q.scale(2, 2);
  q.fillStyle = '#05070a'; q.fillRect(0, 0, N, H);
  if (kind === 'pfd') {
    q.fillStyle = '#2b6fd6'; q.fillRect(70, 20, 116, 66); q.fillStyle = '#8a5a2b'; q.fillRect(70, 86, 116, 66);
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(70, 86); q.lineTo(186, 86); q.stroke();
    q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(100, 88); q.lineTo(120, 88); q.moveTo(136, 88); q.lineTo(156, 88); q.stroke();
    q.fillStyle = '#3a3f46'; q.fillRect(14, 20, 44, 132); q.fillRect(198, 20, 44, 132);
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPEED  ALT CRZ  NAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEAT BELTS', 'APU AVAIL', 'FOB 182.4'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACTIVE/F-PLN', 'LSZH  VEBIT3S', 'VEBIT  FL380', 'OMDB  M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x8dc8ff, clip: true, anchor: [6.2, 3.3, 1.2],
  text: 'The A380 cockpit lies between the main and upper decks, about 7 m above the ground. The pilots fly with sidesticks on the side consoles; in front of each a table with keyboard folds out. Eight identical screens show flight and navigation data, engines and systems; two multifunction displays and keyboards on the centre pedestal replace the old FMS control units, and two onboard information terminals (OIT) on the outside show charts and manuals. The cockpit is so similar to those of the A320 to A350 that pilots can switch with short conversion training (cross crew qualification).',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', '8 large LCDs plus 2 MFD and 2 OIT'], ['Controls', 'Sidestick, Fly-by-Wire'], ['Eye reference point', 'about 7.1 m above ground'], ['Rest area', 'Crew-Rest hinter dem Cockpit']],
  parts: ['Main instrument panel', 'Glareshield with FCU', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Sidesticks and fold-out tables']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const DX = CK.DX, DY = CK.DY, G = new T.Group(); G.position.set(DX, DY, 0); c.g.add(G);
  const halfW = (x, y, i) => _halfW(x + DX, y + DY, i), FT = x => _FT(x + DX) - DY, tOf = (x, y, sd) => _tOf(x + DX, y + DY, sd);
  const fpt = (x, t, o) => { const p = _fpt(x + DX, t, o); return [p[0] - DX, p[1] - DY, p[2]]; };
  const y0 = CK.fl - DY, X = CK.panelX - DX, E = CK.eyeX - DX, BK = CK.bulk - DX;
  c.add(gridGeo(stepsBy(1.15, BK, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, G, 'Cockpit floor');
  /* Blendschutz: Haube von der Scheibenunterkante bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.24, gy = x => lerp(0.505, 0.535, (x - GX0) / (X + 0.24 - GX0)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück.
     Stützpunkte = Unterkante der Scheiben aus CW_PTS (Frontscheibe, dann Schiebefenster) plus 4 cm, örtlich (x - DX, y - DY).
     fpt(…, -0.03) liegt 3 cm innerhalb der Haut (negativer Abstand zeigt nach innen). */
  const coamY = pchip([[1.10, 0.53], [1.65, 0.57], [1.80, 0.64], [1.95, 0.50], [2.25, 0.35], [2.62, 0.34]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, G, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.49, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, G, 'Main instrument panel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.415, 0), mDark, G, 'Flight Control Unit (FCU)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['SPD', '300', 150], ['HDG', '274', 400], ['ALT', '38000', 640], ['V/S', '-----', 850]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.415, 0); c.add(g, m, G, 'Flight Control Unit (FCU)'); }
  /* Die äusseren Bordrechner-Bildschirme (OIT) sind kleiner und sitzen so weit aussen, wie die schmale Nase es erlaubt */
  const DUY = 0.145, OY = DUY - 0.03, OZ = halfW(px(OY + 0.10), OY + 0.10, 0.03) - 0.12;
  const kinds = [['mfd', OZ], ['pfd', 0.79], ['nd', 0.395], ['eicas', 0], ['nd', -0.395], ['pfd', -0.79], ['mfd', -OZ]];
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const oit = k[0] === 'mfd', yy = oit ? OY : DUY, g = oit ? new T.PlaneGeometry(0.24, 0.18) : new T.PlaneGeometry(0.36, 0.27); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(yy) + 0.006, yy, k[1]);
    c.add(g, m, G, 'Display ' + ['OIT left', 'PFD left', 'ND left', 'EWD and SD', 'ND right', 'PFD right', 'OIT right'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, G, 'Centre pedestal');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, G, 'Lower multifunction display');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, G, 'Keyboard and cursor control unit (KCCU)'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, G, 'Thrust levers, flap lever, speed brake lever');
  /* Decke des Cockpits: darüber liegen Crew-Rest und Oberdeck, nicht die Rumpfhaut */
  const CKC = 1.62 - DY, cyl2 = x => Math.min(FT(x) - 0.06, CKC);
  c.add(gridGeo(stepsBy(E - 0.6, BK, 0.15), range(-1, 1, 12), (x, u) => [x, cyl2(x), u * halfW(x, cyl2(x), 0.06)], { flip: true }), c.m(0x6c727a, { rough: 0.85, side: T.DoubleSide }), G, 'Cockpit ceiling');
  /* Überkopfpaneel unter der Decke: beginnt wie im Original gleich über der Frontscheibe */
  const oy = x => cyl2(x) - 0.14, OW = x => Math.min(0.42, halfW(x, oy(x), 0.08));
  c.add(gridGeo(stepsBy(E - 0.62, E + 0.82, 0.08), [-1, 1], (x, u) => [x, oy(x), u * OW(x)]), mPanel, G, 'Overhead panel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, BK - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.46 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, G, 'Side consoles with nose wheel steering (tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Sidestick an der Seitenkonsole aussen und Klapptisch mit Tastatur vor dem Piloten */
    const sz = (Math.min(halfW(E - 0.30, YS, 0.04), halfW(E - 0.34, YS + 0.32, 0.04)) - 0.17) * side;
    Y.push(cyl(0.035, 0.05, 0.05, 'y', E - 0.30, YS + 0.025, sz, 12), rod(V(E - 0.30, YS + 0.04, sz), V(E - 0.33, YS + 0.20, sz), 0.022, 8), rbox(0.07, 0.12, 0.05, 0.02, E - 0.335, YS + 0.24, sz));
    Y.push(box(0.36, 0.02, 0.52, X + 0.58, y0 + 0.74, z), box(0.15, 0.012, 0.40, X + 0.56, y0 + 0.755, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, G, 'Pilot seats'); c.add(merge(S3), mFleece, G, 'Seat cover'); c.add(merge(Y), mDark, G, 'Sidesticks, tables and pedals');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(BK) - 0.06, v); return [BK, y, u * halfW(BK, y, 0.06)]; }), mWall, G, 'Partition');
  c.add(box(0.03, 1.9, 0.62, BK - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), G, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [40, 0.3, 1.8],
  text: 'The A380 has two passenger decks along its whole length. The main deck is 6.54 m wide with 10 seats abreast in economy (3-4-3), the upper deck is 5.80 m wide, with 8 seats (2-4-2) or business class. At the front a wide straight staircase links the decks, at the rear a spiral staircase. Airbus counts about 555 seats in three classes; most airlines fit fewer, with suites, bars and showers instead. The A380 is certified for up to 853 passengers.',
  facts: [['Seats', 'about 555 in three classes (Airbus), max. 853'], ['Economy', 'Main deck 10 (3-4-3), upper deck 8 (2-4-2)'], ['Cabin width', 'Main deck 6.54 m, upper deck 5.80 m'], ['Stairs', 'straight at the front, spiral staircase at the rear'], ['In the model', '']],
  parts: ['First Class', 'Business class on the upper deck', 'Economy seats', 'Forward staircase', 'Aft spiral staircase', 'Upper deck', 'Overhead bins', 'Galleys and toilets', 'Cabin floors']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [], STR = [];
  F.push(gridGeo(stepsBy(2.9, 56.4, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(2.9, 56.4, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  let nb = 0, ne = 0, nf = 0;
  const suite = (x, z, w, y) => { BUS.push(rbox(0.95, 0.12, w, 0.04, x, y + 0.48, z), rbox(0.16, 0.7, w, 0.04, x + 0.42, y + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y + 0.52, z + (z > 0 ? -1 : 1) * (w / 2 + 0.03))); };
  /* First Class 1-2-1 im Hauptdeck vorn, hinter der Treppe; Suiten mit Wänden */
  for (let x = 11.0; x < 15.6; x += 1.55) [2.45, 0.5, -0.5, -2.45].forEach(z => { if (halfW(x, y0 + 0.6) < Math.abs(z) + 0.55) return; suite(x, z, 0.70, y0); nf++; });
  for (let x = 18.0; x < 21.2; x += 1.55) [2.45, 0.5, -0.5, -2.45].forEach(z => { suite(x, z, 0.70, y0); nf++; });
  /* Economy 3-4-3 im Hauptdeck */
  const EZ = [2.72, 2.25, 1.78, 0.75, 0.26, -0.26, -0.75, -1.78, -2.25, -2.72], EZU = [2.05, 1.58, 0.75, 0.26, -0.26, -0.75, -1.58, -2.05];
  const HEAD = [], LEGS = [];
  const seat = (x, z, y) => { ECO.push(rbox(0.46, 0.11, 0.44, 0.04, x, y + 0.44, z), rbox(0.09, 0.70, 0.44, 0.035, x + 0.25, y + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y + 1.08, z, { rz: -0.12 })); LEGS.push(box(0.4, 0.3, 0.04, x, y + 0.2, z)); };
  const eco = (xa, xb, y, ZZ) => { for (let x = xa; x < xb; x += 0.81) ZZ.forEach(z => { if (halfW(x, y + 0.9) < Math.abs(z) + 0.32 || halfW(x, y + 0.2) < Math.abs(z) + 0.2) return; seat(x, z, y); ne++; }); };
  eco(22.4, 31.7, y0, EZ); eco(34.1, 43.9, y0, EZ); eco(46.2, 50.6, y0, EZ);
  /* Vordere Treppe: gerade, in der Mitte hinter Tür 1; hintere Wendeltreppe vor Tür 5 */
  const NS = 16, SX0 = 7.4, SX1 = 10.4;
  for (let i = 0; i < NS; i++) { const x = lerp(SX0, SX1, i / NS), y = lerp(y0, UFLOOR, (i + 1) / NS); STR.push(box((SX1 - SX0) / NS + 0.01, 0.05, 1.3, x + (SX1 - SX0) / NS / 2, y - 0.025, 0)); }
  SIDES.forEach(e => STR.push(rod(V(SX0, y0 + 0.95, 0.68 * e), V(SX1, UFLOOR + 0.95, 0.68 * e), 0.025, 6)));
  const SPX = 52.0, SPZ = 0;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 1.6 * PI, y = lerp(y0, UFLOOR, (i + 1) / 18); STR.push(box(0.9, 0.05, 0.32, SPX + 0.55 * Math.cos(a), y - 0.025, SPZ + 0.55 * Math.sin(a), { ry: -a })); }
  STR.push(cyl(0.08, 0.08, UFLOOR - y0 + 1.0, 'y', SPX, (y0 + UFLOOR + 1.0) / 2, SPZ, 10));
  /* Oberdeck auf ganzer Länge: Business 1-2-1 vorn, Economy 2-4-2 hinten */
  const yu = UFLOOR, UX0 = 7.6, UX1 = 56.3, UPPER = [], CEIL = [], LED = [];
  const uw = x => halfW(x, yu, 0.05), holeF = x => x > SX0 - 0.1 && x < SX1 + 0.1;
  UPPER.push(gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu, u * uw(x)], { flip: true }), gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu - 0.06, u * uw(x)]));
  for (let x = 12.0; x < 31.0; x += 1.35) [1.95, 0.5, -0.5, -1.95].forEach(z => { if (halfW(x, yu + 0.7) < Math.abs(z) + 0.36) return; BUS.push(rbox(0.7, 0.12, 0.56, 0.04, x, yu + 0.46, z), rbox(0.14, 0.76, 0.56, 0.04, x + 0.38, yu + 0.86, z, { rz: -0.15 })); nb++; });
  eco(33.0, 39.6, yu, EZU); eco(42.0, 48.4, yu, EZU); eco(53.2, 54.7, yu, EZU);
  const uc = x => Math.min(FT(x) - 0.30, yu + 2.15);
  CEIL.push(gridGeo(stepsBy(UX0 + 0.4, UX1, 0.4), range(-1, 1, 8), (x, u) => [x, uc(x), u * Math.max(0, halfW(x, uc(x), 0.12))], { flip: true }));
  /* Gepäckfächer und Decke im Hauptdeck: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 10.6, XB1 = 56.2, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[3.20, 1.62], [2.70, 1.62], [2.42, 1.68], [2.28, 1.84], [2.26, 2.05], [2.35, 2.17], [2.60, 2.22]], PC = [[0.78, 2.10], [0.86, 1.88], [0.76, 1.74], [0.42, 1.69], [0, 1.68], [-0.42, 1.69], [-0.76, 1.74], [-0.86, 1.88], [-0.78, 2.10]];
  LED.length = 0;
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(2.35, 0.78, u), 2.17 + lerp(0, -0.07, u) + 0.08 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 2.33 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.81 * sg));
  });
  BIN.push(ext(PC, 1));
  /* Bordküchen und Toiletten an den Türen, unten und oben */
  [[5.2, 0.7], [17.0, 0.9], [33.3, 0.9], [45.4, 0.9], [54.3, 0.9], [55.85, 0.8]].forEach(q => GAL.push(box(q[1], 1.95, 2.0, q[0], y0 + 0.98, 0)));
  [[11.1, 0.8], [21.6, 0.9], [40.9, 0.9], [49.9, 0.9], [55.75, 0.9]].forEach(q => GAL.push(box(q[1], 1.9, 1.8, q[0], yu + 0.95, 0)));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Main deck cabin floor');
  c.add(merge(UPPER), c.m(0x39414f, { rough: 0.95, side: T.DoubleSide }), null, 'Upper deck');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'First and business seats');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy seats'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Headrests'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Seat frames');
  c.add(merge(STR), c.m(0x8a8f96, { metal: 0.4, rough: 0.5 }), null, 'Stairs to the upper deck');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Cabin ceiling');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Overhead bins');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED light strips');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Galleys and toilets');
  c.nb = nb; c.ne = ne; c.nf = nf; c.facts[4][1] = nf + ' First, ' + nb + ' Business, ' + ne + ' Economy = ' + (nf + nb + ne) + ' Seats';
})();

c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.2, 1.0],
  text: 'Below the main deck are a forward and an aft cargo hold for containers and pallets and a bulk hold for loose baggage. The LD-3 containers sit two abreast; roller tracks and drive rollers in the floor move them. Between them lie the centre wing box and the bays of the four main gears. All cargo doors are on the right. Because so many passengers sit above, with a full cabin there is less room for cargo below than on a 777.',
  facts: [['Forward cargo hold', 'up to 22 LD-3 (14 in the model)'], ['Aft cargo hold', 'up to 16 LD-3 (12 in the model)'], ['Bulk', 'aft, for loose baggage and animals'], ['Cargo doors', 'right: 2.70 m forward and aft, bulk 0.95 m']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 9.8; x < 21.0; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 39.6; x < 49.2; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  /* Boden folgt der Rumpfbreite: als Quader mit fester Breite ragte er am schmalen Bug (x 9) 0,3 m durch die Haut */
  [[9.0, 21.4], [38.8, 50.4]].forEach(r => Fl.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR - 0.005, u * halfW(x, CFLOOR - 0.005, 0.04)])));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9, side: T.DoubleSide }), null, 'Cargo floor');
})();
