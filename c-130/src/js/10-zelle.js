/* C-130H Hercules, Teil 10: Zelle. Runder Rumpf mit Rampe und Ladetor, Hochdecker mit geradem Flügel, Seitenflosse mit Rückenfinne, Höhenleitwerk, Fahrwerksgondeln, Fenster, Türen, Lackierung und Struktur.
   Umrisse in Metern aus einem Dreiseitenriss (Wikimedia Commons, «Lockheed C-130H Hercules Line Drawing») und einem Seitenfoto, geprüft an den veröffentlichten Massen: Länge 29,79 m, Spannweite 40,41 m, Fläche 162,1 m², Bezugstiefe 4,18 m.
   Rumpf: [d, halbe Breite, Oberkante, Unterkante]; d = Abstand von der Bugspitze. */
const _fus = curve([
  [0, 0.02, 2.44, 2.36], [0.05, 0.21, 2.60, 2.13], [0.125, 0.335, 2.73, 1.99], [0.25, 0.47, 2.855, 1.85], [0.38, 0.555, 2.94, 1.745], [0.64, 0.68, 3.05, 1.57], [0.88, 0.76, 3.125, 1.45], [1.13, 0.83, 3.19, 1.34], [1.37, 0.90, 3.275, 1.255], [1.6, 0.985, 3.475, 1.18], [1.83, 1.085, 3.755, 1.115], [2.135, 1.24, 4.155, 1.04], [2.41, 1.385, 4.485, 0.98], [2.74, 1.55, 4.74, 0.91], [3.14, 1.72, 4.925, 0.835], [3.64, 1.90, 5.03, 0.77], [4.35, 2.05, 5.05, 0.735], [5.1, 2.135, 5.05, 0.73], [5.8, 2.16, 5.05, 0.73],
  [12, 2.16, 5.05, 0.73], [17.2, 2.16, 5.05, 0.73], [17.8, 2.16, 5.05, 0.80], [18.4, 2.16, 5.05, 0.97], [19.5, 2.16, 5.05, 1.42], [21, 2.15, 5.05, 2.10], [22.5, 2.10, 5.06, 2.79], [24, 1.98, 5.08, 3.47], [25.2, 1.82, 5.11, 3.97], [26.1, 1.70, 5.13, 4.23], [27.2, 1.52, 5.13, 4.40], [28.3, 1.22, 5.10, 4.53], [29.1, 0.82, 5.05, 4.64], [29.55, 0.45, 4.99, 4.73], [29.79, 0.06, 4.88, 4.82]
]);
const fusC = d => { const c = _fus(d); c.unshift(d); return c; };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/* breiteste Stelle: im Bug tiefer als die Mitte, weil das Dach vor der Frontscheibe schräg abfällt */
const midY = c => lerp(c[3], c[2], lerp(0.5, lerp(0.56, 0.5, sstep(1.4, 2.6, c[0])), 1 - sstep(3.2, 5, c[0])));
const eTop = d => 1;
/* Kantung unten: unter dem Laderaum etwas voller als ein Kreis, damit der breite Boden hineinpasst, im Bereich der Rampe flach */
const eBot = d => lerp(lerp(1, 0.74, sstep(2.6, 5.5, d)), 0.6, sstep(17.6, 20.5, d));
/* Punkt der Haut bei d; a = Winkel von oben über rechts nach unten. off = Abstand nach aussen */
function skinP(d, a, off) { const c = fusC(d), m = midY(c), co = Math.cos(a), si = Math.sin(a), e = co < 0 ? eBot(d) : 1; off = off || 0; return V(X(d), m + spow(co, e) * ((co > 0 ? c[2] - m : m - c[3]) + off), spow(si, e) * (c[1] + off)); }
function angAt(d, y) { const c = fusC(d), m = midY(c); return y > m ? Math.acos(clamp((y - m) / (c[2] - m), 0, 1)) : PI - Math.acos(Math.pow(clamp((m - y) / (m - c[3]), 0, 1), 1 / eBot(d))); }
const halfAt = (d, y) => fusC(d)[1] * Math.pow(Math.max(0, Math.sin(angAt(d, y))), y > midY(fusC(d)) ? 1 : eBot(d));
/* Winkel in der oberen Hälfte, bei dem die Haut den Abstand z von der Mitte hat */
const angZ = (d, z) => Math.sign(z) * Math.asin(clamp(Math.abs(z) / fusC(d)[1], 0, 1));
const topAt = d => fusC(d)[2], botAt = d => fusC(d)[3];
/* Normale der Haut nach aussen */
function skinN(d, a) { const u = skinP(d + 0.02, a).sub(skinP(d - 0.02, a)), v = skinP(d, a + 0.01).sub(skinP(d, a - 0.01)), n = u.cross(v).normalize(), p = skinP(d, a); if (n.y * (p.y - midY(fusC(d))) + n.z * p.z < 0) n.negate(); return n; }
const sideUV = p => [(NX - p.x) / AC.len, (p.y - 0.6) / 4.6];
/* Laderaum: Boden, halbe Breite, Rampe */
const HOLD = { y: 1.04, w: 1.46, d0: 5.92, d1: 18.4, top: 3.82, r1: 21.77, r2: 26.1, zr: 1.53 };

/* ---------- Lackierung: mattes Grau, Blechstösse, Türen, Schriftzug ---------- */
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n, k) { k = k || 1; for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = (10 + erand() * 80) * k, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + 0.04 * erand(), c = erand() < 0.6 ? '46,52,58' : '176,184,190'; q.addColorStop(0, 'rgba(' + c + ',' + a * 1.5 + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const CREW = [3.98, 4.74, 1.06, 2.86];                                                        // Einstiegstür links vorn
const HATCH = [[17.0, 17.92, 1.04, 2.92, -1], [17.0, 17.92, 1.04, 2.92, 1], [7.1, 7.82, 1.5, 2.95, 1]];        // Türen der Fallschirmspringer hinten, Notausstieg rechts
function sideTex(sd) {
  const W0 = TOUCH ? 4096 : 8192, H0 = TOUCH ? 512 : 1024;
  return canvasTex(W0, H0, (g, W, H) => {
    const X0 = d => d / AC.len * W, Y0 = y => H - (y - 0.6) / 4.6 * H, k = W / 8192, m = W / AC.len, n = H / 4.6; g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H); weather(g, W, H, 170, 1.6 * k);
    const L = (a, b, c, d, al, w) => { g.strokeStyle = 'rgba(34,40,46,' + (al || 0.32) + ')'; g.lineWidth = (w || 2) * k; g.beginPath(); g.moveTo(X0(a), Y0(b)); g.lineTo(X0(c), Y0(d)); g.stroke(); };
    const box = (q, w, f) => { rrect(g, X0(q[0]), Y0(q[3]), (q[1] - q[0]) * m, (q[3] - q[2]) * n, 0.09 * n); if (f) { g.fillStyle = f; g.fill(); } g.strokeStyle = 'rgba(24,29,34,.8)'; g.lineWidth = (w || 3.4) * k; g.stroke(); };
    /* Spantstösse und Längsnähte mit Nietreihen */
    [3.86, 5.92, 7.9, 9.8, 11.96, 14.4, 16.84, 18.4, 20.1, 21.77, 23.4, 25.0, 26.1, 27.6].forEach(d => { L(d, 0.6, d, 5.2, 0.42, 2.2); g.fillStyle = 'rgba(30,36,42,.22)'; for (let y = 0.7; y < 5.2; y += 0.055) { g.fillRect(X0(d - 0.035), Y0(y), 2 * k, 2 * k); g.fillRect(X0(d + 0.03), Y0(y), 2 * k, 2 * k); } });
    for (let d = 6.42; d < 17; d += 0.508) L(d, 0.6, d, 5.2, 0.08, 6); [1.35, 2.35, 3.35, 4.3].forEach(y => { L(4.2, y, 25, y + (y < 3 ? 0 : 0), 0.26, 2); g.fillStyle = 'rgba(30,36,42,.18)'; for (let d = 4.3; d < 25; d += 0.06) g.fillRect(X0(d), Y0(y + 0.03), 2 * k, 2 * k); });
    /* Türen */
    HATCH.filter(q => q[4] === sd).forEach(q => { box(q); if (q[0] > 10) { g.fillStyle = 'rgba(28,33,38,.7)'; g.fillRect(X0(q[1] - 0.16), Y0(2.0), 0.07 * m, 0.2 * n); } });
    if (sd > 0) { box([4.55, 5.35, 2.28, 2.62], 3, hexOf(0x7a8187)); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = 'rgba(16,20,24,.75)'; g.fillRect(X0(5.62 + i * 0.13), Y0(3.72 - j * 0.24), 0.085 * m, 0.16 * n); } }
    box([5.0, 5.35, 1.2, 1.5], 2); box([8.4, 8.75, 1.9, 2.2], 2); box([19.0, 19.4, 3.3, 3.6], 2);
    /* rote Propellerlinie: hier beginnt der gefährliche Bereich */
    g.fillStyle = 'rgba(150,44,36,.85)'; g.fillRect(X0(9.13), Y0(4.6), 0.05 * m, 3.5 * n);
    /* Schriftzug: rechts gespiegelt gemalt, weil die Seite von der anderen Richtung gesehen wird */
    const txt = (t, d, y, h, col, w) => { g.save(); g.translate(X0(d), Y0(y)); g.scale((sd > 0 ? -1 : 1) * m / n, 1); g.fillStyle = col; g.font = w + ' ' + Math.round(h * n * 1.38) + 'px Inter,"Helvetica Neue",Arial,sans-serif'; g.textBaseline = 'alphabetic'; g.fillText(t, 0, 0); const q = g.measureText(t).width / n; g.restore(); return q; };
    if (sd < 0) { txt('ATPLReady', 5.0, 3.72, 0.40, '#23292e', '700'); txt('C 130 H', 19.8, 4.05, 0.26, '#23292e', '700'); } else { txt('ATPLReady', 7.85, 3.86, 0.40, '#23292e', '700'); txt('C 130 H', 21.2, 4.05, 0.26, '#23292e', '700'); }
    /* Russ und Öl hinter den inneren Triebwerken, Schmutz am Bauch */
    const e = g.createLinearGradient(0, Y0(1.4), 0, H); e.addColorStop(0, 'rgba(48,46,40,0)'); e.addColorStop(1, 'rgba(48,46,40,.24)'); g.fillStyle = e; g.fillRect(X0(4), Y0(1.4), X0(22) - X0(4), H);
  });
}
const texMat = (t, r, side) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.56, metalness: 0.02, envMapIntensity: 0.5, side: side == null ? T.DoubleSide : side }); SKINS.push(m); return m; };
MAT.sideL = texMat(sideTex(-1)); MAT.sideR = texMat(sideTex(1));
const DECALS = [];

/* ---------- Flügel: innen gleich tief bis z = 5,59 m, aussen zugespitzt; Profil NACA 64A318 innen, 64A412 aussen ---------- */
const TIPZ = 20.2;
const _nose = [[0, 0], [0.005, 0.145], [0.0125, 0.22], [0.025, 0.305], [0.05, 0.42], [0.1, 0.585], [0.15, 0.70], [0.2, 0.79], [0.3, 0.925], [0.4, 0.995], [0.5, 0.965], [0.6, 0.855], [0.7, 0.685], [0.8, 0.475], [0.9, 0.24], [1, 0.012]], _nf = curve(_nose.map(q => [Math.sqrt(q[0]), q[1]]));
const airfoil = c => _nf(Math.sqrt(clamp(c, 0, 1)))[0];
const WG = {
  le: z => 11.96 + 0.36 * clamp((Math.abs(z) - 2) / 18.2, 0, 1) + 0.75 * Math.pow(sstep(19.55, 20.32, Math.abs(z)), 2), te: z => { const a = Math.abs(z); return (a < 5.59 ? 16.84 : lerp(16.84, 14.80, (a - 5.59) / 14.61)) - 0.12 * Math.pow(sstep(19.6, 20.2, a), 2); },
  t: z => { const a = Math.abs(z); return (a < 5.59 ? 0.18 : lerp(0.18, 0.12, (a - 5.59) / 14.61)) * Math.sqrt(Math.max(0.015, 1 - Math.pow(clamp((a - 19.5) / 0.71, 0, 1), 2))); }, yl: z => { const a = Math.abs(z); return 4.80 + (a > 5.59 ? 0.40 * (a - 5.59) / 14.61 : 0); }, yt: z => { const a = Math.abs(z); return (a < 5.59 ? 4.555 : lerp(4.555, 5.13, (a - 5.59) / 14.61)); },
  y(z, c) { return lerp(WG.yl(z), WG.yt(z), c) + 0.026 * (WG.te(z) - WG.le(z)) * 4 * c * (1 - c); }
};
const wingT = (z, c) => airfoil(c) * (WG.te(z) - WG.le(z)) * WG.t(z) / 2 + 0.003;
const wingC = (z, d) => clamp((d - WG.le(z)) / (WG.te(z) - WG.le(z)), 0, 1);
const wingY = (z, d, side) => { const c = wingC(z, d); return WG.y(z, c) + (side || 0) * wingT(z, c); };
const wingP = (s, z, d, side) => V(X(d), wingY(z, d, side), s * z);
/* Ruder und Klappen: Schnittlinien */
const FLAP = { z: [[2.32, 8.55], [8.62, 13.98]], d: z => WG.te(z) - 0.27 * (WG.te(z) - WG.le(z)) }, AIL = { z: [14.05, 19.72], d: z => WG.te(z) - 0.265 * (WG.te(z) - WG.le(z)) };
function planTex(top) {
  return canvasTex(TOUCH ? 512 : 1024, TOUCH ? 2048 : 4096, (g, W, H) => {
    const x = d => (d - 11.6) / 5.5 * W, y = z => H - z / 20.4 * H, k = W / 1024, line = (l, a, w) => { g.strokeStyle = 'rgba(30,36,42,' + (a || 0.36) + ')'; g.lineWidth = (w || 2) * k; g.beginPath(); l.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); };
    g.fillStyle = hexOf(top ? COL.g1 : COL.g2); g.fillRect(0, 0, W, H); weather(g, W, H, 200, 1.4 * k);
    const zs = span(0, 20.2, 80), fr = f => zs.map(z => [lerp(WG.le(z), WG.te(z), f), z]); line(fr(0.15), 0.55, 2.6); line(fr(0.61), 0.5, 2.6); line(fr(0.38), 0.2); [2.3, 5.59, 8.6, 11.4, 14.0, 16.9].forEach(z => line([[WG.le(z), z], [WG.te(z), z]], z === 5.59 ? 0.75 : 0.4, z === 5.59 ? 4 : 2.2)); for (let z = 0.7; z < 20; z += 0.7) line([[lerp(WG.le(z), WG.te(z), 0.15), z], [lerp(WG.le(z), WG.te(z), 0.61), z]], 0.13);
    g.fillStyle = 'rgba(30,36,42,.2)'; [0.17, 0.59].forEach(f => { for (let z = 0; z < 20; z += 0.06) g.fillRect(x(lerp(WG.le(z), WG.te(z), f)), y(z), 2 * k, 2 * k); });
    if (top) { [[13.4, 3.4], [13.4, 6.9], [13.3, 12.6], [13.2, 15.6]].forEach(q => { g.strokeStyle = 'rgba(28,34,40,.7)'; g.lineWidth = 2.4 * k; g.beginPath(); g.ellipse(x(q[0]), y(q[1]), 0.12 / 5.5 * W, 0.12 / 20.4 * H, 0, 0, TAU); g.stroke(); }); g.setLineDash([14 * k, 8 * k]); line([[12.75, 2.2], [12.75, 19.2]], 0.55, 3); line([[14.9, 2.2], [14.4, 13.9]], 0.55, 3); g.setLineDash([]); }          // Tankdeckel, Trittbereich
    else ENG.z.slice(2).forEach(z => { const e = g.createLinearGradient(x(14.3), 0, x(16.9), 0); e.addColorStop(0, 'rgba(26,24,22,.62)'); e.addColorStop(1, 'rgba(26,24,22,.16)'); g.fillStyle = e; g.fillRect(x(14.2), y(z + 0.42), x(16.9) - x(14.2), 0.84 / 20.4 * H); });          // Abgasfahne unter dem Flügel
  });
}
const planUV = p => [(NX - p.x - 11.6) / 5.5, Math.min(1, Math.abs(p.z) / 20.4)];
MAT.top = texMat(planTex(true), 0.58); MAT.low = texMat(planTex(false), 0.58);
function wingSeg(s, zs, da, db, nn) {
  const N = nn || 26, R = zs.map(z => { const a = da(z), b = db(z), f = k => { const t = 0.5 - 0.5 * Math.cos(PI * k / N); return lerp(a, b, t); }, r = []; for (let k = 0; k <= N; k++) r.push(wingP(s, z, f(k), 1)); for (let k = N; k >= 0; k--) r.push(wingP(s, z, f(k), -1)); return r; });
  return new T.Mesh(loft(R, { solid: true, capA: 0, capB: 0, uvf: planUV, mats: (i, j) => j <= N ? 0 : 1 }), [MAT.top, MAT.low]);
}

function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const P_FUS = part('fuselage', 'airframe'), P_WING = part('wings', 'airframe'), P_WIN = part('windows', 'airframe'), P_FIN = part('fin', 'airframe'), P_STAB = part('tailplane', 'airframe'), P_SPON = part('sponsons', 'airframe'), P_DOOR = part('crew-door', 'airframe'), P_STRUC = part('structure', 'airframe'), P_RAMP = part('ramp', 'cargo'), P_ADOOR = part('cargo-door', 'cargo');
const DOOR = {}, RAMP = {}, WINS = {};
/* Flosse: Vorderkante d(y), Hinterkante d(y), oben gerundet */
const FIN = { y0: 5.0, y1: 11.66, le: y => 23.4 + 2.62 * (y - 5.96) / 5.15 + 1.35 * Math.pow(clamp((y - 11.0) / 0.66, 0, 1), 2.6), te: y => 29.0 - 0.95 * (y - 5.2) / 6.3 - 0.12 * Math.pow(clamp((y - 11.3) / 0.36, 0, 1), 2), h: y => lerp(27.12, 27.0, (y - 5.2) / 6.3), t: y => lerp(0.62, 0.22, (y - 5) / 6.66) };
const finT = (y, d) => { const a = FIN.le(y), b = FIN.te(y), c = clamp((d - a) / (b - a), 0, 1); return airfoil(c) * FIN.t(y) / 2 * Math.sqrt(Math.max(0.02, 1 - Math.pow(clamp((y - 11.3) / 0.365, 0, 1), 2))) + 0.004; };
const FUV = p => [(NX - p.x - 19) / 10.8, (p.y - 4.9) / 6.8];
function finSeg(ys, da, db) { const N = 22; return loft(ys.map(y => { const r = [], f = k => lerp(da(y), db(y), 0.5 - 0.5 * Math.cos(PI * k / N)); for (let k = 0; k <= N; k++) r.push(V(X(f(k)), y, finT(y, f(k)))); for (let k = N; k >= 0; k--) r.push(V(X(f(k)), y, -finT(y, f(k)))); return r; }), { solid: true, capA: 0, capB: 0, uvf: FUV, mats: () => 0 }); }
MAT.finM = texMat(canvasTex(TOUCH ? 1024 : 2048, TOUCH ? 512 : 1024, (g, W, H) => {
  const x = d => (d - 19) / 10.8 * W, y = v => H - (v - 4.9) / 6.8 * H, k = W / 2048; g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H); weather(g, W, H, 80, 1.4 * k);
  g.strokeStyle = 'rgba(30,36,42,.4)'; g.lineWidth = 2 * k; [6.0, 7.1, 8.2, 9.3, 10.4, 11.1].forEach(v => { g.beginPath(); g.moveTo(x(21), y(v)); g.lineTo(x(29.6), y(v)); g.stroke(); }); [[24.6, 26.6], [25.6, 26.8]].forEach(q => { g.beginPath(); g.moveTo(x(q[0]), y(5.4)); g.lineTo(x(q[1]), y(11.4)); g.stroke(); });
  g.fillStyle = '#1d3f9c'; g.fillRect(x(23), y(8.55), x(30) - x(23), y(8.12) - y(8.55)); g.fillStyle = '#58c7f3'; g.fillRect(x(23), y(8.07), x(30) - x(23), y(8.0) - y(8.07));          // Band in den Farben der App
}), 0.56);
/* Höhenleitwerk */
const ST = { y: 4.93, z1: 8.03, le: z => lerp(25.0, 26.35, (z - 1.2) / 6.83) + 0.35 * Math.pow(clamp((z - 7.75) / 0.28, 0, 1), 2), te: z => lerp(29.0, 27.92, (z - 1.2) / 6.83), h: () => 27.36 };
const stT = (z, d) => { const a = ST.le(z), b = ST.te(z), c = clamp((d - a) / (b - a), 0, 1); return airfoil(c) * (b - a) * 0.12 / 2 * Math.sqrt(Math.max(0.03, 1 - Math.pow(clamp((z - 7.7) / 0.335, 0, 1), 2))) + 0.003; };
function stSeg(s, zs, da, db) { const N = 20; return new T.Mesh(loft(zs.map(z => { const r = [], f = k => lerp(da(z), db(z), 0.5 - 0.5 * Math.cos(PI * k / N)); for (let k = 0; k <= N; k++) r.push(V(X(f(k)), ST.y + stT(z, f(k)), s * z)); for (let k = N; k >= 0; k--) r.push(V(X(f(k)), ST.y - stT(z, f(k)), s * z)); return r; }), { solid: true, capA: true, capB: true }), MAT.skin); }

/* Fahrwerksgondel: Querschnitt bei d, offen zum Rumpf */
const SPD = [9.05, 16.75], SPO = { top: 2.62, bot: 0.76, z: 2.62 };
const spF = d => Math.pow(clamp(Math.sin(PI / 2 * clamp((d - SPD[0]) / 1.55, 0, 1)), 0, 1), 0.62) * Math.pow(Math.sin(PI / 2 * clamp((SPD[1] - d) / 1.5, 0.0, 1)), 0.55);
/* t von 0 (oben am Rumpf) bis 1 (unten am Rumpf) */
function spP(d, t, s, o) {
  const f = spF(d), cy = 1.66 + 0.12 * (1 - f), hu = (SPO.top - cy) * f, hd = (cy - SPO.bot) * f, z = lerp(2.02, SPO.z, f) + (o || 0), a = lerp(PI / 2, -PI / 2, t), e = 0.42;
  const y = cy + spow(Math.sin(a), e) * (a > 0 ? hu : hd), z0 = a > 0 ? 2.05 : lerp(1.7, 1.25, f), zz = z0 + (z - z0) * Math.pow(Math.abs(Math.cos(a)), e); return V(X(d), y + (o || 0) * Math.sin(a), s * zz);
}

(function () {
  const sides = [MAT.sideL, MAT.sideR, MAT.grey], tube = (rows, o) => loft(rows, Object.assign({ uvf: sideUV }, o)), D0 = 1.9, D1 = CREW[0];
  /* Bug mit Radarnase */
  { const N = 96, full = d => { const r = []; for (let j = 0; j < N; j++) r.push(skinP(d, j / N * TAU)); return r; }; P_FUS.g.add(new T.Mesh(tube([0, 0.02, 0.05, 0.085, 0.125, 0.18, 0.25, 0.32, 0.4, 0.5].concat(span(0.62, D0, 16)).map(full), { solid: true, capA: 2, mats: (i, j) => j < N / 2 ? 1 : 0 }), sides));
    const jt = a => { const y = -Math.cos(a); return lerp(1.33, 1.93, sstep(-0.95, 0.1, y)); }; P_FUS.g.add(new T.Mesh(sweep(span(0, 1, 90).map(u => skinP(jt(u * TAU), u * TAU, 0.001)), 0.007, 5), MAT.dark)); }
  /* Cockpitbereich: feines Netz mit ausgesparten Scheiben. Die Kanten sind gerade, in der Ansicht, aus der man die Scheibe sieht: seitliche Scheiben als Viereck in [d, y] (Seitenfoto der 91-1236),
     Frontscheiben in [z, y] (Vorderansicht im Dreiseitenriss). q.s = Seite (0 = Mitte), q.f = Frontscheibe */
  const K = 1.45, fr = (z, y) => { let lo = 1.5, hi = 3.8; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (skinP(m, angZ(m, z)).y < y) lo = m; else hi = m; } return [lo, angZ(lo, z) * K]; };
  const LOW = [[[3.92, 4.22], [3.47, 4.22], [3.42, 3.73], [3.90, 3.71]], [[3.40, 4.22], [3.05, 4.22], [2.90, 3.75], [3.35, 3.73]], [[2.98, 4.22], [2.79, 4.23], [2.56, 3.80], [2.82, 3.76]]], UP = [[[3.85, 4.55], [3.56, 4.55], [3.53, 4.29], [3.90, 4.29]], [[3.49, 4.55], [3.22, 4.55], [3.11, 4.29], [3.46, 4.29]], [[3.15, 4.55], [3.01, 4.54], [2.86, 4.30], [3.04, 4.29]]],
    CHIN = [[[3.23, 3.29], [2.87, 3.29], [2.86, 2.66], [3.22, 2.66]], [[2.79, 3.29], [2.50, 3.29], [2.50, 2.67], [2.78, 2.66]], [[2.36, 3.72], [2.11, 3.74], [2.04, 3.44], [2.23, 3.41]]], PN = [];
  [1, -1].forEach(s => { LOW.concat(UP, CHIN).forEach(q => { const p = q.map(a => a.slice()); p.s = s; PN.push(p); }); const p = [[0.285, 4.33], [1.0, 4.28], [1.165, 3.80], [0.285, 3.90]].map(a => [s * a[0], a[1]]); p.s = s; p.f = 1; PN.push(p); });
  { const p = [[-0.23, 4.33], [0.23, 4.33], [0.23, 3.90], [-0.23, 3.90]]; p.s = 0; p.f = 1; PN.push(p); }
  PN.forEach(q => { let A = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; A += a[0] * b[1] - b[0] * a[1]; }); if (A < 0) q.reverse(); });
  const RC = 0.035;
  /* Abstand zum Rand des Vielecks (negativ innen), Ecken gerundet */
  const pSd = (q, d, y) => { let e = -9, o = 9; q.forEach((a, k) => { const b = q[(k + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); e = Math.max(e, ((d - a[0]) * dy - (y - a[1]) * dx) / L + RC); }); if (e <= 0) return e - RC; const c = q.c || (q.c = q.map((a, k) => { const p = q[(k + q.length - 1) % q.length], n = q[(k + 1) % q.length], u = [p[0] - a[0], p[1] - a[1]], v = [n[0] - a[0], n[1] - a[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]), si = Math.abs(u[0] * v[1] - u[1] * v[0]) / lu / lv; return [a[0] + RC / si * (u[0] / lu + v[0] / lv), a[1] + RC / si * (u[1] / lu + v[1] / lv)]; })); c.forEach((a, k) => { const b = c[(k + 1) % c.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((d - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); o = Math.min(o, Math.hypot(d - a[0] - t * dx, y - a[1] - t * dy)); }); return o - RC; };
  const NP = 64, pLine = (q, lv) => { const c = [0, 1].map(k => q.reduce((t, a) => t + a[k], 0) / q.length); return span(0, 1, NP).map(t => { const a = t * TAU; let lo = 0, hi = 0.9; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (pSd(q, c[0] + m * Math.cos(a), c[1] + m * Math.sin(a)) < lv) lo = m; else hi = m; } return [c[0] + lo * Math.cos(a), c[1] + lo * Math.sin(a)]; }); }, pAt = (q, p, o) => { if (!q.f) return skinP(p[0], q.s * angAt(p[0], p[1]), o); const e = fr(Math.abs(p[0]), p[1]); return skinP(e[0], Math.sign(p[0]) * e[1] / K, o); };
  const N2 = 288, nr = 64, rows = span(D0, D1, nr), A = []; for (let j = 0; j < N2; j++) A.push(j / N2 * TAU);
  WINS.in = (d, a, lv) => { if (a > PI) a -= TAU; const P = skinP(d, a); return PN.some(q => q.f ? d < 3.3 && P.y > 3.4 && pSd(q, P.z, P.y) < lv : q.s * P.z > 0 && pSd(q, d, P.y) < lv); };
  const ins = (d, a) => WINS.in(d, a, 0.014);
  P_FUS.g.add(new T.Mesh(tube(rows.map(d => A.map(a => skinP(d, a))), { solid: true, mats: (i, j) => ins((rows[i] + rows[i + 1]) / 2, (j + 0.5) / N2 * TAU) ? -1 : j < N2 / 2 ? 1 : 0 }), sides));
  /* Normalen direkt aus der Haut */
  const onSkin = (g, k) => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const d = NX - p.getX(i), y = p.getY(i), a = angAt(d, clamp(y, botAt(d) + 0.01, topAt(d) - 0.0005)), w = skinN(d, Math.sign(p.getZ(i) || 1) * Math.max(a, 0.02)).multiplyScalar(k); n.setXYZ(i, w.x, w.y, w.z); } const ix = g.index, m = 3 * (ix.count / 6 | 0), at = j => V(p.getX(ix.getX(m + j)), p.getY(ix.getX(m + j)), p.getZ(ix.getX(m + j))), a = at(0), f = at(1).sub(a).cross(at(2).sub(a)); if (f.dot(V(n.getX(ix.getX(m)), n.getY(ix.getX(m)), n.getZ(ix.getX(m)))) < 0) for (let i = 0; i < ix.count; i += 3) { const b = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, b); } return g; };
  PN.forEach((q, n) => { const l0 = pLine(q, 0), l1 = pLine(q, 0.055), lg = pLine(q, 0.01), c = [0, 1].map(k => q.reduce((t, a) => t + a[k], 0) / q.length); const ring = o => surf((u, v) => { const k = Math.round(u * NP); return pAt(q, [lerp(l0[k][0], l1[k][0], v), lerp(l0[k][1], l1[k][1], v)], o); }, NP, 2, { uv: (u, v) => { const k = Math.round(u * NP), p = pAt(q, [lerp(l0[k][0], l1[k][0], v), lerp(l0[k][1], l1[k][1], v)]); return sideUV(p); } });
    P_FUS.g.add(new T.Mesh(onSkin(ring(0.006), 1), n === PN.length - 1 ? MAT.grey : sides[q.s < 0 ? 0 : 1])); P_FUS.g.add(new T.Mesh(onSkin(ring(-0.025), -1), MAT.linerD)); { const a = pLine(q, 0.0), b = pLine(q, 0.115); P_FUS.g.add(new T.Mesh(onSkin(surf((u, v) => { const k = Math.round(u * NP); return pAt(q, [lerp(a[k][0], b[k][0], v), lerp(a[k][1], b[k][1], v)], -0.078 + 0.053 * Math.pow(1 - v, 6)); }, NP, 4, {}), -1), MAT.frameI || (MAT.frameI = M(0x565e59, { roughness: 0.85, side: T.DoubleSide })))); } P_FUS.g.add(new T.Mesh(sweep(l0.map(p => pAt(q, p, 0)), 0.009, 7), MAT.dark));
    const g = new T.Mesh(onSkin(surf((u, v) => { const k = Math.round(u * NP); return pAt(q, [lerp(c[0], lg[k][0], v), lerp(c[1], lg[k][1], v)], -0.006); }, NP, 4, {}), 1), MAT.glassD); g.renderOrder = 4; P_WIN.g.add(g); });
  /* Scheibenwischer an den vorderen Scheiben */
  [1, -1].forEach(s => { const a = fr(0.45, 3.80); P_FUS.g.add(new T.Mesh(sweep(span(0, 1, 10).map(u => { const e = fr(lerp(0.45, 0.80, u), lerp(3.80, 4.14, u)); return skinP(e[0], s * e[1] / K, 0.03); }), 0.011, 6), MAT.black)); P_FUS.g.add(mesh(new T.SphereGeometry(0.035, 10, 8), MAT.black, skinP(a[0], s * a[1] / K, 0.02).x, skinP(a[0], a[1] / K, 0.02).y, skinP(a[0], s * a[1] / K, 0.02).z)); });

  /* Rumpf dahinter: die Winkel sind so verteilt, dass die Kanten der Rampe (z = ±1,53 m) genau auf einer Linie liegen */
  const N = 96, JR = [36, 60], half = d => { const w = fusC(d)[1], q = clamp(HOLD.zr / w, 0, 0.985); return Math.asin(Math.pow(q, 1 / eBot(d))); }, ang = (d, j) => { const h = half(d); return j <= 36 ? (PI - h) * j / 36 : j <= 60 ? PI + h * (j - 48) / 12 : PI + h + (PI - h) * (j - 60) / 36; }, ring = (d, o) => { const r = []; for (let j = 0; j < N; j++) r.push(skinP(d, ang(d, j), o)); return r; };
  const DJ = [N - 0, 0]; { let a = 0, b = 0; for (let j = 48; j < N; j++) { const y = skinP(4.3, ang(4.3, j)).y; if (y < CREW[2]) a = j + 1; if (y < CREW[3]) b = j + 1; } DJ[0] = a; DJ[1] = b; }
  const ds = [CREW[0], 4.15, 4.35, 4.55, CREW[1]].concat(span(5.0, 17.2, 24), [17.5, 17.8, 18.1, HOLD.d1], span(18.8, 21.4, 7), [HOLD.r1], span(22.2, 25.7, 9), [HOLD.r2], span(26.5, 29.1, 7), [29.35, 29.55, 29.68, 29.79]);
  const isDoor = (i, j) => ds[i] >= CREW[0] - 1e-6 && ds[i + 1] <= CREW[1] + 1e-6 && j >= DJ[0] && j < DJ[1], isRamp = (i, j) => ds[i] >= HOLD.d1 - 1e-6 && ds[i + 1] <= HOLD.r2 + 1e-6 && j >= JR[0] && j < JR[1];
  P_FUS.g.add(new T.Mesh(tube(ds.map(d => ring(d)), { solid: true, capB: 2, mats: (i, j) => isDoor(i, j) || isRamp(i, j) ? -1 : j >= 40 && j < 56 ? 2 : j < 48 ? 1 : 0 }), sides));
  /* Einstiegstür: klappt nach unten, innen sind die Stufen */
  { const rw = ds.slice(0, 5), js = span(DJ[0], DJ[1], DJ[1] - DJ[0]), pc = o => rw.map(d => js.map(j => skinP(d, ang(d, j), o))), p0 = pc(0), h = hinge(p0[0][0].clone(), p0[4][0].clone(), V(0, 0, -1)); h.add(new T.Mesh(loft(p0, { open: true, uvf: sideUV }), MAT.sideL)); h.add(new T.Mesh(loft(pc(-0.09), { open: true }), MAT.liner));
    const q = pc(-0.045), rim = q[0].concat(q.slice(1, -1).map(r => r[r.length - 1]), q[4].slice().reverse(), q.slice(1, -1).reverse().map(r => r[0]), [q[0][0]]); h.add(new T.Mesh(sweep(rim, 0.045, 6), MAT.grey)); for (let k = 1; k < 5; k++) { const t = k / 5 * (js.length - 1), a = ang(4.3, lerp(DJ[0], DJ[1], k / 5)), u = skinP(4.1, a, -0.12), v = skinP(4.62, a, -0.12); const st = new T.Mesh(new T.BoxGeometry(0.52, 0.03, 0.2), MAT.dark); st.position.copy(u.lerp(v, 0.5)).add(V(0, 0, 0.08)); st.updateMatrix(); h.add(st); }
    P_DOOR.g.add(h.g); DOOR.p = h.pivot; const r2 = pc(-0.02); P_FUS.g.add(new T.Mesh(sweep(r2[0].concat(r2.slice(1, -1).map(r => r[r.length - 1]), r2[4].slice().reverse(), r2.slice(1, -1).reverse().map(r => r[0]), [r2[0][0]]), 0.03, 6), MAT.grey)); h.pivot.children.forEach(o => { }); }
  /* Rampe und Ladetor: genau die ausgesparten Stücke der Haut, innen mit Boden und Rippen */
  const js = span(JR[0], JR[1], 24), rr = (a, b) => ds.filter(d => d >= a - 1e-6 && d <= b + 1e-6), piece = (a, b, o) => new T.Mesh(loft(rr(a, b).map(d => js.map(j => skinP(d, ang(d, j), o))), { open: true }), MAT.grey);
  { const h = hinge(V(X(HOLD.d1), HOLD.y - 0.03, -1.5), V(X(HOLD.d1), HOLD.y - 0.03, 1.5), V(-1, 0, 0)), yf = d => lerp(HOLD.y, botAt(HOLD.r1) + 0.16, (d - HOLD.d1) / (HOLD.r1 - HOLD.d1)); h.add(piece(HOLD.d1, HOLD.r1, 0)); RAMP.yf = yf;
    h.add(new T.Mesh(surf((u, v) => { const d = lerp(HOLD.d1, HOLD.r1, u); return V(X(d), yf(d), lerp(-1.49, 1.49, v)); }, 8, 8, { out: V(0, 1, 0) }), MAT.holdF = M(0x565b5f, { roughness: 0.85, metalness: 0.25, side: T.DoubleSide })));
    [-1.49, 1.49].forEach(z => h.add(new T.Mesh(surf((u, v) => { const d = lerp(HOLD.d1, HOLD.r1, u); return V(X(d), lerp(skinP(d, ang(d, z > 0 ? 36 : 60)).y, yf(d), v), z * (v > 0.5 ? 1 : 1.02)); }, 12, 2, {}), MAT.grey))); h.add(new T.Mesh(surf((u, v) => { const z = lerp(-1.5, 1.5, u); return V(X(HOLD.r1), lerp(botAt(HOLD.r1) + 0.02, yf(HOLD.r1), v), z); }, 4, 1, {}), MAT.grey));
    [-1.36, 1.36].forEach(z => h.add(new T.Mesh(sweep([V(X(18.6), yf(18.6) + 0.05, z), V(X(21.6), yf(21.6) + 0.05, z)], 0.05, 6), MAT.dark))); for (let k = 0; k < 10; k++) [-0.95, -0.32, 0.32, 0.95].forEach(z => { const d = 18.75 + k * 0.3; h.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.34, 8).rotateX(PI / 2), MAT.steel, X(d), yf(d) + 0.03, z)); });
    [-1.42, 1.42].forEach(z => h.add(rod(V(X(21.65), yf(21.6), z), V(X(21.35), yf(21.3) + 0.02, z), 0.035, MAT.steel, 8))); P_RAMP.g.add(h.g); RAMP.r = h.pivot; RAMP.hold = h; }
  { const h = hinge(V(X(HOLD.r2), botAt(HOLD.r2) + 0.1, -1.2), V(X(HOLD.r2), botAt(HOLD.r2) + 0.1, 1.2), V(1, 0, 0)); h.add(piece(HOLD.r1, HOLD.r2, 0)); h.add(piece(HOLD.r1, HOLD.r2, -0.14)); [21.8, 22.6, 23.4, 24.2, 25.0, 25.7].forEach(d => h.add(new T.Mesh(sweep(js.map(j => skinP(d, ang(d, j), -0.09)), 0.05, 6), MAT.grey))); [-0.75, 0.75].forEach(z => h.add(new T.Mesh(sweep(span(21.8, 26, 12).map(d => V(X(d), botAt(d) + 0.17, z)), 0.045, 6), MAT.grey))); P_ADOOR.g.add(h.g); RAMP.d = h.pivot; }
  [1, -1].forEach(s => { RAMP.st = RAMP.st || []; const r = rod(V(0, 0, 0), V(0, 1, 0), 0.045, MAT.chrome, 14); r.userData.keep = true; P_RAMP.g.add(r); const b = rod(V(0, 0, 0), V(0, 1, 0), 0.07, MAT.grey, 14); b.userData.keep = true; P_RAMP.g.add(b); RAMP.st.push([r, b, s]); });

  /* Flügel mit Aussparung für Klappen und Querruder */
  const cut = z => z > FLAP.z[0][0] - 0.01 && z < FLAP.z[1][1] + 0.01 ? FLAP.d(z) : z > AIL.z[0] - 0.01 && z < AIL.z[1] + 0.01 ? AIL.d(z) : WG.te(z), zs = [0.0, 0.8, 1.5, 2.1, 2.3, 2.315].concat(span(2.9, 5.2, 4), [5.59], span(6.2, 13.4, 13), [13.985, 14.0, 14.03, 14.05], span(14.6, 19.3, 9), [19.7, 19.735, 19.85, 19.95, 20.04, 20.11, 20.16, 20.19, TIPZ]);
  [1, -1].forEach(s => { P_WING.g.add(wingSeg(s, zs, WG.le, cut)); FLAP.z.forEach(q => P_WING.g.add(new T.Mesh(surf((u, v) => { const z = lerp(q[0], q[1], u), d = lerp(FLAP.d(z) - 0.01, FLAP.d(z) + 0.42 * (WG.te(z) - FLAP.d(z)), v); return V(X(d), wingY(z, d, 1) + 0.006, s * z); }, 14, 3, { out: V(0, 1, 0), uv: (u, v) => { const z = lerp(q[0], q[1], u); return planUV(V(X(lerp(FLAP.d(z), FLAP.d(z) + 0.42 * (WG.te(z) - FLAP.d(z)), v)), 0, z)); } }), MAT.top))); });
  /* Verkleidung über dem Rumpf: der Flügel liegt auf dem Rücken auf */
  P_WING.g.add(new T.Mesh(surf((u, v) => { const d = lerp(11.0, 18.4, u), a = v * 2 - 1, f = sstep(11.0, 12.7, d) * (1 - sstep(15.8, 18.4, d)), z = 1.5 * a; return V(X(d), skinP(d, Math.asin(z / 2.16)).y + 0.004 + 0.25 * f * Math.pow(1 - a * a, 0.8), z); }, 50, 30, { out: V(0, 1, 0), uv: (u, v) => planUV(V(X(clamp(lerp(11.0, 18.4, u), 11.9, 16.8)), 0, 1.4 * Math.abs(v * 2 - 1))) }), MAT.top));
  /* Kehle zwischen Flügelunterseite und Rumpf */
  [1, -1].forEach(s => P_WING.g.add(new T.Mesh(surf((u, v) => { const d = lerp(12.02, 16.75, u), y0 = wingY(2.55, d, -1), r = 0.34 * Math.sin(PI * clamp(u * 1.02, 0, 1)) + 0.03, pf = V(X(d), y0 - r, s * halfAt(d, y0 - r)), pw = V(X(d), wingY(2.1 + r * 1.6, d, -1), s * (2.1 + r * 1.6)), pc = V(X(d), y0, s * halfAt(d, y0)); const t = 1 - v; return V(X(d), t * t * pf.y + 2 * t * v * pc.y + v * v * pw.y, t * t * pf.z + 2 * t * v * pc.z + v * v * pw.z); }, 30, 8, { out: V(0, -0.6, s) }), MAT.grey)));

  /* Flosse, Rückenfinne, Höhenleitwerk */
  P_FIN.g.add(new T.Mesh(finSeg(span(5.0, 11.0, 14).concat([11.15, 11.3, 11.42, 11.52, 11.59, 11.64, 11.66]), FIN.le, y => y > 11.52 ? FIN.te(y) : FIN.h(y) - 0.02), [MAT.finM]));
  P_FIN.g.add(new T.Mesh(loft(span(19.2, 25.4, 26).map(d => { const u = clamp((d - 19.3) / 4.1, 0, 1), top = d < 23.4 ? 5.04 + 0.92 * Math.pow(u, 2.1) : 5.96 + (d - 23.4) * 0.35, w = lerp(0.03, 0.33, Math.pow(u, 0.8)), r = []; for (let k = 0; k <= 16; k++) { const a = lerp(-1, 1, k / 16); r.push(V(X(d), lerp(topAt(d) - 0.05, top, Math.pow(1 - Math.pow(Math.abs(a), 1.5), 0.85)), a * w * (1 + 0.5 * Math.pow(Math.abs(a), 3)))); } return r; }), { open: true, uvf: FUV }), MAT.finM));
  [1, -1].forEach(s => { P_STAB.g.add(stSeg(s, [0.9, 1.55].concat(span(2.2, 7.4, 8), [7.66, 7.72, 7.8, 7.88, 7.95, 8.0, 8.03]), ST.le, z => z > 7.7 || z < 1.6 ? ST.te(z) : ST.h(z) - 0.02)); });

  /* Fahrwerksgondeln, unten offen für die Räder (dort schliessen die Klappen in 17-fahrwerk.js) */
  [1, -1].forEach(s => { const da = span(SPD[0], 11.55, 22).concat(span(11.8, 14.95, 12), span(15.2, SPD[1], 18)), nt = 40, wd = (i, j) => { const d = (da[i] + da[i + 1]) / 2, t = (j + 0.5) / nt; return d > 11.55 && d < 15.2 && t > 0.55 && t < 0.975 ? -1 : 0; }; P_SPON.g.add(new T.Mesh(loft(da.map(d => span(0, 1, nt).map(t => spP(d, t, s))), { open: true, mats: wd }), [MAT.grey]));
    /* Lufteinlass und Klappe der Hilfsturbine links, Auslass der Klimaanlage rechts */
    P_SPON.g.add(new T.Mesh(surf((u, v) => { const p = spP(lerp(SPD[0] + 0.05, SPD[1] - 0.05, u), 1, s); p.y += 0.25 * v; return p; }, 48, 2, { out: V(0, 0, -s) }), MAT.grey));      // Innenwand unten: schliesst den Spalt zum Rumpf
    if (s < 0) { P_SPON.g.add(new T.Mesh(surf((u, v) => spP(lerp(9.75, 10.3, u), lerp(0.38, 0.52, v), s, 0.008), 6, 6, {}), MAT.dark)); P_SPON.g.add(new T.Mesh(sweep([[9.75, 0.38], [10.3, 0.38], [10.3, 0.52], [9.75, 0.52], [9.75, 0.38]].map(q => spP(q[0], q[1], s, 0.012)), 0.012, 5), MAT.grey)); } else for (let k = 0; k < 7; k++) P_SPON.g.add(new T.Mesh(sweep(span(0.40, 0.50, 4).map(t => spP(9.95 + k * 0.06, t, s, 0.006)), 0.012, 4), MAT.dark)); });
  /* runde Fenster im Laderaum und in den Türen */
  [[6.55, 2.45, 1], [7.46, 2.62, 1], [8.62, 2.45, 1], [6.55, 2.45, -1], [7.46, 2.45, -1], [8.62, 2.45, -1], [17.46, 2.5, 1], [17.46, 2.5, -1]].forEach(q => { const a = q[2] * angAt(q[0], q[1]), p = skinP(q[0], a, 0.004), n = skinN(q[0], a), g = new T.Mesh(new T.CircleGeometry(0.145, 28), MAT.win); g.position.copy(p); g.lookAt(p.clone().add(n)); P_WIN.g.add(g); const r = new T.Mesh(new T.TorusGeometry(0.16, 0.014, 8, 32), MAT.alu); r.position.copy(p); r.quaternion.copy(g.quaternion); P_WIN.g.add(r); });
  /* Antennen auf dem Rücken: Satellitenhaube und zwei Stäbe, unten eine Blattantenne */
  P_FUS.g.add(new T.Mesh(new T.SphereGeometry(1, 26, 14).scale(0.42, 0.24, 0.26).translate(X(7.6), 5.08, 0), MAT.skin)); [[6.1, 0.95], [7.95, 0.75]].forEach(q => P_FUS.g.add(rod(V(X(q[0]), 5.03, 0), V(X(q[0] + 0.06), 5.05 + q[1], 0), 0.022, MAT.black, 10, 0.008))); { const b = bladeP([[-0.17, 0.12], [0.15, 0.12], [-0.05, -0.22], [-0.17, -0.22]], 0.02, MAT.grey); b.position.set(X(5.6), 0.76, 0.35); P_FUS.g.add(b); }
  [[25.6, 9.4]].forEach(q => [1, -1].forEach(s => P_FIN.g.add(new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.012, 24).rotateX(PI / 2).scale(1.4, 0.7, 1).translate(X(q[0] + 1), q[1], s * (finT(q[1], q[0] + 1) + 0.004)), MAT.dark))));

  /* Struktur: Spanten, Stringer, Holme und Rippen */
  const st = M(0x9aa884, { roughness: 0.6, metalness: 0.35 }), frame = d => sweep(span(0, 1, 60).map(u => skinP(d, u * TAU, -0.07)), 0.035, 5), up = d => sweep(span(half(d) + 0.02, TAU - half(d) - 0.02, 50).map(u => skinP(d, PI + u, -0.07)), 0.035, 5);
  for (let d = 2.2; d < 18.3; d += 0.508) P_STRUC.g.add(new T.Mesh(d < 2 ? frame(d) : frame(d), st)); for (let d = 18.6; d < 26; d += 0.55) P_STRUC.g.add(new T.Mesh(up(d), st)); for (let d = 26.3; d < 29.4; d += 0.5) P_STRUC.g.add(new T.Mesh(frame(d), st));
  for (let k = 0; k < 20; k++) { const a = -2.0 + k * 4.0 / 19; P_STRUC.g.add(new T.Mesh(sweep(span(4, 26, 24).map(d => skinP(d, a, -0.045)), 0.014, 4), st)); }
  [1, -1].forEach(s => { [0.18, 0.59].forEach(f => P_STRUC.g.add(new T.Mesh(loft([0, 5.59, 12, 19.8].map(z => { const d = lerp(WG.le(z), WG.te(z), f), a = wingY(z, d, 1) - 0.02, b = wingY(z, d, -1) + 0.02; return [V(X(d - 0.02), a, s * z), V(X(d + 0.02), a, s * z), V(X(d + 0.02), b, s * z), V(X(d - 0.02), b, s * z)]; }), {}), st)));
    for (let z = 0.5; z < 19.8; z += 0.85) P_STRUC.g.add(new T.Mesh(surf((u, v) => { const d = lerp(lerp(WG.le(z), WG.te(z), 0.02), lerp(WG.le(z), WG.te(z), 0.72), u); return V(X(d), lerp(wingY(z, d, -1) + 0.012, wingY(z, d, 1) - 0.012, v), s * z); }, 10, 1, {}), st));
    [27.05, 26.0].forEach(d0 => P_STRUC.g.add(new T.Mesh(sweep(span(0.4, 7.6, 6).map(z => V(X(lerp(d0, d0 + (d0 < 26.5 ? 0.9 : 0), z / 8)), ST.y, s * z)), u => lerp(0.13, 0.05, u), 6), st))); });
  [[24.9, 26.8], [26.8, 26.9]].forEach(q => P_STRUC.g.add(new T.Mesh(sweep(span(5.0, 11.2, 6).map((y, i) => V(X(lerp(q[0], q[1], i / 6)), y, 0)), u => lerp(0.2, 0.07, u), 6), st)));
})();
const _r0 = V(0, 0, 0), _r1 = V(0, 0, 0), RAMPA = 41 * D2R, ADA = 25.5 * D2R;
/* Punkt auf der Rampe im Rumpfsystem: w = Weg auf der Rampe ab Scharnier, h = Höhe darüber */
function rampAt(E, w, h) { const a0 = Math.atan2(RAMP.yf(HOLD.r1) - HOLD.y, HOLD.r1 - HOLD.d1), a = a0 - E.ramp * RAMPA; return { p: V(X(HOLD.d1) - w * Math.cos(a) + h * Math.sin(a), HOLD.y + w * Math.sin(a) + h * Math.cos(a), 0), a: a }; }
function setDoors(E) {
  RAMP.r.rotation.z = E.ramp * RAMPA * RAMP.sg; RAMP.d.rotation.z = E.adoor * ADA * RAMP.sd; DOOR.p.rotation.z = E.door * 118 * D2R * DOOR.sg;
  RAMP.st.forEach(q => { const e = rampAt(E, 2.5, 0.06).p; e.z = q[2] * 1.44; _r0.set(X(19.6), 3.55, q[2] * 1.66); _r1.copy(e).sub(_r0); const L = _r1.length(); _r1.normalize(); [q[0], q[1]].forEach((m, i) => { const n = i ? Math.min(L, 1.15) : L; m.position.copy(_r0).addScaledVector(_r1, n / 2); m.scale.y = n; m.quaternion.setFromUnitVectors(_Y, _r1); }); });
}
/* Drehsinn der Scharniere aus der Geometrie bestimmen: Rampe nach unten, Tor nach oben, Einstiegstür nach aussen unten */
(function () { const t = (piv, p, axis) => { const q = p.clone().applyMatrix4(piv.parent.matrix.clone().invert()), e = 0.02, f = s => V(q.x * Math.cos(s * e) - q.y * Math.sin(s * e), q.x * Math.sin(s * e) + q.y * Math.cos(s * e), q.z).applyMatrix4(piv.parent.matrix); return f(1).y > f(-1).y ? 1 : -1; }; [RAMP.r, RAMP.d, DOOR.p].forEach(p => p.parent.updateMatrix()); RAMP.sg = -t(RAMP.r, V(X(HOLD.r1), 2.4, 0)); RAMP.sd = t(RAMP.d, V(X(HOLD.r1), 2.4, 0)); DOOR.sg = -t(DOOR.p, V(X(4.3), 2.6, -2.0).add(V(0, 0, -0.5))); })();
