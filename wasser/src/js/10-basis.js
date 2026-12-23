// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alle Teile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const psi = n => f1(n) + ' psi', degC = n => fmt(n) + ' °C', ft = n => fmt(Math.round(n / 100) * 100) + ' ft', L_ = n => fmt(n) + ' l';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Grundwerte einer Lektion: DEF in 60-lektionen.js) ---------- */
const S = {
  mode: 'net', play: true, view: 'all', labels: true,
  fl: 'all', gnd: false, pax: 200, hrs: 0, leak: false,      // Flugzeug: welches Netz, am Boden, Fluggäste, Flugstunden, Leck
  src: 'bleed', use: false,                                  // Tank: Druckquelle, Hähne offen
  wash: false, stuck: false, shut: false,                    // Waschbecken: Hahn, Thermostat klemmt, Absperrventil
  alt: 35000, genFail: false, full: false, inop: false,      // Vakuumtoilette
  htr: true, wtr: false, fly: true,                          // Ablauf: Heizung, Wasser läuft, im Flug
  lk: 'ok',                                                  // Entsorgungsklappe: undicht
  ict: 0, igo: false,                                        // blaues Eis
};
