// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Die Luft strömt in jedem Bild nach +x, das Flugzeug fliegt nach links.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp, tab = R.tab;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, f2 = n => n.toFixed(2).replace('-', '−');
const pct = n => fmt(n) + ' %', deg = n => (Math.round(n) > 0 ? '+' : '') + fmt(n) + '°';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const LOWP = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'air', play: true, view: 'all', labels: true, col: 'M', ch: 'way',    // col: Farbe der Luft (M Machzahl, p statischer Druck, T Temperatur); ch: Kurve in der Wertekarte
  M: 0.78, n: 90, aoa: 0, ft: 35000, oat: 5, tube: true, ice: 0,              // Flug-Machzahl, Fan in %, Anstellwinkel, Höhe, Lufttemperatur am Boden, Stromschlauch, Eis (0 aus, 1 wächst, 2 Heizung an)
  w: 0, v: 0, dz: false, seq: '', d: 20,                                       // am Boden: Seitenwind und Fahrt in kt, Gefahrenzonen, Ablauf des Starts, Steine in mm
  src: 'none',                                                                 // vor dem Fan: none, wind, aoa, vortex, both
  kind: 'pitot', sM: 2, dem: 1,                                                // Überschall: Bauart, Machzahl, Luftbedarf gegen Angebot
  ac: 'a321',
};
const KC = { cap: '#3d9bff', ext: '#8b9bb0', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', cold: '#3b8fe8', press: '#e0633a', tot: '#7c3aed', mach: '#1a9e8f', st: '#6b7784', shock: '#ff4fa0', wind: '#2f7de0' };
