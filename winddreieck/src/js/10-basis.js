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
const nmS = nm => Math.abs(nm).toFixed(Math.abs(nm) < 10 ? 1 : 0) + ' NM';
const kt = v => Math.round(v) + ' kt';
const mmss = h => { const m = Math.max(0, h * 60); return Math.floor(m) + ':' + String(Math.round((m % 1) * 60) % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 30, labels: true,
  // Flugzeug: Ort (km), Höhe (ft), Steuerkurs (rechtweisend), Querlage, Grundgeschwindigkeit, Kurs über Grund, Abtrift
  ac: { x: 0, z: 0, ft: 3500, hdg: 60, bank: 0, gs: 110, trk: 60, drift: 0 },
  tas: 110, wd: 330, ws: 25,
  // Steuerung: hdg = Steuerkurs fest, trk = Kurs halten (Luvwinkel aus dem Wind, mit dem der Pilot rechnet: fwd/fws)
  mode: 'hdg', hdg: 60, trk: 60, fwd: 330, fws: 25,
  // Dreieck: 'fix' = seit dem letzten Fix (wächst mit der Zeit), 'six' = je 6 Minuten am Flugzeug, 'off'
  tri: 'fix', dr: false,
  // Anzeigen: Luftmasse (Gitter, das mit dem Wind zieht), Luftposition, Windfahnen, Fächerlinien (1-in-60), CRP-5, Spur
  air: false, apos: true, streaks: true, clouds: true, fan: false, crp: false, trail: true, sixty: false,
  // 1-in-60: an diesem Punkt (NM ab A) anhalten und die Ablage zeigen
  stopAt: 0, stopped: false,
  // CRP-5: Methode ('hdg' Steuerkurs finden, 'wind' Wind finden) und Schritt
  crpMode: 'hdg', crpStep: 4,
  quiz: null,
};
const MODES = { hdg: 'Hold heading', trk: 'Correct for wind' };
// abgeleitete Werte, jeden Bildwechsel neu
const NAV = { leg: { along: 0, xt: 0, togo: 60, dist: 60 }, need: null, head: 0, cross: 0, t: 0 };
function navUpdate() {
  const a = S.ac;
  NAV.leg = legPos(a);
  NAV.need = forTrack(ROUTE.trk, S.tas, S.wd, S.ws);
  const c = comps(a.trk, S.wd, S.ws); NAV.head = c.head; NAV.cross = c.cross;
}
