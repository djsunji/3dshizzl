// Grundlagen: Hilfen, Zustand, Flug. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. Der Ursprung liegt bei Station X0 in der Rumpfmitte, das Flugzeug fliegt nach +x, rechts ist +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = CG.cl, smooth = CG.sm, lerp = CG.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), f2 = n => (Math.round(n * 100) / 100).toFixed(2), t1 = n => f1(n) + ' t', pc = n => f1(n) + ' %', sgn = n => (n < 0 ? '−' : '+');
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), phone = () => matchMedia('(max-width:820px)').matches;
const X0 = 33.5;

/* ---------- Zustand ---------- */
const DEF = { p: 36, m: 480, force: 1, gust: 0, arm: 0, mac: 0 };           // Reiter Balance: Schwerpunkt, Masse; force = Kraftpfeile, gust = Zeit seit dem Stoss, arm = Tanks nach Lage gefärbt
const S = Object.assign({ mode: 'flight', view: 'side', play: true, labels: true, t: 0, stop: 0, game: 0, card: 'env' }, DEF);
// Zwei Flüge: schwer (13 h, der Trimmtank ist beim Start nötig) und mittel (10 h 20, geht auch ohne)
const LOADS = {
  heavy: { zf: 340, zp: 36.5, fuel: 192, trim: 12, dur: 780 },
  medium: { zf: 340, zp: 37, fuel: 150, trim: 8, dur: 620 },
};
let CFG = Object.assign({ load: 'heavy', prog: 'fwd' }, LOADS.heavy), H = [], REFH = null;
function setFlight(o) { CFG = Object.assign({ load: 'heavy', prog: 'fwd', log: [] }, LOADS[o.load || 'heavy'], o); if (!CFG.log) CFG.log = []; CFG.log = CFG.log.map(e => e.slice()); H = CG.run(CFG); S.t = clamp(S.t, 0, CFG.dur); }
function command(v) { const t = Math.min(CFG.dur, Math.floor(S.t)); CFG.log = CFG.log.filter(e => e[0] < t); CFG.log.push([t, 'xf', v]); H = CG.run(CFG); }
// Zustand zur Zeit t, zwischen zwei Minuten gemischt
function at(t) { const i = clamp(Math.floor(t), 0, H.length - 1), a = H[i], b = H[Math.min(H.length - 1, i + 1)], k = t - i; if (k < 1e-6 || a === b) return a; const o = Object.assign({}, a), q = {}; for (const n of ['m', 'x', 'p', 'fuel', 'fl', 'tg', 'fwd', 'aft', 'ff', 'used', 'Lt']) o[n] = lerp(a[n], b[n], k); for (const id of CG.IDS) q[id] = lerp(a.q[id], b.q[id], k); o.q = q; o.t = t; return o; }
let F = null;
// Zustand für den Reiter Balance: gewählter Schwerpunkt und gewählte Masse
const balNow = () => { const f = CG.forces(S.m, S.p), l = CG.limits(S.m); return Object.assign({ m: S.m, p: S.p, x: CG.arm(S.p), fwd: l.fwd, aft: l.aft, tg: CG.target(S.m), st: CG.state(S.m, S.p) }, f); };
const clock = t => { const m = Math.round(t); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
