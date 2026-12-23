// Bildschirme des Lotsen: Rundsichtradar (PPI) und Präzisionsradar (oben Höhe, unten Azimut), klein im Bild oder gross als Ansicht.
const insC = $('#insC'), bigC = $('#scope'), SF = '"Inter", system-ui, sans-serif';
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px ${SF}`; };
function fitCv(c, w, h) { const r = Math.min(2, devicePixelRatio || 1); if (c._w !== w || c._h !== h) { c._w = w; c._h = h; c.width = w * r; c.height = h * r; } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g; }
const CS = 'WDX 321';
/* ---------- Rundsichtradar: ein Echo je Umdrehung ---------- */
function drawPpi(g, W, H, big, top, bot) {
  g.fillStyle = '#06110d'; g.fillRect(0, 0, W, H); const wide = S.scn === 'desc' || S.mva, x0 = wide ? -31 : S.scn === 'gv' ? -8 : radarF() ? -4 : -8, x1 = wide ? 37 : S.scn === 'gv' ? 37 : radarF() ? 25 : 37, z0 = wide ? -27 : S.scn === 'gv' ? -23 : radarF() ? -9 : -15, z1 = wide ? 14 : radarF() ? 9 : 7;
  const h0 = H - top - bot, k = Math.min(W / (x1 - x0), h0 / (z1 - z0)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = x => W / 2 + (x - cx) * k, Z = z => top + h0 / 2 + (z - cz) * k, f = big ? 13 : 9.5;
  const L = (P, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.stroke(); g.setLineDash([]); };
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  for (const r of [5, 10, 15, 20]) { g.strokeStyle = 'rgba(110,200,150,.22)'; g.lineWidth = 1; g.beginPath(); g.arc(X(ASR.x), Z(ASR.z), r * NMK * k, 0, TAU); g.stroke(); }
  if (S.mva || S.scn === 'gv') SECT.forEach((s, i) => { for (const [a, b, c, d] of s.r) { g.fillStyle = SCOL[i]; g.globalAlpha = 0.1; g.fillRect(X(a), Z(c), (b - a) * k, (d - c) * k); g.globalAlpha = 1; } });
  if (S.mva || S.scn === 'gv') for (const [i, x, z] of [[0, 6, -8], [1, -9.5, -8], [2, -21, -8], [3, 12, 5.8]]) { g.fillStyle = SCOL[i]; F2(g, f, 700); g.textAlign = 'center'; if (X(x) > 10 && X(x) < W - 10) g.fillText(fmt(SECT[i].ft), X(x), Z(z) + 4); }
  const sw = -BEAM.asr * DEG; if (S.beam !== 'az' && S.beam !== 'el' && S.beam !== 'both') { const R = 60 * k; for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(90,230,150,${0.3 * (1 - i / 14)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(X(ASR.x), Z(ASR.z)); const t = sw - i * 0.02; g.lineTo(X(ASR.x) + Math.cos(t) * R, Z(ASR.z) + Math.sin(t) * R); g.stroke(); } }
  L([[xOf(0), 0], [xOf(14), 0]], '#cfe9dc', 1.2, [big ? 10 : 5, big ? 6 : 3]); for (let n = 2; n <= 14; n += 2) L([[xOf(n), -0.45], [xOf(n), 0.45]], '#cfe9dc', 1.2); L([[THR27.x, 0], [THR09.x, 0]], '#fff', big ? 5 : 3);
  // Echos: Orte bei jeder Umdrehung
  const t0 = Math.floor(S.t / SCAN.asr) * SCAN.asr, a = at(FL, Math.min(t0, flEnd())); for (let i = 6; i >= 1; i--) { const t = t0 - i * 8; if (t < 0) continue; const q = at(FL, t); g.fillStyle = `rgba(120,240,170,${0.75 - i * 0.1})`; g.beginPath(); g.arc(X(q.x), Z(q.z), big ? 2.4 : 1.6, 0, TAU); g.fill(); }
  const vx = dirT(a.trk), l = a.gs / 60 * NMK; L([[a.x, a.z], [a.x + vx.x * l, a.z + vx.z * l]], '#ff8dc0', 1.4); if (live()) { const hx = dirT(a.ch); L([[a.x, a.z], [a.x + hx.x * l * 2, a.z + hx.z * l * 2]], 'rgba(255,255,255,.7)', 1.2, [4, 4]); }
  const s = big ? 6 : 4; g.strokeStyle = '#aaffd0'; g.lineWidth = 2; g.strokeRect(X(a.x) - s, Z(a.z) - s, s * 2, s * 2); g.textAlign = 'left'; F2(g, f, 700); g.fillStyle = '#eafff3'; const T1 = [CS, `${String(Math.round(a.ind / 100)).padStart(3, '0')} ${Math.round(a.gs / 10)}`], tw = 58 * f / 10, lx = X(a.x) + 14 + tw > W ? X(a.x) - 12 - tw : X(a.x) + 12, ly = Z(a.z) + (Z(a.z) < top + 34 ? 20 : -16); g.fillText(T1[0], lx, ly); g.fillText(T1[1], lx, ly + f + 2);
  g.restore(); if (!big) { g.textAlign = 'left'; F2(g, 10, 700); g.fillStyle = '#8fd6af'; g.fillText('Surveillance radar', 9, 14); }
}
/* ---------- Präzisionsradar: beide Bilder gegen die Entfernung; nahe Entfernungen gedehnt ---------- */
const PN = 10, RX = (nm, W, l) => l + (W - l - 12) * Math.log(1 + Math.max(0, nm) / 1.6) / Math.log(1 + PN / 1.6);
function drawPar(g, W, H, big, top, bot) {
  g.fillStyle = '#06110d'; g.fillRect(0, 0, W, H); const a = S.ac, l = big ? 60 : 24, f = big ? 13 : 9.5, h0 = H - top - bot, yE0 = top + (big ? 30 : 20), hE = h0 * 0.44, yE1 = top + h0 * 0.5, yA = top + h0 * 0.76, hA = h0 * 0.17, X = n => RX(n, W, l), soft = n => n + 0.55;
  const EY = (n, ft) => yE1 - (yE1 - yE0) * clamp(ft / FTNM / soft(n) / 1.75, -0.1, 1.05), AY = (n, r) => yA - hA * clamp(r / (soft(n) * 1852 * Math.tan(3.2 * DEG)), -1.15, 1.15), dead = S.ac && FL.s.P.fail !== undefined && S.fail === 'el' && S.t >= FL.s.P.fail;
  g.fillStyle = '#0a1c15'; g.fillRect(l - 6, yE0 - 6, W - l, yE1 - yE0 + 12); g.fillRect(l - 6, yA - hA - 5, W - l, hA * 2 + 10);
  for (let n = 0; n <= 9; n++) { if (n === 7 || n === 9 && !big) continue; g.strokeStyle = 'rgba(120,210,160,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(n), yE0 - 6); g.lineTo(X(n), yE1 + 6); g.moveTo(X(n), yA - hA - 5); g.lineTo(X(n), yA + hA + 5); g.stroke(); g.fillStyle = '#9fdcbb'; F2(g, f, 600); g.textAlign = 'center'; if (n < 6 || n === 6 || n === 8) g.fillText(n ? String(n) : 'TD', X(n), yA - hA - (big ? 12 : 8)); }
  const curve = (fy, c, w, d, n0) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let i = 0; i <= 60; i++) { const n = (n0 || 0) + (PN - (n0 || 0)) * i / 60; g[i ? 'lineTo' : 'moveTo'](X(n), fy(n)); } g.stroke(); g.setLineDash([]); };
  curve(n => EY(n, n * FTNM), '#36e0f2', big ? 2.4 : 1.8); curve(n => EY(n, n * FTNM * 1.17), 'rgba(54,224,242,.45)', 1, [4, 4], 0.3); curve(n => EY(n, n * FTNM * 0.83), 'rgba(54,224,242,.45)', 1, [4, 4], 0.3); curve(n => EY(n, 0), '#cfe9dc', 1.2);
  curve(() => yA, '#36e0f2', big ? 2.4 : 1.8); { const e = n => soft(n) * 1852 * Math.tan(0.7 * DEG); curve(n => AY(n, e(n)), 'rgba(54,224,242,.45)', 1, [4, 4]); curve(n => AY(n, -e(n)), 'rgba(54,224,242,.45)', 1, [4, 4]); }
  { const x = X(200 / FTNM); g.strokeStyle = '#ffd166'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, EY(0.63, 330)); g.lineTo(x, EY(0.63, 70)); g.stroke(); g.fillStyle = '#ffd166'; g.textAlign = 'left'; F2(g, f, 700); g.fillText('DH', x - (big ? 8 : 5), EY(0.63, 380) - 3); }
  // Echo mit Nachleuchten
  const dot = (q, al, k) => { if (q.nm > PN || q.nm < -0.9) return; g.fillStyle = `rgba(190,255,215,${al})`; if (!dead) { g.beginPath(); g.ellipse(X(q.nm), EY(Math.max(0, q.nm), q.ft - THR_FT), 2.2 * k, 4.2 * k, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(X(q.nm), AY(Math.max(0, q.nm), q.r), 2.2 * k, 4.2 * k, 0, 0, TAU); g.fill(); }, kk = big ? 1.7 : 1;
  for (let i = 7; i >= 1; i--) { const t = S.t - i * 5; if (t > 0) dot(at(FL, t), 0.42 - i * 0.05, kk * 0.8); } dot(a, 1, kk);
  if (dead) { g.fillStyle = '#ff7a85'; g.textAlign = 'center'; F2(g, big ? 18 : 12, 800); g.fillText('ELEVATION FAILED', (l + W) / 2, yE0 + (yE1 - yE0) * 0.4); }
  g.fillStyle = '#eafff3'; F2(g, f + 0.5, 700); g.textAlign = 'right'; g.fillText('Height', W - 12, yE0 + f - (big ? 2 : 4)); g.fillText('Azimuth', W - 12, yA + hA + (big ? 0 : 2)); g.save(); g.fillStyle = '#9fdcbb'; g.textAlign = 'center'; F2(g, f, 700); g.fillText('R', l - (big ? 24 : 15), yA - hA + 8); g.fillText('L', l - (big ? 24 : 15), yA + hA); g.restore();
  if (!big) { g.textAlign = 'left'; F2(g, 10, 700); g.fillStyle = '#8fd6af'; g.fillText('Precision radar', 9, 14); } else if (a.nm > PN) { g.textAlign = 'center'; F2(g, 15, 700); g.fillStyle = '#ffd166'; g.fillText('Aircraft not yet in range', W / 2, yE0 + 30); }
}
function drawInst() {
  const show = S.inst && !S.quiz && S.scope !== 'none' && S.view !== 'scr', f = $('#inst'); if (f.hidden === show) f.hidden = !show; bigC.hidden = S.view !== 'scr';
  const D = S.scope === 'par' ? drawPar : drawPpi; if (show) { const w = insC.clientWidth || 300, h = insC.clientHeight || 200; D(fitCv(insC, w, h), w, h, false, 18, 6); }
  if (S.view === 'scr') { const w = stage.clientWidth, h = stage.clientHeight; D(fitCv(bigC, w, h), w, h, true, phone() ? 74 : 84, phone() ? 70 : 86); }
}
