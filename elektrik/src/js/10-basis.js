// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S0 = {
  wire: 'one', r: 6, sw: true, cb: true, short: false, heat: 0, soc: 1, cold: false, draw: 4,   // Stromkreis und Batterie
  ring: 'comm', coils: 1, spd: 1, field: 1, load: 0.5, reg: false, force: false,                             // Gleichstromgenerator: Drehzahl und Feld als Anteil vom Nennwert
  kind: 'shunt', mload: 0.5, power: true,                                                    // Gleichstrommotor
  arpm: 12000, aload: 0.5, gcu: true, fld: 1, phi: 0, wave: 'three',                           // Drehstromgenerator
  iload: 0.5, dir: 1,                                                                        // Käfigläufer
  n2: 5, freq: 400,                                                                          // Transformator
  rk: 'three', cap: false, bias: 1,                                                          // Gleichrichter und Diode
};
const S = Object.assign({ mode: 'cir', play: true, view: 'all', labels: true, t: 0 }, S0);      // t: Winkel 0 … 360° (Zeitleiste)
