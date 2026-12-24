// Rechenkern ohne Bild (auch mit node prüfbar): Wirbelspirale der Blattspitzen, Treffer der Blätter auf die Wirbel, Lärmquellen mit Richtung, Anflüge mit Lärm am Boden.
// psi = Azimut in Drehrichtung ab dem Heck (90° = vorlaufende Seite). Wirbel in Rotorradien: X nach hinten, Y zur vorlaufenden Seite, Z nach oben, ab der Ebene der Blattspitzen.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, HPW = 745.7, RAD = Math.PI / 180, TWO = Math.PI * 2;
const clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// N Blätter, R Radius, c Tiefe, om Drehzahl (rad/s), m Masse, dir +1 gegen den Uhrzeigersinn, f Widerstandsfläche (m²), b0 Konus, lb Grundpegel in 150 m (Lehrwert), hr Blattfrequenz des Heckrotors (Hz)
// Radius, Tiefe, Drehzahl und Masse stehen im Flughandbuch und in der Musterzulassung; f, b0 und alle Pegel sind Lehrwerte.
const HD = {
  r44: { id: 'r44', n: 'Robinson R44', k: 'R44', N: 2, R: 5.03, c: 0.254, om: 42.7, m: 1088, dir: 1, f: 0.95, h: 1.85, hr: 80.9, b0: 0.055, lb: 73, z0: 3.15 },
  h125: { id: 'h125', n: 'Airbus H125', k: 'H125', N: 3, R: 5.345, c: 0.35, om: 40.8, m: 2100, dir: -1, f: 1.0, h: 1.75, hr: 69.5, b0: 0.055, lb: 76, z0: 3.14 },
  h145: { id: 'h145', n: 'Airbus H145', k: 'H145', N: 5, R: 5.4, c: 0.325, om: 40.1, m: 3400, dir: 1, f: 1.25, h: 1.8, hr: 519, b0: 0.05, lb: 75, z0: 3.33 },
};
const area = H => Math.PI * H.R * H.R, vTip = H => H.om * H.R, bpf = H => H.N * H.om / TWO;
const schall = T => 331.3 * Math.sqrt(1 + T / 273.15);                                 // Schallgeschwindigkeit bei T °C
const machAdv = (H, kt, T) => (vTip(H) + kt * KTM) / schall(T);
/* Mittlere induzierte Geschwindigkeit nach Glauert (m/s): Th Schub, Vx in der Scheibe, Vz durch die Scheibe (von oben +) */
function vind(H, Th, Vx, Vz) { const q = Th / (2 * RHO0 * area(H)); let v = Math.sqrt(q); for (let i = 0; i < 60; i++) v = lerpR(v, q / Math.max(0.4 * Math.sqrt(q), Math.hypot(Vx, Vz + v)), 0.4); return v; }
/* Flugzustand. o: kt Fahrt, fpm Sinken +, dec Verzögerung (kt/s), bank Querneigung (°, rechts +), T °C, m Masse
   Verzögern neigt die Scheibe nach hinten: 0,1 g wirkt wie 5,7° mehr Sinkwinkel, 1 kt/s wie 3° */
function zustand(H, o) {
  const V = Math.max(0, o.kt) * KTM, W = (o.m || H.m) * G, n = 1 / Math.cos((o.bank || 0) * RAD), Th = W * n, vt = vTip(H), sink = (o.fpm || 0) / FPM, gam = V > 1 ? Math.asin(clampR(sink / V, -0.7, 0.7)) : 0, a = (o.dec || 0) * KTM / G, al = 0.5 * RHO0 * V * V * H.f / Th;
  const Vz = V * (al - a / n) - sink * (V > 1 ? 1 : 1), Vx = V * Math.cos(gam), vi = vind(H, Th, Vx, Vz), mu = Vx / vt, lam = Vz / vt, li = vi / vt, chi = Math.atan2(mu, Math.max(1e-4, lam + li));
  const T = o.T === undefined ? 15 : o.T, gs = Th / (H.N * RHO0 * vt * H.R) * 2.4;      // Wirbelstärke eines Blatts (m²/s), Lehrwert für den Formfaktor
  return { H, o, V, W, Th, n, vt, sink, gam, a, al, Vz, Vx, vi, mu, lam, li, chi, E: 0.75 * Math.min(chi, 1.5), b0: H.b0 * n, Gam: gs, T, Mat: (vt + V) / schall(T) };
}
/* ---------- Wirbelspirale ---------- */
const RV = 0.985;
/* Wirbelstück, das ein Blatt beim Azimut pv hinterliess, Alter ph (rad). Abwind verteilt nach Beddoes (Ungleichheit mit 0,75 gemildert): vorn und an den Seiten Aufwind, hinten stark */
function wirbel(z, pv, ph, out) {
  const X0 = RV * Math.cos(pv), Y = RV * Math.sin(pv), Xe = Math.sqrt(Math.max(0, 1 - Y * Y)), k = 1 - z.E * Math.abs(Y * Y * Y), t = z.mu > 1e-4 ? clampR((Xe - X0) / z.mu, 0, ph) : ph; out = out || {};
  const zi = z.li * (k * t + z.E * (X0 * t + z.mu * t * t / 2)) + 2 * z.li * k * (ph - t);
  out.X = X0 + z.mu * ph; out.Y = Y; out.Z = z.b0 * RV - z.lam * ph - zi; return out;
}
const AGE = 2.75 * TWO;
/* Treffer: Schnittpunkte des Blatts (Azimut p) mit allen Wirbelfäden, von oben gesehen. j = Blattabstand nach vorn (0 = eigener Wirbel).
   h Abstand (Radien), r Ort am Blatt, s Stärke, dr = Länge des Blatts, die in 2° Drehung getroffen wird (parallel = lang) */
const DP = 3 * RAD, WIN = 2 * RAD, _a = {}, _b = {};
function kreuz(z, p, j, von, bis, f) {
  const H = z.H, c = Math.cos(p), s = Math.sin(p), pb = p + j * TWO / H.N; let q0 = null, X0, Y0, Z0;
  for (let ph = von; ph <= bis; ph += DP) {
    wirbel(z, pb - ph, ph, _a); const e = -_a.X * s + _a.Y * c;
    if (q0 !== null && (q0 < 0) !== (e < 0)) { const t = q0 / (q0 - e), X = lerpR(X0, _a.X, t), Y = lerpR(Y0, _a.Y, t), r = X * c + Y * s; if (r > 0.2 && r < 1) f(r, lerpR(Z0, _a.Z, t), ph - DP + t * DP, Math.atan2(Math.abs((_a.X - X0) * -s + (_a.Y - Y0) * c), Math.abs((_a.X - X0) * c + (_a.Y - Y0) * s))); }
    q0 = e; X0 = _a.X; Y0 = _a.Y; Z0 = _a.Z;
  }
}
const kern = (H, ph) => Math.hypot(0.3 * H.c / H.R, 0.02 * Math.sqrt(ph / TWO), 0.012 * ph / TWO);   // Wirbelkern wächst, alte Wirbel schwanken
function treffer(z, p) {
  const L = []; for (let j = 0; j < z.H.N; j++) kreuz(z, p, j, j ? 0.05 : 0.6, AGE, (r, Z, ph, w) => {
    const h = Z - z.b0 * r, rc = kern(z.H, ph), U = Math.max(0.05, r + z.mu * Math.sin(p)), dr = Math.min(0.45, (r + 0.15) * WIN / Math.tan(Math.max(0.035, w)));   // je flacher der Winkel zwischen Blatt und Wirbel, desto mehr Blatt auf einmal
    L.push({ r, h, ph, j, w, dr, s: z.Gam / 15 * U * U * U * dr * 0.0075 / (h * h + rc * rc) });
  }); return L;
}
/* Druckimpulse über einen Umlauf (1°), dazu die stärksten Treffer */
const NP = 180;
function umlaufBvi(z) {
  const P = new Float32Array(NP), hits = []; let hm = 9; for (let i = 0; i < NP; i++) { const p = i / NP * TWO, L = z.V < 3 ? [] : treffer(z, p); let s = 0; for (const t of L) { s += t.s; hits.push([p, t]); } P[i] = s; }
  let pk = 0, ip = 0, e = 0; for (let i = 0; i < NP; i++) { if (P[i] > pk) { pk = P[i]; ip = i; } e += P[i] ** 4; }
  // Spitzen der vorlaufenden und der rücklaufenden Seite
  const EV = []; for (let i = 0; i < NP; i++) { let m = true; for (let k = -6; k <= 6; k++) if (P[(i + k + NP) % NP] > P[i]) m = false; if (m && P[i] > 0.14) { let b = null; for (const [p, t] of hits) if (Math.abs(p - i / NP * TWO) < 1e-6 && (!b || t.s > b.s)) b = t; if (b && !EV.some(e => Math.abs(e.p - i / NP * TWO) < 0.1)) EV.push({ p: i / NP * TWO, s: P[i], r: b.r, h: b.h, w: b.w }); } }
  EV.sort((a, b) => b.s - a.s); if (EV[0]) hm = Math.abs(EV[0].h) * z.H.R; return { P, pk, pp: ip / NP * TWO, rms: Math.pow(e / NP, 0.25), EV, hits, hm };
}
/* Luft, die die Wirbel einem Blatt bei r = 0.85 entgegenschicken (Biot-Savart über alle Fäden), als Änderung des Anstellwinkels in Grad, über einen Umlauf */
function sprung(z, r) {
  const H = z.H, vt = z.vt, Gm = 2 * z.Th / (H.N * RHO0 * vt * H.R), n = 180, A = new Float32Array(n), D = 4 * RAD, a = {}, b = {}; r = r || 0.85;
  for (let i = 0; i < n; i++) { const p = i / n * TWO, px = r * Math.cos(p), py = r * Math.sin(p), pz = z.b0 * r; let w = 0; for (let j = 0; j < H.N; j++) { const pb = p + j * TWO / H.N, a0 = j ? 0.05 : 0.6; wirbel(z, pb - a0, a0, a); for (let ph = a0 + D; ph < 2 * TWO; ph += D) { wirbel(z, pb - ph, ph, b); const mx = (a.X + b.X) / 2 - px, my = (a.Y + b.Y) / 2 - py, mz = (a.Z + b.Z) / 2 - pz, rc = Math.max(0.03, kern(H, ph)), q = Math.pow(mx * mx + my * my + mz * mz + rc * rc, 1.5); w += ((b.X - a.X) * my - (b.Y - a.Y) * mx) / q; a.X = b.X; a.Y = b.Y; a.Z = b.Z; } } A[i] = -w * Gm / (4 * Math.PI * H.R) / (vt * Math.max(0.2, r + z.mu * Math.sin(p))) / RAD; }
  const m = A.reduce((s, x) => s + x, 0) / n; for (let i = 0; i < n; i++) A[i] -= m; return A;
}
/* ---------- Lärm: Pegel in 150 m Abstand je Quelle, dann Richtung und Abstand ----------
   BVI-Karte über Fahrt und Sinkrate aus js/04-tabelle.js (gerechnet mit umlaufBvi durch src/tabelle.js). Alle Pegel in dB(A) sind Lehrwerte. */
const EGG = typeof TAB !== 'undefined' ? TAB : (() => { try { return require('./04-tabelle.js'); } catch (e) { return null; } })();
function karteBvi(id, kt, fpm) { const E = EGG, A = E[id], x = clampR((kt - E.k0) / E.dk, 0, E.nk - 1.001), y = clampR((fpm - E.f0) / E.df, 0, E.nf - 1.001), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = (m, n) => A[m * E.nf + n]; return lerpR(lerpR(q(i, j), q(i, j + 1), b), lerpR(q(i + 1, j), q(i + 1, j + 1), b), a); }
// Sinkrate, bei der der Rotor ohne Verzögerung und Kurve gleich nahe an seinen Wirbeln läge (ft/min)
function sinkWirk(z) { const V = z.V, W = z.W, vi1 = V > 1 ? vind(z.H, W, V, V * z.al * z.n) : 0, k = V > 1 ? (z.vi - vi1) : 0; return (z.sink + V * z.a / z.n + V * z.al * (z.n - 1) - k) * FPM; }
function quellen(z) {
  const H = z.H, kt = z.V / KTM, b = H.lb + 2.2 * ((kt - 80) / 50) ** 2 + 10 * Math.log10(z.n), th = H.lb - 8 + 130 * (z.Mat - 0.8) + 220 * Math.max(0, z.Mat - 0.86);
  return { base: b, bvi: H.lb + karteBvi(H.id, kt, sinkWirk(z)) + 20 * Math.log10(z.n), hsi: Math.min(th, H.lb + 18), tail: H.lb - (H.id === 'h145' ? 7 : 4) };
}
const dbSum = A => 10 * Math.log10(A.reduce((s, x) => s + Math.pow(10, x / 10), 0));
// Richtung im System des Rotors: a nach hinten, y zur vorlaufenden Seite, u nach unten (Einheitsvektor)
const _cB = [Math.cos(130 * RAD) * Math.cos(35 * RAD), Math.sin(130 * RAD) * Math.cos(35 * RAD), Math.sin(35 * RAD)];
const RICHT = {
  bvi: (a, y, u) => Math.max(-20, -14 * Math.pow(1 - (a * _cB[0] + y * _cB[1] + u * _cB[2]), 1.15)),
  hsi: (a, y, u) => { const h = Math.hypot(a, y) || 1e-6; return Math.max(-30, -26 * u * u - 6 * (1 - (a * -0.94 + y * 0.34) / h)); },
  base: (a, y, u) => -4 * (1 - clampR(u, 0, 1)), tail: (a, y, u) => -7 * y * y - 1,
};
function pegelTeile(q, a, y, u) { return { base: q.base + RICHT.base(a, y, u), bvi: q.bvi + RICHT.bvi(a, y, u), hsi: q.hsi + RICHT.hsi(a, y, u), tail: q.tail + RICHT.tail(a, y, u) }; }
const pegel150 = (q, a, y, u) => { const p = pegelTeile(q, a, y, u); return dbSum([p.base, p.bvi, p.hsi, p.tail]); };
const daempf = d => -20 * Math.log10(Math.max(12, d) / 150) - 0.005 * (d - 150);
/* Pegel am Punkt (x, y, z) der Welt für den Hubschrauber s { x, h, z, hd Kurs (0 = +x, rechts +), rol, pit } */
function richtung(H, s, x, y, z) { const dx = x - s.x, dy = y - (s.h + H.z0), dz = z - s.z, d = Math.hypot(dx, dy, dz) || 1, ch = Math.cos(s.hd), sh = Math.sin(s.hd); let f = (dx * ch + dz * sh) / d, r = (-dx * sh + dz * ch) / d, u = dy / d; const cp = Math.cos(s.pit), sp = Math.sin(s.pit), f1 = f * cp + u * sp, u1 = -f * sp + u * cp, cr = Math.cos(s.rol), sr = Math.sin(s.rol), r1 = r * cr - u1 * sr, u2 = r * sr + u1 * cr; return { d, a: -f1, y: H.dir * r1, u: -u2 }; }
function pegelBei(H, q, s, x, y, z) { const w = richtung(H, s, x, y, z); return pegel150(q, w.a, w.y, w.u) + daempf(w.d); }
/* ---------- Flüge ----------
   o: head, kind 'app' (Anflug auf den Platz bei x = 0; path flat 3°, norm 6°, steep 9°), 'turn' (Sinkflugkurve um 180° beim Dorf; side L oder R, lev = ohne Sinken), 'over' (Überflug; ft Höhe, kt Fahrt), T
   Das Dorf liegt bei x = -2200, die Messstelle beim Haus */
const DORF = { x: -2200, z: 0 }, MIC = { x: -2200, y: 1.5, z: 46 }, GAMMA = { flat: 3, norm: 6, steep: 9 };
const FCH = ['x', 'z', 'h', 'V', 'w', 'a', 'hd', 'rol', 'pit', 'L150', 'bvi', 'hsi', 'base', 'tail'];
function flight(o) {
  const H = HD[o.head || 'r44'], dt = 0.25, R = { o, H, dt, T: [], Lh: [], M: {} }; for (const k of FCH) R[k] = []; const kt = x => x * KTM;
  let x, z = 0, h, V, hd = 0, rol = 0, pit = 0, w = 0, t = 0; const g = Math.tan((GAMMA[o.path] || 6) * RAD), h1 = 1000 * FTM, tod = (h1 - 1.5) / g, aB = kt(1), aF = kt(1.4), V0 = kt(60);
  if (o.kind === 'app') { x = -5600; h = h1; V = kt(100); if (tod > 4300) x = -tod - 1400; } else if (o.kind === 'turn') { x = -3200; h = o.lev ? 230 : 290; V = kt(70); } else { x = -4600; h = (o.ft || 1000) * FTM; V = kt(o.kt || 100); }
  const x0 = x, hStart = h; let turned = 0, nE = 0;
  for (let i = 0; i < 1600; i++, t += dt) {
    let Vw = V, ww = 0, rw = 0; if (o.kind === 'app') { const s = -x, sB = tod + 250; Vw = Math.min(V0 + (s > sB ? Math.sqrt(V0 * V0 + 2 * aB * (s - sB)) - V0 : 0), kt(100), s > 6 ? Math.sqrt(2 * aF * (s - 4)) : 0.4 * Math.max(0, s)); const hw = Math.min(h1, 1.5 + g * Math.max(0, s - 25)); ww = clampR((hw - h) * 0.5 - (s < tod + 25 && s > 25 ? V * g : 0), -8, 2); if (s < 2.5) nE += dt; }
    else if (o.kind === 'turn') { ww = o.lev ? 0 : x < -2700 && !turned ? 0 : -500 / FPM - (turned ? 0.4 : 0.8); if (h < 120) ww = 0; if (x > DORF.x - 60 && turned < Math.PI) rw = 30 * RAD * (o.side === 'L' ? -1 : 1) * clampR((Math.PI - turned) / 0.35, 0.15, 1); }
    const Vn = V + clampR(Vw - V, -kt(2.5) * dt, kt(1) * dt), a = -(Vn - V) / dt; V = Vn; w += (ww - w) * Math.min(1, dt * 0.9); rol += clampR(rw - rol, -12 * RAD * dt, 12 * RAD * dt); const om = V > 5 ? G * Math.tan(rol) / V : 0; hd += om * dt; turned += Math.abs(om) * dt; x += V * Math.cos(hd) * dt; z += V * Math.sin(hd) * dt; h = Math.max(1, h + w * dt);
    const as = R.a.length ? lerpR(R.a[R.a.length - 1], a, 0.35) : a, zs = zustand(H, { kt: V / KTM, fpm: -w * FPM, dec: as / KTM, bank: rol / RAD, T: o.T }), q = quellen(zs); pit += (-(zs.al - as / G) - pit) * 0.5;
    R.T.push(t); const v = { x, z, h, V, w, a: as, hd, rol, pit, L150: dbSum([q.base, q.bvi, q.hsi, q.tail]), bvi: q.bvi, hsi: q.hsi, base: q.base, tail: q.tail }; for (const c of FCH) R[c].push(v[c]);
    if (o.kind === 'app') { if (R.M.tod === undefined && w < -1) R.M.tod = t; if (nE > 4) break; } else if (o.kind === 'turn') { if (R.M.turn === undefined && Math.abs(rol) > 0.1) R.M.turn = t; if (x < -3300 && turned > 2) break; } else if (x > 300) break;
    if (R.M.vill === undefined && x > DORF.x) R.M.vill = t;
  }
  R.n = R.T.length; R.tEnd = R.T[R.n - 1]; const c = schall(o.T === undefined ? 15 : o.T); let te = 0;
  // Pegel beim Haus: der Schall kommt um seine Laufzeit später an
  for (let i = 0; i < R.n; i++) { te = i; for (let k = 0; k < 5; k++) { const s = stateAt(R, te * dt); te = clampR(i - Math.hypot(s.x - MIC.x, s.h - MIC.y, s.z - MIC.z) / c / dt, 0, i); } const s = stateAt(R, te * dt); R.Lh.push(pegelBei(H, s, s, MIC.x, MIC.y, MIC.z)); }
  R.max = Math.max(...R.Lh); R.tMax = R.T[R.Lh.indexOf(R.max)]; R.s65 = R.Lh.filter(l => l > 65).length * dt; return R;
}
function stateAt(R, t) { const x = clampR(t / R.dt, 0, R.T.length - 1), i = Math.floor(x), j = Math.min(R.T.length - 1, i + 1), f = x - i, o = {}; for (const c of FCH) o[c] = lerpR(R[c][i], R[c][j], f); if (R.Lh.length > j) o.Lh = lerpR(R.Lh[i], R.Lh[j], f); return o; }
/* Spitzenpegel am Boden: Raster nx × nz über [x0, x1] × [z0, z1] */
const TEP = { x0: -6600, x1: 600, z0: -1500, z1: 1500, nx: 121, nz: 51 };
function teppich(R) { const A = new Float32Array(TEP.nx * TEP.nz).fill(0), st = []; for (let i = 0; i < R.n; i += 6) st.push(stateAt(R, R.T[i])); for (let j = 0; j < TEP.nz; j++) for (let i = 0; i < TEP.nx; i++) { const x = lerpR(TEP.x0, TEP.x1, i / (TEP.nx - 1)), z = lerpR(TEP.z0, TEP.z1, j / (TEP.nz - 1)); let m = 0; for (const s of st) { const d2 = (x - s.x) ** 2 + (z - s.z) ** 2; if (d2 > 6.5e6) continue; const l = pegelBei(R.H, s, s, x, 1.5, z); if (l > m) m = l; } A[j * TEP.nx + i] = m; } R.map = A; const f = (TEP.x1 - TEP.x0) / (TEP.nx - 1) * (TEP.z1 - TEP.z0) / (TEP.nz - 1) / 1e6; R.km75 = A.reduce((s, l) => s + (l > 75 ? f : 0), 0); return R; }
if (typeof module !== 'undefined') module.exports = { HD, RAD, KTM, FTM, FPM, G, vTip, bpf, schall, machAdv, vind, zustand, wirbel, treffer, umlaufBvi, sprung, kern, NP, karteBvi, sinkWirk, quellen, dbSum, RICHT, pegel150, pegelTeile, daempf, richtung, pegelBei, flight, stateAt, teppich, FCH, MIC, DORF };
