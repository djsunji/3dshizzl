// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Achse des Triebwerks = x, vorn ist links.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); };
const pct = n => fmt(n) + ' %', cel = c => fmt(c) + ' °C', cel5 = c => fmt(Math.round(c / 5) * 5) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'eng', play: true, view: 'all', labels: true, ch: '',
  n: 90,                    // Drehzahl des Kerns in % (Triebwerk, Kugellager, Kammer, Tank)
  way: 'all',               // Triebwerk: all, in (Druckleitung), out (Rückförderung), vent (Entlüftung)
  kind: 'ball', load: 'ax', cer: false, feed: 'race', dry: false, tD: 0, sh: 15,   // Lager: Bauart, Last, Keramik, Ölweg, ohne Öl, Sekunden, Wellentemperatur
  ot: 100,                  // Film: Öltemperatur
  rp: 60, sq: true,         // Dämpfer: Drehzahl, Öl im Spalt
  st: 'ok',                 // Kammer: ok, weak, worn, vent, flood, coke
  ty: 'cold', use: '', hr: 0, // Tank: Bauart, Verbrauch (ok, high, leak), Stunden
  fh: 0,                    // Späne: Flugstunden nach dem ersten Riss
  mi: 0, seal: false,       // Eastern 855: Minuten nach dem Start, Dichtringe eingebaut
};
// Farben, überall gleich
const KC = { oil: '#f0a51e', hot: '#e2551d', air: '#3f9bff', vent: '#8fd0e8', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', st: '#6b7784', chip: '#c23fb4', steel: '#5f7fa8', cer: '#e9dfcf' };
