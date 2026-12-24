// Anzeigen oben links: links der Peiler im Turm (Lampenkranz, Zahl, Klasse), rechts der Kurskreisel der Cessna mit der letzten
// Peilung als Marke. Darunter je nach Lektion die Abfrage des Antennenkreises, der Adcock, der Verlauf der QDM oder der Echofehler.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const [c, w, h] of [[insC, 330, 168], [auxC, 330, 168]]) { c.width = w * 2; c.height = h * 2; c.getContext('2d').scale(2, 2); }
let RX = null, HELD = null;                                  // HELD: letzte Durchsage { q, t, no }
const TIV = () => (S.scn === 'vdf' || S.scn === 'qgh' ? 10 : 20);
// Taste gedrückt? In Flügen in den ersten 40 % jedes Abstands, sonst nach Knopf
const txOn = () => (S.scn === 'game' ? S.gm.tx > 0 : isFlight() && S.scn !== 'low' && S.scn !== 'over' ? (S.t % TIV()) < TIV() * 0.4 : S.tx);
function receive() {
  const a = S.ac; RX = receive0({ ant: S.ant, obst: S.obst, oth: S.oth ? OTHA() : null }, a, WT * 1.4, losOk(a), txOn());
  if (S.scn === 'game') { const l = S.gm.R[S.gm.R.length - 1]; HELD = l ? { q: l.q - VAR, no: l.no, c: l.cls } : null; return; }
  const F = flNow(); if (F) { let r = F.R[0]; for (const x of F.R) if (x.t <= S.t) r = x; else break; HELD = { q: r.q - VAR, no: r.no }; } else HELD = RX.flag === 'idle' && HELD ? HELD : RX.flag ? { no: true, q: 0 } : { q: RX.c.qdm, no: false };
}
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
const wave = (g, x, w, y, h, f, c, lw, n) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= (n || 90); i++) { const u = i / (n || 90); g[i ? 'lineTo' : 'moveTo'](x + u * w, y - f(u) * h); } g.stroke(); };
const head = (g, a, b, c) => { g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(a, 12, 15); if (b) { g.textAlign = 'right'; g.fillStyle = c || '#a9b8ca'; g.fillText(b, 318, 15); } };
const UP = { qdm: 'QDM', qdr: 'QDR', qte: 'QTE', quj: 'QUJ' };
// Was der Peiler gerade zeigt: { v: Zahl, live, no }
function shown() { const fl = !!flNow(); if (RX.flag === 'los') return { no: 'no signal' }; if (fl) return HELD && HELD.no ? { no: 'no bearing' } : HELD ? { v: S.q === 'qdm' ? HELD.q : HELD.q + { qdr: 180, qte: 180 + VAR, quj: VAR }[S.q], live: RX.flag !== 'idle' } : { no: 'silent' }; if (RX.flag === 'cone') return { no: 'no bearing' }; if (RX.flag === 'idle') return { no: 'silent' }; return { v: RX.c[S.q], live: true }; }
function drawIns() {
  const g = insG, cx = 82, cy = 84, R = 66, s = shown(); backdrop(g); g.textAlign = 'center';
  // Peiler: 72 Lampen im Kreis, Nord oben
  for (let i = 0; i < 72; i++) { const a = i * 5 * DEG, on = s.v !== undefined && Math.abs(w180(i * 5 - s.v)) < 2.51, l = i % 6 === 0; g.fillStyle = on ? (s.live ? '#ffc233' : '#8a6d24') : l ? '#4d6078' : '#263342'; g.beginPath(); g.arc(cx + Math.sin(a) * R, cy - Math.cos(a) * R, on ? 5 : l ? 2.6 : 1.7, 0, TAU); g.fill(); }
  F2(g, 10, 700); g.fillStyle = '#a9b8ca'; for (const [a, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) g.fillText(t, cx + Math.sin(a * DEG) * 52, cy - Math.cos(a * DEG) * 52 + 3.5);
  g.fillStyle = '#8fd0ff'; F2(g, 13, 800); g.fillText(UP[S.q], cx, cy - 20); if (s.v !== undefined) { F2(g, 32, 800); g.fillStyle = s.live ? '#ffc233' : '#b89642'; g.fillText(r3(s.v), cx, cy + 13); F2(g, 11, 700); g.fillStyle = '#dfe8f3'; g.fillText('Class ' + (S.cls || (S.scn === 'game' && HELD && HELD.c) || RX.cls), cx, cy + 31); } else { F2(g, 12.5, 800); g.fillStyle = '#ff9aa4'; g.fillText(s.no, cx, cy + 8); }
  g.textAlign = 'left'; F2(g, 9.5, 700); g.fillStyle = '#a9b8ca'; g.fillText('TOWER', 7, 14); g.fillStyle = RX.flag === 'idle' ? '#33404f' : RX.flag === 'los' ? '#ff4d6d' : '#22c55e'; g.beginPath(); g.arc(11, 157, 4, 0, TAU); g.fill(); g.fillStyle = '#a9b8ca'; g.fillText('RX', 19, 160.5);
  // Kurskreisel: aktueller Steuerkurs oben, Marke auf dem letzten QDM
  const X = 248, h = w360(S.ac.h - VAR); g.strokeStyle = '#1d2836'; g.lineWidth = 1; g.beginPath(); g.moveTo(166, 10); g.lineTo(166, 158); g.stroke(); g.fillStyle = '#141d29'; g.beginPath(); g.arc(X, 88, 62, 0, TAU); g.fill(); g.save(); g.translate(X, 88); g.textAlign = 'center'; g.strokeStyle = g.fillStyle = '#e8eef6';
  for (let a = 0; a < 360; a += 10) { const q = (a - h) * DEG, l = a % 30 ? 4 : 7, sn = Math.sin(q), c = -Math.cos(q); g.lineWidth = a % 30 ? 1 : 1.5; g.beginPath(); g.moveTo(sn * 61, c * 61); g.lineTo(sn * (61 - l), c * (61 - l)); g.stroke(); if (a % 30 === 0) { g.save(); g.rotate(q); F2(g, 9.5, 700); g.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a / 10, 0, -45); g.restore(); } }
  if (HELD && !HELD.no) { g.save(); g.rotate((HELD.q - h) * DEG); g.fillStyle = '#ffc233'; g.beginPath(); g.moveTo(0, -60); g.lineTo(-7, -70); g.lineTo(7, -70); g.fill(); g.restore(); }
  g.fillStyle = '#e8eef6'; g.beginPath(); g.moveTo(0, -26); g.lineTo(3.5, -9); g.lineTo(26, -5); g.lineTo(26, 0); g.lineTo(3, 1); g.lineTo(2, 15); g.lineTo(9, 18); g.lineTo(9, 21); g.lineTo(-9, 21); g.lineTo(-9, 18); g.lineTo(-2, 15); g.lineTo(-3, 1); g.lineTo(-26, 0); g.lineTo(-26, -5); g.lineTo(-3.5, -9); g.fill(); g.restore();
  g.textAlign = 'left'; F2(g, 9.5, 700); g.fillStyle = '#a9b8ca'; g.fillText('PILOT', 172, 14); g.textAlign = 'right'; F2(g, 12.5, 800); g.fillStyle = '#fff'; g.fillText('HDG ' + r3(h), 323, 15);
}
// Doppler: Frequenz, die die umlaufende Abfrage hört, über die Stellung im Kreis
function drawRing() {
  const g = auxG, X = 20, W = 290, y = 84, on = RX.flag === '' && S.ant === 'ring', st = RX.d.step, k = Math.floor(((WT / TAU) % 1) * NRING) % NRING, U = b => X + w360(b) / 360 * W; backdrop(g); head(g, 'Frequency heard, antenna by antenna'); g.strokeStyle = '#33475d'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, y); g.lineTo(X + W, y); g.stroke();
  F2(g, 9.5, 600); g.textAlign = 'left'; g.fillStyle = CWNT; g.fillText('higher', X, 31); g.fillStyle = CVAR; g.fillText('lower', X, 139); g.textAlign = 'center'; g.fillStyle = '#a9b8ca'; for (const [b, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W'], [360, 'N']]) g.fillText(t, X + b / 360 * W, 154); if (!on || !st) { F2(g, 12, 700); g.fillText(S.ant === 'ring' ? 'No signal' : 'Doppler antenna only', X + W / 2, 76); return; }
  st.forEach((s, i) => { const x = X + (i + 0.5) / NRING * W, h = s / 1.9 * 48; g.fillStyle = s > 0 ? CWNT : CVAR; g.globalAlpha = i === k ? 1 : 0.55; g.fillRect(x - 6, y - Math.max(0, h), 12, Math.abs(h) || 1); g.globalAlpha = 1; if (i === k) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.strokeRect(x - 7, y - Math.max(0, h) - 1, 14, Math.abs(h) + 2); } });
  const x = U(RX.d.b); g.strokeStyle = CBRG; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 24); g.lineTo(x, 142); g.stroke(); F2(g, 11, 800); g.fillStyle = CBRG; g.textAlign = x > 230 ? 'right' : 'left'; g.fillText('QTE ' + r3(RX.d.b), x + (x > 230 ? -5 : 5), 34);
}
// Adcock: beide Paare als Ausschlag, Strich auf dem Schirm, mit und ohne Hilfsantenne
function drawAdc() {
  const g = auxG, on = RX.flag === '' && S.ant === 'adc', d = RX.d, cx = 86, cy = 88, R = 60; backdrop(g); head(g, 'Two pairs, one line'); g.strokeStyle = '#2d6b4f'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke(); F2(g, 9.5, 700); g.fillStyle = '#7fb99e'; g.textAlign = 'center'; g.fillText('N', cx, cy - R + 11); if (!on) { g.fillText(S.ant === 'adc' ? 'No signal' : 'Adcock only', cx, cy + 30); return; }
  const m = Math.hypot(d.vn, d.ve) || 1, vx = d.ve / m, vy = d.vn / m; g.strokeStyle = '#6dffb0'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + vx * R * 0.9, cy - vy * R * 0.9); g.lineTo(S.sense ? cx : cx - vx * R * 0.9, S.sense ? cy : cy + vy * R * 0.9); g.stroke();
  const bar = (x, v, c, t) => { g.fillStyle = '#1b2736'; g.fillRect(x, 38, 26, 90); g.fillStyle = c; const h = v / 0.7 * 44; g.fillRect(x, 83 - Math.max(0, h), 26, Math.max(1, Math.abs(h))); g.strokeStyle = '#4d6078'; g.beginPath(); g.moveTo(x - 3, 83); g.lineTo(x + 29, 83); g.stroke(); F2(g, 10, 700); g.fillStyle = '#dfe8f3'; g.textAlign = 'center'; g.fillText(t, x + 13, 142); }; bar(190, d.vn, CWNT, 'N − S'); bar(250, d.ve, CVAR, 'E − W');
  F2(g, 11, 800); g.fillStyle = S.sense ? '#6dffb0' : '#ff9aa4'; g.textAlign = 'center'; g.fillText(S.sense ? 'QTE ' + r3(d.b) : r3(d.b) + ' or ' + r3(d.b + 180) + '?', 234, 160);
}
// Verlauf der gemeldeten QDM
function drawHist() {
  const g = auxG, F = flNow(); backdrop(g); head(g, 'Reported QDM, call by call', F && F.want !== null && S.scn !== 'home' ? 'wanted ' + r3(F.want - VAR) : '', CWNT); if (!F) return; if (!F.R.length) { g.textAlign = 'center'; F2(g, 12, 700); g.fillStyle = '#a9b8ca'; g.fillText('No bearing yet', 176, 88); return; } const X = 40, W = 276, T1 = F.end || 600, L = F.R.filter(r => r.t <= S.t && !r.no && (F.past == null || r.t < F.past)), b0 = (F.want !== null && F.want !== undefined ? F.want : F.R.length ? F.R[0].q : 0) - VAR; let M = 12; for (const r of L) M = Math.max(M, Math.min(95, Math.abs(w180(r.q - VAR - b0)) + 3)); const YY = v => 88 - v / M * 58, XX = t => X + t / (F.past || T1) * W;
  g.lineWidth = 1; F2(g, 10, 600); for (const v of [-1, 0, 1]) { const q = Math.round(v * M * 0.8); g.strokeStyle = v ? '#22303f' : CWNT; g.beginPath(); g.moveTo(X, YY(q)); g.lineTo(X + W, YY(q)); g.stroke(); g.fillStyle = '#a9b8ca'; g.textAlign = 'right'; g.fillText(r3(b0 + q), X - 5, YY(q) + 3.5); }
  g.strokeStyle = '#ffc233'; g.lineWidth = 2; g.beginPath(); L.forEach((r, i) => g[i ? 'lineTo' : 'moveTo'](XX(r.t), YY(clamp(w180(r.q - VAR - b0), -M, M)))); g.stroke(); g.fillStyle = '#ffc233'; for (const r of L) { g.beginPath(); g.arc(XX(r.t), YY(clamp(w180(r.q - VAR - b0), -M, M)), 3, 0, TAU); g.fill(); } g.fillStyle = '#a9b8ca'; g.textAlign = 'left'; F2(g, 9.5, 600); g.fillText('larger: you are left', X + 4, 30); g.fillText('smaller: you are right', X + 4, 160);
}
// Grösster Echofehler auf dem Kreis um die Station, für beide Bauarten
const ERC = {};
function drawErr() {
  const g = auxG, X = b => 34 + b / 360 * 284, nm = hDist(S.ac) / NMK, key = S.obst + nm.toFixed(1) + S.ac.ft + S.pbank; backdrop(g); head(g, 'Largest bearing error on this circle'); if (S.obst === 'none') { g.textAlign = 'center'; F2(g, 12, 700); g.fillText('No obstacle, no echo', 176, 84); return; }
  const L = ERC[key] || (ERC[key] = [...Array(73)].map((_, i) => { const p = onRadial(i * 5 - VAR, nm, S.ac.ft), e = echoGeo(S.obst, p); return ['adc', 'ring'].map(a => echoMax(a, e, i * 5, pol(S.pbank))); })), M = Math.ceil(Math.max(...L.map(l => l[0])) * 1.1), YY = v => 134 - v / M * 108;
  g.strokeStyle = '#2b394b'; g.lineWidth = 1; F2(g, 10, 600); g.textAlign = 'right'; g.fillStyle = '#a9b8ca'; for (const v of [0, M / 2, M]) { g.beginPath(); g.moveTo(34, YY(v)); g.lineTo(318, YY(v)); g.stroke(); g.fillText((v % 1 ? v.toFixed(1) : v) + '°', 30, YY(v) + 3.5); }
  [CVAR, '#42e283'].forEach((c, k) => { const cur = (S.ant === 'adc' ? 0 : 1) === k; g.strokeStyle = c; g.globalAlpha = cur ? 1 : 0.5; g.lineWidth = cur ? 2.6 : 1.6; g.beginPath(); L.forEach((l, i) => g[i ? 'lineTo' : 'moveTo'](X(i * 5), YY(l[k]))); g.stroke(); }); g.globalAlpha = 1; g.fillStyle = CBRG; g.beginPath(); g.moveTo(X(RX.th), 134); g.lineTo(X(RX.th) - 5, 143); g.lineTo(X(RX.th) + 5, 143); g.fill();
  g.textAlign = 'center'; F2(g, 10, 600); g.fillStyle = '#a9b8ca'; for (const b of [0, 90, 180, 270, 360]) g.fillText(r3(b || 360), clamp(X(b), 42, 308), 153); F2(g, 10, 700); g.textAlign = 'left'; g.fillStyle = CVAR; g.fillText('Adcock', 34, 165); g.fillStyle = '#42e283'; g.fillText('Doppler', 90, 165); g.fillStyle = CBRG; g.fillText('aircraft', 150, 165);
}
const AUX = { ring: drawRing, adc: drawAdc, hist: drawHist, err: drawErr }, auxOn = () => S.aux !== 'none' && !S.quiz;
let instK = '';
function drawInst() {
  const f1 = $('#inst'), aux = $('#auxF'), a = auxOn(), show = S.inst && !S.quiz, k = show + '|' + a; if (k !== instK) { instK = k; f1.hidden = !show; aux.hidden = !a; }
  if (!show) return; drawIns(); if (a) AUX[S.aux]();
}
// Funkspruch anhören: Pilot und Lotse mit zwei Stimmlagen
const syn = window.speechSynthesis; function hush() { try { syn && syn.cancel(); } catch (e) {} }
const spell = s => s.replace(/Q([A-Z])([A-Z])/g, 'Q $1 $2').replace(/G-ABCD/g, 'Golf Alpha Bravo Charlie Delta').replace(/\d+/g, d => d.split('').join(' '));
function hear() { if (!syn) return; hush(); const q = shown(), n = q.v === undefined ? 'no bearing' : UP[S.q] + ' ' + r3(q.v) + ', class ' + ({ A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta' }[S.cls || RX.cls]); [['Waldau Tower, G-ABCD, request ' + UP[S.q], 1.25], ['G-ABCD, ' + n, 0.8], [n + ', G-ABCD', 1.25]].forEach(([t, p]) => { const u = new SpeechSynthesisUtterance(spell(t)); u.lang = 'en-GB'; u.pitch = p; u.rate = 1.05; syn.speak(u); }); }
