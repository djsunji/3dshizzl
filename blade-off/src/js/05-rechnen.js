// Rechenkern, auch mit node prüfbar: Schaufelbruch in der Fanebene, Welle im Gehäuse, Wand gegen Bruchstück, Unwucht und Sicherung im Lager,
// Riss im Schaufelfuss, Bahnen der Trümmer um das Flugzeug. Einheiten SI, wo nichts anderes steht.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // LEAP-1A (EASA E.110): 100 % N1 = 3856 pro Minute, Grenze 3894. 18 Schaufeln, Satz 76 kg
  const N100 = 3856, NMAX = 3894, NB = 18, MB = 76 / 18, R0 = 0.30, R1 = 0.9885, RW = 0.992, om = n => n * N100 * TAU / 60;
  /* Massen auf 13 Punkten vom Fuss zur Spitze: Querschnitt nimmt nach aussen ab */
  const K = 13, RN = [], MN = []; { let s = 0; for (let i = 0; i < K; i++) { const v = i / (K - 1); RN.push(lerp(R0, R1, v)); const c = lerp(0.30, 0.43, Math.pow(v, 0.8)), t = lerp(0.085, 0.02, Math.pow(v, 0.6)), a = c * c * t * (i && i < K - 1 ? 1 : 0.5); MN.push(a); s += a; } for (let i = 0; i < K; i++) MN[i] *= MB / s; }
  const RCG = MN.reduce((a, m, i) => a + m * RN[i], 0) / MB, I0 = MN.reduce((a, m, i) => a + m * RN[i] * RN[i], 0);
  const pull = n => MB * RCG * om(n) ** 2, energy = n => 0.5 * I0 * om(n) ** 2, vcg = n => RCG * om(n), vtip = n => R1 * om(n);
  // Energie, die senkrecht auf die Wand geht, wenn der Schwerpunkt geradeaus bis zur Wand fliegt
  const eWall = n => 0.5 * MB * vcg(n) ** 2 * (1 - (RCG / 1.0) ** 2);

  /* ---------- Bruch: Kette aus 13 Punkten, Ebene (p, q): p = r cos a, q = r sin a, a wächst mit der Drehung ---------- */
  const DTS = 1e-5, OUT = 10, T0 = 5, TEND = 60; // Rechenschritt 0.01 ms, gespeichert alle 0.1 ms, Bruch bei 5 ms
  function release(n) {
    const w = om(n), P = [], X = new Float64Array(K * 2), Y = new Float64Array(K * 2), Z = new Float64Array(K), VZ = new Float64Array(K), frames = [], hits = [], brk = new Array(K - 1).fill(-1), dmg = new Float64Array(K - 1), rnd = rng(4711), steps = Math.round((TEND - T0) / 1000 / DTS), pitch = TAU / NB;
    let trail = 0, eIn = 0; const L = (RN[1] - RN[0]);
    for (let i = 0; i < K; i++) { X[i * 2] = RN[i]; X[i * 2 + 1] = 0; Y[i * 2] = RN[i]; Y[i * 2 + 1] = -w * RN[i] * DTS; }
    const alive = i => brk[i] < 0, hurt = (i, J) => { for (const [d, k] of [[0, 1], [1, 1], [2, 0.55], [3, 0.3]]) if (i - d >= 0 && i - d < K - 1) dmg[i - d] += J * k; };
    for (let s = 0; s <= steps; s++) {
      const t = s * DTS, ms = t * 1000 + T0;
      if (s % OUT === 0) frames.push({ x: Float32Array.from(X), z: Float32Array.from(Z) });
      for (let i = 0; i < K; i++) { const vx = (X[i * 2] - Y[i * 2]), vy = (X[i * 2 + 1] - Y[i * 2 + 1]); Y[i * 2] = X[i * 2]; Y[i * 2 + 1] = X[i * 2 + 1]; X[i * 2] += vx; X[i * 2 + 1] += vy; Z[i] += VZ[i] * DTS; }
      for (let it = 0; it < 12; it++) {
        const link = (a, b, d, k) => { const dx = X[b * 2] - X[a * 2], dy = X[b * 2 + 1] - X[a * 2 + 1], l = Math.hypot(dx, dy) || 1e-9, f = (l - d) / l * k, wa = 1 / MN[a], wb = 1 / MN[b], s = wa + wb; X[a * 2] += dx * f * wa / s; X[a * 2 + 1] += dy * f * wa / s; X[b * 2] -= dx * f * wb / s; X[b * 2 + 1] -= dy * f * wb / s; };
        for (let i = 0; i < K - 1; i++) if (alive(i)) link(i, i + 1, L, 1); for (let i = 0; i < K - 2; i++) if (alive(i) && alive(i + 1)) link(i, i + 2, 2 * L, 0.6); for (let i = 0; i < K - 4; i++) if (alive(i) && alive(i + 1) && alive(i + 2) && alive(i + 3)) link(i, i + 4, 4 * L, 0.35);
        // Wand
        for (let i = 0; i < K; i++) { const r = Math.hypot(X[i * 2], X[i * 2 + 1]); if (r > RW) { const c = X[i * 2] / r, d = X[i * 2 + 1] / r, vr = ((X[i * 2] - Y[i * 2]) * c + (X[i * 2 + 1] - Y[i * 2 + 1]) * d) / DTS, vt = (-(X[i * 2] - Y[i * 2]) * d + (X[i * 2 + 1] - Y[i * 2 + 1]) * c) / DTS;
          X[i * 2] = RW * c; X[i * 2 + 1] = RW * d; if (vr > 0) { const nt = vt - Math.sign(vt) * Math.min(Math.abs(vt), 0.28 * vr), nr = -0.12 * vr; Y[i * 2] = X[i * 2] - (nr * c - nt * d) * DTS; Y[i * 2 + 1] = X[i * 2 + 1] - (nr * d + nt * c) * DTS; const J = MN[i] * vr * 1.12; eIn += 0.5 * MN[i] * (vr * vr - nr * nr + vt * vt - nt * nt); if (J > 0.4) hits.push({ ms, a: Math.atan2(d, c), J, i, k: 0 }); hurt(i, J); } } }
      }
      // Nachfolgende Schaufel: schiebt, was in ihrer Ebene liegt
      const ab = w * t - pitch; for (let i = 0; i < K; i++) { if (Math.abs(Z[i]) > 0.2) continue; const r = Math.hypot(X[i * 2], X[i * 2 + 1]); if (r < R0 || r > R1 + 0.004) continue; let d = Math.atan2(X[i * 2 + 1], X[i * 2]) - ab; d -= TAU * Math.round(d / TAU); const gap = 0.03 / r; if (d < gap && d > -0.25) { const a2 = ab + gap, c = Math.cos(a2), q = Math.sin(a2), vr = ((X[i * 2] - Y[i * 2]) * c + (X[i * 2 + 1] - Y[i * 2 + 1]) * q) / DTS, vt = (-(X[i * 2] - Y[i * 2]) * q + (X[i * 2 + 1] - Y[i * 2 + 1]) * c) / DTS, nt = Math.max(vt, w * r * 1.04); X[i * 2] = r * c; X[i * 2 + 1] = r * q; Y[i * 2] = X[i * 2] - (vr * c - nt * q) * DTS; Y[i * 2 + 1] = X[i * 2 + 1] - (vr * q + nt * c) * DTS; const J = MN[i] * Math.max(0, w * r * 1.04 - vt); if (J > 2) { trail += J; hits.push({ ms, a: a2, J, i, k: 1, r }); hurt(i, 0.45 * J); } } }
      // Bruch in Stücke, höchstens fünf, jedes mindestens zwei Punkte lang
      for (let i = 1; i < K - 2; i++) if (alive(i) && dmg[i] > (i > 8 ? 30 : i > 4 ? 48 : 62) && alive(i - 1) && alive(i + 1) && brk.filter(b => b >= 0).length < 4) { brk[i] = ms; dmg[i - 1] *= 0.3; dmg[i + 1] *= 0.3; let a = i; while (a > 0 && alive(a - 1)) a--; let b = i + 1; while (b < K - 1 && alive(b)) b++; const f = i > 8 ? -9 : i > 5 ? -4 : 6; for (let k = a; k <= i; k++) VZ[k] += 8 + 5 * rnd(); for (let k = i + 1; k <= b; k++) VZ[k] += f + 4 * rnd(); }
      if (t > 0.002) for (let i = 0; i < K; i++) if (brk.some(b => b >= 0)) VZ[i] += (Z[i] > 0.05 ? 1900 : Z[i] < -0.3 ? 1100 : 160) * DTS;
    }
    const pieces = []; let a = 0; for (let i = 0; i < K - 1; i++) if (brk[i] >= 0) { pieces.push([a, i]); a = i + 1; } pieces.push([a, K - 1]);
    // Stösse zusammenfassen: je 0.1 ms und Ort
    const H = []; for (const h of hits) { const l = H[H.length - 1]; if (l && l.k === h.k && Math.abs(l.a - h.a) < 0.12 && h.ms - l.ms < 0.12) { l.J += h.J; l.a = l.a + (h.a - l.a) * h.J / l.J; } else H.push(Object.assign({}, h)); }
    return { n, w, frames, hits: H, brk, pieces, trail, eIn, first: H.length ? H[0].ms : TEND, at: ms => { const u = clamp((ms - T0) / 1000 / DTS / OUT, 0, frames.length - 1), i = Math.floor(u), f = u - i, A = frames[i], B = frames[Math.min(i + 1, frames.length - 1)]; return { A, B, f }; } };
  }
  /* Biegewellen im Ring: Stösse regen die Formen n = 2 … 9 an. Auslenkung in Metern. Ein Punkt der Wand wiegt rund 60 kg je Umfang */
  const NM = 8, F2 = 55, ringF = n => F2 * (n * (n * n - 1) / Math.sqrt(n * n + 1)) / (6 / Math.sqrt(5));
  function ring(rel, ms, out) { out = out || new Float32Array(NM * 2); out.fill(0); for (const h of rel.hits) { if (h.k || h.ms > ms) continue; const t = (ms - h.ms) / 1000; for (let j = 0; j < NM; j++) { const n = j + 2, W = TAU * ringF(n), a = h.J / (62 * (1 + 1 / (n * n)) * W) * Math.sin(W * t) * Math.exp(-t * (18 + 9 * n)); out[j * 2] += a * Math.cos(n * h.a); out[j * 2 + 1] += a * Math.sin(n * h.a); } } return out; }
  const ringAt = (c, a) => { let s = 0; for (let j = 0; j < NM; j++) s += c[j * 2] * Math.cos((j + 2) * a) + c[j * 2 + 1] * Math.sin((j + 2) * a); return s; };

  /* ---------- Wand gegen Bruchstück ---------- */
  // cap: Energie bis zum Durchschlag (J) bei voller Dicke, d: Weg der Wand dabei (m), m: Masse eines ganzen Rings (kg, Lehrwert), b: Rückprall
  const WALLS = { hard: { n: 'Hard metal wall', cap: 96e3, d: 0.035, m: 165, b: 0.28 }, soft: { n: 'Soft wall, aramid', cap: 104e3, d: 0.15, m: 105, b: 0.05 }, comp: { n: 'Woven carbon wall', cap: 100e3, d: 0.075, m: 115, b: 0.1 } };
  function shot(kind, n, thick) {                                         // thick 1 = wie ausgelegt; Durchschlagsenergie ∝ Dicke²
    const W = WALLS[kind], E = eWall(n), v = Math.sqrt(2 * E / MB), cap = W.cap * thick * thick, holds = E <= cap, use = Math.min(E, cap), d = W.d * Math.sqrt(use / W.cap) / Math.pow(thick, 0.3), F = 2 * use / d, tS = Math.PI / 2 * d / v, vr = holds ? 0 : Math.sqrt(2 * (E - cap) / MB);
    return { E, v, cap, holds, d, F, tS, vr, m: W.m * thick, margin: cap / E - 1, vb: v * W.b, k: kind,
      // Lage der Spitze gegen die Innenwand und Auslenkung, t in s ab Berührung
      at(t) { if (t < 0) return { x: v * t, w: 0 }; if (holds) { if (t < tS) { const s = d * Math.sin(t / tS * Math.PI / 2); return { x: s, w: s }; } const u = t - tS, q = d * (0.42 + 0.58 * Math.exp(-u / 0.0006) * Math.cos(u / 0.0005)); return { x: Math.min(d, q) - (v * W.b) * Math.max(0, u - 0.0002), w: q }; } const te = tS * 0.8; if (t < te) { const s = d * Math.sin(t / te * Math.PI / 2 * 0.8) / Math.sin(Math.PI * 0.4); return { x: s, w: s }; } const u = t - te; return { x: d + vr * u, w: d * (0.55 + 0.45 * Math.exp(-u / 0.0006)), hole: smooth(u, 0, 0.0002) }; } };
  }

  /* ---------- Unwucht: Läufer mit Fan auf federndem Lager (Jeffcott). MR: mitschwingende Masse von Fan und Welle ---------- */
  const MR = 330, ECC = MB * RCG / MR, NC = { stiff: 1.34, soft: 0.215 }, Z_ = { stiff: 0.07, soft: 0.13 }, FCAP = 110e3;
  // n: N1 als Bruchteil; gibt Kreisbahn x (m), Kraft auf das Gehäuse F (N), Fliehkraft der Unwucht U (N)
  function shake(n, soft) { const k = soft ? 'soft' : 'stiff', wc = om(NC[k]), w = om(n), r = w / wc, z = Z_[k], D = Math.hypot(1 - r * r, 2 * z * r), x = ECC * r * r / D, ph = Math.atan2(2 * z * r, 1 - r * r); return { x, F: MR * wc * wc * x * Math.hypot(1, 2 * z * r), U: pull(n), r, ph }; }
  // Windmühlendrehzahl nach dem Abstellen, Fahrt in kt IAS (Lehrwert)
  const wind = kt => 0.235 * kt / 250;
  const TS = { lrd: 0.12, cut: 20, end: 60 };
  // N1 über der Zeit: sofort auf rund 60 %, nach dem Abstellen Auslauf auf die Windmühlendrehzahl
  function n1(t, o) { if (t < 0) return 1.0; const a = 0.6 + 0.4 * Math.exp(-t / 0.5), w = wind(o.kt); return !o.sec || t < TS.cut ? a - 0.03 * smooth(t, 3, 12) : w + (0.57 - w) * Math.exp(-(t - TS.cut) / 4.5); }
  function run(t, o) { const n = n1(t, o), soft = o.lrd && t > TS.lrd, s = t < 0 ? { x: 0, F: 0, U: 0, r: 0, ph: 0 } : shake(n, soft); return Object.assign(s, { n, soft, smoke: o.lrd && t > 1.2 ? (o.sec ? smooth(t, 1.2, 5) * (1 - smooth(t, TS.cut + 1, TS.cut + 9)) : smooth(t, 1.2, 5)) : 0, off: o.sec && t >= TS.cut }); }

  /* ---------- Riss im Schwalbenschwanz (Titan): da/dN = C (ΔK)^3, Tiefe a in mm ---------- */
  const AC = 12, A0 = 0.12, NF = 33000, NINI = 15000; const SA = 1 / Math.sqrt(A0) - 1 / Math.sqrt(AC);
  const crack = N => N < NINI ? 0 : N >= NF ? AC : Math.pow(1 / Math.sqrt(A0) - SA * (N - NINI) / (NF - NINI), -2);
  const nOf = a => NINI + (NF - NINI) * (1 / Math.sqrt(A0) - 1 / Math.sqrt(clamp(a, A0, AC))) / SA, ASEE = { eye: 9, dye: 2.5, us: 0.8 };
  // Erste Kontrolle, die den Riss sieht: Verfahren m, erste Kontrolle bei 20 000 Flügen, danach alle iv
  function found(m, iv) { for (let N = 20000; N < NF; N += iv) if (crack(N) >= ASEE[m]) return N; return 0; }

  /* ---------- Flugzeug: Bruchstück verlässt das linke Triebwerk in Uhrrichtung c (Grad, 0 = oben, 90 = zum Rumpf hin) ---------- */
  // Querschnitt der A321neo, Meter: y nach oben ab Triebwerksachse, z ab Triebwerksachse zum Rumpf hin
  const AC_ = { ez: 5.75, fy: 2.05, fr: 1.98, wing: [[4.6, 0.85], [-1.6, 1.75], [-11.0, 3.2]], re: 1.25 };
  function seg(px, py, dx, dy, ax, ay, bx, by) { const ex = bx - ax, ey = by - ay, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) return -1; const t = ((ax - px) * ey - (ay - py) * ex) / D, u = ((ax - px) * dy - (ay - py) * dx) / D; return t > 0 && u >= 0 && u <= 1 ? t : -1; }
  function circ(dx, dy, cx, cy, r) { const b = dx * cx + dy * cy, d = cx * cx + cy * cy - b * b; return b > 0 && d < r * r ? b - Math.sqrt(r * r - d) : -1; }
  function path(c) { const dx = Math.sin(c * DEG), dy = Math.cos(c * DEG), h = [], f = circ(dx, dy, AC_.ez, AC_.fy, AC_.fr), o = circ(dx, dy, 2 * AC_.ez, 0, AC_.re); let w = -1; for (let i = 0; i < 2; i++) { const a = AC_.wing[i], b = AC_.wing[i + 1], t = seg(0, 0, dx, dy, a[0], a[1], b[0], b[1]); if (t > 0) w = t; } if (w > 0) h.push(['wing', w]); if (f > 0) h.push(['fus', f]); if (o > 0) h.push(['eng', o]); return h.sort((a, b) => a[1] - b[1]); }
  const share = k => { let n = 0; for (let c = 0; c < 360; c += 0.5) { const p = path(c); if (k === 'none' ? !p.length : p.some(h => h[0] === k)) n++; } return n / 720; };
  const FRAG = { blade: { n: 'Piece of a fan blade', a: 15, m: 1.4 }, small: { n: 'Intermediate piece', a: 5, m: 4 }, disc: { n: 'Third of a disc', a: 3, m: 60 } };
  return { clamp, lerp, smooth, rng, TAU, DEG, N100, NMAX, NB, MB, R0, R1, RW, K, RN, MN, RCG, I0, om, pull, energy, vcg, vtip, eWall, T0, TEND, release, NM, ring, ringAt, ringF, WALLS, shot, MR, NC, shake, wind, TS, n1, run, AC, NF, NINI, crack, nOf, ASEE, found, AC_, path, share, FRAG };
})();
if (typeof module !== 'undefined') module.exports = R;
