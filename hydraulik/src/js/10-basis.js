// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alle Teile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const ft = n => fmt(Math.round(n / 100) * 100) + ' ft';
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const psi = n => fmt(Math.round(n / 10) * 10) + ' psi';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'cir', play: true, view: 'all', labels: true,
  f: 100, px: 0, pgo: true,                                                 // Pascal: Kraft am kleinen Kolben, Weg 0..1, von selbst bewegen
  fluid: 'sky', ring: 'ep', sp: 3000,                                       // Dichtung: Flüssigkeit, Ringwerkstoff, Druck
  need: 60, rpm: 3800, on: true, shear: false,                              // Verstellpumpe
  gneed: false, gstuck: false,                                              // Zahnradpumpe
  ft: 0, air: true, qty: 0.85,                                              // Behälter
  pre: 1000, av: 0, ap: false, damp: true,                                  // Speicher: Vorfüllung, Ölmenge, Pumpe läuft, Stossdämpfung
  v: 'chk', vs: { chk: 'fwd', rel: 3000, sel: 0, shu: 'norm', pri: 3000, fus: 'brake', fil: 10, red: 3000, res: 'free' },   // Ventile
  jk: 'da', jd: 1, u: 0, pl: false,                                         // Zylinder: Bauart, Richtung; Servosteuerung: Eingabe, Druck weg
  pump: true, sel: 0, fault: '',                                            // Kreislauf
};
