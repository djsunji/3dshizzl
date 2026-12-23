// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen EX-fach überhöht.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, EX = 1.8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTM / 1000 * EX;             // ft → Bild
const hY = (x, z) => hM(x, z) / 1000 * EX;       // Gelände → Bild
const altS = h => h > 10050 ? 'FL' + String(Math.round(h / 100)).padStart(3, '0') : F0(Math.round(h / 10) * 10) + ' ft';

/* ---------- Zustand ---------- */
// mode: les (Lektion), check (Reiter Rules), game (Reiter Fly), quiz (Übung); val: 'm' = Faustregel, 'x' = exakt, sonst eine Zahl
// hide: die Lösung ist noch verdeckt (Aufgabe offen), die Flugzeuge warten am Start
const S = { mode: 'les', rule: 'rod', v: defs('rod'), val: 'm', view: 'side', t: 0, play: true, rate: 1, auto: true, done: false, hide: false, cloud: false, labels: true };
let FL = null, FL_KEY = '';
const flHooks = [], DUR = 15;                      // ein Flug dauert rund 15 s im Bild
const curVal = () => { const r = RULE[S.rule]; return S.val === 'm' ? r.m(S.v) : S.val === 'x' ? r.x(S.v) : +S.val; };
const safeVal = (r, v, a) => { const x = r.x(v); return r.id === 'te' ? clamp(a, 0, Math.atan(v.off / v.d) / DEG + 70) : clamp(a, r.id === 'xw' || r.id === 'wca' || r.id === 'hpa' || r.id === 'cold' ? 0 : x * 0.05, r.id === 'bank' || r.id === 'wca' ? 70 : r.id === 'xw' ? 110 : r.id === 'tod' ? Math.min(125, x * 2.5) : Math.max(x * 3, r.q * 3)); };   // Unsinn abfangen
function flight() {
  const k = S.rule + JSON.stringify(S.v) + curVal() + S.hide; if (k === FL_KEY) return FL;
  FL_KEY = k; FL = flyRule(S.rule, S.v, safeVal(RULE[S.rule], S.v, curVal())); flHooks.forEach(f => f(FL)); dirty = true; return FL;
}
function restart() { S.t = 0; S.done = false; S.play = true; dirty = true; }
