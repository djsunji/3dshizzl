// Grundlagen: Hilfen, Orte und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Drei Orte in einer Szene, jeder in seinem Massstab, immer nur einer sichtbar:
//   'sat'  Weltkugel, 1 Einheit = 63.71 km (Erdradius 100)   'area' Suchgebiet, 1 Einheit = 1 km   'site' Unfallstelle, 1 Einheit = 1 m
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US');
const nm1 = nm => (Math.abs(nm) < 10 ? nm.toFixed(1).replace('.0', '') : nm.toFixed(0)) + ' NM';
const pct = p => (p > 0.995 ? '> 99' : Math.round(p * 100)) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const coarse = matchMedia('(pointer: coarse)').matches;
// Rauschen für Gelände und Texturen
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const hsh = (i, j) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 5); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; }
function ridged(x, y) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 5; k++, a *= 0.5, f *= 2.1) s += a * (1 - Math.abs(vnoise(x * f + k * 7.7, y * f + k * 3.1) * 2 - 1)) ** 2; return s; }

/* ---------- Zustand ---------- */
const S = {
  place: 'area', view: 'over', play: true, labels: true, night: false,
  // Suchgebiet: was gezeigt wird ('sar' Organisation, 'alert' Alarmstufen, 'search' Suchmuster, 'datum' Koppelort, 'rings' Genauigkeit, 'ship' Zeichen für Schiffe)
  mode: 'alert',
  sc: 'overdue', t: 0,                                            // Alarmfall und Minuten nach 10:00
  pat: 'expand', sp: 2, sw: 2, d: 0, found: false, rate: 1, tgt: null, area: true, hours: 3,   // Suche: Muster, S, W (NM), geflogener Weg (km)
  ship: 'direct', shipT: 0,
  // Weltkugel: Satellitenart, Position in der Meldung, Minuten der Uhr, Rückmeldung (RLS)
  sys: 'meo', gnss: true, satT: 0, rls: false, elt: 'dt',
  // Unfallstelle: Zeichen, Grösse (m), Höhe des Betrachters (ft), Antwort des Flugzeugs, Hubschrauber, Haltung der Person
  sig: 'V', size: 8, ft: 500, reply: 'none', heli: 'off', pose: 'wave', smoke: true,
  quiz: null,
};
const PLACE_OF = { sat: 'sat', satleo: 'sat', satback: 'sat', over: 'area', plan: 'area', chase: 'area', map: 'area', island: 'area', ship: 'area', site: 'site', above: 'site', reply: 'site', wreck: 'site' };
