// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const degS = (r, d) => { const v = (r / DEG).toFixed(d || 0); return neg(+v === 0 ? '0' : v) + '°'; };
const gS = n => neg((Math.abs(n) < 0.05 ? 0 : n).toFixed(1)) + ' g';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug), 'cmp' (mehrere Flugzeuge mit derselben Störung) oder 'bal' (Gleichgewicht im Horizontalflug, mit Reglern).
// who: 'demo' (der Pilot fliegt), 'user' (die Hand fliegt), 'run' (fester Ablauf). phase: 'fly', 'done'. show: Zusatz im Bild.
const S = { mode: 'fly', view: 'behind', scn: 'nd', tech: 'ok', who: 'demo', phase: 'fly', cmp: 'nd', run: '', show: '', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'h', hidden: false };
// Gleichgewicht: Fahrt, Schwerpunkt (% MAC), Klappen, und wer das Moment ausgleicht ('trim' = die Flosse, 'elev' = das Höhenruder bei fester Flosse)
const BAL = { kt: 250, cg: 22, conf: 0, by: 'trim', tu: 0 };
// Vergleiche: Störung und Techniken (die erste ist die richtige) oder dieselbe Technik bei drei Geschwindigkeiten
const CMP = {
  nd: { n: 'Nose-down runaway', scn: 'nd', t: ['ok', 'late', 'none'], q: 'h' },
  nu: { n: 'Nose-up runaway', scn: 'nu', t: ['ok', 'late', 'none'], q: 'kt' },
  fast: { n: 'Slow, medium, fast', scn: 'nd', t: ['late', 'late', 'late'], kt: [220, 270, 320], q: 'F' },
  stuck: { n: 'Switches do not help', scn: 'stuck', t: ['ok', 'late', 'hold'], q: 'F' },
  heavy: { n: 'The wheel is too heavy', scn: 'heavy', t: ['ok', 'coaster'], q: 'tu' },
};
const TCOL = ['#16a34a', '#f08c00', '#d6246e'];
