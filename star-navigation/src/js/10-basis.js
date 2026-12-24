// Grundlagen: Hilfen, Zustand, Farben. Globus: 1 Einheit = 1000 km, x zu 0° N 0° O, y zum Nordpol. Himmel: x Ost, y oben, z Süd.
// Bühnen: globe (Erde), sky (Himmel über einem Beobachter), deck (C-130), eye (Blick durch das Okular, 2D), sheet (Zeichenblatt), sr (SR-71).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, PI = Math.PI, RE = 6.371;
const clamp = cl, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z), f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), f0 = n => String(Math.round(n)).replace('-', '−');
const phone = () => matchMedia('(max-width:820px)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- Zustand ---------- */
const PLACES = { sea: ['Pacific, 31° N 142° W', [30.53, -141.89]], pole: ['North Pole', [89.9, 0]], eq: ['Equator, 90° W', [0, -90]], zrh: ['Zürich', [47.46, 8.55]], cape: ['Cape Town', [-33.97, 18.6]] };
// t: Stunden seit 15.1.2027 0000 UTC. show: was auf dem Globus gezeichnet wird. st: die drei Sterne für den Standort
const TREF = 8.5, BASE = {
  mode: 'sky', view: 'look', t: TREF, play: false, place: 'sea', sel: 'Sirius', show: 'gp', lines: true, guide: '', trail: 0, rev: false, band: false, tri: false, pole: false,
  st: 'set', n: 3, move: true, cor: true, watch: 0, bias: 0, avg: true, truth: false, step: 9,
  fh: 0, fixes: true, sh: 'hold', att: 'level', cut: true, sun: 14,
};
const S = Object.assign({ labels: true, quiz: null, ll: PLACES.sea[1].slice(), az: 178, st0: 0 }, BASE);
// Auswahl der drei Sterne: gut verteilt, dicht beisammen, nur zwei
const SETS = { set: ['Regulus', 'Rigel', 'Capella'], near: ['Procyon', 'Sirius', 'Rigel'], flat: ['Capella', 'Sirius', 'Rigel'], own: ['Pollux', 'Sirius', 'Capella'] };
const STC = ['#5ad1ff', '#ff7cc0', '#a6e34a'], COL = { star: '#ffd34d', me: '#3ddc97', dr: '#ff9d3c', fix: '#3ddc97', zen: '#c9d6ea', aries: '#7fa8ff', sha: '#c58bff', dec: '#3ddc97', gha: '#ffd34d', true: '#ffffff' };
const starOf = n => STERNE[n in NAVST ? NAVST[n] : MEHR[n]], sel3 = () => SETS[S.st].slice(0, S.n);
const sceneOf = v => ({ look: 'sky', dome: 'sky', globe: 'globe', route: 'globe', deck: 'deck', sextant: 'deck', roof: 'deck', eye: 'eye', sheet: 'sheet', tilt: 'sheet', sr: 'sr', tracker: 'sr' })[v];
function ballOf(ll, h) { const v = vOf(ll), r = RE + (h || 0); return V(v[0] * r, v[1] * r, v[2] * r); }
function frameOf(ll) { const la = ll[0] * DEG, lo = ll[1] * DEG; return { up: V(...vOf(ll)), n: V(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)), e: V(-Math.sin(lo), 0, -Math.cos(lo)) }; }
const dirOf = (az, h, r) => V(cosD(h) * sinD(az) * r, sinD(h) * r, -cosD(h) * cosD(az) * r);
const FR = [fly(false), fly(true)], run = () => FR[S.fixes ? 1 : 0];
/* ---------- Was gerade gilt ---------- */
let cur = null;
function updCur() {
  const fl = S.mode === 'flight' ? at(run(), S.fh) : null; if (fl) S.t = FLT.t0 + S.fh; const ll = fl ? fl.P : S.ll, gp = gpOf(starOf(S.sel), S.t), a = altAz(ll, gp);
  cur = { ll, fl, gp, h: a.h, z: a.z, sun: gpOf(sunEq(S.t), S.t), gst: gst(S.t) };
}
const haOf = (n, ll, t) => altAz(ll || S.ll, gpOf(starOf(n), t === undefined ? S.t : t));
