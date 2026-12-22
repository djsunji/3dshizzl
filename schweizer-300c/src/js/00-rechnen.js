/* Schweizer 300C (Hughes 269C), Teil 00: Rechenkern ohne Bild. Masse, Kolbenmotor (Kurbeltrieb wie bei der Cessna 172), Riemenkupplung, Freilauf,
   Rotordrehzahl, Schwebeflug, Autorotation, Bodenresonanz. Läuft auch ohne Browser (node schweizer-300c/src/pruefen.js).
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts; x = 0 am Rotormast, y = 0 am Boden unter den Kufen. Längen in Metern, Kurbelwinkel in Grad. */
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

/* ---------- Motor: Lycoming HIO-360-D1A, Vierzylinder-Boxer ---------- */
const EN = {
  r: 0.0556,                        // Kurbelradius, halber Hub (Hub 111,1 mm)
  L: 0.1715,                        // Pleuellänge
  R: 0.0651,                        // halbe Bohrung (Bohrung 130,2 mm)
  crown: 0.040,                     // Kolbenbolzen bis Kolbenboden
  cr: 10,                          // Verdichtungsverhältnis
  cx: [0.66, 0.61, 0.46, 0.41],     // Lage der Zylinderachsen entlang der Kurbelwelle, Zylinder 1 bis 4 (1 vorn rechts)
  side: [1, -1, 1, -1],             // +1 rechte Zylinderbank (1 und 3), -1 linke (2 und 4)
  pin: [0, 180, 180, 0],            // Lage der Hubzapfen auf der Welle
  fire: [0, 360, 180, 540],         // Kurbelwinkel, bei dem jeder Zylinder zündet: Zündfolge 1-3-2-4
  order: [1, 3, 2, 4],
  /* Steuerzeiten im Arbeitsspiel, 0° = oberer Totpunkt beim Zünden: Arbeiten 0-180, Ausstossen 180-360, Ansaugen 360-540, Verdichten 540-720 */
  evo: 125, evc: 375, ivo: 345, ivc: 600, ign: 695,
  lift: 0.011,                      // Ventilhub
  ratio: 1.2,                       // Übersetzung des Kipphebels
  camY: 0.112,                      // Nockenwelle über der Kurbelwelle
  vx: 0.031,                        // Ventile vor und hinter der Zylinderachse
  lx: 0.028                         // Nocken und Stössel vor und hinter der Zylinderachse
};
EN.A = PI * EN.R * EN.R; EN.Vd = EN.A * 2 * EN.r; EN.Vc = EN.Vd / (EN.cr - 1);
EN.inMid = (EN.ivo + EN.ivc) / 2; EN.exMid = (EN.evo + EN.evc) / 2;
const STROKES = ['Power', 'Exhaust', 'Induction', 'Compression'];

/* Hubzapfen von Zylinder c (0 bis 3) in (y, z) beim Kurbelwinkel th */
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

/* ---------- Helikopter: Zahlen aus dem Flughandbuch (Pilot's Flight Manual, S300C / 269C) ---------- */
const H3 = {
  R: 4.089, chord: 0.1715, twist: -8.65, hubY: 2.658,           // Hauptrotor: Durchmesser 8,178 m, NACA 0015
  RT: 0.6475, chordT: 0.1222, twistT: -8, tailX: -4.66,         // Heckrotor: Durchmesser 1,295 m
  tread: 1.993, cabinW: 1.295, length: 6.763,                   // Spur, Kabinenbreite, Kufenspitze bis Hecksporn
  rpmE: 3200, rpmR: 471, rpmT: 3094,                            // höchste Drehzahlen mit Motor
  nMin: 442, nMax: 471, nMinOff: 390, nMaxOff: 504,             // Rotordrehzahl mit und ohne Motor
  vne: 95, mass: 930
};
H3.ratio = H3.rpmE / H3.rpmR;                                   // Motor zu Hauptrotor 6,79 : 1 (aus den Drehzahlgrenzen)
H3.tipSpeed = H3.rpmR / 60 * TAU * H3.R;
const PULLEY = 1.6, BEVEL = H3.ratio / PULLEY, TAILUP = H3.rpmT / (H3.rpmE / PULLEY);          // Aufteilung der Untersetzung im Modell: Riemen, Kegelräder, Heckgetriebe
const SLOPE = 5.5 * D2R, EPOS = { x: 0.595, y: 0.746 };          // Neigung von Motor und Heckausleger, Nullpunkt des Motorsystems
const LINE = { y0: 1.277, at(x) { return this.y0 - x * Math.tan(SLOPE); } };           // obere Welle: vom Hauptgetriebe durch den Heckausleger zum Heckrotor

/* Anströmgeschwindigkeit am Blatt (kt): r = Anteil des Radius, az = Azimut in Grad (0 hinten, 90 rechts = vorlaufend, 180 vorn), v = Fahrt in kt */
const KT = 0.514444;
function bladeSpeed(r, az, v) { return H3.tipSpeed / KT * r + v * Math.sin(az * D2R); }
/* Schlagen: disc = [Neigung nach vorn, Neigung nach rechts] in rad; al = Winkel des Blatts ab Nase im Gegenuhrzeigersinn. Die Einstellwinkeländerung eilt dem Schlagen um 90° voraus. */
function flapAt(al, cone, a, b) { return cone - a * Math.cos(al) + b * Math.sin(al); }
function cyclicPitchAt(al, a, b) { return a * Math.sin(al) + b * Math.cos(al); }
/* Bodeneffekt: Schubgewinn bei gleicher Leistung, h = Höhe der Kufen */
function groundGain(h) { const q = H3.R / (4 * (h + H3.hubY)); return q * q; }

const PFT = [[0.55, 0], [0.62, 0.25], [0.7, 0.55], [0.8, 0.78], [0.9, 0.9], [1.0, 0.955], [1.1, 0.99], [1.17, 1.0], [1.3, 0.985], [1.4, 0.96], [1.6, 0.86], [1.9, 0.5], [2.2, 0]];
const PHI_RICH = 1.3, PF0 = tab(PFT, PHI_RICH), AIR0 = 0.04;
const IDLE = 1500 / H3.rpmE, HOVC = 0.6;                         // Drehzahl beim Einkuppeln; Blatteinstellung (Anteil) für das Schweben ausserhalb des Bodeneffekts
const TANKS = { main: 113, aux: 71 };                            // 30 und 19 US gal

function newState() {
  return {
    master: false, alt: false, key: 'OFF', starter: false, thr: 0, mix: 1, pump: false, valve: true, gov: true, nset: 0,
    ne: 0, nr: 0, rpm: 0, nrRpm: 0, running: false, air: AIR0, phi: 0, ind: 0, map: 1.0, prime: 0, crankT: 0, cut: 0, locked: false, cl: 0, clutch: 0, pe: 0, preq: 0,
    coll: 0, cx: 0, cy: 0, ped: 0, pedAuto: true, h: 0, vh: 0, hover: null, psi: 0, vpsi: 0, tw: 0, tailT: 0, px: 0, pz: 0, V: 0, pitch: 0, roll: 0,
    auto: null, reson: 0, resOn: false,
    oilT: 15, oilP: 0, cht: 15, egt: 15, ff: 0, volts: 0, amps: 0, bat: 0.95, fuelM: 90, fuelA: 50, doors: 0,
    sw: { bcn: false, nav: false, land: false }, seq: null, note: null, noteN: 0, res: {}, t: 0
  };
}
function say(E, k, v) { E.note = { k: k, v: v || null }; E.noteN++; }
/* Laufender Motor mit eingekuppeltem Rotor bei n (Anteil der höchsten Drehzahl), als Ausgangslage */
function warm(E, n, engaged) {
  Object.assign(E, { master: true, alt: true, key: 'BOTH', starter: false, running: true, gov: true, nset: n, ne: n, nr: engaged ? n : 0, clutch: engaged ? 1 : 0, cl: engaged ? 1 : 0, locked: !!engaged,
    thr: 0.28, govI: 0.28, air: 0.26, phi: PHI_RICH, mix: 1, valve: true, oilT: 78, oilP: 75, cht: 160, egt: 620, volts: 28, bat: 0.97 });
  E.sw.bcn = true; E.rpm = n * H3.rpmE; E.nrRpm = E.nr * H3.rpmR; return E;
}

/* Abläufe: [Warten in Sekunden oder Bedingung, Handlung, Meldung, Zeitlimit] */
const SEQ = {
  start: [
    [0, e => { e.master = true; e.sw.bcn = true; e.coll = 0; e.cl = 0; }, 'st1'],
    [1.8, e => { e.pump = true; e.mix = 1; e.thr = 0.12; e.gov = false; }, 'st2'],
    [2.2, e => { e.mix = 0; e.pump = false; }, null],
    [0.8, e => { e.key = 'START'; e.starter = true; e.crankT = 0; }, 'st3'],
    ['run', e => { e.starter = false; e.key = 'BOTH'; e.mix = 1; e.alt = true; e.gov = true; e.govI = 0.1; e.nset = 1400 / H3.rpmE; }, 'st4', 9]
  ],
  engage: [
    [0, e => { e.coll = 0; e.gov = true; e.nset = IDLE; e.hover = null; }, 'en1'],
    [1.6, e => { e.cl = 1; }, 'en2'],
    ['lock', e => { }, 'en3', 40],
    [2.5, e => { e.nset = 1; }, 'en4'],
    ['full', null, 'en5', 20]
  ],
  mag: [
    [0, e => { e.key = 'BOTH'; e.nset = 0.94; e.gov = true; }, 'mc1'],
    [3.5, e => { e.res.base = e.rpm; e.gov = false; e.key = 'R'; }, 'mc2'],
    [3.2, e => { e.res.r = e.res.base - e.rpm; e.key = 'BOTH'; }, 'mc3'],
    [2.8, e => { e.res.base = e.rpm; e.key = 'L'; }, 'mc4'],
    [3.2, e => { e.res.l = e.res.base - e.rpm; e.key = 'BOTH'; e.gov = true; }, 'mc5']
  ],
  split: [
    [0, e => { e.hover = null; e.coll = 0; e.gov = true; e.nset = 1; }, 'sp1'],
    [2.5, e => { e.nset = 1700 / H3.rpmE; }, 'sp2'],
    [2.6, null, 'sp3'],
    [2.6, e => { e.nset = 1; }, 'sp4']
  ],
  stop: [
    [0, e => { e.coll = 0; e.hover = null; e.auto = null; e.gov = true; e.nset = IDLE; }, 'sd1'],
    [5, e => { e.cl = 0; e.nset = 1400 / H3.rpmE; }, 'sd2'],
    [3, e => { e.mix = 0; }, 'sd3'],
    ['stop', e => { e.key = 'OFF'; }, 'sd4', 12],
    [1.5, e => { e.master = false; e.alt = false; for (const k in e.sw) e.sw[k] = false; }, 'sd5']
  ]
};
const COND = { run: e => e.running && e.ne > 0.15, stop: e => e.ne < 0.01, lock: e => e.locked, full: e => e.nr > 0.97 };
function runSeq(E, name) {
  if (name === 'start' && E.running) return false;
  if (name === 'engage' && !E.running) { say(E, 'needrun'); return false; }
  if ((name === 'mag' || name === 'split') && !(E.running && E.locked)) { say(E, 'needrotor'); return false; }
  if (name !== 'stop' && E.h > 0.05) { say(E, 'landfirst'); return false; }
  if (name === 'stop' && E.h > 0.05) { E.hover = 0; }
  E.seq = { name: name, i: 0, t: 0 }; E.res = {}; return true;
}
function seqStep(E, dt) {
  const q = E.seq; if (!q) return;
  const st = SEQ[q.name][q.i]; if (!st) { E.seq = null; return; }
  if (q.name === 'stop' && E.h > 0.02) return;                    // zuerst landen
  q.t += dt;
  const w = st[0], ok = typeof w === 'number' ? q.t >= w : COND[w](E);
  if (!ok) { if (st[3] && q.t > st[3]) { E.starter = false; if (E.key === 'START') E.key = 'BOTH'; E.seq = null; say(E, 'nostart'); } return; }
  if (st[1]) st[1](E);
  if (st[2]) say(E, st[2], Object.assign({}, E.res));
  q.i++; q.t = 0; if (q.i >= SEQ[q.name].length) E.seq = null;
}

/* ---------- Autorotation: Ablauf entlang der Piste (Zeit in s). Fahrt 52 kt wie im Flughandbuch, Sinken rund 8 m/s (typischer Wert) ---------- */
const AR = { v0: 52 * KT, sink: 8, tFail: 2, tSink: 4, tFlare: 13.4, tLevel: 16.9, tEnd: 19.2 };
AR.V = t => t < AR.tFlare ? AR.v0 : t < AR.tLevel ? lerp(AR.v0, 5, sstep(AR.tFlare, AR.tLevel, t)) : lerp(5, 0, sstep(AR.tLevel, AR.tEnd, t));
AR.W = t => t < AR.tFail ? 0 : t < AR.tSink ? AR.sink * sstep(AR.tFail, AR.tSink, t) : t < AR.tFlare ? AR.sink : t < AR.tLevel ? lerp(AR.sink, 1.6, sstep(AR.tFlare, AR.tFlare + 2.6, t)) : lerp(1.6, 0.5, sstep(AR.tLevel, AR.tEnd, t));
AR.nr = tab.bind(null, [[0, 0.99], [2, 0.99], [2.9, 0.915], [4, 0.93], [6, 1.0], [13.4, 1.005], [15, 1.055], [16.9, 1.03], [18.1, 0.93], [19.2, 0.80], [22, 0.6], [31, 0.25], [46, 0]]);
AR.coll = tab.bind(null, [[0, 0.52], [2.5, 0.52], [3.1, 0.06], [13.4, 0.06], [15.2, 0.12], [16.9, 0.2], [19, 0.85], [19.4, 0.85], [21.3, 0]]);
AR.pitch = tab.bind(null, [[0, -2], [3, -2], [4, 0], [13.4, 0], [14.4, 14], [16, 13], [17.2, 0.5], [19.2, 0]]);
AR.phase = t => t < AR.tFail ? 0 : t < 3.4 ? 1 : t < AR.tFlare ? 2 : t < AR.tLevel ? 3 : t < AR.tEnd ? 4 : 5;
AR.table = (() => { const T = [[0, 0]], d = 0.05; let s = 0, h = 0; const S = [0], Hh = [0]; for (let t = d; t <= AR.tEnd + 1e-6; t += d) { s += AR.V(t - d / 2) * d; h += AR.W(t - d / 2) * d; S.push(s); Hh.push(h); } return { d: d, S: S, H: Hh, len: s, top: h }; })();
AR.at = t => { const q = AR.table, i = clamp(t / q.d, 0, q.S.length - 1.001), k = Math.floor(i), f = i - k; return { s: lerp(q.S[k], q.S[k + 1], f), h: q.top - lerp(q.H[k], q.H[k + 1], f) }; };

function stepSim(E, dt) {
  E.t += dt; seqStep(E, dt);
  const bus = E.master && E.bat > 0.02, fuel = E.fuelM + E.fuelA > 0.1;
  const press = E.valve && fuel && (E.rpm > 60 || (E.pump && bus));
  if (E.pump && bus && E.valve && E.mix > 0.5 && !E.running) E.prime = Math.min(1, E.prime + dt * 0.5);
  const nMag = (E.key === 'BOTH' || E.key === 'START') ? 2 : (E.key === 'L' || E.key === 'R') ? 1 : 0, fIgn = nMag === 2 ? 1 : E.key === 'L' ? 0.955 : E.key === 'R' ? 0.96 : 0;
  /* Drehgriff: der Regler der Simulation hält die Drehzahl nset */
  if (E.nset !== E.nlast) { E.nlast = E.nset; E.ramp = E.nset > E.ne + 0.1; E.nramp = E.ne; }                     // höhere Drehzahl verlangt: langsam hochfahren
  if (E.ramp) { E.nramp = Math.min(E.nset, E.nramp + 0.09 * dt, E.ne + 0.06); if (E.ne > E.nset - 0.02 || E.coll > 0.1) E.ramp = false; }
  const err = (E.locked && E.ramp ? E.nramp : E.nset) - E.ne, ff = E.locked ? 0.55 * E.coll : 0;                    // ff: der Hebel öffnet die Drosselklappe mit
  if (E.gov && E.running && !E.auto) { const k = E.clutch > 0.05 ? 1 : 0.3; E.govI = clamp((E.govI == null ? 0.1 : E.govI) + err * 1.6 * k * k * (E.locked && E.ramp ? 0.12 : 1) * dt, -0.2, 1); E.thr = clamp(E.govI + ff + err * 3 * k, 0, 1); } else E.govI = E.thr;
  E.air += (AIR0 + (1 - AIR0) * Math.pow(E.thr, 1.2) - E.air) * Math.min(1, dt / 0.2);
  let phi = E.mix < 0.06 ? 0 : PHI_RICH * Math.pow(E.mix, 0.6);
  if (!press || phi <= 0) { E.cut += dt; phi = E.cut > 0.4 ? 0 : E.phi; } else E.cut = 0;
  if (phi <= 0 && E.prime > 0.1 && (E.starter || E.running)) phi = 1.2;
  E.phi = phi;
  const burn = phi > 0 ? tab(PFT, phi) / PF0 : 0;
  if (E.starter && bus) { E.crankT += dt; if (E.ne < 0.045) E.ne = Math.min(0.045, E.ne + 0.2 * dt); }
  if (!E.running && E.ne > 0.03 && fIgn > 0 && burn > 0.3 && E.crankT > 1.1 && E.prime > 0.15) E.running = true;
  if (E.running) E.prime = Math.max(0, E.prime - dt * 0.5);
  const ind = E.running ? E.air * burn * fIgn : 0; E.ind = ind;

  if (E.auto) { autoStep(E, dt); }
  else {
    /* Leistungen in Anteilen von 142 kW (190 hp) */
    const n = Math.max(E.nr, 0.001), gg = groundGain(E.h);
    E.tw = E.coll / HOVC * E.nr * E.nr * (1 + gg);
    const Preq = 0.18 * n * n * n + 0.48 * Math.pow(E.tw, 1.5) * (1 - 1.5 * gg) + 0.05 * n * E.tw, Pe = 1.1 * ind * Math.min(E.ne, 1.05) - 0.07 * E.ne - 0.03 * E.ne * E.ne;
    const HR = 1.8, HE = 0.11;
    E.pe = Pe; E.preq = Preq;
    E.clutch += clamp(E.cl - E.clutch, -dt * 0.5, dt * 0.11);
    if (E.starter && !E.running) { /* der Anlasser hält die Drehzahl */ }
    else if (E.locked && Pe > 0 && E.clutch > 0.9) { E.ne = E.nr = Math.max(0, E.nr + (Pe - Preq) / (2 * (HR + HE) * Math.max(n, 0.15)) * dt); }
    else {
      E.locked = false;
      const slip = E.ne - E.nr, Pc = slip > 0 ? (E.clutch > 0.9 ? 3 : E.clutch * E.clutch * 0.5) * Math.min(1, slip * 4 + 0.12) * Math.max(E.ne, 0.2) : 0;
      E.ne = Math.max(0, E.ne + (Pe - Pc) / (2 * HE * Math.max(E.ne, 0.25)) * dt);
      E.nr = Math.max(0, E.nr + (Pc * 0.8 - Preq) / (2 * HR * Math.max(n, 0.15)) * dt);
      if (E.clutch > 0.9 && E.ne >= E.nr - 0.002 && E.ne - E.nr < 0.04 && Pe > 0) { E.locked = true; E.ne = E.nr; }
    }
    if (E.clutch < 0.05 && E.nr > 0) E.nr = Math.max(0, E.nr - 0.03 * dt);
    /* Höhe, Kurs, Lage */
    if (E.hover != null) {
      const want = E.hover === 0 ? -Math.max(0.28, Math.min(1.2, E.h * 0.6)) : clamp((E.hover - E.h) * 0.9, -1.2, 1.2), trim = HOVC / (1 + gg) / Math.max(0.8, E.nr * E.nr);
      if (E.nr > 0.9) E.coll += clamp(clamp(trim + (want - E.vh) * 0.14, 0, 1) - E.coll, -dt * 0.25, dt * 0.25);
      if (E.hover === 0 && E.h <= 0.001) { E.hover = null; }
    } else if (E.landing) { E.coll = Math.max(0, E.coll - dt * 0.3); if (E.coll <= 0) E.landing = false; }
    if (E.hover === 0) E.landing = true;
    const acc = 9.81 * (E.tw - 1) - 1.4 * E.vh;
    if (E.h > 0 || acc > 0) { E.vh += acc * dt; E.h += E.vh * dt; if (E.h > 25) { E.h = 25; E.vh = Math.min(0, E.vh); } }
    if (E.h <= 0) { E.h = 0; E.vh = 0; }
    const air = E.h > 0.02, torque = Math.max(0, E.preq) * (E.locked ? 1 : 0);
    E.tailT = E.pedAuto ? torque + E.ped * 0.22 : 0.05 + E.ped * 0.22;                                      // Heckrotorschub: gleicht das Drehmoment aus, dazu die Pedale (links = mehr Schub)
    const yawAcc = air ? (E.tailT - torque) * 9 - E.vpsi * 1.3 : 0;
    E.vpsi = air ? E.vpsi + yawAcc * dt : 0; E.psi += E.vpsi * dt;
    const fx = air ? clamp(E.cy * 7, -7, 7) : E.px, fz = air ? clamp(E.cx * 7, -7, 7) : E.pz;
    E.px += (fx - E.px) * dt * 0.6; E.pz += (fz - E.pz) * dt * 0.6;
    const lag = (k, to, tau) => { E[k] += (to - E[k]) * Math.min(1, dt / tau); };
    lag('pitch', air ? -E.cy * 7 : 0, 0.5); lag('roll', air ? -2 + E.cx * 7 : 0, 0.5);
    /* Bodenresonanz: schaukelt sich auf, solange der Rotor schnell dreht und die Kufen den Boden berühren */
    if (E.resOn && E.nr > 0.7 && !air && E.landing !== true && E.nset > 0.7) E.reson = Math.min(1, E.reson + dt * (0.05 + 0.45 * E.reson)); else { E.reson = Math.max(0, E.reson - dt * (air ? 0.9 : 0.35)); if (E.reson === 0 && (air || E.nset < 0.7)) E.resOn = false; }
    if (E.running && E.ne < 0.08 && !E.starter) E.running = false;
    if (E.running && ind <= 0 && E.ne < 0.12) E.running = false;
  }
  E.rpm = E.ne * H3.rpmE; E.nrRpm = E.nr * H3.rpmR;
  /* Anzeigen */
  const lag = (k, to, tau) => { E[k] += (to - E[k]) * Math.min(1, dt / tau); };
  lag('map', E.rpm > 200 ? (0.34 + 0.62 * Math.pow(clamp((E.air - AIR0) / (1 - AIR0), 0, 1), 0.7)) : 1.0, 0.25);
  lag('egt', E.running ? 420 + 380 * Math.pow(ind, 0.35) : 15, E.running ? 1.6 : 25);
  lag('cht', E.running ? 110 + 95 * Math.pow(ind, 0.6) : 15, E.running ? 22 : 240);
  lag('oilT', E.running ? 65 + 30 * Math.pow(ind, 0.5) : 15, E.running ? 60 : 400);
  lag('oilP', E.rpm > 30 ? clamp((26 + 62 * Math.pow(E.ne, 0.6)) * (1.2 - 0.003 * (E.oilT - 15)), 0, 95) : 0, E.rpm > 30 ? 1.2 : 0.5);
  lag('ff', E.running ? 15.5 * E.air * Math.min(phi, 2) / PHI_RICH * Math.max(E.ne, 0.2) : 0, 0.5);
  const used = E.ff * 3.785 / 3600 * dt, tot = E.fuelM + E.fuelA; if (tot > 0) { const k = Math.max(0, tot - used) / tot; E.fuelM *= k; E.fuelA *= k; }
  const gen = bus && E.alt && E.running && E.rpm > 700, load = bus ? 6 + (E.sw.land ? 9 : 0) + (E.sw.nav ? 4 : 0) + (E.sw.bcn ? 3 : 0) + (E.pump ? 4 : 0) : 0;
  const v = !bus ? 0 : gen ? 28 : 24.4 - (E.starter ? 4.5 : 0); E.volts += (v - E.volts) * Math.min(1, dt / 0.25);
  const a = !bus ? 0 : gen ? 3 : -load; E.amps += (a - E.amps) * Math.min(1, dt / 0.25);
  E.bat = clamp(E.bat + E.amps * dt / (17 * 3600), 0, 1);
  E.bus = bus; E.lowVolts = bus && E.volts < 25; E.nMag = nMag; E.press = press;
}
/* Autorotation: der Ablauf ist fest, der Motor steht im Leerlauf und der Freilauf trennt ihn vom Rotor */
function autoStart(E) {
  warm(E, 0.99, true); Object.assign(E, { seq: null, hover: null, landing: false, resOn: false, reson: 0, h: AR.table.top, vh: 0, psi: 0, vpsi: 0, px: 0, pz: 0, roll: 0, cx: 0, cy: 0, ped: 0, pedAuto: true });
  E.auto = { t: 0, ph: -1 }; autoStep(E, 0);
}
function autoStep(E, dt) {
  const q = E.auto; q.t += dt; const t = q.t, p = AR.at(Math.min(t, AR.tEnd)), ph = AR.phase(t);
  if (ph !== q.ph) { q.ph = ph; say(E, 'ar' + ph); }
  E.h = t >= AR.tEnd ? 0 : Math.max(0, p.h); q.s = p.s; E.V = t >= AR.tEnd ? 0 : AR.V(t) / KT; E.vh = t >= AR.tEnd ? 0 : -AR.W(t);
  E.nr = AR.nr(t); E.coll = AR.coll(t); E.pitch = AR.pitch(t); E.cy = -E.pitch / 25; E.tw = t < AR.tEnd ? 1 : Math.min(1, E.coll);
  if (t < AR.tFail) { E.ne = E.nr; E.locked = true; E.thr = 0.72; } else { E.locked = false; E.thr = 0.05; E.ne = Math.max(1500 / H3.rpmE, E.ne - dt * 0.55); }
  E.pe = t < AR.tFail ? 0.6 : 0; E.preq = 0.6; E.tailT = t < AR.tFail ? 0.6 : 0.04; E.cy = clamp(E.cy, -1, 1);
}
