// Grundlagen: Hilfen, Zustand, Farben. Zwei Szenen: Flughafen (1 Einheit = 1 m, x Ost, z Süd, y über der Piste) und Erde (1 Einheit = 1000 km).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z), smooth = sm, clamp = cl;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const vT = v => Math.abs(v) < 0.05 ? '0°' : f1(Math.abs(v)) + '°' + (v > 0 ? 'E' : 'W'), m1 = a => f1(n360(a)).padStart(5, '0') + '°';
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const phone = () => matchMedia('(max-width:820px)').matches;
const NOW = Math.min(2027, Y1);
// mo: nur für die aus polar-grid/ übernommenen Beschriftungen (1 = keine Prüfung, ob die Erde davor steht)
const S = { par: false, mode: 'field', view: 'over', year: NOW, play: false, rw: '16', num: 'old', paint: 0, ring: true, norths: true, labels: true, map: 'var', core: false, track: true, sites: true, site: 'ZRH', quiz: null, mo: 1 };
const COL = { t: '#37d67a', m: '#ffa02e', old: '#ff5d6c', neu: '#4fb3ff' };
const RW = () => RWS.find(r => r.id === S.rw), vNow = () => varAt(ZRH, S.year);
const paintedNum = r => S.num === 'new' ? r.neu : r.old;
// Orte auf dem Globus: Umbenennungen mit Datum (nachgelesen, siehe README)
const SITES = {
  ZRH: { n: 'Zürich', ll: ZRH, a: '10/28, 14/32, 16/34', b: '09/27, 13/31, 15/33', w: 'approved January 2024, still to come' },
  BER: { n: 'Berlin', ll: [52.362, 13.501], a: '07/25', b: '06/24', w: '3 October 2024' },
  SNN: { n: 'Shannon', ll: [52.702, -8.925], a: '06/24', b: '05/23', w: '16 April 2026' },
  ORK: { n: 'Cork', ll: [51.841, -8.491], a: '17/35', b: '16/34', w: '26 April 2018' },
  LGB: { n: 'Long Beach', ll: [33.818, -118.152], a: '07/25', b: '08/26', w: '19 July 2018' },
};
// aus polar-grid/ übernommene Linien rufen mo() auf; hier ohne Abrollen
const MO = {}, MO_GLSL = 'vec3 mo(vec3 p){ return p; }';
function ballOf(ll, h) { const v = vOf(ll), r = RE + (h || 0); return V(v[0] * r, v[1] * r, v[2] * r); }
