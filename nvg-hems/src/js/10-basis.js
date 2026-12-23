// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const ftm = m => fmt(m / FTM / 10) + (Math.round(m / FTM / 10) ? '0' : '') + ' ft';
const mlxT = e => (e >= 10 ? fmt(e) : e >= 1 ? e.toFixed(1) : e.toFixed(2)) + ' mlx';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// look: 'eye' blosses Auge, 'nvg' Brille (im Cockpit als Kreis von 40°), 'split' beides nebeneinander, 'day' derselbe Ort am Tag
const DEF = {
  kind: 'mission', react: 'norm', view: 'pilot', look: 'nvg', from: 0, rate: 1, play: true, zoom: 1,
  phase: 1, el: 45, az: 215, cl: 0,             // Mond: Anteil, Höhe, Richtung (Grad, aus der er scheint); Wolken
  phos: 'green', cab: true, sun: false, srch: true, land: 'auto', flut: true,   // cab: NVIS-taugliches Cockpitlicht; land: Landescheinwerfer; flut: Licht der Feuerwehr
  ov: '', yaw: 0, pitch: 0, scan: false, dead: 0, flip: 0, lab: 'tube', cut: 0,   // ov: Überlagerungen (path wire area); dead: ausgefallene Röhren
  pilots: 2, base: 2500, vis: 8000, daz: false, deadMan: false, auto: false, scT: 0,   // deadMan: Röhren von Hand gewählt; auto: Brille wird beim Start im Dunkeln heruntergeklappt
};
const S = Object.assign({ labels: true, t: 0, quiz: null, hand: false, site: 'deck', hw: 5, st: null, wipe: 0.5 }, DEF, { night: true });
let FL = null, FL_KEY = '';
const flHooks = [];
function curFlight() { if (S.hand) return FL; const k = S.kind + '|' + S.react; if (k !== FL_KEY) { FL_KEY = k; FL = flight({ kind: S.kind, react: S.react }); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.last;
const groundY = () => 0, LAMPQ = [];                 // LAMPQ: Lampen der übernommenen Teile, siehe 36-lampen.js
const has = w => (' ' + S.ov + ' ').includes(' ' + w + ' '), setOv = (w, on) => { const L = S.ov.split(' ').filter(x => x && x !== w); if (on) L.push(w); S.ov = L.join(' '); };
const townMlx = () => { const p = S.st; if (!p) return 0; const d = Math.hypot(p.x - 330, p.z); return 6 * Math.exp(-Math.pow(d / 1300, 2)) + 0.25 * Math.exp(-d / 5000); };
const luxNow = () => lux({ phase: S.phase, el: S.el, cl: S.cl, town: townMlx() });
const inLab = () => S.kind === 'lab', inCab = v => (v || S.view) === 'pilot';
