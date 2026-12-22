// Diagramme (Leinwand): Karte der Sinkflüge, Höhe über Zeit, Gieren, Anstellwinkel über den Umlauf, Grenzfahrt, Drehzahl, Lastvielfaches, Überrollen, Leistung.
// Alle aus 05-rechnen.js, mit dem laufenden Flug als Punkt. Zeigen mit Maus oder Finger: Werte an dieser Stelle.
const CH_H = { vrs: 0.78, cmp: 0.6, yaw: 0.6, blade: 0.62, vne: 0.62, nr: 0.58, load: 0.58, roll: 0.58, power: 0.62 };
function chartBase(c, X, Y0, xl, yl) {
  const w = c._w, h = c._h2, g = c.getContext('2d'), L = 46, B = 34, Tt = 20, Rr = 12, x = v => L + (v - X[0]) / (X[1] - X[0]) * (w - L - Rr), y = v => h - B - (v - Y0[0]) / (Y0[1] - Y0[0]) * (h - B - Tt);
  g.setTransform(c._d, 0, 0, c._d, 0, 0); g.clearRect(0, 0, w, h); g.font = '500 11px Inter, system-ui, sans-serif'; g.lineWidth = 1; g.strokeStyle = TH.grid; g.fillStyle = TH.muted; g.textBaseline = 'middle';
  for (let v = Math.ceil(Y0[0] / Y0[2]) * Y0[2]; v <= Y0[1] + 1e-6; v += Y0[2]) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(w - Rr, y(v)); g.stroke(); g.textAlign = 'right'; g.fillText(Y0[2] < 1 ? v.toFixed(1).replace('-', '\u2212') : fmt(v), L - 6, y(v)); }
  g.textBaseline = 'top'; for (let v = Math.ceil(X[0] / X[2]) * X[2]; v <= X[1] + 1e-6; v += X[2]) { const e = x(v) + g.measureText(fmt(v)).width / 2 > w - 3; g.textAlign = e ? 'right' : 'center'; g.fillText(fmt(v), e ? w - 3 : x(v), h - B + 6); } g.textAlign = 'right'; g.fillText(xl, w - Rr, h - 13); g.textAlign = 'left'; g.fillText(yl, 4, 3);
  return { g, x, y, w, h, L, B, T: Tt, R: Rr, X, Y: Y0 };
}
const lineP = (k, P, c, w, dash) => { const g = k.g; g.save(); g.beginPath(); g.rect(k.L, k.T - 4, k.w - k.L - k.R, k.h - k.B - k.T + 6); g.clip(); g.strokeStyle = c; g.lineWidth = w || 2; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(k.x(a), k.y(b)) : g.moveTo(k.x(a), k.y(b))); g.stroke(); g.restore(); };
const dot = (k, a, b, c, r) => { const g = k.g; if (a < k.X[0] - 1e-6 || a > k.X[1] + 1e-6 || b < k.Y[0] - 1e-6 || b > k.Y[1] + 1e-6) return; g.fillStyle = TH.bg; g.beginPath(); g.arc(k.x(a), k.y(b), (r || 5) + 2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(k.x(a), k.y(b), r || 5, 0, TAU); g.fill(); };
const txt = (k, s, a, b, al, o) => { const g = k.g; g.font = '600 11px Inter, system-ui, sans-serif'; const w = g.measureText(s).width, X = clamp(k.x(a) + (o ? o[0] : 0), k.L + (al === 'right' ? w : al === 'center' ? w / 2 : 0), k.w - k.R - (al === 'right' ? 0 : al === 'center' ? w / 2 : w)); g.fillStyle = TH.bg; g.globalAlpha = 0.78; g.fillRect(X - (al === 'right' ? w : al === 'center' ? w / 2 : 0) - 2, k.y(b) + (o ? o[1] : 0) - 7, w + 4, 14); g.globalAlpha = 1; g.fillStyle = TH.ink; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, X, k.y(b) + (o ? o[1] : 0)); };
// Senkrechte Leselinie mit Werten
function lese(k, c, f) { if (c._hx === undefined || c._hx === null) return; const v = k.X[0] + (c._hx - k.L) / (k.w - k.L - k.R) * (k.X[1] - k.X[0]); if (v < k.X[0] || v > k.X[1]) return; const s = f(v); if (!s) return; const g = k.g; g.strokeStyle = TH.muted; g.lineWidth = 1; g.beginPath(); g.moveTo(k.x(v), k.T); g.lineTo(k.x(v), k.h - k.B); g.stroke(); g.font = '600 11px Inter, system-ui, sans-serif'; const w = Math.max(...s.map(t => g.measureText(t).width)) + 14, X = k.x(v) + 8 + w > k.w - k.R ? k.x(v) - 8 - w : k.x(v) + 8; g.fillStyle = TH.bg; g.strokeStyle = TH.grid; g.beginPath(); g.rect(X, k.T + 2, w, s.length * 15 + 8); g.fill(); g.stroke(); g.fillStyle = TH.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; s.forEach((t, i) => g.fillText(t, X + 7, k.T + 14 + i * 15)); }
const CB = () => isDark() ? { a: '#4c8df5', r: '#f0596c', g: '#2fbf68', o: '#ff8a2a', v: '#a78bfa' } : { a: '#1d6fe0', r: '#d6243c', g: '#148a42', o: '#e05a00', v: '#7c3aed' };
const zeit = (R, k, f, n) => { const o = [], m = Math.max(1, Math.floor(R.n / (n || 160))); for (let i = 0; i < R.n; i += m) o.push([R.T[i], f(R[k][i], i)]); return o; };
const jetzt = (k, t) => { const g = k.g; g.strokeStyle = TH.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(k.x(t), k.T); g.lineTo(k.x(t), k.h - k.B); g.stroke(); };
const flaeche = (k, P, c, a) => { const g = k.g; g.save(); g.beginPath(); g.rect(k.L, k.T - 4, k.w - k.L - k.R, k.h - k.B - k.T + 6); g.clip(); g.fillStyle = c; g.globalAlpha = a; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(k.x(x), k.y(y)) : g.moveTo(k.x(x), k.y(y))); g.fill(); g.restore(); };
const tMax = R => Math.max(10, S.hand ? R.T[R.n - 1] || 10 : R.tEnd), tMin = R => S.hand ? Math.max(0, tMax(R) - 40) : 0, tSchritt = d => d > 24 ? 10 : d > 12 ? 5 : 2;
const zAx = R => { const a = tMin(R), b = tMax(R); return [a, b, tSchritt(b - a)]; };
const CHARTS = {
  vrs(c) {
    const k = chartBase(c, [0, 60, 10], [-3500, 500, 500], 'Airspeed, kt', 'Vertical speed, ft/min'), q = CB(), at = siteAt(), vh = vhOf(S.mass * G, at.rho), e = Math.sqrt(at.sig), P = [], H = [];
    for (let i = 0; i <= 48; i++) { const a = PI / 2 - i / 48 * PI, m = 0.95 * Math.cos(a), x = -1 + 0.58 * Math.sin(a); P.push([m * vh * e / KTM, x * vh * FPM]); H.push([m * vh * 0.62 * e / KTM, (-1 + (0.58 * Math.sin(a)) * 0.62) * vh * FPM]); }
    flaeche(k, P, q.o, 0.28); flaeche(k, H, q.r, 0.4); lineP(k, P, q.o, 2); txt(k, 'Vortex ring', 3, -vh * FPM, 'left'); txt(k, 'Autorotation', 34, -1.95 * vh * FPM, 'left'); txt(k, 'Normal approach', 58, -330, 'right'); lineP(k, [[0, -500], [30, -500], [30, 500]], q.g, 1.6, [5, 4]);
    const R = FL, i1 = S.hand ? R.n - 1 : Math.min(R.n - 1, Math.round(S.t / R.dt)), L = []; for (let i = Math.max(0, i1 - 900); i <= i1; i += 6) L.push([R.V[i] * e / KTM, R.vy[i] * FPM]); if (L.length > 1) lineP(k, L, q.a, 2.2); dot(k, clamp(iasKt(S.h), 0, 60), clamp(S.h.vy * FPM, -3500, 500), S.h.I > 0.15 ? q.r : TH.ink, 5.5);
    lese(k, c, v => { const m = v * KTM / e / vh; return [Math.round(v) + ' kt', m >= 0.95 ? 'no vortex ring' : 'ring from ' + fmt((1 - 0.58 * Math.sqrt(1 - m * m / 0.9025)) * vh * FPM) + ' ft/min']; });
  },
  cmp(c) {
    const q = CB(), Rs = [['none', 'Nothing', TH.muted], ['pull', 'More collective', q.r], ['auto', 'Autorotation', q.v], ['fwd', 'Forward cyclic', q.a], ['vui', 'Vuichard', q.g]].map(([r, n, f]) => [getFlight(flOpt({ kind: 'vrs', react: r, h0: 1100 })), n, f, r]), t0 = Rs[3][0].tRe || 9, k = chartBase(c, [0, 16, 4], [-600, 50, 100], 'Seconds after the reaction', 'Height, ft');
    Rs.forEach(([R, n, f, r]) => { const h0 = stateAt(R, t0).h, P = []; for (let t = t0; t <= Math.min(R.tEnd, t0 + 16); t += 0.25) P.push([t - t0, (stateAt(R, t).h - h0) / FTM]); lineP(k, P, f, r === S.react ? 3.4 : 1.8); const e = P[P.length - 1]; if (r !== 'none') { const j = { pull: 9, auto: 9.5, fwd: 13, vui: 12 }[r], y = P[Math.min(P.length - 1, j * 4)]; txt(k, n + (R.tOut ? ' \u2212' + Math.round(R.loss / FTM) + ' ft' : ''), Math.min(j, e[0]), Math.max(-570, y[1]), 'center', [0, { pull: 10, auto: 12, fwd: 12, vui: -10 }[r]]); } });
    if (S.kind === 'vrs' && S.t > t0 && FL.tRe !== null) dot(k, clamp(S.t - t0, 0, 16), clamp((S.h.h - stateAt(FL, t0).h) / FTM, -600, 50), TH.ink, 5);
  },
  yaw(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [-100, 100, 50], 'Time, s', 'Yaw rate °/s · pedal %'), s = mir() ? -1 : 1; lineP(k, zeit(R, 'ped', v => v * 100 * s), q.o, 2.2); lineP(k, zeit(R, 'r', v => v / DEG * s), q.a, 2.6); jetzt(k, S.t); const P = zeit(R, 'r', v => v / DEG * s), j = P[Math.floor(P.length * 0.8)] || [0, 0]; txt(k, 'Yaw rate', j[0], clamp(j[1], -90, 90), 'center', [0, -12]); const Q = zeit(R, 'ped', v => v * 100 * s), i = Q[Math.floor(Q.length * 0.3)] || [0, 0]; txt(k, mir() ? 'Right pedal' : 'Left pedal', i[0], clamp(i[1], -90, 90), 'center', [0, 13]);
    lese(k, c, v => { const h = stateAt(R, clamp(v, 0, tMax(R))); return [v.toFixed(1) + ' s', fmt(Math.abs(h.r / DEG)) + '°/s', 'pedal ' + Math.round(h.ped * 100) + '%']; });
  },
  blade(c) {
    const k = chartBase(c, [0, 360, 90], [-4, 20, 4], 'Blade position (0° = over the tail)', 'Angle of attack, °'), q = CB(), B = betNow(); flaeche(k, [[0, STALL], [360, STALL], [360, 20], [0, 20]], q.r, 0.2); flaeche(k, [[180, -4], [360, -4], [360, 20], [180, 20]], TH.muted, 0.1); txt(k, 'Stalled', 4, 18.4, 'left'); txt(k, 'Advancing', 90, -3, 'center'); txt(k, 'Retreating', 270, -3, 'center');
    [[0.95, q.a, 2.8], [0.75, q.g, 2], [0.55, q.o, 2]].forEach(([r, f, w]) => { const P = []; for (let a = 0; a <= 360; a += 4) { const v = aoaAt(B, r, a * DEG); P.push([a, v === -99 ? 20 : clamp(v, -6, 24)]); } lineP(k, P, f, w); }); txt(k, 'Tip', 150, aoaAt(B, 0.95, 150 * DEG), 'center', [0, -10]); txt(k, 'Mid-blade', 30, aoaAt(B, 0.55, 30 * DEG), 'center', [0, 11]);
    const a = ((rotA / DEG) % 360 + 360) % 360; if (S.rate < 1 || !S.play) for (const e of [0, 180]) { const p = (a + e) % 360; dot(k, p, clamp(aoaAt(B, 0.95, p * DEG), -4, 20), TH.ink, 4); }
  },
  vne(c) {
    const k = chartBase(c, [0, 10000, 2000], [60, 160, 20], 'Pressure altitude, ft', 'Airspeed, kt'), q = CB(), dT = S.oat - (15 - 1.98 * S.pa / 1000); [[900, q.g], [1000, q.a], [1134, q.r]].forEach(([m, f]) => { const P = []; for (let h = 0; h <= 10000; h += 2000) P.push([h, vSt(m, h, Math.round(15 - 1.98 * h / 1000 + dT))]); lineP(k, P, f, Math.abs(m - S.mass) < 40 ? 3 : 1.8); txt(k, fmt(m) + ' kg', 7600, P[4][1] + 2, 'left', [0, -4]); });
    lineP(k, [[0, 130], [600, 130]], TH.ink, 3); txt(k, 'VNE 130 kt, light, sea level', 700, 130, 'left', [2, 0]); dot(k, S.pa, clamp(iasKt(S.h), 60, 160), S.h.sf > 0.1 ? q.r : TH.ink, 5.5); lese(k, c, v => { const h = Math.round(v / 1000) * 1000; return [fmt(h) + ' ft', fmt(S.mass) + ' kg: stall from ' + fmt(vSt(S.mass, h, Math.round(15 - 1.98 * h / 1000 + dT))) + ' kt']; });
  },
  nr(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [50, 110, 10], 'Time, s', 'Rotor speed, %'); flaeche(k, [[0, 50], [k.X[1], 50], [k.X[1], 80], [0, 80]], q.r, 0.16); lineP(k, [[0, 97], [k.X[1], 97]], q.o, 1.6, [5, 4]); txt(k, 'Low RPM horn 97%', k.X[1], 97, 'right', [-2, -9]); lineP(k, zeit(R, 'coll', v => 50 + v * 60), TH.muted, 1.8, [3, 3]); lineP(k, zeit(R, 'nr', v => v), q.a, 2.8); txt(k, 'Collective', k.X[1] * 0.3, 50 + (stateAt(R, k.X[1] * 0.3).coll) * 60, 'left', [4, 12]); txt(k, 'Danger of rotor stall', k.X[1] * 0.02, 54, 'left'); jetzt(k, S.t); dot(k, S.t, clamp(S.h.nr, 50, 110), TH.ink, 5);
    lese(k, c, v => { const n = stateAt(R, clamp(v, 0, tMax(R))).nr; return [Math.round(n) + '% rotor speed', Math.round(Math.pow(n / 102, 2) * 100) + '% of the lift']; });
  },
  load(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [-0.5, 2, 0.5], 'Time, s', 'Load factor, g'); flaeche(k, [[0, -0.5], [k.X[1], -0.5], [k.X[1], 0.5], [0, 0.5]], q.r, 0.18); txt(k, 'Low-g', k.X[1] * 0.02, -0.3, 'left'); lineP(k, zeit(R, 'g', v => clamp(v, -0.5, 2), 400), q.a, 2.8); jetzt(k, S.t); dot(k, S.t, clamp(S.h.g, -0.5, 2), TH.ink, 5); lese(k, c, v => { const h = stateAt(R, clamp(v, 0, tMax(R))); return [h.g.toFixed(2) + ' g', 'bank ' + fmt(Math.abs(h.rol / DEG)) + '°']; });
  },
  roll(c) {
    const q = CB(), k = chartBase(c, [20, 100, 20], [0, 40, 10], 'Rotor thrust, % of weight', 'Tilt, °'), P = [], b = 0.7 * D2, f = u => rollCrit(S.mass, u / 100 * S.mass * G, b); for (let u = 20; u <= 100; u += 2) P.push([u, Math.min(41, f(u))]); flaeche(k, [...P, [100, 41], [20, 41]], q.r, 0.2); lineP(k, P, q.r, 2.6); txt(k, 'Rolls on by itself', 97, 34, 'right'); txt(k, 'Falls back', 26, 6, 'left');
    if (S.kind === 'roll') { const L = [], i1 = Math.min(FL.n - 1, Math.round(S.t / FL.dt)); for (let i = 0; i <= i1; i += 2) L.push([FL.g[i] * 100, FL.rol[i] / DEG]); lineP(k, L, q.a, 2.4); dot(k, clamp(S.h.g * 100, 20, 100), clamp(Math.abs(S.h.rol / DEG), 0, 40), TH.ink, 5.5); } lese(k, c, v => [Math.round(v) + '% thrust', 'critical at ' + (f(v) >= 59 ? 'over 40' : Math.round(f(v))) + '°']);
  },
  power(c) {
    const at = siteAt(), Pm = pMax(at, 102), k = chartBase(c, [0, 120, 20], [40, 130, 20], 'Airspeed, kt', 'Power, % of available'), q = CB(), P = (v, h) => trim(at, S.mass, v * KTM / Math.sqrt(at.sig), 0, h).P / Pm * 100; flaeche(k, [[0, 100], [120, 100], [120, 130], [0, 130]], q.r, 0.16); lineP(k, [[0, 100], [120, 100]], q.r, 2); txt(k, 'Available', 118, 100, 'right', [0, -9]); const L = h => [...Array(41)].map((_, i) => [i * 3, P(i * 3, h)]); lineP(k, L(1), q.g, 2); lineP(k, L(), q.a, 2.8); txt(k, 'Out of ground effect', 14, P(14), 'left', [6, -8]); txt(k, 'Near the ground', 2, P(2, 1), 'left', [0, 13]); dot(k, clamp(iasKt(S.h), 0, 120), clamp(S.h.P / Pm * 100, 40, 130), TH.ink, 5.5);
    lese(k, c, v => [Math.round(v) + ' kt', Math.round(P(v)) + '% needed']);
  },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d) { c._w = w; c._h2 = h; c._d = d; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); } CHARTS[c.dataset.ch](c); });
}
