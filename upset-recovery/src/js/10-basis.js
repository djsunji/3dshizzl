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
// mode: 'fly' (ein Flugzeug) oder 'cmp' (drei Techniken in derselben Lage). who: 'demo' (der Pilot fliegt), 'user' (die Hand fliegt),
// 'run' (feste Eingaben) oder 'pose' (angehaltene Lage). phase: 'ask' (erst ansagen), 'fly', 'done'. show: Zusatz im Bild.
const S = { mode: 'fly', view: 'behind', scn: 'low', tech: 'ok', who: 'demo', phase: 'fly', cmp: 'low', run: '', pose: '', ini: null, show: '', play: true, slow: 1, labels: true, coach: true, t: 0, tries: 0, q: 'h' };
// Vergleiche: Lage und drei Techniken (die erste ist immer die richtige)
const CMP = {
  high: { n: 'Nose high', scn: 'high', t: ['ok', 'hold', 'early'], q: 'kt' },
  trim: { n: 'Trimmed up', scn: 'hightrim', t: ['ok', 'bank', 'pushonly'], q: 'a' },
  low: { n: 'Nose low, banked', scn: 'low', t: ['ok', 'pull', 'late'], q: 'h' },
  inv: { n: 'Almost inverted', scn: 'inv', t: ['ok', 'nounload', 'long'], q: 'ph' },
  dive: { n: 'Steep dive', scn: 'dive', t: ['ok', 'noslow', 'late'], q: 'kt' },
  stall: { n: 'Stall', scn: 'stall', t: ['ok', 'thrust', 'early'], q: 'a' },
  cruise: { n: 'Stall at FL370', scn: 'cruise', t: ['ok', 'thrust', 'early'], q: 'h' },
  decay: { n: 'Speed decay', scn: 'decay', t: ['ok', 'none'], q: 'kt' },
};
const TCOL = ['#16a34a', '#f08c00', '#d6246e'];
