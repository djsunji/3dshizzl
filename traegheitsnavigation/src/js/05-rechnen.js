// Rechnungen (auch mit node prüfbar, siehe ../pruefen.js): Erddrehung, Ausrichtung, Sagnac-Effekt im Ringlaserkreisel,
// Schuler-Schwingung und Drift der drei IRS über einen langen Flug, Mischung mit GNSS, Grosskreis Zürich – New York.
// Lehrwerte (gerundet, nicht für die Navigation): Erddrehung 15,04°/h, Schuler-Periode 84,4 min, Drift um 1 NM/h.
const IRS_R = { NM: 1.852, R_NM: 3440.07, R_M: 6371000, G: 9.80665, OMEGA: 15.041 };
const D2R = Math.PI / 180;
const rnd2 = v => Math.round(v * 100) / 100;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const x = w360(a); return x > 180 ? x - 360 : x; };
const r3 = a => String(Math.round(w360(Math.round(a))) % 360 || 360).padStart(3, '0');

/* ---------- Erddrehung am Ort ---------- */
// Die Erde dreht in einem Sterntag (23 h 56 min) einmal: 15,04° je Stunde. Am Ort zerfällt dieser Drehvektor in einen
// waagrechten Teil nach Norden (cos Breite) und einen senkrechten Teil (sin Breite). Das IRS misst beide.
function earthRate(lat) {
  const p = lat * D2R;
  return { tot: IRS_R.OMEGA, n: IRS_R.OMEGA * Math.cos(p), up: IRS_R.OMEGA * Math.sin(p) };
}
// Aus den beiden Teilen folgt die Breite: tan Breite = senkrecht / waagrecht. Die Länge lässt sich so nicht finden.
const latFromRate = (n, up) => Math.atan2(up, n) / D2R;
// Transportrate: über die gekrümmte Erde fliegen dreht die Senkrechte mit GS / R (rad/h)
const transportRate = gs => gs / IRS_R.R_NM / D2R;

/* ---------- Ausrichtung am Gate ---------- */
// Lehrwerte nach Boeing (5 bis 17 Minuten je nach Breite) und Airbus (rund 10 Minuten in mittleren Breiten):
// je weiter vom Äquator, desto kleiner der waagrechte Teil der Erddrehung und desto länger das Kreiselkompassieren.
// Über 78,25° Breite ist der waagrechte Teil zu klein: keine normale Ausrichtung.
const ALIGN_MAX_LAT = 78.25;
function alignMin(lat) {
  const a = Math.abs(lat); if (a > ALIGN_MAX_LAT) return null;
  return 5 + 12 * Math.pow(a / ALIGN_MAX_LAT, 1.8);
}
// Phasen in Anteilen der Ausrichtzeit: Selbsttest, Horizontieren (Schwerkraft), Kreiselkompassieren (Erddrehung)
const ALIGN_PH = [{ k: 'test', a: 0, b: 0.06, n: 'Self-test' }, { k: 'level', a: 0.06, b: 0.3, n: 'Levelling' }, { k: 'gyro', a: 0.3, b: 1, n: 'Gyrocompassing' }];
// Zustand der Ausrichtung nach t Sekunden: Neigung und Nordfehler des gerechneten Bezugssystems, gerechnete Breite
function alignState(t, lat, tilt0, az0) {
  const T = alignMin(lat);
  if (T === null) { const u = Math.min(1, t / 60); return { f: 0, ph: 'level', tilt: tilt0 * (1 - u), az: az0, lat: null, T: null, done: false, fail: t > 120 }; }
  const f = Math.max(0, t / (T * 60));
  const ph = (ALIGN_PH.find(p => f < p.b) || ALIGN_PH[2]).k;
  const lv = clamp01((f - 0.06) / 0.24), gy = clamp01((f - 0.3) / 0.7);
  const tilt = tilt0 * (f < 0.06 ? 1 : Math.exp(-5 * lv) * (1 - lv));
  // Kreiselkompassieren: grob schnell, fein langsam; am Ende 0
  const az = az0 * (f < 0.3 ? 1 : (1 - gy) * Math.exp(-4 * gy));
  // gerechnete Breite: erst nach dem Horizontieren sinnvoll, nähert sich der wahren
  const latC = f < 0.3 ? null : lat + (35 - lat * 0.3) * (1 - gy) * Math.exp(-3 * gy) * 0.6;
  return { f, ph, tilt, az, lat: latC, T, done: f >= 1, fail: false };
}
// Eingegebene Position gegen die gerechnete Breite prüfen (Lehrwert: mehr als 1° daneben = ALIGN blinkt)
const posCheck = (entered, lat) => Math.abs(entered - lat) <= 1;

/* ---------- Ringlaserkreisel ---------- */
// Dreieck mit Seite a (m), Helium-Neon-Laser 632,8 nm. Dreht der Kreisel, ist der Weg mit der Drehung länger als gegen sie:
// die beiden Strahlen bekommen verschiedene Frequenzen, die Streifen auf dem Detektor wandern. Zählrate = K · Drehrate.
const RLG = { side: 0.1, lambda: 632.8e-9, lock: 0.05 }; // Mitnahme (lock-in) unter 0,05°/s = 180°/h (Lehrwert)
const rlgK = () => RLG.side / (Math.sqrt(3) * RLG.lambda);           // Zählimpulse je Radiant
const rlgArcsec = () => 206264.8 / rlgK();                          // Bogensekunden je Impuls
const rlgHz = degs => rlgK() * degs * D2R;                          // Impulse je Sekunde bei degs °/s
// gemessene Drehrate: unter der Mitnahmeschwelle ohne Rüttelantrieb 0
const rlgOut = (degs, dither) => (!dither && Math.abs(degs) < RLG.lock) ? 0 : degs;

/* ---------- Beschleunigungsmesser ---------- */
// misst die spezifische Kraft (Beschleunigung minus Schwerkraft). Eine Neigung von δ lässt g·sin δ als falsche Beschleunigung erscheinen.
const tiltAccel = deg => IRS_R.G * Math.sin(deg * D2R);
// zweimal aufsummiert: Weg aus konstanter Beschleunigung a (m/s²) in t s
const dist2 = (a, t) => 0.5 * a * t * t;

/* ---------- Schuler und Drift ---------- */
// Schuler-Periode: 2π √(R/g) = 84,4 min, das Pendel mit der Länge des Erdradius
const schulerMin = () => 2 * Math.PI * Math.sqrt(IRS_R.R_M / IRS_R.G) / 60;
const WS = 2 * Math.PI * 60 / schulerMin();                         // Kreisfrequenz in 1/h
// Ein Kanal (Nord oder Ost): Kreiseldrift eps (°/h) gibt einen wachsenden Fehler R·eps·(t − sin ωt / ω),
// ein Fehler b (µg) des Beschleunigungsmessers (oder eine Neigung) nur die Schuler-Schwingung b·R·(1 − cos ωt).
function chanErr(t, eps, bug) {
  const e = eps * D2R * IRS_R.R_NM, b = bug * 1e-6 * IRS_R.R_NM;
  return { x: e * (t - Math.sin(WS * t) / WS) + b * (1 - Math.cos(WS * t)), v: e * (1 - Math.cos(WS * t)) + b * WS * Math.sin(WS * t) };
}
// Drei IRS mit eigenen Fehlern (Lehrwerte: gute Geräte, rund 0,5 bis 1 NM/h). k = Faktor für «schlechtes» IRS
const IRS3 = [
  { n: 'IRS 1', eN: 0.012, eE: -0.008, bN: 60, bE: -40 },
  { n: 'IRS 2', eN: -0.006, eE: 0.014, bN: -50, bE: 70 },
  { n: 'IRS 3', eN: 0.004, eE: 0.01, bN: 80, bE: 30 },
];
// k: Zahl (beide Fehler mal k) oder { g, b } (Kreiseldrift mal g, Beschleunigungsfehler mal b)
function irsErr(i, t, k) {
  const s = IRS3[i], g = k == null ? 1 : typeof k === 'number' ? k : k.g, b = k == null ? 1 : typeof k === 'number' ? k : k.b;
  const N = chanErr(t, s.eN * g, s.bN * b), E = chanErr(t, s.eE * g, s.bE * b);
  return { n: N.x, e: E.x, vn: N.v, ve: E.v, r: Math.hypot(N.x, E.x), v: Math.hypot(N.v, E.v) };
}
// MIX IRS: Mittel der drei (die Fehler heben sich teils auf)
function mixErr(t, k) {
  const a = [0, 1, 2].map(i => irsErr(i, t, k)), n = (a[0].n + a[1].n + a[2].n) / 3, e = (a[0].e + a[1].e + a[2].e) / 3;
  return { n, e, r: Math.hypot(n, e) };
}
// Hybrid GNSS + IRS: mit GNSS bleibt der Fehler bei einigen Metern; fällt GNSS aus (t0 … t1), überbrückt das IRS mit der
// gelernten Drift: nur rund ein Zehntel des freien Fehlerzuwachses. Danach zieht GNSS die Position wieder heran.
const GNSS_NM = 0.01;
function hybErr(t, k, out) {
  const m = mixErr(t, k);
  if (!out || t < out[0]) return { n: GNSS_NM * Math.sin(t * 7), e: GNSS_NM * Math.cos(t * 5), r: GNSS_NM };
  const t1 = Math.min(t, out[1]), a = mixErr(out[0], k), b = mixErr(t1, k);
  let n = (b.n - a.n) * 0.1, e = (b.e - a.e) * 0.1;
  if (t > out[1]) { const f = Math.exp(-(t - out[1]) * 6); n *= f; e *= f; }
  n += GNSS_NM * Math.sin(t * 7); e += GNSS_NM * Math.cos(t * 5);
  return { n, e, r: Math.hypot(n, e), m };
}
// Driftrate bei der Ankunft: Positionsfehler / Flugzeit
const driftRate = (errNm, hours) => hours > 0 ? errNm / hours : 0;
function clamp01(v) { return Math.max(0, Math.min(1, v)); }

/* ---------- Grosskreis Zürich – New York JFK ---------- */
const ZRH = { lat: 47.4647, lon: 8.5492, n: 'Zürich' }, JFK = { lat: 40.6413, lon: -73.7781, n: 'New York JFK' };
function toVec(lat, lon) { const p = lat * D2R, l = lon * D2R; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; }
function fromVec(v) { const r = Math.hypot(v[0], v[1], v[2]); return { lat: Math.asin(v[1] / r) / D2R, lon: Math.atan2(-v[2], v[0]) / D2R }; }
function gcDist(a, b) { const A = toVec(a.lat, a.lon), B = toVec(b.lat, b.lon); return Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))) * IRS_R.R_NM; }
function gcPoint(a, b, u) {
  const A = toVec(a.lat, a.lon), B = toVec(b.lat, b.lon), d = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), s = Math.sin(d);
  const ka = Math.sin((1 - u) * d) / s, kb = Math.sin(u * d) / s;
  return fromVec([A[0] * ka + B[0] * kb, A[1] * ka + B[1] * kb, A[2] * ka + B[2] * kb]);
}
function gcTrack(a, b) {
  const p1 = a.lat * D2R, p2 = b.lat * D2R, dl = (b.lon - a.lon) * D2R;
  return w360(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / D2R);
}
// Punkt verschoben um n (NM nach Norden) und e (NM nach Osten)
function offsetLL(p, n, e) { return { lat: p.lat + n / 60, lon: p.lon + e / (60 * Math.cos(p.lat * D2R)) }; }
const ROUTE = { A: ZRH, B: JFK, gs: 460 };
ROUTE.dist = gcDist(ZRH, JFK); ROUTE.hours = ROUTE.dist / ROUTE.gs;
const flightPos = t => gcPoint(ZRH, JFK, Math.max(0, Math.min(1, t / ROUTE.hours)));
const flightTrk = t => { const u = Math.max(0, Math.min(0.999, t / ROUTE.hours)); return gcTrack(gcPoint(ZRH, JFK, u), JFK); };
// GNSS-Ausfall in der Übung (Lehrwert): über dem Atlantik zwei Stunden
const OUTAGE = [3.0, 5.0];

/* ---------- Übung: Zufallszahlen und Aufgaben ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shuffle(r, a, c) { const idx = a.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return { a: idx.map(i => a[i]), c: idx.indexOf(c) }; }
const QPOOL = [
  { q: 'Which sensors does a strapdown IRS contain?', a: ['Three laser gyros and three accelerometers', 'Two gyros and a magnetic sensor', 'Three accelerometers only', 'A GNSS receiver and one gyro'], why: 'One gyro and one accelerometer for each of the three axes, fixed to the case.' },
  { q: 'What does a ring laser gyro measure?', a: ['Rotation rate about its axis', 'Linear acceleration', 'Magnetic heading', 'Air pressure'], why: 'Counter-rotating laser beams: rotation changes their path lengths (Sagnac effect), and the beat frequency gives the rate.' },
  { q: 'Why is a ring laser gyro dithered?', a: ['To avoid lock-in at low rotation rates', 'To keep the laser warm', 'To find north faster', 'To reduce the Schuler period'], why: 'At low rates the two beams lock together and show no rotation. A small fast shake keeps the gyro out of the lock-in band.' },
  { q: 'During alignment, how does the IRS find true north?', a: ['It senses the horizontal part of the Earth\'s rotation', 'From the magnetic field', 'From the position the pilot enters', 'From GNSS'], why: 'Gyrocompassing: the horizontal component of earth rate (15° cos lat per hour) points true north.' },
  { q: 'Which value can the IRS NOT find by itself at the gate?', a: ['Longitude', 'Latitude', 'True north', 'The local vertical'], why: 'Earth rate gives latitude and north, gravity gives the vertical; longitude must be entered.' },
  { q: 'Why does alignment take longer at high latitudes?', a: ['The horizontal part of earth rate is smaller', 'Gravity is weaker', 'The magnetic field is steeper', 'It is colder'], why: 'The horizontal component shrinks with cos latitude, so north is harder to find. Beyond about 78° normal alignment is not possible.' },
  { q: 'What happens if the aircraft moves during alignment?', a: ['The alignment must start again', 'Nothing, the IRS corrects it', 'The IRS switches to GNSS', 'Only the heading is lost'], why: 'Movement upsets levelling and gyrocompassing. The IRS shows a fault and must be realigned.' },
  { q: 'What is the Schuler period?', a: ['84.4 minutes', '24 hours', '60 minutes', '15 minutes'], why: 'A pendulum as long as the Earth\'s radius: 2π √(R/g) = 84.4 min.' },
  { q: 'An accelerometer bias in a Schuler-tuned IRS gives which position error?', a: ['A bounded oscillation with the Schuler period', 'An error that grows with time squared', 'No error at all', 'An error that grows linearly'], why: 'Schuler tuning turns tilt and accelerometer errors into an 84-minute oscillation that does not grow.' },
  { q: 'Which error makes the IRS position error grow with time?', a: ['Gyro drift', 'Accelerometer bias', 'An entered position 0.1 NM off', 'A wrong flight level'], why: 'A constant gyro drift slowly turns the computed vertical and north: the error grows with flight time (unbounded).' },
  { q: 'The IRS is switched to ATT. What does it still give?', a: ['Attitude, and heading after a manual entry', 'Position and ground speed', 'Wind and drift', 'Nothing'], why: 'ATT mode is a back-up: attitude only, heading must be entered and updated by hand; no navigation.' },
  { q: 'In a hybrid GNSS/IRS system, what does the IRS add?', a: ['Smooth data and coasting through GNSS outages', 'Better accuracy than GNSS over long time', 'Magnetic variation', 'Altitude above sea level'], why: 'GNSS bounds the long-term error; the IRS gives attitude, smooth velocity and bridges short outages.' },
  { q: 'Which statement about the IRS heading is correct?', a: ['It is true heading; magnetic uses a stored variation table', 'It is magnetic heading', 'It needs a flux valve', 'It must be updated every 15 minutes'], why: 'Gyrocompassing finds true north. Magnetic heading is true heading minus the stored variation.' },
  { q: 'A strapdown IRS differs from a gimballed platform because…', a: ['the sensors are fixed to the case and the platform is computed', 'it has no gyros', 'it needs no alignment', 'it uses a magnetic compass'], why: 'Strapdown: sensors fixed to the airframe, the computer keeps a mathematical (virtual) platform level and north-pointing.' },
];
// Zahlenaufgaben
function makeQuestion(r, type) {
  const T = ['rate', 'lat', 'drift', 'schuler', 'tilt', 'concept'], ty = type || T[Math.floor(r() * T.length)];
  let q, a, c = 0, why, sc = {};
  if (ty === 'rate') {
    const lat = [0, 30, 45, 47, 52, 60, 70][Math.floor(r() * 7)], er = earthRate(lat), hz = r() < 0.5;
    const v = hz ? er.n : er.up;
    q = `At ${lat}° N, about how large is the ${hz ? 'horizontal (north)' : 'vertical'} component of the Earth's rotation that the IRS senses?`;
    const ans = Math.round(v * 10) / 10, other = Math.round((hz ? er.up : er.n) * 10) / 10;
    const opts = [ans, other === ans ? ans + 3 : other, 15, Math.round(15 * lat / 90 * 10) / 10];
    const uniq = [...new Set(opts.map(x => x.toFixed(1)))]; while (uniq.length < 4) uniq.push((ans + uniq.length * 2.3).toFixed(1));
    a = uniq.map(x => x + '°/h'); c = 0;
    why = `Earth rate is 15.04°/h. Horizontal = 15 × cos ${lat}° = ${er.n.toFixed(1)}°/h, vertical = 15 × sin ${lat}° = ${er.up.toFixed(1)}°/h.`;
    sc = { lat };
  } else if (ty === 'lat') {
    const lat = [10, 25, 40, 47, 55, 65][Math.floor(r() * 6)], er = earthRate(lat);
    q = `During alignment the IRS senses ${er.n.toFixed(1)}°/h horizontal and ${er.up.toFixed(1)}°/h vertical earth rate. What latitude does it compute?`;
    a = [lat + '°', (90 - lat) + '°', Math.round(lat / 2) + '°', '0°']; c = 0;
    why = `tan latitude = vertical / horizontal = ${er.up.toFixed(1)} / ${er.n.toFixed(1)}: latitude ${lat}°. The hemisphere follows from the sign of the vertical part.`;
    sc = { lat };
  } else if (ty === 'drift') {
    const h = [5, 6, 7, 8, 9, 10][Math.floor(r() * 6)], rate = [0.6, 0.8, 1, 1.2, 1.5, 2][Math.floor(r() * 6)], e = Math.round(h * rate * 10) / 10;
    q = `After a ${h} h flight on IRS only, the position at the gate is ${e} NM off. What is the drift rate?`;
    a = [rate.toFixed(1) + ' NM/h', (e * h).toFixed(0) + ' NM/h', (rate * 2).toFixed(1) + ' NM/h', (e / 60).toFixed(2) + ' NM/h']; c = 0;
    why = `Drift rate = position error / flight time = ${e} / ${h} = ${rate.toFixed(1)} NM/h.`;
  } else if (ty === 'schuler') {
    const t = [42, 84, 126, 168][Math.floor(r() * 4)];
    q = `An IRS has only an accelerometer bias. After about ${t} minutes the Schuler part of the position error is…`;
    const peak = (t / 84.4) % 1 > 0.25 && (t / 84.4) % 1 < 0.75;
    a = ['at its largest', 'back near zero', 'growing without limit', 'exactly constant']; c = peak ? 0 : 1;
    why = `The error swings with the Schuler period of 84.4 min: zero at 0, 84, 169 min and largest half way (42, 127 min). It does not grow.`;
  } else if (ty === 'tilt') {
    const d = [0.01, 0.05, 0.1][Math.floor(r() * 3)], acc = tiltAccel(d), t = 600, x = dist2(acc, t);
    q = `The computed platform is tilted by ${d}°. Without Schuler tuning, how far off would the position be after 10 minutes?`;
    a = [Math.round(x) + ' m', Math.round(x / 10) + ' m', Math.round(x * 10) + ' m', '0 m']; c = 0;
    why = `Tilt makes g × sin ${d}° = ${acc.toFixed(4)} m/s² look like acceleration. ½ a t² over 600 s = ${Math.round(x)} m. Schuler tuning stops this from growing.`;
  } else {
    const k = Math.floor(r() * QPOOL.length), p = QPOOL[k];
    q = p.q; a = p.a.slice(); c = 0; why = p.why;
  }
  const s = shuffle(r, a, c);
  return { type: ty, q, a: s.a, c: s.c, why, sc };
}

if (typeof module !== 'undefined') module.exports = { IRS_R, earthRate, latFromRate, transportRate, alignMin, alignState, ALIGN_MAX_LAT, posCheck, RLG, rlgK, rlgArcsec, rlgHz, rlgOut, tiltAccel, dist2, schulerMin, chanErr, irsErr, mixErr, hybErr, driftRate, gcDist, gcPoint, gcTrack, offsetLL, ROUTE, flightPos, flightTrk, OUTAGE, IRS3, makeQuestion, rng, QPOOL, w360, w180, r3, toVec, fromVec };
