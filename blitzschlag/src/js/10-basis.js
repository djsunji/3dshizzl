// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase.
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
const k100 = n => fmt(Math.round(n / 100) * 100);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'air' Flugzeug im Gewitter, 'sky' Schnitt durch die Wolke, 'lab' Prüfhalle, 'ramp' Vorfeld
const DEF = () => ({
  play: true, t: 0, how: 'own', route: 'nose', mode: 'strike', zones: 0, flow: true, soft: false,     // how: 'own' selbst ausgelöst, 'met' getroffen; mode: 'strike', 'static'; zones: 0 aus, 1 Zonen, 2 Werkstoffe
  rain: 'ice', wicks: true, kv: 0, elmo: false,                                                      // statische Aufladung
  kft: 10, field: false,                                                                              // Höhe in 1000 ft, Ladungen in der Wolke
  lab: 'skin', layers: false, mm: 2, hang: false, strap: true, f: -1,                                 // f: Sekunden seit dem Auslösen im Labor
  ramp: 'look', step: 0, km: 12, away: false,                                                                      // Vorfeld: 'look' Kontrolle, 'fuel' Tanken, 'storm' Gewitter
});
const S = Object.assign({ place: 'air', view: 'all', labels: true }, DEF());
