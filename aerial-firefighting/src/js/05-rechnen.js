// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Waldbrand auf einem Gitter, Wasserabwurf, H125 mit Löschkübel am Seil.
// Hubschrauber und Kübel sind zwei Massen an einem Seil, das nur zieht (wie in external-loads/). Der Kübel füllt sich im See, wird schwer
// und beim Abwurf in wenigen Sekunden leicht. Das Wasser fällt in Paketen, der Wind trägt sie, der Boden sammelt sie ein.
// Veröffentlicht sind Rotor, Leistungsgrenze, höchste Masse, Haken und VNE der H125 sowie die Regeln für Seillängen. Feuer, Rauch, Muster
// des Wassers, Leermasse, Kübel und das Verhalten des Piloten sind Lehrwerte.
// Koordinaten: s = x nach Osten, l = z nach Süden, h Höhe über dem Talboden (m), Geschwindigkeiten in m/s. Der Wind weht von Westen den Hang hinauf.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HK = { n: 'H125', R: 5.345, A: Math.PI * 5.345 * 5.345, tip: 216, sig: 0.0625, cd: 0.0095, kap: 1.15, eta: 0.885, f: 1.3, xmsn: 535, eng: 710, oew: 1350, max: 2800, hook: 1400, vne: 80 };
const PIV = 0.12;                                                     // Haken über der Unterkante der Kufen (m)
const TRP = [-6.05, 1.95, 0.93];                                      // Heckrotor: Lage hinter dem Mast, Höhe, Radius (m)
const BK = { vol: 1000, m: 60, leg: 2.95, hc: 0.55, cda: 0.5, cdf: 1.1, Tv: 3.6 };   // Kübel: Liter, leer (kg), Seilkopf bis Mitte (m), halbe Höhe, Widerstand leer und voll (m²), Entleerung (s)

/* ---------- Gelände: Talboden mit See, bewaldeter Hang, Berge ---------- */
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerpR(lerpR(hsh(i, j), hsh(i + 1, j), u), lerpR(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
const LAKE = { x: -170, z: 20, rx: 98, rz: 165, y: -1.2 };              // See: Mitte, Halbachsen, Wasserspiegel (m)
const lakeR = (x, z) => { const a = (x - LAKE.x) / LAKE.rx, b = (z - LAKE.z) / LAKE.rz, w = Math.atan2(b, a); return Math.hypot(a, b) * (1 + 0.07 * Math.sin(3 * w + 1) + 0.05 * Math.sin(5 * w + 2.4) + 0.025 * Math.sin(9 * w)); };
const RIVER = z => -355 + 46 * Math.sin(z * 0.0042) + 22 * Math.sin(z * 0.0113 + 1);
function hAt(x, z) {
  const rg = (f, a, b) => 1 - Math.abs(2 * vnoise(x * f + a, z * f + b) - 1), k = rg(0.00042, 31, 7), k2 = rg(0.0011, 5, 17), k3 = rg(0.0034, 8, 2), n = vnoise(x * 0.006 + 40, z * 0.006 + 12), kl = vnoise(x * 0.03, z * 0.03) - 0.5;
  const e = Math.max(0, x - 180), w = Math.max(0, -x - 520), hang = (e * 0.21 + Math.max(0, e - 520) * 0.14) * sst(0, 120, e) + w * 0.34 * sst(0, 160, w), fern = Math.max(sst(620, 2700, x), sst(760, 2900, -x), sst(5200, 11000, Math.abs(z)) * 0.8);
  let h = hang * (0.9 + 0.2 * n) + fern * (190 + 1050 * k * k + 420 * k2 * k2 * k + 120 * k3 * k) + sst(30, 200, hang) * 7 * kl + 1.6 * kl * sst(40, 150, Math.hypot(x, z)) * sst(0, 60, Math.abs(x + 140));
  if (h > 150) { const hw = sst(150, 560, h), wx = x + 90 * vnoise(x * 0.002, z * 0.002), wz = z + 90 * vnoise(x * 0.002 + 9, z * 0.002 + 4), g1 = 1 - Math.abs(2 * vnoise(wx * 0.0026 + 3, wz * 0.0026) - 1), g2 = 1 - Math.abs(2 * vnoise(wx * 0.0068, wz * 0.0068 + 6) - 1); h += hw * (150 * (g1 * g1 - 0.42) + 62 * g1 * (g2 - 0.5)); }   // Grate und Runsen
  h -= 3.2 * (1 - sst(6, 26, Math.abs(x - RIVER(z)))) * (1 - fern);
  const r = lakeR(x, z); if (r < 1.35) { const u = r < 1 ? LAKE.y - 7.5 * (1 - r * r) : LAKE.y + (r - 1) * 5; h = lerpR(u, Math.max(h, -0.4), sst(1.02, 1.35, r)); }
  return h;
}

/* ---------- Atmosphäre und Leistung ---------- */
function atmo(pa, oat) { const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th; return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6 }; }
const pAv = at => Math.min(HK.xmsn, HK.eng * at.de * Math.pow(at.th, -1.9));
// Leistung (kW) für Schub Th (N) bei Fahrt V, Steigen w und Widerstand Dg (N)
function pReq(at, Th, V, w, Dg) { const v0 = Math.sqrt(Math.max(Th, 1) / (2 * at.rho * HK.A)), q = V * V / 2, vi = Math.sqrt(Math.max(0, -q + Math.sqrt(q * q + v0 ** 4))), mu = V / HK.tip, prof = at.rho * HK.A * HK.tip ** 3 * HK.sig * HK.cd / 8 * (1 + 4.65 * mu * mu); return Math.max(40, (HK.kap * Th * vi + prof + (Dg || 0) * V + Th * w) / 1000 / HK.eta); }
// Gesamtmasse, die ausserhalb des Bodeneffekts schwebt (kg)
function hogeM(at, wind) { let a = 800, b = 5200; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (pReq(at, c * G, wind || 0, 0, 0) <= pAv(at)) a = c; else b = c; } return a; }
// Höchste Last am Haken: die kleinste der drei Grenzen
function liftM(at, fuel, wind) { const M = HK.oew + fuel, L = { hook: HK.hook, mass: HK.max - M, hover: hogeM(at, wind) - M }; const k = Object.keys(L).reduce((a, b) => L[b] < L[a] ? b : a); return { M, L, k, m: Math.max(0, L[k]) }; }
const downwash = (at, m) => 2 * Math.sqrt(m * G / (2 * at.rho * HK.A));
/* Abwind am Boden unter dem schwebenden Hubschrauber: der Strahl verliert mit dem Abstand an Kraft (Lehrwert) */
const washAt = (at, m, z) => downwash(at, m) * Math.min(1, Math.pow(2.6 * HK.R / Math.max(2.6 * HK.R, z + 3), 1.0));


const maxWater = (at, fuel) => { const l = liftM(at, fuel, 0); return { k: l.k, L: Math.max(0, l.m - BK.m) }; };   // Liter, 1 Liter = 1 kg
const period = L => 2 * Math.PI * Math.sqrt(L / G);

/* ---------- Waldbrand: Gitter aus Zellen von 8 m. Der Wind und der Hang treiben den Kopf, Flanken und Rücken sind langsamer ---------- */
const FG = { n: 64, d: 8, x0: 232, z0: -256 }, FN = FG.n * FG.n, NEED = 1.6;   // NEED: Liter je m², die Nadelwald mit viel Streu braucht (Deckungsgrad 4)
const cellX = i => FG.x0 + (i % FG.n + 0.5) * FG.d, cellZ = i => FG.z0 + (Math.floor(i / FG.n) + 0.5) * FG.d, cellAt = (x, z) => { const a = Math.floor((x - FG.x0) / FG.d), b = Math.floor((z - FG.z0) / FG.d); return a < 0 || b < 0 || a >= FG.n || b >= FG.n ? -1 : b * FG.n + a; };
const HAUS = { x: 632, z: -52 }, ANKER_P = { x: 270, z: 0 };          // Chalet oberhalb, Ankerpunkt am Waldrand
const FUEL = (() => { const f = new Float32Array(FN); for (let i = 0; i < FN; i++) { const x = cellX(i), z = cellZ(i); f[i] = x < 262 ? 0 : Math.hypot(x - HAUS.x, z - HAUS.z) < 17 ? 0.35 : 0.8 + 0.5 * vnoise(x * 0.021 + 7, z * 0.021 + 3); } return f; })();
const headRos = ws => 3 + 0.62 * ws, lbR = ws => 1.25 + 0.05 * ws;    // Kopf (m/min), Verhältnis Länge zu Breite, beides Lehrwerte
function rosDir(ws, c) { const L = lbR(ws), e = Math.sqrt(L * L - 1) / L; return headRos(ws) * (1 - e) / (1 - e * c); }   // c: Kosinus zur Windrichtung
const NB = (() => { const L = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const g = Math.abs(a) + Math.abs(b); if (g === 0 || a % 2 === 0 && b % 2 === 0) continue; L.push([a, b, Math.hypot(a, b) * FG.d, a / Math.hypot(a, b)]); } return L; })();
// Zustand je Zelle: 0 unverbrannt, 1 brennt, 2 ausgebrannt, 3 mit Wasser gekühlt (hält nur eine Weile), 4 von der Bodenmannschaft gelöscht
function mkFire(ws) {
  const F = { ws, t: 0, st: new Uint8Array(FN), ti: new Float32Array(FN), w: new Float32Array(FN), tc: new Float32Array(FN), ver: 0, spot: 0 };
  const zünd = i => { F.st[i] = 1; F.ti[i] = F.t; F.ver++; }; F.ignite = (x, z) => { const i = cellAt(x, z); if (i >= 0) zünd(i); };
  F.HOLD = 14; F.BURN = 9;
  F.step = dt => {                                                    // dt in Minuten
    F.t += dt; const n = FG.n, neu = [];
    for (let i = 0; i < FN; i++) {
      if (F.w[i] > 0) F.w[i] = Math.max(0, F.w[i] - dt * (F.st[i] === 0 ? 0.11 : 0.16));
      if (F.st[i] === 1) {
        const a = i % n, b = (i - a) / n, alt = F.t - F.ti[i];
        for (const [da, db, d, c] of NB) { const x = a + da, y = b + db; if (x < 0 || y < 0 || x >= n || y >= n) continue; const j = y * n + x; if (F.st[j] !== 0 || FUEL[j] <= 0 || F.w[j] > 0.45) continue; if (Math.abs(da) + Math.abs(db) > 2) { const m = (b + Math.sign(db) * (Math.abs(db) > 1 ? 1 : 0)) * n + a + Math.sign(da) * (Math.abs(da) > 1 ? 1 : 0); if (F.st[m] > 2 || F.w[m] > 0.45) continue; } if (alt * rosDir(F.ws, c) * FUEL[j] >= d) neu.push(j); }
        if (alt > F.BURN * (0.8 + 0.4 * FUEL[i])) { F.st[i] = 2; F.ver++; }
      } else if (F.st[i] === 3 && F.t - F.tc[i] > F.HOLD) { F.st[i] = 1; F.ti[i] = F.t - 1; F.ver++; }
    }
    for (const j of neu) if (F.st[j] === 0) zünd(j);
  };
  F.wet = (i, l) => { if (i < 0) return; F.w[i] += l; if (F.st[i] === 1 && F.w[i] >= NEED * 0.75) { F.st[i] = 3; F.tc[i] = F.t; } F.ver++; };
  F.rand = i => { const n = FG.n, a = i % n, b = (i - a) / n; if (F.st[i] === 0) return false; for (const [x, y] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) { if (x < 0 || y < 0 || x >= n || y >= n) continue; const j = y * n + x; if (F.st[j] === 0 && FUEL[j] > 0) return true; } return false; };
  F.stat = () => { let rand = 0, zu = 0, fl = 0, akt = 0, fertig = 0; for (let i = 0; i < FN; i++) { if (F.st[i] === 0) continue; fl++; if (F.st[i] === 1) akt++; if (F.rand(i)) { rand++; if (F.st[i] !== 1) zu++; if (F.st[i] === 2 || F.st[i] === 4) fertig++; } } return { rand, zu, akt, fertig, ha: fl * FG.d * FG.d / 1e4, held: rand ? zu / rand : 1, burn: akt }; };
  F.copy = () => { const Q = mkFire(F.ws); Q.t = F.t; Q.ver = 1; for (const k of ['st', 'ti', 'w', 'tc']) Q[k].set(F[k]); return Q; };
  return F;
}
const FIRE_T = 27, FIRE_WS = 12, FC = new Map();
function fireSnap(ws, tm) { const k = ws + '|' + tm; if (!FC.has(k)) { const F = mkFire(ws); F.ignite(302, 2); while (F.t < tm - 1e-6) F.step(0.25); FC.set(k, F); } return FC.get(k); }
const F0 = fireSnap(FIRE_WS, FIRE_T);
// Südliche Flanke: äusserste brennende Zelle bei x
function flankZ(F, x, sgn) { let r = null; const a = clampR(Math.floor((x - FG.x0) / FG.d), 0, FG.n - 1); for (let b = 0; b < FG.n; b++) { const i = b * FG.n + a; if (F.st[i] && (r === null || (sgn || 1) * cellZ(i) > (sgn || 1) * r)) r = cellZ(i); } return r === null ? 0 : r; }
const TGT = (() => { const x = 400, p = [360, 376, 392, 408, 424, 440].map(q => [q, flankZ(F0, q)]), mz = p.reduce((s, q) => s + q[1], 0) / p.length, k = p.reduce((s, q) => s + (q[0] - x) * (q[1] - mz), 0) / p.reduce((s, q) => s + (q[0] - x) ** 2, 0); return { x, z: mz, k: clampR(k, -0.25, 0.25) }; })();
const runZ = x => TGT.z - 2 + TGT.k * (clampR(x, 330, 480) - TGT.x);
const headX = F => { let m = 0; for (let i = 0; i < FN; i++) if (F.st[i]) m = Math.max(m, cellX(i)); return m; };
// Rauch: Mitte und Radius der Säule in der Höhe y über dem Brand, vom Wind gebogen (Lehrwerte)
const PLUME = { x: 455, z: 0, rise: 9 };
const drift = (y, ws) => (ws * KTM) * 0.95 * Math.pow(Math.max(0, y), 0.94) / PLUME.rise * 1.25;
function smokeAt(x, z, h) { const g = hAt(clampR(x, 300, 560), 0), y = h - g; if (y < 0) return 0; const cx = PLUME.x + drift(y, FIRE_WS), r = 62 + 0.3 * y, q = Math.hypot((x - cx) / (r * 1.9), (z - PLUME.z) / r); return (1 - sst(0.75, 1.25, q)) * (1 - sst(300, 620, y)); }

/* ---------- Wasserabwurf: Pakete fallen, bremsen, treiben im Wind und breiten sich aus ---------- */
const VT = 11, fallT = H => Math.max(0, H) / VT + 0.55 * (1 - Math.exp(-Math.max(0, H) / 6)), lossF = H => 1 - Math.exp(-Math.max(0, H - 8) / 175), sigA = H => 2.7 + 0.066 * Math.max(0, H), TAUV = 1.15;
function packet(t, x, z, h, us, ul, ws, l) { const H = Math.max(0.5, h - hAt(x, z)), tf = fallT(H), c = TAUV * (1 - Math.exp(-tf / TAUV)), wx = ws * KTM * Math.max(0, tf - c); return { t, tf, x0: x, z0: z, h0: h, us, ul, x: x + us * c + wx, z: z + ul * c, l: l * (1 - lossF(H)), s: sigA(H), l0: l }; }
// Verlauf der Entleerung: der Druck sinkt mit dem Spiegel
const outL = u => 1 - Math.pow(1 - clampR(u, 0, 1), 1.7);
// Muster eines geraden Abwurfs über ebenem Boden: Deckung entlang der Mitte (l/m²)
function pattern(v, H, vol, ws) { const P = [], n = 60; for (let i = 0; i < n; i++) { const a = outL(i / n), b = outL((i + 1) / n), tf = fallT(H), c = TAUV * (1 - Math.exp(-tf / TAUV)); P.push([v * BK.Tv * (i + 0.5) / n + v * c - (ws || 0) * KTM * Math.max(0, tf - c), (b - a) * vol * (1 - lossF(H))]); } const s = sigA(H), L = []; for (let x = -40; x <= 260; x += 2) { let q = 0; for (const [p, l] of P) q += l * Math.exp(-((x - p) ** 2) / (2 * s * s)) / (2 * Math.PI * s * s); L.push([x, q]); } return { L, max: Math.max(...L.map(p => p[1])), len: k => L.filter(p => p[1] >= k).length * 2, w: 2.507 * s }; }
// Wie viele Meter Feuerrand kühlt dieser Abwurf? Pakete auf das Gitter verteilen
function splat(P, tEnd, W) { W = W || new Float32Array(FN); for (const p of P) { if (p.t + p.tf > tEnd) continue; const r = p.s * 2.6, a0 = Math.max(0, Math.floor((p.x - r - FG.x0) / FG.d)), a1 = Math.min(FG.n - 1, Math.floor((p.x + r - FG.x0) / FG.d)), b0 = Math.max(0, Math.floor((p.z - r - FG.z0) / FG.d)), b1 = Math.min(FG.n - 1, Math.floor((p.z + r - FG.z0) / FG.d)); let sum = 0; const Q = []; for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { let g = 0; for (const u of [-0.25, 0.25]) for (const v of [-0.25, 0.25]) { const x = FG.x0 + (a + 0.5 + u) * FG.d - p.x, z = FG.z0 + (b + 0.5 + v) * FG.d - p.z; g += Math.exp(-(x * x + z * z) / (2 * p.s * p.s)); } Q.push([b * FG.n + a, g]); sum += g; } if (sum > 0) for (const [i, g] of Q) W[i] += p.l * g / sum / (FG.d * FG.d); } return W; }
function held(F, W) { let n = 0, best = 0; for (let i = 0; i < FN; i++) { if (F.st[i] === 1 && F.rand(i)) { best = Math.max(best, W[i]); if (W[i] >= NEED * 0.75) n++; } } return { m: n * FG.d, best }; }

/* ---------- Ein Flug ---------- */
const KIND = {
  park: { react: [] },
  trip: { react: ['norm'] },
  dip: { react: ['norm', 'heavy', 'snag', 'steep', 'recover'] },
  drop: { react: ['norm', 'low', 'high', 'fast', 'uphill', 'hold'] },
  smoke: { react: ['around', 'into'] },
  bare: { react: ['ok', 'short'] },
};
const FDEF = { kind: 'trip', react: 'norm', L: 20, fill: 1, fuel: 150, pa: 5000, oat: 28, ws: 12, H: 25, v: 30, hand: null };
const DROPK = { norm: {}, low: { H: 6, L: 15 }, high: { H: 75 }, fast: { v: 70 }, uphill: {}, hold: {} };
const CHAN = ['s', 'l', 'h', 'us', 'ul', 'w', 'psi', 'pit', 'rol', 'P', 'as', 'bs', 'bl', 'bh', 'ten', 'ang', 'th', 'W', 'sub', 'agl'];
const DT = 0.05, NSUB = 20;
// Weg aus Geraden und Kreisbögen: [x, z], [x, z] … oder { c: [x, z], r, a0, a1 }
function mkPath(seg) { const P = []; const add = (x, z) => { const q = P[P.length - 1]; if (q && Math.hypot(q[0] - x, q[1] - z) < 0.5) return; P.push([x, z, q ? q[2] + Math.hypot(x - q[0], z - q[1]) : 0]); }; for (const g of seg) { if (g.c) { const n = Math.ceil(Math.abs(g.a1 - g.a0) / 4); for (let i = 0; i <= n; i++) { const a = (g.a0 + (g.a1 - g.a0) * i / n) * D2; add(g.c[0] + g.r * Math.cos(a), g.c[1] + g.r * Math.sin(a)); } } else { const q = P[P.length - 1]; if (q) { const n = Math.ceil(Math.hypot(g[0] - q[0], g[1] - q[1]) / 8); for (let i = 1; i <= n; i++) add(lerpR(q[0], g[0], i / n), lerpR(q[1], g[1], i / n)); } else add(g[0], g[1]); } } P.len = P[P.length - 1][2]; return P; }
const pathAt = (P, d) => { d = clampR(d, 0, P.len); let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] <= d) a = m; else b = m; } const k = (d - P[a][2]) / Math.max(1e-6, P[b][2] - P[a][2]); return [lerpR(P[a][0], P[b][0], k), lerpR(P[a][1], P[b][1], k)]; };
const DIP = { x: LAKE.x + 6, z: LAKE.z };
function mkSim(o0) {
  const o = Object.assign({}, FDEF, o0); if (o.kind === 'drop' && !o.hand) Object.assign(o, DROPK[o.react] || {}, o.react === 'norm' ? { H: o.H, v: o.v, L: o.L } : {}); if (o.kind === 'bare') o.L = o.react === 'short' ? 5.6 : Math.max(15, o.L);
  const M = HK.oew + o.fuel, at = atmo(o.pa, o.oat), wind = o.ws * KTM, Ll = o.L + BK.leg, pa = pAv(at), volM = BK.vol * o.fill, off = Ll + BK.hc - PIV;   // off: Kufen über der Unterkante des Kübels
  const R = { o, at, M, Ll, T: [], PH: [], BT: [], dt: DT, ev: {}, end: null, pa, mMax: hogeM(at, 0), pk: [], gap: 99, angMax: 0, wMin: 0 };
  for (const c of CHAN) R[c] = []; R.gr = hAt;
  const s = { t: 0, s: 0, l: 0, h: 0, us: 0, ul: 0, w: 0, fs: 0, fl: 0, Tz: 0, Fs: 0, Fl: 0, Fy: 0, psi: Math.PI, pit: 0, rol: 0, P: 0, ph: '', tp: 0 };
  const b = { k: 'B', s: 0, l: 0, h: 0, vs: 0, vl: 0, vh: 0, ten: 0, W: 0, fix: false, sub: 0, bad: 0 }, cmd = { x: 0, y: 0, z: 0, drop: false }; let tV = null, W0 = 0, stop = 0, prog = 0, psiT = null, path = null, ang0 = 0;
  const set = q => { if (s.ph !== q) { s.ph = q; s.tp = s.t; if (R.ev[q] === undefined) R.ev[q] = s.t; } }, since = () => s.t - s.tp, end = e => { if (R.end === null) { R.end = e; R.tEnd = s.t; } };
  const bottom = () => b.h - BK.hc, agl = () => bottom() - hAt(b.s, b.l), rel = () => [b.s - s.s, b.l - s.l, b.h - s.h - PIV], angle = () => { if (b.k === '') return 0; const q = rel(); return Math.atan2(Math.hypot(q[0], q[1]), Math.max(0.01, -q[2])) / D2; };
  const place = (x, z, h, us, ul) => { s.s = x; s.l = z; s.h = h; s.us = us || 0; s.ul = ul || 0; const v = s.us - wind, th = Math.atan2(0.5 * at.rho * (b.W > 1 ? BK.cdf : BK.cda) * v * Math.abs(v), (BK.m + b.W) * G); b.s = x - Ll * Math.sin(th); b.l = z; b.h = h + PIV - Ll * Math.cos(th); b.vs = s.us; b.vl = s.ul; b.vh = 0; s.Fs = -(BK.m + b.W) * G * Math.tan(th); s.Fy = -(BK.m + b.W) * G; s.Tz = M * G - s.Fy; s.fs = -s.Fs / M; b.ten = Math.hypot(s.Fs, s.Fy); };
  const openV = () => { if (tV === null && b.W > 1) { tV = s.t; W0 = b.W; R.tDrop = s.t; R.hDrop = agl(); R.vDrop = Math.hypot(s.us, s.ul); R.xDrop = [b.s, b.l]; } };
  const K0 = o.kind, dn = o.react === 'uphill';
  /* Anfang */
  if (K0 === 'park') { place(DIP.x, DIP.z, LAKE.y + off + 3.5); set('park'); }
  else if (K0 === 'trip' || K0 === 'dip') { if (o.react === 'steep' || o.react === 'recover') { s.psi = 0; place(DIP.x - 150, DIP.z, LAKE.y + off + 74, 17); set('steep'); } else { place(DIP.x + 175, DIP.z, LAKE.y + off + 32, -14); set('appr'); } }
  else if (o.hand) { b.W = volM; place(560, runZ(560) + 22, hAt(560, runZ(560)) + off + 26, -9); set('hand'); }
  else if (K0 === 'drop') { b.W = volM; const x = dn ? TGT.x - 165 : TGT.x + 62 + o.v * KTM * 5.2, v = o.v * KTM; if (dn) s.psi = 0; place(x, runZ(x), hAt(x, runZ(x)) + off + o.H, dn ? v : -v); set('run'); }
  else if (K0 === 'smoke') { b.W = volM; s.psi = -Math.PI / 2; place(520, 300, hAt(520, 60) + off + 52, 0, -20); b.vl = s.ul; path = mkPath(o.react === 'into' ? [[520, 300], [520, -330]] : [[520, 300], [500, 235], { c: [410, 235], r: 90, a0: 0, a1: -90 }, [300, 145], { c: [300, 45], r: 100, a0: -270, a1: -180 }, [200, -120], { c: [300, -120], r: 100, a0: 180, a1: 262 }, [340, -222], [520, -250]]); set('smoke'); }
  else { s.psi = Math.PI; place(500, 330, 215, -(o.react === 'short' ? 36 : 40)); set('empty'); }
  if (K0 === 'smoke') { b.vl = s.ul; }
  const TRIP = () => mkPath([[DIP.x, DIP.z], [DIP.x - 150, DIP.z], { c: [DIP.x - 150, DIP.z + 150], r: 150, a0: -90, a1: -270 }, [500, DIP.z + 300], { c: [500, (DIP.z + 300 + runZ(500)) / 2], r: (DIP.z + 300 - runZ(500)) / 2, a0: 90, a1: -90 }, [480, runZ(480)], [330, runZ(330)], [200, runZ(330) - 14], [DIP.x + 60, DIP.z], [DIP.x - 200, DIP.z]]);
  // Wasser im Flug auslösen, damit die Mitte des Musters das Ziel trifft
  const leadX = () => { const H = Math.max(1, agl()), v = s.us, tf = fallT(H), c = TAUV * (1 - Math.exp(-tf / TAUV)); return v * (BK.Tv * 0.4) + v * c + wind * Math.max(0, tf - c); };
  function pilot() {
    const c = { s: 0, l: 0, w: 0 }, q = rel(), rs = b.vs - s.us, rl = b.vl - s.ul, height = (H, v) => { c.w = clampR((H - s.h) * 0.6, -(v || 2.5), v || 2.5); };
    const ruhig = (S, L, v) => { const w = Math.sqrt(G / Ll), pp = 0.66, z = 0.72, k1 = pp ** 4 * w * w, k2 = 4 * z * pp ** 3 * w, k4 = 4 * z * pp * w - k2, k3 = (4 * z * z + 2) * pp * pp * w * w - w * w - k1, e = (v || 1.2) * k2 / k1, u = b.sub > 0.3 || b.k === '' ? 0 : 1; c.s = k1 * clampR(S - s.s, -e, e) - k2 * s.us + u * (k4 * rs + k3 * (q[0] - ang0)); c.l = k1 * clampR(L - s.l, -e, e) - k2 * s.ul + u * (k4 * rl + k3 * q[1]); };
    const folge = (V, look) => { const n = path.length; let best = 1e9, bp = prog; for (let i = 0; i < n; i++) { if (path[i][2] < prog - 5 || path[i][2] > prog + 60) continue; const d = Math.hypot(path[i][0] - s.s, path[i][1] - s.l); if (d < best) { best = d; bp = path[i][2]; } } prog = Math.max(prog, bp); const p = pathAt(path, prog + (look || 1.5) * Math.max(8, V)), dx = p[0] - s.s, dl = p[1] - s.l, d = Math.hypot(dx, dl) || 1; c.s = (V * dx / d - s.us) * 0.75; c.l = (V * dl / d - s.ul) * 0.75; const a = Math.hypot(c.s, c.l), v = Math.hypot(s.us, s.ul) || 1, lo = (c.s * s.us + c.l * s.ul) / v, qx = c.s - lo * s.us / v, qz = c.l - lo * s.ul / v, lc = clampR(lo, -1.5, 1.3); c.s = lc * s.us / v + qx; c.l = lc * s.ul / v + qz; return a; };
    const grund = (H, v) => { const x1 = s.s + s.us * 0.9, l1 = s.l + s.ul * 0.9, sl = (hAt(s.s + s.us * 2.4, s.l + s.ul * 2.4) - hAt(s.s, s.l)) / 2.4, g = Math.max(hAt(x1, l1), hAt(s.s, s.l) - 2); c.w = clampR(sl + ((g + off + H) - s.h) * 0.55, -(v || 6), v || 6); };
    const auf = LAKE.y + off;
    switch (s.ph) {
      case 'park': ruhig(DIP.x, DIP.z); height(auf + 3.5); break;
      /* Anflug gegen den Wind, dann senkrecht ins Wasser */
      case 'appr': { const d = Math.max(0, s.s - DIP.x); c.s = clampR((-Math.min(15, Math.sqrt(2 * 0.62 * d)) - s.us) * 0.9, -0.7, 1.1) + 0.25 * rs; c.l = clampR((DIP.z - s.l) * 0.2 - s.ul * 0.9, -1, 1); if (d < 14) ruhig(DIP.x, DIP.z, 2.6); height(auf + 2.2 + 26 * sst(12, 150, d), 2.6); if (d < 1.6 && Math.abs(s.us) < 0.6 && s.h < auf + 3.4) set('down'); break; }
      case 'down': ruhig(DIP.x, DIP.z, 0.6); c.w = -0.9; if (b.sub > 0.9 || bottom() < LAKE.y - 1.5) set('fill'); break;
      case 'fill': ruhig(DIP.x, DIP.z, 0.6); c.w = clampR((auf - 2.1 - s.h) * 0.8, -0.6, 0.6); if (o.react === 'snag' && K0 === 'dip' && since() > 2) { b.fix = true; } if (since() > 3.4 && b.W > volM * 0.98) set('lift'); break;
      case 'lift': { ruhig(DIP.x, DIP.z, 0.6); c.w = b.ten > 0.5 * (b.W + BK.m) * G ? 0.9 : 0.6; if (b.fix) { c.w = 0.35; if (b.ten > (b.W + BK.m) * G * 1.02) set('snag'); break; } if (o.react === 'heavy' && since() > 7) { set('heavy'); break; } if (bottom() > LAKE.y + 3) { if (K0 === 'trip' || K0 === 'dip') { path = TRIP(); prog = 0; set('go'); } } if (since() > 11 && b.sub > 0.02) set('heavy'); break; }
      case 'heavy': ruhig(DIP.x, DIP.z, 0.6); c.w = tV === null ? 0.4 : 0.9; if (since() > 5) openV(); if (since() > 12) end('dumped'); break;
      case 'snag': c.w = since() < 4 ? 0.3 : -0.8; c.s = -0.5 * s.us + (since() < 4 ? 0.3 : 0.12 * (DIP.x - s.s)); c.l = since() < 4 ? 0.3 : -0.5 * s.ul + 0.12 * (DIP.z - s.l); if (since() > 6 && b.k !== '') { b.k = ''; b.ten = 0; R.tRel = s.t; end('cut'); set('clear'); } break;
      case 'clear': c.s = -0.4 * s.us; c.l = -0.4 * s.ul; height(auf + 9, 1.6); break;
      /* Steil und mit dem Wind: der Hubschrauber holt seinen eigenen Abwind ein */
      case 'steep': { const d = Math.max(0, DIP.x - s.s); c.s = clampR((Math.min(17, Math.sqrt(2 * 1.15 * d)) - s.us) * 0.9, -1.7, 0.6); c.l = 0; c.w = -Math.min(5.6, 2 + since()); if (Math.abs(s.us - wind) < 6 && s.w < -3.6) { set('ring'); } break; }
      case 'ring': c.s = clampR((2 - s.us) * 0.5, -1.4, 1.4); c.w = 1.5; if (o.react === 'recover' && since() > 1.3) set('out'); if (agl() < 5 + 0 || s.h < auf - 1.5) { end('splash'); } break;
      case 'out': c.s = 2.6; c.w = s.us - wind > 9 ? 2.4 : -5; if (since() > 9) { end('ok'); } break;
      /* Zum Feuer: im Steigen eine Platzrunde neben dem Brand, dann hangabwärts und gegen den Wind entlang der Flanke */
      case 'go': { const V = prog < 30 ? 11 : prog < 120 ? 18 : 23; folge(V); const yT = lerpR(auf + 14, hAt(500, runZ(500)) + off + o.H + 16, sst(90, 1180, prog)); height(yT, 4.6); if (K0 === 'dip' && since() > 11) end('ok'); if (s.s > 420 && s.us < -2) set('run'); break; }
      case 'run': {
        const V = o.v * KTM; if (path) folge(V, 1.8); else { const sg = dn ? 1 : -1; c.s = clampR((sg * V - s.us) * 0.8, -1.2, 1.2); const zT = runZ(s.s + sg * 14); c.l = clampR((zT - s.l) * 0.35 - s.ul * 1.1, -1.4, 1.4); }
        grund(o.H); if ((TGT.x - b.s - leadX()) * (dn ? 1 : -1) <= 0) { if (o.react === 'hold') set('exit'); else { openV(); set('drop'); } } break; }
      case 'drop': { const V = o.v * KTM; if (path) folge(V, 1.8); else { c.s = clampR(((dn ? V : -V) - s.us) * 0.6, -1, 1); c.l = clampR(-s.ul * 0.8, -1, 1); } c.w = clampR(s.w, -6, 3); if (b.W < 1 && since() > BK.Tv + 0.4) set('exit'); break; }
      case 'exit': if (path) { folge(20); height(lerpR(s.h, auf + 25, 0.5), 5); if (s.s < DIP.x + 130) end('ok'); } else if (dn) { c.s = clampR((14 - s.us) * 0.5, -1.2, 1); c.l = since() < 9 ? 1.5 : -0.4 * s.ul; grund(o.H + 22, 5); if (since() > 11) end('ok'); } else { c.s = clampR((-22 - s.us) * 0.5, -1, 1); c.l = -0.5 * s.ul; c.w = o.react === 'hold' ? 0.6 : clampR(-0.12 * since(), -2, 0.2); if (since() > 9) end('ok'); } break;
      case 'smoke': { folge(17); const g = hAt(s.s, s.l), sm = smokeAt(s.s, s.l, s.h); R.inS = Math.max(R.inS || 0, sm); height(o.react === 'into' ? hAt(520, 60) + off + 52 : Math.max(hAt(520, 60) + off + 52 - 40 * sst(60, 250, prog) + 30 * sst(620, 800, prog), g + off + 25), 4); if (sm > 0.35 && R.ev.inside === undefined) R.ev.inside = s.t; if (prog > path.len - 45) end('ok'); break; }
      case 'empty': { const V = o.react === 'short' ? 36 : 40; c.s = clampR((-V - s.us + wind) * 0.5, -1, 1); c.l = -0.5 * s.ul; height(215); if (o.react === 'short' && since() > 7 && !b.bad) { b.bad = 1; R.tBad = s.t; } if (since() > 24) end('ok'); break; }
      case 'hit': c.s = -0.3 * s.us; c.w = -4; break;
      case 'hand': { const cp = Math.cos(s.psi), sp = Math.sin(s.psi), f = 2.3 * cmd.y - 0.12 * (s.us * cp + s.ul * sp), r = 2.3 * cmd.x - 0.2 * (-s.us * sp + s.ul * cp); c.s = f * cp - r * sp + 0.12 * rs; c.l = f * sp + r * cp + 0.12 * rl; const sl = (hAt(s.s + s.us, s.l + s.ul) - hAt(s.s, s.l)); c.w = cmd.z * 3.2 + clampR(sl, -6, 6); if (cmd.drop) openV(); break; }
    }
    return c;
  }
  function step() {
    if (R.end !== null && !o.hand && s.t > R.tEnd + (R.end === 'splash' ? 1.2 : R.end === 'tail' ? 2.2 : 4)) return false;
    const c = pilot(), dt = DT, h = DT / NSUB, m = b.k === '' ? 0 : BK.m + b.W, am = 7; ang0 = 0;
    const as = clampR(c.s, -am, am) - s.Fs / M, al = clampR(c.l, -am, am) - s.Fl / M, kf = dt / (0.32 + dt); s.fs += (as - s.fs) * kf; s.fl += (al - s.fl) * kf;
    /* Rauch: warme, unruhige Luft */
    const sm = K0 === 'smoke' ? smokeAt(s.s, s.l, s.h) : 0; stop = sm; const va = Math.hypot(s.us - wind, s.ul), P0 = pReq(at, Math.max(s.Tz, 1), va, 0, 0.5 * at.rho * HK.f * va * va), wCap = Math.max(-1.5, (pa * (1 - 0.25 * sm) * 1.0 - P0) * 1000 * HK.eta / Math.max(s.Tz, 1)); let wc = Math.min(c.w, Math.max(0.15, wCap)); if (s.ph === 'heavy' && tV === null) wc = Math.min(wc, 0.05);
    let az = clampR((wc - s.w) * 1.2, s.ph === 'steep' ? -2.6 : -2.6, 2.4); const lim = R.mMax * G * 1.03 * (1 + 0.02 * Math.min(15, va)), thc = s.ph === 'ring' ? (M * G - s.Fy) * (0.93 - 0.05 * sst(0, 2.5, since())) : s.ph === 'out' && s.us - wind < 7 ? (M * G - s.Fy) * 0.93 : Math.min(lim, M * (G + az) - s.Fy); s.Tz += (thc - s.Tz) * dt / (0.22 + dt); let Fs = 0, Fl = 0, Fy = 0; const gz = sm * (2.6 * Math.sin(s.t * 1.9) + 1.8 * Math.sin(s.t * 3.3 + 1) + 1.2);
    /* Ventil: Wasser läuft aus, jedes Zeitstück ist ein Paket */
    if (tV !== null && b.W > 0) { const W1 = W0 * (1 - outL((s.t + dt - tV) / BK.Tv)), l = b.W - W1; if (l > 0) { if (bottom() > LAKE.y + 0.2) R.pk.push(packet(s.t, b.s, b.l, bottom(), b.vs, b.vl, o.ws, l)); b.W = Math.max(0, W1); } }
    /* Wasser im See */
    const tief = LAKE.y - bottom(), imSee = lakeR(b.s, b.l) < 0.99 && b.k !== ''; b.sub = imSee ? clampR(tief / (2 * BK.hc), 0, 1) : 0; if (b.sub > 0.75 && tV === null && b.W < volM && (s.ph === 'down' || s.ph === 'fill' || o.hand)) b.W = Math.min(volM, b.W + 420 * dt);
    if (b.k !== '') { const Om = b.W < 50 ? 30 : 15, mm = BK.m + b.W, kS = mm * Om * Om; for (let i = 0; i < NSUB; i++) {
      const x = b.s - s.s, y = b.l - s.l, z = b.h - s.h - PIV, d = Math.hypot(x, y, z), nx = x / d, ny = y / d, nz = z / d, vr = (b.vs - s.us) * nx + (b.vl - s.ul) * ny + (b.vh - s.w) * nz; let F = 0; if (d > Ll) F = Math.max(0, kS * (d - Ll) + 0.36 * Om * mm * vr);
      const ax = b.vs - wind, vv = Math.hypot(ax, b.vl, b.vh), cda = b.bad ? 1.5 : lerpR(BK.cda, BK.cdf, Math.min(1, b.W / 700)), q = 0.5 * at.rho * cda * vv / mm, gw = G * (BK.m * (1 - 0.35 * b.sub) + b.W * (1 - b.sub)) / mm, dw = b.sub * 3.2; let as1 = -F * nx / mm - q * ax - dw * b.vs, al1 = -F * ny / mm - q * b.vl - dw * b.vl, ah1 = -gw - F * nz / mm - q * b.vh - dw * b.vh; const la = 0.13 * (b.vl - s.ul); al1 -= la; as1 -= 0.05 * (b.vs - s.us);
      if (b.bad) ah1 += 0.5 * at.rho * 2.3 * ax * ax / mm * (0.75 + 0.35 * Math.sin(s.t * 5));   // zusammengefallener Kübel: segelt wie ein Lappen
      if (b.fix) { b.vs = b.vl = b.vh = 0; } else { b.vs += as1 * h; b.vl += al1 * h; b.vh += ah1 * h; b.s += b.vs * h; b.l += b.vl * h; b.h += b.vh * h; } const g = hAt(b.s, b.l) + BK.hc; if (b.h < g) { b.h = g; if (b.vh < 0) b.vh = 0; b.vs *= 0.98; b.vl *= 0.98; if (o.hand && !b.sub && R.tGnd === undefined) R.tGnd = s.t; }
      s.us += (s.fs + F * nx / M) * h; s.ul += (s.fl + F * ny / M) * h; s.w += ((s.Tz + F * nz) / M - G + gz) * h; s.s += s.us * h; s.l += s.ul * h; s.h += s.w * h; Fs += F * nx / NSUB; Fl += F * ny / NSUB; Fy += F * nz / NSUB; } }
    else { s.us += s.fs * dt; s.ul += s.fl * dt; s.w += (s.Tz / M - G) * dt; s.s += s.us * dt; s.l += s.ul * dt; s.h += s.w * dt; }
    b.ten = Math.hypot(Fs, Fl, Fy); const kt = dt / (0.3 + dt), ky = dt / (0.5 + dt); s.Fs += (Fs - s.Fs) * kt; s.Fl += (Fl - s.Fl) * kt; s.Fy += (Fy - s.Fy) * ky; if (!isFinite(s.h) || !isFinite(b.h)) { end('nan'); return false; }
    if (b.k === '') { b.vh = 0; }
    /* Lage des Rumpfs: die Nase folgt dem Weg, sobald Fahrt da ist */
    const Vg = Math.hypot(s.us, s.ul); if (Vg > 6 && !o.hand && s.ph !== 'ring' && s.ph !== 'out') { let d = Math.atan2(s.ul, s.us) - s.psi; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 2.6) s.psi += clampR(d * 1.6, -0.6, 0.6) * dt; }
    const ax = s.us - wind, dg = 0.5 * at.rho * HK.f * va * va / M, cp = Math.cos(s.psi), sp = Math.sin(s.psi), up = Math.max(4, s.Tz / M), dirx = va > 0.5 ? ax / va : 0, dirl = va > 0.5 ? s.ul / va : 0, tx = s.fs + dg * dirx, tl = s.fl + dg * dirl, af = tx * cp + tl * sp, ar = tl * cp - tx * sp;
    s.pit += (-Math.atan2(af, up) - s.pit) * Math.min(1, dt * 6); s.rol += (Math.atan2(ar, up) + sm * 0.09 * Math.sin(s.t * 2.7) - s.rol) * Math.min(1, dt * 6);
    s.P = s.ph === 'ring' ? pa : clampR(pReq(at, s.Tz, va, s.w, 0.5 * at.rho * HK.f * va * va), 40, pa * 1.02);
    s.t += dt; R.angMax = Math.max(R.angMax, angle()); if (s.ph === 'ring') R.wMin = Math.min(R.wMin, s.w);
    if (K0 === 'bare' && b.k === 'B') { const g = tailGap(b, s, Ll); R.gap = Math.min(R.gap, g); if (g < 0.25 && R.tHit === undefined) { R.tHit = s.t; set('hit'); end('tail'); } }
    if (s.h < hAt(s.s, s.l) + 0.5 && R.end === null && !o.hand) end('ground'); if (K0 === 'park' && s.t > 40) return false; return true;
  }
  const rec = () => { R.T.push(s.t); R.PH.push(s.ph); R.BT.push(b.k + (b.fix ? '!' : '') + (b.bad ? '~' : '')); const v = { s: s.s, l: s.l, h: s.h, us: s.us, ul: s.ul, w: s.w, psi: s.psi, pit: s.pit, rol: s.rol, P: s.P, as: Math.hypot(s.us - wind, s.ul), bs: b.s, bl: b.l, bh: b.h, ten: b.ten, ang: angle(), th: s.Tz, W: b.W, sub: b.sub, agl: agl() }; for (const c of CHAN) R[c].push(v[c]); };
  return { o, R, s, b, cmd, step, rec, angle, openV };
}
/* Abstand des Seils zur Scheibe des Heckrotors (m), in Achsen des Rumpfs */
function tailGap(b, s, L) { const x = (b.s - s.s) * Math.cos(s.psi) + (b.l - s.l) * Math.sin(s.psi), y = b.h - s.h - PIV, c = Math.cos(s.pit), q = Math.sin(s.pit); let g = 99; for (let i = 0; i <= 24; i++) { const u = i / 24, X = x * u, Y = y * u; g = Math.min(g, Math.hypot(X * c + Y * q - TRP[0], Y * c - X * q + PIV - TRP[1]) - TRP[2]); } return g; }
const FLC = new Map();
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), k = JSON.stringify(o); if (FLC.has(k)) return FLC.get(k); const Q = mkSim(o), R = Q.R; Q.rec();
  while (Q.s.t < 260) { const go = Q.step(); Q.rec(); if (!go) break; }
  R.n = R.T.length; R.last = R.T[R.n - 1]; if (R.end === null) R.end = o.kind === 'park' ? 'ok' : 'time'; if (R.tEnd === undefined) R.tEnd = R.last; if (R.pk.length) { R.wet = splat(R.pk, 1e9); R.held = held(F0, R.wet); R.tHitG = Math.min(...R.pk.map(p => p.t + p.tf)); } if (FLC.size > 40) FLC.clear(); FLC.set(k, R); return R;
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), k = f - i, j = Math.min(R.n - 1, Math.round(f)), h = { t, ph: R.PH[j], b: R.BT[j] }; for (const c of CHAN) h[c] = lerpR(R[c][i], R[c][i + 1], k); return h; }

/* ---------- Löschaktion: eine Runde nach der anderen. Weg Wasserstelle – Feuer bestimmt, wie oft Wasser kommt ---------- */
const SRC = { lake: { n: 'Lake', d: 0.55 }, river: { n: 'Far reservoir', d: 4 }, far: { n: 'Lake in the next valley', d: 9 } };
const turnMin = (km, v) => 2 * km * 1000 / ((v || 75) * KTM) / 60 + 1.6;   // Umlauf (min): hin und zurück, dazu 1.6 min für Aufnahme, Anflug und Abwurf
const lPerH = (km, vol) => 60 / turnMin(km) * (vol || BK.vol);
// Linie eines Abwurfs am Feuerrand: nächste brennende Randzelle zu (x, z), Richtung aus den Randzellen in der Nähe
function edgeLine(F, x, z, half) { let b = -1, bd = 1e9; const R = []; for (let i = 0; i < FN; i++) if (F.st[i] && F.rand(i)) { R.push(i); if (F.st[i] === 1) { const d = Math.hypot(cellX(i) - x, cellZ(i) - z); if (d < bd) { bd = d; b = i; } } } if (b < 0) return null; const x0 = cellX(b), z0 = cellZ(b); let n = 0, mx = 0, mz = 0, xx = 0, zz = 0, xz = 0; const N = R.filter(i => Math.hypot(cellX(i) - x0, cellZ(i) - z0) < 34); for (const i of N) { mx += cellX(i); mz += cellZ(i); n++; } mx /= n; mz /= n; for (const i of N) { const a = cellX(i) - mx, c = cellZ(i) - mz; xx += a * a; zz += c * c; xz += a * c; } const w = 0.5 * Math.atan2(2 * xz, xx - zz), c = Math.cos(w), q = Math.sin(w), h = half || 27; return { i: b, x: x0, z: z0, a: [x0 - c * h, z0 - q * h], b: [x0 + c * h, z0 + q * h], w }; }
// att: Zeit in Minuten; der Hubschrauber fliegt Runden zwischen Wasser und Feuer, die Bodenmannschaft löscht vom Ankerpunkt aus nach
const ATT = { t0: 12, fs: 0.2, crewV: 45, crewT: 0.42, tDip: 0.55, tDrop: 0.12 };
function mkAttack(o) {
  o = Object.assign({ src: 'lake', ws: FIRE_WS }, o); const F = mkFire(o.ws); F.ignite(302, 2); while (F.t < ATT.t0 - 1e-6) F.step(0.25); F.HOLD = 22 * ATT.fs; const km = SRC[o.src].d, lap = turnMin(km), A = { o, F, t: 0, lap, u: 0, n: 0, litres: 0, tgt: null, want: null, end: null, drops: [], crew: [ANKER_P.x + 4, ANKER_P.z], cz: -1, cw: 0, W: new Float32Array(FN), log: [] };
  const haus = cellAt(HAUS.x, HAUS.z); A.best = 0; let ruhe = 0;
  A.line = (x, z) => edgeLine(F, x, z); A.aim = (x, z) => { const l = A.line(x, z); if (l) A.want = [l.x, l.z]; return l; };
  const next = () => A.want ? edgeLine(F, A.want[0], A.want[1]) : A.lastL || edgeLine(F, ANKER_P.x, ANKER_P.z);   // ohne neues Ziel fällt das Wasser wieder auf dieselbe Stelle
  A.plan = next;
  A.step = dt => {   // höchstens 0.1 min
    if (A.end) return; A.t += dt; F.step(dt * ATT.fs); const u0 = A.u; A.u += dt / lap; const uD = 0.5; A.tgt = A.u < uD ? next() : A.tgt;
    if (u0 < uD && A.u >= uD) { const l = A.tgt = next(); if (l) { const P = []; for (let i = 0; i < 14; i++) { const k = (i + 0.5) / 14; P.push({ t: 0, tf: 0, x: lerpR(l.a[0], l.b[0], k), z: lerpR(l.a[1], l.b[1], k), s: 4.4, l: BK.vol * 0.86 / 14 }); } const W = splat(P, 1); for (let i = 0; i < FN; i++) if (W[i] > 0.02) F.wet(i, W[i]); A.n++; A.litres += BK.vol; A.last = [l.x, l.z]; A.lastL = l; A.drops.push({ a: l.a, b: l.b, t: A.t }); A.want = null; } }
    if (A.u >= 1) A.u -= 1;
    /* Bodenmannschaft: nächste gekühlte oder schwache Randzelle */
    if (A.cz < 0 || !(F.st[A.cz] === 3 || F.st[A.cz] === 1)) { let b = -1, bd = 70; for (let i = 0; i < FN; i++) if ((F.st[i] === 3 || F.st[i] === 1 && F.t - F.ti[i] > 5) && F.rand(i)) { const d = Math.hypot(cellX(i) - A.crew[0], cellZ(i) - A.crew[1]) + (F.st[i] === 1 ? 14 : 0); if (d < bd) { bd = d; b = i; } } A.cz = b; A.cw = 0; }
    if (A.cz >= 0) { const x = cellX(A.cz), z = cellZ(A.cz), d = Math.hypot(x - A.crew[0], z - A.crew[1]); if (d > 7) { const k = Math.min(1, ATT.crewV * dt / d); A.crew[0] += (x - A.crew[0]) * k; A.crew[1] += (z - A.crew[1]) * k; } else if ((A.cw += dt) > ATT.crewT) { F.st[A.cz] = 4; F.ver++; A.cz = -1; } }
    const q = A.st = F.stat(); q.offen = 0; for (let i = 0; i < FN; i++) if (F.st[i] === 1 && F.rand(i)) q.offen++; A.best = Math.max(A.best, q.held);
    ruhe = q.offen === 0 ? ruhe + dt : 0; if (ruhe > 1.5) A.end = 'won'; else if (F.st[haus] === 1) A.end = 'house'; else if (q.ha > 9.5) A.end = 'big'; else if (A.t > 75) A.end = 'late';
  };
  A.st = F.stat(); A.st.offen = A.st.rand; return A;
}
if (typeof module !== 'undefined') module.exports = { HK, BK, KIND, CHAN, G, KTM, FTM, FPM, D2, PIV, TRP, LAKE, lakeR, DIP, TGT, runZ, HAUS, FG, FN, FUEL, NEED, F0, FIRE_T, FIRE_WS, cellX, cellZ, cellAt, mkFire, fireSnap, flankZ, headX, headRos, lbR, rosDir, smokeAt, drift, hAt, atmo, pAv, pReq, hogeM, liftM, maxWater, downwash, washAt, period, pattern, packet, splat, held, fallT, lossF, sigA, mkSim, flight, stateAt, tailGap, SRC, turnMin, lPerH, mkAttack, edgeLine, ATT };
