// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen EX-fach überhöht.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f100 = n => fmt(Math.round(n / 100) * 100);
const mmss = s => { const v = Math.max(0, Math.round(s)); return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX;             // ft → Bild
const hY = (x, z) => hM(x, z) / 1000 * EX;       // Gelände → Bild
const altS = h => h > 18000 ? 'FL' + Math.round(h / 100) : f100(h) + ' ft';

/* ---------- Zustand ---------- */
const DEF = { mode: 'show', ...DEFO, grid: false, traf: false, o2: false, rate: 'auto', play: true };
const S = { view: 'side', labels: true, t: 0, quiz: null, said: {}, cloud: true, ...DEF, ac: null };
let FL = null, FL_KEY = '';
const flHooks = [];
function flight() {
  if (S.mode === 'game') return FL;
  const o = {}; for (const k of OKEY) o[k] = S[k]; const key = OKEY.map(k => o[k]).join('|');
  if (key !== FL_KEY) { FL_KEY = key; FL = fly(o); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const flEnd = () => FL.n - 1;
function acAt(t) {
  const R = FL, A = R.A, f = clamp(t, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), u = R.n < 2 ? 0 : f - i, j = Math.min(R.n - 1, i + 1), a = { i };
  for (const k of KEEP) a[k] = lerp(A[k][i], A[k][j], u); a.hdg = w360(A.hdg[i] + w180(A.hdg[j] - A.hdg[i]) * u); a.mask = A.mask[i]; a.out = A.out[i]; a.drop = A.drop[i]; a.floor = A.floor[i]; a.mora = A.mora[i]; a.ph = R.PH[i]; a.g = Math.max(0, gFt(a.x, a.z)); a.t = f; return a;
}
const acUpdate = () => { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = acAt(S.t); };
