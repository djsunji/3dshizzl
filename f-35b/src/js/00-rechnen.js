/* F-35B, Teil 00: Rechenkern ohne Bild. Ein F135 mit Nachbrenner für den gewöhnlichen Flug und das Hubsystem für Schweben, Kurzstart und Senkrechtlandung:
   Hubgebläse (Lift Fan) hinter dem Cockpit, schwenkbare Düse hinten, zwei Roll Posts in den Flügeln. Dazu Umbau zwischen beiden Betriebsarten, Bordnetz, Kraftstoff, Fahrwerk und die geführten Abläufe. Geprüft von pruefen.js.
   Veröffentlicht: Länge 15,60 m, Spannweite 10,70 m, Flügelfläche 42,7 m², Schub 120 kN ohne und 182 kN mit Nachbrenner, 180,8 kN (40 650 lbf) im Schweben, Hubgebläse 89 kN, Düse 80 kN, Roll Posts zusammen 17 kN,
   Schwebemasse höchstens 17,6 t, Düse 95° in 2,5 s. Hebelarme aus Rissen gemessen. Die Polare, die Trägheiten, die Regler und die Zeiten des Umbaus sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const G0 = 9.81, KT = 0.5144, FT = 0.3048;
const AC = { S: 42.7, b: 10.7, m0: 20000, mil: 120, ab: 182, fuel: 5942, gMax: 7, empty: 14900 };                            // kg und kN; empty: Leermasse 14,7 t und Pilot
const TANKS = [1250, 1500, 1200, 996, 996];                                                                            // kg: vorn, Mitte (Entnahme), hinten, Flügel links und rechts (Aufteilung angenommen, Summe 5942)
/* Hubsystem: Schübe in kN auf Meereshöhe bei 15 °C, Abstände vom Schwerpunkt in m (vorn positiv) */
const LIFT = { max: 180.8, fan: 89, noz: 80, post: 17.3, xf: 3.65, xn: -3.89, xp: -1.10, zp: 2.62, vane: 41.75, nzMax: 95, swiv: 38, margin: 1.045 };
const INERT = { pit: 1.7e5, rol: 3.2e4, yaw: 2.0e5 };                                                                   // kg m², geschätzt
function newEng() { return { n1: 0, n2: 0, egt: 15, ff: 0, noz: 80, thr: 0, ab: 0, run: false, crank: false, light: 0, fail: false }; }
function newState() {
  return { e: newEng(), thr: 0, ipp: 0, ippOn: false, bat: true, gen: [true, true], volts: 28, off: '', fuel: TANKS.slice(), fuelX: 2, live: false, wpn: 0, dump: false,
    fly: false, jet: false, tas: 0, alt: 0, aTo: null, alpha: 0, gz: 1, gCmd: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, roll: 0, buf: 0, lim: false,
    stX: 0, stY: 0, ped: 0, flap: 'HALF', lef: 0, tef: 0, fla: [0, 0], stab: [0, 0], rud: [0, 0], sbk: 0, sbkTo: 0,
    stv: 0, dr: 0, nf: 0, lock: false, clT: 60, nz: 0, vb: 0, ny: 0, lf: 0, tn: 0, rp: [0, 0], pw: 0, tmax: 0, need: 0, sink: false, oat: 15, elev: 0, cg: 0, lid: true, loss: 0,
    px: 0, pz: 0, yaw: 0, vx: 0, vy: 0, vz: 0, wp: 0, wr: 0, wy: 0, c: { vx: 0, vy: 0, vz: 0, yr: 0, th: null, hold: null }, on: true, L: 0, A: 0, roll0: 0, dist: 0, rate: 1, gh: 0, td: 0,
    gear: 1, gearTo: 1, bay: 0, bayTo: 0, prb: 0, prbTo: 0, can: 0, canTo: 0, sw: { nav: false, strobe: false, form: false, land: false }, seq: null, note: null, noteN: 0, t: 0, warn: {}, man: '', rad: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }

/* ---------- Atmosphäre ---------- */
const isaT = h => Math.max(216.65, 288.15 - 0.0065 * h);
const isaRho = h => h < 11000 ? 1.225 * Math.pow(1 - 2.25577e-5 * h, 4.2559) : 0.3639 * Math.exp(-(h - 11000) / 6341.6);
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const machOf = (tas, h) => tas / sound(h);
function casOf(tas, h) { const M = machOf(tas, h), p = isaRho(h) * 287.05 * isaT(h), qc = p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); }
function tasOfCas(cas, h) { let a = 10, b = 700; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (casOf(m, h) < cas) a = m; else b = m; } return (a + b) / 2; }
/* Dichte am Platz: Höhe in ft und Aussentemperatur in °C */
const rhoAt = (ft, oat) => { const h = ft * FT, p = isaRho(h) * 287.05 * isaT(h); return p / (287.05 * (oat + 273.15)); };

/* ---------- Schweben: Verteilung des Schubs aus dem Momentengleichgewicht, grösster Schub, grösste Masse ---------- */
/* Anteile von Gebläse, Düse und Roll Posts am Hub, damit die Nase ruhig bleibt; cg = Verschiebung des Schwerpunkts nach vorn in m */
function shares(cg) { const p = LIFT.post / (LIFT.fan + LIFT.noz + LIFT.post), xf = LIFT.xf - cg, xn = LIFT.xn - cg, xp = LIFT.xp - cg, f = (-(1 - p) * xn - p * xp) / (xf - xn); return { f: f, n: 1 - p - f, p: p }; }
/* Grösster Hub in kN. Vereinfacht: Schub wächst mit der Luftdichte */
function liftMax(ft, oat, cg) { const s = rhoAt(ft, oat) / 1.225, q = shares(cg || 0); return s * Math.min(LIFT.max, LIFT.fan / q.f, LIFT.noz / q.n); }
const hoverMass = (ft, oat, cg) => liftMax(ft, oat, cg) * 1000 / G0 / LIFT.margin;                                      // kg, mit 4,5 % Reserve zum Steuern
/* Schubverlust in Bodennähe: Sog unter dem Rumpf und warme Luft im Einlauf. lid = Klappen fangen die Fontäne auf */
const groundLoss = (alt, lid) => (lid ? 0.02 : 0.075) * Math.exp(-Math.max(0, alt) / 2.2);

/* ---------- Auftrieb und Widerstand ---------- */
function clOf(a, flap, vor) {
  const f = flap === 'FULL' ? 0.42 : flap === 'HALF' ? 0.24 : 0, base = 0.052 * a * (1 - 0.72 * sstep(13, 48, a)), vort = vor === false ? 0 : 1.05 * Math.pow(Math.sin(clamp(a, 0, 90) * D2R), 1.4) * (1 - 0.75 * sstep(36, 66, a));
  return base + vort + f * (1 - 0.8 * sstep(16, 36, a));
}
const clSigned = (a, flap) => a >= 0 ? clOf(a, flap) : clOf(0, flap) + 0.052 * a;
function alphaOf(cl, flap) { let a = -8, b = 34; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (clSigned(m, flap) < cl) a = m; else b = m; } return (a + b) / 2; }
const CLMAX = {}; ['AUTO', 'HALF', 'FULL'].forEach(f => { let m = 0; for (let a = 0; a < 45; a += 0.5) m = Math.max(m, clOf(a, f)); CLMAX[f] = m; });
const cd0Of = M => 0.0175 + 0.031 * sstep(0.88, 1.12, M) - 0.002 * sstep(1.2, 1.6, M) + 0.02 * sstep(1.58, 1.8, M);
function cdParts(E, cl, M) {
  const i = (0.15 + 0.15 * sstep(0.95, 1.5, M)) * cl * cl + 0.05 * Math.pow(Math.max(0, cl - 1), 2);
  return { zero: cd0Of(M) - cd0Of(0), par: cd0Of(0), ind: i, add: 0.022 * E.gear + 0.05 * E.sbk + (E.flap === 'FULL' ? 0.05 : E.flap === 'HALF' ? 0.02 : 0) + 0.008 * (E.bay || 0) + 0.07 * (E.dr || 0) };
}
const milThr = (h, M) => AC.mil * Math.pow(isaRho(h) / 1.225, 0.78) * (1 - 0.12 * Math.min(M, 0.6) + 0.06 * sstep(0.6, 1.4, M));
const abThr = (h, M) => AC.ab * Math.pow(isaRho(h) / 1.225, 0.78) * (1 + 0.28 * sstep(0.3, 1.6, M));

/* ---------- Klappenplan (Lehrwerte). Im Schwebebetrieb stehen die Flaperons tief ---------- */
function flapPlan(E, M, cas) {
  if (E.dr > 0.5) return { lef: 12, tef: 26 };
  if (E.flap === 'AUTO') { const k = 1 - sstep(0.8, 1.05, M); return { lef: E.fly ? clamp(1.25 * (E.alpha - 2), -3, 30) * k : 0, tef: E.fly ? 12 * sstep(3, 10, E.alpha) * (1 - sstep(20, 34, E.alpha)) * k : 0 }; }
  const slow = 1 - sstep(230, 280, cas); return { lef: E.fly ? clamp(10 + (E.alpha - 4), 0, 30) * slow : 8, tef: (E.flap === 'FULL' ? 30 : 15) * slow };
}

/* ---------- Triebwerk: Schubhebel 0 bis 100 (MIL), bis 150 (voller Nachbrenner) ---------- */
function stepEng(E, dt) {
  const e = E.e, th = e.fail ? 0 : E.thr, to = k => 1 - Math.exp(-dt * k);
  if (!e.run) {
    const cr = e.crank && E.ipp > 0.9 ? 28 : 0; e.n2 += (cr - e.n2) * to(cr ? 0.28 : 0.16); e.n1 += (cr * 0.35 - e.n1) * to(0.2);
    if (e.crank && e.n2 > 12 && th > 0) { e.light += dt; if (e.light > 0.8) e.run = true; }
    e.egt += (15 - e.egt) * to(0.05); e.ff = 0; e.ab = 0; e.noz += (80 - e.noz) * to(0.8); if (e.n2 < 0.05) e.n2 = 0; if (e.n1 < 0.05) e.n1 = 0;
  } else if (th <= 0) { e.run = false; e.light = 0; }
  else {
    const lift = E.nf > 30, mil = lift ? 0.55 + 0.45 * E.pw : Math.min(th, 100) / 100, n2T = 66 + 33 * Math.pow(mil, 0.75), n1T = 32 + 67 * Math.pow(mil, 0.9), k = e.n2 < 61 ? 0.2 : 1.1;
    e.n2 += (n2T - e.n2) * to(k); e.n1 += (n1T - e.n1) * to(k); if (e.n2 > 60) e.crank = false;
    const abT = th > 100 && e.n2 > 92 && E.stv === 0 && E.dr < 0.01 ? (th - 100) / 50 : 0; e.ab += clamp(abT - e.ab, -dt * 1.6, dt * 0.8);                                      // kein Nachbrenner im Schwebebetrieb
    const egtT = e.n2 < 61 ? 640 : 380 + 460 * Math.pow(mil, 1.4) + 20 * e.ab; e.egt += (egtT - e.egt) * to(0.7);
    const nT = e.ab > 0.01 ? 45 + 50 * e.ab : lift ? 42 : mil < 0.08 ? 78 : lerp(60, 12, sstep(0.08, 0.95, mil)); e.noz += (nT - e.noz) * to(2.2);
    const f = Math.pow(clamp((e.n2 - 62) / 37, 0, 1), 1.5), M = machOf(E.tas, E.alt), d = Math.pow(isaRho(E.alt) / 1.225, 0.78); e.thr = lift ? E.tn + E.rp[0] + E.rp[1] : lerp(4 + (milThr(E.alt, M) - 4) * f, abThr(E.alt, M), e.ab);
    e.ff = lerp(500 + 10500 * f * d, 34000 * d, e.ab);
  }
  if (!e.run) e.thr = 0;
}

/* ---------- Umbau: Klappen auf, Kupplung bringt das Gebläse auf Drehzahl, Verriegelung, Düse schwenkt; zurück in umgekehrter Folge ---------- */
function stepConv(E, dt) {
  const run = E.e.run && E.e.n2 > 60, mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  if (E.stv) {
    E.dr = mv(E.dr, 1, 1 / 3.5);
    if (E.dr > 0.98 && run && !E.lock) { E.nf += (105 - E.nf) * (1 - Math.exp(-dt * 0.42)); E.clT = Math.min(E.clT + 95 * dt, 520); if (E.nf > 99) { E.nf = 100; E.lock = true; } }
    if (!run) { E.nf = mv(E.nf, 0, 12); E.lock = false; }
  } else { E.lock = false; if (E.nz < 40 || !run) E.nf = mv(E.nf, 0, 22); if (E.nf < 8 && E.nz < 3) E.dr = mv(E.dr, 0, 1 / 3.5); }
  if (E.lock || !E.stv || E.nf < 2) E.clT += (60 - E.clT) * (1 - Math.exp(-dt * 0.25));
  if (!E.jet) { E.nz = mv(E.nz, E.stv && E.dr > 0.6 ? (E.fly ? 15 : 78) : 0, LIFT.swiv); E.vb = mv(E.vb, E.stv && E.dr > 0.9 ? 30 : 0, 40); E.ny = 0; if (!E.e.run) E.pw = 0; else if (E.nf > 30) E.pw = 0.12; else E.pw = 0; const k = E.nf / 100 * E.pw; E.lf = LIFT.fan * k; E.tn = LIFT.noz * k; E.rp = [LIFT.post / 2 * k, LIFT.post / 2 * k]; }
}
const ready = E => E.lock && E.dr > 0.98;

/* ---------- Schwebebetrieb, Kurzstart, Übergang: Bewegung in der Ebene des Kurses und seitlich ---------- */
function stepJet(E, dt) {
  const m = AC.m0, W = m * G0, rho = rhoAt(E.elev + E.alt / FT, E.oat), V = Math.max(0, E.vx), q = 0.5 * rho * V * V, c = E.c, th = E.pit * D2R, gam = V > 3 ? Math.atan2(E.vy, V) : 0;
  const Tm = liftMax(E.elev, E.oat, E.cg) * 1000 * (ready(E) ? 1 : 0), loss = groundLoss(E.alt, E.lid) * (1 - sstep(8, 30, V)), sh = shares(E.cg), mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  E.tmax = Tm * (1 - loss) / 1000; E.loss = loss;
  const aoa = V > 6 ? clamp((th - gam) / D2R, -6, 24) : 0, cl = clSigned(aoa, 'HALF'), L = q * AC.S * cl, cd = cdParts(E, cl, 0.2), D = q * AC.S * (cd.par + cd.zero + cd.ind + cd.add);
  let U = 0, A = 0, thC = c.th;
  if (E.man === 'sto' && !E.sr) {                                                                                       // Anlauf: voller Schub, Düse und Gebläse nach hinten
    const nz = 15 * D2R, vb = LIFT.vane * D2R; E.pw = mv(E.pw, 1, 0.7); const T = Tm * E.pw; U = T * (sh.n * Math.sin(nz) + sh.f * Math.cos(vb) + sh.p); A = T * (sh.n * Math.cos(nz) + sh.f * Math.sin(vb));
    E.vr = stoVr(m, rho, Tm); thC = 0; if (V >= E.vr) { E.sr = true; say(E, 'so3'); } E.nz = mv(E.nz, 15, LIFT.swiv); E.vb = mv(E.vb, LIFT.vane, 60); E.need = 1; E.sink = false;
  } else {
    /* Regler: gewünschte Beschleunigungen aus den gewünschten Geschwindigkeiten */
    if (c.stop != null) { const d = c.stop - E.px; c.vx = d > 6 ? Math.min(Math.max(V, 6), Math.sqrt(2 * 1.05 * (d - 4))) : clamp(d * 0.3, -3, 3); }
    if (c.slide != null) { c.vz = clamp((c.slide - E.pz) * 0.35, -5, 5); }
    if (c.hold != null) { const h = c.hold - E.alt; c.vy = h > 0 ? Math.min(5, h * 0.55) : -Math.min(4, -h * 0.45, Math.sqrt(-h)); }
    const ax = clamp((c.vx - E.vx) * 0.9, -3.4, 6), ay = clamp((c.vy - E.vy) * 1.4, -2.5, 2.5);
    if (thC == null) thC = E.man === 'sto' ? (V > 85 ? 7 : 11) : V > 12 ? lerp(4, 9, sstep(12, 45, V)) * (ax > 0.4 ? 0.8 : 1) - 2 * sstep(70, 100, V) : ax < -0.5 && !E.on ? 4 : 1.8;
    const Fy = Math.max(0, m * (G0 + ay) - L * Math.cos(gam)), Fx = m * ax + D * Math.cos(gam) + L * Math.sin(gam); U = Math.max(0, Fy * Math.cos(th) - Fx * Math.sin(th)) / (1 - loss); A = Fx * Math.cos(th) + Fy * Math.sin(th);
    E.need = U / Math.max(1, Tm); E.sink = U > Tm * 1.002 && Tm > 0; const full = Math.max(1, Tm); U = Math.min(U, E.man === 'sto' ? full * stoUp(sh) : full);
    const aMax = E.man === 'sto' ? full * (STO.a + 0.45 * (1 - U / full / stoUp(sh))) : Math.min(Math.sqrt(Math.max(0, full * full - U * U)), full * 0.86), aMin = -U * (sh.f * Math.tan(10 * D2R) + sh.n * Math.tan((LIFT.nzMax - 90) * D2R)); A = clamp(A, aMin, aMax);
    const po = Math.hypot(U, A) / full; E.pw = mv(E.pw, E.on && c.vy <= 0 && c.hold == null ? 0.3 : po, 1.1); if (E.on && c.vy <= 0 && c.hold == null) { U = 0.25 * full; A = 0; } else { const k = Math.min(1, E.pw / Math.max(0.01, po)); U *= k; A *= k; }
    /* Vortrieb: zuerst mit dem Gebläse bis zu seinem Anschlag, der Rest mit der Düse */
    const Uf = U * sh.f, Un = U * sh.n, both = A / Math.max(1, Uf + Un), vb = clamp(Math.atan(both) / D2R, -10, LIFT.vane), Af = Uf * Math.tan(vb * D2R), nz = clamp(90 - Math.atan2(A - Af, Math.max(1, Un)) / D2R, 0, LIFT.nzMax);
    E.vb = mv(E.vb, vb, 60); E.nz = mv(E.nz, nz, LIFT.swiv);
  }
  /* Drehbewegungen: Nicken mit Gebläse gegen Düse, Rollen mit den Roll Posts, Gieren mit der seitlich geschwenkten Düse; schnell helfen die Ruder */
  const dP = clamp((thC * D2R - th) * 3.2 - E.wp * 2.8, -0.35, 0.35), bC = E.on ? 0 : clamp(E.cb != null ? E.cb : (c.vz - E.vz) * 6, -18, 18) * D2R, b = E.bank * D2R, dR = clamp((bC - b) * 7 - E.wr * 4.2, -1.1, 1.1), dY = clamp((c.yr * D2R - E.wy) * 2.2, -0.35, 0.35);
  const air = sstep(20, 70, V), lev = LIFT.xf - LIFT.xn; E.wp += dP * dt; E.wr += dR * dt; E.wy += dY * dt;
  if (E.on && E.man !== 'sto') { E.wr = 0; E.wy = 0; if (E.alt <= 0) E.bank *= Math.exp(-dt * 3); }
  E.pit += E.wp / D2R * dt; E.bank += E.wr / D2R * dt; E.yaw = E.yaw + E.wy / D2R * dt; if (E.on) { if (E.pit < 0) { E.pit = 0; E.wp = Math.max(0, E.wp); } if (E.man !== 'sto' && thC < 3 && c.vy <= 0) { E.pit += (0 - E.pit) * (1 - Math.exp(-dt * 3)); E.wp = 0; } }
  const T = Math.hypot(U, A) / 1000, mF = INERT.pit * dP * (1 - air) / lev / 1000, mR = INERT.rol * dR * (1 - air) / (2 * LIFT.zp) / 1000, p0 = U * sh.p / 1000, lim = LIFT.post / 2 + 1;
  E.lf = clamp(Math.hypot(U * sh.f, U * sh.f * Math.tan(E.vb * D2R)) / 1000 + mF, 0, LIFT.fan * 1.08); const nzr = E.nz * D2R; E.tn = clamp(Math.max(U * sh.n / Math.max(0.2, Math.sin(Math.max(0.2, nzr))), E.nz < 80 ? (A - U * sh.f * Math.tan(E.vb * D2R)) / Math.max(0.2, Math.cos(nzr)) : 0) / 1000 - mF, 0, 100);
  E.rp = [clamp(p0 / 2 + mR, 0, lim), clamp(p0 / 2 - mR, 0, lim)]; E.ny = mv(E.ny, clamp(INERT.yaw * dY * (1 - air) / (-LIFT.xn * Math.max(20, E.tn) * 1000) / D2R, -12, 12), 30); E.T = T; E.U = U / 1000; E.A = A / 1000;
  /* Kräfte in der Ebene des Kurses */
  const Uw = U * (1 - loss), Fx = A * Math.cos(th) - Uw * Math.sin(th) - D * Math.cos(gam) - L * Math.sin(gam), Fy = A * Math.sin(th) + Uw * Math.cos(th) * Math.cos(b) + L * Math.cos(gam) - D * Math.sin(gam);
  let N = 0; if (E.on) { N = Math.max(0, W - Fy); if (Fy > W * 1.001) { E.on = false; E.lo = { v: V, x: E.dist }; } }
  E.vx += (Fx - Math.sign(E.vx) * N * (E.brake ? 0.32 : 0.02) * (Math.abs(E.vx) > 0.05 ? 1 : 0)) / m * dt; if (E.on && Math.abs(E.vx) < 0.1 && E.man !== 'sto') E.vx = 0;
  E.vy = E.on ? 0 : E.vy + (Fy - W) / m * dt; E.vz += (Uw * Math.sin(b) / m - E.vz * 0.02) * dt; if (E.on) E.vz = 0;
  const cy = Math.cos(E.yaw * D2R), sy = Math.sin(E.yaw * D2R); E.px += (E.vx * cy - E.vz * sy) * dt; E.pz += (E.vx * sy + E.vz * cy) * dt; E.dist += Math.abs(E.vx) * dt; E.alt += E.vy * dt;
  if (E.alt <= 0 && !E.on) { E.alt = 0; E.on = true; E.td = -E.vy; E.vy = 0; c.hold = null; c.vy = 0; c.th = 0; c.vz = 0; if (E.vx > 2) E.brake = true; }
  E.alt = Math.max(0, E.alt); E.fly = !E.on; E.tas = Math.max(0, E.vx); E.L = L; E.Dr = D; E.alpha = aoa; E.gz = E.on ? 1 : clamp(Fy / W, 0, 3); E.gam = gam; E.rad = E.om = 0; E.buf = 0; E.lim = false; E.D = { sum: D }; E.Th = A; E.roll = E.wr / D2R;
  E.thr = clamp(E.pw * 100, 5, 100);
}
/* Abhebegeschwindigkeit beim Kurzstart: Flügel und geschwenkter Schub tragen zusammen das Gewicht */
const STO = { nz: 62, vb: 26, a: 0.4 }, stoUp = s => s.n * Math.sin(STO.nz * D2R) + s.f * Math.cos(STO.vb * D2R) + s.p;
function stoVr(m, rho, Tm) { const need = 1.05 * m * G0 - Tm * stoUp(shares(0)); return Math.max(32, need > 0 ? Math.sqrt(2 * need / (rho * AC.S * clOf(10, 'HALF'))) : 0); }

/* ---------- gewöhnlicher Flug: Punktmasse. gCmd ist das verlangte Lastvielfache, der Rechner begrenzt es ---------- */
function stepAir(E, dt, M) {
  const rho = isaRho(E.alt), q = 0.5 * rho * E.tas * E.tas, W = AC.m0 * G0, nAero = q * AC.S * CLMAX[E.flap] / W; let cl;
  if (E.man === 'alpha') { E.alpha += clamp(Math.min(E.aCmd, 50) - E.alpha, -14 * dt, 14 * dt); cl = clSigned(E.alpha, E.flap); E.gz = (q * AC.S * cl + E.e.thr * 1000 * Math.sin(E.alpha * D2R)) / W; E.lim = false; }
  else { const want = E.gCmd, lim = Math.min(want, AC.gMax); E.lim = want > AC.gMax + 0.01 || lim > nAero; E.gz += clamp(Math.min(lim, nAero) - E.gz, -4 * dt, 3 * dt); cl = E.gz * W / (q * AC.S); E.alpha += (alphaOf(cl, E.flap) - E.alpha) * (1 - Math.exp(-dt * 6)); }
  const c = cdParts(E, cl, M), D = q * AC.S * (c.zero + c.par + c.ind + c.add), Th = E.e.thr * 1000, gb = E.bank * D2R; E.D = { zero: q * AC.S * c.zero, par: q * AC.S * (c.par + c.add), ind: q * AC.S * c.ind, sum: D }; E.Th = Th; E.L = q * AC.S * cl;
  E.gam += ((E.man === 'approach' ? -3 * D2R : 0) - E.gam) * (1 - Math.exp(-dt)); if (!E.holdV) E.tas = clamp(E.tas + (Th * Math.cos(E.alpha * D2R) - D) / AC.m0 * dt * (E.man === 'accel' ? 6 : 1), 50, 700);
  const nh = E.gz * Math.sin(gb); E.rad = Math.abs(nh) > 0.05 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0;
  const rT = clamp((E.bankTo - E.bank) * 2.6, -150, 150); E.roll += (rT - E.roll) * (1 - Math.exp(-dt * 7)); E.bank += E.roll * dt; if (E.man === 'roll' && E.bank >= E.bankTo - 0.5 && E.bankTo >= 360) { E.bank -= 360; E.bankTo -= 360; E.roll = 0; }
  E.pit = E.alpha + E.gam / D2R * Math.cos(gb); E.buf = 0.5 * sstep(19, 32, E.alpha) * (1 - 0.35 * sstep(40, 50, E.alpha)); E.px += E.tas * dt; E.vx = E.tas;
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt); dt *= E.rate;
  E.ipp = clamp(E.ipp + (E.ippOn ? dt / 6 : -dt / 5), 0, 1); stepEng(E, dt); stepConv(E, dt);
  const e = E.e, run = e.n2 > 55, mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  /* Bordnetz 270 V Gleichstrom: zwei Kanäle am Starter-Generator, sonst das IPP, sonst die Batterie (sie hält 270 V nur kurz, hier 240 V) */
  const g = [0, 1].map(i => run && E.gen[i]), any = g[0] || g[1]; E.volts += ((any || E.ipp > 0.95 ? 270 : E.bat ? 240 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  /* Kraftstoff: Flügel, vorderer und hinterer Tank fördern in den mittleren Entnahmetank */
  let f = (e.ff * E.fuelX / 3600 + (E.dump ? 110 : 0)) * dt; const take = (k, n) => { const x = Math.min(E.fuel[k], n); E.fuel[k] -= x; return x; };
  if (f > 0) { const w = Math.min(f, E.fuel[3] + E.fuel[4]); f -= take(3, w / 2); f -= take(4, w / 2); if (f > 1e-9) { const h = f / 2; f -= take(0, h); f -= take(2, h); } if (f > 1e-9) f -= take(0, f); if (f > 1e-9) f -= take(2, f); if (f > 1e-9) f -= take(1, f); if (f > 1e-6 && e.run && e.ff) { e.fail = true; e.run = false; } }
  if (E.live) { AC.m0 = AC.empty + E.wpn + E.fuel.reduce((a, b) => a + b, 0); }
  if (E.jet) stepJet(E, dt); else if (E.fly) stepAir(E, dt, machOf(E.tas, E.alt)); else { E.alpha = 0; E.gz = 1; E.bank = E.roll = E.gam = E.pit = E.buf = 0; E.lim = false; E.D = null; E.tas = 0; E.alt = 0; E.rad = E.om = 0; E.L = 0; E.Th = e.thr * 1000; E.vx = E.vy = E.vz = 0; }
  const M = machOf(E.tas, E.alt), cas = E.tas < 1 ? 0 : casOf(E.tas, E.alt) / KT, P = flapPlan(E, M, cas), sp = E.volts > 200 ? 1 : 0, air = E.fly && !E.jet;
  E.lef = mv(E.lef, P.lef, 18 * sp); E.tef = mv(E.tef, P.tef, 20 * sp); E.sbk = mv(E.sbk, E.sbkTo, 0.7 * sp);
  const rol = E.jet ? clamp(E.wr * 1.2, -1, 1) : E.fly ? clamp(E.roll / 150, -1, 1) + E.stX : E.stX, hi = 1 - 0.7 * sstep(0.85, 1.2, M), fast = 1 - 0.6 * sstep(280, 600, cas), st0 = air ? clamp(-0.6 - 0.28 * E.alpha - 0.5 * (E.gz - 1) + (E.flap === 'AUTO' ? 0 : 1), -18, 4) : E.jet ? clamp(-E.wp * 40 - 4, -25, 15) : 0;
  const pit = air ? st0 - 5 * E.stY : E.jet ? st0 : -E.stY * (E.stY > 0 ? 22 : 14), dif = 7 * rol * fast, B = E.sbk, off = E.off ? 1.6 : 1;                       // Vorzeichen: Hinterkante nach oben negativ
  [0, 1].forEach(i => { const s = i ? 1 : -1, dead = i === 0 && E.off === 'fla'; E.fla[i] = mv(E.fla[i], dead ? 0 : clamp(E.tef - s * 20 * rol * hi * fast * off + 14 * B, -25, 38), (dead ? 12 : 80) * sp); E.stab[i] = mv(E.stab[i], clamp(pit - s * dif * off + 3 * B, -30, 25), 60 * sp);
    E.rud[i] = mv(E.rud[i], clamp(s * 28 * B + 30 * E.ped + (air ? 8 * rol : 0) + (E.jet ? clamp(E.c.yr, -15, 15) : 0), -30, 30), 90 * sp); });
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 6, 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  E.bay = mv(E.bay, E.bayTo, 0.7 * sp); E.prb = mv(E.prb, E.prbTo, 0.35 * sp); E.can = mv(E.can, E.fly ? 0 : E.canTo, 0.16); E.cas = cas; E.M = M;
  const tot = E.fuel.reduce((a, b) => a + b, 0); E.warn = { eng: e.fail, gen: g.map((v, i) => !v && (E.fly || run)), fuel: tot < 900, gearV: E.fly && E.gear > 0.02 && cas > 262, stv: E.dr > 0.02 && cas > 252, heavy: E.jet && E.sink };
}

/* ---------- Zustände ---------- */
function coldState(E) { const n = newState(), t = E.noteN; ['cb', 'sr', 'vr', 'lo', 'brake', 'ship'].forEach(k => { delete E[k]; }); Object.assign(E, n); E.noteN = t + 1; return E; }
const runUp = E => { Object.assign(E.e, { run: true, n1: 80, n2: 90, egt: 600, noz: 30 }); E.volts = 270; E.sw.nav = true; if (!E.thr) E.thr = 30; };
function idleState(E) { coldState(E); E.thr = 5; Object.assign(E.e, { run: true, n1: 36, n2: 69, egt: 390, noz: 78, thr: 4, ff: 750 }); E.volts = 270; E.sw.nav = true; for (let i = 0; i < 240; i++) stepSim(E, 1 / 60); return E; }
/* o: kt (angezeigt) oder mach, ft, flap, gear, g, bank, thr, man */
function flyState(E, o) {
  coldState(E); E.fly = true; E.alt = (o.ft == null ? 10000 : o.ft) * FT; E.tas = o.mach ? o.mach * sound(E.alt) : tasOfCas((o.kt || 350) * KT, E.alt); E.flap = o.flap || 'AUTO'; E.gear = E.gearTo = o.gear ? 1 : 0; E.thr = o.thr || 75; runUp(E); E.e.ab = E.thr > 100 ? (E.thr - 100) / 50 : 0; E.sw.strobe = true;
  E.man = o.man || 'level'; E.holdV = true; E.gCmd = o.g || 1; E.bank = E.bankTo = o.bank || 0; E.aCmd = o.alpha == null ? 5 : o.alpha; for (let i = 0; i < 360; i++) stepSim(E, 1 / 60); E.px = 0; return E;
}
/* Schwebebetrieb. o: alt in m, vx in m/s, on (am Boden, Triebwerk läuft, umgebaut), stop (Weg bis zum Halt), oat, elev, x, z */
function jetState(E, o) {
  coldState(E); E.oat = o.oat == null ? 15 : o.oat; E.elev = o.elev || 0; E.jet = true; E.stv = 1; E.dr = 1; E.nf = 100; E.lock = true; runUp(E); E.sw.strobe = !o.on; E.man = o.man || 'hover'; E.on = !!o.on; E.alt = o.on ? 0 : o.alt; E.fly = !o.on; E.vx = o.vx || 0; E.px = o.x || 0; E.pz = o.z || 0; E.pit = o.on ? 0 : o.vx ? 7 : 1.8; E.nz = o.on ? 78 : 88; E.gear = E.gearTo = o.gear === 0 ? 0 : 1; E.ship = !!o.ship;
  if (!o.on) { E.c.hold = o.alt; E.c.vx = E.vx; E.pw = 0.8; const x = E.px; for (let i = 0; i < 180; i++) stepSim(E, 1 / 60); E.px = x; E.vx = o.vx || 0; E.alt = o.alt; } else for (let i = 0; i < 120; i++) stepSim(E, 1 / 60);
  E.dist = 0; if (o.stop != null) E.c.stop = o.stop; return E;
}
/* aus dem gewöhnlichen Flug in den Schwebebetrieb und zurück, ohne Sprung */
function toJet(E, man) { E.jet = true; E.man = man || 'hover'; E.vx = E.tas; E.vy = 0; E.vz = 0; E.on = false; E.wp = E.wr = E.wy = 0; E.pw = 0.4; E.c = { vx: E.tas, vy: 0, vz: 0, yr: 0, th: null, hold: E.alt }; }
function toAir(E) { E.jet = false; E.fly = true; E.man = 'level'; E.holdV = true; E.bankTo = 0; E.gCmd = 1; E.stv = 0; E.flap = 'HALF'; E.thr = 80; E.yaw = 0; E.bank = 0; E.roll = 0; }

/* ---------- Abläufe: [Zeit in s, Meldung, Wirkung, Ende]. Statt der Zeit kann eine Funktion stehen: weiter, sobald sie zutrifft ---------- */
const free = E => { E.c.stop = E.c.slide = null; E.c.vx = E.c.vz = E.c.yr = 0; };          // Position nicht mehr halten, nur noch Geschwindigkeiten
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.ippOn = true; E.sw.nav = true; }], [7, 'st2', E => { E.e.crank = true; }], [10, 'st3', E => { E.thr = 5; }], [E => E.e.n2 > 62, 'st4', E => {}], [27, 'st5', E => { E.ippOn = false; }, 1]],
  stop: [[0, 'sd1', E => { E.thr = 5; }], [3, 'sd2', E => { E.thr = 0; }], [20, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [1.6, 'fc2', E => { E.stY = -1; }], [3.2, 'fc3', E => { E.stY = 0; E.stX = -1; }], [4.8, 'fc4', E => { E.stX = 1; }], [6.4, 'fc5', E => { E.stX = 0; E.ped = -1; }], [7.8, 'fc6', E => { E.ped = 1; }], [9.4, 'fc7', E => { E.ped = 0; }, 1]],
  ab: [[0, 'ab1', E => { E.thr = 60; }], [3.5, 'ab2', E => { E.thr = 100; }], [8, 'ab3', E => { E.thr = 112; }], [11.5, 'ab4', E => { E.thr = 150; }], [18, 'ab5', E => { E.thr = 60; }, 1]],
  turn: [[0, 'tu1', E => { E.bankTo = 60; E.gCmd = 2; }], [5, 'tu2', E => { E.bankTo = 75.5; E.gCmd = 4; }], [10, 'tu3', E => { E.bankTo = 81.8; E.gCmd = 7; E.thr = 150; }], [16, 'tu4', E => { E.bankTo = 0; E.gCmd = 1; E.thr = 80; }, 1]],
  accel: [[0, 'ac1', E => { E.holdV = true; }], [2.5, 'ac2', E => { E.holdV = false; E.man = 'accel'; E.thr = 150; }], [42, 'ac3', E => { E.holdV = true; E.man = 'level'; }, 1]],
  bays: [[0, 'ba1', E => { E.bayTo = 1; }], [5, 'ba2', E => {}], [9, 'ba3', E => { E.bayTo = 0; }, 1]],
  conv: [[0, 'cv1', E => { E.stv = 1; }], [E => E.dr > 0.98, 'cv2', E => {}], [E => E.nf > 85, 'cv3', E => {}], [E => E.lock, 'cv4', E => { if (E.fly && !E.jet) toJet(E); E.c.vx = E.vx; }, 1]],
  back: [[0, 'cb1', E => { if (E.jet) toAir(E); E.stv = 0; }], [E => E.nf < 40, 'cb2', E => {}], [E => E.dr < 0.02, 'cb3', E => {}, 1]],
  vto: [[0, 'vt1', E => { E.c.stop = E.px; E.c.slide = E.pz; E.c.th = 1.8; E.c.vy = 1.2; }], [E => !E.on, 'vt2', E => { E.c.hold = 15; }], [E => E.alt > 14, 'vt3', E => {}, 1]],
  vl: [[0, 'vl1', E => { E.c.hold = null; E.c.vy = -2.6; E.lid = true; }], [E => E.alt < 8, 'vl2', E => { E.c.vy = -1.5; E.c.th = 3.2; }], [E => E.on, 'vl3', E => {}], [E => E.pw < 0.35, 'vl4', E => {}, 1]],
  sto: [[0, 'so1', E => { E.man = 'sto'; E.sr = false; E.dist = 0; E.lo = null; E.brake = false; E.c = { vx: 0, vy: 0, vz: 0, yr: 0, th: null, hold: null }; }], [1.5, 'so2', E => {}], [E => E.sr, '', E => { E.c.vy = 2.5; E.c.vx = 125; }], [E => !E.on, 'so4', E => { E.c.vy = 4; }], [E => E.vx > 65, 'so5', E => { E.gearTo = 0; E.c.vy = 6; }], [E => E.vx > 98, 'so6', E => { toAir(E); E.alt = Math.max(E.alt, 1); E.aTo = null; }], [E => E.dr < 0.02, 'so7', E => {}, 1]],
  decel: [[0, 'de1', E => { E.rate = 2; }], [E => E.vx < 62, 'de2', E => {}], [E => E.vx < 36, 'de3', E => {}], [E => E.vx < 12, 'de4', E => { E.rate = 1; }], [E => Math.abs(E.vx) < 0.4, 'de5', E => {}, 1]],
  ship: [[0, 'sh1', E => { E.rate = 1.6; }], [E => Math.abs(E.vx) < 0.4, 'sh2', E => { E.rate = 1; E.c.slide = 0; }], [E => Math.abs(E.pz) < 0.35 && Math.abs(E.vz) < 0.4, 'sh3', E => { E.c.hold = null; E.c.vy = -2.4; }], [E => E.alt < 6, 'sh4', E => { E.c.vy = -1.5; }], [E => E.on, 'sh5', E => { E.c.slide = null; }, 1]],
  rvl: [[0, 'rv1', E => { E.c.hold = null; E.c.vy = -E.vx * Math.tan(6 * D2R); E.c.vx = E.vx; }], [E => E.alt < 6, 'rv2', E => { E.c.vy = -1.4; }], [E => E.on, 'rv3', E => { E.c.vx = 0; E.brake = true; }], [E => E.vx < 0.3, 'rv4', E => {}, 1]],
  spin: [[0, 'pt1', E => { free(E); E.c.yr = 24; }], [E => E.yaw > 345, 'pt2', E => { E.c.yr = 0; }], [E => Math.abs(E.wy) < 0.01, 'pt3', E => { E.yaw = mod(E.yaw + 180, 360) - 180; }, 1]],
  slide: [[0, 'tr1', E => { free(E); E.c.vx = 5; }], [5, 'tr2', E => { E.c.vx = -4; }], [12, 'tr3', E => { E.c.vx = 0; E.c.vz = 4; }], [18, 'tr4', E => { E.c.vz = -4; }], [25, 'tr5', E => { E.c.vz = 0; }, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.rate = 1; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && (typeof L[s.i][0] === 'function' ? L[s.i][0](E) : s.t >= L[s.i][0])) { const q = L[s.i++]; q[2](E); E.seq = s; if (q[1]) say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
