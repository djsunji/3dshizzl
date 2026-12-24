// Zeichnungen im Menü und in den Lektionen: Druck im Zentrum mit den schnellsten 24 Stunden, Tagebuch eines Ortes, Bergeron-Schwelle nach der Breite,
// Höhenmesserfehler, Flugplatz über die ganze Zeit, Flugprofil und Umwege.
const cvs = (c, f) => { if (!c) return; const g = c.getContext('2d'), I = inkC(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = I.pan; g.fillRect(0, 0, c.width, c.height); f(g, c.width, c.height, I); };
const AXF = 22, wait = (g, W, H, I) => txt(g, 'Loading …', W / 2, H / 2, 26, I.mut, '');
const hl = (g, x0, x1, y, I) => { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[x0, y], [x1, y]]); g.stroke(); }, dotP = (g, x, y, r, c, I) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = I.pan; g.lineWidth = 4; g.stroke(); };
const lineP = (g, P, c, w, ds) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(ds || []); trace(g, P); g.stroke(); g.setLineDash([]); };
function dayAx(g, key, end, X, y, I) { for (let t = 0; t <= end; t += 24) { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[X(t), 14], [X(t), y - 22]]); g.stroke(); if (t + 12 <= end) txt(g, BC.dayS(key, t), X(t + 12), y, AXF - 1, I.mut, '', 'center', 600); } }
// Ort: Druck (blau), Böen (orange), Regen (Balken)
function drawDiary(c, key, x, n, t) {
  cvs(c, (g, W, H, I) => {
    const wx = BC.WX[key]; if (!wx) return wait(g, W, H, I); const D = BC.diary(key, x, n), x0 = 70, x1 = W - 62, X = q => lerp(x0, x1, q / wx.end), p0 = Math.min(990, Math.floor(D.pmin / 5) * 5), p1 = Math.max(1020, Math.ceil(D.pmax / 5) * 5), Y = p => lerp(H - 56, 24, (p - p0) / (p1 - p0)), Yg = v => lerp(H - 56, 24, v / 100); dayAx(g, key, wx.end, X, H - 20, I);
    for (let p = p0; p <= p1; p += D.pmax - D.pmin > 50 ? 20 : 10) { hl(g, x0, x1, Y(p), I); txt(g, String(p), x0 - 8, Y(p), AXF, I.blu, '', 'right', 600); } for (const v of [0, 50, 100]) txt(g, String(v), x1 + 8, Yg(v), AXF, I.org, '', 'left', 600); D.L.forEach(a => { if (a.rr < 0.1) return; const h = Math.sqrt(Math.min(1, a.rr / 12)) * (H - 80) * 0.6; g.fillStyle = 'rgba(47,125,240,.38)'; g.fillRect(X(a.t) - 6, H - 56 - h, 12, h); });
    lineP(g, D.L.map(a => [X(a.t), Yg(a.g)]), I.org, 4); lineP(g, D.L.map(a => [X(a.t), Y(a.p)]), I.blu, 5); lineP(g, [[X(t), 18], [X(t), H - 50]], COL.mk, 3); dotP(g, X(t), Y(BC.val(key, 'pm', t, x, n)), 9, COL.mk, I);
  });
}
// Druck im Zentrum aus ERA5, die schnellsten 24 Stunden schattiert, dazu der gemessene Wert
function drawLife(c, key, t) {
  cvs(c, (g, W, H, I) => {
    const wx = BC.WX[key], K = BC.CASES[key]; if (!wx || wx.ideal) return wait(g, W, H, I); const L = wx.T, B = BC.best(key), D = BC.deepest(key), x0 = 78, x1 = W - 14, X = q => lerp(x0, x1, q / wx.end), p0 = Math.floor((Math.min(D.p, K.meas ? K.meas[1] : 2e3) - 6) / 10) * 10, p1 = Math.ceil((Math.max(...L.map(q => q.p)) + 6) / 10) * 10, Y = p => lerp(H - 56, 24, (p - p0) / (p1 - p0));
    g.fillStyle = I.dk ? 'rgba(225,29,72,.26)' : 'rgba(225,29,72,.12)'; g.fillRect(X(B.t - 24), 14, X(B.t) - X(B.t - 24), H - 70); dayAx(g, key, wx.end, X, H - 20, I); for (let p = p0; p <= p1; p += p1 - p0 > 70 ? 20 : 10) { hl(g, x0, x1, Y(p), I); txt(g, String(p), x0 - 8, Y(p), AXF, I.mut, '', 'right', 600); }
    for (let i = 1; i < L.length; i++) lineP(g, [[X(L[i - 1].t), Y(L[i - 1].p)], [X(L[i].t), Y(L[i].p)]], KCOL[rate(key, L[i].t)], 7); lineP(g, [[X(B.t - 24), Y(B.p0)], [X(B.t), Y(B.p0)], [X(B.t), Y(B.p1)]], I.ink, 3, [6, 6]); const rt = X(B.t) > W * 0.6; txt(g, `−${Math.round(B.dp)} hPa`, X(B.t) + (rt ? -10 : 12), lerp(Y(B.p0), Y(B.p1), rt ? 0.16 : 0.4), 26, I.ink, I.halo, rt ? 'right' : 'left'); if (rt || 1) txt(g, 'in 24 h', X(B.t) + (rt ? -10 : 12), lerp(Y(B.p0), Y(B.p1), rt ? 0.16 : 0.4) + 27, 20, I.mut, I.halo, rt ? 'right' : 'left', 600);
    if (K.meas) { const [mt, mp] = K.meas, r2 = X(mt) > W * 0.7; dotP(g, X(mt), Y(mp), 11, I.ink, I); txt(g, `${mp}`, X(mt) + (r2 ? 18 : -18), Y(mp), 22, I.ink, I.halo, r2 ? 'left' : 'right'); } const q = BC.storm(key, t); if (q) dotP(g, X(t), Y(q.p), 12, COL.mk, I);
  });
}
// Bergeron-Schwelle: Druckfall in 24 Stunden, der auf jeder Breite eine Bombe ausmacht
function drawThr(c, calc) {
  cvs(c, (g, W, H, I) => {
    const x0 = 62, x1 = W - 16, X = v => lerp(x0, x1, (v - 25) / 45), Y = v => lerp(H - 60, 16, v / 80), P = []; for (let l = 25; l <= 70; l++) P.push([X(l), Y(BC.thr(l))]);
    g.fillStyle = I.dk ? 'rgba(225,29,72,.22)' : 'rgba(225,29,72,.10)'; trace(g, [...P, [x1, 16], [x0, 16]]); g.closePath(); g.fill(); for (const v of [0, 20, 40, 60, 80]) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF, I.mut, '', 'right', 600); } for (let l = 30; l <= 70; l += 10) txt(g, l + '°', X(l), H - 38, AXF, I.mut, '', 'center', 600); txt(g, 'latitude', (x0 + x1) / 2, H - 13, AXF - 1, I.mut, '', 'center', 600);
    lineP(g, P, I.red, 6); txt(g, 'BOMB', X(27), Y(66), 30, I.red, '', 'left'); txt(g, '1 bergeron', X(66), Y(BC.thr(60)) + 26, 22, I.red, I.halo);
    if (!hid()) for (const [n, l, d] of BC.BEST) { dotP(g, X(l), Y(d), 10, I.ink, I); txt(g, n, X(l) + 16, Y(d), 22, I.ink, I.halo, 'left'); } if (calc) dotP(g, X(S.lat), Y(clamp(S.p0 - S.p1, 0, 79)), 14, COL.mk, I);
  });
}
const FIG = { dia: c => S.mk && drawDiary(c, S.cas, S.px, S.pn, S.t), lif: c => drawLife(c, S.cas, S.t), thr: c => drawThr(c, S.mode === 'deep'), tml: c => drawPort(c), alt: c => drawAlt(c), pro: c => drawPro(c), dev: c => drawDev(c) };
// Flugplatz: Druck, Böen und Zustand über die ganze Zeit
const STC = { closed: '#d3263f', snow: '#8b5cf6', cross: '#f08a24', care: '#f2c230', ok: '#26a65b' };
function drawPort(c) {
  cvs(c, (g, W, H, I) => {
    const key = BC.PORTS[S.apt].cas, wx = BC.WX[key]; if (!wx) return wait(g, W, H, I); const A = BC.city(S.apt), D = BC.diary(key, A.x, A.y), x0 = 62, x1 = W - 74, X = t => lerp(x0, x1, t / wx.end), B = H - 82, p0 = Math.floor(D.pmin / 10) * 10, p1 = Math.ceil(D.pmax / 10) * 10, Y = v => lerp(B, 18, v / 100), Yp = p => lerp(B, 18, (p - p0) / (p1 - p0)); dayAx(g, key, wx.end, X, H - 18, I);
    for (const v of [0, 25, 50, 75, 100]) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF, I.org, '', 'right', 600); } for (let p = p0; p <= p1; p += p1 - p0 > 60 ? 20 : 10) txt(g, String(p), x1 + 8, Yp(p), AXF - 1, I.blu, '', 'left', 600);
    for (let t = 0; t < wx.end; t += 1.5) { g.fillStyle = STC[BC.port(S.apt, t).st]; g.fillRect(X(t), B + 10, X(1.5) - X(0) + 1, 18); } lineP(g, D.L.map(a => [X(a.t), Yp(a.p)]), I.blu, 5); lineP(g, D.L.map(a => [X(a.t), Y(a.g)]), I.org, 5); if (S.mode === 'port') lineP(g, [[X(S.t), 14], [X(S.t), B + 30]], COL.mk, 4);
  });
}
// Höhenmesser mit altem QNH: angezeigte gegen wahre Höhe
function drawAlt(c) {
  cvs(c, (g, W, H, I) => {
    if (S.mode !== 'port' || !WXR()) return wait(g, W, H, I); const e = BC.altErr(S.apt, S.t, S.age), Y = f => lerp(H - 40, 30, f / 3300), ind = 2000, tr = ind - e.ft, pl = (x, f, co, al) => { const y = Y(f); g.save(); g.globalAlpha = al; g.translate(x, y); g.fillStyle = co; g.beginPath(); g.moveTo(-46, -4); g.quadraticCurveTo(-52, 5, -36, 7); g.lineTo(36, 7); g.quadraticCurveTo(48, 6, 46, 1); g.lineTo(-20, -8); g.lineTo(-28, -8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(30, 0); g.lineTo(44, -22); g.lineTo(52, -22); g.lineTo(46, 2); g.fill(); g.fillRect(-10, 3, 26, 4); g.restore(); };
    g.fillStyle = I.dk ? '#2c4a37' : '#bcdcb4'; g.fillRect(0, H - 40, W, 40); g.fillStyle = I.dk ? '#5b6474' : '#4a5362'; g.fillRect(40, H - 46, W - 80, 8); txt(g, S.apt, W / 2, H - 18, AXF, I.ink, '', 'center', 600);
    lineP(g, [[30, Y(ind)], [W - 30, Y(ind)]], I.blu, 3, [10, 8]); lineP(g, [[30, Y(tr)], [W - 30, Y(tr)]], e.ft > 0 ? I.red : I.org, 3, [10, 8]); pl(W * 0.40, ind, I.blu, 0.4); pl(W * 0.64, tr, e.ft > 0 ? I.red : I.org, 1); const up = tr > ind ? 1 : -1;
    txt(g, 'Altimeter shows 2,000 ft', 34, Y(ind) + up * 24, 23, I.blu, I.halo, 'left'); txt(g, `You are at ${fmt(Math.round(tr / 10) * 10)} ft`, W - 34, Y(tr) - up * 24, 23, e.ft > 0 ? I.red : I.org, I.halo, 'right');
  });
}
// Flugprofil: Rücken- oder Gegenwind entlang der Strecke, Turbulenz als Farbband
function drawPro(c) {
  cvs(c, (g, W, H, I) => {
    if (!WXR() || S.mode !== 'fly') return wait(g, W, H, I); plan(); const F = FT2, P = F.P, x0 = 78, x1 = W - 12, N = P.length - 1, X = u => lerp(x0, x1, u), Y = v => lerp(H - 82, 16, (v + 200) / 400); for (const v of [-200, -100, 0, 100, 200]) { hl(g, x0, x1, Y(v), I); txt(g, v ? (v > 0 ? '+' : '−') + Math.abs(v) : '0', x0 - 8, Y(v), AXF, I.mut, '', 'right', 600); }
    P.forEach((p, i) => { const x = X((i - 0.5) / N), w = (x1 - x0) / N + 0.7; g.fillStyle = p.al > 0 ? 'rgba(38,166,91,.75)' : 'rgba(211,38,63,.7)'; g.fillRect(x, Math.min(Y(0), Y(p.al)), w, Math.abs(Y(p.al) - Y(0))); g.fillStyle = p.ct > BC.CTS ? '#c1121f' : p.ct > BC.CTM ? '#ff7a00' : I.grid; g.fillRect(x, H - 72, w, 16); });
    lineP(g, [[X(S.u), 14], [X(S.u), H - 52]], COL.mk, 4); txt(g, F.A.n, x0, H - 24, AXF, I.mut, '', 'left', 600); txt(g, F.B.n, x1, H - 24, AXF, I.mut, '', 'right', 600);
  });
}
// Flugzeit für jeden seitlichen Umweg
function drawDev(c) {
  cvs(c, (g, W, H, I) => {
    if (!WXR() || S.mode !== 'fly') return wait(g, W, H, I); const L = BC.devs(S.cas, S.route, S.dep), F = L.filter(q => !q.out), m = Math.min(...F.map(q => q.h)), M = Math.max(...F.map(q => q.h)), x0 = 14, x1 = W - 14, bw = (x1 - x0) / L.length, d = BC.DEVS.reduce((a, b) => Math.abs(b - S.dev) < Math.abs(a - S.dev) ? b : a);
    L.forEach((q, i) => { const x = x0 + bw * i, h = q.out ? 0 : lerp(40, H - 130, (q.h - m) / Math.max(0.3, M - m)), y = H - 64 - h; if (q.o === d) { g.fillStyle = I.dk ? 'rgba(255,47,134,.25)' : 'rgba(255,47,134,.14)'; g.fillRect(x + 1, 8, bw - 2, H - 16); } g.fillStyle = q.h === m && !q.out ? '#26a65b' : I.blu; g.fillRect(x + 8, y, bw - 16, h); if (!q.out) { const k = Math.min(h, h * q.md / q.nm); g.fillStyle = '#ff7a00'; g.fillRect(x + 8, y + h - k, bw - 16, k); txt(g, hmin(q.h), x + bw / 2, y - 16, 21, I.ink, ''); } txt(g, q.o ? `${Math.abs(q.o)}` : '0', x + bw / 2, H - 42, AXF - 1, I.mut, '', 'center', 600); });
    txt(g, '← left, NM', x0 + 6, H - 16, AXF - 2, I.mut, '', 'left', 600); txt(g, 'right, NM →', x1 - 6, H - 16, AXF - 2, I.mut, '', 'right', 600);
  });
}
