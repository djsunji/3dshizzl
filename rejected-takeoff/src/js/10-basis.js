// Grundlagen: Hilfen, Pistenplan und Zustand. Die Rechnungen stehen in 06-rto.js und startschub/src/js/05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Startrichtung (Piste 27, x = 0 am Anfang der Piste), y = oben, z = rechts davon.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const tons = m => (m / 1000).toFixed(1);
const phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Pistenplan (m ab dem Anfang der Piste 27) ---------- */
const RW = { L: RT.RWY.len, W: RT.RWY.w, H: RT.RWY.w / 2, thr: 0, stop: RT.RWY.len, clear: RT.RWY.len + RT.RWY.clear, resa: RT.RWY.len + 240, clW: 76, twZ: -190 };
// Hügel und Dörfer der Landschaft (für startschub/src/js/20-szene.js)
const HILL = { x: RT.OBX, z: 40, h: 46 }, HILLV = [6100, 1350];
const VIL0 = { birch: { x: HILLV[0], z: HILLV[1], big: 60 }, hof: { x: 2700, z: 1250, big: 34 }, moos: { x: 21000, z: 0, big: 80 }, erl: { x: -7408, z: 0, big: 50 }, riet: { x: -17594, z: 0, big: 60 }, hoch: { x: -29632, z: 0, big: 70 } };
const camAt = v => [v.x + v.big * 2.2 + 62, v.z + 128];

const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Zustand ---------- */
// c: Bedingungen (RJ.defaults), o: Störung und Handgriffe (RJ.opt). mode: run (Lauf in Sekunden), heat (Bremswärme nach dem Halt in Minuten), decide (Übung)
// cmp: blaues Vergleichsflugzeug: ref (sauberer Abbruch bei V1), go (dieselbe Störung, Start fortgesetzt), off
const S = { c: RJ.defaults(), o: RJ.opt(), mode: 'run', cmp: 'ref', view: 'over', play: true, t: 0, hm: 0, rate: 1, labels: true, ck: null, fan: false, hide: false, sound: false };
const C = { a: '#d6246e', b: '#1d6fe0', ok: '#16a34a', bad: '#e0364b', amb: '#d98200', navy: '#0b2350' };
// Farben der Abschnitte im Streifen neben der Piste
const PH = { acc: ['#2f7de1', 'Accelerate'], rea: ['#ffb000', 'React'], tra: ['#ff6d1f', 'Brakes build up'], brk: ['#12a150', 'Full braking'], roll: ['#7c3aed', 'One engine'], air: ['#38b6ff', 'Climb to 35 ft'], left: ['#ffffff', 'Left'], over: ['#ff1f3d', 'Past the end'] };
let P0 = null;   // Startdaten (V1, VR, V2, Strecken)
