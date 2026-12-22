/* Concorde, Teil 00: Rechenkern ohne Bild. Atmosphäre, Fahrten, Steigprofil bis Mach 2, Auftrieb mit Wirbeln, Widerstand, Einlauf mit Rampen und Klappe, vier Olympus 593 mit Nachbrenner,
   Schubdüse und Schubumkehr, 13 Tanks mit Trimmung, Hautwärme, Kabinendruck, Hydraulik, Knicknase, Start, Landung und die geführten Abläufe. Geprüft von pruefen.js.
   Veröffentlichte Werte: Länge 61,66 m, Spannweite 25,6 m, Fläche 358,25 m², Tankinhalte, Schub 139 und 169 kN, Schubanteile bei Mach 2, Schwerpunkt 53,5 bis 59 %. Kurven dazwischen sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
/* Tabelle [x, y] mit geraden Stücken */
const tab = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
const G0 = 9.81, KT = 0.5144, FT = 0.3048;
const AC = { S: 358.25, dry: 91000, mil: 139.4, ab: 169.2, fuel: 94470, mac: 27.66, lemac: 20.05, len: 61.66, vr: 195, v1: 165, v2: 220 };          // kg, kN, m, kt; dry: leer mit Besatzung, 100 Passagieren und Gepäck
/* 13 Tanks: Name, Inhalt in kg, Abstand des Schwerpunkts von der Bugspitze in m */
const TK = [['1', 4198, 29.7], ['2', 4570, 40.2], ['3', 4570, 40.2], ['4', 4198, 29.7], ['5', 7200, 33.8], ['6', 11587, 41.0], ['7', 7405, 33.8], ['8', 12838, 31.6], ['5A', 2225, 39.4], ['7A', 2225, 39.4], ['9', 11096, 23.4], ['10', 11943, 27.1], ['11', 10415, 50.2]];
const TANKS = TK.map(t => t[1]), ARMS = TK.map(t => t[2]), TRIMT = 10;                                                     // ab Nummer 10 der Liste: Trimmtanks 9, 10 und 11
AC.dryArm = ((AC.dry + AC.fuel) * (AC.lemac + 0.54 * AC.mac) - TANKS.reduce((s, m, i) => s + m * ARMS[i], 0)) / AC.dry;    // so gewählt, dass volle Tanks den Schwerpunkt auf 54 % legen
const newEng = () => ({ n1: 0, n2: 0, egt: 15, ff: 0, noz: 100, thr: 0, ab: 0, run: false, crank: false, light: 0, fail: false, ramp: 0, door: 1, buck: 21, rev: 0 });
function newState() {
  return { e: [0, 1, 2, 3].map(newEng), thr: [0, 0, 0, 0], rht: false, revOn: false, air: false, gen: [true, true, true, true], volts: 0, bat: true, ram: 0, hyd: [0, 0, 0], hydOn: [true, true, true], fuel: TANKS.slice(), fuelX: 15,
    fly: false, roll: false, dep: false, v: 0, M: 0, mTo: null, mRate: 0.03, prof: false, tas: 0, alt: 0, aTo: null, aRate: 60, alpha: 0, gz: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, rr: 0, yaw: 0, buf: 0, man: 'level', aCmd: 8,
    stX: 0, stY: 0, ped: 0, elv: [0, 0, 0, 0, 0, 0], rud: 0, trim: 0, cg: 0.54, cgTo: null, ac: 0.545, tat: 15, skin: 15, growth: 0, nose: 0, noseTo: 0, vis: 0,
    gear: 1, gearTo: 1, brake: false, sw: { nav: false, land: false, bcn: false }, dist: 0, dep0: 1, door: 0, doorTo: 0, cabP: 101325,
    seq: null, note: null, noteN: 0, t: 0, warn: {}, rad: 0, om: 0, D: null, Th: 0, L: 0, cl: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }

/* ---------- Atmosphäre (ISA bis 32 km) und Fahrten ---------- */
const isaT = h => h < 11000 ? 288.15 - 0.0065 * h : h < 20000 ? 216.65 : 216.65 + 0.001 * (h - 20000);
const isaP = h => h < 11000 ? 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : h < 20000 ? 22632 * Math.exp(-(h - 11000) / 6341.6) : 5474.9 * Math.pow(216.65 / (216.65 + 0.001 * (h - 20000)), 34.163);
const isaRho = h => isaP(h) / (287.05 * isaT(h));
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const altOfP = p => { let a = 0, b = 32000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (isaP(m) > p) a = m; else b = m; } return (a + b) / 2; };
/* angezeigte Fahrt (CAS) aus Machzahl und Höhe; im Überschall mit dem Stoss vor dem Staurohr */
const qcOf = M => M <= 1 ? Math.pow(1 + 0.2 * M * M, 3.5) - 1 : 166.9215 * Math.pow(M, 7) / Math.pow(7 * M * M - 1, 2.5) - 1;
function casOf(M, h) { const q = qcOf(M) * isaP(h) / 101325; let a = 0, b = 3; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (qcOf(m) < q) a = m; else b = m; } return (a + b) / 2 * 340.294; }
const tatOf = (M, h) => isaT(h) * (1 + 0.2 * M * M) - 273.15;                                // Staupunkttemperatur in °C
/* Steigprofil: Mach 0,95 in 28 000 ft, Nachbrenner bis Mach 1,7 in 43 000 ft, Mach 2 ab 51 000 ft */
const profAlt = M => tab([[0.6, 24000], [0.95, 28000], [1.0, 28800], [1.15, 32500], [1.4, 37500], [1.7, 43000], [2.0, 51300], [2.1, 54000]], M) * FT;

/* ---------- Verdichtungsstoss an einem Keil (θ, β, M) ---------- */
const thetaOf = (M, b) => { const s = Math.sin(b); return Math.atan(2 / Math.tan(b) * (M * M * s * s - 1) / (M * M * (1.4 + Math.cos(2 * b)) + 2)); };
function wedge(M, th) {                                                                      // schwacher Stoss: Winkel, Mach dahinter, Verhältnis der Gesamtdrücke; null, wenn der Stoss ablöst
  if (M <= 1.01) return null; let a = Math.asin(1 / M), b = a, best = 0; for (let x = a; x < PI / 2; x += 0.005) { const t = thetaOf(M, x); if (t > best) { best = t; b = x; } } if (th > best) return null;
  for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (thetaOf(M, m) < th) a = m; else b = m; } const be = (a + b) / 2, n = M * Math.sin(be); return { b: be, M: normal(n).M / Math.sin(be - th), pr: normal(n).pr };
}
function normal(M) { if (M <= 1) return { M: M, pr: 1 }; const m2 = M * M; return { M: Math.sqrt((1 + 0.2 * m2) / (1.4 * m2 - 0.2)), pr: Math.pow(1.2 * m2 / (1 + 0.2 * m2), 3.5) * Math.pow(1.2 / (1.4 * m2 - 0.2), 2.5) }; }
/* Einlauf: fester Keil 10°, danach die bewegliche Rampe mit bis zu 9° mehr */
const RAMP = { fix: 10, max: 9, from: 1.3, to: 2.0 };
const rampAt = M => sstep(0, 1, clamp((M - RAMP.from) / (RAMP.to - RAMP.from), 0, 1));
function recov(M, ramp) { let m = M, p = 1; const w1 = wedge(m, RAMP.fix * D2R); if (!w1) return { p: normal(M).pr, s: [] }; m = w1.M; p *= w1.pr; const s = [w1]; if (ramp > 0.05) for (let i = 0; i < 3; i++) { const w = wedge(m, RAMP.max * ramp / 3 * D2R); if (!w) break; m = w.M; p *= w.pr; s.push(w); } return { p: p * normal(m).pr, s: s, M: m }; }
const SHARE = { inlet: [[0, 0], [0.95, 14], [1.4, 38], [2, 63]], engine: [[0, 94], [0.95, 76], [1.4, 42], [2, 8]], nozzle: [[0, 6], [0.95, 10], [1.4, 20], [2, 29]] };

/* ---------- Auftrieb und Widerstand. vort = false: gedachter Flügel ohne Wirbel ---------- */
const kpOf = M => tab([[0, 2.3], [0.8, 2.45], [1.0, 2.7], [1.3, 2.5], [2, 2.0], [2.2, 1.85]], M), kvOf = M => tab([[0, 3.3], [0.9, 3.0], [1.4, 1.2], [2, 0.5]], M);
function clOf(a, M, vort) { const q = Math.abs(a) * D2R, s = Math.sin(q), c = Math.cos(q); return Math.sign(a) * (kpOf(M) * s * c * c + (vort === false ? 0 : kvOf(M) * c * s * s)); }
function alphaOf(cl, M) { let a = -8, b = 30; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (clOf(m, M) < cl) a = m; else b = m; } return (a + b) / 2; }
const cd0Of = M => 0.0085 + tab([[0.88, 0], [0.96, 0.0025], [1.06, 0.0078], [1.15, 0.0082], [1.4, 0.0058], [1.7, 0.0030], [2, 0.0015], [2.2, 0.0014]], M);
const kOf = M => tab([[0, 0.235], [0.95, 0.235], [1.1, 0.29], [1.7, 0.40], [2, 0.43], [2.2, 0.46]], M);
const cdi = (cl, M) => kOf(M) * cl * cl + 0.15 * Math.pow(Math.max(0, Math.abs(cl) - 0.3), 2);
/* Druckpunkt in Teilen der Bezugstiefe: wandert im Überschall nach hinten */
const acOf = M => 0.545 + 0.047 * sstep(0.85, 1.6, M);
const trimOf = (M, cg, cl) => 0.5 - (acOf(M) - cg) * 130 * clamp(cl / 0.15, 0.5, 1.3);          // Grad, minus = Hinterkante oben
/* erlaubter Bereich des Schwerpunkts; Eckwerte bei Start, Mach 1,5 und Mach 2 nach Pilotenberichten */
const CGF = M => tab([[0, 0.515], [0.8, 0.52], [1.2, 0.54], [1.6, 0.562], [2, 0.575]], M), CGA = M => tab([[0, 0.542], [0.45, 0.55], [0.85, 0.562], [1.5, 0.592], [2.1, 0.592]], M);
function cdParts(E, cl, M) { return { zero: cd0Of(M) - cd0Of(0), par: cd0Of(0), ind: cdi(cl, M), trim: 0.00005 * Math.pow(E.trim - 0.5, 2), add: 0.018 * E.gear + 0.0004 * E.nose }; }
const FM = [[0, 1], [0.3, 0.95], [0.9, 1.05], [1.1, 1.15], [1.4, 1.5], [1.7, 1.86], [2, 2.3], [2.1, 2.25]];
const milThr = (h, M) => AC.mil * Math.pow(isaP(h) / 101325, 0.78) * tab(FM, M);
const abGain = M => tab([[0, AC.ab / AC.mil], [1, 1.27], [1.7, 1.34], [2.1, 1.36]], M);
const sfcOf = M => tab([[0, 84], [0.95, 105], [2, 122]], M);                                  // kg Kraftstoff je kN und Stunde, ohne Nachbrenner

/* ---------- Kraftstoff: Masse und Schwerpunkt ---------- */
const fuelOf = E => E.fuel.reduce((a, b) => a + b, 0), massOf = E => AC.dry + fuelOf(E);
function cgOf(E) { let s = AC.dry * AC.dryArm; E.fuel.forEach((f, i) => { s += f * ARMS[i]; }); return (s / massOf(E) - AC.lemac) / AC.mac; }
/* nach hinten: aus 9 und 10 in 11, dann in 5 und 7. Nach vorn: aus 11 in 9 und 10. Gibt die Richtung zurück */
function transfer(E, to, kg) { const d = to - cgOf(E); if (Math.abs(d) < 0.0005) return 0; const from = d > 0 ? [10, 11] : [12, 6, 4, 5, 7, 2, 1], dst = d > 0 ? [12, 6, 4, 9, 8, 5, 7] : [10, 11]; let moved = false; for (let k = 0; k < 4 && kg > 1e-6; k++) { const a = from.find(i => E.fuel[i] > 1), b = dst.find(i => E.fuel[i] < TANKS[i] - 1e-3); if (a == null || b == null) break; const q = Math.min(kg, E.fuel[a], TANKS[b] - E.fuel[b]); E.fuel[a] -= q; E.fuel[b] += q; kg -= q; moved = true; } if (!moved) return 0; return Math.sign(d); }
/* Verbrauch: 5 und 7 speisen zuerst die Sammeltanks 1 bis 4, dann 5A und 7A, danach 6 und 8. Die Trimmtanks bleiben bis zum Schluss */
const BURN = [[4, 6], [8, 9], [5, 7], [0, 1, 2, 3], [10, 11, 12]];
function burn(E, q) { for (const g of BURN) { const m = g.reduce((s, i) => s + E.fuel[i], 0), k = m > 0 ? Math.min(1, q / m) : 0; g.forEach(i => { E.fuel[i] *= 1 - k; }); q -= m * k; if (q <= 1e-9) return; } }
function setFuel(E, frac, cg) { E.fuel = TANKS.slice(); if (frac < 0.45) { E.fuel[12] = 2000; E.fuel[10] = 3000; E.fuel[11] = 0; } burn(E, Math.max(0, fuelOf(E) - AC.fuel * frac)); if (cg != null) for (let i = 0; i < 4000 && transfer(E, cg, 15); i++); E.cg = cgOf(E); }
/* Hautwärme in °C: k = Anteil des Staupunkts */
const skinOf = (E, k) => { const T0 = isaT(E.alt) - 273.15; return T0 + (E.skin - T0) * k; };
const HOT = { nose: 1.0, edge: 0.94, mid: 0.86 };

/* ---------- Triebwerk: Schubhebel 0 bis 100, Nachbrenner als Schalter ---------- */
function stepEng(E, i, dt) {
  const e = E.e[i], th = e.fail ? 0 : E.thr[i], to = k => 1 - Math.exp(-dt * k), hot = E.M > 1.3;
  if (!e.run) {
    const cr = e.crank && E.air ? 27 : E.fly ? 12 + 14 * E.M : 0; e.n2 += (cr - e.n2) * to(cr ? 0.35 : 0.22); e.n1 += (cr * 0.45 - e.n1) * to(0.25);
    if (e.crank && e.n2 > 12 && th > 0 || (E.fly && e.restart && th > 0)) { e.light += dt; if (e.light > 1) { e.run = true; e.restart = false; } }
    e.egt += (15 - e.egt) * to(0.05); e.ff = 0; e.ab = 0; e.thr = 0; e.noz += (100 - e.noz) * to(0.8); if (e.n2 < 0.05) e.n2 = e.n1 = 0;
  } else if (th <= 0) { e.run = false; e.light = 0; }
  else {
    const m = clamp((th - 5) / 95, 0, 1), n2 = lerp(65, 100, Math.pow(m, 0.6)), n1 = lerp(36, 100, Math.pow(m, 0.8)); e.n2 += clamp((n2 - e.n2) * to(0.9), -9 * dt, (e.n2 < 55 ? 5 : 12) * dt); e.n1 += clamp((n1 * Math.min(1, e.n2 / 64) - e.n1) * to(1.1), -14 * dt, 14 * dt); if (e.n2 > 58) e.crank = false;
    const abT = E.rht && th > 78 && e.n2 > 93 && !E.revOn ? 1 : 0; e.ab += clamp(abT - e.ab, -dt * 1.8, dt * 0.8);
    const x = clamp((e.n1 - 36) / 64, 0, 1); e.egt += ((e.n2 < 60 ? 560 : 390 + 360 * Math.pow(x, 1.5)) - e.egt) * to(0.8); e.noz += (lerp(lerp(62, 30, x), 92, e.ab) - e.noz) * to(2.4);
    const dry = milThr(E.alt, E.M), p = isaP(E.alt) / 101325, idle = 6 * p; const net = idle + (dry - idle) * Math.pow(x, 1.7); e.thr = net * lerp(1, abGain(E.M), e.ab) * (1 - 1.42 * e.rev); const abs = Math.abs(net);
    e.ff = 1150 * Math.pow(p, 0.7) + abs * sfcOf(E.M) + e.ab * net * (abGain(E.M) - 1) * 420;
  }
  /* Einlauf: Rampen und Bodenklappe; Klappe 1 = nach innen offen (Zusatzluft am Boden), -1 = nach aussen offen (Überlauf) */
  const lost = E.fly && hot && !e.run, thrott = E.fly && hot ? clamp((78 - e.n1) / 60, 0, 0.7) : 0, rT = lost ? 1 : rampAt(E.M), dT = lost ? -1 : thrott > 0.05 ? -thrott : E.M < 0.93 ? (e.run ? 1 - E.M / 0.93 : 0.25) : 0;
  e.ramp += clamp(rT - e.ramp, -dt * 0.5, dt * 0.7); e.door += clamp(dT - e.door, -dt * 1.6, dt * 1.6);
  /* Schubdüse (buckets): 21° beim Start, ab Mach 0,55 öffnend, ab Mach 1,1 ganz offen; 73° = Schubumkehr */
  const bT = E.revOn && e.run && (i === 1 || i === 2 || !E.fly) ? 73 : lerp(21, 0, sstep(0.55, 1.1, E.M)); e.buck += clamp(bT - e.buck, -dt * 45, dt * 45); e.rev = sstep(30, 70, e.buck);
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  for (let i = 0; i < 4; i++) stepEng(E, i, dt);
  const run = E.e.map(e => e.n2 > 55), mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  /* Hydraulik: Grün von 1 und 2, Blau von 3 und 4, Gelb (Reserve) von 2 und 4 */
  [[0, 1], [2, 3], [1, 3]].forEach((q, i) => { const p = E.hydOn[i] && q.some(k => E.e[k].n2 > 25) ? 4000 : 0; E.hyd[i] += (p - E.hyd[i]) * (1 - Math.exp(-dt * 1.6)); });
  const g = E.gen.map((v, i) => v && run[i]), any = g.some(Boolean); E.ram = mv(E.ram, !any && E.hyd[0] > 1500 && E.fly ? 1 : 0, 0.8); E.volts += ((any ? 28 : E.ram > 0.5 ? 27 : E.bat ? 24 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  const q0 = E.e.reduce((s, e) => s + e.ff, 0) / 3600 * dt * E.fuelX; if (q0 > 0) burn(E, q0); if (fuelOf(E) < 5) E.e.forEach(e => { e.fail = true; e.run = false; });
  E.xfer = E.cgTo != null ? transfer(E, E.cgTo, 1000 * dt) : 0; if (!E.xfer) E.cgTo = null; E.cg = cgOf(E); const m = massOf(E), W = m * G0; E.Th = E.e.reduce((s, e) => s + e.thr, 0) * 1000;
  if (E.fly) {
    if (E.mTo != null) { E.M = mv(E.M, E.mTo, E.mRate); if (E.prof) E.alt = profAlt(E.M); } const h0 = E.alt; if (!E.prof && E.aTo != null) E.alt = mv(E.alt, E.aTo, E.aRate);
    E.tas = E.M * sound(E.alt); const qd = 0.7 * isaP(E.alt) * E.M * E.M; let cl;
    if (E.man === 'alpha') { E.alpha = mv(E.alpha, E.aCmd, 4); cl = clOf(E.alpha, E.M); E.gz = qd * AC.S * cl / W; } else { const n = 1 / Math.cos(clamp(E.bank, -60, 60) * D2R); E.gz += (n - E.gz) * (1 - Math.exp(-dt * 3)); cl = E.gz * W / (qd * AC.S); E.alpha += (alphaOf(cl, E.M) - E.alpha) * (1 - Math.exp(-dt * 5)); }
    E.ac = acOf(E.M); E.trim += (clamp(trimOf(E.M, E.cg, cl), -14, 6) - E.trim) * (1 - Math.exp(-dt * 3));
    const c = cdParts(E, cl, E.M), k = qd * AC.S; E.D = { zero: k * c.zero, par: k * (c.par + c.add), ind: k * c.ind, trim: k * c.trim, sum: k * (c.zero + c.par + c.ind + c.trim + c.add) }; E.L = k * cl; E.cl = cl;
    const gb = E.bank * D2R, nh = Math.tan(gb); E.rad = Math.abs(nh) > 0.02 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0;
    const rT = clamp((E.bankTo - E.bank) * 1.4, -14, 14); E.rr += (rT - E.rr) * (1 - Math.exp(-dt * 3)); E.bank += E.rr * dt;
    const vz = (E.alt - h0) / dt, gT = E.man === 'approach' ? -3 : E.prof && E.mTo != null && Math.abs(E.mTo - E.M) > 0.02 ? 1.5 * Math.sign(E.mTo - E.M) : vz ? Math.asin(clamp(vz / E.tas, -0.3, 0.3)) / D2R : 0; E.gam += (gT - E.gam) * (1 - Math.exp(-dt)); E.pit = E.alpha + E.gam;
    let dy = 0; E.e.forEach((e, i) => { if (!e.run) dy += [-1, -0.75, 0.75, 1][i]; }); E.yawT = dy; E.yaw += (dy * 1.1 - E.yaw) * (1 - Math.exp(-dt * 1.8)); E.buf = E.man === 'alpha' || E.man === 'approach' ? sstep(10, 17, E.alpha) * 0.5 : 0;
  } else {
    if (E.roll) {
      const q = 0.5 * 1.225 * E.v * E.v * AC.S, cl = clOf(E.alpha, 0.2), L = q * cl, D = q * (cd0Of(0) + cdi(cl, 0) * 0.8 + 0.02), N = Math.max(0, W - L), B = (E.brake ? 0.24 : 0.015) * N;
      E.v = Math.max(0, E.v + (E.Th - D - B) / m * dt); E.dist += E.v * dt; E.brakeF = B; E.L = L; E.revF = E.revOn ? -Math.min(0, E.Th) : 0;
      if (E.toff && E.v > AC.vr * KT) E.aCmd = 13; if (E.toff && L > W) { E.roll = false; E.fly = true; E.dep = true; E.toff = false; E.liftD = E.dist; E.alt = 0; E.M = E.v / 340.3; E.man = 'level'; E.prof = false; E.aTo = 460; E.aRate = 13; E.mTo = 0.38; E.mRate = 0.012; }
    } else E.v = 0;
    if (!E.fly) { E.alpha += ((E.roll && E.v > 45 ? E.aCmd : 0) - E.alpha) * (1 - Math.exp(-dt * 0.8)); E.tas = E.v; E.M = E.v / 340.3; E.alt = 0; E.gz = 1; E.bank = E.rr = E.gam = E.buf = 0; E.yaw = 0; E.pit = E.alpha; E.rad = E.om = 0; E.D = null; if (!E.roll) E.L = 0; E.trim = 0; E.ac = acOf(0); }
  }
  /* Haut folgt der Staupunkttemperatur mit Verzögerung (gerafft); der Rumpf dehnt sich. Kabine: höchstens 10,7 psi über dem Aussendruck */
  E.tat = tatOf(E.M, E.alt); E.skin += (E.tat - E.skin) * (1 - Math.exp(-dt * 0.5)); const mid = E.fly ? skinOf(E, HOT.mid) : 15; E.growth = Math.max(0, 23.6e-6 * AC.len * (mid - 15)); E.cas = casOf(E.M, E.alt) / KT; E.cabP = Math.min(101325 - 300 * sstep(0, 8000, E.alt) * 20, isaP(E.alt) + 73770);
  /* sechs Elevons von links aussen nach rechts aussen (minus = Hinterkante oben) und Seitenruder: Grün oder Blau genügt, Gelb springt ein */
  const ok = Math.max(E.hyd[0], E.hyd[1], E.hyd[2]) > 1500 ? 1 : 0, rol = E.fly ? clamp(E.rr / 16, -1, 1) + E.stX : E.stX, pit = E.fly ? E.trim - 4 * E.stY : E.roll && E.v > 45 ? (E.aCmd > 5 ? -10 * (1 - E.alpha / 16) : -2) : -E.stY * (E.stY > 0 ? 17 : 14);
  [-1, -1, -1, 1, 1, 1].forEach((s, i) => { E.elv[i] = mv(E.elv[i], clamp(pit - s * (i === 2 || i === 3 ? 5 : 9) * rol, -19, 19), 32 * ok); }); E.rud = mv(E.rud, clamp(25 * E.ped - (E.fly ? 1.7 * E.yaw : 0), -30, 30), 34 * ok);
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 9 * (E.hyd[0] > 1500 || E.hyd[2] > 1500 || E.gearTo ? 1 : 0), 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  /* Nase und Visier: das Visier senkt sich zuerst, dann die Nase; zurück in umgekehrter Folge */
  if (E.hyd[0] > 1500 || E.hyd[2] > 1500 || !E.fly) { if (E.noseTo > 0 || E.nose > 0.05) E.vis = mv(E.vis, 1, 0.35); if (E.vis > 0.98 || E.noseTo < E.nose) E.nose = mv(E.nose, Math.max(0, E.noseTo), 2.6); if (E.noseTo <= 0 && E.nose < 0.05) E.vis = mv(E.vis, E.noseTo < 0 ? 1 : 0, 0.35); }
  E.door = mv(E.door, E.fly || E.roll ? 0 : E.doorTo, 0.4);
  E.warn = { eng: E.e.map(e => e.fail), hyd: E.hyd.map((p, i) => p < 2000 && (E.fly || run.some(Boolean))), gen: g.map((v, i) => !v && (E.fly || run[i])), fuel: fuelOf(E) < 6500, tmo: E.tat > 127.5, cg: E.fly && (E.cg > CGA(E.M) + 0.002 || E.cg < CGF(E.M) - 0.002), nose: E.fly && E.nose > 0.5 && E.cas > 330 };
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; ['xfer', 'yawT', 'brakeF', 'revF', 'toff', 'liftD'].forEach(k => { delete E[k]; }); Object.assign(E, n); E.noteN = t + 1; setFuel(E, 0.95); return E; }
const all4 = (E, v) => { E.thr = [v, v, v, v]; };
const runEng = (E, th, ab) => E.e.forEach(e => { const m = clamp((th - 5) / 95, 0, 1); Object.assign(e, { run: true, n2: lerp(65, 100, Math.pow(m, 0.6)), n1: lerp(36, 100, Math.pow(m, 0.8)), egt: 390 + 360 * m, noz: ab ? 92 : 45, ab: ab ? 1 : 0, ramp: rampAt(E.M), door: E.M < 0.93 ? 1 - E.M / 0.93 : 0, buck: lerp(21, 0, sstep(0.55, 1.1, E.M)) }); });
function idleState(E) { coldState(E); all4(E, 5); runEng(E, 5); E.hyd = [4000, 4000, 4000]; E.volts = 28; E.sw.nav = E.sw.bcn = true; for (let i = 0; i < 200; i++) stepSim(E, 1 / 60); return E; }
/* Hebelstellung, bei der Schub und Widerstand gleich gross sind */
function thrFor(E) { const need = E.D.sum / 4000, dry = milThr(E.alt, E.M), idle = 6 * isaP(E.alt) / 101325, x = Math.pow(clamp((need - idle) / (dry - idle), 0, 1), 1 / 1.7); return clamp(5 + 95 * Math.pow(x, 1 / 0.8), 5, 100); }
/* o: M, ft oder prof, gear, nose, bank, thr (ohne: im Gleichgewicht), rht, man, alpha, fuel (Anteil), cg */
function flyState(E, o) {
  coldState(E); E.fly = true; E.M = o.M; E.prof = !!o.prof; E.alt = o.ft ? o.ft * FT : profAlt(o.M); E.rht = !!o.rht; all4(E, o.thr || 80); runEng(E, o.thr || 80, o.rht); E.hyd = [4000, 4000, 4000]; E.volts = 28; E.sw.nav = E.sw.bcn = true; E.man = o.man || 'level'; E.aCmd = o.alpha == null ? 8 : o.alpha; E.alpha = o.man === 'alpha' ? E.aCmd : 5; E.bank = E.bankTo = o.bank || 0; E.gear = E.gearTo = o.gear ? 1 : 0;
  E.nose = E.noseTo = o.nose || 0; E.vis = o.nose ? 1 : 0; E.skin = E.tat = tatOf(E.M, E.alt); setFuel(E, o.fuel || 0.5, o.cg == null ? Math.min(0.59, acOf(o.M) - 0.004) : o.cg); const f = E.fuel.slice(), fx = E.fuelX; E.fuelX = 0;
  for (let i = 0; i < 420; i++) { stepSim(E, 1 / 60); if (!o.thr && i % 60 === 59) all4(E, thrFor(E)); } E.fuel = f; E.fuelX = fx; return E;
}
/* Rollen auf der Piste: Fahrt in kt */
function rollState(E, kt, fuel, a) { idleState(E); setFuel(E, fuel, fuel > 0.5 ? 0.538 : 0.535); E.roll = true; E.v = kt * KT; E.aCmd = a; E.alpha = E.pit = a; E.dist = 0; E.sw.land = true; return E; }
const kt = v => E => E.v > v * KT;
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.air = true; E.sw.nav = E.sw.bcn = true; }], [3, 'st2', E => { E.e[2].crank = true; }], [6, 'st3', E => { E.thr[2] = 5; }], [16, 'st4', E => { E.e[1].crank = true; }], [19, 'st4', E => { E.thr[1] = 5; }], [29, 'st5', E => { E.e[3].crank = true; }], [32, 'st5', E => { E.thr[3] = 5; }], [42, 'st6', E => { E.e[0].crank = true; }], [45, 'st6', E => { E.thr[0] = 5; }], [56, 'st7', E => { E.air = false; }, 1]],
  stop: [[0, 'sd1', E => { all4(E, 5); E.rht = false; }], [3, 'sd2', E => { all4(E, 0); }], [16, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [2, 'fc2', E => { E.stY = -1; }], [4, 'fc3', E => { E.stY = 0; E.stX = -1; }], [6, 'fc4', E => { E.stX = 1; }], [8, 'fc5', E => { E.stX = 0; E.ped = -1; }], [9.8, 'fc6', E => { E.ped = 1; }], [11.6, 'fc7', E => { E.ped = 0; }], [12.8, 'fc7', E => {}, 1]],
  reheat: [[0, 'ab1', E => { E.rht = false; all4(E, 60); }], [3.5, 'ab2', E => { all4(E, 100); }], [9, 'ab3', E => { E.rht = true; }], [16, 'ab4', E => { E.rht = false; }], [20, 'ab5', E => { all4(E, 30); }, 1]],
  accel: [[0, 'ac1', E => { E.prof = true; E.mTo = 0.97; E.mRate = 0.02; all4(E, 100); E.rht = true; E.cgTo = 0.555; }], [4, 'ac2', E => { E.mTo = 1.25; E.mRate = 0.035; E.cgTo = 0.572; }], [13, 'ac3', E => { E.mTo = 1.7; E.mRate = 0.045; E.cgTo = 0.585; }], [24, 'ac4', E => { E.rht = false; E.mTo = 2.0; E.mRate = 0.03; E.cgTo = 0.59; }], [36, 'ac5', E => { E.mTo = null; all4(E, thrFor(E)); }, 1]],
  decel: [[0, 'de1', E => { E.prof = true; all4(E, 22); E.mTo = 1.4; E.mRate = 0.05; E.cgTo = 0.57; }], [13, 'de2', E => { E.mTo = 0.95; E.mRate = 0.04; E.cgTo = 0.545; }], [26, 'de3', E => { E.mTo = null; all4(E, thrFor(E)); }, 1]],
  takeoff: [[0, 'to1', E => { rollState(E, 0, 0.98, 0); E.nose = E.noseTo = 5; E.vis = 1; E.aCmd = 0; E.cgTo = null; all4(E, 100); E.rht = true; E.brake = true; E.fuelX = 1; }], [7, 'to2', E => { E.brake = false; E.toff = true; }], [kt(165), 'to3', E => {}], [kt(195), 'to4', E => {}], [E => E.fly, 'to5', E => {}], [E => E.alt > 45, 'to6', E => { E.gearTo = 0; }], [E => E.alt > 230, 'to7', E => { E.rht = false; all4(E, 86); }], [E => E.alt > 455 && E.gear < 0.01, 'to8', E => { E.noseTo = 5; E.mTo = null; all4(E, thrFor(E)); }, 1]],
  land: [[0, 'la1', E => { rollState(E, 160, 0.13, 11); E.nose = E.noseTo = 12.5; E.fuelX = 1; }], [1.6, 'la2', E => { E.revOn = true; }], [3.5, 'la3', E => { E.aCmd = 0; all4(E, 88); }], [6.5, 'la4', E => { E.brake = true; }], [E => E.v < 75 * KT, 'la5', E => { all4(E, 5); }], [E => E.v < 25 * KT, 'la5', E => { E.revOn = false; }], [E => E.v < 0.1, 'la6', E => { E.noseTo = 5; }, 1]],
  norev: [[0, 'la1', E => { rollState(E, 160, 0.13, 11); E.nose = E.noseTo = 12.5; E.fuelX = 1; }], [3.5, 'ln2', E => { E.aCmd = 0; }], [6.5, 'ln3', E => { E.brake = true; }], [E => E.v < 0.1, 'la6', E => { E.noseTo = 5; }, 1]],
  fail: [[0, 'ef1', E => {}], [3, 'ef2', E => { E.e[0].fail = true; E.e[0].run = false; E.e[0].light = 0; }], [8, 'ef3', E => {}], [14, 'ef4', E => { E.e[0].fail = false; E.e[0].restart = true; }], [21, 'ef5', E => {}, 1]],
  roll: [[0, 'ro1', E => { E.bankTo = 25; }], [5, 'ro2', E => { E.bankTo = -25; }], [12, 'ro3', E => { E.bankTo = 0; }], [16, 'ro3', E => {}, 1]],
  nose: [[0, 'no1', E => { E.noseTo = 0; }], [7, 'no2', E => { E.noseTo = 5; }], [13, 'no3', E => { E.noseTo = 12.5; }], [19, 'no4', E => { E.noseTo = 5; }, 1]],
  gen: [[0, 'ge1', E => { E.gen = [true, true, true, true]; }], [2.5, 'ge2', E => { E.gen[0] = false; }], [7, 'ge3', E => { E.gen = [false, false, false, false]; }], [13, 'ge4', E => { E.gen = [true, true, true, true]; }, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && (typeof L[s.i][0] === 'function' ? L[s.i][0](E) : s.t >= L[s.i][0])) { const q = L[s.i++]; q[2](E); E.seq = s; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
