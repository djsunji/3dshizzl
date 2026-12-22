// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Start- und Landerichtung (Piste 27, x = 0 am Bahnanfang), y = oben, z = rechts in Startrichtung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, P = PB, FT = P.FT, KT = P.KT;
const clamp = P.clampN, lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), fm = n => fmt(n) + ' m', kt = n => Math.round(n) + ' kt';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
/* ---------- Zustand ---------- */
const S = {
  mode: 'to', view: 'over', play: true, t: 0, labels: true, bar: true, ghost: null, go: 'go', climb: 'vx', rule: false,
  c: P.defaults(),
};
const HW = () => P.isGrass(S.c.surf) ? 15 : 11.5;                      // halbe Bahnbreite
const el = x => P.elev(x, S.c.slope);
// Farben der Zuschläge, gleich im Bild und in den Tabellen
const C = { hb: '#1d6fe0', da: '#0e9f9a', wind: '#7c3aed', surf: '#4d9a2a', slope: '#e07a10', safe: '#d6246e', wet: '#0891b2', ok: '#16a34a', bad: '#e0364b', stop: '#e0364b', air: '#16a34a', roll: '#1d6fe0', ghost: '#8a94a6', white: '#ffffff' };
