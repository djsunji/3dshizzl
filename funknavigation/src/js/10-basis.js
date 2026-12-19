// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const d3 = a => r3(a) + '°';
const nmS = nm => nm.toFixed(nm < 10 ? 1 : 0) + ' NM';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 8, labels: true,
  // Flugzeug: Ort (km), Höhe (ft), Steuerkurs (missweisend), Querlage, Grundgeschwindigkeit, Kurs über Grund
  ac: { x: 0, z: 0, ft: 6000, hdg: 90, bank: 0, gs: 220, trk: 90 },
  tas: 220, wd: 0, ws: 0,
  // Autopilot: hdg | vor | home | track | arc
  mode: 'hdg', hdg: 90, obs: 90, ia: 45, arcR: 15, arcDir: 1,
  // Instrumente im Bild (höchstens drei), Anzeigen in der Szene
  inst: ['rmi', 'cdi'], rose: true, tf: false, rays: true, trail: true, slant: false, cone: false, night: false,
  // Übung: offene Frage
  quiz: null,
  // Platzieren
  pRad: 45, pNm: 20,
};
const INSTS = { rmi: 'RMI', adf: 'ADF', cdi: 'CDI', hsi: 'HSI' };
const MODES = { hdg: 'Heading', vor: 'VOR course', home: 'NDB homing', track: 'NDB track', arc: 'DME arc' };
// abgeleitete Werte, jeden Bildwechsel neu
const NAV = { radial: 0, qdm: 0, rb: 0, qdmN: 0, dme: null, cdi: null, dmeGs: 0, wander: 0 };
function navUpdate(dt) {
  const a = S.ac, prev = NAV.dme ? NAV.dme.slant : null;
  NAV.radial = radialOf(a); NAV.qdm = w360(NAV.radial + 180);
  NAV.qdmN = qdmOf(a, STN.ndb); NAV.rb = w360(NAV.qdmN - a.hdg + NAV.wander);
  NAV.dme = dmeOf(a); NAV.cdi = cdi(a, S.obs);
  NAV.dmeN = dmeOf(a, STN.ndb);
  if (prev !== null && dt > 0) NAV.dmeGs = lerp(NAV.dmeGs, -(NAV.dme.slant - prev) / dt * 3600, clamp(dt * 2, 0, 1));
}
