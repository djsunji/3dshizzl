// Rechenkern: Strömung in und um den Lufteinlauf. Läuft im Browser und mit node (pruefen.js).
// 1. Drehkörper mit Quellenringen (Panelverfahren): drei Grundlösungen (Anströmung längs, Anströmung quer, Ansaugen am Fan), die sich für jeden Zustand addieren lassen.
//    Gerechnet wird der Massenstrom je Fläche J = ρV / (ρ0·a0). Er ist überall quellenfrei, also stimmt die Luftmenge genau; die Machzahl folgt aus J = f(M).
// 2. Ablösung an der Lippe, Bodenwirbel, Druckbild vor dem Fan, Winkel an den Schaufeln (Lehrwerte, Grenzen nach veröffentlichten Versuchen)
// 3. Verdichtungsstösse vor Überschall-Einläufen
const R = (function () {
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180, KT = 0.514444;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const tab = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };

  /* ---------- Kompressible Strömung ---------- */
  const f = M => M * Math.pow(1 + 0.2 * M * M, -3), FMAX = f(1);                       // Massenstrom je Fläche, bezogen auf ρ0·a0
  const INV = (() => { const n = 400, a = new Float64Array(n + 1); for (let i = 0; i <= n; i++) { let l = 0, h = 1; const t = i / n * FMAX; for (let k = 0; k < 40; k++) { const m = (l + h) / 2; if (f(m) < t) l = m; else h = m; } a[i] = (l + h) / 2; } return a; })();
  const mach = J => { const x = clamp(J / FMAX, 0, 1) * 400, i = Math.min(399, x | 0); return lerp(INV[i], INV[i + 1], x - i); };
  const pOf = M => Math.pow(1 + 0.2 * M * M, -3.5), tOf = M => 1 / (1 + 0.2 * M * M);  // statischer Druck und Temperatur, bezogen auf die Gesamtwerte
  function atm(ft) { const h = ft * 0.3048, t = h < 11000 ? 288.15 - 0.0065 * h : 216.65, d = h < 11000 ? Math.pow(t / 288.15, 5.25588) : 0.223361 * Math.exp(-(h - 11000) * 9.80665 / (287.053 * 216.65)); return { T: t, p: 1013.25 * d, a: Math.sqrt(1.4 * 287.053 * t), rho: d * 101325 / 287.053 / t }; }

  /* ---------- Gondel der LEAP-1A (Masse aus a321neo/leap1a-geo.js): x = 0 am Fan, Luft nach +x ---------- */
  const HUB = [[-0.50, 0], [-0.492, 0.022], [-0.46, 0.053], [-0.40, 0.095], [-0.30, 0.152], [-0.18, 0.209], [-0.06, 0.254], [0, 0.275]];
  const WALL = [[-0.853, 1.030], [-0.84, 0.990], [-0.80, 0.955], [-0.72, 0.940], [-0.60, 0.944], [-0.40, 0.962], [-0.13, 0.997], [0, 0.995]];
  const OUT = [[-0.853, 1.030], [-0.845, 1.075], [-0.80, 1.125], [-0.65, 1.200], [-0.40, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.300], [1.4, 1.272], [1.9, 1.172], [2.2, 1.072], [2.45, 0.975]];
  const XL = -0.853, RL = 1.030, RT = 0.940, RF = 0.995, RH = 0.275, A1 = PI * RL * RL, AT = PI * RT * RT, A2 = PI * (RF * RF - RH * RH);
  const hub = x => x < -0.5 ? 0 : tab(HUB, x), wall = x => tab(WALL, x), outer = x => tab(OUT, x);
  // Kurve glatt durch die Punkte (Catmull-Rom), n Strecken je Abschnitt
  function curve(P, n) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(1, Math.round(L / n(b[0]))); for (let j = 0; j < k; j++) { const u = j / k, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || L, l2 = Math.hypot(d[0] - c[0], d[1] - c[1]) || L, h = q => { const m1 = L * ((i ? (b[q] - a[q]) / l1 * 0.5 : 0.5 * (c[q] - b[q]) / L) + (c[q] - b[q]) / L * 0.5), m2 = L * ((i < P.length - 2 ? (d[q] - c[q]) / l2 * 0.5 : 0.5 * (c[q] - b[q]) / L) + (c[q] - b[q]) / L * 0.5), t = u, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m2; }; o.push([h(0), Math.max(0, h(1))]); } } o.push(P[P.length - 1].slice()); return o; }
  // Umriss von der Achse vorn über Nabe, Fanscheibe, Innenwand, Lippe, Aussenhaut und Strahl zurück zur Achse
  function contour() {
    const h = curve(HUB, () => 0.06), disc = []; for (let i = 1; i < 10; i++) disc.push([0, lerp(RH, RF, i / 10)]);
    const w = curve(WALL, x => x < -0.79 ? 0.012 : x < -0.6 ? 0.03 : 0.055).reverse(), o = curve(OUT, x => x < -0.79 ? 0.014 : x < -0.5 ? 0.035 : x < 0.5 ? 0.09 : 0.16), jet = [[3.2, 0.95], [4.2, 0.92], [5.4, 0.86], [6.6, 0.7], [7.4, 0.42], [7.8, 0]];
    return { P: h.concat(disc, w, o.slice(1), jet), d0: h.length - 1, d1: h.length - 1 + 10 };
  }
  const C = contour(), PN = C.P.length - 1;
  // Quadratur über den halben Ring, dicht beim Aufpunkt: θ = π·u³
  const quad = n => { const a = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; a.push([PI * u * u * u, 3 * PI * u * u / n]); } return a; };
  /* Geschwindigkeit bei (x, r) von einem Quellenring (xs, rs): out[0..1] gleichmässig belegt (x, r), out[2..4] mit cos θ belegt (x, r, θ) */
  function ring(x, r, xs, rs, Q, out, w) {
    const dx = x - xs, c0 = dx * dx + r * r + rs * rs + 1e-10; let a = 0, b = 0, c = 0, d = 0, e = 0;
    for (let i = 0; i < Q.length; i++) { const q = Q[i], co = q[2], si = q[3], h = c0 - 2 * r * rs * co, k = q[1] / (h * Math.sqrt(h)), rr = r - rs * co; a += k; b += rr * k; c += co * k; d += rr * co * k; e += rs * si * si * k; }
    const s = w * rs * 2 / (4 * PI); out[0] += a * dx * s; out[1] += b * s; out[2] += c * dx * s; out[3] += d * s; out[4] -= e * s;   // u_θ bei θ gemessen vom Aufpunkt: siehe vel()
  }
  const withTrig = q => q.map(([t, w]) => [t, w, Math.cos(t), Math.sin(t)]), Qf = withTrig(quad(36)), Qc = withTrig(quad(16));
  function panels() {
    const L = []; for (let i = 0; i < PN; i++) { const a = C.P[i], b = C.P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nr = (b[0] - a[0]) / l; L.push({ a, b, l, nx, nr, x: (a[0] + b[0]) / 2, r: (a[1] + b[1]) / 2, fan: i >= C.d0 && i < C.d1 }); } return L;
  }
  /* Wirkung einer ganzen Strecke; nahe Strecken werden feiner geteilt */
  function strip(p, x, r, out) { const d = Math.hypot(x - p.x, r - p.r), n = d < p.l * 0.8 ? 12 : d < p.l * 2 ? 5 : d < p.l * 5 ? 2 : 1, Q = d < 0.6 ? Qf : Qc; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; ring(x, r, lerp(p.a[0], p.b[0], u), Math.max(1e-4, lerp(p.a[1], p.b[1], u)), Q, out, p.l / n); } }
  function lu(A, B) { const n = A.length, m = B[0].length; for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]]; for (let j = i + 1; j < n; j++) { const k = A[j][i] / A[i][i]; if (!k) continue; for (let q = i; q < n; q++) A[j][q] -= k * A[i][q]; for (let q = 0; q < m; q++) B[j][q] -= k * B[i][q]; } } for (let i = n - 1; i >= 0; i--) for (let q = 0; q < m; q++) { let s = B[i][q]; for (let j = i + 1; j < n; j++) s -= A[i][j] * B[j][q]; B[i][q] = s / A[i][i]; } return B; }
  function solve() {
    const L = panels(), A0 = [], A1m = [], B0 = [], B1 = []; for (const p of L) { const e = 0.12 * p.l, x = p.x + p.nx * e, r = Math.max(1e-3, p.r + p.nr * e), a = new Float64Array(PN), b = new Float64Array(PN); L.forEach((q, j) => { const o = [0, 0, 0, 0, 0]; strip(q, x, r, o); a[j] = o[0] * p.nx + o[1] * p.nr; b[j] = o[2] * p.nx + o[3] * p.nr; }); A0.push(a); A1m.push(b); B0.push([-p.nx, p.fan ? p.nx : 0]); B1.push([-p.nr]); }
    const s0 = lu(A0, B0), s1 = lu(A1m, B1); return { L, sa: s0.map(v => v[0]), ss: s0.map(v => v[1]), sc: s1.map(v => v[0]) };
  }
  let SOL = null; const sol = () => SOL || (SOL = solve());
  /* Grundlösungen an einem Punkt: [längs x, längs r, saugen x, saugen r, quer x, quer r, quer θ]. Quer: Anströmung in Richtung θ = 0; u_x und u_r gehen mit cos θ, u_θ mit sin θ */
  function basis(x, r) { const s = sol(), o = [1, 0, 0, 0, 0, 1, -1], t = [0, 0, 0, 0, 0]; r = Math.max(r, 1e-3); for (let j = 0; j < PN; j++) { t[0] = t[1] = t[2] = t[3] = t[4] = 0; strip(s.L[j], x, r, t); o[0] += s.sa[j] * t[0]; o[1] += s.sa[j] * t[1]; o[2] += s.ss[j] * t[0]; o[3] += s.ss[j] * t[1]; o[4] += s.sc[j] * t[2]; o[5] += s.sc[j] * t[3]; o[6] -= s.sc[j] * t[4]; } return o; }
  /* Raster: aussen gröber. Abfrage mit linearer Mischung */
  const GX = [], GR = []; { let x = -11; while (x < 3.4) { GX.push(x); const d = Math.abs(x + 0.8); x += x > -1 && x < 0.05 ? 0.045 : clamp(0.035 + 0.13 * Math.max(0, d - 0.12), 0.035, 0.8); } let r = 0; while (r < 8.5) { GR.push(r); const d = Math.abs(r - 1.02); r += clamp(0.03 + 0.14 * Math.max(0, d - 0.12), 0.03, 0.8); } }
  let GRID = null; function grid() { if (GRID) return GRID; const nx = GX.length, nr = GR.length, g = new Float32Array(nx * nr * 7); for (let i = 0; i < nx; i++) for (let j = 0; j < nr; j++) g.set(basis(GX[i], GR[j]), (i * nr + j) * 7); return GRID = { g, nx, nr }; }
  const LUT = (A, lo, hi, n) => { const t = new Uint8Array(n + 1); for (let k = 0; k <= n; k++) { const x = lo + (hi - lo) * k / n; let i = 0; while (i < A.length - 2 && A[i + 1] <= x) i++; t[k] = i; } return x => { let i = t[clamp(Math.floor((x - lo) / (hi - lo) * n), 0, n)]; while (i < A.length - 2 && A[i + 1] <= x) i++; return i; }; }, ix = LUT(GX, GX[0], GX[GX.length - 1], 1000), ir = LUT(GR, 0, GR[GR.length - 1], 600), bb = new Float64Array(7);
  // Wände und Fan liegen zwischen Rasterpunkten: nie über eine Wand hinweg mischen, sonst entsteht eine falsche Strömung
  const XF = (() => { let k = 0; while (GX[k + 1] < -0.02) k++; return k; })(), below = r => { let j = 0; while (j < GR.length - 1 && GR[j + 1] < r) j++; return j; };
  function look(x, r) { const G = grid(); if (x < 0.02 && x > GX[XF] && r < 1) x = GX[XF]; if (x > XL && x < 0.02 && r < (wall(x) + outer(x)) / 2) r = Math.min(r, GR[below(wall(x) - 0.008)]); else if (x > XL && x < 2.45 && r < outer(x) + 0.05 && r > 0.9) r = Math.max(r, GR[below(outer(x) + 0.008) + 1]); const i = ix(x), j = ir(r), u = clamp((x - GX[i]) / (GX[i + 1] - GX[i]), 0, 1), v = clamp((r - GR[j]) / (GR[j + 1] - GR[j]), 0, 1), a = (i * G.nr + j) * 7, b = a + 7, c = a + G.nr * 7, d = c + 7, g = G.g, w0 = (1 - u) * (1 - v), w1 = (1 - u) * v, w2 = u * (1 - v), w3 = u * v; for (let k = 0; k < 7; k++) bb[k] = g[a + k] * w0 + g[b + k] * w1 + g[c + k] * w2 + g[d + k] * w3; return bb; }
  /* Massenstromvektor bei (x, y, z). q: { Ja längs, Jy, Jz quer, Js am Fan }. out: [x, y, z] */
  function vel(x, y, z, q, out) {
    const r = Math.hypot(y, z), b = look(x, r), c = r > 1e-6 ? y / r : 1, s = r > 1e-6 ? z / r : 0, qr = q.Jy * c + q.Jz * s, qt = -q.Jy * s + q.Jz * c, ur = q.Ja * b[1] + q.Js * b[3] + qr * b[5]; let ut = -b[6] * qt;   // u_θ ∝ −sin θ in Strömungsrichtung
    out[0] = q.Ja * b[0] + q.Js * b[2] + qr * b[4]; out[1] = ur * c - ut * s; out[2] = ur * s + ut * c; return out;
  }

  /* Mit Boden bei y = −hg: ein gespiegeltes Triebwerk unter dem Boden sorgt dafür, dass keine Luft durch den Boden geht */
  const mm = [0, 0, 0]; function velG(x, y, z, q, hg, out) { vel(x, y, z, q, out); vel(x, -2 * hg - y, z, { Ja: q.Ja, Jy: 0, Jz: q.Jz, Js: q.Js }, mm); out[0] += mm[0] - q.Ja; out[1] -= mm[1]; out[2] += mm[2] - q.Jz; return out; }
  /* Stromlinie ab p, dir = +1 mit der Strömung, −1 zurück. Punkte [x, y, z, Machzahl, Zeit in s] */
  function trace(p, q, dir, o) {
    o = o || {}; const v = [0, 0, 0], v2 = [0, 0, 0], L = [], V = o.hg === undefined ? (x, y, z, w) => vel(x, y, z, q, w) : (x, y, z, w) => velG(x, y, z, q, o.hg, w); let [x, y, z] = p, t = 0; const far = o.far || 6;
    for (let i = 0; i < (o.n || 110); i++) {
      V(x, y, z, v); let l = Math.hypot(v[0], v[1], v[2]); const M = mach(l); L.push([x, y, z, M, t]); if (l < 1e-4) break; const d = Math.hypot(x + 0.8, Math.hypot(y, z) - 0.95), h = clamp(0.035 + d * 0.1, 0.035, 0.24) * dir;
      const X = x + v[0] / l * h / 2, Y = y + v[1] / l * h / 2, Z = z + v[2] / l * h / 2; V(X, Y, Z, v2); l = Math.hypot(v2[0], v2[1], v2[2]) || 1e-9; x += v2[0] / l * h; y += v2[1] / l * h; z += v2[2] / l * h; t += Math.abs(h) / (Math.max(0.012, mach(l)) * 335);
      const r = Math.hypot(y, z); if (x > -0.03 && r < 1.0 && dir > 0) { L.push([0, y, z, M, t]); break; } if (o.hg !== undefined && y < 0.015 - o.hg) y = 0.015 - o.hg; if (x > XL && x < 0.02) { const w = wall(x), u = outer(x); if (r > w - 0.012 && r < (w + u) / 2) { const k = (w - 0.012) / r; y *= k; z *= k; } else if (r >= (w + u) / 2 && r < u + 0.015) { const k = (u + 0.015) / r; y *= k; z *= k; } } else if (x >= 0.02 && x < 2.45 && r < outer(x) + 0.015 && r > 1) { const k = (outer(x) + 0.015) / r; y *= k; z *= k; }
      if (x < -far - 0.85 || x > (o.x1 || 3.3) || r > far) break;
    } return L;
  }

  /* ---------- Zustand des Triebwerks: Machzahl am Fan je nach Fandrehzahl (N1 in %) und Flug ---------- */
  const m2Of = (n, M0) => tab([[0, 0.02], [20, 0.16], [40, 0.29], [60, 0.41], [80, 0.52], [100, 0.60], [105, 0.62]], n) + 0.03 * smooth(M0, 0.3, 0.8);
  // Fahrt M0, Fan n (%), Anstellwinkel oder Windwinkel a (Grad) in der Ebene: y hoch, z quer
  function state(o) {
    const M0 = o.M || 0, n = o.n, m2 = m2Of(n, M0), J2 = f(m2), J0 = f(M0), a = (o.aoa || 0) * DEG, b = (o.side || 0) * DEG, A0 = J0 > 1e-4 ? A2 * J2 / J0 : Infinity;   // side: Winkel des Windes in der Waagrechten, −90 = genau von +z (Seite der Kamera)
    return { M0, n, M2: m2, J2, J0, Ja: J0 * Math.cos(a) * Math.cos(b), Jy: J0 * Math.sin(a) * Math.cos(b), Jz: J0 * Math.sin(b), Js: J2, A0, mfr: A0 / A1, MT: mach(J2 * A2 / AT), r0: Math.sqrt(A0 / PI) };
  }
    const flow = (q, ft) => { const A = atm(ft), t0 = A.T * (1 + 0.2 * q.M0 * q.M0), p0 = A.p * 100 / pOf(q.M0), rho0 = p0 / 287.053 / t0, a0 = Math.sqrt(1.4 * 287.053 * t0); return q.J2 * A2 * rho0 * a0 * 0.985; };   // Luftmenge in kg/s; 1,5 % verlieren Grenzschicht und Spalt
  /* Mittlere Werte auf dem Weg: Fläche des Stromschlauchs. x < Lippe: aus der Achslösung, innen aus dem Kanal */
  function along(q, x) { let J; const XA = -2.1; if (x > XA && x < XL + 0.13) { const u = smooth(x, XA, XL + 0.13), a = along(q, XA - 0.001).J, b = along(q, XL + 0.131).J, J = lerp(a, b, u), M = mach(J); return { J, M, p: pOf(M), T: tOf(M), A: q.J2 * A2 / J }; }   // an der Lippe glatt überblenden
    if (x >= XL) { const h = hub(x), w = wall(Math.min(0, x)); J = q.J2 * A2 / (PI * (w * w - h * h)); } else { const d = XL - x, JL = q.J2 * A2 / A1; if (q.J0 < 1e-3) J = JL / (1 + Math.pow(d / 0.62, 2) * 1.0); else { const k = 1 / Math.pow(1 + Math.pow(d / 0.95, 2), 1.5), m = 1 - d / Math.sqrt(d * d + RL * RL); J = q.J0 + (JL - q.J0) * (q.J0 > JL ? m : lerp(m, k, 0.2)); } } const M = mach(J); return { J, M, p: pOf(M), T: tOf(M), A: q.J2 * A2 / J }; }
  const spill = q => Math.max(0, 1 - q.mfr);

  /* ---------- Ablösung an der Lippe ---------- */
  // Seitenwind am Stand: Ablösung ab wn Knoten; mehr Luft legt sie wieder an, bis der Wind zu stark ist. Form nach Versuchen an der Georgia Tech (AIAA 2022-1698), Windstärken für ein grosses Triebwerk angehoben (Lehrwert).
  // Zwei Grenzen: zu wenig Luft (die Strömung schafft die Kurve um die Lippe nicht gegen den Druckanstieg) und zu viel Luft (örtlich Überschall mit Stoss). Mehr Wind schliesst das Fenster dazwischen.
  const nNeed = w => tab([[0, 0], [15, 0], [20, 22], [25, 32], [30, 40], [35, 47], [40, 58], [46, 80]], w), nMax = w => tab([[0, 160], [18, 150], [25, 108], [30, 84], [35, 70], [40, 58], [46, 50]], w);
  // w: Wind quer (kt), v: Wind längs (kt, von vorn positiv), n: Fan. Fahrt macht den Winkel klein: das Problem verschwindet
  function sepWind(w, v, n) { w = Math.abs(w); const t = Math.hypot(w, v), e = v > 0 && t > 0.1 ? w * Math.pow(w / t, 1.6) : w; if (e < 15) return 0; return Math.max(smooth(nNeed(e) - n, -3, 15), smooth(n - nMax(e), -3, 18)) * smooth(e, 14, 24) * (0.6 + 0.4 * smooth(n, 15, 60)); }
  const aoaLim = (n, M) => 21 + 4 * smooth(n, 30, 90);
  const sepAoa = (a, n, M) => smooth(Math.abs(a), aoaLim(n, M), aoaLim(n, M) + 9);

  /* ---------- Bodenwirbel ---------- */
  // U* = Geschwindigkeit im Einlauf durch Wind. Stärke nach Murphy & MacManus (Cranfield): unter rund 4 bis 5 weggeblasen, am stärksten um 7, bei Windstille schwach. Wind von vorn bläst ihn früher weg als Seitenwind
  const vi = n => mach(f(m2Of(n, 0)) * A2 / A1) * 340.3 * 0.97, HD = 0.36;
  function vortex(o) { const V = Math.hypot(o.w, o.v) * KT, U = V > 0.2 ? vi(o.n) / V : 999, h = o.hd === undefined ? HD : o.hd, lo = 4 + 14 * (h - HD) + 5 * (o.v > 0 ? o.v * KT / Math.max(0.2, V) : 0), s = smooth(U, lo, lo + 2.6) * lerp(1, 0.22, smooth(U, 10, 90)) * smooth(o.n, 12, 45) * (o.v > 0 ? lerp(0.45, 1, V > 0.2 ? Math.abs(o.w) * KT / V : 1) : 1) * (1 - smooth(h, 0.75, 1.5)); return { U, V, s: V < 0.6 ? s * V / 0.6 : s }; }
  /* Steine: hebt der Wirbel einen Stein vom Durchmesser d (mm)? */
  const stone = (d, s, n) => { const v = s * vi(n) * 0.2, need = Math.sqrt(4 * 9.81 * 2600 * d / 1000 / (3 * 1.0 * 1.2)); return { v, need, up: v > need }; };

  /* ---------- Druckbild vor dem Fan ---------- */
  // Verlust an Gesamtdruck in Teilen des Staudrucks am Fan bei Umfang a (0 = oben, im Uhrzeigersinn von vorn gesehen) und Radius h (0 Nabe, 1 Wand). d: { sep, at (Mitte der Ablösung), vx (Stärke Wirbel), ice }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  function loss(a, h, d) { let l = 0.10 * Math.pow(clamp(h, 0, 1), 26) ; if (d.sep > 0) { const q = Math.abs(wrap(a - d.at)), w = lerp(0.35, 1.05, d.sep), dp = lerp(0.12, 0.62, d.sep), e = smooth(h, 1 - dp * Math.max(0.05, Math.cos(clamp(q / w, 0, 1) * PI / 2)) - 0.08, 1 - dp * 0.35 * Math.cos(clamp(q / w, 0, 1) * PI / 2) + 0.02); l += (q < w ? 1.05 * d.sep * e : 0); } if (d.vx > 0) { const y = h * Math.cos(a), x = h * Math.sin(a), r = Math.hypot(x - 0.12 * d.vz, y + 0.62); l += 0.8 * d.vx * Math.exp(-r * r / 0.016); } return Math.min(1.1, l); }
  const swirl = (a, h, d) => { if (!(d.vx > 0)) return 0; const y = h * Math.cos(a), x = h * Math.sin(a), dx = x - 0.12 * d.vz, dy = y + 0.62, r2 = dx * dx + dy * dy; return 32 * d.vx * d.vs * (dy * Math.cos(a) + dx * Math.sin(a)) / Math.max(0.02, Math.sqrt(r2)) * Math.exp(-r2 / 0.05); };
  // DC60: mittlerer Gesamtdruck minus Mittel des schlechtesten 60°-Teils, durch den mittleren Staudruck
  function dc60(d) { const n = 72, m = 8, S = []; let all = 0, wt = 0; for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = 0; j < m; j++) { const h = (j + 0.5) / m, r = lerp(RH, RF, h); s += loss(i / n * TAU, h, d) * r; w += r; } S.push(s / w); all += s / w; } all /= n; let worst = 0; for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 12; k++) s += S[(i + k) % n]; worst = Math.max(worst, s / 12); } return Math.max(0, worst - all); }
  /* Winkel, mit dem die Luft auf die Fanschaufel trifft, gegenüber ruhiger Strömung (Grad), auf 75 % der Höhe */
  function blade(a, d, n, m2) { const u = 0.75, r = lerp(RH, RF, u), U = r * 400 / 0.99 * n / 100, Va = m2 * 330, l = loss(a, u, d), V = Va * Math.sqrt(clamp(1 - l, 0.04, 1)), s = swirl(a, u, d) * DEG; const th = (v, k) => Math.atan2(U + v * Math.tan(k), v) / DEG; return th(V, s) - th(Va, 0); }
  const LIM = 7;                                                                             // ab hier reisst die Strömung an der Fanschaufel ab (Lehrwert)
  function fanLoad(d, n, m2) { let mx = 0, mn = 0; for (let i = 0; i < 72; i++) { const b = blade(i / 72 * TAU, d, n, m2); mx = Math.max(mx, b); mn = Math.min(mn, b); } return { mx, mn, dc: dc60(d), stall: mx > LIM }; }

  /* ---------- Abkühlung im Einlauf ---------- */
  // Statische Temperatur im engsten Querschnitt (°C) bei Aussentemperatur oat und Fahrt M0
  const cool = (oat, q) => { const t0 = (oat + 273.15) * (1 + 0.2 * q.M0 * q.M0), k = M => t0 * tOf(M) - 273.15; return { t0: t0 - 273.15, th: k(q.MT), fan: k(q.M2) }; };

  /* ---------- Überschall ---------- */
  const normal = M => { if (M <= 1) return { M, pr: 1 }; const m = M * M; return { M: Math.sqrt((1 + 0.2 * m) / (1.4 * m - 0.2)), pr: Math.pow(1.2 * m / (1 + 0.2 * m), 3.5) * Math.pow(1.2 / (1.4 * m - 0.2), 2.5) }; };
  const thetaOf = (M, b) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (1.4 + Math.cos(2 * b)) + 2)); };
  function wedge(M, th) { if (M <= 1.01) return null; let a = Math.asin(1 / M), b = a, best = 0; for (let x = a; x < PI / 2; x += 0.004) { const t = thetaOf(M, x); if (t > best) { best = t; b = x; } } if (th > best) return null; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (thetaOf(M, m) < th) a = m; else b = m; } const be = (a + b) / 2, n = normal(M * Math.sin(be)); return { b: be, M: n.M / Math.sin(be - th), pr: n.pr }; }
  /* Einlauf-Arten: pitot (senkrechter Stoss), fix (fester Keil 10°), var (fester Keil 10° und Rampe, die mit der Machzahl fährt wie bei Concorde) */
  const ramp = M => 9 * smooth(M, 1.3, 2.0);
  function sup(kind, M, rp) {
    if (M <= 1) return { M0: M, s: [], M1: M, n: normal(M), pr: 1, M2: M, th: 0 };
    const s = []; let m = M, p = 1, th = 0; const go = d => { const w = wedge(m, d * DEG); if (!w) return false; s.push({ b: w.b, th: d, M: w.M, pr: w.pr, base: th }); m = w.M; p *= w.pr; th += d; return true; };
    if (kind !== 'pitot') { if (go(10) && kind === 'var') { const r = rp === undefined ? ramp(M) : rp; if (r > 0.6) for (let i = 0; i < 3; i++) if (!go(r / 3)) break; } }
    const n = normal(m); return { M0: M, s, M1: m, n, pr: p * n.pr, M2: n.M, th };
  }
  // Betriebszustand: Luftbedarf des Triebwerks gegen das, was der Einlauf fängt. d = Bedarf/Fang: < 0.97 Stoss vor der Lippe, > 1.03 Stoss im Kanal
  function sit(kind, M, d, rp) { const q = sup(kind, M, rp); let pr = q.pr, st = M <= 1 ? 'sub' : d < 0.97 ? 'spill' : d > 1.03 ? 'deep' : 'crit', Ms = q.M1, x = 0; if (M > 1) { if (st === 'deep') { x = clamp((d - 1.03) / 0.25, 0, 1); Ms = Math.max(q.M1, 1.02) + 0.45 * x; pr = q.pr / normal(q.M1).pr * normal(Ms).pr; } else if (st === 'spill') x = clamp((0.97 - d) / 0.35, 0, 1); } return Object.assign(q, { pr: pr * 0.97, st, Ms, x }); }
  const mil = M => M <= 1 ? 1 : 1 - 0.075 * Math.pow(M - 1, 1.35);

  return { clamp, lerp, smooth, tab, f, FMAX, mach, pOf, tOf, atm, C, PN, XL, RL, RT, RF, RH, A1, A2, AT, hub, wall, outer, basis, look, grid, vel, velG, trace, m2Of, state, flow, along, spill, nNeed, nMax, sepWind, sepAoa, aoaLim, vi, vortex, stone, loss, swirl, dc60, blade, LIM, fanLoad, cool, normal, wedge, ramp, sup, sit, mil, KT, wrap, sol };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
