// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; y = 0 ist die Startfläche.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const f1 = n => (Math.round(n * 10) / 10 || 0).toFixed(1).replace('-', '\u2212');
const rund = (n, k) => Math.round(n / k) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// kind: disc (stetiger Flug, der Rotor läuft in Zeitlupe), app (Anflug), turn (Sinkflugkurve), over (Überflug)
// wake Wirbelspirale, hits Treffer am Blatt, wave Druckwellen, beat Welle bei jedem Blattdurchgang, dome Lärm nach Richtung, map Lärm am Boden, weg Flugweg
const DEF = { kind: 'disc', head: 'r44', kt: 60, fpm: 0, dec: 0, bank: 0, T: 15, wake: true, near: true, hits: true, wave: false, beat: false, dome: false, map: true, weg: true, path: 'norm', side: 'L', lev: false, ft: 1000, view: 'rotor', rate: 40, from: 0, ps: null, play: true, t: 0 };
const S = Object.assign({ labels: true, site: 'field', quiz: null, night: false, ton: false }, DEF);
const HX = () => HD[S.head], disc = () => S.kind === 'disc';
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0;
/* Rotorzustand und Treffer zur Einstellung, gemerkt */
const RC = new Map();
function rotorOf(o) { const k = JSON.stringify([o.head, o.kt, o.fpm, o.dec, o.bank, o.T]); let c = RC.get(k); if (!c) { c = zustand(HD[o.head], o); c.u = umlaufBvi(c); c.q = quellen(c); c.L = dbSum([c.q.base, c.q.bvi, c.q.hsi, c.q.tail]); RC.set(k, c); if (RC.size > 400) RC.delete(RC.keys().next().value); } return c; }
const rotorNow = () => rotorOf(S);
let FL = null; const FCA = new Map();
const flOpt = o => { const q = Object.assign({ kind: S.kind, head: S.head, T: S.T }, S.kind === 'app' ? { path: S.path } : S.kind === 'turn' ? { side: S.side, lev: S.lev } : { ft: S.ft, kt: S.okt || 100 }, o || {}); return q; };
function getFlight(o) { const k = JSON.stringify(o); let f = FCA.get(k); if (!f) { f = teppich(flight(o)); FCA.set(k, f); } return f; }
