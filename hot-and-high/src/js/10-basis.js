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
const COK = '#22c55e', CBAD = '#ff3b5c', COWN = '#d6246e', CGO = '#3d97ff', CAMB = '#f5b81f', CCAB = '#19b6c9';   // gut, schlecht, eigenes Flugzeug, Vergleich, Achtung, Kabine
/* ---------- Zustand ---------- */
// w … air: Flug (05-rechnen.js). cmp: zweites Flugzeug aus CMPS. sc: Szene ('field' Flugplatz, 'ports' Flughäfen im Vergleich, 'cabin' Kabinendruck).
// fit: was die Übersicht zeigt ('rwy' die Piste, 'path' den ganzen Flug). thr: Schubpfeile. ch: Kurve im Wertefeld. day, port: Szene ports. dir: Szene cabin. dest: Ziel
const DEF = {
  w: 66, oat: 10, wind: 0, rwy: '28', cs: 'go', turn: 0, air: 'lpb', cmp: 'none', sc: 'field', fit: 'rwy', night: false,
  rate: 2, play: true, from: ['go', 0], path: true, thr: false, slope: false, inst: 'none', ch: '', clouds: true, day: 'warm', port: 'LPB', lim8: false, dir: 'in', dest: 'LIM',
};
const CMPS = { sea: [{ air: 'sea', oat: 15 }, 'Sea level air'], cool: [{ oat: -5 }, 'At −5 °C'], hot: [{ oat: 20 }, 'At 20 °C'], light: [{ w: 56 }, '56 t'], two: [{ cs: 'go' }, 'Both engines'], calm: [{ wind: 0 }, 'No wind'] };
const S = Object.assign({ view: 'over', labels: true, t: 0, evT: 0, quiz: null, ac: null, gh: null }, DEF);
const OK_ = ['w', 'oat', 'wind', 'rwy', 'cs', 'turn', 'air'];
const oOf = () => { const o = {}; for (const k of OK_) o[k] = S[k]; return o; };
let FL = null, FG = null, FL_KEY = '', FL_N = 0;
const flHooks = [];
function flight() {
  const o = oOf(), k = JSON.stringify([o, S.cmp]); if (k === FL_KEY) return FL;
  FL = fly(o); FG = CMPS[S.cmp] ? fly(Object.assign({}, o, CMPS[S.cmp][0])) : null; FL_KEY = k; FL_N++; flHooks.forEach(h => h()); dirty = true; return FL;
}
// Länge der Zeitleiste je Szene in Sekunden: Flug, Anlauf auf der Säule, Kabinenflug (62 Minuten, 1 s = 1 min)
const PORTT = 62, flEnd = () => (S.sc === 'ports' ? PORTT : S.sc === 'cabin' ? 62 : FG && S.cs !== 'go' ? Math.max(FL.end, FG.end) : FL.end);
