// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
// scn: Flug (app Anflug, lvl Horizontalflug, terr gegen den Berg), probe (Flugzeug steht an einem Ort) oder user (selbst abfangen).
// aux: zweite Anzeige (none, sweep Frequenz über Zeit, prof Profil des Anflugs, users wer die Radiohöhe benutzt)
const DEF = {
  scn: 'app', rate: 4, play: true, from: ['go', 0], dh: 0, fault: null, caught: false, g5: false,
  h: 1000, bank: 0, pitch: 3, place: 'field', err: 'none', snow: 0,
  beam: true, aux: 'none', path: true, area: false, clouds: true, low: false, ceil: 1500, inst: true,
};
const S = Object.assign({ view: 'side', labels: true, night: false, voice: false, t: 0, evT: 0, quiz: null, ac: null }, DEF);
let FL = null, FL_KEY = '';
const isFlight = () => S.scn !== 'probe' && S.scn !== 'user';
function flight() {
  if (!isFlight()) return FL;
  const o = { dh: S.dh, fault: S.fault, caught: S.caught, g5: S.g5 }, k = S.scn + JSON.stringify(o);
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.scn, o); dirty = true; }
  return FL;
}
const flEnd = () => FL.end;
// Orte für das stehende Flugzeug: km vor der Schwelle 27
const PLACE = { field: 2.5, wood: 4.6, glen: 0.68, rwy: -0.9 };
