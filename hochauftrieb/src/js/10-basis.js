// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Flugbilder in Metern, der Windkanal in eigenen Einheiten (CH = 6 je Sehne).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, { clamp, lerp, smooth } = HL;
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'sec' Schnitt im Windkanal, 'a321', 'b748', 'c172' im Flug
const DEF = () => ({
  te: 'none', d: 40, le: 'none', k: 1, aoa: 6, press: false, tufts: false, arrows: true, cmp: true,   // Schnitt: Klappe, Winkel, Vorflügel, Ausfahrweg
  conf: 0, kt: 200, mass: 75, gear: 0, gam: 0, lines: false, mom: false,                               // Flug: Hebelstufe, Fahrt, Masse, Fahrwerk, Bahnwinkel
  run: '', t: 0, play: false, tconf: 2,
});
const S = Object.assign({ place: 'sec', view: 'sec', labels: true, tint: true }, DEF());
const AIR = () => S.place !== 'sec';
