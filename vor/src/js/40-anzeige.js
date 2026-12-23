// Anzeigen oben links: Kursanzeige (CDI mit OBS und TO/FROM) und daneben die beiden 30-Hz-Töne mit ihrem Phasenunterschied. Darunter je
// nach Lektion der Blick in den Empfänger, das Spektrum, der Peilfehler durch das Echo oder die Frequenz des Doppler-VOR.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const [c, w, h] of [[insC, 330, 168], [auxC, 330, 168]]) { c.width = w * 2; c.height = h * 2; c.getContext('2d').scale(2, 2); }
let RX = null, ND = { d: 0 };
function receive(dt) {
  const a = S.ac; RX = receive0(env(), a, S.t, S.vot ? true : losOk(a)); if (S.obsAuto) S.obs = Math.round(RX.brg) % 360;
  RX.c = cdi(RX.brg, S.obs); const f = dt < 0 ? 1 : clamp(dt * 4, 0, 1); ND.d += ((RX.flag ? 0 : RX.c.dots) - ND.d) * f;
}
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
const wave = (g, x, w, y, h, f, c, lw, n) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= (n || 90); i++) { const u = i / (n || 90); g[i ? 'lineTo' : 'moveTo'](x + u * w, y - f(u) * h); } g.stroke(); };
function drawIns() {
  const g = insG, cx = 80, cy = 84, R = 72; backdrop(g); g.fillStyle = '#141d29'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  // Kursrose, gewählter Kurs oben
  g.save(); g.translate(cx, cy); g.textAlign = 'center'; g.strokeStyle = g.fillStyle = '#e8eef6';
  for (let a = 0; a < 360; a += 10) { const q = (a - S.obs) * DEG, l = a % 30 ? 4 : 7, s = Math.sin(q), c = -Math.cos(q); g.lineWidth = a % 30 ? 1 : 1.6; g.beginPath(); g.moveTo(s * R, c * R); g.lineTo(s * (R - l), c * (R - l)); g.stroke(); if (a % 30 === 0) { g.save(); g.rotate(q); F2(g, 10, 700); g.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a / 10, 0, -R + 17); g.restore(); } }
  g.fillStyle = '#ffc233'; g.beginPath(); g.moveTo(0, -R + 1); g.lineTo(-5, -R - 8); g.lineTo(5, -R - 8); g.fill();
  g.fillStyle = '#8fa0b5'; for (let k = -5; k <= 5; k++) if (k) { g.beginPath(); g.arc(k * 8.4, 0, 1.7, 0, TAU); g.fill(); } g.strokeStyle = '#8fa0b5'; g.lineWidth = 1.3; g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.stroke();
  const flag = !!RX.flag || !RX.c.to; if (!RX.flag) { g.strokeStyle = '#fff'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ND.d * 8.4, -40); g.lineTo(ND.d * 8.4, 40); g.stroke(); }
  if (flag) { g.fillStyle = '#e0263c'; g.beginPath(); g.roundRect(14, 14, 34, 16, 4); g.fill(); g.fillStyle = '#fff'; F2(g, 11, 800); g.fillText(RX.flag ? 'NAV' : 'OFF', 31, 26); }
  else { g.fillStyle = '#fff'; F2(g, 10, 800); g.fillText(RX.c.to > 0 ? 'TO' : 'FR', 31, 27); g.beginPath(); const y = RX.c.to > 0 ? -1 : 1; g.moveTo(31, 12 + (y < 0 ? 0 : 30) - 0); g.lineTo(25, 12 + (y < 0 ? 6 : 24)); g.lineTo(37, 12 + (y < 0 ? 6 : 24)); g.fill(); }
  g.restore(); g.textAlign = 'left'; g.fillStyle = '#ffc233'; F2(g, 9, 700); g.fillText('OBS', 7, 15); F2(g, 13, 800); g.fillText(r3(S.obs), 7, 29);
  // Die beiden Töne: eine Umdrehung = 1/30 s
  const X = 170, W = 148, d = S.type === 'dvor', on = RX.flag !== 'off' && RX.flag !== 'los', cu = (WT / TAU) % 1; g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#6ea8ff'; g.fillText('Reference · ' + (d ? 'AM' : 'FM'), X, 16); g.fillStyle = CVAR; g.fillText('Variable · ' + (d ? 'FM' : 'AM'), X, 72);
  const ps = d ? [RX.am, RX.fm] : [RX.fm, RX.am], ys = [39, 95]; [['#5b9bff', 0], [CVAR, 1]].forEach(([c, i]) => { g.strokeStyle = '#263342'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, ys[i]); g.lineTo(X + W, ys[i]); g.stroke(); wave(g, X, W, ys[i], on ? 16 : 0.4, u => Math.cos(u * TAU - ps[i] * DEG), c, 2.2); if (on) { g.fillStyle = c; g.beginPath(); g.arc(X + cu * W, ys[i] - 16 * Math.cos(cu * TAU - ps[i] * DEG), 3.6, 0, TAU); g.fill(); } });
  // Phasenunterschied als Pfeil von der Spitze des Bezugs zur Spitze des anderen Tons
  if (on) { const lag = w360(RX.am - RX.fm), a0 = ps[0] / 360, x0 = X + (d ? 0 : a0) * W, x1 = d ? X + W - lag / 360 * W : X + lag / 360 * W, b0 = d ? X + W : x0; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(b0, 23); g.lineTo(b0, 124); g.moveTo(x1, 79); g.lineTo(x1, 124); g.stroke(); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(b0, 121); g.lineTo(x1, 121); g.stroke(); const s = x1 > b0 ? 1 : -1; if (Math.abs(x1 - b0) > 7) { g.beginPath(); g.moveTo(x1, 121); g.lineTo(x1 - s * 6, 117); g.lineTo(x1 - s * 6, 125); g.fill(); }
    F2(g, 12.5, 800); g.textAlign = 'left'; g.fillText(`Phase ${r3(lag)}°`, X, 142); F2(g, 11, 600); g.fillStyle = '#a9b8ca'; g.fillText(RX.flag === 'cone' ? 'signal unusable' : `= radial ${r3(RX.brg)}`, X, 158); }
  else { F2(g, 12.5, 800); g.fillStyle = '#ff7a85'; g.textAlign = 'left'; g.fillText(RX.flag === 'los' ? 'No signal: terrain' : 'No signal: switched off', X, 142); }
}
const head = (g, a, b, c) => { g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(a, 12, 15); if (b) { g.textAlign = 'right'; g.fillStyle = c || '#a9b8ca'; g.fillText(b, 318, 15); } };
// Empfänger: Hüllkurve, Hilfsträger, daraus die beiden Töne (1/30 s; der Hilfsträger hat in Wirklichkeit 332 Schwingungen)
function drawScope() {
  const g = auxG, X = 12, W = 306, a = RX.am * DEG, f = RX.fm * DEG, d = S.type === 'dvor', on = RX.flag === 'off' || RX.flag === 'los' ? 0 : 1, cA = d ? '#5b9bff' : CVAR, cF = d ? CVAR : '#5b9bff', cu = (WT / TAU) % 1; backdrop(g); head(g, 'Received signal: strength');
  g.fillStyle = 'rgba(232,238,246,.22)'; g.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120, e = 1 + 0.3 * Math.cos(u * TAU - a); g[i ? 'lineTo' : 'moveTo'](X + u * W, 50 - (e * 1.6 - 0.6 + 0.3) * 13 * on); } for (let i = 120; i >= 0; i--) { const u = i / 120, e = 1 + 0.3 * Math.cos(u * TAU - a); g.lineTo(X + u * W, 50 - (e * 1.6 - 0.6 - 0.3) * 13 * on); } g.fill(); wave(g, X, W, 50, 13 * on, u => 1 + 0.48 * Math.cos(u * TAU - a), cA, 2);
  F2(g, 10.5, 700); g.textAlign = 'left'; g.fillStyle = cF; g.fillText('9,960 Hz tone: denser = higher frequency', X, 68); wave(g, X, W, 85, 11 * on, u => Math.sin(26 * u * TAU + 9 * Math.sin(u * TAU - f)), cF, 1.3, 700);
  g.fillStyle = cA; g.fillText('30 Hz from strength (AM)', X, 113); g.textAlign = 'right'; g.fillStyle = cF; g.fillText('30 Hz from frequency (FM)', X + W, 113);
  g.strokeStyle = '#263342'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, 141); g.lineTo(X + W, 141); g.stroke(); wave(g, X, W, 141, 18 * on, u => Math.cos(u * TAU - a), cA, 2.2); wave(g, X, W, 141, 18 * on, u => Math.cos(u * TAU - f), cF, 2.2);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + cu * W, 22); g.lineTo(X + cu * W, 162); g.stroke();
}
// Spektrum: Träger, 30 Hz, Kennung, Hilfsträger (Abstände nicht massstäblich)
function drawSpec() {
  const g = auxG, y0 = 132, c = 165, d = S.type === 'dvor'; backdrop(g); head(g, 'What is on the air', STN.f.toFixed(2) + ' MHz', '#fff'); g.strokeStyle = '#3a4a5e'; g.lineWidth = 1; g.beginPath(); g.moveTo(12, y0); g.lineTo(318, y0); g.stroke();
  const bar = (x, h, col, w) => { g.fillStyle = col; g.fillRect(x - (w || 3) / 2, y0 - h, w || 3, h); }, tx = (t, x, y, col) => { g.fillStyle = col; g.fillText(t, x, y); }; bar(c, 96, '#e8eef6', 4); const am = d ? '#5b9bff' : CVAR, fm = d ? CVAR : '#5b9bff';
  for (const s of [-1, 1]) { bar(c + s * 9, 40, am); bar(c + s * 52, 14, '#94a3b8'); for (let k = -7; k <= 7; k++) bar(c + s * 118 + k * 4.4, 10 + 16 * Math.abs(Math.cos(k * 1.3 + 0.5)) * (1 - Math.abs(k) / 11), fm, 2.6); }
  F2(g, 10, 700); g.textAlign = 'center'; tx('carrier', c + 34, 46, '#e8eef6'); tx('±30 Hz AM', c, 147, am); tx('ident 1,020', c - 58, 109, '#a9b8ca'); tx('±9,960 Hz', c + 118, 147, fm); tx('±9,960 Hz', c - 118, 147, fm); F2(g, 9.5, 600); tx(d ? 'variable' : 'reference', c + 118, 160, '#a9b8ca'); tx(d ? 'reference' : 'variable', c, 160, '#a9b8ca'); tx(d ? 'variable' : 'reference', c - 118, 160, '#a9b8ca');
}
// Peilfehler durch das Echo auf dem Kreis um die Station: mögliche Grösse für beide Bauarten
function drawErr() {
  const g = auxG, X = b => 34 + b / 360 * 284, o = S.ac, gm = echoGeo(S.obst, o); backdrop(g); head(g, 'Largest bearing error on this circle'); let M = 2; const L = []; const nm = hDist(o) / NMK;
  if (gm) for (let b = 0; b <= 360; b += 3) { const e = echoGeo(S.obst, onRadial(b, nm, o.ft)); L.push([b, echoMax('cvor', e), echoMax('dvor', e)]); } for (const l of L) M = Math.max(M, l[1]); M = Math.ceil(M * 1.1); const YY = v => 134 - v / M * 108;
  g.strokeStyle = '#2b394b'; g.lineWidth = 1; F2(g, 10, 600); g.textAlign = 'right'; g.fillStyle = '#a9b8ca'; for (const v of [0, M / 2, M]) { g.beginPath(); g.moveTo(34, YY(v)); g.lineTo(318, YY(v)); g.stroke(); g.fillText((v % 1 ? v.toFixed(1) : v) + '°', 30, YY(v) + 3.5); }
  if (!gm) { g.textAlign = 'center'; F2(g, 12, 700); g.fillText('No obstacle, no echo', 176, 84); return; }
  const cur = S.type === 'dvor' ? 2 : 1; for (const k of [1, 2]) { g.strokeStyle = k === 1 ? CVAR : '#42e283'; g.globalAlpha = k === cur ? 1 : 0.45; g.lineWidth = k === cur ? 2.4 : 1.6; g.beginPath(); L.forEach((l, i) => g[i ? 'lineTo' : 'moveTo'](X(l[0]), YY(l[k]))); g.stroke(); } g.globalAlpha = 1;
  g.setLineDash([3, 3]); g.strokeStyle = CBAD; g.beginPath(); g.moveTo(X(gm.thr), 26); g.lineTo(X(gm.thr), 134); g.stroke(); g.setLineDash([]); g.fillStyle = '#ff5fa2'; g.beginPath(); g.moveTo(X(RX.th), 134); g.lineTo(X(RX.th) - 5, 143); g.lineTo(X(RX.th) + 5, 143); g.fill();
  g.textAlign = 'center'; F2(g, 10, 600); g.fillStyle = '#a9b8ca'; for (const b of [0, 90, 180, 270, 360]) g.fillText(r3(b || 360), clamp(X(b), 42, 308), 153); F2(g, 10, 700); g.textAlign = 'left'; g.fillStyle = CVAR; g.fillText('conventional', 34, 165); g.fillStyle = '#42e283'; g.fillText('Doppler', 112, 165); g.fillStyle = CBAD; g.fillText('obstacle', 164, 165); g.fillStyle = '#ff5fa2'; g.fillText('aircraft', 220, 165);
}
// Empfangene Frequenz des Hilfsträgers über eine Umdrehung
function drawDop() {
  const g = auxG, X = 52, W = 266, dv = devFor(S.dia), YY = v => 84 - v / 900 * 58, th = RX.brg * DEG, cu = (WT / TAU) % 1, f = u => dv * Math.cos(u * TAU + th); backdrop(g); head(g, 'Frequency at the A321neo', '±' + fmt(dv) + ' Hz', Math.abs(dv - DEVI) < 25 ? '#42e283' : '#ff7a85');
  g.fillStyle = 'rgba(66,226,131,.12)'; g.fillRect(X, YY(480), W, YY(-480) - YY(480)); g.strokeStyle = '#2b394b'; g.lineWidth = 1; F2(g, 10, 600); g.textAlign = 'right'; g.fillStyle = '#a9b8ca'; for (const v of [480, 0, -480]) { g.beginPath(); g.moveTo(X, YY(v)); g.lineTo(X + W, YY(v)); g.stroke(); g.fillText(fmt(SUB + v), X - 5, YY(v) + 3.5); }
  wave(g, X, W, 84, 58 / 900, f, CVAR, 2.4); g.fillStyle = '#fff'; g.beginPath(); g.arc(X + cu * W, YY(f(cu)), 4.4, 0, TAU); g.fill(); g.textAlign = 'center'; F2(g, 10, 600); g.fillStyle = '#a9b8ca'; g.fillText('one revolution = 1/30 s', X + W / 2, 162);
}
const AUX = { scope: drawScope, spec: drawSpec, err: drawErr, dop: drawDop }, auxOn = () => S.aux !== 'none' && !S.quiz && !S.meas;
let instK = '';
function drawInst() {
  const f1 = $('#inst'), aux = $('#auxF'), a = auxOn(), show = S.inst && !S.quiz && !S.meas, k = show + '|' + a; if (k !== instK) { instK = k; f1.hidden = !show; aux.hidden = !a; }
  if (!show) return; drawIns(); if (a) AUX[S.aux]();
}
// Kennung hören: 1,020 Hz, sieben Wörter je Minute
let AC0 = null;
function playIdent() {
  try { AC0 = AC0 || new (window.AudioContext || window.webkitAudioContext)(); AC0.resume(); const o = AC0.createOscillator(), g = AC0.createGain(), u = 0.13; o.frequency.value = 1020; g.gain.value = 0; o.connect(g).connect(AC0.destination); let t = AC0.currentTime + 0.05; for (const [on, n] of identSeq(STN.id)) { if (on) { g.gain.setTargetAtTime(0.18, t, 0.004); g.gain.setTargetAtTime(0, t + n * u, 0.004); } t += n * u; } o.start(); o.stop(t + 0.2); } catch (e) {}
}
