/* Piper Arrow, Teil 00: Rechenkern ohne Bild. Motorgeometrie, Kurbeltrieb, Steuerzeiten, Arbeitsdiagramm (aus der Cessna 172), dazu Motorlauf mit Ladedruck,
   Verstellpropeller mit Regler, Fahrwerkshydraulik mit Warnungen, Flugzustand und 14-Volt-Elektrik.
   Läuft auch ohne Browser (node piper-arrow/src/pruefen.js). Winkel in Grad Kurbelwinkel, Längen in Metern.
   Achsen im Modell: X nach vorn, Y nach oben, Z nach rechts. Die Kurbelwelle liegt in X und dreht von hinten gesehen im Uhrzeigersinn. */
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

/* ---------- Motor: Lycoming-Vierzylinder-Boxer, Masse des IO-360 ---------- */
const EN = {
  r: 0.0556,                        // Kurbelradius, halber Hub (Hub 111,1 mm)
  L: 0.1715,                        // Pleuellänge
  R: 0.0651,                        // halbe Bohrung (Bohrung 130,2 mm)
  crown: 0.040,                     // Kolbenbolzen bis Kolbenboden
  cr: 8.7,                          // Verdichtungsverhältnis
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

/* ---------- Motorlauf und Flugzeugzustand ---------- */
const LOADS = { bcn: 5, nav: 6, strobe: 5, land: 8, pitot: 10, avionics: 9, dome: 1 };        // Ampere bei 14 V, typische Werte
const TANK = 136;                                                                         // ausfliegbare Liter je Flügeltank (36 US gal)
const PFT = [[0.55, 0], [0.62, 0.25], [0.7, 0.55], [0.8, 0.78], [0.9, 0.9], [1.0, 0.955], [1.1, 0.99], [1.17, 1.0], [1.3, 0.985], [1.4, 0.96], [1.6, 0.86], [1.9, 0.5], [2.2, 0]];   // Leistung über dem Luftverhältnis (1 = stöchiometrisch)
const EGTT = [[0.6, 0.8], [0.8, 0.93], [0.95, 0.99], [1.0, 1.0], [1.1, 0.975], [1.2, 0.94], [1.38, 0.86], [1.6, 0.78], [2, 0.65]];
const CHTT = [[0.6, 0.7], [0.8, 0.88], [0.95, 0.97], [1.05, 1.0], [1.15, 0.97], [1.38, 0.86], [1.6, 0.78], [2, 0.7]];
const PHI_RICH = 1.38, PHI_PRIME = 1.2, PF0 = tab(PFT, PHI_RICH);
const RPM_MAX = 2700, KT = 1 / 1.94384;
const AIR0 = 0.13;                                          // Füllung im Leerlauf
/* Durchlass der Drosselklappe über der Hebelstellung. Füllung je Arbeitsspiel a = C / sqrt(x² + C²), x = Drehzahl / 2700:
   bei gleicher Hebelstellung steigt der Ladedruck, wenn die Drehzahl fällt. */
const thrC = thr => 0.021 + 4 * Math.pow(clamp(thr, 0, 1), 2.78);
const fillOf = (thr, rpm) => { const C = thrC(thr), x = rpm / RPM_MAX; return C / Math.sqrt(x * x + C * C); };
const mpOf = a => 29.9 * (0.28 + 0.72 * a);                 // Ladedruck in inHg auf Meereshöhe
const fric = rpm => { const x = rpm / RPM_MAX; return 0.10 * x + 0.02 * x * x; };
const QN = 599;                                              // Nm je Einheit: 200 hp bei 2700 RPM an der Welle

/* ---------- Propeller: ein Blattelement bei 0.74 m, dazu der induzierte Durchfluss aus dem Impulssatz ---------- */
const PR = { lo: 12.5, hi: 27.5, r: 0.74, S: 0.17, A: PI * 0.94 * 0.94, n0: 1800, n1: 2700 };
/* v in m/s, beta in Grad; vi ist der induzierte Durchfluss (wird mitgeführt). Liefert Schub in N, Drehmoment in Nm, Anstellwinkel, Wirkungsgrad. */
function propeller(rpm, v, beta, vi) {
  const w = Math.max(rpm, 1) * TAU / 60, u = w * PR.r, va = v + vi, W2 = u * u + va * va, phi = Math.atan2(va, u), al = beta - phi / D2R;
  const cl = clamp(0.1 * (al + 3), -0.5, 1.15), cd = 0.012 + 0.009 * cl * cl + (al > 9 ? 0.012 * (al - 9) : 0), q = 0.5 * 1.225 * W2 * PR.S;
  const Th = q * (cl * Math.cos(phi) - cd * Math.sin(phi)), Q = q * PR.r * (cl * Math.sin(phi) + cd * Math.cos(phi));
  return { T: Th, Q: Q, al: al, phi: phi / D2R, eta: Q > 1 ? clamp(Th * v / (Q * w), 0, 1) : 0, viTo: (Math.sqrt(v * v + Math.max(0, 2 * Th / (1.225 * PR.A))) - v) / 2 };
}
const govRpm = lever => lerp(PR.n0, PR.n1, clamp(lever, 0, 1));          // am blauen Hebel gewählte Drehzahl

/* ---------- Fahrwerk und Flug: Werte aus Musterzulassungsblatt, Handbuch und Systembeschreibung ---------- */
const GR = { t: 7, pOff: 1800, pOn: 1500, dn: 600, vRet: 107, vExt: 129, vfe: 103, vEmer: 87, mpHorn: 14 };
const AC = { m: 1247, S: 15.8, cd0: 0.0235, k: 1 / (PI * 7.3 * 0.78), cdG: 0.017, vs1: 60, vs0: 55 };
const gearDown = E => E.gn > 0.995 && E.gl > 0.995 && E.gr > 0.995, gearUp = E => E.gn < 0.005 && E.gl < 0.005 && E.gr < 0.005;

function newState() {
  return {
    master: false, alt: false, key: 'OFF', starter: false,
    thr: 0, prop: 1, mix: 1, pump: false, sel: 'LEFT', epOK: true, oilOK: true,
    rpm: 0, running: false, air: 1, phi: 0, ind: 0, mp: 29.9, map: 1.01, rough: 0, cut: 0, crankT: 0, prime: 0,
    beta: PR.lo, vi: 0, gov: 0, T: 0, eta: 0, al: 0, hpow: 0,
    oilT: 15, oilP: 0, cht: 15, egt: 15, ff: 0, suction: 0,
    volts: 0, amps: 0, bat: 0.9, lowVolts: false, load: 0,
    fuelL: 100, fuelR: 100,
    sw: { bcn: false, nav: false, strobe: false, land: false, pitot: false, avionics: false, dome: false },
    fly: false, roll: false, rwy: false, x0: 0, h: 0, v: 0, vmin: 80, dist: 0,          // rwy: der Platz ist so gedreht, dass die Piste unter dem Flugzeug liegt; x0 - dist = Lage der Pistenmitte vor dem Flugzeug
    gsel: 'DN', gn: 1, gl: 1, gr: 1, hp: 0, hpump: '', emer: false, ext: 'none', autoExt: false, hydOK: true, leak: false, horn: '', gearA: 0,
    flap: 0, flapTo: 0, flapMoving: false, pitch: 0, roll: 0, yaw: 0, trim: 0, brake: false, doors: false,
    seq: null, note: null, noteN: 0, res: {}, t: 0
  };
}
/* Hebelstellung für eine Drehzahl im Stand (kleine Steigung), beim Laden einmal gerechnet */
const THR_1000 = 0.18, THR_2000 = 0.42;
/* Zustand eines warmen Motors im Leerlauf, als Ausgangslage der Seite */
function warmIdle(E) {
  Object.assign(E, { master: true, alt: true, key: 'BOTH', thr: THR_1000, prop: 1, mix: 1, rpm: 1000, running: true, air: 0.14, beta: PR.lo, oilT: 78, oilP: 60, cht: 125, egt: 520, suction: 4.5, volts: 14, amps: 2, bat: 0.97, vi: 8 });
  E.sw.bcn = true; return E;
}
/* Reiseflug als Ausgangslage: v in Knoten */
function cruise(E, kt, thr, prop) {
  warmIdle(E); Object.assign(E, { fly: true, h: 1, v: kt, thr: thr, prop: prop == null ? 0.7 : prop, gsel: 'UP', gn: 0, gl: 0, gr: 0, hp: GR.pOff, hpump: '', emer: false, flap: 0, flapTo: 0, cht: 190, egt: 700, oilT: 88 });
  settle(E); return E;
}
/* Drehzahl und Blattwinkel auf ihr Gleichgewicht setzen, damit eine Lektion nicht mit einem Einschwingen beginnt */
function settle(E) {
  const v = E.v; let b = E.beta; E.rpm = govRpm(E.prop); E.vi = 3; E.phi = PHI_RICH * (E.mix < 0.06 ? 0 : Math.pow(E.mix, 0.6));
  for (let i = 0; i < 400; i++) { stepEngine(E, 1 / 60, true); E.v = v; } E.ff = 17.8 * E.air * E.rpm / RPM_MAX * Math.min(E.phi, 2.2) / PHI_RICH; return b;
}
function say(E, k, v) { E.note = { k: k, v: v || null }; E.noteN++; }

/* Abläufe: [Warten in Sekunden oder Bedingung 'run' / 'stop', Handlung, Meldung, Zeitlimit] */
const SEQ = {
  start: [
    [0, e => { e.master = true; e.alt = true; e.sw.bcn = true; e.prop = 1; }, 'st1'],
    [1.6, e => { e.thr = 0.12; if (e.sel === 'OFF') e.sel = 'LEFT'; e.mix = 0; }, 'st2'],
    [1.6, e => { e.pump = true; e.mix = 1; }, 'st3'],                       // vorpumpen mit reichem Gemisch, bis der Durchfluss steht
    [2.6, e => { e.mix = 0; }, 'st3j'],                                     // dann Gemisch zurück auf idle cut-off
    [1.6, e => { e.key = 'START'; e.starter = true; e.crankT = 0; }, 'st4'],
    ['run', e => { e.starter = false; e.key = 'BOTH'; e.mix = 1; }, 'st5', 9],
    [2.5, e => { e.thr = THR_1000; e.pump = false; }, 'st6'],
    [4, null, 'st7']
  ],
  mag: [
    [0, e => { e.thr = THR_2000; e.mix = 1; e.prop = 1; e.key = 'BOTH'; }, 'mc1'],
    [4, e => { e.res.base = e.rpm; e.key = 'R'; }, 'mc2'],
    [3.5, e => { e.res.r = e.res.base - e.rpm; e.key = 'BOTH'; }, 'mc3'],
    [2.5, e => { e.res.base = e.rpm; e.key = 'L'; }, 'mc4'],
    [3.5, e => { e.res.l = e.res.base - e.rpm; e.key = 'BOTH'; }, 'mc5'],
    [2.5, e => { e.thr = THR_1000; }, 'mc7']
  ],
  prop: [
    [0, e => { e.thr = THR_2000; e.mix = 1; e.prop = 1; e.key = 'BOTH'; }, 'pc1'],
    [4, e => { e.res.base = e.rpm; e.res.mp = e.mp; e.prop = 0; }, 'pc2'],
    [2.6, e => { e.res.p = e.res.base - e.rpm; e.prop = 1; }, 'pc3'],
    [3.5, e => { e.prop = 0; }, 'pc4'],
    [2.6, e => { e.prop = 1; }, 'pc5'],
    [3, e => { e.thr = THR_1000; }, 'pc6']
  ],
  stop: [
    [0, e => { e.thr = THR_1000; e.sw.avionics = false; e.pump = false; }, 'sd1'],
    [2, e => { e.mix = 0; }, 'sd2'],
    ['stop', e => { e.key = 'OFF'; }, 'sd3', 12],
    [1.6, e => { e.master = false; e.alt = false; for (const k in e.sw) e.sw[k] = false; }, 'sd4']
  ],
  takeoff: [
    [0, e => { e.thr = 1; e.prop = 1; e.mix = 1; e.pump = true; e.gsel = 'DN'; e.flapTo = 0; e.emer = false; e.rwy = true; e.dist = 0; e.x0 = 205; e.roll = true; }, 'to1'],
    ['vr', e => { e.roll = false; e.fly = true; }, 'to2', 15],
    [5, e => { e.gsel = 'UP'; }, 'to3'],
    ['up', e => { e.pump = false; }, 'to4', 14],
    [2.5, e => { e.thr = 0.62; }, 'to5'],
    [1.5, e => { e.prop = 0.75; }, 'to6']
  ],
  landing: [
    [0, e => { if (e.v > 125) e.v = 125; e.thr = 0.42; e.prop = 1; e.mix = 1; e.pump = true; e.emer = false; e.gsel = 'DN'; if (!(e.rwy && padX(e) > 900)) { e.rwy = true; e.dist = 0; e.x0 = 1190; } }, 'la1'],
    ['down', e => { e.thr = 0.3; }, 'la2', 25],
    [2, e => { if (e.v > 100) e.v = 100; e.flapTo = 25; }, 'la3'],
    [3, e => { e.flapTo = 40; }, 'la4'],
    ['flare', e => { e.fly = false; e.thr = THR_1000; }, 'la5', 60],
    ['ground', e => { e.pump = false; e.flapTo = 0; }, 'la6', 12]
  ]
};
/* Lage der Platzmitte vor (+) oder hinter (-) dem Flugzeug in Metern; der Platz kommt alle 2400 m wieder */
const padX = E => mod(E.x0 - E.dist + 1200, 2400) - 1200;
function runSeq(E, name) {
  if ((name === 'mag' || name === 'prop' || name === 'takeoff') && !E.running) { say(E, 'needrun'); return false; }
  if ((name === 'start' || name === 'mag' || name === 'prop' || name === 'takeoff') && E.fly) { say(E, 'needground'); return false; }
  if (name === 'stop' && E.fly) { say(E, 'needground'); return false; }
  if (name === 'start' && E.running || name === 'landing' && !E.fly) return false;
  E.seq = { name: name, i: 0, t: 0 }; E.res = {}; return true;
}
function seqStep(E, dt) {
  const q = E.seq; if (!q) return;
  const st = SEQ[q.name][q.i]; if (!st) { E.seq = null; return; }
  q.t += dt;
  const w = st[0], ok = typeof w === 'number' ? q.t >= w : { run: E.running && E.rpm > 450, stop: E.rpm < 1, up: gearUp(E) && !E.hpump, down: gearDown(E), ground: E.h < 0.002, vr: E.v >= 65, flare: padX(E) < 340 && padX(E) > 60 && q.t > 3 }[w];
  if (!ok) { if (st[3] && q.t > st[3]) { E.starter = false; if (E.key === 'START') E.key = 'BOTH'; E.seq = null; E.roll = false; say(E, q.name === 'start' ? 'nostart' : 'abort'); } return; }
  if (st[1]) st[1](E);
  if (st[2]) say(E, st[2], Object.assign({}, E.res));
  q.i++; q.t = 0; if (q.i >= SEQ[q.name].length) E.seq = null;
}
function selectGear(E, to) {
  if (to === E.gsel) return; E.gsel = to;
  if (to === 'UP') say(E, E.h < 0.02 && !E.fly ? 'gsquat' : E.v > GR.vRet ? 'gfast' : 'gup'); else say(E, E.v > GR.vExt ? 'gfastd' : 'gdn');
}

/* Motor, Propeller, Fahrt: ein Zeitschritt */
function stepEngine(E, dt, quiet) {
  const bus = E.master && E.bat > 0.02;
  /* Kraftstoff: Tiefdecker, also keine Schwerkraft. Motorpumpe oder elektrische Pumpe müssen saugen; der Wahlschalter kennt nur links oder rechts. */
  const feed = E.sel === 'LEFT' ? 'fuelL' : E.sel === 'RIGHT' ? 'fuelR' : '', supply = !!feed && E[feed] > 0.05, pumpOn = E.pump && bus;
  const press = supply && ((E.epOK && E.rpm > 60) || pumpOn);
  if (pumpOn && supply && E.mix > 0.5 && !E.running) E.prime = Math.min(1, E.prime + dt * 0.5);
  const nMag = (E.key === 'BOTH' || E.key === 'START') ? 2 : (E.key === 'L' || E.key === 'R') ? 1 : 0, fIgn = nMag === 2 ? 1 : E.key === 'L' ? 0.853 : E.key === 'R' ? 0.868 : 0;      // ein Magnet allein: langsamere Verbrennung, etwas weniger Leistung
  E.air += (fillOf(E.thr, E.rpm) - E.air) * Math.min(1, dt / 0.25);
  E.mp = mpOf(E.air); E.map = E.mp / 29.53;
  const lever = E.mix < 0.06 ? 0 : Math.pow(E.mix, 0.6);
  let phi = PHI_RICH * lever;
  if (!press || phi <= 0) { E.cut += dt; if (E.cut > 0.6) phi = 0; else phi = E.phi; } else E.cut = 0;     // der Rest in den Leitungen reicht kurz
  if (phi <= 0 && E.prime > 0.1 && (E.starter || E.running)) phi = PHI_PRIME;                          // vorgepumpter Kraftstoff in den Einlasskanälen brennt auch bei Gemisch auf idle cut-off, für ein bis zwei Sekunden
  E.phi = phi;
  const burn = phi > 0 ? tab(PFT, phi) / PF0 : 0;
  if (E.starter && bus) { E.crankT += dt; if (E.rpm < 140) E.rpm = Math.min(140, E.rpm + 500 * dt); }
  if (!E.running && E.rpm > 90 && fIgn > 0 && burn > 0.3 && ((E.crankT > 0.9 && (E.prime > 0.15 || E.crankT > 3.5)) || E.rpm > 500)) E.running = true;      // im Flug dreht der Fahrtwind den Motor: er springt wieder an
  if (E.running) E.prime = Math.max(0, E.prime - dt * 0.5);
  const ind = E.running ? E.air * burn * fIgn * (E.rpm < 500 ? 1.5 : 1) : 0; E.ind = ind;
  /* Regler: Fliehgewichte gegen die Feder. Zu schnell: Drucköl zum Kolben, Steigung wächst. Zu langsam: Öl läuft ab, Feder und Zentrifugalmoment stellen klein. */
  const N0 = govRpm(E.prop), oil = E.oilP > 22 || (quiet && E.oilOK), acc = E.rpm - (E.rpm0 == null ? E.rpm : E.rpm0); E.rpm0 = E.rpm;
  const err = E.rpm - N0 + clamp(acc / Math.max(dt, 1e-3), -900, 900) * 0.16; E.gov = clamp(err / 130, -1, 1);
  const rate = oil ? (E.gov > 0 ? 7 * E.gov : 6 * E.gov) : -5; E.oilFlow = oil ? E.gov : -1;
  E.beta = clamp(E.beta + (E.rpm > 200 ? rate : -3) * dt, PR.lo, PR.hi);
  /* Drehzahl aus dem Gleichgewicht von Motor, Reibung und Propeller */
  const p = propeller(E.rpm, E.v * KT, E.beta, E.vi); E.vi += (p.viTo - E.vi) * Math.min(1, dt / 0.15); E.T = E.rpm > 100 ? p.T : 0; E.eta = p.eta; E.al = p.al; E.Q = p.Q;
  const fr = fric(E.rpm) * QN + (ind <= 0 ? 24 : 0);
  if (!(E.starter && bus && E.rpm <= 140 && ind <= 0)) E.rpm += (ind * QN - fr - p.Q) / 1.5 * 60 / TAU * dt;
  if (E.rpm < 0) E.rpm = 0;
  E.hpow = Math.max(0, (ind - fric(E.rpm)) * QN * E.rpm * TAU / 60 / 745.7);
  if (E.running && E.rpm < 220 && !E.starter) E.running = false;
  if (E.running && ind <= 0 && E.cut > 0.8) E.running = false;
  /* Fahrt im Horizontalflug: Schub gegen Widerstand, zeitlich gerafft. Darunter nicht langsamer als vmin: dann hält der Pilot die Fahrt im Sinkflug. */
  if (E.h > 0.3 || E.fly) {
    const v = Math.max(E.v, 40) * KT, q = 0.5 * 1.225 * v * v * AC.S, cl = AC.m * 9.81 / q, gx = (E.gn + E.gl + E.gr) / 3;
    const D = q * (AC.cd0 + AC.k * cl * cl + AC.cdG * gx + 0.055 * Math.pow(E.flap / 40, 1.4)); E.D = D;
    E.v = Math.max(E.v + (E.T - D) / AC.m * 3 * dt / KT, E.fly ? E.vmin : 0);
  }
  E.nMag = nMag; E.press = press; E.supply = supply; E.feed = feed; E.epump = E.epOK && E.rpm > 60 && supply;
  return burn;
}

/* Fahrwerk: elektrisch angetriebene, umkehrbare Hydraulikpumpe. Keine mechanischen Verriegelungen oben: der Druck hält das Fahrwerk drin. */
function stepGear(E, dt, bus) {
  const air = E.h > 0.02, dn = gearDown(E), up = gearUp(E), pwr = E.power || 0;
  /* automatische Notausfahrhilfe (back-up gear extender) früher Baujahre: öffnet das Freifallventil bei wenig Fahrt, je nach Propellerstrahl */
  const vAuto = lerp(95, 78, pwr), was = E.autoExt; E.autoExt = E.ext === 'auto' && air && E.v < vAuto + (was ? 5 : 0);
  if (E.autoExt && !was && !dn && E.gsel === 'UP') say(E, 'gauto');
  const freeV = E.emer || E.autoExt, bad = E.leak;
  if (freeV || bad) E.hp = Math.max(0, E.hp - 1500 * dt);
  let run = '';
  if (bus && E.hydOK && !freeV && !bad) {
    if (E.gsel === 'UP' && air) { if (!up) run = 'up'; else if (E.hp < GR.pOn || (E.hpump === 'up' && E.hp < GR.pOff)) run = 'up'; }
    if (E.gsel === 'DN' && !dn) run = 'dn';
  }
  E.hpump = run;
  const tr = [['gn', 1.0], ['gl', 1.06], ['gr', 0.95]];
  if (run) {
    const dir = run === 'up' ? -1 : 1; let mv = false;
    tr.forEach(q => { const v0 = E[q[0]]; E[q[0]] = clamp(v0 + dir * q[1] * dt / (GR.t * 0.92), 0, 1); if (E[q[0]] !== v0) mv = true; });
    const to = run === 'up' ? (mv ? 1150 : 2000) : (mv ? 420 : 620); E.hp += clamp(to - E.hp, -2500 * dt, (mv ? 1500 : 1900) * dt); if (E.hp > GR.pOff && run === 'up') E.hp = GR.pOff;
  } else if (E.hp < 60 && !dn && (E.gsel === 'DN' || freeV || bad)) {                       // Freifall: Hauptfahrwerk durch sein Gewicht, Bugfahrwerk mit Federhilfe gegen den Fahrtwind
    tr.forEach(q => { const lim = q[0] === 'gn' && E.v > 100 ? 0.86 : 1; if (E[q[0]] < lim) E[q[0]] = Math.min(lim, E[q[0]] + dt * (q[0] === 'gn' ? 0.13 : 0.2) * (0.35 + E[q[0]])); });
    if (E.gn >= 0.86 && E.gn < 0.9 && E.v > 100 && E.gl > 0.99 && !(E.note && E.note.k === 'gnose')) say(E, 'gnose');
  }
  if (!run && E.gsel === 'UP' && up) E.hp = Math.max(0, E.hp - 9 * dt);                      // kleine Leckage: unter 1500 psi läuft die Pumpe kurz nach
  if (!run && dn) E.hp = Math.max(0, E.hp - 200 * dt);
  const now = gearDown(E); if (now && !dn) say(E, E.emer ? 'gemok' : E.leak ? 'gleakok' : 'g3g'); if (gearUp(E) && !up) say(E, 'gupok');
  /* Warnungen: grün je Bein, rot unterwegs, Horn */
  const d2 = gearDown(E), u2 = gearUp(E); E.unsafe = bus && !d2 && !u2;
  let horn = '';
  if (bus && !d2) { if (E.flap > 12) horn = 'flap'; else if (E.mp < GR.mpHorn && E.h > 0.02) horn = 'mp'; }
  if (bus && E.gsel === 'UP' && !air && E.thr < 0.2) horn = 'ground';
  E.horn = horn;
}

function stepSim(E, dt) {
  E.t += dt; seqStep(E, dt);
  const bus = E.master && E.bat > 0.02; E.bus = bus;
  stepEngine(E, dt); E.power = clamp(E.hpow / 200, 0, 1);
  /* Boden oder Luft */
  const h0 = E.h; E.h = clamp(E.h + (E.fly ? 1 : -1) * dt / (E.fly ? 6 : 8), 0, 1);
  if (E.roll) E.v = Math.min(70, E.v + 13 * E.power * dt); else if (!E.fly) E.v = E.h > 0 ? Math.min(E.v, lerp(62, 80, E.h)) : Math.max(0, E.v - 13 * dt);
  if (h0 > 0 && E.h === 0 && !(E.note && E.note.k === 'la6')) say(E, E.seq && E.seq.name === 'landing' ? 'la6' : 'landed');
  E.dist += E.v * KT * dt;
  if (E.running && !E.press && E.cut < dt * 1.5 && !E.seq) say(E, E.supply ? 'pumpfail' : 'starve');
  E.rough = E.running ? clamp((E.phi > 0 && E.phi < 0.85 ? (0.85 - E.phi) / 0.23 : 0) + (E.nMag === 1 ? 0.1 : 0), 0, 1) : 0;
  E.deto = E.running && ((E.ind * E.rpm / RPM_MAX > 0.76 && E.phi > 0.85 && E.phi < 1.12) || (E.mp > 27.5 && E.rpm < 2150));          // mager bei hoher Leistung oder viel Ladedruck bei kleiner Drehzahl
  E.over = E.rpm > 2740; E.avoid = E.running && E.rpm > 1500 && E.rpm < 1950 && E.mp < 15;                          // laut Musterzulassungsblatt kein Dauerbetrieb
  E.stall = E.h > 0.3 && E.v < lerp(AC.vs1, AC.vs0, E.flap / 40) + 7;
  E.fast = E.h > 0.3 && ((!gearUp(E) && (E.v > GR.vExt + 1)) || (E.flap > 1 && E.v > GR.vfe + 1));
  /* Temperaturen, Öldruck, Unterdruck, Durchfluss */
  const pw = E.ind * E.rpm / RPM_MAX, lag = (k, to, tau) => { E[k] += (to - E[k]) * Math.min(1, dt / tau); };
  lag('egt', E.running ? 15 + (395 + 400 * Math.pow(pw, 0.35)) * tab(EGTT, E.phi || 1) : 15, E.running ? 1.6 : 25);
  lag('cht', E.running ? 85 + 140 * Math.pow(pw, 0.6) * tab(CHTT, E.phi || 1) : 15, E.running ? 22 : 240);
  lag('oilT', E.running ? 70 + 42 * Math.pow(pw, 0.5) : 15, E.running ? 60 : 400);
  lag('oilP', E.rpm > 30 && E.oilOK ? clamp((26 + 62 * Math.pow(E.rpm / RPM_MAX, 0.6)) * (1.25 - 0.0042 * (E.oilT - 15)), 0, 95) : 0, E.rpm > 30 ? 1.3 : 0.5);
  lag('suction', E.rpm > 30 ? Math.min(5.0, 5.0 * Math.pow(E.rpm / 1200, 1.3)) : 0, 0.6);
  lag('ff', E.running ? 17.8 * E.air * E.rpm / RPM_MAX * Math.min(E.phi, 2.2) / PHI_RICH : E.pump && bus && E.supply && E.mix > 0.5 ? 4 : 0, 0.5);
  if (E.feed && E.running) E[E.feed] = Math.max(0, E[E.feed] - E.ff * 3.785 / 3600 * dt * 15);                           // Verbrauch 15-fach beschleunigt
  /* Klappen: Handhebel mit Gestänge, kein Strom nötig */
  E.flapMoving = false;
  if (E.flap !== E.flapTo) { const d = E.flapTo - E.flap, s = 28 * dt; E.flap = Math.abs(d) <= s ? E.flapTo : E.flap + Math.sign(d) * s; E.flapMoving = true; }
  stepGear(E, dt, bus);
  /* Elektrik: Lasten, Generator, Batterie */
  let load = 0;
  if (bus) { load = 3 + (E.alt ? 2 : 0) + (E.pump ? 4 : 0) + (E.hpump ? 32 : 0); for (const k in LOADS) if (E.sw[k]) load += LOADS[k]; }
  const cap = (bus && E.alt && E.running) ? clamp((E.rpm - 450) / 650, 0, 1) * 60 : 0;
  let volts = 0, amps = 0;
  if (bus) {
    if (cap >= load + 0.5) { amps = Math.min(cap - load, 1.5 + (1 - E.bat) * 45); volts = 14; }
    else { amps = cap - load; volts = 11.7 + 0.7 * E.bat + amps * 0.012; }
    if (E.starter) volts -= 2.2;
  }
  E.load = load; E.bat = clamp(E.bat + amps * dt * 10 / (35 * 3600), 0, 1);
  E.volts += (volts - E.volts) * Math.min(1, dt / 0.25); E.amps += (amps - E.amps) * Math.min(1, dt / 0.25);
  E.lowVolts = bus && E.volts < 12.9; E.altOn = cap > 0 && cap >= load + 0.5;
}
