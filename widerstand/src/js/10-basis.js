// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Meter; x mit der Strömung (nach hinten), y nach oben, z zur Kamera.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'bar' Körper im Rauchkanal, 'pl' Platte längs im Rauchkanal, 'jn' Flügel und Rumpf im grossen Kanal, 'ac' ein echtes Flugzeug im grossen Kanal
const DEF = () => ({
  smoke: true, press: true, force: true, tuft: true,                    // was im Bild gezeichnet wird
  body: 'cyl', fr: 3.7, wd: 0.0058, v: 20,                              // Rauchkanal: Form, Länge/Dicke, Drahtdicke, Wind in m/s
  surf: 'normal', len: 1.6,                                             // Platte
  cfg: 'both', pos: 'low', fil: 0,                                      // Flügel und Rumpf: Teile, Lage des Flügels, Verkleidung 0 … 1
  ac: 'c172', kt: 105, gear: false, spats: true, sb: false, dirt: false, eq: false, chart: 'parts',
});
const S = Object.assign({ place: 'bar', view: 'all', labels: true }, DEF());
const JV = 40;                                                          // Wind am Flügel-Rumpf-Modell in m/s
// Farben der drei Arten von Widerstand, in Bild, Text und Diagrammen gleich
const CC = { form: '#e0364b', fric: '#e09a1c', inter: '#8b5cf6', ind: '#2f7de0', tot: '#eaf1fb', up: '#ff8a1f', lo: '#2f9bff' };
const FL = { t: { value: 0 }, dark: { value: 0 }, px: { value: 0.002 } };
