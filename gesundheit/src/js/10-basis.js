// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild y nach oben, Menschen schauen nach +x,
// ihre linke Seite ist −z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = n => fmt(Math.round(n / 100) * 100) + ' ft';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const hm = min => min < 60 ? Math.round(min) + ' min' : Math.floor(min / 60 + 1e-6) + ' h' + (Math.round(min % 60) ? ' ' + Math.round(min % 60) + ' min' : '');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'sea', play: true, t: 0,
  D: 30, bt: 25, W: 2, A: 8000, src: 'dive', H: 25000, pre: 0, site: 'all', slow: false,   // Tauchen: Tiefe m, Grundzeit min, Wartezeit h, Flughöhe ft; ohne Tauchen: H, Voratmen
  temp: 30, heat: -1, germ: 'staph', split: false,                                         // Essen
  treat: false, map: 'mal',                                          // Tropen
  spot: 'hyd', route: 'breathe', mask: true, load: false,                                  // Giftstoffe
  labels: true, view: 'all',
};
