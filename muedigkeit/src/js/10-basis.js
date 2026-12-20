// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Massstab: 1 Einheit = 1000 km. Achsen wie three.js im GNSS-Modell: x zu 0° N 0° O, y zum Nordpol, z zu 0° N 90° W.
// Höhen sind zwölffach überhöht (sonst wäre FL 370 auf dem Globus nicht zu sehen).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, RE = 6.371, NMU = 0.001852, ALT_X = 12;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const fl = f => 'FL ' + String(Math.round(f)).padStart(3, '0');
const hm = h => { if (!isFinite(h)) return '—'; const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
const hmS = h => { if (!isFinite(h)) return '—'; const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const tF = t => f1(t) + ' t';
const nm = d => fmt(d) + ' NM';
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
// Punkt über der Erde: Breite/Länge, Höhe in ft (überhöht)
const altU = ft => ft * 0.3048 / 1e6 * ALT_X;
function posOf(ll, ft, out) { const v = vOf(ll), r = RE + altU(ft || 0); return (out || V(0, 0, 0)).set(v[0] * r, v[1] * r, v[2] * r); }
// Richtung Nord und Ost an einem Punkt (Einheitsvektoren)
function frameOf(ll) {
  const p = ll[0] * DEG, l = ll[1] * DEG;
  const up = V(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l));
  const east = V(-Math.sin(l), 0, -Math.cos(l));
  const north = V(-Math.sin(p) * Math.cos(l), Math.cos(p), Math.sin(p) * Math.sin(l));
  return { up, east, north };
}
// Richtung eines Kurses (°) an einem Punkt
function dirOf(ll, tr) { const f = frameOf(ll); return f.north.multiplyScalar(Math.cos(tr * DEG)).addScaledVector(f.east, Math.sin(tr * DEG)); }

/* ---------- Zustand ---------- */
// mode: jet (Globus) · sleep · duty · fit (Uhr der inneren Zeit). t: Stunden im Ablauf des Teils (Zeitleiste).
const S = {
  mode: 'jet', view: 'all', play: true, t: 0, labels: true,
  // Jetlag: Flug und Tage nach der Ankunft
  flight: 'west', day: 0, zones: true,
  // Schlaf: Einschlafen (Uhr), Dauer (h), Alkohol am Abend, Nickerchen
  bed: 23, sleepH: 8, alc: false, nap: 0,
  // Dienst: Aufstehen nach dem Hauptschlaf (Uhr), Schlafdauer (h), Dienstbeginn (Uhr, Heimatzeit), Dienstdauer (h), Nickerchen (h), Vorlage
  wake: 7, dSleep: 8, rep: 21, dur: 11, dNap: 0, dutyK: 'night',
  // Fitness: Abend (Vorlage), Dienstbeginn am Morgen (h ab Mitternacht des Vortags: 30,5 = 06:30)
  eve: 'party', frep: 30.5,
};
// Farben
const COL = { home: '#ffa62b', local: '#4aa3ff', body: '#ffa62b', wocl: '#ff5a6a', sleep: '#8f7bff', duty: '#3ddc97', route: '#ffffff', zone: '#ffd23f', alc: '#f2a516', legal: '#3ddc97' };
// Ergebnisse der Rechnung (siehe refresh() in 70-start.js)
const C = { fx: null, hyp: null, cred: null, duty: null, bac: null };
