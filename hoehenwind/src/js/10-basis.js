// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 100 km, x nach Osten, z nach Süden (Lambert-Karte). Höhen 200-fach überhöht, die Abweichung einer
// Druckfläche von ihrer Normhöhe nochmals dreifach (sonst wäre das Relief kaum zu sehen).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const sgn = (n, d) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(d || 0);
const degC = t => (Math.round(t) < 0 ? '−' : Math.round(t) > 0 ? '+' : '') + Math.abs(Math.round(t)) + ' °C';
const ftS = n => fmt(Math.round(n / 100) * 100) + ' ft';
const flS = n => 'FL' + String(Math.round(n)).padStart(3, '0');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Massstab ---------- */
const VK = 2, EX = 3;                                                   // Einheiten je km Höhe, Überhöhung des Reliefs
const Yz = (p, z) => VK * (WX.isaZ(p) + EX * (z - WX.isaZ(p))) / 1000;  // Höhe z (m) der Druckfläche p → Bild
const X3 = x => x / 100, Z3 = n => -n / 100;
const BX0 = X3(WX.X0), BX1 = X3(WX.X1), BZ0 = Z3(WX.N1), BZ1 = Z3(WX.N0);

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'surf', scn: 'wave', lv: 300, stack: false, col: 'height', wind: 'flow', isot: false, forces: false,
  px: 0, pn: 0, l0: 850, l1: 300, cols: false, mast: true,
  lon: -8, tube: true, cat: false, cirrus: false, sect: true, strat: false, iso: 'both',
  route: 'low', view: 'all',
};
const S = Object.assign({ play: true, t: 0, labels: true, quiz: null }, DEF);
const lvOf = p => WX.LEVELS.find(l => l.p === p) || WX.LEVELS[3];
const lvS = p => p + ' hPa · ' + flS(lvOf(p).fl);
let F = WX.build(S.scn);
const FCACHE = { wave: F };
function setField() { F = FCACHE[S.scn] || (FCACHE[S.scn] = WX.build(S.scn)); }
// Schnitt durch das Feld auf einer Druckfläche (Gitter der Karte)
const SL = {};
function slice(p) {
  const key = F.key + p; if (SL[key]) return SL[key];
  const k = clamp(WX.kOf(p), 0, WX.NP - 1.001), i = Math.floor(k), a = k - i, o = { p };
  for (const m of ['Z', 'T', 'U', 'V']) { const A = F[m], R = new Float32Array(WX.SZ), b = i * WX.SZ, c = b + WX.SZ; for (let q = 0; q < WX.SZ; q++) R[q] = A[b + q] * (1 - a) + A[c + q] * a; o[m] = R; }
  o.K = new Float32Array(WX.SZ); o.mn = 1e9; o.mx = -1e9;
  for (let q = 0; q < WX.SZ; q++) { o.K[q] = Math.hypot(o.U[q], o.V[q]) * WX.KTS; o.mn = Math.min(o.mn, o.Z[q]); o.mx = Math.max(o.mx, o.Z[q]); }
  return SL[key] = o;
}
const zAt = (p, x, n) => WX.bil(slice(p).Z, 0, x, n);
const P3 = (p, x, n, dy) => V(X3(x), Yz(p, zAt(p, x, n)) + (dy || 0), Z3(n));
const ll = (lon, lat) => WX.proj(lon, lat);
const inside = (x, n, m) => x > WX.X0 + m && x < WX.X1 - m && n > WX.N0 + m && n < WX.N1 - m;
