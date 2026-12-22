// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (OP). 1 Einheit = 1 m, Nase nach +x, links = −z.
// Orte, immer nur einer sichtbar: org (Betriebsgebäude am Stand), cmd (Entscheide am Flugzeug), rep (Weg einer Meldung), im Studio gate (Schranken des AOC),
// om (Handbuch), cap (ein Flug als Bahn), risk (Risikomatrix), sms (vier Pfeiler).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth } = OP, TAU = Math.PI * 2;
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
const DEFS = () => ({ play: true, t: 0, org: 'ok', flt: 'std', own: [], book: '', ch: -1, sit: 'drunk', emg: 0, rep: 'yes', haz: 'veh', ms: [], pil: '' });
const S = Object.assign({ mode: 'org', view: '', tab: 'lessons', labels: true, night: false }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350' };
// Farbe je Posten: Hemd, Wand und Linie
const PCOL = { am: '#0b2350', fo: '#1d6fe0', ct: '#0f8f86', go: '#d9780f', ca: '#6a4bc4', sm: '#d6246e', cm: '#a3195b' };
const AIR = { org: 1, cmd: 1, rep: 1 }, isAir = () => !!AIR[S.mode];
