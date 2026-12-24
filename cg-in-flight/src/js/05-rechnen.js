// Rechenkern ohne Bild: Tanks der A380, Schwerpunkt, Grenzen, Kräfte an Flügel und Höhenflosse, Widerstand, Flug mit Umpumpen, Stabilität.
// Auch mit node prüfbar: node cg-in-flight/src/pruefen.js
// x in Metern ab der Flugzeugnase nach hinten, Massen in Tonnen, Zeit in Minuten, Schwerpunkt in % MAC.
const CG = (function () {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
  const lin = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return mix(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; };

  /* ---------- Grundriss ---------- Stützpunkte des Flügels aus a380/src/js/03-wing-tail.js (Airbus-Draufsicht), [Spannweite, x] */
  const LE = [[0, 15.55], [3.57, 18.5], [4, 19.21], [5, 20.41], [6, 21.27], [8, 22.92], [10, 24.56], [12, 26.22], [14, 27.87], [17, 30.15], [20, 32.36], [25, 36.04], [30, 39.72], [35, 43.39], [38, 45.6], [39.875, 48.3]];
  const TE = [[0, 35.96], [3.57, 36.92], [5, 37.31], [8, 38.12], [12, 39.26], [13, 39.67], [16, 40.87], [20, 42.47], [25, 44.49], [30, 46.65], [34, 48.4], [38, 50.14], [39.875, 50.95]];
  const TC = [[0, 0.145], [3.57, 0.145], [5, 0.139], [8, 0.112], [12, 0.093], [18, 0.087], [39.875, 0.085]];
  const HLE = s => 57.29 + 0.765 * s, HTE = s => 67.09 + 0.361 * s, HTC = s => 0.10 - 0.02 * s / 15.2;
  const naca = f => 5 * (0.2969 * Math.sqrt(f) - 0.126 * f - 0.3516 * f * f + 0.2843 * f ** 3 - 0.1036 * f ** 4);
  const { MAC, LEMAC } = (() => { let S = 0, c2 = 0, x = 0; const n = 2000, h = 39.875 / n; for (let i = 0; i < n; i++) { const s = (i + 0.5) * h, l = lin(LE, s), c = lin(TE, s) - l; S += c * h; c2 += c * c * h; x += c * l * h; } return { MAC: c2 / S, LEMAC: x / S }; })();
  const pct = x => (x - LEMAC) / MAC * 100, arm = p => LEMAC + p / 100 * MAC;

  /* ---------- Tanks ---------- Inhalt nach EASA TCDS A.110 (Liter, beide Seiten zusammen); Dichte 0,8 kg/L wie dort.
     Reihenfolge von der Wurzel: innen, Feed 2/3, Mitte, Feed 1/4, aussen. Die Trennwände folgen aus den Inhalten. */
  const F0 = 0.14, F1 = 0.60, S0 = 3.6;
  const TK = [
    { id: 'inn', n: 'Inner tanks', L: 2 * 46142 }, { id: 'f23', n: 'Feed tanks 2 and 3', L: 2 * 29349 }, { id: 'mid', n: 'Mid tanks', L: 2 * 36461 },
    { id: 'f14', n: 'Feed tanks 1 and 4', L: 2 * 27632 }, { id: 'out', n: 'Outer tanks', L: 2 * 10340 }, { id: 'trim', n: 'Trim tank', L: 23698 },
  ];
  // Querschnitt eines Tanks an der Station s: Fläche (relativ) und Schwerpunkt der Fläche als Anteil der Tiefe
  const SEC = (() => { let a = 0, m = 0; const n = 200; for (let j = 0; j < n; j++) { const f = F0 + (j + 0.5) * (F1 - F0) / n, w = naca(f) * (F1 - F0) / n * 2; a += w; m += w * f; } return { a, f: m / a }; })();
  (() => {   // Spannweite eines Tanks aus seinem Inhalt, k passt den Gesamtinhalt der fünf Flügeltanks an
    const vol = s => { const c = lin(TE, s) - lin(LE, s); return c * c * lin(TC, s) * SEC.a; }, h = 0.005; let sum = 0; for (let s = S0; s < 35.8; s += h) sum += vol(s + h / 2) * h;
    const need = TK.slice(0, 5).reduce((a, t) => a + t.L / 2000, 0), k = need / sum; let s = S0;
    for (const t of TK.slice(0, 5)) { t.s0 = s; let v = 0, m = 0; while (v < t.L / 2000 - 1e-6 && s < 35.8) { const q = vol(s + h / 2) * h * k, l = lin(LE, s), c = lin(TE, s) - l; v += q; m += q * (l + SEC.f * c); s += h; } t.s1 = s; t.x = m / v; }
    const T = TK[5], hv = s => { const c = HTE(s) - HLE(s); return c * c * HTC(s) * SEC.a * 0.8; }; let v = 0, m = 0; s = 1.8; while (v < T.L / 2000 && s < 13) { const q = hv(s) * h, c = HTE(s) - HLE(s); v += q; m += q * (HLE(s) + SEC.f * c); s += h; } T.s0 = 1.8; T.s1 = s; T.x = m / v;
  })();
  for (const t of TK) t.cap = t.L * 0.8 / 1000;
  const T = Object.fromEntries(TK.map(t => [t.id, t])), IDS = TK.map(t => t.id), CAP = TK.reduce((a, t) => a + t.cap, 0);

  /* ---------- Grenzen ---------- Eckwerte 29 / 44 % (leicht) und 37,8 / 41 % (schwer) aus dem Airbus-Handbuch AC A380, Bild 2-3-0. Verlauf dazwischen: Lehrwert */
  const LIM = { MTOM: 560, MLM: 386, MZFM: 361, fwd: [[300, 29], [400, 29], [560, 37.8]], aft: [[300, 44], [480, 44], [560, 41]] };
  const limits = m => ({ fwd: lin(LIM.fwd, m), aft: lin(LIM.aft, m) }), TGT = 1.5, target = m => limits(m).aft - TGT;
  const state = (m, p) => { const l = limits(m); return p > l.aft + 1e-6 ? 'aft' : p < l.fwd - 1e-6 ? 'fwd' : 'ok'; };
  function solve(zf, zp, q) { let m = zf, mo = zf * arm(zp), f = 0; for (const id of IDS) { m += q[id]; f += q[id]; mo += q[id] * T[id].x; } const x = mo / m; return { m, x, p: pct(x), fuel: f }; }
  // Schwerpunkt nach dem Verschieben der Masse d um die Strecke s
  const shift = (M, d, s) => d * s / M;

  /* ---------- Kräfte im Reiseflug ---------- Gleichgewicht um das aerodynamische Zentrum von Flügel und Rumpf.
     AC, CM0, Nutzfaktor des Abwindes (SIG) und Aufteilung des Widerstands sind Lehrwerte: 10 % MAC weiter vorne kosten rund 1 % Treibstoff. */
  const G = 9.81, A = { S: 845, b: 79.75, bt: 30.37, AC: 24, CM0: -0.075, XT: 64.2, SIG: 0.9, CD0: 0.0135, e: 0.88, NP: 52 };
  function forces(m, p, q) {   // m in t, q Staudruck in Pa. Kräfte in kN, nach oben positiv
    q = q || 11300; const W = m * G, M0 = A.CM0 * q * A.S * MAC / 1000, xa = arm(A.AC), Lt = (W * (arm(p) - xa) + M0) / (A.XT - xa), Lw = W - Lt;
    const k = 1 / (Math.PI * q / 1000 * A.b * A.b), Di = k * (Lw * Lw + 2 * A.SIG * Lw * Lt + Lt * Lt * (A.b / A.bt) ** 2) / A.e, CLw = Lw * 1000 / (q * A.S), Dw = 0.0011 * Math.exp((CLw - 0.52) * 16) * q * A.S / 1000, D0 = A.CD0 * q * A.S / 1000;
    return { W, Lw, Lt, M0, Di, Dw, D0, D: D0 + Di + Dw, CLw };
  }
  const best = m => { let b = null; for (let p = 26; p <= 50; p += 0.25) { const D = forces(m, p).D; if (!b || D < b.D) b = { p, D }; } return b; };
  const penalty = (m, p, ref) => (forces(m, p).D / forces(m, ref).D - 1) * 100;
  // Überziehgeschwindigkeit: der Flügel trägt Gewicht plus Abtrieb der Flosse (Anflug, langsam)
  const vs = (m, p) => { const f = forces(m, p, 3300); return Math.sqrt(2 * f.Lw * 1000 / (1.225 * A.S * 2.35)) * 1.94384; };
  // Stabilität: Nickschwingung nach einem Stoss, Anstellwinkel über der Zeit. Rückstellung ~ Abstand zum Neutralpunkt
  function gust(p, t) { const w2 = 0.095 * (A.NP - p) / 10 * 1.5, z = 0.17, a0 = 4; let a = a0, r = 0; const h = 0.02; for (let i = 0; i < t / h; i++) { r += (-w2 * a - 2 * z * r) * h; a += r * h; } return cl(a, -25, 25); }

  /* ---------- Flug ---------- Minutenschritte. cfg: { zf, zp, fuel, trim, prog, dur, fail, log }
     prog 'fwd' = Trimmtank am Start gefüllt, in Schritten nach vorne (A380); 'aft' = nach FL 255 nach hinten pumpen, dann nach vorne (wie A330/A340);
     'none' = Trimmtank bleibt leer; 'hand' = nur Handgriffe. fail = Minute, ab der die Automatik der Trimmpumpen ausfällt. log: [Minute, 'xf', 1 vor | -1 zurück | 0 aus] */
  const RATE = 0.65, CLB = 24, DES = 28, FEED = { f23: 43.6, f14: 41.1 }, OUT0 = 6;
  const level = (t, dur) => t < CLB ? 350 * Math.sin(Math.min(1, t / CLB) * Math.PI / 2) : t > dur - DES ? 390 * Math.max(0, (dur - t) / DES) : t < dur * 0.45 ? 350 : t < dur * 0.45 + 6 ? 350 + 40 * (t - dur * 0.45) / 6 : 390;
  function load(fuel, trim) {   // Betankung: Feed, Aussen (wenig, am Boden begrenzt), Trimm, dann innen und Mitte
    const q = { inn: 0, f23: 0, mid: 0, f14: 0, out: 0, trim: 0 }; let r = fuel; const put = (id, v) => { v = Math.max(0, Math.min(v, r, T[id].cap - q[id])); q[id] += v; r -= v; };
    put('f23', FEED.f23); put('f14', FEED.f14); put('trim', trim); put('out', OUT0); const s = T.inn.cap + T.mid.cap, u = Math.min(1, r / s), R = r; put('inn', R * T.inn.cap / s); put('mid', R * T.mid.cap / s); if (r > 1e-6) put('out', r); if (r > 1e-6) put('trim', r); return q;
  }
  function run(cfg) {
    const { zf, zp, fuel, dur } = cfg, prog = cfg.prog, q = load(fuel, prog === 'none' || prog === 'aft' ? 0 : cfg.trim), H = []; let used = 0, xf = 0, hand = 0, filled = false;
    const mv = (a, b, v) => { v = Math.max(0, Math.min(v, q[a], b === 'eng' ? 1e9 : T[b].cap - q[b])); q[a] -= v; if (b !== 'eng') q[b] += v; return v; };
    for (let t = 0; t <= dur; t++) {
      const s = solve(zf, zp, q), fl = level(t, dur), l = limits(s.m); for (const e of cfg.log || []) if (e[0] === t) hand = e[2];
      const dead = cfg.fail !== undefined && t >= cfg.fail, tg = target(s.m), room = q.inn < T.inn.cap - 1 ? 'inn' : q.mid < T.mid.cap - 1 ? 'mid' : 'f23', src = q.inn > 3 ? 'inn' : q.mid > 3 ? 'mid' : null;
      if (prog === 'hand' || dead) xf = hand;
      else if (prog === 'none') xf = 0;
      else {
        if (t > dur - 80 || t > dur - DES && fl < 245) xf = q.trim > 0.01 ? 1 : 0;                                             // vor der Landung nach vorne
        else if (prog === 'aft' && !filled) { if (t < CLB + 60 && fl >= 255 && s.p < tg - 0.25 && q.trim < T.trim.cap - 0.1) xf = -1; else { xf = 0; if (fl >= 255) filled = true; } }
        else if (xf === 1) { if (s.p <= tg - 1 || q.trim < 0.01) xf = 0; } else if (s.p > tg && q.trim > 0.01) xf = 1;
      }
      const f = forces(s.m, s.p), ff = f.D * 0.0545 / 60 * (t < CLB ? 1.9 : t > dur - DES ? 0.35 : 1);                          // t je Minute
      H.push({ t, m: s.m, x: s.x, p: s.p, fuel: s.fuel, fl, xf, tg, fwd: l.fwd, aft: l.aft, st: state(s.m, s.p), ff: ff * 60, used, Lt: f.Lt, q: Object.assign({}, q) });
      if (t === dur) break;
      if (xf === 1) { let v = mv('trim', room, RATE); if (v < RATE) mv('trim', 'f14', RATE - v); } else if (xf === -1 && src) mv(src, 'trim', RATE);
      if (t < 40 && q.out < T.out.cap) mv(q.inn > q.mid ? 'inn' : 'mid', 'out', 0.4);                                              // Entlastung der Flügelwurzel
      let need = ff; used += ff; const S = mv('f23', 'eng', need / 2) + mv('f14', 'eng', need / 2); need -= S; if (need > 0) mv('f23', 'eng', need) || mv('f14', 'eng', need);
      for (const [fd, fu] of [['f23', FEED.f23], ['f14', FEED.f14]]) { let d = fu - q[fd]; if (d > 0) { d -= mv('inn', fd, d); if (d > 0) d -= mv('mid', fd, d); if (d > 0 && q[fd] < 12) mv('out', fd, Math.min(d, 0.6)); } }
    }
    return H;
  }
  const FLIGHT = { zf: 340, zp: 36.5, fuel: 200, trim: 12, prog: 'fwd', dur: 780 };
  return { cl, sm, mix, lin, LE, TE, TC, HLE, HTE, HTC, naca, SEC, F0, F1, MAC, LEMAC, pct, arm, TK, T, IDS, CAP, LIM, limits, target, TGT, state, solve, shift, A, G, forces, best, penalty, vs, gust, load, run, level, FLIGHT, RATE, CLB, DES };
})();
if (typeof module !== 'undefined') module.exports = CG;
