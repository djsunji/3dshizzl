/* SR-71A, Teil 00: Rechenkern ohne Bild. Atmosphäre bis 26 km, Fahrten, Steigprofil bis Mach 3,2, Auftrieb und Widerstand, Einlauf mit verschiebbarem Kegel und Bypassklappen,
   zwei J58, Kraftstoff mit Trimmung, Hautwärme, Hydraulik, Fahrwerk, Bremsschirm und die geführten Abläufe. Geprüft von pruefen.js.
   Veröffentlichte Werte: Länge 32,74 m, Spannweite 16,94 m, Fläche 167 m², Kraftstoff 36 415 kg, Kegelweg 26 Zoll, Schubanteile bei Mach 2,2 und 3,2. Kurven dazwischen sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
/* Tabelle [x, y] mit geraden Stücken */
const tab = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
const G0 = 9.81, KT = 0.5144, FT = 0.3048;
const AC = { S: 167.2, dry: 29000, ab: 144.6, mil: 100, fuel: 36415, gMax: 2.5, mac: 11.49, lemac: 18.83, dryArm: 22.65 };          // kg, kN, m; dry: leer mit Besatzung und Sensoren
const TANKS = [6000, 5500, 5500, 5900, 5900, 7615], ARMS = [11, 14.2, 17.3, 20.5, 23.7, 27];                                       // kg und Abstand von der Bugspitze; Aufteilung gerundet
function newEng() { return { rpm: 0, egt: 15, ff: 0, noz: 60, thr: 0, ab: 0, run: false, crank: false, light: 0, fail: false, teb: 16, flash: 0, spike: 0, fwd: 1, uns: 0, byp: 0 }; }
function newState() {
  return { e: [newEng(), newEng()], thr: [0, 0], cart: 0, cartOn: false, bat: true, gen: [true, true], volts: 24, hyd: [0, 0, 0, 0], hydOn: [true, true, true, true], fuel: TANKS.slice(), fuelX: 20,
    fly: false, roll: false, v: 0, M: 0, mTo: null, mRate: 0.05, prof: false, tas: 0, alt: 0, aTo: null, alpha: 0, gz: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, rr: 0, yaw: 0, buf: 0, man: 'level', aCmd: 6,
    stX: 0, stY: 0, ped: 0, elv: [0, 0, 0, 0], rud: [0, 0], trim: 0, sas: true, cg: 0.2, cgTo: null, ac: 0.27, tat: 15, skin: 15, growth: 0,
    gear: 1, gearTo: 1, chute: 0, chuteTo: 0, brake: false, can: 0, canTo: 0, sw: { nav: false, land: false }, spikeMan: null, dist: 0, leak: 1,
    seq: null, note: null, noteN: 0, t: 0, warn: {}, rad: 0, om: 0, D: null, Th: 0, L: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }

/* ---------- Atmosphäre (ISA bis 32 km) und Fahrten ---------- */
const isaT = h => h < 11000 ? 288.15 - 0.0065 * h : h < 20000 ? 216.65 : 216.65 + 0.001 * (h - 20000);
const isaP = h => h < 11000 ? 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : h < 20000 ? 22632 * Math.exp(-(h - 11000) / 6341.6) : 5474.9 * Math.pow(216.65 / (216.65 + 0.001 * (h - 20000)), 34.163);
const isaRho = h => isaP(h) / (287.05 * isaT(h));
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const machOf = (tas, h) => tas / sound(h);
const easOf = (tas, h) => tas * Math.sqrt(isaRho(h) / 1.225);
const tasOfEas = (eas, h) => eas / Math.sqrt(isaRho(h) / 1.225);
const tatOf = (M, h) => isaT(h) * (1 + 0.2 * M * M) - 273.15;                               // Staupunkttemperatur in °C
/* Höhe, in der Mach M zusammen mit eas (m/s) vorkommt: dort ist der Druck p0 (eas / (a0 M))² */
function altFor(M, eas) { const p = 101325 * Math.pow(eas / (340.294 * M), 2); let a = 0, b = 32000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (isaP(m) > p) a = m; else b = m; } return (a + b) / 2; }
/* Steigprofil: Mach 0,9 bis 33 000 ft, Sinkflug durch Mach 1, dann 450 kt EAS, ab Mach 2,6 langsam weniger */
const keasAt = M => M < 2.6 ? 450 : 450 - (M - 2.6) * 165;
function profAlt(M) { const lo = altFor(1.25, 450 * KT), hi = 33000 * FT; if (M <= 0.9) return hi; if (M < 1.25) return M < 0.95 ? hi : lerp(hi, lo, sstep(0.95, 1.22, M)); return altFor(M, keasAt(M) * KT); }

/* ---------- Kegel und Stoss: Neigung der Stosswelle an einem Kegel (Taylor-Maccoll, Schrittverfahren) ---------- */
const CONE = 13;                                                                             // halber Öffnungswinkel in Grad
function coneOf(M, beta) {                                                                   // Kegelwinkel, der zu einer Stosswelle mit dem Winkel beta gehört
  const g = 1.4, sb = Math.sin(beta), Mn = M * sb; if (Mn <= 1) return 0;
  const del = Math.atan(2 / Math.tan(beta) * (Mn * Mn - 1) / (M * M * (g + Math.cos(2 * beta)) + 2)), Mn2 = Math.sqrt((1 + 0.2 * Mn * Mn) / (g * Mn * Mn - 0.2)), M2 = Mn2 / Math.sin(beta - del), v = 1 / Math.sqrt(5 / (M2 * M2) + 1);
  let th = beta, vr = v * Math.cos(beta - del), vt = -v * Math.sin(beta - del); const h = -0.0015;
  const f = (t, r, q) => { const a = 0.2 * (1 - r * r - q * q); return (q * q * r - a * (2 * r + q / Math.tan(t))) / (a - q * q); };
  while (th > 0.01) { const k1 = f(th, vr, vt), k2 = f(th + h / 2, vr + vt * h / 2, vt + k1 * h / 2); const nr = vr + (vt + k1 * h / 2) * h, nt = vt + k2 * h; if (nt >= 0) return th; vr = nr; vt = nt; th += h; } return th;
}
const _cs = {};
function coneShock(M) { if (M < 1.12) return null; const k = Math.round(M * 50); if (_cs[k]) return _cs[k]; const m = k / 50; let a = Math.asin(1 / m) + 1e-4, b = 65 * D2R; for (let i = 0; i < 34; i++) { const c = (a + b) / 2; if (coneOf(m, c) < CONE * D2R) a = c; else b = c; } return _cs[k] = (a + b) / 2; }
const SPK = { travel: 0.66, m0: 1.6, m1: 3.2, tip: 2.45, lip: 0.755 };                       // Meter: 26 Zoll Weg, Spitze ganz vorn 2,45 m vor der Lippe (aus dem Kegelstoss bei Mach 3,2 abgeleitet)
const spikeAt = M => clamp((M - SPK.m0) / (SPK.m1 - SPK.m0), 0, 1);                        // 0 = vorn, 1 = ganz hinten
const inletState = (M, u) => u > 0 ? 'unstarted' : M < 1.0 ? 'subsonic' : M < 1.7 ? 'external shock' : 'started';
const SHARE = { inlet: [[0, 0], [1, 2], [2.2, 13], [3.2, 54]], engine: [[0, 100], [1, 92], [2.2, 73], [3.2, 17]], ejector: [[0, 0], [1, 6], [2.2, 14], [3.2, 29]] };

/* ---------- Auftrieb und Widerstand. chine = false: gedachter Rumpf ohne Kanten ---------- */
const claOf = M => M < 0.9 ? 0.040 : M < 1.2 ? lerp(0.040, 0.043, (M - 0.9) / 0.3) : Math.max(0.0215, 0.043 * Math.pow(0.663 / Math.sqrt(M * M - 1), 0.5));
function clOf(a, M, chine) { const s = Math.sign(a), q = Math.abs(a); return s * (claOf(M) * q * (1 - 0.55 * sstep(16, 40, q)) + (chine === false ? 0 : 0.95 * Math.pow(Math.sin(q * D2R), 1.8) * (1 - 0.6 * sstep(1, 2.5, M)))); }
function alphaOf(cl, M) { let a = -8, b = 30; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (clOf(m, M) < cl) a = m; else b = m; } return (a + b) / 2; }
const cd0Of = M => 0.0078 + 0.0125 * sstep(0.88, 1.08, M) - 0.0105 * sstep(1.12, 3.0, M);
/* Druckpunkt (Neutralpunkt) in Teilen der mittleren Flügeltiefe: wandert im Überschall nach hinten */
const acOf = M => 0.27 + 0.09 * sstep(0.88, 1.25, M) - 0.03 * sstep(1.6, 3.2, M);
const trimOf = (M, cg, cl) => -(acOf(M) - cg) * 38 * clamp(cl / 0.14, 0.6, 2.2);              // Grad, minus = Hinterkante oben
function cdParts(E, cl, M) { const a = Math.abs(E.alpha) * D2R; return { zero: cd0Of(M) - cd0Of(0), par: cd0Of(0), ind: 0.75 * Math.abs(cl) * a, trim: 0.00009 * E.trim * E.trim, add: 0.02 * E.gear + 0.12 * E.chute }; }
const milThr = (h, M) => AC.mil * Math.pow(isaP(h) / 101325, 0.78) * (1 + 0.3 * sstep(0.8, 1.6, M));
const abThr = (h, M) => AC.ab * Math.pow(isaP(h) / 101325, 0.78) * tab([[0, 1], [0.9, 1.02], [1.2, 1.25], [2.2, 3.0], [3.2, 6.2], [3.4, 6.2]], M);

/* ---------- Kraftstoff: Masse und Schwerpunkt ---------- */
const fuelOf = E => E.fuel.reduce((a, b) => a + b, 0), massOf = E => AC.dry + fuelOf(E);
function cgOf(E) { let s = AC.dry * AC.dryArm; E.fuel.forEach((f, i) => { s += f * ARMS[i]; }); return (s / massOf(E) - AC.lemac) / AC.mac; }
/* pumpt nach vorn oder hinten, bis der Schwerpunkt stimmt; gibt die Richtung zurück */
function transfer(E, to, kg) { const d = to - cgOf(E); if (Math.abs(d) < 0.0008) return 0; const from = d > 0 ? [0, 1, 2] : [5, 4, 3], dst = d > 0 ? [5, 4, 3] : [0, 1, 2]; let q = kg; const a = from.find(i => E.fuel[i] > 1), b = dst.find(i => E.fuel[i] < TANKS[i] - 1); if (a == null || b == null) return 0; q = Math.min(q, E.fuel[a], TANKS[b] - E.fuel[b]); E.fuel[a] -= q; E.fuel[b] += q; return Math.sign(d); }
function setFuel(E, frac, cg) { for (let i = 0; i < 6; i++) E.fuel[i] = TANKS[i] * frac; if (cg != null) for (let i = 0; i < 4000 && transfer(E, cg, 15); i++); E.cg = cgOf(E); }
/* Hautwärme in °C an drei Stellen: Bug und Kanten, Mitte des Rumpfs, hinterer Teil der Gondel */
const skinOf = (E, k) => { const T0 = isaT(E.alt) - 273.15; return T0 + (E.skin - T0) * k; };
const HOT = { nose: 0.99, mid: 0.68 };
const nacT = E => skinOf(E, 0.85) + 270 * Math.sqrt(Math.max(E.e[0].ab, E.e[1].ab)) * sstep(0.8, 3.2, E.M);

/* ---------- Triebwerk: Schubhebel 0 bis 100 (MIL), bis 150 (voller Nachbrenner) ---------- */
function teb(e) { if (e.teb <= 0) return false; e.teb--; e.flash = 1; return true; }
function stepEng(E, i, dt) {
  const e = E.e[i], th = e.fail ? 0 : E.thr[i], to = k => 1 - Math.exp(-dt * k), hot = E.hot || 0;
  e.flash = Math.max(0, e.flash - dt / 0.9);
  if (!e.run) {
    const cr = e.crank && E.cart > 0.9 ? 3400 : E.fly ? 1800 + 900 * Math.min(2, E.M) : 0; e.rpm += (cr - e.rpm) * to(cr ? 0.34 : 0.2);
    if (e.rpm > 3150 && th > 0 && e.crank || (E.fly && e.restart && th > 0)) { if (!e.light) { if (teb(e)) e.light = 0.01; } e.light += e.light ? dt : 0; if (e.light > 0.7) { e.run = true; e.restart = false; } }
    e.egt += (15 - e.egt) * to(0.05); e.ff = 0; e.ab = 0; e.thr = 0; e.noz += (60 - e.noz) * to(0.8); if (e.rpm < 4) e.rpm = 0;
  } else if (th <= 0) { e.run = false; e.light = 0; }
  else {
    const mil = Math.min(th, 100) / 100, rT = E.fly && E.M > 1.8 ? 7400 : 3975 + 3425 * Math.pow(Math.max(0, mil - 0.05) / 0.95, 0.7); e.rpm += (rT - e.rpm) * to(e.rpm < 3600 ? 0.35 : 0.9); if (e.rpm > 3700) e.crank = false;
    const abT = th > 100 && e.rpm > 6700 ? Math.max(0.06, (th - 100) / 50) : 0; if (abT && !e.abLit) { e.abLit = teb(e); } if (!abT) e.abLit = false; e.ab += clamp((e.abLit ? abT : 0) - e.ab, -dt * 1.6, dt * 0.7);
    const egtT = e.rpm < 3700 ? 560 : 380 + 425 * Math.pow(mil, 1.4) - (e.uns > 0 ? -45 : 0); e.egt += (egtT - e.egt) * to(0.7);
    e.noz += ((e.ab > 0.01 ? 55 + 45 * e.ab : mil < 0.08 ? 75 : lerp(60, 22, mil)) - e.noz) * to(2.2);
    const f = Math.pow(clamp((e.rpm - 3975) / 3425, 0, 1) * (0.25 + 0.75 * mil), 1.2), pk = e.uns > 0 ? 0.35 : 1, p = Math.pow(isaP(E.alt) / 101325, 0.78); e.thr = lerp(4 * p + (milThr(E.alt, E.M) - 4 * p) * f, abThr(E.alt, E.M), e.ab) * pk;
    e.ff = e.ab > 0.01 ? e.thr * lerp(90, 200, Math.sqrt(e.ab)) : 1900 * p + milThr(E.alt, E.M) * 85 * f;
  }
  /* Einlauf: Kegel und vordere Bypassklappen folgen der Machzahl; bei einem Unstart fahren beide Kegel vor und die Klappen auf */
  const both = E.e[0].uns > 0 || E.e[1].uns > 0; let sT = both && E.M > 1.6 ? 0 : spikeAt(E.M), dT = both ? 1 : E.gear > 0.5 ? 1 : E.M < 1.4 ? 0 : E.M < 2.2 ? 0.55 : 0.16;
  if (E.spikeMan != null) sT = E.spikeMan; e.spike += clamp(sT - e.spike, -dt * 0.9, dt * 0.45); e.fwd += clamp(dT - e.fwd, -dt * 0.7, dt * 2.2); if (e.uns > 0) e.uns = Math.max(0, e.uns - dt);
  e.byp += ((e.run ? sstep(1.8, 2.3, E.M) : 0) - e.byp) * to(1.5);
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  E.cart = clamp(E.cart + (E.cartOn ? dt / 4 : -dt / 4), 0, 1); stepEng(E, 0, dt); stepEng(E, 1, dt);
  const run = E.e.map(e => e.rpm > 2900), mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt);
  /* vier Hydrauliksysteme: A und L am linken, B und R am rechten Triebwerk */
  [0, 1, 0, 1].forEach((k, i) => { const p = E.hydOn[i] && E.e[k].rpm > 1500 ? 3000 : 0; E.hyd[i] += (p - E.hyd[i]) * (1 - Math.exp(-dt * 1.7)); });
  const g = [0, 1].map(i => run[i] && E.gen[i]), any = g[0] || g[1]; E.volts += ((any ? 28 : E.bat ? 24 : 0) - E.volts) * (1 - Math.exp(-dt * 5));
  /* Kraftstoff: Tanks leeren sich gleichmässig, dazu die Trimmpumpe */
  let q = (E.e[0].ff + E.e[1].ff) / 3600 * dt * E.fuelX; const tot = fuelOf(E); if (q > 0 && tot > 0) { const k = Math.min(1, q / tot); E.fuel = E.fuel.map(f => f * (1 - k)); } if (tot < 5) E.e.forEach(e => { e.fail = true; e.run = false; });
  E.xfer = E.cgTo != null ? transfer(E, E.cgTo, 750 * dt) : 0; if (!E.xfer) E.cgTo = null; E.cg = cgOf(E); const m = massOf(E), W = m * G0;
  if (E.fly) {
    if (E.mTo != null) { E.M = mv(E.M, E.mTo, E.mRate); if (E.prof) E.alt = profAlt(E.M); } if (!E.prof && E.aTo != null) E.alt = mv(E.alt, E.aTo, 120);
    E.tas = E.M * sound(E.alt); const qd = 0.7 * isaP(E.alt) * E.M * E.M; let cl;
    if (E.man === 'alpha') { E.alpha = mv(E.alpha, E.aCmd, 4); cl = clOf(E.alpha, E.M); E.gz = qd * AC.S * cl / W; } else { const n = Math.min(AC.gMax, 1 / Math.cos(clamp(E.bank, -66, 66) * D2R)); E.gz += (n - E.gz) * (1 - Math.exp(-dt * 3)); cl = E.gz * W / (qd * AC.S); E.alpha += (alphaOf(cl, E.M) - E.alpha) * (1 - Math.exp(-dt * 5)); }
    E.ac = acOf(E.M); E.trim += (clamp(trimOf(E.M, E.cg, cl), -14, 6) - E.trim) * (1 - Math.exp(-dt * 3));
    const c = cdParts(E, cl, E.M), k = qd * AC.S; E.D = { zero: k * c.zero, par: k * (c.par + c.add), ind: k * c.ind, trim: k * c.trim, sum: k * (c.zero + c.par + c.ind + c.trim + c.add) }; E.L = k * cl; E.Th = (E.e[0].thr + E.e[1].thr) * 1000; E.cl = cl;
    const gb = E.bank * D2R, nh = Math.tan(gb); E.rad = Math.abs(nh) > 0.02 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0;
    const rT = clamp((E.bankTo - E.bank) * 1.4, -28, 28); E.rr += (rT - E.rr) * (1 - Math.exp(-dt * 3)); E.bank += E.rr * dt;
    const gT = E.man === 'approach' ? -3 : E.prof && E.mTo != null && Math.abs(E.mTo - E.M) > 0.02 ? (E.M > 0.95 && E.M < 1.22 ? -3 : 2.5) * Math.sign(E.mTo - E.M) : 0; E.gam += (gT - E.gam) * (1 - Math.exp(-dt)); E.pit = E.alpha + E.gam;
    /* Gieren: ein Einlauf ohne Stoss oder ein ausgefallenes Triebwerk zieht die Nase zu seiner Seite; die Flossen halten dagegen */
    const dy = (E.e[1].uns > 0 ? 1 : 0) - (E.e[0].uns > 0 ? 1 : 0) + 0.45 * ((E.e[1].fail ? 1 : 0) - (E.e[0].fail ? 1 : 0)); E.yawT = dy; E.yaw += (dy * (E.sas ? 4.5 : 9) - E.yaw) * (1 - Math.exp(-dt * (E.sas ? 3 : 1.4)));
    E.buf = Math.max(E.e[0].uns, E.e[1].uns) > 0 ? 1 : sstep(13, 17, E.alpha) * 0.5;
  } else {
    if (E.roll) { const F = (E.e[0].thr + E.e[1].thr) * 1000, D = 0.5 * 1.225 * E.v * E.v * (AC.S * 0.05 + 117 * 0.6 * E.chute), B = E.brake ? 0.17 * Math.max(0, W - 0.2 * E.v * E.v * 40) : 0.02 * W; E.v = Math.max(0, E.v + (F - D - B) / m * dt); E.dist += E.v * dt; E.brakeF = B; E.chuteF = 0.5 * 1.225 * E.v * E.v * 117 * 0.6 * E.chute; } else E.v = 0;
    E.alpha += ((E.roll && E.v > 60 ? E.aCmd : 0) - E.alpha) * (1 - Math.exp(-dt * 1.6)); E.tas = E.v; E.M = E.v / 340.3; E.alt = 0; E.gz = 1; E.bank = E.rr = E.gam = E.buf = 0; E.yaw = 0; E.pit = E.alpha; E.rad = E.om = 0; E.D = null; E.L = 0; E.Th = (E.e[0].thr + E.e[1].thr) * 1000; E.trim = 0; E.ac = acOf(0);
  }
  /* Haut: folgt der Staupunkttemperatur mit Verzögerung (gerafft); der Rumpf dehnt sich, die Tanks werden dicht */
  E.tat = tatOf(E.M, E.alt); E.skin += (E.tat - E.skin) * (1 - Math.exp(-dt * 0.55)); const mid = E.fly ? skinOf(E, HOT.mid) : 15; E.growth = Math.max(0, 8.9e-6 * 32.7 * (mid - 15)); E.leak = 1 - sstep(30, 130, mid);
  /* Elevons (links aussen, links innen, rechts innen, rechts aussen; minus = Hinterkante oben) und Seitenflossen: je zwei Systeme, eines genügt */
  const ok = Math.max(E.hyd[0], E.hyd[1]) > 1200 ? 1 : 0, rol = E.fly ? clamp(E.rr / 30, -1, 1) + E.stX : E.stX, pit = (E.fly || E.v > 60 ? (E.fly ? E.trim : -8) - 4 * E.stY : -E.stY * (E.stY > 0 ? 24 : 11));
  [-1, -1, 1, 1].forEach((s, i) => { E.elv[i] = mv(E.elv[i], clamp(pit - s * 9 * rol - (i === 0 || i === 3 ? 0 : 0), -35, 20), 45 * ok); });
  [0, 1].forEach(i => { E.rud[i] = mv(E.rud[i], clamp(20 * E.ped + (E.fly ? 1.9 * E.yaw : 0), -20, 20), 40 * ok); });
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 7 * (E.hyd[2] > 1200 || E.gearTo ? 1 : 0), 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  E.chute = mv(E.chute, E.fly ? 0 : E.chuteTo, E.chuteTo ? 0.7 : 0.9); E.can = mv(E.can, E.fly || E.roll ? 0 : E.canTo, 0.22); E.cas = easOf(E.tas, E.alt) / KT;
  E.warn = { eng: E.e.map(e => e.fail), uns: E.e.map(e => e.uns > 0), hyd: E.hyd.map((p, i) => p < 1500 && (E.fly || run[i % 2])), gen: g.map((v, i) => !v && (E.fly || run[i])), fuel: fuelOf(E) < 3000, cit: E.tat > 427, cg: E.cg > 0.255 || E.cg < 0.12 };
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; ['hot', 'xfer', 'yawT', 'brakeF', 'chuteF'].forEach(k => { delete E[k]; }); Object.assign(E, n); E.noteN = t + 1; E.cg = cgOf(E); return E; }
const runEng = (E, r, ab) => E.e.forEach(e => { Object.assign(e, { run: true, rpm: r, egt: r > 6000 ? 760 : 390, noz: ab ? 90 : 60, ab: ab || 0, abLit: !!ab, teb: 14 }); });
function idleState(E) { coldState(E); E.thr = [5, 5]; runEng(E, 3975); E.hyd = [3000, 3000, 3000, 3000]; E.volts = 28; E.sw.nav = true; setFuel(E, 0.75, 0.19); for (let i = 0; i < 200; i++) stepSim(E, 1 / 60); return E; }
/* o: M, ft oder prof, gear, bank, thr, man, alpha, fuel (Anteil), cg */
function flyState(E, o) {
  coldState(E); E.fly = true; E.M = o.M; E.prof = !!o.prof; E.alt = o.prof ? profAlt(o.M) : o.ft * FT; E.thr = [o.thr, o.thr]; runEng(E, 7300, o.thr > 100 ? (o.thr - 100) / 50 : 0); E.hyd = [3000, 3000, 3000, 3000]; E.volts = 28; E.sw.nav = true; E.man = o.man || 'level'; E.aCmd = o.alpha == null ? 6 : o.alpha; E.bank = E.bankTo = o.bank || 0; E.gear = E.gearTo = o.gear ? 1 : 0;
  E.skin = E.tat = tatOf(E.M, E.alt); setFuel(E, o.fuel || 0.5, o.cg == null ? (o.M > 1.5 ? 0.248 : 0.20) : o.cg); const f = E.fuel.slice(); E.e.forEach(e => { e.spike = spikeAt(E.M); }); for (let i = 0; i < 300; i++) stepSim(E, 1 / 60); E.fuel = f; return E;
}
/* Rollen auf der Piste: nach dem Aufsetzen, Fahrt in kt */
function rollState(E, kt) { idleState(E); setFuel(E, 0.09, 0.2); E.roll = true; E.v = kt * KT; E.aCmd = 9; E.alpha = E.pit = 9; E.chute = E.chuteTo = 0; E.dist = 0; return E; }
const all2 = (E, v) => { E.thr = [v, v]; };
const unst = (E, i) => { E.e[i].uns = 3.2; };
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.cartOn = true; E.sw.nav = true; }], [4.5, 'st2', E => { E.e[0].crank = true; }], [12.5, 'st3', E => { E.thr[0] = 5; }], [17, 'st4', E => {}], [23, 'st5', E => { E.e[1].crank = true; }], [31, 'st5', E => { E.thr[1] = 5; }], [39, 'st6', E => { E.cartOn = false; }], [43, 'st7', E => {}, 1]],
  stop: [[0, 'sd1', E => { all2(E, 5); }], [3, 'sd2', E => { all2(E, 0); }], [16, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [2, 'fc2', E => { E.stY = -1; }], [4, 'fc3', E => { E.stY = 0; E.stX = -1; }], [6, 'fc4', E => { E.stX = 1; }], [8, 'fc5', E => { E.stX = 0; E.ped = -1; }], [9.8, 'fc6', E => { E.ped = 1; }], [11.6, 'fc7', E => { E.ped = 0; }], [12.8, 'fc7', E => {}, 1]],
  ab: [[0, 'ab1', E => { all2(E, 60); }], [3.5, 'ab2', E => { all2(E, 100); }], [8, 'ab3', E => { all2(E, 110); }], [11.5, 'ab4', E => { all2(E, 150); }], [18, 'ab5', E => { all2(E, 60); }, 1]],
  accel: [[0, 'ac1', E => { E.prof = true; E.mTo = 0.95; E.mRate = 0.03; all2(E, 150); }], [3, 'ac2', E => { E.mTo = 1.25; E.mRate = 0.05; }], [10, 'ac3', E => { E.mTo = 1.6; E.mRate = 0.07; E.cgTo = 0.235; }], [16, 'ac4', E => { E.mTo = 2.6; E.mRate = 0.09; }], [28, 'ac5', E => { E.mTo = 3.2; E.mRate = 0.07; E.cgTo = 0.248; }], [38, 'ac6', E => { E.mTo = null; all2(E, 125); }, 1]],
  unstart: [[0, 'un1', E => { all2(E, 125); }], [2.5, 'un2', E => { unst(E, 0); }], [3.7, 'un3', E => {}], [5.8, 'un4', E => {}], [8.5, 'un5', E => {}, 1]],
  turn: [[0, 'tu1', E => { E.bankTo = 32; }], [7, 'tu2', E => { E.bankTo = 45; }], [14, 'tu3', E => { E.bankTo = 0; }, 1]],
  roll: [[0, 'ro1', E => { E.bankTo = 30; }], [4, 'ro2', E => { E.bankTo = -30; }], [9, 'ro3', E => { E.bankTo = 0; }], [12, 'ro3', E => {}, 1]],
  fail: [[0, 'ef1', E => {}], [3, 'ef2', E => { E.e[0].fail = true; E.ped = 0.2; }], [9, 'ef3', E => {}], [14, 'ef4', E => { E.e[0].fail = false; E.e[0].restart = true; E.e[0].light = 0; }], [18, 'ef5', E => { E.ped = 0; }, 1]],
  land: [[0, 'la1', E => { rollState(E, 155); }], [2, 'la2', E => { E.chuteTo = 1; }], [5, 'la3', E => { E.aCmd = 0; }], [8, 'la4', E => { E.brake = true; }], [15, 'la5', E => { E.chuteTo = 0; }], [22, 'la6', E => {}, 1]],
  nochute: [[0, 'ln1', E => { rollState(E, 155); }], [4, 'ln2', E => { E.aCmd = 0; }], [7, 'ln3', E => { E.brake = true; }], [28, 'la6', E => {}, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && s.t >= L[s.i][0]) { const q = L[s.i++]; q[2](E); E.seq = s; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
