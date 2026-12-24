// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben; y = 0 ist der Talboden. Die Bahn (s, l, h) ist direkt (x, z, y).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const rund = (n, k) => fmt(Math.round(n / k) * k);
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0,
  kind: 'trip', react: 'norm', L: 20, fill: 1, fuel: 150, pa: 5000, oat: 28, ws: 12, H: 25, v: 30,
  parts: false, path: false, order: false, people: false, src: 'lake',   // Teile des Feuers, Flugweg, Reihenfolge der Abwürfe, Leute am Boden
  from: 0, zoom: 1, quiz: null, hand: null, h: null,
};
const S0 = { L: 20, fill: 1, fuel: 150, pa: 5000, oat: 28, ws: 12, H: 25, v: 30, parts: false, path: false, order: false, people: false, src: 'lake', zoom: 1, from: 0, rate: 1 };
const KDEF = { park: { view: 'side' }, trip: { view: 'over', path: true }, dip: { view: 'side' }, drop: { view: 'side' }, smoke: { view: 'chase', path: true }, bare: { view: 'side' } };
const FKEYS = ['kind', 'react', 'L', 'fill', 'fuel', 'pa', 'oat', 'ws', 'H', 'v'];
const flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (S.kind !== 'drop' && S.kind !== 'trip') { q.H = 25; q.v = 30; } if (S.kind === 'park') q.react = 'norm'; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last, GLADE = { x: TGT.x + 2, z: TGT.z + 33, r: 37 };   // Lichtung neben der Südflanke: von hier schauen die Leute zu
