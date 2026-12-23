// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Schnittteile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const p0 = n => fmt(n) + ' %', kW = n => fmt(n) + ' kW', degC = n => fmt(n) + ' °C', sig2 = n => n >= 100 ? fmt(n) : n >= 10 ? f1(n) : (Math.round(n * 100) / 100).toFixed(2);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'ac', play: true, view: 'all', labels: true,
  P: 25, skin: 'glass', fast: 60,                          // Velis: verlangte Leistung in kW; Hülle: glass, paint; Zeitraffer der Batterie
  slow: true, cut: true,                                   // Motor: Zeitlupe
  run: '', gap: false,                                     // Batterie: '', run (Zelle geht durch); Trennwände
  mv: 'mass', E: 120, f: 25,                               // Vergleich: mass, range; Energie in kWh; Anteil an der Startmasse in %
  kind: 'bat', ph: 'to',                                   // Antriebskette und Flugphase
  i: 1, comp: true, tamb: 15,                              // Brennstoffzelle: Strom in A/cm², Verdichter, Aussentemperatur
  fl: 0, lay: 'tank',                                      // Stapel: Flugfläche
  dp: 'to',                                                // Dash 8: Flugphase
  tk: 'ok', ir: false,                                     // Tank: ok, eng, vac, leak, fire; Wärmebildkamera
  fu: 'jet', phi: 0.5, u: 60,                              // Brenner: jet, old, mic; Gemisch; Luftgeschwindigkeit
};
