// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const dg = n => (n < -0.05 ? '−' : '') + Math.abs(n).toFixed(1) + '°';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'blade', play: true, t: 0,
  sit: 'climb', kt: 70, thr: 1, ptype: 'fixed', flat: false, sta: 'mid', spin: false,   // Blatt
  gov: 'throttle', hub: 'single',                                                     // Regler
  tp: 'takeoff',                                                                      // Turboprop
  fx: 'all', dir: 'cw',                                                               // Einflüsse beim Start
  labels: true, flow: true, view: 'all',
};
// Lagen beim Blatt: Fahrt (kt) und Gas
const SITS = {
  run: { n: 'Run-up', s: 'Standing still, full power', kt: 0, thr: 1 }, to: { n: 'Take-off roll', s: '40 kt, full power', kt: 40, thr: 1 },
  climb: { n: 'Climb', s: '75 kt, full power', kt: 75, thr: 1 }, cruise: { n: 'Cruise', s: '110 kt, 75 % power', kt: 110, thr: 0.75 },
  dive: { n: 'Dive', s: '150 kt, 75 % power', kt: 150, thr: 0.75 }, glide: { n: 'Glide', s: '70 kt, throttle closed', kt: 70, thr: 0 },
};
