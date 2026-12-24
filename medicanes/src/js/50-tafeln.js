// Zeichnungen im Menü und in den Lektionen: Tagebuch eines Ortes, Phasendiagramm, Lebenslauf des Sturms, Obergrenze des Windes,
// Durchzug am Flugplatz, Flugprofil, Grössenvergleich.
const cvs = (c, f) => { if (!c) return; const g = c.getContext('2d'), I = inkC(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = I.pan; g.fillRect(0, 0, c.width, c.height); f(g, c.width, c.height, I); };
const AXF = 22, wait = (g, W, H, I) => txt(g, 'Loading …', W / 2, H / 2, 26, I.mut, '');
const hl = (g, x0, x1, y, I) => { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[x0, y], [x1, y]]); g.stroke(); }, dotP = (g, x, y, r, c, I) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = I.pan; g.lineWidth = 4; g.stroke(); };
const lineP = (g, P, c, w, ds) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(ds || []); trace(g, P); g.stroke(); g.setLineDash([]); };
function dayAx(g, key, end, X, y, I) { for (let t = 0; t <= end; t += 24) { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[X(t), 14], [X(t), y - 22]]); g.stroke(); if (t + 12 <= end) txt(g, MC.dayS(key, t), X(t + 12), y, AXF - 1, I.mut, '', 'center', 600); } }
// Ort: Druck (blau), Böen (orange), Regen (Balken)
function drawDiary(c, key, x, n, t) {
  cvs(c, (g, W, H, I) => {
    const wx = MC.WX[key]; if (!wx) return wait(g, W, H, I); const D = MC.diary(key, x, n), x0 = 70, x1 = W - 62, X = q => lerp(x0, x1, q / wx.end), p0 = Math.min(995, Math.floor(D.pmin / 5) * 5), p1 = Math.max(1020, Math.ceil(D.pmax / 5) * 5), Y = p => lerp(H - 56, 24, (p - p0) / (p1 - p0)), Yg = v => lerp(H - 56, 24, v / 100); dayAx(g, key, wx.end, X, H - 20, I);
    for (let p = p0; p <= p1; p += 10) { hl(g, x0, x1, Y(p), I); txt(g, String(p), x0 - 8, Y(p), AXF, I.blu, '', 'right', 600); } for (const v of [0, 50, 100]) txt(g, String(v), x1 + 8, Yg(v), AXF, I.org, '', 'left', 600); D.L.forEach(a => { if (a.rr < 0.1) return; const h = Math.sqrt(Math.min(1, a.rr / 12)) * (H - 80) * 0.6; g.fillStyle = 'rgba(47,125,240,.38)'; g.fillRect(X(a.t) - 6, H - 56 - h, 12, h); });
    lineP(g, D.L.map(a => [X(a.t), Yg(a.g)]), I.org, 4); lineP(g, D.L.map(a => [X(a.t), Y(a.p)]), I.blu, 5); lineP(g, [[X(t), 18], [X(t), H - 50]], COL.mk, 3); dotP(g, X(t), Y(MC.val(key, 'pm', t, x, n)), 9, COL.mk, I);
  });
}
// Phasendiagramm nach Hart (2003), vereinfacht: unten kalt oder warm, oben kalt oder warm
function drawPhase(c, key, t) {
  cvs(c, (g, W, H, I) => {
    const wx = MC.WX[key]; if (!wx) return wait(g, W, H, I); const x0 = 20, x1 = W - 16, y0 = 16, y1 = H - 46, X = v => lerp(x0, x1, (clamp(v, -140, 110) + 140) / 250), Y = v => lerp(y1, y0, (clamp(v, -235, 75) + 235) / 310);
    g.fillStyle = I.dk ? '#17305c' : '#d9e6fb'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = I.dk ? '#4d3714' : '#fdebc8'; g.fillRect(X(0), Y(0), x1 - X(0), y1 - Y(0)); g.fillStyle = I.dk ? '#5c1a2b' : '#fbd3da'; g.fillRect(X(0), y0, x1 - X(0), Y(0) - y0); lineP(g, [[X(0), y0], [X(0), y1]], I.mut, 2); lineP(g, [[x0, Y(0)], [x1, Y(0)]], I.mut, 2);
    txt(g, 'Cold core', x0 + 14, y1 - 22, 25, KCOL.cold, '', 'left'); txt(g, 'Warm only below', x1 - 12, y1 - 22, 25, I.amb, '', 'right'); txt(g, 'Deep warm core', x1 - 12, y0 + 22, 25, I.red, '', 'right'); txt(g, 'lower half of the storm: colder → warmer', (x0 + x1) / 2, H - 18, AXF - 1, I.mut, '', 'center', 600);
    const L = wx.T, P = L.map(q => [X(q.VL), Y(q.VU)]); lineP(g, P, I.dk ? 'rgba(255,255,255,.35)' : 'rgba(20,40,70,.3)', 3); for (let i = 1; i < L.length; i++) if (L[i].t <= t + 0.1) lineP(g, [P[i - 1], P[i]], I.ink, 5); dotP(g, ...P[0], 8, I.ink, I); txt(g, 'start', P[0][0] + (P[0][0] < 90 ? 34 : -34), P[0][1] - 14, 20, I.ink, I.halo); const q = MC.storm(key, t); if (q) dotP(g, X(q.VL), Y(q.VU), 13, COL.mk, I);
  });
}
// Druck im Zentrum und Böen aus ERA5, dazu der gemessene Wert
function drawLife(c, key, t) {
  cvs(c, (g, W, H, I) => {
    const wx = MC.WX[key], K = MC.CASES[key]; if (!wx) return wait(g, W, H, I); const L = wx.T, x0 = 70, x1 = W - 14, X = q => lerp(x0, x1, q / wx.end), p0 = 975, p1 = 1030, Y = p => lerp(H - 56, 30, (p - p0) / (p1 - p0)); dayAx(g, key, wx.end, X, H - 20, I); for (let p = 980; p <= p1; p += 10) { hl(g, x0, x1, Y(p), I); txt(g, String(p), x0 - 8, Y(p), AXF, I.mut, '', 'right', 600); }
    for (let i = 1; i < L.length; i++) lineP(g, [[X(L[i - 1].t), Y(L[i - 1].p)], [X(L[i].t), Y(L[i].p)]], KCOL[MC.kern(L[i])], 7); const [mt, mp, mn] = K.meas; lineP(g, [[X(mt), Y(MC.storm(key, mt).p)], [X(mt), Y(mp)]], I.ink, 3, [6, 6]); dotP(g, X(mt), Y(mp), 11, I.ink, I); const rt = X(mt) > W * 0.6; txt(g, `measured: ${mn}`, X(mt) + (rt ? -8 : 20), Y(mp) + (rt ? 30 : 0), 22, I.ink, I.halo, rt ? 'right' : 'left'); const q = MC.storm(key, t); if (q) dotP(g, X(t), Y(q.p), 12, COL.mk, I);
  });
}
const T5S = [[-8, '#e0364b', '−8 °C'], [-18, '#f2a516', '−18 °C'], [-28, '#1d6fe0', '−28 °C']];
const FIG = {
  dia: c => S.mk && drawDiary(c, S.cas, S.px, S.pn, S.t), pha: c => drawPhase(c, S.cas, S.t), lif: c => drawLife(c, S.cas, S.t),
  vmx: c => cvs(c, (g, W, H, I) => { const x0 = 70, x1 = W - 14, X = v => lerp(x0, x1, (v - 12) / 19), Y = v => lerp(H - 64, 20, v / 160); for (const v of [0, 34, 64, 100, 150]) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF, I.mut, '', 'right', 600); } txt(g, 'hurricane force', x0 + 10, Y(64) - 14, 20, I.mut, '', 'left', 600); for (let s = 12; s <= 30; s += 3) txt(g, s + '°', X(s), H - 42, AXF, I.mut, '', 'center', 600); txt(g, 'sea temperature', (x0 + x1) / 2, H - 15, AXF - 1, I.mut, '', 'center', 600); txt(g, 'kt', x0 - 10, 14, 19, I.mut, '', 'right', 600);
    g.save(); g.beginPath(); g.rect(x0, 10, x1 - x0, H - 74); g.clip(); for (const [t, co] of T5S) { const P = []; for (let s = 12; s <= 31; s += 0.25) P.push([X(s), Y(MC.vmax(s, t))]); lineP(g, P, co, 5); } g.restore(); if (S.mode === 'engine') dotP(g, X(S.sst), clamp(Y(MC.vmax(S.sst, S.t5)), 16, H - 66), 13, COL.mk, I); }),
  tml: c => drawPass(c), pro: c => drawPro(c),
  siz: c => cvs(c, (g, W, H, I) => { const k = W / 1650, y = H * 0.52, sp = (x, R, r, co) => { const G = g.createRadialGradient(x, y, r, x, y, R); G.addColorStop(0, co); G.addColorStop(0.55, co + 'aa'); G.addColorStop(1, co + '18'); g.fillStyle = G; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.lineCap = 'round'; for (let a = 0; a < 4; a++) { const P = []; for (let q = 0; q <= 1; q += 0.04) { const rr = lerp(r * 1.4, R * 0.95, q), th = a * TAU / 4 + Math.log(rr / r) / 0.42; P.push([x + rr * Math.cos(th), y + rr * Math.sin(th)]); } lineP(g, P, I.dk ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.85)', R * 0.07); } g.fillStyle = I.pan; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }; sp(W * 0.17, 140 * k, 12 * k, '#1d6fe0'); sp(W * 0.66, 450 * k, 24 * k, '#7c3aed'); txt(g, 'Medicane', W * 0.17, y + 140 * k + 30, 25, I.ink, ''); txt(g, 'about 300 km', W * 0.17, y + 140 * k + 58, 21, I.mut, '', 'center', 600); txt(g, 'Hurricane', W * 0.66, H - 44, 25, I.ink, I.halo); txt(g, 'about 900 km', W * 0.66, H - 18, 21, I.ink, I.halo, 'center', 600); }),
};
// Durchzug am Flugplatz: Druck, Wind mit Böen, Zustand als Farbband
const STC = { closed: '#d3263f', cross: '#f08a24', cb: '#8b5cf6', eye: '#ff2f86', ok: '#26a65b' };
const passL = () => { const L = []; for (let t = -15; t <= 15.01; t += 0.25) L.push(MC.pass(S.apt, S.off, S.force, S.spd, t)); return L; };
function drawPass(c) {
  cvs(c, (g, W, H, I) => {
    if (S.mode !== 'port') return wait(g, W, H, I); const L = passL(), x0 = 62, x1 = W - 70, X = t => lerp(x0, x1, (t + 15) / 30), B = H - 78, Y = v => lerp(B, 18, v / 110), Yp = p => lerp(B, 18, (p - 970) / 45); for (const v of [0, 25, 50, 75, 100]) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF, I.org, '', 'right', 600); } for (const p of [980, 990, 1000, 1010]) txt(g, String(p), x1 + 8, Yp(p), AXF - 1, I.blu, '', 'left', 600);
    L.forEach(q => { g.fillStyle = STC[q.st]; g.fillRect(X(q.tt) - 0.5, B + 10, X(0.25) - X(0) + 1, 18); }); for (const t of [-12, -6, 0, 6, 12]) txt(g, (t > 0 ? '+' : t < 0 ? '−' : '') + Math.abs(t) + ' h', X(t), H - 22, AXF, I.mut, '', 'center', 600);
    lineP(g, L.map(q => [X(q.tt), Yp(q.p)]), I.blu, 4, [10, 7]); lineP(g, L.map(q => [X(q.tt), Y(q.ff)]), I.org, 5); lineP(g, L.map(q => [X(q.tt), Y(q.ga)]), I.org, 2.5, [4, 5]); lineP(g, [[X(S.tt), 14], [X(S.tt), B + 30]], COL.mk, 4);
  });
}
// Flugprofil: Oberkanten der Wolken entlang der Strecke
function drawPro(c) {
  cvs(c, (g, W, H, I) => {
    if (!WXR() || S.mode !== 'fly') return wait(g, W, H, I); plan(); const F = FT2, P = F.P, x0 = 78, x1 = W - 12, N = P.length - 1, X = u => lerp(x0, x1, u), Y = z => lerp(H - 44, 14, z / 14); for (const z of [0, 3.05, 6.1, 9.14, 12.19]) { hl(g, x0, x1, Y(z), I); txt(g, z ? 'FL' + Math.round(z * 3.28084) * 10 : 'sea', x0 - 8, Y(z), AXF - 3, I.mut, '', 'right', 600); }
    P.forEach((p, i) => { const x = X((i - 0.5) / N), w = (x1 - x0) / N + 0.7; if (p.top > 1) { g.fillStyle = p.hit ? 'rgba(225,29,72,.6)' : I.dk ? 'rgba(200,215,240,.45)' : 'rgba(110,128,152,.5)'; g.fillRect(x, Y(p.top), w, Y(0.5) - Y(p.top)); } if (p.rain > 0.8) { g.fillStyle = 'rgba(47,125,240,.35)'; g.fillRect(x, Y(0.5), w, Y(0) - Y(0.5)); } });
    lineP(g, [[x0, Y(MC.FLK)], [x1, Y(MC.FLK)]], COL.mk, 4); dotP(g, X(S.u), Y(MC.FLK), 11, COL.mk, I); txt(g, F.A.n, x0, H - 20, AXF, I.mut, '', 'left', 600); txt(g, F.B.n, x1, H - 20, AXF, I.mut, '', 'right', 600);
  });
}
