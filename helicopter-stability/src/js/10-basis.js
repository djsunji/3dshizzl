// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist der Boden.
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
// Flug: heli, kt, mode, dist, amp, dir, act, fail, lane, trim, ax, hdg, delay, catch, h0, ps0, T (siehe 05-rechnen.js); h0 = null: 12 m im Schweben, 150 m im Vorwärtsflug
const LAGE = { heli: 'r44', kt: 0, mode: 'off', dist: 'gust', amp: 12, dir: 0, act: 'none', fail: 'none', lane: 2, trim: 1, ax: 4, hdg: null, delay: 0.25, catch: 0, h0: null, ps0: 0, T: 30 };
const ZEIG = { view: 'side', rate: 1, from: 0, cmp: null, ang: true, force: false, disc: false, path: true, zoom: 1, halt: false };
const S = Object.assign({ play: true, labels: true, t: 0, site: 'field', quiz: null, ask: null, hand: false, h: null }, LAGE, ZEIG), FKEYS = Object.keys(LAGE);
function flOpt(o) { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (q.h0 === null) q.h0 = S.kt < 25 ? 12 : 150; if (q.heli === 'r44') q.lane = 1; if (q.mode !== 'cru' && q.act === 'turn') q.act = 'none'; return Object.assign(q, o || {}); }
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 60) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = ''; const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
// Vergleichsflüge: gleicher Hubschrauber, gleiche Störung, andere Hilfe
const VGL = () => S.hand || !S.cmp ? [] : S.cmp.filter(m => m !== S.mode).map(m => [m, getFlight(flOpt({ mode: m }))]);
const flEnd = () => FL.T[FL.n - 1];
// Im Vorwärtsflug beginnt der Weg vor dem Platz, damit er in der Mitte des Ablaufs darunter liegt
const X0 = () => S.hand ? 0 : -S.kt * KTM * 11;
const SITES = { field: { below: 0 } }, groundY = () => 0;
const MNAME = { off: 'No help', hand: 'Pilot flies', sas: 'SAS', att: 'Attitude hold', hov: 'Hover hold', cru: 'Upper modes' }, MFARB = { off: '#ff5a5f', hand: '#ffa62b', sas: '#3d9bff', att: '#2ecc71', hov: '#c77dff', cru: '#c77dff' };
