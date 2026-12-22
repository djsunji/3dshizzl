/* ====================== COCKPIT DES PC-24: PILATUS ACE, VIER BILDSCHIRME IN T-ANORDNUNG, STEUERHÖRNER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Bildschirme werden je nach Zustand neu gezeichnet. Augpunkt der Piloten etwa (3.36, 0.47, ±0.40). Aufteilung und Schalternamen
   sind nach Beschreibungen in Testberichten gebaut und angenähert. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#3d4146', CKPAN2 = '#33373b';                 // dunkelgraues Paneel
const CFL = FLOOR, CKR = 3.84;
const hW = halfW, yZ = (x, z) => yOfZ(x, z, true);
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.75, 0.45, 0.5],
  text: 'One pilot can fly the PC-24 alone, and the cockpit is built around that. Four large screens form a T: a primary flight display (PFD) in front of each pilot and two multifunction displays (MFD) one above the other in the middle. The upper one shows engines and map, the lower one messages and system diagrams. A touchscreen on the pedestal enters routes and frequencies, and a cursor device moves the pointer on the screens. Control wheels move the surfaces through cables and rods. Engine start and the electrical switches sit on the overhead panel.',
  facts: [['Crew', '1 or 2 pilots'], ['Displays', '4 screens of 12 inches: 2 PFD, 2 MFD'], ['Avionics', 'Pilatus ACE (Honeywell Primus Epic 2.0)'], ['Controls', 'control wheels, mechanical'], ['Thrust', 'autothrottle'], ['Stall protection', 'stick shaker, then stick pusher']],
  parts: ['Primary flight displays', 'Upper and lower multifunction display', 'Standby instrument', 'Flight guidance panel', 'Touchscreen controller', 'Thrust levers', 'Flap and speed brake levers', 'Control wheels', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x5f656c, { metal: 0.1, rough: 0.7 }), SD: c.m(0x474c52, { metal: 0.1, rough: 0.75 }), G: c.m(0x1e2124, { metal: 0.05, rough: 0.88 }),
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
function screen(x, X, Y, f) {
  pbox(x, X - 10, Y - 10, DW + 20, DH + 20, '#121416'); x.strokeStyle = '#5b6168'; x.lineWidth = 1; x.strokeRect(X - 10, Y - 10, DW + 20, DH + 20);
  x.save(); x.beginPath(); x.rect(X, Y, DW, DH); x.clip(); x.translate(X, Y); pbox(x, 0, 0, DW, DH, '#030506'); f(x); x.restore();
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
/* PFD mit Funk- und Navigationsspalte am äusseren Rand */
function drawPF(x, s, left) {
  sub2(x, left ? 94 : 2, 0, DH / 230, c2 => drawPFD(c2, s));
  const X = left ? 4 : DW - 88, f = (t, v, y, col) => { pbox(x, X, y, 84, 25, '#10161b'); ptxt(x, t, X + 4, y + 7, 7.5, CYN, 'left'); ptxt(x, v, X + 80, y + 17, 11, col || WHT, 'right', 500); };
  f('COM' + (left ? 1 : 2), left ? '118.100' : '121.500', 6, GRN); f('NAV' + (left ? 1 : 2), left ? '110.50' : '113.80', 34, GRN); f('XPDR', '2417 TA/RA', 62); f('TAS / GS', s.air ? Math.round(s.tas) + ' kt' : '0 kt', 90); f('FLAPS', String(Math.round(s.flap)) + '°', 118, GRN); f('GEAR', s.gearTr ? '////' : s.gearDn ? 'DOWN' : 'UP', 146, s.gearTr ? AMB : GRN); f('BARO', s.alt > 18000 ? 'STD' : '1013 hPa', 174, CYN);
}
/* Rundanzeige eines Triebwerks */
function arcDial(x, X, Y, r, v, max, red, dig, col) {
  const a0 = PI * 0.75, a = q => a0 + PI * 1.4 * clamp(q / max, 0, 1);
  x.lineWidth = 1.4; x.strokeStyle = WHT; x.beginPath(); x.arc(X, Y, r, a0, a(red)); x.stroke(); x.strokeStyle = RED; x.beginPath(); x.arc(X, Y, r, a(red), a(max)); x.stroke();
  for (let i = 0; i <= 10; i++) { const q = a(max * i / 10); pline(x, [[X + r * Math.cos(q), Y + r * Math.sin(q)], [X + (r - 3) * Math.cos(q), Y + (r - 3) * Math.sin(q)]], WHT, 0.7); }
  pline(x, [[X, Y], [X + (r - 3) * Math.cos(a(v)), Y + (r - 3) * Math.sin(a(v))]], col || GRN, 1.8); ptxt(x, dig, X + 3, Y + r * 0.62, 9.5, col || GRN, 'left', 600);
}
/* Oberes MFD: links Triebwerke, rechts Karte mit Route und Wetterradar */
function drawUP(x, s) {
  sub2(x, 96, 0, DH / 230, c2 => drawMFD(c2, s)); pbox(x, 0, 0, 94, DH, '#090d11'); pline(x, [[94, 0], [94, DH]], '#3a4a5a', 0.8);
  [0, 1].forEach(e => { const X = 24 + e * 46, g = s.eng[e]; arcDial(x, X, 28, 19, g.n1, 110, 100, g.n1.toFixed(1)); arcDial(x, X, 76, 17, g.itt, 1000, 855, String(g.itt)); [g.n2.toFixed(1), g.ff, g.oilT, g.oilP].forEach((v, i) => ptxt(x, String(v), X, 108 + i * 13, 9.5, GRN)); });
  [['N1', 40], ['ITT', 86], ['N2', 108], ['PPH', 121], ['°C', 134], ['PSI', 147]].forEach(q => ptxt(x, q[0], 47, q[1], 6.5, CYN));
  if (s.qpm) ptxt(x, 'QPM', 70, 6, 8, GRN, 'center', 700);
  pline(x, [[4, 156], [90, 156]], '#3a4a5a', 0.8); ptxt(x, 'FUEL LB', 47, 163, 6.5, CYN); ptxt(x, String(s.fq[0]), 24, 175, 10, GRN); ptxt(x, String(s.fq[1]), 70, 175, 10, GRN); ptxt(x, 'TOTAL ' + (s.fq[0] + s.fq[1]), 47, 189, 9, WHT);
}
/* Unteres MFD: links Meldungen (CAS), Trimmung, Kabine; rechts Stromnetz, Bremsdruck, Eisschutz */
function drawLO(x, s) {
  pbox(x, 0, 0, 112, DH, '#090d11'); pline(x, [[112, 0], [112, DH]], '#3a4a5a', 0.8); ptxt(x, 'CAS', 56, 8, 8, CYN, 'center', 700);
  s.msgs.forEach((m, i) => { if (i < 7) ptxt(x, m[0], 5, 21 + i * 12, 9, m[1], 'left', 600); });
  pline(x, [[4, 104], [108, 104]], '#3a4a5a', 0.8); [['CABIN ALT', s.cabAlt], ['DIFF PSI', s.dp.toFixed(1)], ['STAB TRIM', s.ths.toFixed(1)], ['BRAKE PSI', s.bp]].forEach((q, i) => { ptxt(x, q[0], 6, 116 + i * 13, 8, WHT, 'left'); ptxt(x, String(q[1]), 106, 116 + i * 13, 9.5, q[0] === 'BRAKE PSI' && s.bp < 2000 ? AMB : GRN, 'right'); });
  pline(x, [[10, 180], [100, 180]], WHT, 1); const sx = 20; pline(x, [[sx, 180], [sx + 34, 176]], WHT, 2); const fa = s.flap * D2R; pline(x, [[sx + 36, 177], [sx + 36 + 20 * Math.cos(fa), 177 + 20 * Math.sin(fa)]], GRN, 2.4); ptxt(x, 'FLAPS ' + Math.round(s.flap), 84, 170, 8, GRN);
  ptxt(x, 'ELECTRICAL', 191, 9, 9, WHT, 'center', 700);
  const bx = (X, Y, w, t, v, on) => { x.strokeStyle = on ? GRN : '#8c9cab'; x.lineWidth = 1.2; x.strokeRect(X - w / 2, Y - 10, w, 20); ptxt(x, t, X, Y - 4, 7.5, WHT); ptxt(x, v, X, Y + 5, 8, on ? GRN : '#8c9cab'); };
  const G = s.gen, ln = (p, on) => pline(x, p, on ? GRN : '#55616d', 1.6);
  ln([[146, 40], [146, 66]], G[0]); ln([[236, 40], [236, 66]], G[1]); ln([[191, 48], [191, 66]], s.ext); ln([[132, 70], [250, 70]], s.bus); ln([[160, 74], [160, 102]], true); ln([[222, 74], [222, 102]], true); ln([[191, 74], [191, 128]], true);
  bx(146, 30, 44, 'GEN 1', G[0] ? '28.0 V' : 'OFF', G[0]); bx(236, 30, 44, 'GEN 2', G[1] ? '28.0 V' : 'OFF', G[1]); if (s.ext) bx(191, 40, 36, 'EXT', '28.5 V', true);
  bx(160, 112, 46, 'BAT 1', s.bus ? '27.8 V' : '24.6 V', true); bx(222, 112, 46, 'BAT 2', s.bus ? '27.8 V' : '24.6 V', true); bx(191, 138, 70, 'ESSENTIAL BUS', 'POWERED', true);
  pline(x, [[118, 156], [264, 156]], '#3a4a5a', 0.8); ptxt(x, 'ICE PROTECTION', 191, 165, 7.5, CYN); [['WING', 140], ['ENG', 191], ['TAIL', 242]].forEach(q => ptxt(x, q[0] + (s.ai ? ' ON' : ' OFF'), q[1], 180, 9, s.ai ? GRN : '#8c9cab'));
}
/* ---------- Instrumentenbrett: 1,40 m breit, 0,52 m hoch ---------- */
const MIPW = 1400, MIPH = 520, MIPK = LOW ? 1.4 : 2.2;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.60, MIP_X1 = 2.70, MIP_Y0 = 0.275, MIP_Y1 = -0.245, MIP_Z = 0.70;
function drawMIP(s) {
  const x = MIPC.x; pbox(x, 0, 0, MIPW, MIPH, CKPAN); pbox(x, 535, 0, 330, MIPH, CKPAN2);
  x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 1.5; [[10, 10, 515, 500], [535, 10, 330, 500], [875, 10, 515, 500]].forEach(r => x.strokeRect(r[0], r[1], r[2], r[3]));
  screen(x, 165, 60, c2 => drawPF(c2, s, true)); screen(x, 565, 40, c2 => drawUP(c2, s)); screen(x, 565, 272, c2 => drawLO(c2, s)); screen(x, 965, 60, c2 => drawPF(c2, s, false));
  /* Master Warning und Master Caution vor jedem Piloten */
  [300, 1100].forEach(c0 => { [['MASTER', 'WARNING', '#4a1210', '#ff3b30', s.warn], ['MASTER', 'CAUTION', '#3d2a06', '#ffaa1f', s.caution]].forEach((w, i) => { const X = c0 - 32 + i * 64; pbox(x, X - 28, 18, 56, 24, w[4] ? w[3] : w[2]); [0, 1].forEach(j => ptxt(x, w[j], X, 25 + j * 10, 8.5, w[4] ? '#1a0b05' : 'rgba(255,255,255,.45)', 'center', 700)); }); });
  /* Ersatzinstrument zwischen linkem PFD und MFD */
  pbox(x, 448, 66, 82, 100, '#0f1113'); x.save(); x.beginPath(); x.rect(454, 74, 70, 74); x.clip(); x.translate(489, 111); x.save(); x.rotate(-s.roll * D2R); const py = s.pitch * 1.5; pbox(x, -90, -150 + py, 180, 150, '#1f7fd6'); pbox(x, -90, py, 180, 150, '#7a4a1f'); x.restore();
  pline(x, [[-16, 0], [-5, 0], [-5, 4]], YEL, 1.6); pline(x, [[16, 0], [5, 0], [5, 4]], YEL, 1.6); pbox(x, -35, -7, 17, 14, '#000'); ptxt(x, String(Math.max(30, Math.round(s.ias))), -26.5, 0.5, 8.5, WHT); pbox(x, 14, -7, 21, 14, '#000'); ptxt(x, String(s.alt), 24.5, 0.5, 7.5, WHT); x.restore(); ptxt(x, 'STANDBY', 489, 157, 8, '#c9ced3');
  /* Fahrwerkshebel rechts neben den mittleren Bildschirmen, links Parkbremse */
  pbox(x, 878, 285, 72, 170, '#24282c'); ptxt(x, 'LDG GEAR', 914, 297, 10, '#e6e8ea', 'center', 700); ptxt(x, 'UP', 914, 318, 11, '#e6e8ea'); ptxt(x, 'DN', 914, 442, 11, '#e6e8ea');
  [[914, 465], [900, 480], [928, 480]].forEach(p => { x.fillStyle = s.gearTr ? '#d8352b' : s.gearDn ? '#25c45a' : '#15181b'; x.beginPath(); x.arc(p[0], p[1], 5, 0, TAU); x.fill(); });
  [[300, 1], [1100, 0]].forEach(q => { [-70, 70].forEach(d => { x.fillStyle = '#15171a'; x.beginPath(); x.arc(q[0] + d, 390, 24, 0, TAU); x.fill(); for (let k = -2; k <= 2; k++) pbox(x, q[0] + d - 17, 389 + k * 7, 34, 2, '#5f666d'); }); ptxt(x, 'AUDIO', q[0], 372, 9, '#c9ced3'); for (let k = 0; k < 6; k++) { x.fillStyle = '#15171a'; x.beginPath(); x.arc(q[0] - 30 + (k % 3) * 30, 392 + (k / 3 | 0) * 26, 9, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(q[0] - 30 + (k % 3) * 30, 392 + (k / 3 | 0) * 26, 4, 0, TAU); x.fill(); } });
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur; Leuchttasten sind im Normalzustand dunkel ---------- */
const OVHW = 520, OVHH = 420, OVHC = ckCanvas(OVHW, OVHH, LOW ? 1.2 : 2.0);
(function () {
  const x = OVHC.x; pbox(x, 0, 0, OVHW, OVHH, CKPAN);
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#aeb4ba'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 10, 10, '#eef0f2', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 7, 0, TAU); x.fill(); pbox(x, X - 1.8, Y - 13, 3.6, 13, '#cfd4d6'); ptxt(x, l, X, Y + 15, 8, '#eef0f2'); };
  const pb = (X, Y, l, col) => { pbox(x, X - 17, Y - 11, 34, 22, col || '#111417'); x.strokeStyle = '#8b9299'; x.strokeRect(X - 17, Y - 11, 34, 22); ptxt(x, l, X, Y + 19, 8, '#eef0f2'); };
  box2(12, 12, 244, 120, 'ELECTRICAL'); ['BAT 1', 'BAT 2', 'EXT PWR', 'GEN 1', 'GEN 2'].forEach((t, i) => sw(38 + i * 47, 62, t)); ['CROSS TIE', 'AV BUS', 'CABIN BUS'].forEach((t, i) => sw(62 + i * 70, 105, t));
  box2(264, 12, 244, 120, 'ENGINES'); ['STOP RUN 1', 'START 1', 'START 2', 'STOP RUN 2'].forEach((t, i) => (i % 3 ? pb : sw)(294 + i * 61, 62, t)); ['IGNITION', 'QUIET PWR'].forEach((t, i) => pb(346 + i * 80, 105, t));
  box2(12, 142, 244, 100, 'FIRE'); [['ENG ISOL 1', '#5a1612'], ['FIRE XTING', '#3d2a06'], ['TEST', 0], ['ENG ISOL 2', '#5a1612']].forEach((q, i) => pb(44 + i * 60, 192, q[0], q[1]));
  box2(264, 142, 244, 100, 'FUEL'); ['PUMP L', 'CROSSFEED', 'PUMP R'].forEach((t, i) => sw(310 + i * 76, 192, t));
  box2(12, 252, 244, 74, 'BLEED AIR · CABIN PRESSURE'); ['BLEED 1', 'CROSS', 'BLEED 2', 'DUMP'].forEach((t, i) => sw(44 + i * 60, 297, t));
  box2(264, 252, 244, 74, 'ICE PROTECTION'); ['AUTO', 'WING', 'ENG', 'TAIL', 'WSHLD', 'PROBES'].forEach((t, i) => sw(286 + i * 40, 297, t));
  box2(12, 336, 496, 72, 'LIGHTS'); ['NAV', 'BEACON', 'STROBE', 'LANDING', 'TAXI', 'LOGO', 'WING ICE', 'CABIN', 'BELTS', 'EMER'].forEach((t, i) => sw(38 + i * 49, 380, t));
  OVHC.t.needsUpdate = true;
})();
/* ---------- Mittelsockel: Touchscreen, Hebelfeld, Trimmung, Cursorgerät ---------- */
const PEDC = ckCanvas(300, 760, LOW ? 1.2 : 2.0);
(function () {
  const x = PEDC.x; pbox(x, 0, 0, 300, 760, '#33373b');
  const unit = (X, Y, w, h, t) => { pbox(x, X, Y, w, h, '#1f2326'); x.strokeStyle = '#565d64'; x.lineWidth = 0.8; x.strokeRect(X, Y, w, h); if (t) ptxt(x, t, X + w / 2, Y + 11, 10.5, '#e2e6ea', 'center', 700); };
  /* Touchscreen-Bediengerät: Flugplanseite */
  unit(30, 14, 240, 170); pbox(x, 40, 24, 220, 150, '#050b10'); ptxt(x, 'FLIGHT PLAN', 50, 36, 11, WHT, 'left', 700); ptxt(x, 'LSZC → LFMN', 250, 36, 11, CYN, 'right');
  [['VEBIT', '266°', '12 NM'], ['TRA', '254°', '31 NM'], ['KPT', '180°', '44 NM']].forEach((q, i) => { pbox(x, 46, 48 + i * 22, 140, 19, i ? '#14212c' : '#3b1f49'); ptxt(x, q[0], 52, 58 + i * 22, 10.5, i ? WHT : MAG, 'left'); ptxt(x, q[1], 118, 58 + i * 22, 10, GRN, 'right'); ptxt(x, q[2], 180, 58 + i * 22, 10, GRN, 'right'); });
  ['DIRECT', 'PROC', 'RADIO'].forEach((t, i) => { pbox(x, 192, 48 + i * 22, 62, 19, '#1d3345'); ptxt(x, t, 223, 58 + i * 22, 10, WHT); }); ['PERF', 'COM/NAV', 'CABIN', 'CHKLIST'].forEach((t, i) => { pbox(x, 46 + i * 53, 126, 48, 34, '#1d3345'); ptxt(x, t, 70 + i * 53, 143, 9.5, WHT); });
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
  const x = APC.x; pbox(x, 0, 0, 560, 60, '#141618'); pbox(x, 3, 3, 554, 54, CKPAN);
  ['FD', 'CRS', 'AT', 'SPD', 'APR', 'HDG', 'NAV', 'AP', 'YD', 'ALT', 'VS', 'VNAV', 'CRS'].forEach((t, i) => { const X = 28 + i * 42; if (/CRS|SPD|HDG|ALT/.test(t)) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, 23, 11, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(X, 23, 6.5, 0, TAU); x.fill(); } else { pbox(x, X - 14, 14, 28, 18, '#121416'); pbox(x, X - 8, 17, 16, 2, t === 'YD' ? '#3ce46c' : '#4b5157'); } ptxt(x, t, X, 46, 10, '#eef0f2'); });
  APC.t.needsUpdate = true;
})();

(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(2.1, CKR, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.002, u * hW(x, CFL, 0.05)], { flip: true }), c.m(0x2b2f34, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt, Textur in mm */
  const mipG = gridGeo([0, 1], range(0, 1, 10), (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v); return [x, y, lerp(1, -1, u) * Math.min(MIP_Z, hW(x, y, 0.035))]; }, { uv: (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v), k = Math.min(1, hW(x, y, 0.035) / MIP_Z); return [0.5 + (u - 0.5) * k, 1 - v]; }, flip: true });
  const mipM = c.add(mipG, c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.30 }), null, 'Instrument panel with four displays');
  mipM.material.emissiveMap = MIPC.t;
  /* Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, MIP_Y1, 3), range(-1, 1, 10), (y, u) => [MIP_X1 + 0.005, y, u * Math.min(MIP_Z, hW(MIP_X1, y, 0.05))], { skip: (a, b, u, v) => Math.abs(u + v) / 2 > 0.28 }));
  SD.push(gridGeo(range(CFL, 0.10, 3), range(-1, 1, 10), (y, u) => [2.16, y, u * hW(2.16, y, 0.05)]));
  /* Blendschutz: von der Oberkante des Bretts bis zur Scheibenunterkante, mit Autopilotfeld */
  { const zB = u => u * Math.min(0.74, hW(MIP_X0, 0.31, 0.03));
    const base = u => { const a = Math.abs(u) * 0.70; let lo = 2.0, hi = 2.75; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (hW(m, 0.318) > a) hi = m; else lo = m; } return Math.max(2.21, hi + 0.012); };
    G.push(gridGeo(range(-1, 1, 24), range(0, 1, 6), (u, f) => { const x = lerp(MIP_X0 + 0.035, Math.min(MIP_X0 + 0.03, base(u)), f), y = 0.312 + 0.012 * Math.sin(PI * f) * (1 - u * u), z = Math.sign(u) * Math.min(Math.abs(lerp(zB(u), u * 0.70, f)), hW(x, y, 0.012)); return [x, y, z]; }));
    G.push(gridGeo(range(-1, 1, 24), [0, 1, 2], (u, f) => [[MIP_X0 + 0.035, MIP_X0 + 0.055, MIP_X0 + 0.02][f], [0.312, 0.292, 0.262][f], zB(u)])); }
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [MIP_X0 + 0.062 + 0.004 * v, lerp(0.322, 0.268, v), lerp(0.26, -0.26, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: APC.t, metal: 0, rough: 0.6 }), null, 'Flight guidance panel (autopilot)');
  BK.push(rbox(0.05, 0.062, 0.53, 0.012, MIP_X0 + 0.036, 0.296, 0));
  /* Mittelsockel */
  const PZ = 0.15, PX0 = 2.72, PX1 = 3.48, PY0 = -0.36, PY1 = -0.22;
  SIDES.forEach(sd => S.push(gridGeo([0, 0.65, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.7 ? PY1 : PY0, v), PZ * sd])));
  S.push(gridGeo([0, 1], [0, 1], (u, v) => [PX1, lerp(CFL, PY0, u), lerp(-PZ, PZ, v)]));
  c.add(gridGeo([0, 0.35, 1], [0, 1], (v, u) => [lerp(PX1, PX0, v), v > 0.3 ? PY1 + 0.001 : PY0 + 0.001, lerp(PZ, -PZ, u)], { uv: (v, u) => [u, v] }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6, side: T.DoubleSide }), null, 'Centre pedestal with touchscreen and levers');
  /* Überkopfpaneel */
  const OX0 = 3.06, OX1 = 3.48, OY = x => yZ(x, 0.26) - 0.075;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), OY(lerp(OX0, OX1, v)), lerp(0.26, -0.26, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel with engine start switches');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => { const x = lerp(OX0, OX1, u); return [x, lerp(OY(x) - 0.002, yZ(x, 0.26), v), 0.26 * sd]; })));
  S.push(gridGeo([-1, 1], [0, 1], (u, v) => [OX0, lerp(OY(OX0) - 0.002, yZ(OX0, 0.26), v), 0.26 * u]));
  /* Schubhebel, Hebel für Speed Brake und Klappen */
  const ly = 0.028;
  [0.028, -0.028].forEach(z => {
    const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, 0); c.g.add(g); COCKPIT.thr.push(g);
    g.add(new T.Mesh(merge([box(0.010, 0.15, 0.012, 0, 0.075, z)]), CKM.MET)); g.add(new T.Mesh(rbox(0.034, 0.045, 0.046, 0.014, -0.004, 0.165, z), CKM.BLK));
  });
  const lev = (z, m, k) => { const g = new T.Group(); g.position.set(3.03, PY1 - 0.05, z); c.g.add(g); g.add(new T.Mesh(merge([box(0.008, 0.12, 0.008, 0, 0.06, 0), k]), m)); return g; };
  COCKPIT.sb = lev(0.102, CKM.MET, rbox(0.03, 0.022, 0.026, 0.008, 0, 0.125, 0)); COCKPIT.flap = lev(-0.102, CKM.WH, rbox(0.016, 0.026, 0.036, 0.006, 0, 0.125, 0));
  /* Fahrwerkshebel am Brett (rechts neben den mittleren Bildschirmen) */
  const gl = new T.Group(); gl.position.set(MIP_X0 + 0.07, -0.13, -0.214); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.045, 0.008, 0.008, 0.022, 0, 0), cyl(0.017, 0.017, 0.022, 'z', 0.052, 0, 0, 20)]), CKM.WH));
  /* Steuersäule aus dem Brett mit Steuerhorn, Pedale, Sitze */
  SIDES.forEach(sd => {
    const z = 0.40 * sd, col = new T.Group(); col.position.set(2.66, -0.12, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(rod(V(-0.02, -0.02, 0), V(0.20, 0.045, 0), 0.021, 16), CKM.MET));
    const yk = new T.Group(); yk.position.set(0.21, 0.048, 0); yk.rotation.z = 0.28; col.add(yk); COCKPIT.yoke.push(yk);
    const L = [rbox(0.045, 0.075, 0.10, 0.018, 0, 0, 0)]; SIDES.forEach(q => { L.push(tube([V(0, -0.005, 0.03 * q), V(0.003, -0.028, 0.09 * q), V(0.012, -0.018, 0.138 * q), V(0.02, 0.03, 0.152 * q), V(0.022, 0.095, 0.146 * q)], 0.0155, { rs: 12 }), sph(0.017, 0.022, 0.098, 0.146 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.add(new T.Mesh(merge([rbox(0.012, 0.04, 0.055, 0.004, 0.022, 0.006, 0), box(0.014, 0.014, 0.010, 0.030, 0.085, 0.146), box(0.014, 0.014, 0.010, 0.030, 0.085, -0.146)]), CKM.CRM));
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.03, 0.15, 0.085, 0.012, 0, CFL + 0.15, z + q * 0.085, { rz: 0.35 }), CKM.BLK); p.position.x = 2.52; p.userData.q = q * sd; pd.add(p); });
    const mSt = c.m(0x3a3632, { metal: 0, rough: 0.7 });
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
  const L = new T.PointLight(0xfff0dc, 0.55, 2.2, 2); L.position.set(3.25, 0.66, 0); root.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 }, OCC_INV = { value: new T.Matrix4() };       // OCC_INV: Welt -> Flugzeugachsen (Bodenlage, Fluglage)
function syncOccInv() { root.updateMatrixWorld(); OCC_INV.value.copy(root.matrixWorld).invert(); }
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.68, 0.75, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(2.60, 2.95, p.x) + smoothstep(-0.05, 0.28, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(-0.10, 0.60, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.15, 0.65, p.y) * smoothstep(2.60, 2.95, p.x);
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
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? -0.13 : -0.055;
};
