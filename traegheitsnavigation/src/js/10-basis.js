// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Drei Orte im selben Bild, immer nur einer sichtbar: das aufgeschnittene IRS (Meter), das Vorfeld mit der A321neo
// (Meter, x nach Osten, z nach Süden, y nach oben) und der Globus (Erdradius = 100 Einheiten).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const nm = v => Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0) + ' NM';
const hm = h => { const m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const ms = s => { const t = Math.max(0, Math.round(s)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const latS = l => Math.abs(l).toFixed(1) + '° ' + (l >= 0 ? 'N' : 'S');
const dms = (v, ns) => { const a = Math.abs(v), d = Math.floor(a), m = (a - d) * 60; return (v >= 0 ? ns[0] : ns[1]) + String(d).padStart(ns[0] === 'N' ? 2 : 3, '0') + '°' + m.toFixed(1).padStart(4, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const RE = 100;                                   // Erdradius im Bild

/* ---------- Zustand ---------- */
// Flughäfen für die Ausrichtung (gleiches Vorfeld, andere Breite)
const PLACES = {
  sin: { n: 'Singapore', lat: 1.36, lon: 103.99 },
  zrh: { n: 'Zürich', lat: 47.46, lon: 8.55 },
  tos: { n: 'Tromsø', lat: 69.68, lon: 18.92 },
  pol: { n: 'Ice camp 85° N', lat: 85, lon: 10 },
};
const S = {
  place: 'unit', view: 'all', play: true, labels: true,
  // Gerät: Bewegung ('still', 'yaw', 'roll', 'pitch', 'push'), Drehrate (°/s), Rüttelantrieb, Deckel, Kardanplattform, Achsen
  mot: 'still', rate: 20, dither: true, cover: false, gimbal: false, axes: false, vplat: false,
  // Vorfeld: Flughafen, Wahlschalter der drei IR (off/nav/att), Zeit seit dem Einschalten (s), Position eingegeben (Breite)
  apt: 'zrh', ir: ['off', 'off', 'off'], at: 0, pos: null, moved: 0, er: true, erAlways: false, mini: true, arate: 30,
  // Flug: Flugzeit (h), Fehlerart ('all', 'bias' nur Schuler, 'drift' nur Kreisel), gezeigte IRS, GNSS, Ausfall, Überhöhung
  ft: 0, err: 'all', show: [true, true, true], mix: true, gnss: false, irsAlso: false, outage: false, exag: 40, vert: false, frate: 600,
  quiz: null,
};
const apt = () => PLACES[S.apt];
