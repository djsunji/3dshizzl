// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben.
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
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const pad3 = n => String(Math.round(n) % 360 || (Math.round(n) === 0 ? 0 : 360)).padStart(3, '0');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'fly',               // fly: Flug mit Szenario · align: IRS richtet sich am Boden aus · gyro: Laserkreisel
  scn: 'ils', ev: null,      // Szenario und (nach Eingriff) eigene Ereignisse
  took: false,               // Benutzer hat übernommen
  play: true, t: 0, view: 'seat',
  fail: 'none', failT: 30,   // Fehler der Luftdaten links (ADS 1) ab failT
  nd: 'arc', ndR: 20, pfdPart: '',
  lat: 47, gnss: true,       // IRS: Breite der Ausrichtung, GNSS im FMS
  rate: 3, dither: true,     // Laserkreisel
  page: 'legs', ci: 30,      // MCDU
  labels: true, flow: true,
};
