// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v) % 360) + 360) % 360 || 360).padStart(3, '0');
const dist = m => !isFinite(m) ? 'straight' : m < 1500 ? f10(m) + ' m' : (m / 1852).toFixed(1) + ' NM', d0 = v => Math.round(Math.abs(v)) + '°';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z), Y = ft => ft * FTK;

/* ---------- Zustand ---------- */
// cmp: '' ein Flugzeug, sonst ein Vergleich aus fleet(); forces: '' | 'out' (von aussen) | 'in' (aus dem Flugzeug)
const DEF = { cmp: '', type: 'c172', ias: 100, bank: 30, ft: 4000, ball: 0, dir: 1, pw: 'hold', climb: 0, pull: 'level', nfix: 1, wd: 270, ws: 0, wmode: 'bank', dh: 90, fix: 'roll', forces: '', rings: true, trail: true, tips: false, vec: false, stallv: false, rate: 1, play: true };
const S = Object.assign({ view: 'over', labels: true, quiz: null, man: false, night: false, task: 'steep' }, DEF);
const windNow = () => ({ wd: S.wd, ws: S.cmp === 'wind' || S.cmp === '' ? S.ws : 0 });
let F = [], fleetId = 0;                         // die Flugzeuge im Bild, F[0] ist das eigene
const hooks = [];
function rebuild() { F.length = 0; F.push(...(S.man ? [newManual(S.task)] : fleet(S))); fleetId++; hooks.forEach(f => f()); dirty = true; }
