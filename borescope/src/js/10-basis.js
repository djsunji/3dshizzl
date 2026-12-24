// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Achse des Triebwerks = x, die Luft strömt nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, f2 = n => n.toFixed(2).replace('-', '−');
const pct = n => fmt(n) + " %", mm = n => f1(n) + " mm";
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = { mode: 'eng', play: true, view: 'all', labels: true, ch: '' };
const START = {
  fl: 0, ev: '',                                          // Triebwerk: Flüge, Ereignis
  wd: true, ft: 0, go: false,                             // Rundgang: mit Befunden, Fan von Hand gedreht (Schaufeln), dreht langsam
  zone: 'hpc', dep: 100, turn: 0, yaw: 0, pit: 0, lit: 100, run: false, // im Triebwerk: Zone, wie weit die Sonde drin ist, Schaufel vor der Linse, Blick, Licht, Läufer dreht
  d: 15, at: 45, kd: 'nick', fix: false, look: 'real', N: 0, // Schaufel: Tiefe in Zehntel mm, Höhe in %, Art, geglättet, Farben, Flüge
  tp: 'fwd', bend: 0, dist: 20, ms: false,                // Sonde: Kopf, Biegung in Grad, Abstand in mm, Messen
};
const KC = { ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', met: '#8b97a5', st: '#6b7784', probe: '#ffb000', cool: '#3b9cff', hot: '#ff7a30', port: '#19b3c4', vib: '#7c3aed' };
