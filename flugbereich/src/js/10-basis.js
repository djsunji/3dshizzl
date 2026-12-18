// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (clamp, lerp, sstep, KT, G0 … kommen von dort).
// Im Bild: 1 Einheit = 1 m, y nach oben. Die Cessna fliegt am Anfang entlang +x, rechts ist +z. Der Boden liegt 5,000 ft tiefer.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ktS = v => Math.round(v) + ' kt';
const nS = n => (n < -0.005 ? '−' : n > 0.005 ? '+' : '') + Math.abs(n).toFixed(1) + ' g';
const n2 = n => (n < -0.005 ? '−' : '') + Math.abs(n).toFixed(2);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const GROUND = -1524;      // 5,000 ft unter dem Anfang der Flüge

/* ---------- Zustand ---------- */
const S = {
  mode: 'vn', play: true, t: 0, view: 'chase', labels: true,
  // V-n: Fahrt (kt), Lastvielfaches, Masse (kg), Kategorie, Klappen
  V: 100, n: 2.5, m: 1157, cat: 'normal', flaps: false,
  // Böe: Fahrt, Böengeschwindigkeit (ft/s), nach unten
  gV: 129, ude: 50, down: false,
  // Kurve: Fahrt, Querlage
  tV: 90, bank: 45,
  // Trudeln oder Spiralsturz
  spin: 'spin',
};
const MODE_N = { vn: 'Manoeuvre', gust: 'Gust', turn: 'Turn', spin: 'Spin' };
