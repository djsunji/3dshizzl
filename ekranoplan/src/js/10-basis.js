// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x in Startrichtung, z nach rechts, y nach oben; y = 0 ist das ruhige Wasser. Das Lun bleibt in der Bildmitte, das Meer zieht vorbei.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI, LUN = R.LUN, clamp = R.clamp, lerp = R.lerp, sstep = R.sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212'), f1 = n => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1).replace('-', '\u2212'), kmh = v => fmt(Math.round(v * 3.6 / 5) * 5) + ' km/h', kts = v => Math.round(v / R.KT) + ' kt';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0, night: false, kind: 'hold',
  h: 2.5, V: 125, tail: 1, blow: 1, bank: 6, hs: 0.8, m: LUN.m, pull: 0.7, climb: 1, down: 0,           // Fahrt: siehe R.flight
  flow: 0, press: 0, force: 0, foc: 0, wide: 0, plate: 1, fl: 0, ship: 0, zoom: 1, from: 0, hand: false, s: null, dim: null, dq: 0, chk: null, gleit: null, // Anzeigen; s: Zustand in diesem Augenblick
};
const DEF = { play: true, rate: 1, t: 0, kind: 'hold', h: 2.5, V: 125, tail: 1, blow: 1, bank: 6, hs: 0.8, m: LUN.m, pull: 0.7, climb: 1, down: 0, flow: 0, press: 0, force: 0, foc: 0, plate: 1, fl: 0, ship: 0, zoom: 1, from: 0 };
const FKEYS = ['kind', 'h', 'V', 'tail', 'blow', 'bank', 'hs', 'm', 'pull', 'climb', 'down'], flOpt = o => { const q = {}; for (const k of FKEYS) q[k] = S[k]; if (q.kind !== 'wave') q.hs = Math.min(q.hs, 0.8); if (q.kind !== 'wave' && q.kind !== 'rest') q.hs = 0; return Object.assign(q, o || {}); };
let FL = null, FL_KEY = '', flHook = () => {}; const FLC = {};
const doFlight = o => { const k = JSON.stringify(o); return FLC[k] || (FLC[k] = R.flight(o)); };
function curFlight() { if (S.hand || S.kind === 'hold') return null; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = doFlight(o); flHook(); dirty = true; } return FL; }
// Stetiger Flug auf fester Höhe: alle Werte wie aus einer Fahrt
function holdState() { const t = R.trim(S.h, S.V, { fl: S.fl, tail: S.tail, m: S.m }), q = R.Q(S.V) * LUN.S; return { X: S.X || 0, Z: 0, y: S.h, vy: 0, th: t.al * DEG, q: 0, V: S.V, psi: 0, phi: 0, lev: t.D / LUN.T, fl: S.fl, bl: 0, de: t.de, ski: 0, al: t.al, L: t.CL * q, D: t.D, T: t.D, Pk: 0, Fw: 0, Dw: 0, LD: t.LD, CDi: t.CDi, hw: S.h, tip: 0, gust: 0, trim: t }; }
