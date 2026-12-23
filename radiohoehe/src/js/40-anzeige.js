// Anzeigen oben links: Rundinstrument mit Entscheidungshöhe und die Ziffern wie im PFD; darunter je nach Lektion die Frequenz über der
// Zeit, das Profil des Anflugs oder die Liste der Systeme, die mit der Radiohöhe arbeiten.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const c of [insC, auxC]) { c.width = 660; c.height = 336; c.getContext('2d').scale(2, 2); }
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
const GR = '#42e283', AM = '#ffc233', RD = '#ff6b7d', LG = '#a9b8ca';
// Rundinstrument: 0 bis 500 ft auf der ersten Hälfte, bis 2,500 ft auf der zweiten
const dialA = ft => (-140 + (ft < 0 ? ft * 0.4 : ft <= 500 ? ft / 500 * 160 : 160 + (ft - 500) / 2000 * 120)) * DEG;
let needle = 0;
function drawIns(dt) {
  const g = insG, cx = 82, cy = 84, a = S.ac, v = a.ra1, r = 74; backdrop(g); g.fillStyle = '#141d29'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.strokeStyle = '#3a4a5e'; g.lineWidth = 1.5; g.stroke();
  const P = (ft, q) => { const w = dialA(ft); return [cx + Math.sin(w) * q, cy - Math.cos(w) * q]; };
  g.strokeStyle = '#e8eef6'; g.lineCap = 'butt'; for (let f = 0; f <= 2500; f += f < 500 ? 20 : 100) { const big = f < 500 ? f % 100 === 0 : f % 500 === 0; g.lineWidth = big ? 2 : 1; g.beginPath(); g.moveTo(...P(f, r - 4)); g.lineTo(...P(f, r - (big ? 13 : 9))); g.stroke(); }
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; F2(g, 11.5, 700); for (const [f, t] of [[0, '0'], [100, '1'], [200, '2'], [300, '3'], [400, '4'], [500, '5'], [1000, '10'], [1500, '15'], [2000, '20'], [2500, '25']]) { const q = P(f, r - 23); g.fillText(t, q[0], q[1]); }
  g.fillStyle = LG; F2(g, 9, 600); g.fillText('RADIO HEIGHT', cx, cy + 22); g.fillText('× 100 ft', cx, cy + 33); 
  if (S.dh) { const q = P(S.dh, r - 3), w = dialA(S.dh); g.save(); g.translate(q[0], q[1]); g.rotate(w); g.fillStyle = AM; g.beginPath(); g.moveTo(0, 9); g.lineTo(-6, -1); g.lineTo(6, -1); g.fill(); g.restore(); }
  const flag = v === null, tg = flag ? 2700 : clamp(v, -20, 2600); needle += (tg - needle) * (dt < 0 ? 1 : clamp(dt * 10, 0, 1));
  const w = dialA(needle); g.save(); g.translate(cx, cy); g.rotate(w); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-3, 12); g.lineTo(-2, -48); g.lineTo(0, -60); g.lineTo(2, -48); g.lineTo(3, 12); g.fill(); g.restore(); g.beginPath(); g.fillStyle = '#5b6b7e'; g.arc(cx, cy, 6, 0, TAU); g.fill();
  g.textBaseline = 'alphabetic';
  // Ziffern wie im PFD
  const X = 244, d = rounded(v), lim = S.dh ? S.dh + 100 : 400, c = d === null ? LG : v < lim ? AM : GR; F2(g, 11, 700); g.fillStyle = LG; g.textAlign = 'center'; const two = S.fault || S.g5;
  if (!two) { g.fillText('Radio height', X, 20); g.fillStyle = c; F2(g, 46, 700); g.fillText(d === null ? '– –' : fmt(d), X, 66); F2(g, 10.5, 600); g.fillStyle = LG; if (d === null) g.fillText('blank: above 2,500 ft or no echo', X, 84); else if (S.dh && v <= S.dh) { g.fillStyle = AM; F2(g, 13, 800); g.fillText('DH', X, 85); } else g.fillText(S.dh ? 'DH ' + S.dh + ' ft' : 'ft', X, 84); }
  else { [['RA 1', a.ra1], ['RA 2', a.ra2]].forEach(([n, q], i) => { const y = 34 + i * 38, z = rounded(q), bad = i === 0 && (z === null ? a.ra2 !== null : a.ra2 !== null && Math.abs(q - a.ra2) > 60 + a.ra2 * 0.06); g.textAlign = 'left'; g.fillStyle = LG; F2(g, 12, 700); g.fillText(n, 176, y); g.textAlign = 'right'; g.fillStyle = bad ? RD : GR; F2(g, 30, 700); g.fillText(z === null ? '– –' : fmt(z), 318, y + 5); }); }
  g.strokeStyle = '#2b394b'; g.lineWidth = 1; g.beginPath(); g.moveTo(172, 96); g.lineTo(320, 96); g.stroke(); g.textAlign = 'left'; g.fillStyle = LG; F2(g, 12, 700); g.fillText('ALT', 176, 119); g.fillText(S.fault ? 'SPEED' : 'ABOVE RWY', 176, 149); g.textAlign = 'right'; g.fillStyle = '#fff'; F2(g, 20, 700); g.fillText(fmt(Math.round(a.ft / 10) * 10), 318, 121);
  if (S.fault) { g.fillStyle = a.kt < SHAKER + 6 ? RD : a.kt < 136 ? AM : '#fff'; g.fillText(Math.round(a.kt) + ' kt', 318, 151); } else g.fillText(fmt(Math.round((a.ft - THR_FT) / 10) * 10), 318, 151);
}
// Frequenz über der Zeit: gesendet und empfangen, dazwischen der Unterschied
function drawSweep() {
  const g = auxG, X0 = 40, X1 = 318, y0 = 128, y1 = 34, YY = u => lerp(y0, y1, u), n = 1.5, hk = tauVis(Math.max(0, S.ac.ra || 0)), now = 0.62, un = SW.u; backdrop(g);
  g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = LG; g.fillText('Frequency in MHz', 10, 15); F2(g, 10, 600); g.textAlign = 'right'; g.fillText('4,350', X0 - 5, y1 + 4); g.fillText('4,250', X0 - 5, y0 + 4);
  g.strokeStyle = '#22303f'; g.lineWidth = 1; for (const u of [0, 0.5, 1]) { g.beginPath(); g.moveTo(X0, YY(u)); g.lineTo(X1, YY(u)); g.stroke(); }
  const wave = (sh, col, w, da) => { g.lineWidth = w; g.setLineDash(da || []); let px = null; for (let i = 0; i <= 200; i++) { const s = i / 200, u = tri(un + (s - now) * n - sh), x = lerp(X0, X1, s), y = YY(u); if (px) { g.strokeStyle = col || '#' + fCol(u).getHexString(); g.beginPath(); g.moveTo(px[0], px[1]); g.lineTo(x, y); g.stroke(); } px = [x, y]; } g.setLineDash([]); };
  wave(0, null, 3.4); if (S.ac.ra !== null) { g.globalAlpha = 0.95; wave(hk, '#ffffff', 1.7); g.globalAlpha = 1; }
  const xn = lerp(X0, X1, now), a = YY(tri(un)), b = YY(tri(un - hk)); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(xn, y1 - 6); g.lineTo(xn, y0 + 6); g.stroke();
  if (S.ac.ra !== null) { g.strokeStyle = RD; g.lineWidth = 4; g.beginPath(); g.moveTo(xn, a); g.lineTo(xn, b); g.stroke(); } for (const [y, c] of [[a, '#' + fCol(tri(un)).getHexString()], [b, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(xn, y, 4.4, 0, TAU); g.fill(); }
  F2(g, 11, 700); g.textAlign = 'left'; g.fillStyle = '#ffb347'; g.fillText('sent', X0, 152); g.fillStyle = '#fff'; g.fillText('echo', X0 + 38, 152); g.textAlign = 'right'; g.fillStyle = RD; F2(g, 13, 800); g.fillText(S.ac.ra === null ? 'no echo' : 'difference ' + beat(Math.max(0, S.ac.ra)).toFixed(1) + ' kHz', X1, 153);
}
// Profil: weiss Höhe über der Piste, bernstein Radiohöhe, darunter das Gelände
let PRF = {};
function prof() { const k = S.scn; return PRF[k] || (PRF[k] = profile(220, S.scn === 'lvl' ? 8.4 : 6, S.scn === 'lvl' ? 1000 : 0)); }
function drawProf() {
  const g = auxG, L = prof(), M = L[0][0], lvl = S.scn === 'lvl', top = lvl ? 1250 : 1150, X = d => 318 - d / M * 280, YY = v => 142 - (v + 150) / (top + 150) * 114; backdrop(g);
  g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#fff'; g.fillText('above runway', 10, 15); g.fillStyle = AM; g.fillText('radio height', 92, 15); g.textAlign = 'right'; g.fillStyle = LG; F2(g, 10, 600); for (const v of [0, 500, 1000]) { g.fillText(fmt(v), 33, YY(v) + 3.5); g.strokeStyle = '#22303f'; g.lineWidth = 1; g.beginPath(); g.moveTo(38, YY(v)); g.lineTo(318, YY(v)); g.stroke(); }
  g.fillStyle = '#41603a'; g.beginPath(); g.moveTo(X(M), 146); for (const q of L) g.lineTo(X(q[0]), YY(q[3])); g.lineTo(X(0), 146); g.fill();
  g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), YY(q[1]))); g.stroke(); g.strokeStyle = AM; g.beginPath(); L.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), YY(q[2] === null ? top : q[2]))); g.stroke();
  const a = S.ac; if (a.d >= 0 && a.d <= M && a.ra !== null) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(a.d), 24); g.lineTo(X(a.d), 146); g.stroke(); for (const [v, c] of [[a.ft - THR_FT, '#fff'], [a.ra, AM]]) if (v < top) { g.fillStyle = c; g.beginPath(); g.arc(X(a.d), YY(v), 4.2, 0, TAU); g.fill(); } }
  g.fillStyle = LG; g.textAlign = 'center'; F2(g, 10, 600); for (let n = 0; n * NMK <= M; n++) g.fillText(n ? n + ' NM' : 'THR', clamp(X(n * NMK), 50, 308), 161);
}
function drawUsers() {
  const g = auxG, L = usersAt(S.ac.ra); backdrop(g); g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = LG; g.fillText('Below', 12, 16); g.fillText('System', 62, 16);
  L.forEach((u, i) => { const y = 37 + i * 20.5; g.fillStyle = u.on ? '#1f3350' : '#121b26'; g.beginPath(); g.roundRect(6, y - 13, 318, 18.5, 4); g.fill(); F2(g, 11, 700); g.textAlign = 'right'; g.fillStyle = LG; g.fillText(fmt(u.h), 50, y); g.textAlign = 'left'; g.fillStyle = '#fff'; F2(g, 11, 600); g.fillText(u.n, 62, y); g.textAlign = 'right'; g.fillStyle = u.on ? '#7db4ff' : '#7c8b9d'; F2(g, 11, 800); g.fillText(u.t, 316, y); });
}
const auxOn = () => S.aux !== 'none' && !S.quiz;
let instK = '', lastI = 0;
function drawInst(now) {
  const f1 = $('#inst'), aux = $('#auxF'), a = auxOn(), show = S.inst && !S.quiz, k = show + '|' + a; if (k !== instK) { instK = k; f1.hidden = !show; aux.hidden = !a; }
  if (!show) return; drawIns(window.RA_STOP ? -1 : clamp((now - lastI) / 1000, 0, 0.2)); lastI = now; if (a) ({ sweep: drawSweep, prof: drawProf, users: drawUsers })[S.aux]();
}
