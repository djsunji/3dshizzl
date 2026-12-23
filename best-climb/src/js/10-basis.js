// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Flugrichtung (Piste 27, x = 0 am Bahnanfang), y = oben, z = rechts in Flugrichtung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, P = CL, FT = P.FT, KT = P.KT;
const clamp = P.clampN, lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), fm = n => fmt(n) + ' m', kt = n => Math.round(n) + ' kt', ft = m => fmt(m / FT) + ' ft';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const el = () => 0, HW = () => 11.5;
// Farben: blau = VX, grün = VY, orange = dritte Fahrt; Kräfte
const C = { vx: '#2f7df6', vy: '#17a34a', x3: '#f08a12', you: '#d6246e', T: '#2f7df6', D: '#e0364b', W: '#f0a012', ob: '#e0364b', ok: '#16a34a', bad: '#e0364b' };
/* ---------- Zustand ---------- */
// lanes: [{ n: Name, v: 'vx' | 'vy' | 'vxy' | Zahl, c: abweichende Bedingungen, col }]; mode: 'air' (aus der Luft) | 'dep' (Start) | 'fly' (selbst)
// ex: Höhen im Bild so viel mal grösser; gate: Weg in m; plane: Höhe in m; arrows: '' | 'force' | 'tri'
const LX = { n: 'Vx', v: 'vx', col: C.vx }, LY = { n: 'Vy', v: 'vy', col: C.vy };
const S = { mode: 'air', view: 'side', play: true, t: 0, rate: 6, labels: true, grid: true, loop: false, ex: 3, T: 60, gate: null, plane: null, arrows: '', lanes: [LX, LY], c: P.defaults(), quiz: null };
const isJet = () => S.c.ac === 'a321';
const X0 = () => S.mode === 'air' ? (isJet() ? -5000 : -900) : 0, Y0 = () => S.mode === 'air' ? (isJet() ? 3000 : S.ex === 1 ? 420 : 170) : 0, EX = () => S.mode === 'air' ? S.ex : 1;
