// Diagramme (Leinwand), alle aus 05-rechnen.js mit dem laufenden Ablauf als Punkt: Schaukeln über der Zeit, Winkel der Blätter, Spur des Rotorschwerpunkts,
// Frequenzen über der Drehzahl, Wachstum über der Drehzahl und über der Grösse des Stosses, Karte der beiden Dämpfer.
// Zeigen mit Maus oder Finger: Werte an dieser Stelle. Frequenzen, Wachstum und Karte reagieren auf Antippen.
const CH_H = { rock: 0.6, lag: 0.62, trace: 0.86, freq: 0.72, grow: 0.62, trig: 0.62, map: 0.78, load: 0.56 };
const FC = i => [CB().a, CB().o, CB().g, CB().v][i], KG2 = {}, merk = (n, o, f) => { const k = n + JSON.stringify(o); return KG2[k] || (KG2[k] = f()); };
const NRS = [...Array(48)].map((_, i) => 0.2 + i * 0.02);                                   // 20 … 114 %
const growK = o => merk('g', o, () => NRS.map(n => [n * 100, grow(o, n)])), bandK = o => merk('b', o, () => band(o, 0.2, 1.14)), freqB = o => merk('f', o, () => bodyF(o).slice(0, 2));
const trigK = (o, nr) => merk('t' + Math.round(nr * 100), o, () => [...Array(25)].map((_, i) => [i / 2, growAt(o, nr, i / 2)]));
const mapK = (heli, nr, one) => merk('m', [heli, Math.round(nr * 50), one], () => { const L = []; for (let j = 0; j <= 14; j++) { const r = []; for (let i = 0; i <= 14; i++) { const g = Math.max(0.05, i / 14); r.push(grow({ heli, one, lag: Math.max(0.02, j / 14), gear: g, hart: hartOf(g) }, nr)); } L.push(r); } return L; });
const nrNow = () => S.h ? S.h.nr : S.nr, zNow = () => AX().starr ? 0 : Math.max(...S.h.ze.map(Math.abs)) / DEG;
const OKO = () => ({ heli: S.heli, lag: 1, gear: 1, one: false, hart: 0 });
const zeitX = R => [0, Math.max(4, Math.ceil(flEnd())), flEnd() > 12 ? 4 : 2];
// Beim Selbst-Reagieren und bei offener Frage zeigt das Diagramm nur, was schon geschehen ist
const offen = () => !!((S.hand && !S.over) || S.ask), bisT = R => offen() ? Math.min(R.n, Math.round(S.t / R.dt) + 1) : R.n;
const flugT = v => clamp(v, 0, offen() ? S.t : flEnd());
const CHARTS = {
  rock(c) {
    const R = FL, q = CB(), zu = R.end === 'broken' && (!offen() || S.t > R.tEnd), X = offen() ? [0, S.t > 16 ? 24 : 16, 4] : zeitX(R), hi = offen() ? 5 : R.end === 'broken' ? 10 : Math.max(2, Math.ceil(Math.min(10, R.amax))), k = chartBase(c, X, [-hi, hi, hi > 5 ? 5 : hi > 2 ? 2 : 1], 'Time, s', 'Rocking, ° (up = right side down)'), P = [], m = Math.max(1, Math.floor(R.n / 1400)); if (zu) flaeche(k, [[R.tEnd, -hi], [X[1], -hi], [X[1], hi], [R.tEnd, hi]], q.r, 0.16);
    for (let i = 0; i < bisT(R); i += m) P.push([R.T[i], clamp(R.ph[i] / DEG, -hi, hi)]); lineP(k, P, q.a, 1.8); const v = (t, s, hh) => { if (t === null || t === undefined || t > X[1]) return; lineP(k, [[t, -hi], [t, hi]], TH.muted, 1.2, [4, 3]); txt(k, s, t, hi * (hh || 0.88), 'left', [4, 0]); }; v(R.M.touch || R.M.push, R.M.touch ? 'Touchdown' : 'Shock'); if (R.tAct !== null && R.tAct !== undefined) v(R.tAct, 'Reaction', R.tAct - (R.M.touch || R.M.push || 0) < X[1] * 0.22 ? 0.66 : 0.88); if (zu) txt(k, 'Breaks up', R.tEnd, -hi * 0.85, R.tEnd > X[1] * 0.75 ? 'right' : 'left', [6, 0]);
    jetzt(k, S.t); dot(k, S.t, clamp(S.h.ph / DEG, -hi, hi), TH.ink, 5); lese(k, c, v2 => { const h = stateAt(R, flugT(v2)); return [v2.toFixed(1) + ' s', 'Roll ' + (h.ph / DEG).toFixed(1) + '°', 'Rotor ' + Math.round(h.nr * 100) + '%']; });
  },
  lag(c) {
    const R = FL, X = offen() ? [0, S.t > 16 ? 24 : 16, 4] : zeitX(R), k = chartBase(c, X, [-15, 15, 5], 'Time, s', 'Lead (+) and lag (−), °'), n = R.a.N, m = Math.max(1, Math.floor(R.n / 1400)); if (R.a.starr) { txt(k, 'No lead-lag hinge: the blades cannot swing', X[1] / 2, 2, 'center'); return; }
    for (let j = 0; j < n; j++) { const P = []; for (let i = 0; i < bisT(R); i += m) P.push([R.T[i], clamp(R.Z[i][j] / DEG, -15, 15)]); lineP(k, P, FC(j), 1.7); } jetzt(k, S.t); S.h.ze.forEach((z, j) => dot(k, S.t, clamp(z / DEG, -15, 15), FC(j), 4)); lese(k, c, v => { const h = stateAt(R, flugT(v)); return [v.toFixed(1) + ' s', ...h.ze.map((z, j) => 'Blade ' + (j + 1) + ' ' + (z / DEG).toFixed(1).replace('-', '−') + '°')]; });
  },
  trace(c) {
    const a = AX(), q = CB(), M = a.R > 6 ? 40 : 20, w = c._w - 58, h = c._h2 - 54, f = w / h, k = chartBase(c, [-M * f, M * f, M / 2], [-M, M, M / 2], 'To the right, cm', 'Rotor CG from above, cm (up = nose)'); for (const r of [M / 2, M]) lineP(k, [...Array(61)].map((_, i) => [r * Math.cos(i / 60 * TAU), r * Math.sin(i / 60 * TAU)]), TH.grid, 1.2);
    if (a.starr) { txt(k, 'Stays on the mast', 0, M * 0.2, 'center'); dot(k, 0, 0, q.g, 6); return; } const P = [], t1 = Math.min(S.t, FL.tEnd); for (let i = 400; i >= 0; i--) { const t = t1 - i * 0.004; if (t > 0.02) { const g = cgAt(t); P.push([g[1] * 100, g[0] * 100]); } }
    for (let i = 1; i < P.length; i++) { k.g.globalAlpha = 0.15 + 0.85 * i / P.length; lineP(k, [P[i - 1], P[i]], '#e0246e', 2); } k.g.globalAlpha = 1; dot(k, 0, 0, TH.muted, 3); txt(k, 'Mast', 0, 0, 'left', [8, 10]); const g = cgOf(a, S.h.psi, S.h.ze); dot(k, clamp(g[1] * 100, -M * f, M * f), clamp(g[0] * 100, -M, M), '#e0246e', 6);
  },
  freq(c) {
    const o = dampOpt(), a = AX(), q = CB(), top = Math.max(6, Math.ceil(a.om / ZPI)), k = chartBase(c, [0, 115, 20], [0, top, 2], 'Rotor speed, %', 'Frequency, Hz'), B = bandK(o), F = freqB(o); if (B) { flaeche(k, [[B[0] * 100, 0], [B[1] * 100, 0], [B[1] * 100, top], [B[0] * 100, top]], q.r, 0.16); txt(k, 'Builds up', (B[0] + B[1]) * 50, top * 0.95, 'center'); }
    F.forEach((f, i) => { lineP(k, [[0, f], [115, f]], q.g, 2.4); txt(k, i ? 'Rocking, second form' : 'Rocking on the gear', 2, f, 'left', [0, -10]); }); if (!a.starr) { const P = [], Q = []; for (let n = 0; n <= 115; n += 2.5) { P.push([n, lagF(a, n / 100)[0]]); Q.push([n, lagF(a, n / 100)[2]]); } lineP(k, Q, TH.muted, 1.4, [5, 4]); lineP(k, P, q.a, 3); const at = 78; txt(k, 'Rotor', at - 22, lagF(a, (at - 22) / 100)[2], 'right', [-6, -8]); txt(k, 'Slow whirl of the blades', 113, lagF(a, 1.05)[0], 'right', [0, 34]); } else txt(k, 'No blade swing, no second rhythm', 57, top * 0.6, 'center');
    const n = clamp(nrNow() * 100, 0, 115); lineP(k, [[n, 0], [n, top]], TH.ink, 1.4); if (!a.starr) dot(k, n, clamp(lagF(a, n / 100)[0], 0, top), TH.ink, 5.5); lese(k, c, v => [Math.round(v) + '% rpm', ...(a.starr ? [] : ['Slow whirl ' + lagF(a, v / 100)[0].toFixed(1) + ' Hz']), 'Rocking ' + F.map(f => f.toFixed(1)).join(' and ') + ' Hz']);
  },
  grow(c) {
    const o = dampOpt(), q = CB(), A = growK(o), H = growK(OKO()), k = chartBase(c, [20, 115, 20], [-2, 3, 1], 'Rotor speed, %', 'Growth per second'); flaeche(k, [[20, 0], [115, 0], [115, 3], [20, 3]], q.r, 0.13); flaeche(k, [[20, -2], [115, -2], [115, 0], [20, 0]], q.g, 0.1); lineP(k, [[20, 0], [115, 0]], TH.ink, 1.4); const cl = P => P.map(([x, y]) => [x, clamp(y, -2, 3)]); lineP(k, cl(H), q.g, 2.2, [6, 4]); lineP(k, cl(A), q.r, 3); txt(k, 'Builds up', 22, 2.6, 'left'); txt(k, 'Dies out', 22, -1.7, 'left'); { const p = H[36]; txt(k, 'All dampers good', p[0], clamp(p[1], -1.8, 2.8), 'center', [0, 13]); }
    const n = clamp(nrNow() * 100, 20, 114), g = grow(o, n / 100); dot(k, n, clamp(g, -2, 3), TH.ink, 5.5); lese(k, c, v => { const g2 = grow(o, v / 100); return [Math.round(v) + '% rpm', g2 > 0.02 ? 'doubles in ' + (Math.LN2 / g2).toFixed(1) + ' s' : 'dies out']; });
  },
  trig(c) {
    const o = dampOpt(), q = CB(), k = chartBase(c, [0, 12, 2], [-2, 3, 1], 'Blades displaced by, °', 'Growth per second'); flaeche(k, [[0, 0], [12, 0], [12, 3], [0, 3]], q.r, 0.13); flaeche(k, [[0, -2], [12, -2], [12, 0], [0, 0]], q.g, 0.1); lineP(k, [[0, 0], [12, 0]], TH.ink, 1.4); const L = [['ok', 'Good gear', q.g], ['worn', 'Worn gear', q.o], ['gear', 'Bad gear', q.r]]; for (const [f, n, col] of L) { const P = trigK(Object.assign({ heli: S.heli }, FAULT[f]), 1); lineP(k, P.map(([x, y]) => [x, clamp(y, -2, 3)]), col, S.fault === f ? 3.4 : 1.8); txt(k, n, 11.9, clamp(P[22][1], -1.9, 2.9), 'right', [0, -11]); }
    txt(k, 'Builds up', 0.2, 2.6, 'left'); txt(k, 'Dies out', 0.2, -1.7, 'left'); const z = clamp(zNow(), 0, 12); dot(k, z, clamp(growAt(o, Math.max(0.2, nrNow()), z), -2, 3), TH.ink, 5.5); lese(k, c, v => [v.toFixed(1) + '°', ...L.map(([f, n]) => n + (growAt(Object.assign({ heli: S.heli }, FAULT[f]), 1, v) > 0 ? ': builds up' : ': dies out'))]);
  },
  map(c) {
    const q = CB(), nr = S.kind === 'runup' ? 1 : S.nr, M = mapK(S.heli, nr, false), k = chartBase(c, [0, 100, 20], [0, 100, 20], 'Landing gear dampers, %', 'Lead-lag dampers, %'), g = k.g, N = 42, w = (k.w - k.L - k.R) / N, h = (k.h - k.B - k.T) / N; g.save(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) / N * 14, y = (j + 0.5) / N * 14, a = Math.min(13, Math.floor(x)), b = Math.min(13, Math.floor(y)), u = x - a, v = y - b, r = lerp(lerp(M[b][a], M[b][a + 1], u), lerp(M[b + 1][a], M[b + 1][a + 1], u), v); g.fillStyle = r > 0 ? q.r : q.g; g.globalAlpha = 0.16 + 0.5 * Math.min(1, Math.abs(r) / 1.6); g.fillRect(k.L + i * w, k.h - k.B - (j + 1) * h, w + 0.6, h + 0.6); } g.restore();
    txt(k, 'Both bad', 3, 8, 'left'); txt(k, 'Both good', 97, 93, 'right'); txt(k, 'Red: builds up at ' + Math.round(nr * 100) + '% rpm', 50, 50, 'center'); dot(k, S.gear * 100, S.lag * 100, TH.ink, 6); lese(k, c, v => ['Gear ' + Math.round(v) + '%']);
  },
  load(c) {
    const R = FL, x0 = Math.max(0, Math.min(Math.floor(S.t - 0.8), Math.floor(flEnd()) - 2)), X = [x0, x0 + 2, 1], W = R.e.W, hi = 100, k = chartBase(c, X, [0, hi, 25], 'Time, s', 'Load on each leg, % of weight'), N = R.a.P.length; for (let j = 0; j < N; j++) { const P = []; for (let i = Math.round(x0 / R.dt); i < Math.min(R.n, (x0 + 2) / R.dt); i++) P.push([R.T[i], clamp(R.FG[i][j] / W * 100, 0, hi)]); lineP(k, P, FC(j), 1.6); } jetzt(k, S.t); S.h.F.forEach((f, j) => dot(k, S.t, clamp(f / W * 100, 0, hi), FC(j), 4)); lese(k, c, v => { const h = stateAt(R, flugT(v)); return [v.toFixed(1) + ' s', ...h.F.map((f, j) => beinN(R.a, j) + ' ' + Math.round(f / W * 100) + '%')]; });
  },
};
const beinN = (a, j) => a.P.length === 3 ? ['Left', 'Right', 'Tail'][j] : ['Front left', 'Front right', 'Rear left', 'Rear right'][j];
const chX = (c, x, a, b) => a + (x - 46) / (c._w - 58) * (b - a), chY = (c, y, a, b) => a + (c._h2 - 34 - y) / (c._h2 - 54) * (b - a);
const CHTAP = {
  freq(c, x) { act('nr:' + clamp(Math.round(chX(c, x, 0, 115) / 5) * 5, 30, 110)); }, grow(c, x) { act('nr:' + clamp(Math.round(chX(c, x, 20, 115) / 5) * 5, 30, 110)); },
  map(c, x, y) { act('damp:' + clamp(Math.round(chY(c, y, 0, 100) / 5) * 5, 5, 100) + ',' + clamp(Math.round(chX(c, x, 0, 100) / 5) * 5, 10, 100)); },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d || c._n !== c.dataset.ch) { c._w = w; c._h2 = h; c._d = d; c._n = c.dataset.ch; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); c.addEventListener('click', e => { const f = CHTAP[c.dataset.ch], r = c.getBoundingClientRect(); if (f) f(c, e.clientX - r.left, e.clientY - r.top); }); } CHARTS[c.dataset.ch](c); });
}
