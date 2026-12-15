// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Startrichtung (Piste 27, x = 0 am Pistenanfang), y = oben, z = rechts in Startrichtung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const fm = n => fmt(n) + ' m';
const kt = n => Math.round(n) + ' kt';
const pct = n => (n < 0 ? '−' : '') + Math.abs(n * 100).toFixed(1) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = PERF, R0 = P.RWY, DL = P.DECL;

/* ---------- Pistenplan (m ab dem Anfang der Piste 27) ---------- */
const RW = {
  L: R0.len, W: R0.w, H: R0.w / 2, thr: R0.dt,            // Piste, Breite, versetzte Schwelle 27
  stop: R0.len + R0.stop, clear: R0.len + R0.clear,       // Ende der Stopway und des Clearway
  resa: R0.len + R0.stop + R0.resa,                       // Ende des Sicherheitsstreifens (RESA)
  clW: 76,                                                // Clearway: halbe Breite (mindestens 152 m breit)
  twZ: -190,                                              // Rollweg parallel links
  obs: { x: 6000, z: 55, hill: 46, mast: 33 },            // Hügel mit Sendemast in der Abflugachse: Spitze 79 m = 260 ft über der Piste
};
const OBS_TOP = RW.obs.hill + RW.obs.mast;

/* ---------- Zustand ---------- */
const S = {
  mode: 'to', play: true, t: 0, view: 'all', speed: 1,
  sc: 'go', v1: 'bal', cl: 'oei', net: true, dom: true, ld: 'demo',
  labels: true, decl: true,
  c: P.defaults(), lm: 73500, lwind: 0, lwet: false,
};
S.c.m = 83000;
// Farben im Bild und in den Grafiken
const C = { tora: '#1d6fe0', asda: '#e8a10c', toda: '#16a34a', lda: '#7c3aed', aeo: '#1d6fe0', oei: '#e8590c', stop: '#e0364b', air: '#16a34a', ok: '#16a34a', bad: '#e0364b',
  s1: '#7c3aed', s2: '#1d6fe0', s3: '#0e9f9a', s4: '#16a34a', net: '#e0364b', own: '#d6246e' };
