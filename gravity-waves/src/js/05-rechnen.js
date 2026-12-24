// Rechenkern GW: Schwingung eines Luftpakets, Gebirgswellen (lineare Theorie mit geschichteter Luft), Morning Glory, Flüge.
// Ohne Browser prüfbar: node gravity-waves/src/pruefen.js. Alles in Metern, Sekunden, Grad Celsius; Höhen über Meer.
const GW = (() => {
  const DEG = Math.PI / 180, G = 9.81, FT = 3.28084, KT = 1.943844, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- Luftpaket ---------- */
  // Schichtung: Temperaturabnahme der Umgebung in °C je km. Trockenadiabatisch 9.8. N² = g / T · (9.8 − γ)
  const LAPSE = { inv: { n: 'Inversion', g: -5 }, iso: { n: 'Isothermal', g: 0 }, isa: { n: 'ISA', g: 6.5 }, dry: { n: 'Dry adiabatic', g: 9.8 }, sup: { n: 'Superadiabatic', g: 13 } }, OST = 1200, OZ0 = 2000, OUP = 800;
  const N2 = (g, Tk) => G / (Tk || 280) * (9.8 - g) / 1000;
  // Paket nach dem Schubs: Auslenkung (m), Steigen, Temperaturunterschied zur Umgebung. Die Schwingung klingt langsam ab
  function parcel(t, lap) {
    const g = LAPSE[lap].g, n2 = N2(g), up = 60; let y, w; const a = Math.max(0, t - up);
    if (t < up) { const u = t / up; y = OUP * u * u * (3 - 2 * u); w = OUP * 6 * u * (1 - u) / up; }
    else if (n2 > 1e-6) { const n = Math.sqrt(n2), d = Math.exp(-a / 2600); y = OUP * d * Math.cos(n * a); w = -OUP * d * n * Math.sin(n * a); }
    else if (n2 > -1e-6) { y = OUP; w = 0; } else { const n = Math.sqrt(-n2); y = Math.min(OUP * Math.cosh(n * a), 3400); w = y < 3400 ? OUP * n * Math.sinh(n * a) : 0; }
    return { y, w, dT: -(9.8 - g) / 1000 * y, per: n2 > 1e-6 ? 2 * Math.PI / Math.sqrt(n2) : Infinity };
  }
  const natural = (lap, kt) => { const p = parcel(0, lap).per; return kt / KT * p; };                 // Wellenlänge: Wind mal Schwingungsdauer

  /* ---------- Gebirgswelle ---------- */
  // Schichtung der Luft über dem Kamm: 'trap' stabile Schicht über dem Kamm, darüber schwächer geschichtet und viel mehr Wind;
  // 'vert' überall gleich stabil, Wind nimmt kaum zu; 'none' fast trockenadiabatisch
  const ZG = 1500, ZT = 21000, NZ = 130, DZ = (ZT - ZG) / NZ, CREST = 3500, NK = 110, LX = 260000, X0 = -30000, X1 = 90000, NX = 300, DX = (X1 - X0) / NX;
  const AIR = {
    trap: { n: 'Trapped', N: z => lerp(lerp(0.0125, 0.0165, smooth(z, 3000, 4200)), 0.0085, smooth(z, 5600, 7200)) + 0.011 * smooth(z, 11500, 13000), u: z => lerp(0.62, 1, smooth(z, 1500, 3800)) + 1.15 * smooth(z, 4500, 9500) - 0.7 * smooth(z, 11500, 16000) },
    vert: { n: 'Going up', N: z => 0.0112 + 0.009 * smooth(z, 11000, 12500), u: z => lerp(0.70, 1, smooth(z, 1500, 3800)) + 0.12 * smooth(z, 4500, 11000) - 0.25 * smooth(z, 12500, 18000) },
    none: { n: 'Unstable', N: z => lerp(0.0018, 0.0075, smooth(z, 8200, 10500)) + 0.012 * smooth(z, 11500, 13000), u: z => lerp(0.70, 1, smooth(z, 1500, 3800)) + 0.4 * smooth(z, 4500, 11000) },
  };
  // Hindernis der Rechnung: sanfter Anstieg im Westen, steiler Abfall ins Owens Valley (Schnitt durch das Höhenmodell)
  const shape = x => x < -75000 || x > 9000 ? 0 : x < -1000 ? Math.pow(Math.cos((x + 1000) / 74000 * Math.PI / 2), 2) : Math.pow(Math.cos((x + 1000) / 10000 * Math.PI / 2), 2);
  const HK = (() => { const a = []; for (let i = 0; i < NK; i++) { const k = 2 * Math.PI * (i + 1) / LX; let r = 0, m = 0; for (let x = -76000; x <= 13000; x += 250) { const h = shape(x) * 250; r += h * Math.cos(k * x); m -= h * Math.sin(k * x); } a.push([k, r * 2 / LX, m * 2 / LX]); } return a; })();
  const ridge = { h: null };                                                                           // geglätteter Schnitt, kommt aus dem Höhenmodell
  const groundAt = x => { const h = ridge.h; if (!h) return ZG - 300 + 2000 * shape(x); const u = clamp((x - X0) / DX, 0, NX), i = Math.min(NX - 1, Math.floor(u)); return lerp(h[i], h[i + 1], u - i); };
  let cache = {};
  // Gefangene Leewellen: Länge = Wind mal Schwingungsdauer der stabilen Schicht (stimmt mit der linearen Rechnung auf rund 15 % überein), Stärke nach der Tabelle des Sierra-Wave-Projekts
  const lamT = u => 2 * Math.PI * u * 1.15 / 0.0125, target = k => { const T = [[0, 0], [14, 0], [20, 170], [30, 380], [40, 620], [50, 820], [60, 980], [80, 1150]]; for (let i = 1; i < T.length; i++) if (k <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (k - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return 1150; };
  // kt: Wind auf Kammhöhe, ang: Winkel zwischen Wind und der Senkrechten zum Kamm, air: Schichtung
  function wave(kt, ang, air) {
    const key = [kt, ang, air].join(); if (cache[key]) return cache[key];
    const A = AIR[air], Uc = Math.max(1.5, kt / KT * Math.cos(ang * DEG)), U = [], N = [], al = 5.5e-5;
    for (let j = 0; j <= NZ; j++) { const z = ZG + j * DZ; U.push(Math.max(1.5, Uc * A.u(z))); N.push(A.N(z)); }
    const Nc = A.N(CREST + 300), heff = Math.min(2000, 0.62 * Uc / Math.max(Nc, 0.006)) * smooth(kt * Math.cos(ang * DEG), 9, 24);
    const eR = new Float32Array((NZ + 1) * (NX + 1));
    const cr = new Float64Array(NZ + 1), ci = new Float64Array(NZ + 1), dr = new Float64Array(NZ + 1), di = new Float64Array(NZ + 1), wr = new Float64Array(NZ + 1), wi = new Float64Array(NZ + 1);
    for (const [k, h0, h1] of HK) {
      // Wellengleichung für die Auslenkung je Höhe, mit etwas Reibung; oben läuft die Welle hinaus
      const q = j => { const a = al * (1 + 6 * smooth(ZG + j * DZ, 16000, 21000)), ur = U[j], ui = -a / k, m = ur * ur + ui * ui, n = N[j] * N[j], u2 = (ur * ur - ui * ui) / (m * m), v2 = -2 * ur * ui / (m * m), c = j > 0 && j < NZ ? (U[j + 1] - 2 * U[j] + U[j - 1]) / (DZ * DZ) / U[j] : 0; return [n * u2 - c - k * k, n * v2]; };
      // unten: w = i k U h
      const bR = -h1 * heff * k * U[0], bI = h0 * heff * k * U[0]; cr[0] = ci[0] = 0; dr[0] = bR; di[0] = bI;
      for (let j = 1; j <= NZ; j++) {
        let [a, b] = q(j); let Br = a * DZ * DZ - 2, Bi = b * DZ * DZ, Cr = 1;
        if (j === NZ) { // w' = i m w
          const M = Math.hypot(a, b), mr = Math.sqrt((M + a) / 2), mi = Math.sqrt((M - a) / 2); Br = -1 - mi * DZ * -1 * -1; Bi = mr * DZ; Br = -(1 + mi * DZ); Cr = 0; }
        const pr = Br - cr[j - 1], pi = Bi - ci[j - 1], pm = pr * pr + pi * pi; cr[j] = Cr * pr / pm; ci[j] = -Cr * pi / pm;
        const s = -dr[j - 1], t = -di[j - 1]; dr[j] = (s * pr + t * pi) / pm; di[j] = (t * pr - s * pi) / pm;
      }
      wr[NZ] = dr[NZ]; wi[NZ] = di[NZ]; for (let j = NZ - 1; j >= 0; j--) { wr[j] = dr[j] - (cr[j] * wr[j + 1] - ci[j] * wi[j + 1]); wi[j] = di[j] - (cr[j] * wi[j + 1] + ci[j] * wr[j + 1]); }
      for (let j = 0; j <= NZ; j++) { // η = w / (i k U), mit der dünneren Luft wächst sie
        const f = Math.exp((ZG + j * DZ - ZG) / 17000) / (k * U[j]), a = wi[j] * f, b = -wr[j] * f, o = j * (NX + 1); if (Math.abs(a) + Math.abs(b) < 1e-3) continue;
        const c1 = Math.cos(k * DX), s1 = Math.sin(k * DX); let c = Math.cos(k * X0), s = Math.sin(k * X0); for (let i = 0; i <= NX; i++) { eR[o + i] += a * c - b * s; const n = c * c1 - s * s1; s = s * c1 + c * s1; c = n; }
      }
    }
    // Steilheit: wo die Schichten in der Höhe am steilsten stehen, bricht die Welle (ab rund 40 kt, Lehrwert); gezeichnet wird bis kurz davor
    let st = 0, s2 = 0, sx = 0, sz = 0; for (let j = 14; ZG + j * DZ < 11600; j++) for (let i = 60; i <= NX; i++) { const s = -(eR[(j + 1) * (NX + 1) + i] - eR[(j - 1) * (NX + 1) + i]) / (2 * DZ); if (s > st) st = s; const zz = ZG + j * DZ, xx = X0 + i * DX; if (zz > 7000 && xx > 3000 && xx < 24000 && s > s2) { s2 = s; sx = xx; sz = zz; } }
    const brk = air === 'vert' ? smooth(Uc * KT, 34, 56) : 0, sc = st > 0.8 ? 0.8 / st : 1; for (let i = 0; i < eR.length; i++) eR[i] *= sc;
    if (air === 'trap') { const a = target(Uc * KT), k = 2 * Math.PI / lamT(Uc), xt = 4200; for (let j = 0; j <= NZ; j++) { const z = ZG + j * DZ, ps = z < 5500 ? Math.sin((z - ZG) / 4000 * Math.PI / 2) : Math.exp(-(z - 5500) / 5200) * lerp(1, 0.75, smooth(z, 5500, 9000)); for (let i = 0; i <= NX; i++) { const x = X0 + i * DX, d = x - xt; eR[j * (NX + 1) + i] = a * ps * (d < 0 ? -Math.exp(-Math.pow(d / (0.30 * 2 * Math.PI / k), 2)) : -Math.cos(k * d) * Math.exp(-d / 52000)); } } }
    // Nahe am Boden folgt die Luft dem Gelände
    const E = new Float32Array(eR.length); for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = X0 + i * DX, z = ZG + j * DZ; E[j * (NX + 1) + i] = eR[j * (NX + 1) + i] + Math.max(0, groundAt(x) + 60 - ZG - eR[i]) * Math.exp(-(z - ZG) / 1700) * smooth(kt, 4, 16); }
    for (let i = 0; i <= NX; i++) for (let j = 1; j <= NZ; j++) { const o = j * (NX + 1) + i, p = (j - 1) * (NX + 1) + i; if (E[o] + DZ < E[p] + DZ * 0.12) E[o] = E[p] - DZ * 0.88; }   // Stromlinien kreuzen sich nie
    const R = { kt, ang, air, U, N, E, Uc, heff, st, brk, bx: sx, bz: sz, cr: [] };
    // Wellenberge im Lee auf 5.5 km Höhe, Wellenlänge, stärkster Auf- und Abwind, Rotor
    const j0 = Math.round((5200 - ZG) / DZ), e = i => eR[j0 * (NX + 1) + i]; for (let i = 90; i < NX; i++) if (e(i) > e(i - 1) && e(i) >= e(i + 1) && e(i) > 60) R.cr.push([X0 + i * DX, e(i)]);
    R.lam = air === 'trap' ? lamT(Uc) : R.cr.length > 1 ? R.cr[1][0] - R.cr[0][0] : 2 * Math.PI * Uc * A.u(4500) / A.N(4500); R.amp = R.cr.length ? R.cr[0][1] : 0;
    let wu = 0, wd = 0; for (let j = 18; j < 75; j++) for (let i = 60; i < NX; i++) { const w = W(R, i, j); if (w > wu) wu = w; if (w < wd) wd = w; } R.up = wu; R.dn = wd;
    R.rotor = air === 'none' ? 0 : air === 'vert' ? 0.45 * smooth(Uc * KT, 24, 45) : smooth(R.amp, 260, 850) * smooth(Uc * KT, 14, 30); R.rot = R.cr.filter((c, i) => i < 3).map((c, i) => ({ x: c[0] + (i ? 0 : 0), k: R.rotor * Math.pow(0.62, i) }));
    const ks = Object.keys(cache); if (ks.length > 40) cache = {}; return cache[key] = R;
  }
  const W = (R, i, j) => { const i0 = Math.max(0, i - 1), i1 = Math.min(NX, i + 1), o = j * (NX + 1); return R.U[j] * (R.E[o + i1] - R.E[o + i0]) / ((i1 - i0) * DX); };
  const idx = x => { const u = clamp((x - X0) / DX, 0, NX - 1e-6), i = Math.floor(u); return [i, u - i]; };
  // Höhe der Stromlinie, die ungestört auf z0 lief
  function line(R, x, z0) { const [i, f] = idx(x), v = clamp((z0 - ZG) / DZ, 0, NZ - 1e-6), j = Math.floor(v), g = v - j, n = NX + 1, a = R.E; return z0 + lerp(lerp(a[j * n + i], a[j * n + i + 1], f), lerp(a[(j + 1) * n + i], a[(j + 1) * n + i + 1], f), g); }
  // Zustand der Luft am Ort: ursprüngliche Höhe, Auf- oder Abwind, Wind quer zum Kamm, Turbulenz 0..1
  function air(R, x, z) {
    let a = ZG, b = ZT; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (line(R, x, m) > z) b = m; else a = m; } const z0 = (a + b) / 2, [i, f] = idx(x), v = clamp((z0 - ZG) / DZ, 0, NZ - 1e-6), j = Math.floor(v), g = v - j;
    const w = lerp(lerp(W(R, i, j), W(R, Math.min(NX, i + 1), j), f), lerp(W(R, i, j + 1), W(R, Math.min(NX, i + 1), j + 1), f), g), d = 150, sq = 2 * d / Math.max(60, line(R, x, z0 + d) - line(R, x, z0 - d)), u = lerp(R.U[j], R.U[j + 1], g) * clamp(sq, 0.25, 2.2);
    let tb = 0; for (const r of R.rot) { const dx = (x - r.x) / 5200, dz = (z - 3300) / 1500; tb = Math.max(tb, r.k * Math.exp(-dx * dx - dz * dz) * 1.15); } { const dx = (x - R.bx) / 9000, dz = (z - R.bz) / 1700; tb = Math.max(tb, R.brk * Math.exp(-dx * dx - dz * dz)); }
    return { z0, w: z < groundAt(x) + 200 ? w * 0.6 : w, u, tb: clamp(tb, 0, 1) };
  }
  // Wolken: Schichten feuchter Luft, die beim Heben um need Meter gesättigt sind [Mitte, halbe Dicke, need]
  const WET = { dry: { n: 'Dry', k: 0 }, some: { n: 'Moist layers', k: 1 }, wet: { n: 'Moist', k: 1.7 } };
  function clouds(R, wet) { const k = WET[wet].k, a = Math.max(R.amp, 1); return { cap: k ? [2500, 1050, 1500 - 420 * (k - 1)] : null, low: k ? [5250, lerp(480, 800, (k - 1) / 0.7), Math.max(140, a * (k > 1 ? 0.54 : 0.62))] : null, high: k ? [9300, lerp(420, 700, (k - 1) / 0.7), Math.max(130, a * (k > 1 ? 0.48 : 0.54))] : null, rotor: k ? R.rotor : 0 }; }
  const report = w => w <= -3 ? 'SEV MTW' : w <= -1.75 ? 'MOD MTW' : 'below MOD', FPM = 196.85;

  /* ---------- Morning Glory ---------- */
  // Zahlen vom 4. Oktober 1979: 11.2 m/s, 10 km Abstand, 0.8 hPa, 630 m stabile Schicht. +x: Zugrichtung (nach Südwesten)
  const MC = 11.2, ML = 10000, MH = 630, MA = 560, MB = 1450, MXC = -13000, MGT = 3600, MROLL = [1, 0.86, 0.72, 0.58, 0.46, 0.36], TPASS = -MXC / MC;
  const sech2 = u => { const c = Math.cosh(clamp(u, -20, 20)); return 1 / (c * c); };
  const crestX = t => MXC + MC * t;
  // e: Hebung der stabilen Schicht (m) im Abstand xi vor dem ersten Wellenberg, inv: Mächtigkeit der Inversion
  function bore(xi, inv) { inv = inv === undefined ? MH : inv; if (inv < 60) return { e: 0, d: 0, st: 0 }; const f = clamp(inv / MH, 0, 1.6), am = MA * Math.min(1.15, f); let e = 0, d = 0; for (let n = 0; n < 6; n++) { const u = (xi + n * ML) / MB, s = sech2(u), a = am * MROLL[n]; e += a * s; d += -2 * a * s * Math.tanh(clamp(u, -20, 20)) / MB; } const st = 1 - smooth(xi, -2200, 900); return { e: e + am * 0.20 * st, d, st }; }
  const vert = z => z < 700 ? Math.sin(clamp(z / 700, 0, 1) * Math.PI / 2) : Math.exp(-(z - 700) / 2600);
  // Luft am Ort: xi Abstand vor dem ersten Berg, z Höhe. w Steigen, u Wind in Zugrichtung, p Druckanstieg (hPa)
  function glory(xi, z, inv) { const b = bore(xi, inv), am = MA, onset = 1 - smooth(xi, 350, 1050), u0 = MC * 0.93 * clamp(b.e / am, 0, 1.1) * onset, k = z < 700 ? Math.cos(clamp(z / 700, 0, 1) * Math.PI / 2) : -0.12 * Math.exp(-(z - 700) / 1500); return { w: -MC * b.d * vert(z), u: 0.8 + u0 * lerp(0.15, 1, clamp(k, 0, 1)) + (k < 0 ? u0 * k : 0), p: 0.8 * b.st * (inv === undefined ? 1 : clamp(inv / MH, 0, 1)) + 0.45 * (b.e - am * 0.2 * b.st) / am, e: b.e }; }
  const front = (xi, inv) => { const i = inv === undefined ? MH : inv; return i < 60 ? 0 : smooth(-xi, -900, -420) * clamp(i / MH, 0, 1); };
  // Station Burketown: Wind (kt) mit Böen, Richtung, Druck, Temperatur
  function station(t) { const xi = 0 - crestX(t), a = glory(xi, 10), f = front(xi), g = f * (1 - smooth(-xi, 2600, 5200)), k = a.u * KT + 11 * smooth(-xi, 300, 2400) * (1 - smooth(-xi, 3000, 5600)), q = 1 + 0.16 * Math.sin(t * 0.9) * g + 0.1 * Math.sin(t * 2.3) * g; return { xi, kt: Math.max(1, k * q), gust: g > 0.4 ? Math.max(k * 1.3, 20) : 0, dir: f > 0.1 ? 40 : 160, p: 1012.0 + a.p, T: 23.4 - 0.7 * f, over: Math.abs(xi) < 1100 || Math.abs(xi + ML) < 1000 || Math.abs(xi + 2 * ML) < 900 }; }
  // Entstehung: Ortszeit 15 bis 32 (8 Uhr am nächsten Tag). Karte: x Ost, z Süd, Mitte 15° S 140.6° E
  const ORA = 15, ORE = 32, MEET = 21, BKT = [-113.7e3, 305.6e3];
  const wcoast = z => 1000 * lerp(lerp(118, 100, smooth(z, -4.4e5, -1.6e5)), lerp(100, 45, smooth(z, 0.9e5, 2.9e5)), smooth(z, -1.6e5, 0.9e5)), ecoast = z => 1000 * (z < -2.6e5 ? lerp(235, 285, (z + 4.4e5) / 1.8e5) : z < -0.3e5 ? lerp(285, 385, smooth(z, -2.6e5, -0.3e5)) : lerp(385, 560, smooth(z, -0.3e5, 2.6e5)));
  function breeze(h) { const a = clamp((h - 11) / (MEET - 11), 0, 1), L = { w: [], e: [], b: [], k: smooth(h, 11, 13) * (1 - smooth(h, MEET, MEET + 1.4)) }; for (let i = 0; i <= 40; i++) { const z = lerp(-3.9e5, 1.7e5, i / 40), w = wcoast(z), e = ecoast(z), m = w + 38000; L.w.push([lerp(w, m, a), z]); L.e.push([lerp(e, m + 4000, a), z]); }
    if (h > MEET) for (let i = 0; i <= 40; i++) { const z = lerp(-2.4e5, 1.5e5, i / 40), hd = lerp(248, 222, smooth(z, -2.4e5, 0.31e5)) - 9 * smooth(z, 0.31e5, 1.5e5), d = MC * 3600 * (h - MEET), x = lerp(wcoast(z) + 8000, 134e3, Math.exp(-Math.pow((z - 31e3) / 6e4, 2))); L.b.push([x + Math.sin(hd * DEG) * d, z - Math.cos(hd * DEG) * d, z]); } return L; }
  const ARR = MEET + Math.hypot(134e3 - BKT[0], 31e3 - BKT[1]) / MC / 3600;

  /* ---------- Flüge ---------- */
  // Gelände unter dem Flugweg: kommt aus dem Höhenmodell (Browser) oder aus dem Schnitt
  // xr: DA42 von Osten gegen den Wind über die Sierra. ang: Winkel des Flugwegs zum Kamm (90 = senkrecht)
  const TASX = 80, XS = 30000, XRT = 1500;
  function crossing(o) { // { kt, ang (Wind), air, ft, cut (90 oder 45), turn (s oder null) }
    const R = wave(o.kt, o.ang || 0, o.air), z0 = o.ft / FT, P = [], cap = z => clamp(4.6 - (z - 4000) / 1000 * 1.9, 0.6, 5), hd0 = (180 + (90 - o.cut)) * DEG; let x = XS, y = z0, hd = hd0, vz = 0, ias = 1, hit = null, lowest = 1e9, low = z0, tm = 0, turnT = null, over = null; const dt = 0.5, gz = o.ground || ((q) => groundAt(q)); const cx = TASX * Math.sin(o.cut * DEG) - R.U[Math.round((z0 - ZG) / DZ)] * Math.cos((o.ang || 0) * DEG) * 0.95; let s = o.cut === 45 ? Math.min(46000, XS * TASX * Math.cos(o.cut * DEG) / Math.max(25, cx)) : 0;
    for (let t = 0; t <= XRT; t += dt) {
      const a = air(R, x, y), g = gz(x, s), agl = y - g; P.push({ t, x, y, z: s, hd, w: a.w, u: a.u, tb: a.tb, vz, ias, agl, g }); if (agl < lowest && t > 10) lowest = agl; low = Math.min(low, y); tm = Math.max(tm, a.tb); if (agl < 30) { hit = t; break; } if (x < -21000 || x > XS + 3000 || Math.abs(s) > 80000) break; if (over === null && x < -1000) over = t;
      if (o.turn !== null && o.turn !== undefined && t >= o.turn) { if (turnT === null) turnT = t; const tgt = 2 * Math.PI, d = clamp(tgt - hd, -1, 1); hd += clamp(d, -2.6 * DEG * dt, 2.6 * DEG * dt); }
      const need = clamp((z0 - y) * 0.03, -4, 9) - a.w * 0.96, cl = clamp(need, -9, cap(y) * clamp((ias - 0.62) / 0.3, 0.15, 1)); vz += (cl + a.w - vz) * dt / 3.5; ias += ((cl > 0 ? 1 - 0.30 * Math.max(0, cl / cap(y) - 0.35) / 0.65 : 1 - cl * 0.008) - ias) * dt / 14;
      y += vz * dt; const v = TASX * clamp(ias, 0.7, 1.1); x += (Math.cos(hd) * v + a.u * Math.cos((o.ang || 0) * DEG)) * dt; s += (Math.sin(hd) * v) * dt;
    }
    const T = P[P.length - 1].t; return { P, T, dt, hit, lowest, low, loss: z0 - low, tm, R, turnT, over, at(t) { const u = clamp(t / dt, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i, a = P[i], b = P[i + 1], r = {}; for (const k in a) r[k] = lerp(a[k], b[k], f); return r; } };
  }
  // gl: ASK 21 entlang der Wolke. pos: Abstand vor dem Wellenberg (m)
  const GPOS = { front: { n: 'In front of the cloud', xi: 1350 }, top: { n: 'Above the crest', xi: 0 }, back: { n: 'Behind the cloud', xi: -950 } }, GSINK = 0.72, GV = 27.8, GLT = 300;
  function glide(pos) { const xi = GPOS[pos].xi, P = []; let y = 700, hit = null; for (let t = 0; t <= GLT; t += 0.5) { const w = glory(xi, y).w; P.push({ t, y, w, vz: w - GSINK }); y = clamp(y + (w - GSINK) * 0.5, 60, 1900); if (y <= 60 && hit === null) hit = t; } return { P, hit, xi, crab: Math.asin(MC / GV), gs: Math.sqrt(GV * GV - MC * MC), at(t) { const u = clamp(t / 0.5, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i; return { y: lerp(P[i].y, P[i + 1].y, f), w: P[i].w, vz: P[i].vz, d: t * Math.sqrt(GV * GV - MC * MC) }; } }; }
  // ld: C172 landet in Burketown. rwy '03' (nach Nordosten, der Welle entgegen) oder '21'. late: Sekunden, in denen die Böe vor oder nach dem Aufsetzen kommt
  const RWL = 1372, VREF = 65 / KT, LDT = 100;
  function landing(o) { // { rwy, when: 'before' | 'final' | 'after', ga: t | null }
    const dir = o.rwy === '03' ? -1 : 1, th = -dir * (RWL / 2 - 60), gs3 = Math.tan(3 * DEG), D0 = 1850, P = []; let x = th - dir * D0, y = D0 * gs3 + 15, v = VREF, vz = -v * gs3, thr = 0, gr = false, td = null, ga = false, min = 99, max = 0, below = 0;
    // Lage der Welle: das Flugzeug kreuzt die Böenfront rund 27 s nach Beginn (final): auf 03 fliegt es hinein, auf 21 von hinten durch sie hinaus, sonst ist sie fern oder schon durch
    const f0 = o.when === 'final' ? (x + dir * VREF * 27) - 620 - MC * 27 : o.when === 'before' ? x - 17000 * 1 - 9000 : 6400, cx = t => f0 + MC * t, dt = 0.1; { const u0 = glory(x - f0, 97).u; v = VREF + dir * u0; vz = -v * gs3; }   // eingeschwungen: 65 kt gegen die Luft
    for (let t = 0; t <= LDT; t += dt) {
      const xi = x - cx(t), a = glory(xi, Math.max(3, Math.min(y, 120))), gu = front(xi) * (1 - smooth(-xi, 2600, 5200)), u = a.u + gu * 1.7 * Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1), ias = v - dir * u, w = gr ? 0 : a.w * 0.7 - gu * 1.1 * Math.max(0, Math.sin(t * 0.8)) * smooth(y, 5, 40);
      const gp = Math.max(0, (th - x) * dir) * gs3 + 15 * smooth((th - x) * dir, -300, 0) * 0, dev = y - Math.max(0, (th + dir * 290 - x) * dir * gs3); P.push({ t, x, y, v: v * KT, ias: ias * KT, u: u * KT, dev, vz, gr, ga, xi, cx: cx(t) }); if (!gr) { min = Math.min(min, ias * KT); max = Math.max(max, ias * KT); if (!ga) below = Math.min(below, dev); }
      if (o.ga !== null && o.ga !== undefined && t >= o.ga && !gr) ga = true;
      if (gr) { v = Math.max(0, v - (y > 0 ? 0 : 2.4) * dt); x += dir * v * dt; if (v < 1.5) break; continue; }
      const want = ga ? VREF + 4 : VREF, e = want - ias; thr += (clamp(e * 0.22, -1.1, 1.7) - thr) * dt / 2.2; v += thr * dt; const lift = (ias * ias / (VREF * VREF) - 1) * 7.5, wantVz = ga ? 3.6 : y < 7 ? -0.6 - y * 0.12 : -(v) * gs3 - clamp(dev * 0.09, -1.6, 1.6); vz += (wantVz + lift + w - vz) * dt / 2.2; y += vz * dt; x += dir * v * dt;
      if (y <= 0) { y = 0; gr = true; td = { t, x, vs: vz, past: (x - th) * dir, ias: ias * KT }; vz = 0; } if (y > 260) break;
    }
    const l = P[P.length - 1]; return { P, T: l.t, dir, th, td, min, max, below, ga, stop: gr ? (l.x - th) * dir : null, over: gr && (l.x - th) * dir > RWL - 60, short: td && td.past < 0, cx, at(t) { const u = clamp(t / dt, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i, a = P[i], b = P[i + 1], r = {}; for (const k in a) r[k] = typeof a[k] === 'number' ? lerp(a[k], b[k], f) : a[k]; return r; } };
  }
  return { DEG, FT, KT, FPM, clamp, lerp, smooth, LAPSE, N2, parcel, natural, OST, OZ0, OUP, ZG, ZT, NZ, DZ, NX, DX, X0, X1, CREST, AIR, wave, line, air, W, clouds, WET, report, ridge, groundAt, shape, clearCache() { cache = {}; },
    MC, ML, MH, MA, MB, MXC, MGT, MROLL, TPASS, crestX, bore, glory, front, station, vert, ORA, ORE, MEET, BKT, ARR, breeze, wcoast, ecoast, crossing, XS, XRT, GPOS, glide, GSINK, GV, GLT, landing, RWL, VREF, LDT };
})();
if (typeof module !== 'undefined') module.exports = GW;
