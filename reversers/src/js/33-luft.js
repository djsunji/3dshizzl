// Luft um den Flügelschnitt mit Klappe und Spoiler, live gerechnet: Gitter-Boltzmann D2Q9 mit Wirbelzähigkeit nach Smagorinsky
// (Rechenkern aus widerstand/src/js/05-rechnen.js). Die Haut läuft dort mit, wo die wirkliche, viel dünnere Grenzschicht anliegen würde;
// hinter einem ausgefahrenen Spoiler nicht mehr. Bild und Verhalten stimmen, Kräfte werden hier nicht abgelesen.
const LOW = matchMedia('(pointer: coarse)').matches;
const AIR = (() => {
  const xs = LOW ? 62 : 84, NX = Math.round(xs * 3.5), NY = Math.round(xs * 1.55), N = NX * NY, U0 = 0.1, OX = Math.round(xs * 0.92), OY = Math.round(xs * 0.74);
  const w = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], cx = [0, 1, 0, -1, 0, 1, -1, -1, 1], cy = [0, 0, 1, 0, -1, 1, 1, -1, -1];
  let F = Array.from({ length: 9 }, () => new Float32Array(N)), G = Array.from({ length: 9 }, () => new Float32Array(N)); const e = new Float32Array(N), wx = new Float32Array(N), wy = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N), sp = new Float32Array(NX);
  const eq = (i, r, x, y) => { const c = cx[i] * x + cy[i] * y; return w[i] * r * (1 + 3 * c + 4.5 * c * c - 1.5 * (x * x + y * y)); }, f0 = cx.map((_, i) => eq(i, 1, U0, 0));
  for (let x = 0; x < NX; x++) sp[x] = 0.5 + 0.012 + 0.15 * (1 - smooth(x, 0, NX * 0.12)) + 0.35 * smooth(x, NX * 0.86, NX);
  const clear = () => { for (let i = 0; i < 9; i++) { F[i].fill(f0[i]); G[i].fill(f0[i]); } ux.fill(U0); uy.fill(0); }; clear();
  const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  // Körper: [[Umriss, gleiten(x, y, oben) → Anteil der Anströmung]], Umriss in Sehnenlängen ab der Flügelnase
  function set(L) {
    e.fill(0); wx.fill(0); wy.fill(0);
    for (const [P, sl] of L) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let y = 1; y < NY - 1; y++) for (let x = 1; x < NX - 1; x++) { const X = (x - OX) / xs, Y = (y - OY) / xs; if (X < x0 - 0.02 || X > x1 + 0.02 || Y < y0 - 0.02 || Y > y1 + 0.02) continue; let c = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (inP(P, X + ((a + 0.5) / 3 - 0.5) / xs, Y + ((b + 0.5) / 3 - 0.5) / xs)) c++; if (!c) continue; const k = y * NX + x; e[k] = Math.max(e[k], c / 9); if (!sl || c === 9) continue;
        let m = 9, tx = 1, ty = 0, up = true; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1e-9, u = clamp(((X - a[0]) * dx + (Y - a[1]) * dy) / l, 0, 1), d = Math.hypot(X - a[0] - u * dx, Y - a[1] - u * dy); if (d < m) { m = d; const q = Math.sqrt(l), s = dx < 0 ? -1 : 1; tx = dx / q * s; ty = dy / q * s; up = dx > 0; } }
        const v = sl(X, Y, up) * U0; wx[k] = v * tx; wy[k] = v * ty; } } }
  let n = 0;
  function step() {
    const vi = U0 * 0.005 * Math.sin(n * 0.0071); for (let i = 1; i < 9; i++) if (cy[i] && cx[i] > 0) { const h = eq(i, 1, U0, vi), g = F[i]; for (let y = 0; y < NY; y++) g[y * NX] = h; }
    const [a0, a1, a2, a3, a4, a5, a6, a7, a8] = F, [b0, b1, b2, b3, b4, b5, b6, b7, b8] = G; let sum = 0;
    for (let y = 1; y < NY - 1; y++) for (let x = 1, k = y * NX + 1; x < NX - 1; x++, k++) {
      const g0 = a0[k], g1 = a1[k - 1], g2 = a2[k - NX], g3 = a3[k + 1], g4 = a4[k + NX], g5 = a5[k - 1 - NX], g6 = a6[k + 1 - NX], g7 = a7[k + 1 + NX], g8 = a8[k - 1 + NX];
      const r = g0 + g1 + g2 + g3 + g4 + g5 + g6 + g7 + g8, z = e[k]; let u = (g1 - g3 + g5 - g6 - g7 + g8) / r, v = (g2 - g4 + g5 + g6 - g7 - g8) / r; const gl = z > 0 && z < 1 && (wx[k] !== 0 || wy[k] !== 0); if (gl) { u += (wx[k] - u) * z; v += (wy[k] - v) * z; } const s2 = u * u + v * v; if (s2 > 0.07) { const q = Math.sqrt(0.07 / s2); u *= q; v *= q; } ux[k] = u; uy[k] = v;
      const xx = g1 + g3 + g5 + g6 + g7 + g8 - r / 3 - r * u * u, yy = g2 + g4 + g5 + g6 + g7 + g8 - r / 3 - r * v * v, xy = g5 - g6 + g7 - g8 - r * u * v, Q = Math.sqrt(xx * xx + yy * yy + 2 * xy * xy);
      const t0 = sp[x], ta = 0.5 * (t0 + Math.sqrt(t0 * t0 + 18 * 1.414 * 0.012 * Q / r)), m = 1 - 1 / ta, q = 1 - 1.5 * (u * u + v * v), A = 4.5 * m, u3 = 3 * u, v3 = 3 * v, r9 = r / 9, r36 = r / 36, X1 = A * (xx * 2 / 3 - yy / 3) / 9, Y1 = A * (yy * 2 / 3 - xx / 3) / 9, Z = -A * (xx + yy) / 3 * 4 / 9, dg = A * (xx + yy) * 2 / 3 / 36, dx = A * 2 * xy / 36, p = u3 + v3, s = u3 - v3;
      let h0 = 4 * r9 * q + Z, h1 = r9 * (q + u3 + 0.5 * u3 * u3) + X1, h3 = r9 * (q - u3 + 0.5 * u3 * u3) + X1, h2 = r9 * (q + v3 + 0.5 * v3 * v3) + Y1, h4 = r9 * (q - v3 + 0.5 * v3 * v3) + Y1, h5 = r36 * (q + p + 0.5 * p * p) + dg + dx, h7 = r36 * (q - p + 0.5 * p * p) + dg + dx, h8 = r36 * (q + s + 0.5 * s * s) + dg - dx, h6 = r36 * (q - s + 0.5 * s * s) + dg - dx;
      if (z > 0 && !gl) { const y1 = 1 - z; h0 = y1 * h0 + z * g0; h1 = y1 * h1 + z * g3; h3 = y1 * h3 + z * g1; h2 = y1 * h2 + z * g4; h4 = y1 * h4 + z * g2; h5 = y1 * h5 + z * g7; h7 = y1 * h7 + z * g5; h6 = y1 * h6 + z * g8; h8 = y1 * h8 + z * g6; ux[k] *= y1; uy[k] *= y1; }
      b0[k] = h0; b1[k] = h1; b2[k] = h2; b3[k] = h3; b4[k] = h4; b5[k] = h5; b6[k] = h6; b7[k] = h7; b8[k] = h8; if (!(k & 1023)) sum += r;
    }
    for (let i = 0; i < 9; i++) { const g = G[i]; for (let y = 0; y < NY; y++) { g[y * NX] = f0[i]; g[y * NX + NX - 1] = g[y * NX + NX - 2]; } for (let x = 0; x < NX; x++) { g[x] = f0[i]; g[(NY - 1) * NX + x] = f0[i]; } }
    const t = F; F = G; G = t; n++; if (!(sum < 1e4 && sum > 0)) clear();   // Notbremse, falls die Rechnung ausreisst
  }
  function vel(x, y, out) { let i = x | 0, j = y | 0; i = i < 0 ? 0 : i > NX - 2 ? NX - 2 : i; j = j < 0 ? 0 : j > NY - 2 ? NY - 2 : j; const u = x - i, v = y - j, k = j * NX + i, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v; out[0] = ux[k] * a + ux[k + 1] * b + ux[k + NX] * c + ux[k + NX + 1] * d; out[1] = uy[k] * a + uy[k + 1] * b + uy[k + NX] * c + uy[k + NX + 1] * d; }
  return { xs, NX, NY, U: U0, OX, OY, e, set, step, vel, clear };
})();

/* ---------- Flügelschnitt der A321neo in der Mitte der Spoiler (9 m neben der Rumpfmitte) ---------- */
// Alles in Sehnenlängen ab der Nase, um den Anstellwinkel beim Rollen gedreht. sp: Spoilerwinkel in Grad
const SEC = (() => {
  const nac = f => 5 * (0.2969 * Math.sqrt(f) - 0.126 * f - 0.3516 * f * f + 0.2843 * f ** 3 - 0.1036 * f ** 4) * 0.113, cam = f => 0.072 * f * (1 - f), yU = f => cam(f) + nac(f), yL = f => cam(f) - nac(f), cs = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, 0.5 - 0.5 * Math.cos(i / n * Math.PI)));
  const rot = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c + y * s, o[1] - x * s + y * c]; }, AL = 2.2 * DEG, all = P => P.map(p => rot(p, [0.4, 0], AL)), F0 = 0.69, F1 = 0.746, H = 0.581;
  const nose = (x0, x1, up, lo, n) => { const c = lerp(lo(x0 + 0.05), up(x0 + 0.05), 0.42), e = x => Math.sqrt(1 - (1 - clamp((x - x0) / 0.09, 0, 1)) ** 2); return { U: cs(x0, x1, n).map(x => [x, c + (up(x) - c) * e(x)]), L: cs(x0, x1, n).map(x => [x, c + (lo(x) - c) * e(x)]) }; };
  // Umrisse laufen oben von vorn nach hinten, unten zurück
  const m = nose(0.035, F1, f => yU(f) - 0.003 * (1 - smooth(f, 0.1, 0.16)), yL, 30), main = all(m.U.concat(m.L.filter(p => p[0] < F0 - 0.01).reverse()));
  const sl = [...cs(0, 0.145, 14).map(f => [f, yU(f)]), [0.145, yU(0.145) - 0.004], [0.10, 0.030], [0.06, 0.008], [0.045, -0.018], ...cs(0, 0.04, 8).reverse().map(f => [f, yL(f)])], slat = all(sl.map(p => rot(p, [0.145, yU(0.145)], -27 * DEG)).map(p => [p[0] - 0.092, p[1] - 0.020]));
  const fl = nose(F0, 1, f => yU(f) - 0.018 * (1 - smooth(f, F0, 0.84)), yL, 18), flap = all(fl.U.concat(fl.L.slice().reverse()).map(p => rot(p, [F0 + 0.05, 0.03], 25 * DEG)).map(p => [p[0] + 0.062, p[1] - 0.018]));
  const spo = a => { const h = [H, yU(H) + 0.004], L = 0.165, g = Math.atan2(yU(F1) - yU(H), F1 - H), P = [[0, 0.004], [L, 0.0], [L, -0.007], [0, -0.010]]; return all(P.map(p => rot([h[0] + p[0], h[1] + p[1]], h, -(g + a * DEG)))); };
  return { main, slat, flap, spo, hinge: rot([H, yU(H)], [0.4, 0], AL), CH: 3.41 };
})();
function airBodies(a) {
  const d = smooth(a, 3, 14), hx = SEC.hinge[0];
  return [[SEC.slat, () => 1.0], [SEC.main, (x, y, up) => up ? lerp(1.3, 1.3 * (1 - smooth(x, hx - 0.16, hx)), d) : 0.75], [SEC.flap, (x, y, up) => up ? 1.35 * (1 - d) : 0.7 * (1 - 0.6 * d)], [SEC.spo(a), a < 3 ? () => 1.3 : null]];
}
