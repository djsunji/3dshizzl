// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Dezimetern, y nach oben, +x nach vorn, +z nach aussen.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const tC = n => fmt(n) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'leg', play: false, view: 'all', labels: true, t: 0,
  ac: 'a321', lay: 'nose',                                                  // Flugzeug, Anordnung der Räder
  fpm: 360, charge: 'ok', link: true, twist: 0, lockOut: false,              // Federbein
  psi: 220, ply: 'radial', creep: false, tcut: true,                         // Rad und Reifen
  ex: 0, ped: 0, sys: 'g', wear: 0, mat: 'carbon',                           // Bremse
  stop: 'normal', fan: false, worn: false,                                   // Wärme
  surf: 'dry', as: true, early: false, slip: null,                           // Schlupf und Anti-Skid
  st: 0, air: false, damp: true, tow: false,                                 // Bugrad
};
