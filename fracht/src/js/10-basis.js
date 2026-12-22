// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (CL). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Orte, immer nur einer sichtbar: uld (Ladeeinheiten auf dem Vorfeld), hold (vorderer Frachtraum der 777-9), floor (Bodenstück mit Kiste), tie (Kiste mit Zurrgurten).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth } = CL, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US'), kg = n => fmt(n) + ' kg', f1 = n => n.toFixed(1), f2 = n => (n + 1e-9).toFixed(2);
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const DEFS = () => ({ play: false, t: 0, uld: 'ake', rho: 167, plan: 'mix', rows: null, sim: 'load', lock: 1, sel: -1, m: 1500, l: 1.2, w: 1.0, turn: 0, plk: 'none', tm: 1000, ang: 30, n: 2, where: 'low', dir: 'fwd' });
const S = Object.assign({ mode: 'uld', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
S.rows = CL.PLAN.mix.rows.slice();
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350' };
