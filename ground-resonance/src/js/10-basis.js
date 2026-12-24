// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; der Hubschrauber steht bei x = 0, z = 0 auf dem H des Flugplatzes.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// kind: land, stand, runup, free (05-rechnen.js), still = Rotor steht, kein Stoss; fault: Name aus FAULT oder 'own' (Regler); tilt, vs: Aufsetzen; nr: Drehzahl (1 = 100 %)
const SDEF = { heli: 'h300', kind: 'land', act: 'none', fault: 'gear', lag: 1, gear: 0.12, one: false, tilt: 3, vs: 0.5, side: 1, nr: 1, delay: 0.5, at: undefined, view: 'heli', rate: 0.25, from: 0, halt: false, gaps: false, cg: false, force: false, loads: false, mark: true, soft: false };
const S = Object.assign({ play: true, labels: true, t: 0, site: 'field', quiz: null, ask: null, hand: false, h: null, night: false }, SDEF);
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 0 } }, groundY = () => 0;
// Hubschrauber für 30-koepfe.js (rotorkoepfe): Kennung, Blätter, Drehsinn, Radius
const HD = {}; for (const k of KEYS_A) { const a = ART[k]; HD[k] = { id: a.id, n: a.n, k: a.k, N: a.N, R: a.R, dir: a.dir }; }
const AX = () => ART[S.heli];
function faultSet(f) { S.fault = f; const q = FAULT[f]; if (q) { S.lag = q.lag; S.gear = q.gear; S.one = q.one; } }
const FKEYS = ['heli', 'kind', 'act', 'lag', 'gear', 'one', 'tilt', 'vs', 'side', 'nr', 'delay', 'at'];
function flOpt(o) { const q = {}; for (const k of FKEYS) if (S[k] !== undefined) q[k] = S[k]; Object.assign(q, o || {}); if (q.kind === 'still') { q.kind = 'free'; q.push = 0; } q.hart = q.kind === 'free' && S.soft ? 0 : hartOf(q.gear); return q; }
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 24) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = ''; const flHooks = [];
function curFlight() { const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1], dampOpt = () => ({ heli: S.heli, lag: S.lag, gear: S.gear, one: S.one, hart: hartOf(S.gear) });
