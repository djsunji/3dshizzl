// Anzeigen oben links: ADF-Nadel auf der Kompassrose und daneben das Signal, während sich der Rahmen dreht (das Minimum ist die Peilung). Am
// Prüfrahmen: Richtdiagramm und Kurve. Zweite Anzeige je nach Lektion: Rumpffehler, Querlage, Tag und Nacht nach Entfernung, Küste, Kennung.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const c of [insC, auxC]) { c.width = 660; c.height = 336; c.getContext('2d').scale(2, 2); }
let RX = null, ND = { a: 0 };
function receive(dt) {
  const a = S.ac; RX = receive0(env(), a, S.t); if (RX.off) return;                       // ohne Signal bleibt die Nadel stehen
  const f = dt < 0 ? 1 : 1 - Math.exp(-dt * (isFlight() ? Math.max(1, S.rate / 2) : 1) * 1.8); ND.a = w360(ND.a + w180(RX.rb - ND.a) * f);
}
// Auf dem Handy ist die Anzeige nur halb so breit: grössere Schrift, kürzere Wörter (SM)
let SM = false;
const F2 = (g, px, w) => { g.font = `${w || 600} ${px * (SM ? 1.42 : 1)}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
const curve = (g, x, w, y, h, f, c, lw, n) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= (n || 120); i++) { const u = i / (n || 120); g[i ? 'lineTo' : 'moveTo'](x + u * w, y - f(u) * h); } g.stroke(); };
const head = (g, a, b, c) => { g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(a, 12, 15); if (b) { g.textAlign = 'right'; g.fillStyle = c || '#a9b8ca'; g.fillText(b, 318, 15); } };
const nullTxt = b => (b < 0.06 ? ['sharp', '#42e283'] : b < 0.22 ? ['blurred', '#ffc233'] : ['very blurred', '#ff7a85']);
function drawIns() {
  if (S.view === 'loop') return drawLoopIns(); const g = insG, cx = 80, cy = 84, R = 72; backdrop(g); g.fillStyle = '#141d29'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); const hdg = magB(S.ac.trk);
  g.save(); g.translate(cx, cy); g.textAlign = 'center'; g.strokeStyle = g.fillStyle = '#e8eef6';
  for (let a = 0; a < 360; a += 10) { const q = (a - hdg) * DEG, l = a % 30 ? 4 : 7, s = Math.sin(q), c = -Math.cos(q); g.lineWidth = a % 30 ? 1 : 1.6; g.beginPath(); g.moveTo(s * R, c * R); g.lineTo(s * (R - l), c * (R - l)); g.stroke(); if (a % 30 === 0) { g.save(); g.rotate(q); F2(g, 10, 700); g.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || a / 10, 0, -R + 17); g.restore(); } }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -R + 1); g.lineTo(-5, -R - 8); g.lineTo(5, -R - 8); g.fill();
  g.strokeStyle = 'rgba(232,238,246,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -13); g.lineTo(0, 13); g.moveTo(-12, 0); g.lineTo(12, 0); g.moveTo(-5, 11); g.lineTo(5, 11); g.stroke();
  g.rotate(ND.a * DEG); g.strokeStyle = g.fillStyle = CNDL; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 50); g.lineTo(0, 18); g.moveTo(0, -18); g.lineTo(0, -42); g.stroke(); g.beginPath(); g.moveTo(0, -54); g.lineTo(-7, -40); g.lineTo(7, -40); g.fill(); g.restore();
  g.textAlign = 'left'; g.fillStyle = CNDL; F2(g, 9, 700); g.fillText('ADF', 6, SM ? 14 : 15); F2(g, 10, 800); g.fillText(isReg() ? 'PIN' : 'WLD', 6, SM ? 163 : 27);
  // Rahmensignal über eine ganze Drehung
  const X = 176, W = 142, y0 = 112, H = 70, r = RX, off = r.off, n = clamp(off ? 0.05 : 1, 0, 1); g.fillStyle = '#a9b8ca'; F2(g, 10.5, 700); g.fillText(SM ? 'Loop signal' : 'Signal as the loop turns', X, 15); g.strokeStyle = '#263342'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, y0); g.lineTo(X + W, y0); g.stroke();
  const wob = b => (off ? 0.35 + 0.3 * Math.sin(b * 0.7 + S.t * 9) * Math.sin(b * 0.31 - S.t * 5) : loopTrace(r, b + 90)); g.save(); g.beginPath(); g.rect(X, 20, W, 95); g.clip(); curve(g, X, W, y0, H * (off ? 0.18 : 1), u => wob(u * 360), '#5b9bff', 2.2, 160); g.restore();
  g.textAlign = 'center'; F2(g, 9.5, 600); g.fillStyle = '#8fa0b5'; for (const b of SM ? [0, 90, 180, 270] : [0, 90, 180, 270, 360]) g.fillText(b === 0 ? '0°' : b === 360 ? '360' : b, clamp(X + b / 360 * W, X + 6, X + W - 9), y0 + 13);
  const xb = b => X + w360(b) / 360 * W; if (!off && !inQuiz()) { g.setLineDash([3, 3]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xb(r.trb), 26); g.lineTo(xb(r.trb), y0); g.stroke(); g.setLineDash([]); }
  g.fillStyle = CNDL; g.beginPath(); g.moveTo(xb(ND.a), y0 - 2); g.lineTo(xb(ND.a) - 5, y0 - 12); g.lineTo(xb(ND.a) + 5, y0 - 12); g.fill(); g.strokeStyle = CNDL; g.lineWidth = 1.6; g.beginPath(); g.moveTo(xb(ND.a), y0 - 12); g.lineTo(xb(ND.a), 30); g.stroke();
  g.textAlign = 'left'; F2(g, 12, 800); if (off) { g.fillStyle = '#ff7a85'; g.fillText(SM ? 'Only noise' : 'Only noise, no ident', X, 143); F2(g, 11, 600); g.fillStyle = '#a9b8ca'; g.fillText(SM ? 'no ident' : 'needle just stops', X, 159); } else { const [t, c] = nullTxt(r.blur); g.fillStyle = '#fff'; g.fillText('Null: ', X, 143); const w0 = g.measureText('Null: ').width; g.fillStyle = c; g.fillText(t, X + w0, 143); F2(g, 11, 600); g.fillStyle = '#a9b8ca'; g.fillText(inQuiz() ? '' : `${SM ? 'RB' : 'relative bearing'} ${r3(ND.a)}°`, X, 159); }
}
// Prüfrahmen: links von oben gesehen (Richtdiagramm und Rahmen), rechts die Kurve über den Winkel
function drawLoopIns() {
  const g = insG, cx = 84, cy = 88, R = 58, sn = S.sense, v = sn ? cardV(S.lt) : Math.abs(loopV(S.lt)); backdrop(g); g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(SM ? 'From above' : 'Seen from above', 10, 15); g.save(); g.translate(cx, cy);
  g.strokeStyle = '#ffffff'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(76, 0); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; F2(g, 9, 700); g.textAlign = 'right'; g.fillText('to NDB', 78, -6);
  g.save(); g.rotate(S.lt * DEG); if (sn) { g.fillStyle = 'rgba(255,95,162,.25)'; g.strokeStyle = CNDL; g.lineWidth = 2; g.beginPath(); for (let a = 0; a <= 360; a += 4) { const r = cardV(a) * R; g[a ? 'lineTo' : 'moveTo'](Math.cos(a * DEG) * r, Math.sin(a * DEG) * r); } g.fill(); g.stroke(); } else for (const [s, c] of [[1, '#5b9bff'], [-1, CAMB]]) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(s * R / 2, 0, R / 2, 0, TAU); g.globalAlpha = 0.22; g.fillStyle = c; g.fill(); g.globalAlpha = 1; g.stroke(); }
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(v * R, 0, 4, 0, TAU); g.fill(); g.restore();
  const X = 180, W = 138, y0 = 112, H = 70; g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText(sn ? 'Loop + sense' : 'Loop signal', X, 15); g.strokeStyle = '#263342'; g.lineWidth = 1; g.beginPath(); g.moveTo(X, y0); g.lineTo(X + W, y0); g.stroke(); curve(g, X, W, y0, H, u => (sn ? cardV(u * 360) : Math.abs(loopV(u * 360))), sn ? CNDL : '#5b9bff', 2.4, 180); const x = X + w360(S.lt) / 360 * W; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y0 - v * H, 4.5, 0, TAU); g.fill(); g.textAlign = 'center'; F2(g, 9.5, 600); g.fillStyle = '#8fa0b5'; for (const b of [0, 90, 180, 270]) g.fillText(b + '°', clamp(X + b / 360 * W, X + 6, X + W), y0 + 13);
  g.textAlign = 'left'; F2(g, 12.5, 800); g.fillStyle = v < 0.05 ? '#42e283' : '#fff'; g.fillText(v < 0.05 ? 'Null' : `Signal ${Math.round(v * 100)} %`, X, 143); F2(g, 11, 600); g.fillStyle = '#a9b8ca'; g.fillText(`turned by ${Math.round(w360(S.lt))}°`, X, 159);
}
const axes = (g, X, W, y0, y1, xs, ys) => { g.strokeStyle = '#2b394b'; g.lineWidth = 1; F2(g, 9.5, 600); g.fillStyle = '#a9b8ca'; g.textAlign = 'right'; for (const [v, t] of ys) { const y = y0 + (y1 - y0) * v; g.beginPath(); g.moveTo(X, y); g.lineTo(X + W, y); g.stroke(); g.fillText(t, X - 4, y + 3.5); } g.textAlign = 'center'; for (const [v, t] of xs) g.fillText(t, clamp(X + W * v, X + 5, X + W - 8), y0 + 12); };
const dot = (g, x, y) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.fill(); };
// Rumpffehler oder Querlage über der relativen Peilung
function drawAng(title, f, M, list, cur) {
  const g = auxG, X = 34, W = 284, yy = v => 80 - v / M * 54; backdrop(g); head(g, title); axes(g, X, W, 134, 26, (SM ? [0, 90, 180, 270, 360] : [0, 45, 90, 135, 180, 225, 270, 315, 360]).map(b => [b / 360, b + (b ? '' : '°')]), [[0, '−' + M + '°'], [0.5, '0'], [1, '+' + M + '°']]);
  for (const [p, c, lw, a] of list) { g.globalAlpha = a; curve(g, X, W, 80, 54 / M, u => clamp(f(u * 360, p), -M, M), c, lw); } g.globalAlpha = 1; const b = RX.trb; dot(g, X + b / 360 * W, yy(clamp(f(b, cur), -M, M))); g.textAlign = 'center'; F2(g, 9.5, 600); g.fillStyle = '#8fa0b5'; g.fillText('station: degrees to the right of the nose', X + W / 2, 162);
}
const drawQe = () => drawAng('Error from the airframe', qeErr, 15, [[QE0, CAMB, S.qe > 5 ? 2.6 : 1.4, S.qe > 5 ? 1 : 0.4], [QE1, '#42e283', S.qe > 5 ? 1.4 : 2.6, S.qe > 5 ? 0.4 : 1]], S.qe), drawBank = () => { const k = Math.abs(S.ac.bank); drawAng(`Error in ${Math.round(k)}° bank`, bankErr, 20, [[k, CAMB, 2.6, 1]], k); };
// Bodenwelle und Raumwelle nach Entfernung (logarithmisch)
function drawDist() {
  const g = auxG, X = 52, W = 266, y0 = 134, y1 = 26, land = isLand(S.ac.x, S.ac.z), gF = land ? gLand : gSea, D = 150, lv = v => clamp((Math.log10(v) + 4.4) / 3.4, 0, 1), YY = v => y0 + (y1 - y0) * lv(v); backdrop(g); head(g, 'Strength over distance, ' + (land ? 'land' : 'sea')); axes(g, X, W, y0, y1, [0, 30, 60, 90, 120, 150].map(d => [d / D, d + (d === 150 ? ' NM' : '')]), [[0, 'weak'], [1, 'strong']].map(([v, t]) => [v, t]));
  const ln = (f, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); for (let i = 3; i <= 100; i++) { const nm = i / 100 * D; g[i > 3 ? 'lineTo' : 'moveTo'](X + nm / D * W, YY(f(nm * NMK))); } g.stroke(); g.setLineDash([]); }; ln(gF, '#5b9bff', 2.6); ln(d => skyAmp(d, 'night'), CSKY, S.tod === 'day' ? 1.4 : 2.6, S.tod === 'day' ? [3, 3] : null); if (S.tod === 'day') ln(d => skyAmp(d, 'day'), CAMB, 2.4);
  const nm = RX.d / NMK; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X + nm / D * W, y0); g.lineTo(X + nm / D * W, y1); g.stroke(); g.setLineDash([]); if (nm <= D) dot(g, X + nm / D * W, YY(gF(RX.d)));
  g.textAlign = 'left'; F2(g, 10, 700); g.fillStyle = '#6ea8ff'; g.fillText('surface', 52, 162); g.fillStyle = S.tod === 'day' ? CAMB : '#c084fc'; g.fillText(S.tod === 'day' ? 'sky, day' : 'sky wave', 142, 162); if (S.tod === 'day') { g.fillStyle = '#c084fc'; g.fillText('sky, night', 236, 162); }
}
// Küstenfehler nach dem Winkel, unter dem die Welle die Küste kreuzt
function drawCst() {
  const g = auxG, X = 34, W = 284, M = 12, e = (a, ft) => { const i = 90 - a, s = nAt(ft) * Math.sin(i * DEG); return s >= 1 ? M : Math.min(M, Math.asin(s) / DEG - i); }; backdrop(g); head(g, 'How much the wave bends at the coast'); axes(g, X, W, 134, 26, [0, 30, 60, 90].map(a => [a / 90, a + '°']), [[0, '0'], [0.5, '6°'], [1, '12°']]); g.fillStyle = 'rgba(255,122,133,.14)'; g.fillRect(X, 26, W / 3, 108);
  g.save(); g.beginPath(); g.rect(X, 26, W, 110); g.clip(); curve(g, X, W, 134, 108 / M, u => e(u * 90, 0), '#42576f', 1.6, 200); curve(g, X, W, 134, 108 / M, u => e(u * 90, S.rft), '#5b9bff', 2.6, 200); g.restore(); const c = RX.co; if (c) dot(g, X + c.ang / 90 * W, 134 - e(c.ang, S.rft) / M * 108); g.textAlign = 'center'; F2(g, 9.5, 600); g.fillStyle = '#8fa0b5'; g.fillText('angle between wave and coastline', X + W / 2, 162);
}
// Kennung: Träger und Ton über die Zeit, A1A und A2A
function drawKey() {
  const g = auxG, X = 12, W = 306, id = isReg() ? 'PIN' : 'WLD', Q = identSeq(id), tot = Q.reduce((s, q) => s + q[1], 0) + 4, a1 = S.em === 'a1a', cu = (WT * 0.16) % 1; backdrop(g); head(g, 'Ident ' + id + ' on the air', a1 ? 'N0N A1A' : 'N0N A2A', '#fff');
  const on = []; let p = 0; for (const [k, n] of Q) { if (k) on.push([p, p + n]); p += n; } const at = u => on.some(([a, b]) => u * tot >= a && u * tot < b); const env2 = u => (a1 ? (at(u) ? 0 : 1) : 1), tone = u => (at(u) ? 1 : 0); g.textAlign = 'left'; F2(g, 10, 700); g.fillStyle = '#6ea8ff'; g.fillText('Carrier', X, 36); g.fillStyle = 'rgba(91,155,255,.75)'; for (let i = 0; i < W; i++) { const u = i / W, m = env2(u), h = 15 * m * (a1 ? 1 : tone(u) ? 0.62 + 0.38 * Math.sin(i * 1.6) : 0.8); g.fillRect(X + i, 58 - h, 1, 2 * h + (m ? 0 : 0.5)); }
  g.fillStyle = CAMB; g.fillText(a1 ? 'What you hear with BFO' : 'What you hear without BFO', X, 96); for (const [a, b] of on) { if (!a1) g.fillRect(X + a / tot * W, 106, (b - a) / tot * W, 13); } if (a1) { let q = 0; for (const [a, b] of on) { g.fillRect(X + q / tot * W, 106, (a - q) / tot * W, 13); q = b; } g.fillRect(X + q / tot * W, 106, (tot - q) / tot * W, 13); }
  g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X + cu * W, 40); g.lineTo(X + cu * W, 124); g.stroke(); F2(g, 10.5, 600); g.fillStyle = '#a9b8ca'; g.fillText(a1 ? SM ? 'Carrier interrupted, needle wanders' : 'Carrier is interrupted: needle may wander' : 'Carrier stays on: needle keeps steady', X, 145); g.fillText(a1 ? SM ? 'BFO on also for the ident' : 'BFO on for tuning, ident and monitoring' : 'Tone rides on the carrier', X, 160);
}
const AUX = { qe: drawQe, bank: drawBank, dist: drawDist, cst: drawCst, key: drawKey }, auxOn = () => S.aux !== 'none' && !S.quiz && !S.find;
let instK = '';
function drawInst() {
  const f1 = $('#inst'), aux = $('#auxF'), a = auxOn(), show = S.inst && !S.quiz && !(S.find && !S.find.done), k = show + '|' + a; if (k !== instK) { instK = k; f1.hidden = !show; aux.hidden = !a; }
  if (!show) return; SM = insC.clientWidth < 200; drawIns(); if (a) AUX[S.aux]();
}
/* ---------- Ton ---------- */
let AC0 = null; const audio = () => { AC0 = AC0 || new (window.AudioContext || window.webkitAudioContext)(); AC0.resume(); return AC0; };
// Kennung hören: 1,020 Hz, rund sieben Wörter je Minute; Gewitter: Knistern darunter
function playIdent() {
  try { const c = audio(), o = c.createOscillator(), g = c.createGain(), u = 0.13; o.frequency.value = 1020; g.gain.value = 0; o.connect(g).connect(c.destination); let t = c.currentTime + 0.05; const t0 = t; for (const [on, n] of identSeq(isReg() ? 'PIN' : 'WLD')) { if (on) { g.gain.setTargetAtTime(0.18, t, 0.004); g.gain.setTargetAtTime(0, t + n * u, 0.004); } t += n * u; } o.start(); o.stop(t + 0.2);
    if (S.storm) { const L = Math.ceil((t - t0 + 0.4) * c.sampleRate), b = c.createBuffer(1, L, c.sampleRate), D = b.getChannelData(0); let e = 0; for (let i = 0; i < L; i++) { if (Math.random() < 9 / c.sampleRate) e = 0.5 + 0.5 * Math.random(); e *= 0.9994; D[i] = (Math.random() * 2 - 1) * e * 0.35; } const n = c.createBufferSource(); n.buffer = b; n.connect(c.destination); n.start(t0); } } catch (e) {}
}
// Dauerton für «Find it»: Lautstärke folgt dem Rahmensignal
let TONE = null; function toneSet(v) { if (!TONE) return; TONE.g.gain.setTargetAtTime(v * 0.16, AC0.currentTime, 0.03); }
function toneOn(on) { try { if (on && !TONE) { const c = audio(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 400; g.gain.value = 0; o.connect(g).connect(c.destination); o.start(); TONE = { o, g }; } else if (!on && TONE) { TONE.o.stop(); TONE = null; } } catch (e) { TONE = null; } }
