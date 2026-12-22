// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js (VA).
// Karte: Plattkarte, x nach Osten, z nach Süden, 1 Einheit = 100 km, Höhe stark überhöht. Flug und Triebwerk: Meter.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const { clamp, smooth, lerp } = VA;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Karte ---------- */
const MAP = { lon0: VA.G.lon0, lon1: VA.G.lon1, lat0: VA.G.lat0, lat1: VA.G.lat1 };
const LON0 = 4, LAT0 = 52, KX = Math.cos(53 * DEG) * 1.112, KZ = 1.112, KY = 0.2 * 0.3048 / 1000;   // 0.2 Einheiten je km Höhe
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const mp = (lat, lon, ft) => V(mx(lon), 0.03 + (ft || 0) * KY, mz(lat));

/* ---------- Zustand ---------- */
const S = {
  tab: 'lessons', scene: 'map',             // map = Karte, fly = Flug durch die Wolke, dmg = Schäden am Teil
  play: true, k: 1, view: 'all', labels: true,
  t: 18, show: 'cloud', fl: 350, lim: 2, traffic: true, avoid: true,     // Karte: Stunde, Darstellung, Höhe, Grenze des Betreibers (mg/m³)
  run: 'turn', ft: 0, night: false,          // Flug: Verhalten der Besatzung, Sekunde, Nacht
  part: 'engine', thr: 0.72, ash: true, lit: true, wear: 0.7, pit: 'ok',  // Schäden
};
const VENC = 60;                             // höchster Wert im Dichtebild (mg/m³), Wurzel-Kodierung
