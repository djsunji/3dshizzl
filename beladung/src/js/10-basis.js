// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const kg = n => fmt(n) + ' kg';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const sg1 = n => (n > 0.05 ? '+' : '') + f1(n);
const hmm = m => { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// Beladung L wie in R.solve: Fluggäste je Zone, Masse je Fluggast, Frachträume (kg), Treibstoff beim Start, Reisetreibstoff
const PRESETS = {
  typ: { pax: [36, 68, 36, 26], pm: 84, h1: 1500, h2: 1900, tof: 9500, trip: 6200 },
  full: { pax: [46, 78, 42, 32], pm: 84, h1: 3000, h2: 3400, tof: 14000, trip: 10500 },
  empty: { pax: [0, 0, 0, 0], pm: 84, h1: 0, h2: 0, tof: 9000, trip: 5000 },
  nose: { pax: [46, 70, 28, 14], pm: 84, h1: 2800, h2: 600, tof: 9000, trip: 5000 },
  tail: { pax: [18, 54, 42, 32], pm: 84, h1: 500, h2: 2800, tof: 9000, trip: 5000 },
  heavy: { pax: [46, 78, 42, 32], pm: 84, h1: 4000, h2: 4700, tof: 15000, trip: 11000 },
};
const S = {
  L: JSON.parse(JSON.stringify(PRESETS.typ)), pre: 'typ',
  t: 0, play: false,           // Flugzeit in Minuten (0 = am Stand)
  tab: 'lessons', view: 'all',
  labels: true, saw: false, rulers: true, skin: 'cut',
  weigh: false,                // leeres Flugzeug auf drei Waagen
  focus: null,                 // hervorgehobener Teil: 'dom','zfm','tom','lm','pax','holds','fuel'
  sheet: null,                 // Trimmblatt, wie es gedruckt wurde (für Last-minute changes)
  mv: null,                    // letzte Umladung (für die Rechnung im Reiter CG)
};
// Flugzeit aus dem Reisetreibstoff: rund 2'300 kg je Stunde
const BURN = 2300 / 60;
const flightT = () => Math.max(20, S.L.trip / BURN);
const burnAt = t => clamp(t / flightT(), 0, 1) * S.L.trip;
