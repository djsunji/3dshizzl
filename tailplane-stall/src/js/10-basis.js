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
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (ein Flugzeug), 'cmp' (mehrere Flugzeuge) oder 'lab' (stetiger Flug mit Reglern).
// who: 'demo' (der Pilot fliegt), 'user' (die Hand fliegt), 'run' (fester Ablauf). phase: 'fly', 'done'. show: Zusatz im Bild.
const S = { mode: 'lab', view: 'behind', scn: 'flap', tech: 'ok', who: 'demo', phase: 'fly', cmp: 'tail', run: '', show: '', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'at', hidden: false };
// Regler: Fahrt, Klappen, Leistung (Schubbeiwert), Eis, Schwerpunkt (% MAC)
const LAB0 = { kt: 85, f: 20, CT: 0.1, ice: 'clean', cg: 22 }, LAB = Object.assign({}, LAB0);
// Vergleiche: Vorführung, Technik je Flugzeug, dazu Eis oder Klappen je Flugzeug
const CMP = {
  tail: { n: 'Tail stall: early, late, never', s: 'Right recovery, 4 s late, hands off', scn: 'flap', t: ['ok', 'late', 'none'], q: 'h' },
  swap: { n: 'Tail stall: right or wrong', s: 'Pull and flaps back, or push and power', scn: 'power', t: ['ok', 'wrong'], q: 'h' },
  wing: { n: 'Wing stall: right or wrong', s: 'Push and power, or pull and flaps up', scn: 'wing', t: ['ok', 'wrong'], q: 'h' },
  flaps: { n: 'Flaps 10, 20 or 40', s: 'The same ice, the same speed', scn: 'final', t: ['late', 'late', 'late'], over: [{ tgt: 10 }, { tgt: 20 }, { tgt: 40 }], nm: ['Flaps 10', 'Flaps 20', 'Flaps 40'], q: 'at', end: 26 },
  ice: { n: 'Three kinds of ice', s: 'None, inter-cycle, failed boot', scn: 'flap', t: ['late', 'late', 'late'], over: [{ ice: 'clean' }, { ice: 'inter' }, { ice: 'boot' }], nm: ['No ice', 'Inter-cycle ice', 'Failed-boot ice'], q: 'F', end: 26 },
};
const TCOL = ['#16a34a', '#f08c00', '#d6246e'];
