// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Bodenresonanz.
// Rumpf als starrer Körper (vor, hoch, seitlich, Rollen, Nicken) auf drei oder vier Federbeinen mit Dämpfer, die nur drücken und nicht ziehen, mit Haftreibung am Boden.
// Darauf der Rotor: jedes Blatt schwenkt an seinem Gelenk in der Rotorebene (Fliehkraft, Schwenkdämpfer, Anschlag). Beide wirken über die Kräfte in der Nabe
// aufeinander; Aufschaukeln, Abklingen und der gefährliche Drehzahlbereich entstehen aus diesen Gleichungen (Theorie: Coleman und Feingold, NACA Report 1351).
// Dieselben Gleichungen linearisiert (Mehrblattkoordinaten, 12 Zustände) geben Eigenfrequenzen und Wachstum für die Diagramme.
// Herkunft: Masse, Radius, Drehzahl, Nabenhöhe, Spur und Lage der Gelenke aus den Vollmodellen im Repo; UH-60 Trägheiten aus NASA GenHel.
// Lehrwerte: Trägheiten der anderen, Federn und Dämpfer von Fahrwerk und Schwenkgelenk, Reibung, Anschläge, Bruchgrenze.
// Zeichen: x vor, y hoch, z rechts (m); ph rollt nach rechts, th Nase hoch (rad); ze > 0: das Blatt eilt vor.
const G = 9.81, KTM = 0.514444, FTM = 0.3048, D2 = Math.PI / 180, ZPI = 2 * Math.PI;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// el: Schwenkgelenk ab Mastmitte (m), Ke: elastische Rückstellung des Schwenkens als Anteil von I·om² (H125), cz: Dämpfung des Schwenkens (Anteil der kritischen bei om),
// P: Aufstandspunkte [x, z], k: Federrate je Bein (N/m), dg: Dämpfungsgrad des Hebens, kt: seitliche Steife je Bein, hart: Faktor der Feder, wenn das Federbein nicht einfedert
const ART = {
  h300: { id: 'schweizer-300c', n: 'Schweizer 300C', k: '300C', rad: false, N: 3, R: 4.09, el: 0.235, mb: 14.5, om: 49.3, m: 930, Ix: 330, Iy: 1000, hub: 2.658, cg: 1.1, dir: 1, Ke: 0, cz: 0.32, P: [[0.62, -1.0], [0.62, 1.0], [-0.47, -1.0], [-0.47, 1.0]], k: 130e3, dg: 0.32, kt: 400e3, hart: 7, stop: 9, sat: 0.1 },
  uh60: { id: 'uh-60', n: 'Sikorsky UH-60L', k: 'UH-60', rad: true, N: 4, R: 8.18, el: 0.381, mb: 105, om: 27.02, m: 7900, Ix: 7632, Iy: 54200, hub: 3.51, cg: 1.5, dir: 1, Ke: 0, cz: 0.34, P: [[1.6, -1.37], [1.6, 1.37], [-7.2, 0]], k: 600e3, dg: 0.3, kt: 900e3, hart: 4, stop: 9, sat: 0.1 },
  h125: { id: 'h125', n: 'Airbus H125', k: 'H125', rad: false, N: 3, R: 5.345, el: 0.2, mb: 34, om: 40.8, m: 2100, Ix: 1100, Iy: 4000, hub: 3.14, cg: 1.4, dir: -1, Ke: 0.325, cz: 0.09, P: [[1.0, -1.1], [1.0, 1.1], [-0.7, -1.1], [-0.7, 1.1]], k: 150e3, dg: 0.3, kt: 900e3, hart: 1.6, stop: 7, sat: 0.1 },
  r44: { id: 'r44', n: 'Robinson R44', k: 'R44', rad: false, N: 2, R: 5.03, el: 0, mb: 23, om: 42.7, m: 1088, Ix: 420, Iy: 1500, hub: 3.15, cg: 1.3, dir: 1, Ke: 0, cz: 0, starr: true, P: [[0.9, -1.055], [0.9, 1.055], [-0.6, -1.055], [-0.6, 1.055]], k: 150e3, dg: 0.15, kt: 500e3, hart: 4, stop: 0, sat: 1 },
};
const KEYS_A = ['h300', 'uh60', 'h125', 'r44'];
for (const k in ART) { const a = ART[k], L = a.R - a.el; a.key = k; a.S = a.mb * L / 2; a.I = a.mb * L * L / 3; a.h = a.hub - a.cg; a.nu = a.starr ? 0 : Math.sqrt(a.S * a.el / a.I + a.Ke); }
/* Umgebung einer Rechnung. o.lag: Schwenkdämpfer (1 = gut), o.one: nur ein Blatt mit totem Dämpfer, o.gear: Dämpfer im Fahrwerk (1 = gut), o.hart: 0 … 1 = Federbein federt nicht mehr ein */
function envOf(o) {
  const a = ART[o.heli], k = a.k * lerpR(1, a.hart, o.hart || 0), kg = a.P.length * a.k, c0 = 2 * a.dg * Math.sqrt(kg * a.m) / a.P.length, cz0 = 2 * a.cz * a.nu * a.I * a.om;
  const px = a.P.reduce((s, p) => s + p[0], 0) / a.P.length, last = a.P.length === 3 ? [0.5 * 7.2 / 8.8, 0.5 * 7.2 / 8.8, 1.6 / 8.8] : a.P.map(p => { const v = a.P.map(q => q[0]), f = Math.max(...v), r = Math.min(...v); return (p[0] === f ? -r / (f - r) : f / (f - r)) / 2; });
  const kv = last.map(l => k * (a.P.length === 3 ? l * 3 : 1)), e = { a, W: a.m * G, k: kv, c: last.map(l => c0 * (o.gear === undefined ? 1 : o.gear) * (a.P.length === 3 ? l * 3 : 1)), kt: a.kt, ct: 0.04 * 2 * Math.sqrt(a.kt * a.m / 4), cz: [...Array(a.N)].map((_, i) => cz0 * (o.one ? (i ? 1 : 0) : o.lag === undefined ? 1 : o.lag)), mu: 0.7, last, Kz: a.Ke * a.I * a.om * a.om, stop: a.stop * D2 };
  e.y0 = last.map((l, i) => l * e.W / kv[i]); return e;
}
const NEW = a => ({ t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ph: 0, th: 0, p: 0, q: 0, psi: 0.5, nr: 1, co: 0, ze: Array(a.N).fill(0), dz: Array(a.N).fill(0), F: a.P.map(() => 0), an: a.P.map(() => null), stoss: 0, T: 0, HF: [0, 0], dmg: 0 });
// Schub: Blatthebel 0 … 1 (0.62 = Schweben bei 100 %); die Drehzahl zählt im Quadrat
const thr = (e, s) => e.W * Math.min(1.25, s.co / 0.62) * s.nr * s.nr;
const _ax = [], _u = [], _w = [];
function step(s, u, e, dt) {
  const a = e.a, N = a.N, nrT = u.nr === undefined ? 1 : u.nr; s.nr += clampR(nrT - s.nr, -(u.br || 0.11) * dt, (u.up || 0.3) * dt); s.co += clampR(u.co - s.co, -(u.cd || 1.2) * dt, (u.cu || 1.6) * dt);
  const om = a.om * s.nr, cp = Math.cos(s.ph), sp = Math.sin(s.ph), ct = Math.cos(s.th), st = Math.sin(s.th); let Fx = 0, Fy = -e.W, Fz = 0, Mp = 0, Mt = 0;
  // Fahrwerk: Lage der Aufstandspunkte gegenüber dem Schwerpunkt
  let boden = 0; for (let i = 0; i < a.P.length; i++) {
    const [px, pz] = a.P[i], rx = px * ct + a.cg * st, rz = pz * cp - a.cg * sp, ry = -a.cg * cp * ct - pz * sp + px * st, y = s.y + a.cg + ry, x = s.x + rx, z = s.z + rz, vy = s.vy - s.p * rz + s.q * rx, vx = s.vx - s.q * ry, vz = s.vz + s.p * ry, d = e.y0[i] - y; let N1 = 0;
    if (d > 0) N1 = Math.max(0, e.k[i] * d + (d > 0.16 ? (d - 0.16) * e.k[i] * 4 : 0) - e.c[i] * vy); s.F[i] = N1;
    if (N1 > 0) { boden++; if (!s.an[i]) s.an[i] = [x, z]; const f = a.P.length === 3 ? e.last[i] * 4 : 1; let hx = -e.kt * f * (x - s.an[i][0]) - e.ct * f * vx, hz = -e.kt * f * (z - s.an[i][1]) - e.ct * f * vz; const H = Math.hypot(hx, hz), m = e.mu * N1; if (H > m) { hx *= m / H; hz *= m / H; s.an[i] = [x + (hx + e.ct * f * vx) / (e.kt * f), z + (hz + e.ct * f * vz) / (e.kt * f)]; }
      Fx += hx; Fz += hz; Fy += N1; Mp += ry * hz - rz * N1; Mt += rx * N1 - ry * hx; } else s.an[i] = null;
  }
  s.gnd = boden;
  // Schub, in der Luft hält der Pilot Lage und Ort
  const T = thr(e, s); s.T = T; Fx += -T * st; Fz += T * sp; Fy += T * cp * ct;
  { const luft = 1 - Math.min(1, boden / 2), g = Math.min(1, T / e.W); Mp += -a.Ix * g * (2.2 * s.p + luft * (9 * s.ph + 2.0 * (u.free ? 0 : 1) * (0.5 * s.z + 0.8 * s.vz))); Mt += -a.Iy * g * (2.2 * s.q + luft * (9 * s.th - 2.0 * (u.free ? 0 : 1) * (0.5 * s.x + 0.8 * s.vx))); if (luft && u.vy !== undefined) Fy += luft * a.m * 2.6 * (u.vy - s.vy); }
  if (u.push) Fz += u.push;
  // Blätter: Ebene (X nach vorn, Y so, dass der Winkel mit der Drehung wächst). Nabe H = Schwerpunkt + h; I·ze'' = −S (t·H'') − S el om² sin ze − K ze − C ze' − Anschlag
  let bx = 0, by = 0, axx = 0, axy = 0, ayy = 0; if (!a.starr) for (let i = 0; i < N; i++) {
    const al = s.psi + i * ZPI / N, b = al + s.ze[i], cx = Math.cos(b), cy = Math.sin(b), w2 = (om + s.dz[i]) ** 2, q0 = -a.S * a.el * om * om * Math.sin(s.ze[i]) - e.Kz * s.ze[i] - e.cz[i] * s.dz[i] / Math.sqrt(1 + (s.dz[i] / a.sat) ** 2), u0 = Math.abs(s.ze[i]) - e.stop; let m = q0; if (u0 > 0) { m -= Math.sign(s.ze[i]) * u0 * a.I * 2.2e3 + s.dz[i] * a.I * 9; }
    _ax[i] = m / a.I; const cx0 = Math.cos(al), cy0 = Math.sin(al); bx += a.S * (w2 * cx + _ax[i] * cy) + a.mb * a.el * om * om * cx0; by += a.S * (w2 * cy - _ax[i] * cx) + a.mb * a.el * om * om * cy0; const g = a.S * a.S / a.I; axx += g * cy * cy; axy -= g * cx * cy; ayy += g * cx * cx; _u[i] = cx; _w[i] = cy;
  }
  // Beschleunigung der Nabe: X'' = x'' − h th'', Y'' = −dir (z'' + h ph''); Kraft der Blätter auf die Nabe: B + Axx·H''
  const D = -a.dir, h = a.h, mx = 1 / a.m + h * h / a.Iy, mz = 1 / a.m + h * h / a.Ix, a0x = Fx / a.m - h * Mt / a.Iy, a0y = D * (Fz / a.m + h * Mp / a.Ix);
  // H'' = a0 + mm·(B + A H'')  →  (1 − mm A) H'' = a0 + mm B
  const m11 = 1 - mx * axx, m12 = -mx * axy, m21 = -mz * axy, m22 = 1 - mz * ayy, r1 = a0x + mx * bx, r2 = a0y + mz * by, det = m11 * m22 - m12 * m21, Hx = (r1 * m22 - m12 * r2) / det, Hy = (m11 * r2 - m21 * r1) / det, fx = bx + axx * Hx + axy * Hy, fy = by + axy * Hx + ayy * Hy; s.HF[0] = fx; s.HF[1] = D * fy;
  if (!a.starr) for (let i = 0; i < N; i++) { const acc = _ax[i] - a.S / a.I * (-_w[i] * Hx + _u[i] * Hy); s.dz[i] += acc * dt; s.ze[i] += s.dz[i] * dt; }
  Fx += fx; Fz += D * fy; Mt -= h * fx; Mp += h * D * fy;
  s.vx += Fx / a.m * dt; s.vy += Fy / a.m * dt; s.vz += Fz / a.m * dt; s.p += Mp / a.Ix * dt; s.q += Mt / a.Iy * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.ph += s.p * dt; s.th += s.q * dt; s.psi += om * dt; s.t += dt;
  // Schaden: harte Anschläge der Blätter und grosses Schaukeln
  const zm = Math.max(0, ...s.ze.map(z => Math.abs(z) - e.stop)); s.dmg += (zm * 9 + 0.75 * Math.max(0, Math.hypot(fx, fy) / e.W - 0.35) + Math.max(0, Math.hypot(s.ph, s.th) - 6 * D2) * 16) * dt;
}
/* Schwerpunkt des Rotors gegen die Mastmitte (m), x nach vorn, z nach rechts */
function cgOf(a, psi, ze) { let x = 0, y = 0; if (a.starr) return [0, 0]; const r = (a.R - a.el) / 2; for (let i = 0; i < a.N; i++) { const b = psi + i * ZPI / a.N; x += a.el * Math.cos(b) + r * Math.cos(b + ze[i]); y += a.el * Math.sin(b) + r * Math.sin(b + ze[i]); } return [x / a.N, -a.dir * y / a.N]; }
// Abstände der Blätter (Grad), i → i + 1 in Drehrichtung
const luecken = (a, ze) => ze.map((z, i) => 360 / a.N + ((ze[(i + 1) % a.N]) - z) / D2);
const rotE = a => 0.5 * a.N * (a.mb * a.R * a.R / 3) * a.om * a.om;                    // Drehenergie des Rotors, J

/* ---------- Linear: Eigenwerte ---------- */
// Eigenwerte einer reellen Matrix: Hessenberg-Form, dann QR mit doppelter Verschiebung (nach EISPACK hqr)
function eigen(A) {
  const n = A.length, H = A.map(r => r.slice()), wr = Array(n).fill(0), wi = Array(n).fill(0);
  for (let m = 1; m < n - 1; m++) { let x = 0, i = m; for (let j = m; j < n; j++) if (Math.abs(H[j][m - 1]) > Math.abs(x)) { x = H[j][m - 1]; i = j; } if (i !== m) { for (let j = m - 1; j < n; j++) [H[i][j], H[m][j]] = [H[m][j], H[i][j]]; for (let j = 0; j < n; j++) [H[j][i], H[j][m]] = [H[j][m], H[j][i]]; } if (x) for (i = m + 1; i < n; i++) { let y = H[i][m - 1]; if (y) { y /= x; H[i][m - 1] = 0; for (let j = m; j < n; j++) H[i][j] -= y * H[m][j]; for (let j = 0; j < n; j++) H[j][m] += y * H[j][i]; } } }
  let an = 0, nn = n - 1, t = 0; for (let i = 0; i < n; i++) for (let j = Math.max(i - 1, 0); j < n; j++) an += Math.abs(H[i][j]);
  while (nn >= 0) { let its = 0, l; do {
    for (l = nn; l >= 1; l--) { let s = Math.abs(H[l - 1][l - 1]) + Math.abs(H[l][l]); if (s === 0) s = an; if (Math.abs(H[l][l - 1]) < 1e-14 * s) { H[l][l - 1] = 0; break; } } if (l < 0) l = 0;
    let x = H[nn][nn], y, w; if (l === nn) { wr[nn] = x + t; wi[nn--] = 0; } else { y = H[nn - 1][nn - 1]; w = H[nn][nn - 1] * H[nn - 1][nn];
      if (l === nn - 1) { const p = 0.5 * (y - x), q = p * p + w; let z = Math.sqrt(Math.abs(q)); x += t; if (q >= 0) { z = p + (p >= 0 ? z : -z); wr[nn - 1] = wr[nn] = x + z; if (z) wr[nn] = x - w / z; wi[nn - 1] = wi[nn] = 0; } else { wr[nn - 1] = wr[nn] = x + p; wi[nn - 1] = z; wi[nn] = -z; } nn -= 2; }
      else { if (its >= 60) return null; if (its === 10 || its === 20 || its === 40) { t += x; for (let i = 0; i <= nn; i++) H[i][i] -= x; const s = Math.abs(H[nn][nn - 1]) + Math.abs(H[nn - 1][nn - 2]); y = x = 0.75 * s; w = -0.4375 * s * s; } ++its; let m, p, q, r, z;
        for (m = nn - 2; m >= l; m--) { z = H[m][m]; const r0 = x - z, s0 = y - z; p = (r0 * s0 - w) / H[m + 1][m] + H[m][m + 1]; q = H[m + 1][m + 1] - z - r0 - s0; r = H[m + 2][m + 1]; const s = Math.abs(p) + Math.abs(q) + Math.abs(r); p /= s; q /= s; r /= s; if (m === l) break; const u = Math.abs(H[m][m - 1]) * (Math.abs(q) + Math.abs(r)), v = Math.abs(p) * (Math.abs(H[m - 1][m - 1]) + Math.abs(z) + Math.abs(H[m + 1][m + 1])); if (u < 1e-15 * v) break; }
        for (let i = m + 2; i <= nn; i++) { H[i][i - 2] = 0; if (i !== m + 2) H[i][i - 3] = 0; }
        for (let k = m; k <= nn - 1; k++) { if (k !== m) { p = H[k][k - 1]; q = H[k + 1][k - 1]; r = k !== nn - 1 ? H[k + 2][k - 1] : 0; if ((x = Math.abs(p) + Math.abs(q) + Math.abs(r)) !== 0) { p /= x; q /= x; r /= x; } } const s0 = Math.sqrt(p * p + q * q + r * r), s = p >= 0 ? s0 : -s0; if (s) { if (k === m) { if (l !== m) H[k][k - 1] = -H[k][k - 1]; } else H[k][k - 1] = -s * x; p += s; x = p / s; y = q / s; z = r / s; q /= p; r /= p;
          for (let j = k; j <= nn; j++) { p = H[k][j] + q * H[k + 1][j]; if (k !== nn - 1) { p += r * H[k + 2][j]; H[k + 2][j] -= p * z; } H[k + 1][j] -= p * y; H[k][j] -= p * x; } const mm = nn < k + 3 ? nn : k + 3; for (let i = l; i <= mm; i++) { p = x * H[i][k] + y * H[i][k + 1]; if (k !== nn - 1) { p += z * H[i][k + 2]; H[i][k + 2] -= p * r; } H[i][k + 1] -= p * q; H[i][k] -= p; } } } } } } while (l < nn - 1 && nn >= 0); }
  return wr.map((r, i) => [r, wi[i]]);
}
function inv(M) { const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => i === j ? 1 : 0)]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; } } return A.map(r => r.slice(n)); }
// q = [x, z, ph, th, a, b]: Blattwinkel ze_i = a cos(al_i) + b sin(al_i)
function modes(o, nr) {
  const e = envOf(o), a = e.a, om = a.om * nr, n = a.starr ? 4 : 6, z = () => [...Array(n)].map(() => Array(n).fill(0)), M = z(), C = z(), K = z(), D = -a.dir, NS = a.N * a.S / 2; M[0][0] = M[1][1] = a.m; M[2][2] = a.Ix; M[3][3] = a.Iy;
  const cg = a.cg; a.P.forEach(([px, pz], i) => { const f = a.P.length === 3 ? e.last[i] * 4 : 1, ad = (v, k, c) => { for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { K[r][q] += k * v[r] * v[q]; C[r][q] += c * v[r] * v[q]; } }; ad([0, 0, -pz, px], e.k[i], e.c[i]); ad([1, 0, 0, cg], e.kt * f, e.ct * f); ad([0, 1, -cg, 0], e.kt * f, e.ct * f); }); K[2][2] -= e.W * cg; K[3][3] -= e.W * cg;
  if (!a.starr) {
    // Kraft auf die Nabe: X: +NS b'', Y: −NS a''; X = x − h th, Y = D (z + h ph)
    const hX = [1, 0, 0, -a.h], hY = [0, D, D * a.h, 0]; for (let r = 0; r < 4; r++) { M[r][5] -= NS * hX[r]; M[r][4] += NS * hY[r]; M[4][r] += a.S * hY[r]; M[5][r] -= a.S * hX[r]; }
    const Cz = e.cz.reduce((s, v) => s + v, 0) / a.N, k = a.S * a.el * om * om + e.Kz; M[4][4] = M[5][5] = a.I; C[4][4] = C[5][5] = Cz; C[4][5] = 2 * om * a.I; C[5][4] = -2 * om * a.I; K[4][4] = K[5][5] = k - a.I * om * om; K[4][5] = Cz * om; K[5][4] = -Cz * om;
  }
  const Mi = inv(M), mu = (X, Y) => X.map(r => Y[0].map((_, j) => r.reduce((s, v, k) => s + v * Y[k][j], 0))), MK = mu(Mi, K), MC = mu(Mi, C), A = [...Array(2 * n)].map((_, i) => [...Array(2 * n)].map((_, j) => i < n ? (j === i + n ? 1 : 0) : j < n ? -MK[i - n][j] : -MC[i - n][j - n]));
  const E = eigen(A) || []; let best = [-99, 0]; for (const v of E) if (v[1] >= 0 && v[0] > best[0]) best = v; return { E: E.filter(v => v[1] > 0.5).map(v => [v[0], v[1] / ZPI]).sort((p, q) => p[1] - q[1]), s: best[0], f: best[1] / ZPI };
}
const grow = (o, nr) => modes(o, nr).s;
// Wachstum bei einem Ausschlag der Blätter von z Grad: der Schwenkdämpfer hält nur eine begrenzte Kraft, bei grossen Ausschlägen dämpft er im Verhältnis weniger
function growAt(o, nr, z) { const a = ART[o.heli]; if (a.starr) return grow(o, nr); const w = lagF(a, nr)[1] * ZPI, k = 1 / Math.sqrt(1 + (z * D2 * w / a.sat) ** 2), l = o.lag === undefined ? 1 : o.lag; return grow(Object.assign({}, o, { one: false, lag: k * (o.one ? l * (a.N - 1) / a.N : l) }), nr); }
/* Eigenfrequenzen: Rumpf allein (Rotor steht) und langsame Schwenkform |om − om_z| im festen Bild, Hz */
const lagF = (a, nr) => { const om = a.om * nr, wz = Math.sqrt(a.S * a.el / a.I * om * om + a.Ke * a.om * a.om); return [Math.abs(om - wz) / ZPI, wz / ZPI, om / ZPI]; };
const bodyF = o => modes(Object.assign({}, o, { lag: 1, one: false }), 0.0005).E.map(v => v[1]).filter(f => f > 0.3 && f < 15);
// Drehzahlbereich, in dem es sich aufschaukelt [von, bis] oder null
function band(o, lo, hi) { let a = null, b = null; for (let n = lo || 0.2; n <= (hi || 1.15) + 1e-9; n += 0.01) if (grow(o, n) > 0.02) { if (a === null) a = n; b = n; } return a === null ? null : [a, b]; }

/* ---------- Abläufe ---------- */
// kind: land (aus dem Schweben auf eine Kufe), stand (steht mit Drehzahl, ein Stoss von der Seite), runup (Anlassen von 0 auf 100 %), free (Rotor steht, ein Stoss)
// at: Zeitpunkt der Reaktion (s); ohne ihn reagiert der Pilot delay Sekunden nach dem Erkennen
// act: none (weiter wie geplant), lift (abheben), again (abheben und zu früh wieder aufsetzen), down (Blatthebel unten, Gas zu), wait (Blatthebel unten, Drehzahl bleibt)
const DEF = { heli: 'h300', kind: 'land', act: 'none', lag: 1, one: false, gear: 1, hart: 0, tilt: 3, vs: 0.5, side: 1, nr: 1, delay: 0.5, push: 1, br: 0.16 };
const CHAN = ['x', 'y', 'z', 'ph', 'th', 'psi', 'nr', 'co', 'TR', 'hx', 'hz', 'amp', 'A', 'boom', 'lean'], DT = 1 / 240, SUB = 8;
// Zustand der Federbeine als eine Zahl: 1 = gut, 0.12 = dämpft kaum noch und federt nicht mehr ein
const hartOf = g => clampR((1 - g) / 0.88, 0, 1);
const FAULT = { ok: { lag: 1, gear: 1, hart: 0, one: false }, lag: { lag: 0.12, gear: 1, hart: 0, one: false }, gear: { lag: 1, gear: 0.12, hart: 1, one: false }, worn: { lag: 1, gear: 0.6, hart: hartOf(0.6), one: false }, both: { lag: 0.12, gear: 0.12, hart: 1, one: false }, one: { lag: 1, gear: 0.12, hart: 1, one: true } };
function flight(o) {
  o = Object.assign({}, DEF, o); const e = envOf(o), a = e.a, s = NEW(a), R = { o, e, a, T: [], PH: [], M: {}, dt: DT, n: 0, end: null, tEnd: 0, tDet: null, tAct: null, Z: [], DZ: [], FG: [] }; for (const c of CHAN) R[c] = [];
  const st = { ph: '', amp: 0, A: 0, g0: o.kind === 'free' ? -1 : grow(o, o.kind === 'runup' ? 1 : o.nr) }, max = { land: 18, stand: 17, runup: 21, free: 5 }[o.kind]; setz(s, e, o); let ende = null;
  for (let i = 0; i <= max / DT; i++) {
    const p0 = st.ph, u = pilot(s, e, o, st, R); if (st.ph !== p0 && R.M[st.ph] === undefined) R.M[st.ph] = s.t; st.amp = Math.max(Math.hypot(s.ph, s.th * 1.2) / D2, st.amp * (1 - 1.6 * DT)); st.A = Math.max(Math.hypot(...s.HF) / e.W, st.A * (1 - 2 * DT));
    rec(R, s, st); if (ende === null) { if (s.dmg > 1) { bruch(R, s, st, e); break; } const x = schluss(s, o, st, R); if (x) { R.end = x; R.tEnd = s.t; ende = 1; } } else { ende -= DT; if (ende <= 0) break; }
    for (let k = 0; k < SUB; k++) step(s, u, e, DT / SUB);
  }
  if (!R.end) { R.end = st.A > 0.15 || st.amp > 0.8 ? 'shaking' : 'calm'; R.tEnd = R.T[R.T.length - 1]; } R.n = R.T.length; const iE = Math.min(R.n, Math.round(R.tEnd / DT) + 1); R.amax = Math.max(...R.amp.slice(0, iE)); R.zmax = a.starr ? 0 : Math.max(...R.Z.slice(0, iE).map(z => Math.max(...z.map(Math.abs)))) / D2; return R;
}
function rec(R, s, st, x) { R.T.push(R.T.length * DT); R.PH.push(st.ph); for (const c of CHAN) R[c].push(c === 'TR' ? s.T : c === 'hx' ? s.HF[0] : c === 'hz' ? s.HF[1] : c === 'amp' ? st.amp : c === 'A' ? st.A : c === 'boom' || c === 'lean' ? (x ? x[c] : 0) : s[c]); R.Z.push(s.ze.slice()); R.FG.push(s.F.slice()); }
function setz(s, e, o) {
  const a = e.a; if (o.kind === 'land') { s.nr = o.nr; s.co = 0.62 / (o.nr * o.nr); s.ph = o.side * o.tilt * D2; const p = a.P[o.side > 0 ? 1 : 0]; s.y = 0.32 + Math.abs(p[1]) * Math.sin(Math.abs(s.ph)); s.vy = 0; s.T = e.W; }
  else { s.nr = o.kind === 'runup' ? 0.02 : o.kind === 'free' ? 0 : o.nr; s.F = e.last.map(l => l * e.W); }
}
function pilot(s, e, o, st, R) {
  const t = s.t, M = o.kind; if (!st.ph) st.ph = M === 'land' ? 'hover' : 'rest'; const u = { co: 0, nr: o.nr, br: o.br };
  const hv = 0.62 / (s.nr * s.nr), pushF = M === 'land' ? 0 : t > 0.6 && t < 0.72 ? o.push * o.side * e.W * (M === 'free' ? 0.9 : 0.3) : 0; u.push = pushF;
  if (M === 'free') { u.nr = 0; if (t >= 0.6) st.ph = 'push'; return u; }
  if (M === 'runup') { u.nr = 1; u.up = 0.085; if (t >= 0.6 && st.ph === 'rest') st.ph = 'push'; if ((t % 1.5) < 0.05) u.push = (Math.floor(t / 1.5) % 2 ? 1 : -1) * e.W * 0.1; if (s.nr > 0.985) st.ph = 'full'; }
  if (M === 'stand' && t >= 0.6 && st.ph === 'rest') st.ph = 'push';
  if (M === 'land') { if (st.ph === 'hover') { u.co = hv; u.vy = -o.vs; u.free = true; st.y = s.y; if (s.gnd > 0) { st.ph = 'touch'; st.t = t; } else return u; } if (st.ph === 'touch') { u.co = 0; u.cd = 0.55; } }
  // Erkennen: nach dem Aufsetzen oder Stoss wird das Schaukeln wieder grösser
  if (R.tDet === null && ['touch', 'push', 'full'].includes(st.ph) && t > (st.t || 0.6) + 0.5) { st.lo = Math.min(st.lo === undefined ? 99 : st.lo, st.A); if (st.A > 0.22 && st.A > 1.3 * st.lo) { R.tDet = t; R.nrDet = s.nr; } }
  if (R.tAct === null && o.act !== 'none' && (o.at !== undefined ? t >= o.at : R.tDet !== null && t > R.tDet + o.delay)) { R.tAct = t; st.ph = o.act; }
  if (st.ph === 'lift' || st.ph === 'again') { u.co = Math.min(1, hv * 1.12); u.cu = 2.2; u.vy = clampR((0.9 - s.y) * 1.2, -0.3, 0.9); if (s.y > 0.5 && !s.gnd) st.oben = 1; if (st.oben && !s.gnd) u.co = Math.min(1, hv); if (st.ph === 'again' && st.oben) { st.ph = 'drop'; st.td = t; } }
  if (st.ph === 'drop') { if (!st.auf) { u.co = hv; u.vy = -0.9; if (s.gnd) { st.auf = 1; } } if (st.auf) { u.co = 0; u.cd = 1.2; } }
  if (st.ph === 'down') { u.co = 0; u.nr = 0.05; u.br = o.br; } if (st.ph === 'wait') u.co = 0; return u;
}
function schluss(s, o, st, R) {
  const ruhig = st.amp < 0.35 && st.A < 0.12 && Math.max(0, ...s.ze.map(z => Math.abs(z - s.ze.reduce((a, b) => a + b, 0) / s.ze.length))) < 0.5 * D2; if (st.ph === 'lift') return st.oben && st.A < 0.16 && s.y > 0.7 ? 'flown' : null; if (o.kind === 'runup') return st.ph === 'full' && s.t > R.M.full + 1.6 && ruhig && st.g0 <= 0.01 ? 'calm' : null; if (o.kind === 'free') return ruhig && s.t > 3.2 ? 'calm' : null;
  if (st.ph === 'down') return s.nr < 0.4 && st.amp < 0.5 ? 'stopped' : null; return ruhig && st.g0 <= 0.01 && s.t > (R.M.touch || 0.6) + 2.2 && s.co < 0.02 ? 'calm' : null;
}
/* Bruch: ein Blatt trifft den Heckausleger, das Fahrwerk knickt ein, der Rotor kommt zum Stehen. Ablauf nach Unfallberichten nachgestellt, nicht gerechnet */
function bruch(R, s, st, e) {
  R.end = 'broken'; R.tEnd = s.t; st.ph = 'broken'; const a = e.a, T = 4.2, sd = Math.sign(s.ph) || 1, p0 = s.ph, th0 = s.th, y0 = s.y, x0 = s.x, z0 = s.z, om0 = a.om * s.nr, z1 = s.ze.slice(), zz = a.N === 4 ? [16, -11, 13, -17] : [17, -13, 15]; s.HF = [0, 0]; s.T = 0; st.A = 0;
  for (let i = 1; i <= T / DT; i++) { const t = i * DT, w = Math.exp(-t * 2.4), f = 1 - w, k = Math.exp(-t * 3) * Math.sin(t * 19); s.ph = lerpR(sd * (a.rad ? 6 : 12) * D2, p0, w) + 0.07 * k * sd; s.th = lerpR(-1.5 * D2, th0, w) + 0.03 * k; s.y = lerpR(a.rad ? -0.12 : -0.14, y0, w); s.x = lerpR(x0, x0 * 0.6, f); s.z = lerpR(z0, z0 + sd * 0.12, f); s.co = 0; const v = Math.max(0, 1 - t / 3.4); s.nr = om0 * v * v / a.om; s.psi += s.nr * a.om * DT; s.ze = z1.map((z, j) => lerpR(zz[j] * D2, z, w)); st.amp = Math.hypot(s.ph, s.th) / D2; s.F = e.last.map(l => l * e.W); rec(R, s, st, { boom: sst(0.02, 0.8, t), lean: f }); }
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.T.length - 1.001), i = Math.floor(f), k = f - i, h = {}; for (const c of CHAN) h[c] = lerpR(R[c][i], R[c][i + 1], k); h.ze = R.Z[i].map((z, j) => lerpR(z, R.Z[i + 1][j], k)); h.F = R.FG[i].map((z, j) => lerpR(z, R.FG[i + 1][j], k)); h.fase = R.PH[i]; return h; }
if (typeof module !== 'undefined') module.exports = { hartOf, ART, KEYS_A, FAULT, DEF, NEW, envOf, step, flight, stateAt, modes, grow, growAt, band, lagF, bodyF, cgOf, luecken, rotE, eigen, thr, G, D2, KTM, FTM, CHAN };
