// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'fal', play: true, view: 'all', labels: true,
  fa: 5, fgo: false, col: 'paint',                                         // Endmontage: Schritt 0…5, Farben
  cw: 'c172',                                                              // Strebe oder freitragend
  tl: false, td: false,                                                    // Rumpfarten: Last, Delle
  bs: 8, bgo: false,                                                       // Rumpftonne: Bauschritt 0…8
  cp: 0.6, cgo: false, ce: 1,                                              // Kohlefaserrumpf: Wickeln, Schalen auseinander
  ws: 6, wgo: false, wo: false, fuel: 0,                                   // Flügel: Bauschritt 0…6, offen, Treibstoff
  pl: 1,                                                                   // Blechprofile: Last
  rt: 6, rgo: false, rh: 'flush',                                          // Niet: Schritt 0…6, Kopf
  ft: 1, ftgo: false,                                                      // andere Verbinder: Einbau 0…1
  jl: 0,                                                                   // Stösse: Last 0…1
  how: 'size',                                                             // Zugstäbe
  fk: 'both', fl: 'pull',                                                  // Faser und Harz
  lay: 'quasi', th: 0, sep: 1,                                             // Laminat
  ct: 0, cugo: false,                                                      // Autoklav: Minute
  sh: 4, sx: 0,                                                            // Sandwich: Dicke, auseinander
  hj: 30, hgo: 0, hu: false,                                               // Schlag: Energie, Prüfkopf
  gv: 'bad',                                                               // Kontaktkorrosion
};
