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
// mode: 'yd' (747 fliegt frei, Gierdämpfer schaltbar), 'mt' (737-200 fliegt frei, Mach trim schaltbar), 'lvl' (737-200 waagrecht mit wählbarer
// Machzahl, Kraft am Horn) oder 'cmp' (mehrere Flugzeuge nebeneinander). who: 'none', 'chase', 'ail' (747), 'early', 'late' (737), 'user' (die Hand).
const S = { mode: 'yd', view: 'behind', who: 'none', cmp: 'on', show: '', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'ph', loop: true, over: '' };
const Y0 = { fc: 'cr', up: true, lo: true, wash: true, dih: 1, fault: '', bank: null, who: 'none', gust: true }, M0_ = { mach: true, M: 0.77, who: 'none' };
let YO = Object.assign({}, Y0), MO = Object.assign({}, M0_); const LV = { M: 0.80, mach: false };
// Vergleiche: ac = Flugzeug, o = Zustand je Flugzeug, n = Namen
const CMP = {
  on: { n: 'Dampers off, one, both', s: 'Same gust at 40,000 ft', ac: 'yd', N: ['Off', 'One on', 'Both on'], o: [{ up: false, lo: false }, { lo: false }, {}], q: 'ph', v: 'behind' },
  alt: { n: 'Low, medium, high', s: 'Dampers off', ac: 'yd', N: ['Approach', '20,000 ft', '40,000 ft'], o: ['app', 'mid', 'cr'].map(fc => ({ fc, up: false, lo: false })), q: 'ph', v: 'behind' },
  pilot: { n: 'Pilot against Dutch roll', s: 'Hands off · ailerons · pedals', ac: 'yd', N: ['Hands off', 'Ailerons', 'Pedals'], o: ['none', 'ail', 'chase'].map(who => ({ up: false, lo: false, who })), q: 'ph', v: 'behind' },
  dih: { n: 'Less or more dihedral effect', s: 'Dampers off', ac: 'yd', N: ['Weak', 'As built', 'Strong'], o: [0.4, 1, 1.3].map(dih => ({ up: false, lo: false, dih })), q: 'ph', v: 'behind' },
  mach: { n: 'Mach trim off and on', s: 'Same nudge at M 0.77', ac: 'mt', N: ['Off', 'On'], o: [{ mach: false }, {}], q: 'h', v: 'path' },
  save: { n: 'React early or late', s: 'Mach trim off', ac: 'mt', N: ['Early', 'At MMO', 'Nobody'], o: ['early', 'late', 'none'].map(who => ({ mach: false, who })), q: 'h', v: 'path' },
};
const TCOL = ['#e0364b', '#f08c00', '#16a34a'], TC = i => (CMP[S.cmp].N.length === 2 ? [TCOL[0], TCOL[2]] : ['save'].includes(S.cmp) ? [TCOL[2], TCOL[1], TCOL[0]] : ['pilot', 'alt', 'dih'].includes(S.cmp) ? ['#1d6fe0', '#16a34a', '#d6246e'] : TCOL)[i];
