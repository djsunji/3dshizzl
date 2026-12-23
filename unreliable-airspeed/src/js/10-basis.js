// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05 (Flug) und 06 (Luftdaten). Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg(Math.round(n).toLocaleString('en-US'));
const degS = (r, d) => { const v = (r / DEG).toFixed(d || 0); return neg(+v === 0 ? (d ? (0).toFixed(d) : '0') : v) + '°'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug), 'cmp' (zwei Techniken in derselben Lage) oder 'bench' (Prüfstand der Sonden, Flugzeug fliegt nach Knöpfen).
// who: 'demo' (Pilot), 'user' (die Hand) oder 'pp' (Pitch und Schub halten). phase: 'fly', 'ask' (welcher Quelle glaubst du?), 'done'.
// truth: wahre Fahrt und Höhe zeigen. slow: 1, 0.5 oder 3 (Zeitraffer).
const S = { mode: 'fly', view: 'behind', scn: 'climb', tech: 'ok', who: 'demo', phase: 'fly', play: true, slow: 1, labels: true, truth: true, t: 0, q: 'kt', flyTab: 'ok', bench: { pit: 'ok', st: 'ok', vv: 0, acc: 0 }, pp: { th: 3.7, n: 0.23, ft: 10000 } };
const TRUE_C = '#17a34a', TCOL = ['#16a34a', '#f0700c'];
