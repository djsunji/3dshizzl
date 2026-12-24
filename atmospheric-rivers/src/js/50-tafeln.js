// Zeichnungen im Menü und in den Lektionen: Tagebuch eines Ortes, Skala, Wassermenge, Höhenprofil, Schnitt am Hang, Flughafen, Flugprofil.
const cvs = (c, f) => { if (!c) return; const g = c.getContext('2d'), I = inkC(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.fillStyle = I.pan; g.fillRect(0, 0, c.width, c.height); f(g, c.width, c.height, I); };
const AXF = 22, wait = (g, W, H, I) => txt(g, 'Loading …', W / 2, H / 2, 26, I.mut, '');
const hl = (g, x0, x1, y, I) => { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[x0, y], [x1, y]]); g.stroke(); }, dotP = (g, x, y, r, c, I) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = I.pan; g.lineWidth = 4; g.stroke(); };
const lineP = (g, P, c, w, ds) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.setLineDash(ds || []); trace(g, P); g.stroke(); g.setLineDash([]); };
function dayAx(g, key, end, X, y, I) { for (let t = 0; t <= end; t += 24) { g.strokeStyle = I.grid; g.lineWidth = 2; trace(g, [[X(t), 14], [X(t), y - 22]]); g.stroke(); if (t + 12 <= end) txt(g, AR.dayS(key, t), X(t + 12), y, AXF - 2, I.mut, '', 'center', 600); } }
// Ort: Transport (Fläche in den Farben der Stufen) und Regen (Balken), Schwelle 250
function drawDiary(c, key, x, n, t) {
  cvs(c, (g, W, H, I) => {
    const wx = AR.WX[key]; if (!wx) return wait(g, W, H, I); const D = AR.diary(key, x, n), x0 = 70, x1 = W - 14, X = q => lerp(x0, x1, q / wx.end), top = Math.max(1000, Math.ceil(D.mx / 250) * 250), B = H - 56, Y = v => lerp(B, 20, v / top); dayAx(g, key, wx.end, X, H - 20, I);
    for (let v = 0; v <= top; v += 250) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF - 1, I.mut, '', 'right', 600); }
    for (let i = 1; i < D.L.length; i++) { const a = D.L[i - 1], b = D.L[i]; for (let k = 0; k < 6; k++) { const v0 = lerp(a.ivt, b.ivt, k / 6), v1 = lerp(a.ivt, b.ivt, (k + 1) / 6), m = (v0 + v1) / 2, xa = X(lerp(a.t, b.t, k / 6)), xb = X(lerp(a.t, b.t, (k + 1) / 6)); g.fillStyle = m < 250 ? (I.dk ? '#33435f' : '#c9d3df') : ivCol(m, _fc).getStyle(); g.beginPath(); g.moveTo(xa, B); g.lineTo(xa, Y(v0)); g.lineTo(xb + 0.6, Y(v1)); g.lineTo(xb + 0.6, B); g.fill(); } }
    D.L.forEach(a => { if (a.rr < 0.1) return; const h = Math.sqrt(Math.min(1, a.rr / 12)) * (H - 80) * 0.55; g.fillStyle = I.dk ? 'rgba(12,24,60,.75)' : 'rgba(18,48,120,.62)'; g.fillRect(X(a.t) - 5, B - h, 10, h); });
    lineP(g, [[x0, Y(250)], [x1, Y(250)]], I.ink, 3, [10, 7]); lineP(g, [[X(t), 18], [X(t), B + 6]], COL.mk, 4); dotP(g, X(t), Y(AR.val(key, 'ivt', t, x, n)), 10, COL.mk, I);
  });
}
// Skala nach Ralph u. a. (2019): höchster Transport gegen Dauer, mit dem gewählten Ort
function drawScale(c, D, pts) {
  cvs(c, (g, W, H, I) => {
    const x0 = 84, x1 = W - 16, y1 = H - 62, y0 = 16, X = h => lerp(x0, x1, h / 72), Y = v => lerp(y1, y0, (v - 250) / 1250); const HB = [0, 24, 48, 72]; for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) { const v = 250 + k * 250, cat = AR.rate(v + 10, HB[i] + 12); g.fillStyle = cat ? CATC[cat] : (I.dk ? '#2a3a57' : '#dbe3ec'); g.fillRect(X(HB[i]) + 1.5, Y(v + 250) + 1.5, X(24) - X(0) - 3, Y(v) - Y(v + 250) - 3); txt(g, cat ? 'AR ' + cat : 'none', pts ? X(HB[i]) + 40 : (X(HB[i]) + X(HB[i + 1])) / 2, pts ? Y(v) - 16 : (Y(v) + Y(v + 250)) / 2, pts ? 22 : 30, cat ? (cat === 3 ? '#1a1a1a' : '#fff') : I.mut, ''); }
    for (let v = 250; v <= 1250; v += 250) txt(g, String(v), x0 - 10, Y(v), AXF, I.mut, '', 'right', 600); HB.forEach((h, i) => txt(g, i === 3 ? 'longer' : h + ' h', i === 3 ? x1 - 30 : X(h), H - 40, AXF, I.mut, '', i ? 'center' : 'left', 600)); txt(g, 'hours above 250', (x0 + x1) / 2, H - 14, AXF - 1, I.mut, '', 'center', 600);
    const P = pts || (D && D.best ? [[D.best.mx, D.best.h, '']] : []); for (const [m, h, n] of P) { const px = X(clamp(h, 1, 71)), py = Y(clamp(m, 262, 1488)); dotP(g, px, py, 14, COL.mk, I); if (n) txt(g, n, px + (px > W * 0.72 ? -22 : 22), py + 4, 23, '#fff', 'rgba(10,20,40,.9)', px > W * 0.72 ? 'right' : 'left'); }
  });
}
// Dampftransport mit der Höhe in der Achse, daneben der Wind
function drawProfile(c) {
  cvs(c, (g, W, H, I) => {
    const q = WXR() && cutAt(); if (!q) return wait(g, W, H, I); const C = AR.column(S.cas, S.t, q.x, q.n), x0 = 92, x1 = W - 16, Y = z => lerp(H - 48, 16, z / 12), mx = Math.max(200, ...C.map(a => a.fl)), X = v => lerp(x0, x1, v / mx / 1.05), Xk = v => lerp(x0, x1, v / 140); for (const z of [0, 3.048, 6.096, 9.144, 12]) { hl(g, x0, x1, Y(z), I); txt(g, z ? fmt(Math.round(z * 3.28084) * 1000) : 'sea', x0 - 8, Y(z), AXF - 3, I.mut, '', 'right', 600); }
    for (let k = 0; k < 96; k++) { const z = (k + 0.5) / 8, f = C.findIndex(a => a.z > z), a = C[f - 1], b = C[f], v = lerp(a.fl, b.fl, (z - a.z) / (b.z - a.z)); g.fillStyle = `rgb(${flCol(v).join()})`; g.fillRect(x0, Y(z + 0.065), X(v) - x0, Y(0) - Y(0.13)); }
    lineP(g, C.map(a => [Xk(a.kt), Y(a.z)]), I.org, 5); for (const v of [50, 100]) txt(g, v + ' kt', Xk(v), H - 24, AXF - 1, I.org, '', 'center', 600); txt(g, 'ft', x0 - 10, H - 24, 19, I.mut, '', 'right', 600);
  });
}
// Schnitt quer zum Fluss im Menü
let secM = null; function drawSec(c) {
  if (!c) return; const q = WXR() && cutAt(); if (!q) return cvs(c, wait); const w = 100, h = 34, k = [S.cas, tq(), S.cu.toFixed(3), !!HGN()].join(); if (!secM || secM.k !== k) secM = { k, s: section(S.cas, tq(), q, w, h, 10) }; drawSection(c.getContext('2d'), c.width, c.height, secM.s, w, h, 10, { fs: 21, gk: 0.6 });
}
// Hang: mittlere Höhe und Regen entlang der Strömung durch den gewählten Ort oder die Mitte
function drawHill(c) {
  cvs(c, (g, W, H, I) => {
    if (!BLOCK.M || !BLOCK.H[S.cas] || S.mode !== 'hill') return wait(g, W, H, I); const M = BLOCK.M, h = BLOCK.H[S.cas], n = 144, x0 = 64, x1 = W - 74, B = H - 46, sn = S.fz - AR.SNOWD, hS = [], pS = []; const L = AR.BLK[S.cas].pts.find(q => q[0] === S.pt), t0 = L ? AR.toBlk(S.cas, L[1], L[2])[1] : 0;
    for (let i = 0; i < n; i++) { const s = (i / (n - 1) - 0.5) * AR.BL, a = [-9, -4.5, 0, 4.5, 9].map(d => t0 + d); hS.push(a.reduce((q, t) => q + AR.blkAt(h, s, t), 0) / 5); pS.push(a.reduce((q, t) => q + AR.blkAt(M.o.P, s, t), 0) / 5 * S.hr); } const mh = Math.max(2, Math.ceil(Math.max(...hS))), mp = Math.max(100, Math.ceil(Math.max(...pS) / 100) * 100), X = i => lerp(x0, x1, i / (n - 1)), Y = z => lerp(B, 60, z / mh * 0.62), Yp = v => lerp(B, 16, v / mp);
    for (let v = 0; v <= mp; v += mp / 2) { hl(g, x0, x1, Yp(v), I); txt(g, fmt(v), x1 + 8, Yp(v), AXF - 1, I.blu, '', 'left', 600); } g.fillStyle = I.dk ? '#6a7f5e' : '#8fa57d'; trace(g, [[x0, B], ...hS.map((v, i) => [X(i), Y(v)]), [x1, B]], true); g.fill(); g.save(); trace(g, [[x0, B], ...hS.map((v, i) => [X(i), Y(v)]), [x1, B]], true); g.clip(); g.fillStyle = '#f7fbff'; g.fillRect(x0, 0, x1 - x0, Math.max(0, Y(sn))); g.restore();
    lineP(g, [[x0, Y(sn)], [x1, Y(sn)]], '#58b4ff', 3, [10, 7]); lineP(g, pS.map((v, i) => [X(i), Yp(v)]), I.blu, 6); for (let z = 1; z <= mh; z++) txt(g, z + ' km', x0 - 6, Y(z), AXF - 3, I.mut, '', 'right', 600); txt(g, 'wind →', x0 + 8, H - 20, AXF, I.mut, '', 'left', 600); txt(g, 'mm', x1 + 10, H - 20, AXF - 1, I.blu, '', 'left', 600); if (L) { const i = (AR.toBlk(S.cas, L[1], L[2])[0] / AR.BL + 0.5) * (n - 1), z = hS[Math.round(clamp(i, 0, n - 1))]; dotP(g, X(i), Y(z), 10, COL.mk, I); }
  });
}
// Flughafen: Wind mit Böen, Regen, Zustand als Farbband
const STC = { cross: '#d3263f', shear: '#f08a24', rain: '#2f7de0', ok: '#26a65b' };
function drawPort(c) {
  cvs(c, (g, W, H, I) => {
    if (S.mode !== 'port' || !WXR()) return wait(g, W, H, I); const E = W0().end, L = []; for (let t = 0; t <= E; t += 1.5) L.push(AR.port(S.apt, t)); const x0 = 56, x1 = W - 14, X = t => lerp(x0, x1, t / E), B = H - 84, mx = Math.max(60, Math.ceil(Math.max(...L.map(q => Math.max(q.g, q.llj.kt))) / 20) * 20), Y = v => lerp(B, 16, v / mx); dayAx(g, S.cas, E, X, H - 18, I); for (let v = 0; v <= mx; v += 20) { hl(g, x0, x1, Y(v), I); txt(g, String(v), x0 - 8, Y(v), AXF - 1, I.org, '', 'right', 600); }
    L.forEach(q => { if (q.rr > 0.1) { const h = Math.sqrt(Math.min(1, q.rr / 10)) * (B - 20) * 0.6; g.fillStyle = 'rgba(47,125,240,.4)'; g.fillRect(X(q.t) - 3, B - h, 7, h); } g.fillStyle = STC[q.st]; g.fillRect(X(q.t - 0.75), B + 10, X(1.5) - X(0) + 1, 18); });
    lineP(g, L.map(q => [X(q.t), Y(q.llj.kt)]), I.vio, 4, [10, 7]); lineP(g, L.map(q => [X(q.t), Y(q.ff)]), I.org, 5); lineP(g, L.map(q => [X(q.t), Y(q.g)]), I.org, 2.5, [4, 5]); lineP(g, [[X(S.t), 14], [X(S.t), B + 30]], COL.mk, 4);
  });
}
// Flugprofil: Wolken, Temperatur unter null und Vereisung entlang der Strecke; Nullgradgrenze
let proM = null;
function drawPro(c) {
  cvs(c, (g, W, H, I) => {
    if (!WXR() || S.mode !== 'fly') return wait(g, W, H, I); plan(); const F = FT2, P = F.P, x0 = 84, x1 = W - 12, N = P.length - 1, B = H - 44, X = u => lerp(x0, x1, u), Y = z => lerp(B, 12, z / 12); const k = [ftK, I.dk].join(); if (!proM || proM.k !== k) { const o = document.createElement('canvas'), w = N + 1, h = 48; o.width = w; o.height = h; const q = o.getContext('2d'), im = q.createImageData(w, h); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const z = (1 - (j + 0.5) / h) * 12, cl2 = AR.val3(S.cas, 'c3', S.t, P[i].x, P[i].n, z), Tm = AR.val3(S.cas, 't3', S.t, P[i].x, P[i].n, z), ic = Tm < 0 && Tm > -20 && cl2 > 0.35, a = smooth(cl2, 0.2, 0.75), s = ic ? [139, 92, 246] : I.dk ? [150, 168, 196] : [140, 154, 174]; im.data.set([...s, 235 * a], (j * w + i) * 4); } q.putImageData(im, 0, 0); proM = { k, o }; }
    for (const z of [0, 3.048, 6.096, 9.144, 12]) { hl(g, x0, x1, Y(z), I); txt(g, z ? 'FL' + String(Math.round(z * 3.28084) * 10).padStart(3, '0') : 'sea', x0 - 8, Y(z), AXF - 3, I.mut, '', 'right', 600); } g.imageSmoothingEnabled = true; g.drawImage(proM.o, x0, 12, x1 - x0, B - 12);
    lineP(g, P.map((q, i) => [X(i / N), Y(q.fz)]), '#1f8bff', 4, [10, 6]); g.fillStyle = '#7a6a58'; trace(g, [[x0, B], ...P.map((q, i) => [X(i / N), Y(hMap(q.x, q.n))]), [x1, B]], true); g.fill(); lineP(g, [[x0, Y(F.z)], [x1, Y(F.z)]], COL.mk, 4); dotP(g, X(S.u), Y(F.z), 11, COL.mk, I); txt(g, F.A.n, x0, H - 20, AXF, I.mut, '', 'left', 600); txt(g, F.B.n, x1, H - 20, AXF, I.mut, '', 'right', 600);
  });
}
const FIG = {
  dia: c => S.mk && drawDiary(c, S.cas, S.px, S.pn, S.t), sca: c => drawScale(c, S.mk && WXR() ? AR.diary(S.cas, S.px, S.pn) : null), pro: c => drawProfile(c), sec: c => drawSec(c), hil: c => drawHill(c), prt: c => drawPort(c), fli: c => drawPro(c),
  flo: c => cvs(c, (g, W, H, I) => { const q = WXR() && rivNow(); if (!q) return wait(g, W, H, I); const a = AR.across(q, S.cu), L = [['Rhine at Basel', AR.RHEIN, '#8796ab'], ['Mississippi', AR.MISS, '#6d9e86'], ['Amazon', AR.AMAZON, '#2f8fe0'], ['This river of vapour', a.flow, COL.mk]], mx = Math.max(a.flow, AR.AMAZON * 1.4), x0 = 250; L.forEach(([n, v, co], i) => { const y = 44 + i * 74, w = Math.max(3, (W - x0 - 150) * v / mx); txt(g, n, x0 - 14, y, 25, I.ink, '', 'right', 700); g.fillStyle = co; g.fillRect(x0, y - 21, w, 42); const m = v / 1e6; txt(g, (m < 10 ? m.toFixed(0) : Math.round(m / 5) * 5) + ' million', x0 + w + 10, y, 23, I.ink, '', 'left', 600); }); txt(g, 'kilograms of water per second', x0, H - 22, AXF, I.mut, '', 'left', 600); }),
  two: c => drawScale(c, null, SCP().filter(Boolean)),
};
// Orte zum Vergleich in der Lektion zur Skala
const SCP = () => [['cal', 'San Francisco'], ['cal', 'Los Angeles'], ['bc', 'Vancouver']].map(([k, n]) => { if (!AR.WX[k]) return null; const q = AR.city(n), D = AR.diary(k, q.x, q.y); return D.best ? [D.best.mx, D.best.h, n] : null; });
