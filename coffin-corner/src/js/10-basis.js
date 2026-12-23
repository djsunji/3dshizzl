// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Bei der A321neo ist eine Einheit im Bild ein Meter.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const mach = (M, d) => 'M ' + M.toFixed(d || 2).replace(/^0/, '');
const flS = ft => 'FL' + String(Math.round(ft / 100)).padStart(3, '0'), ftR = ft => fmt(Math.round(ft / 100) * 100) + ' ft';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLO = '#f2a516', CHI = '#e0364b', COK = '#19b35b', CVI = '#8b5cf6', CMG = '#ff4fa3';   // langsame Grenze, schnelle Grenze, frei, Ecke, eigene Lage

/* ---------- Zustand ---------- */
// src: woher die Lage kommt. 'set' = Regler, 'run' = vorgeführter Ablauf, 'task' = selbst fliegen. view: win (Fenster), env (Hülle), wing (Flügelschnitt), chart (Tafel).
// ft, M, m, bank, cg, isa: Reglerwerte. ch: Tafel (dir 'range' = Machbereich ablesen, 'limit' = Querlage ablesen).
const S = { src: 'run', view: 'win', run: 'level', task: '', ac: 'a321', ft: 35000, M: 0.78, m: 78, bank: 0, cg: 25, isa: 0, gust: -1, play: true, slow: 1, labels: true, show: '', phase: 'fly',
  ch: { dir: 'range', fl: 350, m: 75, b: 0, M: 0.78, u: 1, hide: false } };
let SIM = newSim({}), D = null;                                        // D: weich nachgeführte Reglerwerte
const HISTORY = [];
