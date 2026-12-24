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
// place: 'tun' Flügelstück im Windkanal, 'use' Flügel in der Halle (was man mit dem Gewinn macht), 'sky' Flugzeug am Himmel (mode f8 oder a321)
const DEF = () => ({
  foil: 's', duo: false, M: 74, CL: 60, t: 12, a: 100, b: 100,                                    // Windkanal: Profil n klassisch, s überkritisch, own eigenes; Mach und CL in Hundertsteln
  smoke: true, pocket: true, skin: true, load: false, field: true, chart: '',
  uf: 's', us: 25, ut: 11, um: 79, uw: '',                                                         // Flügel: Profil, Pfeilung, Dicke, Machzahl
  mode: 'a321', am: 78, af: 's',                                                                   // Flugzeug: Machzahl, Profil
});
const S = Object.assign({ place: 'tun', view: 'side', labels: true, task: '', fb: '', fbt: '' }, DEF());
