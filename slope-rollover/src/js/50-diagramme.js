// Diagramme (Leinwand), alle aus 05-rechnen.js mit dem laufenden Ablauf als Punkt: Cyclic und Rollwinkel über der Zeit, nötiger Ausschlag über der Hangneigung,
// Momente um die Kufe, kritischer Winkel über dem Schub, Rollwinkel gegen Rollrate (wer ist noch zu retten), Reaktionen im Vergleich.
// Zeigen mit Maus oder Finger: Werte an dieser Stelle. Hangneigung, Schub und Rettungskarte reagieren auf Antippen.
const CH_H = { cyc: 0.6, lim: 0.66, mom: 0.7, crit: 0.62, phase: 0.8, rolls: 0.62, load: 0.56 };
const flugT = (R, v) => clamp(v, 0, tMax(R)), gr = v => v.toFixed(Math.abs(v) < 9.95 ? 1 : 0) + '°';
const zRef = () => ({ heli: S.heli, mass: S.mass, wind: S.wind, zo: S.zo });
const KG = {}; const merk = (n, f) => { const k = n + JSON.stringify([zRef(), S.side, S.up, S.delay, Math.round(S.tw * 100)]); return KG[k] || (KG[k] = f()); };
const LIMK = up => merk('lim' + up, () => { const P = []; for (let d = 0; d <= 18; d++) P.push([d, 100 * cycNeed(Object.assign(zRef(), { up }), Math.max(0.01, d)).cyc]); return { P, max: slopeMax(Object.assign(zRef(), { up })) }; });
const PHK = () => merk('ph', () => { const o = Object.assign(zRef(), { side: S.side, slope: 0, trap: 'tie', tw: S.tw, delay: S.delay }), A = [], B = []; for (let r = 0; r <= 30; r += 2.5) { A.push([r, Math.max(0, rateMax(o, r, 'left'))]); B.push([r, Math.max(0, rateMax(o, r, 'low'))]); } return { A, B }; });
const rollF = act => getFlight(flOpt({ act }));
const RACT = [['low', 'Collective down', 'g'], ['left', 'Opposite cyclic only', 'o'], ['none', 'No reaction', 'r']];
const CHARTS = {
  cyc(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [-100, 100, 50], 'Time, s', 'Cyclic, % of travel (up = right)'); for (const y of [-100, 100]) lineP(k, [[k.X[0], y * 0.985], [k.X[1], y * 0.985]], q.r, 2.4); const f = 100 / 20; lineP(k, zeit(R, 'rol', v => v / DEG * f, 300), TH.muted, 2, [5, 4]); lineP(k, zeit(R, 'cyc', v => v * 100, 300), q.a, 2.8);
    txt(k, 'Cyclic', k.X[0] + (k.X[1] - k.X[0]) * 0.82, clamp(R.cyc[Math.floor(R.n * 0.7)] * 100, -88, 88), 'left', [0, -12]); txt(k, 'Roll angle, 100 = 20°', k.X[0] + (k.X[1] - k.X[0]) * 0.55, clamp(R.rol[Math.floor(R.n * 0.55)] / DEG * f, -88, 88), 'left', [0, 13]); jetzt(k, S.t); dot(k, S.t, clamp(S.h.cyc * 100, -100, 100), TH.ink, 5); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', 'Cyclic ' + Math.round(h.cyc * 100) + '%', 'Roll ' + gr(h.rol / DEG), 'Collective ' + Math.round(h.coll * 100) + '%']; });
  },
  lim(c) {
    const q = CB(), k = chartBase(c, [0, 18, 3], [0, 120, 20], 'Slope angle, °', 'Cyclic into the slope, % of travel'), A = LIMK(1), B = LIMK(-1); flaeche(k, [[0, 100], [18, 100], [18, 125], [0, 125]], q.r, 0.2); lineP(k, [[0, 100], [18, 100]], q.r, 1.8); txt(k, 'Cyclic at the stop', 0.3, 110, 'left'); lineP(k, A.P, q.a, S.up > 0 ? 3.2 : 1.8); lineP(k, B.P, q.o, S.up < 0 ? 3.2 : 1.8); const pt = (P, x) => P[Math.round(x)][1]; txt(k, 'Right skid upslope', 11, clamp(pt(A.P, 11), 5, 112), 'left', [6, 16]); txt(k, 'Left skid upslope', 5, clamp(pt(B.P, 5), 5, 112), 'left', [-24, -16]);
    const n = cycNeed(Object.assign(zRef(), { up: S.up }), Math.max(0.01, S.slope)).cyc * 100; dot(k, clamp(S.slope, 0, 18), clamp(n, 0, 119), TH.ink, 5.5); lese(k, c, v => { const i = clamp(Math.round(v), 0, 18); return [i + '° slope', 'Right upslope ' + Math.round(A.P[i][1]) + '%', 'Left upslope ' + Math.round(B.P[i][1]) + '%']; });
  },
  mom(c) {
    const q = CB(), e = envNow(), i = pivI(), s = i ? 1 : -1, T0 = S.tj / 100 * e.W, b = -s * e.a.bm + BLOW * e.w, YM = S.heli === 'h125' ? 36 : 18, k = chartBase(c, [0, 40, 10], [0, YM, YM / 6], 'Roll angle, °', 'Moment about the skid, kNm'), P = [], Q = []; for (let x = 0; x <= 40; x += 1) { const m = momP(e, i, s * x * DEG, T0, b); P.push([x, (m.sum - m.w) / 1000]); Q.push([x, -m.w / 1000]); } const kr = critAng(e, i, T0); flaeche(k, [[kr, 0], [40, 0], [40, YM], [kr, YM]], q.r, 0.16); lineP(k, Q, q.g, 2.8); lineP(k, P, q.a, 2.8); txt(k, 'Weight rights it', 2, Q[2][1], 'left', [0, -13]); txt(k, 'Rotor tips it', 25, clamp(P[25][1], 0.6, YM - 1), 'left', [0, -13]);
    dot(k, kr, clamp(-momP(e, i, s * kr * DEG, T0, b).w / 1000, 0, YM), q.r, 5.5); txt(k, 'Critical ' + Math.round(kr) + '°', kr, YM * 0.92, kr > 26 ? 'right' : 'left', [kr > 26 ? -6 : 6, 0]); if (S.kind === 'roll' || S.kind === 'lift') { const w = clamp(s * S.h.rol / DEG, 0, 40); lineP(k, [[w, 0], [w, YM]], TH.ink, 1.4); }
    lese(k, c, v => { const m = momP(e, i, s * v * DEG, T0, b); return [gr(v), 'Weight ' + (-m.w / 1000).toFixed(1) + ' kNm', 'Rotor ' + ((m.sum - m.w) / 1000).toFixed(1) + ' kNm']; });
  },
  crit(c) {
    const q = CB(), e = envNow(), k = chartBase(c, [0, 110, 20], [0, 45, 10], 'Rotor thrust, % of weight', 'Critical angle, °'), f = i => [...Array(23)].map((_, j) => [j * 5, critAng(e, i, j * 0.05 * e.W)]), A = f(1), B = f(0); lineP(k, [[0, statCrit(e)(pivI())], [110, statCrit(e)(pivI())]], TH.muted, 1.4, [5, 4]); txt(k, 'Static rollover angle, rotor stopped', 108, statCrit(e)(pivI()), 'right', [0, -10]); lineP(k, A, q.a, pivI() ? 3.2 : 1.8); lineP(k, B, q.o, pivI() ? 1.8 : 3.2); { const u = A[18][1] < B[18][1]; txt(k, u ? 'Right skid' : 'Left skid', 44, (u ? A : B)[9][1], 'left', [-20, 15]); txt(k, u ? 'Left skid' : 'Right skid', 88, (u ? B : A)[17][1], 'left', [0, -13]); }
    dot(k, S.tj, critAng(e, pivI(), S.tj / 100 * e.W), TH.ink, 5.5); lese(k, c, v => [Math.round(v) + '% thrust', 'Right skid ' + gr(critAng(e, 1, v / 100 * e.W)), 'Left skid ' + gr(critAng(e, 0, v / 100 * e.W))]);
  },
  phase(c) {
    const q = CB(), K = PHK(), k = chartBase(c, [0, 30, 5], [0, 60, 10], 'Roll angle, °', 'Roll rate, °/s'); flaeche(k, [[0, 0], [30, 0], [30, 60], [0, 60]], q.r, 0.2); flaeche(k, [[0, 0], ...K.B, [30, 0]], TH.bg, 1); flaeche(k, [[0, 0], ...K.B, [30, 0]], q.o, 0.3); flaeche(k, [[0, 0], ...K.A, [30, 0]], TH.bg, 1); flaeche(k, [[0, 0], ...K.A, [30, 0]], q.g, 0.34); lineP(k, K.B, q.o, 2.2); lineP(k, K.A, q.g, 2.2); txt(k, 'Too late', 21, 46, 'left'); txt(k, 'Only collective down', 5.4, 17.5, 'left'); txt(k, 'Cyclic is enough', 0.4, 3.5, 'left');
    if (S.kind === 'state') { const L = [], s = S.side, i1 = Math.min(FL.n - 1, Math.round(S.t / FL.dt)); for (let i = 0; i <= i1; i++) L.push([s * FL.rol[i] / DEG, s * FL.p[i] / DEG]); if (L.length > 1) lineP(k, L, TH.ink, 2); dot(k, S.r0, S.p0, q.a, 5); dot(k, clamp(s * S.h.rol / DEG, 0, 30), clamp(s * S.h.p / DEG, 0, 60), TH.ink, 5); }
    lese(k, c, v => { const at = P => { const i = clamp(Math.floor(v / 2.5), 0, 11), u = v / 2.5 - i; return lerp(P[i][1], P[i + 1][1], u); }; return [gr(v), 'Cyclic up to ' + Math.round(at(K.A)) + '°/s', 'Collective up to ' + Math.round(at(K.B)) + '°/s']; });
  },
  rolls(c) {
    const q = CB(), s = S.side, F = RACT.map(r => [r, rollF(r[0])]), t0 = Math.max(0, (F[0][1].tOn || 2) - 1), k = chartBase(c, [0, 4, 1], [0, 50, 10], 'Time, s', 'Roll angle, °'); for (const [[a, n, f], R] of F) { const P = []; for (let i = 0; i < R.n; i += 2) { const t = R.T[i] - t0; if (t >= 0 && t <= 4) P.push([t, clamp(s * R.rol[i] / DEG, 0, 50)]); } lineP(k, P, q[f], S.act === a ? 3.6 : 1.9); }
    const re = (F[0][1].tRe || 0) - t0; if (re > 0) { lineP(k, [[re, 0], [re, 50]], TH.muted, 1.2, [4, 3]); txt(k, 'Reaction', re, 47, 'right', [-4, 0]); } { const wo = (R, w) => { const i = R.rol.findIndex((r, j) => R.T[j] > (R.tRe || 0) && s * r / DEG > w); return i < 0 ? null : R.T[i] - t0; }, no = wo(F[2][1], 38), cy = wo(F[1][1], 24); if (F[0][1].end === 'rolled') txt(k, 'Too late: nothing helps', 2.05, 8, 'left'); else txt(k, 'Collective down', 2.6, 4, 'left', [0, -4]); if (F[0][1].end !== 'rolled' && no !== null && no < 3.4) txt(k, 'No reaction', no, 38, 'right', [-7, 0]); if (F[0][1].end !== 'rolled' && cy !== null && cy < 4) txt(k, 'Cyclic only', cy, 24, cy > 2.8 ? 'right' : 'left', [cy > 2.8 ? -7 : 7, 0]); } jetztRel(k, S.t - t0); dot(k, S.t - t0, clamp(s * S.h.rol / DEG, 0, 50), TH.ink, 5); lese(k, c, v => [v.toFixed(1) + ' s', ...F.map(([[, n], R]) => n + ' ' + gr(clamp(s * stateAt(R, v + t0).rol / DEG, 0, 60)))]);
  },
  load(c) {
    const R = FL, q = CB(), W = R.e.W, hi = R.pk > 1.25 ? [0, 300, 100] : [0, 125, 25], k = chartBase(c, zAx(R), hi, 'Time, s', 'Load, % of weight'); lineP(k, zeit(R, 'TR', v => v / W * 100, 300), q.a, 2.6); lineP(k, zeit(R, S.up > 0 ? 'FR' : 'FL', v => Math.max(0, v / W * 100), 900), q.g, 2.2); lineP(k, zeit(R, S.up > 0 ? 'FL' : 'FR', v => Math.max(0, v / W * 100), 900), q.o, 2.2); txt(k, 'Rotor thrust', k.X[0] + (k.X[1] - k.X[0]) * 0.04, 100, 'left', [0, -12]); { const j = Math.max(0, R.n - 8), u = Math.max(0, R[S.up > 0 ? 'FR' : 'FL'][j] / W * 100), v = Math.max(0, R[S.up > 0 ? 'FL' : 'FR'][j] / W * 100), o = u > v ? -1 : 1, B = flach() ? ['Right skid', 'Left skid'] : laengs() ? (S.up > 0 ? ['Front', 'Rear'] : ['Rear', 'Front']) : ['Upslope skid', 'Downslope skid']; if (u + v > 8) { txt(k, B[0], R.T[j], clamp(u, 0, hi[1] * 0.9), 'right', [-26, 12 * o]); txt(k, B[1], R.T[j], clamp(v, 0, hi[1] * 0.9), 'right', [-26, -12 * o]); } } jetzt(k, S.t); lese(k, c, v => { const h = stateAt(R, flugT(R, v)), u = S.up > 0; return [v.toFixed(1) + ' s', 'Thrust ' + Math.round(h.T / W * 100) + '%', 'Upslope skid ' + Math.round(Math.max(0, (u ? h.FR : h.FL) / W * 100)) + '%', 'Downslope skid ' + Math.round(Math.max(0, (u ? h.FL : h.FR) / W * 100)) + '%']; });
  },
};
const jetztRel = (k, t) => { if (t >= k.X[0] && t <= k.X[1]) jetzt(k, t); };
const chX = (c, x, a, b) => a + (x - 46) / (c._w - 58) * (b - a);
const CHTAP = {
  lim(c, x) { const v = Math.round(clamp(chX(c, x, 0, 18), 1, 16)); act('slope:' + v); },
  crit(c, x) { S.tj = clamp(Math.round(chX(c, x, 0, 110) / 5) * 5, 0, 110); drawCharts(true); if (LES) LES.refresh(); },
  mom(c, x) { }, phase(c, x, y) { const r = clamp(chX(c, x, 0, 30), 0, 30), p = clamp((c._h2 - 34 - y) / (c._h2 - 54) * 60, 0, 60); act('st:' + r.toFixed(1) + ',' + Math.round(p)); },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d || c._n !== c.dataset.ch) { c._w = w; c._h2 = h; c._d = d; c._n = c.dataset.ch; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); c.addEventListener('click', e => { const f = CHTAP[c.dataset.ch], r = c.getBoundingClientRect(); if (f) f(c, e.clientX - r.left, e.clientY - r.top); }); } CHARTS[c.dataset.ch](c); });
}
