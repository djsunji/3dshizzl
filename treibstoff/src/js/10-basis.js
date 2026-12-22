// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Vier Orte, immer nur einer sichtbar:
// Labor und Tankschnitt in Dezimetern (y = 0 Tischplatte), Vorfeld mit A321neo und Cessna 172 in Metern. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const tC = n => fmt(n) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  place: 'lab', view: 'all', labels: true, play: false, t: 0,
  exp: 'grades', pickG: 'a1',                                      // Labor: Versuch, gewählte Sorte
  fg: 'a1', lt: 15, ft: 0, ct: 15, ppm: 0, dt: 15,                  // Flamme/Sieden: Sorte, Temperatur, Höhe; Kältebad; Wasser; Dichte
  tp: 'water', drained: false, add: '', drain: false, cg: 'a', sat: -70, act: 'none', idle: '',      // Tank
  jt: 'fill', kg: 12000, jT: 15, fac: 0.8, stop: false,             // A321neo
  gp: 'fill', bond: true, noz: 'av', smp: 'ok', j: 1,               // Cessna 172
};
