// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte: Plattkarte um 9° O / 45° N, x nach Osten, z nach Süden, 1 Einheit = 100 km. Vorfeld: Meter, eigener Ort weit weg (VX).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const mmss = m => { const s = Math.max(0, Math.round(m * 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const hmin = m => { const r = Math.round(m); return r >= 60 ? Math.floor(r / 60) + ' h ' + String(r % 60).padStart(2, '0') + ' min' : r + ' min'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Karte ---------- */
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -18, lon1: 36, lat0: 27, lat1: 63 };
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const apV = (id, y) => { const a = AP[id]; return V(mx(a[1]), y || 0, mz(a[0])); };
const onMap = (lat, lon) => lon > MAP.lon0 + 0.3 && lon < MAP.lon1 - 0.3 && lat > MAP.lat0 + 0.3 && lat < MAP.lat1 - 0.3;
// Punkt auf dem Grosskreis von a nach b (u = 0..1), als Breite/Länge
function gcLL(a, b, u) {
  const A = AP[a], B = AP[b], p1 = A[0] * DEG, l1 = A[1] * DEG, p2 = B[0] * DEG, l2 = B[1] * DEG;
  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)], v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const d = Math.acos(clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1));
  if (d < 1e-6) return [A[0], A[1]];
  const s1 = Math.sin((1 - u) * d) / Math.sin(d), s2 = Math.sin(u * d) / Math.sin(d);
  const x = s1 * v1[0] + s2 * v2[0], y = s1 * v1[1] + s2 * v2[1], z = s1 * v1[2] + s2 * v2[2];
  return [Math.atan2(z, Math.hypot(x, y)) / DEG, Math.atan2(y, x) / DEG];
}
// Bogen über der Karte: Höhe nach der Länge der Strecke
const ARC_H = d => clamp(0.12 + d / 100 * 0.055, 0.15, 1.6);
function arcPt(a, b, u, out) {
  const ll = gcLL(a, b, u), d = distKm(a, b), h = ARC_H(d) * Math.sin(Math.PI * u);
  return (out || V(0, 0, 0)).set(mx(ll[1]), 0.06 + h, mz(ll[0]));
}

/* ---------- Zustand ---------- */
const S = {
  tab: 'lessons', scene: 'map',            // map = Karte Europas, apron = Vorfeld
  model: 'fsc', play: true, t: 6 * 60 + 20, speed: 8, view: 'all',
  labels: true, routes: true, parked: true, pick: '', n: 8,
  turn: 'lcc', ft: 0, fuelPax: true,      // Vorfeld: Modell, Zeit (min), Betanken mit Fluggästen
  fr: 3, frT: 0,                           // Freiheit und ihre Zeit (s, Schleife)
};
// Reiter → Bühne
const TAB_SCENE = { net: 'map', models: 'map', turn: 'apron', rights: 'map' };
