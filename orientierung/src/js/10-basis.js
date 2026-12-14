// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild y nach oben, Masse je Teil in Metern
// (Kopf und Innenohr in einer eigenen, vergrösserten Bühne).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = n => fmt(Math.round(n / 10) * 10) + ' ft';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const sg = n => (n > 0.5 ? '+' : n < -0.5 ? '−' : '') + Math.abs(Math.round(n));
const deg = n => sg(n) + '°';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'ear', play: true, t: 0,
  ear: 'spin',                 // Gleichgewichtsorgan: spin, cor, tilt, accel
  fly: 'leans', feel: true,    // Täuschungen im Flug; beim Durchstarten nach Gefühl oder nach Instrumenten
  imc: true,                   // in Wolken (kein Horizont) oder mit Sicht
  eye: 'day',                  // Auge: day, night, blind, myopia, scan
  gaze: 0,                     // Blick neben das Ziel (°, für das Sehen bei Nacht)
  focusFar: false,             // leere Sicht: Auge auf die Ferne gestellt?
  appr: 'normal', slope: 0, width: 45, night: false,
  labels: true, felt: true, view: 'all',
};
