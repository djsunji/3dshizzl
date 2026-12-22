// Grundlagen: Hilfen, Masse des Flugplatzes und Zustand. Netz, Wege, Verkehr und Signale stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Landerichtung 27 (Westen), y = oben, z = Norden (rechts in Landerichtung 27).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const X = TX, DEG = Math.PI / 180, TAU = Math.PI * 2, KT = X.KT;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const RW = { L: X.RWY.L, W: X.RWY.W, H: X.RWY.W / 2, thr: 0, stop: X.RWY.L, clear: X.RWY.L, resa: X.RWY.L + 300, twZ: X.AZ, obs: { x: 6000, z: 55, hill: 46, mast: 33 } };
const TOWER = { x: 640, z: -385, y: 41 }, APZ = -250;          // Turm; Nordrand des Vorfelds
const mod360 = a => ((a % 360) + 360) % 360, hdgS = h => String(Math.round(mod360(h)) || 360).padStart(3, '0') + '°';

/* ---------- Zustand ---------- */
const isDark0 = () => { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const S = {
  view: 'chase', play: true, rate: 1, labels: true, t: 0,
  tod: isDark0() ? 'night' : 'day', todOwn: false, lvpNight: false,     // Tag, Nacht oder dichter Nebel (LVP)
  mode: 'taxi',                       // taxi: rollen · push: Zurückstossen · stand: Einwinker am Standplatz · gun: Lichtsignal · sev: Schweregrade
  s: 0, v: 0, vt: 0, stop: null, turn: null, auto: true, // Weg des Bugrads, Tempo, gewähltes Tempo, Halt, nächste Abzweigung
  clr: new Set(), rwyOk: false,        // freigegebene Rollhalteorte
  greens: false, barsOff: false, traffic: null, tt: 0,
  sig: 'gs', air: false, ack: -9, marsh: 'ahead', sev: 'A',
  focus: null, inc: null, quiz: null, to: false,
};
const C = { own: '#d6246e', red: '#e0364b', green: '#16a34a', amber: '#e8a10c', blue: '#1d6fe0', ink: '#0e1b2c' };
