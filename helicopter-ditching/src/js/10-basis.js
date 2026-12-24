// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x = Kurs des Hubschraubers, y nach oben (0 = Mittelwasser), z nach rechts. Bild und Rechnung haben dieselben Koordinaten und dieselben Wellen.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const ftm = m => fmt(m / FTM) + ' ft', d1 = v => v.toFixed(1).replace('-', '\u2212');
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0, night: false,
  kind: 'dit', react: 'power', cfg: 'all', hs: 1, bea: 90, sw: 0, swd: 'along', brk: 3, seed: 3, flt: 'air', temp: 10, ebs: true,
  kraft: false, glas: null, anker: false,          // Kräfte im Schnittbild, durchsichtige Zelle (null = je nach Ablauf), Treibanker am Bug
  from: 0, zoom: 1, quiz: null, hand: null, h: null,
};
const KDEF = { cru: { view: 'over' }, dit: { view: 'side' }, flo: { view: 'cut', react: 'ride' }, esc: { view: 'cut', react: 'ok', hs: 2, brk: 9 }, evac: { view: 'over', react: 'ok', hs: 1 } };
const FKEYS = ['kind', 'react', 'cfg', 'hs', 'bea', 'sw', 'swd', 'brk', 'seed', 'flt', 'temp', 'ebs'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last;
const wasser = (x, z, t) => seaH(FL.W, x, z, t === undefined ? S.t : t);      // Höhe der Wasseroberfläche (m)
