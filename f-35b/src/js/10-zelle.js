/* F-35B, Teil 10: Zelle. Bug mit Seitenkante, breiter Rumpf mit Rücken über dem Hubgebläse, Einläufe ohne Grenzschichtplatte (Beule am Rumpf), Y-förmiger Luftkanal zum einen Triebwerk, Kanzel, Seitenflossen und innere Struktur.
   Länge 15,60 m, Spannweite 10,70 m, Höhe 4,36 m, Flügelfläche 42,7 m². Umrisse aus Rissen gemessen, Innenformen geschätzt.
   d = Abstand von der Bugspitze nach hinten. Querschnitt [oben, Kante, unten, halbe Breite an der Kante, halbe Breite des Buckels, Form des Buckels, halbe Breite unten, Kastenform unten 0..1, Höhe der Schulter über der Kante, Wölbung der Seitenwand]. Die Schulter ist die Oberseite der Einlaufkanäle: Sie fällt vom Rücken schräg zum Flügel ab und ist nicht flach. */
const bodyC = curve([
  [0, 1.759, 1.757, 1.755, 0.005, 0.005, 0.6, 0.004, 0], [0.05, 1.786, 1.757, 1.719, 0.042, 0.042, 0.6, 0.02, 0], [0.15, 1.842, 1.76, 1.68, 0.112, 0.112, 0.6, 0.05, 0], [0.3, 1.916, 1.765, 1.59, 0.188, 0.188, 0.6, 0.09, 0], [0.5, 2.0, 1.775, 1.489, 0.277, 0.277, 0.6, 0.13, 0], [0.8, 2.092, 1.79, 1.405, 0.392, 0.392, 0.6, 0.19, 0], [1.2, 2.21, 1.81, 1.30, 0.487, 0.487, 0.6, 0.26, 0.05],
  [1.6, 2.32, 1.83, 1.25, 0.548, 0.548, 0.58, 0.32, 0.15], [1.85, 2.41, 1.84, 1.232, 0.582, 0.582, 0.56, 0.35, 0.22], [2.1, 2.45, 1.85, 1.22, 0.612, 0.612, 0.55, 0.38, 0.3], [2.5, 2.48, 1.865, 1.204, 0.66, 0.66, 0.55, 0.43, 0.42], [3.0, 2.53, 1.88, 1.176, 0.715, 0.715, 0.55, 0.49, 0.55], [3.5, 2.63, 1.89, 1.153, 0.78, 0.78, 0.55, 0.55, 0.68], [3.9, 2.80, 1.90, 1.135, 0.83, 0.83, 0.53, 0.59, 0.78],
  [4.23, 3.08, 1.905, 1.12, 0.865, 0.865, 0.5, 0.62, 0.85], [4.6, 3.072, 1.91, 1.10, 0.91, 0.91, 0.5, 0.65, 0.9], [5.2, 3.035, 1.92, 1.07, 0.98, 0.98, 0.5, 0.68, 1], [6.0, 2.995, 1.93, 0.97, 1.05, 1.05, 0.5, 0.7, 1], [6.8, 2.955, 1.93, 0.93, 1.05, 1.05, 0.5, 0.7, 1]
]);
const wideC = curve([      // Rumpf mit Schulter und Einläufen; vor d = 6 nur aussen als Einlaufverkleidung gebaut
  [5.0, 3.05, 2.06, 1.10, 1.685, 1.12, 0.62, 1.32, 1, 0.3, 0], [5.5, 3.0, 2.045, 1.047, 1.708, 1.16, 0.64, 1.36, 1, 0.34, 0], [6.0, 2.995, 2.03, 0.97, 1.73, 1.20, 0.66, 1.40, 1, 0.36, 0], [6.5, 2.95, 2.02, 0.92, 1.75, 1.24, 0.68, 1.43, 1, 0.42, 0.03], [7.1, 2.945, 2.01, 0.925, 1.775, 1.27, 0.70, 1.45, 1, 0.46, 0.05], [8.0, 2.875, 2.0, 0.93, 1.80, 1.30, 0.72, 1.46, 1, 0.48, 0.06], [9.0, 2.84, 2.0, 0.90, 1.80, 1.32, 0.74, 1.46, 1, 0.48, 0.06], [10.0, 2.816, 2.0, 0.905, 1.80, 1.32, 0.74, 1.44, 1, 0.45, 0.06], [11.0, 2.788, 2.0, 0.913, 1.78, 1.28, 0.72, 1.40, 1, 0.38, 0.05],
  [11.7, 2.77, 2.0, 0.93, 1.76, 1.22, 0.70, 1.32, 0.95, 0.28, 0.04], [12.2, 2.74, 2.0, 0.995, 1.74, 1.14, 0.66, 1.20, 0.85, 0.22, 0.03], [12.8, 2.69, 1.99, 1.095, 1.71, 1.04, 0.6, 1.0, 0.7, 0.14, 0.02], [13.35, 2.60, 1.97, 1.205, 1.68, 0.92, 0.52, 0.8, 0.55, 0.08, 0]
]);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const humpY = (c, z) => { const sh = c[8] || 0; return c[1] + sh * (1 - Math.pow(Math.min(1, Math.abs(z) / c[3]), 3)) + (c[0] - c[1] - sh) * Math.pow(Math.max(0, 1 - Math.pow(z / c[4], 2)), c[5]); };
const topAt = (C, d, z) => humpY(C(d), Math.min(Math.abs(z), C(d)[3]));
const sideAt = (C, d, y) => { const c = C(d), t = clamp((c[1] - y) / (c[1] - c[2]), 0, 1), e = c[3] * Math.sqrt(Math.max(0, 1 - t * t)); return lerp(e, lerp(c[3], c[6], t), c[7]) + (c[9] || 0) * Math.sin(PI * t) + cornerZ(c, y); };          // halbe Breite unterhalb der Kante
const deckY = (d, z) => Math.max(d < 6.8 ? (Math.abs(z) < bodyC(d)[3] ? topAt(bodyC, d, z) : -9) : -9, d > 6 ? topAt(wideC, d, z) : -9);
const bellyY = d => (d > 6 ? wideC : bodyC)(d)[2];
/* Rechte Hälfte des Querschnitts von oben Mitte über die Kante nach unten Mitte: [y, z] */
const NT = 22, NSD = 16, NB = 14, RC = 0.11;                 // RC: Radius der unteren Ecke zwischen Flanke und Bauch
const cornerZ = (c, y) => { const r = RC * c[7], e = c[2] + r - y; return r > 0 && e > 0 ? -r + Math.sqrt(Math.max(0, r * r - e * e)) : 0; };
function halfOf(C, d, off) {
  const c = C(d), R = [], o = off || 0;
  for (let i = 0; i <= NT; i++) { const z = c[3] * Math.sin(i / NT * PI / 2); R.push([humpY(c, z) + (i === NT ? 0 : o), z + (i === NT ? o * 1.5 : 0)]); }
  for (let i = 1; i <= NSD; i++) { const t = i / NSD, a = t * PI / 2 * 0.8, ey = c[1] - (c[1] - c[2]) * Math.sin(a) / Math.sin(PI * 0.4) * 0.955, ez = c[3] * Math.cos(a); const yy = lerp(ey, lerp(c[1], c[2], t), c[7]); R.push([yy - o * t, lerp(ez, lerp(c[3], c[6], t), c[7]) + o + (c[9] || 0) * Math.sin(PI * t) + cornerZ(c, yy)]); }
  for (let i = 1; i <= NB; i++) { const f = 1 - i / NB, z0 = R[NT + NSD][1], y0 = R[NT + NSD][0]; R.push([lerp(c[2] - o, y0, Math.pow(f, 3)), z0 * f]); }
  return R;
}
function ringOf(C, d, off) { const h = halfOf(C, d, off), R = h.map(q => V(X(d), q[0], q[1])); for (let i = h.length - 2; i > 0; i--) R.push(V(X(d), h[i][0], -h[i][1])); return R; }
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* ---------- Öffnungen des Hubsystems und der Waffenschächte in der Haut: [d0, d1, halbe Breite innen, aussen] ---------- */
const HOLE = { fan: [4.32, 5.94, 0.70], aux: [6.70, 7.94, 0.52], vane: [4.50, 5.72, 0.56], noz: [11.78, 13.36, 0.60], bay: [6.75, 10.65, 0.66, 1.30] };

/* ---------- Lackierung: ein dunkler Grauton, hellere Bänder über Kanten und Fugen. Eine Textur in der Draufsicht für das ganze Flugzeug ---------- */
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + 0.03 * erand(); q.addColorStop(0, erand() < 0.55 ? 'rgba(36,42,46,' + a + ')' : 'rgba(210,216,220,' + a + ')'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const PT = { d0: 0, dl: 15.7, z: 5.5, W: TOUCH ? 2048 : 4096, H: TOUCH ? 718 : 1436 };
/* Flügel in der Draufsicht; h1 und h2: Gelenke der Vorderklappe und des Flaperons */
const WING = { z0: 1.70, zr: 2.38, z1: 5.343, zf: 1.84, za: 4.71, le: z => z >= 2.35 ? 7.96 + 0.669 * (z - 2.35) : z >= 2.17 ? lerp(7.85, 7.96, (z - 2.17) / 0.18) : lerp(7.12, 7.85, (z - 1.775) / 0.395), te: z => 12.835 - 0.247 * z, h1: z => 8.36 + 0.668 * (z - 2.36), h2: z => 10.94 + (4.71 - z) * 0.2483, y: z => 2.0 - (z - 1.8) * 0.004 };
const STABP = [[12.78, 1.72], [14.05, 3.63], [14.95, 3.63], [15.6, 1.0], [14.23, 0.86], [14.0, 1.72]];                      // Höhenleitwerk in der Draufsicht
/* Drei Ansichten: von oben, von unten und von der Seite. Die Haut wählt im Shader nach der Richtung der Fläche (skinShader).
   Vorbild sind Fotos und der Seitenriss des Herstellers: ein dunkles Grau, etwas hellere Streifen über den Fugen der Klappen und Deckel, gezackte Enden, helle Kanten an Flügel und Leitwerk. */
const SIDE = { y0: 0.8, h: 2.6 };
function paintView(view, W, H) {
  return canvasTex(W, H, g => {
    const k = W / 4096, top = view === 'top', bot = view === 'bot', side = view === 'side', Wg = WING;
    const x = d => d / PT.dl * W, y = side ? (v => H - (v - SIDE.y0) / SIDE.h * H) : (z => H - z / PT.z * H), P = l => l.map(p => [x(p[0]), y(p[1])]);
    g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H);
    const path = (l, close) => { g.beginPath(); P(l).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };
    const E1 = hexOf(COL.edge), mpx = W / PT.dl;
    /* Fuge: heller Streifen (Belag über dem Spalt), darin eine feine dunkle Linie */
    const seam = (l, close, w, a) => { g.lineJoin = 'miter'; path(l, close); g.globalAlpha = a == null ? 0.5 : a; g.strokeStyle = E1; g.lineWidth = (w || 0.075) * mpx; g.stroke(); g.globalAlpha = 1; g.strokeStyle = 'rgba(24,28,31,.55)'; g.lineWidth = Math.max(1, 1.5 * k); g.stroke(); };
    const thin = (l, close, a) => { path(l, close); g.strokeStyle = 'rgba(24,28,31,' + (a || 0.38) + ')'; g.lineWidth = Math.max(1, 1.4 * k); g.stroke(); };
    /* Deckel mit gezackten Enden: Rechteck d0..d1, v0..v1, n Zacken je Ende */
    const saw = (d0, d1, v0, v1, n, t) => { const l = [], q = t == null ? Math.min(0.09, (d1 - d0) * 0.2) : t; n = n || 1; for (let i = 0; i <= 2 * n; i++) l.push([d0 + (i % 2 ? q : 0), lerp(v0, v1, i / (2 * n))]); for (let i = 0; i <= 2 * n; i++) l.push([d1 - (i % 2 ? q : 0), lerp(v1, v0, i / (2 * n))]); return l; };
    const hexa = (d, v, a, b) => [[d - a, v], [d - a * 0.5, v + b], [d + a * 0.5, v + b], [d + a, v], [d + a * 0.5, v - b], [d - a * 0.5, v - b]];
    const tone = (l, c, a) => { path(l, true); g.globalAlpha = a; g.fillStyle = c; g.fill(); g.globalAlpha = 1; };
    /* leicht verschiedene Töne einzelner Felder, wie nach Jahren im Dienst */
    if (!side) { erand(); [[1.6, 4.2, 0, 0.9], [6.1, 8.0, 0, 1.75], [8.0, 10.7, 0, 1.8], [10.7, 12.0, 0, 1.78], [8.4, 10.9, 1.84, 3.5], [8.9, 11.3, 3.5, 5.3]].forEach((q, i) => tone([[q[0], q[2]], [q[1], q[2]], [q[1], q[3]], [q[0], q[3]]], i % 2 ? '#20262a' : '#aab0b4', 0.035)); }
    weather(g, W, H, side ? 90 : 190);
    /* Radom: etwas anderer Ton, gezackte Fuge */
    { const zz = []; const v1 = side ? 2.6 : 0.6, v0 = side ? 1.1 : 0; for (let i = 0; i <= 6; i++) zz.push([1.5 + (i % 2 ? 0.1 : 0), lerp(v0, v1, i / 6)]); tone([[0, v0 - 1]].concat([[0, v1 + 1]], zz.slice().reverse()), '#8a9296', 0.16); seam(zz, false, 0.05, 0.4); }
    if (!side) {
      /* helle Kanten an Flügel und Höhenleitwerk */
      g.globalAlpha = 0.62; g.fillStyle = E1;
      path([[Wg.le(2.35), 2.35], [Wg.le(5.343), 5.343], [Wg.le(5.343) + 0.2, 5.343], [Wg.le(2.35) + 0.24, 2.35]], true); g.fill(); path([[Wg.te(1.8), 1.8], [Wg.te(5.343), 5.343], [Wg.te(5.343) - 0.15, 5.343], [Wg.te(1.8) - 0.17, 1.8]], true); g.fill();
      path([[Wg.le(5.343), 5.343], [Wg.te(5.343), 5.343], [Wg.te(5.2), 5.2], [Wg.le(5.2), 5.2]], true); g.fill();
      path([[12.78, 1.72], [14.05, 3.63], [14.95, 3.63], [15.6, 1.0], [15.36, 1.0], [14.8, 3.46], [14.15, 3.46], [13.0, 1.72]], true); g.fill();
      path([[Wg.le(1.9) - 0.02, 1.80], [Wg.le(2.35), 2.35], [Wg.le(2.35) + 0.24, 2.35], [Wg.le(1.9) + 0.2, 1.80]], true); g.fill(); g.globalAlpha = 1;
      /* Flügel: Gelenklinien, Felder, Deckel */
      seam([[Wg.h1(2.38), 2.38], [Wg.h1(5.34), 5.34]], false, 0.05, 0.3); seam([[Wg.h2(1.84), 1.84], [Wg.h2(4.71), 4.71], [Wg.te(4.71), 4.71]], false, 0.05, 0.35);
      [2.9, 3.55, 4.2, 4.8].forEach(z => thin([[Wg.h1(z) + 0.05, z], [Wg.h2(z) - 0.05, z]], false, 0.22));
      [[0.3, 0.62], [0.3, 0.3]].forEach(q => thin([[lerp(Wg.h1(1.9), Wg.h2(1.9), q[0]), 1.9], [lerp(Wg.h1(5.2), Wg.h2(5.2), q[1]), 5.2]], false, 0.2));
      [[9.2, 2.3, 0.3, 0.14], [10.25, 2.75, 0.26, 0.12], [9.9, 3.75, 0.22, 0.1], [10.6, 4.5, 0.2, 0.09]].forEach(q => seam(saw(q[0] - q[2], q[0] + q[2], q[1] - q[3], q[1] + q[3], 1), true, 0.045, 0.4));
      seam(saw(13.55, 14.6, 1.95, 2.5, 1), true, 0.045, 0.3); thin([[13.0, 1.72], [14.0, 1.72]], false, 0.4);
    }
    if (top) {
      /* Rücken: Klappe des Hubgebläses, Hilfseinlauf, Reihen von Deckeln beidseits des Rückens */
      const h = HOLE.fan, a = HOLE.aux;
      seam([[h[0], 0], [h[0], h[2]], [h[1] - 0.12, h[2]], [h[1], h[2] - 0.16], [h[1] - 0.12, h[2] - 0.32], [h[1], 0.2], [h[1] - 0.10, 0]], false, 0.07, 0.5);
      seam([[a[0], 0], [a[0] + 0.1, 0.17], [a[0], 0.34], [a[0] + 0.12, a[2]], [a[1] - 0.12, a[2]], [a[1], 0.34], [a[1] - 0.1, 0.17], [a[1], 0]], false, 0.07, 0.5);
      seam(saw(1.62, 1.95, 0.0, 0.2, 1, 0.06), false, 0.04, 0.35);
      for (let i = 0; i < 9; i++) { const d = 6.15 + i * 0.62, big = i % 3 === 1; if (d > a[0] - 0.5 && d < a[1] + 0.05) { seam(saw(d, d + 0.5, 0.62, 1.12, 1), true); continue; } seam(saw(d, d + 0.5, big ? 0.08 : 0.2, 0.52, 1), true); seam(saw(d + 0.06, d + 0.5, 0.64, big ? 1.16 : 0.98, 1), true); }
      [[6.3, 7.3, 1.26, 1.62], [7.45, 8.3, 1.3, 1.66], [8.5, 9.9, 1.26, 1.7], [10.1, 11.1, 1.3, 1.68]].forEach(q => seam(saw(q[0], q[1], q[2], q[3], 2), true, 0.06, 0.42));
      seam(saw(11.75, 13.2, 0.0, 0.8, 3, 0.12), false, 0.07, 0.45); [12.25, 12.75].forEach(d => thin([[d, 0], [d, 0.9]], false, 0.3));
      seam(saw(4.5, 5.9, 0.95, 1.5, 1), true, 0.05, 0.35); seam(saw(2.3, 3.3, 0.68, 0.86, 1, 0.05), true, 0.04, 0.3);
      seam(hexa(9.93, 0.36, 0.2, 0.13), true, 0.04, 0.35);
      g.fillStyle = '#b8b48e'; path([[9.36, 3.02], [9.83, 3.72], [9.89, 3.69], [9.42, 2.99]], true); g.fill();                    // Formationslicht
      const st = g.createLinearGradient(x(12.3), 0, x(13.4), 0); st.addColorStop(0, 'rgba(46,40,35,0)'); st.addColorStop(1, 'rgba(46,40,35,.45)'); g.fillStyle = st; g.fillRect(x(12.3), y(1.0), x(1.1), y(0) - y(1.0));
    }
    if (bot) {
      /* Bauch: Bugfahrwerk, Auslass des Hubgebläses, Waffenschächte, Düsenklappen, Deckel unter dem Triebwerk */
      const v = HOLE.vane, b = HOLE.bay, n = HOLE.noz;
      seam(saw(2.52, 4.14, 0.0, 0.31, 1, 0.1), false, 0.06, 0.45); seam(saw(v[0], v[1], 0.0, v[2], 2, 0.1), false, 0.07, 0.5);
      seam(saw(b[0], b[1], b[2], b[3], 3, 0.12), true, 0.07, 0.5); thin([[b[0] + 0.1, 0.96], [b[1] - 0.1, 0.96]], false, 0.5);
      seam(saw(n[0], n[1], 0.0, n[2], 2, 0.1), false, 0.07, 0.5);
      seam(saw(6.9, 8.4, 0.0, 0.5, 2), false, 0.05, 0.35); seam(saw(8.6, 10.5, 0.0, 0.52, 2), false, 0.05, 0.35); seam(saw(10.7, 11.6, 0.0, 0.5, 1), false, 0.05, 0.35); seam(saw(10.85, 11.65, 0.7, 1.25, 1), true, 0.05, 0.35);
      seam(saw(0.62, 1.3, 0.0, 0.16, 1, 0.06), false, 0.04, 0.35); seam(saw(4.4, 5.6, 0.72, 1.2, 1), true, 0.05, 0.3);
      seam(hexa(RPD.d, RPD.z, 0.3, 0.22), true, 0.05, 0.4);
      [[9.75, 3.3, 0.5, 0.07], [10.15, 4.35, 0.4, 0.06]].forEach(q => seam(saw(q[0] - q[2], q[0] + q[2], q[1] - q[3], q[1] + q[3], 1, 0.05), true, 0.04, 0.4));                 // Aufnahmen für Aussenlasten
      const st = g.createLinearGradient(x(11.6), 0, x(13.4), 0); st.addColorStop(0, 'rgba(40,34,30,0)'); st.addColorStop(1, 'rgba(40,34,30,.5)'); g.fillStyle = st; g.fillRect(x(11.6), y(1.3), x(1.8), y(0) - y(1.3));
      const fs = g.createRadialGradient(x(5.1), y(0), 0, x(5.1), y(0), x(1.1)); fs.addColorStop(0, 'rgba(34,32,30,.28)'); fs.addColorStop(1, 'rgba(34,32,30,0)'); g.fillStyle = fs; g.fillRect(x(4), y(1.2), x(2.3), y(0) - y(1.2));
    }
    if (side) {
      /* Flanke nach dem Seitenriss: Sechseckdeckel am Vorderrumpf, Warnwinkel hinter der Einlauflippe, lange Fuge der Schachtklappen, Deckel am Heck */
      seam(hexa(3.42, 1.52, 0.3, 0.2), true, 0.05, 0.42); seam(hexa(2.0, 1.62, 0.16, 0.09), true, 0.04, 0.35);
      seam(saw(2.2, 3.9, 0.9, 1.2, 1, 0.1), false, 0.05, 0.35);
      seam([[4.62, 1.86], [5.42, 1.62], [4.86, 1.42]], false, 0.06, 0.6); seam(hexa(5.85, 1.62, 0.27, 0.17), true, 0.05, 0.38);
      seam(saw(6.45, 7.85, 1.42, 1.82, 1, 0.16), true, 0.05, 0.4); seam(saw(6.6, 10.3, 0.92, 1.3, 2, 0.12), false, 0.06, 0.42);
      seam(saw(10.1, 11.5, 1.38, 1.8, 1, 0.14), true, 0.05, 0.38); seam(saw(10.6, 11.9, 0.96, 1.28, 1, 0.1), true, 0.05, 0.35);
      seam(saw(11.75, 13.2, 1.3, 1.95, 2, 0.1), false, 0.05, 0.35); thin([[12.3, 1.2], [12.3, 1.95]], false, 0.3);
      seam(saw(6.2, 7.6, 2.2, 2.5, 1), true, 0.05, 0.3); seam(saw(8.4, 9.9, 2.2, 2.55, 1), true, 0.05, 0.3);
      const st = g.createLinearGradient(x(12.4), 0, x(13.4), 0); st.addColorStop(0, 'rgba(46,40,35,0)'); st.addColorStop(1, 'rgba(46,40,35,.4)'); g.fillStyle = st; g.fillRect(x(12.4), 0, x(1.0), H);
    }
  });
}
const RPD = { d: 9.85, z: 2.62 };                                      // Klappen der Roll Posts unter dem Flügel (wie RPOST in 12-fluegel.js)
const planTex = paintView('top', PT.W, PT.H), botTex = paintView('bot', PT.W, PT.H), sideTex = paintView('side', PT.W, Math.round(PT.W * SIDE.h / PT.dl));
/* Die Haut wählt ihr Bild nach der Lage der Fläche im Rumpfsystem: oben, unten oder Flanke. ROOTINV wird vor jedem Bild nachgeführt (60-bedienung.js), damit das auch im Flug und an ausgeschlagenen Rudern stimmt. */
const ROOTINV = { value: new T.Matrix4() };
function skinShader(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.rootInv = ROOTINV; sh.uniforms.botMap = { value: botTex }; sh.uniforms.sideMap = { value: sideTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 rootInv;\nvarying vec3 vRP;\nvarying vec3 vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 rootM = rootInv * modelMatrix;\nvRP = (rootM * vec4(transformed, 1.0)).xyz;\nvRN = mat3(rootM) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D botMap;\nuniform sampler2D sideMap;\nvarying vec3 vRP;\nvarying vec3 vRN;').replace('#include <map_fragment>',
      'vec3 rn = normalize(vRN);\nvec2 puv = vec2((' + NX.toFixed(3) + ' - vRP.x) / ' + PT.dl.toFixed(3) + ', abs(vRP.z) / ' + PT.z.toFixed(3) + ');\nvec4 tT = texture2D(map, puv);\nvec4 tB = texture2D(botMap, puv);\nvec4 tS = texture2D(sideMap, vec2(puv.x, (vRP.y - ' + SIDE.y0.toFixed(3) + ') / ' + SIDE.h.toFixed(3) + '));\nvec4 texelColor = mix(mix(tB, tT, smoothstep(-0.05, 0.05, rn.y)), tS, smoothstep(0.62, 0.86, abs(rn.z)));\ntexelColor = mapTexelToLinear(texelColor);\ndiffuseColor *= texelColor;');
  };
  m.customProgramCacheKey = () => 'f35skin';
  return m;
}
const planUV = p => [(NX - p.x) / PT.dl, Math.abs(p.z) / PT.z];
const texMat = (t, r) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.46, metalness: 0.38, envMapIntensity: 0.7, side: T.DoubleSide }); SKINS.push(m); return m; };
MAT.body = skinShader(texMat(planTex)); MAT.plan = MAT.body; MAT.edge = paint(COL.edge); SKINS.push(MAT.edge);

/* ---------- Schriften und Hoheitszeichen: dünne Flächen dicht über der Haut ---------- */
const DECALS = [];
function decalMat(w, h, draw) { const m = new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 0.55, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, side: T.DoubleSide }); DECALS.push(m); return m; }
/* P(u, v) liefert Punkte auf der Haut; die Fläche wird leicht abgehoben */
function decal(host, P, out, mat) { const m = new T.Mesh(surf(P, 16, 12, { out: out }), mat); m.renderOrder = 1; m.raycast = function () {}; host.add(m); return m; }
const textMat = (t, w, h, col) => decalMat(w, h, (g, W, H) => { g.fillStyle = col || '#33393d'; g.font = '700 ' + Math.round(H * 0.92) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * 0.54, W * 0.98); });
const STAR = decalMat(512, 256, (g, W, H) => { const c = '#363d42', o = '#7f8689', R = 74, cx = W / 2, cy = H / 2; g.fillStyle = c; g.fillRect(cx - R * 2.06, cy - R * 0.3, R * 4.12, R * 0.62); g.beginPath(); g.arc(cx, cy, R + 7, 0, TAU); g.fill(); g.fillStyle = o; [-1, 1].forEach(q => { const x0 = q < 0 ? cx - R * 1.98 : cx + R * 0.94; g.fillRect(x0, cy - R * 0.22, R * 1.04, R * 0.12); g.fillRect(x0, cy + R * 0.12, R * 1.04, R * 0.12); }); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.382 : R, a = -PI / 2 + i * PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.fill(); });

/* ---------- Seitenflosse: aus vier gemessenen Ecken, rund 24° nach aussen geneigt ---------- */
const CANO = new T.Group();
const FIN = { r: [11.5, 13.8, 2.10, 1.40], t: [13.42, 14.81, 4.36, 2.25], cr0: 0.81, cr1: 0.727, cant: Math.atan2(0.85, 2.26) };          // [Vorderkante, Hinterkante, y, z] unten und oben, Ruderachse als Anteil der Tiefe
const finCr = u => lerp(FIN.cr0, FIN.cr1, u);
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
const finN = s => V(0, -Math.sin(FIN.cant), s * Math.cos(FIN.cant)).multiplyScalar(s);
function finP(s, u, c, side) { const a = FIN.r, b = FIN.t, le = lerp(a[0], b[0], u), te = lerp(a[1], b[1], u), p = V(X(lerp(le, te, c)), lerp(a[2], b[2], u), s * lerp(a[3], b[3], u)); if (side) p.addScaledVector(finN(s), side * airfoil(c) * (te - le) * lerp(0.05, 0.036, u)); return p; }
function finSeg(s, u0, u1, c0, c1, m) { const R = [], N = 14, nu = m || 14, F = (c, u) => typeof c === 'function' ? c(u) : c; for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), a = F(c0, u), b = F(c1, u), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(finP(s, u, lerp(a, b, a ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(finP(s, u, lerp(a, b, a ? f : f * f), -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 11.4) / 3.5, (p.y - 2.0) / 2.4] }); }
function finMat() { return texMat(canvasTex(1024, 704, (g, W, H) => { const x = d => (d - 11.4) / 3.5 * W, y = h => H - (h - 2.0) / 2.4 * H; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 50); g.strokeStyle = hexOf(COL.edge); g.globalAlpha = 0.8; g.lineWidth = 34; [[11.5, 2.1, 13.42, 4.36], [13.8, 2.1, 14.81, 4.36], [13.3, 4.33, 14.9, 4.33]].forEach(l => { g.beginPath(); g.moveTo(x(l[0]), y(l[1])); g.lineTo(x(l[2]), y(l[3])); g.stroke(); }); g.globalAlpha = 1; g.strokeStyle = 'rgba(28,33,37,.4)'; g.lineWidth = 2; [[[12.5, 2.9], [13.6, 2.9]], [[13.1, 3.6], [14.0, 3.6]]].forEach(l => { g.beginPath(); g.moveTo(x(l[0][0]), y(l[0][1])); g.lineTo(x(l[1][0]), y(l[1][1])); g.stroke(); }); })); }
/* halbe Dicke des Flügels in Metern an der Stelle z, Tiefenanteil c: rund 6 % innen, 4,5 % an der Spitze */
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * (WING.te(z) - WING.le(z)) * lerp(0.060, 0.045, clamp((z - 1.75) / 3.6, 0, 1));
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const P_FUS = part('fuselage', 'airframe'), P_RAD = part('radome', 'airframe'), P_CHINE = part('chines', 'airframe'), P_INT = part('intakes', 'airframe'), P_BUMP = part('intake-bump', 'airframe'), P_DUCT = part('intake-ducts', 'airframe'), P_AFT = part('aft-fuselage', 'airframe'), P_CAN = part('canopy', 'airframe'), P_FIN = part('fins', 'airframe'), P_STRUC = part('structure', 'airframe');
const hull = (C, ds, mat, o) => new T.Mesh(loft(ds.map(d => ringOf(C, d)), Object.assign({ solid: true, uvf: planUV }, o)), mat);

/* ---------- Einlauf: gepfeilte Lippe mit der Spitze aussen oben, innen ohne Platte an der Beule des Rumpfs ---------- */
/* Lippe als Linienzug [d, y, z]: innen oben, Spitze, aussen, unten aussen, unten innen */
const LIP = [[4.72, 2.16, 1.00], [4.22, 2.02, 1.47], [4.56, 1.93, 1.675], [4.74, 1.36, 1.24], [5.0, 1.30, 0.70]], LN = [8, 4, 12, 8];
const bumpZ = (d, y) => 0.15 * Math.exp(-Math.pow((d - 4.72) / 0.52, 2) - Math.pow((y - 1.72) / 0.32, 2));                                // Beule am Rumpf vor dem Einlauf
/* Linienzug auf gleich viele Punkte je Abschnitt teilen */
const lipLine = L => { const R = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < LN[i]; k++) { const f = k / LN[i]; R.push(L[i].map((v, j) => lerp(v, L[i + 1][j], f))); } R.push(L[L.length - 1].slice()); return R; };
const LIPO = lipLine(LIP);
/* derselbe Linienzug auf der Verkleidung bei d = 6: Rumpfquerschnitt von der Schulter bis unten innen */
const C6 = (function () { const c = wideC(6.0), y = z => humpY(c, z); return lipLine([[6, y(0.98), 0.98], [6, y(1.47), 1.47], [6, c[1], c[3]], [6, c[2] + 0.02, c[6]], [6, c[2], 0.70]]).map(q => { if (q[1] > c[1] - 1e-6) q[1] = y(q[2]); else if (q[1] > c[2] + 0.021) q[2] = sideAt(wideC, 6, q[1]); else if (q[2] > c[6] - RC) { q[2] = Math.min(q[2], c[6] - RC); q[1] = c[2]; } return q; }); })();
const cowlP = (s, f, j) => { const a = LIPO[j], b = C6[j], e = sstep(0, 1, f); return V(X(lerp(a[0], b[0], f)), lerp(a[1], b[1], 0.35 * f + 0.65 * e), s * lerp(a[2], b[2], 0.35 * f + 0.65 * e)); };
/* Kanal: vom Umriss der Lippe über ein Oval zum halben Kreis vor dem Fan. [Mitte y, Mitte z, halbe Höhe, halbe Breite, Form] */
const ductC = curve([[5.0, 1.74, 1.22, 0.40, 0.42, 4], [5.6, 1.72, 1.24, 0.42, 0.37, 3], [6.2, 1.76, 1.12, 0.43, 0.36, 2.6], [6.9, 1.84, 0.86, 0.46, 0.36, 2.4], [7.6, 1.89, 0.52, 0.53, 0.38, 2.2], [8.25, 1.90, 0.30, 0.575, 0.36, 2]]), DM = 44;
const lipIn = (function () {                                                                                 // geschlossener Umriss an der Lippe, von der Mitte aus nach Winkeln abgetastet
  const L = LIPO.map(q => [q[0], q[1], q[2]]); for (let k = 1; k < 10; k++) { const f = k / 10, y = lerp(1.30, 2.16, f), d = lerp(5.0, 4.72, f); L.push([d, y, Math.max(0.7, sideAt(bodyC, d, y) - 0.01)]); }
  const cy = 1.74, cz = 1.24, out = []; for (let k = 0; k < DM; k++) { const a = k / DM * TAU, ca = Math.cos(a), sa = Math.sin(a); let best = null, bt = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], y1 = p[1] - cy, z1 = p[2] - cz, y2 = q[1] - cy, z2 = q[2] - cz, den = ca * (y2 - y1) - sa * (z2 - z1); if (Math.abs(den) < 1e-9) continue; const t = (z1 * (y2 - y1) - y1 * (z2 - z1)) / den, u = Math.abs(z2 - z1) > Math.abs(y2 - y1) ? (t * ca - z1) / (z2 - z1) : (t * sa - y1) / (y2 - y1); if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t > bt) { bt = t; best = lerp(p[0], q[0], u); } } out.push([best == null ? 4.7 : best, cy + sa * bt * 0.965, cz + ca * bt * 0.965]); }
  return out;
})();
function ductRing(s, f) {                                                                                    // f 0 an der Lippe bis 1 vor dem Fan
  const d = lerp(4.9, 8.27, f), c = ductC(Math.max(5, d)), R = []; for (let k = 0; k < DM; k++) {
    const a = k / DM * TAU, l = lipIn[k], e = 2 / c[4]; let y = c[0] + spow(Math.sin(a), e) * c[2], z = c[1] + spow(Math.cos(a), e) * c[3];
    const h = sstep(7.1, 8.25, d); if (h > 0) { y = lerp(y, 1.90 + 0.575 * Math.sin(a), h); z = lerp(z, Math.max(0.004, 0.575 * Math.cos(a)), h); } z = Math.max(z, 0.004);
    const g = sstep(0, 0.28, f), dd = lerp(l[0] + f * 3.4, d, g), w = f < 0.02 ? [lerp(l[1], y, g), lerp(l[2], z, g)] : inSkin(dd, lerp(l[1], y, g), lerp(l[2], z, g), c); R.push(V(X(dd), w[0], s * w[1]));
  } return R;
}
/* Kanalpunkt so weit zur Kanalmitte ziehen, dass er 4 cm unter der Aussenhaut liegt */
function inSkin(d, y, z, c) {
  const L = d >= 6 ? halfOf(wideC, d) : LIPO.map((q, j) => { const p = cowlP(1, clamp((d - q[0]) / (6 - q[0]), 0, 1), j); return [p.y, p.z]; }), cy = c[0], cz = c[1], dy = y - cy, dz = z - cz, r = Math.hypot(dy, dz); if (r < 1e-6) return [y, z]; let t = 9;
  for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1], ey = q[0] - p[0], ez = q[1] - p[1], den = dy * ez - dz * ey; if (Math.abs(den) < 1e-12) continue; const u = ((p[0] - cy) * ez - (p[1] - cz) * ey) / den, v = ((p[0] - cy) * dz - (p[1] - cz) * dy) / den; if (u > 0 && v >= -0.001 && v <= 1.001) t = Math.min(t, u); }
  const k = Math.min(1, Math.max(0.3, t - 0.04 / r)); return [cy + dy * k, cz + dz * k];
}
(function () {
  /* halbe Breite der Kanzel und Höhe über alles */
  const cz = curve([[1.80, 0.03, 2.40], [1.95, 0.20, 2.49], [2.1, 0.31, 2.598], [2.5, 0.47, 2.867], [2.9, 0.575, 3.06], [3.4, 0.62, 3.128], [3.86, 0.625, 3.141], [4.05, 0.56, 3.128], [4.18, 0.40, 3.10], [4.26, 0.22, 3.09]]); P_CAN.cz = cz;
  /* Radom und Bug. Über dem Cockpit, über und unter dem Hubgebläse bleibt die Haut offen */
  P_RAD.g.add(hull(bodyC, span(0, 1.55, 28, 1.7), MAT.body));
  const ds = span(1.55, 4.24, 54).concat([4.32], span(4.38, 5.94, 26), span(6.0, 6.8, 10)), m = ringOf(bodyC, 3).length, hh = halfOf(bodyC, 3).length;
  const hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2, k = j < hh - 1 ? j : m - 1 - j, h = halfOf(bodyC, d), z = (h[k][1] + h[k + 1][1]) / 2; if (k < NT) { if (d > 2.0 && d < 4.02 && z < Math.min(0.52, cz(d)[0] - 0.03)) return -1; if (d > HOLE.fan[0] && d < HOLE.fan[1] && z < HOLE.fan[2]) return -1; } else if (k >= NT + NSD && d > HOLE.vane[0] && d < HOLE.vane[1] && z < HOLE.vane[2]) return -1; if (d > 6.0) return -1; return 0; };
  P_FUS.g.add(new T.Mesh(loft(ds.map(d => ringOf(bodyC, d)), { uvf: planUV, mats: hole }), [MAT.body]));
  P_FUS.g.add(new T.Mesh(loft([0, 1].map(v => span(-1.0, 1.0, 60).map(z => V(X(6.0 + 0.02 * v), lerp(topAt(bodyC, 6.0, z), topAt(wideC, 6.0, z), v) - 0.002, z))), { open: true, uvf: planUV }), MAT.body));          // Naht zum breiten Rumpf schliessen
  /* Kante von der Nase bis zum Einlauf */
  [1, -1].forEach(s => P_CHINE.g.add(new T.Mesh(sweep(span(0.15, 4.5, 40).map(d => { const c = bodyC(d); return V(X(d), c[1], s * (c[3] + 0.002)); }), 0.010, 6), MAT.edge)));
  /* Einlaufkanal: vorn in der Farbe der Haut, nach innen dunkel */
  MAT.duct = new T.MeshStandardMaterial({ map: canvasTex(512, 8, (g, W, H) => { const l = g.createLinearGradient(0, 0, W, 0); [[4.2, '#565d61'], [5.0, '#43494d'], [6.2, '#25292c'], [7.4, '#1d2124'], [8.3, '#5c6266']].forEach(q => l.addColorStop(q[0] / PT.dl, q[1])); g.fillStyle = l; g.fillRect(0, 0, W, H); }), roughness: 0.6, metalness: 0.1, envMapIntensity: 0.25, side: T.DoubleSide });
  /* breiter Rumpf hinter den Einläufen */
  const wd = [6.0, 6.35].concat(span(6.70, 7.94, 14), span(8.05, 11.78, 34), span(11.88, 13.35, 16)), m2 = ringOf(wideC, 9).length, h2 = halfOf(wideC, 9).length;
  const open = (i, j) => { const d = (wd[i] + wd[i + 1]) / 2, k = j < h2 - 1 ? j : m2 - 1 - j, h = halfOf(wideC, d), z = (h[k][1] + h[k + 1][1]) / 2, dn = k >= NT + NSD; if (k < NT && d > HOLE.aux[0] && d < HOLE.aux[1] && z < HOLE.aux[2]) return -1; if (dn && d > HOLE.noz[0] && z < HOLE.noz[2]) return -1; if (dn && d > HOLE.bay[0] && d < HOLE.bay[1] && z > HOLE.bay[2] && z < HOLE.bay[3]) return -1; return d > 11.8 ? 1 : 0; };
  const wg = loft(wd.map(d => ringOf(wideC, d)), { uvf: planUV, mats: (i, j) => { const q = open(i, j); return q === 1 ? -1 : q; } }), ag = loft(wd.map(d => ringOf(wideC, d)), { uvf: planUV, mats: (i, j) => { const q = open(i, j); return q === 1 ? 0 : -1; } });
  P_FUS.g.add(new T.Mesh(wg, [MAT.body])); P_AFT.g.add(new T.Mesh(ag, [MAT.body]));
  /* Platte hinten um die Düse. Unten offen, damit die Düse nach unten schwenken kann */
  { const r = halfOf(wideC, 13.35).filter(q => q[0] > 1.62 || q[1] > 0.67), sh = new T.Shape(); r.forEach((p, i) => i ? sh.lineTo(p[1], p[0]) : sh.moveTo(p[1], p[0])); sh.lineTo(0.68, 1.62); for (let k = 0; k <= 16; k++) { const a = lerp(-0.42, PI / 2, k / 16); sh.lineTo(0.68 * Math.cos(a), 1.88 + 0.66 * Math.sin(a)); } const g1 = new T.ShapeGeometry(sh).rotateY(-PI / 2); [1, -1].forEach(s => { const m = mesh(g1.clone().scale(1, 1, s), MAT.g2, X(13.34), 0, 0); P_AFT.g.add(m); }); }
  /* Verkleidung um die Düse: verjüngt sich vom Rumpfende auf den Düsenring, Hinterkante gezackt, unten offen für die geschwenkte Düse */
  { const a0 = -0.42, a1 = PI + 0.42, NTZ = 13, tri = u => 1 - Math.abs(2 * ((u * NTZ) % 1) - 1), Psh = (u, v) => { const a = lerp(a0, a1, u), d = 13.30 + v * (0.27 + 0.07 * tri(u)), r = lerp(0.705, 0.588, Math.pow(v, 0.8)); return V(X(d), 1.88 + r * Math.sin(a), r * Math.cos(a)); }; P_AFT.g.add(new T.Mesh(surf(Psh, NTZ * 8, 6, { out: p => V(0, p.y - 1.88, p.z), uv: (u, v) => planUV(Psh(u, v)) }), MAT.body)); P_AFT.g.add(new T.Mesh(surf((u, v) => { const p = Psh(u, v), q = V(0, p.y - 1.88, p.z).normalize().multiplyScalar(-0.012); return p.add(q); }, NTZ * 8, 6, { out: p => V(0, 1.88 - p.y, -p.z) }), MAT.nozS)); }
  /* dunkles Band unter der Naht zwischen Einlaufverkleidung und Rumpf, damit dort nichts Helles durchscheint */
  P_INT.g.add(new T.Mesh(loft([5.86, 6.14].map(d => ringOf(wideC, d, -0.02)), { mats: (i, j) => { const n = ringOf(wideC, 6).length, hh = halfOf(wideC, 6).length, k = j < hh - 1 ? j : n - 1 - j; return k >= NT - 2 && k < NT + NSD + 3 ? 0 : -1; } }), [MAT.g2]));
  [1, -1].forEach(s => {
    /* Einlaufverkleidung und Lippe */
    P_INT.g.add(new T.Mesh(loft(span(0, 1, 18).map(f => LIPO.map((q, j) => cowlP(s, f, j))), { open: true, uvf: planUV }), MAT.body));
    P_INT.g.add(new T.Mesh(sweep(LIPO.map((q, j) => cowlP(s, 0, j)), 0.014, 8), MAT.edge)); P_INT.g.add(new T.Mesh(surf((u, v) => { const n = LIPO.length - 1, j = Math.min(n - 1, Math.floor(u * n)), f = u * n - j, a = cowlP(s, 0.0, j).lerp(cowlP(s, 0.0, j + 1), f), b = cowlP(s, 0.045, j).lerp(cowlP(s, 0.045, j + 1), f); return a.lerp(b, v).add(V(0, 0.002, s * 0.003)); }, 64, 1, { out: V(0, 0, s) }), MAT.edge));
    /* Kanal */
    P_DUCT.g.add(new T.Mesh(loft(span(0, 1, 40).map(f => ductRing(s, f)), { uvf: planUV }), MAT.duct));
    /* Beule: drückt die Luft am Rumpf vor dem Einlauf zusammen und schiebt die Grenzschicht zur Seite weg */
    P_BUMP.g.add(new T.Mesh(surf((u, v) => { const d = lerp(3.7, 5.35, u), y = lerp(1.26, 2.14, v), z = y < bodyC(d)[1] ? sideAt(bodyC, d, y) : bodyC(d)[3] * Math.pow(Math.max(0, 1 - Math.pow((y - bodyC(d)[1]) / (bodyC(d)[0] - bodyC(d)[1]), 1 / bodyC(d)[5])), 0.5); return V(X(d), y, s * (z + 0.003 + bumpZ(d, y) - 0.012 * (Math.pow(2 * v - 1, 8) + Math.pow(2 * u - 1, 8)))); }, 26, 18, { out: V(0, 0, s), uv: (u, v) => [lerp(3.7, 5.35, u) / PT.dl, 0.16] }), MAT.body));
    /* Träger des Höhenleitwerks neben der Düse */
    const bm = curve([[12.7, 2.30, 1.62, 0.86, 1.71], [13.35, 2.24, 1.68, 0.80, 1.69], [13.8, 2.17, 1.76, 0.78, 1.66], [14.24, 2.07, 1.93, 0.84, 1.55]]);
    P_AFT.g.add(new T.Mesh(loft(span(12.7, 14.24, 16).map(d => { const c = bm(d), ym = (c[0] + c[1]) / 2, zm = (c[2] + c[3]) / 2; const r = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; r.push(V(X(d), ym + spow(Math.sin(a), 0.75) * (c[0] - c[1]) / 2, s * (zm + spow(Math.cos(a), 0.6) * (c[3] - c[2]) / 2))); } return r; }), { solid: true, capA: true, capB: true, uvf: planUV }), MAT.body));
    /* Seitenflosse ohne das Ruder, mit Sockel */
    MAT.finM = MAT.finM || finMat(); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 1, 0, finCr), MAT.finM)); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 0.10, finCr, 1, 3), MAT.finM));
    P_FIN.g.add(new T.Mesh(loft(span(0, 1, 14).map(f => { const d = lerp(11.2, 13.95, f), w = 0.17 * Math.pow(Math.sin(PI * clamp(f, 0.02, 0.98)), 0.6), z = lerp(1.40, 1.44, f), r = []; for (let k = 0; k <= 10; k++) { const a = PI * k / 10; r.push(V(X(d), 2.02 + Math.sin(a) * w * 1.1, s * (z + Math.cos(a) * w))); } return r; }), { uvf: planUV }), MAT.body));
    const F = (u0, u1, c0, c1, k) => (a, b) => { const p = finP(s, lerp(u0, u1, b), lerp(c0, c1, k > 0 ? a : 1 - a), k * s); return p.addScaledVector(finN(s), k * s * 0.006); };
    MAT.tail = MAT.tail || textMat('VM', 256, 160); MAT.ser = MAT.ser || textMat('169 000', 512, 90); decal(P_FIN.g, F(0.60, 0.80, 0.24, 0.54, s), finN(s).multiplyScalar(s), MAT.tail); decal(P_FIN.g, F(0.16, 0.23, 0.40, 0.68, s), finN(s).multiplyScalar(s), MAT.ser);
    MAT.mar = MAT.mar || textMat('MARINES', 512, 100); decal(P_AFT.g, (u, v) => { const d = lerp(12.35, 13.35, s > 0 ? 1 - u : u), y = lerp(1.62, 1.82, v); return V(X(d), y, s * (sideAt(wideC, d, y) + 0.02)); }, V(0, 0, s), MAT.mar);
    /* Buckel auf der Schulter über den Fahrwerksschächten */
    P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(8.5, 10.1, u), z = lerp(1.24, 1.60, v), h = 0.04 * Math.pow(Math.sin(PI * u), 0.7) * Math.pow(Math.sin(PI * v), 0.8); return V(X(d), topAt(wideC, d, z) - 0.006 + h, s * z); }, 26, 10, { out: V(0, 1, 0), uv: (u, v) => [lerp(8.5, 10.1, u) / PT.dl, lerp(1.24, 1.60, v) / PT.z] }), MAT.body));
  });
  [1, -1].forEach(s => decal(P_FUS.g, (u, v) => { const d = lerp(2.62, 3.28, s < 0 ? u : 1 - u), y = lerp(1.42, 1.75, v); return V(X(d), y, s * (sideAt(bodyC, d, y) + 0.012)); }, V(0, 0, s), STAR));

  /* Kanzel: Haube mit innerem Bogen, vorn angeschlagen; Rahmen mit gezackter Kante hinten */
  const ringP = (d, a, off) => { const c = cz(d), y0 = topAt(bodyC, d, c[0]) - 0.012; return V(X(d), y0 + Math.pow(Math.sin(a), 0.86) * (c[1] - y0 + off), Math.cos(a) * (c[0] + off)); };
  const ring = (d, off, n) => { const R = []; for (let k = 0; k <= n; k++) R.push(ringP(d, PI * k / n, off)); return R; };
  CANO.position.set(X(1.95), 2.36, 0); P_CAN.g.add(CANO); const q = new T.Group(); q.position.copy(CANO.position).negate(); CANO.add(q);
  /* Scheibe in zwei Durchgängen: zuerst die abgewandte Innenseite, dann die Aussenseite. So bleibt die dunkel getönte Haube sauber, ohne Streifen */
  MAT.glassB = MAT.glass.clone(); MAT.glassB.userData = { glass: true }; Object.defineProperty(MAT.glass, 'opacity', { get() { return this._op; }, set(v) { this._op = v; MAT.glassB.opacity = v * 0.5; } }); MAT.glass.opacity = 0.62;
  { const gg = loft(span(1.81, 4.17, 60).map(d => ring(d, 0, 44)), { open: true }), up = gg.attributes.normal.getY(30 * 45 + 22) > 0; MAT.glass.side = up ? T.FrontSide : T.BackSide; MAT.glassB.side = up ? T.BackSide : T.FrontSide; const gb = new T.Mesh(gg, MAT.glassB); gb.renderOrder = 3; gb.raycast = function () {}; q.add(gb); const gl = new T.Mesh(gg, MAT.glass); gl.renderOrder = 4; q.add(gl); }
  /* Rahmen der Haube in Rumpffarbe: Band über dem Süll, vorn und hinten breiter mit gezackter Kante; innen der kräftige Bügel vor dem Piloten */
  { const tri = v => 1 - Math.abs(2 * ((v * 5) % 1) - 1), FR = (P, nu, nv) => q.add(new T.Mesh(surf(P, nu, nv, { out: p => V(0, p.y - 2.2, p.z), uv: (u, v) => planUV(P(u, v)) }), MAT.body));
    [0, 1].forEach(sd => FR((u, v) => { const d = lerp(1.95, 4.06, u), c = cz(d), h = c[1] - topAt(bodyC, d, c[0]) + 0.012, a = Math.asin(Math.min(1, Math.pow(Math.min(1, 0.075 / h), 1 / 0.86))) * v; return ringP(d, sd ? PI - a : a, 0.012); }, 60, 3));
    FR((u, v) => ringP(lerp(1.812, 2.0 + 0.07 * tri(v), u), PI * v, 0.012), 4, 80); FR((u, v) => ringP(lerp(3.98 - 0.08 * tri(v), 4.17, u), PI * v, 0.012), 4, 80);
    const bow = []; for (let k = 0; k <= 40; k++) { const a = PI * k / 40; bow.push([ringP(2.95, a, -0.008), ringP(3.07, a, -0.008), ringP(3.05, a, -0.075), ringP(2.97, a, -0.075)]); } q.add(new T.Mesh(loft(bow), MAT.linerD));
    /* feine Sprengschnur in der Scheibe über dem Piloten: Sie trennt die Haube vor dem Ausschuss */
    const CORD = M(0xb9b29a, { roughness: 0.6 }), line = pts => q.add(new T.Mesh(sweep(pts, 0.0035, 5), CORD)); line(span(3.14, 3.92, 16).map(d => ringP(d, PI / 2, -0.006))); [0.62, -0.62].forEach(o => line(span(3.14, 3.86, 14).map(d => ringP(d, PI / 2 + o, -0.006)))); [3.14, 3.86].forEach(d => line(span(-0.62, 0.62, 14).map(o => ringP(d, PI / 2 + o, -0.006)))); }
  q.add(new T.Mesh(loft(span(4.10, 4.26, 6).map(d => ring(d, 0.005, 36)), { open: true }), MAT.g2));
  const rim = s => span(1.82, 4.2, 50).map(d => { const c = cz(d); return V(X(d), topAt(bodyC, d, c[0]) - 0.004, s * c[0]); }); [1, -1].forEach(s => { q.add(new T.Mesh(surf((u, v) => { const d = lerp(1.83, 4.18, u), w = cz(d)[0], z = w + lerp(-0.045, 0.035, v); return V(X(d), topAt(bodyC, d, z) + 0.008, s * z); }, 60, 3, { out: V(0, 1, 0) }), MAT.edge)); q.add(new T.Mesh(sweep(rim(s), 0.016, 6), MAT.g2)); });

  /* Struktur: Spanten, Hauptspanten mit Flügelanschluss, Längsträger, Holme. Um Hubgebläse und Düse bleiben sie offen */
  const Fr = (C, d, r, mat) => { let p = ringOf(C, d, -0.05); const zm = C(d)[3] - 0.10; p.forEach(q => { q.z = clamp(q.z, -zm, zm); }); if (C === bodyC && d > 1.9 && d < 4.1) p = p.filter(q => q.y < C(d)[1] + 0.25 || Math.abs(q.z) > 0.6); else p.push(p[0].clone()); if (C === wideC && d > 11.8) p = p.filter(q => q.y > 1.7 || Math.abs(q.z) > 0.7); const segs = [[]]; p.forEach((q, i) => { if (i && q.distanceTo(p[i - 1]) > 0.9) segs.push([]); segs[segs.length - 1].push(q); }); segs.forEach(l => { if (l.length > 2) P_STRUC.g.add(new T.Mesh(sweep(l, r, 5), mat)); }); };
  [1.7, 2.2, 2.8, 3.4, 4.0, 4.27, 5.99].forEach(d => Fr(bodyC, d, 0.014, MAT.alu)); [6.5, 8.1].forEach(d => Fr(wideC, d, 0.018, MAT.alu)); [8.9, 9.7, 10.5, 11.3].forEach(d => { Fr(wideC, d, 0.034, MAT.titan); [1, -1].forEach(s => { const a = (d - 8.9) / 2.4, e = z => lerp(WING.h1(z) + 0.08, WING.h2(z) - 0.08, a); P_STRUC.g.add(rod(V(X(d), 1.99, s * 1.72), V(X(e(4.9)), WING.y(4.9), s * 4.9), 0.034, a > 0.2 && a < 0.8 ? MAT.titan : MAT.kase, 8, 0.015)); }); });
  [12.3, 13.1].forEach(d => Fr(wideC, d, 0.024, MAT.titan)); [1, -1].forEach(s => { P_STRUC.g.add(new T.Mesh(sweep(span(1.0, 5.9, 24).map(d => V(X(d), bodyC(d)[1] - 0.03, s * (bodyC(d)[3] - 0.06))), 0.016, 5), MAT.alu)); P_STRUC.g.add(rod(V(X(11.3), 1.9, s * 1.66), V(X(14.1), 2.0, s * 1.2), 0.04, MAT.titan, 8, 0.03)); [2.5, 3.4, 4.2].forEach(z => P_STRUC.g.add(rod(V(X(WING.h1(z)), WING.y(z), s * z), V(X(WING.h2(z)), WING.y(z), s * z), 0.011, MAT.kase, 6))); });
})();
