// Grundlagen: Hilfen, Kartenprojektion und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Karte: Plattkarte um 9° O / 45° N, x nach Osten, z nach Süden, 1 Einheit = 100 km, Höhen stark überhöht.
// Anflug: eigene Szene bei x = OX, 1 Einheit = 100 m, Höhen 2,5-fach, Schwelle im Ursprung, Anflug aus -x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const V = (x, y, z) => new T.Vector3(x, y, z);
const LON0 = 9, LAT0 = 45, KX = Math.cos(47 * DEG) * 1.112, KZ = 1.112;
const MAP = { lon0: -12.5, lon1: 11.0, lat0: 36.9, lat1: 50.0 };           // wie in flugplan/werkzeug/karte.py
const mx = lon => (lon - LON0) * KX, mz = lat => -(lat - LAT0) * KZ;
const MW = mx(MAP.lon1) - mx(MAP.lon0), MH = mz(MAP.lat0) - mz(MAP.lat1), MCX = (mx(MAP.lon1) + mx(MAP.lon0)) / 2, MCZ = (mz(MAP.lat0) + mz(MAP.lat1)) / 2;
const YFL = fl => fl / 360 * 1.7, YM = m => m / 0.3048 / 36000 * 1.1;
const OX = 300, VX = 2.5, YF = ft => ft * 0.3048 / 100 * VX;                 // Fuss → Bildhöhe in der Anflugszene

/* ---------- Zustand ---------- */
// mode: app = Minima an einer Piste, taf = Vorhersage über die Zeit an derselben Piste, map = Karte mit den Flugplätzen, quiz = Übung (Karte)
const S = {
  tab: 'lessons', mode: 'app', scene: 'app', play: true, t: 0, k: 1, view: 'side', labels: true,
  ap: 'ils', role: 'altn', scheme: 'basic', ceil: 700, vis: 2000,           // Reiter Minima
  taf: 'becd', eta: 680, tr: 'altn',                                        // Reiter Forecast
  day: 'cloud', alts: ['LEBB'], notam: true, show: 'alts', eng: 'two',      // Reiter Alternates: show = alts, toalt, era, sat
  case: 0, done: false, task: 0, seed: 1, tp: -1,
};
