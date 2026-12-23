// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Die Kamera schaut von +z, die Wellen von Magnet und Kupplung zeigen zu ihr.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %', degC = n => fmt(n) + ' °C', r10 = n => fmt(Math.round(n / 10) * 10), kvT = n => f1(n) + ' kV';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'mag', view: 'all', play: true, labels: true,                      // mag: Zündmagnet, imp: Schnappkupplung, cyl: ein Zylinder, plug: Kerze, eng: ganzer Motor
  th: 0, slow: 1, rpm: 700, on: true, e: R.EGAP, cap: true,                // Magnet: Winkel, Drehzahl, Zündschalter, Öffnungspunkt, Kondensator
  irpm: 120, fit: true, ic: -80,                                           // Schnappkupplung: Drehzahl, eingebaut, Kurbelwinkel
  adv: 25, use: 'both', load: 1, hot: false, pre: false,                   // Zylinder: Zündzeitpunkt, Kerzen, Leistung, heiss, Glühzündung
  type: 'right', dirt: 'clean', pow: 0.7,                                  // Kerze: Wärmewert, Belag, Leistung
  key: 'BOTH', thr: 0.6, fault: '', show: true,                                     // Motor
};
let E = R.fresh();                                                         // Motorlauf (05-rechnen.js)
