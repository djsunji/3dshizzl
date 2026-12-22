// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const k100 = n => fmt(Math.round(n / 100) * 100);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'ac' Flugzeug auf dem Vorfeld, 'door' Kabinentür, 'cargo' Frachttür, 'glass' Frontscheibe, 'fit' Einbau der Scheibe, 'cab' Kabinenfenster, 'rain' Anflug im Regen
const DEF = () => ({
  play: true, t: 0,
  open: 0, look: 'all', light: 0,                                           // Flugzeug: Türen offen (0 zu, 1 auf), hervorgehobene Gruppe, Türanzeige auf ECAM
  psi: 0, want: 0, bolts: true, cut: true,                                  // Kabinentür: Druck, Griff nach oben (0/1), Sicherung gegen Anheben, durchsichtige Haut
  seq: 'ok', vents: false,                                                  // Frachttür: 'ok', 'short' (Haken nicht zu), 'dc10' (Haken nicht zu, Klappe trotzdem zu)
  gl: 'all', apart: false, heat: 'fly', wx: 'cold', crack: '', f: -1,       // Frontscheibe: f Sekunden seit dem Auslösen
  kts: 340, fit: 'ok', pane: '',
  rain: 2, wL: 0, wR: 0, coat: 0, rep: 0, dry: 0, blow: 0, ias: 140, fog: 0, // Regen: 0 trocken bis 3 stark; Wischer 0 aus, 1 langsam, 2 schnell
});
const S = Object.assign({ place: 'ac', view: 'all', labels: true }, DEF());
