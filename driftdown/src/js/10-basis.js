// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km waagrecht; Höhen dreifach gezeichnet (EX = 3), y nach oben. Die Airway läuft entlang +x von
// Zürich (x = 0) über die Alpen nach Turin (x = 270); z quer dazu (+z rechts der Flugrichtung, das Tal liegt links).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ftS = n => fmt(Math.round(n / 100) * 100) + ' ft';
const flS = n => 'FL' + String(Math.round(n / 100)).padStart(3, '0');
const ktS = ms => Math.round(ms / KT) + ' kt';
const nmS = km => (km / 1.852).toFixed(0) + ' NM';
const pcS = g => (g < -0.00005 ? '−' : '+') + Math.abs(g * 100).toFixed(1) + ' %';
const mS = M => 'M' + M.toFixed(2).replace(/^0/, '');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Massstab ---------- */
const EX = 3;                                   // Höhen dreifach
const Y = ft => ft * 0.0003048 * EX;            // ft → Bild
const FTof = y => y / (0.0003048 * EX);         // Bild → ft

/* ---------- Zustand ---------- */
const S = {
  mode: 'dd', play: true, t: 0, view: 'all', labels: true,
  // Driftdown: Masse (t), Reiseflughöhe (ft), Ort des Ausfalls (km nach Zürich), Weg, Strategie, Wind (kt aus Norden), ISA-Abweichung, Enteisung
  m: 85, fl: 35000, sF: 60, route: 'cont', strat: 'gd', wind: 0, dT: 0, ai: false, sit: 'normal',
  // Reiseflug: Masse, Höhe, Wind (kt, + Rückenwind), ISA-Abweichung, Fahrt (EAS kt) oder benannte Fahrt, Vergleich mit Propeller
  cm: 80, cfl: 35000, cwind: 0, cdT: 0, cv: 0, cpick: 'mrc', prop: false, curve: 'drag',
};
const ROUTES = { cont: { n: 'Continue to Turin', s: 'Straight on, over the high Alps', c: '#16a34a' }, back: { n: 'Turn back to Zürich', s: '180° turn, same airway', c: '#1d6fe0' }, esc: { n: 'Escape route', s: 'ESKAP, down the valley to Turin', c: '#b45309' } };
const SITS = {
  normal: { n: 'Normal day', s: '85 t · ISA · FL350', m: 85, fl: 35000, dT: 0, ai: false, wind: 0 },
  heavy: { n: 'Heavy and hot', s: '97 t · ISA +20 · ice', m: 97, fl: 31000, dT: 20, ai: true, wind: 0 },
  north: { n: 'Heavy, north wind', s: '97 t · ISA +20 · 80 kt', m: 97, fl: 31000, dT: 20, ai: true, wind: 80 },
  light: { n: 'Light, cold', s: '70 t · ISA −10 · FL370', m: 70, fl: 37000, dT: -10, ai: false, wind: 0 },
};
// Driftdown-Ablauf: Fahrt im Bild (km je Sekunde); der Flug beginnt 35 km vor dem Ausfall
const PRE = 35;
