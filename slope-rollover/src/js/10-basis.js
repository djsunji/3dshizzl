// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist die Ebene unter dem Hang.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const rund = (n, k) => Math.round(n / k) * k;
const ftm = (m, k) => fmt(rund(m / FTM, k || 1)) + ' ft';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'back', play: true, rate: 1, labels: true, t: 0, site: 'hang', hw: 0,
  heli: 'r44', kind: 'land', act: 'ok', slope: 6, up: 1, mass: 0, wind: 0, zo: 0, trap: 'none', side: 1, delay: 0.4, mu: 0.55, r0: 6, p0: 10, tw: 1,
  force: false, gauge: false, disc: true, clear: false, zoom: 1, from: 0, quiz: null, ask: null, hand: false, h: null, tj: 100,      // tj: Schub im Momentenbild (% des Gewichts)
};
const KDEF = { land: { view: 'back' }, nose: { view: 'side' }, lift: { view: 'back' }, roll: { view: 'back', slope: 0 }, state: { view: 'back', slope: 0, trap: 'tie' }, tilt: { view: 'back', slope: 0 } };
const FKEYS = ['heli', 'kind', 'act', 'slope', 'up', 'mass', 'wind', 'zo', 'trap', 'side', 'delay', 'mu'];
function flOpt(o) { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (S.kind === 'state') Object.assign(q, { r0: S.r0, p0: S.p0, tw: S.tw }); if (S.kind === 'tilt') Object.assign(q, { off: true, trap: 'root' }); if (S.kind === 'nose') Object.assign(q, { wind: 0, zo: 0 }); return Object.assign(q, o || {}); }
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 40) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = ''; const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1], envNow = () => envOf(flOpt()), laengs = () => S.kind === 'nose';
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 }, hang: { below: 0 } };
const groundY = () => 0;
// Hangwinkel im Bild (rad, + steigt nach rechts bzw. nach vorn), Höhe der Bezugslinie über der Ebene
const slNow = () => S.kind === 'tilt' ? S.h.sl : S.slope * DEG * S.up, TISCH = 2.6, basisY = () => S.kind === 'tilt' ? TISCH : 15 * Math.tan(S.slope * DEG);
// Punkt der Rechnung (z seitlich, y hoch) ins Bild, q = Lage längs dazu
const wP = (z, y, q, out) => (out || V(0, 0, 0)).set(laengs() ? z : q || 0, basisY() + y, laengs() ? -(q || 0) : z);
