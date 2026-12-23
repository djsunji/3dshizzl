// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Triebwerksachse = x (Luft strömt nach +x), y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, pct = n => fmt(n) + ' %', tons = N => N / 9810 < 9.95 ? f1(N / 9810) + ' t' : fmt(N / 9810) + ' t', kJ = E => fmt(E / 1000) + ' kJ';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'fbo', play: true, view: 'front', labels: true, ch: '',
  ms: 0, go: true, nb: 101, nac: false, wave: false, src: 'crack',         // Bruch: Zeit in ms, N1 in %, Gondel zeigen, Welle hervorheben, Auslöser
  wk: 'comp', wn: 101, wt: 100, wm: -3, wgo: true,                         // Wand: Art, N1 in %, Dicke in %, Zeit in ms
  it: 0, igo: true, lrd: true, sec: true, kt: 250,                         // Unwucht: Zeit in s, Sicherung, abgestellt, Fahrt
  N: 0, meth: 'us', iv: 1600, cgo: false,                                  // Riss: Flüge, Verfahren, Abstand der Kontrollen
  fr: 'disc', sta: 'turb', dir: 0, hyd: 'apart',                           // Flugzeug: Bruchstück, Ebene, Richtung in Grad, Leitungen
};
const KC = { blade: '#d6246e', wall: '#e8a013', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', st: '#6b7784', hard: '#7c8a99', soft: '#d9a800', comp: '#2f7de0', fuse: '#7c3aed', wave: '#ff5a1f', us: '#2f7de0', dye: '#d6246e', eye: '#6b7784' };
