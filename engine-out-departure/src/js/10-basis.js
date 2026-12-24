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
const COK = '#22c55e', CBAD = '#ff3b5c', CSID = '#3d97ff', CEO = '#f5b81f', CDEV = '#c084fc', COWN = '#d6246e', CGO = '#8fc1ff', CTWO = '#cbd5e1';   // frei, Gelände zu nah, SID, Engine-Out-Weg, Abzweigpunkt, eigenes Flugzeug, Vergleich, beide Triebwerke
/* ---------- Zustand ---------- */
// w, oat, wind, fail, rt, bank, acc: Flug (05-rechnen.js); cmp: zweites Flugzeug aus CMPS; zone: Hinderniszone am Boden; net: Netto-Flugweg; taws: Gelände nach Höhe
// gefärbt; lines: beide Wege am Boden; dev: Abzweigpunkt; inst: Anzeige oben links; ch: Kurve im Wertefeld
const DEF = {
  w: 78, oat: 25, wind: 0, fail: 0, rt: 'proc', bank: 25, acc: 0, cmp: 'none',
  rate: 4, play: true, from: ['fail', -4], zone: false, net: false, taws: false, lines: true, dev: false, path: true, inst: 'nd', ch: '', clouds: true, wideFit: false,
};
const CMPS = { all: [{ fail: 99, rt: 'sid' }, 'Both engines'], eo: [{ rt: 'eo' }, 'Engine-out route'], sid: [{ rt: 'sid' }, 'SID, one engine'], plan: [{ bank: 25, acc: 0, wind: 0 }, 'As planned'], light: [{ w: 62 }, '62 t'], cool: [{ oat: 0 }, '0 °C'] };
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, mode: 'show', ac: null, gh: null }, DEF);
const OK_ = ['w', 'oat', 'wind', 'fail', 'rt', 'bank', 'acc'];
const oOf = () => { const o = {}; for (const k of OK_) o[k] = S[k]; return o; };
let FL = null, FG = null, FL_KEY = '', FL_N = 0, U = null;      // U: selbst geflogener Flug (65-uebung.js)
const flHooks = [];
function flight() {
  const o = oOf(), k = JSON.stringify([o, S.cmp]); if (k === FL_KEY) return FL;
  FL = fly(o); FG = CMPS[S.cmp] ? fly(Object.assign({}, o, CMPS[S.cmp][0])) : null; FL_KEY = k; FL_N++; flHooks.forEach(h => h()); dirty = true; return FL;
}
const flEnd = () => FL.end;
