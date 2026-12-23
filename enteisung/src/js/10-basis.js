// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (DI). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Orte: pad (Enteisungsplatz), wait (Warten auf dem Rollweg, Zeit in Minuten seit Beginn der Holdover-Zeit), roll (Startlauf),
// lab (vier Testplatten neben dem Platz), skin (Blick in den Film), cold (kalter Tank), gel (Spalt vor dem Höhenruder).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, FL, WX } = DI, TAU = Math.PI * 2;
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const DEFS = () => ({ play: true, t: 0, pv: 'two', fl: 't4', mix: 100, oat: -2, wx: 'ms', skin: 'al', flaps: 0, lab: 'types', ac: 'a321', old: 0, gv: 'dirty' });
const S = Object.assign({ mode: 'pad', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', grey: '#7f8ea3', dark: '#0b2350' };
const HOT = () => DI.hot(S.fl, S.mix, S.oat, S.wx, { skin: S.skin, flaps: S.flaps });
const codeOf = (fl, mix) => fl === 't1' ? 'Type I' : FL[fl].n + '/' + DI.mixOf(fl, mix);
const FOGK = { value: 0.00006 }, SNOWG = { value: 1 }, LOFF = { value: new THREE.Vector2(0, 0) };
