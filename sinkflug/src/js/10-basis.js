// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen EX-fach überhöht, damit der flache Sinkflug zu sehen ist.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 2.2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f50 = n => fmt(Math.round(n / 50) * 50), f100 = n => fmt(Math.round(n / 100) * 100);
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX;             // ft → Bild
const hY = (x, z) => hM(x, z) / 1000 * EX;       // Gelände → Bild
const altS = h => h > 10050 ? 'FL' + Math.round(h / 100) : f10(h) + ' ft';   // über 10,000 ft als Flugfläche

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'idle',                                   // idle (Rechenkern), geo (fester Winkel), vs (feste Sinkrate), game (selbst fliegen)
  fl: 350, cas: 300, m: 70, w: 0, tw: 0, tod: 'auto', high: 'none', low: 'vs', ai: 0, rt: 'std', cut: 0,
  ang: 3, gs: 420, alt: 3000, at: 10, lvl: 0, vs: 2000, past: 8,      // geo und vs; lvl: waagrechtes Stück vor dem Ziel (NM)
  plan: true, tri: false, min: false, wins: '', gpv: false, falseGp: false, tick: false, cloud: false, taws: false, rate: 20, play: true,
};
const S = { view: 'side', labels: true, t: 0, from: 130, quiz: null, said: {}, ...DEF, ac: { x: 0, z: 0, h: 35000, d: 130, s: 0, cas: 264, tas: 449, gs: 449, vs: 0, hdg: 0, bank: 0, g: 0, sb: 0, gear: 0, conf: 0, ang: 0, i: 0, ph: 'crz', idle: 0, dh: 0 } };
let FL = null, FL_KEY = '';
const flHooks = [], FK_ = ['mode', 'fl', 'cas', 'm', 'w', 'tw', 'tod', 'high', 'low', 'ai', 'rt', 'cut', 'ang', 'gs', 'alt', 'at', 'lvl', 'vs', 'past'];
function flight() {
  if (S.mode === 'game') return FL;
  const k = FK_.map(q => S[q]).join('|');
  if (k !== FL_KEY) {
    FL_KEY = k; const o = {}; for (const q of FK_) o[q] = S[q];
    if (S.mode === 'geo') { o.at = S.at + S.lvl; FL = flyGeo({ ...o, past: S.lvl + 0.5 }); } else if (S.mode === 'vs') { FL = flyVs({ ...o, tod: S.tod === 'auto' ? S.at + (S.fl * 100 - S.alt) / S.vs * S.gs / 60 : S.tod, end: S.alt }); } else FL = fly(o);
    flHooks.forEach(f => f(FL)); dirty = true;
  }
  return FL;
}
const flEnd = () => FL.n - 1;
function acAt(t) {
  const R = FL, f = clamp(t, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), u = R.n < 2 ? 0 : f - i, j = Math.min(R.n - 1, i + 1), m = k => lerp(R.A[k][i], R.A[k][j], u), s = m('s'), p = RT[R.o.rt].at(s);
  return { x: p.x, z: p.z, hdg: p.hdg, bank: clamp(p.turn * 9, -28, 28), s, h: m('h'), d: lerp(R.D[i], R.D[j] > R.D[i] ? R.D[i] : R.D[j] < R.D[i] - 5 ? R.D[i] : R.D[j], u), cas: m('cas'), tas: m('tas'), gs: m('gs'), vs: R.A.vs[i], ang: R.A.ang[i], thr: R.A.thr[i], sb: R.A.sb[i], gear: R.A.gear[i], conf: R.A.conf[i], ph: R.PH[i], idle: R.IDLE[i], dh: R.DH[i], i, g: Math.max(0, gFt(p.x, p.z)) };
}
const tAt = d => { let i = 0; while (i < FL.n - 1 && FL.D[i] > d) i++; return i; };   // Zeit (s), wenn noch d NM bleiben
