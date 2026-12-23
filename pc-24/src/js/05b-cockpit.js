WARP.on = true;                           // Cockpit, Kabine und Anlagen wieder im Bauraster
/* ====================== COCKPIT DES PC-24: PILATUS ACE, VIER BILDSCHIRME IN T-ANORDNUNG, STEUERHÖRNER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Bildschirme werden je nach Zustand neu gezeichnet. Augpunkt der Piloten etwa (3.36, 0.47, ±0.40). Aufteilung, Farben und
   Steuerhörner nach Fotos der HB-VVN (AERO Friedrichshafen 2025); kleine Beschriftungen sind vereinfacht. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#7d7a76', CKSTR = '#cfccc6', CKKNE = '#55524f', CKBLK = '#17191c';   // helles, warmes Grau, weisse Leiste, dunkles Kniepaneel, Geräte
const CFL = FLOOR, CKR = 3.84;
const hW = halfW, yZ = (x, z) => yOfZ(x, z, true);
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.75, 0.45, 0.5],
  text: 'One pilot can fly the PC-24 alone, and the cockpit is built around that. Four large screens form a T: a primary flight display (PFD) in front of each pilot and two multifunction displays (MFD) one above the other in the middle. Engine gauges sit beside each PFD. The upper middle display shows flight plan and map, the lower one messages and system diagrams. A touchscreen on the pedestal enters routes and frequencies, and a cursor device moves the pointer on the screens. Control wheels move the surfaces through cables and rods. Engine start and the electrical switches sit on the overhead panel.',
  facts: [['Crew', '1 or 2 pilots'], ['Displays', '4 screens of 12 inches: 2 PFD, 2 MFD'], ['Avionics', 'Pilatus ACE (Honeywell Primus Epic 2.0)'], ['Controls', 'control wheels, mechanical'], ['Thrust', 'autothrottle'], ['Stall protection', 'stick shaker, then stick pusher']],
  parts: ['Primary flight displays', 'Upper and lower multifunction display', 'Standby instrument', 'Flight guidance panel', 'Touchscreen controller', 'Thrust levers', 'Flap and speed brake levers', 'Control wheels', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x7d7a76, { metal: 0.05, rough: 0.7 }), SD: c.m(0x55524f, { metal: 0.05, rough: 0.8 }), G: c.m(0x1a2136, { metal: 0.02, rough: 0.82 }),
  RED: c.m(0xc3241c, { metal: 0.05, rough: 0.45 }), SIL: c.m(0xe4e6e8, { metal: 0.55, rough: 0.28 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], sb: null, flap: null, yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const pline = (x, pts, col, w, close) => { x.strokeStyle = col; x.lineWidth = w || 1; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); x.stroke(); };
const pbox = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
/* Bildschirm 270 × 200 mm im schwarzen Rahmen; f zeichnet darin */
const DW = 270, DH = 200;
function screen(x, X, Y, f) {      // (X, Y) = Mitte oben des Rahmens 290 × 205 mm, seitlich je zehn Rahmentasten
  pbox(x, X - 145, Y, 290, 205, CKBLK); x.strokeStyle = '#3c4147'; x.lineWidth = 1.2; x.strokeRect(X - 144, Y + 1, 288, 203);
  for (let i = 0; i < 10; i++) [-1, 1].forEach(q => { pbox(x, X + q * 134 - 6, Y + 17 + i * 17.6, 12, 11, '#2a2f34'); pbox(x, X + q * 134 - 3, Y + 21.5 + i * 17.6, 6, 1.4, '#aeb6bd'); });
  x.save(); x.translate(X - 123, Y + 11); x.scale(246 / DW, 183 / DH); x.beginPath(); x.rect(0, 0, DW, DH); x.clip(); pbox(x, 0, 0, DW, DH, '#030506'); f(x); x.restore();
}
/* Teilfeld eines Bildschirms: Ursprung und Massstab */
const sub2 = (x, X, Y, k, f) => { x.save(); x.translate(X, Y); x.scale(k, k); f(x); x.restore(); };
/* Band mit Skala (Fahrt oder Höhe) */
function tape(x, X, w, v, pxu, step, lab, right) {
  x.save(); x.beginPath(); x.rect(X, 24, w, 112); x.clip(); pbox(x, X, 24, w, 112, '#2a2f35');
  const n0 = Math.floor((v - 56 / pxu) / step), n1 = Math.ceil((v + 56 / pxu) / step);
  for (let n = Math.max(0, n0); n <= n1; n++) { const y = 80 - (n * step - v) * pxu; pline(x, right ? [[X, y], [X + 5, y]] : [[X + w - 5, y], [X + w, y]], WHT, 0.8); const l = lab(n * step); if (l) ptxt(x, l, right ? X + 7 : X + w - 7, y, 8, WHT, right ? 'left' : 'right', 500); }
  x.restore();
}
/* Hauptfluganzeige: Fluglage, Fahrt, Höhe, Steigrate, unten der Kurskreisel */
function drawPFD(x, s) {
  const cx = 92, cy = 80, r = 56;
  x.save(); x.beginPath(); x.rect(cx - 50, 24, 100, 112); x.clip(); x.translate(cx, cy); x.rotate(-s.roll * D2R);
  const k = 2.0, py = s.pitch * k; pbox(x, -120, -200 + py, 240, 200, '#1f7fd6'); pbox(x, -120, py, 240, 200, '#7a4a1f'); pline(x, [[-120, py], [120, py]], WHT, 1);
  for (let p = -30; p <= 30; p += 5) if (p) { const y = py - p * k, w = p % 10 ? 7 : 15; pline(x, [[-w, y], [w, y]], WHT, 0.8); if (p % 10 === 0) ptxt(x, String(Math.abs(p)), w + 7, y, 7, WHT); }
  pline(x, [[0, -r + 4], [-4, -r + 11], [4, -r + 11]], WHT, 1, true); x.restore();
  [-45, -30, -20, -10, 0, 10, 20, 30, 45].forEach(a => { const q = (a - 90) * D2R; pline(x, [[cx + (r - 3) * Math.cos(q), cy + (r - 3) * Math.sin(q)], [cx + (r + 1) * Math.cos(q), cy + (r + 1) * Math.sin(q)]], WHT, 0.8); });
  x.fillStyle = '#050505'; x.strokeStyle = WHT; x.lineWidth = 0.8; [[1], [-1]].forEach(q => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 34 * q[0], cy + 13); x.lineTo(cx + 22 * q[0], cy + 13); x.closePath(); x.fill(); x.stroke(); });
  if (s.fd) { x.strokeStyle = MAG; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - 36, cy + 12 - s.fdp); x.lineTo(cx, cy - 1 - s.fdp); x.lineTo(cx + 36, cy + 12 - s.fdp); x.stroke(); }
  if (s.stall) ptxt(x, 'STALL', cx, 42, 13, RED, 'center', 700);
  tape(x, 2, 36, Math.max(40, s.ias), 0.9, 10, v => v % 20 ? '' : String(v));
  if (s.vfe) { const y = 80 - (s.vfe - Math.max(40, s.ias)) * 0.9; if (y > 24) { x.fillStyle = RED; for (let yy = Math.min(136, y); yy > 24; yy -= 7) x.fillRect(35, yy - 4, 3, 4); } }
  pbox(x, 4, 72, 28, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(4, 72, 28, 16); ptxt(x, String(Math.max(40, Math.round(s.ias))), 18, 80.5, 11, WHT, 'center', 600);
  ptxt(x, s.mach > 0.4 ? 'M ' + s.mach.toFixed(2).slice(1) : '', 18, 144, 9, WHT);
  tape(x, 146, 36, s.alt, 0.11, 100, v => v % 200 ? '' : String(v), true);
  pbox(x, 148, 72, 36, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(148, 72, 36, 16); ptxt(x, String(s.alt), 166, 80.5, 10.5, WHT, 'center', 600); ptxt(x, s.alt > 18000 ? 'STD' : '1013', 166, 144, 9, CYN);
  const vy = v => 80 - Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / 4000)) * 46; [-4000, -2000, -1000, 0, 1000, 2000, 4000].forEach(v => pline(x, [[186, vy(v)], [190, vy(v)]], WHT, 0.8)); pline(x, [[198, 80], [188, vy(s.vs)]], GRN, 1.6);
  ptxt(x, s.ap ? 'AP' : '', 92, 7, 9, GRN, 'center', 700); ptxt(x, s.to ? 'TO' : s.fd ? 'HDG' : '', 60, 17, 9, GRN); ptxt(x, s.to ? 'TO' : s.fd ? (s.alt > 3000 ? 'ALTS' : 'GS') : '', 124, 17, 9, GRN);
  /* Kurskreisel */
  const hx = 92, hy = 196, hr = 40; x.save(); x.translate(hx, hy); x.rotate(-s.hdg * D2R); x.strokeStyle = WHT; x.lineWidth = 0.8;
  for (let h = 0; h < 360; h += 10) { const a = h * D2R - PI / 2, b = h % 30 === 0; pline(x, [[(hr - (b ? 6 : 3)) * Math.cos(a), (hr - (b ? 6 : 3)) * Math.sin(a)], [hr * Math.cos(a), hr * Math.sin(a)]], WHT, 0.8); if (b) { x.save(); x.rotate(h * D2R); ptxt(x, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || String(h / 10), 0, -hr + 11, 8, WHT); x.restore(); } }
  x.rotate(s.crs * D2R); pline(x, [[0, -hr + 14], [0, -14]], GRN, 1.6); pline(x, [[0, 14], [0, hr - 14]], GRN, 1.6); pline(x, [[s.dev * 10, -13], [s.dev * 10, 13]], GRN, 1.6); x.restore();
  pline(x, [[hx, hy - hr - 1], [hx - 3, hy - hr - 6], [hx + 3, hy - hr - 6]], WHT, 1, true); pline(x, [[hx, hy - 5], [hx, hy + 6]], WHT, 1.2); pline(x, [[hx - 5, hy - 1], [hx + 5, hy - 1]], WHT, 1.2);
  ptxt(x, String(s.hdg).padStart(3, '0'), 150, 160, 9, WHT); ptxt(x, s.alt > 3000 ? 'FMS1' : 'LOC1', 22, 162, 9, GRN); ptxt(x, 'CRS ' + s.crs, 22, 174, 8, GRN);
}
/* Kartenanzeige mit Kompassbogen, Route und Wetterradar */
function drawMFD(x, s) {
  const cx = 100, cy = 178, r = 130;
  if (s.radar) [[60, 88, 18, '#0e6b2a'], [66, 84, 11, '#b8a400'], [69, 81, 5, '#c02818'], [146, 118, 13, '#0e6b2a'], [150, 116, 6, '#b8a400']].forEach(q => { x.fillStyle = q[3]; x.beginPath(); x.ellipse(q[0], q[1], q[2], q[2] * 0.7, 0.4, 0, TAU); x.fill(); });
  x.strokeStyle = WHT; x.lineWidth = 0.9; x.beginPath(); x.arc(cx, cy, r, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke();
  x.save(); x.setLineDash([3, 3]); x.beginPath(); x.arc(cx, cy, r / 2, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke(); x.restore();
  for (let h = -50; h <= 50; h += 5) { const hd = Math.round((s.hdg + h) / 5) * 5, a = (hd - s.hdg) * D2R - PI / 2, b = hd % 10 === 0; if (Math.abs(hd - s.hdg) > 48) continue; pline(x, [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + (r - (b ? 6 : 3)) * Math.cos(a), cy + (r - (b ? 6 : 3)) * Math.sin(a)]], WHT, 0.8); if (hd % 30 === 0) ptxt(x, String(((hd + 360) % 360) / 10), cx + (r - 12) * Math.cos(a), cy + (r - 12) * Math.sin(a), 8, WHT); }
  const R = [[100, 178], [100, 120], [118, 84], [104, 40]]; pline(x, R, MAG, 1.3); R.slice(1).forEach((p, i) => { x.fillStyle = i ? WHT : MAG; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = k % 2 ? 1.6 : 4.5; x[k ? 'lineTo' : 'moveTo'](p[0] + q * Math.cos(a), p[1] + q * Math.sin(a)); } x.fill(); ptxt(x, ['VEBIT', 'TRA', 'KPT'][i], p[0] + 8, p[1] + 1, 8, i ? WHT : MAG, 'left'); });
  pline(x, [[cx, cy - 6], [cx, cy + 8]], WHT, 1.4); pline(x, [[cx - 7, cy], [cx + 7, cy]], WHT, 1.4); pline(x, [[cx - 3, cy + 7], [cx + 3, cy + 7]], WHT, 1.4);
  ptxt(x, 'HDG ' + String(s.hdg).padStart(3, '0'), 100, 30, 10, WHT); ptxt(x, 'FMS1', 4, 10, 10, MAG, 'left'); ptxt(x, 'VEBIT', 4, 22, 9, MAG, 'left'); ptxt(x, s.air ? 'TAS ' + Math.round(s.tas) : 'TAS ---', 196, 10, 9, WHT, 'right'); ptxt(x, s.radar ? 'WX' : 'WX OFF', 196, 22, 9, s.radar ? GRN : CYN, 'right'); ptxt(x, '40', 40, 134, 8, WHT);
  ptxt(x, 'TERM', 4, 222, 8, GRN, 'left');
}
/* PFD; am inneren Rand eine Spalte mit Triebwerksanzeigen und Funk */
function drawPF(x, s, left) {
  sub2(x, left ? 0 : 94, 0, DH / 230, c2 => drawPFD(c2, s));
  const X = left ? 178 : 2, col = '#0b1014'; pbox(x, X, 0, 90, DH, col); pline(x, left ? [[X - 1, 0], [X - 1, DH]] : [[X + 91, 0], [X + 91, DH]], '#3a4a5a', 0.8);
  [0, 1].forEach(e => { const g = s.eng[e], cx = X + 23 + e * 44; arcDial(x, cx, 20, 16, g.n1, 110, 100, g.n1.toFixed(1)); arcDial(x, cx, 58, 16, g.itt, 1000, 855, String(g.itt)); [g.n2.toFixed(1), g.ff, g.oilT, g.oilP].forEach((v, i) => ptxt(x, String(v), cx, 88 + i * 11, 9, GRN)); });
  [['N1', 37], ['ITT', 75], ['N2', 88], ['PPH', 99], ['°C', 110], ['PSI', 121]].forEach(q => ptxt(x, q[0], X + 45, q[1], 6, CYN)); if (s.qpm) ptxt(x, 'QPM', X + 45, 6, 8, GRN, 'center', 700);
  pline(x, [[X + 3, 130], [X + 87, 130]], '#3a4a5a', 0.8);
  [['COM' + (left ? 1 : 2), left ? '118.100' : '121.500', GRN], ['NAV' + (left ? 1 : 2), left ? '110.50' : '113.80', GRN], ['XPDR', '2417', WHT], ['TAS', s.air ? Math.round(s.tas) + ' kt' : '0 kt', WHT], ['FLAPS', String(Math.round(s.flap)) + '°', GRN]].forEach((q, i) => { ptxt(x, q[0], X + 4, 140 + i * 13, 7.5, CYN, 'left'); ptxt(x, q[1], X + 86, 140 + i * 13, 10, q[2], 'right', 500); });
}
/* Rundanzeige eines Triebwerks */
function arcDial(x, X, Y, r, v, max, red, dig, col) {
  const a0 = PI * 0.75, a = q => a0 + PI * 1.4 * clamp(q / max, 0, 1);
  x.lineWidth = 1.4; x.strokeStyle = WHT; x.beginPath(); x.arc(X, Y, r, a0, a(red)); x.stroke(); x.strokeStyle = RED; x.beginPath(); x.arc(X, Y, r, a(red), a(max)); x.stroke();
  for (let i = 0; i <= 10; i++) { const q = a(max * i / 10); pline(x, [[X + r * Math.cos(q), Y + r * Math.sin(q)], [X + (r - 3) * Math.cos(q), Y + (r - 3) * Math.sin(q)]], WHT, 0.7); }
  pline(x, [[X, Y], [X + (r - 3) * Math.cos(a(v)), Y + (r - 3) * Math.sin(a(v))]], col || GRN, 1.8); ptxt(x, dig, X + 3, Y + r * 0.62, 9.5, col || GRN, 'left', 600);
}
/* Oberes MFD: links die Flugplanliste, rechts die Karte mit Route und Wetterradar, darunter das Höhenprofil */
function drawUP(x, s) {
  x.save(); x.beginPath(); x.rect(92, 0, 178, 152); x.clip(); sub2(x, 92, -2, 0.88, c2 => drawMFD(c2, s)); x.restore();
  pbox(x, 0, 0, 90, DH, '#06090c'); ptxt(x, 'ACTIVE FPLN', 45, 8, 8, WHT, 'center', 700); pline(x, [[3, 15], [87, 15]], '#8c9cab', 0.7);
  [['LSZC', '', ''], ['VEBIT', '266°', '12'], ['TRA', '254°', '31'], ['KPT', '180°', '44'], ['MANAG', '191°', '86'], ['LFMN', '205°', '143']].forEach((q, i) => { const y = 25 + i * 18, a = i === 1; ptxt(x, q[0], 4, y, 9.5, a ? MAG : WHT, 'left', 600); ptxt(x, q[1], 58, y, 8.5, a ? MAG : GRN, 'right'); ptxt(x, q[2], 86, y, 8.5, a ? MAG : GRN, 'right'); pline(x, [[4, y + 9], [86, y + 9]], '#2b3640', 0.5); });
  ptxt(x, 'FUEL LB', 45, 138, 7, CYN); ptxt(x, String(s.fq[0]), 24, 150, 10, GRN); ptxt(x, String(s.fq[1]), 68, 150, 10, GRN); ptxt(x, 'TOTAL ' + (s.fq[0] + s.fq[1]), 45, 164, 9, WHT); ptxt(x, 'GS ' + (s.air ? Math.round(s.tas) : 0) + ' KT', 45, 182, 9, WHT);
  x.strokeStyle = '#5a6a78'; x.lineWidth = 0.8; x.strokeRect(92, 154, 176, 44); pbox(x, 93, 155, 174, 42, '#05080a');
  x.fillStyle = '#5b3d1f'; x.beginPath(); x.moveTo(108, 197); [[108, 190], [126, 186], [142, 189], [160, 178], [178, 172], [196, 180], [214, 174], [232, 184], [250, 190], [267, 192]].forEach(q => x.lineTo(q[0], q[1])); x.lineTo(267, 197); x.fill();
  const yA = 194 - 36 * clamp(s.alt / 45000, 0, 1); pline(x, [[108, 156], [108, 197]], WHT, 0.7); pline(x, [[108, yA], [220, yA], [262, 188]], MAG, 1.2); ptxt(x, 'V PROFILE', 240, 160, 6.5, CYN);
}
/* Unteres MFD: links Meldungen (CAS) und Prüfliste, daneben Fahrwerk, Klappen, Trimmung, Kraftstoff, Kabinendruck, unten das Stromnetz */
function drawLO(x, s) {
  pbox(x, 0, 0, 90, DH, '#06090c'); pline(x, [[90, 0], [90, DH]], '#3a4a5a', 0.8); ptxt(x, 'CAS', 45, 7, 8, CYN, 'center', 700);
  s.msgs.forEach((m, i) => { if (i < 7) ptxt(x, m[0], 4, 19 + i * 12, 9, m[1], 'left', 600); });
  pline(x, [[3, 106], [87, 106]], '#3a4a5a', 0.8); ptxt(x, s.air ? 'CRUISE CHECK' : 'TRANSIT CHECK', 45, 114, 8, WHT, 'center', 700);
  (s.air ? [['Seat belts', 1], ['Pressurisation', 1], ['Fuel balance', 1], ['Ice protection', s.ai], ['Altimeters STD', s.alt > 18000]] : [['Loadsheet', 1], ['COM/NAV', 1], ['Pax briefing', 1], ['Cabin signs', 1], ['Start clearance', 0]]).forEach((q, i) => { const y = 127 + i * 13; x.strokeStyle = q[1] ? GRN : WHT; x.lineWidth = 1; x.strokeRect(5, y - 4, 7, 7); if (q[1]) pline(x, [[6, y], [8, y + 2], [13, y - 5]], GRN, 1.2); ptxt(x, q[0], 16, y, 8.5, q[1] ? GRN : WHT, 'left'); });
  /* Fahrwerk und Klappen */
  ptxt(x, 'CONFIGURATION', 134, 7, 6.5, CYN); [[118, 24], [108, 46], [128, 46]].forEach(p => { const g = s.gearTr ? AMB : s.gearDn ? '#19b84a' : '#1a2026'; pbox(x, p[0] - 5, p[1] - 8, 10, 16, g); if (s.gearDn && !s.gearTr) ptxt(x, 'DN', p[0], p[1], 6.5, '#04130a', 'center', 700); });
  const fa = s.flap * D2R; pline(x, [[146, 24], [160, 22]], WHT, 2.4); pline(x, [[161, 22], [161 + 14 * Math.cos(fa), 22 + 14 * Math.sin(fa)]], GRN, 2.4); ptxt(x, Math.round(s.flap) + '°', 160, 46, 10, GRN);
  /* Kraftstoff */
  ptxt(x, 'FUEL LB', 226, 7, 6.5, CYN); [0, 1].forEach(i => { const X = 208 + i * 36, k = clamp(s.fq[i] / 2982, 0, 1); x.strokeStyle = WHT; x.lineWidth = 0.8; x.strokeRect(X - 5, 14, 10, 34); pbox(x, X - 4, 47 - 32 * k, 8, 32 * k, '#22a9d8'); ptxt(x, String(s.fq[i]), X, 57, 8.5, GRN); });
  pline(x, [[92, 64], [268, 64]], '#3a4a5a', 0.8);
  /* Trimmung, Kabinendruck, Bremsdruck */
  [['PITCH', clamp(s.ths / 10, -1, 1), s.ths.toFixed(1)], ['ROLL', 0, '0.0'], ['YAW', 0, '0.0']].forEach((q, i) => { const X = 108 + i * 28, Y = 82; x.strokeStyle = WHT; x.lineWidth = 0.9; x.beginPath(); x.arc(X, Y, 9, PI * 0.75, PI * 2.25); x.stroke(); const a = -PI / 2 + q[1] * 1.6; pline(x, [[X, Y], [X + 9 * Math.cos(a), Y + 9 * Math.sin(a)]], GRN, 1.8); ptxt(x, q[2], X, Y + 14, 7.5, GRN); ptxt(x, q[0], X, 69.5, 5.5, CYN); });
  [['CABIN ALT', s.cabAlt], ['DIFF PSI', s.dp.toFixed(1)], ['BRAKE PSI', s.bp]].forEach((q, i) => { ptxt(x, q[0], 192, 73 + i * 12, 7.5, WHT, 'left'); ptxt(x, String(q[1]), 266, 73 + i * 12, 9, q[0] === 'BRAKE PSI' && s.bp < 2000 ? AMB : GRN, 'right'); });
  pline(x, [[92, 108], [268, 108]], '#3a4a5a', 0.8); ptxt(x, 'ELECTRICAL', 180, 115, 7, CYN);
  const bx = (X, Y, w, t, v, on) => { x.strokeStyle = on ? GRN : '#8c9cab'; x.lineWidth = 1.1; x.strokeRect(X - w / 2, Y - 9, w, 18); ptxt(x, t, X, Y - 3.5, 7, WHT); ptxt(x, v, X, Y + 4.5, 7.5, on ? GRN : '#8c9cab'); };
  const G = s.gen, ln = (p, on) => pline(x, p, on ? GRN : '#55616d', 1.5);
  ln([[118, 138], [118, 148]], G[0]); ln([[242, 138], [242, 148]], G[1]); ln([[180, 142], [180, 148]], s.ext); ln([[104, 149], [256, 149]], s.bus); ln([[118, 150], [118, 158]], true); ln([[242, 150], [242, 158]], true); ln([[180, 150], [180, 158]], true);
  bx(118, 129, 40, 'GEN 1', G[0] ? '28.0 V' : 'OFF', G[0]); bx(242, 129, 40, 'GEN 2', G[1] ? '28.0 V' : 'OFF', G[1]); if (s.ext) bx(180, 132, 34, 'EXT', '28.5 V', true);
  bx(118, 167, 42, 'BAT 1', s.bus ? '27.8 V' : '24.6 V', true); bx(242, 167, 42, 'BAT 2', s.bus ? '27.8 V' : '24.6 V', true); bx(180, 167, 60, 'ESS BUS', 'POWERED', true);
  pline(x, [[92, 180], [268, 180]], '#3a4a5a', 0.8); [['WING', 122], ['ENG', 180], ['TAIL', 238]].forEach(q => ptxt(x, q[0] + ' A/ICE ' + (s.ai ? 'ON' : 'OFF'), q[1], 190, 7.5, s.ai ? GRN : '#8c9cab'));
}
/* ---------- Instrumentenbrett: 1,60 m breit, 0,46 m hoch, Oberkante y = 0,20; X = 800 ist die Mitte ---------- */
const MIPW = 1600, MIPH = 460, MIPK = LOW ? 1.3 : 2.0;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.60, MIP_X1 = 2.655, MIP_Y0 = 0.20, MIP_Y1 = -0.26, MIP_Z = 0.80;
/* Drehknopf und Tastenreihe */
const pknob = (x, X, Y, r) => { x.fillStyle = '#0c0e10'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.fillStyle = '#3b4046'; x.beginPath(); x.arc(X, Y, r * 0.68, 0, TAU); x.fill(); pline(x, [[X, Y], [X, Y - r * 0.68]], '#dfe3e6', 1.1); };
const plate = (x, X, Y, w, h, L, sz) => { pbox(x, X, Y, w, h, '#222528'); L.forEach((t, i) => ptxt(x, t, X + w / 2, Y + (i + 0.5) * h / L.length, sz || 6, '#d9dcdf', 'center', 500)); };
function drawMIPstatic(x) {
  pbox(x, 0, 0, MIPW, MIPH, CKPAN); pbox(x, 0, 258, MIPW, 104, CKSTR); pbox(x, 0, 362, MIPW, 98, CKKNE);
  x.strokeStyle = 'rgba(30,28,26,.5)'; x.lineWidth = 1.4; [262, 575, 1025, 1338].forEach(X => pline(x, [[X, 362], [X, 460]], 'rgba(20,18,16,.6)', 1.4)); [250, 1350].forEach(X => pline(x, [[X, 0], [X, 258]], 'rgba(40,38,36,.35)', 1.2));
  [[1, 0], [-1, MIPW]].forEach(q => {
    const M = X => q[1] + q[0] * X;
    /* Luftdüse ganz aussen: dunkle Lamellen in heller Blende */
    x.fillStyle = '#c4c7ca'; x.beginPath(); x.moveTo(M(42), 88); x.lineTo(M(126), 78); x.lineTo(M(118), 206); x.lineTo(M(66), 206); x.closePath(); x.fill();
    x.fillStyle = '#0d0f11'; x.beginPath(); x.moveTo(M(52), 97); x.lineTo(M(117), 89); x.lineTo(M(110), 197); x.lineTo(M(73), 197); x.closePath(); x.fill(); for (let k = 0; k < 7; k++) pline(x, [[M(60 + k * 2.4), 106 + k * 13], [M(114 - k * 0.6), 101 + k * 13.6]], '#3f454b', 1.4);
    /* Funk- und Abstimmtasten zwischen Haupt- und Mittelbildschirm */
    pbox(x, M(610) - 25, 16, 50, 200, CKBLK); [30, 120].forEach(Y => { ptxt(x, Y < 60 ? 'BARO' : 'RADIO', M(610), Y - 7, 7, '#d9dcdf'); for (let k = 0; k < 6; k++) { pbox(x, M(610) - 17 + (k % 2) * 20, Y + (k / 2 | 0) * 13, 14, 9, '#2c3136'); pbox(x, M(610) - 14 + (k % 2) * 20, Y + 4 + (k / 2 | 0) * 13, 8, 1.2, '#b9c0c6'); } pknob(x, M(610), Y + 54, 11); });
  });
  /* Leiste: Hinweisschilder, Fahrwerkshebel links vom unteren Bildschirm, Sauerstoffgriff rechts */
  plate(x, 150, 276, 118, 44, ['THIS AIRPLANE MUST BE OPERATED', 'IN ACCORDANCE WITH THE', 'APPROVED FLIGHT MANUAL'], 6.5); plate(x, 1332, 276, 118, 44, ['NO SMOKING', 'FASTEN SEAT BELTS DURING', 'TAKE-OFF AND LANDING'], 6.5);
  [488, 1062].forEach(X => plate(x, X, 266, 62, 88, ['VMO  290 KIAS', 'MMO  0.74', 'VFE 8/15  200', 'VFE 33  175', 'VLO  250', 'VLE  250'], 7.5));
  pbox(x, 566, 268, 60, 86, '#232629'); ptxt(x, 'UP', 578, 278, 8, '#eef0f2'); ptxt(x, 'DN', 578, 345, 8, '#eef0f2'); pbox(x, 592, 274, 9, 74, '#0b0d0f'); ptxt(x, 'GEAR', 613, 311, 7, '#eef0f2');
  ptxt(x, 'OXYGEN', 1005, 268, 8, '#33363a', 'center', 700); ptxt(x, 'PUSH TO ACTIVATE', 1005, 277, 5.5, '#33363a'); pbox(x, 978, 284, 54, 62, '#8f9296'); pbox(x, 982, 288, 46, 24, '#e9eaec'); pbox(x, 982, 316, 46, 26, '#b5b8bb');
  /* Kniepaneel: Haube über der Steuersäule */
  [400, 1200].forEach(X => { x.strokeStyle = 'rgba(20,18,16,.6)'; x.strokeRect(X - 66, 366, 132, 90); });
}
let mipStat = null;
function drawMIP(s) {
  const x = MIPC.x;
  if (!mipStat) { drawMIPstatic(x); mipStat = document.createElement('canvas'); mipStat.width = MIPC.cv.width; mipStat.height = MIPC.cv.height; mipStat.getContext('2d').drawImage(MIPC.cv, 0, 0); } else { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(mipStat, 0, 0); x.restore(); }
  screen(x, 420, 52, c2 => drawPF(c2, s, true)); screen(x, 800, 10, c2 => drawUP(c2, s)); screen(x, 800, 232, c2 => drawLO(c2, s)); screen(x, 1180, 52, c2 => drawPF(c2, s, false));
  /* Master Warning und Master Caution vor jedem Piloten */
  [188, 1412].forEach(X => [['MASTER', 'WARNING', '#4a1210', '#ff3b30', s.warn], ['MASTER', 'CAUTION', '#3d2a06', '#ffaa1f', s.caution]].forEach((w, i) => { pbox(x, X - 28, 26 + i * 30, 56, 25, w[4] ? w[3] : w[2]); [0, 1].forEach(j => ptxt(x, w[j], X, 33.5 + i * 30 + j * 10, 8.5, w[4] ? '#1a0b05' : 'rgba(255,255,255,.55)', 'center', 700)); }));
  /* Ersatzinstrument links aussen neben dem PFD */
  pbox(x, 146, 100, 86, 100, '#0f1113'); x.save(); x.beginPath(); x.rect(153, 108, 72, 74); x.clip(); x.translate(189, 145); x.save(); x.rotate(-s.roll * D2R); const py = s.pitch * 1.5; pbox(x, -90, -150 + py, 180, 150, '#1f7fd6'); pbox(x, -90, py, 180, 150, '#7a4a1f'); x.restore();
  pline(x, [[-16, 0], [-5, 0], [-5, 4]], YEL, 1.6); pline(x, [[16, 0], [5, 0], [5, 4]], YEL, 1.6); pbox(x, -35, -7, 17, 14, '#000'); ptxt(x, String(Math.max(30, Math.round(s.ias))), -26.5, 0.5, 8.5, WHT); pbox(x, 14, -7, 21, 14, '#000'); ptxt(x, String(s.alt), 24.5, 0.5, 7.5, WHT); x.restore(); ptxt(x, 'STANDBY', 189, 191, 8, '#c9ced3');
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur; Leuchttasten sind im Normalzustand dunkel ---------- */
const OVHW = 520, OVHH = 420, OVHC = ckCanvas(OVHW, OVHH, LOW ? 1.2 : 2.0);
(function () {
  const x = OVHC.x; pbox(x, 0, 0, OVHW, OVHH, '#6b6966');
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#aeb4ba'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 10, 10, '#eef0f2', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 7, 0, TAU); x.fill(); pbox(x, X - 1.8, Y - 13, 3.6, 13, '#cfd4d6'); ptxt(x, l, X, Y + 15, 8, '#eef0f2'); };
  const pb = (X, Y, l, col) => { pbox(x, X - 17, Y - 11, 34, 22, col || '#111417'); x.strokeStyle = '#8b9299'; x.strokeRect(X - 17, Y - 11, 34, 22); ptxt(x, l, X, Y + 19, 8, '#eef0f2'); };
  box2(12, 12, 244, 120, 'ELECTRICAL'); ['BAT 1', 'BAT 2', 'EXT PWR', 'GEN 1', 'GEN 2'].forEach((t, i) => sw(38 + i * 47, 62, t)); ['CROSS TIE', 'AV BUS', 'CABIN BUS'].forEach((t, i) => sw(62 + i * 70, 105, t));
  box2(264, 12, 244, 120, 'ENGINES'); ['STOP RUN 1', 'START 1', 'START 2', 'STOP RUN 2'].forEach((t, i) => (i % 3 ? pb : sw)(294 + i * 61, 62, t)); ['IGNITION', 'QUIET PWR'].forEach((t, i) => pb(346 + i * 80, 105, t));
  box2(12, 142, 244, 100, 'FIRE TEST'); [['LOOP 1', 0], ['LOOP 2', 0], ['SMOKE', 0], ['LAMPS', 0]].forEach((q, i) => pb(44 + i * 60, 192, q[0], q[1]));
  box2(264, 142, 244, 100, 'FUEL'); ['PUMP L', 'CROSSFEED', 'PUMP R'].forEach((t, i) => sw(310 + i * 76, 192, t));
  box2(12, 252, 244, 74, 'BLEED AIR · CABIN PRESSURE'); ['BLEED 1', 'CROSS', 'BLEED 2', 'DUMP'].forEach((t, i) => sw(44 + i * 60, 297, t));
  box2(264, 252, 244, 74, 'ICE PROTECTION'); ['AUTO', 'WING', 'ENG', 'TAIL', 'WSHLD', 'PROBES'].forEach((t, i) => sw(286 + i * 40, 297, t));
  box2(12, 336, 496, 72, 'LIGHTS'); ['NAV', 'BEACON', 'STROBE', 'LANDING', 'TAXI', 'LOGO', 'WING ICE', 'CABIN', 'BELTS', 'EMER'].forEach((t, i) => sw(38 + i * 49, 380, t));
  OVHC.t.needsUpdate = true;
})();
/* ---------- Mittelsockel: Touchscreen, Hebelfeld, Trimmung, Cursorgerät ---------- */
const PEDC = ckCanvas(300, 760, LOW ? 1.2 : 2.0);
(function () {
  const x = PEDC.x; pbox(x, 0, 0, 300, 760, CKPAN);
  const unit = (X, Y, w, h, t) => { pbox(x, X, Y, w, h, '#232629'); x.strokeStyle = '#565d64'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); if (t) ptxt(x, t, X + w / 2, Y + 11, 10.5, '#e2e6ea', 'center', 700); };
  /* Touchscreen-Bediengerät: Flugplanseite; links und rechts davon die Drehschalter für Scheibenheizung, Zapfluft, Eisschutz und Kabinendruck */
  unit(58, 14, 184, 160); pbox(x, 66, 22, 168, 128, '#050b10'); ptxt(x, 'FLIGHT PLAN', 72, 32, 9, WHT, 'left', 700); ptxt(x, 'LSZC → LFMN', 230, 32, 9, CYN, 'right');
  [['VEBIT', '266°', '12 NM'], ['TRA', '254°', '31 NM'], ['KPT', '180°', '44 NM']].forEach((q, i) => { pbox(x, 70, 42 + i * 19, 106, 16, i ? '#14212c' : '#3b1f49'); ptxt(x, q[0], 74, 50 + i * 19, 8.5, i ? WHT : MAG, 'left'); ptxt(x, q[1], 132, 50 + i * 19, 8, GRN, 'right'); ptxt(x, q[2], 172, 50 + i * 19, 8, GRN, 'right'); });
  ['DIRECT', 'PROC', 'RADIO'].forEach((t, i) => { pbox(x, 180, 42 + i * 19, 50, 16, '#1d3345'); ptxt(x, t, 205, 50 + i * 19, 8.5, WHT); }); ['PERF', 'COM/NAV', 'CABIN', 'CHKLIST'].forEach((t, i) => { pbox(x, 70 + i * 40.5, 106, 37, 36, '#1d3345'); ptxt(x, t, 88.5 + i * 40.5, 124, 8, WHT); });
  [90, 150, 210].forEach(X => pknob(x, X, 162, 8));
  [[30, ['WINDSHIELD', 'BLEED', 'IPS']], [270, ['CPCS DUMP', 'MODE', 'CABIN ALT']]].forEach(q => q[1].forEach((t, i) => { ptxt(x, t, q[0], 18 + i * 54, 7.5, '#f2f3f4', 'center', 700); if (t === 'CPCS DUMP') { pbox(x, q[0] - 13, 27, 26, 20, '#c9cccf'); pbox(x, q[0] - 10, 30, 20, 14, '#24282c'); } else pknob(x, q[0], 40 + i * 54, 14); }));
  /* Hebelfeld */
  unit(14, 196, 272, 250); ptxt(x, 'SPEED BRAKE', 52, 210, 9, '#eef0f2'); ptxt(x, 'THRUST', 150, 210, 11, '#eef0f2', 'center', 700); ptxt(x, 'FLAPS', 254, 210, 10, '#eef0f2', 'center', 700);
  ['RET', '20', '35'].forEach((t, i) => ptxt(x, t, 26, 246 + i * 74, 10, '#eef0f2')); ['TO', 'CLB', 'CRU', 'IDLE'].forEach((t, i) => ptxt(x, t, 150, 238 + i * 56, 9, '#c9ced3')); ['0', '8', '15', '33'].forEach((t, i) => ptxt(x, t, 276, 242 + i * 56, 11.5, '#eef0f2'));
  [[48, 226, 200], [122, 226, 200], [178, 226, 200], [252, 226, 200]].forEach(q => pbox(x, q[0] - 2.5, q[1], 5, q[2], '#0c0e10'));
  /* Cursorgerät, Trimmung, Notschalter */
  unit(14, 456, 130, 120, 'CURSOR CONTROL'); x.fillStyle = '#0f1214'; x.beginPath(); x.arc(79, 522, 36, 0, TAU); x.fill(); x.fillStyle = '#3f464d'; x.beginPath(); x.arc(79, 522, 24, 0, TAU); x.fill();
  unit(156, 456, 130, 120, 'TRIM'); ['AIL', 'RUD'].forEach((t, i) => { pbox(x, 172 + i * 56, 484, 42, 40, '#0f1214'); pline(x, [[178 + i * 56, 504], [208 + i * 56, 504]], '#c9ced3', 2); ptxt(x, t, 193 + i * 56, 536, 9.5, '#e2e6ea'); }); ptxt(x, 'ALT STAB TRIM', 221, 560, 9, '#e2e6ea');
  unit(14, 586, 272, 76, 'EMERGENCY'); ['FLAP EMER PWR', 'GEAR EMER', 'PUSHER ICE'].forEach((t, i) => { pbox(x, 36 + i * 84, 606, 60, 28, i === 1 ? '#7a1a14' : '#0f1214'); ptxt(x, t, 66 + i * 84, 648, 8.5, '#e2e6ea'); });
  unit(14, 672, 272, 74, 'PARK / EMERGENCY BRAKE'); pbox(x, 90, 694, 120, 34, '#b3221c');
  PEDC.t.needsUpdate = true;
})();
/* Bedienfeld des Autopiloten auf dem Blendschutz (Flight Guidance Panel) */
const APC = ckCanvas(560, 60, LOW ? 1.8 : 2.6);
(function () {
  const x = APC.x; pbox(x, 0, 0, 560, 60, CKBLK); x.strokeStyle = '#4a5057'; x.lineWidth = 0.8; x.strokeRect(2, 2, 556, 56); [140, 266, 392, 476].forEach(X => pline(x, [[X, 5], [X, 55]], '#aab0b6', 0.7));
  ['FD', 'CRS', 'AT', 'SPD', 'APR', 'HDG', 'NAV', 'AP', 'YD', 'ALT', 'VS', 'VNAV', 'CRS'].forEach((t, i) => { const X = 28 + i * 42; if (/CRS|SPD|HDG|ALT/.test(t)) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, 23, 11, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(X, 23, 6.5, 0, TAU); x.fill(); } else { pbox(x, X - 14, 14, 28, 18, '#121416'); pbox(x, X - 8, 17, 16, 2, t === 'YD' ? '#3ce46c' : '#4b5157'); } ptxt(x, t, X, 46, 10, '#eef0f2'); });
  APC.t.needsUpdate = true;
})();
/* Tasten neben dem Autopilotfeld (Feuerlöscher, Triebwerk trennen) und Audiopaneel darunter; side +1 links, -1 rechts */
const isoC = side => { const q = ckCanvas(76, 50, 3), x = q.x; pbox(x, 0, 0, 76, 50, CKPAN); const L = side > 0 ? [['FIRE XTING', CKBLK], ['L ENG ISOL', '#b3221c']] : [['R ENG ISOL', '#b3221c'], ['FIRE XTING', CKBLK]]; L.forEach((t, i) => { pbox(x, 3 + i * 36, 5, 34, 26, CKBLK); pbox(x, 7 + i * 36, 9, 26, 18, '#2f3439'); pbox(x, 3 + i * 36, 34, 34, 11, t[1]); ptxt(x, t[0], 20 + i * 36, 39.8, 5, '#fff', 'center', 700); }); q.t.needsUpdate = true; return q.t; };
const audC = () => { const q = ckCanvas(300, 52, 2.4), x = q.x; pbox(x, 0, 0, 300, 52, CKPAN); pbox(x, 62, 5, 168, 42, CKBLK); ['COM1', 'COM2', 'COM3', 'HF', 'SAT', 'NAV1', 'NAV2', 'ADF', 'DME', 'MKR', 'SPKR', 'INT', 'PA', 'MASK'].forEach((t, i) => { const X = 76 + (i % 7) * 18, Y = 14 + (i / 7 | 0) * 18; pbox(x, X - 7, Y - 5, 14, 7, '#2f3439'); pbox(x, X - 4, Y - 3, 8, 1.4, i === 0 ? '#3ce46c' : '#7d848b'); ptxt(x, t, X, Y + 7, 4.4, '#e4e7ea'); }); pknob(x, 212, 25, 10);
  pbox(x, 24, 20, 24, 27, CKBLK); pbox(x, 27, 23, 18, 10, '#33383d'); pbox(x, 27, 35, 18, 9, '#2a2e33'); plate(x, 18, 4, 36, 12, ['RADIO CALL', 'HB-VAR'], 5); pbox(x, 246, 14, 28, 24, CKBLK); pknob(x, 260, 26, 8); q.t.needsUpdate = true; return q.t; };

const CKDX = XT(2.6) - 2.6;               // das Cockpit wird als Ganzes auf die wirkliche Station geschoben
c.g.position.x = CKDX;
(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(2.1, CKR, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.002, u * hW(x, CFL, 0.05)], { flip: true }), c.m(0x2b2f34, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt; unter den Bildschirmen springt die helle Leiste vor, darunter das Kniepaneel zurück. Textur in mm */
  const PRF = [[0, 0], [256, 0], [259, 0.034], [300, 0.040], [356, 0.034], [364, 0.022], [460, -0.022]], mX = (Y, z) => { let i = 0; while (i < PRF.length - 2 && Y > PRF[i + 1][0]) i++; const a = PRF[i], b = PRF[i + 1]; return lerp(MIP_X0, MIP_X1, Y / MIPH) + lerp(a[1], b[1], (Y - a[0]) / (b[0] - a[0])) + 0.13 * sstep(0.62, 0.82, Math.abs(z)); };
  const mipG = gridGeo(range(-1, 1, 64), range(0, 256, 16).concat(PRF.slice(2).map(q => q[0])), (u, Y) => { const y = MIP_Y0 - Y / 1000, z = -u * Math.min(MIP_Z, hW(MIP_X0 + 0.02, y, 0.035)); return [mX(Y, z), y, z]; }, { uv: (u, Y) => { const k = Math.min(1, hW(MIP_X0 + 0.02, MIP_Y0 - Y / 1000, 0.035) / MIP_Z); return [0.5 + u * k / 2, 1 - Y / MIPH]; }, flip: true });
  const mMip = c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.30 }); mMip.emissiveMap = MIPC.t;
  const mipM = c.add(mipG, mMip, null, 'Instrument panel with four displays');
  /* unterer Bildschirm: stärker geneigt, steht vor und geht in den Sockel über */
  const L0 = V(2.668, -0.030, 0), L1 = V(2.742, -0.226, 0);
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(L0.x, L1.x, v) + 0.0015, lerp(L0.y, L1.y, v), lerp(0.145, -0.145, u)], { uv: (u, v) => [lerp(655, 945, u) / MIPW, 1 - lerp(232, 437, v) / MIPH], flip: true }), mMip, null, 'Lower multifunction display');
  BK.push(rbox(0.030, 0.216, 0.300, 0.006, (L0.x + L1.x) / 2 - 0.0165, (L0.y + L1.y) / 2, 0, { rz: Math.atan2(L1.x - L0.x, L0.y - L1.y) }));
  /* Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, 0.05, 3), range(-1, 1, 10), (y, u) => [2.16, y, u * hW(2.16, y, 0.05)]));
  /* Blendschutz aus dunkelblauem Leder mit erhöhter Mitte, seitlich nach hinten gezogen; darunter helle Blenden mit Autopilotfeld und Audiopaneelen */
  { const hump = z => 1 - sstep(0.235, 0.315, Math.abs(z)), yA = z => 0.272 + 0.040 * hump(z) - 0.030 * sstep(0.45, 0.80, Math.abs(z)), xA = z => 2.655 + 0.012 * hump(z) + 0.15 * sstep(0.56, 0.82, Math.abs(z));
    const base = z => { let lo = 1.6, hi = 2.75; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (hW(m, 0.250, 0.02) > Math.abs(z)) hi = m; else lo = m; } return Math.max(2.03, hi); };
    const us = range(-1, 1, 48), P = (u, f) => { const x1 = xA(u * 0.8), z1 = u * Math.min(0.80, hW(2.74, 0.24, 0.02)), z0 = u * 0.72, x0 = Math.min(base(z0), xA(z1) - 0.02); const x = lerp(x0, xA(z1), f), z = lerp(z0, z1, f), y = lerp(0.247, yA(z1), sstep(0, 0.75, f)); return [x, y, Math.sign(z) * Math.min(Math.abs(z), hW(x, y, 0.012))]; };
    G.push(gridGeo(us, range(0, 1, 10), P), gridGeo(us, [0, 1, 2, 3], (u, k) => { const p = P(u, 1); return [p[0] + [0, 0.010, 0.006, -0.05][k], p[1] - [0, 0.010, 0.028, 0.034][k], p[2]]; }));
    /* helle Blenden */
    S.push(rbox(0.055, 0.074, 0.50, 0.010, 2.635, 0.236, 0)); SIDES.forEach(s => { S.push(rbox(0.05, 0.070, 0.330, 0.010, 2.632, 0.207, 0.405 * s)); S.push(gridGeo([0, 1], [0, 1], (u, v) => [2.657 - 0.03 * v, lerp(0.268, 0.206, v) - 0.028 * u, s * (0.248 + 0.05 * u)])); });
    const face = (tex, x, y, h, z0, z1, nm) => c.add(gridGeo([0, 1], [0, 1], (u, v) => [x + 0.0012, y + h / 2 - h * v, lerp(z0, z1, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: tex, metal: 0, rough: 0.92, env: 0.25 }), null, nm);
    face(APC.t, 2.6625, 0.238, 0.052, 0.155, -0.155, 'Flight guidance panel (autopilot)');
    face(isoC(1), 2.6625, 0.238, 0.052, 0.238, 0.162, 'FIRE XTING and L ENG ISOL buttons'); face(isoC(-1), 2.6625, 0.238, 0.052, -0.162, -0.238, 'R ENG ISOL and FIRE XTING buttons');
    SIDES.forEach(s => face(audC(), 2.657, 0.205, 0.052, 0.405 * s + 0.150, 0.405 * s - 0.150, 'Audio panel ' + (s > 0 ? 'left' : 'right'))); }
  /* Mittelsockel */
  const PZ = 0.15, PX0 = 2.735, PX1 = 3.48, PY0 = -0.36, PY1 = -0.22;
  SIDES.forEach(sd => S.push(gridGeo([0, 0.65, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.7 ? PY1 : PY0, v), PZ * sd])));
  S.push(gridGeo([0, 1], [0, 1], (u, v) => [PX1, lerp(CFL, PY0, u), lerp(-PZ, PZ, v)]));
  c.add(gridGeo([0, 0.35, 1], [0, 1], (v, u) => [lerp(PX1, PX0, v), v > 0.3 ? PY1 + 0.001 : PY0 + 0.001, lerp(PZ, -PZ, u)], { uv: (v, u) => [u, v] }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6, side: T.DoubleSide }), null, 'Centre pedestal with touchscreen and levers');
  /* Hinterseite des Sockels: Notgriffe */
  c.add(merge([rbox(0.020, 0.115, 0.034, 0.006, PX1 + 0.008, -0.455, 0.045), rbox(0.014, 0.030, 0.060, 0.005, PX1 + 0.012, -0.505, 0.045)]), CKM.RED, null, 'Emergency ram air handle'); c.add(rbox(0.016, 0.150, 0.052, 0.006, PX1 + 0.004, -0.460, -0.050), CKM.BLK, null, 'Emergency gear handle cover');
  /* heller Mittelpfosten innen mit Kompassgehäuse, grün getönte Sonnenblenden seitlich oben */
  c.add(gridGeo(stepsBy(2.05, 2.95, 0.05), range(-1, 1, 6), (x, u) => [x, yOfZ(x, 0, true) - 0.030 - 0.020 * (1 - u * u), 0.040 * u]), CKM.WH, null, 'Centre post');
  { const x = 2.86, y = yOfZ(x, 0, true) - 0.05; c.add(sph(0.030, x + 0.03, y - 0.020, 0, 1.0, 1.5, 0.75, 20, 14), CKM.WH, null, 'Standby compass'); }
  const mVi = c.m(0x2f5b57, { metal: 0, rough: 0.2, op: 0.42, side: T.DoubleSide });
  SIDES.forEach(s => { const g = gridGeo(range(0, 1, 8), range(0, 1, 6), (u, v) => { const x = lerp(2.98, 2.90, v) + 0.02 * u, y = lerp(0.70, 0.555, v), z = lerp(0.22, 0.52, u) * 1, m = hW(x, y, 0.075); return [x, y - 0.05 * u, s * Math.min(z, m)]; }); c.add(g, mVi, null, 'Sun visor'); });
  /* Überkopfpaneel */
  const OX0 = 3.06, OX1 = 3.48, OY = x => yZ(x, 0.26) - 0.075;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), OY(lerp(OX0, OX1, v)), lerp(0.26, -0.26, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel with engine start switches');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => { const x = lerp(OX0, OX1, u); return [x, lerp(OY(x) - 0.002, yZ(x, 0.26), v), 0.26 * sd]; })));
  S.push(gridGeo([-1, 1], [0, 1], (u, v) => [OX0, lerp(OY(OX0) - 0.002, yZ(OX0, 0.26), v), 0.26 * u]));
  /* Schubhebel, Hebel für Speed Brake und Klappen */
  const ly = 0.028;
  [0.028, -0.028].forEach(z => {
    const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, 0); c.g.add(g); COCKPIT.thr.push(g);
    /* breite, silberne Griffe auf schmalen Armen */
    g.add(new T.Mesh(merge([box(0.012, 0.14, 0.014, 0, 0.07, z)]), CKM.BLK)); g.add(new T.Mesh(rbox(0.060, 0.040, 0.052, 0.014, 0.004, 0.155, z, { rz: 0.25, seg: 5 }), CKM.SIL));
    g.add(new T.Mesh(rbox(0.018, 0.012, 0.020, 0.004, 0.036, 0.150, z), CKM.BLK));
  });
  const lev = (z, m, k) => { const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, z); c.g.add(g); g.add(new T.Mesh(merge([box(0.008, 0.12, 0.008, 0, 0.06, 0), k]), m)); return g; };
  COCKPIT.sb = lev(0.102, CKM.MET, rbox(0.03, 0.022, 0.026, 0.008, 0, 0.125, 0)); COCKPIT.flap = lev(-0.102, CKM.WH, rbox(0.016, 0.026, 0.036, 0.006, 0, 0.125, 0));
  /* Fahrwerkshebel am Brett (rechts neben den mittleren Bildschirmen) */
  const gl = new T.Group(); gl.position.set(MIP_X1 + 0.018, -0.135, 0.203); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.045, 0.008, 0.008, 0.022, 0, 0), cyl(0.017, 0.017, 0.022, 'z', 0.052, 0, 0, 20)]), CKM.WH));
  /* Steuersäule aus dem Brett mit Steuerhorn, Pedale, Sitze */
  SIDES.forEach(sd => {
    const z = 0.40 * sd, col = new T.Group(); col.position.set(2.66, -0.12, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(rod(V(-0.02, -0.02, 0), V(0.20, 0.045, 0), 0.021, 16), CKM.MET));
    const yk = new T.Group(); yk.position.set(0.21, 0.048, 0); yk.rotation.z = 0.28; col.add(yk); COCKPIT.yoke.push(yk);
    /* Steuerhorn: silberweisse Nabe, nach unten schmaler; schwarze Griffe stehen fast senkrecht an kurzen Armen */
    const hub = gridGeo(range(0, 1, 14), range(0, TAU, 28), (v, a) => { const y = lerp(0.050, -0.088, v), w = lerp(0.074, 0.030, sstep(0.05, 0.85, v)) * (1 - 0.75 * sstep(0.94, 1, v)) * (1 - 0.5 * sstep(0.06, 0, v)), d = 0.021 * (1 - 0.7 * sstep(0.94, 1, v)) * (1 - 0.6 * sstep(0.06, 0, v)); return [0.006 + 0.018 * Math.sin(PI * v) + d * spow(Math.sin(a), 0.7), y, w * spow(Math.cos(a), 0.7)]; }, { seam: true });
    yk.add(new T.Mesh(merge([hub, mirrorZ(hub)]), CKM.SIL));
    const L = [rbox(0.016, 0.115, 0.050, 0.006, 0.033, -0.018, 0)]; SIDES.forEach(q => {
      L.push(tube([V(0.004, 0.030, 0.060 * q), V(0.008, 0.026, 0.092 * q), V(0.014, 0.030, 0.128 * q)], 0.017, { rs: 12 }));
      const G0 = [[0.066, 0.0165, 0.128], [0.050, 0.0205, 0.132], [0.025, 0.0190, 0.139], [0.0, 0.0165, 0.146], [-0.030, 0.0175, 0.152], [-0.062, 0.0185, 0.157], [-0.080, 0.0145, 0.159]];
      const g = gridGeo(range(0, 6, 18), range(0, TAU, 16), (k, a) => { const n = Math.min(5, Math.floor(k)), t = k - n, p = G0[n], r = G0[n + 1], e = k < 0.02 || k > 5.98 ? 0.35 : 1, R = lerp(p[1], r[1], t) * e; return [0.016 + 1.25 * R * Math.cos(a), lerp(p[0], r[0], t), q * lerp(p[2], r[2], t) + R * Math.sin(a)]; }, { seam: true }); L.push(g);
      L.push(rbox(0.020, 0.012, 0.020, 0.004, 0.018, 0.071, 0.128 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.children[1].material = CKM.GRIP;
    yk.add(new T.Mesh(merge([box(0.006, 0.010, 0.010, 0.040, 0.050, 0.1275), box(0.006, 0.010, 0.010, 0.040, 0.050, -0.1275)]), CKM.CRM)); yk.add(new T.Mesh(cyl(0.007, 0.007, 0.006, 'x', 0.030, 0.030, 0.066 * sd, 14), CKM.RED));
    /* graue Haube, aus der die Säule kommt */
    c.add(rbox(0.09, 0.085, 0.105, 0.028, 2.665, -0.150, z, { rz: 0.2, seg: 5 }), CKM.SD, null, 'Control column boot'); c.add(cyl(0.032, 0.040, 0.07, 'x', 2.72, -0.128, z, 20), CKM.BLK, null, 'Control column boot');
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.03, 0.15, 0.085, 0.012, 0, CFL + 0.15, z + q * 0.085, { rz: 0.35 }), CKM.BLK); p.position.x = 2.52; p.userData.q = q * sd; pd.add(p); });
    const mSt = c.m(0x6f6b68, { metal: 0, rough: 0.95 });
    c.add(merge([rbox(0.44, 0.11, 0.42, 0.045, 3.34, CFL + 0.40, z), rbox(0.11, 0.60, 0.42, 0.045, 3.60, CFL + 0.72, z, { rz: -0.16 }), rbox(0.04, 0.46, 0.24, 0.018, 3.535, CFL + 0.74, z, { rz: -0.16 }), rbox(0.09, 0.17, 0.25, 0.04, 3.66, CFL + 1.10, z, { rz: -0.10 })].concat(SIDES.map(q => rbox(0.28, 0.04, 0.045, 0.016, 3.44, CFL + 0.60, z + q * 0.225)))), mSt, null, sd > 0 ? 'Left pilot seat' : 'Right pilot seat');
    S.push(box(0.30, 0.30, 0.30, 3.36, CFL + 0.17, z));
    /* Schultergurte */
    BK.push(rbox(0.012, 0.46, 0.035, 0.004, 3.512, CFL + 0.76, z + 0.06, { rz: -0.16 }), rbox(0.012, 0.46, 0.035, 0.004, 3.512, CFL + 0.76, z - 0.06, { rz: -0.16 }));
  });
  /* Seitenablagen mit Schnellgreifmasken */
  SIDES.forEach(sd => { S.push(gridGeo(stepsBy(2.75, 3.80, 0.15), [0, 1], (x, v) => [x, -0.18, sd * lerp(0.66, hW(x, -0.18, 0.03), v)], { flip: sd > 0 }), gridGeo(stepsBy(2.75, 3.80, 0.15), [CFL, -0.18], (x, y) => [x, y, sd * 0.66], { flip: sd > 0 })); BK.push(rbox(0.16, 0.05, 0.10, 0.02, 3.45, -0.155, 0.74 * sd)); });
  /* Rückwand mit Durchgang zur Kabine */
  SD.push(gridGeo(range(-1, 1, 24), [0, 1], (u, v) => { const zz = u * 0.86, y = lerp(CFL, yZ(CKR, zz) - 0.045, v); return [CKR, y, Math.sign(u) * Math.min(Math.abs(zz), hW(CKR, y, 0.045))]; }, { skip: (a, b) => Math.abs((a + b) / 2) < 0.36 }));
  c.add(merge(S), CKM.S, null, 'Pedestal, side consoles, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Shoulder harness, quick-donning masks, guidance panel housing');
  const L = new T.PointLight(0xfff0dc, 0.55, 2.2, 2); L.position.set(3.25 + CKDX, 0.66, 0); root.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 }, OCC_INV = { value: new T.Matrix4() };       // OCC_INV: Welt -> Flugzeugachsen (Bodenlage, Fluglage)
function syncOccInv() { root.updateMatrixWorld(); OCC_INV.value.copy(root.matrixWorld).invert(); }
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.68, 0.75, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(2.38, 2.73, p.x) + smoothstep(-0.05, 0.28, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(-0.10, 0.60, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.15, 0.65, p.y) * smoothstep(2.38, 2.73, p.x);
  return clamp(o, 0.08, 1.0);
}`;
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC; sh.uniforms.uFlyInv = OCC_INV;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uFlyInv; varying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 occM = uFlyInv * modelMatrix; vOccP = (occM * vec4(transformed, 1.0)).xyz; vOccN = mat3(occM) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
COCKPIT.anim = function (A) {
  COCKPIT.thr.forEach(g => { g.rotation.z = -0.42 + A.thr * 0.80; });
  COCKPIT.sb.rotation.z = 0.36 - 0.72 * Math.max(A.sb, A.gs);
  COCKPIT.flap.rotation.z = 0.36 - A.conf / 3 * 0.72;
  COCKPIT.col.forEach(g => { g.position.x = 2.66 + A.pitch * 0.07; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 1.0; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.52 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? -0.137 : -0.084;
};
