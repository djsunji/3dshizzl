// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 06-unwucht.js und rotorkoepfe/src/js/05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; der Hubschrauber steht bei x = 0, z = 0 auf dem Flugplatz.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const f1 = n => (Math.round(n * 10) / 10 || 0).toFixed(1).replace('-', '\u2212'), f2 = n => (Math.round(n * 100) / 100 || 0).toFixed(2).replace('-', '\u2212');
const pm = n => (n > 0 ? '+' : '') + fmt(n);
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// at: ground (flache Blätter am Boden), fly (kt = 0 schweben, sonst Reiseflug). st: Stellung des Rotors (06-unwucht.js), sel: gewähltes Blatt
// only: welche Schwingung der Rumpf zeigt ('' = alle). flag: Markierstab, force: Kräfte, rings: Bahnen, sens: Messfühler, still: Rotor steht
const DEF = { head: 'r44', at: 'fly', kt: 0, nr: 100, view: 'heli', rate: 10, only: '', flag: false, force: false, rings: true, sens: false, auto: false, still: false, sel: 0, harm: 1 };
const S = Object.assign({ play: true, labels: true, site: 'field', wind: 8, wdir: 0, quiz: null, st: neuSt(HD.r44), job: null }, DEF);
const HX = () => HD[S.head], BXX = () => BX[S.head];
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => -SITES[S.site].below;
