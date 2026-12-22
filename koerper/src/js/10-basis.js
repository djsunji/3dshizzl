// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild y nach oben, der Pilot schaut nach +x,
// seine linke Seite ist −z (Masse in Metern; Herz, Gefäss und Ohr stehen vergrössert daneben).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = n => fmt(Math.round(n / 10) * 10) + ' ft';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'body', play: true, t: 0, tb: 0,                                  // tb: Zeit in Herzschlägen
  body: 'rest', hr: 70, sv: 70, res: 19.05,                                // Kreislauf
  slow: 1,                                                                 // Herz in Zeitlupe
  nar: 0, effort: false,                                                   // Herzkranzgefäss: Verengung (Durchmesser), Anstrengung
  blood: 'normal', ft: 0, co: 0, hb: 15, o2: false,                        // Blut: Fall, Höhe, CO-Anteil, Hämoglobin (g/dl), Heizung aus mit Sauerstoff
  ear: 'hear', f: 1000, L: 60, hours: 8, prot: false, hl: 'ok', baro: 'ok', vals: [], snd: false,
  g: 'turn', G: 4, rate: 1, strain: false, suit: false, rec: false, weak: false,
  labels: true, view: 'all',
};
