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
const dg = v => { const r = Math.round(v); return neg(r === 0 ? 0 : r) + '°'; };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches, calmMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug), 'cmp' (mehrere Flugzeuge) oder 'lab' (fester Anstellwinkel mit Reglern).
// who: 'demo' (der Pilot fliegt), 'user' (die Hand fliegt). phase: 'fly', 'done'. show: Zusatz im Bild.
const S = { mode: 'lab', view: 'side', scn: 'deep', tech: 'ok', who: 'demo', phase: 'fly', cmp: 'tail', show: '', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'a', hidden: false };
// Regler: Anstellwinkel, Höhenruder (+ = ziehen), Trimmung (+ = Nase hoch), Schwerpunkt (% der Flügeltiefe), Leitwerk, Antrieb des Ruders
const LAB0 = { a: 5, de: 0, st: 0, cg: 34, pl: 'T', drv: 'hyd' }, LAB = Object.assign({}, LAB0);
// Vergleiche: je Flugzeug Vorführung, Technik und Abweichungen
const CMP = {
  tail: { n: 'T-tail or low tail', s: 'Stalled, then the column is let go', scn: ['deep', 'low'], t: ['none', 'none'], over: [{}, { ft: 18000 }], nm: ['CRJ900, T-tail', 'A321neo, low tail'], q: 'a', end: 95 },
  when: { n: 'Early, late, never', s: 'When does the full push come?', scn: ['deep', 'deep', 'deep'], t: ['ok', 'late', 'none'], nm: ['After 1 s', 'After 15 s', 'Never'], q: 'h', end: 95 },
  push: { n: 'Let the pusher work', s: 'Or fight it for a moment, or all the time', scn: ['pusher', 'pusher', 'pusher'], t: ['ok', 'late', 'wrong'], nm: ['Lets it push', 'Fights it for 3 s', 'Keeps fighting'], q: 'h', end: 85 },
  cg: { n: 'Forward or aft loading', s: 'The column is let go after the stall', scn: ['deep', 'deep'], t: ['none', 'none'], over: [{ cg: 0.25 }, { cg: 0.40 }], nm: ['CG 25 %', 'CG 40 %'], q: 'a', end: 95 },
  trim: { n: 'With or without nose-down trim', s: 'Stabiliser fully nose-up, push after 24 s', scn: ['trim', 'trim'], t: ['late', 'late'], over: [{}, { noTrim: true }], nm: ['Push and trim', 'Push only'], q: 'a', end: 95 },
  drive: { n: 'Hydraulic or tab-driven elevator', s: 'The same full push after 15 s', scn: ['deep', 'tab'], t: ['late', 'late'], nm: ['Hydraulic', 'Tab-driven'], q: 'de', end: 95 },
};
const TCOL = ['#16a34a', '#f08c00', '#d6246e'];
