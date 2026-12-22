// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Dezimetern, y nach oben, der Propeller zeigt nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const ft = n => fmt(Math.round(n / 100) * 100) + ' ft';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const tC = n => fmt(n) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'turbo', play: false, view: 'all', labels: true,
  t: 0,                                                                    // Zeitleiste: Höhe in 1,000 ft (Turbolader) oder Minuten (Abkühlen)
  sys: 'auto', lever: 1, rpm: 2600, fail: '', cooler: true,                 // Seneca V
  cool: 'hot',                                                             // Abstellen: sofort oder nach Leerlauf
  th: 0, slow: 1, load: 1, knock: false,                                   // Zylinder: Kurbelwinkel, Last, Klopfen
  pow: 1, aft: 0, ecu: 'A', elec: 'ok', gateFail: false, warm: true, glow: false, fuelT: 15,   // AE300
};
