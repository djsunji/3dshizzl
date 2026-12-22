// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Labor: x nach rechts, y nach oben, z zum Betrachter.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'adc', play: true, view: 'all', labels: true, t: 0,
  sig: 'slow', fs: 4, bits: 4,                                               // Wandler
  num: 173, count: false,                                                    // Dualzahl
  gate: 'AND', a: 0, b: 0,                                                   // Gatter
  sp: { arm: 1, idle: 0, rev: 0, gl: 0, gr: 0 }, q: 0, set: 0, rst: 0,       // Bodenspoiler, Speicher
  ias: 150, power: true,                                                     // Rechner
  par: 'ias', val: 250, ssm: 'ok', flip: [],                                 // ARINC 429
  src: 'ADIRU 1', dead: [],                                                  // A321neo
  cutA: false, cutB: false, swA: false,                                      // A350
  n: 3, faults: [], bug: false, same: true,                                  // mehrfache Rechner
};
