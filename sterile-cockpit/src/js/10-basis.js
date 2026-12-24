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
// im Cockpit und auf dem Rollweg: int (Störung mitten in der Liste), case (echte Fälle), list (Arten der Liste)
// Versuche im Cockpit: run (Liste mit Störungen), look (hinsehen oder nur antworten)
// Freistehend: sky (sterile Zeit im Flug), gate (Versuch: meldet sich die Kabine?), card (gute und schlechte Liste), data (Studien)
const S = {
  mode: 'int', view: 'back', labels: true,
  at: 0, how: 'on', horn: false,                        // Störung bei Punkt, Verhalten danach, Startwarnung geht
  id: 'dtw', sty: 'flow',                               // Fall, Art der Liste
  mark: false,                                          // Versuch run: Platz halten
  pos: 5, low: false,                                   // Ort im Flug (%), niedriger Reiseflug
  card: 'good', d: 'dev',                               // Karte, Studie
};
const STUDIO = ['sky', 'gate', 'card', 'data'], PLAY = ['int', 'case', 'list'], EXP = ['run', 'look', 'gate'];
const inStudio = () => STUDIO.includes(S.mode), inPlay = () => PLAY.includes(S.mode), hasExp = () => EXP.includes(S.mode), inSky = () => S.mode === 'sky' || S.mode === 'gate';
