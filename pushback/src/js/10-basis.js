// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (PB). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Alles spielt auf einem Vorfeld: Terminal bei +x, Stände 14, 12, 10 bei z = −44, 0, +44, Rollweg A bei x = −75, Piste dahinter.
// Orte: blast (Strahl auf dem Rollweg), stand (Gefahrenzonen am Stand), arr (Ankunft), push (Pushback), leave (777-9 verlässt das Vorfeld).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth } = PB, TAU = Math.PI * 2;
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const kt = v => Math.round(v / PB.KT), kmh = v => Math.round(v * 3.6), nm = v => (Math.round(v * 10) / 10).toFixed(1);
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const DEFS = () => ({ play: true, t: 0, ac: 'a321', th: 'idle', obj: 'person', d: 30, show: 'cont', st: 'idle', av: 'ok', pv: 'ok', tug: 'bar', ang: 0, lth: 'brk' });
const S = Object.assign({ mode: 'blast', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350' };
