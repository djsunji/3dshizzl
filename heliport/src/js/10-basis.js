// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x in Anflugrichtung, z nach rechts, y nach oben; y = 0 ist die Aufsetzfläche (beim Dach liegt die Strasse bei −32).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '\u2212');
const m1 = m => (Math.round(m * 10) / 10).toFixed(1).replace('-', '\u2212') + ' m', mtr = m => fmt(m) + ' m';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const DEF = {
  site: 'field', heli: 'h145', cls: 2, lay: 'in',      // lay: 'in' = TLOF in der FATO, 'aim' = Zielpunkt in der FATO, TLOF am Standplatz
  kind: 'pad', gp: 0, dev: 0, from: 900,               // Flug; gp 0 = passend zur Kategorie
  cat: 'C', gap: 180, curve: false, night: false, rwy: false,
  ov: '', ob: null, x: 700, z: 0, h: 60,               // Überlagerungen (Wörter), Hindernis und seine Lage
  foc: 'areas', view: 'over', t0: 0, rate: 1, play: true, fault: null, hdg: 0, wind: 12,
};
const S = Object.assign({ labels: true, t: 0, quiz: null, hw: 12 }, DEF);
S.st = stateAt(flight({ kind: 'pad', heli: 'h145', gp: 8 }), 0);
const flOpt = () => ({ heli: S.heli, site: S.site, cls: S.cls, kind: S.kind === 'none' ? 'pad' : S.kind, gp: S.gp || GP[S.cat], dev: S.dev, from: S.from, curve: S.curve, gap: S.gap });
const sfOpt = () => ({ cat: S.cat, gap: S.gap, curve: S.curve, night: S.night });
let FL = null, FL_KEY = '', DI = null;
function curFlight() { const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = flight(o); DI = dims(S.heli, o); dirty = true; } return FL; }
const has = w => (' ' + S.ov + ' ').includes(' ' + w + ' '), setOv = (w, on) => { const L = S.ov.split(' ').filter(x => x && x !== w); if (on) L.push(w); S.ov = L.join(' '); };
const obKind = () => S.fault === 'crane' ? 'crane' : S.ob;
const isRoof = () => S.site === 'deck', groundY = () => -SITES[S.site].below, padXZ = () => S.lay === 'aim' ? STANDS[0] : [0, 0];
