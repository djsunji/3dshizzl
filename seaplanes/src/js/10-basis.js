// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse in Metern, y nach oben. Welt: x Osten, z Süden, Wasser bei y = 0; Flugzeug: x zur Nase, z nach rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, sstep = (a, b, x) => smooth(x, a, b);
const f1 = n => { const v = Math.round(n * 10) / 10; return (v === 0 ? 0 : v).toFixed(1).replace('-', '−'); }, f0 = n => String(Math.round(n) || 0).replace('-', '−');
const NB = '\u00a0', dg = v => f0(v) + '°', kn = v => f0(v) + NB + 'kt';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches, COARSE = LOW;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'rest' schwimmt still, 'taxi' rollt auf dem Wasser, 'hold' gleiche Fahrt auf dem Wasser, 'run' ganzer Start, 'land' Landung, 'air' im Flug, 'fly' selbst starten
const DEF = () => ({
  mode: 'rest', m: 1157, wind: 0, da: 0, glassy: false, wave: 0, noStep: false, one: false,  // Masse, Gegenwind (kt), Dichtehöhe (ft), Spiegelwasser, Wellenhöhe (m), ohne Stufe, ein Schwimmer hoch
  kt: 34, e: 0.12, taxi: 'idle', wr: true, ped: 0, side: 0, flood: [], lk: 'norm', slow: false, // feste Fahrt, Höhenruder, Rollart, Wasserruder unten, Pedal, Seitenwind, geflutete Kammern, Landeart
  force: false, press: false, flow: false, hud: '',                                          // Kräfte, Druck am Boden, Strömung, Bild oben rechts
});
const S = Object.assign({ view: 'side', labels: true, man: false }, DEF());
const CC = { air: '#1d9bf0', water: '#0ea5a4', buoy: '#22c55e', weight: '#f2a516', thrust: '#8f55e8', drag: '#e0364b', wind: '#38bdf8' };
