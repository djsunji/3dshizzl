/* C-130H Hercules, Teil 00: Rechenkern ohne Bild. Atmosphäre, Allison T56 mit fester Welle, Propeller 54H60 mit konstanter Drehzahl (Strahltheorie), NTS, Segelstellung und Umkehrschub,
   Auftrieb mit Propellerstrahl, Widerstand, Gieren bei Triebwerksausfall, Ladung und Schwerpunkt, Tanks, Hydraulik, Elektrik, Druckkabine, Start, Landung, Abwurf und die geführten Abläufe. Geprüft von pruefen.js.
   Veröffentlichte Werte: Länge 29,79 m, Spannweite 40,41 m, Fläche 162,1 m², Bezugstiefe 164,5 in mit Vorderkante bei Station 487,4, Drehmoment höchstens 19 600 in-lb, TIT höchstens 1083 °C, Blattwinkel 23° bis 92,5°, Umkehr -5° bis -8°,
   Höchstmasse 155 000 lb. Kurven dazwischen sind Lehrwerte. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
/* Tabelle [x, y] mit geraden Stücken */
const tab = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return lerp(L[i - 1][1], L[i][1], (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
const G0 = 9.81, KT = 0.5144, FT = 0.3048, LB = 0.45359;
/* fs(Station in Zoll) = Abstand von der Bugspitze in m */
const FS0 = 12, fs = s => (s - FS0) * 0.0254;
const AC = { S: 162.1, span: 40.41, dry: 34690, mtow: 70310, mlw: 58970, mac: 164.5 * 0.0254, lemac: fs(487.4), len: 29.79, tqMax: 19600, pTq: 3205, pTh: 3424, tit: 1083, gear: 13.54, rpm: 1020, R: 2.0575 };      // kg, m, m²; Leistung in kW: Grenze des Getriebes und Grenze der Temperatur auf Meereshöhe
/* Tanks: Name, Inhalt in kg, Schwerpunkt ab Bugspitze, Abstand von der Mitte */
const TK = [['1', 3950, 13.35, -14], ['2', 3626, 13.3, -7.2], ['3', 3626, 13.3, 7.2], ['4', 3950, 13.35, 14], ['aux-left', 2683, 13.7, -3.2], ['aux-right', 2683, 13.7, 3.2], ['external-left', 4010, 13.6, -7.6], ['external-right', 4010, 13.6, 7.6]];
const TANKS = TK.map(t => t[1]), FUELMAX = TANKS.reduce((a, b) => a + b, 0);
/* Ladung: sechs Paletten (463L, 2,24 m lang), eine davon auf der Rampe */
const PAL = [0, 1, 2, 3, 4].map(i => 7.35 + i * 2.32), PALR = 20.05, DRYARM = AC.lemac + 0.272 * AC.mac;
const newEng = () => ({ rpm: 0, tq: 0, tit: 15, ff: 0, beta: 92.5, thr: 0, vi: 0, p: 0, run: false, crank: false, light: 0, fail: false, fth: true, nts: false, oil: 0 });
function newState() {
  return { e: [0, 1, 2, 3].map(newEng), T: [18, 18, 18, 18], ntsOn: true, apu: 0, apuOn: false, gen: [true, true, true, true], apuGen: true, volts: 0, bat: true, hyd: [0, 0, 0], hydOn: [true, true, true], fuel: TANKS.map((m, i) => i < 4 ? m * 0.8 : 0), fuelX: 6, xfeed: false,
    fly: false, roll: false, dep: false, v: 0, M: 0, cas: 0, kTo: null, tas: 0, alt: 0, aTo: null, aRate: 9, alpha: 0, gz: 1, bank: 0, bankTo: 0, pit: 0, gam: 0, rr: 0, yaw: 0, buf: 0, man: 'level', aCmd: 4, auto: true, dirt: false,
    stX: 0, stY: 0, ped: 0, ail: 0, elv: 0, rud: 0, trim: 0, need: 0, cg: 0.25, load: 'pal', pal: [1, 1, 1, 0, 0, 0], palM: 2500, slide: 0, out: 0, fall: 0,
    flap: 0, flapTo: 0, gear: 1, gearTo: 1, brake: false, ramp: 0, rampTo: 0, adoor: 0, door: 0, doorTo: 0, sw: { nav: false, land: false, bcn: false, ice: false, green: false }, dist: 0, cabP: 101325, press: true,
    seq: null, note: null, noteN: 0, t: 0, warn: {}, rad: 0, om: 0, D: null, Th: 0, L: 0, cl: 0, blow: 1, yawM: 0 };
}
function say(E, k, v) { E.note = { k: k, v: v }; E.noteN++; }

/* ---------- Atmosphäre (ISA) und Fahrten ---------- */
const isaT = h => h < 11000 ? 288.15 - 0.0065 * h : 216.65;
const isaP = h => h < 11000 ? 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6);
const isaRho = h => isaP(h) / (287.05 * isaT(h));
const sound = h => Math.sqrt(1.4 * 287.05 * isaT(h));
const altOfP = p => { let a = 0, b = 15000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (isaP(m) > p) a = m; else b = m; } return (a + b) / 2; };
const casOf = (v, h) => { const M = v / sound(h), q = (Math.pow(1 + 0.2 * M * M, 3.5) - 1) * isaP(h) / 101325; return 340.294 * Math.sqrt(5 * (Math.pow(q + 1, 1 / 3.5) - 1)); };
const tasOf = (c, h) => { let a = 0, b = 320; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (casOf(m, h) < c) a = m; else b = m; } return (a + b) / 2; };

/* ---------- Propeller: vier Blätter, 4,115 m ---------- */
const DISC = PI * AC.R * AC.R, tipW = AC.rpm / 60 * TAU;
const propEff = v => tab([[0, 0.62], [40, 0.72], [80, 0.80], [140, 0.86], [175, 0.85], [200, 0.78]], v);          // Güte: Rest nach Abzug von Profilwiderstand und Drall; der Strahlverlust kommt aus vi
/* Schub in N und Zusatzgeschwindigkeit in der Scheibe aus der Wellenleistung in W: P·g = T·(V + vi), T = 2·ρ·A·vi·(V + vi) */
function propOf(P, v, rho) { const q = P * (propEff(v) + 0.045); if (q <= 0) return { T: 0, vi: 0 }; let a = 0, b = 90; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, u = v + m; if (2 * rho * DISC * m * u * u < q) a = m; else b = m; } const vi = (a + b) / 2; return { T: 2 * rho * DISC * vi * (v + vi), vi: vi }; }
/* Blattwinkel bei 75 % des Halbmessers: Anströmwinkel plus Anstellwinkel aus der Blattbelastung */
function betaOf(T, v, vi, rho) { const w = 0.75 * AC.R * tipW, u = v + vi, W2 = w * w + u * u; return Math.atan2(u, w) / D2R + 1.5 + T / (0.5 * rho * W2 * 4.2) * 18; }
const LPS = 23, FEATH = 92.5, REVB = -7;                                                                                   // Anschläge des Blattwinkels
/* Schubhebel in Grad wie am Quadranten: 0 volle Umkehr, 18 Leerlauf am Boden, 34 Leerlauf im Flug (Anschlag), 90 Startleistung */
const QUAD = { rev: 0, gi: 18, fi: 34, max: 90 };
const pAvail = (h, M) => AC.pTh * Math.pow(isaP(h) / 101325, 0.80) * (1 + 0.35 * M * M);                                  // Temperaturgrenze
const xOf = T => clamp((T - QUAD.fi) / (QUAD.max - QUAD.fi), 0, 1);

/* ---------- Auftrieb und Widerstand. flap 0 bis 1; blow = Faktor des Propellerstrahls ---------- */
const clMax = f => tab([[0, 1.55], [0.5, 2.25], [1, 2.6]], f), clAt = (a, f, bl) => Math.min((0.30 + 0.62 * f + 0.092 * a) * bl, clMax(f) * bl), alFor = (cl, f, bl) => (cl / bl - 0.30 - 0.62 * f) / 0.092;
const BLK = 0.40;                                                                                                            // Anteil der Fläche im Strahl
function blowOf(E, v) { let s = 0; E.e.forEach(e => { const w = v + 1.75 * Math.max(0, e.vi) * (e.thr > 0 ? 1 : 0); s += (w * w) / Math.max(v * v, 400) - Math.min(1, v * v / 400); }); return 1 + BLK / 4 * clamp(s, 0, 8) * 0.75; }
const vStall = (m, f, bl) => Math.sqrt(2 * m * G0 / (1.225 * AC.S * clMax(f) * bl)) / KT;                                 // in kt CAS
const CD0 = 0.0245, KI = 1 / (PI * 10.08 * 0.82);
const cdParts = (E, cl) => ({ par: CD0, ind: KI * cl * cl, add: 0.028 * E.flap + 0.055 * E.flap * E.flap + 0.021 * E.gear + 0.007 * E.ramp + 0.004 * E.adoor + 0.0012 * Math.abs(E.rud) / 10 });

/* ---------- Masse und Schwerpunkt ---------- */
const fuelOf = E => E.fuel.reduce((a, b) => a + b, 0), loadOf = E => E.load === 'pal' ? E.pal.reduce((s, p) => s + p, 0) * E.palM : E.load === 'seat' ? 64 * 110 : 0, massOf = E => AC.dry + fuelOf(E) + loadOf(E);
/* Palette 6 steht auf der Rampe; eine gleitende Palette bewegt sich mit E.slide nach hinten */
const palPos = (E, i) => (i < 5 ? PAL[i] : PALR) + (i === E.slideI ? E.slide : 0);
function armOf(E) { let s = AC.dry * DRYARM; E.fuel.forEach((f, i) => { s += f * TK[i][2]; }); if (E.load === 'pal') E.pal.forEach((p, i) => { if (p) s += E.palM * palPos(E, i); }); else if (E.load === 'seat') s += loadOf(E) * 12.6; return s / massOf(E); }
const cgOf = E => (armOf(E) - AC.lemac) / AC.mac, CGF = 0.15, CGA = 0.30, stOf = d => d / 0.0254 + FS0;
/* Verbrauch: zuerst Aussentanks, dann Zusatztanks, zuletzt die Haupttanks. So hält der Kraftstoff in den Flügeln der Biegung entgegen */
const BURN = [[6, 7], [4, 5]];
function burn(E, q) { for (const g of BURN) { const m = g.reduce((s, i) => s + E.fuel[i], 0), k = m > 0 ? Math.min(1, q.reduce((a, b) => a + b, 0) / m) : 0; g.forEach(i => { E.fuel[i] *= 1 - k; }); if (m > 0) { const r = 1 - Math.min(1, m / Math.max(1e-9, q.reduce((a, b) => a + b, 0))); q = q.map(v => v * r); } } q.forEach((v, i) => { E.fuel[i] = Math.max(0, E.fuel[i] - v); }); }
function setFuel(E, k) { let m = FUELMAX * k; E.fuel = TANKS.map(() => 0); [[0, 3, 1, 2], [4, 5], [6, 7]].forEach(g => { const c = g.reduce((s, i) => s + TANKS[i], 0), f = clamp(m / c, 0, 1); g.forEach(i => { E.fuel[i] = TANKS[i] * f; }); m -= c * f; }); }
/* Biegemoment am Übergang vom Mittelflügel (z = 5,59 m) in kNm: Auftrieb aussen minus Gewicht von Flügel, Triebwerk und Kraftstoff */
function bendOf(E, noFuel) { const m = massOf(E), a = 5.59, b = AC.span / 2, L = m * G0 / 2 * 0.62, wing = 2600, eng = 2100; let M = L * (b - a) * 0.40 - (wing * (b - a) * 0.38 + eng * (10.2 - a)) * G0; if (!noFuel) [3, 2, 7].forEach(i => { M -= E.fuel[i] * G0 * Math.max(0, TK[i][3] - a); }); return M / 1000; }

/* ---------- Gieren: Seitenruder, kritisches Triebwerk ---------- */
const ENGZ = [-10.2, -4.95, 4.95, 10.2], pfac = a => 0.022 * clamp(a, -4, 14);                                         // absteigendes Blatt rechts: Schub greift weiter rechts an
const rudFor = (N, v) => N / (0.5 * 1.225 * v * v * 27.9 * 14.3 * 0.76 / 35);                                            // Ausschlag in Grad; v ist hier die CAS in m/s
/* kleinste Fahrt, bei der 35° Ruder noch genügen: ein Triebwerk aus, die anderen auf Startleistung */
function vmcaOf(i, drag, h) { let lo = 40, hi = 130; const rho = isaRho(h || 0), P = Math.min(AC.pTq, pAvail(h || 0, 0.15)) * 1000; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, v = tasOf(m, h || 0), T = propOf(P, v, rho).T; let N = 0; ENGZ.forEach((z, j) => { N -= (j === i ? -drag * Math.pow(m / 60, 2) : T) * (z + pfac(7)); }); if (Math.abs(rudFor(N, m)) > 35) lo = m; else hi = m; } return (lo + hi) / 2 / KT; }

/* ---------- Triebwerk und Propeller ---------- */
function stepEng(E, i, dt) {
  const e = E.e[i], to = k => 1 - Math.exp(-dt * k), mv = (v, t, sp) => v + clamp(t - v, -sp * dt, sp * dt), v = E.fly ? E.tas : E.v, rho = isaRho(E.alt), T = E.T[i], air = E.apu > 0.95 || E.e.some((q, k) => k !== i && q.run && q.rpm > 90);
  if (e.run && (e.fail || fuelOf(E) < 5)) { e.run = false; e.light = 0; }
  let P = 0, betaT;
  if (e.run) {
    const lim = E.lsgi && !E.fly && T <= QUAD.fi ? 72 : 100; e.rpm = e.rpm < 94 && lim > 90 ? mv(e.rpm, lim, e.rpm < 60 ? 7 : 9) : e.rpm + (lim - e.rpm) * to(1.5); if (e.rpm > 62) e.crank = false;
    const x = xOf(T), pa = pAvail(E.alt, E.M) * (E.sw.ice ? 940 : 1000); let titT, pT;
    if (e.rpm < 90 && lim > 90) { titT = e.rpm < 60 ? 760 : 650; pT = 40e3; }
    else if (T >= QUAD.fi) { titT = lerp(560, AC.tit, Math.pow(x, 0.9)); pT = pa * (0.045 + 0.955 * Math.pow((titT - 560) / (AC.tit - 560), 1.05)); }
    else if (T >= QUAD.gi) { titT = lerp(520, 560, (T - QUAD.gi) / 16); pT = 1000 * lerp(130, 170, (T - QUAD.gi) / 16); } else { const r = 1 - T / QUAD.gi; titT = lerp(520, 830, r); pT = 1000 * lerp(130, 1900, Math.pow(r, 1.3)); }
    e.tit += (titT - e.tit) * to(1.6); e.p += (pT - e.p) * to(2.2); P = e.p;
  } else {
    if (e.crank && air) { e.rpm = mv(e.rpm, 62, 3.4); if (e.rpm > 16 && fuelOf(E) > 5 && !e.fail) { e.light += dt; if (e.light > 0.8) { e.run = true; e.p = 0; } } }
    else { const wind = E.fly && !e.fth ? (E.ntsOn ? 78 : 100) : 0; e.rpm += (wind - e.rpm) * to(wind ? 0.8 : e.fth ? 0.9 : 0.35); if (e.rpm < 0.1) e.rpm = 0; }
    e.tit += (15 - e.tit) * to(0.12); e.p += (0 - e.p) * to(4); P = 0;
  }
  /* Blattwinkel, Schub und Drehmoment */
  e.nts = false; let q;
  if (e.fth) { betaT = FEATH; q = { T: -0.09 * 0.5 * rho * v * v * 4, vi: 0 }; }
  else if (!e.run && E.fly) {                                                                                                 // steht das Triebwerk, treibt der Fahrtwind den Propeller: Bremse
    const wm = 0.5 * rho * v * v; if (E.ntsOn) { e.nts = true; betaT = Math.atan2(v, 0.75 * AC.R * tipW * 0.78) / D2R + 4 + 1.6 * Math.sin(E.t * 7); q = { T: -wm * 1.5, vi: 0 }; } else { betaT = LPS; q = { T: -wm * 7.5, vi: 0 }; }
  } else if (T >= QUAD.fi) { q = propOf(P, v, rho); betaT = Math.max(LPS, betaOf(q.T, v, q.vi, rho)); if (e.rpm < 90 || !e.run) { q = { T: 0, vi: 0 }; betaT = 4; } }
  else { betaT = T >= QUAD.gi ? lerp(4, LPS, (T - QUAD.gi) / 16) : lerp(REVB, 4, T / QUAD.gi); const r = T < QUAD.gi ? 1 - T / QUAD.gi : 0; q = { T: (r ? -23500 * Math.pow(r, 1.1) * (1 + v / 130) : 0) + (T >= QUAD.gi ? 2600 * (1 + 2 * (T - QUAD.gi) / 16) : 2600 * (1 - r)) - (e.run ? 0.5 * rho * v * v * 1.6 : 0), vi: r ? -14 * r : 4 }; if (e.rpm < 40) q = { T: 0, vi: 0 }; }
  e.beta = mv(e.beta, betaT, e.fth ? 32 : 24); e.thr += (q.T / 1000 - e.thr) * to(4); e.vi += (q.vi - e.vi) * to(4);
  const tqT = e.run ? P / (AC.pTq * 1000) * AC.tqMax * 100 / Math.max(60, e.rpm) : e.nts ? -1260 : !e.fth && E.fly ? -6000 : 0; e.tq += (tqT - e.tq) * to(5);
  e.ff = e.run ? (230 + 0.256 * P / 1000) * (E.sw.ice ? 1.05 : 1) : 0; e.oil += ((e.rpm > 20 ? 55 : 0) - e.oil) * to(1);
}

/* ---------- ein Zeitschritt ---------- */
function stepSim(E, dt) {
  E.t += dt; if (E.seq) stepSeq(E, dt); const mv = (v, to, sp) => v + clamp(to - v, -sp * dt, sp * dt), to = k => 1 - Math.exp(-dt * k);
  E.apu = mv(E.apu, E.apuOn && !E.fly ? 1 : 0, 0.34);
  for (let i = 0; i < 4; i++) stepEng(E, i, dt);
  const on = E.e.map(e => e.rpm > 94);
  /* Hydraulik: Utility von 1 und 2, Booster von 3 und 4, Auxiliary elektrisch */
  const el = E.volts > 18 && (E.apu > 0.95 || on.some(Boolean)); [[0, 1], [2, 3]].forEach((q, i) => { const p = E.hydOn[i] && q.some(k => E.e[k].rpm > 45) ? 3000 : 0; E.hyd[i] += (p - E.hyd[i]) * to(1.6); }); E.hyd[2] += ((E.hydOn[2] && el ? 3000 : 0) - E.hyd[2]) * to(1.6);
  const g = E.gen.map((v, i) => v && on[i]), any = g.some(Boolean) || (E.apu > 0.95 && E.apuGen); E.volts += ((any ? 28 : E.bat ? 24 : 0) - E.volts) * to(5);
  { let q = E.e.map(e => e.ff / 3600 * dt * E.fuelX); if (E.xfeed) { const k = [0, 1, 2, 3].reduce((a, i) => E.fuel[i] / TANKS[i] > E.fuel[a] / TANKS[a] ? i : a, 0), s = q.reduce((a, b) => a + b, 0); q = [0, 0, 0, 0]; q[k] = s; } burn(E, q); }                 // Querspeisung offen: alle ziehen aus dem vollsten Haupttank
  E.cg = cgOf(E); const m = massOf(E), W = m * G0; E.Th = E.e.reduce((s, e) => s + e.thr, 0) * 1000;
  E.flap = mv(E.flap, E.hyd[0] > 1000 || E.hyd[2] > 1000 ? E.flapTo : E.flap, 0.09); const rl = E.hyd[2] > 1000 ? 1 : 0; E.adoor = mv(E.adoor, E.rampTo > 0 ? 1 : E.ramp > 0.02 ? 1 : 0, 0.28 * rl); E.ramp = mv(E.ramp, E.adoor > 0.98 ? E.rampTo : Math.min(E.ramp, E.rampTo), 0.22 * rl); E.door = mv(E.door, E.fly || E.roll ? 0 : E.doorTo, 0.45);
  if (E.fly) {
    const h0 = E.alt; if (E.aTo != null) E.alt = mv(E.alt, E.aTo, E.aRate); const vz = (E.alt - h0) / dt, rho = isaRho(E.alt);
    if (E.kTo != null && E.auto) E.tas += clamp((tasOf(E.kTo * KT, E.alt) - E.tas) * 0.8, -2.2, 2.2) * dt; else if (!E.auto) E.tas = clamp(E.tas + (E.Th - (E.D ? E.D.sum : 0) - W * vz / Math.max(40, E.tas)) / m * dt * 3, 35, 190);
    const q = 0.5 * rho * E.tas * E.tas; E.blow += (blowOf(E, E.tas) - E.blow) * to(4); E.M = E.tas / sound(E.alt); let cl;
    if (E.man === 'alpha') { E.alpha = mv(E.alpha, E.aCmd, 3); cl = clAt(E.alpha, E.flap, E.blow); E.gz += (Math.min(1.6, q * AC.S * cl / W) - E.gz) * to(3); } else { const n = 1 / Math.cos(clamp(E.bank, -60, 60) * D2R); E.gz += (n - E.gz) * to(3); cl = E.gz * W / (q * AC.S); E.alpha += (clamp(alFor(cl, E.flap, E.blow), -8, 18) - E.alpha) * to(3); }
    const c = cdParts(E, cl), k = q * AC.S; E.D = { par: k * c.par, ind: k * c.ind, add: k * c.add, sum: k * (c.par + c.ind + c.add) }; E.L = k * cl; E.cl = cl; E.stall = cl > 0.985 * clMax(E.flap) * E.blow || (E.man === 'alpha' && clAt(E.alpha + 0.3, E.flap, E.blow) <= cl);
    if (E.auto) { const need = clamp((E.D.sum + W * vz / Math.max(40, E.tas)) / 1000, -10, 260), run = E.e.filter(e => e.run && !e.fth).length || 1; E.need = need; if (E.hold !== false) { const err = (need - E.Th / 1000) / run; E.T = E.T.map((T, i) => E.e[i].run ? clamp(T + clamp(err * 1.4, -22, 22) * dt, QUAD.fi, QUAD.max) : T); if (E.alt < 1500) E.T = E.T.map((T, i) => E.e[i].tq > AC.tqMax ? T - 12 * dt : T); } }
    const nh = Math.tan(E.bank * D2R); E.rad = Math.abs(nh) > 0.02 ? E.tas * E.tas / (G0 * Math.abs(nh)) : 0; E.om = E.rad ? E.tas / E.rad / D2R : 0; const rT = clamp((E.bankTo - E.bank) * 1.2, -12, 12); E.rr += (rT - E.rr) * to(2.4); E.bank += E.rr * dt;
    const gT = E.man === 'approach' ? -3 : vz ? Math.asin(clamp(vz / E.tas, -0.3, 0.3)) / D2R : 0; E.gam += (gT - E.gam) * to(1);
    /* Trimmung: Schwerpunkt vor oder hinter 25 % der Bezugstiefe; beim Abwurf schiebt die Palette den Schwerpunkt nach hinten */
    const cm = (E.cg - 0.25) * cl; E.trim += (clamp(-3 + 34 * cm + 2 * E.flap, -18, 14) - E.trim) * to(2.5); const kick = (E.cg - (E.cg0 == null ? E.cg : E.cg0)) * 60; E.kick = (E.kick || 0) + (clamp(kick, -2, 7) - (E.kick || 0)) * to(1.3); E.cg0 = E.cg0 == null ? E.cg : E.cg0 + (E.cg - E.cg0) * to(0.55); E.pit = E.alpha + E.gam + E.kick - 1.2;
    /* Giermoment aus den Schüben; das Seitenruder hält dagegen, solange es reicht */
    let N = 0; E.e.forEach((e, i) => { N -= e.thr * 1000 * (ENGZ[i] + pfac(E.alpha)); }); E.yawM = N; E.cas = casOf(E.tas, E.alt) / KT; const rn = rudFor(-N, E.cas * KT); E.rudN = rn; const short = Math.sign(rn) * Math.max(0, Math.abs(rn) - 35); E.yaw += (clamp(-rn * (E.handsOff ? 0.45 : 0.03) - short * 0.8, -22, 22) - E.yaw) * to(0.9); if (Math.abs(short) > 1.5) E.bankTo = clamp(-short * 4, -40, 40); E.lost = Math.abs(short) > 1.5; E.buf = E.stall ? 0.8 : 0;
  } else {
    E.blow = 1; E.stall = false; E.cg0 = null; E.kick = 0; E.rudN = 0;
    if (E.roll) {
      const q = 0.5 * 1.225 * E.v * E.v * AC.S, cl = clAt(E.alpha - 1, E.flap, 1 + 0.5 * (blowOf(E, Math.max(E.v, 25)) - 1)) * (E.toff ? 1 : 0.55), L = q * cl, D = q * (CD0 + KI * cl * cl * 0.7 + cdParts(E, 0).add), N = Math.max(0, W - L), B = (E.brake ? (E.dirt ? 0.26 : 0.36) : E.dirt ? 0.05 : 0.02) * N;
      E.v = Math.max(0, E.v + (E.Th - D - B) / m * dt); E.dist += E.v * dt; E.brakeF = B; E.L = L; E.revF = -Math.min(0, E.Th);
      if (E.toff && E.v > E.vr * KT) E.aCmd = 10; if (E.toff && L > W) { E.roll = false; E.fly = true; E.dep = true; E.toff = false; E.liftD = E.dist; E.alt = 0; E.tas = E.v; E.man = 'level'; E.aTo = 460; E.aRate = 9; E.auto = true; E.hold = false; E.kTo = 135; }
    } else { E.v = 0; if (E.e.some(e => e.thr < -8)) E.brakeF = 0; }
    if (!E.fly) { E.alpha += ((E.roll && E.v > 40 ? E.aCmd : 0) - E.alpha) * to(0.9); E.tas = E.v; E.M = E.v / 340.3; E.cas = E.v / KT; E.alt = 0; E.gz = 1; E.bank = E.rr = E.gam = E.buf = E.yaw = 0; E.pit = E.alpha; E.rad = E.om = 0; E.D = null; if (!E.roll) E.L = 0; E.trim = 0; }
  }
  /* Druckkabine: höchstens 7,5 psi über dem Aussendruck; mit offener Rampe kein Druck */
  const pO = isaP(E.alt), pT = E.press && E.ramp < 0.01 && E.adoor < 0.01 && E.door < 0.01 && on.some(Boolean) ? Math.min(101325, pO + 51700) : pO; E.cabP += (pT - E.cabP) * to(E.press ? 0.5 : 0.25); if (E.cabP < pO) E.cabP = pO;
  /* Ruder: Utility oder Booster genügt; ohne beide geht es nur schwer von Hand */
  const ok = Math.max(E.hyd[0], E.hyd[1]) > 1000 ? 1 : 0.12; E.ail = mv(E.ail, clamp((E.fly ? clamp(E.rr / 12, -1, 1) + E.stX : E.stX), -1, 1) * 20, 45 * ok); E.elv = mv(E.elv, clamp(E.fly ? E.trim + E.kick * 1.6 - 5 * E.stY : E.roll && E.v > 40 ? (E.aCmd > 5 && E.toff ? -16 * (1 - E.alpha / 11) : -2) : -E.stY * (E.stY > 0 ? 40 : 15), -40, 15), 45 * ok); E.rud = mv(E.rud, clamp(35 * E.ped + (E.fly && !E.handsOff ? E.rudN : 0), -35, 35), 40 * ok);
  E.gear = clamp(E.gear + (E.gearTo ? 1 : -1) * dt / 11 * (E.hyd[0] > 1500 ? 1 : 0), 0, 1); if (!E.fly) { E.gear = 1; E.gearTo = 1; }
  if (E.slideI != null) { E.slV = (E.slV || 0) + 4.2 * dt; E.slide += E.slV * dt; if (palPos(E, E.slideI) > 22.6) { E.pal[E.slideI] = 0; E.slideI = null; E.slide = 0; E.slV = 0; E.fall = 0.01; } } if (E.fall) E.fall += dt; if (E.fall > 26) E.fall = 0;
  E.warn = { eng: E.e.map(e => e.fail), hyd: E.hyd.map((p, i) => p < 1000 && (E.fly || on.some(Boolean))), gen: g.map((v, i) => !v && (E.fly || on[i])), fuel: fuelOf(E) < 2500, tq: E.e.some(e => e.tq > AC.tqMax + 250), tit: E.e.some(e => e.tit > AC.tit + 2), cg: E.fly && (E.cg > CGA + 0.005 || E.cg < CGF), stall: !!E.stall, flap: E.fly && E.flap > 0.02 && E.cas > 230 - 100 * E.flap + 16, ramp: E.fly && E.ramp > 0.05 && E.cas > 152, vmca: !!E.lost };
}

/* ---------- Zustände und Abläufe ---------- */
function coldState(E) { const n = newState(), t = E.noteN; ['toff', 'liftD', 'vr', 'brakeF', 'revF', 'lsgi', 'hold', 'handsOff', 'cg0', 'kick', 'slideI', 'slV', 'lost', 'stall', 'rudN'].forEach(k => { delete E[k]; }); Object.assign(E, n); E.noteN = t + 1; return E; }
const all4 = (E, v) => { E.T = [v, v, v, v]; };
const runEng = (E, T) => { all4(E, T); E.e.forEach(e => { Object.assign(e, { run: true, fth: false, fail: false, crank: false, rpm: 100, beta: 30, tit: 700, p: 6e5, oil: 55 }); }); };
function idleState(E) { coldState(E); runEng(E, QUAD.gi); E.hyd = [3000, 3000, 3000]; E.volts = 28; E.sw.nav = E.sw.bcn = true; for (let i = 0; i < 300; i++) stepSim(E, 1 / 60); return E; }
/* o: kt (KCAS), ft, flap, gear, ramp, man, alpha, fuel (Anteil), pal, load, T (feste Hebel), bank */
function flyState(E, o) {
  coldState(E); E.fly = true; E.alt = o.ft * FT; E.kTo = o.kt; E.tas = tasOf(o.kt * KT, E.alt); runEng(E, o.T || 65); E.hyd = [3000, 3000, 3000]; E.volts = 28; E.sw.nav = E.sw.bcn = true; E.man = o.man || 'level'; E.aCmd = o.alpha == null ? 6 : o.alpha; E.alpha = o.man === 'alpha' ? E.aCmd : 3; E.bank = E.bankTo = o.bank || 0; E.gear = E.gearTo = o.gear ? 1 : 0; E.flap = E.flapTo = o.flap || 0; E.ramp = E.rampTo = o.ramp || 0; E.adoor = o.ramp ? 1 : 0;
  if (o.pal) E.pal = o.pal.slice(); if (o.load) E.load = o.load; setFuel(E, o.fuel || 0.35); if (o.T) E.hold = false; E.cabP = Math.min(101325, isaP(E.alt) + 51700); const f = E.fuel.slice(), fx = E.fuelX; E.fuelX = 0; for (let i = 0; i < 700; i++) stepSim(E, 1 / 60); E.fuel = f; E.fuelX = fx; E.t = 0; return E;
}
/* Rollen auf der Piste: Fahrt in kt */
function rollState(E, kt, o) { idleState(E); setFuel(E, o.fuel || 0.3); E.pal = (o.pal || [1, 1, 1, 0, 0, 0]).slice(); E.roll = true; E.v = kt * KT; E.aCmd = o.a || 0; E.alpha = E.pit = o.a || 0; E.dist = 0; E.flap = E.flapTo = o.flap; E.sw.land = true; E.dirt = !!o.dirt; return E; }
const kt = v => E => E.v > v * KT;
const SEQ = {
  start: [[0, 'st1', E => { const l = E.load, p = E.pal; coldState(E); E.load = l; E.pal = p; E.apuOn = true; E.sw.nav = E.sw.bcn = true; }], [4, 'st2', E => { E.e[2].fth = false; E.e[2].crank = true; }], [9, 'st3', E => {}], [E => E.e[2].rpm > 94, 'st4', E => { E.e[3].fth = false; E.e[3].crank = true; }], [E => E.e[3].rpm > 94, 'st5', E => { E.e[1].fth = false; E.e[1].crank = true; }], [E => E.e[1].rpm > 94, 'st6', E => { E.e[0].fth = false; E.e[0].crank = true; }], [E => E.e[0].rpm > 97, 'st7', E => { E.apuOn = false; }, 1]],
  start3: [[0, 'st1', E => { const l = E.load, p = E.pal; coldState(E); E.load = l; E.pal = p; E.apuOn = true; }], [4, 's31', E => { E.e[0].fth = false; E.e[0].crank = true; }], [E => E.e[0].run, 's32', E => {}], [E => E.e[0].rpm > 62, 's33', E => {}], [E => E.e[0].rpm > 97, 's34', E => {}, 1]],
  stop: [[0, 'sd1', E => { all4(E, QUAD.gi); }], [2.5, 'sd2', E => { E.e.forEach(e => { e.run = false; e.light = 0; e.fth = true; }); }], [12, 'sd3', E => {}, 1]],
  check: [[0, 'fc1', E => { E.stY = 1; }], [2, 'fc2', E => { E.stY = -1; }], [4, 'fc3', E => { E.stY = 0; E.stX = -1; }], [6, 'fc4', E => { E.stX = 1; }], [8, 'fc5', E => { E.stX = 0; E.ped = -1; }], [9.8, 'fc6', E => { E.ped = 1; }], [11.6, 'fc7', E => { E.ped = 0; }], [12.8, 'fc7', E => {}, 1]],
  power: [[0, 'pw1', E => { all4(E, QUAD.fi); }], [5, 'pw2', E => { all4(E, 60); }], [10, 'pw3', E => { all4(E, 84); }], [16, 'pw4', E => { all4(E, QUAD.gi); }, 1]],
  rev: [[0, 'rv1', E => { all4(E, QUAD.fi); }], [4, 'rv2', E => { all4(E, QUAD.gi); }], [8, 'rv3', E => { all4(E, 0); }], [15, 'rv4', E => { all4(E, QUAD.gi); }, 1]],
  feather: [[0, 'fe1', E => { E.handsOff = false; }], [3, 'fe2', E => { E.e[0].fail = true; }], [9, 'fe3', E => { E.e[0].fth = true; }], [16, 'fe4', E => {}, 1]],
  roll: [[0, 'ro1', E => { E.bankTo = 25; }], [5, 'ro2', E => { E.bankTo = -25; }], [12, 'ro3', E => { E.bankTo = 0; }], [16, 'ro3', E => {}, 1]],
  gen: [[0, 'ge1', E => { E.gen = [true, true, true, true]; }], [2.5, 'ge2', E => { E.gen[0] = false; }], [6.5, 'ge3', E => { E.gen[1] = false; }], [11, 'ge4', E => { E.gen = [true, true, true, true]; }, 1]],
  takeoff: [[0, 'to1', E => { rollState(E, 0, { fuel: 0.72, flap: 0.5, pal: [1, 1, 1, 1, 1, 0] }); E.vr = 108; E.aCmd = 0; E.brake = true; all4(E, 60); }], [4, 'to2', E => { all4(E, 84); }], [7, 'to3', E => { E.brake = false; E.toff = true; }], [kt(108), 'to4', E => {}], [E => E.fly, 'to5', E => {}], [E => E.alt > 25, 'to6', E => { E.gearTo = 0; }], [E => E.alt > 150, 'to7', E => { E.flapTo = 0; E.kTo = 160; }], [E => E.alt > 455 && E.gear < 0.01, 'to8', E => { E.hold = true; }, 1]],
  short: [[0, 'sh1', E => { rollState(E, 0, { fuel: 0.2, flap: 0.5, dirt: true, pal: [0, 1, 1, 0, 0, 0] }); E.vr = 84; E.aCmd = 0; E.brake = true; all4(E, 60); }], [4, 'to2', E => { all4(E, 84); }], [7, 'sh2', E => { E.brake = false; E.toff = true; }], [E => E.fly, 'to5', E => { E.aRate = 12; E.kTo = 115; }], [E => E.alt > 25, 'to6', E => { E.gearTo = 0; }], [E => E.alt > 150, 'to7', E => { E.flapTo = 0; E.kTo = 150; }], [E => E.alt > 455 && E.gear < 0.01, 'to8', E => { E.hold = true; }, 1]],
  land: [[0, 'la1', E => { rollState(E, 104, { fuel: 0.2, flap: 1, a: 4, dirt: true, pal: [0, 1, 1, 0, 0, 0] }); all4(E, QUAD.fi); }], [1.2, 'la2', E => { E.aCmd = 0; all4(E, QUAD.gi); }], [2.0, 'la3', E => { all4(E, 0); }], [3.0, 'la4', E => { E.brake = true; }], [E => E.v < 25 * KT, 'la5', E => { all4(E, QUAD.gi); }], [E => E.v < 0.1, 'la6', E => {}, 1]],
  norev: [[0, 'la1', E => { rollState(E, 104, { fuel: 0.2, flap: 1, a: 4, dirt: true, pal: [0, 1, 1, 0, 0, 0] }); all4(E, QUAD.fi); }], [1.2, 'ln2', E => { E.aCmd = 0; all4(E, 26); }], [3.0, 'ln3', E => { E.brake = true; }], [E => E.v < 0.1, 'la6', E => { all4(E, QUAD.gi); }, 1]],
  drop: [[0, 'dr1', E => { E.rampTo = 0.585; E.sw.green = false; }], [E => E.ramp > 0.58, 'dr2', E => {}], [E => E.ramp > 0.58 && E.seq.t > 11, 'dr3', E => { E.sw.green = true; const k = [4, 3, 2, 1, 0].find(i => E.pal[i]); if (k != null) { E.slideI = k; E.slide = 0; E.slV = 0; } }], [E => E.fall > 0, 'dr4', E => { E.seq.t0 = E.seq.t; }], [E => E.fall > 6, 'dr5', E => { E.sw.green = false; }], [E => E.fall > 13 || !E.fall, 'dr6', E => { E.rampTo = 0; }, 1]]
};
function runSeq(E, n) { if (!SEQ[n]) return; E.seq = { n: n, t: 0, i: 0 }; stepSeq(E, 0); }
function stepSeq(E, dt) { const s = E.seq, L = SEQ[s.n]; s.t += dt; while (E.seq === s && s.i < L.length && (typeof L[s.i][0] === 'function' ? L[s.i][0](E) : s.t >= L[s.i][0])) { const q = L[s.i++]; q[2](E); E.seq = s; say(E, q[1]); if (q[3]) { E.seq = null; return; } } }
