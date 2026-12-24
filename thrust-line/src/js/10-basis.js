// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const degS = (d, k) => { const v = d.toFixed(k || 0); return neg(+v === 0 ? '0' : v) + '°'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug), 'cmp' (zwei bis vier Flugzeuge) oder 'lab' (Gleichgewicht mit Reglern).
// who: 'demo' (der Pilot fliegt), 'user' (die Hand fliegt), 'run' (Ruder fest, nur der Schub ändert sich). phase: 'fly', 'done'.
const S = { mode: 'fly', view: 'side', scn: 'ga', tech: 'ok', who: 'demo', phase: 'fly', cmp: 'power', run: 'up', ac: 'a321', over: null, play: true, slow: 1, labels: true, coach: true, t: 0, q: 'th', blind: false };
// Gleichgewicht: Flugzeug, Schub (0 … 1), Fahrt, Schwerpunkt (% MAC), gerade Düse (PC-24)
const LAB = { ac: 'a321', T: 1, kt: 0, cg: 0, conf: 0, straight: false };
// Vergleiche. run: feste Abläufe je Flugzeug, sonst Vorführung mit mehreren Techniken (die erste ist die richtige)
const CMP = {
  power: { n: 'Four aircraft, full power', s: 'Nobody touches the controls', run: 'up', ac: ['a321', 'pc24', 'c172', 'lake'], q: 'th', end: 9 },
  idle: { n: 'Four aircraft, idle', s: 'Nobody touches the controls', run: 'down', ac: ['a321', 'pc24', 'c172', 'lake'], q: 'th', end: 9 },
  cut: { n: 'Thrust lost in the climb', s: 'Low line against high line', run: 'climbcut', ac: ['a321', 'lake'], q: 'th', end: 8 },
  speed: { n: 'Full thrust at three speeds', s: 'A321neo, 170, 230 and 290 kt', run: 'up', ac: ['a321', 'a321', 'a321'], over: [{ kt: 170 }, { kt: 230 }, { kt: 290 }], names: ['170 kt', '230 kt', '290 kt'], q: 'th', end: 9 },
  nozzle: { n: 'Tilted or straight nozzle', s: 'PC-24, full thrust', run: 'up', ac: ['pc24', 'pc24'], over: [{ conf: 1 }, { conf: 1, straight: true }], names: ['Tilted nozzle', 'Straight nozzle'], q: 'th', end: 7 },
  ga: { n: 'Go-around, engines below', s: 'By the book, late, hands off', scn: 'ga', t: ['ok', 'late', 'none'], q: 'th' },
  galake: { n: 'Go-around, engine above', s: 'By the book, late, hands off', scn: 'galake', t: ['ok', 'late', 'none'], q: 'h' },
  trim: { n: 'Slow and trimmed nose up', s: 'Some thrust or all of it', scn: 'trim', t: ['ok', 'full'], q: 'th' },
  stall: { n: 'Stall recovery', s: 'Angle first or thrust first', scn: 'stall', t: ['ok', 'thrust'], q: 'a' },
  tot: { n: 'Throttles only', s: 'Damped or left alone', scn: 'tot', t: ['ok', 'none'], q: 'h' },
};
const TCOL = ['#16a34a', '#f08c00', '#d6246e', '#3b82f6'];
