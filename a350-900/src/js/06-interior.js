/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten nach Airbus (Bild 4-4-0): 3,04 m hinter der Nase, 0,53 m neben der Mitte; Höhe aus der Sicht 20° nach unten
   über die Scheibenunterkante, der Boden ist ab 14,20 m vor der Nase sichtbar */
/* Auge des Piloten: 3,04 m hinter der Nase und 0,53 m seitlich (Airbus 4-4-0). Höhe aus «20° nach unten, Boden ab 14,20 m vor der Nase
   sichtbar»: 6,27 m über Grund. Gegenprobe mit der Airbus-Sichtkarte (Bild 4-4-0-991-002): die Scheiben des Modells liegen von hier aus
   im Mittel 1 bis 3 Grad neben den Airbus-Umrissen (fit3/eyefit.py). */
const CK = { panelX: 2.30, eyeX: 3.04, eyeY: 0.87, eyeZ: 0.53, bulk: 4.70, fl: FLOOR };
/* Anzeigen: einfache Canvas-Bilder im Stil des A350-Cockpits (PFD, ND, EWD, Mitte unten SD) */
function duTex(kind) {
  const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = Math.round(N * 0.72) * 2; const q = cv.getContext('2d'), H = cv.height / 2; q.scale(2, 2);
  q.fillStyle = '#05070a'; q.fillRect(0, 0, N, H);
  if (kind === 'pfd') {
    q.fillStyle = '#2b6fd6'; q.fillRect(70, 20, 116, 66); q.fillStyle = '#8a5a2b'; q.fillRect(70, 86, 116, 66);
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(70, 86); q.lineTo(186, 86); q.stroke();
    q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(100, 88); q.lineTo(120, 88); q.moveTo(136, 88); q.lineTo(156, 88); q.stroke();
    q.fillStyle = '#3a3f46'; q.fillRect(14, 20, 44, 132); q.fillRect(198, 20, 44, 132);
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPEED  ALT  NAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEAT BELTS', 'APU AVAIL', 'FOB 104.2'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACTIVE/F-PLN', 'LSZH  VEBIT2W', 'GERSA  FL350', 'WSSS  M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Kabine und Fracht', ata: '31', color: 0x8dc8ff, clip: true, anchor: [4.4, 0.8, 1.4],
  text: 'Das Cockpit der A350 folgt der Airbus-Familie: Fly-by-Wire mit Sidesticks und denselben Steuergesetzen und Abläufen wie in A320 und A330; mit der A330 teilt die A350 sogar die Musterberechtigung (Unterschiedsschulung rund 8 Tage). Sechs gleich grosse 15-Zoll-Bildschirme zeigen PFD, ND, Triebwerks- und Warnanzeige (EWD) und die Systemseiten (SD); bedient wird über Tastatur und Trackball (KCCU). Head-up-Displays gibt es als Option.',
  facts: [['Besatzung', '2 Piloten, 2 Beobachterplätze'], ['Anzeigen', '6 LCD zu je 15 Zoll'], ['Steuerung', 'Sidestick, Fly-by-Wire'], ['Bedienung', 'KCCU: Tastatur mit Trackball'], ['Musterberechtigung', 'gemeinsam mit der A330']],
  parts: ['Hauptinstrumententafel', 'Blendschutz mit FCU', 'Mittelkonsole mit Schubhebeln', 'Überkopfpaneel', 'Pilotensitze', 'Sidesticks']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const y0 = CK.fl, X = CK.panelX, E = CK.eyeX;
  c.add(gridGeo(stepsBy(1.95, CK.bulk, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, null, 'Cockpitboden');
  /* Blendschutz: Haube knapp unter der Unterkante der Frontscheibe bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.92, gy = x => lerp(0.515, 0.40, clamp((x - GX0) / (X + 0.24 - GX0), 0, 1)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante (1,5 cm): unter den Scheiben liegt kein helles Wandstück.
     Stützpunkte = Unterkanten von Frontscheibe, Seitenfenster und hinterem Fenster (02-fuselage CW_PTS) */
  const coamY = pchip([[1.92, 0.545], [2.06, 0.57], [2.20, 0.60], [2.33, 0.625], [2.42, 0.62], [2.50, 0.575], [2.57, 0.545], [2.67, 0.512], [2.77, 0.477], [2.87, 0.456], [2.95, 0.452], [3.02, 0.47], [3.09, 0.50], [3.17, 0.46], [3.27, 0.46], [3.37, 0.475], [3.47, 0.495], [3.57, 0.53], [3.70, 0.60]]);
  /* endet unter dem Pfosten zwischen Schiebefenster und hinterem Fenster: unter dem hinteren Fenster nur die helle Wand (vorher schwarzer Keil) */
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.95, 3.08, 0.025), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, null, 'Blendschutz');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.38, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, null, 'Hauptinstrumententafel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.445, 0), mDark, null, 'Flight Control Unit (FCU)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['SPD', '300', 150], ['HDG', '274', 400], ['ALT', '35000', 620], ['V/S', '-----', 850]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.445, 0); c.add(g, m, null, 'Flight Control Unit (FCU)'); }
  const kinds = [['pfd', 0.82], ['nd', 0.41], ['eicas', 0], ['nd', -0.41], ['pfd', -0.82]], DY = 0.20;
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.38, 0.29); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(DY) + 0.006, DY, k[1]);
    c.add(g, m, null, 'Anzeige ' + ['PFD links', 'ND links', 'EWD', 'ND rechts', 'PFD rechts'][i]);
  });
  /* Mittelkonsole mit Systemanzeige (SD), KCCU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, null, 'Mittelkonsole');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, null, 'Systemanzeige (SD)');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, null, 'KCCU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, null, 'Schubhebel, Klappenhebel, Bremsklappenhebel');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, null, 'Überkopfpaneel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, CK.bulk - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, null, 'Seitenkonsolen mit Bugradsteuerung (Tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Sidestick auf der Seitenkonsole aussen neben dem Piloten, davor der Klapptisch */
    const sx = E - 0.12, sz = (halfW(sx, YS, 0.03) - 0.16) * side;
    Y.push(cyl(0.05, 0.06, 0.04, 'y', sx, YS + 0.02, sz, 12), rod(V(sx, YS + 0.03, sz), V(sx - 0.02, YS + 0.20, sz), 0.016, 8), rbox(0.07, 0.12, 0.05, 0.02, sx - 0.025, YS + 0.25, sz, { rz: 0.15 }));
    Y.push(box(0.30, 0.02, 0.44, X + 0.48, y0 + 0.74, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, null, 'Pilotensitze'); c.add(merge(S3), mFleece, null, 'Sitzbezug'); c.add(merge(Y), mDark, null, 'Sidesticks, Klapptische und Pedale');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(CK.bulk) - 0.06, v); return [CK.bulk, y, u * halfW(CK.bulk, y, 0.06)]; }), mWall, null, 'Trennwand');
  c.add(box(0.03, 1.9, 0.62, CK.bulk - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), null, 'Cockpittür');
})();

c = comp({
  id: 'kabine', name: 'Kabine', short: 'Kabine', cat: 'Kabine und Fracht', ata: '25', color: 0x4f8fd8, clip: true, anchor: [30, 0.3, 1.8],
  text: 'Die A350-900 hat typisch 300 bis 350 Sitze in zwei oder drei Klassen, zugelassen sind bis 440. Die Economy sitzt 9 nebeneinander (3-3-3) mit rund 18 Zoll Sitzbreite; die Business Class meist in Suiten 1-2-1 mit direktem Gangzugang. Weil der CFK-Rumpf kaum ermüdet und nicht korrodiert, darf die Kabinendruckhöhe höchstens 6 000 ft betragen und die Luft feuchter sein; dazu kommen LED-Licht mit Farbstimmungen und grosse Gepäckfächer.',
  facts: [['Sitze', '300–350 typisch, höchstens 440'], ['Economy', '9 nebeneinander, 3-3-3'], ['Kabinenbreite', '5,61 m'], ['Kabinenhöhe (Druck)', 'höchstens 6 000 ft'], ['Im Modell', '']],
  parts: ['Business-Suiten', 'Economy-Sitze', 'Gepäckfächer', 'Bordküchen und Toiletten', 'Kabinenboden']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [];
  F.push(gridGeo(stepsBy(CK.bulk, 56.0, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(CK.bulk, 56.0, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  /* Business: 1-2-1 Suiten */
  let nb = 0, ne = 0;
  for (let x = 9.0; x < 17.6; x += 1.12) [[2.2, 0.62], [0.40, 0.55], [-0.40, 0.55], [-2.2, 0.62]].forEach(q => { const z = q[0]; if (Math.abs(z) > 2 && halfW(x, y0 + 0.6) < 2.65) return; BUS.push(rbox(0.95, 0.12, q[1], 0.04, x, y0 + 0.48, z), rbox(0.16, 0.7, q[1], 0.04, x + 0.42, y0 + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y0 + 0.52, z + (z > 0 ? -1 : 1) * (q[1] / 2 + 0.03))); nb++; });
  /* Economy 3-3-3 */
  const EZ = [2.34, 1.88, 1.42, 0.46, 0, -0.46, -1.42, -1.88, -2.34];
  const HEAD = [], LEGS = [];
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y0 + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y0 + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y0 + 1.08, z, { rz: -0.12, seg: 1 })); LEGS.push(box(0.05, 0.38, 0.05, x, y0 + 0.19, z)); ne++; }); };
  eco(20.6, 36.3); eco(39.7, 50.9);
  /* Gepäckfächer und Decke: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 8.4, XB1 = 54.6, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[2.63, 1.60], [2.21, 1.60], [1.94, 1.66], [1.80, 1.82], [1.78, 2.04], [1.87, 2.17], [2.11, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  const CEIL = [], LED = [];
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(1.87, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 1.85 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  [XB0, XB1].forEach(x => { BIN.push(box(0.04, 0.44, 1.5, x, y0 + 1.90, 0)); const zo = Math.min(2.62, halfW(x, y0 + 2.22, 0.07)); SIDES.forEach(sg => BIN.push(box(0.04, 0.6, zo - 1.80, x, y0 + 1.92, (zo + 1.80) / 2 * sg))); });
  /* Bordküchen und Toiletten an den Türen */
  [[5.25, 1.0], [7.85, 0.7], [20.0, 0.8], [36.75, 0.8], [39.1, 0.7], [51.4, 0.8], [54.3, 1.2]].forEach(q => GAL.push(box(q[1], 1.95, 1.3, q[0], y0 + 0.98, 0)));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Kabinenboden');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'Business-Suiten');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy-Sitze'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Kopfstützen'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Sitzgestelle');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Kabinendecke');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Gepäckfächer');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED-Lichtbänder');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Bordküchen und Toiletten');
  c.nb = nb; c.ne = ne; c.facts[4][1] = nb + ' Business-Suiten, ' + ne + ' Economy-Sitze';
})();

c = comp({
  id: 'fracht', name: 'Frachträume', short: 'Fracht', cat: 'Kabine und Fracht', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [14, -2.0, 1.0],
  text: 'Unter dem Kabinenboden liegen ein vorderer und ein hinterer Frachtraum für Container und Paletten sowie ein Bulk-Raum für loses Gepäck. Die Standard-Container LD3 stehen zu zweit nebeneinander; Rollenbahnen und Antriebsrollen im Boden bewegen sie. Zwischen den Räumen liegen der Mittelflügelkasten und die Fahrwerksschächte.',
  facts: [['Vorderer Frachtraum', 'bis 20 LD3 (im Modell 20)'], ['Hinterer Frachtraum', 'bis 16 LD3 (im Modell 14)'], ['Bulk', 'hinten links, für loses Gepäck und Tiere'], ['Frachttüren', 'rechts vorn und hinten 2,40 × 1,76 m, Bulk links']],
  parts: ['Vorderer Frachtraum', 'Hinterer Frachtraum', 'Bulk-Frachtraum', 'LD3-Container', 'Frachtboden']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let i = 0, x = 7.3; i < 10; i++, x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let i = 0, x = 37.0; i < 7; i++, x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  Fl.push(box(16.2, 0.05, 2 * halfW(6.5, CFLOOR - 0.06), 14.6, CFLOOR - 0.03, 0), box(13.6, 0.05, 2 * halfW(50.0, CFLOOR - 0.06), 43.2, CFLOOR - 0.03, 0));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'LD3-Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9 }), null, 'Frachtboden');
})();
