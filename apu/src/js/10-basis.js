// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alles steht in einer Welt in Dezimetern: die APU am Ursprung
// (Achse +x nach hinten, y nach oben, Schnittebene z = 0, zum Betrachter hin offen), das Flugzeug zehnfach vergrössert darum herum.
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
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  mode: 'start', view: 'all', labels: true, play: false, k: 2, t: 0,          // start, load, air; k: Zeitraffer
  f: 'ok', ev: [],                                                           // Anlassen: Störung und Eingriffe
  kva: 45, use: 'two', ft: 0, dT: 0,                                         // Belastung: Strom, Luft, Höhe, Abweichung von der Standardtemperatur
  ac: 'gate',                                                                // Lage im Flugzeug
};
