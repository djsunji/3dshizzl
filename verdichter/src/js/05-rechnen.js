// Rechenkern (ohne three.js, auch mit node prüfbar).
//  1. Eine Stufe im Mittelschnitt: Geschwindigkeitsdreiecke, Anströmwinkel, Arbeit, Abriss.
//  2. Zehn Stufen hintereinander («stage stacking»): Daraus entstehen Kennfeld, Betriebslinie und Abrissgrenze von selbst.
//  3. Pumpen und umlaufender Abriss nach Greitzer (Luftsäule im Verdichter, Druckspeicher Brennkammer), in Zeitlupe.
//  4. Umlaufender Abriss im Schaufelkranz: jede Schaufel weicht der gestörten Nachbarin aus.
//  5. Luft durch ein Schaufelgitter: Panelverfahren mit periodischer Teilung (Hess und Smith), die Ablösung als Verdrängungskörper.
// Winkel in Grad gegen die Achse, positiv in Drehrichtung. n: Drehzahl als Anteil der Startdrehzahl. m: Luftmenge als Anteil beim Start.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const D2 = Math.PI / 180, tan = a => Math.tan(a * D2), atan = x => Math.atan(x) / D2, cp = 1005, Rg = 287;
  /* Belegt (EASA-Kennblatt E.110, a321neo/): 100 % N1 = 3 856 1/min, 100 % N2 = 16 645 1/min, zehn Stufen, rund 22 : 1. Radien aus dem Modell. Übrige Zahlen: Lehrwerte */
  const N = 10, RPM1 = 3856, RPM2 = 16645, NTO = 1.06, W0 = RPM2 * NTO * 2 * Math.PI / 60, T0 = 360, P0 = 1.85, MF = 38, E0 = 0.9;
  const RM = [0.1795, 0.1805, 0.1822, 0.1843, 0.1862, 0.188, 0.1895, 0.191, 0.1925, 0.1937], HUB1 = 0.12, TIP1 = 0.234;
  const AMP = [1, 0.8, 0.62, 0.45, 0.3], IS0 = 8;                                                // Verstellung von Eintrittsleitrad und Leitschaufeln 1 bis 4; Abriss ab rund 8°
  const ST = (function () {                                                                    // Auslegung beim Startschub
    const o = [], w = [...Array(N)].map((_, k) => 1.12 - 0.024 * k), sum = w.reduce((a, b) => a + b); let T = T0, p = P0;
    for (let k = 0; k < N; k++) { const U = W0 * RM[k], Va = 205 - 6 * k, a1 = 15 + 0.6 * k, dT = 600 * w[k] / sum, t1 = U / Va - tan(a1), t2 = t1 - cp * dT / (U * Va), c2 = Va * Va * (1 + tan(a1) ** 2), rho = p * 1e5 / (Rg * T) * Math.pow(1 - c2 / (2 * cp * T), 2.5); o.push({ U, Va, a1, b1: atan(t1), b2: atan(t2), A: MF / (rho * Va), dT }); p *= Math.pow(1 + E0 * dT / T, 3.5); T += dT; }
    return o;
  })();
  const D = ST[0];
  // Bei kleiner Drehzahl ist die Luft langsamer als der Schall: Die Schaufel verträgt mehr Winkel
  const stallAt = (n, wear) => IS0 + 14 * clamp(1 - n, 0, 0.4) - (wear ? 1.4 : 0), chokeAt = -11;

  /* ---------- eine Stufe: u, va = Anteil der Auslegung, v = Vordrall zusätzlich (Leitschaufeln zu) ---------- */
  function stage(u, va, o) {
    o = o || {}; const U = D.U * u, Va = Math.max(1, D.Va * va), a1 = D.a1 + (o.v || 0), is = stallAt(u, o.wear), t1 = U / Va - tan(a1), b1 = atan(t1), i = b1 - D.b1, sep = smooth(i, is - 1, is + 7), neg = smooth(-i, 9, 17);
    const b2 = D.b2 + 13 * sep, t2 = tan(b2), wu = U - Va * t2, a2 = atan(wu / Va), aD = atan((D.U - D.Va * tan(D.b2)) / D.Va), is2 = a2 - aD - (o.v || 0) * 0.8, sep2 = smooth(is2, is, is + 8);
    const c = (x, y) => Math.hypot(x, y), work = Math.max(0, U * (wu - Va * tan(a1))) / 1000, eta = Math.max(0.1, E0 * (1 - 0.1 * Math.min(1, Math.abs(i) / is) ** 2 - 0.62 * sep - 0.4 * neg));
    const w1 = c(Va, Va * t1), w2 = c(Va, Va * t2), c1 = c(Va, Va * tan(a1)), c2 = c(Va, wu), a3 = D.a1 + (o.v || 0) * 0.8 + 8 * sep2, c3 = c(Va, Va * tan(a3));
    const T = T0, dT = work * 1000 / cp, pr = Math.pow(1 + eta * dT / T, 3.5), Ts1 = T - c1 * c1 / 2010, Ts2 = T + dT - c2 * c2 / 2010, Ts3 = T + dT - c3 * c3 / 2010, ps = (Tt, Ts, p) => p * Math.pow(Ts / Tt, 3.5);
    return { U, Va, a1, b1, b2, a2, a3, i, is, sep, neg, i2: is2, sep2, w1, w2, c1, c2, c3, cu1: Va * tan(a1), cu2: wu, work, eta, pr, p1: ps(T, Ts1, 1), p2: ps(T + dT, Ts2, Math.pow(1 + (0.5 + 0.5 * eta) * dT / T, 3.5)), p3: ps(T + dT, Ts3, pr), M1: w1 / Math.sqrt(1.4 * Rg * Ts1), DF: 1 - w2 / w1 + (wu - Va * tan(a1)) / (3 * w1) };
  }
  /* ---------- die Schaufel über die Höhe: h 0 Nabe, 1 Spitze ---------- */
  function span(h, u, va, straight) {
    const r = lerp(HUB1, TIP1, h), U = D.U * u * r / RM[0], Va = D.Va * va, cu = D.Va * tan(D.a1) * RM[0] / r, Ud = D.U * r / RM[0], k = straight ? D.b1 : atan((Ud - cu) / D.Va), wu = U - cu * va, b1 = atan(wu / Va), w = Math.hypot(Va, wu), Ts = T0 - (Va * Va + (cu * va) ** 2) / 2010;
    const load = D.dT * cp / (Ud * D.Va), b2 = atan((Ud - cu) / D.Va - load);
    return { r, U, Va, cu: cu * va, wu, b1, k, k2: straight ? D.b2 : b2, i: b1 - k, w, M: w / Math.sqrt(1.4 * Rg * Ts), c: Math.hypot(Va, cu * va) };
  }

  /* ---------- zehn Stufen hintereinander ---------- */
  const vsvAuto = n => clamp((1 - n) * 175, 0, 44), bleedAuto = n => 0.14 * smooth(1 - n, 0.08, 0.2);
  // o: v Verstellung in Grad, bl abgeblasener Anteil nach Stufe 5, wear abgenutzt oder schmutzig, dist gestörter Einlauf (Anteil, um den ein Sektor langsamer ist)
  function stack(n, m, o) {
    o = o || {}; const v = o.v || 0, is = stallAt(n, o.wear), e0 = E0 - (o.wear ? 0.015 : 0); let T = T0, p = P0, f = m * MF; const inc = [], pr = [], Ps = [];
    for (let k = 0; k < N; k++) {
      const d = ST[k], U = d.U * n, a1 = d.a1 + (k < 5 ? v * AMP[k] : 0), ta = tan(a1), r0 = p * 1e5 / (Rg * T), q = f / d.A; let Va = q / r0, ok = false;
      for (let j = 0; j < 40; j++) { const x = 1 - Va * Va * (1 + ta * ta) / (2 * cp * T); if (x < 0.6) return null; const nv = q / (r0 * Math.pow(x, 2.5)); if (Math.abs(nv - Va) < 0.05) { ok = true; break; } Va = nv; } if (!ok) return null;
      const i = atan(U / Va - ta) - d.b1, y = i > 0 ? i / is : i / chokeAt, dev = Math.max(0, i - is) * 0.45, dT = U * (U - Va * tan(d.b2 + dev) - Va * ta) / cp; let e = Math.max(0.1, e0 * (1 - 0.1 * Math.min(1, y) ** 2 - (y > 1 ? 0.55 * (y - 1) : 0))); if (dT < 0) e = Math.min(1.6, 1 / e);
      const g = Math.pow(Math.max(0.3, 1 + e * dT / T), 3.5); p *= g; T += dT; pr.push(g); Ps.push(p); inc.push(i + (o.dist && k < 4 ? o.dist * [55, 35, 20, 10][k] : 0)); if (k === 4 && o.bl) f *= 1 - o.bl;
    }
    return { pr: p / P0, T, inc, prs: pr, Ps, f: f / MF, is };
  }
  /* Kennlinie bei einer Drehzahl: von viel zu wenig Luft bis zur Grenze. Grenze: höchster Druck oder eine Stufe über ihrem Winkel */
  const memo = new Map();
  function line(n, o) {
    o = o || {}; const key = [n.toFixed(4), (o.v || 0).toFixed(2), (o.bl || 0).toFixed(3), o.wear ? 1 : 0, (o.dist || 0).toFixed(2)].join(); if (memo.has(key)) return memo.get(key); if (memo.size > 900) memo.clear();
    const P = []; let lim = null, top = 0; for (let m = 1.3; m > 0.08; m -= 0.006) { const r = stack(n, m, o); if (!r) continue; const bad = Math.max(...r.inc) - r.is; if (P.length && (r.pr < top || bad > 0.5)) { lim = { m: P[P.length - 1].m, pr: P[P.length - 1].pr, k: bad > 0.5 ? r.inc.indexOf(Math.max(...r.inc)) : r.inc.indexOf(Math.max(...r.inc)), why: r.pr < top ? 'top' : 'inc' }; break; } if (!P.length && r.pr < 1) continue; top = Math.max(top, r.pr); P.push({ m, pr: r.pr, T: r.T, f: r.f }); }
    if (!lim && P.length) { const q = P[P.length - 1]; lim = { m: q.m, pr: q.pr, k: 0, why: 'inc' }; } const L = { n, P, lim }; memo.set(key, L); return L;
  }
  // Verlauf des Drucks über der Luftmenge für die Dynamik: links der Grenze bricht er ein, rückwärts steigt der Widerstand
  function press(L, m) { const l = L.lim, p0 = 1 + 0.3 * (l.pr - 1); if (m <= 0) return p0 + (l.pr - 1) * 2.4 * m * m / (l.m * l.m); if (m < l.m) { const u = m / l.m; return p0 + (l.pr - p0) * u * u * (3 - 2 * u); } const P = L.P; if (m >= P[0].m) return Math.max(0.6, P[0].pr - (m - P[0].m) * 260); let a = 0, b = P.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (P[c].m > m) a = c; else b = c; } const A = P[a], B = P[b]; return lerp(A.pr, B.pr, clamp((A.m - m) / Math.max(1e-6, A.m - B.m), 0, 1)); }
  /* Drossel: Die Düsen der Turbine lassen nur so viel durch, wie Druck und Temperatur erlauben. Mehr Treibstoff = heisser = enger */
  const T4 = T3 => 1000 + 750 * (T3 - 560) / 400, KT = (function () { const r = stack(1, 1); return Math.sqrt(T4(r.T)) / r.pr; })();
  const opt = (n, s) => ({ v: s && s.vsv === 'open' ? 0 : vsvAuto(n), bl: s && s.bleed === 'shut' ? 0 : bleedAuto(n), wear: s && s.wear, dist: s && s.dist });
  // Schnittpunkt von Kennlinie und Drossel; null: kein Punkt rechts der Grenze
  function meet(L, n, o, q) { let last = null; for (const x of L.P) { const e = x.f * Math.sqrt(T4(x.T) * (q || 1)) / x.pr - KT; if (e <= 0) { if (!last) return x; const u = last.e / (last.e - e); return { m: lerp(last.m, x.m, u), pr: lerp(last.pr, x.pr, u), T: lerp(last.T, x.T, u), f: lerp(last.f, x.f, u) }; } last = Object.assign({ e }, x); } return null; }
  const work0 = memo2(n => { const o = opt(n), L = line(n, o); return meet(L, n, o, 1); }); function memo2(f) { const m = new Map(); return n => { const k = Math.round(n * 1000); if (!m.has(k)) m.set(k, f(k / 1000)); return m.get(k); }; }
  // Reserve bis zur Grenze in %, bei gleicher Drehzahl
  function margin(n, s) { const o = opt(n, s), L = line(n, o), x = meet(L, n, o, s && s.q || 1); return x ? 100 * (L.lim.pr / L.lim.m * x.m / x.pr - 1) : -1; }

  /* ---------- Dynamik (Zeitlupe) ---------- */
  const core = n => { const w = work0(n) || { m: 0.3, pr: 4, T: 560, f: 0.3 }; return { t: 0, n, m: w.m, p: w.pr, c: w.pr, T3: w.T, egt: 0, sur: 0, bangs: 0, stall: 0, rev: false, heat: 0, tr: [] }; };
  /* s: { n Drehzahl, q Treibstoff (1 = Gleichgewicht), vsv, bleed, wear, dist } */
  function step(e, s, dt) {
    e.t += dt; e.n += clamp(s.n - e.n, -0.12 * dt, 0.12 * dt); const o = opt(e.n, s), L = line(Math.round(e.n * 500) / 500, o), bl = 1 - o.bl, B = 0.16 + 1.9 * smooth(e.n, 0.76, 0.92), k = 14; const h = Math.min(dt, 0.02) / 4; let left = dt;
    while (left > 1e-6) { const d = Math.min(h, left); left -= d; const w = L.lim, sp = w.pr - 1; const css = press(L, e.m); e.c += (css - e.c) * Math.min(1, d * 26); const T3 = e.T3, mt = Math.max(0, e.p) * KT / Math.sqrt(T4(T3) * (s.q || 1)) / bl;
      e.m += d * k * B * w.m * (e.c - e.p) / sp * 1.2; e.p += d * k / B * sp * (e.m - (e.p > 1.02 ? mt : 0)) / w.m * 0.5; e.p = Math.max(1, e.p); e.m = clamp(e.m, -0.9 * w.m, 1.32); }
    const st = stack(e.n, Math.max(0.1, e.m), o); if (st && e.m > L.lim.m) e.T3 += (st.T - e.T3) * Math.min(1, dt * 3);
    const rev = e.m < -0.02 * L.lim.m; if (rev && !e.rev) { e.bangs++; e.sur = 1; } e.rev = rev; e.sur = Math.max(0, e.sur - dt / 1.1); const low = e.m < L.lim.m * 0.93; e.stall += ((low ? 1 : 0) - e.stall) * Math.min(1, dt * (low ? 5 : 2.2));
    e.heat = clamp(e.heat + dt * (low ? 0.16 : -0.22), 0, 1); e.lim = L.lim; e.o = o; e.L = L; e.st = st; e.egt = 560 + 480 * smooth(e.n, 0.62, 1.02) + 260 * e.heat + 200 * clamp((s.q || 1) - 1, 0, 0.6); return e;
  }

  /* ---------- umlaufender Abriss: b[j] = 1 heisst, der Kanal bei Schaufel j ist versperrt. Läufer dreht zu steigendem j ---------- */
  const NB = 28;
  const ring = cells => { const b = new Float32Array(NB), x = new Float32Array(NB); for (let c = 0; c < (cells || 0); c++) for (let j = 0; j < 6 - cells; j++) b[(Math.round(c * NB / cells) + j) % NB] = 1; return { b, x, a: 0, inc: new Float32Array(NB), t: 0 }; };
  // base: Anströmwinkel ohne Störung. Der versperrte Kanal drängt Luft zur Seite: Die Schaufel dahinter (gegen die Drehung) wird steiler angeströmt und reisst ab,
  // die am vorderen Rand flacher und erholt sich. So wandert die Zelle gegen die Drehung von Schaufel zu Schaufel. Je grösser die Zelle, desto mehr Luft bekommen die übrigen
  function ringStep(r, base, u, dt) {
    r.t += dt; for (let left = dt; left > 1e-6; left -= 0.01) {
      const d = Math.min(0.01, left), n = new Float32Array(NB), be = base - 14 * block(r); let any = false; for (let j = 0; j < NB; j++) any = any || r.b[j] > 0.3;
      for (let j = 0; j < NB; j++) { const ah = smooth(r.b[(j + 1) % NB], 0.35, 0.65), me = smooth(r.b[j], 0.35, 0.65), i = r.inc[j] = be + 9 * ah - 7 * me * (1 - ah), up = i > (me > 0.5 ? 3 : 8), v = up ? clamp((i - 8) / 3, 0.12, 2) : 1; n[j] = r.b[j] + (up ? 1 - r.b[j] : -r.b[j]) * Math.min(1, d * u * v * 1.55); if (up && me > 0.5 && ah > 0.5) n[j] = Math.min(1, r.b[j] + d * 3); }
      if (!any && be > 8) for (let k = 0; k < 3; k++) n[(4 + k) % NB] = 1; r.b.set(n); r.a += d * u * 2 * Math.PI / RINGT;
    } return r;
  }
  const RINGT = 7;                                                                             // Sekunden je Umdrehung im Bild (wirklich: rund 3,4 ms)
  const block = r => r.b.reduce((a, b) => a + b, 0) / NB;

  /* ---------- Schaufelgitter: Luft mit dem Panelverfahren ---------- */
  // Profil: Skelettlinie als Bogen von Winkel k1 (Nase) nach k2 (Hinterkante), Dicke t. sg: Seite des Unterdrucks (+1 oben, −1 unten). sep: Ablösung 0…1 (negativ: auf der anderen Seite)
  const naca = (x, t) => t / 0.2 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  function camber(k1, k2, c) { const n = 60, P = [[0, 0]]; for (let i = 0; i < n; i++) { const a = lerp(k1, k2, (i + 0.5) / n) * D2; P.push([P[i][0] + Math.cos(a) * c / n, P[i][1] + Math.sin(a) * c / n]); } const m = P[30].slice(); return u => { const x = clamp(u, 0, 1) * n, i = Math.min(n - 1, x | 0), f = x - i, a = lerp(k1, k2, clamp(u, 0, 1)) * D2; return [lerp(P[i][0], P[i + 1][0], f) - m[0], lerp(P[i][1], P[i + 1][1], f) - m[1], a]; }; }
  function foil(b, sep, M) {
    M = M || 34; const cam = camber(b.k1, b.k2, b.c), out = [], sg = b.sg * (sep < 0 ? -1 : 1), s = Math.abs(sep), xs = lerp(0.5, 0.06, s), tail = s > 0.01 ? 0.1 + 0.42 * s : 0, U = 1 + tail; const at = (u, side) => { const q = cam(u), x = Math.min(1, u), ext = Math.max(0, u - 1) * b.c, base = u < 1 ? naca(x, b.t) * b.c : 0; let d = base; if (side === sg && s > 0.01) d += 0.34 * s * b.c * smooth(u, xs, 0.95) * (u > 0.95 ? 1 - smooth(u, 0.95, U) : 1); const ta = q[2] + (sep > 0 ? 0.75 * s * (b.k1 - b.k2) * D2 : 0); return [q[0] + ext * Math.cos(ta) - side * d * Math.sin(q[2]), q[1] + ext * Math.sin(ta) + side * d * Math.cos(q[2])]; };
    for (let i = 0; i <= M; i++) out.push(at(U * 0.5 * (1 + Math.cos(Math.PI * i / M)), -1)); for (let i = 1; i <= M; i++) out.push(at(U * 0.5 * (1 - Math.cos(Math.PI * i / M)), 1)); return out;             // Hinterkante, unten nach vorn, oben zurück: im Uhrzeigersinn
  }
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  // (1/2s)·coth(π z/s) als [Re, Im]
  function ker(x, y, s, o) { const a = 2 * Math.PI * x / s, b = 2 * Math.PI * y / s; if (Math.abs(a) > 30) { o[0] = Math.sign(a) / (2 * s); o[1] = 0; return; } const d = Math.cosh(a) - Math.cos(b); o[0] = Math.sinh(a) / d / (2 * s); o[1] = -Math.sin(b) / d / (2 * s); }
  function solve(A, B, n, k) { for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]]; for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let j = c; j < n; j++) A[r][j] -= f * A[c][j]; for (let j = 0; j < k; j++) B[r][j] -= f * B[c][j]; } } for (let c = n - 1; c >= 0; c--) for (let j = 0; j < k; j++) { let v = B[c][j]; for (let i = c + 1; i < n; i++) v -= A[c][i] * B[i][j]; B[c][j] = v / A[c][c]; } return B; }
  /* Feld eines Gitters für eine Ablösung. Ergebnis: Raster über x0…x1 und eine Teilung in y, je zwei Grundlösungen (axial 1, quer 1), Seite −1 im Körper */
  function cascade(b, sep, s, nx, ny, x0, x1) {
    const P = foil(b, sep), n = P.length - 1, S = [], o = [0, 0]; for (let i = 0; i < n; i++) { const [x, y] = P[i], [X, Y] = P[i + 1], L = Math.hypot(X - x, Y - y); S.push({ x, y, X, Y, L, c: (X - x) / L, s: (Y - y) / L, mx: (x + X) / 2, my: (y + Y) / 2 }); }
    // Wirkung von Panel j (Quelle 1) auf (x, y): eigenes Panel genau, dazu die Nachbarn als glatter Rest
    const infl = (j, x, y, self) => { const p = S[j], dx = x - p.x, dy = y - p.y, u = dx * p.c + dy * p.s, v = -dx * p.s + dy * p.c, r1 = u * u + v * v, r2 = (u - p.L) ** 2 + v * v, lu = Math.log((r1 + 1e-12) / (r2 + 1e-12)) / (4 * Math.PI), lv = self ? 0.5 : (Math.atan2(v, u - p.L) - Math.atan2(v, u)) / (2 * Math.PI); let gx = lu * p.c - lv * p.s, gy = lu * p.s + lv * p.c; const X = x - p.mx, Y = y - p.my; const Yw = Y; ker(X, Yw, s, o); const r = X * X + Yw * Yw, ix = r < 1e-9 ? 0 : X / (2 * Math.PI * r), iy = r < 1e-9 ? 0 : -Yw / (2 * Math.PI * r); let ex = r < 1e-9 ? 0 : o[0] - ix, ey = r < 1e-9 ? 0 : o[1] - iy; gx += ex * p.L; gy += -ey * p.L; return [gx, gy]; };
    // Quelle: (gx, gy); Wirbel 1: um 90° gedreht (gy, −gx) = im Uhrzeigersinn
    const A = [], B = []; for (let i = 0; i <= n; i++) { A.push(new Float64Array(n + 1)); B.push([0, 0]); }
    for (let i = 0; i < n; i++) { const p = S[i], nx_ = -p.s, ny_ = p.c; for (let j = 0; j < n; j++) { const g = infl(j, p.mx, p.my, i === j); A[i][j] = g[0] * nx_ + g[1] * ny_; A[i][n] += g[1] * nx_ - g[0] * ny_; if (i === 0 || i === n - 1) { A[n][j] += g[0] * p.c + g[1] * p.s; A[n][n] += g[1] * p.c - g[0] * p.s; } } B[i] = [-nx_, -ny_]; if (i === 0 || i === n - 1) { B[n][0] -= p.c; B[n][1] -= p.s; } }
    solve(A, B, n + 1, 2); const per = S.reduce((a, p) => a + p.L, 0), G = { nx, ny, x0, x1, s, P, b, sep, F: [new Float32Array(nx * ny * 2), new Float32Array(nx * ny * 2)], solid: new Uint8Array(nx * ny), up: [[1, 0], [0, 1]], dn: [[1, 0], [0, 1]] }, FO = foil(b, 0, 40), lo = Math.min(...P.map(p => p[1]));
    const vel = (x, y, k) => { let u = k ? 0 : 1, v = k ? 1 : 0; const g = B[n][k]; for (let j = 0; j < n; j++) { const f = infl(j, x, y), q = B[j][k]; u += q * f[0] + g * f[1]; v += q * f[1] - g * f[0]; } return [u, v]; };
    const y0 = -s / 2; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = lerp(x0, x1, i / (nx - 1)), y = y0 + s * j / ny, q = j * nx + i; let sol = 0; for (let t = -3; t <= 3; t++) { if (inside(FO, x, y + t * s)) { sol = 1; break; } if (Math.abs(sep) > 0.01 && inside(P, x, y + t * s)) sol = 2; } G.solid[q] = sol; let u0 = 0, v0 = 0, u1 = 0, v1 = 0; const g0 = B[n][0], g1 = B[n][1]; for (let p = 0; p < n; p++) { // nächste Kopie des Panels, damit der genaue Teil nahe ist
      let yy = y - Math.round((y - S[p].my) / s) * s; const f = infl(p, x, yy); u0 += B[p][0] * f[0] + g0 * f[1]; v0 += B[p][0] * f[1] - g0 * f[0]; u1 += B[p][1] * f[0] + g1 * f[1]; v1 += B[p][1] * f[1] - g1 * f[0]; } G.F[0][q * 2] = 1 + u0; G.F[0][q * 2 + 1] = v0; G.F[1][q * 2] = u1; G.F[1][q * 2 + 1] = 1 + v1; }
    for (let k = 0; k < 2; k++) { const g = B[n][k] * per / (2 * s); G.up[k][1] += g; G.dn[k][1] -= g; } return G;             // Wirbel im Uhrzeigersinn: davor nach oben, dahinter nach unten
  }
  // Anteile (a, b) der Grundlösungen, damit weit vorn (Va, vy) ankommt; Ablenkung dahinter
  const mix = (G, va, vy) => { const b = (vy - va * G.up[0][1]) / G.up[1][1]; return { a: va, b, out: va * G.dn[0][1] + b * G.dn[1][1] }; };
  /* Die drei Gitter einer Stufe. Teilung 2, Sehne 3; Winkel nach oben positiv: Läufer im mitfahrenden Bild nach unten */
  const alphaD = atan((D.U - D.Va * tan(D.b2)) / D.Va);
  const ROW = { s: 2, igv: { k1: 0, k2: D.a1 + 3, c: 2.2, t: 0.1, sg: -1 }, rot: { k1: -(D.b1 - 2), k2: -(D.b2 - 7), c: 3, t: 0.07, sg: -1 }, sta: { k1: alphaD - 1, k2: D.a1 - 9, c: 3, t: 0.08, sg: 1 } };

  /* ---------- Radialverdichter gegen Axialverdichter ---------- */
  const radial = u => { const U = 520 * u, dT = 0.88 * U * U / cp, pr = Math.pow(1 + 0.79 * dT / 288, 3.5); return { U, dT, pr, cu: 0.88 * U, cr: 130 * u, c: Math.hypot(0.88 * U, 130 * u), w: Math.hypot(0.12 * U, 130 * u) }; };
  return { clamp, lerp, smooth, D2, tan, atan, N, NB, RPM1, RPM2, NTO, W0, T0, P0, RM, HUB1, TIP1, AMP, ST, D, IS0, stallAt, chokeAt, stage, span, vsvAuto, bleedAuto, stack, line, press, T4, opt, meet, work0, margin, core, step, ring, ringStep, RINGT, block, camber, foil, inside, cascade, mix, ROW, alphaD, radial };
})();
if (typeof module !== 'undefined') module.exports = R;
