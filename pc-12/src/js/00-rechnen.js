/* PC-12, Teil 00: Rechenkern ohne Bild. Ein PT6E-67XP mit Hartzell-Fünfblattpropeller, Atmosphäre, Auftrieb und Widerstand, Gleitflug, Start und Landung mit Umkehrschub, Überziehen mit
   Schüttler und Drücker, Vereisung und Enteisungsmatten, Kabinendruck, Kraftstoff mit Ausgleich, Schwerpunkt und die geführten Abläufe. Geprüft von pruefen.js.
   Aus dem Kennblatt EASA.A.089 und dem Datenblatt von Pilatus: Massen, Schwerpunktgrenzen, Fahrten, Leistung, Drehzahl, Drehmoment, Blattwinkel, Tankinhalt, Flügelfläche und Spannweite.
   Der Nullwiderstand ist so gewählt, dass 290 kt TAS in FL 220 und die Gleitzahl 16 zugleich stimmen. Beiwerte, Zeiten und Hebelwege sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const G0 = 9.81, KT = 0.5144, FT = 0.3048, NM = 1852, HP = 745.7;
const AC = { S: 25.81, b: 16.28, AR: 10.27, e: 0.8, cd0: 0.0243, bow: 3086, mtow: 4740, mlw: 4500, mzfw: 4100, fuel: 1227 };                 // kg; Betriebsleermasse mit einem Piloten
const PROP = { r: 1.335, A: PI * 1.335 * 1.335 - 0.23, r42: 1.067, feather: 80, fine: 14.7, rev: -17.5, ground: 6 };                         // m, Grad an der Messstelle 42 Zoll (1,067 m)
const PWR = { to: 1200, cruise: 1100, thermo: 1845 };                                                                                        // Wellen-PS
const TANK = 613.5, IMB = 81, IMBMAX = 121;                                                                                                   // kg je Flügel; ab 178 lb Ungleichgewicht Meldung, Ausgleich von selbst bis 267 lb
const PSI = 6894.76, DPMAX = 5.75;
function newState() {
  return { e: { ng: 0, np: 0, itt: 15, tq: 0, p: 0, ff: 0, beta: 80, thr: 0, w: 0, run: false, crank: false, light: 0, fail: false, oil: 0, eta: 0 }, lev: 0, stop: true, low: false, auto: false, bat: true, gen1: true, gen2: true, volts: 24, amps: 0,
    fuel: [420, 420], fuelX: 1, bal: true, pump: [0, 0], leak: 0, pax: 0, cargo: 0, fly: false, scene: 'apron', tas: 0, alt: 0, altTo: null, vTo: null, cas: 0, M: 0, alpha: 0, cl: 0, gz: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, yaw: 0, buf: 0, vs: 0,
    stX: 0, stY: 0, ped: 0, flap: 0, flapTo: 0, ail: 0, elev: 0, rud: 0, trim: 0, trimTo: 0, yd: true, gear: 1, gearTo: 1, gearSp: 1, emer: 0, shake: 0, push: 0, pushOn: true, iceMode: false,
    icing: false, ice: 0, iceT: 0, boots: false, bootT: 0, boot: [0, 0, 0], sep: 0, sepTo: 0, prop: false, ice2: 0, door: 0, doorTo: 0, cdoor: 0, cdoorTo: 0, cab: 0, cabOk: true, dp: 0, mask: 0, swirl: 0,
    sw: { nav: false, land: false, strobe: false, cabin: true }, man: '', seq: null, note: null, noteN: 0, t: 0, warp: 1, dist: 0, hours: 0, rwx: 0, h: 0, warn: {}, D: 0, Di: 0, L: 0, Tn: 0, brake: 0, comp: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }
const fuelSum = E => E.fuel[0] + E.fuel[1], massOf = E => AC.bow + E.pax * 90 + E.cargo + fuelSum(E);

/* ---------- Schwerpunkt: Lage in Metern hinter der Bezugsebene (3,000 m vor Spant 10). Die Grenzen stehen im Kennblatt, die Hebelarme der Zuladung sind angenähert ---------- */
const ENVL = { fwd: [[2600, 5.607], [3000, 5.693], [3700, 5.693], [4500, 5.898], [4740, 5.898]], aft: [[2600, 5.728], [3000, 6.172], [3600, 6.172], [3700, 6.120], [4500, 6.120], [4740, 6.100]] };
const ARM = { bow: 5.85, seats: [5.85, 5.85, 6.95, 6.95, 7.75, 7.75, 8.45, 8.45], bag: 9.0, crate: 7.8, bagMax: 180, fuel: 5.98, mlg: 6.62, nlg: 3.14 };      // die ersten 180 kg liegen im Gepäckraum ganz hinten, mehr steht als Fracht in der Kabine
function cgOf(E) { let m = AC.bow, s = m * ARM.bow; for (let i = 0; i < E.pax; i++) { m += 90; s += 90 * ARM.seats[i]; } const b = Math.min(E.cargo, ARM.bagMax); m += E.cargo; s += E.cgoAft ? E.cargo * 8.45 : b * ARM.bag + (E.cargo - b) * ARM.crate; const f = fuelSum(E); m += f; s += f * ARM.fuel; return s / m; }
const tabAt = (t, x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; };
function cgState(E) { const m = massOf(E), x = cgOf(E), a = tabAt(ENVL.fwd, m), b = tabAt(ENVL.aft, m), z = m - fuelSum(E); return { m: m, x: x, a: a, b: b, ok: x >= a && x <= b && m <= AC.mtow && z <= AC.mzfw, zfw: z, tip: x > ARM.mlg, nose: clamp((ARM.mlg - x) / (ARM.mlg - ARM.nlg), 0, 1) }; }

/* ---------- Atmosphäre ---------- */
const isaT = h => 288.15 - 0.0065 * Math.min(h, 11000), isaP = h => 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588), isaRho = h => isaP(h) / (287.05 * isaT(h));
const altOfP = p => (1 - Math.pow(p / 101325, 1 / 5.25588)) / 2.25577e-5;
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h)), machOf = (tas, h) => tas / sound(h);
function casOf(tas, h) { const M = machOf(tas, h), qc = isaP(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); }
function tasOfCas(cas, h) { let a = 0, b = 300; for (let i = 0; i < 36; i++) { const m = (a + b) / 2; if (casOf(m, h) < cas) a = m; else b = m; } return (a + b) / 2; }
/* Höchstfahrt: 240 kt, darüber Mach 0,49 */
const vmo = h => Math.min(240, casOf(0.49 * sound(h), h) / KT);

/* ---------- Auftrieb und Widerstand ---------- */
const CLM = [[0, 1.30], [15, 1.78], [30, 2.22], [40, 2.44]], clMax = (f, ice) => tabAt(CLM, f) - 0.35 * (ice || 0);
const LIFTA = 0.098, alphaOf = (cl, f) => cl / LIFTA - 4.2 - 0.215 * f;                                         // Grad; das gewölbte Profil trägt schon bei negativem Anstellwinkel
const vStall = (m, f, ice, n) => Math.sqrt(2 * (n || 1) * m * G0 / (1.225 * AC.S * clMax(f, ice))) / KT;             // kt CAS
const groundEff = h => { const q = Math.pow(16 * Math.max(0, h) / AC.b, 2); return q / (1 + q); };
function drag(E, cl, h) {
  const zero = AC.cd0 + 0.020 * Math.pow(E.flap / 15, 1.25) * 0.55 + 0.017 * E.gear + 0.018 * E.ice, ind = cl * cl / (PI * AC.AR * AC.e) * (h == null ? 1 : groundEff(h));
  return { zero: zero, ind: ind, sum: zero + ind };
}
const bestGlide = m => { const cl = Math.sqrt(AC.cd0 * PI * AC.AR * AC.e); return Math.sqrt(2 * m * G0 / (1.225 * AC.S * cl)) / KT; };

/* ---------- Triebwerk und Propeller ---------- */
/* verfügbare Leistung: bis die Turbine an ihre Temperaturgrenze kommt, hält die Regelung 1200 PS */
const thermo = h => PWR.thermo * Math.pow(isaRho(h) / 1.225, 0.75), pMax = h => Math.min(PWR.to, thermo(h));
/* höchste Reiseleistung: 1100 PS, in grosser Höhe wegen der Temperaturgrenze etwas unter dem, was die Turbine kurz könnte. Verbrauch in kg/h: 188 kg/h bei 282 kt in FL 270 */
const pCruise = h => Math.min(PWR.cruise, thermo(h) * (1 - 0.09 * sstep(6700, 9144, h))), ffOf = p => 15 + 0.195 * p + 45 * Math.exp(-Math.max(0, p) / 150);
/* Strahltheorie: Zusatzgeschwindigkeit w in der Propellerebene bei der Leistung P (Watt) und der Fahrt V */
function induced(P, V, rho) { if (P <= 0) return 0; let a = 0, b = 80; const k = P / (2 * rho * PROP.A); for (let i = 0; i < 30; i++) { const w = (a + b) / 2; if (w * (V + w) * (V + w) < k) a = w; else b = w; } return (a + b) / 2; }
const PEFF = 0.87;
function thrustOf(hp, V, rho) { const P = Math.max(0, hp) * HP, w = induced(P, V, rho); return P * PEFF / Math.max(4, V + w); }
/* Leistung für einen gewünschten Schub */
function hpFor(T, V, rho) { let a = 0, b = 2400; for (let i = 0; i < 26; i++) { const p = (a + b) / 2; if (thrustOf(p, V, rho) < T) a = p; else b = p; } return (a + b) / 2; }
const IDLE = 55;
function stepEng(E, dt) {
  const e = E.e, to = k => 1 - Math.exp(-dt * k), rho = isaRho(E.alt), V = E.tas, ax = E.fly && E.h > 0.05;
  const th = thermo(E.alt), pm = pMax(E.alt), l = clamp(E.lev, -30, 100);
  if (e.run && (E.stop || e.fail || fuelSum(E) <= 0.5)) { e.run = false; e.light = 0; }
  if (!e.run) {
    const cr = e.crank ? 21 : 0; e.ng += (cr - e.ng) * to(e.crank ? 0.28 : 0.16); if (e.ng < 0.05) e.ng = 0; e.p += (0 - e.p) * to(2); e.ff = 0;
    if (e.crank && !E.stop && e.ng > 13) { e.light += dt; e.ff = 40; if (e.light > 1.2) e.run = true; }
    e.itt += ((E.fly ? 90 : 15) - e.itt) * to(e.ng > 3 ? 0.16 : 0.05);
  } else {
    let P = l >= 0 ? lerp(ax ? IDLE * 0.6 : IDLE, pm, l / 100) : lerp(IDLE, 560, -l / 30);
    if (e.crank) { e.ng += (66 - e.ng) * to(0.16); e.itt += ((e.ng < 40 ? 760 : 560) - e.itt) * to(0.5); e.ff += (55 - e.ff) * to(1); e.p += (0.8 * IDLE * sstep(38, 60, e.ng) - e.p) * to(1); if (e.ng > 62) e.crank = false; }
    else {
      e.p += clamp((P - e.p) * 1.7, -520, 380) * dt; const r = clamp(e.p / th, 0, 1); e.ng += (62 + 41 * Math.pow(r, 0.5) - e.ng) * to(1.6); e.itt += (505 + 315 * Math.pow(r, 1.15) - e.itt) * to(0.9); e.ff += (ffOf(e.p) - e.ff) * to(1.5);
    }
  }
  /* Propeller: am Boden im Leerlauf rund 1025 U/min, sonst hält der Regler 1700 (oder leise 1550) */
  const gov = E.low && ax ? 1550 : 1700; let npT, bT;
  if (e.run && !E.stop) { npT = ax ? gov : e.crank ? 1025 * sstep(35, 62, e.ng) : lerp(1025, 1700, sstep(0.02, 0.32, Math.abs(e.p - IDLE) / 700)); }
  else npT = E.feather || !ax ? 0 : clamp(V / 62, 0, 1.05) * 1450;
  const fast = Math.abs(npT - e.np) < 160 && e.run ? 3 : 0.55; e.np += (npT - e.np) * to(fast); if (e.np < 1) e.np = 0;
  const om = Math.max(300, e.np) / 60 * TAU, w = induced(Math.max(0, e.p) * HP, V, rho); e.w = w;
  if (E.stop || E.feather || (!e.run && !ax && !e.crank)) bT = PROP.feather; else if (l < 0 && !ax) bT = lerp(PROP.ground, PROP.rev, -l / 30); else if (!e.run) bT = ax ? PROP.fine : PROP.feather;
  else if (!ax && e.p < 180) bT = lerp(PROP.ground, 17, sstep(IDLE, 180, e.p)); else bT = Math.max(ax ? PROP.fine : 10, Math.atan((V + w) / (om * PROP.r42)) / D2R + 2 + 6 * e.p / 1200 * Math.sqrt(1.225 / rho) * 1700 / Math.max(900, e.np));
  if (e.crank && e.np < 250) bT = PROP.feather; if (E.betaX != null) bT = E.betaX; e.beta += clamp((bT - e.beta) * 3, -26, 26) * dt;
  e.tq = e.np > 200 ? 44.84 * e.p / 1200 * 1700 / Math.max(700, e.np) : 0;
  /* Schub: vorwärts, Umkehr oder Bremse durch den drehenden Propeller */
  const q = 0.5 * rho * V * V, wm = 0.024 * sstep(60, 20, e.beta) * (e.run ? sstep(140, 30, e.p) * 0.55 : 1);
  if (l < 0 && !ax && e.run && e.beta < 2) e.thr = -thrustOf(e.p, V * 0.2, rho) * 0.62 * sstep(2, PROP.rev, e.beta) - q * 0.6; else e.thr = (e.run ? thrustOf(Math.max(0, e.p - 30), V, rho) * (ax ? 1 : sstep(3, 14, e.beta) * 0.85 + 0.15) : 0) - q * AC.S * wm;
  e.eta = e.p > 60 && V > 5 ? clamp(e.thr * V / (e.p * HP), 0, 1) : 0; e.oil += ((e.ng > 8 ? 112 * sstep(8, 45, e.ng) : 0) - e.oil) * to(1.2);
}
const levFor = (E, T) => { const p = hpFor(T, E.tas, isaRho(E.alt)) + 30, a = IDLE * 0.6; return clamp((p - a) / (pMax(E.alt) - a) * 100, 0, 100); };

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt);
  const mv = (v, t, sp) => v + clamp(t - v, -sp * dt, sp * dt), e = E.e; stepEng(E, dt);
  const g = (E.gen1 ? 1 : 0) + (E.gen2 ? 1 : 0), on = e.ng > 55; E.volts += ((on && g ? 28 : E.bat ? (e.crank ? 20.5 : 24.4) : 0) - E.volts) * (1 - Math.exp(-dt * 5)); E.load = 95 + (E.gear !== E.gearTo ? 90 : 0) + (E.prop ? 45 : 0) + (E.flap !== E.flapTo ? 35 : 0); const pw = E.volts > 18 ? 1 : 0;
  /* Kraftstoff: Saugstrahlpumpen fördern aus beiden Flügeln; bei Ungleichgewicht läuft die elektrische Pumpe auf der schwereren Seite */
  if (e.ff > 0) { const d = e.ff / 3600 * dt * E.fuelX, im = E.fuel[0] - E.fuel[1], b = E.bal && pw && Math.abs(im) <= IMBMAX + 10; E.pump = [0, 1].map(i => b && (E.pump[i] ? (i ? -im : im) > 3 : (i ? -im : im) > 28) ? 1 : 0); const s = E.pump[0] ? 1 : E.pump[1] ? 0 : E.fuel[0] < 0.1 ? 0 : E.fuel[1] < 0.1 ? 1 : 0.5 + (E.leak || 0); E.fuel[0] = Math.max(0, E.fuel[0] - d * s); E.fuel[1] = Math.max(0, E.fuel[1] - d * (1 - s)); }
  else E.pump = [0, 0];
  E.flap = mv(E.flap, E.flapTo, 4.2 * pw); if (!E.fly) { E.gear = E.gearTo = 1; } else if (pw || E.emer) E.gear = mv(E.gear, E.gearTo, E.emer ? 1 / 5 : 1 / 9);
  E.door = mv(E.door, E.fly ? 0 : E.doorTo, 0.3); E.cdoor = mv(E.cdoor, E.fly ? 0 : E.cdoorTo, 0.22); E.sep = mv(E.sep, E.sepTo, 0.35 * pw); E.trim = mv(E.trim, E.trimTo, 0.9 * pw);
  stepIce(E, dt);
  if (E.scene === 'runway') stepRunway(E, dt); else if (E.fly) stepFly(E, dt); else { E.tas = E.alt = E.alpha = E.bank = E.gam = E.yaw = E.buf = E.cl = E.h = E.vs = 0; const t = cgState(E).tip && !E.stand ? 1 : 0; E.pit += ((t ? 9.5 : 0) - E.pit) * (1 - Math.exp(-dt * 1.4)); E.gz = 1; E.D = E.Di = E.L = 0; E.Tn = e.thr; E.shake = E.push = 0; }
  E.cas = E.tas > 0.5 ? casOf(E.tas, E.alt) / KT : 0; E.M = machOf(E.tas, E.alt);
  /* Ruder: Stangen und Seile vom Steuerhorn. Hinterkante nach oben negativ */
  const roll = clamp(E.stX + (E.fly ? (E.bankTo - E.bank) * 0.03 : 0), -1, 1); E.ail = mv(E.ail, 18 * roll, 50);
  E.elev = mv(E.elev, clamp(-E.stY * (E.stY > 0 ? 24 : 16) - (E.hold || 0) * 16 + E.push * 14, -26, 16), 60); E.rud = mv(E.rud, 25 * E.ped + (E.fly && E.yd ? (E.yawNeed || 0) : 0), 45);
  /* Kabine: 5,75 psi Unterschied halten bis FL 300 rund 10 000 ft */
  const pc = Math.min(isaP(E.alt) + DPMAX * PSI, isaP(Math.max(0, E.alt / 3))), ca = E.cabOk ? altOfP(pc) : E.alt; E.cab += (ca - E.cab) * (1 - Math.exp(-dt * (E.cabOk ? 2 : 0.35))); E.dp = (isaP(E.cab) - isaP(E.alt)) / PSI; E.mask = mv(E.mask, E.cab > 4100 ? 1 : 0, 0.8);
  E.warn = { cab: E.cab > 3050, over: E.fly && E.cas > vmo(E.alt) + 3, flap: E.fly && E.flap > 0.5 && E.cas > (E.flap > 15.5 ? 130 : 165) + 2, gear: E.fly && E.gear > 0.02 && E.cas > (E.gear < 0.98 ? 180 : 240) + 2, imb: Math.abs(E.fuel[0] - E.fuel[1]) > IMB, low: Math.min(E.fuel[0], E.fuel[1]) < 60, horn: E.scene === 'air' && E.gear < 0.98 && E.gearTo === 0 && ((E.flap > 15.5) || (E.lev < 8 && E.cas < 130)) };
}
/* Eis: wächst in der Wolke an Nasenkanten, Matten blasen in drei Gruppen nacheinander auf und werfen es ab */
const BOOTZ = 3, BOOTC = 14;                                                                         // s, im Bild gerafft: am Flugzeug dauert ein Zyklus 1 oder 3 Minuten
function stepIce(E, dt) {
  const grow = E.icing && E.fly ? dt / 26 : -dt / 90; E.ice = clamp(E.ice + grow, 0, 1); E.ice2 = clamp(E.ice2 + (E.icing && !E.prop ? dt / 26 : -dt / 5), 0, 1); const p = E.boots && E.e.ng > 50; if (p) E.bootT += dt; else E.bootT = 0;
  const c = E.bootT % BOOTC; for (let i = 0; i < 3; i++) { const u = c - i * BOOTZ; E.boot[i] = p && u > 0 && u < BOOTZ ? Math.sin(PI * clamp(u / BOOTZ, 0, 1)) : 0; }
  if (p && c < 3 * BOOTZ) E.ice = Math.max(0.06, E.ice - dt * 0.2);
}
/* Seitenneigung und Schieben durch die Propellerwirkung: bei viel Leistung und wenig Fahrt dreht die Nase nach links */
function stepYaw(E, dt) { const V = Math.max(28, E.tas), k = 5200 * (E.e.p / 1200) / (V * V) * (E.scene === 'runway' && E.h < 0.05 ? 0.35 : 1); E.swirl = k; E.yawNeed = clamp(k * 3.4 - 0.9, -6, 20); const t = clamp(-(k * 3.4 - 0.9) * 0.55 + E.rud * 0.55, -9, 9); E.yaw += (t - E.yaw) * (1 - Math.exp(-dt * 1.6)); }
/* Flug: Höhe und Fahrt sind Sollwerte (Autopilot mit Schubregler), im Gleitflug bestimmt die Gleitzahl den Weg */
function stepFly(E, dt) {
  const m = massOf(E), W = m * G0, rho = isaRho(E.alt); E.bank += clamp((E.bankTo - E.bank) * 1.2, -14, 14) * dt; const nT = 1 / Math.cos(E.bank * D2R), cm = clMax(E.flap, E.ice);
  const q = 0.5 * 1.225 * Math.pow(E.cas * KT || casOf(E.tas, E.alt), 2), nMax = q * AC.S * cm / W, want = nT, stall = want >= nMax; E.nMax = nMax; E.gz += ((stall ? nMax : want) - E.gz) * (1 - Math.exp(-dt * 5));
  E.cl = E.gz * W / (q * AC.S); const c = drag(E, E.cl); E.D = q * AC.S * c.sum; E.Di = q * AC.S * c.ind; E.L = E.gz * W; E.Tn = E.e.thr; const V = E.tas;
  let gT = 0;
  if (E.man === 'glide' || E.man === 'dive') { gT = Math.asin(clamp((E.Tn - E.D) / W, -0.5, 0.2)); if (E.man === 'dive') gT = Math.max(gT, -0.35); }
  else if (E.man === 'climb') gT = clamp((E.Tn - E.D) / W, -0.1, 0.35);
  else if (E.altTo != null) { const lim = 9.2, r = clamp((E.altTo - E.alt) * 0.25, -lim, Math.min(lim, Math.max(0.5, (pMax(E.alt) * HP * 0.75 - E.D * V) / W))); gT = Math.asin(clamp(r / V, -0.3, 0.3)); }
  if (E.push > 0.05) gT = -0.16 * E.push; E.gam += (gT - E.gam) * (1 - Math.exp(-dt * (E.push > 0.05 ? 1.6 : 1.1)));
  const w = E.warp || 1; E.vs = V * Math.sin(E.gam); E.alt = Math.max(150, E.alt + E.vs * dt * w); E.dist += V * Math.cos(E.gam) * dt * w; E.hours += dt * w / 3600;
  /* Fahrt */
  if (E.man === 'dive') E.vTo = vmo(E.alt) - 4;
  if (E.vTo != null) { const v = tasOfCas(E.vTo * KT, E.alt), r = (E.vRate || 2.2) * clamp(w / 5, 1, 6); E.tas += clamp(v - V, -r * dt, r * dt); if (E.auto && E.e.run) { const T = E.man === 'climb' ? 1e6 : E.D + W * Math.sin(E.gam) + m * clamp((v - V) * 0.4, -0.7, 0.7), L = E.man === 'climb' ? 100 : levFor(E, Math.max(0, T)); E.lev += (L - E.lev) * (1 - Math.exp(-dt * 2)); } }
  else { E.tas = Math.max(25, V + ((E.Tn - E.D) / m - G0 * Math.sin(E.gam)) * dt); }
  /* Überziehschutz: Schüttler rund 7 % über der Drückerfahrt, Drücker kurz vor dem Abreissen; im Eis beide früher */
  const vp = vStall(m, E.flap, E.iceMode ? 0.75 : 0, E.gz) * 1.02, kt = E.cas; E.vPush = vp; E.vShake = vp * 1.08; const live = E.pushOn; E.shake = live && kt < E.vShake ? 1 : 0;
  if (live && kt < vp && !E.push) { E.push = 0.01; E.pushT = 0; } if (E.push > 0) { E.pushT += dt; E.push = clamp(E.push + (E.pushT < 2.6 || kt < vp * 1.12 ? dt * 2.5 : -dt * 1.2), 0, 1); }
  E.stall = !live && kt < vStall(m, E.flap, E.ice, E.gz) * 1.0; E.buf += ((E.shake ? 0.35 : E.stall ? 1 : E.ice > 0.5 ? 0.12 : 0) - E.buf) * (1 - Math.exp(-dt * 5)); if (E.stall) E.bankTo = 32 * clamp((E.stallT = (E.stallT || 0) + dt) / 3, 0, 1);
  const aT = alphaOf(E.cl, E.flap) + (E.stall ? 5 : 0); E.alpha += (aT - E.alpha) * (1 - Math.exp(-dt * 5)); E.pit = E.alpha + E.gam / D2R; E.h = E.alt; stepYaw(E, dt);
}
/* Piste: Startlauf und Landung. h = Höhe der Räder, rwx = zurückgelegter Weg */
function stepRunway(E, dt) {
  let V = E.tas; const m = massOf(E), W = m * G0, q = 0.5 * 1.225 * V * V, cm = clMax(E.flap, E.ice), air = E.h > 0.02, nM = q * AC.S * cm / W, cl = air ? Math.min(cm, W / Math.max(1, q * AC.S)) : clamp(0.28 + E.pit * LIFTA + 0.012 * E.flap, 0, cm);
  const c = drag(E, cl, E.h + 1.3); E.cl = cl; E.D = q * AC.S * c.sum; E.Di = q * AC.S * c.ind; E.L = Math.min(W, q * AC.S * cl); E.Tn = E.e.thr; E.gz = 1; E.nMax = nM; E.shake = 0;
  let a = (E.Tn - E.D) / m; if (!air) a -= V > 0.2 ? (W - E.L) / m * (0.02 + 0.32 * E.brake) : 0; if (air && E.man === 'land' && E.h > 5) a = 0;
  if (!air && V < 0.3 && E.brake) { a = 0; V = 0; } E.ax = a; E.tas = Math.max(0, V + a * dt); E.rwx += E.tas * dt; if (!E.stopX || V > 1) E.stopX = E.rwx;
  if (E.man === 'takeoff') {
    const vr = E.vr || 82; if (!air && E.cas >= vr && !E.rot) { E.rot = 1; say(E, 'to3'); } E.hold = E.rot && !air ? 1 : 0; if (E.rot) E.pit += ((air ? 9 : 10) - E.pit) * (1 - Math.exp(-dt * 0.9));
    if (!air && E.rot && E.L >= W * 0.995) { E.h = 0.03; E.vz = 0.4; E.lift = E.rwx - E.rw0; } if (air) { E.vz = Math.min(E.vz + 2.6 * dt, 9.5); E.h += E.vz * dt; if (E.h > 12 && E.gearTo) { E.gearTo = 0; say(E, 'to4'); } if (E.h > 60 && E.flapTo) { E.flapTo = 0; say(E, 'to5'); } if (E.cas > 125) E.tas = 125 * KT; if (E.h > 15.2 && !E.d50) E.d50 = E.rwx - E.rw0; }
  } else if (air) {
    const fl = E.h < 6; if (fl && !E.flare) { E.flare = 1; E.lev = 0; E.auto = false; say(E, 'la3'); } const s = fl ? lerp(0.45, 2.3, sstep(0.3, 6, E.h)) : 2.3; E.vs = -s; E.h = Math.max(0, E.h - s * dt); E.hold = fl ? 0.7 : 0.1; E.pit += ((fl ? 5.5 : 1.2) - E.pit) * (1 - Math.exp(-dt * 1.3));
    if (E.h <= 0.02) { E.h = 0; E.vs = 0; E.comp = 1; E.rw0 = E.rwx; say(E, 'la4', Math.round(E.cas)); } else if (!fl) { const L = levFor(E, Math.max(0, E.D - W * 0.052)); E.lev += (L - E.lev) * (1 - Math.exp(-dt * 2)); }
  } else { E.pit += (0 - E.pit) * (1 - Math.exp(-dt * 1.3)); E.hold = 0; if (E.tas === 0 && !E.stopped) { E.stopped = 1; E.lev = 0; E.roll = E.rwx - E.rw0; say(E, 'la6', Math.round(E.roll / 10) * 10); } }
  E.comp += (0 - E.comp) * (1 - Math.exp(-dt * 2.2)); E.alt = E.h; E.alpha = E.pit; E.gam = 0; if (E.man === 'takeoff') E.vs = air ? E.vz : 0; stepYaw(E, dt); if (!air) E.yaw *= 0.3;
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; for (const k in E) if (!(k in n)) delete E[k]; Object.assign(E, n); E.noteN = t + 1; return E; }
function engOn(E, l) { E.lev = l; E.stop = false; Object.assign(E.e, { run: true, crank: false, fail: false, ng: 70, np: E.fly && E.h > 0.05 ? 1700 : 1025, itt: 580, p: lerp(IDLE, pMax(E.alt), Math.max(0, l) / 100), beta: E.fly && E.h > 0.05 ? 30 : 6, oil: 110 }); E.volts = 28; for (let i = 0; i < 240; i++) stepEng(E, 1 / 30); }
function idleState(E) { coldState(E); engOn(E, 0); E.sw.nav = true; for (let i = 0; i < 60; i++) stepSim(E, 1 / 60); return E; }
/* o: ft, kt (CAS), flap, gear, pax, fuel (kg je Seite), man, ice, icing */
function flyState(E, o) {
  o = o || {}; coldState(E); E.fly = true; E.scene = 'air'; E.gear = E.gearTo = o.gear ? 1 : 0; E.flap = E.flapTo = o.flap || 0; E.pax = o.pax == null ? 4 : o.pax; const f = o.fuel == null ? 400 : o.fuel; E.fuel = [f, f];
  E.alt = E.altTo = E.h = o.ft * FT; E.vTo = o.kt; E.cas = o.kt; E.tas = tasOfCas(o.kt * KT, E.alt); E.man = o.man || 'level'; E.auto = true; E.sw.nav = true; E.sw.strobe = true; E.cab = altOfP(Math.min(isaP(E.alt) + DPMAX * PSI, isaP(E.alt / 3))); E.icing = !!o.icing; E.sep = E.sepTo = o.sep || 0;
  engOn(E, 45); for (let i = 0; i < 420; i++) stepSim(E, 1 / 60); E.dist = 0; E.hours = 0; return E;
}
function runwayState(E, man) {
  coldState(E); E.scene = 'runway'; E.fly = true; E.man = man; E.sw.nav = E.sw.strobe = E.sw.land = true; E.pax = 4; E.rw0 = 0;
  if (man === 'land') { E.fuel = [250, 250]; E.flap = E.flapTo = 40; E.h = E.alt = 26; E.tas = 85 * KT; E.cas = 85; engOn(E, 25); E.pit = 1.2; } else { E.fuel = [540, 540]; E.pax = 6; E.flap = E.flapTo = 15; E.h = 0; engOn(E, 0); E.brake = 1; }
  E.cas = E.tas / KT; return E;
}
const SEQ = {
  start: [[0, 'st1', E => { coldState(E); E.sw.nav = true; }], [2.5, 'st2', E => { E.stop = false; E.e.crank = true; }], [7.5, 'st3', E => {}], [14, 'st4', E => {}], [25, 'st5', E => {}, 1]],
  stop: [[0, 'sd1', E => { E.lev = 0; }], [3, 'sd2', E => { E.stop = true; }], [16, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [1.6, 'fc2', E => { E.stY = -1; }], [3.2, 'fc3', E => { E.stY = 0; E.stX = -1; }], [4.8, 'fc4', E => { E.stX = 1; }], [6.4, 'fc5', E => { E.stX = 0; E.ped = -1; }], [7.8, 'fc6', E => { E.ped = 1; }], [9.2, 'fc7', E => { E.ped = 0; }, 1]],
  takeoff: [[0, 'to1', E => { E.brake = 1; }], [2.5, 'to2', E => { E.lev = 100; E.brake = 0; }], [31, 'to6', E => {}, 1]],
  landing: [[0, 'la1', E => {}], [4, 'la2', E => {}], [13, null, E => {}], [40, 'la7', E => {}, 1]],
  stall: [[0, 'sl1', E => { E.auto = false; E.lev = 0; E.vTo = 60; E.vRate = 0.95; }], [40, 'sl5', E => { E.vTo = 120; E.vRate = 2; E.auto = true; E.altTo = E.alt; E.bankTo = 0; E.stallT = 0; }, 1]],
  glide: [[0, 'gl1', E => { E.dist = 0; E.hours = 0; }], [3, 'gl2', E => { E.e.fail = true; E.auto = false; E.gl0 = E.alt; }], [8, 'gl3', E => { E.stop = E.feather = true; E.man = 'glide'; E.vTo = bestGlide(massOf(E)); E.vRate = 1.5; }], [18, 'gl4', E => { E.warp = 40; E.x0 = E.dist; E.a0 = E.alt; }], [62, 'gl5', E => { E.warp = 1; }, 1]],
  decomp: [[0, 'dc1', E => { E.cabOk = true; }], [3, 'dc2', E => { E.cabOk = false; }], [9, 'dc3', E => { E.lev = 0; E.auto = false; E.man = 'dive'; E.vTo = vmo(E.alt) - 4; E.vRate = 3; E.warp = 6; }], [60, 'dc4', E => { E.warp = 1; E.man = 'level'; E.altTo = E.alt; E.vTo = 180; E.auto = true; }, 1]],
  freefall: [[0, 'ff1', E => { E.volts = 0; E.bat = E.gen1 = E.gen2 = false; }], [3.5, 'ff2', E => { E.emer = 1; E.gearTo = 1; }], [10, 'ff3', E => { E.bat = E.gen1 = E.gen2 = true; }, 1]]
};
/* Meldungen, die vom Zustand abhängen */
function watch(E) {
  const s = E.seq && E.seq.n; if (!s) return;
  if (s === 'stall') { if (E.shake && !E.k1) { E.k1 = 1; say(E, 'sl2', Math.round(E.cas)); } if (E.push > 0.2 && !E.k2) { E.k2 = 1; say(E, 'sl3', Math.round(E.cas)); E.seq.t = 34; E.lev = 70; E.vTo = 110; E.vRate = 3; } if (E.stall && !E.k3 && (E.stallT || 0) > 2) { E.k3 = 1; say(E, 'sl4', Math.round(E.cas)); E.seq.t = 34; E.lev = 70; E.bankTo = 0; E.vTo = 110; E.vRate = 3; } }
  if (s === 'landing' && E.h <= 0 && E.rw0 && !E.k3 && E.rwx - E.rw0 > 25) { E.k3 = 1; E.lev = -30; E.brake = 0.55; say(E, 'la5'); } if (s === 'landing' && E.k3 && E.cas < 32 && E.lev < 0) E.lev = 0;
  if (s === 'glide' && E.warp > 1 && E.alt < 1500) { E.warp = 1; E.seq.t = 62; } if (s === 'decomp' && E.man === 'dive' && E.alt < 3048) E.seq.t = 60;
}
function runSeq(E, n) { if (!SEQ[n]) return; E.k1 = E.k2 = E.k3 = 0; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; watch(E); while (E.seq === s && s.i < L.length && s.t >= L[s.i][0]) { const q = L[s.i++]; q[2](E); E.seq = s; if (q[1]) say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
