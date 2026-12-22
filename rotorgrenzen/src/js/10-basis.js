// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist die Startfläche (beim Spital liegt die Strasse bei −32).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const ftm = m => fmt(m / FTM) + ' ft';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'side', play: true, rate: 1, labels: true, t: 0, site: 'pad',
  kind: 'vrs', react: 'none', mass: 1088, pa: 1000, oat: 15, wind: 0, wdir: 0, vs: -900, kt: 0, kt1: 125, h0: undefined, ang: 8, heli: 'r44',
  air: true, slice: true, rings: true, tail: false, sect: false, disc: null, force: false,      // Luftströmung, Schnitt, Randwirbel, Heckrotorstrom, Windsektoren, Scheibe ('aoa' | 'mach'), Kräfte
  from: 0, zoom: 1, quiz: null, hand: false, hw: 0, h: NEW(),
};
S.h.ph = 'fly';
// Schauplatz und Wetter je Übung (Lehrwerte, damit die Grenze sicher erreicht wird)
const KDEF = {
  vrs: { site: 'pad', view: 'side', mass: 1088, pa: 1000, oat: 15, vs: -900, wind: 0 }, lte: { site: 'deck', view: 'top', mass: 1088, pa: 3000, oat: 25, wind: 18, wdir: 0 }, rbs: { site: 'field', view: 'chase', mass: 1134, pa: 4000, oat: 15, kt1: 125, wind: 0 },
  lowg: { site: 'field', view: 'side', mass: 998, pa: 1000, oat: 15, wind: 0 }, rpm: { site: 'pad', view: 'side', mass: 1134, pa: 4500, oat: 30, wind: 0 }, roll: { site: 'field', view: 'chase', mass: 998, pa: 1000, oat: 15, wind: 0 }, hold: { site: 'pad', view: 'side', mass: 1088, pa: 1000, oat: 15, vs: 0, kt: 0, wind: 0 },
};
const FKEYS = ['kind', 'react', 'mass', 'pa', 'oat', 'wind', 'wdir', 'vs', 'kt', 'kt1', 'h0', 'ang'];
// Der H125 dreht andersherum: gerechnet wird gespiegelt, gezeichnet auch
const mir = () => S.heli === 'h125';
const flOpt = o => { const q = {}; for (const k of FKEYS) if (S[k] !== undefined && !(k === 'kt' && S.kind !== 'hold')) q[k] = S[k]; if (mir()) q.wdir = (360 - q.wdir) % 360; return Object.assign(q, o || {}); };
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 40) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o) + S.heli; if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1];
const siteAt = () => atmo(S.pa, S.oat);
// Spiegelung des Zustands für den H125
function spiegel(h) { if (!mir()) return h; for (const k of ['z', 'vz', 'psi', 'r', 'rol', 'p', 'b1', 'cb']) h[k] = -h[k]; h.beta = (360 - h.beta) % 360; h.ped = -h.ped; return h; }
const iasKt = h => h.V * Math.sqrt(siteAt().sig) / KTM;
/* Schauplätze: Untergrund und Lage des Hubschraubers */
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => -SITES[S.site].below;
const off0 = () => S.kind === 'roll' && !S.hand ? [46, 34] : [0, 0];
