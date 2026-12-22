// Grundlagen: Hilfen, Zustand, Farben der Gesetze. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const neg = s => String(s).replace('-', '−');
const degS = (r, d) => { const v = (r / DEG).toFixed(d || 0); return neg(+v === 0 ? '0' : v) + '°'; };
const gS = n => neg((Math.abs(n) < 0.05 ? 0 : n).toFixed(1)) + ' g';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LAWC = { normal: '#16a34a', alt: '#d48806', altnp: '#c2570c', direct: '#e0364b', mech: '#7c3aed', abn: '#7c3aed' };
const LAWS = { normal: 'Normal', alt: 'Alternate', altnp: 'Alternate', direct: 'Direct', mech: 'Mechanical', abn: 'Abnormal attitude' };
const CMP_LAWS = ['normal', 'alt', 'direct'];

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug) oder 'cmp' (drei Flugzeuge, ein Knüppel). ini: Ausgangslage. script: Eingaben, die von selbst ablaufen.
const INI0 = { law: 'normal', kt: 250, ft: 10000, conf: 0, gear: false, bank: 0, gam: 0, thr: 'auto', afloor: true, runway: false };
const S = { mode: 'fly', view: 'behind', play: true, slow: 1, labels: true, t: 0, ini: Object.assign({}, INI0), script: null, loop: 0, fails: {}, q: 'n', user: false };
