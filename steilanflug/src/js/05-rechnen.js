// Rechnungen für Steep Approach: London City (070, 032), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Bahnwinkel, Sinkrate, Hindernisse unter dem Gleitweg, PAPI, Landestrecke und der Anflug der E195-E2 in der senkrechten Ebene:
// Gleitweg halten, Abfangen, Aufsetzen, Ausrollen, Durchstarten. Geflogen vom Skript (fly) oder von Hand (newPlane, step).
// Beiwerte, Gewicht, Geschwindigkeiten und Schub sind plausible Lehrwerte, keine Herstellerdaten.
// SI innen. x = Weg der Haupträder ab der Landeschwelle in Landerichtung, h = Höhe der Haupträder über der Piste.
const SA = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, RHO = 1.225, NM = 1852, FPM = FT / 60;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // Piste: 1508 m lang, 30 m breit, LDA 1319 m, Lichter am Ende der Aufsetzzone 360 m nach der Schwelle (AAIB G-CFAH)
  const RWY = { len: 1508, w: 30, lda: 1319, tdz: 360, x0: -104, x1: 1404, elev: 5 };
  const SCREEN = 50 * FT, STEEP = 4.5;                                      // Höhe über der Schwelle; ab 4,5° ist es ein «steep approach»

  /* ---------- Gleitweg ---------- */
  const aim = g => SCREEN / Math.tan(g * DEG);                              // Zielpunkt hinter der Schwelle, m
  const pathH = (x, g) => (aim(g) - x) * Math.tan(g * DEG);                 // Höhe des Gleitwegs über der Piste, m
  const distFor = (h, g) => h / Math.tan(g * DEG) - aim(g);                 // Abstand vor der Schwelle, in dem die Höhe h erreicht ist
  const sink = (gs, g) => gs * KT * Math.tan(g * DEG) / FPM;                // ft/min bei gs in kt
  const rule = (gs, g) => gs * (g * 100 / 60) ;                             // Faustregel: 1° ≈ 1 von 60, also gs × 100/60 × Grad
  // PAPI: vier Lichter, je 0,5° auseinander um den Bahnwinkel (Lehrwert für steile Wege). Zahl der weissen Lichter
  const papi = (el, g) => [0.75, 0.25, -0.25, -0.75].filter(d => el > (g || 5.5) + d).length;
  const elev = (x, h, g) => Math.atan2(h, aim(g) - x) / DEG;                // Winkel, unter dem der Zielpunkt das Flugzeug sieht
  // Gebäude am Anflugweg 09 (Höhen aus OpenStreetMap über Overture, m über Boden; x, z wie im Bild)
  const TOWERS = [{ id: 'ct', n: 'Charrington Tower', h: 141, x: -3568, z: 19 }, { id: 'oc', n: 'One Canada Square', h: 235, x: -4532, z: 290 }];
  const gap = (t, g) => pathH(t.x, g) - t.h;                                // Abstand senkrecht zwischen Gleitweg und Turmspitze, m

  /* ---------- Landestrecke ---------- */
  // Verfügbar × 0,6 (Jet) oder × 0,7 (Turboprop), nass 15 % mehr Bedarf
  const maxLd = (lda, kind, wet) => lda * (kind === 'prop' ? 0.7 : 0.6) / (wet ? 1.15 : 1);

  /* ---------- Flugzeug: E195-E2 in Landekonfiguration ---------- */
  const AC = { m: 48000, S: 103, b: 35.1, CL0: 1.16, CLa: 5.5, CD0: 0.104, K: 1 / (Math.PI * 12 * 0.8), T0: 190000, Tidle: 7000, SPCL: 0.12, SPCD: 0.046, vref: 125, tail: 9.2 };
  const n1 = T => 25 + 75 * Math.sqrt(clamp((T - AC.Tidle) / (AC.T0 - AC.Tidle), 0, 1));
  const SURF = { dry: { n: 'Dry', br: 3.7 }, wet: { n: 'Wet', br: 2.5 } };
  const wind = (s, h) => -(s.o.head || 0) * KT * Math.pow(clamp(h, 2, 60) / 10, 0.04);   // + schiebt nach vorne
  const turb = s => s.o.turb ? s.o.turb * KT * (0.5 * Math.sin(s.t * 0.83 + 1) + 0.35 * Math.sin(s.t * 1.9 + 0.4) + 0.25 * Math.sin(s.t * 3.3 + 2)) : 0;
  const ev = (s, k, o) => { if (!s.ev.some(e => e.k === k)) s.ev.push(Object.assign({ k, t: s.t, x: s.x, h: s.h }, o)); };
  // Gleichgewicht auf einer Bahn: Anstellwinkel und Schub. sp: Spoiler des Steep-Modus 0 … 1
  function trim(kt, g, sp, m) {
    m = m || AC.m; const q = 0.5 * RHO * (kt * KT) ** 2 * AC.S, W = m * G, cl = W * Math.cos(g * DEG) / q, al = (cl - AC.CL0 + AC.SPCL * sp) / AC.CLa, cd = AC.CD0 + AC.K * cl * cl + AC.SPCD * sp, T = q * cd - W * Math.sin(g * DEG);
    return { al: al / DEG, pitch: al / DEG - g, T, n1: n1(T), D: q * cd, W, wx: W * Math.sin(g * DEG), cl };
  }
  // o: { g Bahnwinkel, steep Modus an, head Gegenwind kt (− Rückenwind), turb, h Starthöhe m, dv, surf, m }
  function newPlane(o) {
    o = Object.assign({ g: 5.5, steep: 1, head: 5, turb: 0, h: 120, dv: 0, surf: 'dry' }, o); const kt = AC.vref + 5 + o.dv, lv = o.level || 0, gi = lv ? 0 : o.g, tr = trim(kt, gi, lv ? 0 : o.steep);
    const s = { o, t: 0, m: o.m || AC.m, h: o.h, x: -distFor(o.h, o.g) - lv, V: kt * KT, vapp: kt, th: tr.pitch * DEG, q: 0, al: tr.al * DEG, T: Math.max(AC.Tidle, tr.T), sp: lv ? 0 : o.steep, gsp: 0, gear: 1, flap: 1, lev: 'app', rev: 0, bk: 0, air: true, n: 1, ev: [], td: [], eng: 1, gT: 0, cmp: 0 };
    s.vx = kt * KT * Math.cos(gi * DEG) + wind(s, s.h); s.vy = -kt * KT * Math.sin(gi * DEG); s.gs = s.vx / KT; s.vs = s.vy / FPM; s.kt = kt; s.n1 = n1(s.T); s.dV = 0; s.int = 0; return s;
  }
  // c: { th Pitch-Vorgabe (rad) oder y Stick (−1 … 1, + zieht), lev 'app' | 'idle' | 'toga', brk 0 … 1, sp Spoiler-Soll }
  function step(s, c, dt) {
    const W = s.m * G, w = wind(s, s.h) + turb(s), wy = s.o.turb ? turb({ o: s.o, t: s.t * 1.3 + 9 }) * 0.35 * smooth(s.h, 0, 30) : 0, ax = s.vx - w, ay = s.vy - wy, V = Math.max(5, Math.hypot(ax, ay)), ga = Math.asin(clamp(ay / V, -1, 1)), al = s.th - ga, q = 0.5 * RHO * V * V * AC.S;
    /* Spoiler: im Steep-Modus teilweise draussen, ziehen fährt sie ein (Flare), TOGA auch; am Boden ganz */
    const want = c.lev === 'toga' ? 0 : c.sp === undefined ? s.sp : c.sp; s.sp += clamp(want - s.sp, -dt * 1.1, dt * 0.5);
    s.gsp += ((!s.air && s.gT > 0.25 && c.lev !== 'toga' ? 1 : 0) - s.gsp) * Math.min(1, dt / 0.4);
    const sg = Math.exp(-2.48 * Math.pow(2 * (s.h + 3) / AC.b, 0.768));
    let cl = (AC.CL0 * lerp(0.62, 1, s.flap) + AC.CLa * al) * (1 + 0.08 * sg) - AC.SPCL * s.sp; const st = 15.5 * DEG; if (al > st) cl -= (al - st) * 9; cl = clamp(cl, -0.5, 2.8); const clC = cl; cl *= 1 - 0.8 * s.gsp;
    const cd = AC.CD0 - 0.052 * (1 - s.flap) - 0.02 * (1 - s.gear) + AC.K * clC * clC * (1 - sg) + AC.SPCD * s.sp + 0.09 * s.gsp, L = q * cl, D = q * cd;
    /* Schub: Automatik hält VAPP; TOGA fährt aus der höheren Drehzahl schneller hoch */
    const Tmax = AC.T0 * (1 - 0.3 * V / 100) * s.eng; let Tc = AC.Tidle * s.eng;
    if (c.lev === 'toga') Tc = Tmax; else if (c.lev === 'app') { const e = s.vapp * KT - V; s.int = clamp(s.int + e * dt * 900, -9000, 9000); const base = q * cd + W * Math.sin(ga); Tc = clamp(base + e * 9000 - s.dV * 5000 + s.int, AC.Tidle * s.eng, 130e3 * s.eng); }
    const rate = Tc > s.T ? 0.10 + 0.55 * smooth(s.n1, 28, 58) : 0.9; s.T += (Tc - s.T) * Math.min(1, dt * rate * (c.lev === 'toga' ? 1.7 : 1.4)); s.n1 = n1(s.T / Math.max(0.5, s.eng)); s.lev = c.lev;
    /* Pitch */
    const qm = (c.qm || 3) * DEG; let qc = c.th !== undefined ? clamp((c.th - s.th) * 2.2, -qm, qm) : clamp(c.y || 0, -1, 1) * 3.6 * DEG; if (s.air && c.th === undefined && al > 11 * DEG) qc = Math.min(qc, (11 * DEG - al) * 0.9); /* Anstellwinkelschutz der E2 */ if (!s.air && c.th === undefined) qc = Math.max(-2.2 * DEG, qc - 1.6 * DEG);
    s.q += (qc - s.q) * Math.min(1, dt / 0.28); s.th += s.q * dt; if (!s.air && s.th < 0) { s.th = 0; s.q = 0; }
    if (!s.air && s.th > AC.tail * DEG) { s.th = AC.tail * DEG; s.q = Math.min(0, s.q); }
    /* Boden: Räder tragen, was der Flügel nicht trägt */
    const N = s.air ? 0 : Math.max(0, W - L), su = SURF[s.o.surf], bk = !s.air && s.vx > 0.05 ? Math.min((c.brk || 0) * su.br * s.m + s.T, su.br / G * 1.05 * N + s.T) + 0.015 * N : 0; s.bk = bk / s.m; s.rev += ((!s.air && c.lev === 'idle' && s.gsp > 0.6 && c.rev ? 1 : 0) - s.rev) * Math.min(1, dt / 1.2);
    const Tn = s.T * (1 - s.rev) - s.rev * 38e3 * clamp(V / 60, 0, 1), Fx = Tn * Math.cos(s.th) - D * Math.cos(ga) - L * Math.sin(ga) - bk, Fy = L * Math.cos(ga) - D * Math.sin(ga) + Tn * Math.sin(s.th) - W;
    s.dV = s.dV * 0.9 + 0.1 * Fx / s.m; s.vx = Math.max(0, s.vx + Fx / s.m * dt); s.n = (Fy + W) / W;
    if (s.air) { s.vy += Fy / s.m * dt; s.h += s.vy * dt; if (s.h <= 0) { s.h = 0; const fpm = -s.vy / FPM; s.td.push({ t: s.t, x: s.x, fpm, kt: V / KT, pitch: s.th / DEG, gs: s.vx / KT }); s.air = false; s.gT = 0; s.vy = 0; s.cmp = 0.001; s.hit = fpm; } }
    else { s.gT += dt; if (L > W * 1.02 && s.gsp < 0.2 && c.lev === 'toga') { s.air = true; s.vy = 0.2; } }
    s.x += s.vx * dt; s.t += dt; s.cmp += ((s.air ? 0 : 1) - s.cmp) * Math.min(1, dt / 0.25);
    s.V = V; s.kt = V / KT; s.gs = s.vx / KT; s.vs = s.vy / FPM; s.al = al; s.ga = ga; s.D = D;
    if (!s.air && s.th >= AC.tail * DEG - 1e-6) ev(s, 'tail', { pitch: AC.tail });
    if (s.x > RWY.lda && !s.air && s.vx > 1) ev(s, 'end'); if (!s.sc && s.x >= 0) { s.sc = 1; ev(s, 'thr', { ft: s.h / FT, kt: s.kt }); }
    if (s.x >= RWY.tdz && s.air && !s.td.length) ev(s, 'tdz', { ft: s.h / FT });
    return s;
  }
  /* ---------- Pilot nach Skript ---------- */
  // flare: 'ok' (50 ft), 'late' (20 ft), 'early' (95 ft). ga: 'dh' Durchstarten bei 200 ft, 'eng' dasselbe mit einem Triebwerk, 'tdz' an den Lichtern
  function pilot(s, c) {
    const g = s.o.g, P = s.P || (s.P = { i: 0 }), u = { lev: 'app' }, on = s.td.length > 0, ft = s.h / FT, tg = Math.tan(g * DEG);
    if (P.ga) {
      u.lev = 'toga'; const cl = s.vy > 0.5; if (cl && !P.up) { P.up = s.t; ev(s, 'climb', { ft }); } if (P.up && s.t > P.up + 1.5) s.flap = Math.max(0.35, s.flap - 0.0012); if (P.up && s.t > P.up + 2.5) s.gear = Math.max(0, s.gear - 0.0018);
      const top = s.eng < 1 ? 7.5 : 12; u.th = Math.min(top * DEG, P.gth + (s.t - P.ga) * 3 * DEG); if (s.kt < s.vapp - 9) u.th = Math.min(u.th, s.th); u.qm = 3.2; if (s.h > P.min + 0.05 && !P.low) { P.low = 1; ev(s, 'low', { ft: P.min / FT }); } P.min = Math.min(P.min, s.h); return u;
    }
    const hg = pathH(s.x, g), dev = hg - s.h;
    if (!P.on && dev < 9) { P.on = s.t; ev(s, 'gs', { ft }); }
    if (P.on && s.o.steep) u.sp = P.fl ? 0 : 1;
    if (!P.on) { u.th = trim(s.vapp, 0, 0, s.m).pitch * DEG - s.vy * 0.03; return u; }
    if (ft < 1000 && s.o.h > 1001 * FT) ev(s, 'k1'); if (ft < 500 && s.o.h > 501 * FT) ev(s, 'k5'); if (ft < 200 && s.o.h > 201 * FT) ev(s, 'dh');
    if ((c.ga === 'dh' || c.ga === 'eng') && ft < 200) { P.ga = s.t; P.gth = s.th; P.min = s.h; P.h0 = s.h; if (c.ga === 'eng') s.eng = 0.5; ev(s, 'ga', { ft }); u.lev = 'toga'; return u; }
    const k = clamp(-s.vy / 3.7, 0.7, 1.75), hF = ({ late: 20, early: 95 }[c.flare] || 32 * k + 2) * FT;
    if (!P.fl && s.h < hF) { P.fl = s.t; P.th0 = s.th; P.v0 = s.vy; P.hF = s.h; ev(s, 'flare', { ft }); }
    if (!P.fl) { const vd = -s.vx * tg + clamp(dev * 0.30, -1.6, 1.6), e = vd - s.vy; P.i = clamp(P.i + e * 0.01 * 0.5, -4, 4); if (P.thb === undefined) P.thb = trim(s.vapp, g, s.o.steep, s.m).pitch * DEG; u.th = P.thb + e * 0.022 + P.i * 0.012; u.qm = 2.4; }
    else if (!on) { // Sinkrate mit der Wurzel der Höhe abbauen: gleichmässige Bremsung nach oben
      const v1 = c.flare === 'early' ? -0.45 : -1.25, vd = -Math.sqrt(v1 * v1 + (P.v0 * P.v0 - v1 * v1) * clamp(s.h / P.hF, 0, 1)), an = (P.v0 * P.v0 - v1 * v1) / (2 * P.hF), e = vd - s.vy; P.fi = clamp((P.fi || 0) + e * 0.01, -2, 2);
      const alN = clamp(an / G, 0, 0.35) * trim(s.kt, 0, 0, s.m).cl / AC.CLa; u.th = Math.min((c.flare === 'early' ? 8 : 6.6) * DEG, Math.atan2(s.vy, s.vx) + (trim(s.kt, 0, s.sp, s.m).al * DEG) + alN * smooth(s.t, P.fl, P.fl + 0.8) * smooth(s.h, -2.6, 4) + e * 0.035 + P.fi * 0.04); u.qm = c.flare === 'late' ? 4 : 3.2;
      if (s.h < (c.flare === 'early' ? 60 : 32) * FT) { u.lev = 'idle'; ev(s, 'idle', { ft }); }
      if (c.ga === 'tdz' && s.x > RWY.tdz - 70) { P.ga = s.t; P.gth = s.th; P.min = s.h; P.h0 = s.h; ev(s, 'ga', { ft }); u.lev = 'toga'; return u; } }
    if (on) { u.lev = 'idle'; if (!P.tp) P.tp = s.td[0].pitch * DEG; const a = s.t - s.td[0].t; u.th = lerp(P.tp, -0.2 * DEG, smooth(a, 0.5, 3.4)); u.qm = 2.5; if (a > 3.3) ev(s, 'ndn'); u.brk = smooth(a, 0.9, 2.2) * (c.brk === undefined ? 1 : c.brk); u.rev = c.rev !== 0 && s.gs > 60; }
    return u;
  }
  const snap = (s, u) => ({ t: s.t, x: s.x, h: s.h, th: s.th, kt: s.kt, gs: s.gs, vs: s.air ? s.vs : 0, n1: s.n1, T: s.T, D: s.D || 0, sp: s.sp, gsp: s.gsp, gear: s.gear, flap: s.flap, rev: s.rev, bk: s.bk, n: s.n, al: (s.al || 0), cmp: s.cmp, el: u ? clamp(((u.th === undefined ? s.th : u.th) - s.th) * 9 + (u.y || 0), -1, 1) : 0, dV: s.dV, air: s.air ? 1 : 0, eng: s.eng, toga: u && u.lev === 'toga' ? 1 : 0, wx: wind(s, s.h) });
  // Ganzer Anflug. c: wie newPlane, dazu flare, ga, brk, rev
  function fly(c) {
    c = Object.assign({ g: 5.5, steep: 1, head: 5, turb: 0, h: 1000 * FT, flare: 'ok', ga: '', surf: 'dry' }, c); const s = newPlane(c), tr = [], dt = 0.01; let n = 0, tE = null;
    while (s.t < 330) { const u = pilot(s, c); if (n++ % 10 === 0) tr.push(snap(s, u)); step(s, u, dt); if (!isFinite(s.h + s.x + s.th)) break; if (s.P.ga && (s.h > 1500 * FT || s.t > s.P.ga + 45)) break; if (!s.air && s.vx < 0.8 && tE === null) { tE = s.t; ev(s, 'stop'); } if (tE !== null && s.t > tE + 2) break; }
    tr.push(snap(s)); return finish(s, tr, c);
  }
  function finish(s, tr, c) { const e = k => s.ev.find(q => q.k === k); return { c, tr, ev: s.ev, td: s.td, T: tr[tr.length - 1].t, stopX: s.x, e, ga: !!(s.P && s.P.ga), loss: s.P && s.P.ga ? (s.P.h0 - s.P.min) / FT : 0, thMax: Math.max(...tr.map(q => q.th)) / DEG }; }
  function at(tr, t) { let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]); while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; } const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = lerp(p[k], q[k], u); return o; }
  /* ---------- Note für den eigenen Flug ---------- */
  function rate(s) {
    const d = s.td[0], f = (n, v, ok, warn) => ({ n, v, c: ok ? 'ok' : warn ? 'warn' : 'bad' }); if (!d) return [];
    return [f('Touchdown point', Math.round(d.x / 5) * 5 + ' m', d.x > 60 && d.x <= RWY.tdz, d.x > 15 && d.x < 450), f('Sink rate', Math.round(d.fpm / 10) * 10 + ' ft/min', d.fpm <= 360, d.fpm <= 600), f('Speed', Math.round(d.kt) + ' kt', d.kt < AC.vref + 3 && d.kt > AC.vref - 14, d.kt < AC.vref + 10 && d.kt > AC.vref - 20), f('Pitch', d.pitch.toFixed(1) + '°', d.pitch > 1 && d.pitch < 7, d.pitch >= 0 && d.pitch < AC.tail - 0.4), f('Stop', s.x < 5 ? '–' : Math.round(s.x / 10) * 10 + ' m', s.x < RWY.lda - 150, s.x < RWY.lda)];
  }
  return { G, KT, FT, DEG, NM, FPM, RWY, SCREEN, STEEP, TOWERS, AC, SURF, clamp, lerp, smooth, aim, pathH, distFor, sink, rule, papi, elev, gap, maxLd, trim, n1, newPlane, step, pilot, fly, snap, finish, at, rate };
})();
if (typeof module !== 'undefined') module.exports = SA;
