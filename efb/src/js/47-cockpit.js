// Das Cockpit der A321neo (nach startschub/): eigene Bilder auf den Bildschirmen (E/WD mit N1, EGT und FLX, PFD mit FMA und Fahrtband, MCDU-Seite TAKE OFF),
// Schubhebel, Klappenhebel. Die Bilder werden nur gezeichnet, solange man im Cockpit sitzt.
const AK = A321 ? A321.ck : null, EC = { grn: '#3ee07a', wht: '#eef2f8', cy: '#5fd3ff', mag: '#ff6fe0', amb: '#ffb52e', red: '#ff4d55', gry: '#7b8798' };
const ET = (g, s, x, y, c, z, al, w) => { g.fillStyle = c; g.font = `${w || 700} ${z}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
function duScr(d, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); d.t.image = c; d.t.needsUpdate = true; return { c, g, w, h, end() { d.t.needsUpdate = true; } }; }
const SCR = AK ? { ewd: duScr(AK.DU.ewd, 800, 800), pfdL: duScr(AK.DU.pfd[0], 800, 800), pfdR: duScr(AK.DU.pfd[1], 800, 800), mcdu: duScr(AK.DU.mcdu, 600, 480), ndL: duScr(AK.DU.nd[0], 640, 640), ndR: duScr(AK.DU.nd[1], 640, 640), sd: duScr(AK.DU.sd, 640, 640), isis: duScr(AK.DU.isis, 320, 320) } : null;
function gauge(g, x, y, r, v, max, red, txt, col) {
  const A = u => (0.78 + 1.42 * clamp(u, 0, 1)) * Math.PI; g.lineWidth = 7; g.strokeStyle = EC.wht; g.beginPath(); g.arc(x, y, r, A(0), A(red / max)); g.stroke(); g.strokeStyle = EC.red; g.lineWidth = 11; g.beginPath(); g.arc(x, y, r, A(red / max), A(1)); g.stroke();
  const a = A(v / max); g.strokeStyle = col || EC.grn; g.lineWidth = 8; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25); g.lineTo(x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08); g.stroke();
  g.fillStyle = '#000'; g.fillRect(x - 10, y + 12, r + 34, 50); g.strokeStyle = EC.gry; g.lineWidth = 2; g.strokeRect(x - 10, y + 12, r + 34, 50); ET(g, txt, x + r + 16, y + 52, col || EC.grn, 46, 'right');
}
// Zahlen im FMS; leer, solange nichts übertragen ist
const PL = { get T() { return S.fms ? S.fms.T : S.q.oat; }, get v1() { return S.fms ? S.fms.v1 : 0; }, get vr() { return S.fms ? S.fms.vr : 0; }, get v2() { return S.fms ? S.fms.v2 : 0; } };
const isFlex = () => !!(S.fms && S.fms.flex), togaOn = () => { const e = RUN.a && RUN.a.get('toga'); return !!e && S.t >= e.t; }, modeTxt = () => !togaOn() && isFlex() ? 'FLX' : 'TOGA';
function drawEwd(D) {
  const g = D.g, s = cur.a, W = 800; g.fillStyle = '#000'; g.fillRect(0, 0, W, 800); const e = [0, 1].map(i => RT.engine(s.eng[i], S.c.oat)), lim = RT.engine(RUN.a.park ? 1 : togaOn() ? 1 : RUN.a.lev0, S.c.oat).n1, m = modeTxt(), low = e.map(x => x.n1 < 40);
  ET(g, m, 640, 62, EC.cy, 54, 'left'); ET(g, lim.toFixed(1) + ' %', 640, 116, EC.grn, 48); if (m === 'FLX') ET(g, Math.round(PL.T) + '°C', 640, 168, EC.cy, 48);
  [170, 460].forEach((x, i) => { gauge(g, x, 130, 92, e[i].n1, 110, 101, e[i].n1.toFixed(1), low[i] && S.o.fail === 'go' ? EC.amb : EC.grn); gauge(g, x, 345, 84, Math.max(0, e[i].egt), 1200, RT.EGTMAX, String(Math.round(e[i].egt / 5) * 5), low[i] && S.o.fail === 'go' ? EC.amb : EC.grn); });
  ET(g, 'N1', 315, 110, EC.wht, 34, 'center'); ET(g, '%', 315, 142, EC.cy, 28, 'center'); ET(g, 'EGT', 315, 325, EC.wht, 34, 'center'); ET(g, '°C', 315, 357, EC.cy, 28, 'center');
  ET(g, 'N2', 315, 480, EC.wht, 32, 'center'); ET(g, 'FF', 315, 530, EC.wht, 32, 'center'); [200, 430].forEach((x, i) => { ET(g, (58 + 38 * Math.pow(e[i].n1 / 95, 1.4)).toFixed(1), x, 480, EC.grn, 40, 'center'); ET(g, fmt(Math.round((320 + 4300 * Math.max(0, s.eng[i] - 0.05)) / 20) * 20), x, 530, EC.grn, 40, 'center'); });
  g.strokeStyle = EC.gry; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 570); g.lineTo(770, 570); g.stroke();
  ET(g, 'FLAP', 690, 520, EC.wht, 30, 'center'); ET(g, RT.FLAP[S.c.flap].n, 690, 480, EC.grn, 46, 'center');
  let L = []; if (S.o.fail === 'go' && s.eng[0] < 0.4 && s.t > 2) L = [['ENG 1 FAIL', EC.amb]]; else if (s.h < 1) L = [['T.O AUTO BRK MAX', EC.grn], ['   SPLRS ARM', EC.grn], ['   FLAPS T.O', EC.grn], ['   T.O CONFIG NORMAL', EC.grn]];
  L.slice(0, 5).forEach((l, i) => ET(g, l[0], 40, 622 + i * 42, l[1], 38)); D.end();
}
function drawPfd(D) {
  const g = D.g, s = cur.a; g.fillStyle = '#000'; g.fillRect(0, 0, 800, 800); const cx = 390, cy = 400, pp = 13;
  g.save(); g.beginPath(); g.rect(210, 190, 360, 420); g.clip(); g.translate(cx, cy + s.th * pp); g.fillStyle = '#2c74cc'; g.fillRect(-400, -900, 800, 900); g.fillStyle = '#7d4f27'; g.fillRect(-400, 0, 800, 900); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, 0); g.lineTo(400, 0); g.stroke();
  for (let p = -20; p <= 30; p += 5) if (p) { const w = p % 10 ? 28 : 62; g.beginPath(); g.moveTo(-w, -p * pp); g.lineTo(w, -p * pp); g.stroke(); if (!(p % 10)) ET(g, String(Math.abs(p)), w + 10, -p * pp + 10, '#fff', 28); } g.restore();
  const srs = s.v > 80; if (srs) { const fd = s.h > 1 ? clamp((Math.max(6, s.gam + 8) - s.th) * pp, -70, 70) : clamp((12 - s.th) * pp, -80, 80); g.strokeStyle = EC.grn; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 90, cy - fd); g.lineTo(cx + 90, cy - fd); g.moveTo(cx, cy - 90); g.lineTo(cx, cy + 90); g.stroke(); }
  g.strokeStyle = '#ffd400'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 140, cy); g.lineTo(cx - 70, cy); g.lineTo(cx - 70, cy + 20); g.moveTo(cx + 140, cy); g.lineTo(cx + 70, cy); g.lineTo(cx + 70, cy + 20); g.stroke(); g.fillStyle = '#ffd400'; g.fillRect(cx - 6, cy - 6, 12, 12);
  // Fahrtband
  g.save(); g.beginPath(); g.rect(20, 190, 180, 420); g.clip(); g.fillStyle = '#3a424e'; g.fillRect(50, 190, 100, 420); const v = Math.max(30, s.v), Y = q => cy + (v - q) * 4.6; g.strokeStyle = '#fff'; g.lineWidth = 3; for (let q = 30; q < 260; q += 10) if (Math.abs(q - v) < 50) { g.beginPath(); g.moveTo(134, Y(q)); g.lineTo(150, Y(q)); g.stroke(); if (!(q % 20)) ET(g, String(q).padStart(3, '0'), 126, Y(q) + 12, '#fff', 36, 'right'); }
  const bug = (q, t, c) => { if (Math.abs(q - v) < 50) { g.strokeStyle = c; g.beginPath(); g.moveTo(140, Y(q)); g.lineTo(168, Y(q)); g.stroke(); ET(g, t, 172, Y(q) + 11, c, 34); } }; if (s.h < 3 && S.fms) { bug(PL.v1, '1', EC.cy); bug(PL.vr, 'R', EC.cy); } g.restore(); if (!S.fms) { ET(g, 'SPD SEL', 100, 182, EC.amb, 32, 'center'); } else if (Math.abs(PL.v2 - v) < 45) { const y = Y(PL.v2); g.fillStyle = EC.mag; g.beginPath(); g.moveTo(152, y); g.lineTo(180, y - 16); g.lineTo(180, y + 16); g.fill(); } else ET(g, String(Math.round(PL.v2)), 100, 182, EC.mag, 36, 'center');
  g.fillStyle = '#ffd400'; g.fillRect(140, cy - 3, 34, 6);
  // Höhe, Steigrate
  g.fillStyle = '#3a424e'; g.fillRect(600, 190, 100, 420); const h = 1400 + s.h / FT; g.save(); g.beginPath(); g.rect(590, 190, 120, 420); g.clip(); for (let q = Math.floor((h - 600) / 100) * 100; q < h + 600; q += 100) { const y = cy - (q - h) * 0.38; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(600, y); g.lineTo(612, y); g.stroke(); if (!(q % 500)) ET(g, String(q / 100).padStart(3, '0'), 694, y + 12, '#fff', 34, 'right'); } g.restore(); g.fillStyle = '#000'; g.fillRect(592, cy - 30, 130, 60); g.strokeStyle = '#ffd400'; g.lineWidth = 3; g.strokeRect(592, cy - 30, 130, 60); ET(g, fmt(Math.round(h / 10) * 10).replace(',', ''), 712, cy + 17, EC.grn, 48, 'right');
  const vs = Math.sin(s.gam * DEG) * s.gs / FT * 60; ET(g, vs > 50 ? '+' + Math.round(vs / 100) : '', 736, cy + 14, EC.grn, 36);
  // FMA
  g.strokeStyle = EC.gry; g.lineWidth = 2; [205, 365, 525, 660].forEach(x => { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 150); g.stroke(); }); const m = modeTxt(); if (s.lev > 0.1) { ET(g, 'MAN', 105, 58, EC.wht, 40, 'center'); ET(g, m === 'FLX' ? 'FLX +' + Math.round(PL.T) : m[0] === 'D' ? 'DTO' : 'TOGA', 105, 104, m === 'FLX' ? EC.cy : EC.wht, 40, 'center'); g.strokeStyle = EC.wht; g.strokeRect(14, 18, 182, 98); if (srs || s.v > 5) { ET(g, 'SRS', 285, 58, EC.grn, 40, 'center'); ET(g, s.h > 9 ? 'NAV' : 'RWY', 445, 58, EC.grn, 40, 'center'); ET(g, 'CLB', 285, 104, EC.cy, 36, 'center'); } } ET(g, '1 FD 2', 730, 58, EC.wht, 34, 'center'); ET(g, 'A/THR', 730, 104, EC.cy, 34, 'center'); D.end();
}
function drawMcdu(D) {
  const g = D.g, W = 600, f = S.fms, r = Math.round, no = ['\u25AF\u25AF\u25AF', EC.amb], n = v => f ? [String(r(v)), EC.cy] : no; g.fillStyle = '#03060a'; g.fillRect(0, 0, W, 480); const F = (y, a, b, c, d) => { ET(g, a, 14, y, EC.wht, 24, 'left', 600); ET(g, b, W - 14, y, EC.wht, 24, 'right', 600); ET(g, c[0], 14, y + 36, c[1], 38); ET(g, d[0], W - 14, y + 36, d[1], 38, 'right'); };
  ET(g, 'TAKE OFF', W / 2 - 20, 38, EC.wht, 40, 'center'); ET(g, 'RWY 27', W - 14, 38, EC.grn, 34, 'right'); const fl = S.fmsFlap || S.e.flap;
  F(74, 'V1    FLP RETR', 'TO SHIFT', n(PL.v1), [S.e.pos === 'A' ? '[  ]' : `${RT.RWY[S.e.pos]} M`, EC.cy]); F(142, 'VR    SLT RETR', 'FLAPS/THS', n(PL.vr), [RT.FLAP[fl].n.replace('1+F', '1') + '/UP0.4', EC.cy]); F(210, 'V2    CLEAN', 'FLEX TO TEMP', n(PL.v2), [isFlex() ? r(PL.T) + '\u00B0' : '[  ]\u00B0', isFlex() ? EC.cy : EC.amb]);
  const gd = r(EF.greenDot(S.q.m)); ET(g, `F=${gd - 92}`, 150, 110, EC.grn, 34); ET(g, `S=${gd - 48}`, 150, 178, EC.grn, 34); ET(g, `O=${gd}`, 150, 246, EC.grn, 34); F(284, 'THR RED/ACC', 'ENG OUT ACC', ['2900/2900', EC.cy], ['2900', EC.cy]); ET(g, `TOW ${tons(S.q.m)}   GREEN DOT ${gd}`, W / 2, 395, EC.grn, 34, 'center'); D.end();
}
// ND: Bogen mit Kurs 270, Bahnachse, Flugweg über den Mast hinaus, Wind
function drawNd(D) {
  const g = D.g, s = cur.a, cx = 320, cy = 540, R = 400; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 640); g.save(); g.beginPath(); g.rect(20, 70, 600, 520); g.clip(); g.strokeStyle = EC.wht; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, -Math.PI * 0.86, -Math.PI * 0.14); g.stroke(); g.setLineDash([10, 12]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R / 2, -Math.PI, 0); g.stroke(); g.setLineDash([]);
  for (let h = 210; h <= 330; h += 5) { const a = (h - 270 - 90) * DEG, l = h % 10 ? 10 : 20; g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * (R + l), cy + Math.sin(a) * (R + l)); g.stroke(); if (!(h % 30)) ET(g, String(h / 10), cx + Math.cos(a) * (R + 40), cy + Math.sin(a) * (R + 40) + 8, EC.wht, 30, 'center'); }
  const k = R / 18520, y = x => cy - (x - s.x) * k; g.strokeStyle = EC.wht; g.lineWidth = 5; g.strokeRect(cx - 6, y(RT.RWY.len), 12, RT.RWY.len * k); g.strokeStyle = EC.grn; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, y(Math.max(s.x, RT.RWY.len))); g.lineTo(cx, cy - R); g.stroke(); ET(g, 'D270F', cx + 16, y(9000), EC.grn, 28); g.restore();
  g.strokeStyle = '#ffd400'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 34); g.moveTo(cx - 30, cy); g.lineTo(cx + 30, cy); g.moveTo(cx - 14, cy + 30); g.lineTo(cx + 14, cy + 30); g.stroke(); ET(g, 'GS', 20, 40, EC.wht, 28); ET(g, String(Math.round(s.gs / KT)), 62, 40, EC.grn, 32); ET(g, S.c.wind ? `${S.c.wind > 0 ? '270' : '090'}/${Math.abs(S.c.wind)}` : '---/--', 20, 76, EC.grn, 30); ET(g, '10', 118, 420, EC.cy, 26); D.end();
}
// SD: Seite ENGINE, vereinfacht
function drawSd(D) {
  const g = D.g, s = cur.a, e = [0, 1].map(i => RT.engine(s.eng[i], S.c.oat)); g.fillStyle = '#000'; g.fillRect(0, 0, 640, 640); ET(g, 'ENGINE', 320, 48, EC.wht, 40, 'center'); g.strokeStyle = EC.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(250, 56); g.lineTo(390, 56); g.stroke();
  [['F. USED', 'KG', i => 20 + Math.round(s.t * (0.4 + s.eng[i]) / 10) * 10], ['OIL', 'QT', () => 17.2], ['OIL PRESS', 'PSI', i => Math.round(26 + 34 * s.eng[i])], ['OIL TEMP', '°C', () => 84], ['VIB N1', '', i => (0.2 + 0.4 * s.eng[i]).toFixed(1)]].forEach(([n, u, f], r) => { const y = 120 + r * 78; ET(g, n, 320, y, EC.wht, 32, 'center'); ET(g, u, 320, y + 30, EC.cy, 24, 'center'); [150, 490].forEach((x, i) => ET(g, String(f(i)), x, y + 12, EC.grn, 42, 'center')); });
  g.beginPath(); g.moveTo(20, 530); g.lineTo(620, 530); g.stroke(); ET(g, 'TAT', 30, 570, EC.wht, 28); ET(g, `${S.c.oat > 0 ? '+' : ''}${Math.round(S.c.oat)} °C`, 90, 570, EC.grn, 32); ET(g, 'SAT', 30, 610, EC.wht, 28); ET(g, `${S.c.oat > 0 ? '+' : ''}${Math.round(S.c.oat)} °C`, 90, 610, EC.grn, 32); ET(g, 'GW', 400, 570, EC.wht, 28); ET(g, String(Math.round(S.c.m / 100) * 100), 610, 570, EC.grn, 32, 'right'); D.end();
}
function drawIsis(D) { const g = D.g, s = cur.a; g.fillStyle = '#2c74cc'; g.fillRect(0, 0, 320, 320); g.fillStyle = '#7d4f27'; g.fillRect(0, 160 + s.th * 6, 320, 320); g.fillStyle = '#101418'; g.fillRect(0, 0, 76, 320); g.fillRect(244, 0, 76, 320); ET(g, String(Math.max(30, Math.round(s.v))), 70, 174, EC.wht, 42, 'right'); ET(g, String(Math.round((1400 + s.h / FT) / 10) * 10), 314, 174, EC.wht, 34, 'right'); g.fillStyle = '#ffd400'; g.fillRect(96, 156, 44, 8); g.fillRect(180, 156, 44, 8); g.fillRect(156, 156, 8, 8); D.end(); }
// Bildschirm aus der Nähe: Mitte und Flächennormale des Netzes im Rahmen von craft
function face(m) { const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()), n = new T.Vector3().fromBufferAttribute(g.attributes.normal, 0); m.updateMatrixWorld(true); return { c: m.localToWorld(c), n: n.transformDirection(m.matrixWorld) }; }
let ckKey = '';
function placeCockpit() {
  if (!AK) return; const s = cur.a, m = modeTxt(), C2 = AK.COCKPIT, stop = s.brk > 0, th = RUN.a.park ? -0.30 : stop ? -0.30 : m === 'TOGA' ? 0.35 : 0.272; C2.thr.forEach(g => { g.rotation.z = th; }); if (C2.flap) C2.flap.rotation.z = 0.28 - RT.FLAP[S.q.flap].idx * 0.14; if (C2.sb) C2.sb.rotation.z = 0.30 - (stop ? 0.55 : 0);
  (AK.mov.gearLever || []).forEach(g => { g.position.y = s.gear > 0.99 && s.h < 13 ? -0.045 : 0.045; });
  const k = [S.t.toFixed(2), JSON.stringify(S.fms), m, S.q.flap, S.q.m, S.e.pos, S.e.flap, S.q.oat].join(); if (k === ckKey) return; ckKey = k; drawEwd(SCR.ewd); drawPfd(SCR.pfdL); drawPfd(SCR.pfdR); drawMcdu(SCR.mcdu); drawNd(SCR.ndL); drawNd(SCR.ndR); drawSd(SCR.sd); drawIsis(SCR.isis);
}
function cockpitOpen(on) { if (!A321) return; A321.G.interior.visible = on; for (const o of A321.pickables) if (o.userData.pid === 'bulk') o.visible = !on; }
/* Punkte im Cockpit im Rahmen von craft */
const PWc = (X, y, z) => A321.PK(X, y, z).add(A321.ROOT.position);
