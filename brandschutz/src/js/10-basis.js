// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alle Teile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const psi = n => fmt(Math.round(n / 10) * 10) + ' psi', degC = n => fmt(n) + ' °C';
const ohm = r => r >= 9.5e5 ? '> 1 MΩ' : r >= 1000 ? fmt(r / 1000) + ' kΩ' : r >= 10 ? fmt(r) + ' Ω' : f1(r) + ' Ω';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand ---------- */
const S = {
  mode: 'bot', play: true, view: 'all', labels: true,
  sc: 'cold',                                                              // Punktmelder: kalt, langsam warm, Feuer
  ty: 'salt', lt: 60, ll: 0.1, lf: '', chk: 'rc',                          // elektrische Schleife: Kern, Temperatur, Länge, Fehler, Prüfung
  gs: 'norm',                                                              // Gasschleife
  la: 'ok', lb: 'ok', lq: false,                                           // Doppelschleife
  sk: 'smoke', sd: 0,                                                      // Rauchmelder: Art, Dichte
  bT: 21,                                                                  // Löschflasche: Temperatur
  cb2: true, vent: false, ct: 0, cgo: false,                               // Frachtraum
  lvt: 0, lgo: false,                                                      // Toilette
  sq: false, pin: true,                                                    // Handlöscher
  zone: 'loops',                                                           // Triebwerk
};
