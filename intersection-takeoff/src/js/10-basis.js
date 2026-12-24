// Grundlagen: Hilfen, Pistenplan und Zustand. Die Rechnungen stehen in 06-isec.js und startschub/src/js/05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Startrichtung (Piste 27, x = 0 am Anfang der Piste), y = oben, z = rechts davon. Die Rollwege liegen links (−z).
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
// Mitten der Rollwege: die hintere Kante von A, B und C liegt genau am Beginn der angegebenen Strecken
const TWX = [IS.cx('A'), IS.cx('B'), IS.cx('C'), 1900, RW.L - 11.5];
// Hügel und Dörfer der Landschaft (für startschub/src/js/20-szene.js)
const HILL = { x: RT.OBX, z: 40, h: 46 }, HILLV = [6100, 1350];
const VIL0 = { birch: { x: HILLV[0], z: HILLV[1], big: 60 }, hof: { x: 2700, z: 1250, big: 34 }, moos: { x: 21000, z: 0, big: 80 }, erl: { x: -7408, z: 0, big: 50 }, riet: { x: -17594, z: 0, big: 60 }, hoch: { x: -29632, z: 0, big: 70 } };
const camAt = v => [v.x + v.big * 2.2 + 62, v.z + 128];
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Zustand ---------- */
// mode: run (Start), line (Aufrollen), wake (Wirbel), offer (Übung). q: der wirkliche Tag samt Ort (IS.DAY). num: Zahlen im FMS für den
// wirklichen Ort ('own') oder für A, B, C. al: Abzug für das Aufrollen gerechnet. ev: none, go, stop. toga: Schub nach dem späten Bemerken.
// cmp: blaues Flugzeug: A (ganze Länge), right (gleicher Ort, richtige Zahlen), off. lu: Aufrollen. w: Wirbel (Ort und Wartezeit)
const LU0 = () => ({ ac: 'a321', man: 'tight', st: 73.1, X: 3, cmp: false }), W0 = () => ({ pos: 'B', sep: 120 });
const S = { q: IS.DAY(), num: 'own', al: true, ev: 'none', toga: null, cmp: 'A', lu: LU0(), w: W0(), mode: 'run', view: 'over', play: true, t: 0, rate: 1, labels: true, ck: null };
const C = { a: '#d6246e', b: '#1d6fe0', ok: '#16a34a', bad: '#e0364b', amb: '#d98200', navy: '#0b2350' };
// Farben der Abschnitte im Streifen neben der Piste
const PH = { beh: ['#69788c', 'Behind you'], lup: ['#ffb000', 'Lining up'], acc: ['#2f7de1', 'Ground roll'], one: ['#7c3aed', 'One engine'], air: ['#38b6ff', 'Climb to 35 ft'], brk: ['#12a150', 'Stopping'], left: ['#ffffff', 'Left'], over: ['#ff1f3d', 'Past the end'] };
let P0 = null;   // Zahlen im FMS (IS.calc)
