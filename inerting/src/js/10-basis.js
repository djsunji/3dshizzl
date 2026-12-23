// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alle Teile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10 || 0).toFixed(1).replace('-', '−');
const pc = n => Math.round(n) + ' %', p1 = n => f1(n) + ' %';
const psi = n => fmt(n) + ' psi', degC = n => fmt(n) + ' °C', ft = n => n < 50 ? 'ground' : fmt(Math.round(n / 100) * 100) + ' ft';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Grundwerte einer Lektion: DEF in 60-lektionen.js) ---------- */
const S = {
  mode: 'box', play: true, view: 'all', labels: true,
  tf: 50, hf: 0, ox: 20.9,                                   // Kammer: Treibstofftemperatur, Höhe, Sauerstoff
  sho: false, prot: false, wox: 20.9,                        // Messleitung: Kurzschluss, Schutz, Sauerstoff im Tank
  sys: 'norm', heat: true, tm: 0, run: true,                 // Mitteltank: Anlage, Klimagerät darunter, Minute des Fluges, Flug läuft
  fm: 'low', pr: 40, tp: 70, cool: true, src: 'eng',         // Luftzerleger: Durchfluss, Druck, Temperatur; Kühlung, Zapfluft
  ph: 'cruise', sp: 'all',                                   // A321neo: Flugphase, gezeigtes Netz
  ts: 0, tgo: false, tin: false,                             // Boeing 747: Sekunde, läuft, mit Stickstoff
};
