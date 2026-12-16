// Rechenkern ohne Bild: Blattelemente, Motor, Gleichgewicht, Regler und Turboprop. Läuft auch in node (propeller/src/pruefen.js).
// Einheiten SI, Winkel in Grad wo nicht anders vermerkt. Propeller dreht von hinten gesehen im Uhrzeigersinn.
const RAD = Math.PI / 180;
const cl01 = (v, a, b) => Math.max(a, Math.min(b, v));
const sm01 = (x, a, b) => { const u = cl01((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const KT = 0.514444, RHO0 = 1.225;

/* ---------- Propeller der Cessna 172 (zwei Blätter, 1,93 m, Steigung 60 in = 1,52 m) ---------- */
// Blattwinkel β(r) = atan(P / 2πr) gibt überall dieselbe geometrische Steigung: das ist die Verwindung.
const PR = { B: 2, R: 0.965, r0: 0.16, P: 1.52, a: 5.7, a0: -2.5, clMax: 1.25, clMin: -0.9, cd0: 0.011, k: 0.012 };
PR.chord = r => { const t = (r - 0.09) / 0.875; return (0.105 + 0.05 * Math.sin(Math.min(t / 0.45, 1) * Math.PI / 2)) * (t > 0.45 ? 1 - 0.42 * Math.pow((t - 0.45) / 0.55, 1.6) : 1); };
PR.beta = (r, d, flat) => flat ? Math.atan(PR.P / (2 * Math.PI * 0.75 * PR.R)) / RAD + (d || 0) : Math.min(Math.atan(PR.P / (2 * Math.PI * r)) / RAD, 58) + (d || 0);
PR.beta75 = d => PR.beta(0.75 * PR.R, d);
const STATIONS = { root: 0.3, mid: 0.6, tip: 0.9 };       // Lage der drei Schnitte, Anteil von R

// Profil: Auftrieb linear bis zum Abreissen, danach fällt er; Widerstand wächst mit dem Quadrat und nach dem Abreissen stark
function foil(aDeg) {
  const a = aDeg - PR.a0, lin = PR.a * a * RAD;
  let cl = cl01(lin, PR.clMin, PR.clMax), stall = false;
  if (lin > PR.clMax) { stall = true; cl = PR.clMax - 0.035 * (aDeg - (PR.clMax / PR.a / RAD + PR.a0)); cl = Math.max(cl, 0.75); }
  if (lin < PR.clMin) { stall = true; cl = Math.min(PR.clMin + 0.03 * ((PR.clMin / PR.a / RAD + PR.a0) - aDeg), -0.6); }
  const cd = PR.cd0 + PR.k * cl * cl + (stall ? 0.04 * Math.abs(lin < 0 ? (PR.clMin / PR.a / RAD + PR.a0) - aDeg : aDeg - (PR.clMax / PR.a / RAD + PR.a0)) : 0);
  return { cl, cd, stall };
}
// Blattelemente mit Strahltheorie (induzierte Geschwindigkeit je Ring). V in m/s, rpm, d = Verstellung gegenüber dem Grundblatt in Grad.
// Rückgabe: Schub T (N), Drehmoment Q (Nm, positiv = bremst den Motor), Leistung, Wirkungsgrad, Werte je Element.
function propCalc(V, rpm, d, o) {
  o = o || {}; const n = 24, B = o.B || PR.B, R = o.R || PR.R, r0 = o.r0 || PR.r0, rho = o.rho || RHO0, chord = o.chord || PR.chord, beta = o.beta || ((r, dd) => PR.beta(r, dd, o.flat));
  const w = rpm / 60 * 2 * Math.PI, dr = (R - r0) / n, el = [];
  let T = 0, Q = 0;
  for (let i = 0; i < n; i++) {
    const r = r0 + (i + 0.5) * dr, c = chord(r), b = beta(r, d), u = w * r;
    let vi = 0, f, phi, W, aoa, dT = 0, dQ = 0;
    for (let it = 0; it < 40; it++) {
      phi = Math.atan2(V + vi, Math.max(u, 0.01)); aoa = b - phi / RAD; f = foil(aoa); W = Math.hypot(V + vi, u);
      const q = 0.5 * rho * W * W * c * B;
      dT = q * (f.cl * Math.cos(phi) - f.cd * Math.sin(phi)); dQ = q * r * (f.cl * Math.sin(phi) + f.cd * Math.cos(phi));
      const tip = Math.min(1, (R - r) / (0.12 * R) + 0.25), Tp = dT / tip, disc = V * V + Tp / (Math.PI * r * rho);
      const viN = disc > 0 ? (-V + Math.sqrt(disc)) / 2 : -V / 2;
      if (Math.abs(viN - vi) < 0.01) { vi = viN; break; }
      vi += 0.35 * (viN - vi);
    }
    T += dT * dr; Q += dQ * dr;
    const phiG = Math.atan2(V, Math.max(u, 0.01)) / RAD;       // Steigungswinkel wie in der Prüfung: nur TAS und Drehung
    el.push({ r, c, beta: b, phi: phiG, aoa: b - phiG, phiE: phi / RAD, aoaE: aoa, vi, u, stall: f.stall, cl: f.cl, dT, dQ });
  }
  const P = Q * w;
  return { T, Q, P, eta: P > 1 ? T * V / P : 0, rpm, V, d, el, w };
}
// Werte an einem Schnitt (Anteil x von R): Prüfungsgeometrie ohne induzierte Geschwindigkeit
function station(V, rpm, d, x, flat) {
  const r = x * PR.R, u = rpm / 60 * 2 * Math.PI * r, b = PR.beta(r, d, flat), phi = Math.atan2(V, Math.max(u, 0.001)) / RAD;
  return { r, u, V, b, phi, aoa: b - phi, W: Math.hypot(u, V), stall: b - phi > 15.5 || b - phi < -12 };
}

/* ---------- Kolbenmotor (Lycoming O-360: 180 hp bei 2700/min) ---------- */
const ENG = { Pmax: 134e3, rpmMax: 2700, fric: 22 };
// Drehmoment des Motors: bei Vollgas fast unabhängig von der Drehzahl; Gas 0 = Leerlauf
const engQ = (thr, rpm) => rpm < 1 ? 0 : Math.max(0, ENG.Pmax / (ENG.rpmMax / 60 * 2 * Math.PI) * (0.06 + 0.94 * thr) * (rpm > 2900 ? Math.max(0, 1 - (rpm - 2900) / 900) : 1)) - ENG.fric * (0.5 + rpm / 2700);
// Festpropeller: Drehzahl, bei der Motor- und Propellermoment gleich sind
function fixedRpm(V, thr, d, flat) {
  let lo = 0, hi = 4200;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, f = engQ(thr, m) - propCalc(V, m, d || 0, { flat }).Q; if (f > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// Verstellpropeller: Blattverstellung, bei der der Propeller bei der gewählten Drehzahl das Motormoment aufnimmt
const CS = { dMin: -6, dMax: 12 };   // Anschläge gegenüber dem Grundblatt: β75 etwa 12,5° (fein) bis 30,5° (grob)
function csBlade(V, thr, rpm) {
  const qe = engQ(thr, rpm); let lo = CS.dMin, hi = CS.dMax;
  if (propCalc(V, rpm, lo).Q > qe) return { d: lo, rpm: fixedRpm(V, thr, lo), stop: 'fine' };
  if (propCalc(V, rpm, hi).Q < qe) return { d: hi, rpm: fixedRpm(V, thr, hi), stop: 'coarse' };
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (propCalc(V, rpm, m).Q < qe) lo = m; else hi = m; }
  return { d: (lo + hi) / 2, rpm, stop: '' };
}

/* ---------- Regler (Verstellpropeller): Lauf über die Zeit ---------- */
// Fliehgewichte gegen Speeder-Feder: Abweichung der Drehzahl verschiebt das Steuerventil (pilot valve). Einfachwirkend:
// Einmotorig: Öl in die Nabe = grösserer Blattwinkel, Fliehkraft-Drehmoment der Blätter = kleiner. Zweimot (Segelstellung): Öl = kleiner,
// Feder und Gegengewichte = grösser bis zur Segelstellung.
const GOV = { I: 2.6, gain: 0.012, kd: 0.3, rate: 5, lag: 0.3, feather: 66 };     // Trägheit kg m², Grad/s je 1/min, max Grad/s, Ventil-Verzögerung s
const GOV_RUNS = {
  throttle: { T: 30, n: 'Open and close the throttle' }, lever: { T: 30, n: 'Move the propeller lever' }, dive: { T: 34, n: 'Dive, then climb' },
  idle: { T: 24, n: 'Throttle closed' }, oil: { T: 26, n: 'Oil pressure lost' }, feather: { T: 30, n: 'Engine failure: feather' },
};
function govInputs(id, t, hub) {
  // Gas (0–1), Drehzahlhebel (1/min, 0 = Segelstellung), Fahrt (kt), Öldruck (0–1), Zündung
  if (id === 'throttle') return { thr: 0.62 + 0.38 * sm01(t, 4, 5.2) - 0.42 * sm01(t, 17, 18.2), set: 2400, kt: 110, oil: 1, fire: 1 };
  if (id === 'lever') return { thr: 0.75, set: 2400 + 300 * sm01(t, 4, 5.5) - 600 * sm01(t, 17, 18.5), kt: 110, oil: 1, fire: 1 };
  if (id === 'dive') return { thr: 0.75, set: 2400, kt: 110 + 45 * sm01(t, 3, 13) - 80 * sm01(t, 17, 29), oil: 1, fire: 1 };
  if (id === 'idle') return { thr: 0.6 - 0.6 * sm01(t, 4, 5.5), set: 2400, kt: 110 - 30 * sm01(t, 5, 20), oil: 1, fire: 1 };
  if (id === 'oil') return hub === 'twin' ? { thr: 0.75 - 0.75 * sm01(t, 13, 14), set: 2400, kt: 115 - 25 * sm01(t, 8, 20), oil: 1 - sm01(t, 4, 5), fire: t < 13 ? 1 : 0 }
    : { thr: 0.75 - 0.6 * sm01(t, 11, 13), set: 2400, kt: 115 - 30 * sm01(t, 11, 22), oil: 1 - sm01(t, 4, 5), fire: 1 };
  if (id === 'feather') return { thr: 0.75, set: t < 12 ? 2400 : 0, kt: 110 - 25 * sm01(t, 4, 16), oil: 1, fire: t < 4 ? 1 : 0 };
  return { thr: 0.7, set: 2400, kt: 110, oil: 1, fire: 1 };
}
function govRun(id, hub) {
  const c = GOV_RUNS[id], DT = 0.05, n = Math.round(c.T / DT), R = [], twin = hub === 'twin';
  const i0 = govInputs(id, 0, hub), s0 = csBlade(i0.kt * KT, i0.thr, i0.set);
  let rpm = s0.rpm, d = s0.d, valve = 0, pc = propCalc(i0.kt * KT, rpm, d), last = rpm;
  for (let i = 0; i <= n; i++) {
    const t = i * DT, inp = govInputs(id, t, hub), V = inp.kt * KT, set = inp.set;
    for (let k = 0; k < 5; k++) {      // fünf Teilschritte je Bild, damit der Regelkreis ruhig bleibt
    const h = DT / 5, qe = inp.fire ? engQ(inp.thr, rpm) : -ENG.fric * (1 + rpm / 2700) - 8;
    if (k === 0) pc = propCalc(V, rpm, d);
    const qp = pc.Q + (rpm - pc.rpm) * pc.Q / Math.max(pc.rpm, 300) * 2;
    // Fliehgewichte: Kraft ∝ rpm², Feder ∝ gewählte Drehzahl²; Ventil folgt mit kleiner Verzögerung, gedämpft über die Drehzahländerung
    const rate = (rpm - last) / h; last = rpm;
    const err = set > 0 ? (rpm - set) : 0, want = set > 0 ? cl01((err + GOV.kd * rate) * GOV.gain * 10, -GOV.rate, GOV.rate) : (twin ? GOV.rate : 0);
    valve += (want - valve) * (1 - Math.exp(-h / GOV.lag));
    // Ölstrom: bei Überdrehzahl grösserer Blattwinkel; ohne Öl wirkt nur die Rückstellkraft der Nabe
    let dd;
    if (inp.oil > 0.5) dd = valve;
    else dd = twin ? 9 : -9;                                        // ohne Öl: Zweimot in die Segelstellung, Einmot auf fein
    if (set === 0 && twin) dd = 9;                                   // Hebel in Segelstellung: Öl ab, Feder dreht die Blätter
    const dMax = twin ? GOV.feather : CS.dMax;
    d = cl01(d + dd * h, CS.dMin, (twin && (set === 0 || inp.oil < 0.5)) ? dMax : CS.dMax);
    rpm = Math.max(0, rpm + (qe - qp) / GOV.I * h * 60 / (2 * Math.PI));
    if (d > 50 && !inp.fire) rpm = Math.max(0, rpm - 250 * h);       // in Segelstellung bleibt er stehen
    }
    const qp = pc.Q, qe = inp.fire ? engQ(inp.thr, rpm) : 0;
    const fly = set > 0 ? cl01((rpm / Math.max(set, 1)) ** 2 - 1, -0.6, 0.6) : (rpm > 300 ? 0.3 : -0.6);  // Fliehgewichte aus (+) oder ein (−)
    R.push({ t, rpm, d, b75: PR.beta75(d), valve, fly, thr: inp.thr, set, kt: inp.kt, oil: inp.oil, fire: inp.fire, T: pc.T, Q: qp, qe, P: pc.P,
      mp: inp.fire ? Math.round(12 + 16 * inp.thr) : 29.9, stop: d <= CS.dMin + 0.05 ? 'fine' : d >= CS.dMax - 0.05 && !twin ? 'coarse' : d > 50 ? 'feather' : '' });
  }
  return { R, T: c.T, id, hub };
}

/* ---------- Turboprop mit freier Turbine (Bauart PT6A) ---------- */
// Blattwinkel bei 0,75 R (typische Werte): Umkehr −15°, Bodenfein 0°, Flugfein-Anschlag 15°, Segelstellung 85°.
const TP = { rev: -15, gnd: 0, fine: 15, feather: 85, Np: 1700 };
const TP_RUNS = {
  start: { T: 26, n: 'Start in feather' }, takeoff: { T: 26, n: 'Take-off and climb' }, landing: { T: 30, n: 'Landing: beta and reverse' },
  failure: { T: 28, n: 'Engine failure: autofeather' },
};
// Hebel: Leistungshebel pl −1 (volle Umkehr) … 0 (Bodenleerlauf) … 0.2 (Flugleerlauf) … 1 (max); Zustandshebel cl 0 (Segel/Abschalten), 1 (Lauf)
function tpInputs(id, t) {
  if (id === 'start') return { pl: 0, cl: t < 14 ? 0 : 1, ng: Math.min(1, t / 6) * (t < 14 ? 0.55 : 0.55 + 0.1 * sm01(t, 14, 17)), kt: 0, fire: t > 3 };
  if (id === 'takeoff') return { pl: 0.2 + 0.8 * sm01(t, 2, 5) - 0.25 * sm01(t, 18, 20), cl: 1, ng: 0.62 + 0.38 * sm01(t, 2, 6), kt: Math.min(120, 120 * sm01(t, 4, 17) + 40 * sm01(t, 17, 24)), fire: true };
  if (id === 'landing') return { pl: 0.2 - 0.2 * sm01(t, 6, 7) - 1.0 * sm01(t, 12, 13.5) + 1.0 * sm01(t, 22, 23.5), cl: 1, ng: 0.62 + 0.3 * sm01(t, 12.5, 15) - 0.3 * sm01(t, 22, 24), kt: Math.max(0, 105 - 30 * sm01(t, 2, 6) - 75 * sm01(t, 7, 26)), fire: true };
  if (id === 'failure') return { pl: 1, cl: t < 20 ? 1 : 0, ng: t < 6 ? 1 : Math.max(0.2, 1 - (t - 6) * 0.4), kt: 110, fire: t < 6 };
  return { pl: 0.5, cl: 1, ng: 0.8, kt: 150, fire: true };
}
function tpRun(id) {
  const c = TP_RUNS[id], DT = 0.05, n = Math.round(c.T / DT), R = [];
  let b = id === 'start' ? TP.feather : id === 'landing' ? 22 : id === 'takeoff' ? TP.fine : 28, np = id === 'start' ? 0 : id === 'takeoff' ? 0.8 : 0.95, auto = false, armed = id === 'failure';
  for (let i = 0; i <= n; i++) {
    const t = i * DT, inp = tpInputs(id, t), V = inp.kt * KT;
    const tq = inp.fire ? Math.max(0, inp.ng - 0.55) / 0.45 * Math.max(0.15, inp.pl) : 0;    // Drehmoment der freien Turbine (Anteil)
    let target, mode;
    if (auto || inp.cl < 0.5) { target = TP.feather; mode = 'feather'; }
    else if (inp.pl < 0.2 && V < 60 * KT || inp.pl <= 0.01) { target = inp.pl >= 0 ? TP.gnd + 15 * inp.pl / 0.2 : TP.gnd + (TP.rev - TP.gnd) * Math.min(1, -inp.pl); mode = inp.pl < -0.05 ? 'reverse' : 'beta'; }
    else { // Regler hält die Propellerdrehzahl, aber nie unter den Flugfein-Anschlag
      const need = 14 + 18 * tq + V / KT * 0.1; target = Math.max(TP.fine, need); mode = target <= TP.fine + 0.3 ? 'fine stop' : 'governing'; }
    if (armed && !auto && t > 6.4 && tq < 0.12 && inp.pl > 0.8) auto = true;
    b += cl01(target - b, -14 * DT, 14 * DT);
    // Propellerdrehzahl: im Lauf vom Regler gehalten, in Segelstellung bleibt der Propeller stehen
    const npT = b > 70 ? (inp.fire ? 0.12 : 0) : inp.fire ? (mode === 'beta' || mode === 'reverse' ? 0.7 + 0.25 * Math.max(0, -inp.pl) : mode === 'fine stop' && tq < 0.3 ? 0.78 + 0.2 * tq : 1) : (b > 60 ? 0 : 0.8);
    np += (npT - np) * (1 - Math.exp(-DT / (npT < np && b > 60 ? 2.2 : 1.1)));
    const thrust = inp.fire || b < 60 ? (b < 3 ? -0.55 * Math.max(0, -inp.pl) * np - 0.04 : (mode === 'governing' || mode === 'fine stop' ? tq * (1 - V / KT / 400) : 0.02)) - (inp.fire ? 0 : 0.25 * (1 - (b - 15) / 45)) : 0;
    R.push({ t, b, np, ng: inp.ng, tq: inp.fire ? tq : 0, pl: inp.pl, cl: inp.cl, kt: inp.kt, mode, thrust, auto, armed: armed && !auto, fire: inp.fire });
  }
  return { R, T: c.T, id };
}

/* ---------- Einflüsse des Propellers beim Start (Effekte) ---------- */
// Startlauf und Steigflug der Cessna: Fahrt, Anstellwinkel, Längsneigung. Rotation bei 55 kt.
const FX = { T: 30 };
function fxState(t) {
  const kt = Math.min(75, 55 * sm01(t, 2, 16) + 20 * sm01(t, 16, 22)), rot = sm01(t, 15.5, 18), pitch = 3.5 + 7 * rot - 1.5 * sm01(t, 24, 28);
  const aoa = 1.5 + 10 * rot - 2 * sm01(t, 22, 28), thr = sm01(t, 1, 2.5), dPitch = (sm01(t, 15.6, 18.1) - sm01(t, 15.8, 18.3)) * 7 / 0.2;   // Nickrate in °/s (positiv: Nase hoch); rot = sm01(t, 15.5, 18)
  // Höhe in ft: nach dem Abheben weich in ein Steigen mit gut 700 ft/min (C172, 75 kt)
  const alt = t > 18 ? 11.7 * ((t - 18) - 2 * (1 - Math.exp(-(t - 18) / 2))) : 0;
  return { kt, pitch, aoa, thr, dPitch, alt, air: t > 18, rot };
}
// Anteile am Giermoment (nach links positiv) für Rechtsdrehung von hinten; Grösse nur zum Vergleich
function fxParts(t, dir) {
  const s = fxState(t), v = s.kt / 75, p = s.thr, low = 1 - 0.55 * v;
  const torque = p * low * 0.9, slip = p * low * 1.0, pf = p * Math.max(0, s.aoa - 1.5) / 10 * 0.9 * (0.5 + 0.5 * low), gyro = -s.dPitch / 3.5 * 0.8;
  const k = dir === 'ccw' ? -1 : 1;
  return { torque: torque * k, slip: slip * k, pf: pf * k, gyro: gyro * k, s };
}

if (typeof module !== 'undefined') module.exports = { PR, STATIONS, propCalc, station, engQ, fixedRpm, csBlade, CS, govRun, GOV, GOV_RUNS, TP, tpRun, TP_RUNS, fxState, fxParts, KT };
