// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Achse der Maschine = x, die Luft strömt nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, f2 = n => n.toFixed(2).replace('-', '−');
const pct = n => fmt(n) + ' %', deg = n => (Math.round(n) > 0 ? '+' : '') + fmt(n) + '°', ms = n => fmt(n / 5) * 5 + ' m/s';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'row', play: true, view: 'all', labels: true, ch: 'tri',           // ch: Kurve in der Wertekarte
  va: 100, u: 100, ride: 0, tri: true, igv: 0, shk: true,                             // Gitter und Schaufel: Luft und Schaufel in % der Auslegung; mitfahren; Pfeile
  str: false,                                                              // gerade statt verwundene Schaufel
  cells: 1,                                                                // Schaufelkranz: Zahl der Störungen am Anfang
  n: 100, q: 1, vsv: 'auto', bl: 'auto', wear: false, dist: false, sp: false, // Verdichter: Drehzahl in %, Treibstoff, Leitschaufeln, Abblaseventil, abgenutzt, gestörter Einlauf, Wellen einfärben
};
// Farben der Pfeile und Zustände, überall gleich
const KC = { c: '#1fa866', u: '#2f7de0', w: '#f07d1a', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', cold: '#3b8fe8', st: '#6b7784', rot: '#3f9cc4', sta: '#c9a24a', press: '#e0633a' };
