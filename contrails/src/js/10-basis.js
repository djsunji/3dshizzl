// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, das Flugzeug steht im Ursprung und fliegt nach +x, die Luft zieht nach −x (Zeitlupe SLOW). Der Reiter Avoid hat
// eine eigene Szene: 1 Einheit = 10 km, Höhen gestreckt, im Reiseflug am stärksten (yFL in 50-strecke.js).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = CT.cl, smooth = CT.sm, lerp = CT.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), sg = (n, f) => (n < 0 ? '−' : n > 0 ? '+' : '') + (f || fmt)(Math.abs(n));
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C';
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);
const ageTxt = a => a < 1 ? a.toFixed(2) + ' s' : a < 10 ? a.toFixed(1) + ' s' : a < 119 ? Math.round(a) + ' s' : a < 3570 ? Math.round(a / 60) + ' min' : f1(a / 3600) + ' h';
const mTxt = m => m < 100 ? Math.round(m) + ' m' : m < 1000 ? Math.round(m / 10) * 10 + ' m' : f1(m / 1000) + ' km';

/* ---------- Zustand ---------- */
const DEF = {
  fl: 350, dev: 0, rhi: 60, ac: 'a321', fuel: 'jet', duo: false, wing: false, sky: 'none',   // Luft und Flugzeug; sky: none, distrail, front
  gnd: 'land', tau: 0.3, card: 'sac', day: false, lv: [360, 360, 360, 360, 360, 360], level: false,
};
const S = Object.assign({ mode: 'form', view: 'side', play: true, labels: true, tt: { form: 0, life: 0, climate: 50, avoid: 0 } }, JSON.parse(JSON.stringify(DEF)));
const DUR = { form: 12, life: 45, climate: 26, avoid: 24 };                                              // Sekunden für einen Durchlauf der Zeitleiste (0 … 100)
const SLOW = 0.3;
const airT = () => CT.isaT(S.fl * 100) + S.dev;
let ST = null, ST2 = null, stKey = '';                                                                  // Ergebnis für das Flugzeug und für das zweite daneben
function calc() {
  const k = [S.fl, S.dev, S.rhi, S.ac, S.fuel].join(); if (k === stKey) return; stKey = k;
  ST = CT.state({ fl: S.fl, t: airT(), rhi: S.rhi, ac: S.ac, fuel: S.fuel }); ST2 = CT.state({ fl: S.fl, t: airT(), rhi: S.rhi, ac: 'b732', fuel: S.fuel });
}
const T01 = () => S.tt[S.mode];
const parcelAge = () => Math.exp(lerp(Math.log(0.03), Math.log(30), S.tt.form / 100));                    // Reiter Formation: 0.03 bis 30 s
const lifeAge = () => Math.exp(lerp(Math.log(2), Math.log(18000), S.tt.life / 100));                      // Reiter Life: 2 s bis 5 h
const lifeT = a => (Math.log(a) - Math.log(2)) / (Math.log(18000) - Math.log(2)) * 100;
const formT = a => (Math.log(a) - Math.log(0.03)) / (Math.log(30) - Math.log(0.03)) * 100;
const hourNow = () => S.tt.climate / 100 * 24;
