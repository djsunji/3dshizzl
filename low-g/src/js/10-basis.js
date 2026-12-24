// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist der Boden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const zahl = (v, st) => st < 1 ? v.toFixed(1).replace('-', '\u2212') : fmt(v);
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// Flug: heli, kind (Weg in die Entlastung), kt, mass (0 = übliche), stab (Leitwerk), amp (Drücken in Grad oder Böe in Knoten), react, delay, h0, T (siehe 05-rechnen.js)
const LAGE = { heli: 'r44', kind: 'push', kt: 100, mass: 0, stab: 'old', amp: 8, react: 'none', delay: 0.5, h0: 450, T: 9 };
const ZEIG = { view: 'side', rate: 0.5, from: 1, ang: true, force: false, disc: false, item: true, path: true, zoom: 1, halt: false };
const S = Object.assign({ play: true, labels: true, t: 0, site: 'field', quiz: null, ask: null, hand: false, h: null }, LAGE, ZEIG), FKEYS = Object.keys(LAGE);
function flOpt(o) { const q = {}; for (const k of FKEYS) q[k] = S[k]; return Object.assign(q, o || {}); }
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 60) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = ''; const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.T.length - 1];
// Der Weg beginnt vor dem Platz, damit er in der Mitte des Ablaufs darunter liegt
const X0 = () => -S.kt * KTM * 4;
const SITES = { field: { below: 0 } }, groundY = () => 0;
const rollT = b => { const v = wi(b) / DEG, n = Math.round(Math.abs(v)); return n + '°' + (n < 1 ? '' : v > 0 ? ' right' : ' left'); };
const KNAME = { push: 'Push the stick', climb: 'Pull up, push over', gust: 'Turbulence', coll: 'Lower the lever' }, RNAME = { none: 'Nobody reacts', left: 'Left cyclic', full: 'Full aft, fast', aft: 'Gently aft' }, RFARB = { none: '#9aa7b8', left: '#ff5a5f', full: '#ffa62b', aft: '#2ecc71' };
