// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: Wetterkarte 1 Einheit = 10 km, x nach Osten, z nach Süden, Höhen 12-fach. Radarblock 1 Einheit = 1.2 km, Höhen 3-fach.
// Weltraum: 1 Einheit = 637.1 km (Erdradius = 10), massstäblich.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const degC = t => (Math.round(t) < 0 ? '−' : Math.round(t) > 0 ? '+' : '') + Math.abs(Math.round(t)) + ' °C';
const ftK = km => fmt(Math.round(km * 3280.84 / 500) * 500) + ' ft';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Massstab ---------- */
const YK = 1.2, X3 = x => x / 10, Z3 = n => -n / 10;         // Wetterkarte: Einheiten je km Höhe
const TOP = 14, SHEET = 21;                                  // Oberkante des Wolkenkastens (km), Höhe des Bildes (Einheiten)

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'wx', scn: 'front', view: 'all', t: 5, play: false,
  ch: 'ir', ch2: '', split: 0.5, sheet: false, stack: false, clouds: true, fronts: false, places: false, mark: false, px: 0, pn: 0, cut: false, cn: 0, hc: '',
  sat: 'geo', band: 2, lat: 47,                              // Weltraum
  rw: 'cells', el: 0.5, prod: 'ppi', clut: false, ducts: false, vol: true, az: 180, spin: true,   // Bodenradar
};
const S = Object.assign({ labels: true, quiz: null, halt: false }, DEF);
const CH = {
  vis: { n: 'Visible', s: '0.6 µm · sunlight', u: 'reflected sunlight' },
  ir: { n: 'Infrared', s: '10.8 µm · temperature', u: 'temperature of the top' },
  irc: { n: 'IR colour', s: 'coldest tops coloured', u: 'temperature of the top' },
  wv: { n: 'Water vapour', s: '6.2 µm · upper air', u: 'moisture above about 15,000 ft' },
  fog: { n: 'Night fog', s: 'RGB of 3 IR channels', u: 'low water cloud at night' },
  rad: { n: 'Radar', s: 'ground network', u: 'rain, snow and hail' },
};
const hm = h => { h = ((h % 24) + 24) % 24; const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const HERO = V(0, 0, 0);
const EL = [-0.2, 0.5, 1.5, 2.5, 4.5, 8.5, 16, 40];
