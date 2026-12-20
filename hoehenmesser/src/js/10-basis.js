// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km waagrecht; Höhen dreifach gezeichnet (EX = 3), y nach oben, y = 0 ist Meereshöhe.
// Die Strecke läuft entlang +x von Zürich (x = 0) über die Alpen nach Süden (Turin bei x = 270); z quer dazu.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => (n < -0.5 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('en-US');
const ftS = n => fmt(Math.abs(n) < 2000 ? n : Math.round(n / 10) * 10) + ' ft';
const flS = fl => 'FL' + String(Math.round(fl)).padStart(3, '0');
const hpaS = q => (Math.abs(q - P0) < 0.01 ? '1013.25' : String(Math.round(q))) + ' hPa';
const nmS = km => (km / 1.852).toFixed(0) + ' NM';
const devS = d => 'ISA ' + (d < 0 ? '−' : '+') + Math.abs(d) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Massstab ---------- */
const EX = 3;                                   // Höhen dreifach
// «Transition» zeichnet die Höhen nochmals doppelt (VS = 2), «Errors» 2,5-mal höher, damit wenige hundert Fuss sichtbar werden.
// Das Gelände wird einmal mit VS = 1 gebaut und dann als Gruppe gestreckt (TERR.scale.y).
let VS = 1;
const Y = ft => ft * 0.0003048 * EX * VS;       // ft → Bild
const ZRH = { x: 0, z: 0, elev: 1416 };         // Flughafen Zürich, Bezugshöhe 1,416 ft

/* ---------- Zustand ---------- */
const S = {
  mode: 'dat', play: true, t: 0, view: 'side', labels: true,
  // Einstellungen: wahre Höhe des Flugzeugs (ft), QNH Zürich (hPa), gewählte Einstellung am Höhenmesser
  alt: 5000, qnh: 1013, set: 'qnh',
  // Übergang: Steigflug oder Sinkflug bei Zürich, QNH Zürich
  dir: 'climb', tq: 1013,
  // Fehler: Flugfläche/Höhe, Einstellung, QNH im Norden und im Süden, Abweichung von der ISA
  lvl: 15000, eset: 'std', qN: 1030, qS: 990, dev: -20, sit: 'cold',
};
const SETS = { qfe: { n: 'QFE', s: 'Height above the aerodrome', c: '#16a34a' }, qnh: { n: 'QNH', s: 'Altitude above sea level', c: '#1d6fe0' }, std: { n: 'Standard', s: '1013.25 hPa · flight level', c: '#7c3aed' } };
const ESETS = { std: { n: 'Standard', s: 'Flight level, 1013.25' }, qzh: { n: 'QNH Zürich', s: 'Not updated en route' }, loc: { n: 'Local QNH', s: 'Updated en route' } };
const SITS = {
  isa: { n: 'Standard day', s: 'QNH 1013 · ISA', qN: 1013, qS: 1013, dev: 0 },
  low: { n: 'High to low', s: '1030 → 990 hPa · ISA', qN: 1030, qS: 990, dev: 0 },
  icy: { n: 'Cold air', s: 'QNH 1013 · ISA −20', qN: 1013, qS: 1013, dev: -20 },
  cold: { n: 'Low and cold', s: '1030 → 990 · ISA −20', qN: 1030, qS: 990, dev: -20 },
  warm: { n: 'Warm, high', s: '1000 → 1030 · ISA +15', qN: 1000, qS: 1030, dev: 15 },
};
