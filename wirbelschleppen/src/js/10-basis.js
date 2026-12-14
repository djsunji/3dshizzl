// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (WK).
// Im Bild: 1 Einheit = 1 m. x = Lande- und Startrichtung der Piste 27 (x = 0 am Pistenanfang), y = oben, z = rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const fpm = ms => fmt(ms / FT * 60) + ' ft/min';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const AC = WK.AC;

/* ---------- Pistenplan (wie in den Startstrecken, m ab dem Anfang der Piste 27) ---------- */
const RW = {
  L: WK.RWY.len, W: 45, H: 22.5, thr: WK.RWY.thr,        // Piste, Breite, versetzte Schwelle 27
  stop: 2400, clear: 2500, resa: 2640, clW: 76, twZ: -190,
  obs: { x: 6000, z: 55, hill: 46, mast: 33 },            // Hügel mit Sendemast in der Abflugachse
};

/* ---------- Zustand ---------- */
// mode: 'wake' (ein Flugzeug und seine Wirbel), 'sep' (zwei hintereinander), 'shear' (Microburst)
const S = {
  mode: 'wake', play: true, t: 0, view: 'over', speed: 1, labels: true, smoke: true, cores: true, cut: false,
  wk: { gen: 'heavy', sit: 'app', xw: 0, hw: 0, air: 'light' },
  sp: { scheme: 'icao', kind: 'arr', lead: 'heavy', foll: 'e195', sep: 5, tech: 'gs', xw: 0, hw: 0, air: 'light' },
  ws: { kind: 'app', str: 'strong', crew: 'esc' },
};
// Farben im Bild und in den Grafiken
const C = { lead: '#1d6fe0', foll: '#d6246e', ok: '#16a34a', bad: '#e0364b', amb: '#e8a10c', down: '#e0364b', up: '#16a34a',
  hw: '#16a34a', tw: '#e0364b', dd: '#7c3aed', path: '#1d6fe0', gs: '#0e9f9a' };
// Stärke eines Wirbels (Anteil der anfänglichen Zirkulation) als Farbe: stark rot, mittel orange, schwach gelb
function strengthCol(g) { return g > 0.6 ? '#ff3b30' : g > 0.35 ? '#ff8a00' : g > 0.18 ? '#ffc400' : '#ffe680'; }
