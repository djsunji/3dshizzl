// Diagramme im Menü, in den Lektionen und klein oben rechts im Bild.
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement); return { g, W: c.width, H: c.height, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const small = c => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(11,18,32,.9)'; g.fillRect(0, 0, c.width, c.height); return { g, W: c.width, H: c.height, sm: true, ink: '#eaf1fb', muted: '#9db0cc', grid: 'rgba(157,176,204,.22)' }; };
function axes(b, o) {
  const { g, W, H } = b, L = o.L || 52, Rr = o.R || 14, top = o.T || 16, bot = H - (o.B || (b.sm ? 28 : 46)), X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - Rr), Y = v => bot - (v - o.y0) / (o.y1 - o.y0) * (bot - top);
  g.font = `500 19px ${FONT}`; g.lineWidth = 1; g.strokeStyle = b.grid; g.fillStyle = b.muted; g.textAlign = 'right'; for (const [v, t] of o.yt) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, L - 7, Y(v) + 6); }
  g.textAlign = 'center'; for (const [v, t] of o.xt) { g.beginPath(); g.moveTo(X(v), top); g.lineTo(X(v), bot); g.stroke(); g.fillText(t, clamp(X(v), 24, W - 26), bot + 21); } if (o.xl && !b.sm) g.fillText(o.xl, (L + W - Rr) / 2, H - 4); return { X, Y, L, Rr, top, bot };
}
function curve(g, pts, c, w, d) { g.strokeStyle = c; g.lineWidth = w || 3; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
function dot(g, x, y, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); }
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), GRY = '#7f8ea3';
function fillB(g, P, Q, c) { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); Q.slice().reverse().forEach(p => g.lineTo(...p)); g.fill(); }
const txt = (g, t, x, y, c, al) => { g.font = `600 18px ${FONT}`; g.textAlign = al || 'left'; g.fillStyle = c; g.fillText(t, x, y); }, CS = b => b.sm ? '#6fb0ff' : '#1d6fe0', CN = b => b.sm ? '#ff9d4d' : '#d9630f', RDC = b => b.sm ? '#ff7a85' : '#cf2438';
const MX = [[0.6, '.60'], [0.65, '.65'], [0.7, '.70'], [0.75, '.75'], [0.8, '.80']];
// Druck entlang der Tiefe: oben Sog. Über der roten Linie strömt die Luft schneller als der Schall
function drawCp(b) {
  const g = b.g, a = axes(b, { x0: 0, x1: 1, y0: -1.1, y1: 1.6, xt: [[0, 'nose'], [0.25, '25 %'], [0.5, '50 %'], [0.75, '75 %'], [1, '']], yt: [[-1, '1.0'], [-0.5, '0.5'], [0, '0'], [0.5, '−0.5'], [1, '−1.0'], [1.5, '−1.5']], xl: 'Along the chord' }), sm1 = S.place === 'tun' ? [[A1, S.duo || S.foil !== 'n' ? CS(b) : CN(b)]].concat(S.duo ? [[B1, CN(b)]] : []) : [];
  const ys = -SW.cpStar(S.M / 100); if (ys < 1.6) { curve(g, [[a.L, a.Y(ys)], [b.W - a.Rr, a.Y(ys)]], RDC(b), 2.5, [9, 6]); txt(g, 'Mach 1', b.W - a.Rr - 4, a.Y(ys) - 7, RDC(b), 'right'); }
  for (const [q, c] of sm1) { const r = q.sol.r; if (!r) continue; const p = L => L.P.map(v => [a.X(clamp(v[0], 0, 1)), a.Y(clamp(-v[1], -1.1, 1.6))]); if (sm1.length === 1) fillB(g, p(r.U).map(v => v), p(r.L), b.sm ? 'rgba(111,176,255,.16)' : 'rgba(29,111,224,.10)'); curve(g, p(r.U), c, 4); curve(g, p(r.L), c, 2, [5, 5]); }
}
function drawDrag(b) {
  const g = b.g, a = axes(b, { x0: 0.6, x1: 0.8, y0: 0, y1: 200, xt: MX, yt: [[0, '0'], [50, '50'], [100, '100'], [150, '150'], [200, '200']], xl: 'Mach number' }), L = (k, c) => { const P = TF.M.map((m, i) => [m, tfRow(k, 0.6)[i][0]]), Q = []; for (let i = 0; i < P.length; i++) { if (P[i][1] > 200) { const u = (200 - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); Q.push([a.X(lerp(P[i - 1][0], P[i][0], u)), a.Y(200)]); break; } Q.push([a.X(P[i][0]), a.Y(P[i][1])]); } curve(g, Q, c, 4); };
  L('n', CN(b)); L('s', CS(b)); if (S.place !== 'tun' || S.task) return; const q = [[A1, S.duo || S.foil !== 'n' ? CS(b) : CN(b)]].concat(S.duo ? [[B1, CN(b)]] : []); for (const [m, c] of q) if (m.sol.r) dot(g, a.X(S.M / 100), a.Y(clamp(m.sol.r.cdw * 1e4, 0, 200)), c);
}
// Grenze, an der Mach 1.3 vor dem Stoss erreicht ist: ab da löst die Strömung ab
const bufM = (k, c) => { const r = tfRow(k, c), M = TF.M; for (let i = 1; i < M.length; i++) if (r[i][1] >= SW.M1SEP) return lerp(M[i - 1], M[i], clamp((SW.M1SEP - r[i - 1][1]) / Math.max(1e-6, r[i][1] - r[i - 1][1]), 0, 1)); return 0.79; };
function drawBuffet(b) {
  const g = b.g, a = axes(b, { x0: 0.6, x1: 0.8, y0: 0.35, y1: 0.85, xt: MX, yt: [[0.4, '0.4'], [0.5, '0.5'], [0.6, '0.6'], [0.7, '0.7'], [0.8, '0.8']], xl: 'Mach number' }); for (const [k, c] of [['n', CN(b)], ['s', CS(b)]]) curve(g, TF.CL.map(l => [a.X(bufM(k, l)), a.Y(l)]), c, 4); if (S.place === 'tun' && !S.task) dot(g, a.X(S.M / 100), a.Y(S.CL / 100), S.foil === 'n' && !S.duo ? CN(b) : CS(b));
}
function drawKorn(b) {
  const g = b.g, a = axes(b, { x0: 8, x1: 18, y0: 0.6, y1: 0.95, xt: [[8, '8 %'], [10, '10 %'], [12, '12 %'], [14, '14 %'], [16, '16 %'], [18, '']], yt: [[0.6, '.60'], [0.7, '.70'], [0.8, '.80'], [0.9, '.90']], xl: 'Thickness of the wing' }), sw = S.place === 'use' ? S.us : 25; for (const [k, c] of [['n', CN(b)], ['s', CS(b)]]) curve(g, span(8, 18, 20).map(t => [a.X(t), a.Y(clamp(korn(k, t / 100, sw, 0.5), 0.6, 0.95))]), c, 4); if (S.place === 'use' && !S.task) dot(g, a.X(clamp(S.ut, 8, 18)), a.Y(S.um / 100), S.uf === 'n' ? CN(b) : CS(b));
}
