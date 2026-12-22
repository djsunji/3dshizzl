// Diagramme (Leinwand): Höhe über Strecke, Höhen-Fahrt-Diagramm, Leistungskurve, Schwebemassen, Massengrenze WAT. Alle aus 05-rechnen.js,
// mit dem laufenden Flug als Punkt. Zeigen mit Maus oder Finger: Werte an dieser Stelle.
const CH_H = { prof: 0.54, hv: 0.64, power: 0.62, hover: 0.62, wat: 0.64 };
function chartBase(c, X, Y0, xl, yl) {
  const w = c._w, h = c._h2, g = c.getContext('2d'), L = 46, B = 34, Tt = 20, Rr = 12, x = v => L + (v - X[0]) / (X[1] - X[0]) * (w - L - Rr), y = v => h - B - (v - Y0[0]) / (Y0[1] - Y0[0]) * (h - B - Tt);
  g.setTransform(c._d, 0, 0, c._d, 0, 0); g.clearRect(0, 0, w, h); g.font = '500 11px Inter, system-ui, sans-serif'; g.lineWidth = 1; g.strokeStyle = TH.grid; g.fillStyle = TH.muted; g.textBaseline = 'middle';
  for (let v = Math.ceil(Y0[0] / Y0[2]) * Y0[2]; v <= Y0[1] + 1e-6; v += Y0[2]) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(w - Rr, y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(fmt(v), L - 6, y(v)); }
  g.textBaseline = 'top'; for (let v = Math.ceil(X[0] / X[2]) * X[2]; v <= X[1] + 1e-6; v += X[2]) { const e = x(v) + g.measureText(fmt(v)).width / 2 > w - 3; g.textAlign = e ? 'right' : 'center'; g.fillText(fmt(v), e ? w - 3 : x(v), h - B + 6); } g.textAlign = 'right'; g.fillText(xl, w - Rr, h - 13); g.textAlign = 'left'; g.fillText(yl, 4, 3);
  return { g, x, y, w, h, L, B, T: Tt, R: Rr, X, Y: Y0 };
}
const lineP = (k, P, c, w, dash) => { const g = k.g; g.save(); g.beginPath(); g.rect(k.L, k.T - 4, k.w - k.L - k.R, k.h - k.B - k.T + 6); g.clip(); g.strokeStyle = c; g.lineWidth = w || 2; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(k.x(a), k.y(b)) : g.moveTo(k.x(a), k.y(b))); g.stroke(); g.restore(); };
const dot = (k, a, b, c, r) => { const g = k.g; if (a < k.X[0] - 1e-6 || a > k.X[1] + 1e-6 || b < k.Y[0] - 1e-6 || b > k.Y[1] + 1e-6) return; g.fillStyle = TH.bg; g.beginPath(); g.arc(k.x(a), k.y(b), (r || 5) + 2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(k.x(a), k.y(b), r || 5, 0, TAU); g.fill(); };
const txt = (k, s, a, b, al, o) => { const g = k.g; g.font = '600 11px Inter, system-ui, sans-serif'; const w = g.measureText(s).width, X = clamp(k.x(a) + (o ? o[0] : 0), k.L + (al === 'right' ? w : al === 'center' ? w / 2 : 0), k.w - k.R - (al === 'right' ? 0 : al === 'center' ? w / 2 : w)); g.fillStyle = TH.bg; g.globalAlpha = 0.78; g.fillRect(X - (al === 'right' ? w : al === 'center' ? w / 2 : 0) - 2, k.y(b) + (o ? o[1] : 0) - 7, w + 4, 14); g.globalAlpha = 1; g.fillStyle = TH.ink; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, X, k.y(b) + (o ? o[1] : 0)); };
const COLN = () => isDark() ? { n: '#4c8df5', r: '#e5485c', g: '#d08a1e' } : { n: K.n, r: K.r, g: K.g };
// Senkrechte Leselinie mit Werten
function lese(k, c, f) { if (c._hx === undefined || c._hx === null) return; const v = k.X[0] + (c._hx - k.L) / (k.w - k.L - k.R) * (k.X[1] - k.X[0]); if (v < k.X[0] || v > k.X[1]) return; const s = f(v); if (!s) return; const g = k.g; g.strokeStyle = TH.muted; g.lineWidth = 1; g.beginPath(); g.moveTo(k.x(v), k.T); g.lineTo(k.x(v), k.h - k.B); g.stroke(); g.font = '600 11px Inter, system-ui, sans-serif'; const w = Math.max(...s.map(t => g.measureText(t).width)) + 14, X = k.x(v) + 8 + w > k.w - k.R ? k.x(v) - 8 - w : k.x(v) + 8; g.fillStyle = TH.bg; g.strokeStyle = TH.grid; g.beginPath(); g.rect(X, k.T + 2, w, s.length * 15 + 8); g.fill(); g.stroke(); g.fillStyle = TH.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; s.forEach((t, i) => g.fillText(t, X + 7, k.T + 14 + i * 15)); }
const hAtX = (R, x, t0) => { for (let i = Math.max(1, idx(R, t0 || 0)); i < R.n; i++) if ((R.X[i - 1] - x) * (R.X[i] - x) <= 0 && R.X[i] !== R.X[i - 1]) return R.H[i]; return null; };
const CHARTS = {
  prof(c) {
    const ld = S.op === 'ldg', col = COLN(), xM = S.segs ? 2600 : S.site === 'field' ? 420 : 460, X = ld ? [-420, 420, 200] : S.segs ? [0, 4000, 1000] : [S.site === 'field' ? 0 : -30, xM, 100], Y0 = S.segs ? [0, 1100, 200] : S.site === 'deck' ? [-110, 240, 50] : [0, 260, 50], k = chartBase(c, X, Y0, 'Distance, m', 'Height, ft');
    const P = (R, a, b) => { const o = []; for (let i = idx(R, a); i <= idx(R, b); i += 2) o.push([R.X[i], R.H[i] / FTM]); return o; };
    if (!ld || S.clr) SITES[S.site].obst.forEach(o => { if (o.x > X[1]) return; k.g.fillStyle = TH.muted; k.g.globalAlpha = 0.45; const y1 = k.y(Math.max(Y0[0], o.h / FTM)); k.g.fillRect(k.x(o.x) - 4, y1, 8, k.y(Y0[0]) - y1); k.g.globalAlpha = 1; });
    lineP(k, P(FN, 0, flEndOf(FN)), col.n); const RR = [[S.pR && FR ? FR : null, col.r], [S.pG && FG ? FG : null, col.g]]; if (!S.ask && FL !== FN && FL !== RR[0][0] && FL !== RR[1][0]) RR.push([FL, GEHT() ? col.g : col.r]); RR.forEach(([R, q]) => { if (R) lineP(k, P(R, R.tFail, flEndOf(R)), q); });
    if (S.cls === 1 && FN.xDP !== undefined && HELI[S.heli].two) { dot(k, FN.xDP, FN.hDP / FTM, K.tdp, 4); txt(k, ld ? 'LDP' : 'TDP', FN.xDP, FN.hDP / FTM, ld ? 'left' : 'right', [ld ? 9 : -9, -9]); }
    dot(k, S.h.x, S.h.h / FTM, TH.ink, 5); lese(k, c, v => { const o = [mtr(v)], a = hAtX(FN, v); if (a !== null) o.push('Both engines ' + ftm(a)); RR.forEach(([R, q], i) => { if (R) { const b = hAtX(R, v, R.tFail); if (b !== null) o.push((R.mode === 'go' || R.mode === 'bal' ? 'Continued ' : 'Down ') + ftm(b)); } }); return o; });
  },
  hv(c) {
    const k = chartBase(c, [0, 80, 20], [0, 600, 100], 'Airspeed, kt', 'Height, ft'), g = k.g, m = S.mass, lo = HV.lo(m), up = HV.up(m).slice().reverse(), a = isDark() ? 0.34 : 0.2;
    g.fillStyle = K.r; g.globalAlpha = a; g.beginPath(); lo.concat(up).forEach(([u, v], i) => i ? g.lineTo(k.x(u), k.y(v)) : g.moveTo(k.x(u), k.y(v))); g.fill(); g.globalAlpha = 1; lineP(k, lo.concat(up), COLN().r); txt(k, 'Avoid', 14, 230, 'left');
    lineP(k, [...Array(Math.ceil(FN.n / 3))].map((_, i) => [Math.max(0, FN.U[i * 3] / KTM + S.hw), FN.H[i * 3] / FTM]), COLN().n); txt(k, 'Take-off profile', 62, 300, 'right', [-6, 0]);
    const q = clamp(iasKt(S.h), 0, 80), h = S.h.h / FTM; dot(k, q, h, hvIn(q, h, m) ? K.r : TH.ink, 5);
  },
  power(c) {
    const H = HELI[S.heli], at = siteAt(), k = chartBase(c, [0, 120, 20], [200, 1000, 200], 'Airspeed, kt', 'Power, kW'), col = COLN(), P = v => pLevel(H, at, S.mass, v * KTM / Math.sqrt(at.sig), 0); lineP(k, [...Array(61)].map((_, i) => [i * 2, P(i * 2)]), col.n, 2.5); txt(k, 'Required, level flight', 70, P(70), 'center', [0, 15]);
    const L = H.two ? [['Both engines, take-off', 'aeo'], ['One engine, 30 s', 'o30'], ['One engine, 2 min', 'o2'], ['One engine, continuous', 'oc']] : [['Take-off', 'aeo']]; L.forEach(([n, r], i) => { const p = pLim(H, at, r); lineP(k, [[0, p], [120, p]], i ? col.g : TH.muted, i ? 1.6 : 2, i ? [6, 4] : []); txt(k, n + ' ' + Math.round(p), 118, p, 'right', [0, i === 1 ? -9 : i ? 9 : -9]); });
    const v = clamp(iasKt(S.h), 0, 120); dot(k, v, clamp(S.h.p, 200, 1000), TH.ink, 5); lese(k, c, v => [Math.round(v) + ' kt', Math.round(P(v)) + ' kW required']);
  },
  hover(c) {
    const k = chartBase(c, [0, 10000, 2000], [2600, 5000, 400], 'Pressure altitude, ft', 'Mass, kg'), col = COLN(), dT = S.oat - siteAt().isa, F = (f, r) => [...Array(11)].map((_, i) => [i * 1000, f(i * 1000, 15 - 1.98 * i + dT, r)]), A = F(higeM), B = F(hogeM), D = F(hogeM, 'o30');
    lineP(k, A, col.n, 2.5); lineP(k, B, col.g, 2.5); lineP(k, D, col.r, 2.5); lineP(k, [[0, 3800], [10000, 3800]], TH.muted, 1.5, [5, 4]); txt(k, 'In ground effect', 4300, A[4][1], 'left', [4, -12]); txt(k, 'Out of ground effect', 900, B[1][1], 'left', [0, -12]); txt(k, 'One engine, 30 s, OGE', 200, D[0][1], 'left', [0, 16]); txt(k, 'Max take-off mass', 200, 3800, 'left', [0, -9]); dot(k, S.pa, S.mass, TH.ink, 5);
    lese(k, c, v => [fmt(v) + ' ft', 'IGE ' + fmt(higeM(v, 15 - 1.98 * v / 1000 + dT)) + ' kg', 'OGE ' + fmt(hogeM(v, 15 - 1.98 * v / 1000 + dT)) + ' kg']);
  },
  wat(c) {
    const k = chartBase(c, [-10, 45, 10], [3200, 3850, 100], 'Outside air temperature, °C', 'Category A mass, kg'), col = COLN(); for (const pa of [0, 2000, 4000, 6000, 8000]) { const P = [...Array(12)].map((_, i) => { const t = -10 + i * 5; return [t, watM(pa, t).m]; }), on = pa === Math.round(S.pa / 2000) * 2000; lineP(k, P, on ? col.n : TH.muted, on ? 2.6 : 1.4); txt(k, fmt(pa) + ' ft', 44, P[11][1], 'right', [0, -8]); }
    const w = watM(S.pa, S.oat); lineP(k, [[S.oat, 3200], [S.oat, w.m], [-10, w.m]], col.g, 1.6, [5, 4]); dot(k, S.oat, S.mass, S.mass > w.m ? K.r : '#16a34a', 5); lese(k, c, v => [Math.round(v) + ' °C, ' + fmt(S.pa) + ' ft', fmt(watM(S.pa, v).m) + ' kg']);
  },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * CH_H[c.dataset.ch]); if (c._w !== w || c._d !== d) { c._w = w; c._h2 = h; c._d = d; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); } CHARTS[c.dataset.ch](c); });
}
