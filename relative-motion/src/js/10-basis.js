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
// k: Fall (05-rechnen.js), v: Eingaben; blind: Lösung verdeckt (Übung); frz: Flugzeuge warten am Start; stop: Bild hält bei dieser Zeit an («Judge it»)
const S = { mode: 'les', k: 'opp', v: defs('opp'), view: 'over', t: 0, play: true, rate: 1, done: false, blind: false, frz: false, stop: 0, cloud: false, labels: true };
let FL = null, FL_KEY = '', NOW = null;
const flHooks = [];
function flight() { const k = S.k + JSON.stringify(S.v); if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.k, S.v); flHooks.forEach(f => f(FL)); dirty = true; } NOW = rel(FL, S.t); return FL; }
const dur = () => clamp(FL.T, 9, FL.g === 'cross' ? 17 : 15);          // so viele Sekunden dauert ein Flug im Bild
const viewOf = (k, w) => CASES[k].views.includes(w) ? w : CASES[k].view;
// Fall laden; o: { mode, view, soft: Kamera nur neu einpassen, noCam, blind, frz, stop }
function load(k, v, o) {
  o = o || {}; Object.assign(S, { k, v: tidy(k, { ...defs(k), ...v }), t: 0, done: false, play: !o.frz, blind: !!o.blind, frz: !!o.frz, stop: o.stop || 0, mode: o.mode || S.mode }); if (!o.soft) S.rate = 1;
  flight(); placeAll(1); if (o.noCam) { S.view = viewOf(k, S.view); } else go(viewOf(k, o.view || S.view)); syncUi();
}
function restart() { S.t = 0; S.done = false; S.play = true; dirty = true; }
const sideS = b => Math.abs(b) < 0.5 ? 'ahead' : Math.abs(b) > 179.5 ? 'behind' : Math.round(Math.abs(b)) + '° ' + (b > 0 ? 'right' : 'left'), brgS = sideS, rngS = d => d < 0.95 ? Math.round(d * 185.2) * 10 + ' m' : nmS(d), degS = a => N1(a, a < 1 ? 2 : 1) + '°';
