// Grundlagen: Hilfen, Konstanten, Satellitenkatalog und Bahnrechnung.
// Massstab: 1 Einheit = 1000 km. Achsen wie three.js: x zum Nullmeridian am Äquator, y zum Nordpol, z = -(90° Ost).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, RE = 6.371, C_KM = 299792.458;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const hhmm = s => { const m = Math.floor((((s % 86400) + 86400) % 86400) / 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Systeme ---------- */
// a: Bahnradius km, i: Neigung °, T: Umlaufzeit s (GPS: halber Sterntag)
const SYS = {
  gps: { n: 'GPS', who: 'United States (US Space Force)', c: '#2f6fe4', a: 26561.75, i: 55, T: 43082.05, k: 'G',
    rows: [['Satellites', '24 slots, usually about 30 in use'], ['Orbit planes', '6 (A to F), 60° apart'], ['Inclination', '55°'], ['Altitude', 'about 20,200 km'], ['Period', '11 h 58 min'], ['Signals', 'L1 1575.42 · L2 1227.60 · L5 1176.45 MHz']],
    p: 'The first global system, working since 1995. Civil users get the C/A code on L1; newer satellites add L2C and L5.' },
  gal: { n: 'Galileo', who: 'European Union', c: '#e0a106', a: 29600.3, i: 56, T: 50682, k: 'E',
    rows: [['Satellites', '24 plus spares'], ['Orbit planes', '3, 120° apart'], ['Inclination', '56°'], ['Altitude', 'about 23,222 km'], ['Period', '14 h 05 min'], ['Signals', 'E1 1575.42 · E5a 1176.45 · E5b 1207.14 · E6 1278.75 MHz']],
    p: 'Civil system of the European Union. E1 and E5a use the same frequencies as GPS L1 and L5, so one receiver can use both.' },
  glo: { n: 'GLONASS', who: 'Russia', c: '#e0364b', a: 25508, i: 64.8, T: 40544, k: 'R',
    rows: [['Satellites', '24'], ['Orbit planes', '3, 120° apart'], ['Inclination', '64.8°'], ['Altitude', 'about 19,100 km'], ['Period', '11 h 16 min'], ['Signals', 'L1 about 1602 MHz, L2 about 1246 MHz']],
    p: 'The steep orbits give good coverage at high latitudes. The classic signals use a different frequency for each satellite (FDMA).' },
  bds: { n: 'BeiDou', who: 'China', c: '#0e9f9a', a: 27906, i: 55, T: 46404, k: 'C',
    rows: [['Satellites', '24 MEO, plus 3 geostationary and 3 inclined geosynchronous'], ['Orbit planes', '3, 120° apart (MEO)'], ['Inclination', '55° (MEO)'], ['Altitude', 'about 21,528 km (MEO)'], ['Period', '12 h 53 min (MEO)'], ['Signals', 'B1I 1561.098 · B1C 1575.42 · B2a 1176.45 MHz']],
    p: 'Global since 2020. The geostationary satellites stand over Asia and are not in view from Europe.' },
  sbas: { n: 'EGNOS', who: 'European Union (SBAS)', c: '#7c5cf0', k: 'S',
    rows: [['Satellites', 'geostationary, about 36,000 km over the equator'], ['In this model', 'PRN 121 at about 5° W, PRN 136 at about 5° E'], ['Signal', 'L1 1575.42 MHz, like GPS'], ['Ground', 'about 40 reference stations (RIMS), 2 mission control centres']],
    p: 'Satellite-based augmentation system for Europe: corrections and integrity for GPS, safety-of-life service for aviation since 2011.' },
};
const SYS_KEYS = ['gps', 'gal', 'glo', 'bds', 'sbas'];
const PLC = ['#2f6fe4', '#0fa37f', '#f08c1a', '#d6246e', '#7c5cf0', '#0b9bbd']; // GPS-Bahnebenen A bis F

/* ---------- Satelliten ---------- */
// GPS: Grundkonstellation mit 24 Plätzen nach SPS Performance Standard 2020, Tabelle 3.2-1 (Epoche Woche 1930, TOW 0):
// Platz, Rektaszension des aufsteigenden Knotens (°), Argument der Breite (°)
const GPS_SLOTS = [['A1', 288.85, 239.54], ['A2', 288.85, 133.20], ['A3', 288.85, 343.09], ['A4', 288.85, 13.22],
  ['B1', 348.85, 52.37], ['B2', 348.85, 144.75], ['B3', 348.85, 281.39], ['B4', 348.85, 175.79],
  ['C1', 48.85, 83.29], ['C2', 48.85, 343.21], ['C3', 48.85, 311.08], ['C4', 48.85, 212.97],
  ['D1', 108.85, 106.64], ['D2', 108.85, 236.86], ['D3', 108.85, 6.57], ['D4', 108.85, 138.77],
  ['E1', 168.85, 168.46], ['E2', 168.85, 274.01], ['E3', 168.85, 37.48], ['E4', 168.85, 305.10],
  ['F1', 228.85, 210.30], ['F2', 228.85, 316.64], ['F3', 228.85, 76.62], ['F4', 228.85, 106.76]];
const SATS = [];
function addSat(o) { const s = Object.assign({ p: new T.Vector3(), el: -90, az: 0, rho: 0, vis: false, inMask: false, use: false, excl: false }, o); s.idx = SATS.length; SATS.push(s); return s; }
GPS_SLOTS.forEach(([id, om, u]) => { const y = SYS.gps; addSat({ id, sys: 'gps', pl: id.charCodeAt(0) - 65, om: om * DEG, u0: u * DEG, a: y.a / 1000, inc: y.i * DEG, n: 2 * Math.PI / y.T }); });
// Galileo, GLONASS, BeiDou: Walker 24/3/1 (8 je Ebene, 45° auseinander, Nachbarebene 15° versetzt), Lage der Ebenen frei gewählt
function walker(key, om0, u0) {
  const y = SYS[key];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++)
    addSat({ id: y.k + String(k * 8 + j + 1).padStart(2, '0'), sys: key, pl: k, om: (om0 + 120 * k) * DEG, u0: (u0 + 45 * j + 15 * k) * DEG, a: y.a / 1000, inc: y.i * DEG, n: 2 * Math.PI / y.T });
}
walker('gal', 15, 0); walker('glo', 75, 10); walker('bds', 40, 20);
const R_GEO = 42.164;
[['C25', 80], ['C26', 110.5], ['C27', 140]].forEach(([id, lon]) => addSat({ id, sys: 'bds', pl: 3, geo: lon, a: R_GEO }));
[['121', -5], ['136', 5]].forEach(([id, lon]) => addSat({ id, sys: 'sbas', pl: 0, geo: lon, a: R_GEO, prn: id }));
const SAT = Object.fromEntries(SATS.map(s => [s.id, s]));

/* ---------- Zeit, Erde, Sonne ---------- */
// Modellzeit t: Sekunden ab 00:00 UTC des Modelltags (GPS-Epoche 31.12.2016 23:59:42 UTC, gerundet); Sternzeit Greenwich dort 100.8°
const WE = 7.2921159e-5, TH0 = 100.78 * DEG;
const theta = t => TH0 + WE * t;
const SUN_ECI = (() => { const ra = 281.3 * DEG, de = -23.0 * DEG; return new T.Vector3(Math.cos(de) * Math.cos(ra), Math.sin(de), -Math.cos(de) * Math.sin(ra)); })();
function rotY(v, a) { const c = Math.cos(a), s = Math.sin(a), x = v.x, z = v.z; v.x = x * c + z * s; v.z = -x * s + z * c; return v; }
function eciPos(s, t, v) { // Kreisbahn: Ort im raumfesten System (three-Achsen)
  const u = s.u0 + s.n * t, cu = Math.cos(u), su = Math.sin(u), co = Math.cos(s.om), so = Math.sin(s.om), ci = Math.cos(s.inc), si = Math.sin(s.inc);
  return v.set((co * cu - so * su * ci) * s.a, su * si * s.a, -(so * cu + co * su * ci) * s.a);
}
function satPos(s, t, th, v) { // erdfest: das Bild dreht mit der Erde, die Bahnen drehen in 24 h einmal nach Westen
  if (s.geo !== undefined) return v.set(Math.cos(s.geo * DEG) * s.a, 0, -Math.sin(s.geo * DEG) * s.a);
  return rotY(eciPos(s, t, v), -th);
}
function llh(lat, lon, r, v) { const cl = Math.cos(lat * DEG); return (v || new T.Vector3()).set(cl * Math.cos(lon * DEG) * r, Math.sin(lat * DEG) * r, -cl * Math.sin(lon * DEG) * r); }

/* ---------- Empfänger: Flugzeug über Zürich, FL350 ---------- */
const RX = { lat: 47.4647, lon: 8.5492, alt: 0.0107 };
const R0 = llh(RX.lat, RX.lon, RE + RX.alt), UP = R0.clone().normalize();
const EAST = new T.Vector3(-Math.sin(RX.lon * DEG), 0, -Math.cos(RX.lon * DEG));
const NORTH = new T.Vector3().crossVectors(UP, EAST);
const enu = (e, n, u) => new T.Vector3().addScaledVector(EAST, e).addScaledVector(NORTH, n).addScaledVector(UP, u);
const dirAE = (az, el) => enu(Math.sin(az * DEG) * Math.cos(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG));

/* ---------- Zustand ---------- */
const SPEEDS = [[60, '1 min/s'], [600, '10 min/s'], [3600, '1 h/s']];
const S = {
  t: 10 * 3600, play: false, spd: 600, mask: 5, baro: false, fault: null, sel: null, off: new Set(),
  sys: { gps: true, gal: false, glo: false, bds: false, sbas: false },
  caps: false, clock: 0, iono: false, ctrl: false, gbas: false, view: 'all',
};
const onlyGps = () => S.sys.gps && !S.sys.gal && !S.sys.glo && !S.sys.bds;
const colOf = s => s.sys === 'gps' && onlyGps() ? PLC[s.pl] : SYS[s.sys].c;
// Schrift auf einer farbigen Fläche: dunkel, wenn Weiss zu wenig Kontrast hat (Galileo-Gelb, Orange der Bahn C).
const inkOn = hex => { const v = [1, 3, 5].map(i => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] > 0.3 ? '#1a1406' : '#fff'; };
