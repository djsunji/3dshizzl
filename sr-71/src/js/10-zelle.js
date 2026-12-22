/* SR-71A, Teil 10: Zelle. Rumpf mit scharfen Seitenkanten (Chines), Flügel, Kanzeln, Lackierung und Struktur.
   Umrisse in Metern über die gemeinfreie Dreiseitenansicht der NASA gelegt (Länge 32,74 m mit Staurohr, Spannweite 16,94 m); die Höhen folgen der Vorderansicht.
   Rumpf: [d, halbe Breite an der Kante, Höhe der Kante, Oberkante, Unterkante, halbe Breite des Kerns]; d = Abstand von der Spitze des Staurohrs. */
const _fus = curve([
  [1.0, 0.012, 2.17, 2.182, 2.158, 0.012], [1.3, 0.20, 2.175, 2.28, 2.10, 0.085], [1.64, 0.37, 2.18, 2.38, 2.045, 0.16], [2.2, 0.62, 2.19, 2.505, 1.97, 0.27], [3.2, 0.95, 2.205, 2.69, 1.89, 0.42], [4.22, 1.22, 2.22, 2.84, 1.845, 0.54], [5.0, 1.37, 2.235, 2.945, 1.82, 0.62], [5.6, 1.47, 2.24, 3.02, 1.80, 0.68], [6.6, 1.61, 2.25, 3.13, 1.78, 0.76], [8.04, 1.75, 2.25, 3.28, 1.76, 0.82],
  [10.24, 1.86, 2.25, 3.36, 1.75, 0.84], [16.5, 1.88, 2.27, 3.36, 1.75, 0.84], [20, 1.88, 2.28, 3.36, 1.76, 0.84], [25, 1.86, 2.30, 3.35, 1.80, 0.84], [28, 1.50, 2.34, 3.31, 1.95, 0.81], [30, 1.05, 2.45, 3.22, 2.18, 0.68], [31.5, 0.62, 2.62, 3.09, 2.42, 0.45], [32.4, 0.25, 2.80, 2.99, 2.68, 0.20], [32.74, 0.12, 2.85, 2.94, 2.77, 0.11]
]);
const fusC = d => { const c = _fus(d); c.unshift(d); return c; };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const bell = (z, a) => 1 / (1 + Math.pow(Math.abs(z) / a, 3.1));
/* Ober- und Unterseite an der Stelle z */
const topAt = (d, z) => { const c = fusC(d), a = c[5] * 1.02, g = bell(c[1], a); z = Math.min(Math.abs(z), c[1]); return c[2] + (c[3] - c[2]) * (bell(z, a) - g) / (1 - g); };
const botAt = (d, z) => { const c = fusC(d), t = clamp(Math.abs(z) / c[1], 0, 1); return c[2] - (c[2] - c[4]) * Math.pow(1 - Math.pow(t, 2.3), 0.9); };
/* Ring des Rumpfs: oben von rechts nach links, unten zurück. Oben dichter in der Flanke */
const NT = 48, NB = 20, ZT = k => { const u = k / NT * 2 - 1; return -Math.sign(u) * lerp(Math.abs(u), Math.pow(Math.abs(u), 1.5), 0.6); };
function fusRing(d, off) { const c = fusC(d), R = []; off = off || 0; for (let k = 0; k <= NT; k++) { const z = ZT(k) * c[1]; R.push(V(X(d), topAt(d, z) + off * (1 - Math.abs(ZT(k))), z * (1 + off / Math.max(c[1], 0.1)))); } for (let k = 1; k < NB; k++) { const z = (k / NB * 2 - 1) * c[1]; R.push(V(X(d), botAt(d, z) - off, z)); } return R; }

/* ---------- Lackierung von oben und unten: d nach rechts, Abstand von der Mitte nach oben ---------- */
const PT = { dl: 32.8, z: 8.6, W: TOUCH ? 2048 : 4096, H: TOUCH ? 540 : 1080 };
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
/* Verwitterung des Lacks: Flecken, dazu Schlieren in Flugrichtung (ausgekreidete Farbe, Kraftstoff und Wischspuren), wie auf jedem Foto der Flugzeuge im Dienst */
function weather(g, W, H, n) {
  for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 80, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.03 + 0.05 * erand(); q.addColorStop(0, erand() < 0.5 ? 'rgba(4,5,7,' + a * 1.8 + ')' : 'rgba(120,128,142,' + a * 0.8 + ')'); q.addColorStop(1, 'rgba(60,64,70,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const k = W / 4096; for (let i = 0; i < n * 5; i++) { const x = erand() * W, y = erand() * H, l = (40 + erand() * erand() * 520) * Math.max(k, 0.4), h = 1 + erand() * 5 * Math.max(k, 0.5), a = 0.04 + 0.09 * erand(), q = g.createLinearGradient(x, 0, x + l, 0), c = erand() < 0.55 ? '3,4,6,' : '118,124,136,'; q.addColorStop(0, 'rgba(' + c + '0)'); q.addColorStop(0.15, 'rgba(' + c + a + ')'); q.addColorStop(1, 'rgba(' + c + '0)'); g.fillStyle = q; g.fillRect(x, y, l, h); }
}
const WG = {
  le: z => tab([[0, 14.4], [1.88, 16.51], [3.2, 19.03], [3.5, 19.3], [4.88, 18.75], [5.1, 18.95], [5.37, 19.56], [5.72, 20.7], [5.93, 22.0], [6.06, 23.2], [6.12, 24.3], [8.05, 27.98], [8.3, 28.44], [8.42, 28.75], [8.47, 29.02]], z),
  te: z => tab([[0, 31.6], [0.53, 31.48], [2.69, 30.97], [3.35, 29.95], [5.0, 29.55], [5.18, 29.6], [5.57, 30.29], [7.74, 29.82], [8.1, 29.72], [8.34, 29.47], [8.47, 29.04]], z),
  hi: z => lerp(29.96, 29.26, (z - 0.6) / 2.75), ho: z => lerp(28.62, 28.40, (z - 5.2) / 2.2), y: z => z < 4 ? 2.33 : 2.33 - 0.018 * (z - 5)
};
function planTex(top) {
  return canvasTex(PT.W, PT.H, (g, W, H) => {
    const x = d => d / PT.dl * W, y = z => H - z / PT.z * H, k = W / 4096, P = (l, close) => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); if (close) g.closePath(); };
    g.fillStyle = hexOf(top ? COL.g1 : COL.g2); g.fillRect(0, 0, W, H); weather(g, W, H, 230);
    if (top) for (let i = 0; i < 90; i++) { const d0 = 17.5 + erand() * 8, z0 = i < 60 ? 1.0 + erand() * 2.2 : erand() * 0.8, l = 1.2 + erand() * 4.5, a = 0.10 + 0.16 * erand(), q = g.createLinearGradient(x(d0), 0, x(d0 + l), 0); q.addColorStop(0, 'rgba(2,3,4,0)'); q.addColorStop(0.12, 'rgba(2,3,4,' + a + ')'); q.addColorStop(1, 'rgba(2,3,4,0)'); g.fillStyle = q; g.fillRect(x(d0), y(z0), x(l), (3 + erand() * 14) * k); }          // dunkle Kraftstoffschlieren: die Tanks dichten erst im heissen Flug
    const line = (l, a, w) => { g.strokeStyle = 'rgba(6,7,9,' + (a || 0.75) + ')'; g.lineWidth = (w || 2.4) * k; P(l); g.stroke(); g.save(); g.translate(0, 2.2 * k); g.strokeStyle = 'rgba(150,158,168,' + (a || 0.75) * 0.28 + ')'; g.lineWidth = 1.2 * k; P(l); g.stroke(); g.restore(); };
    /* Gewellte Flügelhaut: feine Rillen in Flugrichtung, damit sich das heisse Blech dehnen kann */
    for (let z = 1.1; z < 8.4; z += 0.045) { if (z > 3.3 && z < 5.15) continue; const a = Math.max(WG.le(z) + (z < 3.4 ? 1.9 : 1.2), 16.6), b = z < 3.4 ? WG.hi(z) : z < 7.4 ? WG.ho(z) : WG.te(z) - 0.8; if (b < a) continue; g.fillStyle = 'rgba(5,6,8,.38)'; g.fillRect(x(a), y(z), x(b - a), 2.6 * k); g.fillStyle = 'rgba(165,172,182,.10)'; g.fillRect(x(a), y(z) + 2.6 * k, x(b - a), 1.6 * k); }
    /* Keile aus Absorberwerkstoff in den Vorder- und Hinterkanten */
    const wedge = (a, b, ina, inb, n) => { for (let i = 0; i < n; i++) { const p = f => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], q = f => [lerp(ina[0], inb[0], f), lerp(ina[1], inb[1], f)]; line([p(i / n), q((i + 0.5) / n), p((i + 1) / n)], 0.55, 2); } line([ina, inb], 0.8, 2.6); };
    wedge([16.6, 1.92], [19.0, 3.18], [17.9, 1.92], [19.9, 3.18], 7); wedge([24.35, 6.13], [28.1, 8.1], [25.3, 5.95], [28.0, 7.5], 13); wedge([30.2, 5.6], [29.75, 7.8], [29.6, 5.5], [29.1, 7.5], 9); wedge([31.4, 0.9], [30.95, 2.6], [30.75, 0.9], [30.3, 2.6], 9);
    [4.2, 5.4, 6.7, 8.1, 10.2, 12.3, 14.2, 16.5].forEach(d => line([[d, 0], [d, 1.9]], 0.75)); [18.6, 20.6, 22.8, 25.0, 27.2].forEach(d => line([[d, 0], [d, 3.3]], 0.45, 2)); line([[16.5, 0.95], [29.5, 0.95]], 0.8); line([[4.2, 0.62], [8.1, 0.9], [16.5, 0.96]], 0.7); line([[21.5, 5.3], [28.5, 5.3]], 0.5); line([[25.8, 5.2], [25.8, 6.9]], 0.5);
    line([[WG.hi(0.9), 0.9], [WG.hi(3.2), 3.2]], 1, 4); line([[WG.ho(5.25), 5.25], [WG.ho(7.4), 7.4]], 1, 4);
    g.fillStyle = 'rgba(8,9,11,.6)'; for (let i = 0; i < 620; i++) { g.fillRect(x(1.8 + i * 0.045), y(0.9), 1.6 * k, 1.6 * k); if (i % 2) g.fillRect(x(4 + i * 0.02), y(1.45), 1.6 * k, 1.6 * k); }
    if (top) { g.strokeStyle = 'rgba(206,58,40,.9)'; g.lineWidth = 3.4 * k; P([[18.5, 1.12], [29.1, 1.12], [28.8, 3.12], [20.6, 3.12]], true); g.stroke(); P([[24.9, 5.35], [28.3, 5.35], [28.1, 7.2]], true); g.stroke(); g.setLineDash([]); }          // rote Linien: nicht betreten
    else [[8.7, 11.4, 0, 0.42], [20.4, 23.6, 0.1, 1.7]].forEach(b => line([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], 0.9, 3));          // Fahrwerkklappen
  });
}
const planUV = p => [(NX - p.x) / PT.dl, Math.min(1, Math.abs(p.z) / PT.z)];
const texMat = (t, r, side) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.6, metalness: 0.12, envMapIntensity: 0.42, side: side == null ? T.DoubleSide : side }); SKINS.push(m); return m; };
MAT.top = texMat(planTex(true)); MAT.low = texMat(planTex(false), 0.5); MAT.low.envMapIntensity = 0.75; MAT.low.color.setScalar(2.6);          // Unterseite etwas heller, sonst ist sie im Flug nur eine schwarze Fläche

/* ---------- Schriften: dünne Flächen dicht über der Haut ---------- */
const DECALS = [];
function decalMat(w, h, draw) { const m = new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 0.6, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, side: T.DoubleSide }); DECALS.push(m); return m; }
const textMat = (t, w, h, col) => decalMat(w, h, (g, W, H) => { g.fillStyle = col || '#b8352c'; g.font = '700 ' + Math.round(H * 0.92) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * 0.54, W * 0.98); });
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
/* Linsenprofil mit runder Nase: halbe Dicke bezogen auf die Dicke */
const airfoil = c => 0.5 * Math.pow(Math.max(0, 4 * c * (1 - c)), 0.8);
/* halbe Dicke des Flügels; an der Gondel dicker (Übergang) */
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * Math.min(0.40, (WG.te(z) - WG.le(z)) * 0.032) + (z > 4.8 ? 0.30 * Math.exp(-(z - 4.95) / 0.30) * Math.sqrt(Math.max(0, 4 * c * (1 - c))) : 0) + 0.008;

const P_FUS = part('fuselage', 'airframe'), P_CHI = part('chines', 'airframe'), P_WING = part('wings', 'airframe'), P_CANF = part('canopy-front', 'airframe'), P_CANR = part('canopy-rear', 'airframe'), P_NAC = part('nacelles', 'airframe'), P_FINB = part('fin-stubs', 'airframe'), P_STRUC = part('structure', 'airframe'), P_PIT = part('pitot', 'light');
const CANO = [new T.Group(), new T.Group()];
/* Flügelstück zwischen zwei Tiefenlinien; Oberseite Material 0, Unterseite 1 */
const wingP = (s, z, d, side) => { const a = WG.le(z), b = WG.te(z); return V(X(d), WG.y(z) + side * wingT(z, (d - a) / (b - a)), s * z); };
function wingSeg(s, zs, da, db) {
  const N = 18, R = zs.map(z => { const a = da(z), b = db(z), r = []; for (let k = 0; k <= N; k++) { const f = 0.5 - 0.5 * Math.cos(PI * k / N); r.push(wingP(s, z, lerp(a, b, f), 1)); } for (let k = N; k >= 0; k--) { const f = 0.5 - 0.5 * Math.cos(PI * k / N); r.push(wingP(s, z, lerp(a, b, f), -1)); } return r; });
  return new T.Mesh(loft(R, { solid: true, capA: 0, capB: 0, uvf: planUV, mats: (i, j) => j <= N ? 0 : 1 }), [MAT.top, MAT.low]);
}
(function () {
  /* Rumpf; über den Cockpits offen. Die Kanten (Chines) sind ein eigenes Teil */
  const ds = [1.0, 1.06, 1.15, 1.3, 1.45].concat(span(1.64, 4.9, 26), span(5.0, 8.2, 40), span(8.4, 16.5, 34), span(16.8, 28, 34), span(28.3, 32.4, 22), [32.55, 32.74]), inner = j => j >= 10 && j < NT - 10, hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2, z = Math.abs(ZT(j + 0.5)) * fusC(d)[1]; return j < NT && z < 0.42 && ((d > 5.1 && d < 6.75) || (d > 7.0 && d < 8.0)); }, chi = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2; return d < 16.6 && j < NT && !inner(j); };
  const mk = f => new T.Mesh(loft(ds.map(d => fusRing(d)), { solid: true, capB: 0, uvf: planUV, mats: f }), [MAT.top, MAT.low]);
  P_FUS.g.add(mk((i, j) => hole(i, j) || chi(i, j) ? -1 : j < NT ? 0 : 1)); P_CHI.g.add(mk((i, j) => chi(i, j) && !hole(i, j) ? 0 : -1));
  P_FUS.g.add(mesh(new T.CylinderGeometry(0.115, 0.09, 0.05, 20).rotateZ(PI / 2), MAT.dark, X(32.75), 2.855, 0));
  /* Staurohr, leicht nach unten geneigt */
  P_PIT.g.add(rod(V(X(1.05), 2.17, 0), V(X(0.32), 2.14, 0), 0.028, MAT.g2, 16, 0.016)); P_PIT.g.add(rod(V(X(0.32), 2.14, 0), V(X(0), 2.128, 0), 0.014, MAT.steel, 14, 0.008)); P_PIT.g.add(rod(V(X(0.62), 2.152, 0), V(X(0.60), 2.152, -0.17), 0.010, MAT.steel, 10, 0.006)); P_PIT.g.add(rod(V(X(0.60), 2.152, -0.17), V(X(0.42), 2.145, -0.175), 0.010, MAT.steel, 10, 0.006));

  /* Flügel: innen bis zur Gondel, aussen ab der Gondel; die Elevons fehlen hier (12-steuerung.js) */
  [1, -1].forEach(s => {
    const zi = span(0.5, 3.44, 16), te0 = z => z > 0.88 && z < 3.18 ? WG.hi(z) - 0.02 : WG.te(z), zin = [0.5, 0.7, 0.87].concat([0.881], span(1.1, 3.0, 12), [3.179], [3.181, 3.3, 3.38]);
    P_WING.g.add(wingSeg(s, zin, WG.le, te0));
    const te1 = z => z > 5.24 && z < 7.41 ? WG.ho(z) - 0.02 : WG.te(z), zo = [5.07, 5.10, 5.14, 5.18, 5.239, 5.241, 5.37, 5.55, 5.72, 5.83, 5.93, 6.0, 6.06, 6.12, 6.3, 6.6, 6.9, 7.2, 7.409, 7.411, 7.7, 7.95, 8.1, 8.2, 8.3, 8.38, 8.44, 8.468];
    P_WING.g.add(wingSeg(s, zo, WG.le, te1));
  });

  /* Kanzeln nach Dreiseitenansicht und Fotos: flache, schräge Scheiben und ein schmales Dach statt einer runden Haube.
     Frontscheibe aus zwei ebenen Dreiecken mit scharfem Mittelsteg, etwa 35° geneigt; Pilot mit zwei grossen Seitenfenstern, RSO mit zwei kleinen. Dach aus Blech.
     hump: [d, Dachhöhe, halbe Breite am Rand, halbe Breite des Dachs]. Zwei Hauben hinten angeschlagen, Frontscheibe, Mittelsteg und Verkleidung fest. */
  const hump = curve([[4.80, 2.925, 0.02, 0.006], [4.95, 3.02, 0.14, 0.008], [5.2, 3.185, 0.34, 0.010], [5.45, 3.345, 0.47, 0.012], [5.6, 3.43, 0.48, 0.05], [5.8, 3.50, 0.485, 0.15], [6.1, 3.54, 0.485, 0.18], [6.6, 3.56, 0.48, 0.19], [7.2, 3.565, 0.455, 0.19], [7.8, 3.56, 0.44, 0.18], [8.05, 3.545, 0.43, 0.17], [8.4, 3.475, 0.36, 0.13], [8.75, 3.405, 0.22, 0.07], [9.05, 3.36, 0.06, 0.02]]), NS = 7, NC = 5, NA = 2 * (NS + NC), FS = 0.88;
  /* Die Fenster sind Trapeze: oben kürzer als unten. Dafür laufen die Linien des Netzes an den Fensterhinterkanten schräg (skew), nicht die Fenster treppenförmig. */
  const skew = d => -0.15 * Math.exp(-Math.pow((d - 6.28) / 0.26, 2)) - 0.11 * Math.exp(-Math.pow((d - 7.68) / 0.2, 2)) + 0.07 * Math.exp(-Math.pow((d - 7.25) / 0.14, 2));
  const ring = (d0, o) => { const half = [];
    for (let j = 0; j <= NS + NC; j++) { const d = d0 + skew(d0) * Math.min(1, j / NS), h = hump(d), w = Math.max(0.004, h[1] + (o || 0)), wt = clamp(h[2] + (o || 0), 0.003, w * 0.8), b = topAt(d, h[1]) - 0.05, top = Math.max(b + 0.004, h[0] + (o || 0)); let z, y; if (j <= NS) { const t = FS * j / NS; z = lerp(w, wt, t) + 0.016 * Math.sin(PI * j / NS) * Math.min(1, (top - b) * 3); y = lerp(b, top, t); } else { const u = (j - NS) / NC, sz = lerp(w, wt, FS), sy = lerp(b, top, FS), q = 1 - u; z = q * q * sz + 2 * q * u * wt; y = q * q * sy + 2 * q * u * top + u * u * top; } half.push([z, y, X(d)]); }
    const r = half.map(p => V(p[2], p[1], p[0])); for (let j = NS + NC - 1; j >= 0; j--) r.push(V(half[j][2], half[j][1], -half[j][0])); return r; };
  const shell = (host, d0, d1, n, win) => { const D = span(d0, d1, n), W = (i, j) => win && win((D[i] + D[i + 1]) / 2, Math.min(j, NA - 1 - j)); host.add(new T.Mesh(loft(D.map(d => ring(d, 0)), { open: true, uvf: planUV, mats: (i, j) => W(i, j) ? -1 : 0 }), [MAT.top])); if (win) { const g = new T.Mesh(loft(D.map(d => ring(d, -0.006)), { open: true, mats: (i, j) => W(i, j) ? 0 : -1 }), [MAT.glass]); g.renderOrder = 4; host.add(g); } };
  const edge = (host, d, r) => host.add(new T.Mesh(sweep(ring(d, 0.002), r, 6), MAT.dark));
  /* Rahmen um ein Fenster: dünne Leiste entlang des Rands, damit die Scheibe wie am Original im Blech sitzt */
  const frame = (host, d0, d1, j0, j1) => [1, -1].forEach(s => { const P = (d, j) => { const r = ring(d, 0.003); return r[s > 0 ? j : NA - j]; }, pts = []; span(d0, d1, 8).forEach(d => pts.push(P(d, j0))); for (let j = j0 + 1; j <= j1; j++) pts.push(P(d1, j)); span(d1, d0, 8).slice(1).forEach(d => pts.push(P(d, j1))); for (let j = j1 - 1; j >= j0; j--) pts.push(P(d0, j)); host.add(new T.Mesh(sweep(pts, 0.007, 5), MAT.dark)); });
  const WS = [4.80, 5.47], CF = [5.48, 6.75], CR = [7.01, 8.01];
  shell(P_CANF.g, WS[0], WS[1], 28, (d, j) => d > 5.02 && d < 5.41 && j >= 2 && j < NS + NC - 1); edge(P_CANF.g, WS[1] - 0.012, 0.008); P_CANF.g.add(new T.Mesh(sweep(span(4.86, 5.46, 12).map(d => V(X(d), hump(d)[0] + 0.004, 0)), 0.015, 6), MAT.dark));
  [1, -1].forEach(s => P_CANF.g.add(new T.Mesh(sweep(span(4.9, 5.46, 12).map(d => { const r = ring(d, 0.003); return r[s > 0 ? 2 : NA - 2]; }), 0.008, 5), MAT.dark)));
  shell(P_CANR.g, 6.76, 7.0, 4); shell(P_CANR.g, 8.02, 9.05, 22);
  [[P_CANF, CF[0], CF[1], (d, j) => 0, 0, [5.58, 6.28, 2, NS]], [P_CANR, CR[0], CR[1], (d, j) => 0, 1, [7.25, 7.67, 4, NS]]].forEach(q => { const g = CANO[q[4]], px = X(q[2]), py = topAt(q[2], 0.45) + 0.02, i = new T.Group(); g.position.set(px, py, 0); i.position.set(-px, -py, 0); g.add(i); q[0].g.add(g); const n = Math.round((q[2] - q[1]) / 0.02), D = span(q[1], q[2], n); shell(i, q[1], q[2], n, (d, j) => { const k = Math.round((d - q[1]) / (q[2] - q[1]) * n - 0.5), a = Math.round((q[5][0] - q[1]) / (q[2] - q[1]) * n), b = Math.round((q[5][1] - q[1]) / (q[2] - q[1]) * n); return k >= a && k < b && j >= q[5][2] && j < q[5][3]; }); frame(i, D[Math.round((q[5][0] - q[1]) / (q[2] - q[1]) * n)], D[Math.round((q[5][1] - q[1]) / (q[2] - q[1]) * n)], q[5][2], q[5][3]); edge(i, q[1] + 0.012, 0.008); edge(i, q[2] - 0.012, 0.008); });

  /* Seitenflossen: fester Fuss auf der Gondel */
  /* Schriften und Warnzeichen, sparsam wie am Original */
  const flank = (d0, d1, z0, z1, s, mat) => { const m = new T.Mesh(surf((u, v) => { const d = lerp(d0, d1, u), z = lerp(z0, z1, v); return V(X(d), topAt(d, z) + 0.006, s * z); }, 14, 8, { out: V(0, 1, 0), uv: (u, v) => [s < 0 ? u : 1 - u, v] }), mat); m.renderOrder = 1; m.raycast = function () {}; P_FUS.g.add(m); };
  const resc = decalMat(256, 160, (g, W, H) => { g.fillStyle = '#b8352c'; g.font = '700 74px "Barlow Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.fillText('RESCUE', W / 2, 66); g.beginPath(); g.moveTo(40, 90); g.lineTo(200, 90); g.lineTo(200, 76); g.lineTo(240, 108); g.lineTo(200, 140); g.lineTo(200, 126); g.lineTo(40, 126); g.fill(); }), nost = textMat('NO STEP', 256, 64), tri = decalMat(128, 128, g => { g.strokeStyle = '#b8352c'; g.lineWidth = 9; g.beginPath(); g.moveTo(14, 18); g.lineTo(114, 18); g.lineTo(64, 110); g.closePath(); g.stroke(); });
  [1, -1].forEach(s => { flank(6.0, 6.35, 0.98, 0.72, s, resc); flank(5.62, 5.78, 0.95, 0.74, s, tri); flank(7.25, 7.41, 1.02, 0.78, s, tri); flank(12.2, 12.6, 1.55, 1.44, s, nost); flank(15.2, 15.6, 1.55, 1.44, s, nost); });
  /* Fenster der Sternnavigation und Luftbetankung auf dem Rücken */

  /* Struktur: Spanten, Längsträger, Holme quer durch die Gondeln */
  const F = (d, r, mat) => { const p = fusRing(d, -0.05); p.forEach(q => { q.z *= 0.94; }); p.push(p[0].clone()); if (d > 5 && d < 8.1) { const a = p.slice(0, NT + 1).filter(q => q.z > 0.47), b = p.slice(0, NT + 1).filter(q => q.z < -0.47); P_STRUC.g.add(new T.Mesh(sweep(b.concat(p.slice(NT + 1), a), r, 5), mat)); } else P_STRUC.g.add(new T.Mesh(sweep(p, r, 5), mat)); };          // über den Cockpits offen
  span(2.2, 15.8, 17).forEach(d => F(d, 0.012, MAT.titan)); span(16.6, 29.6, 14).forEach(d => F(d, 0.02, MAT.titan));
  [1, -1].forEach(s => { [0.5, 0.95].forEach(z => P_STRUC.g.add(new T.Mesh(sweep(span(2.6, 29.5, 40).map(d => V(X(d), topAt(d, Math.min(z, fusC(d)[1] * 0.8)) - 0.06, s * Math.min(z, fusC(d)[1] * 0.8))), 0.014, 5), MAT.titan)));
    span(20.6, 28.6, 9).forEach(d => { const z1 = d < 24.5 ? 5.6 : lerp(6.1, 7.6, (d - 24.5) / 4.1); P_STRUC.g.add(rod(V(X(d), 2.33, s * 0.8), V(X(d), 2.33, s * 3.3), 0.03, MAT.titan, 8)); P_STRUC.g.add(rod(V(X(d), 2.33, s * 5.15), V(X(d), 2.30, s * z1), 0.026, MAT.titan, 8, 0.014)); const pts = []; for (let k = 0; k <= 36; k++) { const a = k / 36 * TAU; pts.push(V(X(d), ENG.y + 0.845 * Math.cos(a), s * ENG.z + 0.845 * Math.sin(a))); } P_STRUC.g.add(new T.Mesh(sweep(pts, 0.028, 6), MAT.titan)); }); });
})();
