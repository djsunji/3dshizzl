// Das Cockpit der A321neo (nach startschub/): eigene Bilder auf den Bildschirmen (E/WD mit Meldungen und T.O INHIBIT, PFD mit FMA und Fahrtband,
// SD mit der Seite WHEEL), Schubhebel, Klappenhebel. Die Bilder werden nur gezeichnet, solange man im Cockpit sitzt.
const AK = A321 ? A321.ck : null, EF = { grn: '#3ee07a', wht: '#eef2f8', cy: '#5fd3ff', mag: '#ff6fe0', amb: '#ffb52e', red: '#ff4d55', gry: '#7b8798' };
const ET = (g, s, x, y, c, z, al, w) => { g.fillStyle = c; g.font = `${w || 700} ${z}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); };
function duScr(d, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); d.t.image = c; d.t.needsUpdate = true; return { c, g, w, h, end() { d.t.needsUpdate = true; } }; }
const SCR = AK ? { ewd: duScr(AK.DU.ewd, 800, 800), pfdL: duScr(AK.DU.pfd[0], 800, 800), pfdR: duScr(AK.DU.pfd[1], 800, 800), mcdu: duScr(AK.DU.mcdu, 600, 480), ndL: duScr(AK.DU.nd[0], 640, 640), ndR: duScr(AK.DU.nd[1], 640, 640), sd: duScr(AK.DU.sd, 640, 640), isis: duScr(AK.DU.isis, 320, 320) } : null;
function gauge(g, x, y, r, v, max, red, txt, col) {
  const A = u => (0.78 + 1.42 * clamp(u, 0, 1)) * Math.PI; g.lineWidth = 7; g.strokeStyle = EF.wht; g.beginPath(); g.arc(x, y, r, A(0), A(red / max)); g.stroke(); g.strokeStyle = EF.red; g.lineWidth = 11; g.beginPath(); g.arc(x, y, r, A(red / max), A(1)); g.stroke();
  const a = A(v / max); g.strokeStyle = col || EF.grn; g.lineWidth = 8; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25); g.lineTo(x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08); g.stroke();
  g.fillStyle = '#000'; g.fillRect(x - 10, y + 12, r + 34, 50); g.strokeStyle = EF.gry; g.lineWidth = 2; g.strokeRect(x - 10, y + 12, r + 34, 50); ET(g, txt, x + r + 16, y + 52, col || EF.grn, 46, 'right');
}
const modeTxt = () => 'TOGA';
// Meldungen links unten auf dem E/WD: Störung, sonst die Startliste. Rot und die Triebwerksmeldungen kommen immer durch, der Rest ist ab 80 kt unterdrückt.
const evOn = () => { const e = RJ.evOf(RUN.a, 'event'); return !!e && S.t >= e.t && S.mode !== 'heat'; }, acted = () => { const a = RJ.evOf(RUN.a, 'act'); return S.mode === 'heat' || (!!a && S.t >= a.t); };
const inhib = s => S.mode !== 'heat' && !acted() && s.v > 80 && s.h < 457;
function msgs(s) {
  const L = [], ev = RUN.a.o.ev, E = RJ.EV[ev]; if (S.mode === 'heat') { L.push(['PARK BRK', EF.grn]); if (cur.h.sen > RJ.HB.TO) L.unshift(['BRAKES HOT', EF.amb], [' -PARK BRK : OFF IF CHOCKS IN', EF.cy], [' -BRK FAN : ON', EF.cy]); return L; }
  if (evOn() && E.ecam) { L.push([E.ecam[0], E.ecam[1] === 'red' ? EF.red : EF.amb]); if (/eng|fire/.test(ev)) L.push([' -THR LEVER 2 : IDLE', EF.cy]); if (ev === 'fire') L.push([' -ENG MASTER 2 : OFF', EF.cy], [' -ENG 2 FIRE P/B : PUSH', EF.cy]); return L; }
  if (acted()) { L.push(['GND SPLRS ' + (s.sp > 0.5 ? 'OUT' : 'ARM'), EF.grn]); if (s.brk > 0.1) L.push(['AUTO BRK MAX', EF.grn]); return L; }
  return s.h < 1 ? [['T.O AUTO BRK MAX', EF.grn], ['   SPLRS ARM', EF.grn], ['   FLAPS T.O', EF.grn], ['   T.O CONFIG NORMAL', EF.grn]] : L;
}
function drawEwd(D) {
  const g = D.g, s = cur.a, W = 800; g.fillStyle = '#000'; g.fillRect(0, 0, W, 800); const e = [0, 1].map(i => RT.engine(s.eng[i], S.c.oat)), lim = RT.engine(1, S.c.oat).n1, m = modeTxt(), low = e.map(x => x.n1 < 40);
  ET(g, m, 640, 62, EF.cy, 54, 'left'); ET(g, lim.toFixed(1) + ' %', 640, 116, EF.grn, 48);
  [170, 460].forEach((x, i) => { gauge(g, x, 130, 92, e[i].n1, 110, 101, e[i].n1.toFixed(1), low[i] && i === 1 && RUN.a.o.ev === 'eng' && evOn() ? EF.amb : EF.grn); gauge(g, x, 345, 84, Math.max(0, e[i].egt), 1200, RT.EGTMAX, String(Math.round(e[i].egt / 5) * 5), low[i] && i === 1 && RUN.a.o.ev === 'eng' && evOn() ? EF.amb : EF.grn); });
  ET(g, 'N1', 315, 110, EF.wht, 34, 'center'); ET(g, '%', 315, 142, EF.cy, 28, 'center'); ET(g, 'EGT', 315, 325, EF.wht, 34, 'center'); ET(g, '°C', 315, 357, EF.cy, 28, 'center');
  ET(g, 'N2', 315, 480, EF.wht, 32, 'center'); ET(g, 'FF', 315, 530, EF.wht, 32, 'center'); [200, 430].forEach((x, i) => { ET(g, (58 + 38 * Math.pow(e[i].n1 / 95, 1.4)).toFixed(1), x, 480, EF.grn, 40, 'center'); ET(g, fmt(Math.round((320 + 4300 * Math.max(0, s.eng[i] - 0.05)) / 20) * 20), x, 530, EF.grn, 40, 'center'); });
  g.strokeStyle = EF.gry; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 570); g.lineTo(770, 570); g.stroke();
  ET(g, 'FLAP', 690, 520, EF.wht, 30, 'center'); ET(g, RT.FLAP[S.c.flap].n, 690, 480, EF.grn, 46, 'center');
  msgs(s).slice(0, 4).forEach((l, i) => ET(g, l[0], 40, 622 + i * 44, l[1], 40)); if (inhib(s)) ET(g, 'T.O INHIBIT', 770, 622, EF.mag, 40, 'right'); if (s.rev > 0.2) ET(g, 'REV', 170, 176, s.rev > 0.95 ? EF.grn : EF.amb, 40, 'center'); if (RUN.a.o.rev > 1 && s.rev > 0.2 && !/eng|fire/.test(RUN.a.o.ev)) ET(g, 'REV', 460, 176, s.rev > 0.95 ? EF.grn : EF.amb, 40, 'center'); D.end();
}
function drawPfd(D) {
  const g = D.g, s = cur.a; g.fillStyle = '#000'; g.fillRect(0, 0, 800, 800); const cx = 390, cy = 400, pp = 13;
  g.save(); g.beginPath(); g.rect(210, 190, 360, 420); g.clip(); g.translate(cx, cy + s.th * pp); g.fillStyle = '#2c74cc'; g.fillRect(-400, -900, 800, 900); g.fillStyle = '#7d4f27'; g.fillRect(-400, 0, 800, 900); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-400, 0); g.lineTo(400, 0); g.stroke();
  for (let p = -20; p <= 30; p += 5) if (p) { const w = p % 10 ? 28 : 62; g.beginPath(); g.moveTo(-w, -p * pp); g.lineTo(w, -p * pp); g.stroke(); if (!(p % 10)) ET(g, String(Math.abs(p)), w + 10, -p * pp + 10, '#fff', 28); } g.restore();
  const srs = s.v > 80; if (srs) { const fd = s.h > 1 ? clamp((Math.max(6, s.gam + 8) - s.th) * pp, -70, 70) : clamp((12 - s.th) * pp, -80, 80); g.strokeStyle = EF.grn; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 90, cy - fd); g.lineTo(cx + 90, cy - fd); g.moveTo(cx, cy - 90); g.lineTo(cx, cy + 90); g.stroke(); }
  g.strokeStyle = '#ffd400'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 140, cy); g.lineTo(cx - 70, cy); g.lineTo(cx - 70, cy + 20); g.moveTo(cx + 140, cy); g.lineTo(cx + 70, cy); g.lineTo(cx + 70, cy + 20); g.stroke(); g.fillStyle = '#ffd400'; g.fillRect(cx - 6, cy - 6, 12, 12);
  // Fahrtband
  g.save(); g.beginPath(); g.rect(20, 190, 180, 420); g.clip(); g.fillStyle = '#3a424e'; g.fillRect(50, 190, 100, 420); const v = Math.max(30, s.v), Y = q => cy + (v - q) * 4.6; g.strokeStyle = '#fff'; g.lineWidth = 3; for (let q = 30; q < 260; q += 10) if (Math.abs(q - v) < 50) { g.beginPath(); g.moveTo(134, Y(q)); g.lineTo(150, Y(q)); g.stroke(); if (!(q % 20)) ET(g, String(q).padStart(3, '0'), 126, Y(q) + 12, '#fff', 36, 'right'); }
  const bug = (q, t, c) => { if (Math.abs(q - v) < 50) { g.strokeStyle = c; g.beginPath(); g.moveTo(140, Y(q)); g.lineTo(168, Y(q)); g.stroke(); ET(g, t, 172, Y(q) + 11, c, 34); } }; if (s.h < 3) { bug(P0.v1, '1', EF.cy); bug(P0.vr, 'R', EF.cy); } g.restore(); if (Math.abs(P0.v2 - v) < 45) { const y = Y(P0.v2); g.fillStyle = EF.mag; g.beginPath(); g.moveTo(152, y); g.lineTo(180, y - 16); g.lineTo(180, y + 16); g.fill(); } else ET(g, String(Math.round(P0.v2)), 100, 182, EF.mag, 36, 'center');
  g.fillStyle = '#ffd400'; g.fillRect(140, cy - 3, 34, 6);
  // Höhe, Steigrate
  g.fillStyle = '#3a424e'; g.fillRect(600, 190, 100, 420); const h = 1400 + s.h / FT; g.save(); g.beginPath(); g.rect(590, 190, 120, 420); g.clip(); for (let q = Math.floor((h - 600) / 100) * 100; q < h + 600; q += 100) { const y = cy - (q - h) * 0.38; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(600, y); g.lineTo(612, y); g.stroke(); if (!(q % 500)) ET(g, String(q / 100).padStart(3, '0'), 694, y + 12, '#fff', 34, 'right'); } g.restore(); g.fillStyle = '#000'; g.fillRect(592, cy - 30, 130, 60); g.strokeStyle = '#ffd400'; g.lineWidth = 3; g.strokeRect(592, cy - 30, 130, 60); ET(g, fmt(Math.round(h / 10) * 10).replace(',', ''), 712, cy + 17, EF.grn, 48, 'right');
  const vs = Math.sin(s.gam * DEG) * s.gs / FT * 60; ET(g, vs > 50 ? '+' + Math.round(vs / 100) : '', 736, cy + 14, EF.grn, 36);
  // FMA
  g.strokeStyle = EF.gry; g.lineWidth = 2; [205, 365, 525, 660].forEach(x => { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, 150); g.stroke(); }); const m = modeTxt(); if (s.lev > 0.1) { ET(g, 'MAN', 105, 58, EF.wht, 40, 'center'); ET(g, 'TOGA', 105, 104, EF.wht, 40, 'center'); g.strokeStyle = EF.wht; g.strokeRect(14, 18, 182, 98); if (srs || s.v > 5) { ET(g, 'SRS', 285, 58, EF.grn, 40, 'center'); ET(g, s.h > 9 ? 'NAV' : 'RWY', 445, 58, EF.grn, 40, 'center'); ET(g, 'CLB', 285, 104, EF.cy, 36, 'center'); } } ET(g, '1 FD 2', 730, 58, EF.wht, 34, 'center'); ET(g, 'A/THR', 730, 104, EF.cy, 34, 'center'); D.end();
}
function drawMcdu(D) {
  const g = D.g, W = 600; g.fillStyle = '#03060a'; g.fillRect(0, 0, W, 480); const r = Math.round, F = (y, a, b, c, d) => { ET(g, a, 14, y, EF.wht, 24, 'left', 600); ET(g, b, W - 14, y, EF.wht, 24, 'right', 600); ET(g, c[0], 14, y + 36, c[1], 38); ET(g, d[0], W - 14, y + 36, d[1], 38, 'right'); };
  ET(g, 'TAKE OFF', W / 2 - 20, 38, EF.wht, 40, 'center'); ET(g, 'RWY 27', W - 14, 38, EF.grn, 34, 'right');
  F(74, 'V1    FLP RETR', 'TO SHIFT', [String(r(P0.v1)), EF.cy], [S.c.pos === 'A' ? '[  ]' : `${RT.startX(S.c)} M`, EF.cy]); F(142, 'VR    SLT RETR', 'FLAPS/THS', [String(r(P0.vr)), EF.cy], [RT.FLAP[S.c.flap].n.replace('1+F', '1') + '/UP0.4', EF.cy]); F(210, 'V2    CLEAN', 'FLEX TO TEMP', [String(r(P0.v2)), EF.cy], ['[  ]°', EF.cy]);
  ET(g, `F=${r(P0.v2 + 12)}`, 150, 110, EF.grn, 34); ET(g, `S=${r(P0.v2 + 50)}`, 150, 178, EF.grn, 34); ET(g, `O=${r(P0.v2 + 74)}`, 150, 246, EF.grn, 34); F(284, 'THR RED/ACC', 'ENG OUT ACC', ['2900/2900', EF.cy], ['2900', EF.cy]); ET(g, `TOW ${tons(S.c.m)}   OAT ${r(S.c.oat)}°`, W / 2, 395, EF.grn, 34, 'center'); D.end();
}
// ND: Bogen mit Kurs 270, Bahnachse, Flugweg, Wind
function drawNd(D) {
  const g = D.g, s = cur.a, cx = 320, cy = 540, R = 400; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 640); g.save(); g.beginPath(); g.rect(20, 70, 600, 520); g.clip(); g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, -Math.PI * 0.86, -Math.PI * 0.14); g.stroke(); g.setLineDash([10, 12]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R / 2, -Math.PI, 0); g.stroke(); g.setLineDash([]);
  for (let h = 210; h <= 330; h += 5) { const a = (h - 270 - 90) * DEG, l = h % 10 ? 10 : 20; g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * (R + l), cy + Math.sin(a) * (R + l)); g.stroke(); if (!(h % 30)) ET(g, String(h / 10), cx + Math.cos(a) * (R + 40), cy + Math.sin(a) * (R + 40) + 8, EF.wht, 30, 'center'); }
  const k = R / 18520, y = x => cy - (x - s.x) * k; g.strokeStyle = EF.wht; g.lineWidth = 5; g.strokeRect(cx - 6, y(RT.RWY.len), 12, RT.RWY.len * k); g.strokeStyle = EF.grn; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, y(Math.max(s.x, RT.RWY.len))); g.lineTo(cx, cy - R); g.stroke(); ET(g, 'D270F', cx + 16, y(9000), EF.grn, 28); g.restore();
  g.strokeStyle = '#ffd400'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 34); g.moveTo(cx - 30, cy); g.lineTo(cx + 30, cy); g.moveTo(cx - 14, cy + 30); g.lineTo(cx + 14, cy + 30); g.stroke(); ET(g, 'GS', 20, 40, EF.wht, 28); ET(g, String(Math.round(s.gs / KT)), 62, 40, EF.grn, 32); ET(g, S.c.wind ? `${S.c.wind > 0 ? '270' : '090'}/${Math.abs(S.c.wind)}` : '---/--', 20, 76, EF.grn, 30); ET(g, '10', 118, 420, EF.cy, 26); D.end();
}
// SD: beim Rollen die Seite ENGINE, nach dem Abbruch die Seite WHEEL mit den Temperaturen der vier Bremsen
function drawSd(D) {
  const g = D.g, s = cur.a; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 640); const ttl = t => { ET(g, t, 320, 48, EF.wht, 40, 'center'); g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(250, 56); g.lineTo(390, 56); g.stroke(); };
  if (acted()) {
    ttl('WHEEL'); const ph = S.mode === 'heat', sen = ph ? cur.h.sen : RUN.a.o.T0 * 0.9 + Math.max(0, s.T - RUN.a.o.T0) * 0.04, hot = sen > RJ.HB.TO; [0, 1, 2, 3].forEach(i => { const x = [90, 210, 430, 550][i], v = Math.round((sen - [0, 12, 8, 20][i]) / 5) * 5, c = v > RJ.HB.TO ? EF.amb : EF.grn; g.strokeStyle = i === 0 ? (hot ? EF.amb : EF.grn) : EF.gry; g.lineWidth = i === 0 ? 7 : 4; g.beginPath(); g.arc(x, 330, 50, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); ET(g, String(v), x, 350, c, 46, 'center'); ET(g, '°C', x, 392, EF.cy, 28, 'center'); ET(g, String(i + 1), x, 432, EF.wht, 28, 'center');
      const y = 230, q = ph && cur.h.melt; g.strokeStyle = q ? EF.amb : EF.grn; g.lineWidth = 5; g.strokeRect(x - 20, y - 46, 40, 70); }); ET(g, s.sp > 0.5 ? 'SPLRS OUT' : 'SPLRS IN', 320, 140, EF.grn, 34, 'center'); ET(g, 'A/SKID', 320, 262, RUN.a.o.skid ? EF.wht : EF.amb, 30, 'center'); ET(g, RUN.a.o.skid ? 'N/W STRG' : 'OFF', 320, 298, RUN.a.o.skid ? EF.wht : EF.amb, 30, 'center'); if (s.brk > 0.1 && !ph) ET(g, 'AUTO BRK MAX', 320, 470, EF.grn, 34, 'center'); if (ph && S.fan) ET(g, 'BRK FAN', 320, 470, EF.grn, 34, 'center');
  } else {
    ttl('ENGINE'); [['F. USED', 'KG', i => 20 + Math.round(s.t * (0.4 + s.eng[i]) / 10) * 10], ['OIL', 'QT', () => 17.2], ['OIL PRESS', 'PSI', i => Math.round(26 + 34 * s.eng[i])], ['OIL TEMP', '°C', () => 84], ['VIB N1', '', i => (0.2 + 0.4 * s.eng[i]).toFixed(1)]].forEach(([n, u, f], r) => { const y = 120 + r * 78; ET(g, n, 320, y, EF.wht, 32, 'center'); ET(g, u, 320, y + 30, EF.cy, 24, 'center'); [150, 490].forEach((x, i) => ET(g, String(f(i)), x, y + 12, EF.grn, 42, 'center')); });
  }
  g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 530); g.lineTo(620, 530); g.stroke(); ET(g, 'TAT', 30, 570, EF.wht, 28); ET(g, `${S.c.oat > 0 ? '+' : ''}${Math.round(S.c.oat)} °C`, 90, 570, EF.grn, 32); ET(g, 'GW', 400, 570, EF.wht, 28); ET(g, String(Math.round(S.c.m / 100) * 100), 610, 570, EF.grn, 32, 'right'); D.end();
}
function drawIsis(D) { const g = D.g, s = cur.a; g.fillStyle = '#2c74cc'; g.fillRect(0, 0, 320, 320); g.fillStyle = '#7d4f27'; g.fillRect(0, 160 + s.th * 6, 320, 320); g.fillStyle = '#101418'; g.fillRect(0, 0, 76, 320); g.fillRect(244, 0, 76, 320); ET(g, String(Math.max(30, Math.round(s.v))), 70, 174, EF.wht, 42, 'right'); ET(g, String(Math.round((1400 + s.h / FT) / 10) * 10), 314, 174, EF.wht, 34, 'right'); g.fillStyle = '#ffd400'; g.fillRect(96, 156, 44, 8); g.fillRect(180, 156, 44, 8); g.fillRect(156, 156, 8, 8); D.end(); }
// Bildschirm aus der Nähe: Mitte und Flächennormale des Netzes im Rahmen von craft
function face(m) { const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()), n = new T.Vector3().fromBufferAttribute(g.attributes.normal, 0); m.updateMatrixWorld(true); return { c: m.localToWorld(c), n: n.transformDirection(m.matrixWorld) }; }
let ckKey = '';
function placeCockpit() {
  if (!AK) return; const s = cur.a, C2 = AK.COCKPIT, a = acted(), n = Math.min(RUN.a.o.rev, /eng|fire/.test(RUN.a.o.ev) ? 1 : 2); C2.thr.forEach((g, i) => { g.rotation.z = !a ? 0.35 : S.mode !== 'heat' && s.rev > 0.05 && (n > 1 || i === 0) ? -0.52 : -0.30; }); if (C2.flap) C2.flap.rotation.z = 0.28 - RT.FLAP[S.c.flap].idx * 0.14; if (C2.sb) C2.sb.rotation.z = 0.30 - s.sp * 0.55;
  (AK.mov.gearLever || []).forEach(g => { g.position.y = s.gear > 0.99 && s.h < 13 ? -0.045 : 0.045; });
  const k = [S.t.toFixed(2), S.hm.toFixed(2), S.mode, S.c.flap, S.c.m, S.fan, RUN.a.o.ev].join(); if (k === ckKey) return; ckKey = k; drawEwd(SCR.ewd); drawPfd(SCR.pfdL); drawPfd(SCR.pfdR); drawMcdu(SCR.mcdu); drawNd(SCR.ndL); drawNd(SCR.ndR); drawSd(SCR.sd); drawIsis(SCR.isis);
}
function cockpitOpen(on) { if (!A321) return; A321.G.interior.visible = on; for (const o of A321.pickables) if (o.userData.pid === 'bulk') o.visible = !on; }
/* Punkte im Cockpit im Rahmen von craft */
const PWc = (X, y, z) => A321.PK(X, y, z).add(A321.ROOT.position);
