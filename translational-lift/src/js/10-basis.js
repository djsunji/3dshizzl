// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; y = 0 ist die Startfläche.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const f1 = n => (Math.round(n * 10) / 10 || 0).toFixed(1).replace('-', '\u2212');
const rund = (n, k) => Math.round(n / k) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// kind: disc (stetiger Flug, der Rotor läuft in Zeitlupe), take (Anfahren aus dem Schwebeflug), land (Anflug bis in den Schwebeflug)
// flap: none (Blätter starr, Cyclic Mitte), free (Blätter schlagen, Cyclic Mitte), trim (Cyclic hält die Scheibe gerade)
// map: Farben auf der Scheibe: speed, aoa, lift, inflow; berg: der Auftrieb als Gebirge über der Scheibe
const DEF = { kind: 'disc', head: 'r44', kt: 80, flap: 'trim', map: '', berg: false, arr: false, strobe: false, air: false, slice: true, rings: true, uni: false, trace: false, ex: 2, view: 'rotor', rate: 40, m: 1088, pil: 'ok', hw: 0, from: 0, rs: 0.75, ps: null, play: true, t: 0, stopAt: null };
const S = Object.assign({ labels: true, site: 'field', quiz: null, night: false }, DEF);
const HX = () => HD[S.head], disc = () => S.kind === 'disc';
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0;
/* Rotorzustand zur Einstellung, gemerkt */
const RC = new Map();
function rotorOf(head, kt, flap, o) { const k = [head, kt, flap, JSON.stringify(o || 0)].join(); let c = RC.get(k); if (!c) { c = rotor(HD[head], Object.assign({ kt, mode: flap, A: 0, B: 0 }, o)); RC.set(k, c); if (RC.size > 900) RC.delete(RC.keys().next().value); } return c; }
const rotorNow = () => rotorOf(S.head, S.kt, S.flap, S.uni ? { uni: true } : undefined);
let FL = null; const FCA = new Map();
const flOpt = o => Object.assign({ kind: S.kind, pil: S.pil, wind: S.hw, m: S.m }, o || {});
function getFlight(o) { const k = JSON.stringify(o); let f = FCA.get(k); if (!f) { f = flight(o); FCA.set(k, f); } return f; }
