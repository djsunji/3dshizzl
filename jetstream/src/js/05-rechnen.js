// Rechenkern: Schnitt durch einen Strahlstrom, brechende Kelvin-Helmholtz-Wellen (kleine Strömungsrechnung), Turbulenz am Flugzeug und
// Flüge durch den Schnitt. Auch mit node ladbar (jetstream/src/pruefen.js).
const JS = (() => {
  const G = 9.80665, RD = 287.05, CP = 1004.7, KTS = 1.943844, FTM = 3.28084, NM = 1.852, D2R = Math.PI / 180, th = Math.tanh;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const isaT = ft => ft / FTM < 11000 ? 15 - 0.0065 * ft / FTM : -56.5;                                             // °C
  const rho = ft => { const h = ft / FTM; return h < 11000 ? 1.225 * Math.pow(1 - 2.25577e-5 * h, 4.2559) : 0.36391 * Math.exp(-(h - 11000) / 6341.62); };

  /* ---------- Strahlstrom im Schnitt ----------
     s = Abstand zur Kaltluft hin (km, 0 = Kern), z = Höhe (km). Vorgegeben ist die Form des Windes: auf der Kaltluftseite enger, unter dem Kern zur
     Warmluft geneigt, über dem Kern rasch schwächer. Die Temperatur folgt aus dem thermischen Wind, ausgehend von der Luftsäule am warmen Rand. */
  // zc Höhe des Kerns, zw/zk Tropopause warm/kalt, wa/wk Breite warm/kalt (km), up/dn Dicke über/unter dem Kern (km), sl Neigung (km je km Höhe)
  const TYPES = {
    polar: { n: 'Polar front jet', s: '40° to 60°, all year', core: 130, zc: 9.7, zw: 11.8, zk: 8.4, wa: 330, wk: 190, up: 4.5, dn: 6, sl: 62, lat: 50, lon: -18, dir: 1, t0: 13, wx: 'It moves with the polar front, in winter further south and stronger.' },
    sub: { n: 'Subtropical jet', s: 'near 30°', core: 130, zc: 12, zw: 16, zk: 11.4, wa: 420, wk: 270, up: 4.6, dn: 6, sl: 24, lat: 29, lon: 36, dir: 1, t0: 26, wx: 'Steady, strongest in winter. There is no front at the ground below it.' },
    arctic: { n: 'Arctic jet', s: 'near 70°, winter', core: 85, mx: 130, zc: 7.4, zw: 9.2, zk: 6.7, wa: 300, wk: 190, up: 3.2, dn: 4.6, sl: 60, lat: 70, lon: 8, dir: 1, t0: -2, wx: 'In winter, at the edge of the arctic air.' },
    east: { n: 'Tropical easterly jet', s: '10° to 15° N, summer', core: 75, mx: 110, zc: 14.2, zw: 16.8, zk: 16.4, wa: 620, wk: 560, up: 3, dn: 5.2, sl: 0, lat: 13, lon: 76, dir: -1, t0: 29, wx: 'Northern summer, from India to Africa. It blows from the east.' },
  };
  const SX = 800, NS = 161, NZ = 145, DS = 2 * SX / (NS - 1), ZT = 18, DZ = ZT / (NZ - 1);
  const FC = {};
  function windAt(o, core, s, z) {
    const d = z - o.zc, v = d < 0 ? 0.09 + 0.91 * Math.exp(-Math.pow(-d / o.dn, 2)) : 0.05 + 0.95 * Math.exp(-Math.pow(d / o.up, 2)), q = s - o.sl * (0.325 * d - 0.675 * (Math.sqrt(d * d + 1) - 1)) * (d < 0 ? 1 - 0.75 * sm(-s, 60, 420) : 1);
    const w = q < 0 ? o.wa : o.wk * (1 - 0.22 * Math.exp(-sq((d + 2) / 2.2))), h = 1 / Math.cosh(q / w); return core / KTS * v * Math.pow(h, 1.7);
  }
  const sq = x => x * x;
  function field(type, core) {
    const o = TYPES[type]; core = core || o.core; const key = type + core; if (FC[key]) return FC[key];
    const f = 2 * 7.2921e-5 * Math.sin(Math.max(o.lat, 13) * D2R), n = NS * NZ, T = new Float32Array(n), U = new Float32Array(n);
    const zt = s => mix(o.zw, o.zk, 0.5 + 0.5 * th((s + 10) / (o.wk * 0.5)));                                          // Tropopause: über der Warmluft hoch, über der Kaltluft tief, am Kern steil
    for (let k = 0; k < NZ; k++) for (let i = 0; i < NS; i++) U[k * NS + i] = windAt(o, core, -SX + i * DS, k * DZ);
    const lap = o.t0 > 20 ? 6.3 : 6;
    for (let k = 0; k < NZ; k++) {
      const z = k * DZ, soft = 0.7, zz = -soft * Math.log(Math.exp(-z / soft) + Math.exp(-o.zw / soft)); let t = 273.15 + o.t0 - lap * zz + 0.7 * Math.max(0, z - o.zw); T[k * NS] = t;
      for (let i = 1; i < NS; i++) { const c = k * NS + i, k0 = Math.max(0, k - 1), k1 = Math.min(NZ - 1, k + 1), g = j => (U[k1 * NS + j] - U[k0 * NS + j]) / ((k1 - k0) * DZ * 1000); t -= f * t / G * 0.5 * (g(i) + g(i - 1)) * DS * 1000; T[c] = t; }
    }
    // Stabilität, Scherung, Richardson-Zahl, Mass für CAT (1 = Grenze der Faustregel: 5 kt je 1,000 ft oder 40 kt je 150 Meilen)
    const V = new Float32Array(n), H = new Float32Array(n), N2 = new Float32Array(n), RI = new Float32Array(n), C = new Float32Array(n), at = (i, k) => cl(k, 0, NZ - 1) * NS + cl(i, 0, NS - 1);
    let ci = 0; for (let k = 0; k < NZ; k++) for (let i = 0; i < NS; i++) { const c = at(i, k); if (U[c] > U[ci]) ci = c;
      const k0 = Math.max(0, k - 2), k1 = Math.min(NZ - 1, k + 2), dz = (k1 - k0) * DZ * 1000, us = (U[at(i, k1)] - U[at(i, k0)]) / dz, i0 = Math.max(0, i - 6), i1 = Math.min(NS - 1, i + 6);
      V[c] = us * KTS * 304.8; H[c] = (U[at(i1, k)] - U[at(i0, k)]) * KTS / ((i1 - i0) * DS / NM) * 150; N2[c] = G / T[c] * ((T[at(i, k1)] - T[at(i, k0)]) / dz + G / CP); RI[c] = N2[c] / Math.max(us * us, 1e-7); }
    for (let c = 0; c < n; c++) { const z = Math.floor(c / NS) * DZ; C[c] = Math.max(Math.abs(V[c]) / 5, H[c] < 0 ? -H[c] / 40 * 0.8 : H[c] / 40 * 0.3) * cl(1.12 - 0.42 * Math.log(Math.max(RI[c], 0.7)), H[c] < 0 ? 0.37 * sm(-H[c], 60, 120) : 0, 1.15) * sm(U[c] * KTS, 30, 55) * sm(z, 4.4, 5.8); }
    return FC[key] = { type, o, f, T, U, V, H, N2, RI, C, zt, core: U[ci] * KTS, cs: -SX + (ci % NS) * DS, cz: Math.floor(ci / NS) * DZ };
  }
  const bil = (F, A, s, z) => { const u = cl((s + SX) / DS, 0, NS - 1.001), v = cl(z / DZ, 0, NZ - 1.001), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k, c = k * NS + i; return (A[c] * (1 - a) + A[c + 1] * a) * (1 - b) + (A[c + NS] * (1 - a) + A[c + NS + 1] * a) * b; };
  const zFL = fl => fl * 100 / FTM / 1000, flZ = z => z * 1000 * FTM / 100;
  // Krümmung: in scharfen Trögen und Rücken ist mehr CAT (bend 0 = gerade, 1 = scharfer Trog); x = Ort entlang des Strahls, −1 … 1, Trog bei 0
  const bendK = (bend, x) => bend ? 1 + 0.75 * bend * Math.pow(Math.cos(x * Math.PI), 2) : 1;
  const edrC = c => 0.02 + 0.185 * Math.pow(c, 0.85);                                                                  // Lehrwert: Grenze der Faustregel (c = 1) → mässig
  function at(F, s, z, k) { const kt = bil(F, F.U, s, z) * KTS, c = bil(F, F.C, s, z) * (k === undefined ? 1 : k); return { s, z, fl: flZ(z), kt, T: bil(F, F.T, s, z) - 273.15, vs: bil(F, F.V, s, z), hs: bil(F, F.H, s, z), ri: bil(F, F.RI, s, z), c, edr: Math.min(0.85, edrC(c)) }; }
  // Stärke nach ICAO Annex 3 (EDR, Spitzenwert, seit Amendment 79) und nach Beschleunigung am Schwerpunkt
  const SEV = ['Smooth', 'Light', 'Moderate', 'Severe'];
  const sevE = e => e >= 0.45 ? 3 : e >= 0.2 ? 2 : e > 0.1 ? 1 : 0;

  /* ---------- Schicht mit Scherung: 1,000 ft dick, Geschwindigkeitssprung und Schichtung bestimmen alles ---------- */
  const LAY = 304.8;                                                                                                // Dicke (m)
  function layer(shear, lapse, tC) {   // shear kt je 1,000 ft, lapse °C je 1,000 ft (negativ = kälter nach oben)
    const T = (tC === undefined ? -52 : tC) + 273.15, S = shear / KTS / LAY, N2 = G / T * (lapse / LAY + G / CP), ri = N2 / (S * S), dU = shear / KTS, breaks = ri < 0.25, lam = 7 * LAY;
    const ampl = breaks ? Math.pow(1 - ri / 0.25, 0.35) : 0, eps = 0.062 * Math.pow(dU, 3) / lam, edr = breaks ? Math.cbrt(eps) * ampl : 0.03;
    return { S, N2, ri, dU, breaks, lam, edr, tau: LAY / 2 / (dU / 2), crit: Math.sqrt(Math.max(N2, 0) / 0.25) * LAY * KTS };
  }

  /* ---------- Kelvin-Helmholtz-Wellen: zweidimensionale Strömung mit Auftrieb (Boussinesq), eine Wellenlänge, in x periodisch ----------
     Längen in halben Schichtdicken, Geschwindigkeit in halbem Sprung. Wirbelstärke w und Farbe c (−1 unten, 1 oben) werden mit der Strömung getragen. */
  const KH = { nx: 128, nz: 80, lx: 14, h: 6.4, dt: 0.25, sub: 4, frames: 120 };                                       // 120 Bilder × 1 Zeiteinheit
  function fft(re, im, inv) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const a = (inv ? 2 : -2) * Math.PI / L, wr = Math.cos(a), wi = Math.sin(a), h = L >> 1; for (let i = 0; i < n; i += L) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; } }
  function khStart(ri) {
    const { nx, nz, lx, h } = KH, n = nx * nz, dx = lx / nx, dz = 2 * h / (nz - 1), W = new Float32Array(n), C = new Float32Array(n), k1 = 2 * Math.PI / lx;
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const z = -h + k * dz, x = i * dx, e = (0.06 + 0.32 * sm(ri, 0.03, 0.2)) * Math.exp(-z * z / 2), d = e * Math.cos(k1 * x); const se = 1 / Math.cosh(z - d); W[k * nx + i] = se * se; C[k * nx + i] = th(z - d); }
    return { ri, W, C, dx, dz, n, t: 0, u: new Float32Array(n), w: new Float32Array(n), out: [] };
  }
  // Strömung aus der Wirbelstärke: Δψ = −… , u = ∂ψ/∂z, w = −∂ψ/∂x; oben und unten fester Rand (ψ aus dem Grundstrom)
  const RR = new Float64Array(KH.nx), II = new Float64Array(KH.nx), PR = new Float64Array(KH.nx * KH.nz), PI2 = new Float64Array(KH.nx * KH.nz), cpA = new Float64Array(KH.nz);
  function solve(q) {
    const { nx, nz, lx } = KH, dz2 = q.dz * q.dz;
    for (let k = 0; k < nz; k++) { for (let i = 0; i < nx; i++) { RR[i] = q.W[k * nx + i]; II[i] = 0; } fft(RR, II); for (let i = 0; i < nx; i++) { PR[k * nx + i] = RR[i]; PI2[k * nx + i] = II[i]; } }
    for (let i = 0; i < nx; i++) { const kk = 2 * Math.PI / lx * (i <= nx / 2 ? i : i - nx);
      if (i === 0) { let a = 0; const U0 = new Float64Array(nz); for (let k = 1; k < nz; k++) { a += (PR[k * nx] + PR[(k - 1) * nx]) / 2 * q.dz; U0[k] = a; } const m = a / 2; q.um = q.um || new Float64Array(nz); for (let k = 0; k < nz; k++) { q.um[k] = (U0[k] - m) / nx; PR[k * nx] = PI2[k * nx] = 0; } continue; }
      const b = -2 - kk * kk * dz2; PR[i] = PI2[i] = 0; cpA[0] = 0; for (let k = 1; k < nz - 1; k++) { const m = 1 / (b - cpA[k - 1]), c = k * nx + i; cpA[k] = m; PR[c] = (PR[c] * dz2 - PR[c - nx]) * m; PI2[c] = (PI2[c] * dz2 - PI2[c - nx]) * m; } const e = (nz - 1) * nx + i; PR[e] = PI2[e] = 0; for (let k = nz - 2; k > 0; k--) { const c = k * nx + i; PR[c] -= cpA[k] * PR[c + nx]; PI2[c] -= cpA[k] * PI2[c + nx]; } }
    for (let k = 0; k < nz; k++) { for (let i = 0; i < nx; i++) { RR[i] = PR[k * nx + i]; II[i] = PI2[k * nx + i]; } fft(RR, II, true); for (let i = 0; i < nx; i++) PR[k * nx + i] = RR[i]; }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const c = k * nx + i, a = k > 0 ? c - nx : c, b = k < nz - 1 ? c + nx : c; q.u[c] = (PR[b] - PR[a]) / ((b - a) / nx * q.dz) + q.um[k]; q.w[c] = -(PR[k * nx + (i + 1) % nx] - PR[k * nx + (i + nx - 1) % nx]) / (2 * q.dx); }
  }
  const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  function samp(A, x, z) { const { nx, nz } = KH, i = Math.floor(x), a = x - i, k = cl(Math.floor(z), 0, nz - 2), b = cl(z - k, 0, 1), R = r => { const o = cl(r, 0, nz - 1) * nx, p = ((i % nx) + nx) % nx; return cub(A[o + (p + nx - 1) % nx], A[o + p], A[o + (p + 1) % nx], A[o + (p + 2) % nx], a); }; return cub(R(k - 1), R(k), R(k + 1), R(k + 2), b); }
  function lin(A, x, z) { const { nx, nz } = KH, i = Math.floor(x), a = x - i, k = cl(Math.floor(z), 0, nz - 2), b = cl(z - k, 0, 1), p = ((i % nx) + nx) % nx, r = (p + 1) % nx, o = k * nx; return (A[o + p] * (1 - a) + A[o + r] * a) * (1 - b) + (A[o + nx + p] * (1 - a) + A[o + nx + r] * a) * b; }
  function khStep(q) {
    const { nx, nz, dt } = KH, W1 = new Float32Array(q.n), C1 = new Float32Array(q.n), nu = 1 / 700; solve(q);
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const c = k * nx + i, x = i - 0.5 * dt * q.u[c] / q.dx, z = k - 0.5 * dt * q.w[c] / q.dz, u = lin(q.u, x, z), w = lin(q.w, x, z), X = i - dt * u / q.dx, Z = cl(k - dt * w / q.dz, 0, nz - 1); W1[c] = samp(q.W, X, Z); C1[c] = cl(samp(q.C, X, Z), -1, 1); }
    // Auftrieb (dichtere Luft unten: c wirkt wie Temperatur) und etwas Zähigkeit
    const ax = 1 / (2 * q.dx), vx = nu * dt / (q.dx * q.dx), vz = nu * dt / (q.dz * q.dz);
    const mW = new Float64Array(nz), mC = new Float64Array(nz); for (let k = 0; k < nz; k++) { let a = 0, b = 0; for (let i = 0; i < nx; i++) { a += W1[k * nx + i]; b += C1[k * nx + i]; } mW[k] = a / nx; mC[k] = b / nx; }
    for (let k = 0; k < nz; k++) { const a = Math.max(0, k - 1), b = Math.min(nz - 1, k + 1), lW = mW[a] + mW[b] - 2 * mW[k], lC = mC[a] + mC[b] - 2 * mC[k];                                   // Zähigkeit nur auf die Wellen, nicht auf den Grundstrom
      for (let i = 0; i < nx; i++) { const c = k * nx + i, l = k * nx + (i + nx - 1) % nx, r = k * nx + (i + 1) % nx, d = a * nx + i, t = b * nx + i; q.W[c] = W1[c] - dt * q.ri * (C1[r] - C1[l]) * ax + vx * (W1[l] + W1[r] - 2 * W1[c]) + vz * (W1[d] + W1[t] - 2 * W1[c] - lW); q.C[c] = C1[c] + vx * (C1[l] + C1[r] - 2 * C1[c]) + vz * (C1[d] + C1[t] - 2 * C1[c] - lC); } }
    q.t += dt;
  }
  // ein Bild: Farbe und Vertikalwind als Bytes (für die Textur), dazu grösster Aufwind und Höhe der Wellen
  function khFrame(q) { solve(q); const n = q.n, D = new Uint8Array(n * 4); let mw = 0, lo = 1e9, hi = -1e9; for (let c = 0; c < n; c++) { const w = q.w[c]; if (Math.abs(w) > mw) mw = Math.abs(w); D[c * 4] = Math.round((q.C[c] * 0.5 + 0.5) * 255); D[c * 4 + 1] = Math.round(cl(w * 0.8 + 0.5, 0, 1) * 255); D[c * 4 + 2] = Math.round(cl(Math.abs(q.W[c]) * 0.5, 0, 1) * 255); D[c * 4 + 3] = 255; if (Math.abs(q.C[c]) < 0.5) { const z = -KH.h + Math.floor(c / KH.nx) * q.dz; lo = Math.min(lo, z); hi = Math.max(hi, z); } } q.out.push({ D, mw, th: hi - lo }); }
  function khAdvance(q) { if (q.out.length >= KH.frames) return false; if (q.out.length) for (let i = 0; i < KH.sub; i++) khStep(q); khFrame(q); return q.out.length < KH.frames; }

  /* ---------- Am Flugzeug ---------- */
  const AC = { V: 231, m: 78000, S: 122.6, a: 5.6 };                                                                // A321neo im Reiseflug, M 0.78
  const gust = (w, ft, V) => rho(ft) * (V || AC.V) * AC.a * w / (2 * AC.m * G / AC.S) * 0.8;                        // Lastvielfaches aus einer Böe, 0.8 = Abminderung
  const wOf = (g, ft, V) => g / gust(1, ft, V);
  // Rauschen mit der Stärke 1 im Spitzenwert (über etwa eine Minute), Frequenzen 0.15 … 2.4 Hz, Amplitude nach f^(−1/3) (Böenlast)
  const NF = [0.17, 0.29, 0.43, 0.61, 0.83, 1.13, 1.51, 1.97, 2.41].map((f, i) => [f, 0.44 * Math.pow(f / 0.17, -0.33), i * 2.39 + 0.7]);
  const bump = t => { let v = 0; for (const [f, a, p] of NF) v += a * Math.sin(2 * Math.PI * f * t + p + 1.3 * Math.sin(0.11 * f * t * 6.28 + p * 3)); return v * (0.62 + 0.38 * Math.sin(0.37 * t + 1.1) * Math.sin(0.23 * t + 0.4)) * 0.62; };
  const gPeak = e => e <= 0.05 ? 0 : 2.35 * (e - 0.05) * 1.13;                                                      // Lehrwert: EDR 0.20 → 0.4 g, 0.45 → 1.06 g

  // Fälle für den Reiter Ride: Die Faustregel (Temperatur steigt: steigen, fällt: sinken) passt hier zum Modell
  const CASES = {
    fall: { n: 'Warm to cold, FL 270', s: 'crossing northbound', kind: 'n', fl: 270, core: 130, best: 'down', ways: ['hold', 'up', 'down'] },
    rise: { n: 'Cold to warm, FL 290', s: 'crossing southbound', kind: 's', fl: 290, core: 130, best: 'up', ways: ['hold', 'up', 'down'] },
    high: { n: 'Cold to warm, FL 370', s: 'above the core', kind: 's', fl: 370, core: 150, best: 'down', ways: ['hold', 'up', 'down'] },
    along: { n: 'Along the jet, FL 290', s: 'with a tailwind', kind: 'along', fl: 290, s0: 78, core: 130, best: 'up', ways: ['hold', 'up', 'down', 'turn'] },
  };
  /* ---------- Flug quer durch den Strahl oder ihm entlang; Entscheid beim Eintritt in die Turbulenz ---------- */
  // o: { type, core, kind: 'n' (zur Kaltluft) | 's' (zur Warmluft) | 'along', fl, s (Abstand beim Flug entlang), act: 'hold' | 'up' | 'down' | 'turn', bend }
  const FL_N = 480;
  function ride(o) {
    const F = field(o.type || 'polar', o.core), L = 900, P = [], al = o.kind === 'along', v = AC.V * 3.6; let z = zFL(o.fl), s = al ? o.s0 : o.kind === 'n' ? -L / 2 : L / 2, t = 0, x = 0, dec = null, zg = z, sg = s, cat = 0, mx = 0;
    for (let i = 0; i <= FL_N; i++) {
      const u = i / FL_N, a = at(F, s, z, bendK(o.bend || 0, 0) * (al ? sm(u, 0.05, 0.12) * (1 - sm(u, 0.5, 0.62)) : 1)); if (!dec && a.edr >= 0.2 && (!al || u > 0.09)) { dec = { i, t, u, trend: 0 }; const b = P[Math.max(0, P.length - 32)]; dec.trend = b && !al ? a.T - b.T : 0; if (o.act === 'up' || o.act === 'down') zg = z + (o.act === 'up' ? 1 : -1) * 4000 / FTM / 1000; if (o.act === 'turn') sg = al ? s - 170 : s; }
      P.push(Object.assign(a, { u, t, x })); const dk = L / FL_N; if (!al) s += o.kind === 'n' ? dk : -dk; else s += cl(sg - s, -dk * 0.5, dk * 0.5); x += dk; const h = dk / v; t += h * 60; z += cl(zg - z, -1500 / FTM / 1000 * h * 60, 1500 / FTM / 1000 * h * 60); if (a.edr >= 0.2) cat += h * 60; mx = Math.max(mx, a.edr);
    }
    return { o, F, P, dec, cat, mx, end: t };
  }
  const rideAt = (r, u) => { const k = cl(u, 0, 1) * FL_N, i = Math.min(FL_N - 1, Math.floor(k)), a = k - i, A = r.P[i], B = r.P[i + 1], q = {}; for (const m in A) q[m] = A[m] + (B[m] - A[m]) * a; return q; };
  return { G, KTS, FTM, NM, cl, mix, sm, isaT, rho, TYPES, SX, NS, NZ, ZT, DS, DZ, field, bil, at, zFL, flZ, bendK, edrC, SEV, sevE, LAY, layer, KH, khStart, khStep, khFrame, khAdvance, AC, gust, wOf, bump, gPeak, CASES, ride, rideAt };
})();
if (typeof module !== 'undefined') module.exports = JS;
