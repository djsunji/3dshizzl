// Diagramme (Leinwand), alle aus 05-rechnen.js mit dem laufenden Zustand als Punkt: Masse über Schwerpunkt, quer über längs, Feld des Steuerknüppels,
// Knüppel über Fahrt, Vergleich der Rotorköpfe.
const CH_H = { env: 0.78, lat: 0.62, stick: 0.8, speed: 0.66, head: 0.62 };
const AX = { r44: { x: [2280, 2660, 100], m: [650, 1250, 100], y: [-100, 100, 50] }, h145: { x: [4300, 4740, 100], m: [1900, 4000, 500], y: [-150, 150, 50] } };
const pfadL = (k, P, c) => lineP(k, P, c, 2.4, [5, 3]);
function kreuz(k, a, b, c) { const g = k.g, x = clamp(k.x(a), k.L + 4, k.w - k.R - 4), y = clamp(k.y(b), k.T + 2, k.h - k.B - 4); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.stroke(); }
// Punkt, der auch ausserhalb der Achsen am Rand sichtbar bleibt
const punkt = (k, a, b, c, r) => dot(k, clamp(a, k.X[0], k.X[1]), clamp(b, k.Y[0], k.Y[1]), c, r);
function knueppelFeld(c) {
  const g = c.getContext('2d'), w = c._w, h = c._h2, q = CB(), t = T_(), st = t.stop, s = SIM || {}, tr = trimNow(), R = Math.min((h - 44) / (st.f + st.a), (w - 110) / (st.l + st.r)), cx = w / 2 + (st.l - st.r) / 2 * R, cy = 24 + st.f * R, X = v => cx + v * R, Y = v => cy - v * R;
  g.setTransform(c._d, 0, 0, c._d, 0, 0); g.clearRect(0, 0, w, h); const rr = (l, r, f, a, rad) => { g.beginPath(); const x0 = X(-l), x1 = X(r), y0 = Y(f), y1 = Y(-a); g.moveTo(x0 + rad, y0); g.arcTo(x1, y0, x1, y1, rad); g.arcTo(x1, y1, x0, y1, rad); g.arcTo(x0, y1, x0, y0, rad); g.arcTo(x0, y0, x1, y0, rad); g.closePath(); };
  rr(st.l, st.r, st.f, st.a, 10); g.fillStyle = q.r; g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1; g.strokeStyle = TH.muted; g.lineWidth = 1.5; g.stroke(); rr(st.l * 0.9, st.r * 0.9, st.f * 0.9, st.a * 0.9, 8); g.fillStyle = TH.bg; g.fill(); g.strokeStyle = TH.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(X(-st.l), Y(0)); g.lineTo(X(st.r), Y(0)); g.moveTo(X(0), Y(st.f)); g.lineTo(X(0), Y(-st.a)); g.stroke();
  g.fillStyle = TH.muted; g.font = '600 11px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Forward stop', cx + (st.r - st.l) / 2 * R, Y(st.f) - 11); g.fillText('Aft stop', cx + (st.r - st.l) / 2 * R, Y(-st.a) + 12); g.textAlign = 'right'; g.fillText('Left', X(-st.l) - 6, Y(0)); g.textAlign = 'left'; g.fillText('Right', X(st.r) + 6, Y(0));
  const a = clamp(tr.c1 / DEG, -st.a, st.f), b = clamp(tr.c2 / DEG, -st.l, st.r); if (S.mode !== 'ground') { g.strokeStyle = q.o; g.lineWidth = 2; g.beginPath(); g.arc(X(b), Y(a), 9, 0, TAU); g.stroke(); }
  g.fillStyle = s.sat > 0.1 ? q.r : q.a; g.beginPath(); g.arc(X((s.c2 || 0) / DEG), Y((s.c1 || 0) / DEG), 6, 0, TAU); g.fill();
}
const CHARTS = {
  env(c) {
    const t = T_(), A = AX[S.ty], q = CB(), k = chartBase(c, A.x, A.m, 'Arm aft of the datum, mm', 'Mass, kg'), g = curCG(), P = [], n = 24, m0 = t.mmin, m1 = t.mtom; for (let i = 0; i <= n; i++) P.push([poly(t.fwd, lerp(m0, m1, i / n)), lerp(m0, m1, i / n)]); for (let i = n; i >= 0; i--) P.push([poly(t.aft, lerp(m0, m1, i / n)), lerp(m0, m1, i / n)]);
    flaeche(k, P, q.g, 0.2); lineP(k, P.concat([P[0]]), q.g, 2); lineP(k, [[t.xm, A.m[0]], [t.xm, A.m[1]]], q.v, 1.5, [2, 3]); txt(k, 'Mast', t.xm, A.m[0], 'center', [0, -10]); txt(k, 'Max ' + fmt(m1) + ' kg', A.x[0], m1, 'left', [4, -9]);
    pfadL(k, fuelPath().map(z => [z.x, z.m]), q.o); kreuz(k, CG0.x, CG0.m, q.o); punkt(k, g.x, g.m, g.ok ? q.a : q.r, 6); lese(k, c, v => { const L = limits(S.ty, g.m, v); return [fmt(v) + ' mm', 'at ' + fmt(g.m) + ' kg:', fmt(L.fwd) + ' to ' + fmt(L.aft)]; });
  },
  lat(c) {
    const t = T_(), A = AX[S.ty], q = CB(), k = chartBase(c, A.x, A.y, 'Arm aft of the datum, mm', 'Left −, right +, mm'), g = curCG(), P = []; for (const s of [1, -1]) { const L = []; for (let i = 0; i <= 30; i++) { const x = lerp(g.lim.fwd, g.lim.aft, i / 30); L.push([x, s * t.lat(x, g.m)]); } P.push(...(s > 0 ? L : L.reverse())); } flaeche(k, P, q.g, 0.2); lineP(k, P.concat([P[0]]), q.g, 2); lineP(k, [[A.x[0], 0], [A.x[1], 0]], TH.muted, 1, [3, 3]); lineP(k, [[t.xm, A.y[0]], [t.xm, A.y[1]]], q.v, 1.5, [2, 3]);
    pfadL(k, fuelPath().map(z => [z.x, z.y]), q.o); kreuz(k, CG0.x, CG0.y, q.o); punkt(k, g.x, g.y, g.ok ? q.a : q.r, 6); lese(k, c, v => [fmt(v) + ' mm', '±' + fmt(t.lat(v, g.m)) + ' mm']);
  },
  stick(c) { knueppelFeld(c); },
  speed(c) {
    const t = T_(), q = CB(), k = chartBase(c, [0, 140, 20], [-16, 16, 4], 'Airspeed, kt', 'Cyclic, forward +, degrees'), g = curCG(), kur = o => { const P = []; for (let v = 0; v <= 140; v += 4) P.push([v, trimOf(S.ty, o, v * KTM, 0).c1 / DEG]); return P; };
    flaeche(k, [[0, t.stop.f], [140, t.stop.f], [140, 16], [0, 16]], q.r, 0.25); flaeche(k, [[0, -t.stop.a], [140, -t.stop.a], [140, -16], [0, -16]], q.r, 0.25); lineP(k, [[0, t.stop.f], [140, t.stop.f]], q.r, 1.5); lineP(k, [[0, -t.stop.a], [140, -t.stop.a]], q.r, 1.5); txt(k, 'Forward stop', 0, t.stop.f, 'left', [4, 9]); txt(k, 'Aft stop', 0, -t.stop.a, 'left', [4, -9]);
    const V0 = CASES[S.ty][S.ty === 'r44' ? 'heavy' : 'hoist1']; lineP(k, kur(cgOf(S.ty, V0[1], V0[2])), TH.muted, 1.6, [4, 3]); lineP(k, kur(g), q.a, 2.8); txt(k, 'Forward CG', 88, trimOf(S.ty, cgOf(S.ty, V0[1], V0[2]), 88 * KTM, 0).c1 / DEG, 'left', [0, 12]); txt(k, 'This loading', 30, trimOf(S.ty, g, 30 * KTM, 0).c1 / DEG, 'left', [0, -12]);
    const u = clamp((SIM ? SIM.u : 0) / KTM, 0, 140); dot(k, u, clamp((SIM ? SIM.c1 : 0) / DEG, -16, 16), TH.ink, 5.5); lese(k, c, v => { const z = rest(S.ty, trimOf(S.ty, g, v * KTM, 0)); return [Math.round(v) + ' kt', z.f.toFixed(1) + '° to the', 'forward stop']; });
  },
  head(c) {
    const q = CB(), k = chartBase(c, [0, 200, 50], [0, 7, 1], 'CG away from the mast, mm', 'Fuselage tilt, degrees'), f = (ty, m) => { const t = TYP[ty], P = []; for (let d = 0; d <= 200; d += 10) P.push([d, d / 1000 * m * G / HT(t, m) / DEG]); return P; }, a = f('r44', 1000), b = f('h145', 3100), d = clamp(Math.abs(T_().xm - curCG().x), 0, 200); lineP(k, a, q.o, 2.8); lineP(k, b, q.a, 2.8); txt(k, 'R44, teetering', 200, a[20][1], 'right', [-4, -12]); txt(k, 'H145, bearingless', 200, b[20][1], 'right', [-4, -12]);
    dot(k, d, d / 1000 * curCG().m * G / HT(T_(), curCG().m) / DEG, TH.ink, 5.5); lese(k, c, v => [fmt(v) + ' mm', 'R44 ' + (v / 200 * a[20][1]).toFixed(1) + '°', 'H145 ' + (v / 200 * b[20][1]).toFixed(1) + '°']);
  },
};
let chT = 0;
function drawCharts(force) {
  const now = performance.now(); if (!force && now - chT < 130) return; chT = now; if (!SIM) return;
  $$('canvas[data-ch]').forEach(c => { const w = c.clientWidth; if (!w || c.offsetParent === null) return; const d = Math.min(2, devicePixelRatio || 1), h = Math.round(w * (CH_H[c.dataset.ch] || 0.6)); if (c._w !== w || c._d !== d || c._n !== c.dataset.ch) { c._w = w; c._h2 = h; c._d = d; c._n = c.dataset.ch; c.width = w * d; c.height = h * d; c.style.height = h + 'px'; }
    if (!c._on) { c._on = true; const mv = e => { c._hx = e.clientX - c.getBoundingClientRect().left; drawCharts(true); }; c.addEventListener('pointermove', mv); c.addEventListener('pointerdown', mv); c.addEventListener('pointerleave', () => { c._hx = null; }); } CHARTS[c.dataset.ch](c); });
}
