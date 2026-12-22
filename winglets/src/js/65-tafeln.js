// Diagramme im Menü und klein oben rechts im Bild: Auftriebsverteilung, Widerstand über der Fahrt, Nutzen der Spitze, Bodeneffekt.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(b, o) {
  const { g, W, H } = b, L = o.L || 58, Rr = o.R || 14, top = o.T || 16, bot = H - (o.B || 46), X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted;
  g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, X(v), bot + 21); }
  if (o.xl) g.fillText(o.xl, (L + W - Rr) / 2, H - 4); if (o.yl) { g.textAlign = 'left'; g.fillText(o.yl, L + 6, top + 16); } return { X, Y, L, Rr, top, bot };
}
function curve(g, pts, c, w, dash) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), GRY = '#7f8ea3', dark0 = { ink: '#eaf1fb', muted: '#9db0cc', grid: 'rgba(157,176,204,.22)' };
const small = c => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(11,18,32,.9)'; g.fillRect(0, 0, c.width, c.height); return Object.assign({ g, W: c.width, H: c.height, sm: true }, dark0); };
function drawSpan(b) {                                                 // Auftrieb und Abwind über der Spannweite
  if (!TB.r) return; const g = b.g, w = TB.w, G = TB.gs, el = ellG(w, S.cl), mx = Math.max(el(0), ...span(0, w.h, 30).map(G)) * 1.18, a = axes(b, { x0: -1.02, x1: 1.02, y0: -mx * 0.62, y1: mx, xt: [[-1, 'tip'], [0, 'root'], [1, 'tip']], yt: [[0, '0']], L: 34, R: 34, B: b.sm ? 28 : 34 }), X = s => a.X(s / w.h);
  const T0 = span(-1, 1, 80).map(u => w.h * Math.sin(u * Math.PI / 2)), p = T0.map(s => [X(s), a.Y(Math.max(-mx * 0.5, G(Math.abs(s))))]); g.fillStyle = 'rgba(22,163,74,.20)'; g.beginPath(); g.moveTo(p[0][0], a.Y(0)); p.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(p[80][0], a.Y(0)); g.fill();
  curve(g, T0.map(s => [X(s), a.Y(el(s))]), b.muted, 2.5, [8, 6]); curve(g, p, '#16a34a', 4); const k = mx * 0.5 / 0.075; curve(g, TB.down.filter(d => Math.abs(d[0]) < w.h * 0.985).map(d => [X(d[0]), a.Y(-Math.min(0.09, d[1]) * k)]), b.sm ? '#6fb0ff' : CC.down, 4);
  g.textAlign = 'left'; g.fillStyle = b.sm ? '#4ade80' : '#16a34a'; g.font = `600 19px ${FONT}`; g.fillText('Lift', a.L + 4, a.top + 14); g.fillStyle = b.sm ? '#6fb0ff' : CC.down; g.fillText('Downwash', a.L + 4, a.bot - 8);
}
function drawDrag(b) {                                                 // Widerstand über der Fahrt
  const g = b.g, a0 = R.AC[S.ac], m = a0.m * S.mk, n = skyN(), v0 = Math.max(a0.kt[0], skyMin()), v1 = a0.kt[1], D = v => R.drag(a0, v, m, n, a0.ei), vm = R.vmd(a0, m, n, a0.ei), y1 = Math.max(D(v0).d, D(v1).d, D(vm).d * 1.8) * 1.05, st = v1 > 200 ? 50 : 20, un = y1 > 9000 ? 1000 : 1, step = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000].find(q => y1 / q < 5);
  const xt = []; for (let v = Math.ceil(v0 / st) * st; v < v1; v += st) xt.push([v, String(v)]); const yt = []; for (let y = 0; y <= y1; y += step) yt.push([y, fmt(y / un)]);
  const a = axes(b, { x0: v0, x1: v1, y0: 0, y1, xt, yt, L: 66, xl: b.sm ? '' : 'Airspeed, kt', yl: b.sm ? '' : 'Drag, ' + (un > 1 ? 'kN' : 'N'), B: b.sm ? 28 : 46 }), V1 = span(v0, v1, 60);
  const L = k => V1.map(v => [a.X(v), a.Y(D(v)[k])]); curve(g, L('dp'), GRY, 3); curve(g, L('di'), CC.drag, 3.5); curve(g, L('d'), b.sm ? '#eaf1fb' : b.ink, 4); if (vm > v0 && vm < v1) { curve(g, [[a.X(vm), a.Y(D(vm).d)], [a.X(vm), a.bot]], '#e09a1c', 2.5, [7, 6]); g.fillStyle = '#e09a1c'; g.textAlign = 'left'; g.font = `600 19px ${FONT}`; g.fillText('VMD', a.X(vm) + 7, a.bot - 8); }
  const d = D(S.kt); dot(g, a.X(S.kt), a.Y(d.d), b.sm ? '#1d6fe0' : b.ink); dot(g, a.X(S.kt), a.Y(d.di), CC.drag);
}
let gainK = '', gainD = null; const DEVS = { winglet: ['Winglet', '#d6246e'], long: ['More span', '#1d6fe0'], raked: ['Raked', '#e09a1c'], fence: ['Fence', '#16a34a'] };
function drawGain(b) {                                                 // Ersparnis gegen die glatte Spitze über dem Auftriebsbeiwert
  const g = b.g, dev = S.dev === 'none' ? 'winglet' : S.dev, key = [S.shape, S.ar, S.tw, S.flap, S.dh].join(); if (gainK !== key) { gainK = key; gainD = {}; for (const d in DEVS) gainD[d] = span(0.1, 1.3, 40).map(c => [c, gainT(d, c, S.dh)]); }
  const a = axes(b, { x0: 0.1, x1: 1.3, y0: -10, y1: 20, xt: [[0.2, '0.2'], [0.5, '0.5'], [0.8, '0.8'], [1.1, '1.1']], yt: [[-10, '−10'], [0, '0'], [10, '10'], [20, '20 %']], xl: b.sm ? '' : 'Lift coefficient: fast on the left, slow on the right', yl: b.sm ? '' : 'Drag saved', B: b.sm ? 28 : 46 }); g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(a.L, a.Y(0), b.W - a.L - a.Rr, a.bot - a.Y(0));
  for (const d in DEVS) if (d !== dev) curve(g, gainD[d].map(p => [a.X(p[0]), a.Y(clamp(p[1], -10, 20))]), GRY, 2, [6, 6]); curve(g, gainD[dev].map(p => [a.X(p[0]), a.Y(clamp(p[1], -10, 20))]), DEVS[dev][1], 4); dot(g, a.X(clamp(S.cl, 0.1, 1.3)), a.Y(clamp(gainT(dev, S.cl, S.dh), -10, 20)), DEVS[dev][1]);
}
const GCV = span(0.06, 1.3, 40).map(h => { const w = solT({ shape: 'ell', ar: 9, tw: 0, flap: false, dev: 'none', dh: 0.14 }); return [h, R.solve(w.w, h * w.w.b).at(1).cdi / w.sol.at(1).cdi * 100]; });
function drawGround(b) {                                               // induzierter Widerstand über der Flügelhöhe
  const g = b.g, a = axes(b, { x0: 0, x1: 1.3, y0: 0, y1: 105, xt: [[0.1, '0.1'], [0.25, '¼'], [0.5, '½'], [1, '1 span']], yt: [[0, '0'], [50, '50'], [100, '100 %']], xl: b.sm ? '' : 'Height of the wing in spans', L: 66, B: b.sm ? 28 : 46 }); curve(g, GCV.map(p => [a.X(p[0]), a.Y(p[1])]), CC.drag, 4);
  const o = id => [a.X(Math.min(1.28, gHb(id, GND.h))), a.Y(gK(id, GND.h) * 100)], q = o(S.gac); dot(g, q[0], q[1], CC.drag); if (!b.sm) { const z = id => [a.X(gHb(id, 0)), a.Y(gK(id, 0) * 100)]; g.font = `600 18px ${FONT}`; g.textAlign = 'left'; for (const [id, t] of [['a321', 'A321neo on the wheels'], ['c172', 'Cessna 172 on the wheels']]) { const p = z(id); dot(g, p[0], p[1], GRY); g.fillStyle = b.muted; g.fillText(t, p[0] + 16, p[1] + 16); } }
}
