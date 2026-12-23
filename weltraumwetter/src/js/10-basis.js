// Grundlagen: Hilfen, Massstab, Zustand, Orte, Farben.
// Globus: 1 Einheit = 1000 km (Achsen wie in edto/). Höhen dreifach (Flugzeug, D-Schicht 75 km, F-Schicht 300 km, Polarlicht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371, HX = 3;
const clamp = cl, smooth = sm, lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new T.Vector3(x, y, z);
const hU = km => km / 1000 * HX, RF = RE + hU(HF2), RD = RE + hU(HD), RAC = RE + hU(11) + 0.02;
function posOf(ll, km, out) { const v = vOf(ll), r = RE + hU(km || 0); return (out || V(0, 0, 0)).set(v[0] * r, v[1] * r, v[2] * r); }
function frameOf(ll) {
  const p = ll[0] * DEG, l = ll[1] * DEG;
  return { up: V(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)), east: V(-Math.sin(l), 0, -Math.cos(l)), north: V(-Math.sin(p) * Math.cos(l), Math.cos(p), Math.sin(p) * Math.sin(l)) };
}
function dirOf(ll, tr) { const f = frameOf(ll); return f.north.multiplyScalar(Math.cos(tr * DEG)).addScaledVector(f.east, Math.sin(tr * DEG)); }

/* ---------- Zustand ---------- */
// layer: Karte über dem Globus (hf, tec, sci, none); f: Frequenz in MHz; com: Funkweg
const S = {
  mode: 'storm', view: 'sun', play: true, t: 0, labels: true,
  layer: 'hf', f: 8.9, way: 'nat', com: 'hf', xf: 1e-6, J: 0.02, kp: 2, dep: 0, utc: 13,
  place: 'ZRH', rx: 'l1', ts: 0, sc: 0.1, gutc: 13, gkp: 2,
  adv: 'flare', line: 'obs', quiz: false, qk: 0, qa: -1,
};
let ENV = QUIET;
function envNow() {
  if (S.mode === 'storm') return storm(nowH());
  if (S.mode === 'gnss') return { utc: S.gutc, xf: 1e-6, J: 0.02, kp: S.gkp, dep: 0, ts: S.ts, sc: S.sc, rad: 5 };
  if (S.mode === 'adv') return Object.assign({}, QUIET, { utc: advUtc(), kp: advKp() });
  return { utc: S.utc, xf: S.xf, J: S.J, kp: S.kp, dep: S.dep, ts: 0, sc: 0.1, rad: 5 };
}
const COL = { good: '#42e283', weak: '#ffc233', lost: '#ff5a66', escape: '#b9a2ff', mod: '#ffb02e', sev: '#ff3f5c' };
const HOW = { good: 'good', weak: 'weak', lost: 'lost: absorbed', escape: 'lost: above MUF' };
const hhmm = h => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
