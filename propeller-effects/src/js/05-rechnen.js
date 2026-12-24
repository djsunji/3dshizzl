// Rechenkern: was der Propeller mit dem Flugzeug macht. Vier Wirkungen (Drehmoment, Drall des Propellerstrahls, ungleiche Blätter, Kreisel), Flug im
// Gleichgewicht und Startlauf mit Gieren und seitlichem Weg. Vorzeichen: Gieren + = Nase nach rechts, Rollen + = nach rechts, y + = rechts der Mittellinie.
// Läuft auch mit node (pruefen.js). Masse und Leistungen aus Handbüchern, Beiwerte sind Lehrwerte.
const PE = (() => {
  const G = 9.81, RHO = 1.225, KT = 0.514444, DEG = Math.PI / 180, TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // D: Propeller, nb: Blätter, Ip: Trägheit des Propellers, dir: +1 im Uhrzeigersinn vom Cockpit aus, contra: gegenläufiges Paar
  // tr: Spurweite, xm/xe: Haupträder und Bug- oder Spornrad vor dem Schwerpunkt, lf: Hebelarm des Seitenleitwerks, Sf: seine Fläche, Si: Teil im Propellerstrahl
  // ks: Rest des Dralls am Leitwerk, tau: Wirkung des Seitenruders, dm: Ausschlag, off: Schrägstellung (Grad), hp: Leistung am Start
  const AC = {
    c172: { n: 'Cessna 172', D: 1.93, nb: 2, P: 134200, rpm0: 2350, rpm1: 2700, fixed: true, m: 1111, S: 16.2, b: 11, a: 4.7, a0: -3.3, cd0: 0.034, k: 0.052, Iz: 2670, Ix: 1285, Ip: 1.6, tr: 2.55, xm: -0.42, xe: 1.25, lf: 4.7, Sf: 1.66, Si: 1.1, ks: 0.48, tau: 0.5, dm: 17, dir: 1, vr: 55, p0: 0, pr: 8.5, pc: 11, cruise: [110, 0.7], climb: 74, stall: 48, clm: 1.6 },
    v: { n: 'Spitfire V', D: 3.27, nb: 3, P: 884000, rpm0: 1431, rpm1: 1431, m: 2950, S: 22.5, b: 11.23, a: 4.9, a0: -2.6, cd0: 0.024, k: 0.06, Iz: 13500, Ix: 6500, Ip: 27, tr: 1.74, xm: 0.62, xe: -5.1, tail: true, lf: 5.2, Sf: 1.9, Si: 1.25, ks: 0.48, tau: 0.52, dm: 28, dir: 1, vr: 78, p0: 12.5, pu: 2, pr: 7, pc: 13, cruise: [220, 0.62], climb: 150, stall: 68, clm: 1.55, lift: [38, 2.2] },
    xiv: { n: 'Spitfire XIV', D: 3.18, nb: 5, P: 1517000, rpm0: 1402, rpm1: 1402, m: 3860, S: 22.5, b: 11.23, a: 4.9, a0: -2.6, cd0: 0.025, k: 0.06, Iz: 18500, Ix: 7600, Ip: 42, tr: 1.74, xm: 0.62, xe: -5.4, tail: true, lf: 5.4, Sf: 2.35, Si: 1.55, ks: 0.48, tau: 0.52, dm: 28, dir: -1, vr: 86, p0: 12.5, pu: 2, pr: 7, pc: 13, cruise: [250, 0.56], climb: 160, stall: 78, clm: 1.55, lift: [42, 2.2] },
  };
  AC.contra = Object.assign({}, AC.xiv, { n: 'Spitfire XIV, contra-rotating', nb: 6, contra: true, dir: 1 });
  const ALL = { t: 1, s: 1, p: 1, g: 1 }, F_AL = 3.1;                       // F_AL: Auftriebsanstieg des Leitwerks je rad

  /* ---------- Antrieb: Leistung → Schub nach der Strahltheorie, Drehmoment, Drall ---------- */
  function power(A, V, pw) {
    const rpm = A.fixed ? (A.rpm0 + (A.rpm1 - A.rpm0) * cl(V / (108 * KT), 0, 1.03)) * Math.pow(Math.max(pw, 0.02), 0.36) : A.rpm0 * (0.42 + 0.58 * Math.pow(cl(pw, 0, 1), 0.45)), P = A.P * pw * (A.fixed ? (A.rpm0 + (A.rpm1 - A.rpm0) * cl(V / (108 * KT), 0, 1)) / A.rpm1 : 1), Om = rpm / 60 * TAU, Q = P / Om, d = Math.PI * A.D * A.D / 4;
    let w = 1; const eff = 0.62 + 0.24 * cl(V / (55 * (A.D > 3 ? 1.7 : 1)), 0, 1); for (let i = 0; i < 40; i++) { const f = 2 * RHO * d * (V + w) * (V + w) * w - P * eff, g = 2 * RHO * d * ((V + w) * (V + w) + 2 * w * (V + w)); w = Math.max(0, w - f / g); }
    let Th = 2 * RHO * d * (V + w) * w; if (pw < 0.06) Th -= (0.06 - pw) / 0.06 * 0.5 * RHO * V * V * d * 0.09;       // Leerlauf: Propeller bremst
    const us = V + 2 * w * 0.93, vt = A.contra ? 0 : Q / Math.max(1, RHO * d * (V + w) * 0.36 * A.D); return { rpm, Om, P, Q, T: Th, w, us, vt, sw: Math.atan2(vt, us) / DEG };
  }
  /* ---------- Propellerscheibe Stück für Stück: Anstellwinkel und Schub jedes Blattstücks bei schräger Anströmung ---------- */
  // al: Winkel der Luft zur Propellerachse (Grad, + = von unten). Gibt Karte dT(r, psi), psi vom höchsten Punkt im Uhrzeigersinn (vom Cockpit aus), Arm des Schubs nach rechts (m)
  function disc(A, V, p, al, nr, na) {
    nr = nr || 8; na = na || 24; const R = A.D / 2, vx = V * Math.cos(al * DEG) + p.w, vz = V * Math.sin(al * DEG), dir = A.dir, L = []; let S0 = 0, S1 = 0;
    // Einstellwinkel über den Radius wie bei gleichmässiger Steigung; der Versatz ergibt sich aus dem verlangten Schub
    for (let i = 0; i < nr; i++) { const r = R * (0.22 + 0.76 * (i + 0.5) / nr), c = r < 0.9 * R ? 1 : 0.8; for (let j = 0; j < na; j++) { const psi = (j + 0.5) / na * TAU, vtg = p.Om * r + dir * vz * Math.sin(psi), W2 = vx * vx + vtg * vtg, ph = Math.atan2(vx, vtg), b0 = Math.atan2(vx, p.Om * r), k = c * W2 * Math.cos(ph); S0 += k; S1 += k * (b0 - ph); L.push([r, psi, k, b0 - ph, Math.sqrt(W2)]); } }
    const e = (R * 0.76 / nr) * 0.5 * RHO * 5.7 * A.nb * (A.D > 3 ? 0.26 : 0.15) / na, off = (p.T / e - S1) / S0; let Y = 0, X = 0; const f = L.map(q => { const d = q[2] * (off + q[3]) * e; Y += d * q[0] * Math.sin(q[1]); X += d * q[0] * Math.cos(q[1]); return [q[0], q[1], d, (off + q[3]) / DEG, q[4]]; });
    const T = Math.abs(p.T) < 1 ? 1 : p.T; return { f, arm: A.contra ? 0 : Y / T, up: X / T, nr, na, a: (off) / DEG };
  }
  const near = (d, u, v) => { const i = Math.round(u * d.nr - 0.5), j = ((Math.round(v / TAU * d.na - 0.5)) % d.na + d.na) % d.na; return d.f[i * d.na + j]; };
  // rechts und links bei 3/4 Radius: [Anstellwinkel, Schub, Geschwindigkeit]
  const sides = d => ({ r: near(d, 0.7, Math.PI / 2), l: near(d, 0.7, -Math.PI / 2 + TAU) });
  const liftC = (A, V, m) => (m || A.m) * G / (0.5 * RHO * V * V * A.S), alphaOf = (A, C) => C / (A.a * DEG) + A.a0;

  /* ---------- Giermomente einzeln (Nm) ---------- */
  // c: { V, pw, al, q: Nickrate rad/s (+ = Nase hoch), on, ground: Rollreibung oder 0 }
  function parts(A, c) {
    const p = c.p || power(A, c.V, c.pw), on = c.on || ALL, qs = 0.5 * RHO * p.us * p.us, q0 = 0.5 * RHO * c.V * c.V, dir = A.dir, K = A.lf * F_AL, fin = qs * A.Si + q0 * (A.Sf - A.Si), d = disc(A, c.V, p, c.al, 6, 12);
    const o = { p, qs, fin, arm: d.arm, t: on.t ? -dir * p.Q * (c.ground ? c.ground : 0.05) * (A.contra ? 0 : 1) : 0, s: on.s ? -dir * K * qs * A.Si * A.ks * p.sw * DEG : 0, p_: on.p ? -p.T * d.arm : 0, g: on.g && !A.contra ? dir * A.Ip * p.Om * (c.q || 0) : 0, f: on.s && on.t && on.p ? K * fin * off(A) * DEG : 0 };
    o.roll = on.t && !A.contra ? -dir * p.Q : 0; o.dN = on.t && !A.contra ? dir * p.Q / A.tr : 0;      // dN: Mehrlast des linken Rades (N)
    o.kr = K * fin * A.tau * DEG; o.kb = K * fin - 0.12 * q0 * A.S; o.sum = o.t + o.s + o.p_ + o.g + o.f; return o;
  }
  // Schrägstellung der Flosse: im Reiseflug heben sich alle Wirkungen auf
  const off = A => { if (A.off !== undefined) return A.off; A.off = 0; const V = A.cruise[0] * KT, o = parts(A, { V, pw: A.cruise[1], al: alphaOf(A, liftC(A, V)) }); return A.off = -(o.t + o.s + o.p_) / (A.lf * F_AL * o.fin * DEG); };

  /* ---------- Flug im Gleichgewicht: Fahrt und Leistung gegeben, Pedal in % ---------- */
  function steady(id, kt, pw, ped) {
    const A = AC[id], V = kt * KT, C = Math.min(liftC(A, V), A.clm), aw = alphaOf(A, C), al = aw, p = power(A, V, pw), D = 0.5 * RHO * V * V * A.S * (A.cd0 + A.k * C * C), gam = Math.asin(cl((p.T - D) / (A.m * G), -0.6, 0.6)) / DEG, o = parts(A, { V, pw, al, p });
    const need = -o.sum / o.kr, dr = ped * A.dm / 100, beta = cl(-(o.sum + o.kr * dr) / (o.kb * DEG), -25, 25);     // beta + = Wind von rechts, Nase links vom Weg
    return Object.assign(o, { id, kt, pw, ped, C, al, gam, pitch: gam + al, need, needP: need / A.dm * 100, beta, ball: cl(beta / 8, -1.6, 1.6), ail: -o.roll / (0.5 * RHO * V * V * A.S * A.b * 0.16) * 20, stall: liftC(A, V) > A.clm, vs: V * Math.sin(gam * DEG) / 0.00508 });
  }

  /* ---------- Startlauf ---------- */
  function plane(id, o) { const A = AC[id]; o = o || {}; return { A, id, on: o.on || ALL, mu: o.mu || 0.03, t: 0, V: o.V || 0.5, v: 0, r: 0, psi: 0, x: 0, y: 0, h: 0, vs: 0, th: A.p0, q: 0, ru: 0, pw: 0, air: false, phase: A.tail ? 'tail down' : 'roll', ev: {}, jerk: o.jerk || 1, max: 0, beta: 0 }; }
  // ped: Pedal −1 … 1 (rechts +), 'pilot' hält die Mittellinie, 'none' Füsse weg
  function step(s, ped, dt) {
    const A = s.A; s.t += dt; s.pw = cl(s.t / (A.tail ? 5 : 1.8), 0.05, 1) * (A.tail ? 0.8 : 1); const V = Math.max(0.3, s.V), kt = V / KT, q0 = 0.5 * RHO * V * V;
    // Nicken nach Ablauf: Sporn heben, abheben, steigen
    let tq = 0; const want = s.air ? A.pc : kt > A.vr ? A.pr : A.tail && kt > A.lift[0] ? A.pu : A.p0; if (A.tail && kt > A.lift[0] && !s.ev.tail) s.ev.tail = s.t; if (kt > A.vr && !s.ev.rot) s.ev.rot = s.t;
    const rate = (A.tail && !s.ev.rot ? (A.p0 - A.pu) / A.lift[1] * s.jerk : 4.5), e = want - s.th; tq = Math.sign(e) * Math.min(rate, Math.abs(e) * 5); s.q += (tq - s.q) * Math.min(1, dt * 9); s.th += s.q * dt;
    const gam = s.air ? Math.atan2(s.vs, V) / DEG : 0, al = s.th - gam, C = Math.min(A.a * DEG * (al - A.a0), A.clm), L = q0 * A.S * C, W = A.m * G, N = s.air ? 0 : Math.max(0, W - L);
    const o = parts(A, { V, pw: s.pw, al, q: s.q * DEG, on: s.on, ground: s.air ? 0 : s.mu }); s.o = o; s.N = N;
    if (!s.air && L > W && kt > A.vr) { s.air = true; s.ev.lift = s.t; s.lx = s.x; }
    if (s.air) { s.vs += ((L * Math.cos(gam * DEG) + o.p.T * Math.sin(al * DEG)) / A.m - G) * dt; s.vs = cl(s.vs, -0.2, 9); s.h = Math.max(0, s.h + s.vs * dt); }
    const D = q0 * A.S * (A.cd0 + A.k * C * C), tl = A.tail && s.th > A.p0 - 2;
    // Pedal: der Pilot rechnet mit, dass das Bugrad am Boden mitlenkt
    const kn = A.tail || s.air ? 0 : A.xe * N * 0.2 * cl(1 - (s.th - 0.5) / 2.5, 0, 1) * 0.75 * 11 * 0.11;
    let u = ped === 'none' ? 0 : ped === 'pilot' ? cl((-(o.sum) + A.Iz * (1.6 * (cl(-s.y * 0.05, -0.12, 0.12) - s.psi) * 1.6 - 2.6 * s.r)) / (o.kr * A.dm + kn), -1, 1) : ped; s.ru += cl(u - s.ru, -dt * 4, dt * 4);
    // Reifen: seitliche Kraft wächst mit dem Schräglauf; das Bugrad lenkt etwas mit, das Spornrad dreht frei
    const Fe = A.tail ? 0 : N * 0.2 * cl(1 - (s.th - 0.5) / 2.5, 0, 1), Nm = N - Fe - (tl ? N * 0.1 : 0), cs = (F, x, st) => { const a = Math.atan2(s.v + x * s.r, Math.max(V, 3)) - st; return -F * 0.75 * Math.tanh(a * 11); };
    const Fm = cs(Nm, A.xm, 0), Fn = Fe ? cs(Fe, A.xe, s.ru * 0.11) : 0, be = Math.atan2(s.v, Math.max(V, 4)); s.beta = be;
    const Ya = -q0 * A.S * 0.45 * be, Mz = A.xm * Fm + A.xe * Fn + o.sum + o.kr * A.dm * s.ru + o.kb * be - (o.fin * F_AL * A.lf * A.lf / Math.max(V, 8) + (tl ? N * 0.10 * 0.8 * A.xe * A.xe / Math.max(V, 3) * 0.5 : 0)) * s.r;
    s.r += Mz / A.Iz * dt; s.v += ((Fm + Fn + Ya) / A.m - V * s.r) * dt; s.V += ((o.p.T - D) / A.m - s.mu * N / A.m - G * Math.sin(gam * DEG)) * dt; if (s.air && s.V > (A.vr + 14) * KT) s.V = (A.vr + 14) * KT; s.psi += s.r * dt;
    s.x += (V * Math.cos(s.psi) - s.v * Math.sin(s.psi)) * dt; s.y += (V * Math.sin(s.psi) + s.v * Math.cos(s.psi)) * dt; s.max = Math.max(s.max, Math.abs(s.y));
    s.wl = N ? cl(Nm / 2 + o.dN * (s.air ? 0 : 1), 0, 1e9) : 0; s.wr = N ? cl(Nm / 2 - o.dN, 0, 1e9) : 0; return s;
  }
  const snap = s => ({ t: s.t, x: s.x, y: s.y, h: s.h, psi: s.psi, th: s.th, kt: s.V / KT, V: s.V, pw: s.pw, ru: s.ru, q: s.q, beta: s.beta || 0, air: s.air, wl: s.wl, wr: s.wr, N: s.N, vs: s.vs, need: s.o ? cl(-s.o.sum / (s.o.kr * s.A.dm), -9, 9) : 0, ...(s.o ? { nt: s.o.t, ns: s.o.s, np: s.o.p_, ng: s.o.g, nf: s.o.f, sum: s.o.sum, kr: s.o.kr, roll: s.o.roll, dN: s.o.dN, arm: s.o.arm, T: s.o.p.T, sw: s.o.p.sw, us: s.o.p.us, vt: s.o.p.vt, w: s.o.p.w, Om: s.o.p.Om, rpm: s.o.p.rpm, Q: s.o.p.Q } : {}) });
  const EDGE = 22.5;                                                        // halbe Pistenbreite (m)
  function run(id, o) {                                                    // o: { on, ped, mu, jerk, T }: ganzer Start als Liste von Bildern alle 0.05 s
    const s = plane(id, o), tr = []; const dt = 0.005, TT = (o && o.T) || 60; let n = 0; step(s, (o && o.ped) || 'none', 1e-6); tr.push(snap(s)); let out = 0;
    while (s.t < TT) { step(s, (o && o.ped) || 'none', dt); if (++n % 10 === 0) tr.push(snap(s)); if (!s.air && Math.abs(s.y) > EDGE && !out) { out = s.t; s.ev.off = s.t; } if (out && s.t > out + 0.6 || s.h > 26 || Math.abs(s.psi) > 1.2) break; }
    return { id, tr, ev: s.ev, T: tr[tr.length - 1].t, s, max: s.max };
  }
  const at = (tr, t) => { const x = cl(t / 0.05, 0, tr.length - 1.001), i = Math.floor(x), a = tr[i], b = tr[Math.min(i + 1, tr.length - 1)], u = x - i, o = Object.assign({}, a); for (const k in a) if (typeof a[k] === 'number') o[k] = a[k] + (b[k] - a[k]) * u; return o; };
  return { G, RHO, KT, DEG, AC, ALL, EDGE, power, disc, sides, parts, off, steady, plane, step, snap, run, at, alphaOf, liftC };
})();
if (typeof module !== 'undefined') module.exports = PE;
