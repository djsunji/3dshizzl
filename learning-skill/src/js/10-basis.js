// Grundlagen: Hilfen und Zustand. Im Bild y nach oben, das Flugzeug schaut nach +x, der Kapitän sitzt links (z < 0).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// im Cockpit: flow (Griffe lernen), type (anderer Typ), phase (Phasen des Lernens), slip (Ausrutscher), catch (mitdenken)
// auf der Piste: land. Freistehend: curve (Lernkurve), forget (Vergessen), plan (Wiederholen), fade (was verblasst), drive (Antrieb)
const S = {
  mode: 'phase', view: 'back', labels: true,
  reps: 1, mental: false,                               // Wiederholungen, nur in Gedanken
  slip: 'ok', conf: false, att: 100, cyc: 0,            // Fall, berühren und prüfen, Aufmerksamkeit (%), frische Klappenbewegungen
  lk: 'learn', ln: 60, test: false,                     // Landungen: learn, blind, block, mix; Anzahl; Prüfung eine Woche später
  day: 30, drive: 50, hard: 0.5,                        // Prüfungstag, Antrieb (%), Schwierigkeit 0 … 1
};
const STUDIO = ['curve', 'forget', 'plan', 'fade', 'drive'];
const inStudio = () => STUDIO.includes(S.mode), inCock = () => !inStudio() && S.mode !== 'land';
