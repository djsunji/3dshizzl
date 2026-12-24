// Diagramme dieses Modells, alle aus dem Rechenkern. Achsen, Linien und Leselinie kommen aus offshore-hoist (45-achsen.js).
const CH_H = { ld: 0.6, cl: 0.6, foci: 0.66, off: 0.62, hist: 0.6, bank: 0.6, alt: 0.6, hand: 0.6, wave: 0.6 }, KC = {}, merk = (k, f) => KC[k] || (KC[k] = f());
const HOHEN = [0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 36, 44, 52, 60], frei = () => merk('frei', () => R.trim(200, 125));
const kurveLD = () => merk('ld', () => HOHEN.map(h => [h, R.trim(h, 125).LD])), kurveCL = () => merk('cl', () => { const al = R.trim(200, 125).al; return HOHEN.map(h => [h, R.co(h, al, 0, 0).CL / R.co(200, al, 0, 0).CL * 100]); });
const FOH = [0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 12], kurveF = tail => merk('foc' + tail, () => FOH.map(h => { const t = R.trim(h, 125), f = R.foci(h, t.al, 0, tail); return [h, f.xh, f.xa]; }));
const CHARTS = {
  ld(c) {
    const q = CB(), k = chartBase(c, [0, 60, 10], [8, 20, 2], 'Height, m', 'Lift ÷ drag'), P = kurveLD(), f = frei().LD, s = S.s, y = Math.min(20, s.LD || 0); flaeche(k, [[1, 8], [5, 8], [5, 20], [1, 20]], q.g, 0.16); txt(k, 'Lun\'s working height', 5, 19.2, 'left', [5, 0]); lineP(k, [[0, f], [60, f]], TH.muted, 1.8, [5, 4]); txt(k, 'Free air ' + f.toFixed(1), 59, f, 'right', [0, 10]); lineP(k, P, q.a, 2.8); if (s.V > 90) dot(k, clamp(s.hw, 0, 60), clamp(y, 8, 20), TH.ink, 5.5); lese(k, c, v => { const h = Math.max(0.5, v); return [h.toFixed(1) + ' m', 'L/D ' + R.trim(h, 125).LD.toFixed(1)]; });
  },
  cl(c) {
    const q = CB(), k = chartBase(c, [0, 60, 10], [95, 155, 10], 'Height, m', 'Wing lift at the same angle, %'); lineP(k, [[0, 100], [60, 100]], TH.muted, 1.8, [5, 4]); txt(k, 'Free air 100%', 59, 100, 'right', [0, 10]); lineP(k, kurveCL(), q.g, 2.8); const h = clamp(S.s.hw, 0.5, 60), al = frei().al, f = v => R.co(v, al, 0, 0).CL / R.co(200, al, 0, 0).CL * 100; dot(k, h, clamp(f(h), 95, 155), TH.ink, 5.5); lese(k, c, v => [Math.max(0.5, v).toFixed(1) + ' m', Math.round(f(Math.max(0.5, v))) + '%']);
  },
  foci(c) {
    const q = CB(), k = chartBase(c, [0, 12, 2], [32, 48, 4], 'Height, m', 'Metres behind the bow'), P = kurveF(S.tail), xh = P.map(p => [p[0], p[1]]), xa = P.map(p => [p[0], p[2]]), i = P.findIndex(p => p[1] >= p[2]); let g = i < 0 ? 12 : i === 0 ? 0 : P[i][0]; if (i > 0) { const a = P[i - 1], b = P[i], d0 = a[2] - a[1], d1 = b[2] - b[1]; g = a[0] + (b[0] - a[0]) * d0 / (d0 - d1); } if (g > 0) { flaeche(k, [[0, 32], [g, 32], [g, 48], [0, 48]], q.g, 0.14); txt(k, 'Height is stable', 0.2, 33, 'left'); } if (g < 12) txt(k, 'Not stable', 11.9, 33, 'right'); lineP(k, xa, q.a, 2.8); lineP(k, xh, q.g, 2.8); txt(k, 'Centre in pitch', 4.2, xa[7][1], 'left', [0, S.tail ? -11 : 12]); txt(k, 'Centre in height', 4.2, xh[7][1], 'left', [0, S.tail ? 12 : -11]); lineP(k, [[0, LUN.cg], [12, LUN.cg]], q.o, 1.6, [5, 4]); txt(k, 'Centre of gravity', 11.9, LUN.cg, 'right', [0, 10]); if (S.s.hw < 12) lineP(k, [[S.s.hw, 32], [S.s.hw, 48]], TH.ink, 1.4); lese(k, c, v => { const f = R.foci(Math.max(0.5, v), R.trim(Math.max(0.5, v), 125).al, 0, S.tail); return [Math.max(0.5, v).toFixed(1) + ' m', 'height ' + (f.xh === null ? 'none' : f.xh.toFixed(1) + ' m'), 'pitch ' + f.xa.toFixed(1) + ' m']; });
  },
  off(c) {
    const q = CB(), F = S.kind === 'off' ? FL : doFlight(flOpt({ kind: 'off' })), k = chartBase(c, [0, 350, 50], [0, 1200, 200], 'Speed, km/h', 'Force, kN'), Z = G => { const D = [], Th = []; let v0 = -9; for (let i = 0; i < G.n; i++) { const v = G.V[i] * 3.6; if (v < v0 + 2.5 || G.T[i] < 1) continue; v0 = v; D.push([v, (G.D[i] + G.Dw[i]) / 1000]); Th.push([v, Math.min(1200, G.Tn[i] / 1000)]); } return [D, Th]; }, A = merk('off1' + F.o.m, () => Z(schub(doFlight(flOpt({ kind: 'off', blow: 1 }))))), B = merk('off0' + F.o.m, () => Z(schub(doFlight(flOpt({ kind: 'off', blow: 0 })))));
    lineP(k, B[0], q.r, S.blow ? 1.7 : 2.9, S.blow ? [5, 4] : []); lineP(k, A[0], q.a, S.blow ? 2.9 : 1.7, S.blow ? [] : [5, 4]); lineP(k, (S.blow ? A : B)[1], q.o, 2.2); const mx = B[0].reduce((a, b) => b[1] > a[1] && b[0] < 150 ? b : a, [0, 0]); txt(k, 'Drag without blowing', mx[0] + 10, Math.min(1120, mx[1]), 'left', [0, 0]); txt(k, 'Thrust', 340, (S.blow ? A : B)[1].slice(-1)[0][1], 'right', [0, -10]); const u = A[0].find(p => p[0] > 200) || [200, 300]; txt(k, 'Drag with blowing', u[0], u[1], 'left', [0, 14]); if (S.kind === 'off') dot(k, S.s.V * 3.6, clamp((S.s.D + S.s.Dw) / 1000, 0, 1200), TH.ink, 5.5);
  },
  hist(c) {
    if (!FL || S.kind === 'hold') return; const q = CB(), F = FL, Y = Math.max(5, Math.min(48, Math.ceil(Math.max(...F.y) * 1.1))), lo = Math.min(...F.y) < -0.3 ? -3 : 0, st = Y > 25 ? 10 : Y > 10 ? 5 : 1, k = chartBase(c, [0, Math.ceil(F.last), F.last > 70 ? 20 : F.last > 30 ? 10 : 5], [lo, Y, st], 'Time, s', 'Height of the keel, m'); if (lo < 0) flaeche(k, [[0, lo], [F.last, lo], [F.last, 0], [0, 0]], q.a, 0.22);
    if (F.o.hs) lineP(k, F.T.map((t, i) => [t, F.y[i] - F.hw[i]]), q.a, 1.6); if (S.kind === 'gust') { const G = doFlight(flOpt({ tail: S.tail ? 0 : 1 })); lineP(k, zeit(G, i => Math.min(Y + 2, G.y[i]), 0, G.last), TH.muted, 1.5, [5, 4]); const n = Math.min(G.n - 1, Math.round((S.tail ? 9 : 14) / G.dt)); txt(k, S.tail ? 'without tail' : 'with tail', G.T[n], clamp(G.y[n], lo, Y), 'left', [6, 0]); } lineP(k, zeit(F, i => F.y[i], 0, F.last, 300), S.tail ? q.g : q.r, 2.8); if (S.kind === 'gust') txt(k, 'Gust', 3, Y * 0.93, 'left', [4, 0]); if (S.kind === 'rise') { lineP(k, [[3, lo], [3, Y]], q.o, 1.5, [4, 3]); txt(k, 'Pull', 3, Y * 0.93, 'left', [4, 0]); } jetzt(k, S.t); dot(k, S.t, clamp(S.s.y, lo, Y), TH.ink, 5);
  },
  bank(c) {
    const q = CB(), k = chartBase(c, [0, 10, 2], [0, 25, 5], 'Height, m', 'Bank angle, °'), P = [...Array(41)].map((_, i) => [i / 4, R.maxBank(i / 4)]); flaeche(k, [...P, [10, 25], [0, 25]], q.r, 0.16); lineP(k, P, q.r, 2.8); txt(k, 'Wing tip in the water', 0.3, 22, 'left'); txt(k, 'Clear', 9.8, 4, 'right'); dot(k, clamp(S.s.hw, 0, 10), clamp(Math.abs(S.s.phi || 0) / DEG, 0, 25), TH.ink, 5.5); lese(k, c, v => [Math.max(0, v).toFixed(1) + ' m', 'at most ' + R.maxBank(v).toFixed(1) + '°']);
  },
  alt(c) {
    const q = CB(), k = chartBase(c, [-6, 6, 2], [-50, 50, 10], 'Change of QNH since setting, hPa', 'Height, m'); flaeche(k, [[-6, 1], [6, 1], [6, 5], [-6, 5]], q.g, 0.35); lineP(k, [[-6, 2.5 + 6 * 8.3], [6, 2.5 - 6 * 8.3]], q.r, 2.6); lineP(k, [[-6, 2.5], [6, 2.5]], q.g, 2.4); txt(k, 'Pressure altimeter shows', -2.9, 34, 'left'); txt(k, 'Radio altimeter', -5.8, 2.5, 'left', [0, -11]); dot(k, S.dq, 2.5 - S.dq * 8.3, TH.ink, 5.5);
  },
  wave(c) { CHARTS.hist(c); },
  hand(c) {
    const q = CB(), H = handH, t1 = Math.max(60, H.length ? H[H.length - 1][0] : 0), k = chartBase(c, [t1 - 60, t1, 10], [0, 40, 10], 'Time, s', 'Height, m'); flaeche(k, [[t1 - 60, 1], [t1, 1], [t1, 5], [t1 - 60, 5]], q.g, 0.3); if (!H.length) { txt(k, 'Start your trip to see the height', t1 - 30, 20, 'center'); return; } lineP(k, H.filter(p => p[0] >= t1 - 61), q.a, 2.6); dot(k, H[H.length - 1][0], clamp(H[H.length - 1][1], 0, 40), TH.ink, 5);
  },
};
// Voller Schub über der Fahrt, auch wenn der Regler ihn nicht ganz braucht
const schub = F => { F.Tn = F.V.map((v, i) => R.thrust(1, v) * (F.bl[i] > 0.02 ? 1 - 0.12 * F.bl[i] : 1)); return F; };
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d) { c._w = w; c._h2 = h; c._d = d; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); } CHARTS[c.dataset.ch](c); });
}
