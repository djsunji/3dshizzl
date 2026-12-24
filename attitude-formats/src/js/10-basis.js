// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (AF).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, { clamp, sm } = AF;
const smooth = (x, a, b) => sm(x, a, b), lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−'), n0 = v => { const r = Math.round(v); return neg(r === 0 ? 0 : r); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches, CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- Zustand ---------- */
// mode: fly (Flugzeug in der Luft) | bench (zwei offene Instrumente) | test (eigener Versuch) | field (hundert Versuche als kleine Flugzeuge)
const DEFS = () => ({ scn: 'weave', hph: 0, hth: 0, dials: 'WR', mis: 0, one: '', gears: 0, set: 'nov' });
const S = Object.assign({ mode: 'fly', view: 'split', tab: 'lessons', play: true, slow: 1, labels: true, t: 0 }, DEFS());
const KC = { W: AF.FMT.W.c, R: AF.FMT.R.c, M: AF.FMT.M.c, ok: '#2fd46f', bad: '#f0413c', felt: '#ff4fa3', sym: '#ffe14a', gyro: '#c99a45' };
