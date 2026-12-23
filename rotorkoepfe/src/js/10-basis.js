// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; der Hubschrauber steht bei x = 0, z = 0 auf dem Flugplatz.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const f1 = n => { const s = (Math.round(n * 10) / 10 || 0).toFixed(1); return s.replace('-', '\u2212'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// mode: move (Gelenke einzeln bewegen), start (Drehzahl ohne Auftrieb), hover (Konus), cruise (Schlagen im Vorwärtsflug), stick (Steuerausschlag, Rumpf fest), free (Rumpf dreht mit), reso (Bodenresonanz)
const DEF = { head: 'h300', mode: 'hover', cmp: false, mot: 'all', view: 'head', rate: 20, mk: 1, nr: 100, g: 1, kt: 0, trim: false, stick: 'none', dampOk: true, ex: 1, rings: false, forces: false, axes: false, cut: false, body: true, see: false, solo: null };
const S = Object.assign({ play: true, labels: true, site: 'field', wind: 8, wdir: 0, quiz: null, night: false }, DEF);
const HX = () => HD[S.head];
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => -SITES[S.site].below;
