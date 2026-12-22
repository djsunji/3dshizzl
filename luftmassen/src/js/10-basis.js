// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte (Szene scene): 1 Einheit = 42 km, x nach Osten, z nach Süden, Höhen 84-fach. Seeland (Szene eye): 1 Einheit = 1 m,
// x nach Westen, z nach Norden, ohne Überhöhung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const degC = t => (Math.round(t) < 0 ? '−' : Math.round(t) > 0 ? '+' : '') + Math.abs(Math.round(t)) + ' °C';
const ftK = km => { const f = km * 3280.84; return fmt(f < 1000 ? Math.round(f / 100) * 100 : Math.round(f / 500) * 500) + ' ft'; };
const kmS = v => v >= 50 ? 'over 50 km' : v >= 10 ? Math.round(v) + ' km' : v >= 5 ? v.toFixed(0) + ' km' : v >= 1 ? v.toFixed(1) + ' km' : fmt(Math.round(v * 20) * 50) + ' m';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- Karte ---------- */
const KM = 42, YK = 2, X3 = x => x / KM, Z3 = n => -(n - AM.N0) / KM, TOP = 12;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'map', view: 'all', play: false, mark: false, hc: '',
  mass: 'mP', mon: 'jan', u: 0.6, clouds: true, regions: false,                            // Karte
  cause: 'polar', cmp: '', split: 0.5, rh: 55, zi: 3000, rate: 5, alt: 3000, sun: 'side', sec: '', visSet: 0,   // Sicht
};
const S = Object.assign({ labels: true, quiz: null, halt: false }, DEF);
/* Ursachen der Trübung. dry: trockene Trübung (1/km), g: Quellen mit der Feuchte, rh, zi: Obergrenze (m über Platz), col: Farbe des Streulichts, fwd: Blendung gegen die Sonne */
const CAUSE = {
  polar: { n: 'Polar air', s: 'after a cold front', dry: 0.024, g: 0.7, rh: 55, zi: 2600, col: [0.71, 0.81, 0.92], fwd: 0.25 },
  tropical: { n: 'Tropical air', s: 'warm and stable', dry: 0.12, g: 0.65, rh: 85, zi: 900, col: [0.78, 0.81, 0.84], fwd: 0.6 },
  haze: { n: 'Haze', s: 'HZ, dry particles', dry: 0.62, g: 0.5, rh: 60, zi: 1070, col: [0.84, 0.83, 0.80], fwd: 0.9 },
  mist: { n: 'Mist', s: 'BR, tiny droplets', dry: 0.21, g: 0.65, rh: 96, zi: 300, col: [0.80, 0.83, 0.86], fwd: 0.7 },
  dust: { n: 'Dust', s: 'DU, Sahara', dry: 0.75, g: 0.18, rh: 35, zi: 3000, col: [0.85, 0.71, 0.52], fwd: 0.7 },
  smoke: { n: 'Smoke', s: 'FU, under an inversion', dry: 0.9, g: 0.25, rh: 50, zi: 450, col: [0.66, 0.62, 0.59], fwd: 0.8 },
  rain: { n: 'Rain', s: 'RA', dry: 0.03, g: 0.65, rh: 88, zi: 2500, col: [0.60, 0.65, 0.71], fwd: 0, R: [1, 50, 10], grey: 1 },
  drizzle: { n: 'Drizzle', s: 'DZ, low stratus', dry: 0.07, g: 0.65, rh: 94, zi: 260, col: [0.68, 0.72, 0.76], fwd: 0, R: [0.2, 1.5, 0.7], grey: 1 },
  snow: { n: 'Snow', s: 'SN', dry: 0.03, g: 0.65, rh: 90, zi: 2500, col: [0.80, 0.83, 0.87], fwd: 0, R: [0.3, 4, 1], grey: 1 },
};
// Trübung (1/km) einer Ursache mit den Reglern oder mit ihren Vorgaben
function extOf(k, own) { if (own && S.visSet) return 3 / S.visSet; const c = CAUSE[k], rh = own ? S.rh : c.rh, R = c.R ? (own ? S.rate : c.R[2]) : 0; return AM.extHaze(c.dry * (own && k === 'smoke' ? c.zi / S.zi : 1), rh / 100, c.g) + (k === 'rain' ? AM.rainB(R) : k === 'drizzle' ? AM.drizB(R) : k === 'snow' ? AM.snowB(R) : 0); }
function setCause(k) { const c = CAUSE[k]; S.cause = k; S.visSet = 0; S.rh = c.rh; S.zi = c.zi; S.rate = c.R ? c.R[2] : 5; }
// Beobachter: Sicht (m) in den acht Richtungen N, NE, E …
const SECT = {
  lake: { n: 'Mist on the lake', v: [900, 1200, 3500, 9000, 12000, 12000, 8000, 3000] },
  half: { n: 'Fog bank west', v: [8000, 9000, 9000, 9000, 7000, 1400, 600, 1200] },
  low: { n: 'Shower south', v: [15000, 15000, 14000, 6000, 1800, 5000, 14000, 15000] },
  even: { n: 'Same all round', v: [4000, 4100, 4000, 4200, 4000, 4100, 4000, 4300] },
};
