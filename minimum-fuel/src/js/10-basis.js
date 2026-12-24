// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben, Höhen EX-fach überhöht. Beide Welten (Alpen, Ostküste) liegen um den Nullpunkt, nur eine ist sichtbar.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8, FTM = 0.3048;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const flT = ft => ft >= 10000 ? S.w === 'A' ? 'FL' + String(Math.round(ft / 1000) * 10) : fmt(Math.round(ft / 500) * 500) + ' ft' : fmt(Math.round(ft / 100) * 100) + ' ft';
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const COARSE = matchMedia('(pointer: coarse)').matches, phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX, hY = (x, z) => S.w === 'A' ? hM(x, z) / 1000 * EX : 0;
// Farben: überall gleich (Säulen, Kurve, Schilder)
const COL = { ok: '#3ddc7f', min: '#ffc233', may: '#ff4656', off: '#9aa6b5', res: '#f0a020', fuel: '#36b8f0' }, AC = { ZRH: '#2a78d6', BSL: '#1baf7a', MXP: '#b65ad8', JFK: '#2a78d6', BOS: '#1baf7a' };
const ST = { normal: ['green', 'Normal', 'Two ways out or more'], commit: ['blue', 'Committed', 'One airport left, time in hand'], min: ['amber', 'MINIMUM FUEL', 'One airport left, no room for delay'], may: ['red', 'MAYDAY FUEL', 'Landing below final reserve'] };

/* ---------- Zustand ---------- */
const DEF = Object.assign({ w: 'A', rate: 60, play: true, storm: true, fog: true }, DEFP);
const S = Object.assign({ view: 'over', quiz: null, t: 0, from: 0, game: false, said: '' }, DEF);
const PKEY = Object.keys(DEFP); let GAME = null, X = null;
const plan = () => S.w === 'N' ? PLN : getPlanA(S);
// Treibstoff als Text: aus Minuten in kg oder lb, gerundet
const amt = m => { const P = plan(), r = P.unit === 'kg' ? 10 : 100; return fmt(Math.round(Math.max(0, m) * P.per / r) * r) + ' ' + P.unit; };
const clock = t => S.w === 'N' ? (() => { const m = Math.floor(19 * 60 + t + 1e-6); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); })() : (t < 0 ? '−' : '+') + Math.floor(Math.abs(t)) + ' min';
// Lage im Augenblick; im Trainer kommt der Treibstoff aus dem Spiel, geflogen wird die Rennbahn
function step() {
  if (S.game) { const g = GAME.g, P = getPlanA({ ...DEFP, hold: 999 }), s = stateAt(P, GAME.t), fob = GAME.fob, R = P.ports.map(q => { const need = T0[q.k], shut = g.shut.includes(q.k), left = fob - need; return { k: q.k, n: q.n, x: q.x, z: q.z, need, shut, left, ok: !shut && left >= FRF }; }); X = Object.assign(s, { fob, R, done: false }, judge(R, FRF)); return; }
  X = stateAt(plan(), S.t);
}
