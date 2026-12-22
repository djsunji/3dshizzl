/* Piper Arrow, Teil 10: Zelle. Rumpf mit Fenstern und der einen Tür rechts, Motorhaube, Flügel mit Klappen, Querrudern und Radschächten,
   Pendelhöhenleitwerk, Seitenleitwerk, Kabine. Ursprung: Brandschott (x = 0) auf Höhe der Kurbelwellenachse (y = 0), Flugzeugmitte z = 0.
   Vorbild ist die PA-28R-201 Arrow III. Spannweite, Länge, Spur, Radstand, Propellerhöhe und Bauhöhe stehen im Werkstatthandbuch;
   Rumpfkontur, Fenster und Leitwerk sind aus fünf Fotos gemeinsam zurückgerechnet (Kameras und Punkte in einem Ausgleich). */

/* ---------- Flügel: NACA 65-415, V-Stellung 7°, innen konstante Tiefe, aussen zugespitzt ---------- */
const WING = { root: 0.46, brk: 2.70, tip: 5.40, flap: [0.62, 2.68, 0.80], ail: [2.70, 4.95, 0.80], c0: 1.60, c1: 1.02, xLE: -1.0, yLE: -0.55, dih: 7 * D2R };
function wingSec(z) {
  const a = Math.abs(z), t = clamp((a - WING.brk) / (WING.tip - WING.brk), 0, 1.1);
  return { c: WING.c0 - (WING.c0 - WING.c1) * t, x: WING.xLE - 0.33 * t, y: WING.yLE + (a - 0.6) * Math.tan(WING.dih), inc: (2 - 3 * t) * D2R };
}
const T65 = [[0, 0], [0.5, 1.124], [0.75, 1.356], [1.25, 1.702], [2.5, 2.324], [5, 3.245], [7.5, 3.959], [10, 4.555], [15, 5.504], [20, 6.223], [25, 6.764], [30, 7.152], [35, 7.396], [40, 7.498], [45, 7.427], [50, 7.168], [55, 6.72], [60, 6.118], [65, 5.403], [70, 4.6], [75, 3.744], [80, 2.858], [85, 1.977], [90, 1.144], [95, 0.428], [100, 0]];
/* Profil 65-415: Dickenverteilung aus der Tabelle, Skelettlinie a = 1 mit Auftriebsbeiwert 0.4 */
function foil65(x, up) {
  const X = clamp(x, 0, 1), h = tab(T65, X * 100) / 100, m = X <= 0 || X >= 1 ? 0 : -0.4 / (4 * PI) * ((1 - X) * Math.log(1 - X) + X * Math.log(X));
  return m + (up ? h : -h);
}
/* vierstelliges NACA-Profil für Leitwerk und Propeller */
function foilY(f, x, up) {
  const yt = 5 * f.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  const yc = f.m ? (x < f.p ? f.m / (f.p * f.p) * (2 * f.p * x - x * x) : f.m / ((1 - f.p) * (1 - f.p)) * (1 - 2 * f.p + 2 * f.p * x - x * x)) : 0;
  return yc + (up ? yt : -yt);
}
/* Punkt auf dem Flügel: Spannweitenlage z (mit Vorzeichen), Tiefe xc (0 Nase bis 1 Hinterkante), up oben oder unten, k Dickenfaktor */
function wingPt(z, xc, up, k, off) {
  const s = wingSec(z), yc = foil65(xc, up) * (k == null ? 1 : k) + (off || 0) / s.c, ci = Math.cos(s.inc), si = Math.sin(s.inc);
  return V(s.x - s.c * (xc * ci - yc * si), s.y + s.c * (-xc * si + yc * ci), z);
}
/* Ring um den Profilabschnitt [a, b]; bei a > 0 mit runder Nase davor. low: eigene Teilung der Unterseite (für die Radschächte) */
function wingRing(z, a, b, k, low) {
  const r = [], n = 13, cs = (p, q, i) => lerp(p, q, (1 - Math.cos(i / n * PI)) / 2);
  for (let i = 0; i <= n; i++) r.push(wingPt(z, cs(b, a, i), true, k));
  if (a > 0) { const u = wingPt(z, a, true, k), l = wingPt(z, a, false, k), f = wingPt(z, a - 0.02, true, k).sub(u).normalize().multiplyScalar(u.distanceTo(l) * 0.45); for (let i = 0; i < 3; i++) r.push(u.clone().lerp(l, (i + 1) / 4).addScaledVector(f, i === 1 ? 1 : 0.72)); }
  if (low) low.forEach(x => r.push(wingPt(z, x, false, k))); else for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(wingPt(z, cs(a, b, i), false, k));
  return r;
}

/* ---------- Oberfläche von Flügel und Leitwerk: Blechstösse, Nietreihen, Tankdeckel, Wartungsdeckel, Trittfläche, Kennzeichen ---------- */
/* Die Zeichnung liegt abgewickelt auf dem Flügel: quer die Spannweite, hoch die Flügeltiefe. Obere Bildhälfte = Oberseite (Hinterkante am oberen Rand),
   Mitte = Flügelnase, untere Hälfte = Unterseite. So läuft das Bild ohne Sprung um die Nase. Ein zweites Bild (Höhenbild) gibt Nieten, Stössen und den
   Sicken der Ruder und Klappen etwas Relief. Das Kennzeichen ist erfunden; es steht wie vorgeschrieben unter dem linken Flügel und an beiden Rumpfseiten. */
const REG = 'HB-PRY';
const WTX = { span: 5.5, w: 2048, h: 1024 };
function wingUV(p) {
  const s = wingSec(p.z), xc = clamp((s.x - p.x) / s.c, 0, 1), up = p.y > (wingPt(p.z, xc, true).y + wingPt(p.z, xc, false).y) / 2;
  return [Math.abs(p.z) / WTX.span, up ? 0.5 + 0.5 * xc : 0.5 - 0.5 * xc];
}
const INK = { seam: 'rgba(40,52,68,.45)', rivet: 'rgba(52,64,80,.40)', screw: 'rgba(45,55,70,.6)', bead: 'rgba(40,52,68,.13)' }, RELIEF = { seam: '#4c4c4c', rivet: '#b4b4b4', screw: '#a8a8a8', bead: '#c4c4c4' };
/* Punktreihe von (x0, y0) nach (x1, y1) im Abstand step, Punktgrösse d */
function dotRow(g, x0, y0, x1, y1, step, d) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i <= n; i++) g.fillRect(lerp(x0, x1, i / n) - d / 2, lerp(y0, y1, i / n) - d / 2, d, d); }
function drawWing(g, W, H, side, bump) {
  const C = bump ? RELIEF : INK, X = z => z / WTX.span * W, YT = xc => (0.5 - 0.5 * xc) * H, YB = xc => (0.5 + 0.5 * xc) * H;
  const ribs = [0.62, 0.92, 1.40, 1.80, 2.25, 2.70, 3.10, 3.50, 3.90, 4.30, 4.65, 4.95, 5.12], rows = [0.12, 0.21, 0.30, 0.325, 0.43, 0.56, 0.68, 0.775];
  g.fillStyle = bump ? '#808080' : '#e9ecef'; g.fillRect(0, 0, W, H);
  /* jedes Hautfeld eine Spur anders getönt, wie gespanntes Blech im Licht */
  if (!bump) [YT, YB].forEach(Y => { for (let i = 0; i < ribs.length - 1; i++) for (let k = 0; k < rows.length - 1; k += 2) { g.fillStyle = 'rgba(30,45,70,' + (erand() * 0.018).toFixed(3) + ')'; g.fillRect(X(ribs[i]), Math.min(Y(rows[k]), Y(rows[k + 2] || 0.8)), X(ribs[i + 1]) - X(ribs[i]), Math.abs(Y(rows[k + 2] || 0.8) - Y(rows[k]))); } });
  /* Sicken der Klappen und Querruder: Rippen in Flugrichtung, typisch für die PA-28 */
  [[WING.flap[0] + 0.03, WING.flap[1] - 0.03], [WING.ail[0] + 0.03, WING.ail[1] - 0.03]].forEach(q => [YT, YB].forEach(Y => {
    for (let z = q[0]; z <= q[1]; z += 0.088) (bump ? [[7, '#8e8e8e'], [4, '#a6a6a6'], [2, C.bead]] : [[2, C.bead]]).forEach(l => { g.strokeStyle = l[1]; g.lineWidth = l[0]; g.beginPath(); g.moveTo(X(z), Y(0.83)); g.lineTo(X(z), Y(0.975)); g.stroke(); });
  }));
  /* Stösse: Flügelknick, Randbogen, Holm, hinterer Holm */
  g.strokeStyle = C.seam; g.lineWidth = 1.3;
  const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  [WING.brk, 5.12, 1.42].forEach(z => line(X(z), YT(0.8), X(z), YB(0.8))); [YT, YB].forEach(Y => { line(X(0.46), Y(0.312), X(5.12), Y(0.312)); line(X(0.46), Y(0.79), X(5.12), Y(0.79)); });
  /* Nietreihen: Rippen quer, Holme und Stringer längs */
  g.fillStyle = C.rivet;
  ribs.forEach(z => { dotRow(g, X(z) - 3, YT(0.79), X(z) - 3, YB(0.79), 8, 1.6); if (z === WING.brk || z === 5.12) dotRow(g, X(z) + 3, YT(0.79), X(z) + 3, YB(0.79), 8, 1.6); });
  [YT, YB].forEach(Y => rows.forEach(r => dotRow(g, X(0.5), Y(r), X(5.1), Y(r), 9, r === 0.30 || r === 0.325 || r === 0.775 ? 1.7 : 1.3)));
  /* Tank: herausnehmbares Nasenstück, rundum verschraubt; Einfüllstutzen oben mit blauem Ring für AVGAS 100LL */
  const tz = [1.95, 3.55], tx = 0.285;
  if (!bump) { g.fillStyle = 'rgba(30,45,70,.03)'; g.fillRect(X(tz[0]), YT(tx), X(tz[1]) - X(tz[0]), YB(tx) - YT(tx)); }
  g.strokeStyle = C.seam; g.lineWidth = 1.5; g.strokeRect(X(tz[0]), YT(tx), X(tz[1]) - X(tz[0]), YB(tx) - YT(tx));
  g.fillStyle = C.screw; [[tz[0], tz[1], tx - 0.014], [tz[0], tz[1], -(tx - 0.014)]].forEach(q => dotRow(g, X(q[0]) + 6, q[2] > 0 ? YT(q[2]) : YB(-q[2]), X(q[1]) - 6, q[2] > 0 ? YT(q[2]) : YB(-q[2]), 15, 2.6));
  tz.forEach((z, i) => dotRow(g, X(z) + (i ? -6 : 6), YT(tx - 0.02), X(z) + (i ? -6 : 6), YB(tx - 0.02), 15, 2.6));
  const ell = (z, y, r, fill, stroke, lw) => { const c = wingSec(z).c; g.beginPath(); g.ellipse(X(z), y, r / WTX.span * W, r / c * H / 2, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.3; g.stroke(); } };
  if (!bump) { ell(3.25, YT(0.17), 0.068, '#2458b8'); ell(3.25, YT(0.17), 0.046, '#e9ecef', 'rgba(20,30,45,.5)', 1); } else ell(3.25, YT(0.17), 0.046, '#6a6a6a');
  /* Wartungsdeckel unten: rund, sechs Schrauben */
  [[2.25, 0.55], [3.15, 0.55], [4.05, 0.55], [4.72, 0.50], [4.2, 0.18], [1.1, 0.16]].forEach(q => {
    ell(q[0], YB(q[1]), 0.065, bump ? '#8a8a8a' : 'rgba(30,45,70,.035)', C.seam, 1.3); const c = wingSec(q[0]).c; g.fillStyle = C.screw;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; g.fillRect(X(q[0]) + Math.cos(a) * 0.052 / WTX.span * W - 1.2, YB(q[1]) + Math.sin(a) * 0.052 / c * H / 2 - 1.2, 2.4, 2.4); }
  });
  /* Trittfläche auf der rechten Flügelwurzel (die Tür ist rechts) */
  if (side > 0) {
    const x0 = X(0.44), x1 = X(1.0), y0 = YT(0.79), y1 = YT(0.20); g.fillStyle = bump ? '#8a8a8a' : '#191b1e'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < 5200; i++) { const v = bump ? 110 + erand() * 70 : 20 + erand() * 34; g.fillStyle = 'rgb(' + (v | 0) + ',' + (v | 0) + ',' + (v + (bump ? 0 : 3) | 0) + ')'; g.fillRect(x0 + erand() * (x1 - x0), y0 + erand() * (y1 - y0), 1.5, 1.5); }
  }
  if (bump) return;
  /* «NO STEP» auf den Klappen, lesbar von hinten */
  g.save(); g.translate(X(1.45), YT(0.905)); if (side > 0) g.scale(1, -1); else g.rotate(PI); g.font = '700 15px Inter, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c0282a'; g.fillText('NO STEP', 0, 0); g.restore();
  /* Kennzeichen unter dem linken Flügel, 50 cm hoch, Oberkante zur Flügelnase. Jedes Zeichen einzeln, damit die Zuspitzung es nicht staucht. */
  if (side < 0) REG.split('').forEach((ch, i) => { const z = 2.18 + i * 0.44, c = wingSec(z).c; g.save(); g.translate(X(z), YB(0.56)); g.scale(1, WING.c0 / c); g.font = '800 168px Inter, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#14213d'; g.fillText(ch, 0, 8); g.restore(); });
}
const bumpTex = (w, h, draw) => { const t = canvasTex(w, h, draw); t.encoding = T.LinearEncoding; return t; };
/* Lack mit Zeichnung und Relief; ghost = wird mit der Aussenhaut durchsichtig */
function skinMat(map, bump, ghost) { const m = paint(0xffffff); m.map = map; m.bumpMap = bump; m.bumpScale = 0.0035; if (ghost) SKINS.push(m); return m; }
const WBUMP = bumpTex(WTX.w / 2, WTX.h / 2, g => { g.scale(0.5, 0.5); drawWing(g, WTX.w, WTX.h, 1, true); }), WBUMPL = bumpTex(WTX.w / 2, WTX.h / 2, g => { g.scale(0.5, 0.5); drawWing(g, WTX.w, WTX.h, -1, true); });
const WSKIN = {}, WSURF = {};
[1, -1].forEach(s => { const t = canvasTex(WTX.w, WTX.h, (g, W, H) => drawWing(g, W, H, s, false)); t.anisotropy = 8; WSKIN[s] = skinMat(t, s > 0 ? WBUMP : WBUMPL, true); WSURF[s] = skinMat(t, s > 0 ? WBUMP : WBUMPL, false); });

/* ---------- Rumpfquerschnitt ---------- */
/* Stützstellen: x, Kiel, grösste halbe Breite und ihre Höhe (Kimm), halbe Breite und Höhe der Brüstung, halbe Breite und Höhe der Dachkante, First,
   Rundung unten, Rundung oben (2 = Ellipse, grösser = kantiger). Dazwischen wird gerade interpoliert. */
const FUS = [
  [0.95, -0.305, 0.39, -0.08, 0.39, 0.0, 0.34, 0.09, 0.152, 2.25, 2.6], [0.9, -0.38, 0.43, -0.11, 0.43, 0.01, 0.375, 0.095, 0.158, 2.35, 2.6],
  [0.82, -0.465, 0.46, -0.15, 0.46, 0.02, 0.405, 0.105, 0.168, 2.6, 2.7], [0.72, -0.53, 0.478, -0.2, 0.478, 0.03, 0.425, 0.115, 0.178, 2.9, 2.7],
  [0.6, -0.578, 0.49, -0.25, 0.49, 0.035, 0.437, 0.125, 0.192, 3.2, 2.7], [0.45, -0.618, 0.503, -0.3, 0.503, 0.04, 0.45, 0.133, 0.204, 3.6, 2.6],
  [0.25, -0.638, 0.518, -0.33, 0.518, 0.045, 0.462, 0.14, 0.214, 3.8, 2.6], [0.0, -0.65, 0.532, -0.36, 0.534, 0.045, 0.472, 0.145, 0.221, 4, 2.5],
  [-0.05, -0.652, 0.535, -0.36, 0.537, 0.045, 0.474, 0.147, 0.224, 4, 2.5], [-0.15, -0.655, 0.54, -0.36, 0.542, 0.05, 0.43, 0.19, 0.288, 4, 2.3],
  [-0.27, -0.658, 0.545, -0.36, 0.547, 0.055, 0.41, 0.25, 0.362, 4, 2.3], [-0.42, -0.66, 0.549, -0.36, 0.552, 0.055, 0.41, 0.335, 0.44, 4, 2.3],
  [-0.55, -0.66, 0.552, -0.36, 0.556, 0.05, 0.425, 0.40, 0.496, 4, 2.4], [-0.68, -0.66, 0.555, -0.36, 0.56, 0.03, 0.438, 0.45, 0.54, 4, 2.4],
  [-0.8, -0.66, 0.557, -0.36, 0.561, 0.01, 0.443, 0.48, 0.573, 4, 2.4], [-1.0, -0.66, 0.557, -0.36, 0.562, 0.0, 0.446, 0.498, 0.602, 4, 2.4],
  [-1.3, -0.66, 0.557, -0.36, 0.562, 0.0, 0.446, 0.50, 0.613, 4, 2.4], [-1.6, -0.66, 0.556, -0.36, 0.561, -0.005, 0.446, 0.482, 0.602, 4, 2.4],
  [-1.9, -0.66, 0.552, -0.355, 0.557, -0.01, 0.444, 0.452, 0.572, 4, 2.4], [-2.3, -0.658, 0.532, -0.345, 0.537, -0.015, 0.434, 0.392, 0.503, 4, 2.3],
  [-2.6, -0.655, 0.504, -0.34, 0.509, -0.015, 0.415, 0.33, 0.448, 3.9, 2.3], [-2.915, -0.65, 0.468, -0.335, 0.472, -0.015, 0.39, 0.268, 0.399, 3.8, 2.3],
  [-3.2, -0.638, 0.43, -0.33, 0.434, -0.015, 0.352, 0.23, 0.37, 3.6, 2.3], [-3.6, -0.613, 0.372, -0.325, 0.375, -0.02, 0.298, 0.195, 0.325, 3.4, 2.3],
  [-4.0, -0.578, 0.31, -0.315, 0.313, -0.03, 0.243, 0.165, 0.288, 3.2, 2.2], [-4.4, -0.538, 0.246, -0.3, 0.248, -0.045, 0.185, 0.14, 0.265, 3, 2.2],
  [-4.8, -0.498, 0.184, -0.285, 0.185, -0.065, 0.13, 0.11, 0.245, 2.8, 2.2], [-5.15, -0.46, 0.13, -0.27, 0.131, -0.09, 0.085, 0.06, 0.18, 2.6, 2.2],
  [-5.45, -0.428, 0.09, -0.255, 0.09, -0.13, 0.055, -0.03, 0.04, 2.5, 2.2], [-5.56, -0.413, 0.078, -0.245, 0.078, -0.15, 0.05, -0.085, -0.045, 2.5, 2.2],
  [-5.7, -0.385, 0.06, -0.235, 0.06, -0.16, 0.038, -0.095, -0.055, 2.4, 2.2], [-5.8, -0.345, 0.036, -0.21, 0.036, -0.165, 0.022, -0.115, -0.075, 2.3, 2.2],
  [-5.84, -0.285, 0.012, -0.2, 0.012, -0.18, 0.008, -0.145, -0.12, 2.2, 2.2]
];
const FX = [FUS[0][0], FUS[FUS.length - 1][0]];
function fusAt(x) {
  if (x >= FX[0]) return FUS[0].slice(); if (x <= FX[1]) return FUS[FUS.length - 1].slice();
  for (let i = 1; i < FUS.length; i++) if (x >= FUS[i][0]) { const a = FUS[i - 1], b = FUS[i], t = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => lerp(v, b[k], t)); }
}
/* Punkt k (0 = Kiel, 24 = First) des halben Querschnitts als [z, y]. 0 bis 8 Bodenrundung bis zur Kimm, 9 bis 12 Seitenwand bis zur Brüstung,
   13 bis 17 Fensterband bis zur Dachkante, 18 bis 24 Dachrundung. In der Kabine liegen Punkt 9 auf der Türunterkante und Punkt 16 auf der Türoberkante. */
const KW1 = [0.113, 0.4, 0.7, 1], KW2 = [0.29, 0.585, 0.83, 0.951];
function fusPt(f, k) {
  const yb = f[1], wm = f[2], ym = f[3], wb = f[4], yB = f[5], wr = f[6], yr = f[7], yt = f[8];
  if (k <= 8) { const a = k / 8 * PI / 2; return [wm * Math.pow(Math.sin(a), 2 / f[9]), ym - (ym - yb) * Math.pow(Math.cos(a), 2 / f[9])]; }
  if (k <= 12) { const t = KW1[k - 9]; return [lerp(wm, wb, t), lerp(ym, yB, t)]; }
  if (k <= 17) { const t = k === 17 ? 1 : KW2[k - 13]; return [lerp(wb, wr, t), lerp(yB, yr, t)]; }
  const b = (k - 17) / 7 * PI / 2; return [wr * Math.pow(Math.cos(b), 2 / f[10]), yr + (yt - yr) * Math.pow(Math.sin(b), 2 / f[10])];
}
/* Ring aus 48 Punkten an der Stelle x, rechte Seite vom Kiel zum First, dann links zurück; scale verkleinert ihn um seine Mitte */
function fusRing(x, scale) {
  const f = fusAt(x), r = [], s = scale || 1, yc = (f[1] + f[8]) / 2;
  for (let j = 0; j < 48; j++) { const p = fusPt(f, j <= 24 ? j : 48 - j); r.push(V(x, yc + (p[1] - yc) * s, (j <= 24 ? 1 : -1) * p[0] * s)); }
  return r;
}
const fusTop = x => fusAt(x)[8], fusBot = x => fusAt(x)[1];
/* halbe Breite des Rumpfs an der Stelle x in der Höhe y */
function fusHalf(x, y) { const f = fusAt(x); let a = fusPt(f, 0); for (let k = 1; k <= 24; k++) { const b = fusPt(f, k); if (y <= b[1]) return b[1] > a[1] ? lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) : b[0]; a = b; } return 0; }
/* Höhe der Rumpfunterseite an der Stelle x im Abstand z von der Mitte */
function fusUnder(x, z) { const f = fusAt(x), a = Math.min(Math.abs(z) / f[2], 1); return f[3] - (f[3] - f[1]) * Math.pow(1 - Math.pow(a, f[9]), 1 / f[9]); }
/* Punkt innen an der Rumpfwand: Seite s, Abstand d von der Haut */
const wall = (x, y, s, d) => V(x, y, s * (fusHalf(x, y) - (d == null ? 0.014 : d)));
const cellK = j => j < 24 ? j : 47 - j;      // Feld der halben Seite zu Feld j des Rings
const DOOR = [-1.70, -0.72, -0.80];         // Tür, nur rechts: Hinterkante, Vorderkante unter der Brüstung, Vorderkante darüber

/* ---------- Lackierung und Fenster: eine Zeichnung von der Seite, die auf Rumpf, Tür und Haube gelegt wird ---------- */
const TX = { x0: -6.0, x1: 1.0, y0: -0.8, y1: 0.8, w: 2048, h: 468 };
const skinUV = p => [(p.x - TX.x0) / (TX.x1 - TX.x0), (p.y - TX.y0) / (TX.y1 - TX.y0)];
/* Fensterflächen von der Seite gesehen, [Punkte, Eckradius]. Die Frontscheibe reicht über den First: dort ist alles oberhalb der Unterkante Glas. */
const GLASS = [
  [[[0.0, 0.214], [-0.10, 0.205], [-0.28, 0.168], [-0.48, 0.13], [-0.635, 0.105], [-0.80, 0.462], [-0.66, 0.50], [-0.60, 0.76], [0.0, 0.76]], 0.03],
  [[[-0.838, 0.10], [-0.975, 0.445], [-1.05, 0.455], [-1.63, 0.415], [-1.617, 0.055]], 0.05],
  [[[-1.772, 0.042], [-1.795, 0.39], [-2.312, 0.335], [-2.304, 0.014]], 0.05],
  [[[-2.495, 0.02], [-2.495, 0.265], [-2.56, 0.262], [-2.925, 0.135], [-2.905, 0.02]], 0.035]
];
const LIV = { blue: '#1d5fd1', sky: '#3ea2ff', white: '#e9ecef' };
function liveryTex(side) {
  const c = document.createElement('canvas'); c.width = TX.w; c.height = TX.h;
  const g = c.getContext('2d'), k = TX.w / (TX.x1 - TX.x0), ky = TX.h / (TX.y1 - TX.y0), Q = p => [(p[0] - TX.x0) * k, (TX.y1 - p[1]) * ky];
  const poly = (pts, r) => {                                  // geschlossener Linienzug mit runden Ecken
    const P = pts.map(Q), n = P.length, rad = r * k; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), ld = Math.hypot(d[0] - b[0], d[1] - b[1]), rr = Math.min(rad, la * 0.45, ld * 0.45);
      const p1 = [b[0] + (a[0] - b[0]) / la * rr, b[1] + (a[1] - b[1]) / la * rr], p2 = [b[0] + (d[0] - b[0]) / ld * rr, b[1] + (d[1] - b[1]) / ld * rr];
      if (i) g.lineTo(p1[0], p1[1]); else g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(b[0], b[1], p2[0], p2[1]);
    }
    g.closePath();
  };
  const band = (pts, dy) => { const P = pts.map(p => Q([p[0], p[1] - dy])); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); };
  g.fillStyle = LIV.white; g.fillRect(0, 0, TX.w, TX.h);
  /* wie bei vielen Arrows: oben weiss, unten blau, Trennlinie vom Bug unter den Fenstern durch, am Heck leicht nach oben; darüber zwei schmale Streifen */
  const L = [[1.0, -0.075], [0.5, -0.065], [-0.5, -0.05], [-2.2, -0.045], [-3.6, -0.02], [-4.8, 0.06], [-6.0, 0.17]];
  g.fillStyle = LIV.blue; g.beginPath(); band(L, 0); g.lineTo(0, TX.h); g.lineTo(TX.w, TX.h); g.closePath(); g.fill();
  g.strokeStyle = LIV.sky; g.lineWidth = 0.017 * k; g.beginPath(); band(L, -0.024); g.stroke();
  g.strokeStyle = LIV.blue; g.lineWidth = 0.007 * k; g.beginPath(); band(L, -0.046); g.stroke();
  /* Fugen: Tür (nur rechts), Trennfuge und Hinterkante der Haube, Gepäcktür (rechts hinter dem dritten Fenster), Nietreihen der Spanten */
  const ln = (a, b) => { const p = Q(a), q = Q(b); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  g.strokeStyle = 'rgba(30,42,58,.16)'; g.lineWidth = 1; [-2.42, -3.1, -3.6, -4.1, -4.6, -5.1].forEach(x => ln([x, -0.66], [x, 0.4]));
  g.strokeStyle = 'rgba(40,52,68,.6)'; g.lineWidth = 1.7; g.lineJoin = 'round';
  if (side > 0) {
    poly([[DOOR[1], -0.32], [DOOR[1], 0.03], [-0.86, 0.478], [DOOR[0], 0.468], [DOOR[0], -0.32]], 0.05); g.stroke();
    poly([[-2.46, -0.03], [-2.98, -0.03], [-2.98, -0.48], [-2.46, -0.48]], 0.04); g.stroke();
    g.fillStyle = '#7d868f'; const h = Q([-1.60, -0.03]); g.fillRect(h[0] - 14, h[1] - 3, 30, 6);
  }
  ln([0.93, -0.03], [0.0, -0.02]); ln([0.0, -0.66], [0.0, 0.3]);
  /* Nietreihen: doppelt an den Spanten, einfach an den Stringern; Schnellverschlüsse der Motorhaube */
  const dots = (a, b, step, d) => { const p = Q(a), q = Q(b); dotRow(g, p[0], p[1], q[0], q[1], step, d); };
  g.fillStyle = 'rgba(14,24,44,.34)';
  [-2.42, -3.1, -3.6, -4.1, -4.6, -5.1].forEach(x => { dots([x + 0.012, -0.64], [x + 0.012, 0.38], 8, 1.5); dots([x - 0.012, -0.64], [x - 0.012, 0.38], 8, 1.5); });
  dots([-0.05, -0.36], [-5.3, -0.30], 9, 1.4); dots([-3.0, -0.13], [-5.5, -0.16], 9, 1.4); dots([-3.0, 0.12], [-4.9, 0.10], 9, 1.4); dots([-1.75, 0.50], [-3.9, 0.27], 9, 1.4); dots([-0.05, -0.56], [-4.9, -0.44], 9, 1.4);
  [[0.86, -0.031], [0.72, -0.029], [0.58, -0.028], [0.44, -0.026], [0.30, -0.024], [0.16, -0.022], [0.035, -0.021], [0.035, -0.18], [0.035, -0.34], [0.035, -0.50], [0.035, 0.12], [0.035, 0.22]].forEach(q => {
    const c = Q([q[0], q[1] + (q[0] > 0.04 ? 0.018 : 0)]); g.beginPath(); g.arc(c[0], c[1], 3.2, 0, TAU); g.fillStyle = '#c9ced4'; g.fill(); g.strokeStyle = 'rgba(30,40,55,.7)'; g.lineWidth = 0.9; g.stroke(); g.beginPath(); g.moveTo(c[0] - 2, c[1] - 1); g.lineTo(c[0] + 2, c[1] + 1); g.stroke();
  });
  /* Kennzeichen an beiden Rumpfseiten, 30 cm hoch, und der Typenschriftzug an der Haube. Links spiegelverkehrt gezeichnet, weil das Bild dort gespiegelt aufliegt. */
  const text = (str, x, y, font, col) => { const c = Q([x, y]); g.save(); g.translate(c[0], c[1]); if (side < 0) g.scale(-1, 1); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
  text(REG, -3.98, -0.255, '800 112px Inter, "Segoe UI", system-ui, sans-serif', '#f4f6f8');
  text('Arrow III', 0.44, 0.052, 'italic 700 27px Georgia, "Times New Roman", serif', LIV.blue);
  /* Fenster ausstanzen, danach die Dichtung als dunkler Rand */
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; GLASS.forEach(q => { poly(q[0], q[1]); g.fill(); });
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#20262d'; g.lineWidth = 2.4; GLASS.forEach(q => { poly(q[0], q[1]); g.stroke(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
  /* Fenstermaske für das Antippen: einmal auslesen, ein Wert je 4 × 4 Bildpunkte */
  const d = g.getImageData(0, 0, TX.w, TX.h).data, mw = TX.w >> 2, mh = TX.h >> 2; t.hole = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) t.hole[y * mw + x] = d[((y * 4 + 2) * TX.w + x * 4 + 2) * 4 + 3];
  return t;
}
/* Ist die Stelle uv der Zeichnung ein Fenster? Für das Antippen durch die Scheiben. */
function skinHole(tex, uv) { const w = TX.w >> 2, h = TX.h >> 2; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] < 128; }
const SKIN = [1, -1].map(s => { const m = paint(0xffffff); m.map = liveryTex(s); m.alphaTest = 0.04; return m; });          // rechte und linke Seite
const CSKIN = SKIN.map(m => m.clone());                                                                                // Motorhaube: eigene Kopien für «See-through»
SKINS.push(SKIN[0], SKIN[1]); COWLS.push(CSKIN[0], CSKIN[1]);
const sideMat = (i, j) => j < 24 ? 0 : 1;
const NWELL = { x1: 0.76, x0: -0.09, z: 0.105, y: -0.30 };          // Bugradschacht: von vorn bis knapp hinter das Brandschott

/* ---------- Rumpf, Tür, Motorhaube ---------- */
const P_FUS = part('fuselage', 'airframe');
(function () {
  const xs = [0, -0.05, -0.1, -0.15, -0.21, -0.27, -0.34, -0.42, -0.48, -0.55, -0.6, -0.68, DOOR[1], DOOR[2], -0.9, -1.0, -1.15, -1.3, -1.45, -1.6, DOOR[0], -1.8, -1.9, -2.1, -2.3, -2.42, -2.6, -2.75, -2.915, -3.0,
    -3.2, -3.4, -3.6, -4.0, -4.4, -4.8, -5.15, -5.3, -5.45, -5.56, -5.7, -5.8, -5.84];
  const rings = xs.map(x => fusRing(x));
  const inDoor = (xm, j) => { const q = cellK(j); return j < 24 && xm < DOOR[1] && xm > DOOR[0] && q >= 9 && q <= 15 && (q <= 11 || xm < DOOR[2]); };
  const g = loft(rings, { mats: (i, j) => inDoor((xs[i] + xs[i + 1]) / 2, j) ? -1 : sideMat(i, j), capB: 0, uvf: skinUV });
  const m = mesh(g, SKIN); m.userData.keep = true; P_FUS.g.add(m);
  /* Scheiben: dieselbe Fläche, eine Spur kleiner, nur dort, wo Fenster sein können */
  const inner = r => { const c = V(0, 0, 0); r.forEach(p => c.add(p)); c.multiplyScalar(1 / r.length); return r.map(p => p.clone().lerp(c, 0.012)); };
  const gi = xs.map((x, i) => i).filter(i => xs[i] <= 0 && xs[i] >= -3.0), gr = gi.map(i => inner(rings[i]));
  const gm = (i, j) => { const q = cellK(j), xm = (xs[gi[i]] + xs[gi[i + 1]]) / 2; return q < 11 || (xm < -0.81 && q >= 17) || inDoor(xm, j) ? -1 : 0; };
  const gl = mesh(loft(gr, { mats: gm }), [MAT.glass]); gl.userData.keep = true; P_FUS.g.add(gl);
  /* Mittelsteg der geteilten Frontscheibe */
  P_FUS.g.add(mesh(sweep([0, -0.1, -0.21, -0.34, -0.48, -0.6].map(x => V(x, fusTop(x) - 0.004, 0)), 0.011, 6), MAT.white));
  /* Tür: dieselben Felder als eigener Körper mit Scharnier an der Vorderkante. Die Arrow hat nur rechts eine Kabinentür. */
  const dx = xs.filter(x => x <= DOOR[1] && x >= DOOR[0]), p = part('doors', 'airframe');
  const rr = dx.map(x => { const f = fusAt(x), r = []; for (let k = 9; k <= 16; k++) { const q = fusPt(f, k); r.push(V(x, q[1], q[0])); } return r; });
  const f0 = fusAt(DOOR[1]), a = fusPt(f0, 9), b = fusPt(f0, 12), h = hinge(V(DOOR[1], a[1], a[0]), V(DOOR[1], b[1], b[0]), V(1, 0, 0));
  const upper = i => (dx[i] + dx[i + 1]) / 2 < DOOR[2];
  const dm = mesh(h.add(loft(rr, { open: true, mats: (i, j) => j >= 3 && !upper(i) ? -1 : 0, uvf: skinUV })), [SKIN[0]]); dm.userData.keep = true; h.pivot.add(dm);
  const c = V(-1.2, 0.05, 0), dgl = mesh(h.add(loft(rr.map(r => r.map(q => q.clone().lerp(c, 0.012))), { open: true, mats: (i, j) => j >= 2 && (j >= 3 ? upper(i) : false) ? 0 : -1 })), [MAT.glass]); dgl.userData.keep = true; h.pivot.add(dgl);
  p.g.add(h.g); p.hinge = h;
  /* Trittstufe hinter dem rechten Flügel und Trittfläche auf der Flügelwurzel */
  P_FUS.g.add(rod(V(-2.92, -0.60, 0.40), V(-2.98, -0.80, 0.50), 0.011, MAT.steel, 8), box(0.12, 0.012, 0.09, MAT.black, -2.98, -0.80, 0.51));
  /* Brandschott mit Ausschnitt für den Bugradschacht, Kabinenboden, Gepäckraum mit Rückwand */
  const fw = part('firewall', 'airframe'), fr = fusRing(0, 0.985), sh = new T.Shape(fr.map(q => new T.Vector2(q.z, q.y))), cut = new T.Path();
  cut.moveTo(-NWELL.z, fusBot(0) + 0.02); cut.lineTo(NWELL.z, fusBot(0) + 0.02); cut.lineTo(NWELL.z, NWELL.y); cut.lineTo(-NWELL.z, NWELL.y); sh.holes.push(cut);
  const fg = new T.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false, curveSegments: 1 }); fg.rotateY(-PI / 2); fg.translate(0.004, 0, 0);
  /* rotateY(-90°) legt die Form in die Ebene quer zum Flugzeug: Breite nach +z, Höhe nach +y */
  const fwm = M(0xb9bec4, { roughness: 0.3, metalness: 0.95, side: T.DoubleSide }); fw.g.add(mesh(fg, fwm));
  /* Kasten hinter dem Brandschott, in den das eingefahrene Bugrad ragt */
  const wx = NWELL.x0, wy = NWELL.y; fw.g.add(box(0.006, wy - fusBot(0), NWELL.z * 2, fwm, wx, (wy + fusBot(0)) / 2, 0), box(-wx, 0.006, NWELL.z * 2, fwm, wx / 2, wy, 0));
  [1, -1].forEach(s => fw.g.add(box(-wx, wy - fusBot(0), 0.006, fwm, wx / 2, (wy + fusBot(0)) / 2, s * NWELL.z)));
  const fl = part('floor', 'cabin');
  fl.g.add(box(2.33, 0.02, 1.0, MAT.floor, -1.265, -0.44, 0), box(0.02, 0.10, 0.94, MAT.floor, -2.43, -0.39, 0), box(0.62, 0.02, 0.86, MAT.floor, -2.74, -0.34, 0), box(0.02, 0.56, 0.62, MAT.floor, -3.05, -0.06, 0));
})();
/* Hauptholm: der Flügel ist zweiteilig, die beiden Holme stecken in einem Kasten unter dem Kabinenboden */
const COWLIN = { z: 0.235, y: 0.0 };          // Mitte der Kühllufteinlässe in der Stirnfläche
const NOSELT = V(0.945, -0.205, 0);            // Landescheinwerfer im Bug unter dem Spinner
const P_COWL = part('cowl', 'airframe');
(function () {
  const x0 = FX[0], lip = [fusRing(x0, 0.9), fusRing(x0 - 0.007, 0.965)], xs = [0.92, 0.88, 0.82, 0.76, 0.68, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.0];
  /* Unterseite offen über dem Bugradschacht: Felder 0 und 47 beidseits der Mitte sind schmal genug, die Klappen (12-fahrwerk.js) schliessen die Öffnung */
  const rings = lip.concat(xs.map(x => { const r = fusRing(x), z = NWELL.z, y = fusUnder(x, z); r[1].set(x, y, z); r[47].set(x, y, -z); return r; }));
  const m = mesh(loft(rings, { mats: (i, j) => (j === 0 || j === 47) && i >= 5 ? -1 : sideMat(i, j), uvf: skinUV }), CSKIN); m.userData.keep = true; P_COWL.g.add(m);
  /* Stirnfläche mit den zwei Kühllufteinlässen neben dem Spinner, der Ansaugöffnung unten links und dem Landescheinwerfer */
  const sh = new T.Shape(lip[0].map(q => new T.Vector2(q.z, q.y)));
  const hole = (cz, cy, w, h, r) => {
    const q = new T.Path(), x0 = cz - w / 2, x1 = cz + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    q.moveTo(x0 + r, y0); q.lineTo(x1 - r, y0); q.quadraticCurveTo(x1, y0, x1, y0 + r); q.lineTo(x1, y1 - r); q.quadraticCurveTo(x1, y1, x1 - r, y1); q.lineTo(x0 + r, y1); q.quadraticCurveTo(x0, y1, x0, y1 - r); q.lineTo(x0, y0 + r); q.quadraticCurveTo(x0, y0, x0 + r, y0);
    sh.holes.push(q);
  };
  hole(COWLIN.z, COWLIN.y, 0.21, 0.15, 0.06); hole(-COWLIN.z, COWLIN.y, 0.21, 0.15, 0.06); hole(-0.2, -0.185, 0.14, 0.075, 0.03); hole(0, 0, 0.17, 0.17, 0.084); hole(0, NOSELT.y, 0.13, 0.13, 0.064);
  const fg = new T.ShapeGeometry(sh, 6); fg.rotateY(-PI / 2); fg.translate(x0, 0, 0);
  const top = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < top.count; i++) { const q = skinUV({ x: x0 - 0.02, y: top.getY(i) }); uv.setXY(i, q[0], q[1]); }
  P_COWL.g.add(mesh(fg, CSKIN[0]));
  P_COWL.g.add(rod(V(x0 - 0.05, NOSELT.y, 0), V(x0 - 0.045, NOSELT.y, 0), 0.066, MAT.dark, 20));
})();

/* ---------- Tragflügel ---------- */
const P_WINGS = part('wings', 'airframe'), P_FLAPS = part('flaps', 'ctl'), P_AILS = part('ailerons', 'ctl'), P_SPAR = part('wing-spar', 'airframe'), P_WELL = part('wheel-wells', 'gear');
P_FLAPS.hinges = {}; P_AILS.hinges = {};
/* Radschacht in der Flügelunterseite: rechteckige Grube für das Rad und Schlitz für das Federbein. Tiefen xc0..xc1, Spannweiten in Metern. */
const WELL = { w: [0.335, 0.62], l: [0.41, 0.545], z: [0.92, 1.40, 1.80] };
const LOW = [0, 0.004, 0.02, 0.05, 0.1, 0.18, 0.26, WELL.w[0], WELL.l[0], WELL.l[1], WELL.w[1], 0.7, WING.flap[2]];          // Teilung der Unterseite, passend zu den Kanten der Schächte
[1, -1].forEach(s => {
  const W = P_WINGS.g, cut = WING.flap[2], nU = 14;
  /* Innenflügel in einem Stück mit Öffnungen unten */
  const zs = [WING.root, 0.62, WELL.z[0], WELL.z[1], WELL.z[2], 2.2, WING.brk], rr = zs.map(z => wingRing(s * z, 0, cut, 1, LOW.slice(1)));
  const holeAt = (i, j) => { const q = j - (nU - 1); if (q < 0 || q >= LOW.length - 1) return false; const x = (LOW[q] + LOW[q + 1]) / 2; return (i === 2 && x > WELL.w[0] && x < WELL.w[1]) || (i === 3 && x > WELL.l[0] && x < WELL.l[1]); };
  const im = mesh(loft(rr, { mats: (i, j) => holeAt(i, j) ? -1 : 0, capA: 0, capB: 0, uvf: wingUV }), [WSKIN[s]]); im.userData.keep = true; W.add(im);
  /* Wände und Decke der Schächte */
  const dk = MAT.well || (MAT.well = M(0x2b323a, { roughness: 0.8, side: T.DoubleSide })), up = (z, x) => wingPt(s * z, x, true, 1).add(V(0, -0.012, 0)), lo = (z, x) => wingPt(s * z, x, false, 1);
  const outline = [[0, 'w', 0], [1, 'w', 0], [1, 'l', 0], [2, 'l', 0], [2, 'l', 1], [1, 'l', 1], [1, 'w', 1], [0, 'w', 1]].map(q => [WELL.z[q[0]], WELL[q[1]][q[2]]]), pos = [], idx = [];
  outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length], k = pos.length / 3; [lo(a[0], a[1]), lo(b[0], b[1]), up(b[0], b[1]), up(a[0], a[1])].forEach(p => pos.push(p.x, p.y, p.z)); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  [[0, 1, 'w'], [1, 2, 'l']].forEach(q => { const xs = WELL[q[2]], k = pos.length / 3; [up(WELL.z[q[0]], xs[0]), up(WELL.z[q[1]], xs[0]), up(WELL.z[q[1]], xs[1]), up(WELL.z[q[0]], xs[1])].forEach(p => pos.push(p.x, p.y, p.z)); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wg.setIndex(idx); wg.computeVertexNormals(); P_WELL.g.add(mesh(wg, dk));
  /* Aussenflügel, Endstück hinter dem Querruder, Randbogen in Blau: flache Unterseite, nach oben gerundet, Hinterkante aussen */
  W.add(mesh(loft([WING.brk, 3.4, 4.2, WING.ail[1]].map(z => wingRing(s * z, 0, cut)), { capA: true, capB: true, uvf: wingUV }), WSKIN[s]));
  W.add(mesh(loft([WING.ail[1], 5.12].map(z => wingRing(s * z, 0, 1)), { capA: true, capB: true, uvf: wingUV }), WSKIN[s]));
  const tipR = [[5.12, 1, 0, 0], [5.22, 0.97, 0.01, 0.004], [5.31, 0.84, 0.04, 0.012], [5.37, 0.6, 0.10, 0.022], [5.40, 0.16, 0.2, 0.035]].map(q => { const r = wingRing(s * q[0], 0, 1, q[1]), m = wingPt(q[0], 0.62, true, 0); r.forEach(p => { p.x = m.x + (p.x - m.x) * (1 - q[2]); p.y += q[3]; }); return r; });
  W.add(mesh(loft(tipR, { capA: true, capB: true }), MAT.blue));
  /* Vorgezogene Nase an der Flügelwurzel */
  const glove = z => { const t = clamp((1.42 - z) / 0.86, 0, 1), e = 0.42 * Math.pow(t, 1.25), a = wingPt(s * z, 0.30, true), b = wingPt(s * z, 0.30, false), n = wingPt(s * z, 0, true).add(V(e, 0.045 * t, 0)), r = []; const bz = (p, q, u) => { const c1 = V(lerp(p.x, q.x, 0.62), p.y + (p.y - q.y) * 0.06, p.z), v = 1 - u; return V(v * v * p.x + 2 * u * v * c1.x + u * u * q.x, v * v * p.y + 2 * u * v * c1.y + u * u * q.y, p.z); }; for (let i = 0; i <= 8; i++) r.push(bz(a, n, i / 8)); for (let i = 7; i >= 0; i--) r.push(bz(b, n, i / 8)); return r; };
  W.add(mesh(loft([WING.root, 0.62, 0.8, 1.0, 1.2, 1.4].map(glove), { capA: true, capB: true }), MAT.white));
  /* Hauptholm bei 31 % der Tiefe, vor dem Radschacht */
  const H = z => wingPt(s * z, 0.31, true).add(V(0, -0.016, 0)), U = z => wingPt(s * z, 0.31, false).add(V(0, 0.016, 0));
  /* Klappe und Querruder, Achse immer nach +Z: positive Drehung = Hinterkante nach unten */
  const mov = (p, z0, z1, cut, col) => {
    const zi = s * z0, zo = s * z1, A = wingPt(s > 0 ? zi : zo, cut, true, 0), B = wingPt(s > 0 ? zo : zi, cut, true, 0); A.y -= p === P_FLAPS ? 0.05 : 0; B.y -= p === P_FLAPS ? 0.05 : 0;          // Klappenachse unter dem Flügel: die Klappe wandert beim Ausfahren etwas nach hinten
    const h = hinge(A, B, V(1, 0, 0)); h.pivot.add(mesh(h.add(loft([wingRing(zi, cut, 1), wingRing(zo, cut, 1)], { capA: true, capB: true, uvf: wingUV })), col)); p.g.add(h.g); p.hinges[s] = h;
  };
  mov(P_FLAPS, WING.flap[0] + 0.01, WING.flap[1] - 0.01, WING.flap[2], WSURF[s]);
  mov(P_AILS, WING.ail[0] + 0.01, WING.ail[1] - 0.01, WING.ail[2], WSURF[s]);
  /* Klappenlager: drei Arme unter der Hinterkante tragen die Drehachse der Klappe */
  [0.80, 1.65, 2.52].forEach(z => { const a = wingPt(s * z, 0.66, false), b = wingPt(s * z, 0.795, false), c = wingPt(s * z, WING.flap[2], true, 0).add(V(-0.014, -0.052, 0)); W.add(mesh(loft([-0.007, 0.007].map(d => [a, b, c].map(q => q.clone().add(V(0, 0, d)))), { capA: true, capB: true, solid: true }), MAT.white)); });
  /* Entlader (static wicks) an der Hinterkante der Querruder, Verankerungsring unter dem Flügel */
  [3.35, 4.6].forEach(z => { const q = wingPt(s * z, 0.99, true, 0); P_AILS.hinges[s].add(rod(q, q.clone().add(V(-0.12, -0.006, 0)), 0.003, MAT.black, 5, 0.0015)); });
  const td = wingPt(s * 3.6, 0.42, false).add(V(0, -0.016, 0)); W.add(mesh(new T.TorusGeometry(0.018, 0.004, 6, 14), MAT.steel, td.x, td.y, td.z));
  [0.62, 1.88, 3.4, 4.9].forEach((z, i, a) => { if (!i) return; const z0 = a[i - 1]; P_SPAR.g.add(rod(H(z0), H(z), 0.011, MAT.alu, 6), rod(U(z0), U(z), 0.011, MAT.alu, 6)); const g = new T.BufferGeometry(), q = [H(z0), H(z), U(z), U(z0)]; g.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(p => [p.x, p.y, p.z]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); P_SPAR.g.add(mesh(g, MAT.sparweb || (MAT.sparweb = M(0x9fb0a0, { roughness: 0.5, metalness: 0.6, side: T.DoubleSide })))); });
  P_SPAR.g.add(rod(H(0.62), V(H(0.62).x, -0.475, 0), 0.013, MAT.alu, 6), rod(U(0.62), V(U(0.62).x, -0.60, 0), 0.013, MAT.alu, 6));
});
P_SPAR.g.add(box(0.07, 0.115, 1.04, M(0x9fb0a0, { roughness: 0.5, metalness: 0.6 }), -1.50, -0.525, 0));          // Kasten für den Holmdurchgang

/* ---------- Leitwerk ---------- */
const S10 = { m: 0, p: 0, t: 0.10 }, S09 = { m: 0, p: 0, t: 0.09 };
/* Pendelhöhenleitwerk (stabilator): die ganze Fläche dreht um eine Achse bei etwa einem Viertel der Tiefe. Über die ganze Hinterkante läuft die Gegenausgleichsklappe. */
const HT = { z1: 1.94, zt: 1.82, le: -5.29, c: 0.76, y: -0.185, xh: -5.49, cut: 0.80 };
function htPt(z, xc, up, k) { return V(HT.le - HT.c * xc, HT.y + HT.c * foilY(S10, xc, up) * (k == null ? 1 : k), z); }
function htRing(z, a, b, k) {
  const r = [], n = 9;
  for (let i = 0; i <= n; i++) r.push(htPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true, k));
  if (a > 0) { const u = htPt(z, a, true, k), l = htPt(z, a, false, k), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(htPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false, k));
  return r;
}
/* Zeichnung des Höhenleitwerks: quer die halbe Spannweite, hoch die Tiefe; oben und unten gleich */
const htUV = p => [Math.abs(p.z) / 2, clamp((HT.le - p.x) / HT.c, 0, 1)];
function drawStab(g, W, H, bump) {
  const C = bump ? RELIEF : INK, X = z => z / 2 * W, Y = xc => (1 - xc) * H;
  g.fillStyle = bump ? '#808080' : '#e9ecef'; g.fillRect(0, 0, W, H);
  g.strokeStyle = C.seam; g.lineWidth = 1.2; [[0.265, 0.02, HT.zt], [0.79, 0.02, 1.70]].forEach(q => { g.beginPath(); g.moveTo(X(q[1]), Y(q[0])); g.lineTo(X(q[2]), Y(q[0])); g.stroke(); });
  g.beginPath(); g.moveTo(X(HT.zt) - 1, 0); g.lineTo(X(HT.zt) - 1, H); g.stroke();
  g.fillStyle = C.rivet; [0.14, 0.42, 0.70, 0.98, 1.26, 1.54, 1.70, 1.80].forEach(z => dotRow(g, X(z), Y(0.02), X(z), Y(z > 1.7 ? 0.98 : 0.78), 8, 1.6));
  [0.10, 0.25, 0.28, 0.52, 0.76].forEach(r => dotRow(g, X(0.05), Y(r), X(1.8), Y(r), 9, r === 0.25 || r === 0.28 ? 1.7 : 1.3)); dotRow(g, X(0.05), Y(0.84), X(1.68), Y(0.84), 9, 1.4);
}
const HSKIN = skinMat(canvasTex(1024, 512, (g, W, H) => drawStab(g, W, H, false)), bumpTex(512, 256, g => { g.scale(0.5, 0.5); drawStab(g, 1024, 512, true); }), false);
const P_STAB = part('stabilator', 'ctl'), P_TAB = part('anti-servo-tab', 'ctl');
(function () {
  const hE = hinge(V(HT.xh, HT.y, -HT.z1), V(HT.xh, HT.y, HT.z1), V(1, 0, 0)); P_STAB.g.add(hE.g); P_STAB.hinge = hE;
  const add = (g, m) => hE.pivot.add(mesh(hE.add(g), m)), L = (z0, z1, a, b) => loft([htRing(z0, a, b), htRing(z1, a, b)], { capA: true, capB: true, uvf: htUV });
  [1, -1].forEach(s => {
    add(L(s * 0.02, s * 1.70, 0, HT.cut), HSKIN); add(L(s * 1.70, s * HT.zt, 0, 1), HSKIN);
    add(loft([[HT.zt, 1, 0], [1.89, 0.88, 0.05], [1.92, 0.55, 0.14], [HT.z1, 0.12, 0.28]].map(q => { const r = htRing(s * q[0], 0, 1, q[1]), m = HT.le - HT.c * 0.6; r.forEach(p => { p.x = m + (p.x - m) * (1 - q[2]); }); return r; }), { capA: true, capB: true }), MAT.surfBlue);
  });
  add(rod(V(HT.xh, HT.y, -0.25), V(HT.xh, HT.y, 0.25), 0.02, MAT.steel, 12).geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(_Y, V(0, 0, 1))).translate(HT.xh, HT.y, 0), MAT.steel);
  const tA = V(HT.le - HT.c * HT.cut, HT.y, -1.69).applyMatrix4(hE.inv), tB = V(HT.le - HT.c * HT.cut, HT.y, 1.69).applyMatrix4(hE.inv), hT = hinge(tA, tB, V(1, 0, 0));
  const tg = loft([-1.69, 1.69].map(z => htRing(z, HT.cut, 1)), { capA: true, capB: true, uvf: htUV }); tg.applyMatrix4(hE.inv); hT.pivot.add(mesh(hT.add(tg), HSKIN)); P_TAB.hinge = hT;
  [1, -1].forEach(s => { const a = htPt(s * 1.76, 0.99, true, 0); hE.add(rod(a, a.clone().add(V(-0.12, 0, 0)), 0.003, MAT.black, 5, 0.0015)); const b = htPt(s * 0.95, 0.99, true, 0), m = rod(b, b.clone().add(V(-0.12, 0, 0)), 0.003, MAT.black, 5, 0.0015); m.applyMatrix4(hE.inv); hT.add(m); });          // Entlader
  P_TAB.g.add(hT.g); hE.pivot.add(P_TAB.g);
})();
/* Seitenleitwerk: Nase rund 41° gepfeilt, mit Rückenflosse; y0 liegt im Rumpfende, y1 ist die Oberkante */
const VT = { y0: -0.02, y1: 1.19 };
function vtSec(y) { const le = -5.11 - (y - 0.53) * 0.885; return { le: le, c: le - (-5.835 - 0.312 * (y + 0.04)) }; }
const vtHinge = y => -5.50 - 0.322 * (y + 0.04), vtCut = y => (vtSec(y).le - vtHinge(y)) / vtSec(y).c;
function vtPt(y, xc, side) { const s = vtSec(y); return V(s.le - s.c * xc, y, Math.min(s.c, 0.95) * foilY(S09, xc, side > 0)); }
function vtRing(y, a, b) {
  const r = [], n = 8;
  for (let i = 0; i <= n; i++) r.push(vtPt(y, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), 1));
  if (a > 0) { const u = vtPt(y, a, 1), l = vtPt(y, a, -1), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(vtPt(y, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), -1));
  return r;
}
/* Zeichnung des Seitenleitwerks: quer die Tiefe, hoch die Höhe; beide Seiten gleich. Das Seitenruder hat wie Klappen und Querruder gesickte Haut. */
const vtUV = p => { const s = vtSec(p.y); return [clamp((s.le - p.x) / s.c, 0, 1), (p.y - VT.y0) / (VT.y1 - VT.y0)]; };
function drawFin(g, W, H, bump) {
  const C = bump ? RELIEF : INK, Y = y => (1 - (y - VT.y0) / (VT.y1 - VT.y0)) * H, yy = [0.06, 0.22, 0.40, 0.58, 0.76, 0.94];
  g.fillStyle = bump ? '#808080' : '#e9ecef'; g.fillRect(0, 0, W, H);
  for (let y = 0.0; y < 1.0; y += 0.074) { const x0 = vtCut(y) * W + 10; (bump ? [[7, '#8e8e8e'], [4, '#a6a6a6'], [2, C.bead]] : [[2, C.bead]]).forEach(l => { g.strokeStyle = l[1]; g.lineWidth = l[0]; g.beginPath(); g.moveTo(x0, Y(y)); g.lineTo(W * 0.975, Y(y)); g.stroke(); }); }
  g.fillStyle = C.rivet; yy.forEach(y => dotRow(g, W * 0.03, Y(y), vtCut(y) * W - 6, Y(y), 8, 1.6));
  [0.10, 0.30, 0.33].forEach(r => dotRow(g, r * W, Y(0.0), r * W, Y(1.0), 8, r === 0.10 ? 1.3 : 1.7));
  dotRow(g, vtCut(0) * W - 7, Y(0), vtCut(1) * W - 7, Y(1), 8, 1.6);
  g.strokeStyle = C.seam; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0.315 * W, Y(0)); g.lineTo(0.315 * W, Y(1)); g.stroke();
}
const VBUMP = bumpTex(256, 256, g => { g.scale(0.5, 0.5); drawFin(g, 512, 512, true); }), VTEX = canvasTex(512, 512, (g, W, H) => drawFin(g, W, H, false));
const VSKIN = skinMat(VTEX, VBUMP, true), VSURF = skinMat(VTEX, VBUMP, false);
const P_FIN = part('fin', 'airframe'), P_RUD = part('rudder', 'ctl');
(function () {
  const ys = [VT.y0, 0.2, 0.5, 0.8, 1.0], T0 = 1.0;
  P_FIN.g.add(mesh(loft(ys.map(y => vtRing(y, 0, vtCut(y))), { capA: true, capB: true, uvf: vtUV }), VSKIN));
  P_FIN.g.add(mesh(loft([[T0, 1], [1.12, 1], [1.165, 0.75], [VT.y1, 0.25]].map(q => { const r = vtRing(q[0], 0, vtCut(q[0])); r.forEach(p => { p.z *= q[1]; }); return r; }), { capA: true, capB: true }), MAT.blue));
  /* Rückenflosse: läuft vom Rumpfrücken in die Flossennase */
  const sh = new T.Shape(); [[-4.45, fusTop(-4.45) - 0.03], [-4.62, 0.262], [-4.80, 0.292], [-4.93, 0.355], [-5.06, 0.475], [-5.20, 0.62], [-5.20, 0.15], [-4.7, 0.2]].forEach((q, i) => { if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); }); sh.closePath();
  const dg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }); dg.translate(0, 0, -0.015); P_FIN.g.add(mesh(dg, MAT.white));
  const hb = -0.04, ht = 1.19, h = hinge(V(vtHinge(hb), hb, 0), V(vtHinge(ht), ht, 0), V(1, 0, 0));
  h.pivot.add(mesh(h.add(loft([hb, 0.25, 0.55, 0.8, 1.0].map(y => vtRing(y, vtCut(y), 1)), { capA: true, capB: true, uvf: vtUV })), VSURF));
  h.pivot.add(mesh(h.add(loft([1.0, 1.1, ht].map(y => vtRing(y, vtCut(y), 1)), { capA: true, capB: true })), MAT.surfBlue));
  [0.45, 0.85].forEach(y => { const a = vtPt(y, 0.99, 1).setZ(0); h.add(rod(a, a.clone().add(V(-0.12, 0, 0)), 0.003, MAT.black, 5, 0.0015)); });          // Entlader
  P_RUD.g.add(h.g); P_RUD.hinge = h;
  /* Lufteinlass der Kabinenbelüftung in der Nase der Rückenflosse */
  const inl = box(0.085, 0.012, 0.022, MAT.black, -4.992, 0.418, 0); inl.rotation.z = -0.745; P_FIN.g.add(inl);
  /* Schriftzug auf der Flosse, beidseitig */
  const tx = canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 92px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#0b2350'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#1e8ff0'; x.fillText('Ready', 8 + a, 68); });
  [1, -1].forEach(s => { const m = mesh(new T.PlaneGeometry(0.40, 0.10), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const c = vtPt(0.58, 0.33, s); m.position.set(c.x - 0.03, c.y, c.z + s * 0.006); m.rotation.y = s > 0 ? 0 : PI; m.raycast = function () {}; P_FIN.g.add(m); });
})();

/* ---------- Kabine: Instrumentenbrett, Steuerhörner, Pedale, Sitze, Bedienhebel ---------- */
const PANEL = { x: -0.55, y: 0.035, w: 1.02, h: 0.408, cv: document.createElement('canvas') };
PANEL.cv.width = 1280; PANEL.cv.height = 512;
PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
/* Polsterplatte mit runden Ecken und Kanten: a × b in der Fläche, t dick, r Eckradius; liegt in der xy-Ebene */
function pad(a, b, t, r) {
  const e = t * 0.3, x = a / 2 - e - r, y = b / 2 - e - r, sh = new T.Shape(); sh.absarc(x, y, r, 0, PI / 2); sh.absarc(-x, y, r, PI / 2, PI); sh.absarc(-x, -y, r, PI, 1.5 * PI); sh.absarc(x, -y, r, 1.5 * PI, TAU);
  const g = new T.ExtrudeGeometry(sh, { depth: t - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(t - 2 * e) / 2); return g;
}
MAT.seat2 = M(0x8792a3, { roughness: 0.9 });
const P_PANEL = part('panel', 'cabin'), P_YOKE = part('yokes', 'ctl'), P_PEDAL = part('pedals', 'ctl'), P_SEAT = part('seats', 'cabin'), P_QUAD = part('engine-controls', 'cabin'), P_FLEV = part('flap-lever', 'ctl'), P_GSEL = part('gear-selector', 'hyd'), P_GEMER = part('emergency-lever', 'hyd');
const yokes = [], pedals = [], knob = {};
const QUAD = { x: PANEL.x - 0.055, y: -0.185, z: { thr: -0.055, prop: 0.0, mix: 0.055 } };          // Hebelblock in der Mitte unter dem Brett: Gas schwarz, Propeller blau, Gemisch rot
(function () {
  /* Umriss des Bretts folgt der Seitenwand; davor die gemalte Fläche mit den Instrumenten */
  const ys = [0, 0.25, 0.5, 0.7, 0.85, 1].map(k => PANEL.y + (k - 0.5) * PANEL.h), hw = y => Math.min(PANEL.w / 2, fusHalf(PANEL.x + 0.03, y) - 0.012), out = ys.map(y => [hw(y), y]).concat(ys.slice().reverse().map(y => [-hw(y), y]));
  const sh = new T.Shape(); out.forEach((q, i) => { if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); }); sh.closePath();
  const pg = new T.ShapeGeometry(sh), pp = pg.attributes.position, uv = pg.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, 0.5 + pp.getX(i) / PANEL.w, 0.5 + (pp.getY(i) - PANEL.y) / PANEL.h);
  const pm = mesh(pg, new T.MeshBasicMaterial({ map: PANEL.tex, toneMapped: false }), PANEL.x - 0.001, 0, 0); pm.rotation.y = -PI / 2; P_PANEL.g.add(pm);
  P_PANEL.g.add(mesh(loft([PANEL.x + 0.001, PANEL.x + 0.03].map(x => out.map(q => V(x, q[1], q[0]))), { capA: true, capB: true }), MAT.panel));
  /* Blendschutz */
  P_PANEL.g.add(mesh(loft([-0.59, -0.5, -0.4, -0.3, -0.2, -0.1].map(x => { const yt = lerp(0.255, 0.20, (x + 0.59) / 0.49), w = Math.min(0.49, fusHalf(x, yt) - 0.014); return [V(x, yt, w), V(x, yt, -w), V(x, yt - 0.022, -w), V(x, yt - 0.022, w)]; }), { capA: true, capB: true }), MAT.black));
  [-1, 1].forEach(s => {
    const g = new T.Group(), z = s * 0.265;
    g.add(rod(V(0.22, 0, 0), V(-0.02, 0, 0), 0.012, MAT.chrome, 8));
    const u = new T.Group(); u.position.x = -0.03;
    /* Steuerhorn in der Piper-Form: unten der Querbügel, die Griffe laufen nach oben und leicht nach innen */
    u.add(mesh(sweep(rline([V(0, 0.135, -0.112), V(0, 0.05, -0.128), V(0, 0, -0.08), V(0, 0, 0.08), V(0, 0.05, 0.128), V(0, 0.135, 0.112)], 0.035, 5), 0.0125, 8), MAT.black));
    u.add(ball(0.0125, MAT.black, 0, 0.135, -0.112, 8), ball(0.0125, MAT.black, 0, 0.135, 0.112, 8), mesh(revolve([[0, -0.014], [0.03, -0.014], [0.036, 0], [0.03, 0.014], [0, 0.014]], { axis: 'x', seg: 16 }), MAT.black));
    g.add(u); g.position.set(PANEL.x - 0.21, -0.075, z); P_YOKE.g.add(g); yokes.push({ g: g, u: u, x0: g.position.x });
    [-0.09, 0.09].forEach((dz, k) => { const p = new T.Group(); p.add(box(0.012, 0.13, 0.085, MAT.dark, 0, 0.065, 0)); p.add(rod(V(0, 0, 0), V(0.09, -0.02, 0), 0.008, MAT.steel, 6)); p.position.set(-0.24, -0.42, z + dz); p.rotation.z = -0.35; P_PEDAL.g.add(p); pedals.push({ g: p, side: k ? 1 : -1, x0: -0.24 }); });
    /* Sitze vorn, Sitzbank hinten */
    /* Sitz aus Polstern mit runden Kanten: Sitzfläche, Lehne mit hellerem Mittelteil, Kopfstütze, Gestell auf den Schienen */
    const seat = (x, zz, w, hr) => {
      const S = P_SEAT.g, back = (g, m, dx, dy) => { const b = mesh(g.rotateY(PI / 2), m, x - 0.26 + dx, -0.02 + dy, zz); b.rotation.z = 0.18; S.add(b); };
      S.add(mesh(pad(0.47, w, 0.11, 0.05).rotateX(PI / 2), MAT.seat, x, -0.31, zz), mesh(pad(0.36, w * 0.62, 0.11, 0.04).rotateX(PI / 2), MAT.seat2, x - 0.01, -0.303, zz));
      back(pad(w, 0.58, 0.095, 0.07), MAT.seat, 0, 0); back(pad(w * 0.62, 0.42, 0.095, 0.05), MAT.seat2, 0.008, -0.03);
      if (hr) { back(pad(w * 0.52, 0.16, 0.075, 0.045), MAT.seat, -0.068, 0.365); [-1, 1].forEach(d => S.add(rod(V(x - 0.31, 0.25, zz + d * 0.05), V(x - 0.322, 0.31, zz + d * 0.05), 0.006, MAT.chrome, 6))); }
      S.add(box(0.36, 0.075, w * 0.78, MAT.dark, x + 0.01, -0.395, zz));
    };
    seat(-1.16, z, 0.42, true); seat(-2.02, z * 0.88, 0.43, false);
  });
  /* Hebelblock: Kasten mit drei Hebeln, die um eine Achse vor dem Brett schwenken */
  P_QUAD.g.add(box(0.09, 0.13, 0.2, MAT.panel, PANEL.x - 0.01, QUAD.y - 0.035, 0));
  const lev = (id, mat, shape) => { const g = new T.Group(); g.add(rod(V(0, 0, 0), V(-0.02, 0.105, 0), 0.0055, MAT.chrome, 6)); g.add(shape); shape.position.set(-0.022, 0.118, 0); g.position.set(QUAD.x + 0.02, QUAD.y - 0.03, QUAD.z[id]); P_QUAD.g.add(g); knob[id] = g; };
  lev('thr', MAT.black, box(0.028, 0.032, 0.04, MAT.black));
  lev('prop', MAT.s_prop, mesh(revolve([[0, -0.012], [0.02, -0.012], [0.022, -0.006], [0.018, 0], [0.022, 0.006], [0.02, 0.012], [0, 0.012]], { axis: 'z', seg: 18 }), MAT.s_prop));
  lev('mix', MAT.red, mesh(new T.CylinderGeometry(0.018, 0.018, 0.024, 8).rotateX(PI / 2), MAT.red));
  /* Fahrwerkshebel mit Rad-Knopf links neben dem Hebelblock, darüber die drei grünen Lampen (auf dem Brett gezeichnet) */
  const gs = new T.Group(); gs.add(rod(V(0, 0, 0), V(-0.045, 0, 0), 0.005, MAT.chrome, 6), rod(V(-0.052, 0, -0.008), V(-0.052, 0, 0.008), 0.02, MAT.white, 18), rod(V(-0.052, 0, -0.0085), V(-0.052, 0, 0.0085), 0.009, MAT.dark, 12)); gs.position.set(PANEL.x - 0.003, -0.052, -0.012); P_GSEL.g.add(gs); knob.gear = gs;
  /* Klappenhebel zwischen den Sitzen, Trimmrad, Notausfahrhebel, Tankwahlschalter an der linken Seitenwand */
  const fl = new T.Group(); fl.add(rod(V(0, 0, 0), V(0.42, 0.06, 0), 0.012, MAT.steel, 10), rod(V(0.42, 0.06, 0), V(0.52, 0.075, 0), 0.017, MAT.black, 12), rod(V(0.52, 0.075, 0), V(0.533, 0.077, 0), 0.008, MAT.chrome, 10)); fl.position.set(-1.33, -0.41, 0); P_FLEV.g.add(fl); knob.flap = fl;
  P_FLEV.g.add(box(0.10, 0.05, 0.05, MAT.dark, -1.33, -0.415, 0));
  const tw = new T.Group(); tw.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.02, 24), MAT.black)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; tw.add(box(0.008, 0.022, 0.012, MAT.dark, Math.cos(a) * 0.075, 0, Math.sin(a) * 0.075)); } tw.rotation.x = PI / 2; tw.position.set(-1.13, -0.42, 0.06); P_QUAD.g.add(tw); knob.trim = tw;
  const em = new T.Group(); em.add(rod(V(0, 0, 0), V(0.17, 0.02, 0), 0.008, MAT.steel, 8), box(0.05, 0.016, 0.04, MAT.red, 0.19, 0.022, 0)); em.position.set(-1.15, -0.405, -0.055); P_GEMER.g.add(em, box(0.06, 0.03, 0.035, MAT.dark, -1.15, -0.415, -0.055)); knob.emer = em;
  const fs = new T.Group(); fs.add(mesh(new T.CylinderGeometry(0.045, 0.05, 0.02, 20), MAT.dark)); fs.add(box(0.075, 0.012, 0.02, MAT.red, 0.025, 0.016, 0)); fs.rotation.x = PI / 2; fs.position.copy(wall(-0.66, -0.25, -1, 0.02)); P_QUAD.g.add(fs); knob.sel = fs;
})();
/* Stellung der Tür, Ruder und Klappen; Winkel in Grad. Ausschläge nach dem Musterzulassungsblatt 2A13. */
function setSurfaces(c) {
  [1, -1].forEach(s => {
    P_FLAPS.hinges[s].pivot.rotation.z = (c.flap || 0) * D2R;
    P_AILS.hinges[s].pivot.rotation.z = (s > 0 ? (c.roll > 0 ? -25 : -12.5) : (c.roll > 0 ? 12.5 : 25)) * c.roll * D2R;      // Rollen nach rechts: rechtes Querruder 25° hoch, linkes 12.5° runter
  });
  byId.doors.hinge.pivot.rotation.z = (c.doors ? 1 : 0) * 68 * D2R;
  const st = c.pitch > 0 ? 16 * c.pitch : 2 * c.pitch;                      // Ziehen: Hinterkante des Pendelleitwerks 16° hoch, Drücken 2° runter
  P_STAB.hinge.pivot.rotation.z = -st * D2R; P_STAB.deg = st;
  P_TAB.deg = 0.45 * st - (c.trim > 0 ? 12 : 3) * c.trim; P_TAB.hinge.pivot.rotation.z = -P_TAB.deg * D2R;          // Gegenausgleichsklappe: dreht in dieselbe Richtung wie die Hinterkante, nur mehr; Trimmung verschiebt die Nullstellung («nose up»: Klappe nach unten)
  P_RUD.hinge.pivot.rotation.z = 28 * c.yaw * D2R;
  yokes.forEach(y => { y.g.position.x = y.x0 - 0.07 * c.pitch; y.u.rotation.x = c.roll * 1.2; });
  pedals.forEach(p => { p.g.position.x = p.x0 + 0.05 * c.yaw * p.side; p.g.rotation.z = -0.35 - (c.brake ? 0.28 : 0); });
  knob.trim.rotation.y = c.trim * 2.2;
}
