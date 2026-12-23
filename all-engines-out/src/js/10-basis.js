// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, COARSE = matchMedia('(pointer: coarse)').matches;
const clamp = clampN, lerp = mixN, fmt = n => F0(n);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)
const COK = '#22c55e', CBAD = '#ff3b5c', CRL = '#3d97ff', CLOSE = '#f2a516', CGEAR = '#c084fc', COWN = '#d6246e', CGO = '#8fc1ff';   // Green Dot, Problem, 280 kt, Höhe abbauen, Fahrwerk, eigenes Flugzeug, Vergleich
/* ---------- Zustand ---------- */
// k, nm, brg, fl, ft, w, ws, wd, spd, lose, delay, go, sea, fuel: Lage und Technik (05-rechnen.js); cmp: zweites Flugzeug aus CMPS;
// ring: Reichweite am Boden; cone: nötige Höhe als Ringe in der Luft; cut: Blick auf Hydraulik und Strom; inst: Anzeige oben links; ch: Kurve im Wertefeld
const DEF = {
  k: 'crz', nm: 65, brg: 78, fl: 350, ft: 3000, w: 70, ws: 0, wd: 350, spd: 'std', lose: 'auto', delay: 0, go: 'land', sea: 'par', fuel: false, cmp: 'none',
  rate: 4, play: true, from: ['fo', 0], ring: false, cone: false, path: true, keys: true, cut: false, inst: 'pfd', ch: '', clouds: true, swell: false,
};
const CMPS = { gd: [{ spd: 'gd' }, 'Green dot all the way'], std: [{ spd: 'std' }, '280 kt to FL200'], heavy: [{ w: 88 }, '88 t'], light: [{ w: 55 }, '55 t'], calm: [{ ws: 0 }, 'No wind'], now: [{ delay: 0 }, 'Turns at once'], land: [{ go: 'land', lose: 'auto' }, 'Uses the height'] };
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, mode: 'show', ac: null, gh: null }, DEF);
const OK_ = ['k', 'nm', 'brg', 'fl', 'w', 'ws', 'wd', 'spd', 'lose', 'delay', 'go', 'sea', 'fuel'];
const oOf = () => { const o = {}; for (const k of OK_) o[k] = S[k]; if (S.k === 'dep') o.ft = S.ft; return o; };
let FL = null, FG = null, FL_KEY = '', FL_N = 0, U = null;      // U: selbst geflogener Flug (65-uebung.js)
const flHooks = [];
function flight() {
  const o = oOf(), k = JSON.stringify([o, S.cmp]); if (k === FL_KEY) return FL;
  FL = fly(o); FG = CMPS[S.cmp] ? fly(Object.assign({}, o, CMPS[S.cmp][0])) : null; FL_KEY = k; FL_N++; flHooks.forEach(h => h()); dirty = true; return FL;
}
const flEnd = () => FL.end;
