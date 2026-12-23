// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const f1 = n => neg((Math.round(n * 10) / 10).toFixed(1));
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: 'fly' (Situation) · 'aw' (drei Stufen und Bild im Kopf) · 'game' (Runde raten) · 'lvl' (Stufen der Automatik, Pistenwechsel)
// bel: erwarteten Flug zeigen · lv: Stufe des Situationsbewusstseins 1–3 · old: FCU-Fenster wie 1992 (−33 statt −3300)
const S = { mode: 'fly', scn: 'fpa', opt: {}, view: 'both', play: true, slow: 1, labels: true, bel: true, lv: 3, old: false, auto: 3, t: 0 };
let fl = null;       // laufender Flug (r wirklich, g erwartet)
const RCOL = '#ff7a1a', GCOL = '#2f8bff';
