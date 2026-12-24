// Diagramme im Menü und klein oben rechts im Bild.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const small = c => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(11,18,32,.9)'; g.fillRect(0, 0, c.width, c.height); return { g, W: c.width, H: c.height, sm: true, ink: '#eaf1fb', muted: '#9db0cc', grid: 'rgba(157,176,204,.22)' }; };
function axes(b, o) {
  const { g, W, H } = b, L = o.L || 58, Rr = o.R || 14, top = o.T || 16, bot = H - (o.B || (b.sm ? 28 : 46)), X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted; g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, clamp(X(v), 24, W - 30), bot + 21); } if (o.xl && !b.sm) g.fillText(o.xl, (L + W - Rr) / 2, H - 4); return { X, Y, L, Rr, top, bot };
}
function curve(g, pts, c, w, d) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), memoC = {}, memo = (k, f) => k in memoC ? memoC[k] : (memoC[k] = f());
const inside = (b, a, f) => { b.g.save(); b.g.beginPath(); b.g.rect(a.L, a.top - 2, b.W - a.L - a.Rr, a.bot - a.top + 4); b.g.clip(); f(); b.g.restore(); };
// Rest der Rollwirkung am Prüfflügel über der Fahrt
function drawEff(b) {
  const g = b.g, a = axes(b, { x0: 0, x1: 200, y0: -50, y1: 110, xt: [[50, '50'], [100, '100'], [150, '150'], [200, '200 kt']], yt: [[-50, '−50'], [0, '0'], [50, '50'], [100, '100 %']], L: 66, xl: 'Airspeed' }), W = R.test(S), v1 = vMax(), k = [S.k, S.E, S.sw, S.ea, S.pos].join();
  const P = memo('e' + k, () => span(1, v1, 34).map(v => [v, R.eff(W, v) * 100])), hide = S.task === 'find'; g.fillStyle = 'rgba(224,54,75,.14)'; g.fillRect(a.L, a.Y(0), b.W - a.L - a.Rr, a.bot - a.Y(0)); g.fillStyle = '#e0364b'; g.textAlign = 'left'; g.font = `600 18px ${FONT}`; g.fillText('Rolls the wrong way', a.L + 8, a.bot - 8);
  if (hide) { g.fillStyle = b.muted; g.textAlign = 'center'; g.fillText('Hidden during this task', (a.L + b.W) / 2, a.Y(55)); return; }
  inside(b, a, () => { if (v1 < 199) { g.fillStyle = 'rgba(143,85,232,.16)'; g.fillRect(a.X(v1), a.top, 400, a.bot - a.top); curve(g, [[a.X(v1), a.top], [a.X(v1), a.bot]], '#8f55e8', 2.5, [7, 6]); } curve(g, P.map(p => [a.X(p[0]), a.Y(p[1])]), '#e8890c', 4); }); if (v1 < 188) { g.fillStyle = '#8f55e8'; g.textAlign = v1 > 120 ? 'right' : 'left'; g.fillText('Divergence', a.X(v1) + (v1 > 120 ? -6 : 6), a.top + 16); }
  if (!S.stall) dot(g, a.X(clamp(TN.v || 0, 0, 200)), a.Y(clamp(TN.eff * 100, -50, 110)), TN.eff < 0 ? '#e0364b' : '#16a34a');
}
const XR = { spit: [100, 620, 60, -40], b779: [120, 420, 24, -6], fa18: [150, 720, 200, -80] };
// Rollrate über der Fahrt; gestrichelt: starrer Flügel
function drawRoll(b) {
  const g = b.g, id = S.ac, [x0, x1, ym, yn] = XR[id], sp = id === 'b779' ? 100 : 200, xt = []; for (let v = Math.ceil(x0 / sp) * sp; v <= x1; v += sp) xt.push([v, v + (v + sp > x1 ? ' kt' : '')]); const ys = ym / 2, yt = [[0, '0'], [ys, f0(ys)], [ym, f0(ym) + (b.sm ? '' : '°/s')]]; if (yn <= -ys / 2) yt.push([-ys / 2, f0(-ys / 2)]);
  const a = axes(b, { x0, x1, y0: yn, y1: ym * 1.12, xt, yt, L: 66, xl: 'Indicated airspeed' }), key = JSON.stringify(rollIn(0, 1)), P = memo('r' + key, () => span(x0, x1, 40).map(v => { const r = R.roll(rollIn(v, 1)); return [v, r.p, r.pr]; }));
  g.fillStyle = 'rgba(224,54,75,.14)'; g.fillRect(a.L, a.Y(0), b.W - a.L - a.Rr, a.bot - a.Y(0)); inside(b, a, () => { curve(g, P.map(p => [a.X(p[0]), a.Y(p[2])]), b.muted, 2.5, [8, 6]); curve(g, P.map(p => [a.X(p[0]), a.Y(p[1])]), '#e8890c', 4); }); const q = R.roll(rollIn(S.akt, 1)).p; dot(g, a.X(clamp(S.akt, x0, x1)), a.Y(clamp(q, yn, ym * 1.1)), q < 0 ? '#e0364b' : '#16a34a');
}
// Auftrieb längs der Spannweite: weicher Flügel gegen starren, gleicher Gesamtauftrieb
function drawSpan(b) {
  const g = b.g, l = SK.lv; if (!l) return; const W = R.wing(S.ac, S.ak), k = R.AC[S.ac].kg * R.G / 2 / (R.AC[S.ac].b - R.AC[S.ac].y0) / 1000, a = axes(b, { x0: 0, x1: 36, y0: 0, y1: k * 4.4, xt: [[0, 'Root'], [18, '18 m'], [35, 'Tip']], yt: [[k, '1 g'], [k * 2, '2'], [k * 3, '3'], [k * 4, '4']], L: 48, xl: 'Distance from the fuselage centre' }), D = L => L.map((v, i) => [a.X(W.y[i]), a.Y(v / W.dy / 1000)]);
  inside(b, a, () => { curve(g, D(l.rig), b.muted, 2.5, [8, 6]); curve(g, D(l.r.L), '#1d9bf0', 4); const v = (x, c) => curve(g, [[a.X(x), a.bot], [a.X(x), a.bot - 26]], c, 5); v(l.xr, b.muted); v(l.xb, '#1d9bf0'); });
}
