/* ====================== COCKPIT DER 737-200: RUNDINSTRUMENTE, STEUERHÖRNER, TRIMMRÄDER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Rundinstrumente werden je nach Zustand neu gezeichnet. Augpunkt des Kapitäns lokal ca. (2.92, 1.0, 0.53), in der Welt um (CKX, CKY) verschoben. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#4d5a52', CKPAN2 = '#3f4a44';                 // klassisches Boeing-Grau-Grün der 60er-Jahre
const CFL = FLOOR;
/* Das Cockpit ist lokal gebaut und als Ganzes nach vorn und unten gesetzt (Fotoabgleich: Frontscheibe ab 1,6 m hinter der Nase, Unterkante 0,47 m über der Rumpfmitte) */
const CKX = -0.40, CKY = -0.22;
const hW = (x, y, i) => halfW(x + CKX, y + CKY, i), yZ = (x, z) => yOfZ(x + CKX, z, true) - CKY;
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.05, 0.7, 0.8],
  text: 'A classic 1960s cockpit: round dials instead of screens, control columns with cables instead of sidesticks. In front of each pilot is the "T" of airspeed indicator, attitude indicator (ADI), altimeter and below them the heading indicator (HSI); plus vertical speed indicator and radio magnetic indicator (RMI). In the middle are the engine instruments: engine pressure ratio EPR (the thrust parameter on the JT8D), N1, exhaust gas temperature EGT, N2 and fuel flow, next to them the flap indicator and gear lever. On the pedestal are the thrust and reverse levers, flap and speed brake levers and the large trim wheels, which visibly turn when trimming. Many early -200s still had a third seat for the flight engineer; in the two-crew cockpit the overhead panel takes over his switches.',
  facts: [['Crew', '2 pilots (early operators: plus flight engineer)'], ['Displays', 'Round dials, electromechanical'], ['Controls', 'Control columns, cables, hydraulic power control units'], ['Autopilot', 'Sperry SP-77 or SP-177'], ['Navigation', '2 VOR/ILS, ADF, DME; later INS or Doppler']],
  parts: ['Instrument panel', 'Round dials', 'Glareshield with autopilot', 'Centre pedestal', 'Thrust levers', 'Trim wheels', 'Control columns', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x4d5a52, { metal: 0.1, rough: 0.7 }), SD: c.m(0x3a443f, { metal: 0.1, rough: 0.75 }), G: c.m(0x1e2124, { metal: 0.05, rough: 0.88 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], rev: [], sb: null, flap: null, trim: [], yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
/* Rundinstrument: Gehäuse, Skala, Zeiger; f(v) -> Winkel (0 = oben, im Uhrzeigersinn) */
function bezel(x, X, Y, r) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, Y, r + 3.5, 0, TAU); x.fill(); x.strokeStyle = '#6b726d'; x.lineWidth = 1.2; x.stroke(); x.fillStyle = '#0b0c0d'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { x.fillStyle = '#2b2f2c'; x.beginPath(); x.arc(X + q[0] * (r + 2), Y + q[1] * (r + 2), 1.4, 0, TAU); x.fill(); }); }
function needle(x, X, Y, a, r, col, w) { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = col || '#f3f3ee'; x.beginPath(); x.moveTo(-(w || 1.4), 4); x.lineTo(0, -r); x.lineTo(w || 1.4, 4); x.closePath(); x.fill(); x.restore(); x.fillStyle = '#333'; x.beginPath(); x.arc(X, Y, 2.2, 0, TAU); x.fill(); }
function dialG(x, X, Y, r, o) {
  bezel(x, X, Y, r);
  const a0 = o.a0, a1 = o.a1, f = v => a0 + (a1 - a0) * (v - o.min) / (o.max - o.min);
  if (o.arcs) o.arcs.forEach(q => { x.strokeStyle = q[2]; x.lineWidth = 2.2; x.beginPath(); x.arc(X, Y, r - 2.5, f(q[0]) - PI / 2, f(q[1]) - PI / 2); x.stroke(); });
  for (let v = o.min; v <= o.max + 1e-6; v += o.minor) { const a = f(v) - PI / 2, big = Math.abs(v / o.major - Math.round(v / o.major)) < 1e-6; x.strokeStyle = '#e9ebe6'; x.lineWidth = big ? 1.2 : 0.6; x.beginPath(); x.moveTo(X + Math.cos(a) * (r - (big ? 6 : 3.5)), Y + Math.sin(a) * (r - (big ? 6 : 3.5))); x.lineTo(X + Math.cos(a) * (r - 1), Y + Math.sin(a) * (r - 1)); x.stroke(); if (big && o.lab) { ptxt(x, o.lab(v), X + Math.cos(a) * (r - 12), Y + Math.sin(a) * (r - 12), r * 0.2, '#e9ebe6', 'center', 600); } }
  if (o.title) ptxt(x, o.title, X, Y + r * 0.42, r * 0.2, '#cfd3cc', 'center', 600);
  if (o.dig != null) { x.fillStyle = '#000'; x.fillRect(X - r * 0.42, Y - r * 0.62, r * 0.84, r * 0.26); ptxt(x, o.dig, X, Y - r * 0.49, r * 0.22, '#f0f0ea', 'center', 500, MONO); }
  if (o.v != null) needle(x, X, Y, f(clamp(o.v, o.min, o.max)), r - 4, o.col);
  if (o.flag) { x.fillStyle = '#d8382c'; x.fillRect(X + r * 0.2, Y + r * 0.1, r * 0.5, r * 0.2); ptxt(x, 'OFF', X + r * 0.45, Y + r * 0.2, r * 0.16, '#fff', 'center', 700); }
}
/* Künstlicher Horizont (ADI) und Kurskreisel (HSI) */
function adi(x, X, Y, r, s) {
  bezel(x, X, Y, r); x.save(); x.beginPath(); x.arc(X, Y, r - 1, 0, TAU); x.clip();
  x.translate(X, Y); x.rotate(-s.roll * D2R); const py = s.pitch * r / 30;
  x.fillStyle = '#3f8fd0'; x.fillRect(-2 * r, -2 * r + py, 4 * r, 2 * r); x.fillStyle = '#7a5130'; x.fillRect(-2 * r, py, 4 * r, 2 * r);
  x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath(); x.moveTo(-2 * r, py); x.lineTo(2 * r, py); x.stroke();
  for (let p = -20; p <= 20; p += 5) if (p) { const y = py - p * r / 30, w = p % 10 ? r * 0.12 : r * 0.25; x.beginPath(); x.moveTo(-w, y); x.lineTo(w, y); x.stroke(); }
  x.restore();
  x.strokeStyle = '#ffb21f'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(X - r * 0.55, Y); x.lineTo(X - r * 0.18, Y); x.lineTo(X - r * 0.1, Y + r * 0.08); x.moveTo(X + r * 0.55, Y); x.lineTo(X + r * 0.18, Y); x.lineTo(X + r * 0.1, Y + r * 0.08); x.stroke();
  x.fillStyle = '#ffb21f'; x.fillRect(X - 1.5, Y - 1.5, 3, 3);
  if (s.fd) { x.strokeStyle = MAG; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X - r * 0.4, Y - s.fdp * 2); x.lineTo(X + r * 0.4, Y - s.fdp * 2); x.moveTo(X + s.fdr * 2, Y - r * 0.4); x.lineTo(X + s.fdr * 2, Y + r * 0.4); x.stroke(); }
  ptxt(x, 'ATT', X - r * 0.75, Y - r * 0.8, r * 0.14, '#cfd3cc');
}
function hsi(x, X, Y, r, s) {
  bezel(x, X, Y, r); x.save(); x.translate(X, Y); x.rotate(-s.hdg * D2R);
  for (let h = 0; h < 360; h += 5) { const a = h * D2R - PI / 2, big = h % 10 === 0; x.strokeStyle = '#eee'; x.lineWidth = big ? 1 : 0.6; x.beginPath(); x.moveTo(Math.cos(a) * (r - (big ? 6 : 4)), Math.sin(a) * (r - (big ? 6 : 4))); x.lineTo(Math.cos(a) * (r - 1), Math.sin(a) * (r - 1)); x.stroke(); if (h % 30 === 0) { x.save(); x.rotate(h * D2R); ptxt(x, h === 0 ? 'N' : h === 90 ? 'E' : h === 180 ? 'S' : h === 270 ? 'W' : String(h / 10), 0, -r + 12, r * 0.17, '#eee'); x.restore(); } }
  x.rotate(s.crs * D2R); x.strokeStyle = '#ffd21f'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -r + 14); x.lineTo(0, -r * 0.45); x.moveTo(0, r * 0.45); x.lineTo(0, r - 14); x.stroke();
  x.strokeStyle = MAG; x.beginPath(); x.moveTo(s.dev * r * 0.12, -r * 0.42); x.lineTo(s.dev * r * 0.12, r * 0.42); x.stroke();
  x.restore(); x.fillStyle = '#eee'; x.beginPath(); x.moveTo(X, Y - r - 1); x.lineTo(X - 3, Y - r - 6); x.lineTo(X + 3, Y - r - 6); x.fill();
  x.strokeStyle = '#ffb21f'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y - 8); x.lineTo(X, Y + 9); x.moveTo(X - 7, Y - 1); x.lineTo(X + 7, Y - 1); x.moveTo(X - 3.5, Y + 8); x.lineTo(X + 3.5, Y + 8); x.stroke();
}
/* ---------- Instrumentenbrett: 2,10 m breit, 0,60 m hoch ---------- */
const MIPW = 2100, MIPH = 600, MIPK = LOW ? 1.0 : 1.6;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.36, MIP_X1 = 2.45, MIP_Y0 = 0.68, MIP_Y1 = 0.08, MIP_Z = 0.90;
function drawMIP(s) {
  const x = MIPC.x; x.fillStyle = CKPAN; x.fillRect(0, 0, MIPW, MIPH);
  x.fillStyle = CKPAN2; x.fillRect(820, 0, 460, MIPH);
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; [[20, 10, 780, 560], [820, 10, 460, 560], [1300, 10, 780, 560]].forEach(r => x.strokeRect(r[0], r[1], r[2], r[3]));
  [[1, 570], [-1, 1530]].forEach(q => {
    const cx = q[1], p = q[0] > 0 ? s : s.fo;
    dialG(x, cx - 150, 120, 52, { min: 60, max: 400, a0: -2.6, a1: 2.6, minor: 10, major: 50, lab: v => String(v), v: p.ias, title: 'KNOTS', arcs: [[60, 160, '#fff'], [350, 400, '#d8382c']], col: '#fff' });
    adi(x, cx, 120, 68, p); ptxt(x, p.ap ? 'A/P ENG' : 'A/P DISC', cx, 205, 11, p.ap ? '#ffb21f' : '#6c7470', 'center', 700);
    dialG(x, cx + 150, 120, 52, { min: 0, max: 1000, a0: 0, a1: TAU * 0.999, minor: 20, major: 100, lab: v => v < 1000 ? String(v / 100) : '', v: p.alt % 1000, dig: String(Math.round(p.alt / 10) * 10).padStart(5, ' '), title: 'ALT', col: '#fff' });
    dialG(x, cx - 150, 300, 42, { min: 0, max: 360, a0: 0, a1: TAU * 0.999, minor: 10, major: 90, lab: v => v < 360 ? ['N', 'E', 'S', 'W'][v / 90] : '', v: 0, title: 'RMI', col: '#3fd06e' });
    hsi(x, cx, 300, 60, p);
    dialG(x, cx + 150, 300, 42, { min: -6, max: 6, a0: -2.8, a1: 2.8, minor: 0.5, major: 1, lab: v => String(Math.abs(v)), v: p.vs / 1000, title: 'VERT SPEED', col: '#fff' });
    dialG(x, cx - 280, 120, 32, { min: 0, max: 60, a0: 0, a1: TAU * 0.999, minor: 1, major: 5, lab: v => v < 60 ? String(v / 5 || 12) : '', v: (s.t * 1) % 60, title: 'CLOCK', col: '#fff' });
    ptxt(x, q[0] > 0 ? 'CAPTAIN' : 'FIRST OFFICER', cx, 560, 12, '#aeb6ad', 'center', 700);
    /* Warnleuchten Master Caution / Fire Warning */
    [['FIRE WARN', '#5a1612', '#ff3b30', p.fire], ['MASTER CAUTION', '#4a3207', '#ffaa1f', p.caution]].forEach((w, i) => { const X = cx - 60 + i * 120, Y = 420; x.fillStyle = w[3] ? w[2] : w[1]; x.fillRect(X - 42, Y - 14, 84, 28); ptxt(x, w[0], X, Y, 10, w[3] ? '#1a0b05' : 'rgba(255,255,255,.35)', 'center', 700); });
  });
  /* Mitte: Triebwerksinstrumente zwei Spalten, fünf Reihen */
  ptxt(x, 'ENGINE', 1050, 26, 12, '#c9cfc7', 'center', 700);
  const rows = [['EPR', 1.0, 2.4, 0.2, 0.1, v => v.toFixed(1), 'epr', [[2.1, 2.4, '#d8382c']]], ['N1 %', 0, 110, 10, 5, v => String(v / 10), 'n1', [[100, 110, '#d8382c']]], ['EGT °C', 0, 800, 100, 20, v => String(v / 100), 'egt', [[590, 800, '#d8382c']]], ['N2 %', 0, 110, 10, 5, v => String(v / 10), 'n2', [[100, 110, '#d8382c']]], ['FUEL FLOW', 0, 10, 1, 0.5, v => String(v), 'ff', null]];
  rows.forEach((r, i) => [0, 1].forEach(e => { const X = 985 + e * 130, Y = 82 + i * 92; dialG(x, X, Y, 36, { min: r[1], max: r[2], a0: -2.4, a1: 2.0, minor: r[4], major: r[3], lab: r[5], v: s.eng[e][r[6]], dig: r[6] === 'epr' ? s.eng[e].epr.toFixed(2) : r[6] === 'egt' ? String(Math.round(s.eng[e].egt)) : null, title: r[0], arcs: r[7], col: '#fff' }); }));
  /* Klappenanzeige, Fahrwerkshebel und -lampen */
  dialG(x, 1205, 480, 42, { min: 0, max: 40, a0: -2.6, a1: 2.6, minor: 5, major: 5, lab: v => [0, 1, 2, 5, 10, 15, 25, 30, 40].indexOf(v) >= 0 ? String(v) : '', v: s.flapInd, title: 'FLAPS', col: '#fff' });
  x.fillStyle = '#1b1d1f'; x.fillRect(880, 420, 70, 140); ptxt(x, 'LANDING GEAR', 915, 412, 9, '#c9cfc7', 'center', 700);
  ['L', 'N', 'R'].forEach((g, i) => { const X = 892 + i * 23, Y = 445; x.fillStyle = s.gearDn ? '#38e070' : '#16301c'; x.fillRect(X - 9, Y - 9, 18, 18); x.fillStyle = s.gearTr ? '#ff3b30' : '#3a1210'; x.fillRect(X - 9, Y + 15, 18, 18); ptxt(x, g, X, Y, 9, '#0b0c0d', 'center', 700); });
  ptxt(x, 'UP', 915, 498, 10, '#e6e8e3'); ptxt(x, 'DN', 915, 548, 10, '#e6e8e3');
  ptxt(x, 'LE DEVICES', 1205, 410, 10, '#c9cfc7', 'center', 700); x.fillStyle = s.le > 0.95 ? '#38e070' : s.le > 0.05 ? '#ffaa1f' : '#2a2a20'; x.fillRect(1180, 420, 50, 12);
  ptxt(x, 'STBY', 1060, 545, 10, '#c9cfc7', 'center', 700); adi(x, 1060, 505, 28, { roll: s.roll, pitch: s.pitch });
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur (Schalter, Anzeigen) ---------- */
const OVHW = 820, OVHH = 760, OVHC = ckCanvas(OVHW, OVHH, LOW ? 0.9 : 1.4);
(function () {
  const x = OVHC.x; x.fillStyle = CKPAN; x.fillRect(0, 0, OVHW, OVHH);
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#dfe3dc'; x.lineWidth = 1; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 9, 10, '#dfe3dc', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 6, 0, TAU); x.fill(); x.fillStyle = '#cfd4d6'; x.fillRect(X - 1.6, Y - 13, 3.2, 13); ptxt(x, l, X, Y + 14, 7.5, '#e6e8e3', 'center', 600); };
  const gauge = (X, Y, r, t) => { bezel(x, X, Y, r); needle(x, X, Y, -0.6, r - 3); ptxt(x, t, X, Y + r + 10, 7.5, '#e6e8e3', 'center', 600); };
  box2(20, 20, 380, 200, 'FUEL'); [60, 120, 180, 240, 300, 360].forEach((X, i) => sw(X, 120, ['L FWD', 'L AFT', 'CTR L', 'CTR R', 'R FWD', 'R AFT'][i])); sw(210, 185, 'X FEED');
  gauge(80, 60, 18, 'TEMP'); gauge(330, 60, 18, 'QTY');
  box2(420, 20, 380, 200, 'ELECTRICAL'); gauge(480, 70, 20, 'AC VOLTS'); gauge(560, 70, 20, 'FREQ'); gauge(640, 70, 20, 'DC AMPS'); gauge(720, 70, 20, 'DC VOLTS');
  ['GEN 1', 'APU GEN', 'GRD PWR', 'APU GEN', 'GEN 2'].forEach((t, i) => sw(470 + i * 65, 165, t)); sw(470, 200, 'BUS TRANS');
  box2(20, 240, 380, 160, 'HYDRAULICS'); ['A ENG 1', 'A ENG 2', 'B ELEC 1', 'B ELEC 2'].forEach((t, i) => sw(70 + i * 85, 320, t)); gauge(110, 285, 16, 'PRESS A'); gauge(300, 285, 16, 'PRESS B');
  box2(420, 240, 380, 160, 'FLIGHT CONTROLS'); ['A', 'B', 'STBY RUD', 'ALT FLAPS', 'YAW DAMP'].forEach((t, i) => sw(470 + i * 70, 320, t));
  box2(20, 420, 380, 160, 'ANTI-ICE / WINDOW HEAT'); ['WING', 'ENG 1', 'ENG 2', 'PITOT', 'WINDOW'].forEach((t, i) => sw(60 + i * 72, 500, t));
  box2(420, 420, 380, 160, 'AIR CONDITIONING / BLEED'); ['PACK L', 'ISOL', 'PACK R', 'BLEED 1', 'APU', 'BLEED 2'].forEach((t, i) => sw(460 + i * 62, 500, t)); gauge(610, 455, 15, 'DUCT');
  box2(20, 600, 780, 140, 'LIGHTS · PRESSURIZATION · APU'); ['LAND L', 'LAND R', 'TAXI', 'BEACON', 'NAV', 'STROBE', 'NO SMOKE', 'SEAT BELT'].forEach((t, i) => sw(60 + i * 62, 680, t));
  gauge(600, 650, 18, 'CABIN ALT'); gauge(680, 650, 18, 'DIFF'); sw(740, 690, 'APU START');
  OVHC.t.needsUpdate = true;
})();
/* ---------- Sockel: Funkgeräte und Feuerlöschgriffe ---------- */
const PEDC = ckCanvas(420, 900, LOW ? 1.0 : 1.5);
(function () {
  const x = PEDC.x; x.fillStyle = '#2f3833'; x.fillRect(0, 0, 420, 900);
  const unit = (Y, h, t) => { x.fillStyle = '#1a1d1b'; x.fillRect(16, Y, 388, h - 8); ptxt(x, t, 210, Y + 12, 11, '#cfd4cc', 'center', 700); };
  unit(330, 90, 'VHF COMM 1 · 2'); x.fillStyle = '#e8b04a'; ['118.10', '121.50'].forEach((f, i) => ptxt(x, f, 110 + i * 200, 380, 18, '#ffbc4a', 'center', 500, MONO));
  unit(420, 90, 'VHF NAV 1 · 2'); ['110.50', '113.80'].forEach((f, i) => ptxt(x, f, 110 + i * 200, 470, 18, '#ffbc4a', 'center', 500, MONO));
  unit(510, 80, 'ADF'); ptxt(x, '305', 210, 555, 18, '#ffbc4a', 'center', 500, MONO);
  unit(590, 90, 'TRANSPONDER'); ptxt(x, '7000', 210, 640, 18, '#ffbc4a', 'center', 500, MONO);
  unit(680, 110, 'FIRE · ENG 1 · APU · ENG 2'); [80, 210, 340].forEach(X => { x.fillStyle = '#c7271f'; x.fillRect(X - 40, 720, 80, 30); ptxt(x, 'PULL', X, 735, 11, '#fff', 'center', 700); });
  unit(790, 100, 'STAB TRIM · CUTOUT'); ['MAIN ELEC', 'AUTO PILOT'].forEach((t, i) => { x.fillStyle = '#121416'; x.fillRect(80 + i * 200 - 30, 830, 60, 26); ptxt(x, t, 80 + i * 200, 870, 10, '#cfd4cc'); });
  ptxt(x, 'THRUST', 210, 40, 12, '#cfd4cc', 'center', 700); ptxt(x, 'SPEED BRAKE', 60, 120, 10, '#cfd4cc'); ptxt(x, 'FLAPS', 360, 120, 10, '#cfd4cc');
  [0, 1, 2, 5, 10, 15, 25, 30, 40].forEach((f, i) => ptxt(x, String(f), 392, 150 + i * 18, 9, '#e6e8e3', 'right', 600));
  PEDC.t.needsUpdate = true;
})();
/* Autopilot-Bedienfeld auf dem Blendschutz (SP-77) */
const APC = ckCanvas(700, 90, LOW ? 1.4 : 2.0);
(function () {
  const x = APC.x; x.fillStyle = '#1d2022'; x.fillRect(0, 0, 700, 90); x.fillStyle = CKPAN; x.fillRect(4, 4, 692, 82);
  ptxt(x, 'AUTOPILOT', 350, 14, 11, '#e6e8e3', 'center', 700);
  ['HDG SEL', 'VOR LOC', 'ALT HOLD', 'G/S', 'ENGAGE'].forEach((t, i) => { const X = 80 + i * 135; x.fillStyle = '#121416'; x.fillRect(X - 30, 34, 60, 24); ptxt(x, t, X, 70, 10, '#e6e8e3', 'center', 600); });
  APC.t.needsUpdate = true;
})();

(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(2.0, 3.3, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.003, u * hW(x, CFL, 0.07)], { flip: true }), c.m(0x2b323a, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt, Textur in mm */
  const mipG = gridGeo([0, 1], range(0, 1, 8), (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v); return [x, y, lerp(1, -1, u) * Math.min(MIP_Z, hW(x, y, 0.05))]; }, { uv: (u, v) => [u, 1 - v], flip: true });
  const mipM = c.add(mipG, c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.08 }), null, 'Instrument panel with round dials');
  mipM.material.emissiveMap = MIPC.t;
  /* Rahmen und Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, MIP_Y1, 3), range(-1, 1, 10), (y, u) => [MIP_X1 + 0.02, y, u * Math.min(MIP_Z, hW(MIP_X1, y, 0.06))]));
  /* Blendschutz mit Autopilotfeld */
  { const B0 = cwPt(CWIN[0][0], 1), B1 = cwPt(CWIN[0][1], 1), zB = Math.min(1.0, hW(2.36, 0.72, 0.05));
    G.push(gridGeo(range(-1, 1, 16), range(0, 1, 6), (u, f) => { const a = Math.abs(u), fx = lerp(B0.x, B1.x, a) - CKX - 0.005, fy = lerp(B0.y, B1.y, a) - CKY + 0.004, fz = lerp(B0.z, B1.z, a) * 0.97, x = lerp(2.36, fx, f), y = lerp(0.72, fy, f), z = Math.sign(u) * Math.min(lerp(a * zB, fz, f), hW(x, y, 0.02)); return [x, y, z]; })); }
  G.push(gridGeo(range(-1, 1, 16), [0, 1], (u, f) => [lerp(2.36, 2.38, f), lerp(0.72, 0.68, f), u * Math.min(0.95, hW(2.36, 0.72, 0.05))]));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [2.355 + 0.004 * v, lerp(0.735, 0.685, v), lerp(0.36, -0.36, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: APC.t, metal: 0, rough: 0.6 }), null, 'Autopilot control panel');
  /* Mittelsockel */
  const PZ = 0.21, PX0 = 2.47, PX1 = 3.35, PY0 = 0.02, PY1 = 0.16;
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.5 ? PY1 : PY0, v), PZ * sd])));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX1, PX0, v) , lerp(PY0, PY1, sstep(0, 0.35, v)) + 0.001, lerp(PZ, -PZ, u)], { uv: (u, v) => [u, v], flip: true }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6 }), null, 'Centre pedestal with radios');
  /* Überkopfpaneel */
  const OX0 = 2.88, OX1 = 3.62, OY0 = yZ(OX0, 0.42) - 0.10, OY1 = yZ(OX1, 0.42) - 0.10;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), lerp(OY0, OY1, v), lerp(0.42, -0.42, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, u), lerp(lerp(OY0, OY1, u) - 0.002, yZ(lerp(OX0, OX1, u), 0.42), v), 0.42 * sd])));
  /* Schubhebel mit Umkehrhebeln, Speed-Brake- und Klappenhebel */
  const thrPiv = V(2.95, PY1 - 0.02, 0);
  [0.06, -0.06].forEach((z, k) => {
    const g = new T.Group(); g.position.copy(thrPiv); c.g.add(g); COCKPIT.thr.push(g);
    const m = new T.Mesh(merge([box(0.016, 0.24, 0.022, 0, 0.12, z), rbox(0.05, 0.03, 0.08, 0.012, -0.01, 0.245, z * 0.6)]), CKM.MET); g.add(m);
    const r = new T.Group(); r.position.set(-0.02, 0.2, z); g.add(r); COCKPIT.rev.push(r);
    r.add(new T.Mesh(box(0.012, 0.07, 0.012, 0.025, 0.035, 0), CKM.BLK));
  });
  const sbG = new T.Group(); sbG.position.set(2.98, PY1, 0.17); c.g.add(sbG); COCKPIT.sb = sbG; sbG.add(new T.Mesh(merge([box(0.012, 0.16, 0.012, 0, 0.08, 0), rbox(0.05, 0.03, 0.03, 0.01, 0, 0.17, 0)]), CKM.MET));
  const flG = new T.Group(); flG.position.set(2.98, PY1, -0.17); c.g.add(flG); COCKPIT.flap = flG; flG.add(new T.Mesh(merge([box(0.012, 0.15, 0.012, 0, 0.075, 0), rbox(0.04, 0.035, 0.05, 0.01, 0, 0.16, 0)]), CKM.WH));
  /* Trimmräder links und rechts am Sockel, mit weissen Streifen */
  SIDES.forEach(sd => {
    const g = new T.Group(); g.position.set(3.08, -0.12, (PZ + 0.035) * sd); c.g.add(g); COCKPIT.trim.push(g);
    const wh = merge([cyl(0.16, 0.16, 0.035, 'z', 0, 0, 0, 40), cyl(0.03, 0.03, 0.06, 'z', 0, 0, 0, 16)]);
    g.add(new T.Mesh(wh, CKM.BLK)); const st = []; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; st.push(box(0.02, 0.1, 0.038, 0.11 * Math.cos(a), 0.11 * Math.sin(a), 0, { rz: a + PI / 2 })); }
    g.add(new T.Mesh(merge(st), CKM.WH)); g.add(new T.Mesh(cyl(0.012, 0.012, 0.05, 'z', 0.13, 0, 0.03 * sd, 10), CKM.MET));
  });
  /* Fahrwerkshebel am Brett */
  const gl = new T.Group(); gl.position.set(MIP_X0 + 0.07, 0.05, 0.12); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.05, 0.012, 0.012, 0.025, 0, 0), cyl(0.022, 0.022, 0.03, 'z', 0.06, 0, 0, 16)]), CKM.WH));
  /* Steuersäulen mit Steuerhörnern, Pedale */
  SIDES.forEach(sd => {
    const z = 0.53 * sd, col = new T.Group(); col.position.set(2.58, CFL + 0.05, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(merge([box(0.06, 0.78, 0.08, 0.06, 0.39, 0, { rz: -0.12 }), box(0.1, 0.06, 0.12, 0.0, 0.02, 0)]), CKM.SD));
    const yk = new T.Group(); yk.position.set(0.14, 0.82, 0); col.add(yk); COCKPIT.yoke.push(yk);
    const L = [box(0.05, 0.06, 0.1, 0, 0, 0)]; SIDES.forEach(q => { L.push(rbox(0.03, 0.16, 0.035, 0.012, 0.01, 0.04, 0.17 * q, { rx: -0.25 * q }), rbox(0.03, 0.035, 0.18, 0.012, 0.01, -0.03, 0.09 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.add(new T.Mesh(box(0.02, 0.03, 0.06, 0.03, 0.01, 0), CKM.CRM));
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.05, 0.2, 0.1, 0.015, 0, CFL + 0.17, z + q * 0.1, { rz: 0.35 }), CKM.BLK); p.position.x = 2.55; p.userData.q = q * sd; pd.add(p); });
    /* Sitze */
    const st = [rbox(0.5, 0.12, 0.5, 0.05, 3.1, CFL + 0.48, z), rbox(0.12, 0.8, 0.5, 0.05, 3.35, CFL + 0.95, z, { rz: -0.18 }), rbox(0.1, 0.18, 0.3, 0.04, 3.42, CFL + 1.42, z, { rz: -0.18 }), box(0.3, 0.4, 0.3, 3.1, CFL + 0.22, z)];
    SIDES.forEach(q => st.push(rbox(0.34, 0.05, 0.06, 0.02, 3.12, CFL + 0.72, z + q * 0.26)));
    S.push(merge(st.slice(3))); c.add(merge(st.slice(0, 3)), c.m(0x2a3440, { metal: 0, rough: 0.9 }), null, 'Pilot seats');
  });
  /* Handrad der Bugradlenkung links */
  BK.push(cyl(0.07, 0.07, 0.02, 'y', 2.72, 0.12, 0.92, 20), cyl(0.012, 0.012, 0.05, 'y', 2.72, 0.15, 0.97, 8));
  /* Rückwand hinter dem Cockpit mit Tür */
  SD.push(gridGeo(range(-1, 1, 12), [0, 1], (u, v) => { const y = lerp(CFL, yZ(3.32, Math.abs(u) * 1.6) - 0.05, v); return [3.32, y, u * Math.min(hW(3.32, y, 0.07), 1.6)]; }));
  c.add(merge(S), CKM.S, null, 'Pedestal, columns, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Nose wheel steering (tiller)');
  const L = new T.PointLight(0xfff0dc, 0.85, 3.0, 2); L.position.set(2.95 + CKX, 1.1 + CKY, 0); scene.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 };
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.67, 0.88, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(1.90, 2.30, p.x) + smoothstep(-0.22, 0.18, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.08, 0.78, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.28, 0.88, p.y) * smoothstep(2.10, 2.50, p.x);
  return clamp(o, 0.08, 1.0);
}`;
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOccP = (modelMatrix * vec4(transformed, 1.0)).xyz; vOccN = mat3(modelMatrix) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.position.set(CKX, CKY, 0);
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
const FLAP_DET = [0, 1, 5, 15, 30, 40];
COCKPIT.anim = function (A) {
  const th = A.rev > 0.05 ? 0.42 : 0.42 - A.thr * 0.75;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  COCKPIT.rev.forEach(r => { r.rotation.z = A.rev > 0.05 ? -1.2 * sstep(0, 1, A.rev) : 0; });
  if (COCKPIT.sb) COCKPIT.sb.rotation.z = 0.35 - 0.7 * Math.max(A.sb, A.gs);
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.35 - FLAP_DET[A.conf] / 40 * 0.75;
  COCKPIT.trim.forEach((g, i) => { g.rotation.z = A.ths * 2.4 * (i ? -1 : 1) + (A.trimSpin || 0); });
  COCKPIT.col.forEach(g => { g.rotation.z = -A.pitch * 0.14; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 0.8; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.55 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? 0.0 : 0.07;
};
/* Platzhalter, damit die Startfolge unverändert bleiben kann */
const DU = { mcdu: null };
function drawMCDU() { }
