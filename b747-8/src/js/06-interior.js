/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten nach Boeing (Bild 2.6.1): 2,28 m vor dem Bugrad, 0,53 m neben der Mitte, 8,71 m über Grund. Das Cockpit liegt im Oberdeck.
   Die Einbauten werden in einem örtlichen System gebaut (Auge bei 2,30 / 0,78) und als Ganzes um DX, DY an den richtigen Ort geschoben;
   Rumpfabfragen (halfW, FT, fpt, tOf) rechnen dafür in der Cockpit-Gruppe um. */
const CK = { DX: 3.16, DY: 2.45, panelX: 1.46 + 3.16, eyeX: 5.46, eyeY: 3.23, eyeZ: 0.53, bulk: 4.30 + 3.16, fl: UFLOOR };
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
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPD  VNAV  LNAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEATBELTS ON', 'APU RUNNING', 'FUEL 162.4'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACT RTE 1 LEGS', 'ZRH   VIRGA1A', 'ARTIP  FL350', 'DOH   M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x8dc8ff, clip: true, anchor: [6.2, 3.3, 1.2],
  text: 'The 747 cockpit is on the upper deck, about 8.7 m above the ground. The 747-8 takes over the two-crew cockpit of the 747-400 with six large displays and adds technology from the 777: electronic checklists, a vertical situation display in the navigation display and electronic flight bags. So a short differences course is enough for 747-400 pilots. It is flown with control columns; elevators and rudders hang on control cables, ailerons and spoilers are controlled electrically.',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', '6 large LCDs, as on the 747-400'], ['Controls', 'Control column; cables, ailerons fly-by-wire'], ['Eye reference point', '8.71 m above ground'], ['Rest area', 'Crew rest just behind the cockpit']],
  parts: ['Main instrument panel', 'Glareshield with MCP', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Control columns']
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
  /* Die Haube beginnt erst dort, wo die Rumpfoberseite über ihr liegt, und bleibt 6 cm unter der Haut (sonst sticht sie vor den Scheiben durch die Nase) */
  const gxs = stepsBy(GX0, X + 0.24, 0.06).filter(x => FT(x) - gy(x) > 0.10), gw = x => Math.min(1.5, halfW(x, gy(x) + 0.05, 0.07));
  const P = [gridGeo(gxs, range(-1, 1, 16), (x, u) => [x, gy(x), u * gw(x)], { flip: true })];
  P.push(gridGeo(gxs, range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * gw(x)]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * gw(X + 0.24)]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück */
  const coamY = pchip([[1.10, 0.645], [1.51, 0.64], [1.82, 0.61], [2.41, 0.49], [2.62, 0.47]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05).filter(x => FT(x) - gy(Math.max(GX0, x)) > 0.10), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.04)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, G, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.49, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, G, 'Main instrument panel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.415, 0), mDark, G, 'Mode Control Panel (MCP)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['IAS', '300', 150], ['HDG', '274', 400], ['V/S', '', 590], ['ALT', '35000', 790]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.415, 0); c.add(g, m, G, 'Mode Control Panel (MCP)'); }
  const kinds = [['pfd', 0.80], ['nd', 0.40], ['eicas', 0], ['nd', -0.40], ['pfd', -0.80]], DUY = 0.145;
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.37, 0.27); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(DUY) + 0.006, DUY, k[1]);
    c.add(g, m, G, 'Display ' + ['PFD left', 'ND left', 'EICAS', 'ND right', 'PFD right'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, G, 'Centre pedestal');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, G, 'Lower multifunction display');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, G, 'CDU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, G, 'Thrust levers, flap lever, speed brake lever');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, G, 'Overhead panel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, BK - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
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
    /* Steuerhorn: Säule und hornförmiges Rad */
    const cx = X + 0.52, cy = y0 + 0.68;
    Y.push(rod(V(cx + 0.10, y0, z), V(cx, cy - 0.06, z), 0.03, 8), cyl(0.04, 0.04, 0.07, 'x', cx, cy - 0.04, z, 10));
    const ring = new T.TorusGeometry(0.15, 0.017, 6, 20, PI * 1.25); ring.rotateZ(PI * 0.875 + PI); ring.rotateY(PI / 2); ring.translate(cx + 0.02, cy + 0.02, z); Y.push(ring);
    Y.push(box(0.03, 0.035, 0.28, cx + 0.02, cy - 0.035, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, G, 'Pilot seats'); c.add(merge(S3), mFleece, G, 'Seat cover'); c.add(merge(Y), mDark, G, 'Control columns and pedals');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(BK) - 0.06, v); return [BK, y, u * halfW(BK, y, 0.06)]; }), mWall, G, 'Partition');
  c.add(box(0.03, 1.9, 0.62, BK - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), G, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [40, 0.3, 1.8],
  text: 'The 747 has two passenger decks. On the main deck economy sits 10 abreast (3-4-3), with first class in the nose and business class behind door 1. A straight staircase leads to the upper deck in the hump; on the 747-8 it is 4.1 m longer than on the 747-400 and usually fitted with business class 2-2. Boeing quotes about 410 seats in three classes. New compared with the 747-400 is the 787-style interior with larger overhead bins and LED lighting.',
  facts: [['Seats', 'about 410 in three classes (Boeing)'], ['Economy', '10 abreast, 3-4-3'], ['Cabin width', 'approx. 6.1 m main deck'], ['Upper deck', 'to x 29.8 m, 4.1 m longer than 747-400'], ['In the model', '']],
  parts: ['First class in the nose', 'Business suites', 'Economy seats', 'Staircase to the upper deck', 'Upper deck', 'Overhead bins', 'Galleys and toilets', 'Cabin floors']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [], STR = [];
  /* Breite an der schmaleren der beiden Kanten: im Heck wird der Rumpf nach unten enger, die Unterseite des Bodens stach dort durch die Haut */
  const fw = x => Math.min(halfW(x, y0, 0.05), halfW(x, y0 - 0.05, 0.05));
  F.push(gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0, u * fw(x)], { flip: true }), gridGeo(stepsBy(2.6, 63.8, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * fw(x)]));
  let nb = 0, ne = 0, nf = 0;
  const suite = (x, z, w, y) => { BUS.push(rbox(0.95, 0.12, w, 0.04, x, y + 0.48, z), rbox(0.16, 0.7, w, 0.04, x + 0.42, y + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y + 0.52, z + (z > 0 ? -1 : 1) * (w / 2 + 0.03))); };
  /* First Class in der Nase: Suiten an den Wänden, die der Rumpf zum Bug hin enger werden lässt */
  for (let x = 3.6; x < 8.6; x += 1.45) [1.25, 0.45, -0.45, -1.25].forEach(z => { if (halfW(x, y0 + 0.6) < Math.abs(z) + 0.55) return; suite(x, z, 0.62, y0); nf++; });
  /* Business 1-2-1 hinter Tür 1; links lässt sie Platz für die Treppe */
  for (let x = 10.7; x < 21.4; x += 1.15) [[2.3, 0.62], [0.42, 0.55], [-0.42, 0.55], [-2.3, 0.62]].forEach(q => { const z = q[0]; if (z > 2 && x < 13.6) return; if (Math.abs(z) > 2 && halfW(x, y0 + 0.6) < 2.75) return; suite(x, z, q[1], y0); nb++; });
  /* Economy 3-4-3 */
  const EZ = [2.5, 2.04, 1.58, 0.69, 0.23, -0.23, -0.69, -1.58, -2.04, -2.5];
  const HEAD = [], LEGS = [];
  const seat = (x, z, y) => { ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y + 1.08, z, { rz: -0.12 })); LEGS.push(box(0.4, 0.3, 0.04, x, y + 0.2, z)); };
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; seat(x, z, y0); ne++; }); };
  eco(24.4, 33.9); eco(36.0, 44.9); eco(48.2, 59.6);
  /* Treppe vom Hauptdeck ins Oberdeck, links hinter Tür 1 */
  const NS = 15, SX0 = 10.6, SX1 = 13.3;
  for (let i = 0; i < NS; i++) { const x = lerp(SX0, SX1, i / NS), y = lerp(y0, UFLOOR, (i + 1) / NS); STR.push(box((SX1 - SX0) / NS + 0.01, 0.05, 0.9, x + (SX1 - SX0) / NS / 2, y - 0.025, 2.15)); }
  STR.push(rod(V(SX0, y0 + 0.95, 1.68), V(SX1, UFLOOR + 0.95, 1.68), 0.025, 6));
  /* Oberdeck: Boden, Business 2-2, Decke */
  const yu = UFLOOR, UX0 = 8.2, UX1 = 29.4, UPPER = [], CEIL = [], LED = [];
  UPPER.push(gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu, u * halfW(x, yu, 0.05)], { flip: true }), gridGeo(stepsBy(UX0, UX1, 0.3), [-1, 1], (x, u) => [x, yu - 0.06, u * halfW(x, yu, 0.05)]));
  for (let x = 14.2; x < 28.4; x += 1.25) [1.05, 0.5, -0.5, -1.05].forEach(z => { if (halfW(x, yu + 0.7) < Math.abs(z) + 0.32) return; BUS.push(rbox(0.6, 0.12, 0.5, 0.04, x, yu + 0.46, z), rbox(0.14, 0.72, 0.5, 0.04, x + 0.34, yu + 0.84, z, { rz: -0.15 })); nb++; });
  const uc = x => Math.min(FT(x) - 0.30, yu + 2.05);
  CEIL.push(gridGeo(stepsBy(9.8, UX1, 0.4), range(-1, 1, 8), (x, u) => [x, uc(x), u * Math.max(0, halfW(x, uc(x), 0.12))], { flip: true }));
  /* Gepäckfächer und Decke im Hauptdeck: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 10.4, XB1 = 60.2, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[2.85, 1.60], [2.40, 1.60], [2.12, 1.66], [1.98, 1.82], [1.96, 2.04], [2.05, 2.17], [2.30, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  LED.length = 0;
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg, sg > 0 ? 13.6 : XB0));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(2.05, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 2.03 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  /* Bordküchen und Toiletten an den Türen */
  [[9.0, 0.6], [22.2, 0.9], [23.7, 0.7], [35.4, 0.9], [45.4, 0.9], [47.2, 0.7], [62.2, 1.4]].forEach(q => GAL.push(box(q[1], 1.95, 2.0, q[0], y0 + 0.98, 0)));
  GAL.push(box(0.9, 1.9, 1.6, 29.0, yu + 0.95, 0));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Main deck cabin floor');
  c.add(merge(UPPER), c.m(0x39414f, { rough: 0.95, side: T.DoubleSide }), null, 'Upper deck');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'First and business seats');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy seats'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Headrests'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Seat frames');
  c.add(merge(STR), c.m(0x8a8f96, { metal: 0.4, rough: 0.5 }), null, 'Staircase to the upper deck');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Cabin ceiling');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Overhead bins');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED light strips');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Galleys and toilets');
  c.nb = nb; c.ne = ne; c.nf = nf; c.facts[4][1] = nf + ' First, ' + nb + ' Business, ' + ne + ' Economy = ' + (nf + nb + ne) + ' Seats';
})();

c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.2, 1.0],
  text: 'Under the main deck are a forward and an aft cargo hold for containers and pallets and a bulk compartment for loose baggage. LD-1 and LD-3 containers stand two abreast; roller tracks and drive rollers in the floor move them. Between the holds are the centre wing box and the wells of the four main gears. All cargo doors are on the right.',
  facts: [['Forward cargo hold', 'x 11 to 24 m (16 containers in the model)'], ['Aft cargo hold', 'x 41 to 53 m (14 containers in the model)'], ['Bulk', 'aft, for loose baggage and animals'], ['Cargo doors', 'right: 2.64 m forward and aft, 1.12 m bulk']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 11.6; x < 23.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 41.6; x < 52.8; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  /* Frachtboden: folgt an jeder Station der Rumpfbreite auf Höhe seiner Unterkante. Vorher ein Quader mit der Breite aus der Mitte des
     Frachtraums, der vorn und hinten, wo der Rumpf schmaler wird, bis 0,76 m durch die Haut ragte. */
  [[10.8, 24.2], [40.9, 53.5]].forEach(r => { const xs = stepsBy(r[0], r[1], 0.4), cw = x => halfW(x, CFLOOR - 0.055, 0.04);
    Fl.push(gridGeo(xs, [-1, 1], (x, u) => [x, CFLOOR - 0.005, u * cw(x)], { flip: true }), gridGeo(xs, [-1, 1], (x, u) => [x, CFLOOR - 0.055, u * cw(x)])); });
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9 }), null, 'Cargo floor');
})();
