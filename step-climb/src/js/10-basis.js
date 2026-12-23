// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Drei Bilder: Reiter Level (1 Einheit = 1 m, Abstände der Flugflächen verkleinert), Ridge (Landschaft der Sparsamkeit), Route und Fly (Schnitt über der Karte).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = SC.cl, smooth = SC.sm, lerp = SC.mix, R = SC.R;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), sg = (n, f) => (n < 0 ? '−' : n > 0 ? '+' : '') + (f || fmt)(Math.abs(n)), t10 = n => fmt(Math.round(n / 10) * 10);
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
const DEF = {
  fl: 360, how: 'hold', dir: 'w', M: 0.85, dT: 0, jet: 0, card: 'pen',                                    // Reiter Level
  path: 'step',                                                                                           // Reiter Ridge: fix, step, cc, all
  plan: 'step', on: '', legs: [340, 340, 360, 360, 380, 380], col: true,                                  // Reiter Route; on: wind, warm, tfc (mit Komma)
  sc: 'calm',                                                                                             // Reiter Fly
};
const S = Object.assign({ mode: 'level', view: 'all', play: false, labels: true, tt: { level: 0, ridge: 0, route: 0, fly: 0 } }, JSON.parse(JSON.stringify(DEF)));
const DUR = { level: 26, ridge: 22, route: 30, fly: 80 };                                                 // Sekunden für den ganzen Flug
const mass = () => lerp(SC.M0, SC.M1, S.tt[S.mode] / 100), tOfM = m => clamp((SC.M0 - m) / (SC.M0 - SC.M1) * 100, 0, 100);
const flags = s => ({ wind: /wind/.test(s), warm: /warm/.test(s), tfc: /tfc/.test(s) });

/* ---------- Reiter Level: Flächen, Wind darüber, Abzug ---------- */
const jetAt = fl => S.jet * Math.exp(-Math.pow((fl - 395) / 34, 2)), LV = () => S.dir === 'w' ? SC.FLS : S.dir === 'e' ? SC.FLE : SC.FLO;
let Q = null, qKey = '';
function calc() {   // Ergebnis für Masse, Mach, Temperatur und Wind: OPT, MAX, beste Höhe mit Wind, Abzug je Fläche
  const m = mass(), k = [m.toFixed(2), S.M, S.dT, S.jet, S.dir].join(); if (k === qKey) return Q; qKey = k; const o = { M: S.M, dT: S.dT }, op = SC.opt(m, o), mx = SC.max(m, o), bw = S.jet ? SC.opt(m, o, jetAt) : op, at = fl => { const s = SC.st(m, fl, Object.assign({ w: jetAt(fl) }, o)); s.pen = (1 - s.srg / bw.v) * 100; return s; };
  Q = { m, o, opt: op.fl, max: mx.fl, by: mx.by, bw: bw.fl, at, lv: LV().map(at) }; Q.lv.forEach(s => { s.ok = s.fl <= mx.fl + 0.01; }); return Q;
}
// Stufen: auf die nächste Fläche, sobald sie gleich gut ist wie die jetzige
function stepLevel() { const q = calc(), L = q.lv.filter(s => s.ok); return L.reduce((a, s) => s.pen < a.pen ? s : a, L[0]).fl; }
const ownFL = () => S.how === 'cc' ? Math.min(calc().bw, calc().max) : S.fl;
