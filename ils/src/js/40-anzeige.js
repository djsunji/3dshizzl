// Anzeigen oben links: Kreuzzeiger wie im Cockpit mit den beiden Tönen als Balken; darunter je nach Lektion der Blick in den Empfänger
// (Summensignal und gefilterte Töne) oder die Kursbiegungen entlang des Anflugs mit den Grenzwerten aus Annex 10.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const [c, w, h] of [[insC, 330, 168], [auxC, 330, 168]]) { c.width = w * 2; c.height = h * 2; c.getContext('2d').scale(2, 2); }
let RX = null, CDI = { l: 0, g: 0 };
function receive(dt) {
  const a = S.ac; RX = rx(a.E, a); const f = dt < 0 ? 1 : clamp(dt * 5, 0, 1), sg = S.bc ? -1 : 1;
  CDI.l += ((RX.loc.flag ? 0 : RX.loc.dots * sg) - CDI.l) * f; CDI.g += ((RX.gs.flag ? 0 : RX.gs.dots) - CDI.g) * f;
}
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
function flagBox(g, x, y, t) { g.fillStyle = '#e0263c'; g.beginPath(); g.roundRect(x - 17, y - 9, 34, 18, 4); g.fill(); g.fillStyle = '#fff'; F2(g, 11, 800); g.textAlign = 'center'; g.fillText(t, x, y + 4); }
function drawIns() {
  const g = insG, cx = 84, cy = 84, d = 28; backdrop(g); g.fillStyle = '#141d29'; g.beginPath(); g.arc(cx, cy, 74, 0, TAU); g.fill(); g.strokeStyle = '#3a4a5e'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = '#e8eef6'; g.lineWidth = 1.6; for (const k of [-2, -1, 1, 2]) { g.beginPath(); g.arc(cx + k * d, cy, 3.2, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy + k * d, 3.2, 0, TAU); g.stroke(); }
  g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.stroke();
  g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#ffffff';
  if (!RX.loc.flag) { const x = cx - CDI.l * d; g.beginPath(); g.moveTo(x, cy - 50); g.lineTo(x, cy + 50); g.stroke(); } else flagBox(g, cx - 34, cy - 38, 'LOC');
  if (!RX.gs.flag) { const y = cy + CDI.g * d; g.beginPath(); g.moveTo(cx - 50, y); g.lineTo(cx + 50, y); g.stroke(); } else flagBox(g, cx + 34, cy + 38, 'GS');
  // Balken der Töne
  const bars = (y, n, q, top) => {
    g.textAlign = 'left'; g.fillStyle = '#a9b8ca'; F2(g, 11, 700); g.fillText(n, 176, y); g.textAlign = 'right'; g.fillStyle = q.flag ? '#ff7a85' : '#fff'; g.fillText(q.flag ? 'flag' : 'DDM ' + Math.abs(q.ddm).toFixed(3), 318, y);
    [['90', q.a90, C90], ['150', q.a150, C150]].forEach(([t, v, c], i) => { const yy = y + 8 + i * 21; g.fillStyle = '#1e2937'; g.beginPath(); g.roundRect(206, yy, 112, 15, 4); g.fill(); if (!q.flag) { g.fillStyle = c; g.beginPath(); g.roundRect(206, yy, Math.max(4, 112 * clamp(v / top, 0, 1)), 15, 4); g.fill(); } g.textAlign = 'left'; g.fillStyle = c; F2(g, 12, 800); g.fillText(t, 176, yy + 12); if (!q.flag) { g.fillStyle = '#fff'; F2(g, 10.5, 700); g.textAlign = 'right'; g.fillText(Math.round(v * 100) + ' %', 314, yy + 11.5); } });
  };
  bars(22, 'Localizer', RX.loc, 0.4); bars(100, 'Glide path', RX.gs, 0.8);
}
// Blick in den Empfänger: 1/30 s, danach wiederholt sich die Summe von 90 und 150 Hz
function drawScope(now) {
  const g = auxG, q = RX.loc, W = 306, X = 12; backdrop(g); const ph = q.flag ? 0 : 1, a = q.a90, b = q.a150, t0 = now / 1000 * 0.12;
  const wave = (y, h, f, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= W; i++) { const t = t0 + i / W / 30 * 2, v = f(t) * ph; g[i ? 'lineTo' : 'moveTo'](X + i, y - v * h); } g.stroke(); };
  const n90 = t => Math.cos(TAU * 90 * t), n150 = t => Math.cos(TAU * 150 * t);
  g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText('Received tone mix', 12, 15); g.fillStyle = C90; g.fillText('90 Hz filter', 12, 80); g.fillStyle = C150; g.fillText('150 Hz filter', 12, 127);
  wave(45, 56, t => a * n90(t) + b * n150(t), '#e8eef6', 1.8); wave(99, 38, t => a * n90(t), C90, 2); wave(146, 38, t => b * n150(t), '#5b9bff', 2);
}
// Biegungen: µA über Entfernung, Schwelle rechts
let bendK = '', bendL = [], bendMax = { v: 0, over: false }, bendT = 0;
const BKM = [0.15, 8];
function bendData() {
  const E = S.ac.E, ch = S.at === 'gs' ? 'gs' : 'loc', o = E.ob, k = [ch, o ? [o.id, o.x.toFixed(3), o.z.toFixed(3), o.y.toFixed(3)] : 0, S.n, S.cat].join(); if (k === bendK) return; const now = performance.now(); if (now - bendT < 120 && bendK && !window.ILS_STOP) return; bendT = now; bendK = k;
  bendL = o ? bends(E, ch, BKM[0], BKM[1], 260) : [[BKM[0], 0], [BKM[1], 0]]; bendMax = { v: 0, over: false }; for (const [km, v] of bendL) { const l = limUA(km); if (Math.abs(v) > Math.abs(bendMax.v)) bendMax.v = v; if (Math.abs(v) > l) bendMax.over = true; }
}
const gsBendLim = (cat, km) => { const A = 4 * NMK, B = 1.05, b = cat === 'I' ? 0.035 : 0.023; return km >= A ? 0.035 : km <= B ? b : b + (0.035 - b) * (km - B) / (A - B); };
const limUA = km => (S.at === 'gs' ? uA(gsBendLim(S.cat, km), 1) : uA(bendLim(S.cat, km)));
function drawBends() {
  bendData(); const g = auxG, mx = Math.max(40, Math.min(150, Math.ceil(Math.abs(bendMax.v) * 1.15 / 25) * 25)), X = km => 318 - (km / BKM[1]) * 284, YY = v => 92 - v / mx * 54; backdrop(g);
  g.textAlign = 'left'; F2(g, 10.5, 700); g.fillStyle = '#a9b8ca'; g.fillText((S.at === 'gs' ? 'Glide path' : 'Localizer') + ' error in µA', 12, 15); g.textAlign = 'right'; g.fillStyle = '#7ee2a8'; g.fillText('limit CAT ' + S.cat, 318, 15);
  g.strokeStyle = '#2b394b'; g.lineWidth = 1; for (const v of [-mx, 0, mx]) { g.beginPath(); g.moveTo(34, YY(v)); g.lineTo(318, YY(v)); g.stroke(); } F2(g, 10, 600); g.fillStyle = '#a9b8ca'; for (const v of [-mx, 0, mx]) g.fillText(v, 30, YY(v) + 3.5);
  g.fillStyle = 'rgba(66,226,131,.16)'; g.beginPath(); for (let i = 0; i <= 60; i++) { const km = BKM[1] * i / 60; g[i ? 'lineTo' : 'moveTo'](X(km), YY(Math.min(mx, limUA(km)))); } for (let i = 60; i >= 0; i--) { const km = BKM[1] * i / 60; g.lineTo(X(km), YY(-Math.min(mx, limUA(km)))); } g.fill();
  g.strokeStyle = bendMax.over ? '#ff6b7d' : '#fff'; g.lineWidth = 1.7; g.beginPath(); bendL.forEach(([km, v], i) => g[i ? 'lineTo' : 'moveTo'](X(km), YY(clamp(v, -mx, mx)))); g.stroke();
  const km = S.ac.x - THR27.x; if (km > 0 && km < BKM[1]) { g.fillStyle = '#ff5fa2'; g.beginPath(); g.moveTo(X(km), YY(0) + 5); g.lineTo(X(km) - 5, YY(0) - 5); g.lineTo(X(km) + 5, YY(0) - 5); g.fill(); }
  g.fillStyle = '#a9b8ca'; g.textAlign = 'center'; F2(g, 10, 600); for (const n of [0, 1, 2, 3, 4]) g.fillText(n ? n + (n === 4 ? ' NM' : '') : 'THR', clamp(X(n * NMK), 40, 306), 162);
}
const auxOn = () => (S.scope || S.graph) && !S.quiz;
let instK = '';
function drawInst(now) {
  const f1 = $('#inst'), aux = $('#auxF'), a = auxOn(), show = S.inst && !S.quiz && !near(S.view); const k = show + '|' + a; if (k !== instK) { instK = k; f1.hidden = !show; aux.hidden = !a; f1.classList.toggle('two', a); }
  if (!show) return; drawIns(); if (a) { if (S.graph) drawBends(); else drawScope(now); }
}
