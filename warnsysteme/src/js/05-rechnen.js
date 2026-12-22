// Rechnungen (auch mit node prüfbar): die Warnlogik (FWC, flight warning computer), die Flugphasen mit ihren Sperren,
// die Reihenfolge der Töne und eine einfache Flugmechanik der A321neo in der Längsbewegung.
// Aufbau und Meldungen folgen veröffentlichten Beschreibungen der A320-Familie, Beiwerte und Sperrlisten sind Lehrwerte.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const rhoAt = hft => RHO0 * Math.pow(Math.max(0.2, 1 - 2.25577e-5 * Math.max(0, hft * FT)), 4.2559);

/* ---------- Flugzeug ---------- */
const AF = { m: 72000, S: 122.6, CLa: 5.7, k: 1 / (Math.PI * 10.45 * 0.8), T0: 285000, VMO: 350, MMO: 0.82, VR: 145 };
// Klappenstufen des Modells: 0, 1, 1+F, 2, 3, FULL. st = Überziehwinkel, sw = Beginn der Stall-Warnung (Grad)
const CF = [
  { n: '0', CL0: 0.17, CD0: 0.020, st: 13, sw: 9.9, prot: 8.2, max: 9.4, vfe: 350 },
  { n: '1', CL0: 0.30, CD0: 0.026, st: 15, sw: 11.4, prot: 9.4, max: 10.8, vfe: 235 },
  { n: '1+F', CL0: 0.55, CD0: 0.036, st: 15, sw: 11.1, prot: 9.2, max: 10.6, vfe: 225 },
  { n: '2', CL0: 0.72, CD0: 0.045, st: 15.5, sw: 11.3, prot: 9.3, max: 10.8, vfe: 215 },
  { n: '3', CL0: 0.90, CD0: 0.062, st: 15.7, sw: 11.2, prot: 9.2, max: 10.7, vfe: 195 },
  { n: 'FULL', CL0: 1.10, CD0: 0.085, st: 16, sw: 11.1, prot: 9.1, max: 10.6, vfe: 190 },
];
function clOf(cf, a) {
  const st = cf.st * RD, w = 2.5 * RD; a = Math.max(-11 * RD, a);
  if (a < st - w) return cf.CL0 + AF.CLa * a;
  if (a < st) { const u = (a - (st - w)) / w; return cf.CL0 + AF.CLa * ((st - w) + w * (u - u * u / 2)); }
  const pk = cf.CL0 + AF.CLa * (st - w / 2); return Math.max(0.72 * pk, pk - (a - st) * 2.6);
}
const cdOf = (cf, a, cl, gp, sb) => cf.CD0 + cl * cl * AF.k + gp * 0.018 + sb * 0.035 + Math.max(0, a - (cf.st - 1.5) * RD) * 1.3;
// Fahrt (kt CAS) für 1 g bei einem Anstellwinkel (Grad)
const vAt = (cf, aDeg) => Math.sqrt(2 * AF.m * G0 / (RHO0 * AF.S * clOf(cf, aDeg * RD))) / KT;
const speeds = cf => ({ vs: vAt(cf, cf.st), vsw: vAt(cf, cf.sw), vls: vAt(cf, cf.st) * 1.23 });
// Fahrt, die MMO in einer Druckhöhe entspricht (kompressibel), und die gültige Höchstfahrt
const isaP = hft => { const h = hft * FT; return h < 11000 ? 101325 * Math.pow(1 - 2.25577e-5 * h, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6); };
const casOfMach = (M, hft) => { const qc = isaP(hft) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 661.47 * Math.sqrt(5 * (Math.pow(qc / 101325 + 1, 2 / 7) - 1)); };
const machOfCas = (v, hft) => { const qc = 101325 * (Math.pow(1 + 0.2 * (v / 661.47) ** 2, 3.5) - 1); return Math.sqrt(5 * (Math.pow(qc / isaP(hft) + 1, 2 / 7) - 1)); };
const vmoAt = hft => Math.min(AF.VMO, casOfMach(AF.MMO, hft));
const crossover = () => { let a = 15000, b = 35000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; casOfMach(AF.MMO, m) > AF.VMO ? a = m : b = m; } return a; };

/* ---------- Zustand ---------- */
// h = Höhe der Räder über Grund (ft, Platz auf Meereshöhe), v = kt CAS, gam/a/pitch = Grad, thr = N1 (0 … 1), sb = Störklappen 0/1
function newState(o) {
  const s = Object.assign({ t: 0, x: 0, h: 0, v: 0, gam: 0, a: 0, pitch: 0, thr: 0.2, thrC: null, sb: 0, conf: 0, gear: 1, gp: null, park: 0, trim: 1.0, law: 'normal', eng: [1, 1], ap: 1, sel: 10000, gnd: 0, vs: 0,
    f: {}, mode: 'level', hT: null, vT: null, brk: 0, off: 0, tows: 1, afl: 0, end: '' }, o || {});
  if (s.gp === null) s.gp = s.gear; if (s.thrC === null) s.thrC = s.thr; if (s.hT === null) s.hT = s.h;
  s.f = Object.assign({}, s.f); s.eng = s.eng.slice();
  if (!s.gnd) { const cf = CF[s.conf], q = 0.5 * RHO0 * (s.v * KT) ** 2; s.a = lim_((AF.m * G0 * Math.cos(s.gam * RD) / (q * AF.S) - cf.CL0) / AF.CLa / RD, -3, cf.st); s.pitch = s.a + s.gam; }
  s.vs = Math.sin(s.gam * RD) * s.v * KT / Math.sqrt(rhoAt(s.h) / RHO0) / FT * 60;
  return s;
}
const tMax = h => AF.T0 * Math.pow(rhoAt(h) / RHO0, 0.8);
const thrustOf = (n1, h) => tMax(h) * (0.035 + 0.965 * Math.pow(lim_((n1 - 0.2) / 0.8, 0, 1), 1.7));
// N1 für einen Schub (Umkehrung), für den selbsttätigen Schub
const n1For = (T, h) => 0.2 + 0.8 * Math.pow(lim_((T / tMax(h) - 0.035) / 0.965, 0, 1), 1 / 1.7);
// Ein Schritt. mode: 'level' (hT halten) · 'gam' (gT halten) · 'pull' (Höhe halten, bis der Flügel nicht mehr kann) · 'recover' · 'roll' (Startlauf) · 'stop'
function step(s, dt) {
  s.t += dt; if (s.end) return s;
  const cf = CF[s.conf], rho = rhoAt(s.h), Vt = Math.max(1, s.v * KT / Math.sqrt(rho / RHO0)), q = 0.5 * rho * Vt * Vt, W = AF.m * G0;
  s.thr += lim_(s.thrC - s.thr, -0.16 * dt, 0.2 * dt); s.gp += lim_(s.gear - s.gp, -dt / 9, dt / 9);
  if (s.eng[0] + s.eng[1] === 0) s.thr = Math.max(0, s.thr - 0.1 * dt);
  const eng = (s.eng[0] + s.eng[1]) / 2;
  if (s.gnd) {
    const T = thrustOf(s.thr, 0) * eng, to = s.thrC > 0.8 && !s.brk;
    const mu = s.brk ? 0.28 : 0.018, D = q * AF.S * cf.CD0 * 1.6;
    let acc = (T - D) / AF.m - (s.v > 0.5 || s.brk ? mu * G0 : 0); if (!to && !s.brk && s.v < 1) acc = 0;
    if (s.park && !s.brk) acc = Math.min(acc, s.v < 1 ? 0 : -2);
    s.v = Math.max(0, s.v + acc / KT * dt); s.x += s.v * KT * dt;
    const rot = to && s.v >= AF.VR ? 1 : 0; s.pitch += lim_((rot ? 12 : 0) - s.pitch, -3 * dt, 3 * dt); s.a = s.pitch; s.vs = 0; s.gam = 0;
    if (q * AF.S * clOf(cf, s.a * RD) > W && s.pitch > 3) { s.gnd = 0; s.lift = s.t; s.mode = 'climbout'; }
    return s;
  }
  // Schub: selbsttätig auf Fahrt vT
  if (s.vT && !s.afl) { const cl = clOf(cf, s.a * RD), D = q * AF.S * cdOf(cf, s.a * RD, cl, s.gp, s.sb); s.thrC = lim_(n1For((D + W * Math.sin(s.gam * RD) + (s.vT - s.v) * 9000) / Math.max(0.5, eng), s.h), 0.2, 0.93); }
  let gT = s.gT || 0;
  if (s.mode === 'level' || s.mode === 'pull') gT = lim_((s.hT - s.h) * FT / Math.max(40, Vt) / 6 / RD, -6, 8);
  let aC;
  if (s.mode === 'climbout') aC = lim_(15 - s.gam, 0, cf.st + 4);
  else if (s.mode === 'recover') aC = 4;
  else {
    const nC = Math.cos(s.gam * RD) + lim_((gT - s.gam) * RD * 0.55, -0.045, 0.045) * Vt / G0;
    aC = ((nC * W / (q * AF.S)) - cf.CL0) / AF.CLa / RD;
  }
  const aM = s.law === 'normal' ? (s.mode === 'climbout' ? cf.prot : cf.prot) : cf.st + 6; aC = lim_(aC, -4, s.soft ? Math.min(aM, Math.min(cf.sw - 1.5, cf.prot - 1)) : aM);
  s.a += lim_((aC - s.a) * Math.min(1, dt / 0.35), -4 * dt, 3 * dt);
  // Alpha floor: im Normal law gibt das Autothrust vollen Schub, bevor es gefährlich wird
  if (s.law === 'normal' && s.a > cf.prot - 0.3 && s.h > 100 && s.mode !== 'climbout') { s.afl = 1; s.thrC = 1; }
  const cl = clOf(cf, s.a * RD), D = q * AF.S * cdOf(cf, s.a * RD, cl, s.gp, s.sb), n = q * AF.S * cl / W;
  // Überzogen dicht am Boden: ein Flügel fällt weg
  if (s.mode === 'climbout' && s.a > cf.st - 0.3) s.rollR = (s.rollR || 0) + dt * 5; else s.rollR = (s.rollR || 0) * Math.exp(-dt);
  s.roll = lim_((s.roll || 0) + s.rollR * dt, -90, 90); if (s.roll > 38) { s.end = 'Stalled. One wing drops, and there is no height to recover.'; return s; }
  s.n = n; s.gam += G0 / Vt * (n * Math.cos((s.roll || 0) * RD) - Math.cos(s.gam * RD)) / RD * dt;
  const Vd = (thrustOf(s.thr, s.h) * eng - D) / AF.m - G0 * Math.sin(s.gam * RD);
  s.acc = Vd / KT * Math.sqrt(rho / RHO0); s.v = Math.max(40, s.v + s.acc * dt);
  const vz = Vt * Math.sin(s.gam * RD); s.h += vz / FT * dt; s.x += Vt * Math.cos(s.gam * RD) * dt; s.vs = vz / FT * 60; s.pitch = s.a + s.gam;
  if (s.h < 0) { s.h = 0; if (s.lift && s.t - s.lift < 40) s.end = 'The wing cannot carry the aircraft.'; else { s.gnd = 1; s.gam = 0; s.brk = 1; s.thrC = 0.2; s.pitch = Math.max(0, s.pitch); } }
  return s;
}

/* ---------- Flugphasen ---------- */
const PH = [null,
  { n: 'Electrical power on', s: 'until the first engine runs' }, { n: 'First engine started', s: 'until take-off thrust' }, { n: 'Take-off thrust set', s: 'until 80 kt' },
  { n: '80 kt', s: 'until lift-off' }, { n: 'Lift-off', s: 'until 1,500 ft' }, { n: 'Climb, cruise, descent', s: '1,500 ft up, down to 800 ft' },
  { n: '800 ft', s: 'until touchdown' }, { n: 'Touchdown', s: 'until 80 kt' }, { n: 'Below 80 kt', s: 'until the engines are off' }, { n: 'Engines off', s: 'for 5 minutes' }];
// Phase aus dem Zustand und der letzten Phase (die Phase läuft vorwärts, ausser beim Startabbruch: der führt zu 9)
function phaseOf(s, was) {
  const run = s.eng[0] || s.eng[1], to = s.thrC > 0.8;
  if (s.gnd) {
    if (!run) return was >= 8 ? 10 : 1;
    if (was === 7 || was === 6 || was === 5 || was === 8) return s.v > 80 ? 8 : 9;
    if (was === 9 && !to) return 9;
    if (to) return s.v < 80 ? 3 : 4;
    return was === 3 || was === 4 ? (s.v > 80 ? 8 : 9) : 2;
  }
  if (was <= 5 && s.h < 1500 && was >= 1) return 5;
  if (s.h < 800 && s.vs < 200 && was >= 6) return 7;
  if (was === 7 && s.h < 800) return 7;
  return 6;
}

/* ---------- Warnungen ---------- */
// p = Rang des Tons (1 zuerst), l = Stufe (3 Warnung, 2 Vorsicht, 1 Hinweis), snd = Ton, inh = gesperrte Flugphasen, nc = lässt sich mit MASTER WARN
// nicht abstellen, ttl/act = Zeilen auf dem E/WD, sec = Folgeausfälle, pg = Seite auf dem unteren Bildschirm, pfd = Text auf dem PFD
const AL = {
  stall: { p: 1, l: 3, n: 'Stall warning', snd: 'stall', nc: 1, pfd: 'STALL', inh: [] },
  wind: { p: 2, l: 3, n: 'Windshear', snd: 'wind', nc: 1, pfd: 'WINDSHEAR', inh: [] },
  terr: { p: 3, l: 3, n: 'Terrain: PULL UP', snd: 'terr', nc: 1, pfd: 'PULL UP', inh: [] },
  tcas: { p: 4, l: 3, n: 'TCAS resolution advisory', snd: 'tcas', nc: 1, quiet: 1, inh: [] },
  over: { p: 5, l: 3, n: 'Overspeed', snd: 'crc', nc: 1, ttl: 'OVERSPEED', act: s => [s.conf ? '-VFE........' + CF[s.conf].vfe : '-VMO/MMO....350/.82'], inh: [] },
  cfgF: { p: 6, l: 3, n: 'Slats/flaps not set', snd: 'crc', ttl: 'CONFIG', ttl2: 'SLATS NOT IN T.O CONFIG', cfg: 1, inh: [] },
  cfgS: { p: 7, l: 3, n: 'Speed brake out', snd: 'crc', ttl: 'CONFIG', ttl2: 'SPD BRK NOT RETRACTED', cfg: 1, inh: [] },
  cfgT: { p: 8, l: 3, n: 'Pitch trim wrong', snd: 'crc', ttl: 'CONFIG', ttl2: 'PITCH TRIM NOT IN T.O RANGE', cfg: 1, inh: [] },
  cfgP: { p: 9, l: 3, n: 'Parking brake on', snd: 'crc', ttl: 'CONFIG', ttl2: 'PARK BRK ON', cfg: 1, inh: [] },
  fire: { p: 10, l: 3, n: 'Engine 1 fire', snd: 'crc', ttl: 'ENG 1 FIRE', act: () => ['-THR LEVER 1.....IDLE', '-ENG MASTER 1.....OFF', '-ENG 1 FIRE P/B..PUSH', '-AGENT 1........DISCH'], pg: 'eng', inh: [] },
  gear: { p: 11, l: 3, n: 'Landing gear not down', snd: 'crc', ttl: 'L/G GEAR NOT DOWN', pg: 'wheel', inh: [3, 4, 5] },
  cab: { p: 12, l: 3, n: 'Excess cabin altitude', snd: 'crc', ttl: 'CAB PR EXCESS CAB ALT', act: () => ['-CREW OXY MASKS....ON', '-DESCENT......INITIATE'], pg: 'press', inh: [1, 2, 3, 4, 5, 7, 8, 9, 10] },
  apoff: { p: 13, l: 3, n: 'Autopilot off', snd: 'cav', ttl: 'AUTO FLT AP OFF', inh: [] },
  hyd: { p: 20, l: 2, n: 'Green hydraulics', snd: 'sc', ttl: 'HYD G RSVR LO LVL', act: () => ['-PTU..............OFF', '-GREEN ENG 1 PUMP.OFF'], sec: ['*F/CTL', '*WHEEL'], pg: 'hyd', sts: ['L/G...GRVTY EXTN ONLY', 'LDG DIST PROC...APPLY', 'INOP: G HYD, N/W STRG'], inh: [4, 5] },
  gen: { p: 21, l: 2, n: 'Generator 1', snd: 'sc', ttl: 'ELEC GEN 1 FAULT', act: () => ['-GEN 1....OFF THEN ON'], pg: 'elec', sts: ['INOP: GEN 1'], inh: [3, 4, 5, 7, 8] },
  bleed: { p: 22, l: 2, n: 'Engine 1 bleed', snd: 'sc', ttl: 'AIR ENG 1 BLEED FAULT', act: () => ['-ENG 1 BLEED......OFF'], pg: 'bleed', sts: ['INOP: ENG 1 BLEED'], inh: [3, 4, 5, 7, 8] },
  dmc: { p: 30, l: 1, n: 'Spare display computer', snd: '', ttl: 'EIS DMC 3 FAULT', sts: ['INOP: DMC 3'], inh: [3, 4, 5, 7, 8] },
};
const ORDER = Object.keys(AL).sort((a, b) => AL[a].p - AL[b].p);
const TOGA = s => s.gnd && s.thrC > 0.8;
const FLAPOK = c => c >= 2 && c <= 4, TRIMOK = t => t >= -1 && t <= 3;          // Start mit CONF 1+F, 2 oder 3; Trimmbereich (Lehrwert, Grad UP)
// Bedingungen: f = Störung von Hand gesetzt
function cond(id, s, F) {
  if (s.f[id]) return true; const cf = CF[s.conf];
  const test = s.gnd && s.v < 80 && F.cfg, to = TOGA(s) && s.tows;
  switch (id) {
    case 'stall': return !s.gnd && s.law !== 'normal' && s.a > cf.sw - (F.act.stall ? 0.5 : 0);
    case 'over': { if (s.gnd) return false; const v0 = s.conf ? cf.vfe : vmoAt(s.h); return s.v > v0 + (F.act.over ? 0 : 4); }
    case 'cfgF': return (test || to) && !FLAPOK(s.conf);
    case 'cfgS': return (test || to) && s.sb > 0;
    case 'cfgT': return (test || to) && !TRIMOK(s.trim);
    case 'cfgP': return to && !!s.park;
    // Radiohöhe unter 750 ft, Triebwerke nicht auf hoher Leistung, Klappen draussen oder nicht
    case 'gear': return !s.gnd && s.gp < 0.98 && s.h < 750 && s.thr < 0.75 && s.vs < 0;
  }
  return false;
}
function newFwc() { return { t: 0, act: {}, phase: 0, chime: [], snd: '', sndT: 0, sndWas: '', emer: {}, cfg: 0, cfgOk: 0, sts: 0, stsDue: 0, rclPh: 0, norm: 0, alt: { st: 'far', t: -9 }, log: [] }; }
const shown = F => ORDER.filter(id => F.act[id] && F.act[id].on);
// Ein Schritt der Warnrechner
function fwcStep(F, s, dt, phase) {
  F.t += dt; const ph = phase || phaseOf(s, F.phase || (s.gnd ? 1 : 6)); if (ph !== F.phase) { F.phase = ph; if (F.rclPh && F.rclPh !== ph) F.rclPh = 0; }
  if (TOGA(s) || s.v > 80) { F.cfg = 0; if (F.cfgOk && s.v > 80) F.cfgOk = 0; }
  for (const id of ORDER) {
    const D = AL[id], c = cond(id, s, F); let A = F.act[id];
    if (c && !A) A = F.act[id] = { t0: F.t, on: 0, ack: 0, sil: 0, clr: 0, done: 0 };
    if (!c && A) { delete F.act[id]; F.chime = F.chime.filter(x => x !== id); if (A.on) F.log.push([F.t, id, 0]); continue; }
    if (A && !A.on && !F.emer[id] && (!D.inh.includes(ph) || F.rclPh === ph)) { A.on = 1; A.ts = F.t; F.log.push([F.t, id, 1]); if (D.l === 2) F.chime.push(id); if (D.l === 3 || D.ttl) F.sts = 0; }
  }
  if (F.cfg && !['cfgF', 'cfgS', 'cfgT'].some(id => cond(id, s, F))) { F.cfg = 0; F.cfgOk = 1; }
  if (F.cfgOk && !(FLAPOK(s.conf) && !s.sb && TRIMOK(s.trim))) F.cfgOk = 0;
  // Höhenwarnung: 750 ft vor der gewählten Höhe, und wenn sie danach um mehr als 250 ft verlassen wird
  const d = Math.abs(s.h - s.sel), AA = F.alt, inhA = s.gnd || (s.gp > 0.98 && s.conf > 0) || !s.altw;
  if (inhA) AA.st = 'far';
  else if (AA.st === 'far') { if (d < 750 && d > 250) { AA.st = 'near'; AA.t = F.t; } else if (d <= 250) AA.st = 'in'; }
  else if (AA.st === 'near') { if (d <= 250) AA.st = 'in'; else if (d > 750) AA.st = 'far'; }
  else if (AA.st === 'in') { if (d > 250) { AA.st = 'dev'; AA.t = F.t; } }
  else if (AA.st === 'dev') { if (d <= 250) AA.st = 'in'; else if (d > 750) { AA.st = 'lost'; } }
  else if (AA.st === 'lost' && d <= 250) AA.st = 'in';
  // Welcher Ton jetzt: immer nur einer, der mit dem höchsten Rang
  const L = shown(F), top = L.find(id => AL[id].l === 3 && !F.act[id].sil);
  let sn = '', src = '';
  if (top) { sn = AL[top].snd; src = top; F.chT = 0; }
  else if (F.chime.length) { sn = 'sc'; src = F.chime[0]; F.chT = (F.chT || 0) + dt; if (F.chT > 1.1) { F.chime.shift(); F.chT = 0; } }
  else if (AA.st === 'near' && F.t - AA.t < 1.5 || AA.st === 'dev' || AA.st === 'lost') { if (!AA.sil) { sn = 'cch'; src = 'alt'; } }
  if (AA.st === 'in' || AA.st === 'far') AA.sil = 0;
  if (sn !== F.snd || src !== F.src && (sn === 'sc')) F.sndT = 0; else F.sndT += dt; F.snd = sn; F.src = src;
  F.mw = L.some(id => AL[id].l === 3 && !AL[id].quiet && !F.act[id].ack); F.mc = L.some(id => AL[id].l === 2 && !F.act[id].ack);
  if (F.norm > 0) F.norm -= dt;
  return F;
}
// Tasten. Gibt zurück, was geschah (für die Ansage)
function press(F, s, k) {
  const L = shown(F), top3 = L.filter(id => AL[id].l === 3), top2 = L.filter(id => AL[id].l === 2);
  if (k === 'mw') { const a = top3.filter(id => !AL[id].nc && !F.act[id].ack); a.forEach(id => { F.act[id].ack = F.act[id].sil = 1; }); if (['dev', 'lost'].includes(F.alt.st) && !a.length && !top3.length) { F.alt.sil = 1; return 'Sound off.'; } return a.length ? 'Light and sound off. The message stays.' : top3.length ? 'This warning cannot be switched off. It stops when the cause is gone.' : 'Nothing to cancel.'; }
  if (k === 'mc') { const a = top2.filter(id => !F.act[id].ack); a.forEach(id => { F.act[id].ack = 1; }); F.chime = []; return a.length ? 'Light off. The message stays.' : 'Nothing to cancel.'; }
  if (k === 'clr') {
    if (F.sts) { F.sts = 0; return 'Status page closed.'; }
    const id = ecamList(F)[0]; if (!id) return 'Nothing to clear.';
    if (AL[id].nc) return 'This warning cannot be cleared.';
    const A = F.act[id]; A.clr = A.ack = 1; if (AL[id].l === 3) A.sil = 1; F.chime = F.chime.filter(x => x !== id); if (AL[id].sts) F.stsDue = 1;
    if (!ecamList(F).length && F.stsDue) { F.sts = 1; F.stsDue = 0; return 'Message cleared. Now the status page shows what is lost.'; } return 'Message cleared.';
  }
  if (k === 'rcl') { const c = L.filter(id => F.act[id].clr); c.forEach(id => { F.act[id].clr = 0; }); const h = ORDER.filter(id => F.act[id] && !F.act[id].on && !F.emer[id]); if (h.length) F.rclPh = F.phase; F.sts = 0; if (!c.length && !h.length) { F.norm = 3; return 'NORMAL: nothing to recall.'; } return h.length ? 'Held-back messages are shown.' : 'Cleared messages are back.'; }
  if (k === 'rclh') { const e = Object.keys(F.emer); F.emer = {}; press(F, s, 'rcl'); return e.length ? 'Cancelled cautions are back.' : 'Nothing was cancelled.'; }
  if (k === 'sts') { F.sts = F.sts ? 0 : 1; return F.sts ? 'Status page.' : 'Status page closed.'; }
  if (k === 'emer') {
    const w = top3.filter(id => !F.act[id].sil); if (w.length) { w.forEach(id => { F.act[id].sil = F.act[id].ack = 1; }); return 'Sound off. The red message stays.'; }
    if (top2.length) { const id = top2[0]; F.emer[id] = 1; F.act[id].on = 0; F.chime = F.chime.filter(x => x !== id); return 'This caution is gone for the rest of the flight.'; } return 'Nothing to cancel.';
  }
  if (k === 'to') { if (!s.gnd || s.v > 5) return 'Only on the ground.'; F.cfg = 1; F.cfgOk = 0; return ['cfgF', 'cfgS', 'cfgT'].some(id => cond(id, s, F)) ? 'Test: not ready for take-off.' : 'Test: T.O CONFIG NORMAL.'; }
  return '';
}
// Nächste Massnahme der obersten Meldung ausführen
function doAction(F, s) {
  const id = ecamList(F).find(i => { const D = AL[i]; return D.act && D.l && F.act[i].done < D.act(s).length && i !== 'over'; }); if (!id) return '';
  const A = F.act[id], L = AL[id].act(s), line = L[A.done++];
  if (id === 'fire') { if (A.done === 2) s.eng = [0, 1]; if (A.done === 4) s.fireOut = s.t + 4; }
  if (id === 'cab' && A.done === 2) { s.mode = 'gam'; s.gT = -4; s.vT = 300; s.ap = 1; }
  return line;
}
const ecamList = F => shown(F).filter(id => AL[id].ttl && !F.act[id].clr);
// Zeilen des E/WD: links die Meldungen, rechts Sperrhinweis, Folgeausfälle, Memos. [Text, Farbe]
function ewdLines(F, s) {
  const L = [], Rr = [], ids = ecamList(F); let cfgT = 0;
  for (const id of ids) {
    const D = AL[id], c = D.l === 3 ? 'r' : 'a', A = F.act[id];
    if (D.cfg) { if (!cfgT) L.push(['CONFIG', c]); cfgT = 1; L.push([' ' + D.ttl2, c]); } else L.push([D.ttl, c]);
    if (D.act) D.act(s).slice(A.done).forEach(t => L.push([t, 'c']));
  }
  const over = L.length > 7; if (over) L.length = 7;
  if ([3, 4, 5].includes(F.phase)) Rr.push(['T.O INHIBIT', 'm']); if ([7, 8].includes(F.phase)) Rr.push(['LDG INHIBIT', 'm']);
  ids.forEach(id => (AL[id].sec || []).forEach(t => Rr.push([t, 'a'])));
  if (s.ap === 0 && !s.gnd && F.act.apoff) Rr.push(['AP OFF', 'r']);
  if (!L.length) {
    if (F.norm > 0) L.push(['NORMAL', 'g']);
    else if (s.gnd && (F.phase === 2 || F.phase === 9 && s.v < 1)) { L.push(['T.O AUTO BRK MAX', 'g'], ['    SIGNS ON', 'g'], ['    CABIN READY', 'g'], ['    SPLRS ARM', 'g'], FLAPOK(s.conf) ? ['    FLAPS T.O', 'g'] : ['    FLAPS........T.O', 'c'], F.cfgOk ? ['    T.O CONFIG NORMAL', 'g'] : ['    T.O CONFIG...TEST', 'c']); }
    else if (F.phase === 7 || (F.phase === 6 && s.gear && s.h < 2000)) { L.push([s.gp > 0.98 ? 'LDG LDG GEAR DN' : 'LDG LDG GEAR...DN', s.gp > 0.98 ? 'g' : 'c'], ['    SIGNS ON', 'g'], ['    CABIN READY', 'g'], ['    SPLRS ARM', 'g'], s.conf === 5 ? ['    FLAPS FULL', 'g'] : ['    FLAPS.......FULL', 'c']); }
    else { L.push(['SEAT BELTS', 'g'], ['NO SMOKING', 'g']); if (s.park && s.gnd) L.push(['PARK BRK', 'g']); if (s.sb) L.push(['SPEED BRK', 'a']); }
  }
  return { L, R: Rr, over, sts: shown(F).some(id => AL[id].clr && AL[id].sts) || shown(F).some(id => AL[id].sts) };
}
const sdPage = (F, s) => { if (F.sts) return 'sts'; const id = ecamList(F).find(i => AL[i].pg); if (id) return AL[id].pg; return s.gnd ? 'wheel' : F.phase === 7 || s.gear ? 'wheel' : 'cruise'; };
const stsLines = F => { const L = []; shown(F).forEach(id => (AL[id].sts || []).forEach(t => L.push(t))); return L; };

/* ---------- Töne: Verlauf der Lautstärke (Bild) und gesprochene Wörter ---------- */
const SND = {
  crc: { n: 'Continuous repetitive chime', per: 0.62, env: t => Math.exp(-(t % 0.31) * 9) },
  sc: { n: 'Single chime', per: 0, env: t => Math.exp(-t * 4) },
  stall: { n: 'Cricket and «STALL»', per: 2.0, say: 'Stall', at: [1.15], len: 0.6, env: t => t < 1.05 ? (Math.sin(t * 60) > 0 ? 0.9 : 0.15) : t > 1.15 && t < 1.75 ? 0.75 : 0 },
  wind: { n: '«WINDSHEAR»', per: 1.3, say: 'Windshear', at: [0.05], len: 0.95, env: t => t < 1.0 ? 0.6 + 0.3 * Math.abs(Math.sin(t * 9)) : 0 },
  terr: { n: '«PULL UP»', per: 1.3, say: 'Pull up', at: [0.05], len: 0.8, env: t => t < 0.85 ? 0.95 - 0.5 * (t > 0.38 && t < 0.46) : 0 },
  tcas: { n: '«CLIMB, CLIMB»', per: 2.6, say: 'Climb, climb', at: [0.05], len: 1.4, env: t => t < 0.6 || (t > 0.8 && t < 1.4) ? 0.8 : 0 },
  cav: { n: 'Cavalry charge', per: 1.5, env: t => t < 1.1 ? 0.5 + 0.45 * (1 - (t * 6 % 1)) : 0 },
  cch: { n: 'C chord', per: 0, env: () => 0.6 },
};
const sndEnv = (id, t) => { const s = SND[id]; if (!s) return 0; return s.env(s.per ? t % s.per : t); };

/* ---------- Ein ganzer Flug in kurzer Form (für die Flugphasen) ---------- */
// Punkte alle 0.25 s: Start, 8° Steigen auf 2500 ft, Reise, 3° Anflug, Landung auf dem nächsten Platz, Triebwerke aus
const FLIGHT = (() => {
  const P = [], dt = 0.25; let t = 0, x = 60, v = 0, h = 0, gam = 0, pitch = 0, st = 'off', gp = 1, conf = 2, thr = 0, eng = 0, ph = 1, tS = 0; const H = 2500, V0 = 150 * KT; let xTd = 0;
  const go = q => { st = q; tS = t; };
  const push = () => P.push({ t, x, v: v / KT, h, gam, pitch, a: pitch - gam, gp, conf, thr, eng, ph, vs: v * Math.sin(gam * RD) / FT * 60, gnd: h <= 0 ? 1 : 0 });
  while (t < 520) {
    push(); t += dt; const T = t - tS;
    if (st === 'off') { if (T > 14) { go('idle'); eng = 1; ph = 2; } }
    else if (st === 'idle') { thr = Math.min(0.2, thr + 0.02 * dt * 10); if (T > 14) { go('roll'); ph = 3; } }
    else if (st === 'roll') { thr = Math.min(0.9, thr + 0.25 * dt); if (thr > 0.6) v += 2.2 * dt; if (v / KT > 80) ph = 4; if (v / KT > 143) pitch = Math.min(9, pitch + 3 * dt); if (v >= V0) { go('climb'); ph = 5; h = 0.5; } }
    else if (st === 'climb') { const g = h < 60 ? 3 + h / 12 : 8; gam += lim_((h > H - 260 ? Math.max(0, (H - h) / 260 * 8) : g) - gam, -1.2 * dt, 2 * dt); pitch = gam + 6; if (h > 60) gp = Math.max(0, gp - dt / 9); if (h > 1500) { ph = 6; conf = Math.max(0, conf - 0.06 * dt * 2); } v += (v < 200 * KT && h > 1500 ? 1 : 0) * dt * 1.0; if (h > H - 4) { go('cruise'); h = H; gam = 0; } }
    else if (st === 'cruise') { thr = 0.55; gam = 0; pitch = 4; conf = Math.max(0, conf - 0.12 * dt); if (T > 34) go('desc'); }
    else if (st === 'desc') { thr = 0.5; gam += lim_(-3 - gam, -0.6 * dt, 0.6 * dt); if (T > 10) conf = Math.min(5, conf + dt / 9); if (h < 2000) gp = Math.min(1, gp + dt / 9); if (v > 138 * KT) v -= 0.55 * dt; pitch = gam + 5; if (h < 800) ph = 7; if (h < 45) go('flare'); }
    else if (st === 'flare') { thr = Math.max(0.2, thr - 0.15 * dt); gam = -0.7 - 2.3 * h / 45; pitch = Math.min(5, pitch + 1.6 * dt); if (h < 0.6) { go('out'); h = 0; gam = 0; ph = 8; xTd = x; } }
    else if (st === 'out') { thr = 0.2; pitch = Math.max(0, pitch - 2.5 * dt); v = Math.max(0, v - 2.4 * dt); if (v / KT < 80) ph = 9; if (v < 0.1 && T > 38) { go('end'); eng = 0; ph = 10; } }
    else { thr = Math.max(0, thr - 0.03 * dt * 4); if (T > 14) { push(); break; } }
    x += v * Math.cos(gam * RD) * dt; if (h > 0) h = Math.max(0.1, h + v * Math.sin(gam * RD) * dt / FT);
  }
  const at = t0 => { const i = lim_(Math.floor(t0 / dt), 0, P.length - 2), a = P[i], b = P[i + 1], u = lim_(t0 / dt - i, 0, 1), o = {}; for (const k in a) o[k] = ['ph', 'eng', 'gnd'].includes(k) ? a[k] : a[k] + (b[k] - a[k]) * u; return o; };
  const start = ph0 => P.find(p => p.ph === ph0).t;
  return { P, T: P[P.length - 1].t, at, start, xTd, x2: xTd - 380 };
})();
// Wann wird eine Störung gezeigt, die in Phase p entsteht?
function showsIn(id, p) { for (let q = p; q <= 10; q++) if (!AL[id].inh.includes(q)) return q; return 0; }

/* ---------- Strömung um ein Profil (Joukowski) für den Prüfstand: Staupunkt und Stromlinien ---------- */
const JK = (() => {
  const c = 1, mx = -0.09, my = 0.06, R = Math.hypot(c - mx, my), be = Math.asin(my / R);
  const map = (X, Y) => { const d = X * X + Y * Y; return [X + X * c / d, Y - Y * c / d]; };           // z = ζ + c²/ζ
  const outline = n => [...Array(n)].map((_, i) => { const t = i / n * 2 * Math.PI - be; return map(mx + R * Math.cos(t), my + R * Math.sin(t)); });
  // Staupunkt vorn: Winkel auf dem Kreis π + β + 2α
  const stag = al => { const t = Math.PI + be + 2 * al; return map(mx + R * Math.cos(t), my + R * Math.sin(t)); };
  // Geschwindigkeit in der ζ-Ebene (Kreis, Anströmung unter α, Kutta-Zirkulation)
  const vel = (X, Y, al) => {
    const x = X - mx, y = Y - my, r2 = x * x + y * y, ca = Math.cos(al), sa = Math.sin(al), k = R * R / (r2 * r2), G = 2 * R * Math.sin(al + be);
    const wx = ca - k * ((x * x - y * y) * ca + 2 * x * y * sa) + G * y / r2, wy = sa - k * (2 * x * y * ca - (x * x - y * y) * sa) - G * x / r2; return [wx, wy];
  };
  const line = (y0, al, n) => {                                       // Stromlinie in der z-Ebene; Schrittweite in ζ
    let X = -4.2, Y = y0 - 1.5 * Math.tan(al); const out = [];
    for (let i = 0; i < (n || 260); i++) {
      const d = Math.hypot(X - mx, Y - my); if (d < R * 1.002) { const q = R * 1.004 / d; X = mx + (X - mx) * q; Y = my + (Y - my) * q; }
      if (i % 2 === 0) out.push(map(X, Y)); let v = vel(X, Y, al), s = Math.hypot(v[0], v[1]) || 1; const h = 0.035, mxx = X + v[0] / s * h / 2, myy = Y + v[1] / s * h / 2; v = vel(mxx, myy, al); s = Math.hypot(v[0], v[1]) || 1; X += v[0] / s * h; Y += v[1] / s * h; if (X > 3.6) break;
    } return out;
  };
  return { outline, stag, line, vel, map, R, mx, my, be };
})();
if (typeof module !== 'undefined') module.exports = { AF, CF, clOf, vAt, speeds, vmoAt, casOfMach, machOfCas, crossover, newState, step, phaseOf, PH, AL, ORDER, newFwc, fwcStep, press, doAction, ecamList, ewdLines, sdPage, stsLines, shown, SND, sndEnv, FLIGHT, showsIn, JK, FLAPOK, TRIMOK, KT, FT, RD };
