// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Achse der Maschine = x, das Gas strömt nach +x, y zeigt zur Schaufelspitze.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => { const r = Math.round(n * 10) / 10; return (r === 0 ? 0 : r).toFixed(1).replace('-', '−'); }, f2 = n => n.toFixed(2).replace('-', '−');
const pct = n => fmt(n) + ' %', degC = (n, s) => fmt(Math.round(n / (s || 5)) * (s || 5)) + ' °C';
const hrs = h => { if (h >= 9.5e5) return h >= 9.5e8 ? 'over a billion' : h >= 9.5e6 ? fmt(h / 1e6) + ' million' : f1(h / 1e6) + ' million'; const q = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, h))) - 1)); return h < 1 ? 'under 1' : fmt(Math.round(h / q) * q); }; // Stunden, auf zwei Stellen gerundet
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'eng', play: true, view: 'hpt', labels: true, ch: 'path',          // ch: Kurve beim Triebwerk
  p: 100, w: 0,                                                            // Triebwerk: Schubstufe in %, Alter in %
  tg: 1500, lv: 3, look: 'temp', cut: 'closed', flt: '', air: 100,         // Schaufel: Gas, Kühlstufe, Farben, Schnitt, Schaden, Kühlluft in %
  M: 50, fan: false, coat: true,                                           // Filmloch: Ausblasrate in %, Form, Keramik
  tm: 970, n: 100, acc: true, run: true,                                   // Kriechen: Metalltemperatur, Drehzahl in %, Gehäuse gekühlt, Uhr läuft
  c: 0, kind: 'sx',                                                        // Guss: Fortschritt in %, Art
};
const KC = { gas: '#ff7a30', cool: '#3b9cff', film: '#4fb4ff', coat: '#d8b46a', met: '#8b97a5', ok: '#1fa866', warn: '#e8a013', bad: '#dc3340', st: '#6b7784', life: '#7c3aed', sx: '#1fa866', ds: '#2f7de0', eq: '#dc3340' };
const TCAIR = R.TCAIR;
