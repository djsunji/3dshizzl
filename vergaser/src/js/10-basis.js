// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Der Vergaser ist in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %', degC = n => fmt(n) + ' °C', r10 = n => fmt(Math.round(n / 10) * 10), ratio = a => a > 30 ? 'no fuel' : f1(a) + ' : 1';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'carb', view: 'all', play: true, labels: true, see: true,          // carb: Vergaser mit Luftweg, eng: vier Zylinder, cyl: ein Zylinder, fly: Flug
  thr: 0.55, mix: 1, heat: 0,                                              // die drei Hebel
  T: 15, Td: 5, ft: 2000, wet: false, gnd: false, cs: false,               // Wetter, Höhe, am Boden, Verstellpropeller
  fast: 1, chart: 'temp',                                                  // Zeitraffer, Kurve oben rechts
  th: 0, slow: 1, knock: false,                                            // Zylinder: Kurbelwinkel, Klopfen
  scn: 'cruise', alt: 4500, des: false, kt: 90,                            // Flug
};
let E = R.fresh({});                                                       // Motor, Vergaser und Flug (05-rechnen.js)
