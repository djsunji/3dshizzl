/* Cessna 172, Teil 00: Rechenkern ohne Bild. Motorgeometrie, Kurbeltrieb, Steuerzeiten, Arbeitsdiagramm und Motorlauf.
   Läuft auch ohne Browser (node cessna-172/src/pruefen.js). Winkel in Grad Kurbelwinkel, Längen in Metern.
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
  cr: 8.5,                          // Verdichtungsverhältnis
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
const LOADS = { bcn: 3, nav: 4, strobe: 3, land: 9, taxi: 4, pitot: 4, avionics: 6, dome: 1 };    // Ampere bei 28 V, typische Werte
const TANK = 100;                                                                               // ausfliegbare Liter je Flügeltank (26,5 US gal)
const PFT = [[0.55, 0], [0.62, 0.25], [0.7, 0.55], [0.8, 0.78], [0.9, 0.9], [1.0, 0.955], [1.1, 0.99], [1.17, 1.0], [1.3, 0.985], [1.4, 0.96], [1.6, 0.86], [1.9, 0.5], [2.2, 0]];   // Leistung über dem Luftverhältnis (1 = stöchiometrisch)
const EGTT = [[0.6, 0.8], [0.8, 0.93], [0.95, 0.99], [1.0, 1.0], [1.1, 0.975], [1.2, 0.94], [1.38, 0.86], [1.6, 0.78], [2, 0.65]];
const CHTT = [[0.6, 0.7], [0.8, 0.88], [0.95, 0.97], [1.05, 1.0], [1.15, 0.97], [1.38, 0.86], [1.6, 0.78], [2, 0.7]];
const PHI_RICH = 1.38, PHI_PRIME = 1.2, PF0 = tab(PFT, PHI_RICH);
const RPM_STATIC = 2350, RPM_MAX = 2700;
const AIR0 = 0.045, THR_1000 = 0.165, THR_1800 = 0.59;      // Luft im Leerlauf (Anteil der Volllast), Gashebel für 1000 und 1800 RPM

function newState() {
  return {
    sys: 'inj', master: false, alt: false, key: 'OFF', starter: false,
    thr: 0, mix: 1, heat: false, icing: false, pump: false, sel: 'BOTH',
    rpm: 0, running: false, air: AIR0, phi: 0, ind: 0, map: 0.35, rough: 0, cut: 0, crankT: 0, prime: 0, ice: 0,
    oilT: 15, oilP: 0, cht: 15, egt: 15, ff: 0, suction: 0,
    volts: 0, amps: 0, bat: 0.9, lowVolts: false, load: 0,
    fuelL: 76, fuelR: 76,
    sw: { bcn: false, nav: false, strobe: false, land: false, taxi: false, pitot: false, avionics: false, dome: false },
    flap: 0, flapTo: 0, flapMoving: false, pitch: 0, roll: 0, yaw: 0, trim: 0, brake: false, doors: false,
    seq: null, note: null, noteN: 0, res: {}, t: 0
  };
}
/* Zustand eines warmen Motors im Leerlauf, als Ausgangslage der Seite */
function warmIdle(E) {
  Object.assign(E, { master: true, alt: true, key: 'BOTH', thr: THR_1000, mix: 1, rpm: 1000, running: true, air: 0.109, oilT: 78, oilP: 60, cht: 125, egt: 520, suction: 3, volts: 28, amps: 2, bat: 0.97 });
  E.sw.bcn = true; return E;
}
function say(E, k, v) { E.note = { k: k, v: v || null }; E.noteN++; }

/* Abläufe: [Warten in Sekunden oder Bedingung 'run' / 'stop', Handlung, Meldung, Zeitlimit] */
const SEQ = {
  start: [
    [0, e => { e.master = true; e.alt = true; e.sw.bcn = true; }, 'st1'],
    [1.6, e => { e.thr = 0.1; e.heat = false; if (e.sel === 'OFF') e.sel = 'BOTH'; e.mix = e.sys === 'inj' ? 0 : 1; }, e => e.sys === 'inj' ? 'st2i' : 'st2c'],
    [1.6, e => { if (e.sys === 'inj') { e.pump = true; e.mix = 1; } else e.prime = 0.7; }, e => e.sys === 'inj' ? 'st3i' : 'st3c'],   // Einspritzer: vorpumpen mit reichem Gemisch
    [2.6, e => { if (e.sys === 'inj') { e.pump = false; e.mix = 0; } }, e => e.sys === 'inj' ? 'st3j' : null],                        // dann Gemisch zurück auf idle cut-off
    [e => e.sys === 'inj' ? 1.6 : 0, e => { e.pump = false; e.key = 'START'; e.starter = true; e.crankT = 0; }, 'st4'],
    ['run', e => { e.starter = false; e.key = 'BOTH'; e.mix = 1; }, e => e.sys === 'inj' ? 'st5i' : 'st5c', 9],
    [2.5, e => { e.thr = THR_1000; }, 'st6'],
    [4, null, 'st7']
  ],
  mag: [
    [0, e => { e.thr = THR_1800; e.mix = 1; e.heat = false; e.key = 'BOTH'; }, 'mc1'],
    [4, e => { e.res.base = e.rpm; e.key = 'R'; }, 'mc2'],
    [3.5, e => { e.res.r = e.res.base - e.rpm; e.key = 'BOTH'; }, 'mc3'],
    [2.5, e => { e.res.base = e.rpm; e.key = 'L'; }, 'mc4'],
    [3.5, e => { e.res.l = e.res.base - e.rpm; e.key = 'BOTH'; }, 'mc5'],
    [2.5, e => { e.res.base = e.rpm; if (e.sys === 'carb') e.heat = true; }, e => e.sys === 'carb' ? 'mc6' : null],
    [e => e.sys === 'carb' ? 3.5 : 0, e => { if (e.sys === 'carb') { e.res.h = e.res.base - e.rpm; e.heat = false; } }, null],
    [2, e => { e.thr = THR_1000; }, 'mc7']
  ],
  stop: [
    [0, e => { e.thr = THR_1000; e.sw.avionics = false; e.pump = false; e.heat = false; }, 'sd1'],
    [2, e => { e.mix = 0; }, 'sd2'],
    ['stop', e => { e.key = 'OFF'; }, 'sd3', 12],
    [1.6, e => { e.master = false; e.alt = false; for (const k in e.sw) e.sw[k] = false; }, 'sd4']
  ]
};
function runSeq(E, name) {
  if (name === 'mag' && !E.running) { say(E, 'needrun'); return false; }
  if (name === 'start' && E.running) return false;
  E.seq = { name: name, i: 0, t: 0 }; E.res = {}; return true;
}
function seqStep(E, dt) {
  const q = E.seq; if (!q) return;
  const st = SEQ[q.name][q.i]; if (!st) { E.seq = null; return; }
  q.t += dt;
  let w = st[0]; if (typeof w === 'function') w = w(E);
  const ok = typeof w === 'number' ? q.t >= w : w === 'run' ? (E.running && E.rpm > 450) : E.rpm < 1;
  if (!ok) { if (st[3] && q.t > st[3]) { E.starter = false; if (E.key === 'START') E.key = 'BOTH'; E.seq = null; say(E, q.name === 'start' ? 'nostart' : 'abort'); } return; }
  if (st[1]) st[1](E);
  let n = st[2]; if (typeof n === 'function') n = n(E);
  if (n) say(E, n, Object.assign({}, E.res));
  q.i++; q.t = 0; if (q.i >= SEQ[q.name].length) E.seq = null;
}

function stepSim(E, dt) {
  E.t += dt; seqStep(E, dt);
  const carb = E.sys === 'carb', bus = E.master && E.bat > 0.02;
  /* Kraftstoff: Wahlschalter, Tanks, Druck (Vergaser: Schwerkraft; Einspritzung: Motorpumpe oder elektrische Pumpe) */
  const tanks = E.sel === 'BOTH' ? ['fuelL', 'fuelR'] : E.sel === 'LEFT' ? ['fuelL'] : E.sel === 'RIGHT' ? ['fuelR'] : [];
  const feed = tanks.filter(k => E[k] > 0.05), supply = feed.length > 0, pumpOn = !carb && E.pump && bus;
  const press = supply && (carb || E.rpm > 60 || pumpOn);
  if (pumpOn && supply && E.mix > 0.5 && !E.running) E.prime = Math.min(1, E.prime + dt * 0.5);
  /* Zündung */
  const nMag = (E.key === 'BOTH' || E.key === 'START') ? 2 : (E.key === 'L' || E.key === 'R') ? 1 : 0, fIgn = nMag === 2 ? 1 : E.key === 'L' ? 0.853 : E.key === 'R' ? 0.868 : 0;      // ein Magnet allein: langsamere Verbrennung, etwas weniger Leistung
  /* Vergaservereisung */
  if (carb && E.icing && E.running && !E.heat) E.ice = Math.min(1, E.ice + dt * (0.03 + 0.05 * (1 - E.thr)));
  else if (E.ice > 0) E.ice = Math.max(0, E.ice - dt * (E.heat ? 0.11 : (E.icing && carb && E.running) ? 0 : 0.03));
  if (!carb) E.ice = 0;
  const heat = carb && E.heat;
  /* Luft und Gemisch */
  const air = (AIR0 + (1 - AIR0) * Math.pow(E.thr, 1.5)) * (1 - 0.55 * E.ice) * (heat ? 0.9 : 1);
  E.air += (air - E.air) * Math.min(1, dt / 0.35);
  const lever = E.mix < 0.06 ? 0 : Math.pow(E.mix, 0.6);
  let phi = PHI_RICH * lever * (heat ? 1.1 : 1) * (1 + 0.35 * E.ice);
  if (!press || phi <= 0) { E.cut += dt; if (E.cut > 0.4) phi = 0; else phi = E.phi; } else E.cut = 0;   // der Rest in den Leitungen reicht kurz
  if (phi <= 0 && E.prime > 0.1 && (E.starter || E.running)) phi = PHI_PRIME;                          // vorgepumpter Kraftstoff in den Einlasskanälen brennt auch bei Gemisch auf idle cut-off, für ein bis zwei Sekunden
  E.phi = phi;
  const burn = phi > 0 ? tab(PFT, phi) / PF0 : 0;
  /* Anlasser */
  if (E.starter && bus) { E.crankT += dt; if (E.rpm < 140) E.rpm = Math.min(140, E.rpm + 500 * dt); }
  if (!E.running && E.rpm > 90 && fIgn > 0 && burn > 0.3 && E.crankT > 0.9 && (E.prime > 0.15 || E.crankT > 3.5)) E.running = true;
  if (E.running) E.prime = Math.max(0, E.prime - dt * 0.5);
  /* Drehzahl aus dem Gleichgewicht von Motorleistung, Reibung und Propeller (Standlauf, fester Propeller) */
  const ind = E.running ? E.air * burn * fIgn : 0;
  E.ind = ind;
  const x = E.rpm / RPM_MAX, fric = 0.10 * x + 0.02 * x * x, prop = 0.898 * Math.pow(E.rpm / RPM_STATIC, 3);
  if (!(E.starter && bus && E.rpm <= 140 && ind <= 0)) {
    E.rpm += 6000 * (ind - fric - prop) * (RPM_STATIC / Math.max(E.rpm, 900)) * dt;
    if (ind <= 0) E.rpm -= 150 * dt;
  }
  if (E.rpm < 0) E.rpm = 0;
  if (E.running && E.rpm < 220 && !E.starter) E.running = false;
  if (E.running && ind <= 0 && E.rpm < 400) E.running = false;
  E.map = 0.35 + 0.61 * Math.pow(clamp((E.air - AIR0) / (1 - AIR0), 0, 1), 0.6);
  E.rough = E.running ? clamp(E.ice * 0.9 + (phi > 0 && phi < 0.85 ? (0.85 - phi) / 0.23 : 0) + (phi > 1.7 ? (phi - 1.7) / 0.4 : 0) + (nMag === 1 ? 0.1 : 0), 0, 1) : 0;
  E.deto = E.running && ind > 0.8 && phi > 0.85 && phi < 1.12;                    // mager bei hoher Leistung; bis etwa 75 % darf abgemagert werden
  /* Temperaturen, Öldruck, Unterdruck, Durchfluss */
  const lag = (k, to, tau) => { E[k] += (to - E[k]) * Math.min(1, dt / tau); };
  lag('egt', E.running ? 15 + (395 + 400 * Math.pow(ind, 0.35)) * tab(EGTT, phi || 1) : 15, E.running ? 1.6 : 25);
  lag('cht', E.running ? 85 + 150 * Math.pow(ind, 0.6) * tab(CHTT, phi || 1) : 15, E.running ? 22 : 240);
  lag('oilT', E.running ? 70 + 45 * Math.pow(ind, 0.5) : 15, E.running ? 60 : 400);
  lag('oilP', E.rpm > 30 ? clamp((22 + 62 * Math.pow(E.rpm / RPM_MAX, 0.6)) * (1.25 - 0.0042 * (E.oilT - 15)), 0, 88) : 0, E.rpm > 30 ? 1.3 : 0.5);
  lag('suction', E.rpm > 30 ? Math.min(5.1, 5.1 * Math.pow(E.rpm / 1500, 1.3)) : 0, 0.6);
  lag('ff', E.running ? 15 * E.air * Math.min(phi, 2.2) / PHI_RICH : 0, 0.5);
  const used = E.ff * 3.785 / 3600 * dt * 15;                                    // Verbrauch 15-fach beschleunigt, damit man die Tanks leerfliegen kann
  feed.forEach(k => { E[k] = Math.max(0, E[k] - used / feed.length); });
  if (E.running && !supply && !(E.note && E.note.k === 'starve') && !E.seq) say(E, 'starve');
  /* Klappen: elektrischer Antrieb */
  E.flapMoving = false;
  if (E.flap !== E.flapTo && bus) { const d = E.flapTo - E.flap, s = 6 * dt; E.flap = Math.abs(d) <= s ? E.flapTo : E.flap + Math.sign(d) * s; E.flapMoving = true; }
  /* Elektrik: Lasten, Generator, Batterie */
  let load = 0;
  if (bus) { load = 2 + (E.alt ? 1 : 0) + (E.pump && !carb ? 3 : 0) + (E.flapMoving ? 8 : 0); for (const k in LOADS) if (E.sw[k]) load += LOADS[k]; }
  const cap = (bus && E.alt && E.running) ? clamp((E.rpm - 450) / 650, 0, 1) * 60 : 0;
  let volts = 0, amps = 0;
  if (bus) {
    if (cap >= load + 0.5) { amps = Math.min(cap - load, 1.5 + (1 - E.bat) * 45); volts = 28; }
    else { amps = cap - load; volts = 23.2 + 1.2 * E.bat + amps * 0.02; }
    if (E.starter) volts -= 4.5;
  }
  E.load = load;
  E.bat = clamp(E.bat + amps * dt * 10 / (12.75 * 3600), 0, 1);
  E.volts += (volts - E.volts) * Math.min(1, dt / 0.25); E.amps += (amps - E.amps) * Math.min(1, dt / 0.25);
  E.bus = bus; E.lowVolts = bus && E.volts < 24.5; E.altOn = cap > 0 && cap >= load + 0.5;
  E.nMag = nMag; E.press = press; E.supply = supply;
}
/* Drehzahl im Gleichgewicht für eine gegebene Leistung, zum Prüfen */
function rpmFor(ind) { let lo = 0, hi = 3200; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, x = m / RPM_MAX; if (0.10 * x + 0.02 * x * x + 0.898 * Math.pow(m / RPM_STATIC, 3) < ind) lo = m; else hi = m; } return lo; }
