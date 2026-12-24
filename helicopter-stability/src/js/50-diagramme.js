// Diagramme (Leinwand), alle aus 05-rechnen.js mit dem laufenden Ablauf als Punkt: Lagewinkel über der Zeit, Hilfen im Vergleich, Knüppel und schnelle Aktuatoren,
// Wachstum der Schwingung über der Geschwindigkeit, Grenzen für Einpiloten-IFR, Kurs, Höhe und Fahrt, Leistungsbedarf.
// Zeigen mit Maus oder Finger: Werte an dieser Stelle. Geschwindigkeitsbilder reagieren auf Antippen.
const CH_H = { lage: 0.6, act: 0.62, vgl: 0.66, spd: 0.72, ifr: 0.8, kurs: 0.6, fahrt: 0.62, power: 0.62 };
const flugT = (R, v) => clamp(v, R.T[0], tMax(R)), gr = v => (v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(Math.abs(v) < 9.95 ? 1 : 0) + '°';
const mCol = m => { const q = CB(); return { off: q.r, hand: q.o, sas: q.a, att: q.g, hov: q.v, cru: q.v }[m]; };
const runde = (v, L) => L.find(x => x >= v) || L[L.length - 1];
const spann = (R, K, f, L) => runde(Math.max(...K.map(k => R[k].reduce((q, x, i) => R.T[i] <= tMax(R) ? Math.max(q, Math.abs(x * f)) : q, 0))) * 1.05, L);
const zieh = (k, R, c, f, col, w, d) => lineP(k, zeit(R, c, f, 300), col, w, d);
// Wachstum je Sekunde (%) der schlechtesten Bewegungsform; über 0 wächst sie
const wachs = (h, v, m) => 100 * (Math.exp(schlimm(h, v, m).re) - 1), osz = (h, v, m) => formen(h, v, m).find(z => z.T) || null;
const t2T = z => { const q = Math.abs(z.t2); return z.re > 1e-4 ? 'doubles in ' + (q > 99 ? '> 99' : q.toFixed(q < 9.95 ? 1 : 0)) + ' s' : 'halves in ' + (q > 99 ? '> 99' : q.toFixed(q < 9.95 ? 1 : 0)) + ' s'; };
const KG = {}, merk = (n, f) => KG[n] || (KG[n] = f());
const SPD = (h, m) => merk('s' + h + m, () => [...Array(21)].map((_, i) => [i * 5, wachs(h, i * 5, m)])), IFR = (h, m) => merk('i' + h + m, () => [0, 20, 40, 60, 80, 100].map(v => [v, osz(h, v, m)]).filter(x => x[1]));
const hilfe2 = () => ['off', 'sas', 'att'].includes(S.mode) ? S.mode : S.mode === 'hand' ? 'off' : 'att';
const CHARTS = {
  lage(c) {
    const R = FL, q = CB(), m = S.cmp && !S.hand ? 0 : 1, Y = spann(R, ['th', 'ph'], 1 / DEG, [10, 20, 30, 60]), k = chartBase(c, zAx(R), [-Y, Y, Y / 2], 'Time, s', 'Angle, °'); lineP(k, [[k.X[0], 0], [k.X[1], 0]], TH.muted, 1.2); zieh(k, R, 'ph', v => v / DEG, q.a, 2.2); zieh(k, R, 'th', v => v / DEG, q.o, 2.8);
    const e = k.X[0] + (k.X[1] - k.X[0]) * 0.03; txt(k, 'Pitch, + nose up', e, Y * 0.86, 'left'); txt(k, 'Bank, + right', e, -Y * 0.86, 'left'); { const g = k.g; g.fillStyle = q.o; g.fillRect(k.x(e) - 10, k.y(Y * 0.86) - 5, 5, 10); g.fillStyle = q.a; g.fillRect(k.x(e) - 10, k.y(-Y * 0.86) - 5, 5, 10); }
    jetzt(k, S.t); dot(k, S.t, clamp(S.h.th / DEG, -Y, Y), q.o, 5); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', 'Pitch ' + gr(h.th / DEG), 'Bank ' + gr(h.ph / DEG)]; });
  },
  vgl(c) {
    const G = [[S.mode, FL], ...VGL()], b = S.view === 'back' || Math.abs(Math.sin(S.dir * DEG)) > 0.8, K = b ? 'ph' : 'th', B = 25, k = chartBase(c, [0, 30, 5], [-B, B, 10], 'Time, s', b ? 'Bank, °' : 'Pitch, °'); lineP(k, [[0, 0], [30, 0]], TH.muted, 1.2);
    for (const [m, R] of G) lineP(k, zeit(R, K, (v, i) => R.T[i] <= R.tEnd ? v / DEG : NaN, 300).filter(p => !isNaN(p[1])), mCol(m), m === S.mode ? 3.4 : 1.9); jetzt(k, Math.min(30, S.t)); G.forEach(([m], i) => { const y = B * (0.9 - i * 0.17); k.g.fillStyle = mCol(m); k.g.fillRect(k.x(0.5), k.y(y) - 2, 12, 4); txt(k, MNAME[m], 0.5, y, 'left', [17, 0]); }); lese(k, c, v => [v.toFixed(1) + ' s', ...G.map(([m, R]) => MNAME[m] + ' ' + (v > R.tEnd ? 'lost' : gr(stateAt(R, v)[K] / DEG)))]);
  },
  act(c) {
    const R = FL, q = CB(), n = S.heli === 'r44' ? 1 : S.lane, L = REG[S.heli].lim[0] * n, Y = spann(R, ['sb', 'eb'], 1, [8, 12, 20, 30]), k = chartBase(c, zAx(R), [-Y, Y, Y / 2], 'Time, s', 'Pitch control, % of travel (+ = forward)'); const ak = !['off', 'hand'].includes(S.mode); if (ak) for (const s of [-1, 1]) lineP(k, [[k.X[0], s * L], [k.X[1], s * L]], q.r, 1.6, [5, 4]); if (ak) txt(k, 'Actuator limit ±' + L + '%', k.X[1], L, 'right', [-2, -9]);
    zieh(k, R, 'sb', v => v, q.o, 2.6); if (ak) zieh(k, R, 'eb', v => v, q.g, 2.4); const e = k.X[0] + (k.X[1] - k.X[0]) * 0.03; [['Stick', q.o, -0.72], ['Series actuator', q.g, -0.9]].slice(0, ak ? 2 : 1).forEach(([t, f, y]) => { k.g.fillStyle = f; k.g.fillRect(k.x(e) - 4, k.y(y * Y) - 2, 12, 4); txt(k, t, e, y * Y, 'left', [13, 0]); });
    jetzt(k, S.t); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', 'Stick ' + h.sb.toFixed(1) + '%', 'Actuator ' + h.eb.toFixed(1) + '%']; });
  },
  spd(c) {
    const q = CB(), m = hilfe2(), k = chartBase(c, [0, 100, 20], [-20, 30, 10], 'Airspeed, kt', 'Growth of the worst motion, % per second'), A = SPD('r44', m), B = SPD('h145', m); flaeche(k, [[0, 0], [100, 0], [100, 30], [0, 30]], q.r, 0.1); flaeche(k, [[0, 0], [100, 0], [100, -20], [0, -20]], q.g, 0.12); lineP(k, [[0, 0], [100, 0]], TH.ink, 1.6); lineP(k, A, q.o, S.heli === 'r44' ? 3.4 : 1.9); lineP(k, B, q.a, S.heli === 'h145' ? 3.4 : 1.9); txt(k, 'grows', 99, 27.5, 'right'); txt(k, 'dies out', 99, -17.5, 'right'); txt(k, 'R44', 12, clamp(A[2][1], -18, 28), 'left', [4, -11]); txt(k, 'H145', 88, clamp(B[17][1], -18, 28), 'right', [-4, -11]);
    dot(k, clamp(S.kt, 0, 100), clamp(wachs(S.heli, S.kt, m), -20, 30), TH.ink, 5.5); lese(k, c, v => { const i = clamp(Math.round(v / 5), 0, 20); return [i * 5 + ' kt, ' + MNAME[m].toLowerCase(), 'R44 ' + t2T(schlimm('r44', i * 5, m)), 'H145 ' + t2T(schlimm('h145', i * 5, m))]; });
  },
  ifr(c) {
    const q = CB(), m = hilfe2(), k = chartBase(c, [0, 30, 5], [-40, 30, 10], 'Period of one swing, s', 'Growth, % per second'), e = s => 100 * (Math.exp(s) - 1), l2 = Math.LN2, P = []; for (let t = 2; t < 5; t += 0.25) P.push([t, e(-l2 / t)]); P.push([4.99, e(-l2 / 5)]); for (let t = 5; t < 10; t += 0.5) P.push([t, e(-l2 / (2 * t))]); P.push([9.99, e(-l2 / 20)], [10, 0], [20, 0], [20.01, e(l2 / 20)], [30, e(l2 / 20)]); flaeche(k, [[0, 30], [0, e(-l2 / 2)], ...P, [30, 30]], q.r, 0.13); flaeche(k, [[0, -40], [0, e(-l2 / 2)], ...P, [30, -40]], q.g, 0.15); lineP(k, P, TH.ink, 2); txt(k, 'Not enough for single-pilot IFR', 29.5, 24, 'right'); txt(k, 'Good enough', 29.5, -30, 'right');
    for (const [v, z] of IFR(S.heli, m)) { const x = clamp(z.T, 0, 30), y = clamp(e(z.re), -40, 30); dot(k, x, y, S.heli === 'r44' ? q.o : q.a, Math.abs(v - S.kt) < 10 ? 6 : 3.5); if (Math.abs(v - S.kt) < 10 || v === 0 || v === 100) txt(k, v + ' kt', x, y, x > 24 ? 'right' : 'left', [x > 24 ? -9 : 9, 0]); }
    lese(k, c, v => { const L = IFR(S.heli, m); if (!L.length) return null; const z = L.reduce((a, b) => Math.abs(b[1].T - v) < Math.abs(a[1].T - v) ? b : a); return [ART[S.heli].n + ', ' + z[0] + ' kt', 'Period ' + z[1].T.toFixed(1) + ' s', t2T(z[1])]; });
  },
  kurs(c) {
    const R = FL, q = CB(), z = S.act === 'hovon' || S.act === 'turn' ? S.hdg : null, f = v => v / DEG, a = [f(Math.min(...R.ps)), f(Math.max(...R.ps)), z === null ? f(R.ps[0]) : z], lo = Math.floor((Math.min(...a) - 8) / 10) * 10, hi = Math.max(lo + 30, Math.ceil((Math.max(...a) + 8) / 10) * 10), k = chartBase(c, zAx(R), [lo, hi, hi - lo > 150 ? 60 : hi - lo > 70 ? 20 : 10], 'Time, s', lo < 0 && Math.min(...a) < -12 ? 'Heading, ° (−60 = 300°)' : 'Heading, °'); if (z !== null) { lineP(k, [[k.X[0], z], [k.X[1], z]], q.v, 2, [6, 4]); txt(k, 'Selected heading', k.X[1], z, 'right', [-2, -10]); }
    zieh(k, R, 'ps', f, q.a, 2.8); jetzt(k, S.t); dot(k, S.t, clamp(f(S.h.ps), lo, hi), TH.ink, 5); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', 'Heading ' + Math.round(f(h.ps)) + '°', 'Bank ' + gr(h.ph / DEG)]; });
  },
  fahrt(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [0, 120, 20], 'Time, s', 'Airspeed kt · height in 10 ft'), hh = v => v / FTM / 10; zieh(k, R, 'h', hh, q.g, 2.4); zieh(k, R, 'V', v => v / KTM, q.o, 2.8); const j = Math.floor(R.n * 0.08); txt(k, 'Height', R.T[j], clamp(hh(R.h[j]), 4, 116), 'left', [0, -11]); txt(k, 'Airspeed', R.T[j], clamp(R.V[j] / KTM, 4, 116), 'left', [0, 12]); lineP(k, [[k.X[0], ART[S.heli].vy], [k.X[1], ART[S.heli].vy]], TH.muted, 1.2, [4, 4]); txt(k, 'Minimum power speed', k.X[1], ART[S.heli].vy, 'right', [-2, -9]); jetzt(k, S.t); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', Math.round(h.V / KTM) + ' kt', Math.round(h.h / FTM) + ' ft']; });
  },
  power(c) {
    const q = CB(), a = ART[S.heli], P = merk('p' + S.heli, () => [...Array(23)].map((_, i) => [i * 5, trimm(a, i * 5 * KTM)[2]])), z = merk('p0' + S.heli, () => P.reduce((x, y) => y[1] < x[1] ? y : x)), lo = Math.floor((z[1] - 6) / 5) * 5, hi = Math.ceil((Math.max(...P.map(p => p[1])) + 4) / 5) * 5, k = chartBase(c, [0, 110, 20], [lo, hi, 5], 'Airspeed, kt', 'Collective for level flight, % more than in the hover'); flaeche(k, [[0, lo], [z[0], lo], [z[0], hi], [0, hi]], q.r, 0.1); lineP(k, P, q.a, 2.8); lineP(k, [[z[0], lo], [z[0], hi]], TH.muted, 1.4, [5, 4]); txt(k, 'Slower needs more', z[0] / 2, hi - 2, 'center'); txt(k, 'Faster needs more', 108, lo + 2, 'right');
    const V = S.h.V / KTM, dc = S.h.sc; dot(k, clamp(V, 0, 110), clamp(dc, lo, hi), q.o, 6); txt(k, 'Now', clamp(V, 0, 110), clamp(dc, lo, hi), 'left', [10, 0]); lese(k, c, v => { const i = clamp(Math.round(v / 5), 0, 22); return [i * 5 + ' kt', Math.round(P[i][1]) + '% against the hover']; });
  },
};
const chX = (c, x, a, b) => a + (x - 46) / (c._w - 58) * (b - a);
const CHTAP = { spd(c, x) { act('kt:' + clamp(Math.round(chX(c, x, 0, 100) / 10) * 10, 0, 100)); }, ifr() {} };
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d || c._n !== c.dataset.ch) { c._w = w; c._h2 = h; c._d = d; c._n = c.dataset.ch; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); c.addEventListener('click', e => { const f = CHTAP[c.dataset.ch], r = c.getBoundingClientRect(); if (f) f(c, e.clientX - r.left, e.clientY - r.top); }); } CHARTS[c.dataset.ch](c); });
}
