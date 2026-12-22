/* ====================== COCKPIT DES CRJ900: SECHS BILDSCHIRME (COLLINS PRO LINE 4), STEUERHÖRNER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Bildschirme werden je nach Zustand neu gezeichnet. Augpunkt des Kapitäns lokal ca. (2.92, 0.90, 0.51), im Flugzeug um (CKX, CKY) verschoben. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#5b6067', CKPAN2 = '#4c5157';                 // graues Paneel
/* Das Cockpit ist lokal gebaut und als Ganzes an die Lage der Scheiben gesetzt */
const CKX = -0.14, CKY = -0.28, CFL = FLOOR - CKY, CKR = 3.84;
const hW = (x, y, i) => halfW(x + CKX, y + CKY, i), yZ = (x, z) => yOfZ(x + CKX, z, true) - CKY;
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.35, 0.5, 0.8],
  text: 'A glass cockpit with six screens (Collins Pro Line 4). Outside in front of each pilot is the primary flight display (PFD), next to it the multifunction display (MFD) with route, radar or checklists. The two screens in the middle belong to the EICAS: on the left engine data, gear, flaps and the warning messages, on the right status and system diagrams. Pilots fly with control wheels and columns that are linked to the hydraulic control units by cables. On the glareshield sits the flight control panel for autopilot and flight director. The overhead panel follows the dark cockpit idea: no light means normal.',
  facts: [['Crew', '2 pilots'], ['Displays', '6 screens: 2 PFD, 2 MFD, 2 EICAS'], ['Avionics', 'Collins Pro Line 4'], ['Controls', 'control wheels, cables to hydraulic PCUs'], ['Navigation', '2 flight management systems (FMS) with CDUs'], ['Stall warning', 'stick shaker, then stick pusher']],
  parts: ['Primary flight displays', 'Multifunction displays', 'EICAS displays', 'Flight control panel', 'Thrust levers', 'Flap and spoiler levers', 'Stabiliser trim switches', 'FMS control units', 'Control columns', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x5f656c, { metal: 0.1, rough: 0.7 }), SD: c.m(0x474c52, { metal: 0.1, rough: 0.75 }), G: c.m(0x1e2124, { metal: 0.05, rough: 0.88 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], rev: [], sb: null, flap: null, yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const pline = (x, pts, col, w, close) => { x.strokeStyle = col; x.lineWidth = w || 1; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); x.stroke(); };
const pbox = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
/* Bildschirmrahmen; f zeichnet in einem Feld von 200 × 230 mm */
function screen(x, X, Y, f) {
  pbox(x, X - 9, Y - 9, 218, 248, '#26292d'); x.strokeStyle = '#7b8188'; x.lineWidth = 1; x.strokeRect(X - 9, Y - 9, 218, 248);
  x.save(); x.beginPath(); x.rect(X, Y, 200, 230); x.clip(); x.translate(X, Y); pbox(x, 0, 0, 200, 230, '#030506'); f(x); x.restore();
}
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
/* Rundanzeige des EICAS */
function arcDial(x, X, Y, r, v, max, red, dig, col) {
  const a0 = PI * 0.75, a = q => a0 + PI * 1.4 * clamp(q / max, 0, 1);
  x.lineWidth = 1.4; x.strokeStyle = WHT; x.beginPath(); x.arc(X, Y, r, a0, a(red)); x.stroke(); x.strokeStyle = RED; x.beginPath(); x.arc(X, Y, r, a(red), a(max)); x.stroke();
  for (let i = 0; i <= 10; i++) { const q = a(max * i / 10); pline(x, [[X + r * Math.cos(q), Y + r * Math.sin(q)], [X + (r - 4) * Math.cos(q), Y + (r - 4) * Math.sin(q)]], WHT, 0.8); }
  pline(x, [[X, Y], [X + (r - 3) * Math.cos(a(v)), Y + (r - 3) * Math.sin(a(v))]], col || GRN, 2); ptxt(x, dig, X + 4, Y + r * 0.62, 11, col || GRN, 'left', 600);
}
/* EICAS 1: Triebwerke, Meldungen, Fahrwerk, Vorflügel und Klappen, Kraftstoff */
function drawED1(x, s) {
  [0, 1].forEach(e => { const X = 34 + e * 66, g = s.eng[e]; arcDial(x, X, 34, 26, g.n1, 110, 98.6, g.n1.toFixed(1)); arcDial(x, X, 92, 22, g.itt, 1100, 945, String(g.itt)); ptxt(x, g.n2.toFixed(1), X, 130, 10.5, GRN); ptxt(x, String(g.ff), X, 143, 10.5, GRN); ptxt(x, String(g.oilT), X, 156, 10.5, GRN); ptxt(x, String(g.oilP), X, 169, 10.5, g.oilP < 25 ? RED : GRN);
    if (s.rev > 0.9 && g.n1 > 5) ptxt(x, 'REV', X, 20, 9, GRN, 'center', 700); });
  [['N1', 40], ['ITT', 98], ['N2', 130], ['FF', 143], ['OIL T', 156], ['OIL P', 169]].forEach(q => ptxt(x, q[0], 67, q[1], 7.5, CYN));
  s.msgs.forEach((m, i) => { if (i < 11) ptxt(x, m[0], 136, 12 + i * 12, 8.6, m[1], 'left', 600); });
  pline(x, [[4, 178], [130, 178]], '#6c747c', 0.8); ptxt(x, 'GEAR', 20, 186, 7.5, CYN);
  [[20, 200], [10, 216], [30, 216]].forEach(p => { pbox(x, p[0] - 8, p[1] - 6, 16, 12, s.gearTr ? '#a86a00' : s.gearDn ? '#0f8a35' : '#1a1e22'); ptxt(x, s.gearTr ? '//' : s.gearDn ? 'DN' : 'UP', p[0], p[1] + 0.5, 8, WHT); });
  ptxt(x, 'SLATS / FLAPS', 88, 186, 7.5, CYN); pline(x, [[56, 208], [70, 200], [104, 200], [122, 206]], WHT, 1); const sx = 56 - 6 * s.slat, sy = 208 + 5 * s.slat; pline(x, [[sx, sy], [66 - 6 * s.slat, 201 + 4 * s.slat]], GRN, 2.4); const fa = s.flap * D2R; pline(x, [[106, 202], [106 + 18 * Math.cos(fa), 202 + 18 * Math.sin(fa)]], GRN, 2.4); ptxt(x, String(Math.round(s.flap)), 92, 218, 11, GRN);
  ptxt(x, 'FUEL KGS', 165, 186, 7.5, CYN); ptxt(x, String(s.fq[0]), 150, 199, 10, GRN); ptxt(x, String(s.fq[1]), 184, 199, 10, GRN); ptxt(x, String(s.fq[2]), 167, 211, 10, GRN); ptxt(x, 'TOT ' + (s.fq[0] + s.fq[1] + s.fq[2]), 167, 223, 9.5, GRN);
}
/* EICAS 2: Status, Trimmung, Kabinendruck, APU und Hydraulikschema */
function drawED2(x, s) {
  ptxt(x, 'STATUS', 100, 9, 10, WHT, 'center', 700);
  ptxt(x, 'TRIMS', 42, 24, 8, CYN); ptxt(x, 'STAB', 20, 38, 8, WHT); pline(x, [[42, 32], [42, 72]], WHT, 1); const ty = 36 + clamp((s.ths + 2) / 15, 0, 1) * 34; pline(x, [[42, ty], [52, ty - 4], [52, ty + 4]], GRN, 1, true); ptxt(x, (s.ths + 2).toFixed(1), 20, 50, 10, GRN);
  pline(x, [[66, 50], [106, 50]], WHT, 1); ptxt(x, 'AIL', 86, 42, 7.5, WHT); pline(x, [[86, 50], [82, 57], [90, 57]], GRN, 1, true); ptxt(x, 'RUD', 86, 64, 7.5, WHT); pline(x, [[66, 71], [106, 71]], WHT, 1); pline(x, [[86, 71], [82, 77], [90, 77]], GRN, 1, true);
  ptxt(x, 'CABIN', 160, 24, 8, CYN); [['C ALT', s.cabAlt], ['RATE', '0'], ['ΔP', s.dp.toFixed(1)], ['CREW OXY', '1720']].forEach((q, i) => { ptxt(x, q[0], 128, 36 + i * 12, 8, WHT, 'left'); ptxt(x, String(q[1]), 194, 36 + i * 12, 9.5, GRN, 'right'); });
  ptxt(x, 'APU', 24, 90, 8, CYN); ptxt(x, 'RPM ' + s.apuN, 24, 101, 9, s.apuN > 5 ? GRN : WHT); pline(x, [[4, 112], [196, 112]], '#6c747c', 0.8);
  ptxt(x, 'HYDRAULIC', 100, 121, 9, WHT, 'center', 700);
  const C = [[34, 'SYS 1', '1A', '1B'], [166, 'SYS 2', '2A', '2B'], [100, 'SYS 3', '3A', '3B']];
  C.forEach((q, i) => { const on = s.hp[i] > 1800, col = on ? GRN : AMB; x.strokeStyle = WHT; x.lineWidth = 1; x.strokeRect(q[0] - 13, 132, 26, 20); ptxt(x, q[1], q[0], 142, 8, WHT); [-1, 1].forEach((d, j) => { const pX = q[0] + d * 13, run = s.pump[i][j]; pline(x, [[pX, 152], [pX, 162]], WHT, 1); x.strokeStyle = run ? GRN : WHT; x.lineWidth = 1.3; x.beginPath(); x.arc(pX, 170, 8, 0, TAU); x.stroke(); ptxt(x, q[2 + j], pX, 170.5, 8, run ? GRN : WHT); pline(x, [[pX, 178], [pX, 188], [q[0], 188]], run ? GRN : WHT, 1.2); }); pline(x, [[q[0], 188], [q[0], 200]], col, 1.6); ptxt(x, String(s.hp[i]), q[0], 210, 10.5, col); });
  ptxt(x, 'PSI', 100, 223, 8, CYN);
}
/* ---------- Instrumentenbrett: 1,80 m breit, 0,60 m hoch ---------- */
const MIPW = 1800, MIPH = 600, MIPK = LOW ? 1.1 : 1.8;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.36, MIP_X1 = 2.45, MIP_Y0 = 0.68, MIP_Y1 = 0.08, MIP_Z = 0.90;
function drawMIP(s) {
  const x = MIPC.x; pbox(x, 0, 0, MIPW, MIPH, CKPAN); pbox(x, 660, 0, 480, MIPH, CKPAN2);
  x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1.5; [[14, 12, 632, 576], [660, 12, 480, 576], [1154, 12, 632, 576]].forEach(r => x.strokeRect(r[0], r[1], r[2], r[3]));
  screen(x, 180, 60, c2 => drawPFD(c2, s)); screen(x, 412, 60, c2 => drawMFD(c2, s));
  screen(x, 688, 60, c2 => drawED1(c2, s)); screen(x, 912, 60, c2 => drawED2(c2, s));
  screen(x, 1188, 60, c2 => drawMFD(c2, s)); screen(x, 1420, 60, c2 => drawPFD(c2, s));
  /* Master Warning und Master Caution */
  [[400, 1], [1400, -1]].forEach(q => { [['MASTER', 'WARNING', '#5a1612', '#ff3b30', s.warn], ['MASTER', 'CAUTION', '#4a3207', '#ffaa1f', s.caution]].forEach((w, i) => { const X = q[0] - 34 + i * 68; pbox(x, X - 28, 20, 56, 24, w[4] ? w[3] : w[2]); [0, 1].forEach(j => ptxt(x, w[j], X, 27 + j * 10, 8.5, w[4] ? '#1a0b05' : 'rgba(255,255,255,.45)', 'center', 700)); }); });
  /* integriertes Ersatzinstrument, Fahrwerkshebel, Notentriegelung */
  pbox(x, 832, 330, 136, 128, '#1b1d20'); x.save(); x.beginPath(); x.rect(842, 340, 116, 108); x.clip(); x.translate(900, 394); x.save(); x.rotate(-s.roll * D2R); const py = s.pitch * 2.2; pbox(x, -120, -200 + py, 240, 200, '#1f7fd6'); pbox(x, -120, py, 240, 200, '#7a4a1f'); x.restore();
  pline(x, [[-26, 0], [-8, 0], [-8, 5]], YEL, 2); pline(x, [[26, 0], [8, 0], [8, 5]], YEL, 2); pbox(x, -58, -12, 26, 24, '#000'); ptxt(x, String(Math.max(30, Math.round(s.ias))), -45, 0, 12, WHT); pbox(x, 28, -12, 30, 24, '#000'); ptxt(x, String(s.alt), 43, 0, 10.5, WHT); x.restore(); ptxt(x, 'STANDBY', 900, 468, 10, '#d5d9dd');
  pbox(x, 1010, 340, 90, 200, '#2a2d31'); ptxt(x, 'LANDING GEAR', 1055, 352, 11, '#e6e8ea', 'center', 700); ptxt(x, 'UP', 1055, 380, 12, '#e6e8ea'); ptxt(x, 'DN', 1055, 525, 12, '#e6e8ea');
  pbox(x, 700, 340, 90, 120, '#2a2d31'); ptxt(x, 'NOSE DOOR', 745, 352, 10, '#e6e8ea'); ptxt(x, 'ANTI-SKID', 745, 410, 10, '#e6e8ea'); [372, 430].forEach(y => { x.fillStyle = '#cfd4d6'; x.fillRect(742, y, 6, 16); });
  [[270, 'CAPTAIN'], [1530, 'FIRST OFFICER']].forEach(q => { ptxt(x, q[1], q[0], 560, 14, '#c9ced3', 'center', 700); [-60, 0, 60].forEach(d => { x.fillStyle = '#17191c'; x.beginPath(); x.arc(q[0] + d, 400, 20, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(q[0] + d, 400, 9, 0, TAU); x.fill(); }); ptxt(x, 'AIR', q[0], 440, 10, '#c9ced3'); });
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur; Leuchttasten sind im Normalzustand dunkel ---------- */
const OVHW = 820, OVHH = 760, OVHC = ckCanvas(OVHW, OVHH, LOW ? 0.9 : 1.4);
(function () {
  const x = OVHC.x; pbox(x, 0, 0, OVHW, OVHH, CKPAN);
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#dfe3dc'; x.lineWidth = 1; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 10, 11, '#eef0f2', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 7, 0, TAU); x.fill(); pbox(x, X - 1.8, Y - 14, 3.6, 14, '#cfd4d6'); ptxt(x, l, X, Y + 15, 8.5, '#eef0f2'); };
  const pb = (X, Y, l) => { pbox(x, X - 16, Y - 12, 32, 24, '#111417'); x.strokeStyle = '#8b9299'; x.strokeRect(X - 16, Y - 12, 32, 24); ptxt(x, l, X, Y + 20, 8.5, '#eef0f2'); };
  box2(20, 20, 380, 170, 'ELECTRICAL POWER'); ['IDG 1', 'GEN 1', 'APU GEN', 'AC', 'GEN 2', 'IDG 2'].forEach((t, i) => (i === 0 || i === 5 || i === 3 ? pb : sw)(55 + i * 62, 80, t)); ['BATT MASTER', 'DC SERVICE', 'AC ESS XFER'].forEach((t, i) => sw(100 + i * 110, 145, t));
  box2(420, 20, 380, 170, 'FUEL · APU'); ['L BOOST', 'XFLOW L', 'GRAVITY', 'XFLOW R', 'R BOOST'].forEach((t, i) => pb(470 + i * 70, 80, t)); ['PWR FUEL', 'START STOP'].forEach((t, i) => pb(560 + i * 110, 145, t));
  box2(20, 205, 380, 150, 'BLEED AIR'); ['BLEED L', 'SOURCE', 'ISOL', 'MANUAL', 'BLEED R'].forEach((t, i) => pb(70 + i * 70, 270, t));
  box2(420, 205, 380, 150, 'ENGINE START · FIRE'); ['START L', 'STOP L', 'IGN', 'STOP R', 'START R'].forEach((t, i) => pb(470 + i * 70, 270, t));
  box2(20, 370, 380, 150, 'HYDRAULIC'); ['1B', '3A', '3B', '2B'].forEach((t, i) => sw(80 + i * 85, 445, t)); ptxt(x, 'AUTO', 210, 415, 9, '#eef0f2');
  box2(420, 370, 380, 150, 'CABIN PRESS'); ['PRESS CONT', 'MAN ALT', 'MAN RATE', 'EMER DEPRESS'].forEach((t, i) => (i % 3 ? sw : pb)(475 + i * 90, 445, t));
  box2(20, 535, 380, 100, 'AIR CONDITIONING'); ['L PACK', 'RECIRC', 'RAM AIR', 'CARGO', 'R PACK'].forEach((t, i) => pb(70 + i * 70, 585, t));
  box2(420, 535, 380, 100, 'ANTI-ICE'); ['WING', 'COWL L', 'COWL R', 'WSHLD L', 'WSHLD R', 'PROBES'].forEach((t, i) => sw(455 + i * 62, 595, t));
  box2(20, 650, 780, 90, 'LIGHTS'); ['LDG L', 'LDG NOSE', 'LDG R', 'TAXI', 'NAV', 'BEACON', 'STROBE', 'LOGO', 'WING INSP', 'NO SMOKING', 'SEAT BELTS'].forEach((t, i) => sw(65 + i * 69, 700, t));
  OVHC.t.needsUpdate = true;
})();
/* ---------- Mittelsockel: zwei FMS-Bediengeräte, Hebelfeld, Trimmung, Funk ---------- */
const PEDC = ckCanvas(420, 900, LOW ? 1.0 : 1.5);
(function () {
  const x = PEDC.x; pbox(x, 0, 0, 420, 900, '#3d4248');
  const unit = (X, Y, w, h, t) => { pbox(x, X, Y, w, h, '#24282c'); if (t) ptxt(x, t, X + w / 2, Y + 11, 11, '#e2e6ea', 'center', 700); };
  [16, 214].forEach(X => { unit(X, 8, 190, 196); pbox(x, X + 22, 20, 146, 78, '#04110a'); ['ACT LEGS', '266°  12.4NM', 'VEBIT', 'TRA', 'KPT'].forEach((s, i) => ptxt(x, s, X + 28, 30 + i * 14, 10.5, i ? GRN : WHT, 'left', 500, MONO)); for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) pbox(x, X + 14 + q * 18.6, 106 + r * 15.5, 14, 11, '#4b5157'); });
  ptxt(x, 'FLT SPLR', 46, 235, 11, '#eef0f2'); ptxt(x, 'THRUST', 210, 235, 12, '#eef0f2'); ptxt(x, 'SLATS / FLAPS', 370, 235, 11, '#eef0f2'); [0, 1, 8, 20, 30, 45].forEach((f, i) => ptxt(x, String(f), 404, 262 + i * 30, 12, '#eef0f2', 'right')); ['RET', '1/4', '1/2', '3/4', 'MAX'].forEach((f, i) => ptxt(x, f, 12, 262 + i * 36, 10, '#eef0f2', 'left'));
  unit(16, 470, 120, 90, 'STAB TRIM'); ['CH 1', 'CH 2'].forEach((t, i) => { pbox(x, 30 + i * 50, 495, 36, 30, '#0f1214'); ptxt(x, t, 48 + i * 50, 540, 10, '#e2e6ea'); }); unit(150, 470, 120, 90, 'YAW DAMPER'); [0, 1].forEach(i => { pbox(x, 164 + i * 50, 495, 36, 30, '#0f1214'); ptxt(x, String(i + 1), 182 + i * 50, 540, 10, '#e2e6ea'); }); unit(284, 470, 120, 90, 'ENGINE SYNC');
  [16, 214].forEach((X, i) => { unit(X, 575, 190, 110, 'RADIO TUNING ' + (i + 1)); pbox(x, X + 16, 595, 158, 52, '#04110a'); ptxt(x, 'COM' + (i + 1) + ' ' + ['118.100', '121.500'][i], X + 24, 609, 12, GRN, 'left', 500, MONO); ptxt(x, 'NAV' + (i + 1) + ' ' + ['110.50', '113.80'][i], X + 24, 630, 12, GRN, 'left', 500, MONO); });
  unit(16, 700, 388, 80, 'EICAS CONTROL PANEL'); ['PRI', 'STAT', 'ECS', 'HYD', 'ELEC', 'FUEL', 'F/CTL', 'A/ICE', 'DOORS'].forEach((t, i) => { pbox(x, 26 + i * 42, 728, 34, 24, '#0f1214'); ptxt(x, t, 43 + i * 42, 741, 9.5, '#e2e6ea'); });
  unit(16, 795, 185, 90, 'ROLL DISC · PITCH DISC'); unit(219, 795, 185, 90, 'AILERON / RUDDER TRIM');
  PEDC.t.needsUpdate = true;
})();
/* Bedienfeld des Autopiloten auf dem Blendschutz (Flight Control Panel) */
const APC = ckCanvas(700, 90, LOW ? 1.4 : 2.0);
(function () {
  const x = APC.x; pbox(x, 0, 0, 700, 90, '#1d2022'); pbox(x, 4, 4, 692, 82, CKPAN);
  ['FD', 'AP ENG', 'TURB', 'SPEED', 'APPR', 'HDG', 'NAV', '1/2 BANK', 'ALT', 'VS', 'VNAV', 'XFR', 'AP DISC'].forEach((t, i) => { const X = 32 + i * 53; if (i === 3 || i === 5 || i === 8) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, 34, 14, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(X, 34, 8, 0, TAU); x.fill(); } else if (i === 12) pbox(x, X - 24, 24, 48, 22, '#b3221c'); else pbox(x, X - 18, 23, 36, 22, '#121416'); ptxt(x, t, X, 66, 11, '#eef0f2'); });
  APC.t.needsUpdate = true;
})();

(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(1.9, CKR, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.003, u * hW(x, CFL, 0.07)], { flip: true }), c.m(0x2b323a, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt, Textur in mm */
  const mipG = gridGeo([0, 1], range(0, 1, 8), (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v); return [x, y, lerp(1, -1, u) * Math.min(MIP_Z, hW(x, y, 0.05))]; }, { uv: (u, v) => [u, 1 - v], flip: true });
  const mipM = c.add(mipG, c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.30 }), null, 'Instrument panel with six displays');
  mipM.material.emissiveMap = MIPC.t;
  /* Rahmen und Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, MIP_Y1, 3), range(-1, 1, 10), (y, u) => [MIP_X1 + 0.02, y, u * Math.min(MIP_Z, hW(MIP_X1, y, 0.06))]));
  /* Blendschutz mit Autopilotfeld */
  { const B0 = cwPt(CWIN[0][0], 1), B1 = cwPt(CWIN[0][1], 1), zB = Math.min(1.0, hW(2.36, 0.72, 0.05));
    G.push(gridGeo(range(-1, 1, 16), range(0, 1, 6), (u, f) => { const a = Math.abs(u), fx = lerp(B0.x, B1.x, a) - CKX - 0.005, fy = lerp(B0.y, B1.y, a) - CKY + 0.004, fz = lerp(B0.z, B1.z, a) * 0.97, x = lerp(2.36, fx, f), y = lerp(0.72, fy, f), z = Math.sign(u) * Math.min(lerp(a * zB, fz, f), hW(x, y, 0.02)); return [x, y, z]; })); }
  G.push(gridGeo(range(-1, 1, 16), [0, 1], (u, f) => [lerp(2.36, 2.38, f), lerp(0.72, 0.68, f), u * Math.min(0.95, hW(2.36, 0.72, 0.05))]));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [2.355 + 0.004 * v, lerp(0.735, 0.685, v), lerp(0.36, -0.36, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: APC.t, metal: 0, rough: 0.6 }), null, 'Flight control panel (autopilot)');
  /* Mittelsockel */
  const PZ = 0.21, PX0 = 2.47, PX1 = 3.35, PY0 = 0.0, PY1 = 0.16;
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.5 ? PY1 : PY0, v), PZ * sd])));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX1, PX0, v) , lerp(PY0, PY1, sstep(0, 0.35, v)) + 0.001, lerp(PZ, -PZ, u)], { uv: (u, v) => [u, v], flip: true }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6 }), null, 'Centre pedestal with FMS control units and levers');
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
  /* Fahrwerkshebel am Brett */
  const gl = new T.Group(); gl.position.set(MIP_X0 + 0.03, 0.26, -0.155); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.05, 0.012, 0.012, 0.025, 0, 0), cyl(0.022, 0.022, 0.03, 'z', 0.06, 0, 0, 16)]), CKM.WH));
  /* Steuersäulen mit Steuerhörnern, Pedale */
  SIDES.forEach(sd => {
    const z = 0.51 * sd, col = new T.Group(); col.position.set(2.58, CFL + 0.05, z); c.g.add(col); COCKPIT.col.push(col);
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
  BK.push(cyl(0.07, 0.07, 0.02, 'y', 2.72, 0.12, 0.90, 20), cyl(0.012, 0.012, 0.05, 'y', 2.72, 0.15, 0.95, 8));
  /* Rückwand hinter dem Cockpit mit Tür */
  SD.push(gridGeo(range(-1, 1, 12), [0, 1], (u, v) => { const y = lerp(CFL, yZ(CKR, Math.abs(u) * 1.2) - 0.05, v); return [CKR, y, u * Math.min(hW(CKR, y, 0.07), 1.6)]; }));
  c.add(merge(S), CKM.S, null, 'Pedestal, columns, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Nose wheel steering (tiller)');
  const L = new T.PointLight(0xfff0dc, 0.85, 3.0, 2); L.position.set(2.95 + CKX, 1.0 + CKY, 0); root.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 }, OCC_INV = { value: new T.Matrix4() };       // OCC_INV: Welt -> Flugzeugachsen (Bodenlage, Fluglage)
function syncOccInv() { root.updateMatrixWorld(); OCC_INV.value.copy(root.matrixWorld).invert(); }
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.75, 0.80, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(2.16, 2.56, p.x) + smoothstep(-0.28, 0.12, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.02, 0.72, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.22, 0.82, p.y) * smoothstep(2.36, 2.76, p.x);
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
byId.cockpit.g.position.set(CKX, CKY, 0);
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
const FLAP_DET = [0, 1, 8, 20, 30, 45];
COCKPIT.anim = function (A) {
  const th = A.rev > 0.05 ? 0.42 : 0.42 - A.thr * 0.75;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  COCKPIT.rev.forEach(r => { r.rotation.z = A.rev > 0.05 ? -1.2 * sstep(0, 1, A.rev) : 0; });
  if (COCKPIT.sb) COCKPIT.sb.rotation.z = 0.35 - 0.7 * Math.max(A.sb, A.gs);
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.35 - A.conf / 5 * 0.75;
  COCKPIT.col.forEach(g => { g.rotation.z = -A.pitch * 0.14; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 0.8; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.55 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? 0.18 : 0.26;
};
