// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben; y = 0 ist das Meer.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const ftm = m => fmt(m / FTM) + ' ft', d3 = a => String(Math.round((a + 360) % 360) || 360).padStart(3, '0') + '°';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0, night: false,
  kind: 'ldg', react: 'norm', prof: 'offset', mass: 3300, oat: 15, pa: 0, ws: 20, wdir: 180, hs: 1.5, hh: 11, rph: 6, vis: 10,
  sect: null, flow: null, path: true, suit: false, red: false, sea: 15,      // Sektoren ('ofs' | 'los' | 'fall' | 'all'), Strömung ('wake' | 'heat'), Flugweg, Überlebensanzüge, rotes Warnlicht, Wassertemperatur
  from: 0, zoom: 1, quiz: null, hand: false, h: null,
};
const KDEF = {
  park: { view: 'over', ws: 15, wdir: 180, hs: 1.5 }, ldg: { view: 'over', prof: 'offset', mass: 3300, ws: 20, wdir: 180, hs: 1.5 }, dep: { view: 'side', mass: 3300, ws: 10, wdir: 180, rph: 6, hs: 1.5 },
  ara: { view: 'chase', prof: 'offset', mass: 3300, ws: 20, wdir: 180, vis: 2, hs: 1.5 }, ship: { view: 'side', mass: 3300, ws: 20, wdir: 180, hs: 2.5 }, wtg: { view: 'hoist', mass: 3300, ws: 15, wdir: 180, hh: 11, hs: 1.5 }, vessel: { view: 'side', mass: 3300, ws: 20, wdir: 180, hs: 2.5, hh: 11 },
};
const FKEYS = ['kind', 'react', 'prof', 'mass', 'oat', 'pa', 'ws', 'wdir', 'hs', 'night', 'hh', 'rph'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; q.prof = S.kind === 'ship' ? 'offset' : S.kind === 'ara' ? 'offset' : S.prof; if (S.kind !== 'ara') q.night = false; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last;
const siteOf = () => KIND[S.kind].site;
// Schiffsbewegung: dieselbe Zeit wie im Flug
const shipNow = () => deckM(S.t, S.hs);
