/* Concorde, Teil 10: Zelle. Rumpf, ogivaler Deltaflügel, Seitenflosse, Knicknase mit Visier, Fenster, Türen, Lackierung und Struktur.
   Umrisse in Metern aus einem Dreiseitenriss abgegriffen (Wikimedia Commons, «Concorde v1.0»), Länge 61,66 m, Spannweite 25,6 m.
   Rumpf: [d, halbe Breite, Oberkante, Unterkante]; d = Abstand von der Bugspitze. */
const _fus = curve([
  [0, 0.012, 4.525, 4.505], [0.5, 0.045, 4.57, 4.485], [1, 0.12, 4.675, 4.465], [2, 0.29, 4.895, 4.40], [3, 0.45, 5.11, 4.34], [4, 0.60, 5.325, 4.28], [5, 0.75, 5.53, 4.22], [5.5, 0.82, 5.66, 4.195], [6, 0.89, 5.84, 4.17], [6.6, 0.97, 6.06, 4.15], [7, 1.02, 6.19, 4.14], [7.5, 1.07, 6.31, 4.12], [8, 1.105, 6.40, 4.10], [9, 1.165, 6.53, 4.05], [10, 1.215, 6.645, 4.00],
  [12, 1.325, 6.87, 3.93], [14, 1.40, 7.02, 3.88], [16, 1.43, 7.09, 3.83], [18, 1.435, 7.11, 3.79], [24, 1.435, 7.04, 3.72], [32, 1.435, 6.97, 3.63], [38, 1.435, 6.88, 3.57], [42, 1.40, 6.83, 3.52], [45, 1.30, 6.79, 3.49], [46.8, 1.21, 6.76, 3.55], [48, 1.13, 6.73, 3.72], [50, 1.00, 6.70, 3.98], [52, 0.86, 6.66, 4.28], [54, 0.72, 6.62, 4.62], [56, 0.565, 6.59, 4.99], [58, 0.39, 6.55, 5.41], [60, 0.20, 6.50, 5.86], [61.3, 0.07, 6.455, 6.17], [61.66, 0.02, 6.40, 6.30]
]);
const fusC = d => { const c = _fus(d); c.unshift(d); return c; };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const midY = c => lerp(c[3], c[2], 0.52);
/* Kantung der oberen Hälfte: um das Cockpit ist der Querschnitt oben flach mit runden Schultern, sonst elliptisch. So liegen Frontscheibe und Visier über die ganze Breite fast eben */
const eTop = d => lerp(1, 0.52, sstep(3.2, 5.2, d) * (1 - sstep(8.0, 11.8, d)));
/* Punkt der Haut bei d; a = Winkel von oben über rechts nach unten. off = Abstand nach aussen */
function skinP(d, a, off) { const c = fusC(d), m = midY(c), co = Math.cos(a), si = Math.sin(a), e = co < 0 ? lerp(1, 0.8, sstep(20, 26, d) * (1 - sstep(44, 50, d))) : eTop(d); off = off || 0; return V(X(d), m + spow(co, e) * ((co > 0 ? c[2] - m : m - c[3]) + off), spow(si, e) * (c[1] + off)); }
/* Winkel, bei dem die Haut die Höhe y hat (obere Hälfte und untere Hälfte ohne Kantung) */
function angAt(d, y) { const c = fusC(d), m = midY(c); return y > m ? Math.acos(Math.pow(clamp((y - m) / (c[2] - m), 0, 1), 1 / eTop(d))) : Math.acos(clamp((y - m) / (m - c[3]), -1, 1)); }
const halfAt = (d, y) => fusC(d)[1] * Math.pow(Math.sin(angAt(d, y)), y > midY(fusC(d)) ? eTop(d) : 1);
/* Winkel in der oberen Hälfte, bei dem die Haut den Abstand z von der Mitte hat */
const angZ = (d, z) => Math.sign(z) * Math.asin(Math.pow(clamp(Math.abs(z) / fusC(d)[1], 0, 1), 1 / eTop(d)));
const topAt = d => fusC(d)[2], botAt = d => fusC(d)[3];
/* Trennlinie zwischen Knicknase und Rumpf: unten d = 6,0, oben 7,02 */
const NOSE = { pd: 6.9, py: 4.6, sill: 5.58, v0: 5.32 };
const dCut = y => tab([[4.0, 6.02], [4.6, 5.96], [5.1, 6.02], [5.45, 6.28], [5.8, 6.66], [6.2, 7.02], [6.6, 7.10]], y);
function cutD(a) { let d = 6.4; for (let i = 0; i < 9; i++) d = lerp(d, dCut(skinP(d, a).y), 0.7); return d; }
const sideUV = p => [(NX - p.x) / AC.len, (p.y - 3.3) / 4];

/* ---------- Lackierung: Rumpfseiten, Flügel, Flosse ---------- */
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 80, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.012 + 0.02 * erand(); q.addColorStop(0, 'rgba(70,80,92,' + a * 1.6 + ')'); q.addColorStop(1, 'rgba(70,80,92,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const DOOR = {}, DJ = [48, 59];                                                              // vordere linke Tür: Streifen der Haut in 72 Teilen
const DOORS = [[26.4, 27.15, 4.95, 6.6, -1], [43.95, 44.7, 4.9, 6.45, -1], [11.2, 11.85, 4.9, 6.15, 1], [26.4, 27.05, 4.95, 6.2, 1], [48.9, 49.7, 4.75, 6.3, 1]];      // d0, d1, y0, y1, Seite; Servicetüren rechts niedriger
function sideTex(sd) {
  const W0 = TOUCH ? 4096 : 8192, H0 = TOUCH ? 256 : 512;
  return canvasTex(W0, H0, (g, W, H) => {
    const X0 = d => d / AC.len * W, Y0 = y => H - (y - 3.3) / 4 * H, k = W / 8192, m = W / AC.len, n = H / 4; g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H); weather(g, W, H, 60);
    const L = (a, b, c, d, al, w) => { g.strokeStyle = 'rgba(60,72,86,' + (al || 0.3) + ')'; g.lineWidth = (w || 1.6) * k; g.beginPath(); g.moveTo(X0(a), Y0(b)); g.lineTo(X0(c), Y0(d)); g.stroke(); };
    [2.95, 9.1, 11.0, 13.9, 17.3, 20.6, 24.0, 28.6, 32.0, 35.4, 38.8, 42.2, 45.4, 48.4, 51.2, 54.2, 57.2].forEach(d => L(d, 3.3, d, 7.3)); [5.35, 6.75].forEach(y => L(8, y, 57, y, 0.16));
    /* Bemalung: zwei Bänder, vorn als feine Linie unter den Fenstern, hinter dem Flügel breit nach oben zum Heck */
    { const band = (lo, hi, col) => { g.fillStyle = col; g.beginPath(); const ds = span(7.6, 61.66, 160); ds.forEach((d, i) => i ? g.lineTo(X0(d), Y0(hi(d))) : g.moveTo(X0(d), Y0(hi(d)))); ds.reverse().forEach(d => g.lineTo(X0(d), Y0(lo(d)))); g.fill(); }, rise = d => 4.60 + 2.35 * Math.pow(sstep(38, 62, d), 1.25), wd = d => 0.02 + 0.10 * sstep(7.6, 24, d) + 1.25 * sstep(40, 57, d);
      band(d => rise(d) - wd(d), rise, '#14265e'); band(d => rise(d) + 0.05, d => rise(d) + 0.05 + 0.02 + 0.04 * sstep(7.6, 24, d) + 0.34 * sstep(40, 57, d), '#2f7df0'); band(d => rise(d) + 0.12 + 0.04 * sstep(7.6, 24, d) + 0.34 * sstep(40, 57, d), d => rise(d) + 0.13 + 0.05 * sstep(7.6, 24, d) + 0.44 * sstep(40, 57, d), '#58c7f3'); }
    DOORS.filter(q => q[4] === sd).forEach(q => { g.strokeStyle = 'rgba(38,48,62,.85)'; g.lineWidth = 3 * k; const r = 0.12 * n; g.beginPath(); g.moveTo(X0(q[0]) + r, Y0(q[3])); g.lineTo(X0(q[1]) - r, Y0(q[3])); g.lineTo(X0(q[1]), Y0(q[3]) + r); g.lineTo(X0(q[1]), Y0(q[2]) - r); g.lineTo(X0(q[1]) - r, Y0(q[2])); g.lineTo(X0(q[0]) + r, Y0(q[2])); g.lineTo(X0(q[0]), Y0(q[2]) - r); g.lineTo(X0(q[0]), Y0(q[3]) + r); g.closePath(); g.stroke(); });
    /* Schriftzug vorn: rechts gespiegelt gemalt, weil die Seite von der anderen Richtung gesehen wird */
    const txt = (t, d, y, h, col, w, al) => { g.save(); g.translate(X0(d), Y0(y)); g.scale((sd > 0 ? -1 : 1) * m / n, 1); g.fillStyle = col; g.font = w + ' ' + Math.round(h * n * 1.38) + 'px Inter,"Helvetica Neue",Arial,sans-serif'; g.textAlign = al || 'left'; g.textBaseline = 'alphabetic'; g.fillText(t, 0, 0); const q = g.measureText(t).width * m / n / m; g.restore(); return q; };
    if (sd < 0) { const q = txt('ATPL', 14.4, 6.29, 0.50, '#14213d', '800'); txt('Ready', 14.4 + q, 6.29, 0.50, '#2f6df0', '800'); txt('CONCORDE', 9.6, 4.88, 0.24, '#14213d', '700'); } else { const q = txt('ATPL', 21.2, 6.29, 0.50, '#14213d', '800'); txt('Ready', 21.2 - q, 6.29, 0.50, '#2f6df0', '800'); txt('CONCORDE', 11.5, 4.88, 0.24, '#14213d', '700'); }
  });
}
const texMat = (t, r, side) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.36, metalness: 0.02, envMapIntensity: 0.42, side: side == null ? T.DoubleSide : side }); SKINS.push(m); return m; };
MAT.sideL = texMat(sideTex(-1)); MAT.sideR = texMat(sideTex(1));
const DECALS = [];

/* ---------- Flügel: Vorderkante aus dem Riss, Verwindung und Wölbung angenähert ---------- */
const _le = curve([[0, 11.6], [0.8, 14.95], [1.37, 17.35], [1.51, 18], [2.02, 20], [2.54, 22], [3.06, 24], [3.65, 26], [4.26, 28], [4.99, 30], [5.79, 32], [6.76, 34], [7.32, 35], [7.98, 36], [8.64, 37], [9.35, 38], [10.01, 39], [10.67, 40], [11.32, 41], [11.84, 42], [12.27, 43], [12.57, 44], [12.72, 44.8], [12.78, 45.3], [12.80, 46.0]]);
const HD = 45.2;                                                                             // Drehachse der Elevons
const WG = {
  le: z => _le(Math.abs(z))[0], te: z => tab([[0, 47.72], [1.3, 47.70], [11.7, 46.85], [12.45, 46.35], [12.78, 46.12], [12.8, 46.1]], Math.abs(z)),
  yl: z => tab([[0, 4.82], [1.4, 4.74], [3, 4.56], [4.3, 4.42], [5.8, 4.30], [8, 4.11], [10.7, 3.74], [12.0, 3.50], [12.8, 3.38]], Math.abs(z)), yt: z => tab([[0, 4.36], [1.3, 4.32], [4.2, 4.16], [6.9, 3.96], [9.5, 3.66], [12.8, 3.27]], Math.abs(z)),
  y(z, c) { return lerp(WG.yl(z), WG.yt(z), c) + 0.007 * (WG.te(z) - WG.le(z)) * Math.sin(PI * c); }
};
/* Linsenprofil mit runder Nase: halbe Dicke bezogen auf die Dicke */
const airfoil = c => 0.5 * Math.pow(Math.max(0, 4 * c * (1 - c)), 0.72);
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * (WG.te(z) - WG.le(z)) * lerp(0.027, 0.022, clamp(Math.abs(z) / 12.8, 0, 1)) + 0.006;
const wingC = (z, d) => clamp((d - WG.le(z)) / (WG.te(z) - WG.le(z)), 0, 1);
const wingY = (z, d, side) => { const c = wingC(z, d); return WG.y(z, c) + (side || 0) * wingT(z, c); };
const wingP = (s, z, d, side) => V(X(d), wingY(z, d, side), s * z);
function planTex(top) {
  return canvasTex(TOUCH ? 2048 : 4096, TOUCH ? 1024 : 2048, (g, W, H) => {
    const x = d => (d - 11) / 37.2 * W, y = z => H - z / 13 * H, k = W / 4096, line = (l, a, w) => { g.strokeStyle = 'rgba(44,56,72,' + Math.min(1, 1.5 * (a || 0.32)) + ')'; g.lineWidth = (w || 2) * k; g.beginPath(); l.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); };
    g.fillStyle = hexOf(top ? COL.g1 : COL.g2); g.fillRect(0, 0, W, H); weather(g, W, H, 160);
    /* Vorderkante aus blankem Metall: abnehmbare Stücke */
    const zs = span(1.2, 12.78, 90), off = z => WG.le(z) + lerp(1.9, 0.75, clamp((z - 1.3) / 8, 0, 1)); g.fillStyle = 'rgba(176,184,192,.75)'; g.beginPath(); zs.forEach((z, i) => i ? g.lineTo(x(WG.le(z) - 0.3), y(z)) : g.moveTo(x(WG.le(z) - 0.3), y(z))); zs.slice().reverse().forEach(z => g.lineTo(x(Math.min(off(z), HD)), y(z))); g.fill(); line(zs.map(z => [Math.min(off(z), HD), z]), 0.6, 2.6); for (let z = 1.9; z < 12.5; z += 0.62) line([[WG.le(z), z], [off(z), z - 0.12]], 0.5);
    [18.9, 21.5, 24.1, 26.7, 29.3, 31.9, 34.5, 37.1, 39.7, 42.3].forEach(d => line([[d, 0], [d, 12.8]].map((p, i) => i ? [d, Math.max(0, tab(zs.map(z => [off(z), z]), d))] : p), 0.26)); [2.3, 3.6, 5.0, 6.9, 8.1, 9.3, 10.5, 11.6].forEach(z => line([[Math.max(off(z), 17), z], [HD, z]], 0.22));
    line([[HD, 1.3], [HD, 12.76]], 0.85, 4); if (!top) [[17.6, 19.4, 0, 0.5], [35.4, 38.8, 1.5, 4.12]].forEach(b => line([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], 0.7, 3));
    if (top) { g.setLineDash([18 * k, 9 * k]); g.strokeStyle = 'rgba(190,60,50,.7)'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x(30), y(1.9)); g.lineTo(x(44.7), y(1.9)); g.lineTo(x(44.7), y(6.9)); g.stroke(); g.setLineDash([]); }          // hier darf man gehen
  });
}
const planUV = p => [(NX - p.x - 11) / 37.2, Math.min(1, Math.abs(p.z) / 13)];
MAT.top = texMat(planTex(true), 0.4); MAT.low = texMat(planTex(false), 0.45);
function wingSeg(s, zs, da, db) {
  const N = 22, R = zs.map(z => { const a = da(z), b = db(z), f = k => { const t = 0.5 - 0.5 * Math.cos(PI * k / N); return lerp(a, b, t); }, r = []; for (let k = 0; k <= N; k++) r.push(wingP(s, z, f(k), 1)); for (let k = N; k >= 0; k--) r.push(wingP(s, z, f(k), -1)); return r; });
  return new T.Mesh(loft(R, { solid: true, capA: 0, capB: 0, uvf: planUV, mats: (i, j) => j <= N ? 0 : 1 }), [MAT.top, MAT.low]);
}

function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const P_FUS = part('fuselage', 'airframe'), P_WING = part('wings', 'airframe'), P_WIN = part('cabin-windows', 'airframe'), P_FIN = part('fin', 'airframe'), P_DOOR = part('front-door', 'airframe'), P_STRUC = part('structure', 'airframe'), P_NOSE = part('droop-nose', 'nose'), P_VIS = part('visor', 'nose'), P_SCR = part('windscreen', 'nose'), P_NJ = part('nose-jack', 'nose');
const NOSEG = new T.Group(), NOSEI = new T.Group(), VISG = new T.Group(), VISI = new T.Group();
/* Flosse aus der Seitenansicht: Vorderkante d(y), Hinterkante d(y) */
const FIN = { y0: 6.55, y1: 11.99, le: y => tab([[6.5, 42.4], [6.8, 43.36], [7.51, 46.0], [8.29, 48.07], [8.93, 49.45], [9.28, 49.95], [12, 52.94]], y), te: y => lerp(57.28, 56.03, (y - 6.55) / 5.44), h: y => lerp(54.97, 54.67, (y - 6.6) / 5.4), t: y => lerp(0.42, 0.18, (y - 6.55) / 5.44) };
const finT = (y, d) => { const a = Math.max(FIN.le(y), 46.5 - (y - 6.5) * 0), b = FIN.te(y), c = clamp((d - FIN.le(y)) / (b - FIN.le(y)), 0, 1); return airfoil(c) * FIN.t(y) * (y < 8.4 ? sstep(-0.05, 0.6, c) : 1) + 0.004; };
function finSeg(ys, da, db) { const N = 20; return loft(ys.map(y => { const r = [], f = k => lerp(da(y), db(y), 0.5 - 0.5 * Math.cos(PI * k / N)); for (let k = 0; k <= N; k++) r.push(V(X(f(k)), y, finT(y, f(k)))); for (let k = N; k >= 0; k--) r.push(V(X(f(k)), y, -finT(y, f(k)))); return r; }), { solid: true, capA: 0, capB: 0, uvf: p => [(NX - p.x - 42) / 15.4, (p.y - 6.5) / 5.55], mats: () => 0 }); }
/* Flosse: dunkelblau, darüber laufen die Bänder vom Heck zur Spitze */
MAT.finM = texMat(canvasTex(TOUCH ? 1024 : 2048, TOUCH ? 512 : 1024, (g, W, H) => {
  const x = d => (d - 42) / 15.4 * W, y = v => H - (v - 6.5) / 5.55 * H, k = W / 1024, sw = (a, b, c, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x(a), y(6.4)); g.bezierCurveTo(x(a + 4), y(6.9), x(b - 2.2), y(8.2), x(b), y(12.2)); g.lineTo(x(b + c), y(12.2)); g.bezierCurveTo(x(b + c - 1.6), y(8.0), x(a + 5 + c), y(6.8), x(a + 2 * c), y(6.4)); g.fill(); };
  g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, H, W * 0.3, 0); gr.addColorStop(0, '#1b3f9c'); gr.addColorStop(1, '#0f1d4e'); g.fillStyle = gr; g.beginPath(); g.moveTo(x(44.6), y(6.4)); g.bezierCurveTo(x(48.6), y(6.9), x(50.4), y(8.0), x(52.7), y(12.2)); g.lineTo(x(58), y(12.2)); g.lineTo(x(58), y(6.4)); g.fill();
  sw(46.6, 54.2, 0.95, '#2f7df0'); sw(49.4, 55.55, 0.34, '#58c7f3');
  g.strokeStyle = 'rgba(10,18,40,.4)'; g.lineWidth = 1.6 * k; [7.6, 8.9, 10.8].forEach(v => { g.beginPath(); g.moveTo(x(46), y(v)); g.lineTo(x(57.2), y(v)); g.stroke(); });
}));

(function () {
  const N = 72, split = j => j < N / 2 ? 1 : 0, sides = [MAT.sideL, MAT.sideR], ANG = (a0, a1, n) => span(a0, a1, n);
  const tube = (rows, o) => loft(rows, Object.assign({ uvf: sideUV }, o)), full = d => { const r = []; for (let j = 0; j < N; j++) r.push(skinP(d, j / N * TAU)); return r; };
  /* Rumpf hinter der Trennlinie. Zwischen Trennlinie und d = 8,3 folgen die Reihen der schrägen Kante; dort sind die Seitenscheiben ausgespart */
  const A = []; for (let j = 0; j < N * 2; j++) A.push(j / (N * 2) * TAU); const dc = A.map(cutD), D1 = 8.3, nr = 40, rows = span(0, 1, nr).map(u => A.map((a, j) => skinP(lerp(dc[j], D1, u), a)));
  /* Seitenscheiben: abgerundete Vierecke [d, y] in der Seitenansicht. Das Loch in der Haut ist etwas grösser, ein glatter Rahmen deckt den gestuften Rand ab */
  const PN = [[[6.87, 5.67], [7.31, 5.71], [7.60, 6.12], [7.29, 6.10]], [[7.46, 5.75], [7.89, 5.82], [7.97, 5.95], [7.855, 6.15], [7.70, 6.14]]], RC = 0.03;
  const pSd = (q, d, y) => { let e = -9, o = 9; q.forEach((a, k) => { const b = q[(k + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); e = Math.max(e, ((d - a[0]) * dy - (y - a[1]) * dx) / L + RC); }); if (e <= 0) return e - RC; const c = q.map((a, k) => { const p = q[(k + q.length - 1) % q.length], n = q[(k + 1) % q.length], u = [p[0] - a[0], p[1] - a[1]], v = [n[0] - a[0], n[1] - a[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]), si = Math.abs(u[0] * v[1] - u[1] * v[0]) / lu / lv; return [a[0] + RC / si * (u[0] / lu + v[0] / lv), a[1] + RC / si * (u[1] / lu + v[1] / lv)]; }); c.forEach((a, k) => { const b = c[(k + 1) % c.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((d - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); o = Math.min(o, Math.hypot(d - a[0] - t * dx, y - a[1] - t * dy)); }); return o - RC; };
  const pLine = (q, lv) => { const c = [0, 1].map(k => q.reduce((t, a) => t + a[k], 0) / q.length); return span(0, 1, 72).map(t => { const a = t * TAU; let lo = 0, hi = 0.7; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (pSd(q, c[0] + m * Math.cos(a), c[1] + m * Math.sin(a)) < lv) lo = m; else hi = m; } return [c[0] + lo * Math.cos(a), c[1] + lo * Math.sin(a)]; }); }, pAt = (p, s, o) => { const v = skinP(p[0], angAt(p[0], p[1]), o); v.z *= s; return v; };
  const isPane = (i, j) => { const p = rows[i][j].clone().add(rows[i + 1][(j + 1) % A.length]).multiplyScalar(0.5); return Math.abs(p.z) > 0.3 && PN.some(q => pSd(q, NX - p.x, p.y) < 0.022); }; P_FUS.g.add(new T.Mesh(tube(rows, { solid: true, mats: (i, j) => isPane(i, j) ? -1 : j < N ? 1 : 0 }), sides));
  /* Normalen aus der Haut: die Umrisse sind Linienzüge, daraus lässt sich keine glatte Ableitung bilden */
  const onSkin = (g, k) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const d = NX - p.getX(i), a = angAt(d, p.getY(i)), q = skinP(d, a), e = skinP(d, a + 0.02).sub(skinP(d, a - 0.02)), w = skinP(d + 0.03, a).sub(skinP(d - 0.03, a)).cross(e).normalize(); if (w.z * q.z < 0) w.negate(); if (p.getZ(i) < 0) w.z *= -1; w.multiplyScalar(k); n.setXYZ(i, w.x, w.y, w.z); } const ix = g.index, m = 3 * (ix.count / 6 | 0), at = j => V(p.getX(ix.getX(m + j)), p.getY(ix.getX(m + j)), p.getZ(ix.getX(m + j))), a = at(0), f = at(1).sub(a).cross(at(2).sub(a)); if (f.dot(V(n.getX(ix.getX(m)), n.getY(ix.getX(m)), n.getZ(ix.getX(m)))) < 0) for (let i = 0; i < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); } return g; };
  PN.forEach(q => { const l0 = pLine(q, 0), l1 = pLine(q, 0.062), lg = pLine(q, 0.012), c = [0, 1].map(k => q.reduce((t, a) => t + a[k], 0) / q.length); [1, -1].forEach(s => { [0.004, -0.02].forEach(o => P_FUS.g.add(new T.Mesh(onSkin(surf((u, v) => { const k = Math.round(u * 72); return pAt([lerp(l0[k][0], l1[k][0], v), lerp(l0[k][1], l1[k][1], v)], s, o); }, 72, 3, { out: V(0, 0, s * (o > 0 ? 1 : -1)), uv: (u, v) => { const k = Math.round(u * 72); return [lerp(l0[k][0], l1[k][0], v) / AC.len, (lerp(l0[k][1], l1[k][1], v) - 3.3) / 4]; } }), o > 0 ? 1 : -1), o > 0 ? sides[s < 0 ? 0 : 1] : MAT.panel2 || MAT.dark))); P_FUS.g.add(new T.Mesh(sweep(l0.map(p => pAt(p, s, 0)), 0.011, 8), MAT.dark)); const g = new T.Mesh(onSkin(surf((u, v) => { const k = Math.round(u * 72); return pAt([lerp(c[0], lg[k][0], v), lerp(c[1], lg[k][1], v)], s, -0.008); }, 72, 5, {}), 1), MAT.glassD); g.renderOrder = 4; P_SCR.g.add(g); }); });
  /* Stirnwand vor den Pedalen: verdeckt den Blick unter der Frontscheibe ins Cockpit */
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const y = lerp(4.3, NOSE.sill - 0.03, v); return V(X(Math.max(dCut(y) + 0.12, 6.42)), y, lerp(-1, 1, u) * (halfAt(6.6, y) - 0.05)); }, 24, 12, {}), MAT.linerD));
  const ds = span(D1, 12.2, 9).concat([12.4, 12.6, 12.8, 13.0], span(13.4, 18, 10), span(18.8, 42, 26), span(42.8, 58, 26), span(58.5, 61.3, 8), [61.5, 61.66]); const isDoor = (i, j) => ds[i] > 12.19 && ds[i + 1] < 13.01 && j >= DJ[0] && j < DJ[1]; P_FUS.g.add(new T.Mesh(tube(ds.map(full), { solid: true, capB: 0, mats: (i, j) => isDoor(i, j) ? -1 : split(j) }), sides));
  /* vordere linke Tür: genau das ausgesparte Stück der Haut, dahinter eine Platte. Sie geht nach aussen und gleitet nach vorn */
  { const i0 = ds.findIndex(d => d > 12.19), rw = ds.slice(i0, i0 + 5), pc = o => rw.map(d => span(DJ[0], DJ[1], DJ[1] - DJ[0]).map(j => skinP(d, j / N * TAU, o))); DOOR.g = new T.Group(); DOOR.g.add(new T.Mesh(loft(pc(0), { open: true, uvf: sideUV }), MAT.sideL)); DOOR.g.add(new T.Mesh(loft(pc(-0.10), { open: true }), MAT.liner)); P_DOOR.g.add(DOOR.g); const rim = pc(-0.05); P_DOOR.g.add(new T.Mesh(sweep(rim[0].concat(rim.slice(1, -1).map(r => r[r.length - 1]), rim[4].slice().reverse(), rim.slice(1, -1).reverse().map(r => r[0]), [rim[0][0]]), 0.03, 6), MAT.alu)); }
  /* Unterflurverkleidung zwischen den Flügelwurzeln */
  P_FUS.g.add(new T.Mesh(loft(span(20.5, 46.8, 30).map(d => { const f = sstep(20.5, 25, d) * (1 - sstep(43.5, 46.8, d)), b = botAt(d) - 0.10 * f + 0.02, w = lerp(0.7, 1.75, f), t = lerp(botAt(d) + 0.25, 4.25, f), r = []; for (let k = 0; k <= 20; k++) { const a = lerp(-1, 1, k / 20), e = Math.pow(Math.abs(a), 5); r.push(V(X(d), lerp(b, t, e), Math.sign(a) * w * Math.pow(Math.abs(a), 0.8))); } return r; }), { open: true }), MAT.grey));
  /* zwei flache Kanäle auf dem Rücken */
  [1, -1].forEach(s => P_FUS.g.add(new T.Mesh(sweep(span(30.2, 38.8, 20).map(d => V(X(d), topAt(d) - 0.02, s * 0.22)), u => 0.02 + 0.045 * Math.pow(Math.sin(PI * u), 0.4), 8), MAT.skin)));

  /* Knicknase: Gruppe dreht um NOSE.pd, NOSE.py. Vorn voller Ring, unter dem Visier oben offen mit dunkler Wanne */
  NOSEG.position.set(X(NOSE.pd), NOSE.py, 0); NOSEI.position.set(-X(NOSE.pd), -NOSE.py, 0); NOSEG.add(NOSEI); P_NOSE.g.add(NOSEG); const aV = d => angAt(d, NOSE.sill);
  const R = (d, k) => { const t = d.map(v => { const r = []; for (let j = 0; j < N; j++) r.push(skinP(v, j / N * TAU)); return r; }); return t; }; NOSEI.add(new T.Mesh(tube(R([0, 0.12, 0.3, 0.6].concat(span(1, 2.92, 10))), { solid: true, capA: 0, mats: () => 0 }), [MAT.radome])); NOSEI.add(new T.Mesh(tube(R(span(2.92, NOSE.v0, 12)), { solid: true, mats: (i, j) => split(j) }), sides)); NOSEI.add(new T.Mesh(sweep(full(2.92).concat([skinP(2.92, 0)]), 0.006, 5), MAT.dark));
  const lowA = span(0, 1, 60), low = span(0, 1, 18).map(u => lowA.map(w => { let d = lerp(NOSE.v0, 6.4, u), a = lerp(aV(d) + 0.001, TAU - aV(d) - 0.001, w); for (let i = 0; i < 6; i++) { d = lerp(NOSE.v0, cutD(a) + 0.1 * (Math.cos(a) < -0.5 ? 1 : 0), u); a = lerp(aV(d), TAU - aV(d), w); } return skinP(d, a, -0.006 * u); })); NOSEI.add(new T.Mesh(tube(low, { open: true, mats: (i, j) => j < 30 ? 1 : 0 }), sides));
  NOSEI.add(new T.Mesh(surf((u, v) => { const d = lerp(NOSE.v0 + 0.02, 6.75, u), w = halfAt(d, NOSE.sill) * lerp(0.985, 0.86, sstep(6.05, 6.55, d)); return V(X(d), NOSE.sill - 0.04 - 0.62 * Math.sin(PI * 0.5 * Math.min(1, u * 1.6)) * (1 - Math.pow(Math.abs(v * 2 - 1), 4)), (v * 2 - 1) * w); }, 14, 20, { out: V(0, 1, 0) }), MAT.linerD));
  /* Kragen am Rumpf unter der Nasenhaut: schliesst den Spalt, der beim Absenken aufgeht */
  [1, -1].forEach(s => P_FUS.g.add(new T.Mesh(surf((u, v) => { const y = lerp(4.62, NOSE.sill - 0.01, v), d = lerp(dCut(y) + 0.02, dCut(y) - 0.42, u), p = skinP(d, angAt(d, y), -0.022 - 0.02 * u); p.z *= s; return p; }, 6, 24, { out: V(0, 0, s) }), MAT.grey)));
  P_NOSE.g.add(mesh(new T.CylinderGeometry(0.09, 0.09, 1.7, 22).rotateX(PI / 2), MAT.steel, X(NOSE.pd), NOSE.py, 0));                                               // Drehachse
  /* Visier: Kuppe über der Wanne, vorn angelenkt; Rahmen und sechs Scheiben: vier Streifen oben mit längs laufenden Rahmen, je eine dreieckige Scheibe an der Seite */
  VISG.position.set(X(NOSE.v0), NOSE.sill, 0); VISI.position.set(-X(NOSE.v0), -NOSE.sill, 0); VISG.add(VISI); const vh = new T.Group(); vh.position.copy(NOSEG.position); vh.add(new T.Group()); P_VIS.g.add(vh); P_VIS.h = vh; vh.children[0].position.copy(NOSEI.position); vh.children[0].add(VISG);
  const VZ = [0, 0.04, 0.375, 0.455, 0.685, 0.745], VC = [];                                       // Abstände der Rahmen von der Mitte
  const vRear = f => { let d = 6.8; for (let i = 0; i < 10; i++) d = lerp(d, cutD(f(d)), 0.7); return d - 0.012; }, vFront = z => { let lo = NOSE.v0 + 0.03, hi = 6.6; if (halfAt(lo, NOSE.sill) >= z) return lo; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (halfAt(m, NOSE.sill) < z) lo = m; else hi = m; } return hi; };
  /* Spalten [Punkt(u), Art der Fläche zur nächsten Spalte]: g = Glas, f = Rahmen */
  const zCol = z => { const d0 = vFront(Math.abs(z)), d1 = vRear(d => angZ(d, z)); return u => { const d = lerp(d0, d1, u); return skinP(d, angZ(d, z), 0.002); }; }, sCol = (s, t) => { const z = VZ[5], d0 = vFront(z), f = d => s * lerp(angZ(d, z), Math.max(angAt(d, NOSE.sill), angZ(d, z)), t), d1 = vRear(f); return u => { const d = lerp(d0, d1, u); return skinP(d, f(d), 0.002); }; };
  const half = []; for (let k = 0; k < 5; k++) { const n = k % 2 ? 8 : 3; for (let i = 0; i < n; i++) half.push(['z', lerp(VZ[k], VZ[k + 1], i / n), k % 2 ? 'g' : 'f']); } for (let i = 0; i < 8; i++) half.push(['s', i / 8, i < 7 ? 'g' : 'f']); half.push(['s', 1, 'f']);
  half.slice().reverse().forEach((q, i, l) => { if (i < l.length - 1) VC.push([q[0] === 'z' ? zCol(-q[1]) : sCol(-1, q[1]), l[i + 1][2]]); }); half.forEach(q => VC.push([q[0] === 'z' ? zCol(q[1]) : sCol(1, q[1]), q[2]]));
  const VN = 32, vRows = span(0, 1, VN).map(u => VC.map(c => c[0](u))), vFr = (i, j) => VC[j][1] === 'f' || i < 1 || i > VN - 2;
  const vg = f => loft(vRows, { open: true, uvf: sideUV, mats: f }); VISI.add(new T.Mesh(vg((i, j) => vFr(i, j) ? 0 : -1), [MAT.skin])); { const m = new T.Mesh(vg((i, j) => vFr(i, j) ? -1 : 0), [MAT.glassD]); m.renderOrder = 5; VISI.add(m); }
  /* feste Frontscheibe hinter dem Visier: zwei grosse ebene Scheiben mit Mittelpfosten, seitlich je ein breiter Eckpfosten bis zur Haut */
  const SW = 0.80, sTop = z => { let y = 6.1; for (let i = 0; i < 14; i++) { const d = dCut(y) + 0.02; y = lerp(y, skinP(d, angZ(d, z)).y - 0.012, 0.6); } return y; }, sP = (u, v) => { const t = u * 2 - 1, z = t * SW, y = lerp(NOSE.sill - 0.02, sTop(z), v); return V(X(dCut(y) + 0.02 - 0.15 * (1 - Math.abs(t)) * (1 - v)), y, z); }, sg = new T.Mesh(surf(sP, 30, 10, {}), MAT.glassD); sg.renderOrder = 4; P_SCR.g.add(sg);
  [[0.5, 0.032], [0.004, 0.024], [0.996, 0.024]].forEach(q => P_SCR.g.add(new T.Mesh(sweep(span(0, 1, 10).map(v => sP(q[0], v)), q[1], 8), MAT.grey))); [0, 0.985].forEach(v => P_SCR.g.add(new T.Mesh(sweep(span(0, 1, 40).map(u => sP(u, v)), 0.024, 8), MAT.grey)));
  [0, 1].forEach(e => P_SCR.g.add(new T.Mesh(surf((u, v) => { const a = sP(e, v), d = dCut(a.y) + 0.012, z = Math.max(halfAt(d, a.y) - 0.004, SW); return a.lerp(V(X(d), a.y, (e ? 1 : -1) * z), u); }, 4, 14, { out: V(1, 0.3, 0) }), MAT.grey)));

  /* Flügel mit Zapfen für die Elevons (12-steuerung.js); hinter den Triebwerken reicht er bis zu den Düsen */
  const te = z => z > 4.19 && z < 6.93 ? 46.55 : z > 1.36 && z < 12.74 ? HD - 0.02 : WG.te(z), zs = [0.8, 1.0, 1.2, 1.35, 1.37].concat(span(1.6, 4.0, 10), [4.185, 4.195], span(4.6, 6.6, 6), [6.925, 6.935], span(7.3, 11.6, 14), span(11.85, 12.6, 7), [12.68, 12.735, 12.745, 12.78, 12.798]);
  [1, -1].forEach(s => { const w = wingSeg(s, zs, WG.le, te); w.userData.wing = true; P_WING.g.add(w); });
  /* Übergang zwischen Rumpf und Flügel */
  [1, -1].forEach(s => { const q = d => { const z = 1.36, yt = wingY(1.95, d, 1), a = angAt(d, Math.min(yt + 0.42, 5.9)); return [skinP(d, a, 0.004), V(X(d), wingY(1.45, d, 1) + 0.03, 1.47), V(X(d), yt + 0.004, 1.95)]; }; P_WING.g.add(new T.Mesh(surf((u, v) => { const d = lerp(20.6, 45.1, u), p = q(d), t = 1 - v, x = V(0, 0, 0).addScaledVector(p[0], t * t).addScaledVector(p[1], 2 * t * v).addScaledVector(p[2], v * v); x.z *= s; return x; }, 40, 8, { out: V(0, 1, 0), uv: (u, v) => [(lerp(20.6, 45.1, u) - 11) / 37.2, 0.13] }), MAT.top)); });

  /* Flosse */
  P_FIN.g.add(new T.Mesh(finSeg([6.52, 6.7, 6.9, 7.2, 7.51, 7.9, 8.29, 8.6, 8.93, 9.28, 9.8, 10.6, 11.4, 11.9, 11.99], FIN.le, y => FIN.h(y) - 0.02), [MAT.finM])); P_FIN.g.add(new T.Mesh(revolve(span(0, 1, 26).map(u => [0.15 * Math.pow(Math.sin(PI * u), 0.75), 51.0 + 5.45 * u]), { axis: 'x', seg: 22, open: true }).rotateY(PI).translate(NX, 9.73, 0), MAT.skin));

  /* Kabinenfenster: klein, damit bei einem Bruch die Luft langsam entweicht */
  const wd = []; for (let i = 0; i < 21; i++) wd.push(14.02 + i * 0.548); wd.push(27.7); for (let i = 0; i < 26; i++) wd.push(28.9 + i * 0.548); const sh = new T.Shape(); { const a = 0.055, b = 0.085, q = 0.04; sh.moveTo(-a + q, -b); sh.lineTo(a - q, -b); sh.quadraticCurveTo(a, -b, a, -b + q); sh.lineTo(a, b - q); sh.quadraticCurveTo(a, b, a - q, b); sh.lineTo(-a + q, b); sh.quadraticCurveTo(-a, b, -a, b - q); sh.lineTo(-a, -b + q); sh.quadraticCurveTo(-a, -b, -a + q, -b); }
  const wi = new T.InstancedMesh(new T.ShapeGeometry(sh, 5), MAT.win, wd.length * 2), m4 = new T.Matrix4(); let n = 0; [1, -1].forEach(s => wd.forEach(d => { const y = lerp(6.13, 5.94, (d - 14) / 29), a = angAt(d, y), p = skinP(d, a, 0.006), c = fusC(d), nn = V(0, (p.y - midY(c)) / Math.pow(c[2] - midY(c), 2), p.z / (c[1] * c[1])).normalize(); p.z *= s; nn.z *= s; const up = V(0, nn.z * s, -nn.y * s).normalize(), rt = up.clone().cross(nn); m4.makeBasis(rt, up, nn).setPosition(p); wi.setMatrixAt(n++, m4); })); wi.userData.keep = true; P_WIN.g.add(wi);
  /* Handgriffe der Türen, kleine Leitbleche am Bug */
  [1, -1].forEach(s => { P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(6.35, 8.4, u); const p = skinP(d, angAt(d, 4.88), 0.02 + 0.22 * v * Math.sin(PI * u)); p.z *= s; p.y = 4.88 + 0.01 * v; return p; }, 14, 2, { out: V(0, 1, 0) }), MAT.grey)); });

  /* Struktur: Spanten, Längsträger, Holme und Rippen */
  const F = (d, r) => { const p = []; for (let j = 0; j <= 40; j++) p.push(skinP(d, j / 40 * TAU, -0.06)); P_STRUC.g.add(new T.Mesh(sweep(p, r, 5), MAT.gear2)); }; span(8.6, 57, 62).forEach((d, i) => F(d, i % 8 ? 0.018 : 0.034)); [0.5, 1.05, 1.62, 2.4].forEach(a => [1, -1].forEach(s => P_STRUC.g.add(new T.Mesh(sweep(span(8.5, 57, 60).map(d => skinP(d, s * a, -0.05)), 0.014, 5), MAT.gear2))));
  { const p = []; P_STRUC.g.add(new T.Mesh(surf((u, v) => { const a = u * TAU; return skinP(46.6, a, -0.06).lerp(V(X(46.6 + 0.45 * (1 - v * v)), 5.2, 0), 1 - v); }, 40, 8, {}), MAT.mag)); }                                                              // hinteres Druckschott
  [1, -1].forEach(s => { span(21, 44.6, 18).forEach(d => { let z1 = 1.4; while (z1 < 12.7 && WG.le(z1 + 0.05) < d - 0.5) z1 += 0.05; if (z1 < 1.8) return; const g = surf((u, v) => { const z = lerp(1.35, z1, u); return V(X(d), wingY(z, d, lerp(-0.88, 0.88, v)), s * z); }, 24, 2, {}); P_STRUC.g.add(new T.Mesh(g, MAT.mag2 = MAT.mag2 || M(0xa4b0a0, { roughness: 0.5, metalness: 0.5, side: T.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }))); P_STRUC.g.add(new T.Mesh(sweep(span(1.35, z1, 16).map(z => V(X(d), wingY(z, d, 0.85), s * z)), 0.028, 5), MAT.gear2)); }); [2.3, 4.15, 7.0, 8.6, 10.4].forEach(z => P_STRUC.g.add(new T.Mesh(sweep(span(WG.le(z) + 0.6, 44.9, 20).map(d => V(X(d), wingY(z, d, 0.8), s * z)), 0.024, 5), MAT.gear2))); });
})();
/* Nase (Grad nach unten) und Visier (0 oben, 1 abgesenkt) */
function setNose(E) { const a = -E.nose * D2R; NOSEG.rotation.z = a; P_VIS.h.rotation.z = a; const v = sstep(0, 1, E.vis); VISG.rotation.z = v * 19.5 * D2R; VISG.scale.set(1, 1, 1 - 0.09 * v); VISG.position.y = NOSE.sill - 0.05 * v; if (NJ.rod) setJack(); }
const NJ = {};
/* Tür: 0 zu, 1 offen */
function setDoor(k) { DOOR.g.position.set(sstep(0.3, 1, k) * 0.95, 0, -sstep(0, 0.35, k) * 0.16); }
