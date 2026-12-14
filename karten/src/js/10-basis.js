// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Im Bild ist der Erdradius RE Einheiten gross,
// die Erdachse zeigt nach +y, der Nullmeridian nach +z (zur Kamera).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, RE = 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f2 = n => n.toFixed(2), f3 = n => n.toFixed(3);
const deg3 = d => String(Math.round(wrap360(d)) % 360).padStart(3, '0') + '°';
const latS = d => Math.abs(d).toFixed(d % 1 ? 1 : 0) + '°' + (d >= 0 ? 'N' : 'S');
let dirty = true;
const TICK = { dt: 0 };
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S = {
  proj: 'merc', s1: 30, s2: 60,           // Projektion und Standardparallelen (Lambert)
  t: 0, play: true, view: 'all',          // Zeit der Vorführung: Licht, Abrollen, auf den Kartentisch
  labels: true, rays: true, tissot: false, surf: true, flyAlways: true,
  route: 'jfk', gc: true, rl: true, fly: 'gc', mer: false,   // Strecke, Grosskreis, Loxodrome, Flugzeug, Meridiane an den Enden
  probe: 60, probeOn: false,              // Breite der Massstabsprobe (Reiter Scale)
};
// Ablauf der Vorführung (s): Licht an, Bild entsteht, Abrollen, auf den Kartentisch
const TL = { light: 0.5, lit: 4.5, unroll: 5.5, flat: 9.5, move: 11.5, end: 12 };
const PROJ = {
  merc: { n: 'Mercator', s: 'Cylinder · equator', surf: 'Cylinder', touch: 'Equator' },
  lamb: { n: 'Lambert conformal conic', s: 'Cone · two standard parallels', surf: 'Cone (secant)', touch: '' },
  polar: { n: 'Polar stereographic', s: 'Plane · North Pole', surf: 'Plane', touch: 'North Pole' },
};
const ZRH = { n: 'Zürich', c: 'LSZH', ll: [47.4647, 8.5492] };
const ROUTES = {
  jfk: { n: 'New York', c: 'KJFK', ll: [40.6413, -73.7781] },
  nrt: { n: 'Tokyo', c: 'RJAA', ll: [35.772, 140.393] },
  anc: { n: 'Anchorage', c: 'PANC', ll: [61.174, -149.996] },
  lis: { n: 'Lisbon', c: 'LPPT', ll: [38.774, -9.134] },
};
