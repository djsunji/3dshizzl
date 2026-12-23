// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Reiter Billows und Ride (von aussen): 1 Einheit = 1 m, nichts überhöht. Reiter Jet und Ride (Schnitt): 1 Einheit = 10 km, Höhen 24-fach überhöht;
// der Strahl läuft immer nach +x, die Kaltluft liegt bei −z. Beim Oststrahl dreht sich dafür die Karte darunter.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = JS.cl, smooth = JS.sm, lerp = JS.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), f2 = n => n.toFixed(2), sg = (n, f) => (n < 0 ? '−' : n > 0 ? '+' : '') + (f || fmt)(Math.abs(n));
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', FLs = f => 'FL ' + String(Math.round(f / 10) * 10).padStart(3, '0');
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const DEF = {
  type: 'polar', core: 130, bend: 0, cut: -45, river: true, cat: false, trop: false, cir: false, sec: 'kt', probe: null,   // Reiter Jet
  shear: 24, lapse: -2, see: 'smoke', lvl: 'in', prof: false,                                                                  // Reiter Billows
  rc: 'fall', way: 'ask', seeR: 'smoke',                                                                                       // Reiter Ride
};
const S = Object.assign({ mode: 'jet', view: 'all', play: true, labels: true, quiz: null, tt: { billow: 0, ride: 0 } }, JSON.parse(JSON.stringify(DEF)));
const DUR = { billow: 42, ride: 56 };                                                                                          // Sekunden für einen Durchlauf der Zeitleiste (0 … 100)
let FJ = JS.field('polar', 130), LY = JS.layer(20, -2), RD = null, rdKey = '';
function calc() {
  FJ = JS.field(S.type, S.core); LY = JS.layer(S.shear, S.lapse); const c = JS.CASES[S.rc], k = [S.rc, S.way].join();
  if (k !== rdKey) { rdKey = k; RD = JS.ride(Object.assign({}, c, { act: S.way === 'ask' ? 'hold' : S.way })); }
}
calc();
const rNow = () => JS.rideAt(RD, S.tt.ride / 100);
const asking = () => S.mode === 'ride' && S.way === 'ask' && RD.dec && S.tt.ride / 100 >= RD.dec.u + 0.006;

/* ---------- Wellenrechnung: läuft in kleinen Stücken neben dem Bild und wird je Richardson-Zahl behalten ---------- */
const KHC = {}; let khCur = null;
const khRi = ri => Math.round(clamp(ri, 0.02, 0.32) * 50) / 50;
function khWant(ri) { const k = khRi(ri); khCur = KHC[k] || (KHC[k] = JS.khStart(k)); return khCur; }
function khWork(ms) { if (!khCur || khCur.out.length >= JS.KH.frames) return false; const t = performance.now(); let m = true; while (m && performance.now() - t < ms) m = JS.khAdvance(khCur); return m; }
