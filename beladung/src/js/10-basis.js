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
  typ: { pax: [26, 30, 30, 26], pm: 84, h1: 700, h2: 900, tof: 6500, trip: 4200 },
  full: { pax: [32, 32, 32, 32], pm: 84, h1: 1800, h2: 2000, tof: 9600, trip: 7200 },
  empty: { pax: [0, 0, 0, 0], pm: 84, h1: 0, h2: 0, tof: 6000, trip: 3500 },
  nose: { pax: [32, 30, 20, 10], pm: 84, h1: 1400, h2: 300, tof: 6000, trip: 3500 },
  tail: { pax: [12, 26, 32, 30], pm: 84, h1: 500, h2: 1500, tof: 6000, trip: 3500 },
  heavy: { pax: [32, 32, 32, 32], pm: 84, h1: 2375, h2: 2555, tof: 10000, trip: 7500 },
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
