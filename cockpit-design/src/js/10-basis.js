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
// im Cockpit: eye (Augpunkt), reach (Reichweite), zone (Blickwinkel), look (Hebel und Sperren), way (Richtung), col (Farben), dark (Störung im Überkopfpaneel)
// auf der Werkbank: knobs (Hebelformen), sw (Hebel ertasten), lev (Hebel und Zeiger), alt (Höhenmesser), chk (Triebwerke prüfen), tee (Basic T)
const S = {
  mode: 'eye', view: 'side', labels: true,
  seat: 0, rvr: 366, fog: true,                         // Augenhöhe gegenüber dem Augpunkt (cm), Sichtweite (m)
  stat: 178, fit: true, to: 'thr',                      // Körpergrösse (cm), Sitz eingestellt, Ziel der Hand
  spot: 'pfd', look: 'gear',                            // Blickwinkel zu diesem Teil; Teil mit Sperre
  col: 'red', cvd: 'none',                              // Farbe der Meldung, Farbsehen
  quiet: false,                                         // Überkopfpaneel: dunkel, wenn alles normal ist
  knob: 'all', night: false,                            // Hebelform, im Dunkeln
  shaped: false, map: 'match', alt: '3p', chk: 'small', tee: 'six',
};
const STUDIO = ['knobs', 'sw', 'lev', 'alt', 'chk', 'tee'];
const inStudio = () => STUDIO.includes(S.mode);
