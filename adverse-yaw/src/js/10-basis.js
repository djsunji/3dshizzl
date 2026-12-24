// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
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
// place: 'sky' ein echtes Flugzeug im Flug, 'bench' zwei Flügelschnitte in der Halle
const DEF = () => ({
  ac: 'ask', type: 'diff', kt: 50, co: false, demo: 'turn', a: 0, d: 0, slow: false,       // Flugzeug, Bauart der Querruder, Fahrt, Füsse helfen mit, Vorführung, Steuer, Seitenruder
  out: true, inn: true, sp: true, brk: 0,                                                    // 777-9: äussere Querruder, Flaperons, Spoiler, Luftbremsen
  lift: false, wind: false, path: true, twin: '', hud: 'str',                                // Auftrieb zeigen, Anströmung zeigen, Bahn und Nase, zweites Flugzeug, Bild oben rechts
  ba: 1, roll: false,                                                                        // Schnitte: Steuer, Flügel in Bewegung
});
const S = Object.assign({ place: 'sky', view: 'rear', labels: true, man: false }, DEF());
const CC = { ail: '#f2a516', inn: '#f7d23e', sp: '#8f55e8', rud: '#d6246e', lift: '#1d9bf0', bad: '#e0364b', good: '#16a34a', wind: '#38bdf8', nose: '#d6246e', path: '#ffffff' };
const TYN = { equal: 'Equal ailerons', diff: 'Differential ailerons', frise: 'Frise ailerons' };
