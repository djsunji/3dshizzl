// Diagramme (Leinwand), alle aus 05-rechnen.js mit dem laufenden Flug als Punkt: Drehzahl, Sinkrate über Fahrt, Blattschnitt, Energie, Landung, Sperrkurve.
// Zeigen mit Maus oder Finger: Werte an dieser Stelle. Blattschnitt und Sperrkurve reagieren auf Antippen.
const CH_H = { nr: 0.6, polar: 0.66, sect: 0.8, energy: 0.6, land: 0.6, hv: 0.92 };
const flugT = (R, v) => clamp(v, 0, tMax(R));
const KUR = {};                                                                      // gerechnete Kurven (Sinkrate) merken
function polar(m, pa, oat, nr) { const k = [m, pa, oat, nr].join(); if (!KUR[k]) { const at = atmo(pa, oat), e = Math.sqrt(at.sig), P = []; for (let v = 20; v <= 110; v += 2.5) { const a = auto(at, m, v / e, nr, 1); P.push([v, a.fpm, a.gr]); } const lo = P.reduce((a, b) => b[1] < a[1] ? b : a), be = P.reduce((a, b) => b[2] > a[2] ? b : a); KUR[k] = { P, lo, be }; } return KUR[k]; }
const LANDA = [['ok', 'Correct', 'g'], ['high', 'Flare too high', 'o'], ['late', 'Flare too late', 'v'], ['noflare', 'No flare', 'r']];
const CHARTS = {
  nr(c) {
    const R = FL, q = CB(), k = chartBase(c, zAx(R), [40, 120, 20], 'Time, s', 'Rotor speed, %'), st = LIM.stall(S.pa); flaeche(k, [[k.X[0], LIM.lo], [k.X[1], LIM.lo], [k.X[1], LIM.hi], [k.X[0], LIM.hi]], q.g, 0.2); flaeche(k, [[k.X[0], 40], [k.X[1], 40], [k.X[1], st], [k.X[0], st]], q.r, 0.17);
    txt(k, '90–108%', k.X[1], LIM.hi, 'right', [-2, -8]); txt(k, 'Rotor stall', k.X[0], 46, 'left', [4, 0]); lineP(k, zeit(R, 'ne', v => v), TH.muted, 1.8, [4, 3]); lineP(k, zeit(R, 'nr', v => v, 400), q.a, 2.8); const i = R.T.findIndex((t, j) => R.ne[j] < 70); if (i > 0 && R.T[i] > k.X[0]) txt(k, 'Engine', R.T[i], 58, 'left', [8, 0]);
    jetzt(k, S.t); dot(k, S.t, clamp(S.h.nr, 40, 120), TH.ink, 5); lese(k, c, v => { const h = stateAt(R, flugT(R, v)); return [v.toFixed(1) + ' s', 'Rotor ' + Math.round(h.nr) + '%', 'Collective ' + Math.round(h.coll * 100) + '%']; });
  },
  polar(c) {
    const q = CB(), nr = S.kind === 'hold' && !S.pw ? S.nr : 100, K = polar(S.mass, S.pa, S.oat, nr), k = chartBase(c, [0, 110, 20], [-3000, 0, 500], 'Airspeed, kt', 'Vertical speed, ft/min'), P = K.P.map(([v, f]) => [v, -f]); lineP(k, [[0, 0], [K.be[0] * 1.25, -K.be[1] * 1.25]], q.g, 1.6, [5, 4]); lineP(k, P, q.a, 2.8);
    dot(k, K.lo[0], -K.lo[1], q.o, 5); txt(k, 'Slowest descent', K.lo[0], -K.lo[1], 'center', [0, -13]); dot(k, K.be[0], -K.be[1], q.g, 5); txt(k, 'Longest glide', K.be[0], -K.be[1], 'center', [0, 15]);
    const h = S.h, v = iasKt(h), f = h.vy * FPM; if (!S.pw) dot(k, clamp(v, 0, 110), clamp(f, -3000, 0), TH.ink, 5.5); lese(k, c, x => { if (x < 20) return null; const p = K.P.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a); return [fmt(p[0]) + ' kt', fmt(rund(p[1], 10)) + ' ft/min', 'glide ' + p[2].toFixed(1) + ' : 1']; });
  },
  // Blattschnitt: Luft, Auftrieb, Widerstand und die Luftkraft gegen die Drehachse. Winkel mehrfach vergrössert, das Verhältnis bleibt
  sect(c) {
    const g = c.getContext('2d'), w = c._w, H = c._h2, q = CB(), B = betNow(), psi = 90 * DEG, s = sect(B, S.blatt, psi), [za, zb] = zones(B, psi), z = S.blatt < RIN ? 'stall' : s.z; g.setTransform(c._d, 0, 0, c._d, 0, 0); g.clearRect(0, 0, w, H);
    const x0 = 16, bw = w - 32, X = r => x0 + r * bw, bar = (a, b, f) => { g.fillStyle = f; g.fillRect(X(a), 26, Math.max(0, X(b) - X(a)), 16); }; bar(0, za, ZC.stall); bar(za, zb, ZC.drive); bar(zb, 1, ZC.driven); g.font = '600 11px Inter, system-ui, sans-serif'; g.fillStyle = TH.muted; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('Hub', x0, 14); g.textAlign = 'right'; g.fillText('Blade tip', x0 + bw, 14); g.textAlign = 'center'; g.fillText('Tap the blade', x0 + bw / 2, 14);
    g.strokeStyle = TH.ink; g.lineWidth = 2.5; g.strokeRect(X(S.blatt) - 5, 22, 10, 24);
    const cx = w * 0.5, cy = H * 0.76, K = 3.6, dw = Math.atan2(s.D, s.L), q0 = Math.min(1, 0.72 / Math.max(0.01, K * Math.max(s.phi, dw))), ph = s.phi * K * q0, al = clamp(s.th * 2, -0.3, 0.6), tau = (s.phi - dw) * K * q0, l = H * 0.42;
    const pf = (dx, dy, f, lw, bx, by) => { const L = Math.hypot(dx, dy); if (L < 3) return; const ux = dx / L, uy = dy / L, a = Math.min(11, L * 0.6), sx = bx === undefined ? cx : bx, sy = by === undefined ? cy : by, ex = sx + dx, ey = sy + dy; g.strokeStyle = g.fillStyle = f; g.lineWidth = lw; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex - ux * a, ey - uy * a); g.stroke(); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - ux * a - uy * a * 0.5, ey - uy * a + ux * a * 0.5); g.lineTo(ex - ux * a + uy * a * 0.5, ey - uy * a - ux * a * 0.5); g.fill(); };
    const te = (t, x, y, f, a) => { g.font = '700 11.5px Inter, system-ui, sans-serif'; const m = g.measureText(t).width; x = clamp(x, a === 'right' ? m + 6 : a === 'center' ? m / 2 + 6 : 6, w - (a === 'right' ? 6 : a === 'center' ? m / 2 + 6 : m + 6)); g.fillStyle = TH.bg; g.globalAlpha = 0.8; g.fillRect(x - (a === 'right' ? m : a === 'center' ? m / 2 : 0) - 2, y - 7, m + 4, 14); g.globalAlpha = 1; g.fillStyle = f; g.textAlign = a || 'left'; g.fillText(t, x, y); };
    // Profil: Bewegung nach links, Nase links; Einstellwinkel hebt die Nase
    g.save(); g.translate(cx, cy); g.rotate(al); const ch = w * 0.34; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i <= 20 ? 1 - i / 20 : (i - 20) / 20, t = 0.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * Math.pow(u, 4)), px = (u - 0.27) * ch, py = (i <= 20 ? -1 : 1) * t * ch; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fillStyle = isDark() ? '#33445f' : '#c9d5e4'; g.fill(); g.strokeStyle = TH.muted; g.lineWidth = 1.2; g.stroke(); g.restore();
    g.setLineDash([5, 4]); g.strokeStyle = TH.muted; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy + 34); g.lineTo(cx, cy - l - 14); g.stroke(); g.setLineDash([]); te('Rotor axis', cx + 6, cy + 42, TH.muted);
    const ax = Math.cos(ph), ay = -Math.sin(ph); for (const o of [-14, 6]) pf(ax * w * 0.17, ay * w * 0.17, isDark() ? '#8fd0ff' : '#0b84d8', 2, cx - ch * 0.42 - ax * w * 0.17, cy + 12 + o - ay * w * 0.17); te('Airflow', 8, cy + 12 + Math.sin(ph) * w * 0.17 + 18, isDark() ? '#8fd0ff' : '#0b6fb8');
    const Lx = -Math.sin(ph) * l, Ly = -Math.cos(ph) * l, dl = l * Math.tan(clamp(ph - tau, 0, 1)); pf(Lx, Ly, q.a, 3); pf(ax * dl, ay * dl, q.r, 3); const Tx = Lx + ax * dl, Ty = Ly + ay * dl; pf(Tx, Ty, TH.ink, 3.6); te('Lift', cx + Lx - 6, cy + Ly + 4, q.a, 'right'); te('Drag', cx + ax * dl + 6, cy + ay * dl - 2, q.r); te('Total force', cx + Tx + 8, cy + Ty + 12, TH.ink);
    const n = { drive: ['Leans forward: turns the rotor', q.g], driven: ['Leans back: slows the rotor', q.a], stall: ['Stalled, high drag: slows the rotor', q.r], rev: ['Air from behind', TH.muted] }[z]; te(n[0], cx, 60, n[1], 'center');
  },
  energy(c) {
    const R = FL, q = CB(), hM = Math.max(...R.h, 10) / FTM, k = chartBase(c, zAx(R), [0, rund(hM + 380, 100), 200], 'Time, s', 'Energy, as height in ft'), A = [], B1 = [], D = [], n = Math.max(1, Math.floor(R.n / 220)); for (let i = 0; i < R.n; i += n) { const e = energy({ h: R.h[i], vx: R.vx[i], vy: R.vy[i], vz: R.vz[i], nr: R.nr[i] }, S.mass), t = R.T[i]; A.push([t, e.r / FTM]); B1.push([t, (e.r + e.v) / FTM]); D.push([t, (e.r + e.v + e.h) / FTM]); }
    const fl = (P, Q, f) => flaeche(k, [...P, ...Q.slice().reverse()], f, 0.75), N = A.map(p => [p[0], 0]); fl(A, N, q.g); fl(B1, A, q.o); fl(D, B1, q.a); const p = Math.floor(A.length * 0.24); txt(k, 'Rotor speed', A[p][0], A[p][1] / 2, 'left'); txt(k, 'Airspeed', A[p][0], (A[p][1] + B1[p][1]) / 2, 'left'); txt(k, 'Height', A[p][0], (D[p][1] + B1[p][1]) / 2, 'left'); jetzt(k, S.t);
    lese(k, c, v => { const h = stateAt(R, flugT(R, v)), e = energy(h, S.mass); return ['Height ' + ftm(e.h), 'Airspeed ' + ftm(e.v), 'Rotor ' + ftm(e.r)]; });
  },
  land(c) {
    const q = CB(), k = chartBase(c, [-240, 60, 60], [0, 200, 50], 'Distance to the aiming point, m', 'Height, ft'), base = FL.o.kind === 'full' ? FL.o : flOpt(); for (const [a, n, f] of LANDA) { const o = Object.assign({}, base, { act: a }), R = getFlight(o), of = OFF[0] - AIM, P = []; for (let i = 0; i < R.n; i += 3) { const x = R.x[i] + of; if (x > -250) P.push([x, R.h[i] / FTM]); if (R.tTD && R.T[i] > R.tTD) break; } lineP(k, P, q[f], S.act === a ? 3.6 : 1.7); if (S.act === a && P.length) { const m = P[Math.floor(P.length * 0.5)]; txt(k, n, m[0], clamp(m[1], 0, 180), 'left', [6, -12]); } }
    dot(k, clamp(S.h.x + OFF[0] - AIM, -240, 60), clamp(S.h.h / FTM, 0, 200), TH.ink, 5.5);
  },
  // Sperrkurve: Höhe mit Wurzelmassstab, damit die unteren Meter Platz haben
  hv(c) {
    const q = CB(), Y = f => Math.sqrt(Math.max(0, f)), k = chartBase(c, [0, 110, 20], [0, Y(700), 99], 'Airspeed, kt', 'Height, ft'), g = k.g, on = HVC.reduce((a, b) => Math.abs(b.m - S.mass) + Math.abs(b.pa - S.pa) / 20 < Math.abs(a.m - S.mass) + Math.abs(a.pa - S.pa) / 20 ? b : a); g.font = '500 11px Inter, system-ui, sans-serif'; for (const f of [0, 10, 50, 100, 200, 300, 400, 500, 700]) { g.strokeStyle = TH.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(k.L, k.y(Y(f))); g.lineTo(k.w - k.R, k.y(Y(f))); g.stroke(); g.fillStyle = TH.muted; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(f, k.L - 6, k.y(Y(f))); }
    for (const p of ['A', 'B']) { const P = on[p].map(([v, f]) => [v, Y(f)]); flaeche(k, P, q.r, 0.3); lineP(k, P, q.r, 2); } txt(k, 'Too slow', 3, Y(90), 'left'); txt(k, 'Too fast, too low', 106, Y(8), 'right'); txt(k, 'Room to land', 62, Y(200), 'left'); txt(k, on.n, 108, Y(640), 'right');
    if (S.kind === 'hover') { const L = [], i1 = Math.min(FL.n - 1, Math.round(S.t / FL.dt)); for (let i = 0; i <= i1; i += 4) L.push([Math.min(110, FL.V[i] * Math.sqrt(siteAt().sig) / KTM), Y(FL.h[i] / FTM)]); if (L.length > 1) lineP(k, L, q.a, 2.2); dot(k, S.kt0, Y(S.h0), q.o, 5); dot(k, clamp(iasKt(S.h), 0, 110), Y(S.h.h / FTM), TH.ink, 5.5); }
  },
};
const CHTAP = {
  sect(c, x, y) { if (y > 60) return; S.blatt = clamp((x - 16) / (c._w - 32), 0.05, 1); drawCharts(true); if (LES) LES.refresh(); },
  hv(c, x, y) { const L = 46, v = (x - L) / (c._w - L - 12) * 110, u = (c._h2 - 34 - y) / (c._h2 - 54) * Math.sqrt(700); if (v < -3 || u < 0) return; hvStart(rund(clamp(u * u, 3, 700), u * u < 40 ? 1 : 10), rund(clamp(v, 0, 105), 5)); },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 160) return; chT = now;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d || c._n !== c.dataset.ch) { c._w = w; c._h2 = h; c._d = d; c._n = c.dataset.ch; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); c.addEventListener('click', e => { const f = CHTAP[c.dataset.ch], r = c.getBoundingClientRect(); if (f) f(c, e.clientX - r.left, e.clientY - r.top); }); } CHARTS[c.dataset.ch](c); });
}
