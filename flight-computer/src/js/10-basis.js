// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 cm. Tischplatte bei y = 0, der Rechner liegt um den Ursprung, die Karte links davon.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z);
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const phone = () => matchMedia('(max-width:820px)').matches, SMALL = Math.min(screen.width, screen.height) < 600 || matchMedia('(pointer: coarse)').matches;
const CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = { set: '#e8590c', read: '#12a150', tas: '#1d6fe0', wind: '#e8590c', gs: '#12a150', ink: '#17202c', red: '#c3202f', own: '#d6246e' };
let dirty = true;
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Zustand ---------- */
// mode: les, calc, hand, quiz · task/v: Aufgabe · st: Schritt · view: read, face, strip, fly, desk, sides · hide: Lösung verdeckt (Übung, Von Hand)
// ms: Schaustellung ohne Aufgabe (eigene Scheibenstellung und Marken) · u: Flug 0 … 1
const S = { mode: 'les', task: 'time', v: defs('time'), st: 0, view: 'face', play: true, hide: false, labels: true, ms: null, u: 0, flying: false, wait: 0, side: 0 };
// Lage der Teile, jetzt und als Ziel (die Bildschleife gleicht an)
const P0 = () => ({ th: 0, hand: 0, flip: 0, s: 120, park: 1, strip: 0, ex: 0, ring: 0 });
const NOW = P0(), GOAL = P0();
const task = () => TASK[S.task];
let STEPS = [], STEP = null;
function solve() { STEPS = S.ms ? S.ms : okTask(S.task, S.v) ? task().steps(S.v) : []; S.st = clamp(S.st, 0, Math.max(0, STEPS.length - 1)); STEP = STEPS[S.st] || null; dirty = true; }
