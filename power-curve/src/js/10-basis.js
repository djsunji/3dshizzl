// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg((Math.round(n) || 0).toLocaleString('en-US'));
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// mode: 'fly' (gerechneter Flug) oder 'bal' (waagrechter Flug, mit den Reglern im Reiter Curve eingestellt). who: 'demo' (Pilot) oder 'user' (Hand).
// phase: 'fly', 'done'. show: Zusätze im Bild ('split' Widerstand in zwei Schichten, 'vmp', 'force' Pfeile, 'flow' Wirbel an den Flügelspitzen)
const S = { mode: 'bal', view: 'wall', scn: 'sink', tech: 'ok', who: 'demo', phase: 'fly', show: '', play: true, slow: 1, labels: true, coach: true, t: 0, q: 'kt' };
const has = k => (' ' + S.show + ' ').includes(' ' + k + ' ');
// Einstellungen im Reiter Curve; lv −1 = Schub genau passend. y: 'D' Schub (Kraft) oder 'P' Leistung. Gezeichnet wird weich nachgeführt.
const BAL = { ac: 'c172', kt: 95, lv: -1, m: 1157, cf: 0, h: 1000, bank: 0, eng: 1, y: 'D' };
