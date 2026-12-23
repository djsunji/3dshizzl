// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Anflugrichtung), z nach rechts, y nach oben; der Aufsetzpunkt liegt bei (0, 0, 0).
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
// light: 'sun' Sonne, 'flat' flaches Licht unter Hochnebel, 'white' Schneefall ohne Horizont. night: Nacht mit Landescheinwerfer (lamp)
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0, night: false, lamp: false, light: 'sun',
  k: 'h125', kind: 'low', react: 'stay', surf: 'powder', mass: 2100, wk: 0, wd: 0, hh: 15, h0: 3, kt: 0,
  cut: false, air: false, path: false, aid: false, far: 0, from: 0, zoom: 1, quiz: null, hand: false, h: NEW(),
};
S.h.ph = 'app';
const KDEF = {
  nohov: { react: 'ok', view: 'over' }, high: { react: 'ok', view: 'over' }, run: { react: 'ok', view: 'over' }, low: { react: 'stay', view: 'over' }, dep: { react: 'max', view: 'over' }, flat: { react: 'on', view: 'pilot', light: 'flat' }, hold: { react: 'ok', view: 'side', cut: true },
};
const snow = () => SITEOF(S.surf) === 'snow', HK = () => HELI[S.k];
const FKEYS = ['k', 'kind', 'react', 'surf', 'mass', 'wk', 'wd', 'hh', 'h0', 'kt', 'far'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (S.kind !== 'hold') { delete q.h0; delete q.kt; } if (S.kind !== 'high') delete q.hh; return Object.assign(q, o || {}); };
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); f.id = k; FCACHE.set(k, f); if (FCACHE.size > (COARSE ? 6 : 14)) FCACHE.delete(FCACHE.keys().next().value); } return f; }
// Für Vergleiche: noch nicht gerechnete Flüge kommen einzeln nach, damit das Bild nicht stockt
let spaeterT = 0;
function flightSoon(o) { const f = FCACHE.get(JSON.stringify(o)); if (f) return f; if (!spaeterT) spaeterT = setTimeout(() => { getFlight(o); spaeterT = 0; drawCharts(true); }, 120); return null; }
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1];
const refP = () => { const r = refOf(S); return V(r[0], r[1], r[2]); };
const windV = out => { const a = S.wd * DEG, v = S.wk * KTM; return out.set(-v * Math.cos(a), 0, -v * Math.sin(a)); };
