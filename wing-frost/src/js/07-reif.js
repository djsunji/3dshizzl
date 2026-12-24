// Rechenkern Teil 3 (auch mit node prüfbar): was eine raue Schicht mit Auftrieb, Abreisswinkel und Start macht.
// Jeder Flügel ist in 6 Streifen geteilt. Entscheidend ist k/c, die Höhe der Körner geteilt durch die örtliche Flügeltiefe: daraus folgt der Verlust an
// Höchstauftrieb und der kleinere Abreisswinkel. Reif, der links und rechts verschieden dick ist, rollt das Flugzeug. Bodeneffekt aus ground-effect/.
// Verlustkurve nach NASA/NRC (20 bis 30 % bei k/c 0.00005 bis 0.00023 an der Nase), Massen, Schub und Abreisswinkel sind Lehrwerte. SI innen, Winkel in Grad.
const WF = (() => {
  const GG = typeof GE !== 'undefined' ? GE : require('../../../ground-effect/src/js/06-bodenflug.js'), RR = GG.R, PI = Math.PI, D = PI / 180, KT = GG.KT, G = 9.81, RHO = 1.225;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Pilatus PC-24: Trapezflügel aus pc-24/src/js/03-wing-tail.js (W), Bezug 7.4 m hinter der Nase, Rumpfmitte ---------- */
  if (!RR.AC.pc24) {
    const main = [], n = 32, h = 8.5, le = s => 5.62 + 0.445 * s - 7.4, te = s => 8.427 + 0.2124 * s - 7.4;
    for (let i = 0; i <= n; i++) { const s = h * Math.sin(i / n * PI / 2); main.push({ s, le: le(s), c: te(s) - le(s), z: -1.165 + 0.069 * s, tw: 0 }); }
    RR.AC.pc24 = { id: 'pc24', n: 'Pilatus PC-24', s: 'PC-24', S: 30.91, b: 17, m: 8000, mMin: 5500, mMax: 8300, cd0: 0.024, kt: [90, 300], v: 200, kf: 0.86, ref: [7.4, 0], chains: [main] };
    GG.AC.pc24 = { n: 'Pilatus PC-24', wing: 'Low wing, T-tail', m: 8000, cla: 5.2, e: 0.8, tail: [8, 2.9], th0: 0, conf: { to: { a0: -6.5, as: 14.5, cd0: 0.052 }, full: { a0: -9, as: 13.5, cd0: 0.09 } }, vref: 105, mL: 7000, vr: 104, vy: 125, T: V => 29000 - 55 * V, idle: 0, thMax: 13, br: 2.6 };
    GG.SET.pc24 = { fl: 1.92, xw: -1.28, zw: -0.77 };
  }
  // vr, v2: Fahrt in kt; th: Nicklage beim Start; q: Drehrate °/s; slat: Vorflügel dämpfen die Wirkung; wa: Warnung so viele Grad vor dem sauberen Abreissen
  // tw: äussere Streifen reissen so viel später ab (Schränkung); Ix: Trägheit um die Längsachse; body: halbe Rumpfbreite; ail: Querruder in halben Spannweiten
  const AC = {
    c172: { n: 'Cessna 172', m: 1111, vr: 55, v2: 68, th: 9.5, q: 4, slat: 1, wa: 4, tw: 1.4, Ix: 1900, body: 0.55, ail: [0.5, 0.97], da: 7, rw: 800, top: 24, dc: 1 },
    pc24: { n: 'Pilatus PC-24', m: 8000, vr: 104, v2: 113, th: 12, q: 3.5, slat: 1, wa: 3.5, tw: 0.8, Ix: 34000, body: 1.3, ail: [0.66, 0.92], da: 9, rw: 1500, top: 40, dc: 0.7 },
    a321: { n: 'Airbus A321neo', m: 82000, vr: 143, v2: 154, th: 14, q: 3, slat: 0.55, wa: 3.5, tw: 0.8, Ix: 2.2e6, body: 2, ail: [0.7, 0.95], da: 10, rw: 2800, top: 70, dc: 0.7 },
  };
  const NS = 6, ST = {};
  function strips(id) {                                                 // Streifen einer Seite: y Abstand, c Tiefe, S Fläche, ail 0…1
    if (ST[id]) return ST[id]; const a = RR.AC[id], A = AC[id], h = a.b / 2, P = a.chains[0], cAt = s => { let j = 1; while (j < P.length - 1 && P[j].s < s) j++; const p = P[j - 1], q = P[j]; return lerp(p.c, q.c, clamp((s - p.s) / (q.s - p.s), 0, 1)); }, L = [];
    for (let i = 0; i < NS; i++) { const y0 = lerp(A.body, h, i / NS), y1 = lerp(A.body, h, (i + 1) / NS), y = (y0 + y1) / 2, c = cAt(y); L.push({ y0, y1, y, c, S: c * (y1 - y0), ail: clamp((Math.min(y1, A.ail[1] * h) - Math.max(y0, A.ail[0] * h)) / (y1 - y0), 0, 1), tw: A.tw * i / (NS - 1) }); }
    const k = a.S / 2 / L.reduce((s, q) => s + q.S, 0); L.forEach(q => { q.S *= k; }); return ST[id] = L;
  }

  /* ---------- Rauheit ---------- */
  // Verlust an Höchstauftrieb (0…1) aus k/c; darunter glatt genug
  const loss = r => r <= 0 ? 0 : clamp(0.20 + 0.15 * Math.log10(r / 5e-5), 0.02, 0.42) * smooth(Math.log10(r), -5.6, -4.6);
  // Wo die Schicht liegt: ganzer Flügel, nur die Nase, nur dahinter, glatt gerieben
  const PART = { full: { n: 'Whole wing', k: 1 }, le: { n: 'Leading edge only', k: 0.92 }, aft: { n: 'Behind the leading edge', k: 0.2 }, smooth: { n: 'Rubbed smooth', k: 0.55 } };
  // f: { mm Höhe der Körner, L, R Anteil links und rechts, part }
  const CLEAN = { mm: 0, L: 1, R: 1, part: 'full' };
  function rough(id, f, i, sd) { const q = strips(id)[i], k = f.mm * (sd < 0 ? f.L : f.R) / 1000; return loss(k / q.c) * PART[f.part || 'full'].k * AC[id].slat; }
  // mittlerer Verlust über den ganzen Flügel, Abreisswinkel, Überziehgeschwindigkeit
  function mean(id, f) { let a = 0, s = 0; strips(id).forEach((q, i) => { for (const d of [-1, 1]) { a += rough(id, f, i, d) * q.S; s += q.S; } }); return a / s; }
  const cf = id => GG.AC[id].conf.to, dAs = (c, l) => 0.96 * l * (c.as - c.a0), asOf = (id, f) => cf(id).as - dAs(cf(id), mean(id, f)), warnA = id => cf(id).as - AC[id].wa;
  const vsKt = (id, f, e) => { const N = e || GG.NO(id); let mx = 0; for (let a = 4; a < 22; a += 0.1) mx = Math.max(mx, total(id, f, a, N).C); return Math.sqrt(AC[id].m * G / (0.5 * RHO * RR.AC[id].S * mx)) / KT; };

  /* ---------- Auftrieb eines Streifens und des Flügels ---------- */
  // K: Abfall um den Abreisswinkel; st 0…1: Anteil abgelöst
  function sect(al, as, c, k) { const d = al - as, C = d < 0 ? k * (al - c.a0) * (d < -3 ? 1 : 1 - 0.05 * ((d + 3) / 3) ** 2) : k * (as - c.a0) * 0.95 * (1 - 0.34 * smooth(d, 0, 4.5)); return { C, st: smooth(d, -1.2, 1.6) }; }
  // ganzer Flügel bei gleichmässigem Winkel al; o: { p Rollrate rad/s, V, a Querruder −1…1 (+ rechts) }
  function total(id, f, al, e, o) {
    const g = GG.AC[id], c = cf(id), k = g.cla * D * e.ka, ds = GG.stallA(c, e) - c.as, A = AC[id], S = RR.AC[id].S, L = strips(id), sl = [], sr = []; let C = 0, M = 0, X = 0;
    L.forEach((q, i) => { for (const sd of [-1, 1]) { const l = rough(id, f, i, sd), dn = o ? -o.a * sd * q.ail : 0, a = al + (o ? Math.atan2(o.p * q.y * sd, o.V) / D : 0) + dn * A.da, as = c.as + ds + q.tw - A.tw * 0.4 - dAs(c, l) + dn * A.da * 0.55, r = sect(a, as, c, k * (1 - 0.12 * l)); C += r.C * q.S; M -= r.C * q.S * q.y * sd; X += r.st * q.S; (sd < 0 ? sl : sr).push(r.st); } });
    return { C: C / S, M: M / S, X: X / S, sl, sr };
  }

  /* ---------- Bewegung ---------- */
  function plane(o) { const id = o.id, s = Object.assign({ f: CLEAN, h: 0, x: 0, z: 0, gam: 0, th: 0, phi: 0, psi: 0, p: 0, qr: 0, lev: 1, t: 0, a: 0 }, o); s.V = s.kt * KT; s.air = s.h > 0.001; s.ev = []; s.hmax = 0; s.phm = 0; s.W = RR.AC[id]; s.l0 = mean(id, s.f); s.sl = Array(NS).fill(0); s.sr = Array(NS).fill(0); s.al = s.th; s.X = 0; s.warn = 0; return s; }
  const ev = (s, k) => { if (!s.ev.some(e => e.k === k)) s.ev.push({ k, t: s.t, x: s.x, kt: s.kt, h: s.h, al: s.al, th: s.th, phi: s.phi }); };
  // c: { th Vorgabe oder stick −1…1 (ziehen +), qmax, roll −1…1, lev }
  function step(s, c, dt) {
    const id = s.id, A = AC[id], g = GG.AC[id], m = A.m, W = m * G, S = s.W.S, q = 0.5 * RHO * s.V * s.V, e = GG.eff(id, Math.max(0, s.h)), k0 = cf(id); s.lev += clamp((c.lev === undefined ? 1 : c.lev) - s.lev, -dt * 1.2, dt * 0.8);
    const r = c.th !== undefined ? clamp((c.th - s.th) * 3, -(c.qmax || 6), c.qmax || 6) : (c.stick || 0) * 6 * clamp(s.V / (A.vr * KT), 0.2, 1.1); s.qr += (r - s.qr) * Math.min(1, dt * 7); s.th = clamp(s.th + s.qr * dt, s.air ? -10 : 0, s.air ? 24 : g.thMax);
    s.a += clamp(clamp(c.roll || 0, -1, 1) - s.a, -dt * 4, dt * 4); const al = s.al = s.th - s.gam, w = total(id, s.f, al, e, { p: s.p, V: Math.max(8, s.V), a: s.a });
    s.C = w.C; s.X += (w.X - s.X) * Math.min(1, dt * 12); s.sl = w.sl; s.sr = w.sr; const Cg = Math.max(0, w.C), cd = k0.cd0 * (1 + 1.5 * s.l0) + GG.kI(id) * Cg * Cg * e.kd + 0.10 * w.X, L = q * S * w.C, Dg = q * S * cd, T = g.T(s.V) * s.lev; s.dr = Dg; s.T = T; s.L = L;
    s.warn = al > warnA(id) && s.V > A.vr * KT * 0.7 ? 1 : 0; if (s.warn) ev(s, 'warn'); if (w.X > 0.3 && s.V > A.vr * KT * 0.7) ev(s, s.air ? 'stall' : 'stallG');
    if (s.air) {
      const cg = Math.cos(s.gam * D), pr = s.phi * D; s.V += (T * Math.cos(al * D) - Dg - W * Math.sin(s.gam * D)) / m * dt; s.gam = clamp(s.gam + (L * Math.cos(pr) + T * Math.sin(al * D) - W * cg) / (m * Math.max(8, s.V)) / D * dt, -30, 30);
      s.p += q * S * w.M / A.Ix * dt; s.p = clamp(s.p, -2.5, 2.5); s.phi += s.p / D * dt; s.psi += L * Math.sin(pr) / (m * Math.max(8, s.V)) / D * dt; s.h += s.V * Math.sin(s.gam * D) * dt; s.x += s.V * cg * Math.cos(s.psi * D) * dt; s.z += s.V * cg * Math.sin(s.psi * D) * dt;
      s.hmax = Math.max(s.hmax, s.h); if (Math.abs(s.phi) > Math.abs(s.phm)) s.phm = s.phi; const b2 = s.W.b / 2, tip = s.h + GG.SET[id].fl + s.W.chains[0][32].z - Math.sin(Math.abs(s.phi) * D) * b2; if (tip < 0.05 && Math.abs(s.phi) > 6) { ev(s, 'tip'); s.end = 1; }
      if (s.h <= 0) { s.vs = -s.V * Math.sin(s.gam * D) / 0.3048 * 60; s.h = 0; s.air = false; s.back = s.back || { t: s.t, x: s.x, kt: s.kt, fpm: s.vs, h: s.hmax }; if (s.hmax > 0.15) ev(s, 'back'); s.gam = 0; s.p = 0; s.n0 = (s.n0 || 0) + 1; }
    } else {
      s.phi *= Math.exp(-dt * 5); s.p = 0; s.psi *= Math.exp(-dt * 2); const N = Math.max(0, W - L - T * Math.sin(s.th * D)); s.V = Math.max(0, s.V + (T - Dg - N * (0.03 + (c.brk || 0) * 0.32)) / m * dt); s.x += s.V * dt; s.gam = 0;
      if (L + T * Math.sin(s.th * D) > W * 1.012) { s.air = true; s.h = 0.004; s.gam = 0.1; if (!s.lift) s.lift = { t: s.t, x: s.x, kt: s.kt, th: s.th }; ev(s, 'lift'); }
    }
    s.t += dt; s.kt = s.V / KT; s.vs = s.V * Math.sin(s.gam * D) / 0.3048 * 60; return s;
  }

  /* ---------- Start nach Skript ---------- */
  // how: 'normal' wie jeden Tag; 'pull' zieht nach, wenn es nicht steigt; 'low' senkt nach dem Abheben die Nase und beschleunigt tief; 'fast' rotiert später
  function pilot(s, o) {
    const A = AC[s.id], P = s.P || (s.P = {}), vr = A.vr + (o.how === 'fast' ? Math.round(A.vr * 0.12) : 0), roll = clamp(-s.phi * 0.07 - s.p / D * 0.035, -1, 1);
    if (!P.go) { if (s.kt >= vr) { P.go = 1; ev(s, 'rot'); } return { th: 0, roll: 0 }; }
    if (o.how === 'low' && s.lift && !P.up) { if (s.kt > A.v2 * 1.08) P.up = 1; const v = s.V * Math.sin(s.gam * D), z = A.top * 0.05, n = clamp((z - s.h) * 0.9, -0.6, 0.9); P.i = clamp((P.i === undefined ? s.th : P.i) + (n - v) * 0.02, 1, A.th); return { th: P.i, qmax: 6, roll }; }
    let th = A.th; if (s.lift) { if (o.how === 'pull') { P.pu = (P.pu || 0) + (s.vs < 250 ? 0.022 : 0); th += Math.min(8, P.pu); } const over = s.kt - A.v2 * 1.04; if (over > 0 && s.h > 2) th = A.th + Math.min(3, over * 0.4); } return { th, qmax: A.q, roll };
  }
  const RWY = id => AC[id].rw;
  function takeoff(o) {
    o = Object.assign({ id: 'c172', how: 'normal', f: CLEAN }, o); const A = AC[o.id], s = plane({ id: o.id, f: o.f, kt: A.vr * 0.45, x: 0 }), tr = [snap(s)]; let n = 0;
    while (s.t < 70) { step(s, pilot(s, o), 0.01); if (++n % 5 === 0) tr.push(snap(s)); if (s.end || s.h > A.top || s.x > A.rw + 60) break; } tr.push(snap(s)); return { o, tr, ev: s.ev, e: k => s.ev.find(q => q.k === k), T: s.t, lift: s.lift, s, res: verdict(s) };
  }
  // ok: steigt weg; tip: Flügel berührt den Boden; back: sinkt zurück; no: hebt nie ab oder steigt nicht
  const verdict = s => s.end ? 'tip' : s.h > AC[s.id].top * 0.5 && s.X < 0.35 ? 'ok' : s.back && s.back.h > 0.15 ? 'back' : 'no';
  function snap(s) { const r = { t: s.t, x: s.x, z: s.z, h: Math.max(0, s.h), th: s.th, gam: s.gam, al: s.al, phi: s.phi, psi: s.psi, kt: s.V / KT, vs: s.air ? s.vs || 0 : 0, C: s.C || 0, X: s.X, a: s.a, warn: s.warn, air: s.air ? 1 : 0, dr: s.dr || 0, T: s.T || 0, L: s.L || 0, lev: s.lev }; for (let i = 0; i < NS; i++) { r['l' + i] = s.sl[i]; r['r' + i] = s.sr[i]; } return r; }
  const at = GG.at;
  return { AC, GE: GG, PART, CLEAN, NS, KT, strips, loss, rough, mean, asOf, warnA, vsKt, total, sect, cf, plane, step, pilot, takeoff, snap, at, ev, verdict, dAs, RWY };
})();
if (typeof module !== 'undefined') module.exports = WF;
