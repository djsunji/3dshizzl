// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, y nach oben. Vier Orte liegen übereinander am selben Punkt, sichtbar ist immer nur einer. Das Flugzeug liegt bei (0, 0), Nase nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const minus = s => String(s).replace('-', '\u2212'), fmt = n => minus(Math.round(n).toLocaleString('en-US')), f1 = n => minus((Math.round(n * 10) / 10).toFixed(1)), degC = t => fmt(t) + ' °C', litre = l => f1(l) + ' l';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), a), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), a), b); };
const fbm = (x, y, o) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 4); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; };
const clock = h => { h = ((h % 24) + 24) % 24; const m = Math.floor((h % 1) * 60 + 0.001); return String(Math.floor(h)).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
let dirty = true;
// Grundzustand jeder Lektion; die Lektion überschreibt, was sie braucht
const DEF = {
  place: 'desert', view: 'over', foc: 'camp', hour: 10, rate: 0, night: false,
  shel: 'none', act: 'rest', walk: false, elt: false, fires: false, smoke: false, mirror: false, panel: false, still: false, cut: false, sleepers: false, sand: false,
  sink: 0, raft: true, canopy: true, anchor: true, swim: 'none', water: 10, wtMin: 15, wind: 0, tair: -25, mat: true, vent: true, river: false, mark: false, plan: false,
};
const S = Object.assign({ labels: true, play: true, quiz: null, t: 0 }, DEF);
const isP = k => S.place === k;
