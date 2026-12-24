// Grundlagen: Hilfen und Zustand. Im Bild y nach oben, das Flugzeug schaut nach +x, der Kapitän sitzt links (z < 0).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// im Cockpit: gaze (die Augen der beiden im Endanflug), mon (Versuch: selbst überwachen), say (Versuch: richtig ansprechen)
// Freistehend: aov (Flugprofil mit Anfälligkeit), place (Versuch: jetzt oder später), sfo (Flug 214), data (Studien)
const S = {
  mode: 'gaze', view: 'back', labels: true,
  kind: 'good', every: 8,                               // Blickmuster, Abstand zwischen zwei Blicken aufs Tempo (s)
  busy: false,                                          // Versuch mon mit Nebenaufgabe
  pos: 48, d: 'dev',                                    // Ort im Flug (%), Studie
};
const STUDIO = ['aov', 'place', 'sfo', 'data'], PLAY = ['gaze', 'sfo'], EXP = ['mon', 'say', 'place'];
const inStudio = () => STUDIO.includes(S.mode), inPlay = () => PLAY.includes(S.mode), hasExp = () => EXP.includes(S.mode), inSky = () => S.mode === 'aov' || S.mode === 'place';
