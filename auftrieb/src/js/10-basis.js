// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild: Strömung immer nach +x, y nach oben. Windkanal: Sehne 6 Einheiten = 1 m,
// Rohr 8 Einheiten = 1 m, Schleppbecken Sehne 3,6 Einheiten, Flug 1 Einheit = 1 m.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const { clamp, lerp, smooth } = AU;
const f1 = n => (n < -0.0499 ? '−' : '') + Math.abs(n).toFixed(1), f2 = n => (n < -0.00499 ? '−' : '') + Math.abs(n).toFixed(2);
const sp = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const pct = f => Math.round(f * 100) + ' %';
const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  mode: 'tube', view: 'side', labels: true, play: true, t: 0,
  // Rohr: engster Querschnitt / Eintritt, Fahrt am Eintritt in m/s
  k: 0.5, tv: 30, parcel: true, pitot: true, push: false,
  // Profil: look = Rauchlinien oder Rauchstösse; arrows Druckpfeile, press Druckfarben, geo Sehne und Skelettlinie, stube Stromröhre, res Kraft (cp, ac, '')
  foil: 'c2', aoa: 4, V: 50, look: 'smoke', arrows: false, press: false, geo: false, stube: false, res: '',
  // Zirkulation: Zylinder, Profil oder Schleppbecken; part = ganze Strömung, nur Parallelströmung, nur Zirkulation; kc = Anteil der Zirkulation
  obj: 'cyl', spin: 1, kc: 1, part: 'all',
  // Flug
  kt: 110, ft: 3000, kg: 1111, rings: true, flow: false, forces: true,
};
const isWing = () => S.mode === 'wing' || (S.mode === 'vortex' && S.obj === 'wing'), isCyl = () => S.mode === 'vortex' && S.obj === 'cyl', isTank = () => S.mode === 'vortex' && S.obj === 'tank';
