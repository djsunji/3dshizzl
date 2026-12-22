/* Diamond DA42 NG, Teil 00: Rechenkern ohne Bild. Zwei Dieselmotoren mit elektronischer Regelung, Verstellpropeller mit Segelstellung, Leistung und Widerstand,
   asymmetrischer Flug und VMCA, Start mit und ohne Motorausfall, Fahrwerk, Kraftstoff, Bordnetz, Enteisung. Läuft ohne Browser (node da42/src/pruefen.js).
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts. Gieren und Querlage: + nach rechts. Index 0 = linker Motor, 1 = rechter.
   Zahlen nach Flughandbuch 7.01.15-E und EASA-Datenblatt A.005; Beiwerte so gewählt, dass die veröffentlichten Leistungen herauskommen. */
const PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mod = (x, m) => ((x % m) + m) % m;
function tab(t, x) { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1]; }
const ramp = (a, b, r, dt) => a < b ? Math.min(b, a + r * dt) : Math.max(b, a - r * dt);
const appr = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const KT = 0.514444, FT = 0.3048, FPM = 0.00508, G = 9.80665, RHO = 1.225;

const DA = {
  m: 1900, S: 16.29, b: 13.42, AR: 11.06, e: 0.78, cd0: 0.0295, cdGear: 0.019, cdApp: 0.014, cdLdg: 0.045,
  Pmax: 123.5, Pcont: 114, D: 1.87, gear: 1.69,                        // kW je Motor, Propellerdurchmesser, Untersetzung des Getriebes
  zE: 1.72, pf: 0.10,                                                 // Motor ab Flugzeugmitte; P-Faktor: Verschiebung des Schubmittelpunkts nach rechts
  rudR: 29, rudL: 27, low: 12, feath: 81, lock: 15,                   // Seitenruder rechts/links, Blattwinkel: kleinster, Segelstellung, Anlaufsperre
  VMCA: 76, VYSE: 85, VR: 76, VY: 90, VNO: 151, VNE: 188, VLOR: 152, VLOE: 188, VAPP: 133, VLDG: 113,
  main: 94.6, aux: 50                                                 // ausfliegbare Liter je Seite
};
DA.W = DA.m * G;
const RPMT = [[0, 1500], [0.2, 1650], [0.4, 1780], [0.6, 1900], [0.75, 2000], [0.92, 2100], [1, 2300]];      // Solldrehzahl des Propellers über der Last

/* ---------- Leistung und Widerstand ---------- */
const qOf = V => 0.5 * RHO * V * V;
/* Schub eines Propellers in N bei P kW und V m/s (Fahrt über Grund am Boden; im Stand begrenzt) */
function thrust(P, V) { if (P <= 0) return 0; const st = 2550 * Math.pow(P / DA.Pmax, 0.72), eta = 0.80 - 0.10 * sstep(60, 25, V); return Math.min(st * (1 - 0.0028 * V), eta * P * 1000 / Math.max(V, 1)); }
/* Zusatzwiderstand eines stehenden oder mitgedrehten Propellers, als Fläche in m²; f = Segelstellung 0 bis 1 */
const propArea = f => lerp(0.40, 0.018, clamp(f, 0, 1));
function cl(V, n) { return (n || 1) * DA.W / (qOf(Math.max(V, 5)) * DA.S); }
/* Widerstand in N; cfg: gear 0..1, flap in Grad, dead = Fläche der stehenden Propeller, asym = Anteil des Ruderausschlags */
function drag(V, cfg) {
  cfg = cfg || {}; const C = cl(V), f = cfg.flap || 0, fl = f <= 20 ? DA.cdApp * f / 20 : lerp(DA.cdApp, DA.cdLdg, (f - 20) / 22);
  const cd = DA.cd0 + DA.cdGear * (cfg.gear || 0) + fl + C * C / (PI * DA.AR * DA.e) + 0.0085 * Math.pow(cfg.asym || 0, 2);
  return qOf(V) * (DA.S * cd + (cfg.dead || 0));
}
/* Steigen in m/s bei der Fahrt V; pw = Leistung [links, rechts] in kW */
function climb(V, pw, cfg) { return (thrust(pw[0], V) + thrust(pw[1], V) - drag(V, cfg)) * V / DA.W; }

/* ---------- Asymmetrischer Flug ---------- */
const CND = 0.000640, KBANK = 0.0215;                     // Giermoment je Grad Seitenruder; Hilfe der Querlage je Grad (als Anteil von W · 1 m)
/* Giermoment der Motoren in Nm, + = Nase nach rechts. Der Schub greift wegen des P-Faktors bei beiden Motoren etwas rechts der Welle an. */
function yawMoment(V, pw, dead) { const aL = DA.zE - DA.pf, aR = DA.zE + DA.pf, q = qOf(V); return thrust(pw[0], V) * aL - thrust(pw[1], V) * aR - q * (dead[0] || 0) * DA.zE + q * (dead[1] || 0) * DA.zE; }
/* nötiges Seitenruder in Grad (+ rechts); bank + = rechts hängend. arm = Hebelarm des Leitwerks (Schwerpunkt), 1 = normal */
function rudderReq(V, pw, dead, bank, arm) { const N = yawMoment(V, pw, dead) + DA.W * KBANK * clamp(bank || 0, -8, 8) * 0.5; return -N / (qOf(V) * DA.S * DA.b * CND * (arm || 1)); }
/* VMCA in Knoten: kleinste Fahrt, bei der das volle Seitenruder reicht. o: side (ausgefallener Motor), pow (Anteil), feath, bank (zum laufenden Motor), arm */
function vmca(o) {
  o = Object.assign({ side: 0, pow: 1, feath: 0, bank: 5, arm: 1 }, o || {}); const pw = [0, 0], dead = [0, 0], s = o.side ? -1 : 1; pw[1 - o.side] = DA.Pmax * o.pow; dead[o.side] = propArea(o.feath);
  const lim = o.side ? DA.rudL : DA.rudR; let lo = 15, hi = 90; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (s * rudderReq(m, pw, dead, s * o.bank, o.arm) > lim) lo = m; else hi = m; } return lo / KT;
}
/* Höchste Leistung des Motors mit der Höhe: Turbolader hält sie bis zur Volldruckhöhe, ein Saugmotor verliert von Anfang an. h in Fuss */
const sigma = h => Math.pow(1 - 6.8756e-6 * h, 4.2559);
const powAlt = (h, turbo) => turbo ? Math.min(1, sigma(h) / sigma(10000)) : 1.132 * sigma(h) - 0.132;

/* ---------- Zustand ---------- */
function newEng() { return { master: false, lever: 0, load: 0, P: 0, rpm: 0, run: false, starter: false, glow: 0, crank: 0, pitch: DA.lock, feath: 0, fail: false, loss: 0, ecu: 'A', voter: 'AUTO', badA: false, cool: 15, oilT: 15, gbT: 15, oilP: 0, ff: 0, rail: 0, pump: false, accu: 1, locked: true, test: 0 }; }
function newState() {
  return { t: 0, mode: 'ground', phase: '', e: [newEng(), newEng()], master: false, alt: [true, true], avio: false, volts: 0, chg: 0.95, bkp: 30, amps: [0, 0],
    V: 0, h: 0, vs: 0, x: 0, z: 0, psi: 0, phi: 0, pit: 0, beta: 0, yr: 0, rud: 0, ail: 0, elev: 0, tV: 120 * KT, feet: 'auto', bankT: 0, level: true, brake: true, vm: 76, asym: 0, loc: 0, n: 1,
    gear: 1, gearTo: 1, emg: false, hyd: 0, gpump: false, flap: 0, flapTo: 0, sm: [80, 80], sa: [30, 30], sel: ['ON', 'ON'], xfer: [false, false], fuelX: 1, stopLim: false,
    ice: 0, icing: false, tks: 'off', tksF: 30, tksT: 0, canopy: 0, door: 0, lights: false, land: false, fTO: null, tF: 0, seq: null, note: null, noteN: 0 };
}
function say(E, k) { E.note = k; E.noteN++; }
const deadArea = (E, i) => { const g = E.e[i]; return g.run && g.P > 4 ? 0 : g.rpm < 60 && g.feath < 0.5 ? 0.12 : propArea(g.feath); };
function lamps(E) {
  const on = E.volts > 18, L = { gearG: on && E.gear > 0.995, gearR: on && E.gear < 0.995 && E.gear > 0.005, horn: false };
  E.e.forEach((g, i) => { const s = 'LR'[i]; L['fail' + s] = on && g.master && E.mode !== 'ground' && !g.run; L['ecu' + s] = on && g.badA; L['alt' + s] = on && g.master && (!E.alt[i] || g.rpm < 500); L['oil' + s] = on && g.master && g.oilP < 1.5; L['glow' + s] = on && g.glow > 0; L['start' + s] = g.starter; L['fuel' + s] = on && E.sm[i] < 12; });
  L.horn = on && E.gear < 0.995 && E.mode !== 'ground' && (E.flapTo > 30 || E.e.some(g => g.master && g.lever < 0.2)); L.stop = E.stopLim; return L;
}

/* ---------- Motor und Propeller ---------- */
function stepEng(E, i, dt) {
  const g = E.e[i], V = E.V, air = V > 25, bus = E.volts > 18;
  const src = E.sel[i] === 'OFF' ? -1 : E.sel[i] === 'X' ? 1 - i : i, fuel = src >= 0 && E.sm[src] > 0.05;
  /* Steuergeräte: AUTO schaltet bei einem Fehler selbst auf B um */
  if (g.voter !== 'AUTO') g.ecu = g.voter; else if (g.test > 0) { g.test = Math.max(0, g.test - dt); g.ecu = g.test > 0.1 && g.test < 5 ? 'B' : 'A'; } else g.ecu = g.badA ? 'B' : 'A';
  const ecuOk = !(g.badA && g.ecu === 'A');
  const live = g.master && !g.fail && fuel && ecuOk && (bus || E.bkp > 0);
  if (g.run && !live) { g.run = false; }
  if (g.glow > 0) g.glow = Math.max(0, g.glow - dt);
  if (g.starter) { g.crank += dt; g.rpm = appr(g.rpm, 230, 3, dt); if (live && g.crank > 1.1) { g.run = true; g.starter = false; g.crank = 0; } else if (g.crank > 10 || !bus) { g.starter = false; g.crank = 0; } }
  if (!g.run && live && !g.starter && g.rpm > 900 && V > 55) g.run = true;                                         // Anlassen durch Fahrtwind
  const want = g.run ? Math.max(0.02, g.test > 0 ? 0.16 : g.lever) : 0; g.load = appr(g.load, want, g.run ? 2.2 : 6, dt); if (!g.run && g.load < 0.004) g.load = 0; g.P = DA.Pmax * g.load;
  /* Propeller: Öldruck drückt zur kleinen Steigung, Feder, Gegengewichte und Stickstoff zur Segelstellung */
  const wind = V / 1.264 * 60, free = 2300 * Math.cbrt(Math.max(g.load, 0.0001) / 0.55), gov = tab(RPMT, g.load);
  if (!g.master && (g.rpm > 1300 || g.feath > 0.03)) { g.locked = false; g.feath = Math.min(1, g.feath + dt / 4.5); }
  else if (g.master && g.feath > 0) { if (g.accu > 0.02) { g.feath = Math.max(0, g.feath - dt / 5); g.accu = Math.max(0, g.accu - dt / 6); } }
  if (g.run && g.rpm > 600) g.accu = Math.min(1, g.accu + dt / 8);
  g.locked = g.rpm < 1300 && g.feath < 0.03;
  let nT; if (g.starter) nT = 230; else if (g.run) nT = Math.min(gov, Math.max(free, wind * 0.98)) * (g.test > 0 ? 0.93 + 0.07 * Math.sin(g.test * 2.4) : 1); else nT = air ? Math.min(wind, gov + 300) * Math.pow(1 - g.feath, 0.8) : 0;
  if (!g.starter) g.rpm = appr(g.rpm, nT, g.run ? 2.6 : air ? 1.3 : 1.0, dt); if (nT === 0 && g.rpm < 25) g.rpm = 0;
  const n = Math.max(g.rpm, 300) / 60, phi = Math.atan2(V, 0.75 * PI * n * DA.D) / D2R, run = g.rpm > 250, blade = run ? Math.max(DA.low, phi + (g.run ? 1.5 + 10 * g.load * Math.pow(2300 / Math.max(g.rpm, 700), 2) * 0.45 : -4)) : DA.lock;
  g.pitch = appr(g.pitch, lerp(Math.min(blade, 60), DA.feath, g.feath), 4, dt);
  /* Temperaturen, Drücke, Verbrauch */
  const w = g.run; g.cool = appr(g.cool, w ? 82 + 12 * g.load : 15, w ? 0.05 : 0.004, dt); g.oilT = appr(g.oilT, w ? 80 + 28 * g.load : 15, w ? 0.045 : 0.004, dt); g.gbT = appr(g.gbT, w ? 68 + 30 * g.load : 15, w ? 0.045 : 0.004, dt);
  g.oilP = appr(g.oilP, g.rpm > 100 ? clamp(2.6 + 2.9 * g.rpm / 2300, 0, 6) : 0, 1.6, dt); g.rail = appr(g.rail, g.rpm > 150 && g.master && fuel ? 300 + 1300 * Math.pow(g.load, 0.6) : 0, 3, dt);
  g.ff = w ? 1.1 + 0.262 * g.P : 0; if (w) { const u = g.ff / 3600 * dt * E.fuelX; E.sm[src] = Math.max(0, E.sm[src] - u); }
}
/* Störung oder Bedienung */
function failEng(E, i) { E.e[i].fail = true; }
function runEng(g, load) { Object.assign(g, { master: true, run: true, fail: false, starter: false, glow: 0, lever: load == null ? 0 : load, load: load == null ? 0.02 : load, feath: 0, badA: false, voter: 'AUTO', cool: 84, oilT: 84, gbT: 72, oilP: 4.5, accu: 1, test: 0 }); g.rpm = load ? tab(RPMT, load) : 762; }
function runNow(E, load) { E.master = true; E.avio = true; E.lights = true; E.alt = [true, true]; E.sel = ['ON', 'ON']; E.volts = 28; E.bkp = 30; E.e.forEach(g => runEng(g, load)); }
function allOff(E) { const n = newState(); ['sm', 'sa'].forEach(k => { n[k] = E[k]; }); const nn = E.noteN; Object.assign(E, n); E.noteN = nn + 1; }

/* ---------- Betriebsarten ---------- */
function setMode(E, m, kt) {
  E.mode = m; E.phase = ''; E.seq = null; E.x = 0; E.z = 0; E.psi = E.phi = E.beta = E.yr = E.rud = E.ail = E.loc = 0; E.feet = 'auto'; E.bankT = 0; E.level = true; E.fTO = null; E.tF = 0; E.vs = 0; E.emg = false; E.elev = 0; E.vm = 0; E.e.forEach(g => { if (g.fail || g.feath > 0) runEng(g, 0); });
  if (m === 'ground') { E.V = 0; E.h = 0; E.pit = 0; E.gear = E.gearTo = 1; E.flap = E.flapTo = 0; E.brake = true; E.e.forEach(g => { g.lever = 0; }); }
  if (m === 'flight') { runNow(E, 0.6); E.h = 450; E.gear = E.gearTo = 0; E.flap = E.flapTo = 0; E.brake = false; E.tV = (kt || 140) * KT; E.V = E.tV; E.level = !kt; }
  if (m === 'takeoff') { runNow(E, 0); E.x = -420; E.z = -70; E.V = 0; E.h = 0; E.gear = E.gearTo = 1; E.flap = E.flapTo = 0; E.phase = 'line'; E.brake = true; E.t0 = 0; E.log = {}; E.pit = 0; }
}
/* Fahrt einstellen, die der Pilot mit der Nickhaltung hält, und die Leistung (Anteil) */
function setFlight(E, kt, L, R) { if (E.mode !== 'flight') setMode(E, 'flight', kt); E.level = false; E.tV = kt * KT; if (L != null) E.e[0].lever = L; if (R != null) E.e[1].lever = R; }

/* Seitenruder, Gieren und Rollen: der Pilot (feet auto) tritt, was nötig ist, soweit das Ruder reicht */
function stepLateral(E, dt) {
  const pw = [E.e[0].P, E.e[1].P], dead = [deadArea(E, 0), deadArea(E, 1)], V = Math.max(E.V, 12), need = rudderReq(V, pw, dead, E.phi), lims = [-DA.rudL, DA.rudR];
  const cmd = E.feet === 'auto' ? clamp(need - E.psi * 0.9 - E.yr * 1.2, lims[0], lims[1]) : E.feet === 'off' ? 0 : E.feet; E.rud = ramp(E.rud, cmd, 60, dt);
  const res = -(need - E.rud) * CND * qOf(V) * DA.S * DA.b;                                     // übriges Giermoment, + rechts
  const bT = clamp(res / (qOf(V) * DA.S * DA.b * 0.0014), -18, 18);
  E.yr = appr(E.yr, clamp(res / 5200 * 9, -16, 16), 1.4, dt); E.beta = appr(E.beta, bT, 1.0, dt); E.psi += E.yr * dt;
  const out = Math.abs(need) > (need > 0 ? DA.rudR : DA.rudL) + 0.4, s = Math.sign(res) || 1;
  if (E.feet === 'auto' && !out) { E.psi = appr(E.psi, 0, 0.35, dt); E.loc = appr(E.loc, 0, 0.6, dt); }
  else E.loc = Math.min(1, E.loc + dt * (out ? 0.16 : 0.07) * clamp(Math.abs(res) / 1500, 0, 1));
  const phiT = E.loc > 0.03 ? E.bankT * (1 - E.loc) + s * 62 * E.loc : E.bankT; E.phi = appr(E.phi, phiT, 1.3, dt); E.ail = appr(E.ail, clamp((E.bankT - E.phi) * 0.8 - E.beta * 0.25, -20, 20), 2, dt);
  E.asym = clamp(Math.abs(E.rud) / DA.rudR, 0, 1); E.need = need;
  const f = E.e.findIndex(g => !g.run || g.P < 4); E.vm = f >= 0 ? vmca({ side: f, pow: E.e[1 - f].load, feath: E.e[f].feath, bank: (f ? -1 : 1) * E.phi }) : 0;
}
function cfgOf(E) { return { gear: E.gear, flap: E.flap, dead: (E.e[0].run && E.e[0].P > 4 ? 0 : deadArea(E, 0)) + (E.e[1].run && E.e[1].P > 4 ? 0 : deadArea(E, 1)), asym: E.asym + Math.abs(E.beta) / 9 }; }
const alphaOf = (V, flap) => (cl(V) - 0.62 - 0.018 * flap) / 0.092;
function stepAir(E, dt) {
  const pw = [E.e[0].P, E.e[1].P], c = cfgOf(E), T = thrust(pw[0], E.V) + thrust(pw[1], E.V), D = drag(E.V, c);
  if (E.level) { E.V = Math.max(62 * KT, E.V + (T - D) / DA.m * dt * 3); E.vs = appr(E.vs, 0, 1, dt); E.tV = E.V; }           // Höhe halten: die Leistung bestimmt die Fahrt (dreifach gerafft)
  else { E.V = ramp(E.V, E.tV, (E.mode === 'flight' && E.e[0].run && E.e[1].run ? 6 : 1.6) * KT, dt); const loss = E.loc > 0.3 ? 9 * E.loc : 0; E.vs = appr(E.vs, clamp((T - D) * E.V / DA.W, -9, 9) - loss, 0.9, dt); }
  if (E.vs < 0 && E.h < 90 && !E.fTO) E.vs = 0;
  E.h = clamp(E.h + E.vs * dt, 0, 5480); E.pit = appr(E.pit, clamp(alphaOf(E.V, E.flap) + Math.asin(clamp(E.vs / E.V, -0.5, 0.5)) / D2R - (E.loc > 0.4 ? 22 * E.loc : 0), -30, 16), 1.6, dt); E.x += E.V * dt;
  stepLateral(E, dt);
}
/* Startlauf und Steigflug. fTO: null, 'roll' (Ausfall vor dem Abheben: Startabbruch) oder 'climb' (Ausfall nach dem Abheben) */
function stepTO(E, dt) {
  const k = E.V / KT, all = v => E.e.forEach(g => { if (g.master) g.lever = v; }), c = cfgOf(E), next = p => { E.phase = p; E.tF = 0; }; E.tF += dt; const t = E.tF;
  const air = ['lift', 'clean', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'done'].indexOf(E.phase) >= 0, T = thrust(E.e[0].P, E.V) + thrust(E.e[1].P, E.V), D = drag(Math.max(E.V, 1), Object.assign({}, c, { })) * (air ? 1 : sstep(8, 38, E.V) * 0.55);
  if (!air) {
    E.V = Math.max(0, E.V + ((T - D) / DA.m - (E.brake ? (E.V > 0.3 || T < 500 ? 3.4 : 9) : 0.02 * G * (E.V > 0 || T > 400 ? 1 : 0))) * dt); E.x += E.V * dt; E.h = 0; E.vs = 0; E.phi = 0;
    const need = rudderReq(Math.max(E.V, 20), [E.e[0].P, E.e[1].P], [0, 0], 0); E.rud = ramp(E.rud, clamp(need * 0.8, -26, 26), 60, dt);
  }
  switch (E.phase) {
    case 'line': if (t < 0.1) say(E, 'to0'); if (t > 1.5) all(1); if (t > 3.4) { E.brake = false; next('roll'); say(E, 'to1'); } break;
    case 'roll': if (E.fTO === 'roll' && k > 60) { failEng(E, 0); next('rto'); say(E, 'rt1'); break; } if (k >= DA.VR) { next('rot'); say(E, 'to2'); } break;
    case 'rot': E.pit = appr(E.pit, 9, 1.4, dt); if (E.pit > 6.5) next('lift'); break;
    case 'rto': { E.psi = appr(E.psi, t < 1 ? -4 : 0, 1.3, dt); if (t > 0.9) { all(0); E.e[0].lever = 0; E.brake = true; } if (t > 1 && t < 1 + dt * 1.5) say(E, 'rt2'); if (E.V < 0.1) { E.V = 0; next('stop'); say(E, 'rt3'); } break; }
    case 'stop': break;
    case 'lift': if (E.h > 12 && E.gearTo) { E.gearTo = 0; say(E, 'to3'); } E.tV = (E.h > 20 ? DA.VY : 82) * KT; if (E.fTO === 'climb' && E.h > 60) { failEng(E, 0); E.tF1 = E.h; next('f1'); say(E, 'ef1'); } else if (E.h > 150) { next('clean'); all(0.92); say(E, 'to4'); } break;
    case 'f1': E.feet = 'off'; if (t > 1.3) { next('f2'); E.feet = 'auto'; E.bankT = 4; E.tV = DA.VYSE * KT; say(E, 'ef2'); } break;
    case 'f2': if (t > 5) { E.gearTo = 0; E.flapTo = 0; E.e[1].lever = 1; next('f3'); say(E, 'ef3'); } break;
    case 'f3': if (t > 5) { next('f4'); say(E, 'ef4'); } break;
    case 'f4': if (t > 2) E.e[0].lever = 0; if (t > 5.5) { next('f5'); say(E, 'ef5'); } break;
    case 'f5': if (t > 1.5) E.e[0].master = false; if (E.e[0].feath > 0.97) { next('f6'); say(E, 'ef6'); } break;
    case 'f6': if (t > 45) { E.e[1].lever = 0.92; next('done'); } break;
    default: break;
  }
  if (air) { E.level = false; const h0 = E.h; stepAir(E, dt); if (E.phase === 'lift' && E.vs < 1) E.vs = 1; if (E.h < 0) E.h = 0; if (E.phase === 'done' || E.phase === 'clean') { if (E.h > 900) { E.level = true; } } }
}

/* ---------- Geführte Abläufe am Boden ---------- */
const both = (E, f) => E.e.forEach(f);
const SEQS = {
  start: [[0, E => { E.sel = ['ON', 'ON']; E.master = true; E.lights = true; }, 'st1'], [2.4, E => { E.e[0].master = true; E.e[0].glow = 2.6; }, 'st2'], [3.4, E => { E.e[0].starter = true; }, 'st3'], [4, null, 'st4'],
    [3, E => { E.e[1].master = true; E.e[1].glow = 2.2; }, 'st5'], [2.8, E => { E.e[1].starter = true; }, null], [4, E => { E.avio = true; }, 'st6'], [5, null, 'st7']],
  stop: [[0, E => { both(E, g => { g.lever = 0; }); }, 'sd1'], [3, E => { E.avio = false; both(E, g => { g.master = false; }); }, 'sd2'], [5, E => { E.master = false; E.lights = E.land = false; }, 'sd3']],
  ecu: [[0, E => { both(E, g => { g.lever = 0; g.test = 9; }); }, 'ec1'], [4.2, null, 'ec2'], [5, null, 'ec3']],
  feath: [[0, E => { E.level = false; E.tV = 100 * KT; E.e[0].lever = 0; E.e[1].lever = 0.92; E.bankT = 3; }, 'fe1'], [4, E => { E.e[0].master = false; }, 'fe2'], [6, null, 'fe3']],
  unfeath: [[0, E => { E.e[0].fail = false; E.e[0].lever = 0; E.e[0].master = true; E.e[0].accu = 1; E.tV = 130 * KT; }, 'un1'], [6.5, null, 'un2'], [7, E => { E.e[0].lever = 0.6; E.e[1].lever = 0.6; E.bankT = 0; }, 'un3']],
  secure: [[0, E => { E.bankT = 4; E.feet = 'auto'; E.tV = DA.VYSE * KT; E.level = false; E.e[1].lever = 1; }, 'ef2'], [4, E => { E.gearTo = 0; E.flapTo = 0; }, 'ef3'], [4, null, 'ef4'], [2, E => { E.e[0].lever = 0; }, null], [2.5, E => { E.e[0].master = false; }, 'ef5'], [6, null, 'ef6']]
};
function runSeq(E, k) { E.seq = { k: k, i: 0, t: 0 }; }
function stepSeq(E, dt) { const q = E.seq; if (!q) return; const L = SEQS[q.k]; q.t += dt; while (E.seq === q && q.i < L.length && q.t >= L[q.i][0]) { const s = L[q.i]; if (s[1]) s[1](E); if (s[2]) say(E, s[2]); q.i++; q.t = 0; } if (q.i >= L.length) E.seq = null; }

function stepSim(E, dt) {
  E.t += dt; stepSeq(E, dt);
  /* Bordnetz: zwei Generatoren, Hauptbatterie, Pufferbatterien der Steuergeräte */
  const gen = E.e.map((g, i) => E.master && E.alt[i] && g.master && g.rpm > 550 && g.feath < 0.1), nG = gen[0] + gen[1], load = E.master ? 14 + (E.avio ? 18 : 0) + (E.lights ? 8 : 0) + (E.land ? 9 : 0) + (E.gpump ? 25 : 0) + (E.tks !== 'off' ? 8 : 0) + 6 * E.e.filter(g => g.master).length : 0;
  if (E.master) { if (nG) E.chg = Math.min(1, E.chg + dt * 0.002); else E.chg = Math.max(0, E.chg - dt * load / 90 * 0.006 * (E.mode === 'ground' ? 0.2 : 1)); }
  const chgI = nG ? (1 - E.chg) * 60 : 0; E.amps = gen.map(g => g ? Math.min(70, (load + chgI) / nG) : 0); E.gen = gen;
  const vT = E.master ? (nG ? 28.2 : E.chg > 0.03 ? 22.8 + 2.2 * E.chg - (E.e.some(g => g.starter) ? 4 : 0) : 0) : 0; E.volts = appr(E.volts, vT, 8, dt);
  if (E.volts < 18 && E.e.some(g => g.run)) E.bkp = Math.max(0, E.bkp - dt / 60 * 8); else if (nG) E.bkp = 30;
  stepEng(E, 0, dt); stepEng(E, 1, dt);
  /* Zusatztanks: elektrische Pumpen fördern in den Haupttank derselben Seite, bis er voll ist */
  [0, 1].forEach(i => { if (E.xfer[i] && E.volts > 18 && E.sa[i] > 0 && E.sm[i] < DA.main - 0.3) { const u = Math.min(E.sa[i], 75 / 3600 * dt * Math.max(E.fuelX, 20)); E.sa[i] -= u; E.sm[i] += u; } });
  /* Fahrwerk: elektrische Hydraulikpumpe, in Not Schwerkraft und Federn. Eingefahren hält der Druck */
  const pw = E.volts > 18; if (E.emg) E.gearTo = 1; const up = E.gearTo ? 1 : 0;
  E.gpump = !E.emg && pw && (Math.abs(E.gear - up) > 0.001 || E.hyd < 0.85);
  if (E.gear !== up && (pw || E.emg) && !(up === 0 && E.mode === 'ground')) E.gear = ramp(E.gear, up, E.emg ? 1 / 9 : 1 / 7, dt); E.hyd = appr(E.hyd, E.emg ? 0 : pw ? 1 : E.hyd, 1.2, dt);
  if (pw) E.flap = ramp(E.flap, E.flapTo, 6, dt);
  E.stopLim = pw && E.e[0].load > 0.2 && E.e[1].load > 0.2;
  /* Vereisung und Flüssigkeitsenteisung */
  if (E.tks !== 'off' && pw && E.tksF > 0) { E.tksT += dt; const duty = E.tks === 'norm' ? (mod(E.tksT, 12) < 3 ? 1 : 0) : 1; E.wet = duty; E.tksF = Math.max(0, E.tksF - dt / 3600 * { norm: 12, high: 30, max: 60 }[E.tks] * 20); } else E.wet = 0;
  E.ice = clamp(E.ice + dt * (E.icing && E.tks === 'off' ? 0.045 : E.tks === 'off' ? 0 : -{ norm: 0.02, high: 0.05, max: 0.09 }[E.tks]), 0, 1);
  if (E.mode === 'flight') stepAir(E, dt); else if (E.mode === 'takeoff') stepTO(E, dt);
  else { E.pit = appr(E.pit, 0, 2, dt); E.rud = appr(E.rud, typeof E.feet === 'number' ? E.feet : 0, 4, dt); E.ail = appr(E.ail, E.bankT, 4, dt); E.vm = 0; }
  E.xw = E.x;
}
