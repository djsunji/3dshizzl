// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Triebwerk in Metern, Achse +x nach hinten, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const tC = n => fmt(n) + ' °C';
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// Punkt am Triebwerk: Achse s, Radius r, Uhrzeit h (von hinten gesehen wie im Geometriebaustein)
const P3 = (s, r, h) => { const a = h * Math.PI / 6; return V(s, r * Math.cos(a), -r * Math.sin(a)); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  mode: 'start', view: 'all', labels: true, play: false, k: 2, t: 0,          // start, fly, oil; k: Zeitraffer
  f: 'ok', auto: true, ev: [], skip: false,                                  // Anlassen: Störung, FADEC oder von Hand, Eingriffe
  ff: 'surge', ft: 25000, ias: 290,                                          // Betrieb: Störung, Höhe und Fahrt für das Wiederanlassen
  of: 'ok', oth: 0.6,                                                        // Öl: Störung, Leistung
  mys: null,                                                                 // Rätsel: { f, ans }
};
