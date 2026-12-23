// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pct = n => Math.round(n) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0), YY = V(0, 1, 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'box', play: true, view: 'all', labels: true, slow: 1,
  on: [true, true], coll: 0.6,                                     // Triebwerke, Pitch
  power: true, lift: false, oil: false, oilF: '',                  // Bilder im Hauptgetriebe: Kraftfluss, Auftrieb, Öl; Ölfehler
  hold: 'ring',                                                    // Planetensatz: was steht
  ceng: 30, belt: true,                                            // Drehzahl vor der Fliehkraftkupplung; Riemen gespannt
  sc: 0.3, sf: 0, sr: 0,                                           // Taumelscheibe: Pitch, Cyclic nach vorn und rechts
  mis: 1.5, heli: 'uh60', chip: 'clean', brk: false,
};
