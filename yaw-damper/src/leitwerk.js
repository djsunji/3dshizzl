// Leitwerk-Lackierung für dieses Modell (Dejan, 23.12.2026: «Logo nicht schön auf tail»): statt Ring und AR-Monogramm zwei geschwungene
// Bänder, die aus dem hellblauen Rumpfband aufsteigen, und ein gefalteter weisser Pfeil, der wie ein A und wie ein Flugzeug aussieht.
// Text der Funktion finArt, den build.js in beide Flugzeugauszüge einsetzt. Alles in Metern der Seitenansicht: x nach hinten, h ab Flossenfuss.
module.exports = `function finArt(q, N, V, L, navy) {
  const k = N / L.span, X = x => N / 2 + (x - L.xc) * k, Y = h => N / 2 - (V.base + h - L.yc) * k, at = (c, u) => { const h = u * V.H, a = V.leL(h); return [X(a + (V.te(h) - a) * c), Y(h)]; };
  const deep = q.createLinearGradient(0, Y(0), 0, Y(V.H)); deep.addColorStop(0, navy); deep.addColorStop(0.35, navy); deep.addColorStop(1, '#10276b'); q.fillStyle = deep; q.fillRect(0, 0, N, N);
  // Band: unten schmal am Fuss, oben breit zur Hinterkante hinaus; a, b = Ränder als kubische Kurven in Anteilen von Tiefe und Höhe
  const band = (a, b, c0, c1) => { const A = a.map(p => at(p[0], p[1])), B = b.map(p => at(p[0], p[1])), g = q.createLinearGradient(A[0][0], A[0][1], A[3][0], A[3][1]); g.addColorStop(0, c0); g.addColorStop(1, c1); q.fillStyle = g; q.beginPath(); q.moveTo(A[0][0], A[0][1]); q.bezierCurveTo(A[1][0], A[1][1], A[2][0], A[2][1], A[3][0], A[3][1]); q.lineTo(B[3][0], B[3][1]); q.bezierCurveTo(B[2][0], B[2][1], B[1][0], B[1][1], B[0][0], B[0][1]); q.closePath(); q.fill(); };
  band([[-0.25, -0.04], [0.35, 0.02], [0.8, 0.14], [1.15, 0.46]], [[-0.25, -0.04], [0.45, -0.03], [0.85, 0.04], [1.15, 0.22]], '#0657c4', '#1f7cf0');
  band([[-0.1, -0.04], [0.5, -0.04], [0.88, 0.0], [1.15, 0.165]], [[-0.1, -0.04], [0.5, -0.05], [0.9, -0.03], [1.15, 0.06]], '#3d97ff', '#6fb4ff');
  // Zeichen: gefalteter Pfeil, Spitze nach vorn oben; Einheiten = halbe Höhe, gedreht mit der Pfeilung der Flosse
  const m = at(0.49, 0.585), s = V.H * 0.142 * k, w = 0.50, R = (x, y) => [m[0] + (x * Math.cos(w) - y * Math.sin(w)) * s, m[1] - (x * Math.sin(w) + y * Math.cos(w)) * s], poly = (P, c) => { q.fillStyle = c; q.beginPath(); P.forEach((p, i) => { const r = R(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.closePath(); q.fill(); };
  poly([[0, 1.15], [-0.80, -0.95], [-0.04, -0.42]], '#ffffff'); poly([[0, 1.15], [0.80, -0.95], [0.04, -0.42]], '#3d97ff');
}`;
