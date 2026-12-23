// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben; y = 0 ist der Talboden beim Ladeplatz.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0,
  kind: 'job', react: 'norm', load: 'skip', m: null, L: 20, fuel: 150, pa: 4000, oat: 15, ws: 0, dir: 'fa', amp: 25, bank: 30,
  wash: false, force: false, zone: false, path: true,       // Abwind, Kräfte, Gefahrenbereich am Boden, Weg der Last
  from: 0, zoom: 1, quiz: null, hand: null, h: null,
};
const KDEF = {
  park: { view: 'side', load: 'skip', L: 20 }, job: { view: 'over', load: 'skip', L: 20 }, swing: { view: 'side', load: 'skip', L: 20 }, stop: { view: 'side', load: 'skip', L: 20 },
  cruise: { view: 'chase', load: 'box', L: 20 }, turn: { view: 'chase', load: 'skip', L: 20 }, bare: { view: 'side', load: 'skip', L: 7 }, bounce: { view: 'side', load: 'skip', L: 20 }, drop: { view: 'side', load: 'skip', L: 20 },
};
const FKEYS = ['kind', 'react', 'load', 'm', 'L', 'fuel', 'pa', 'oat', 'ws', 'dir', 'amp', 'bank'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (S.kind !== 'swing') { q.dir = 'fa'; q.amp = 25; } if (S.kind !== 'turn') q.bank = 30; if (S.kind === 'park') q.react = 'norm'; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last, siteOf = () => KIND[S.kind].site, LD = () => LOADS[S.load], loadM = () => S.m || LD().m;
