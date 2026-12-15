// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild 1 Einheit = 1 m, y nach oben,
// x nach Osten, z nach Süden (rechts vom Ostkurs). Die Höhe im Bild ist auf FL350 bezogen: y = (Höhe − 35 000 ft) · 0,3048.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, NM = 1852;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = n => fmt(Math.round(n / 10) * 10) + ' ft';
const sgn = n => (n > 0.5 ? '+' : n < -0.5 ? '−' : '±') + fmt(Math.abs(Math.round(n)));
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const flTxt = fl => 'FL' + String(Math.round(fl)).padStart(3, '0');
const trkTxt = t => String(((Math.round(t) % 360) + 360) % 360).padStart(3, '0') + '°';
const Y = h => (h - 35000) * FT;                 // Höhe in ft → y im Bild
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'levels', play: true, t: 0,
  sep: 'rvsm', trk: 90, fl: 350, app: true,      // Flächen: mit oder ohne RVSM, eigener Kurs und Fläche, zugelassen?
  ase: -40, ase2: 30, ap: true, turb: false,     // Höhenmessung: Fehler eigener Höhenmesser und der 777 (ft), Autopilot, Turbulenz
  cont: 'equip', slop: false, slow: false,       // Notfälle: Fall, Offset gegen Wirbelschleppen, 1500 ft/min
  labels: true, plates: true, view: 'side',
};
// Farben: Ost (000–179°) blau, West (180–359°) orange, eigenes Flugzeug rosa
const COL = { E: '#1d6fe0', W: '#e8590c', own: '#d6246e', bad: '#e0364b', ok: '#16a34a', amber: '#f2a516', grey: '#7f8ea3', wake: '#8a3fa8' };
