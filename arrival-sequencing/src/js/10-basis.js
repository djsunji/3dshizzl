// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben, Höhen EX-fach überhöht.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const flT = ft => ft >= 7000 ? 'FL' + String(Math.round(ft / 100)).padStart(3, '0') : fmt(Math.round(ft / 100) * 100) + ' ft';
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, minT = s => Math.round(s / 60) + ' min';
const COARSE = matchMedia('(pointer: coarse)').matches, phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX, hY = (x, z) => hM(x, z) / 1000 * EX;
// Farben der drei Ströme, überall gleich (Wege, Schilder, Lotsenschirm, Zeitleiste)
const SC = { E: '#2a78d6', S: '#eb6834', W: '#1baf7a' }, COL = { bad: '#ff4656', ok: '#3ddc7f', warn: '#ffc233' };

/* ---------- Zustand ---------- */
const DEF = { dem: 34, mix: 'm', sep: 3, wind: 0, tbs: false, order: 'fcfs', meth: 'vec', spd: true, ev: '', prof: 'steady', gapL: true, wake: false, fog: false, fk: 'dw', stk: '', rate: 10, play: true };
const S = Object.assign({ view: 'over', quiz: null, t: 0, from: 0, foc: 0, game: false }, DEF);
const PKEY = ['dem', 'mix', 'sep', 'wind', 'tbs', 'order', 'meth', 'spd', 'ev', 'prof']; let PL = null, plK = '', G = null;
function getPlan() { const k = PKEY.map(q => S[q]).join('|'); if (k !== plK) { plK = k; const o = {}; for (const q of PKEY) o[q] = S[q]; PL = plan(o); } return PL; }
// Flotte im Bild zum aktuellen Zeitpunkt, je Bild einmal gerechnet
let FL = [], GP = [];
function fleetStep() { const P = getPlan(); if (S.game) { FL = gFleet(G); GP = []; const L = FL.filter(p => p.ph === 4 && p.g < 24).sort((a, b) => a.g - b.g); for (let i = 1; i < L.length; i++) GP.push({ a: L[i - 1], b: L[i], nm: L[i].g - L[i - 1].g, req: reqNm(L[i - 1].ty, L[i].ty, 3) }); } else { FL = fleetAt(P, S.t); GP = gaps(P, FL); } }
// Platz in der Reihe: alle, die noch nicht gelandet sind
const seqNo = sta => S.game ? FL.filter(p => p.sta <= sta).length : getPlan().Q.reduce((n, a) => n + (a.sta > S.t && a.sta <= sta && !(a.again && S.t < a.again.sta) ? 1 : 0), 0);
const focP = () => FL.find(p => p.id === S.foc) || null;
// Welches Flugzeug zeigt das Bild? Art → das passende im Augenblick
const PICK = {
  dw: L => L.filter(p => p.ph === 2 && p.g < 34)[0] || L.filter(p => p.ph >= 2)[0], final: L => { const F = L.filter(p => p.ph === 4 && p.g > 1.5); return F[1] || F[0]; }, hold: L => { const F = L.filter(p => p.ph === 1); return F[F.length - 1]; }, stack: L => L.filter(p => p.ph === 1)[0],
  ga: L => L.find(p => p.a.ga), emg: L => L.find(p => p.a.prio), in: L => L.find(p => p.ph === 0 && p.late > 60), heavy: L => { const F = L.filter(p => p.ph === 4); for (let i = 1; i < F.length; i++) if (WAKE[TYPES[F[i - 1].ty].cat][TYPES[F[i].ty].cat] > 3 && F[i].g > 2) return F[i]; return F[1]; },
};
function refocus(force) { if (!force && focP()) return; const p = (PICK[S.fk] || PICK.dw)(FL) || FL.find(q => q.ph >= 1) || FL[0]; S.foc = p ? p.id : 0; }
const remLose = p => { const a = p.a, t = S.t; if (S.game || p.q !== a || !a.sp) return 0; let d = a.D; d -= a.sp.d1 * clamp((t - a.t0) / (a.tF - a.t0), 0, 1); if (a.sp.hold) d -= clamp(t - a.tF, 0, a.sp.hold); if (p.ph >= 3) d = 0; return Math.max(0, d); };
