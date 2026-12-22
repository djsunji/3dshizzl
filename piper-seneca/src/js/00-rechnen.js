/* Piper Seneca V (PA-34-220T), Teil 00: Rechenkern ohne Bild. Sechszylinder mit Turbolader, Verstellpropeller mit Segelstellung, Flug mit zwei und mit einem Motor,
   Kraftstoff mit Crossfeed, Elektrik, Fahrwerk. Läuft auch ohne Browser (node piper-seneca/src/pruefen.js).
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts. Motor 0 = links (TSIO-360-RB, dreht von hinten gesehen im Uhrzeigersinn), Motor 1 = rechts (LTSIO-360-RB, dreht umgekehrt).
   Feste Werte: EASA-Kennblatt IM.A.090 und Flughandbuch der Seneca V. Eichwerte und Lehrwerte sind als solche bezeichnet. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
/* Wert aus einer Tabelle [[x, y], ...], linear dazwischen */
function tab(t, x) {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]));
  return t[t.length - 1][1];
}

/* ---------- Motor: Continental TSIO-360-RB, Sechszylinder-Boxer. Bei Continental sitzt Zylinder 1 hinten rechts. ---------- */
const EN = {
  n: 6, r: 0.0492,                  // Kurbelradius, halber Hub (Hub 98,4 mm = 3,875 in)
  L: 0.1600,                        // Pleuellänge (Lehrwert)
  R: 0.05636,                       // halbe Bohrung (Bohrung 112,7 mm = 4,4375 in)
  crown: 0.040, cr: 7.5,            // Kolbenbolzen bis Kolbenboden, Verdichtungsverhältnis
  cx: [0.43, 0.385, 0.61, 0.565, 0.79, 0.745],   // Lage der Zylinderachsen: 1 hinten rechts, 2 hinten links, 5 vorn rechts, 6 vorn links
  side: [1, -1, 1, -1, 1, -1],      // +1 rechte Zylinderbank (1, 3, 5), -1 linke (2, 4, 6)
  fire: [0, 360, 240, 600, 480, 120],            // Zündfolge 1-6-3-2-5-4, ein Zylinder alle 120°
  pin: null,
  /* Steuerzeiten im Arbeitsspiel, 0° = oberer Totpunkt beim Zünden (Lehrwerte): Arbeiten 0-180, Ausstossen 180-360, Ansaugen 360-540, Verdichten 540-720 */
  evo: 130, evc: 372, ivo: 348, ivc: 590, ign: 700,
  lift: 0.010, ratio: 1.2, camY: -0.105,         // Ventilhub, Kipphebel, Nockenwelle unter der Kurbelwelle
  vx: 0.027, lx: 0.025
};
EN.pin = EN.fire.map((f, c) => mod((EN.side[c] > 0 ? 0 : 180) - f, 360));
EN.A = PI * EN.R * EN.R; EN.Vd = EN.A * 2 * EN.r; EN.Vc = EN.Vd / (EN.cr - 1);
EN.inMid = (EN.ivo + EN.ivc) / 2; EN.exMid = (EN.evo + EN.evc) / 2;
const STROKES = ['Power', 'Exhaust', 'Induction', 'Compression'];

/* Hubzapfen von Zylinder c (0 bis 5) in (y, z) beim Kurbelwinkel th */
function pinYZ(c, th) { const a = (th + EN.pin[c]) * D2R; return [-EN.r * Math.sin(a), EN.r * Math.cos(a)]; }
/* Abstand des Kolbenbolzens von der Kurbelwellenachse */
function pistonD(c, th) { const p = pinYZ(c, th); return EN.side[c] * p[1] + Math.sqrt(EN.L * EN.L - p[0] * p[0]); }
/* Drehung des Pleuels um X: seine Längsachse (+Z im eigenen System) zeigt vom Hubzapfen zum Kolbenbolzen */
function rodAngle(c, th) { const p = pinYZ(c, th); return Math.atan2(p[0], EN.side[c] * pistonD(c, th) - p[1]); }
/* Stelle im Arbeitsspiel, 0 bis 720 */
function phaseOf(c, th) { return mod(th - EN.fire[c], 720); }
function strokeOf(ph) { return Math.floor(mod(ph, 720) / 180); }
/* Volumen über dem Kolben an der Stelle ph des Arbeitsspiels */
function volPh(ph) { return EN.Vc + EN.A * (EN.L + EN.r - pistonD(0, ph)); }
/* Ventilhub: kind 'in' oder 'ex' */
function valveLift(kind, ph) {
  const o = kind === 'in' ? EN.ivo : EN.evo, c = kind === 'in' ? EN.ivc : EN.evc;
  if (ph <= o || ph >= c) return 0;
  const s = Math.sin(PI * (ph - o) / (c - o)); return EN.lift * s * s;
}
/* Winkel der Nockenspitze auf der Nockenwelle. Die Welle dreht mit halber Drehzahl gegen die Kurbelwelle (Drehung -th/2);
   bei th = 0 steht die Spitze unter dem Winkel psi zur +Z-Achse. Rechte Stössel liegen bei 0°, linke bei 180°. */
function lobePsi(c, kind) { return mod((EN.fire[c] + (kind === 'in' ? EN.inMid : EN.exMid)) / 2 + (EN.side[c] < 0 ? 180 : 0), 360); }
/* Welcher Magnet speist welche Kerze: der rechte die unteren Kerzen rechts und die oberen links, der linke umgekehrt */
function plugMag(c, top) { return (EN.side[c] > 0) === top ? 'L' : 'R'; }

/* Druck im Zylinder in bar (absolut) an der Stelle ph: map = Saugrohrdruck in bar, q = Güte der Verbrennung 0 bis 1 */
function cylPressure(ph, map, q) {
  ph = mod(ph, 720);
  const pex = 1.05, n1 = 1.32, n2 = 1.27, Vivc = volPh(EN.ivc);
  const mot = v => map * Math.pow(Vivc / v, n1);
  const hot = ph2 => {                                        // Verdichten, Verbrennen, Entspannen
    const v = volPh(ph2), a = mod(ph2 - EN.ign, 720), xb = a > 400 ? 0 : 1 - Math.exp(-5 * Math.pow(Math.min(a, 70) / 60, 3));
    const pm = mot(v), pb = mot(EN.Vc) * (1 + 4.4 * q) * Math.pow(EN.Vc / v, n2);
    return pm + xb * (pb - pm);
  };
  if (ph >= EN.ivc || ph < EN.evo) return hot(ph);
  if (ph < 180 + 40) { const p0 = hot(EN.evo); return pex + (p0 - pex) * Math.exp(-(ph - EN.evo) / 20); }
  if (ph < EN.ivo) return pex;
  if (ph < 400) return lerp(pex, map, sstep(EN.ivo, 400, ph));
  return map;
}


/* ---------- Atmosphäre (Standard) ---------- */
function atm(ft) { const h = ft * 0.3048, T = 288.15 - 0.0065 * h, p = 101325 * Math.pow(T / 288.15, 5.2559); return { T: T, p: p, rho: p / (287.05 * T), hg: p / 3386.39 }; }
const KT = 0.514444, FPM = 196.85, HP = 745.7, FT = 0.3048;

/* ---------- Propeller: zwei Blätter, 1,93 m, Blattelemente mit Strahltheorie, einmal gerechnet und in eine Tabelle gelegt ----------
   Winkel am Bezugsradius 30 Zoll: tief 14,6°, Segelstellung 80° (Kennblatt). phi = Anströmwinkel dort ohne induzierte Geschwindigkeit. */
const PR = { R: 0.965, B: 2, ref: 0.762, lo: 14.6, hi: 80, J: 1.9, chord: 0.150, pitch: 1.45 };
PR.S = PI * PR.R * PR.R;
const PST = [0.28, 0.4, 0.52, 0.64, 0.76, 0.87, 0.96].map(r => ({ r: r * PR.R, c: PR.chord * (r < 0.45 ? 0.72 + 0.62 * r : r > 0.8 ? 1 - 2.2 * (r - 0.8) : 1), tw: (Math.atan(PR.pitch / (TAU * r * PR.R)) - Math.atan(PR.pitch / (TAU * PR.ref))) / D2R }));
const PDR = 0.115 * PR.R;
function bladeCoef(a) {                                     // Auftrieb und Widerstand des Blattprofils, a in Grad ab der Nullauftriebsrichtung
  const s = Math.sin(a * D2R), c = Math.cos(a * D2R), lin = 0.1 * a, at = Math.abs(a), k = sstep(13, 20, at);
  return [lerp(lin, 1.1 * Math.sign(a) * Math.abs(2 * s * c), k), lerp(0.011 + 0.0085 * lin * lin, 1.6 * s * s + 0.02, k)];
}
function propPoint(phi, beta) {                             // Schub- und Momentbeiwert, bezogen auf 1/2 rho W² S (und R), W am Bezugsradius
  const V = Math.sin(phi * D2R), om = Math.cos(phi * D2R) / PR.ref; let kT = 0, kQ = 0;
  PST.forEach(p => {
    const ut = om * p.r, sg = PR.B * p.c / (TAU * p.r); let vi = 0, cl, cd, ph, W2;
    for (let i = 0; i < 40; i++) {
      ph = Math.atan2(V + vi, ut); W2 = (V + vi) * (V + vi) + ut * ut; const q = bladeCoef(beta + p.tw + 3 - ph / D2R); cl = q[0]; cd = q[1];
      const dT = sg * W2 * (cl * Math.cos(ph) - cd * Math.sin(ph)), F = clamp(6 * (1 - p.r / PR.R) + 0.15, 0.2, 1), den = 4 * F * Math.max(Math.abs(V + vi), 0.03);
      vi = clamp(vi + 0.3 * (dT / den - vi), -0.45 * V, 0.6);
    }
    const da = PR.B * p.c * PDR / PR.S * W2; kT += da * (cl * Math.cos(ph) - cd * Math.sin(ph)); kQ += da * (cl * Math.sin(ph) + cd * Math.cos(ph)) * p.r / PR.R;
  });
  return [kT, kQ];
}
const PT = { nf: 46, nb: 34, t: null };
function propTab() { if (PT.t) return; PT.t = []; for (let i = 0; i < PT.nf; i++) for (let j = 0; j < PT.nb; j++) PT.t.push(propPoint(90 * i / (PT.nf - 1), lerp(PR.lo - 2, PR.hi + 4, j / (PT.nb - 1)))); }
/* Schub (N) und aufgenommenes Drehmoment (Nm) bei Fahrt V (m/s), Drehzahl und Blattwinkel. Negatives Moment: der Fahrtwind treibt den Motor. */
function prop(V, rpm, beta, rho) {
  propTab(); const u = rpm / 60 * TAU * PR.ref, W2 = V * V + u * u; if (W2 < 1e-6) return { T: 0, Q: 0 };
  const f = clamp(Math.atan2(V, u) / D2R / 90, 0, 1) * (PT.nf - 1), b = clamp((beta - PR.lo + 2) / (PR.hi - PR.lo + 6), 0, 1) * (PT.nb - 1), i = Math.min(PT.nf - 2, f | 0), j = Math.min(PT.nb - 2, b | 0), a = f - i, c = b - j;
  const g = k => lerp(lerp(PT.t[i * PT.nb + j][k], PT.t[i * PT.nb + j + 1][k], c), lerp(PT.t[(i + 1) * PT.nb + j][k], PT.t[(i + 1) * PT.nb + j + 1][k], c), a), q = 0.5 * rho * W2 * PR.S;
  return { T: q * g(0), Q: q * PR.R * g(1) };
}

/* ---------- Motorleistung ---------- */
const RPM_MAX = 2600, MAP_MAX = 38, P_MAX = 220 * HP, Q_MAX = P_MAX / (RPM_MAX / 60 * TAU), Q_FRIC = 42, Q_MOT = 135;        // Reibung des laufenden Motors; Schleppmoment des toten Motors (geeicht: Windmühle kostet 200 ft/min)
const motQ = rpm => Q_MOT * (0.4 + 0.6 * rpm / RPM_MAX);
const PR_T = 2.62;                                          // grösstes Druckverhältnis des Laders bei 2600 RPM (Lehrwert): 38 inHg bis etwa 19 500 ft
const PFT = [[0.55, 0], [0.62, 0.25], [0.7, 0.55], [0.8, 0.78], [0.9, 0.9], [1.0, 0.955], [1.1, 0.99], [1.17, 1.0], [1.3, 0.985], [1.4, 0.96], [1.6, 0.86], [1.9, 0.5], [2.2, 0]];
const EGTT = [[0.6, 0.8], [0.8, 0.93], [0.95, 0.99], [1.0, 1.0], [1.1, 0.975], [1.2, 0.94], [1.38, 0.86], [1.6, 0.78], [2, 0.65]];
const CHTT = [[0.6, 0.7], [0.8, 0.88], [0.95, 0.97], [1.05, 1.0], [1.15, 0.97], [1.38, 0.86], [1.6, 0.78], [2, 0.7]];
const PHI_RICH = 1.38, PF0 = tab(PFT, PHI_RICH), THR_IDLE = 0.012, THR_1000 = 0.05, FF_MAX = 26, INERT = 2.4;
/* Ladedruck bei gegebenem Gashebel: der Regler hält ihn, solange der Lader genug Druck liefert. wg = Stellung des Wastegates (1 = zu) */
function mapOf(thr, rpm, hg, turbo) {
  const want = 9 + (MAP_MAX - 9) * Math.pow(thr, 0.8), prm = 1 + (PR_T - 1) * Math.pow(clamp(rpm / RPM_MAX, 0, 1.05), 1.4) * (turbo === false ? 0 : 1), max = hg * prm * 0.985, m = Math.min(want, max);
  return { map: m, wg: prm > 1.02 ? clamp((Math.max(m / 0.985, hg) / hg - 1) / (prm - 1), 0, 1) : 0, short: want > max + 0.3 };
}

/* ---------- Flug: Beiwerte, geeicht an Steigraten und VMCA aus Flughandbuch und Datenblatt ---------- */
const AC = { m: 2155, S: 19.39, b: 11.85, arm: 1.90, CD0: 0.0218, K: 0.0842, gear: 0.0185, f25: 0.0105, f40: 0.0155, cowl: 0.0012, CYb: -0.62, CYd: 0.130, Cnb: 0.075, Cnd: -0.0610, dMax: 28, dArm: 0.62, CDr: 0.0036 };          // CDr: Widerstand des ausgeschlagenen Seitenruders bei 14°
/* Kräfte und Momente im stationären Flug. T = [links, rechts] in N, v TAS m/s, bank in Grad (+ = rechter Flügel tief), rud -1 … 1 (+ = rechtes Pedal) */
function polar(E, q, v, beta) {
  const W = AC.m * 9.81, CL = W / (q * AC.S), f = E.flap, fl = f <= 25 ? AC.f25 * f / 25 : lerp(AC.f25, AC.f40, (f - 25) / 15);
  const CD = AC.CD0 + AC.K * CL * CL + AC.gear * E.gear + fl + AC.cowl * (E.e[0].cowl + E.e[1].cowl) + 0.55 * beta * beta + AC.CDr * Math.pow((E.rud || 0) / 14, 2);
  return { CL: CL, D: q * AC.S * CD };
}
/* Hebelarm des Schubs: bei grossem Anstellwinkel trägt das abwärts laufende Blatt mehr. Gegenlaufend liegt es bei beiden Motoren innen. */
function arms(CL, same) { const d = AC.dArm * clamp(CL, 0, 1.6) * 0.18; return [AC.arm - d, AC.arm + (same ? d : -d)]; }
/* Schiebewinkel, der sich bei gegebenem Seitenruder einstellt; positives beta = Wind von rechts. N > 0 giert nach rechts. */
function yawMoment(T, CL, same) { const a = arms(CL, same); return T[0] * a[0] - T[1] * a[1]; }
/* Seitenruder (Grad), das bei Querlage bank ohne Drehung nötig ist, und der Schiebewinkel dazu */
function rudderFor(N, q, bank) {
  const W = AC.m * 9.81, y = W * Math.sin(bank * D2R) / (q * AC.S), n = N / (q * AC.S * AC.b);
  /* Seitenkraft: y + CYb b - CYd d = 0; Gieren: n + Cnb b - Cnd' d = 0, d > 0 = Ruder nach rechts (rechtes Pedal), giert nach rechts */
  const A = AC.CYb, B = -AC.CYd, C = AC.Cnb, D = -AC.Cnd, det = A * D - B * C, b = (-y * D + n * B) / det, d = (-n * A + y * C) / det;
  return { d: d / D2R, b: b / D2R };
}
/* Kleinste Geschwindigkeit (KIAS), bei der volles Seitenruder den Ausfall von Motor dead noch ausgleicht */
function vmca(o) {
  o = o || {}; const A = atm(o.alt || 0), dead = o.dead || 0, live = 1 - dead, bank = (dead === 0 ? 1 : -1) * (o.bank == null ? 5 : o.bank);
  for (let k = 45; k < 140; k += 0.25) {
    const q = 0.5 * 1.225 * k * k * KT * KT, v = k * KT * Math.sqrt(1.225 / A.rho), T = [0, 0], full = steadyProp(v, o.map || MAP_MAX, 2600, A);
    T[live] = full.T; T[dead] = o.feather ? prop(v, 0, PR.hi, A.rho).T : windmill(v, A.rho).T;
    const CL = AC.m * 9.81 / (q * AC.S), r = rudderFor(yawMoment(T, CL, o.same), q, bank);
    if (Math.abs(r.d) <= AC.dMax) return k;
  }
  return 140;
}
/* Gleichgewicht am Regler: Blattwinkel, der die Leistung bei der Drehzahl aufnimmt */
function engQ(map, burn) { return (Q_MAX + Q_FRIC) * clamp((map - 5) / (MAP_MAX - 5), 0, 1.1) * burn; }
function steadyProp(v, map, rpm, A) { const Q = engQ(map, 1) - Q_FRIC * rpm / RPM_MAX; let lo = PR.lo, hi = 60; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (prop(v, rpm, m, A.rho).Q < Q) lo = m; else hi = m; } const p = prop(v, rpm, lo, A.rho); return { T: p.T, Q: p.Q, beta: lo }; }
/* mitdrehender Propeller am toten Motor, Blätter am kleinen Anschlag */
function windmill(v, rho) { let lo = 0, hi = 2600; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (-prop(v, m, PR.lo, rho).Q > motQ(m)) lo = m; else hi = m; } return { rpm: lo, T: prop(v, lo, PR.lo, rho).T }; }

/* ---------- Zustand ---------- */
const LOADS = { bcn: 3, nav: 4, strobe: 4, land: 9, pitot: 13, avionics: 14, propheat: 20 };         // Ampere bei 28 V, Lehrwerte
const ALT_A = 85, TANK = 231;                                                                       // Generator, ausfliegbare Liter je Seite (61 US gal)
const GEAR_T = 6.5;                                                                                 // Sekunden für Ein- oder Ausfahren
function newEng() { return { thr: 0, prop: 1, mix: 0, cowl: 1, sel: 'ON', mag: 'OFF', starter: false, pump: false, fail: false, running: false, rpm: 0, beta: PR.lo, map: 29.9, wg: 0, short: false, T: 0, Q: 0, hp: 0, phi: 0, prime: 0, cut: 0, crankT: 0, ff: 0, tit: 59, cht: 59, oilT: 59, oilP: 0, th: 0, alt: false, altFail: false, altOn: false, amps: 0, vacFail: false, feathered: false, lock: true, turbo: 0 }; }
function newState() {
  return {
    e: [newEng(), newEng()], fly: false, ias: 0, iasT: 100, alt: 0, vs: 0, tas: 0, beta: 0, bank: 0, bankT: 0, hdg: 0, pit: 0, rate: 0, loss: 0, lossT: 0, ctrl: 'auto', same: false, oat: 15, altHold: false, fullTurbo: true, dist: 0,
    master: false, volts: 0, amps: 0, bat: 0.92, load: 0, lowBus: false, suction: 0, fuelL: 180, fuelR: 180,
    sw: { bcn: false, nav: false, strobe: false, land: false, pitot: false, avionics: false, propheat: false },
    gear: 1, gearSel: 'DN', gearKnob: false, hydFail: false, gearMove: false, horn: false, gearRed: false,
    flap: 0, flapTo: 0, flapMoving: false, pitch: 0, roll: 0, yaw: 0, trim: 0, brake: false, doors: false, cabinHeat: false, boots: false, bootT: 0, bootP: 0,
    seq: null, note: null, noteN: 0, res: {}, t: 0
  };
}
function say(E, k, v) { E.note = { k: k, v: v || null }; E.noteN++; }
/* laufender Motor im Leerlauf am Boden */
function warmEng(e, thr) { Object.assign(e, { thr: thr == null ? THR_1000 : thr, prop: 1, mix: 1, cowl: 1, sel: 'ON', mag: 'BOTH', starter: false, fail: false, running: true, rpm: 1100, beta: PR.lo, cht: 300, oilT: 150, oilP: 50, tit: 1150, alt: true, altFail: false, vacFail: false, feathered: false, lock: false, phi: PHI_RICH, pump: false }); return e; }
function warmGround(E) { E.fly = false; E.ias = E.tas = E.vs = E.alt = 0; E.beta = E.bank = E.bankT = E.loss = E.lossT = 0; E.gear = 1; E.gearSel = 'DN'; E.gearKnob = false; E.e.forEach(e => warmEng(e)); E.master = true; E.sw.bcn = true; settle(E, 3); return E; }
/* stetiger Flug: p = { ias, alt, thr, rpm, flap, gear, dead, feather } */
function warmFlight(E, p) {
  p = p || {}; E.fly = true; E.ias = E.iasT = p.ias || 100; E.alt = p.alt == null ? 5000 : p.alt; E.altHold = p.hold !== false; E.gear = p.gear ? 1 : 0; E.gearSel = p.gear ? 'DN' : 'UP'; E.gearKnob = false; E.hydFail = false; E.flap = E.flapTo = p.flap || 0;
  E.beta = E.bank = E.bankT = E.loss = E.lossT = 0; E.yaw = 0; E.ctrl = p.ctrl || 'auto'; E.master = true; E.sw.bcn = E.sw.strobe = E.sw.nav = E.sw.avionics = true;
  E.e.forEach((e, i) => { warmEng(e, p.thr == null ? 0.7 : p.thr); e.cowl = p.cowl || 0; e.prop = p.prop == null ? 1 : p.prop; e.rpm = lerp(1900, 2600, clamp((e.prop - 0.1) / 0.9, 0, 1)); e.beta = 26; if (p.dead === i) { e.fail = true; e.running = false; e.rpm = 1800; if (p.feather) { e.prop = 0; e.beta = PR.hi; e.rpm = 0; e.feathered = true; e.thr = 0; e.mix = 0; e.mag = 'OFF'; e.alt = false; e.sel = 'OFF'; } } });
  E.warm = true; settle(E, 6); E.warm = false; return E;
}
function settle(E, s) { const a = E.alt, l = E.fuelL, r = E.fuelR, b = E.bat; for (let i = 0; i < s * 60; i++) stepSim(E, 1 / 60); E.alt = a; E.fuelL = l; E.fuelR = r; E.bat = b; }
const propRpm = lever => lerp(1900, 2600, clamp((lever - 0.1) / 0.9, 0, 1));          // Bereich des Reglers (Lehrwert); unter 0.08 liegt FEATHER

/* ---------- Abläufe: [Warten in Sekunden oder Bedingung, Handlung, Meldung, Zeitlimit] ---------- */
const SIDE = ['Left', 'Right'];
const SEQ = {
  start: [
    [0, E => { E.master = true; E.sw.bcn = true; E.e.forEach(e => { e.fail = false; }); }, 'st1'],
    [1.4, E => { const e = E.e[E.si = 0]; Object.assign(e, { sel: 'ON', thr: 0.14, prop: 1, mix: 1, cowl: 1, pump: true }); }, 'st2'],
    [2.2, E => { const e = E.e[0]; e.pump = false; e.mag = 'BOTH'; e.starter = true; e.crankT = 0; }, 'st3'],
    [E => E.e[0].running && E.e[0].rpm > 600, E => { E.e[0].starter = false; E.e[0].alt = true; E.e[0].thr = THR_1000; }, 'st4', 9],
    [2.4, E => { const e = E.e[1]; Object.assign(e, { sel: 'ON', thr: 0.14, prop: 1, mix: 1, cowl: 1, pump: true }); }, 'st5'],
    [2.2, E => { const e = E.e[1]; e.pump = false; e.mag = 'BOTH'; e.starter = true; e.crankT = 0; }, null],
    [E => E.e[1].running && E.e[1].rpm > 600, E => { E.e[1].starter = false; E.e[1].alt = true; E.e[1].thr = THR_1000; }, 'st6', 9],
    [2, null, 'st7']
  ],
  runup: [
    [0, E => { E.brake = true; E.e.forEach(e => { e.thr = 0.40; e.prop = 1; e.mix = 1; }); }, 'ru1'],
    [5, E => { E.res.r0 = E.e[0].rpm; E.res.q0 = E.e[0].oilP; E.e.forEach(e => { e.prop = 0; }); }, 'ru2'],
    [1.1, E => { E.res.r1 = E.e[0].rpm; E.e.forEach(e => { e.prop = 1; }); }, 'ru3'],
    [6, E => { E.res.b = E.e[0].rpm; E.e.forEach(e => { e.mag = 'R'; }); }, 'ru4'],
    [4, E => { E.res.r = E.res.b - E.e[0].rpm; E.e.forEach(e => { e.mag = 'BOTH'; }); }, null],
    [6, E => { E.res.b = E.e[0].rpm; E.e.forEach(e => { e.mag = 'L'; }); }, 'ru5'],
    [4, E => { E.res.l = E.res.b - E.e[0].rpm; E.e.forEach(e => { e.mag = 'BOTH'; }); }, 'ru6'],
    [3, E => { E.e.forEach(e => { e.thr = THR_1000; }); }, 'ru7']
  ],
  stop: [
    [0, E => { E.e.forEach(e => { e.thr = THR_1000; e.prop = 1; e.pump = false; }); E.sw.avionics = false; }, 'sd1'],
    [2.5, E => { E.e.forEach(e => { e.mix = 0; }); }, 'sd2'],
    [E => E.e[0].rpm < 1 && E.e[1].rpm < 1, E => { E.e.forEach(e => { e.mag = 'OFF'; e.alt = false; }); }, 'sd3', 14],
    [1.5, E => { E.master = false; for (const k in E.sw) E.sw[k] = false; }, 'sd4']
  ],
  /* Motorausfall im Steigflug: ausfallen, halten, prüfen, Segelstellung, sichern */
  oei: [
    [0, E => { E.e[0].fail = true; }, 'oe1'],
    [3.5, E => { E.ctrl = 'auto'; E.e.forEach(e => { e.mix = 1; e.prop = 1; e.thr = 1; }); E.flapTo = 0; E.gearSel = 'UP'; }, 'oe2'],
    [4, E => { E.e[0].thr = 0; }, 'oe3'],
    [3, E => { E.e[0].prop = 0; }, 'oe4'],
    [E => E.e[0].feathered, E => { Object.assign(E.e[0], { mix: 0, cowl: 0, sel: 'OFF', mag: 'OFF', alt: false, pump: false }); E.e[1].cowl = 0.5; }, 'oe5', 14],
    [4, null, 'oe6']
  ],
  unfeather: [
    [0, E => { const e = E.e[0]; e.fail = false; Object.assign(e, { sel: 'ON', pump: true, thr: 0.16, mix: 1, mag: 'BOTH', prop: 0.5 }); }, 'uf1'],
    [1.6, E => { E.e[0].starter = true; E.e[0].crankT = 0; }, 'uf2'],
    [E => E.e[0].running && E.e[0].rpm > 900, E => { E.e[0].starter = false; E.e[0].pump = false; }, 'uf3', 16],
    [4, E => { E.e[0].alt = true; E.e[0].prop = E.e[1].prop; E.e[0].thr = 0.45; }, 'uf4'],
    [5, E => { E.e[0].thr = E.e[1].thr; }, 'uf5']
  ]
};
function runSeq(E, name) {
  const run = E.e[0].running && E.e[1].running;
  if (name === 'runup' && (!run || E.fly)) { say(E, E.fly ? 'needground' : 'needrun'); return false; }
  if (name === 'start' && (run || E.fly)) return false;
  if (name === 'stop' && E.fly) { say(E, 'needground'); return false; }
  if (name === 'oei' && !E.fly) { say(E, 'needfly'); return false; }
  if (name === 'unfeather' && !(E.fly && E.e[0].feathered)) { say(E, 'needfeather'); return false; }
  E.seq = { name: name, i: 0, t: 0 }; E.res = {}; return true;
}
function seqStep(E, dt) {
  const q = E.seq; if (!q) return; const st = SEQ[q.name][q.i]; if (!st) { E.seq = null; return; }
  q.t += dt; const ok = typeof st[0] === 'number' ? q.t >= st[0] : st[0](E);
  if (!ok) { if (st[3] && q.t > st[3]) { E.e.forEach(e => { e.starter = false; }); E.seq = null; say(E, 'abort'); } return; }
  if (st[1]) st[1](E); if (st[2]) say(E, st[2], Object.assign({}, E.res));
  q.i++; q.t = 0; if (q.i >= SEQ[q.name].length) E.seq = null;
}

/* ---------- Ein Rechenschritt ---------- */
function stepEng(E, i, dt, A, v) {
  const e = E.e[i], bus = E.bus, own = i ? 'fuelR' : 'fuelL', opp = i ? 'fuelL' : 'fuelR', tank = e.sel === 'ON' ? own : e.sel === 'XFEED' ? opp : null;
  const supply = !!tank && E[tank] > 0.05, pumpOn = e.pump && bus, press = supply && (e.rpm > 60 || pumpOn) && !e.fail;
  if (pumpOn && supply && e.mix > 0.5 && !e.running) e.prime = Math.min(1, e.prime + dt * 0.6);
  const nMag = e.mag === 'BOTH' ? 2 : e.mag === 'OFF' ? 0 : 1, fIgn = nMag === 2 ? 1 : nMag ? (e.mag === 'L' ? 0.93 : 0.94) : 0;
  let phi = e.mix < 0.06 ? 0 : PHI_RICH * Math.pow(e.mix, 0.6);
  if (!press || !phi) { e.cut += dt; phi = e.cut > 0.35 ? 0 : e.phi; } else e.cut = 0;
  e.phi = phi; const burn = phi > 0 ? tab(PFT, phi) / PF0 : 0;
  if (e.starter && bus) { e.crankT += dt; if (e.rpm < 130) e.rpm = Math.min(130, e.rpm + 420 * dt); }
  if (!e.running && e.rpm > 90 && fIgn && burn > 0.3 && (e.crankT > 0.9 || !e.starter) && (e.prime > 0.15 || e.crankT > 3 || e.rpm > 700)) e.running = true;
  if (e.running) e.prime = Math.max(0, e.prime - dt * 0.5);
  const thr = Math.max(e.thr, THR_IDLE), mp = mapOf(thr, e.running ? e.rpm : 0, A.hg, e.running && E.fullTurbo);
  const mapTo = e.running ? mp.map : e.rpm < 20 ? A.hg : Math.min(A.hg, A.hg * (0.35 + 0.65 * Math.sqrt(thr)) + (1 - e.rpm / 2600) * 2);       // toter Motor: höchstens Umgebungsdruck
  e.map += (mapTo - e.map) * Math.min(1, dt / 0.45); e.wg = e.running ? mp.wg : 0; e.short = e.running && mp.short; e.turbo += ((e.running ? e.map / A.hg * e.rpm / RPM_MAX : 0) - e.turbo) * Math.min(1, dt / 0.8);
  /* Regler: hält die Drehzahl über den Blattwinkel; Hebel ganz hinten = Segelstellung, sperrt unter 800 RPM (Fliehkraftriegel) */
  const feath = e.prop < 0.08, rs = propRpm(e.prop);
  if (feath) { if (e.rpm > 800 || e.beta > 24) e.beta = Math.min(PR.hi, e.beta + dt * 11 ); }
  else if (e.rpm > 300 || e.beta <= PR.lo + 0.01 || e.starter) { const rt = clamp((e.rpm - rs) * 0.045, -14, 11); if (e.rpm > 700 || e.starter || e.beta > 24) e.beta = clamp(e.beta + rt * dt * (e.beta > 60 ? 0.9 : 1), PR.lo, PR.hi); }
  /* Drehmoment */
  const Qi = e.running ? engQ(e.map, burn * fIgn) : 0, p = prop(v, e.rpm, e.beta, A.rho), fr = e.running ? Q_FRIC * (0.45 + 0.55 * e.rpm / RPM_MAX) : motQ(e.rpm), sub = Qi - p.Q - (e.rpm > 0.5 ? fr : Math.min(fr, Math.max(0, -p.Q)));
  const held = e.starter && bus && e.rpm <= 130 && !e.running;
  if (!held) e.rpm = Math.max(0, e.rpm + sub / INERT / TAU * 60 * dt * (E.warm ? 1 : 0.55));
  if (!e.running && e.rpm < 40 && !held && e.beta > 60) e.rpm = Math.max(0, e.rpm - 60 * dt);
  if (e.running && ((e.rpm < 380 && !e.starter) || (Qi <= 0 && e.cut > 0.35) || !fIgn)) e.running = false;
  e.lock = e.rpm < 800; e.feathered = e.beta > PR.hi - 1.5 && e.rpm < 60; e.T = p.T; e.Q = p.Q; e.hp = Math.max(0, (Qi - Q_FRIC * e.rpm / RPM_MAX) * e.rpm / 60 * TAU / HP); e.nMag = nMag; e.supply = supply; e.press = press;
  e.deto = e.running && e.hp > 165 && phi > 0.85 && phi < 1.12;
  /* Temperaturen in °F, Öldruck in psi, Durchfluss in gal/h */
  const lag = (k, to, tau) => { e[k] += (to - e[k]) * Math.min(1, dt / (E.warm ? tau * 0.15 : tau)); }, amb = A.T * 1.8 - 459.7, pw = clamp(e.hp / 220, 0, 1.1), cool = E.fly ? 0.75 + 0.3 * clamp(E.ias / 120, 0, 1.3) : 0.72, cf = 1 + 0.16 * e.cowl;
  lag('tit', e.running ? amb + (980 + 780 * Math.pow(pw, 0.32)) * tab(EGTT, phi || 1) : amb, e.running ? 1.8 : 20);
  lag('cht', e.running ? amb + (150 + 235 * Math.pow(pw, 0.6) * tab(CHTT, phi || 1) / 0.86) / cool / cf * 1.02 : amb, e.running ? 24 : 160);
  lag('oilT', e.running ? amb + 95 + 65 * Math.sqrt(pw) : amb, e.running ? 50 : 300);
  lag('oilP', e.rpm > 40 ? clamp((14 + 52 * Math.pow(e.rpm / RPM_MAX, 0.6)) * (1.15 - 0.0012 * (e.oilT - 60)), 0, 78) : 0, 0.9);
  lag('ff', e.running ? FF_MAX * (e.map / MAP_MAX) * (e.rpm / RPM_MAX) * phi / PHI_RICH + 0.7 : 0, 0.5);
  if (tank) E[tank] = Math.max(0, E[tank] - e.ff * 3.785 / 3600 * dt * 20);                       // Verbrauch 20-fach beschleunigt
}
function stepSim(E, dt) {
  E.t += dt; seqStep(E, dt); E.bus = E.master && (E.bat > 0.02 || E.e.some(e => e.altOn));
  const A = atm(E.alt), v = E.fly ? E.ias * KT * Math.sqrt(1.225 / A.rho) : 0; E.tas = v / KT; E.hg = A.hg;
  for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) stepEng(E, i, dt / 2, A, v);
  E.e.forEach((e, i) => { if (e.running && !e.supply && !(E.note && E.note.k === 'starve')) say(E, 'starve', { i: i }); });
  /* Flug */
  if (E.fly) {
    E.ias += clamp(E.iasT - E.ias, -4 * dt, 4 * dt); const q = 0.5 * 1.225 * E.ias * E.ias * KT * KT, T = [E.e[0].T, E.e[1].T], pl = polar(E, q, v, E.beta * D2R), N = yawMoment(T, pl.CL, E.same); E.CL = pl.CL; E.N = N;
    /* Querlage ohne Schieben und nötiges Ruder */
    const n = N / (q * AC.S * AC.b), d0 = -n / -AC.Cnd, bk = Math.asin(clamp(q * AC.S * AC.CYd * d0 / (AC.m * 9.81), -0.3, 0.3)) / D2R; E.need = d0 / D2R; E.zero = bk;
    if (E.ctrl === 'auto') { const b = clamp(bk, -5, 5), r = rudderFor(N, q, Math.abs(E.need) > AC.dMax ? Math.sign(E.need) * 5 : b); E.bankT += (clamp(Math.abs(E.need) > AC.dMax ? Math.sign(E.need) * 5 : b, -5, 5) - E.bankT) * Math.min(1, dt / 0.7); E.yaw += (clamp(r.d / AC.dMax, -1, 1) - E.yaw) * Math.min(1, dt / 0.45); }
    if (E.ctrl === 'bank') { E.bankT = E.bankSet || 0; E.yaw += (clamp(rudderFor(N, q, E.bankT).d / AC.dMax, -1, 1) - E.yaw) * Math.min(1, dt / 0.45); }          // Querlage vorgegeben, das Seitenruder hält den Kurs
    const d = E.yaw * AC.dMax * D2R, bEq = clamp((-n - -AC.Cnd * d) / AC.Cnb / D2R, -32, 32);
    /* Das Gieren stellt sich mit dem Schieben ein; der Wind von der Seite dreht die Bahn */
    E.beta += (bEq - E.beta) * Math.min(1, dt / 1.1);
    const lim = Math.abs(rudderFor(N, q, Math.sign(E.need) * 5).d), out = (lim > AC.dMax * 1.03 && Math.abs(E.yaw) > 0.97 && Math.abs(E.beta) > 7) || Math.abs(E.beta) > 15; E.lim = lim; E.lossT = out ? Math.sign(-E.beta) * 38 : 0; E.loss += (E.lossT - E.loss) * Math.min(1, dt / (out ? 2.6 : 1.2));
    E.bank += (E.bankT + E.loss - E.bank) * Math.min(1, dt / 0.6);
    const side = (AC.m * 9.81 * Math.sin(E.bank * D2R) + q * AC.S * (AC.CYb * E.beta * D2R - AC.CYd * d)) / (AC.m * v); E.rate = side / D2R; E.hdg = mod(E.hdg + E.rate * dt, 360);
    E.rud = E.yaw * AC.dMax; E.out = out;
    const roc = ((T[0] + T[1]) * v - pl.D * v) / (AC.m * 9.81); E.roc = roc * FPM; E.vs += (E.roc - E.vs) * Math.min(1, dt / 0.8);
    if (!E.altHold) E.alt = clamp(E.alt + E.vs / 60 * dt, 500, 25000);
    E.pit = pl.CL / 0.092 - 3.2 - E.flap * 0.11 + clamp(roc / v, -0.3, 0.3) / D2R; E.dist += v * dt;
    E.stall = E.ias < lerp(67, 61, clamp(E.flap / 40, 0, 1));
  } else { E.rud = E.yaw * AC.dMax; E.rate = 0; E.out = false; E.vs = E.roc = 0; E.stall = false; }
  /* Fahrwerk: elektrisch angetriebene Hydraulikpumpe, keine Verriegelung oben (der Druck hält es), Notausfahren durch Schwerkraft */
  E.gearMove = false; const g0 = E.gear, squat = !E.fly;
  if (E.gearKnob || E.hydFail) { const lim = E.ias > 85 && E.fly ? 0.93 : 1; if (E.gear < lim && (E.gearKnob || E.hydFail)) E.gear = Math.min(lim, E.gear + dt / 7.5); }
  else if (E.gearSel === 'UP' && !squat && E.gear > 0 && E.bus) { E.gear = Math.max(0, E.gear - dt / GEAR_T); E.gearMove = true; }
  else if (E.gearSel === 'DN' && E.gear < 1 && E.bus) { E.gear = Math.min(1, E.gear + dt / GEAR_T); E.gearMove = true; }
  E.pumpRun = E.gearMove; E.gearRed = E.bus && ((E.gear > 0.001 && E.gear < 0.999)); E.gearGreen = E.bus && E.gear >= 0.999;
  const lowT = E.e.some(e => e.thr < 0.18); E.horn = E.bus && ((E.fly && lowT && E.gear < 0.999) || (squat && E.gearSel === 'UP') || (E.fly && E.flap > 26 && E.gear < 0.999));
  if (E.gear !== g0 && (E.gear === 0 || E.gear === 1)) say(E, E.gear ? 'gdn' : 'gup');
  /* Klappen elektrisch */
  E.flapMoving = false; if (E.flap !== E.flapTo && E.bus) { const d = E.flapTo - E.flap, s = 7 * dt; E.flap = Math.abs(d) <= s ? E.flapTo : E.flap + Math.sign(d) * s; E.flapMoving = true; }
  /* Elektrik: zwei Generatoren teilen sich die Last */
  let load = 0; if (E.bus) { load = 5 + (E.pumpRun ? 45 : 0) + (E.flapMoving ? 12 : 0); E.e.forEach(e => { load += e.pump ? 6 : 0; }); for (const k in LOADS) if (E.sw[k]) load += LOADS[k]; }
  const cap = E.e.map(e => (E.master && e.alt && !e.altFail && e.running ? clamp((e.rpm - 500) / 500, 0, 1) : 0) * ALT_A), sum = cap[0] + cap[1]; let chg = 0, volts = 0;
  if (E.bus) { if (sum >= load + 1) { chg = Math.min(sum - load, 2 + (1 - E.bat) * 60); volts = 28; } else { chg = sum - load; volts = 22.6 + 1.8 * E.bat + chg * 0.02; } if (E.e.some(e => e.starter)) volts -= 4.5; }
  E.load = load; E.amps += (chg - E.amps) * Math.min(1, dt / 0.25); E.bat = clamp(E.bat + chg * dt * 8 / (17 * 3600), 0, 1); E.volts += (volts - E.volts) * Math.min(1, dt / 0.25); E.lowBus = E.bus && E.volts < 25;
  E.e.forEach((e, i) => { const t = sum > 0 ? (load + Math.max(0, chg)) * cap[i] / sum : 0; e.amps += (Math.min(t, ALT_A) - e.amps) * Math.min(1, dt / 0.25); e.altOn = cap[i] > 5; });
  /* Enteisungsmatten: füllen sich für 6 Sekunden, dann saugt der Unterdruck sie wieder an (Lehrwerte, im Modell alle 12 Sekunden) */
  E.bootT = E.boots ? mod(E.bootT + dt, 12) : 0; const bp = E.boots && E.bootT < 6 && E.e.some(e => !e.vacFail && e.rpm > 900) ? 1 : 0; E.bootP += (bp - E.bootP) * Math.min(1, dt / 0.7);
  /* Unterdruck: jede Pumpe allein genügt */
  const vac = e => e.vacFail ? 0 : 5.0 * clamp(e.rpm / 1400, 0, 1); E.suction += (Math.max(vac(E.e[0]), vac(E.e[1])) - E.suction) * Math.min(1, dt / 0.6);
}
/* Steigrate (ft/min) im stationären Flug, zum Prüfen und für das Diagramm: o = { ias, alt, n (Motoren), feather, gear, flap, map } */
function rocOf(o) {
  const A = atm(o.alt || 0), k = o.ias || 88, q = 0.5 * 1.225 * k * k * KT * KT, v = k * KT * Math.sqrt(1.225 / A.rho), m = Math.min(o.map || MAP_MAX, o.turbo === false ? A.hg * 0.98 : A.hg * PR_T * 0.985), full = steadyProp(v, m, o.rpm || 2600, A);
  const T = [full.T, o.n === 1 ? (o.feather === false ? windmill(v, A.rho).T : prop(v, 0, PR.hi, A.rho).T) : full.T], CL = AC.m * 9.81 / (q * AC.S), F = { rud: o.n === 1 ? clamp(rudderFor(yawMoment(T, CL), q, -2.5).d, -28, 28) : 0, flap: o.flap || 0, gear: o.gear ? 1 : 0, e: [{ cowl: 0.5 }, { cowl: o.n === 1 ? 0 : 0.5 }] }, p = polar(F, q, v, o.n === 1 ? (o.level ? 4 * D2R : 0) : 0);
  return ((T[0] + T[1]) * v - p.D * v) / (AC.m * 9.81) * FPM;
}
