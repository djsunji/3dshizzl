// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben; y = 0 ist die Höhe der Lichtung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const z10 = n => fmt(Math.round(n / 10) * 10);
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0,
  kind: 'land', react: 'single', heli: 'r44', m: 1000, pa: 2500, oat: 15, ws: 8, H: 16,
  wind: false, path: true, sight: false, five: false, wires: false,      // Luftströmung, Flugweg, Sichtlinie, die fünf S, Leitung hervorgehoben
  from: 0, zoom: 1, quiz: null, hand: null, h: null, frei: false,
};
const BERG = { pa: 5500, oat: 12, m: 1050, ws: 20 }, WALD = { pa: 2500, oat: 15, m: 1000, ws: 8 };
const KDEF = { park: { view: 'side' }, recce: { view: 'over' }, land: { view: 'side' }, turn: { view: 'top' }, dep: { view: 'side' }, pin: { view: 'side' }, pdep: { view: 'side' }, ridge: { view: 'over' } };
const amBerg = (k, r) => siteK(k, r) !== 'clr';
const FKEYS = ['kind', 'react', 'heli', 'm', 'pa', 'oat', 'ws', 'H'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (amBerg(S.kind, S.react)) q.H = 16; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last, siteOf = () => S.hand ? (S.hand === 'peak' ? 'pin' : 'clr') : siteK(S.kind, S.react), HE = () => HD[S.heli];
const inClr = () => siteOf() === 'clr';
