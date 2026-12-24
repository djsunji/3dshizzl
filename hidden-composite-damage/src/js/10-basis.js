// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y zeigt nach oben. Platten: 1 Einheit = 10 mm, Dicke fünffach. Rumpfstück: 1 Einheit = 100 mm. Flugzeug: 1 Einheit = 1 m.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, f2 = n => (Math.round(n * 100) / 100).toFixed(2), pct = n => fmt(n) + ' %', mm = n => (n < 1 ? f2(n) : f1(n)) + ' mm';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'hit', play: true, view: 'cut', labels: true, ch: '',
  ms: -4, go: true, J: 35, k: 'tool', mat: 'cf', true: false, day: false,   // Schlag: Zeit in ms, Energie, Schlagkörper, Werkstoff, wahre Dicke, einen Tag später
  P: 0, cgo: false, dm: 'bvid', broke: false,                              // Druck: Last in % der grössten Betriebslast, Schaden
  t: 0, tgo: true, v: 3, rub: true, xr: false,                             // Zusammenstoss: Zeit in s, km/h, Gummi, Haut durchsichtig
  u: 0, ugo: true, me: 'us', see: false, px: 0, py: 0, free: false, snd: true, // Prüfen: Weg in %, Verfahren, Schaden zeigen, Lage der Sonde in mm
  st: 0, sgo: false, sc: 30, how: 'bond',                                  // Reparatur: Schritt, Verhältnis der Schäftung, geklebt oder geschraubt
  cat: 1,                                                                  // Flugzeug: Kategorie 1 … 5
};
const KC = { del: '#ff7a1a', fib: '#dc3340', dent: '#2f7de0', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', st: '#6b7784', cf: '#2f7de0', al: '#7c8a99', sw: '#d9a800', us: '#7c3aed', heat: '#e8590c', film: '#1fa866', new: '#2f7de0', load: '#d6246e' };
