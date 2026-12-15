/* ====================== COCKPIT: BILDSCHIRME ======================
   Alle Anzeigen werden in Canvas-Texturen gezeichnet (Einheiten: 512 je Bildschirmbreite)
   und nur neu gezeichnet, wenn sich ihr Inhalt ändert. */
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33', TAPE = '#5a616b';
const DUR = LOW ? 384 : 512;
function mkDU(w, h, units) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, MAXANI);
  return { cv, x: cv.getContext('2d'), t, k: w / (units || 512) };
}
const DU = {
  pfd: [mkDU(DUR, DUR), mkDU(DUR, DUR)], nd: [mkDU(DUR, DUR), mkDU(DUR, DUR)], ewd: mkDU(DUR, DUR), sd: mkDU(DUR, DUR),
  mcdu: mkDU(DUR, Math.round(DUR * 0.8)), isis: mkDU(DUR / 2, DUR / 2, 256), fcu: mkDU(DUR * 2, DUR / 4, 1024)
};
const FNT = (sz, w) => (w || 500) + ' ' + sz + 'px ' + MONO;
function duBegin(d) { const x = d.x; x.setTransform(d.k, 0, 0, d.k, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, d.cv.width / d.k, d.cv.height / d.k); x.textBaseline = 'middle'; x.lineCap = 'butt'; x.lineJoin = 'round'; x.setLineDash([]); return x; }
const duEnd = d => { d.t.needsUpdate = true; };
function tx(x, s, px, py, col, sz, al, w) { x.fillStyle = col; x.font = FNT(sz, w); x.textAlign = al || 'left'; x.fillText(s, px, py); }
function seg(x, pts, col, lw) { x.strokeStyle = col; x.lineWidth = lw || 2; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
function tri(x, ax, ay, bx, by, cx, cy, col, fill) { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(cx, cy); x.closePath(); if (fill) { x.fillStyle = col; x.fill(); } else { x.strokeStyle = col; x.stroke(); } }

/* ---------- PFD: Fluglage, Geschwindigkeit, Höhe, Steigrate, Kurs, Flugmodi ---------- */
function drawPFD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const CX = 238, CY = 250, PPD = 6.4;
  /* Fluglagekugel */
  x.save();
  x.beginPath(); x.moveTo(134, 132); x.quadraticCurveTo(CX, 100, 342, 132); x.lineTo(342, 368); x.quadraticCurveTo(CX, 400, 134, 368); x.closePath(); x.clip();
  x.translate(CX, CY); x.rotate(-s.roll);
  const py = s.pitch * PPD;
  let gr = x.createLinearGradient(0, py - 260, 0, py); gr.addColorStop(0, '#1576cf'); gr.addColorStop(1, '#2a96ec'); x.fillStyle = gr; x.fillRect(-320, py - 700, 640, 700);
  gr = x.createLinearGradient(0, py, 0, py + 260); gr.addColorStop(0, '#8a5329'); gr.addColorStop(1, '#6a3d1c'); x.fillStyle = gr; x.fillRect(-320, py, 640, 700);
  seg(x, [[-320, py], [320, py]], WHT, 2.5);
  for (let h = -60; h <= 60; h += 10) { const xx = h * 4.2; seg(x, [[xx, py], [xx, py + 7]], WHT, 2); }
  x.save(); x.beginPath(); x.rect(-120, -112, 240, 224); x.clip();
  x.font = FNT(15, 600); x.fillStyle = WHT; x.textBaseline = 'middle';
  for (let k = -12; k <= 12; k++) {
    if (!k) continue; const deg = k * 2.5, yy = py - deg * PPD; if (Math.abs(yy) > 116) continue;
    const w = k % 4 === 0 ? 36 : k % 2 === 0 ? 20 : 9; seg(x, [[-w, yy], [w, yy]], WHT, 2);
    if (k % 4 === 0) { x.textAlign = 'right'; x.fillText(String(Math.abs(deg)), -w - 5, yy + 1); x.textAlign = 'left'; x.fillText(String(Math.abs(deg)), w + 5, yy + 1); }
  }
  x.restore(); x.restore();
  /* Querlageskala, fester Index, bewegter Zeiger mit Schiebeanzeige */
  x.save(); x.translate(CX, CY);
  const R = 126; x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R, -PI / 2 - 0.80, -PI / 2 + 0.80); x.stroke();
  [-45, -30, -20, -10, 10, 20, 30, 45].forEach(a => { const r = (a - 90) * D2R, l = Math.abs(a) === 30 ? 15 : 9; seg(x, [[R * Math.cos(r), R * Math.sin(r)], [(R + l) * Math.cos(r), (R + l) * Math.sin(r)]], WHT, 2.5); });
  tri(x, 0, -R - 1, -9, -R - 15, 9, -R - 15, YEL, true);
  x.rotate(-s.roll); x.lineWidth = 2.5; tri(x, 0, -R + 3, -10, -R + 19, 10, -R + 19, YEL, false); x.strokeRect(-11 + (s.slip || 0) * 30, -R + 22, 22, 6);
  x.restore();
  /* Flugzeugsymbol und Flugregler-Balken */
  if (s.fd) { seg(x, [[CX - 62, CY + s.fdp], [CX + 62, CY + s.fdp]], GRN, 3.5); seg(x, [[CX + s.fdr, CY - 62], [CX + s.fdr, CY + 62]], GRN, 3.5); }
  [-1, 1].forEach(q => { x.beginPath(); x.moveTo(CX + q * 112, CY - 4); x.lineTo(CX + q * 46, CY - 4); x.lineTo(CX + q * 46, CY + 17); x.lineTo(CX + q * 38, CY + 17); x.lineTo(CX + q * 38, CY + 4); x.lineTo(CX + q * 112, CY + 4); x.closePath(); x.fillStyle = '#000'; x.fill(); x.strokeStyle = YEL; x.lineWidth = 3; x.stroke(); });
  x.fillStyle = '#000'; x.fillRect(CX - 6, CY - 6, 12, 12); x.strokeStyle = YEL; x.lineWidth = 3; x.strokeRect(CX - 5, CY - 5, 10, 10);
  /* Geschwindigkeitsband */
  const S0 = 30, S1 = 104, T0 = 118, T1 = 382, v = Math.max(30, s.ias), KP = 4.1;
  x.fillStyle = TAPE; x.fillRect(S0, T0, S1 - S0, T1 - T0);
  x.save(); x.beginPath(); x.rect(S0, T0, S1 - S0 + 22, T1 - T0); x.clip();
  x.font = FNT(20, 600); x.textAlign = 'right'; x.fillStyle = WHT;
  for (let k = Math.floor((v - 40) / 10) * 10; k <= v + 40; k += 10) { if (k < 30) continue; const yy = CY - (k - v) * KP; seg(x, [[S1 - 13, yy], [S1, yy]], WHT, 2.5); if (k % 20 === 0) x.fillText(String(k).padStart(3, '0'), S1 - 17, yy + 1); }
  if (s.vmax && s.vmax < v + 40) { const yy = CY - (s.vmax - v) * KP; for (let q = yy; q > T0 - 20; q -= 16) { x.fillStyle = RED; x.fillRect(S1 + 1, q - 8, 8, 8); x.fillStyle = '#000'; x.fillRect(S1 + 1, q - 16, 8, 8); } }
  if (s.vls && s.ias > 60) { const yy = CY - (s.vls - v) * KP; x.fillStyle = AMB; x.fillRect(S1 + 1, yy, 4, T1 - yy); }
  if (s.iasT) { const yy = clamp(CY - (s.iasT - v) * KP, T0 + 4, T1 - 4); tri(x, S1 + 2, yy, S1 + 16, yy - 9, S1 + 16, yy + 9, s.spdMan ? CYN : MAG, true); }
  if (s.trend && Math.abs(s.trend) > 2) { const yy = CY - s.trend * KP; seg(x, [[S1 + 6, CY], [S1 + 6, yy]], YEL, 2.5); tri(x, S1 + 6, yy, S1 + 1, yy + Math.sign(s.trend) * 9, S1 + 11, yy + Math.sign(s.trend) * 9, YEL, false); }
  x.restore();
  seg(x, [[S0, T0], [S1 + 18, T0]], WHT, 2); seg(x, [[S0, T1], [S1 + 18, T1]], WHT, 2); seg(x, [[S1, T0], [S1, T1]], WHT, 2);
  x.fillStyle = YEL; x.fillRect(S0 - 6, CY - 2, S1 - S0 + 8, 4); tri(x, S1 + 3, CY, S1 + 17, CY - 9, S1 + 17, CY + 9, YEL, true);
  if (s.mach > 0.5) tx(x, '.' + String(Math.round(s.mach * 100)).padStart(2, '0'), 58, 404, GRN, 22, 'center', 600);
  /* Höhenband mit Trommelanzeige */
  const A0 = 378, A1 = 432, alt = s.alt, FP = 0.112;
  x.fillStyle = TAPE; x.fillRect(A0, T0, A1 - A0, T1 - T0);
  x.save(); x.beginPath(); x.rect(A0, T0, A1 - A0, T1 - T0); x.clip(); x.font = FNT(18, 600); x.textAlign = 'left'; x.fillStyle = WHT;
  for (let k = Math.floor((alt - 1300) / 100) * 100; k <= alt + 1300; k += 100) {
    const yy = CY - (k - alt) * FP; seg(x, [[A0, yy], [A0 + (k % 500 ? 7 : 11), yy]], WHT, 2);
    if (k % 500 === 0 && k >= 0) x.fillText(String(Math.round(k / 100)).padStart(3, '0'), A0 + 13, yy + 1);
  }
  if (s.altT != null) { const yy = CY - (s.altT - alt) * FP; if (yy > T0 && yy < T1) { x.strokeStyle = s.altMan ? CYN : MAG; x.lineWidth = 2.5; x.strokeRect(A0 + 2, yy - 10, 22, 20); } }
  if (s.gnd) { const yy = CY + alt * FP; x.fillStyle = RED; x.fillRect(A1 - 8, yy, 8, T1 - yy); }
  x.restore();
  seg(x, [[A0, T0], [A1, T0]], WHT, 2); seg(x, [[A0, T1], [A1, T1]], WHT, 2);
  x.fillStyle = '#000'; x.fillRect(A0 - 8, CY - 18, 58, 36); x.fillRect(A1 + 2, CY - 31, 34, 62);
  x.strokeStyle = YEL; x.lineWidth = 2.5; x.beginPath(); x.moveTo(A0 - 8, CY - 18); x.lineTo(A1 + 2, CY - 18); x.lineTo(A1 + 2, CY - 31); x.lineTo(A1 + 36, CY - 31); x.lineTo(A1 + 36, CY + 31); x.lineTo(A1 + 2, CY + 31); x.lineTo(A1 + 2, CY + 18); x.lineTo(A0 - 8, CY + 18); x.closePath(); x.stroke();
  tx(x, String(Math.floor(Math.max(0, alt) / 100)).padStart(3, ' '), A1 + 1, CY + 2, GRN, 28, 'right', 600);
  x.save(); x.beginPath(); x.rect(A1 + 3, CY - 30, 32, 60); x.clip(); const tens = (Math.max(0, alt) % 100) / 20;
  for (let q = -2; q <= 2; q++) { const vv = ((Math.round(tens) + q) * 20 + 100) % 100; tx(x, String(vv).padStart(2, '0'), A1 + 19, CY + 2 - q * 24 + (tens - Math.round(tens)) * 24, GRN, 19, 'center', 600); }
  x.restore();
  if (s.altT != null) tx(x, s.altT >= 10000 && !s.gnd ? 'FL' + Math.round(s.altT / 100) : String(s.altT), 405, 104, s.altMan ? CYN : MAG, 19, 'center', 600);
  /* Steigrate */
  x.fillStyle = TAPE; x.beginPath(); x.moveTo(470, 150); x.lineTo(486, 150); x.lineTo(504, 196); x.lineTo(504, 304); x.lineTo(486, 350); x.lineTo(470, 350); x.closePath(); x.fill();
  const vy = vv => { const a = Math.abs(vv), q = a <= 1000 ? a / 1000 * 46 : a <= 2000 ? 46 + (a - 1000) / 1000 * 30 : 76 + Math.min(1, (a - 2000) / 4000) * 20; return CY - Math.sign(vv) * q; };
  [-6000, -2000, -1000, -500, 500, 1000, 2000, 6000].forEach(vv => { const yy = vy(vv); seg(x, [[470, yy], [478, yy]], WHT, 2); if (Math.abs(vv) !== 500) tx(x, String(Math.abs(vv) / 1000), 464, yy + 1, WHT, 14, 'right', 600); });
  seg(x, [[466, CY], [480, CY]], YEL, 3);
  const vs = clamp(s.vs || 0, -6000, 6000); seg(x, [[530, CY], [472, vy(vs)]], Math.abs(vs) > 6000 ? AMB : GRN, 3.5);
  if (Math.abs(vs) >= 200) { const yy = clamp(vy(vs) + (vs > 0 ? -16 : 16), 130, 370); x.fillStyle = '#000'; x.fillRect(476, yy - 10, 30, 20); tx(x, String(Math.round(Math.abs(vs) / 100)).padStart(2, '0'), 491, yy + 1, GRN, 16, 'center', 600); }
  /* Kursband */
  const H0 = 150, H1 = 326, HY0 = 412, HY1 = 442, HP = 4.0, hdg = s.hdg;
  x.fillStyle = TAPE; x.fillRect(H0, HY0, H1 - H0, HY1 - HY0);
  x.save(); x.beginPath(); x.rect(H0, HY0, H1 - H0, HY1 - HY0); x.clip(); x.font = FNT(16, 600); x.textAlign = 'center'; x.fillStyle = WHT;
  for (let k = Math.floor((hdg - 30) / 5) * 5; k <= hdg + 30; k += 5) { const xx = CX + (k - hdg) * HP; seg(x, [[xx, HY0], [xx, HY0 + (k % 10 ? 6 : 10)]], WHT, 2); if (k % 10 === 0) x.fillText(String(((k % 360) + 360) % 360 / 10).padStart(2, '0'), xx, HY0 + 21); }
  x.restore(); seg(x, [[H0, HY0], [H1, HY0]], WHT, 2);
  x.fillStyle = YEL; x.fillRect(CX - 1.5, HY0 - 14, 3, 26);
  /* Flugmodus-Anzeige (FMA) */
  [104, 206, 308, 410].forEach(q => seg(x, [[q, 6], [q, 74]], '#7d838a', 2));
  (s.fma || []).forEach((col, i) => col && col.forEach((r, j) => { if (!r) return; const cx = (i === 4 ? 461 : 53 + i * 102) + (r[3] || 0); tx(x, r[0], cx, 22 + j * 24, r[1], r[0].length > 7 ? 15 : 17, 'center', 600); if (r[2]) { x.strokeStyle = WHT; x.lineWidth = 2; const w = x.measureText(r[0]).width + 10; x.strokeRect(cx - w / 2, 10 + j * 24, w, 24); } }));
  /* Höhenmessereinstellung */
  if (s.std) { tx(x, 'STD', 404, 404, CYN, 22, 'center', 600); x.strokeStyle = YEL; x.lineWidth = 2; x.strokeRect(380, 391, 48, 26); }
  else { tx(x, 'QNH', 386, 404, WHT, 16, 'center', 600); tx(x, '1013', 424, 404, CYN, 20, 'center', 600); }
  if (s.ils) { tx(x, 'ILS26R', 30, 462, MAG, 17, 'left', 600); tx(x, '109.50', 30, 484, MAG, 17, 'left', 600); tx(x, s.ils, 30, 506, MAG, 17, 'left', 600); }
  duEnd(d);
}

/* ---------- ND im ARC-Modus ---------- */
const ROUTE = [{ n: 'ABTOL', b: 271, d: 11 }, { n: 'RIBSU', b: 262, d: 28 }, { n: 'KOVAR', b: 248, d: 46 }, { n: 'ODLIM', b: 251, d: 70 }];
function drawND(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const CX = 256, CY = 430, R = 336, hdg = s.hdg, rng = s.rng || 40, px = R / rng;
  const P = (b, dist) => { const r = (b - hdg) * D2R; return [CX + Math.sin(r) * dist * px, CY - Math.cos(r) * dist * px]; };
  if (s.wx) {
    x.save(); x.beginPath(); x.arc(CX, CY, R, -PI / 2 - 0.84, -PI / 2 + 0.84); x.lineTo(CX, CY); x.closePath(); x.clip();
    [[258, 33, 70, 0.55], [280, 24, 38, 0.4], [238, 30, 46, 0.45]].forEach((c, i) => { const p = P(c[0], c[1]), g = x.createRadialGradient(p[0], p[1], 2, p[0], p[1], c[2]); g.addColorStop(0, i ? '#e8d81e' : RED); g.addColorStop(0.35, '#d8c81c'); g.addColorStop(0.42, '#1fae3e'); g.addColorStop(1, 'rgba(20,150,50,0)'); x.globalAlpha = 0.8; x.fillStyle = g; x.beginPath(); x.ellipse(p[0], p[1], c[2], c[2] * c[3], 0.3 + i, 0, TAU); x.fill(); });
    x.globalAlpha = 1; x.restore();
  }
  x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(CX, CY, R, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke();
  x.lineWidth = 1.6; x.setLineDash([7, 9]); [0.25, 0.5, 0.75].forEach(f => { x.beginPath(); x.arc(CX, CY, R * f, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke(); }); x.setLineDash([]);
  [0.5, 0.75].forEach(f => tx(x, String(rng * f), CX - R * f * Math.sin(0.70) - 14, CY - R * f * Math.cos(0.70) + 4, CYN, 15, 'center', 500));
  x.font = FNT(16, 600);
  for (let a = Math.ceil((hdg - 50) / 5) * 5; a <= hdg + 50; a += 5) {
    if (Math.abs(a - hdg) > 49) continue; const r = (a - hdg - 90) * D2R, l = a % 10 === 0 ? 16 : 9, c = Math.cos(r), sn = Math.sin(r);
    seg(x, [[CX + R * c, CY + R * sn], [CX + (R - l) * c, CY + (R - l) * sn]], WHT, 2.5);
    if (a % 10 === 0) { const big = a % 30 === 0; tx(x, String(((a % 360) + 360) % 360 / 10), CX + (R - 34) * c, CY + (R - 34) * sn, WHT, big ? 22 : 17, 'center', 600); }
  }
  seg(x, [[CX, CY - R - 16], [CX, CY - R + 16]], YEL, 4);
  const tr = s.trk == null ? 0 : s.trk - hdg; { const r = (tr - 90) * D2R, a = [CX + (R + 6) * Math.cos(r), CY + (R + 6) * Math.sin(r)]; x.save(); x.translate(a[0], a[1]); x.rotate(tr * D2R); x.strokeStyle = GRN; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 0); x.lineTo(0, 8); x.lineTo(-6, 0); x.closePath(); x.stroke(); x.restore(); }
  /* Flugplan */
  x.save(); x.beginPath(); x.rect(0, 70, 512, CY - 30); x.clip();
  const pts = [[CX, CY]].concat(ROUTE.map(w => P(w.b, w.d)));
  x.strokeStyle = GRN; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
  ROUTE.forEach((w, i) => { const p = pts[i + 1], c = i ? GRN : WHT; x.save(); x.translate(p[0], p[1]); x.rotate(PI / 4); x.strokeStyle = c; x.lineWidth = 2.5; x.strokeRect(-6, -6, 12, 12); x.restore(); tx(x, w.n, p[0] + 14, p[1] - 12, c, 17, 'left', 600); });
  x.restore();
  /* Flugzeugsymbol */
  x.strokeStyle = YEL; x.lineWidth = 4; x.beginPath(); x.moveTo(CX, CY - 22); x.lineTo(CX, CY + 24); x.moveTo(CX - 22, CY - 4); x.lineTo(CX + 22, CY - 4); x.moveTo(CX - 9, CY + 20); x.lineTo(CX + 9, CY + 20); x.stroke();
  /* Daten oben links und rechts */
  tx(x, 'GS', 10, 20, WHT, 17); tx(x, String(Math.round(s.gs)).padStart(3, ' '), 40, 20, GRN, 21, 'left', 600); tx(x, 'TAS', 100, 20, WHT, 17); tx(x, String(Math.round(s.tas)).padStart(3, ' '), 140, 20, GRN, 21, 'left', 600);
  if (s.air) { tx(x, '248/34', 10, 46, GRN, 19, 'left', 600); x.save(); x.translate(26, 76); x.rotate((248 + 180 - hdg) * D2R); seg(x, [[0, -16], [0, 16]], GRN, 2.5); tri(x, 0, 18, -5, 8, 5, 8, GRN, true); x.restore(); }
  const w0 = ROUTE[0]; tx(x, w0.n, 498, 20, WHT, 19, 'right', 600); tx(x, w0.b + '°', 498, 44, GRN, 19, 'right', 600); tx(x, String(w0.d), 462, 68, GRN, 20, 'right', 600); tx(x, 'NM', 498, 68, CYN, 16, 'right'); tx(x, '10:42', 498, 92, WHT, 18, 'right', 600);
  tx(x, 'VOR1', 10, 470, WHT, 16); tx(x, 'TRA', 10, 492, WHT, 17, 'left', 600); tx(x, 'ADF2', 502, 470, WHT, 16, 'right'); tx(x, 'KLO', 502, 492, WHT, 17, 'right', 600);
  if (s.wx) tx(x, 'WXR', 256, 500, GRN, 15, 'center', 500);
  duEnd(d);
}

/* ---------- E/WD: Triebwerke, Kraftstoff, Klappen, Memos ---------- */
function dial(x, cx, cy, r, a0, a1, f, red, val, big) {
  x.strokeStyle = WHT; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, a0, a1); x.stroke();
  if (red) { x.strokeStyle = RED; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r, a0 + (a1 - a0) * red, a1); x.stroke(); }
  const a = a0 + (a1 - a0) * clamp(f, 0, 1); seg(x, [[cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18], [cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4)]], GRN, 4);
  if (val != null) { x.strokeStyle = '#8b9096'; x.lineWidth = 2; const w = big ? 76 : 58; x.strokeRect(cx + 4, cy + 4, w, big ? 32 : 26); tx(x, val, cx + 4 + w - 5, cy + (big ? 21 : 18), GRN, big ? 25 : 20, 'right', 600); }
}
function drawEWD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  const gx = [128, 384];
  for (let i = 0; i < 2; i++) {
    const n1 = s.n1[i], n2 = s.n2[i], run = n2 > 0.5, egt = n2 > 0.05 ? Math.round(340 + n1 * 520 + (1 - n1) * n2 * 80) : 22;
    const a0 = 150 * D2R, a1 = 360 * D2R;
    for (let k = 0; k <= 10; k += 5) { const a = a0 + (a1 - a0) * k / 11; seg(x, [[gx[i] + Math.cos(a) * 66, 96 + Math.sin(a) * 66], [gx[i] + Math.cos(a) * 56, 96 + Math.sin(a) * 56]], WHT, 2.5); if (k) tx(x, String(k), gx[i] + Math.cos(a) * 44, 96 + Math.sin(a) * 44, WHT, 16, 'center', 600); }
    dial(x, gx[i], 96, 66, a0, a1, n1 * 100 / 110, 101 / 110, (n1 * 100).toFixed(1), true);
    if (run) { const a = a0 + (a1 - a0) * clamp(s.thr * 0.95 + 0.2, 0, 1) * 0.96; x.strokeStyle = CYN; x.lineWidth = 2.5; x.beginPath(); x.arc(gx[i] + Math.cos(a) * 72, 96 + Math.sin(a) * 72, 5, 0, TAU); x.stroke(); }
    dial(x, gx[i], 206, 46, PI, TAU, (egt - 0) / 1100, 1060 / 1100, String(egt), false);
    tx(x, (n2 * 100).toFixed(1), gx[i] + 40, 280, GRN, 23, 'right', 600);
    tx(x, String(run ? Math.round(300 + n1 * 2300) : 0), gx[i] + 40, 312, GRN, 23, 'right', 600);
    if (!run && n2 > 0.02) { x.strokeStyle = '#8b9096'; x.lineWidth = 2; x.strokeRect(gx[i] - 40, 266, 86, 28); }
  }
  tx(x, 'N1', 256, 82, WHT, 19, 'center', 600); tx(x, '%', 256, 106, CYN, 18, 'center'); tx(x, 'EGT', 256, 196, WHT, 19, 'center', 600); tx(x, '°C', 256, 220, CYN, 18, 'center');
  tx(x, 'N2', 256, 270, WHT, 18, 'center', 600); tx(x, '%', 256, 291, CYN, 16, 'center'); tx(x, 'FF', 256, 314, WHT, 18, 'center', 600); tx(x, 'KG/H', 256, 335, CYN, 15, 'center');
  if (s.lim) { tx(x, s.lim[0], 498, 20, CYN, 19, 'right', 600); tx(x, s.lim[1], 498, 44, GRN, 21, 'right', 600); }
  tx(x, 'FOB :', 14, 362, WHT, 18, 'left', 600); tx(x, String(s.fob), 160, 362, GRN, 23, 'right', 600); tx(x, 'KG', 168, 362, CYN, 16);
  /* Vorflügel- und Klappenanzeige */
  const fx = 400, fy = 318; x.fillStyle = '#cfd4d8'; x.beginPath(); x.moveTo(fx - 18, fy); x.lineTo(fx + 18, fy - 4); x.lineTo(fx + 18, fy + 4); x.closePath(); x.fill();
  tx(x, 'S', fx - 70, fy - 8, WHT, 17, 'center', 600); tx(x, 'F', fx + 78, fy - 8, WHT, 17, 'center', 600);
  for (let k = 1; k <= 3; k++) { x.fillStyle = WHT; x.fillRect(fx - 20 - k * 14, fy + 3 + k * 5, 3, 3); }
  for (let k = 1; k <= 4; k++) { x.fillStyle = WHT; x.fillRect(fx + 20 + k * 13, fy + 3 + k * 6, 3, 3); }
  const sl = s.slat, fl = s.flap; tri(x, fx - 20 - sl * 42, fy + 4 + sl * 15, fx - 32 - sl * 42, fy + sl * 15, fx - 28 - sl * 42, fy + 10 + sl * 15, GRN, true); tri(x, fx + 20 + fl * 52, fy + 4 + fl * 24, fx + 32 + fl * 52, fy + fl * 24, fx + 28 + fl * 52, fy + 10 + fl * 24, GRN, true);
  if (s.conf !== '0') tx(x, s.conf, fx, fy + 38, CYN, 21, 'center', 600);
  /* Trennlinien und Memos */
  seg(x, [[8, 386], [312, 386]], WHT, 2); seg(x, [[338, 386], [504, 386]], WHT, 2); seg(x, [[325, 396], [325, 504]], WHT, 2);
  (s.memo || []).forEach((m, i) => tx(x, m[0], i < 5 ? 14 : 340, 410 + (i % 5) * 22, m[1], 18, 'left', 600));
  duEnd(d);
}

/* ---------- SD: Hydraulikseite bzw. Türseite, darunter die ständigen Daten ---------- */
function sdBottom(x, s) {
  seg(x, [[0, 452], [512, 452]], WHT, 2); [170, 340].forEach(q => seg(x, [[q, 452], [q, 512]], WHT, 2));
  tx(x, 'TAT', 10, 470, WHT, 16); tx(x, (s.tat > 0 ? '+' : '') + s.tat, 104, 470, GRN, 18, 'right', 600); tx(x, '°C', 110, 470, CYN, 15);
  tx(x, 'SAT', 10, 496, WHT, 16); tx(x, (s.sat > 0 ? '+' : '') + s.sat, 104, 496, GRN, 18, 'right', 600); tx(x, '°C', 110, 496, CYN, 15);
  tx(x, '10', 228, 484, GRN, 22, 'right', 600); tx(x, 'H', 244, 484, CYN, 16, 'center'); tx(x, '42', 260, 484, GRN, 22, 'left', 600);
  tx(x, 'GW', 352, 484, WHT, 16); tx(x, String(s.gw), 470, 484, GRN, 21, 'right', 600); tx(x, 'KG', 476, 484, CYN, 15);
}
function drawSD(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  if (s.page === 'door') {
    tx(x, 'DOOR/OXY', 18, 26, WHT, 21, 'left', 600); seg(x, [[18, 40], [124, 40]], WHT, 2);
    x.strokeStyle = WHT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(256, 54); x.bezierCurveTo(300, 60, 306, 110, 306, 150); x.lineTo(306, 360); x.lineTo(286, 420); x.lineTo(226, 420); x.lineTo(206, 360); x.lineTo(206, 150); x.bezierCurveTo(206, 110, 212, 60, 256, 54); x.stroke();
    [[120, 'FWD', 0], [190, '', 1], [262, '', 1], [384, 'AFT', 0]].forEach((q, i) => [-1, 1].forEach(sd => { const open = s.doors[0] && i === 0 && sd < 0; x.fillStyle = open ? AMB : GRN; x.fillRect(256 + sd * 56 - 6, q[0], 12, q[2] ? 16 : 26); if (open) tx(x, 'CABIN', 256 - 120, q[0] + 13, AMB, 17, 'center', 600); }));
    [[166, 'CARGO', 1], [320, 'CARGO', 2]].forEach(q => { const open = s.doors[q[2]]; x.fillStyle = open ? AMB : GRN; x.fillRect(256 + 50 - 8, q[0], 16, 28); if (open) tx(x, q[1], 256 + 114, q[0] + 14, AMB, 17, 'center', 600); });
    tx(x, 'CKPT OXY', 360, 74, WHT, 16, 'left', 600); tx(x, '1850', 400, 98, GRN, 19, 'left', 600); tx(x, 'PSI', 452, 98, CYN, 15);
    sdBottom(x, s); return duEnd(d);
  }
  tx(x, 'HYD', 20, 26, WHT, 22, 'left', 600); seg(x, [[20, 40], [66, 40]], WHT, 2);
  const cx = [98, 256, 414], nm = ['GREEN', 'BLUE', 'YELLOW'];
  for (let i = 0; i < 3; i++) {
    const p = s.hyd[i], ok = p > 1450, col = ok ? GRN : AMB, X = cx[i];
    tx(x, nm[i], X, 62, col, 20, 'center', 600);
    x.lineWidth = 2.5; tri(x, X, 76, X - 11, 94, X + 11, 94, col, ok);
    tx(x, String(Math.round(p / 50) * 50), X, 116, col, 22, 'center', 600);
    seg(x, [[X, 130], [X, 300]], col, 3);
    const pumpY = i === 1 ? 240 : 230, on = i === 0 ? s.eng[0] : i === 2 ? s.eng[1] : s.bluePump;
    x.strokeStyle = on ? GRN : AMB; x.lineWidth = 2.5; x.fillStyle = '#000'; x.fillRect(X - 19, pumpY - 19, 38, 38); x.strokeRect(X - 19, pumpY - 19, 38, 38);
    if (on) seg(x, [[X, pumpY - 19], [X, pumpY + 19]], GRN, 3); else seg(x, [[X - 11, pumpY], [X + 11, pumpY]], AMB, 3);
    tx(x, i === 1 ? 'ELEC' : String(i ? 2 : 1), X + (i === 1 ? 0 : i ? 34 : -34), i === 1 ? pumpY + 34 : pumpY, WHT, i === 1 ? 16 : 20, 'center', 600);
    x.strokeStyle = GRN; x.lineWidth = 2.5; x.beginPath(); x.arc(X, 330, 12, 0, TAU); x.stroke(); seg(x, [[X, 318], [X, 342]], GRN, 2.5);
    x.strokeStyle = WHT; x.lineWidth = 2; x.strokeRect(X - 9, 362, 18, 70); const lv = i === 1 ? 0.62 : 0.74; x.fillStyle = GRN; x.fillRect(X - 7, 362 + 70 * (1 - lv), 14, 3);
    seg(x, [[X, 342], [X, 362]], col, 3);
  }
  const ptuC = s.ptu ? GRN : WHT; seg(x, [[cx[0], 176], [cx[1] - 26, 176]], ptuC, 2.5); seg(x, [[cx[1] + 26, 176], [cx[2], 176]], ptuC, 2.5);
  tx(x, 'PTU', cx[1], 176, ptuC, 17, 'center', 600); x.lineWidth = 2.5; tri(x, cx[0] + 40, 176, cx[0] + 54, 168, cx[0] + 54, 184, ptuC, s.ptu); tri(x, cx[2] - 40, 176, cx[2] - 54, 168, cx[2] - 54, 184, ptuC, s.ptu);
  tx(x, 'RAT', cx[1] - 50, 198, s.rat ? GRN : WHT, 16, 'center', 600); x.strokeStyle = s.rat ? GRN : WHT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx[1] - 24, 190); x.lineTo(cx[1] - 8, 206); x.moveTo(cx[1] - 24, 206); x.lineTo(cx[1] - 8, 190); x.stroke(); seg(x, [[cx[1] - 8, 198], [cx[1], 198]], s.rat ? GRN : WHT, 2.5);
  const ye = s.yelec; tx(x, 'ELEC', cx[2] + 64, 268, WHT, 16, 'center', 600); x.strokeStyle = ye ? GRN : WHT; x.lineWidth = 2.5; x.beginPath(); x.arc(cx[2] + 64, 244, 13, 0, TAU); x.stroke(); seg(x, [[cx[2] + 51, 244], [cx[2], 244]], ye ? GRN : WHT, 2.5); if (ye) tx(x, 'ON', cx[2] + 64, 222, GRN, 15, 'center', 600);
  sdBottom(x, s); duEnd(d);
}

/* ---------- MCDU: Flugplanseite ---------- */
function drawMCDU(d) {
  const x = duBegin(d), L = (i, s, col, sz, al) => tx(x, s, al === 'right' ? 504 : al === 'center' ? 256 : 8, 28 + i * 27.2, col, sz || 22, al || 'left', 500);
  L(0, 'FROM', WHT, 18, 'left'); x.fillStyle = WHT; x.font = FNT(22, 500); x.textAlign = 'center'; x.fillText('EDDM', 256, 28);
  L(1, ' FROM', WHT, 16); L(1, 'UTC  SPD/ALT ', WHT, 16, 'right');
  L(2, 'EDDM26R', GRN); L(2, '1018  ---/ 1487', GRN, 22, 'right');
  L(3, ' C262°', GRN, 16); L(3, '6NM   ', WHT, 16, 'right');
  L(4, 'ABTOL', WHT); L(4, '1022  210/ FL110', GRN, 22, 'right');
  L(5, ' C258°', GRN, 16); L(5, '17NM  ', WHT, 16, 'right');
  L(6, 'RIBSU', GRN); L(6, '1026  250/ FL180', GRN, 22, 'right');
  L(7, ' C246°', GRN, 16); L(7, '18NM  ', WHT, 16, 'right');
  L(8, 'KOVAR', GRN); L(8, '1030  .78/ FL350', GRN, 22, 'right');
  L(9, ' C252°', GRN, 16); L(9, '24NM  ', WHT, 16, 'right');
  L(10, 'ODLIM', GRN); L(10, '1034  .78/ FL350', GRN, 22, 'right');
  L(11, ' DEST    UTC   DIST  EFOB', WHT, 16);
  L(12, 'LIRF26  1158    482   7.4', WHT, 22);
  x.fillStyle = '#000'; L(13, '', WHT);
  duEnd(d);
}

/* ---------- Bereitschaftsinstrument (ISIS) ---------- */
function drawISIS(d, s) {
  const x = duBegin(d); if (!s.pwr) return duEnd(d);
  x.save(); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); x.translate(128, 120); x.rotate(-s.roll); const py = s.pitch * 4;
  x.fillStyle = '#2a8de4'; x.fillRect(-300, py - 400, 600, 400); x.fillStyle = '#87522a'; x.fillRect(-300, py, 600, 400); seg(x, [[-300, py], [300, py]], WHT, 2);
  for (let k = -2; k <= 2; k++) if (k) seg(x, [[-14 * (k % 2 ? 1 : 2), py - k * 20], [14 * (k % 2 ? 1 : 2), py - k * 20]], WHT, 2);
  x.restore();
  x.fillStyle = '#4b5159'; x.fillRect(0, 0, 50, 230); x.fillRect(206, 0, 50, 230);
  tx(x, String(Math.round(Math.max(30, s.ias))), 46, 120, WHT, 22, 'right', 600); tx(x, String(Math.round(s.alt / 10) * 10), 252, 120, WHT, 18, 'right', 600);
  x.strokeStyle = YEL; x.lineWidth = 2; x.strokeRect(2, 106, 46, 28); x.strokeRect(208, 106, 46, 28);
  seg(x, [[74, 120], [108, 120], [108, 132]], YEL, 5); seg(x, [[182, 120], [148, 120], [148, 132]], YEL, 5); x.fillStyle = YEL; x.fillRect(124, 116, 8, 8);
  x.fillStyle = '#000'; x.fillRect(0, 230, 256, 26); tx(x, s.std ? 'STD' : '1013 HPA', 128, 243, CYN, 17, 'center', 600);
  duEnd(d);
}

/* ---------- FCU-Fenster (orange Flüssigkristall-Ziffern) ---------- */
const FCU_W = [[0, 200], [212, 412], [424, 744], [756, 1024]];
function drawFCU(s) {
  const d = DU.fcu, x = duBegin(d), O = '#ffab2e', OD = '#3a2508';
  FCU_W.forEach(w => { x.fillStyle = '#100c06'; x.fillRect(w[0], 0, w[1] - w[0], 128); });
  const lab = (t, px, on) => tx(x, t, px, 22, on ? O : OD, 20, 'center', 600);
  const big = (t, px) => tx(x, t, px, 82, O, 58, 'center', 600);
  const dot = px => { x.fillStyle = O; x.beginPath(); x.arc(px, 82, 9, 0, TAU); x.fill(); };
  lab('SPD', 50, true); lab('MACH', 140, false); if (s.spd == null) { big('---', 92); dot(170); } else big(String(s.spd), 100);
  lab('HDG', 260, true); lab('TRK', 318, false); lab('LAT', 376, true); if (s.hdg == null) { big('---', 300); dot(382); } else big(String(s.hdg).padStart(3, '0'), 312);
  lab('ALT', 470, true); seg(x, [[500, 22], [560, 22]], O, 3); lab('LVL/CH', 620, true); seg(x, [[674, 22], [730, 22]], O, 3); big(String(s.alt).padStart(5, '0'), 570); if (s.altMan === false) dot(716);
  lab('V/S', 800, true); lab('FPA', 860, false); big(s.vs == null ? '-----' : (s.vs >= 0 ? '+' : '-') + String(Math.abs(s.vs / 100)).padStart(2, '0') + 'oo', 890);
  duEnd(d);
}
