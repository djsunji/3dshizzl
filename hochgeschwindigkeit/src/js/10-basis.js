// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, die E195-E2 fliegt nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f2 = n => n.toFixed(2), f3 = n => n.toFixed(3);
const sgn = n => (n < 0 ? '−' : '') + Math.abs(n);
const fl = ft => 'FL ' + String(Math.round(ft / 100)).padStart(3, '0');
const tC = c => (c < -0.05 ? '−' : '') + Math.abs(Math.round(c)) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'mach', play: true, t: 0, view: 'all', labels: true, flow: true,
  // Mach: Lage im Flug, Wellen, Steig- und Sinkflug
  M: 0.78, ft: 37000, dT: 0, run: 'free', waves: 'both',
  // Stoss: Profilschnitt
  sM: 0.78, aoa: 4.3, foil: 'super', press: true, trim: true, vg: false,
  // Pfeilung
  wM: 0.78, lam: 30, lowspd: false,
  // Buffet-Grenzen
  bM: 0.78, bft: 37000, mass: 52, bank: 0, cg: 25, gust: -1,
};
// Steigflug und Sinkflug: Plan der Fahrt (CAS bis zur Umschalthöhe, darüber Mach), Dauer der Vorführung in s
const RUNS = {
  climb: { n: 'Climb', s: '290 kt, then M 0.78', cas: 290, M: 0.78, f0: 10000, f1: 39000, T: 36 },
  descent: { n: 'Descent', s: 'M 0.78, then 290 kt', cas: 290, M: 0.78, f0: 39000, f1: 10000, T: 36 },
};
