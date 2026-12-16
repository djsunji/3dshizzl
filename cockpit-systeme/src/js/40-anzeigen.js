// Die Bildschirme: PFD, ND, obere und untere ECAM-Anzeige und MCDU, gezeichnet auf Leinwände (1040 × 800; im A321 mittig auf den
// quadratischen Bildschirmen). Die Rechnung führt eigene Kürzel für die Betriebsarten; ab* übersetzt sie in die Airbus-Namen der FMA.
// Dieselben Bilder liegen als Texturen im Cockpit und (das PFD) oben rechts im Bild.
// D = { p (Zustand aus R.at), side 'L'|'R', ad (Luftdaten der Seite oder null), att, hdg (gültig), cmp {ias, alt}, trend, hl, t }
const EF = { grn: '#3ee07a', wht: '#eef2f8', cy: '#5fd3ff', mag: '#ff4fd8', amb: '#ffc233', red: '#ff4d55', sky: '#2c74cc', gnd: '#7d4f27', blk: '#05080c', gry: '#6b7686', dk: '#1a2029' };
const EFONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const fnt = (s, w) => `${w || 700} ${s}px ${EFONT}`;
function txt(g, s, x, y, c, size, al, w) { g.fillStyle = c; g.font = fnt(size, w); g.textAlign = al || 'left'; g.fillText(s, x, y); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function flag(g, s, x, y, c) { g.font = fnt(30); const w = g.measureText(s).width + 16; g.fillStyle = '#000'; g.fillRect(x - w / 2, y - 24, w, 34); g.strokeStyle = c || EF.red; g.lineWidth = 2.5; g.strokeRect(x - w / 2, y - 24, w, 34); txt(g, s, x, y + 2, c || EF.red, 30, 'center'); }
const blink = t => Math.floor(t * 2.2) % 2 === 0;
// Bereiche des PFD (für «Tap a part» und den Rahmen beim Hervorheben)
const PFD_AREA = {
  fma: [4, 2, 1032, 82], att: [292, 100, 456, 470], spd: [92, 96, 150, 512], alt: [790, 96, 150, 512], vs: [944, 120, 92, 430],
  hdg: [270, 600, 500, 198], fd: [400, 250, 240, 160], ils: [292, 528, 520, 46], ra: [460, 480, 120, 44], sel: [92, 96, 848, 40],
};

/* ---------- PFD ---------- */
function drawPFD(g, D) {
  const p = D.p, W = 1040, H = 800, t = D.t || 0;
  g.fillStyle = EF.blk; g.fillRect(0, 0, W, H);
  const cx = 520, cy = 330, PX = 9;   // 9 px je Grad Längsneigung
  /* Fluglage */
  g.save(); rr(g, 300, 104, 440, 456, 26); g.clip();
  if (D.att) {
    g.translate(cx, cy); g.rotate(-p.bank * DEG); g.translate(0, p.pitch * PX);
    g.fillStyle = EF.sky; g.fillRect(-900, -1800, 1800, 1800); g.fillStyle = EF.gnd; g.fillRect(-900, 0, 1800, 1800);
    g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(-900, 0); g.lineTo(900, 0); g.stroke();
    g.lineWidth = 2.5; g.fillStyle = EF.wht; g.font = fnt(24); g.textAlign = 'right';
    for (let a = -30; a <= 30; a += 2.5) {
      if (!a) continue; const y = -a * PX, big = a % 10 === 0, mid = a % 5 === 0, w = big ? 70 : mid ? 38 : 16;
      if (Math.abs(a - p.pitch) > 14) continue;
      g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke();
      if (big) { g.textAlign = 'right'; g.fillText(Math.abs(a), -w - 8, y + 8); g.textAlign = 'left'; g.fillText(Math.abs(a), w + 8, y + 8); }
    }
    g.restore(); g.save();
    // Querneigungsskala oben
    g.translate(cx, cy); g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 205, (-90 - 60) * DEG, (-90 + 60) * DEG); g.stroke();
    for (const a of [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60]) { const r1 = 205, r2 = Math.abs(a) % 30 === 0 ? 230 : 218; const an = (-90 + a) * DEG; g.beginPath(); g.moveTo(Math.cos(an) * r1, Math.sin(an) * r1); g.lineTo(Math.cos(an) * r2, Math.sin(an) * r2); g.stroke(); }
    g.fillStyle = EF.wht; g.beginPath(); g.moveTo(0, -205); g.lineTo(-11, -226); g.lineTo(11, -226); g.closePath(); g.fill();
    g.rotate(-p.bank * DEG); g.fillStyle = Math.abs(p.bank) > 35 ? EF.amb : EF.wht; g.beginPath(); g.moveTo(0, -203); g.lineTo(-13, -180); g.lineTo(13, -180); g.closePath(); g.fill();
    g.fillRect(-15, -176, 30, 6);   // Schiebeanzeige (immer mittig: koordiniert)
  } else { g.fillStyle = '#0c1118'; g.fillRect(300, 104, 440, 456); }
  g.restore();
  /* Flight Director (grün wie bei Airbus) */
  if (D.att && p.fd && !p.onGnd) {
    const dy = clamp((p.fdP - p.pitch) * PX, -120, 120), dx = clamp((p.fdR - p.bank) * 5, -120, 120);
    g.strokeStyle = EF.grn; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 110, cy - dy); g.lineTo(cx + 110, cy - dy); g.moveTo(cx + dx, cy - 110); g.lineTo(cx + dx, cy + 110); g.stroke();
  }
  /* Flugzeugsymbol */
  g.fillStyle = '#000'; g.strokeStyle = '#ffd23f'; g.lineWidth = 3;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 140, cy - 6); g.lineTo(cx + s * 62, cy - 6); g.lineTo(cx + s * 62, cy + 26); g.lineTo(cx + s * 50, cy + 26); g.lineTo(cx + s * 50, cy + 6); g.lineTo(cx + s * 140, cy + 6); g.closePath(); g.fill(); g.stroke(); }
  g.fillRect(cx - 8, cy - 8, 16, 16); g.strokeRect(cx - 8, cy - 8, 16, 16);
  if (!D.att) flag(g, 'ATT', cx, cy - 60);
  /* Radiohöhe */
  if (D.att && p.ra < 2500) txt(g, p.ra < 10 ? String(Math.max(0, Math.round(p.ra))) : String(Math.round(p.ra / 10) * 10), cx, 515, p.ra < 200 && D.mins ? EF.amb : EF.grn, 36, 'center');
  if (D.mins && p.ra < 2500) txt(g, 'MIN ' + D.mins, cx, 547, p.h < D.mins + R.ELEV * 0 && p.h < D.minsMsl ? EF.amb : EF.cy, 22, 'center', 600);
  /* ILS-Abweichungen */
  if (D.ils) {
    const yb = 552, xs = cx, xg = 760;
    g.fillStyle = EF.wht; for (const d of [-2, -1, 1, 2]) { g.beginPath(); g.arc(xs + d * 50, yb, 6, 0, TAU); g.lineWidth = 2; g.strokeStyle = EF.wht; g.stroke(); g.beginPath(); g.arc(xg, cy + d * 48, 6, 0, TAU); g.stroke(); }
    g.fillRect(xs - 1, yb - 14, 3, 28); g.fillRect(xg - 14, cy - 1, 28, 3);
    if (p.locOk) { const x = xs - clamp(p.locDots, -2.3, 2.3) * 50; g.fillStyle = EF.mag; g.beginPath(); g.moveTo(x, yb - 13); g.lineTo(x + 12, yb); g.lineTo(x, yb + 13); g.lineTo(x - 12, yb); g.closePath(); Math.abs(p.locDots) > 2.2 ? (g.strokeStyle = EF.mag, g.stroke()) : g.fill(); }
    if (p.gsOk) { const y = cy - clamp(p.gsDots, -2.3, 2.3) * 48; g.fillStyle = EF.mag; g.beginPath(); g.moveTo(xg - 13, y); g.lineTo(xg, y + 12); g.lineTo(xg + 13, y); g.lineTo(xg, y - 12); g.closePath(); Math.abs(p.gsDots) > 2.2 ? (g.strokeStyle = EF.mag, g.stroke()) : g.fill(); }
    txt(g, 'ILS 27  110.30', 310, 132, EF.grn, 22, 'left', 600);
  }
  /* Geschwindigkeitsband */
  const sx = 100, sw = 140, top = 140, bot = 560, scy = cy, KPX = 4.2;
  g.fillStyle = '#2a3140'; g.fillRect(sx, top, sw, bot - top);
  if (D.ad) {
    const v = D.ad.cas, Y = k => scy - (k - v) * KPX;
    g.save(); g.beginPath(); g.rect(sx, top, sw, bot - top); g.clip();
    // Bänder: rot unter Rüttler, gelb bis 1,23 Vs; rot-schwarz über VMO
    const vsh = p.vs1 * 1.07, vam = p.vs1 * 1.23;
    g.fillStyle = EF.amb; g.fillRect(sx + sw - 16, Y(vam), 8, Y(vsh) - Y(vam));
    for (let k = vsh; k > vsh - 200; k -= 6) { g.fillStyle = Math.round((vsh - k) / 6) % 2 ? '#000' : EF.red; g.fillRect(sx + sw - 16, Y(k), 12, 6 * KPX); }
    const vmo = Math.min(R.AC.vmo, D.vmoCas || 999);
    for (let k = vmo; k < vmo + 200; k += 6) { g.fillStyle = Math.round((k - vmo) / 6) % 2 ? '#000' : EF.red; g.fillRect(sx + sw - 16, Y(k + 6), 12, 6 * KPX); }
    g.strokeStyle = EF.wht; g.lineWidth = 3; g.fillStyle = EF.wht; g.font = fnt(30); g.textAlign = 'right';
    for (let k = Math.floor((v - 60) / 10) * 10; k < v + 60; k += 10) { if (k < 30) continue; const y = Y(k); g.beginPath(); g.moveTo(sx + sw - 18, y); g.lineTo(sx + sw - 2, y); g.stroke(); if (k % 20 === 0) g.fillText(k, sx + sw - 26, y + 10); }
    // Trendpfeil (10 s)
    if (Math.abs(D.trend) > 2) { const y2 = Y(v + clamp(D.trend, -55, 55)); g.strokeStyle = '#ffe14d'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + sw - 6, scy); g.lineTo(sx + sw - 6, y2); g.stroke(); const s = Math.sign(D.trend); g.beginPath(); g.moveTo(sx + sw - 14, y2 + s * 10); g.lineTo(sx + sw - 6, y2); g.lineTo(sx + sw + 2, y2 + s * 10); g.stroke(); }
    // Zielgeschwindigkeit
    const bug = clamp(Y(p.spdTgt), top + 4, bot - 4), bc = p.fmsSpd ? EF.mag : EF.cy;
    g.strokeStyle = bc; g.lineWidth = 4; g.beginPath(); g.moveTo(sx + sw, bug - 12); g.lineTo(sx + sw - 14, bug - 12); g.lineTo(sx + sw - 14, bug + 12); g.lineTo(sx + sw, bug + 12); g.stroke();
    g.restore();
    // Ablesekasten
    g.fillStyle = '#000'; g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 6, scy - 28); g.lineTo(sx + sw - 30, scy - 28); g.lineTo(sx + sw - 30, scy - 12); g.lineTo(sx + sw - 16, scy); g.lineTo(sx + sw - 30, scy + 12); g.lineTo(sx + sw - 30, scy + 28); g.lineTo(sx + 6, scy + 28); g.closePath(); g.fill(); g.stroke();
    txt(g, String(Math.round(v)), sx + sw - 38, scy + 14, v < vsh ? EF.red : v < vam ? EF.amb : EF.wht, 42, 'right');
    txt(g, String(Math.round(p.spdTgt)), sx + sw / 2, top - 10, bc, 34, 'center');
    if (D.ad.M > 0.4) txt(g, 'M ' + D.ad.M.toFixed(3).slice(1), sx + sw / 2, bot + 36, EF.wht, 32, 'center');
  } else flag(g, 'SPD', sx + sw / 2, scy);
  /* Höhenband */
  const ax = 800, aw = 136, FPX = 0.3;
  g.fillStyle = '#2a3140'; g.fillRect(ax, top, aw, bot - top);
  if (D.ad) {
    const h = D.ad.alt, Y = k => scy - (k - h) * FPX;
    g.save(); g.beginPath(); g.rect(ax, top, aw, bot - top); g.clip();
    g.strokeStyle = EF.wht; g.lineWidth = 3; g.fillStyle = EF.wht; g.font = fnt(28); g.textAlign = 'left';
    for (let k = Math.floor((h - 800) / 100) * 100; k < h + 800; k += 100) { const y = Y(k); g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + (k % 500 ? 12 : 22), y); g.stroke(); if (k % 200 === 0) g.fillText(String(k), ax + 28, y + 10); }
    // Bodenlinie (Schwelle) in Bodennähe
    const yg = Y(R.ELEV); if (yg < bot) { g.fillStyle = EF.gnd; g.fillRect(ax, yg, aw, bot - yg); }
    const ab = clamp(Y(p.sel.alt), top + 4, bot - 4);
    g.strokeStyle = EF.cy; g.lineWidth = 4; g.beginPath(); g.moveTo(ax, ab - 14); g.lineTo(ax + 16, ab - 14); g.lineTo(ax + 16, ab + 14); g.lineTo(ax, ab + 14); g.stroke();
    if (D.mins) { const ym = Y(D.minsMsl); g.strokeStyle = EF.cy; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ym); g.lineTo(ax + 40, ym); g.stroke(); }
    g.restore();
    g.fillStyle = '#000'; g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(ax + aw - 4, scy - 28); g.lineTo(ax + 22, scy - 28); g.lineTo(ax + 22, scy - 12); g.lineTo(ax + 8, scy); g.lineTo(ax + 22, scy + 12); g.lineTo(ax + 22, scy + 28); g.lineTo(ax + aw - 4, scy + 28); g.closePath(); g.fill(); g.stroke();
    txt(g, String(Math.round(h / 10) * 10), ax + aw - 10, scy + 14, EF.wht, 40, 'right');
    const near = Math.abs(p.sel.alt - h) < 900 && Math.abs(p.sel.alt - h) > 60 && !p.onGnd;
    txt(g, String(p.sel.alt), ax + aw / 2, top - 10, near && blink(t) ? EF.amb : EF.cy, 34, 'center');
    txt(g, 'STD', ax + aw / 2, bot + 36, EF.cy, 30, 'center');
  } else flag(g, 'ALT', ax + aw / 2, scy);
  /* Vertikalgeschwindigkeit */
  const vx = 950, vt = 160, vb = 500, VY = vs => { const a = Math.abs(vs), y = a <= 2000 ? a / 2000 * 110 : 110 + Math.min(1, (a - 2000) / 4000) * 50; return scy - Math.sign(vs) * y; };
  g.fillStyle = '#2a3140'; g.beginPath(); g.moveTo(vx, vt); g.lineTo(vx + 50, vt); g.lineTo(vx + 80, scy - 40); g.lineTo(vx + 80, scy + 40); g.lineTo(vx + 50, vb); g.lineTo(vx, vb); g.closePath(); g.fill();
  if (D.ad && D.ad.vs !== undefined) {
    g.strokeStyle = EF.wht; g.lineWidth = 2; g.fillStyle = EF.wht; g.font = fnt(22); g.textAlign = 'left';
    for (const k of [-6000, -2000, -1000, -500, 0, 500, 1000, 2000, 6000]) { const y = VY(k); g.beginPath(); g.moveTo(vx + 2, y); g.lineTo(vx + (k % 1000 ? 10 : 18), y); g.stroke(); if (k && Math.abs(k) >= 1000) g.fillText(Math.abs(k / 1000), vx + 22, y + 8); }
    if (p.vert === 'VS') { const y = VY(p.sel.vs); g.strokeStyle = EF.cy; g.lineWidth = 4; g.beginPath(); g.moveTo(vx + 2, y - 9); g.lineTo(vx + 16, y - 9); g.lineTo(vx + 16, y + 9); g.lineTo(vx + 2, y + 9); g.stroke(); }
    const vs = D.ad.vs; g.strokeStyle = EF.wht; g.lineWidth = 4; g.beginPath(); g.moveTo(vx + 78, scy); g.lineTo(vx + 4, VY(vs)); g.stroke();
    if (Math.abs(vs) > 400) txt(g, String(Math.round(Math.abs(vs) / 50) * 50), vx + 40, vs > 0 ? vt - 8 : vb + 30, EF.wht, 26, 'center');
  } else if (!D.ad) flag(g, 'V/S', vx + 40, scy);
  /* Kurs unten: Bogen der Kompassrose */
  const hx = cx, hy = 930, HR = 300;
  if (D.hdg) {
    g.save(); g.beginPath(); g.rect(260, 600, 520, 200); g.clip();
    g.fillStyle = '#1a2230'; g.beginPath(); g.arc(hx, hy, HR, 0, TAU); g.fill();
    g.strokeStyle = EF.wht; g.lineWidth = 3; g.fillStyle = EF.wht;
    for (let a = 0; a < 360; a += 5) {
      const an = (a - p.hdg - 90) * DEG, l = a % 10 ? 12 : 22;
      g.beginPath(); g.moveTo(hx + Math.cos(an) * HR, hy + Math.sin(an) * HR); g.lineTo(hx + Math.cos(an) * (HR - l), hy + Math.sin(an) * (HR - l)); g.stroke();
      if (a % 30 === 0) { g.save(); g.translate(hx + Math.cos(an) * (HR - 46), hy + Math.sin(an) * (HR - 46)); g.rotate(an + Math.PI / 2); txt(g, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || String(a / 10), 0, 10, EF.wht, 30, 'center'); g.restore(); }
    }
    // Heading bug und Track
    const bA = (p.sel.hdg - p.hdg - 90) * DEG; g.strokeStyle = EF.cy; g.lineWidth = 5; g.beginPath(); g.arc(hx, hy, HR + 2, bA - 0.035, bA + 0.035); g.stroke();
    const tA = (p.trk - p.hdg - 90) * DEG; g.fillStyle = EF.grn; g.beginPath(); const tx = hx + Math.cos(tA) * (HR - 30), ty = hy + Math.sin(tA) * (HR - 30); g.moveTo(tx, ty - 10); g.lineTo(tx + 8, ty); g.lineTo(tx, ty + 10); g.lineTo(tx - 8, ty); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = '#000'; g.strokeStyle = EF.wht; g.lineWidth = 3; g.fillRect(hx - 44, 604, 88, 42); g.strokeRect(hx - 44, 604, 88, 42);
    txt(g, pad3(p.hdg), hx, 637, EF.wht, 36, 'center');
    txt(g, 'HDG ' + pad3(p.sel.hdg), 300, 640, EF.cy, 30, 'left'); txt(g, 'TRK ' + pad3(p.trk), 740, 640, EF.grn, 26, 'right', 600);
  } else { flag(g, 'HDG', hx, 700); }
  /* FMA */
  drawFMA(g, p, t, D);
  /* Vergleicher: beide Seiten zeigen Verschiedenes */
  if (D.cmp && D.cmp.ias) flag(g, 'CHECK SPD', sx + sw / 2 + 30, bot + 80, EF.amb);
  if (D.cmp && D.cmp.alt) flag(g, 'CHECK ALT', ax + aw / 2 - 30, bot + 80, EF.amb);
  if (p.shaker && blink(t)) txt(g, 'STALL', cx, 200, EF.red, 46, 'center');
  /* Hervorheben */
  if (D.hl && PFD_AREA[D.hl]) { const a = PFD_AREA[D.hl]; g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.setLineDash([16, 10]); g.lineDashOffset = -t * 30; rr(g, a[0], a[1], a[2], a[3], 14); g.stroke(); g.restore(); }
}
// Airbus-Namen: Schub SPEED / THR CLB / THR IDLE, vertikal OP CLB / OP DES / V/S / ALT* / ALT / DES / G/S, seitlich HDG / NAV / LOC
function abAt(p) { const a = p.at; if (!a) return ''; if (a === 'SPDt' || a === 'LIM') return 'SPEED'; if (a === 'SPDe') return p.thr > 0.3 ? 'THR CLB' : 'THR IDLE'; if (a === 'RETD') return 'THR IDLE'; return a; }
function abVert(p) {
  const v = p.vert, sel = p.sel ? p.sel.alt : 0;
  if (v === 'FLCH') return sel >= p.h ? 'OP CLB' : 'OP DES';
  if (v === 'VS') return 'V/S' + (p.sel ? ' ' + (p.sel.vs >= 0 ? '+' : '') + p.sel.vs : '');
  if (v === 'ASEL' || v === 'VASEL') return 'ALT*';
  if (v === 'VALT') return p.h > sel + 300 ? 'ALT CRZ' : 'ALT';
  if (v === 'VPTH') return 'DES'; if (v === 'GS') return 'G/S';
  return v || '';
}
const abLat = p => ({ LNAV: 'NAV', ROLL: 'HDG' })[p.lat] || p.lat || '';
const abArm = s => String(s || '').replace('ASEL', 'ALT').replace('LNAV', 'NAV').replace('GS', 'G/S');
// für Ereignisliste und Ansage: Name einer Betriebsart im Zustand p
const abName = (k, p) => k === 'at' ? abAt(p) : k === 'vert' ? abVert(p) : abLat(p);
// FMA wie bei Airbus: Schub · vertikal · seitlich · eingeschaltet; aktiv grün, scharf (armed) blau, neu: Rahmen für 10 s
function fmaCells(p) {
  return [
    { k: 'at', a: abAt(p), b: '', chg: p.chg.at, red: !p.atOn && p.t - p.chg.at < 6 && p.chg.at > 0 ? 'A/THR' : '' },
    { k: 'vert', a: abVert(p), b: abArm(p.vertArm), chg: p.chg.vert },
    { k: 'lat', a: abLat(p), b: abArm(p.latArm), chg: p.chg.lat },
    { k: 'ap', a: p.ap ? 'AP1' : '', b: [p.fd ? '1FD2' : '', p.atOn ? 'A/THR' : ''].filter(Boolean).join(' · '), wht: true, chg: p.chg.ap, red: !p.ap && p.apOff > 0 && p.t - p.apOff < 8 ? 'AP OFF' : '' },
  ];
}
function drawFMA(g, p, t, D) {
  g.fillStyle = '#000'; g.fillRect(0, 0, 1040, 86); g.strokeStyle = '#3a4250'; g.lineWidth = 2;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 260, 6); g.lineTo(i * 260, 80); g.stroke(); }
  g.beginPath(); g.moveTo(0, 86); g.lineTo(1040, 86); g.stroke();
  fmaCells(p).forEach((c, i) => {
    const x = i * 260 + 130;
    if (c.red) { if (blink(t)) txt(g, c.red, x, 40, EF.red, 36, 'center'); }
    else if (c.a) txt(g, c.a, x, 40, c.wht ? EF.wht : EF.grn, 36, 'center');
    if (c.b) txt(g, c.b, x, 74, c.wht ? EF.wht : EF.cy, 28, 'center', 600);
    if (c.a && p.t - c.chg < 10 && c.chg > 0 && !c.red) { g.font = fnt(36); const w = g.measureText(c.a).width + 18; g.strokeStyle = EF.wht; g.lineWidth = 2.5; g.strokeRect(x - w / 2, 8, w, 42); }
  });
}

/* ---------- ND ---------- */
// mode: arc | rose | plan; rng in NM; pos: angezeigte Position (FMS) als {E, N}
function drawND(g, D) {
  const p = D.p, W = 1040, H = 800, mode = D.nd || 'arc', rng = D.ndR || 20, rt = D.rt;
  g.fillStyle = EF.blk; g.fillRect(0, 0, W, H);
  if (!D.hdg) { flag(g, 'MAP', 520, 400); flag(g, 'HDG', 520, 460); return; }
  const pos = D.pos || p, plan = mode === 'plan';
  let cx = 520, cy = mode === 'arc' ? 690 : 420, Rr = mode === 'arc' ? 560 : 320, up = plan ? 0 : p.hdg;
  let cE = pos.E, cN = pos.N;
  if (plan && rt) { const w = rt.w[Math.min(p.leg, rt.w.length - 1)]; cE = w.E; cN = w.N; }
  const sc = Rr / (rng * 1852);
  const XY = (E, N) => { const dx = (E - cE) * sc, dy = (N - cN) * sc, a = -up * DEG; return [cx + dx * Math.cos(a) + dy * Math.sin(a) * 1, cy - (dy * Math.cos(a) - dx * Math.sin(a))]; };
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  /* Kompass */
  g.strokeStyle = EF.wht; g.lineWidth = 3; g.fillStyle = EF.wht;
  if (mode === 'arc') {
    g.beginPath(); g.arc(cx, cy, Rr, (-90 - 52) * DEG, (-90 + 52) * DEG); g.stroke();
    g.setLineDash([10, 12]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Rr / 2, (-90 - 52) * DEG, (-90 + 52) * DEG); g.stroke(); g.setLineDash([]);
    txt(g, String(rng / 2), cx - Rr / 2 * Math.sin(40 * DEG) - 16, cy - Rr / 2 * Math.cos(40 * DEG), EF.wht, 24, 'right', 600);
  } else { g.beginPath(); g.arc(cx, cy, Rr, 0, TAU); g.stroke(); if (!plan) { g.setLineDash([10, 12]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Rr / 2, 0, TAU); g.stroke(); g.setLineDash([]); } }
  if (!plan) {
    for (let a = 0; a < 360; a += 5) {
      const an = (a - up - 90) * DEG; if (mode === 'arc' && Math.abs(R.dAng(up, a)) > 52) continue;
      const l = a % 10 ? 12 : 22; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + Math.cos(an) * Rr, cy + Math.sin(an) * Rr); g.lineTo(cx + Math.cos(an) * (Rr + l), cy + Math.sin(an) * (Rr + l)); g.stroke();
      if (a % 30 === 0) { g.save(); g.translate(cx + Math.cos(an) * (Rr + 42), cy + Math.sin(an) * (Rr + 42)); g.rotate(an + Math.PI / 2); txt(g, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || String(a / 10), 0, 10, EF.wht, 30, 'center'); g.restore(); }
    }
    // Kursanzeige oben
    g.fillStyle = '#000'; g.fillRect(cx - 46, 8, 92, 44); g.strokeStyle = EF.wht; g.strokeRect(cx - 46, 8, 92, 44); txt(g, pad3(p.hdg), cx, 42, EF.wht, 36, 'center');
    g.beginPath(); g.moveTo(cx, cy - Rr - 2); g.lineTo(cx - 12, cy - Rr - 24); g.moveTo(cx, cy - Rr - 2); g.lineTo(cx + 12, cy - Rr - 24); g.stroke();
    // Heading bug
    const bA = (p.sel.hdg - up - 90) * DEG; g.strokeStyle = EF.cy; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, Rr + 4, bA - 0.03, bA + 0.03); g.stroke();
    if (p.lat === 'HDG') { g.setLineDash([12, 10]); g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(bA) * Rr, cy + Math.sin(bA) * Rr); g.stroke(); g.setLineDash([]); }
  } else {
    // PLAN: Norden oben, Ringe um den Wegpunkt
    g.setLineDash([10, 12]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Rr / 2, 0, TAU); g.stroke(); g.setLineDash([]);
    for (const [s, dx, dy] of [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]]) txt(g, s, cx + dx * (Rr + 28), cy + dy * (Rr + 28) + 10, EF.wht, 30, 'center');
  }
  /* Piste 27 */
  { const a = XY(0, 22), b = XY(-R.RWY.len, 22), c = XY(-R.RWY.len, -22), d = XY(0, -22); g.strokeStyle = EF.wht; g.lineWidth = 3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.stroke();
    if (D.ils) { const e = XY(16 * 1852, 0), f = XY(0, 0); g.strokeStyle = EF.mag; g.setLineDash([16, 10]); g.lineWidth = 2; g.beginPath(); g.moveTo(...e); g.lineTo(...f); g.stroke(); g.setLineDash([]); }
    const q = XY(-R.RWY.len / 2, -500); txt(g, 'RW27', q[0], q[1], EF.wht, 24, 'center', 600); }
  /* Route */
  if (rt) {
    for (let i = 1; i < rt.w.length; i++) {
      const a = rt.w[i - 1], b = rt.w[i], act = i === p.leg;
      g.strokeStyle = EF.grn; g.lineWidth = act ? 4 : 3; g.beginPath(); g.moveTo(...XY(a.E, a.N)); g.lineTo(...XY(b.E, b.N)); g.stroke();
    }
    rt.w.forEach((w, i) => {
      if (w.n === 'RW27') return; const [x, y] = XY(w.E, w.N), act = i === p.leg;
      g.strokeStyle = act ? EF.wht : EF.grn; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2; g.moveTo(x, y); g.lineTo(x + Math.cos(an) * 14, y + Math.sin(an) * 14); } g.stroke();
      txt(g, w.n, x + 16, y - 6, act ? EF.wht : EF.grn, 26, 'left', 600);
      if (w.alt) txt(g, (w.spd ? w.spd + '/' : '') + (w.alt >= 10000 ? 'FL' + Math.round(w.alt / 100) : String(Math.round(w.alt))), x + 16, y + 20, EF.cy, 22, 'left', 600);
    });
    // Top of descent
    if (D.tod !== undefined && D.tod > p.along) {
      let s = D.tod, k = 1; while (k < rt.w.length - 1 && rt.w[k].s < s) k++;
      const a = rt.w[k - 1], b = rt.w[k], u = clamp((s - a.s) / Math.max(1, b.s - a.s), 0, 1), [x, y] = XY(a.E + (b.E - a.E) * u, a.N + (b.N - a.N) * u);
      g.strokeStyle = EF.grn; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.stroke(); txt(g, 'T/D', x + 14, y + 26, EF.grn, 24, 'left', 600);
    }
  }
  /* Flugzeug */
  const [ax, ay] = XY(pos.E, pos.N);
  // Track-Linie
  const trA = (p.trk - up - 90) * DEG; g.strokeStyle = EF.grn; g.lineWidth = 2; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.cos(trA) * Rr * 1.1, ay + Math.sin(trA) * Rr * 1.1); g.stroke(); g.setLineDash([]);
  g.save(); g.translate(ax, ay); g.rotate((p.hdg - up) * DEG);
  g.strokeStyle = EF.wht; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, 30); g.moveTo(-24, -2); g.lineTo(24, -2); g.moveTo(-10, 24); g.lineTo(10, 24); g.stroke();
  g.restore();
  g.restore();
  /* Ecken: Wind, Fahrt, nächster Wegpunkt */
  txt(g, 'GS', 18, 36, EF.wht, 26, 'left', 600); txt(g, String(Math.round(p.gs)), 56, 36, EF.wht, 32);
  txt(g, 'TAS', 120, 36, EF.wht, 26, 'left', 600); txt(g, String(Math.round(p.tas)), 168, 36, EF.wht, 32);
  if (p.wind && p.wind[1] > 0) {
    txt(g, pad3(p.wind[0]) + '°/' + p.wind[1], 18, 72, EF.wht, 30);
    const wa = (p.wind[0] + 180 - up) * DEG; g.save(); g.translate(46, 116); g.rotate(wa); g.strokeStyle = EF.wht; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 22); g.moveTo(-9, 10); g.lineTo(0, 22); g.lineTo(9, 10); g.stroke(); g.restore();
  }
  if (rt && p.leg < rt.w.length) {
    const w = rt.w[p.leg], d = Math.hypot(w.E - pos.E, w.N - pos.N) / 1852;
    txt(g, w.n, W - 18, 36, EF.wht, 32, 'right'); txt(g, d.toFixed(1) + ' NM', W - 18, 72, EF.wht, 30, 'right');
    const eta = p.t + d * 1852 / Math.max(30, p.gs * 0.5144); txt(g, '+' + mmss(eta - p.t), W - 18, 106, EF.wht, 26, 'right', 600);
  }
  txt(g, (mode === 'arc' ? 'ARC' : mode === 'rose' ? 'ROSE' : 'PLAN') + '  ' + rng + ' NM', 18, H - 20, EF.cy, 26, 'left', 600);
  if (D.posErr > 0.5) txt(g, 'MAP SHIFT ' + D.posErr.toFixed(1) + ' NM', W - 18, H - 20, EF.amb, 28, 'right');
  if (D.hl === 'nd') { g.save(); g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.setLineDash([16, 10]); rr(g, 6, 6, W - 12, H - 12, 16); g.stroke(); g.restore(); }
}

/* ---------- ECAM: obere Anzeige (E/WD: Triebwerke, Klappen, Meldungen) und untere Anzeige (SD, Reiseflugseite) ---------- */
function drawEICAS(g, D) {
  const p = D.p, W = 1040, H = 800;
  g.fillStyle = EF.blk; g.fillRect(0, 0, W, H);
  for (const [i, cx] of [[0, 190], [1, 470]]) {
    const n1 = p.n1, a0 = Math.PI * 0.75, a1 = Math.PI * 2.0, a = a0 + (a1 - a0) * clamp(n1 / 105, 0, 1), cy = 190, r = 110;
    g.strokeStyle = EF.wht; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    g.strokeStyle = EF.red; g.beginPath(); g.arc(cx, cy, r, a0 + (a1 - a0) * 100 / 105, a1); g.stroke();
    g.strokeStyle = EF.grn; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); g.stroke();
    g.fillStyle = '#000'; g.fillRect(cx + 4, cy + 8, 104, 46); g.strokeStyle = '#6b7686'; g.lineWidth = 2; g.strokeRect(cx + 4, cy + 8, 104, 46);
    txt(g, n1.toFixed(1), cx + 100, cy + 44, EF.grn, 38, 'right');
  }
  txt(g, 'N1', 330, 170, EF.wht, 30, 'center', 600); txt(g, '%', 330, 202, EF.cy, 24, 'center', 600);
  const ff = Math.round((300 + 2400 * p.thr) / 10) * 10;
  txt(g, String(ff), 250, 340, EF.grn, 32, 'right'); txt(g, 'FF', 330, 326, EF.wht, 26, 'center', 600); txt(g, 'KG/H', 330, 352, EF.cy, 22, 'center', 600); txt(g, String(ff), 410, 340, EF.grn, 32, 'left');
  // rechts: Schubgrenze, Klappen, A/THR
  txt(g, p.onGnd ? 'TOGA' : 'CLB', 700, 70, EF.cy, 30, 'left', 600); txt(g, (p.onGnd ? 92.5 : 88.6).toFixed(1) + ' %', 800, 70, EF.grn, 32, 'left');
  txt(g, 'FOB   ' + (8200 - Math.round(p.t * 0.9 / 10) * 10) + ' KG', 700, 130, EF.wht, 30, 'left', 600);
  txt(g, 'FLAP', 700, 240, EF.wht, 28, 'left', 600); txt(g, R.AC.flaps[p.flaps].n, 800, 240, EF.grn, 34, 'left');
  txt(g, 'A/THR', 700, 290, EF.wht, 28, 'left', 600); txt(g, p.atOn ? abAt(p) || '—' : 'OFF', 800, 290, p.atOn ? EF.grn : EF.amb, 32, 'left');
  // unten: links Warnungen und Hinweise, rechts Memo
  g.strokeStyle = '#3a4250'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 430); g.lineTo(W - 20, 430); g.moveTo(640, 446); g.lineTo(640, 780); g.stroke();
  const msg = [];
  if (D.cmpL && D.cmpL.ias) msg.push([EF.amb, 'NAV IAS DISCREPANCY']); if (D.cmpL && D.cmpL.alt) msg.push([EF.amb, 'NAV ALTI DISCREPANCY']);
  if (D.adsFail) msg.push([EF.amb, 'NAV ADR 1 FAULT']);
  if (!p.ap && p.apOff > 0 && p.t - p.apOff < 8) msg.push([EF.red, 'AUTO FLT AP OFF']);
  if (p.shaker) msg.push([EF.red, 'STALL']);
  msg.slice(0, 6).forEach(([c, m], i) => txt(g, m, 34, 486 + i * 46, c, 34, 'left'));
  const memo = []; if (p.gear || p.onGnd) memo.push('LDG GEAR DN'); if (p.flaps >= 4) memo.push('FLAPS ' + R.AC.flaps[p.flaps].n); if (p.ap && p.vert === 'GS') memo.push('APPR'); if (!memo.length) memo.push('SEAT BELTS');
  memo.slice(0, 5).forEach((m, i) => txt(g, m, 664, 486 + i * 46, EF.grn, 32, 'left'));
}
function drawSD(g, D) {
  const p = D.p, W = 1040, H = 800;
  g.fillStyle = EF.blk; g.fillRect(0, 0, W, H);
  txt(g, 'CRUISE', 40, 60, EF.wht, 34, 'left'); g.fillStyle = EF.wht; g.fillRect(40, 70, 118, 3);
  txt(g, 'ENG', 520, 60, EF.wht, 28, 'center', 600);
  const fu = Math.round(p.t * 0.45 / 10) * 10;
  txt(g, String(1240 + fu), 360, 150, EF.grn, 34, 'right'); txt(g, 'F.USED', 520, 136, EF.wht, 26, 'center', 600); txt(g, 'KG', 520, 164, EF.cy, 22, 'center', 600); txt(g, String(1240 + fu), 680, 150, EF.grn, 34, 'left');
  txt(g, '14.5', 360, 230, EF.grn, 34, 'right'); txt(g, 'OIL', 520, 216, EF.wht, 26, 'center', 600); txt(g, 'QT', 520, 244, EF.cy, 22, 'center', 600); txt(g, '14.2', 680, 230, EF.grn, 34, 'left');
  txt(g, '0.3', 360, 310, EF.grn, 34, 'right'); txt(g, 'VIB N1', 520, 310, EF.wht, 26, 'center', 600); txt(g, '0.4', 680, 310, EF.grn, 34, 'left');
  g.strokeStyle = '#3a4250'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 380); g.lineTo(W - 20, 380); g.stroke();
  txt(g, 'AIR', 40, 440, EF.wht, 28, 'left', 600);
  const cab = Math.round(clamp((p.h - 8000) * 0.26, 0, 8000) / 50) * 50;
  txt(g, 'CAB ALT', 300, 500, EF.wht, 26, 'left', 600); txt(g, String(cab), 560, 500, EF.grn, 34, 'right'); txt(g, 'FT', 574, 500, EF.cy, 22, 'left', 600);
  txt(g, 'CAB V/S', 300, 550, EF.wht, 26, 'left', 600); txt(g, String(Math.round(clamp(p.vs * 0.26, -500, 700) / 50) * 50), 560, 550, EF.grn, 34, 'right'); txt(g, 'FT/MIN', 574, 550, EF.cy, 22, 'left', 600);
  // unterste Zeile wie auf jeder Systemseite: Temperaturen und Masse
  g.beginPath(); g.moveTo(20, 690); g.lineTo(W - 20, 690); g.stroke();
  txt(g, 'TAT', 40, 740, EF.wht, 26, 'left', 600); txt(g, (p.tat >= 0 ? '+' : '') + Math.round(p.tat), 190, 740, EF.grn, 32, 'right'); txt(g, '°C', 198, 740, EF.cy, 22, 'left', 600);
  txt(g, 'SAT', 40, 780, EF.wht, 26, 'left', 600); txt(g, (p.sat >= 0 ? '+' : '') + Math.round(p.sat), 190, 780, EF.grn, 32, 'right'); txt(g, '°C', 198, 780, EF.cy, 22, 'left', 600);
  txt(g, 'GW', 760, 740, EF.wht, 26, 'left', 600); txt(g, String(Math.round(R.AC.m / 100) * 100), 960, 740, EF.grn, 32, 'right'); txt(g, 'KG', 968, 740, EF.cy, 22, 'left', 600);
}

/* ---------- FCU: welche Tasten im Menü leuchten ---------- */
function gpLit(p) {
  return { FD: p.fd ? 2 : 0, HDG: p.lat === 'HDG' ? 2 : 0, NAV: p.lat === 'LNAV' ? 2 : p.latArm === 'LNAV' ? 1 : 0, APP: p.lat === 'LOC' || /GS/.test(p.vertArm) || p.latArm === 'LOC' || p.vert === 'GS' ? 2 : 0,
    AP: p.ap ? 2 : 0, AT: p.atOn ? 2 : 0, FLCH: p.vert === 'FLCH' ? 2 : 0, VS: p.vert === 'VS' ? 2 : 0, VNAV: /^V/.test(p.vert) && p.vert !== 'VS' ? 2 : 0, ALT: p.vert === 'ALT' ? 2 : 0 };
}

/* ---------- MCDU ---------- */
// 24 Zeichen × 14 Zeilen; Zeilen: 0 Titel, 1/2 … 11/12 (Bezeichnung klein, Wert gross), 13 Notizblock
function mcduLines(page, p, rt, info) {
  const L = Array.from({ length: 14 }, () => ({ l: '', r: '', c: EF.wht, rc: EF.wht, sm: false }));
  const put = (i, l, r, c, rc) => { L[i] = { l: l || '', r: r || '', c: c || EF.wht, rc: rc || c || EF.wht, sm: i % 2 === 1 }; };
  if (page === 'legs') {
    put(0, 'F-PLN', '', EF.wht);
    if (rt) { let k = 0; for (let i = Math.max(1, p.leg); i < rt.w.length && k < 6; i++, k++) { const w = rt.w[i], d = i === p.leg ? p.toGo : w.dist; put(1 + k * 2, pad3(w.crs) + '°  ' + (d / 1852).toFixed(0) + ' NM', ''); put(2 + k * 2, w.n, (w.spd ? w.spd : '---') + '/' + (w.alt ? (w.alt >= 10000 ? 'FL' + Math.round(w.alt / 100) : Math.round(w.alt)) : '-----'), i === p.leg ? EF.wht : EF.grn, EF.grn); } }
    put(13, info.scratch || '', '', EF.wht);
  } else if (page === 'vnav') {
    put(0, 'DES', '', EF.grn);
    put(1, 'DEST', 'MANAGED SPD'); put(2, 'RW27', info.desSpd + '/.' + Math.round(info.desMach * 1000 % 1000), EF.grn, EF.grn);
    put(3, 'PATH ANGLE', 'TO T/D'); put(4, '3.0°', info.todNm, EF.grn, EF.grn);
    put(5, 'SPD LIM', 'V/S'); put(6, '250/FL100', String(Math.round(p.vs)), EF.cy, EF.wht);
    put(7, 'VERT MODE', 'FCU ALT'); put(8, abVert(p), String(p.sel.alt), EF.grn, EF.cy);
  } else if (page === 'perf') {
    put(0, 'INIT', '');
    put(1, 'GROSS WT', 'CRZ ALT'); put(2, '75.0 T', 'FL150', EF.wht, EF.cy);
    put(3, 'FUEL', 'COST INDEX'); put(4, '8.2 T', String(info.ci), EF.wht, EF.cy);
    put(5, 'ZFW', 'ECON CRZ'); put(6, '66.8 T', 'M.' + Math.round(info.econ.mach * 1000), EF.wht, EF.grn);
    put(7, 'RESERVES', 'ECON CLB / DES'); put(8, '2.1 T', info.econ.clb + ' / ' + info.econ.des, EF.wht, EF.grn);
    put(9, 'TRANS ALT', 'TRANS LVL'); put(10, '5000', 'FL70', EF.wht, EF.wht);
  } else if (page === 'prog') {
    put(0, 'PROG', '');
    if (rt && p.leg < rt.w.length) { const w = rt.w[p.leg]; put(1, 'TO', 'DTG   ETE'); put(2, w.n, (p.toGo / 1852).toFixed(1) + '  ' + mmss(p.toGo / Math.max(30, p.gs * 0.5144)), EF.wht, EF.grn); }
    put(3, 'NEXT', ''); put(4, rt && rt.w[p.leg + 1] ? rt.w[p.leg + 1].n : '-----', '', EF.wht);
    put(5, 'WIND', 'XTK'); put(6, pad3(p.wind[0]) + '°/' + p.wind[1], (Math.abs(p.xtk) / 1852).toFixed(2) + (p.xtk > 0 ? 'R' : 'L'), EF.wht, EF.wht);
    put(7, 'GS / TAS', 'FUEL'); put(8, Math.round(p.gs) + ' / ' + Math.round(p.tas), '7.9 T', EF.wht, EF.wht);
    put(9, 'SAT / TAT', ''); put(10, Math.round(p.sat) + '° / ' + Math.round(p.tat) + '°', '', EF.wht);
  } else {
    put(0, 'POSITION MONITOR', '');
    info.pos.forEach((r, i) => { put(1 + i * 2, r[0], r[2] || ''); put(2 + i * 2, r[1], r[3] || '', r[4] || EF.grn, EF.wht); });
    put(11, 'ESTIMATED (EPU)', 'REQUIRED (RNP)'); put(12, info.anp, info.rnp, info.anpBad ? EF.amb : EF.grn, EF.wht);
  }
  return L;
}
function drawMCDU(g, L) {
  const W = 480, H = 400; g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
  L.forEach((ln, i) => {
    const y = 26 + i * 27.2, sz = i === 0 ? 24 : ln.sm ? 17 : 24;
    if (i === 0) { txt(g, ln.l, W / 2, y, ln.c, sz, 'center', 600); if (ln.r) txt(g, ln.r, W - 10, y, ln.c, 18, 'right', 600); return; }
    if (ln.l) txt(g, ln.l, 10, y, ln.sm ? '#aeb8c6' : ln.c, sz, 'left', ln.sm ? 600 : 700);
    if (ln.r) txt(g, ln.r, W - 10, y, ln.sm ? '#aeb8c6' : ln.rc, sz, 'right', ln.sm ? 600 : 700);
  });
}
