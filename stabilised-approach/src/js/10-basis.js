// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)
const COK = '#22c55e', CBAD = '#ff3b5c', CGA = '#3d97ff', COWN = '#d6246e', CGO = '#8fc1ff';   // stabil, nicht stabil, Durchstarten, eigenes Flugzeug, Vergleich

/* ---------- Zustand ---------- */
// scn: Situation aus SCN; cu: eigene Werte darüber; ga: Höhe (ft) des Durchstartens oder null; pit, flp, gr, late, stop, push, turn: Technik;
// cmp: zweites Flugzeug (norm = Durchstarten nach Verfahren, cont = fliegt weiter); imc: Tor 1,000 statt 500 ft; ois: Hindernisfläche im Fehlanflug
const DEF = {
  scn: 'good', cu: null, eng: 2, ga: null, pit: 0, flp: 'one', gr: true, late: 0, stop: false, push: 0, turn: false, cmp: 'none', imc: false,
  rate: 2, play: true, from: ['go', 0], ois: false, tube: true, gates: true, gt: 1000, da: false, chk: true, felt: false, clouds: true, inst: true,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, evT: 0, quiz: null, mode: 'show', ac: null, gh: null, low: false, ceil: 1500 }, DEF);
const oOf = () => Object.assign({}, SCN[S.scn].o, S.cu || {}, { eng: S.eng, imc: S.imc || !!SCN[S.scn].o.imc });
const gOf = () => (S.ga === null ? null : { agl: S.ga, pitch: S.pit || 0, flaps: S.flp, gear: S.gr, late: S.late, stop: S.stop, push: S.push, turn: S.turn, long: 95 });
let FL = null, FG = null, FL_KEY = '', FL_N = 0;
const flHooks = [];
// Eigener Flug und Vergleich; «drill» und «decide» liefern ihren Flug selber (65-uebung.js)
function setFlight(f, g, key) { FL = f; FG = g; FL_KEY = key; FL_N++; flHooks.forEach(h => h()); dirty = true; }
function flight() {
  if (S.mode !== 'show') return FL; const o = oOf(), g = gOf(), k = JSON.stringify([o, g, S.cmp]); if (k === FL_KEY) return FL;
  const f = fly(o, g); let gh = null; if (g && S.cmp === 'norm') gh = fly(o, { agl: S.ga, long: 95 }); else if (g && S.cmp === 'cont') gh = fly(o, null); else if (g && S.cmp === 'two') gh = fly(Object.assign({}, o, { eng: 2 }), { agl: S.ga, long: 95 });
  setFlight(f, gh, k); return FL;
}
const flEnd = () => FL.end;
