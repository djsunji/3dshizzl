// Rechenkern (auch mit node prüfbar): Wirbelpaar hinter dem Vordermann, Aufwind am Flügel des Hintermanns, gesparter Treibstoff, Rollmoment,
// Drift und Sinken des Wirbels, Treffen zweier Flüge über dem Nordatlantik, Übungsflug.
// Achsen: y nach rechts vom Kurs des Vordermanns, z nach oben ab seinem Flügel, d nach hinten. Meter, Sekunden, Masse in t, Wind in kt.
const FF = (() => {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sm = (v, a, b) => { const u = cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, PI = Math.PI, G = 9.81, NM = 1852, KT = 0.514444;
  const RHO = 0.3796, SOS = 296.5;                                       // Flugfläche 350, Standardatmosphäre
  // Lehrwerte: Masse im Reiseflug, Gleitzahl, grösste Rollrate (Grad je Sekunde) mit vollem Querruder
  const AC = { a350: { n: 'Airbus A350-900', s: 'A350-900', m: 215, b: 64.75, S: 443, LD: 20, p: 17, M: 0.85, ff: 5600 }, a321: { n: 'Airbus A321neo', s: 'A321neo', m: 80, b: 35.8, S: 128, LD: 17.5, p: 17, M: 0.78, ff: 2300 } };
  const vOf = f => AC[f].M * SOS;
  // Wirbel des Vordermanns (A350-900) am Ort des Hintermanns
  function wake(o) {
    const L = AC.a350, m = o.m || L.m, V = vOf(o.f || 'a350'), b0 = PI / 4 * L.b, G0 = m * 1000 * G / (RHO * V * b0), t = (o.d === undefined ? 1.2 : o.d) * NM / V, g = G0 * Math.exp(-t / 220), w0 = G0 / (2 * PI * b0);
    return { V, b0, h: b0 / 2, G0, G: g, t, w0, sink: w0 * 220 * (1 - Math.exp(-t / 220)), drift: (o.wind || 0) * KT * t, rc: 3 + 0.03 * t, uy: 1.5 + 2 * KT * t, uz: 1 + 0.25 * t, d: t * V };
  }
  // Luft im Querschnitt: Y, Z ab der Mitte des Wirbelpaars. Links drehen die Wirbel im Uhrzeigersinn (von hinten gesehen), rechts dagegen: innen sinkt, aussen steigt die Luft
  function air(k, Y, Z) { let v = 0, w = 0; for (const s of [-1, 1]) { const y = Y - s * k.h, r2 = y * y + Z * Z, q = s * k.G / (2 * PI) / (r2 + k.rc * k.rc); w += q * y; v -= q * Z; } return [v, w]; }
  const N = 48, EFF = 0.62;                                               // EFF: Anteil des rechnerischen Gewinns, der übrig bleibt; geeicht an Flugversuchen (rund 5 % an der sicheren Stelle, rund 10 % am besten Punkt)
  // Hintermann mit Rumpf bei y, z (bezogen auf den Vordermann): Ersparnis in %, Querruder in % des vollen Ausschlags, kleinster Abstand Wirbelkern – Flügel, Ruhe des Flugs
  function follow(k, y, z, f) {
    const A = AC[f || 'a350'], h = A.b / 2, Y = y - k.drift, Z = z + k.sink; let up = 0, sL = 0, ro = 0, sr = 0; const span = [];
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1, s = u * h, w = air(k, Y + s, Z)[1], l = Math.sqrt(1 - u * u), c = 1 - 0.68 * Math.abs(u); up += w * l; sL += l; ro += w * c * s; sr += c * s * s; span.push([s, w]); }
    const w = up / sL, roll = -ro / (A.p * PI / 180 * sr) * 100, a = Math.abs(roll); let core = 1e9; for (const q of [-1, 1]) { const e = q * k.h - Y, ds = Math.max(0, Math.abs(e) - h); core = Math.min(core, Math.hypot(ds, Z)); }
    const ideal = A.LD * w / k.V * 100, trim = 0.0011 * a * a, sv = ideal * EFF - Math.min(trim, 12), rough = cl(1.15 * Math.exp(-Math.pow(core / (k.rc * 2.7), 2)) + 0.25 * sm(a, 25, 80), 0, 1);
    return { save: sv, w, roll, core, rough, span, Y, Z, ideal, lost: a > 100, tilt: w / k.V * 180 / PI };
  }
  const ride = r => r.lost ? 3 : r.rough > 0.5 ? 2 : r.rough > 0.2 ? 1 : 0;
  const SPOT = { a350: 70, a321: 56 };                                    // sicherer Platz: Abstand vom Kurs des Wirbels, etwas ausserhalb des besten Punkts

  /* ---------- Treffen über dem Nordatlantik ---------- */
  const D = PI / 180, vec = p => [Math.cos(p[0] * D) * Math.cos(p[1] * D), Math.cos(p[0] * D) * Math.sin(p[1] * D), Math.sin(p[0] * D)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], EN = 60 / D;
  const angle = (a, b) => Math.acos(cl(dot(a, b), -1, 1)), dist = (a, b) => angle(a, b) * EN, slerp = (a, b, u) => { const o = angle(a, b); if (o < 1e-9) return a.slice(); const s = Math.sin(o), p = Math.sin((1 - u) * o) / s, q = Math.sin(u * o) / s; return a.map((v, i) => v * p + b[i] * q); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const CITY = { par: ['Paris', 49.01, 2.55], nyc: ['New York', 40.64, -73.78], zrh: ['Zürich', 47.46, 8.55], lon: ['London', 51.47, -0.45], bos: ['Boston', 42.36, -71.01], fra: ['Frankfurt', 50.03, 8.57], chi: ['Chicago', 41.98, -87.9], lis: ['Lisbon', 38.77, -9.13], mia: ['Miami', 25.79, -80.29] };
  const PAIRS = { zrh: ['zrh', 'nyc'], lon: ['lon', 'bos'], fra: ['fra', 'chi'], lis: ['lis', 'mia'] }, cv = k => vec([CITY[k][1], CITY[k][2]]);
  const LA = cv('par'), LB = cv('nyc'), LD = dist(LA, LB), NRM = unit(cross(LA, LB)), KTS = 0.85 * SOS / KT, KG = AC.a350.ff / KTS;   // KG: Treibstoff je NM allein
  const onLead = x => slerp(LA, LB, x / LD), lonOf = v => Math.atan2(v[1], v[0]) / D;
  const memo = {};
  // Hintermann: von A zum Treffpunkt J auf dem Kurs des Vordermanns, gemeinsam bis K, dann nach B. late: Minuten, die der Vordermann später kommt als geplant
  function plan(o) {
    const key = [o.pair, o.save, o.late].join(); if (memo[key]) return memo[key]; const [a, b] = PAIRS[o.pair], A = cv(a), B = cv(b), direct = dist(A, B), s = o.save / 100, late = o.late || 0; let best = null, meet = false;
    for (let j = 200; j < LD - 500; j += 20) { const J = onLead(j), lo = lonOf(J); if (lo > -10 || lo < -50) continue; const d1 = dist(A, J), t1 = d1 / KTS + late / 60, M = 0.85 * d1 / t1 / KTS; if (M < 0.82 || M > 0.87) continue; meet = true; const pm = 0.0035 * Math.pow((M - 0.85) * 100, 2);
      for (let k = j + 300; k <= LD; k += 20) { const K = onLead(k), lk = lonOf(K); if (lk < -56) break; const dj = k - j, d2 = dist(K, B), f = d1 * (1 + pm) + dj * (1 - s) + d2; if (!best || f < best.f) best = { f, j, k, d1, dj, d2, M, J, K, pm }; } }
    const r = { A, B, a, b, direct, fuel0: direct * KG, meet, late }; if (best) Object.assign(r, best, { fuel1: best.f * KG, detour: best.d1 + best.dj + best.d2 - direct, net: (direct - best.f) * KG, gross: best.dj * s * KG }); r.ok = !!best && r.net > 0; return memo[key] = r;
  }
  // Ort beider Flugzeuge zur Stunde t nach dem Start des Vordermanns
  function where(p, t) {
    const x = cl(t * KTS, 0, LD), L = onLead(x); if (!p.J) { const u = cl((t - 0.3) * KTS / p.direct, 0, 1); return { x, L, F: slerp(p.A, p.B, u), u, st: u <= 0 ? 'wait' : u >= 1 ? 'end' : 'alone' }; }
    const tj = p.j / KTS, t0 = tj - p.d1 / (p.M * SOS / KT), tk = p.k / KTS, te = tk + p.d2 / KTS; if (t < t0) return { x, L, F: p.A, st: 'wait' }; if (t < tj) return { x, L, F: slerp(p.A, p.J, (t - t0) / (tj - t0)), st: 'join' }; if (t <= tk) return { x, L, F: L, st: 'pair' }; if (t < te) return { x, L, F: slerp(p.K, p.B, (t - tk) / (te - tk)), st: 'split' }; return { x, L, F: p.B, st: 'end' };
  }

  /* ---------- Übungsflug: Platz neben dem wandernden Wirbel halten ---------- */
  const DAYS = { calm: { n: 'Calm air', a: 5, z: 1.5, T: 100 }, wind: { n: 'Changing wind', a: 24, z: 3, T: 100 }, brk: { n: 'Break off', a: 7, z: 2, T: 80 } };
  const wander = (d, t) => { const q = DAYS[d], r = sm(t, 0, 12); return { y: r * q.a * (0.7 * Math.sin(t / 13) + 0.3 * Math.sin(t / 5.3 + 1.2)), z: r * q.z * Math.sin(t / 9 + 0.6) }; };
  function newFlight(day, o) { return Object.assign({ day, t: 0, y: 130, z: -11.7, vy: 0, vz: 0, bank: 0, T: DAYS[day].T, sum: 0, n: 0, rough: 0, cross: 0, brk: 0, out: 0, done: false, est: [], auto: false }, o || {}); }
  const kOf = (s, t) => { const k = wake({}), w = wander(s.day, t === undefined ? s.t : t); k.drift = w.y; k.sink -= w.z; return k; };
  // ein: Wunsch nach rechts und nach oben (−1 … 1). Der Autopilot kennt den Wirbel nur aus Messwerten des Vordermanns, 1 s alt
  function step(s, ein, dt) {
    if (s.done) return s; let ix = cl(ein.x || 0, -1, 1), iz = cl(ein.z || 0, -1, 1); const k = kOf(s), r = follow(k, s.y, s.z); s.r = r; s.k = k;
    if (s.auto) { const e = kOf(s, Math.max(0, s.t - 1)), ty = s.brk ? 190 : e.drift + SPOT.a350, tz = -e.sink; ix = cl((ty - s.y) * 0.3, -1, 1); iz = cl((tz - s.z) * 0.3, -1, 1); }
    const a = Math.abs(r.roll), push = r.roll * 0.012 + Math.sign(r.roll) * Math.max(0, a - 45) * 0.15, want = cl((ix * 4 - s.vy) * 5, -10, 10); s.bank += (want - s.bank) * Math.min(1, dt / 0.7) + push * dt; s.bank = cl(s.bank, -28, 28); s.vy += G * Math.tan(s.bank * D) * dt; s.vz += ((iz * 1.8 + cl(r.w, -6, 4) * 0.10) - s.vz) * Math.min(1, dt / 1.1); s.y = cl(s.y + s.vy * dt, -240, 240); s.z = cl(s.z + s.vz * dt, -70, 45);
    s.t += dt; if (s.day === 'brk' && !s.brk && s.t > 45) s.brk = s.t; if (!s.brk && s.t > 25) { s.sum += r.save * dt; s.n += dt; } if (r.rough > 0.5) s.rough += dt; if (r.core < 6 && a > 45) s.cross += dt; if (s.brk && !s.out && Math.abs(s.y - k.drift) > 125) s.out = s.t - s.brk; if (s.t >= s.T || (s.out && s.t - s.brk - s.out > 4)) s.done = true; return s;
  }
  function result(s) { const avg = s.n ? s.sum / s.n : 0; let st = avg >= 4 ? 3 : avg >= 3 ? 2 : avg >= 1.5 ? 1 : 0; if (s.rough > 6) st = Math.min(st, 2); if (s.cross > 1) st = Math.min(st, 1); if (s.day === 'brk') { if (!s.out) st = 0; else if (s.out > 25) st = Math.min(st, 2); } return { avg, st }; }
  return { cl, mix, sm, NM, KT, RHO, SOS, AC, vOf, wake, air, follow, ride, SPOT, CITY, PAIRS, LA, LB, LD, NRM, KTS, KG, plan, where, onLead, dist, vec, dot, slerp, DAYS, wander, newFlight, step, result, kOf };
})();
if (typeof module !== 'undefined') module.exports = FF;
