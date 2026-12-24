// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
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
const f0 = n => String(Math.round(n)).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'sec' Flügelstück im Windkanal, 'swp' Pfeilflügel im Windkanal, 'sky' Flugzeug am Himmel
// mode (Himmel): 'kit' Cessna 172 mit Satz, 'duo' zwei Cessnas werden langsamer, 'mig' MiG-15bis mit Zäunen, 'lez' Long-EZ mit Vortilons
const DEF = () => ({
  al: 12, lay: 'all', h: 1, x: 0.1, sp: 1, co: 0, cut: 0.55, sheet: true, smoke: true, helix: true, mach: 0, play: false,   // Flügelstück. h: Höhe in Grenzschichtdicken, x und cut: Anteil der Tiefe
  sal: 12, fix: 'none', fpos: 0.6, fn: 1, streak: true, moment: true,                                     // Pfeilflügel
  mode: 'kit', kt: 90, slow: false, miss: 0, mal: 14, fences: 1, lal: 14, vort: 1, chart: '',             // Himmel
});
const S = Object.assign({ place: 'sec', view: 'all', labels: true, task: '', fb: '', fbt: '' }, DEF());
