// Grundlagen: Hilfen, Massstab und Zustand. Die Flugphysik steht in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10);
const kt = v => Math.round(v) + ' kt';
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z), Y = ft => ft * FTK;

/* ---------- Zustand ---------- */
// cmp: '' ein Flugzeug, sonst ein Vergleich aus VERGL; wing: '' | 'force' (Kraft je Streifen) | 'flow' (Anströmung an beiden Flügeln);
// mass: umlaufende Massen zeigen; low: Boden 500 ft unter dem Anfang; vec: Nase und Flugweg; t0/stop: Anfang und Ende einer Schleife (s)
const DEF = { cmp: '', dir: -1, turns: 3, tech: 'pare', cg: CG0, B: 0, th: 0, ail: 0, flaps: 0, wing: '', mass: false, low: false, vec: false, trail: true, rate: 1, play: true, t0: 0, stop: 0 };
const S = Object.assign({ view: 'follow', labels: true, quiz: null, man: false, night: false, task: 'left', help: true, t: 0 }, DEF);
let FL = [], F = [], fleetId = 0;                // FL: Abläufe (gerechnet), F: Flugzeuge im Bild, F[0] ist das eigene
const hooks = [];
const FCACHE = {};
function rebuild() {
  const key = [S.cmp, S.dir, S.turns, S.tech, S.cg, S.B, S.th, S.ail, S.flaps].join();
  if (S.man) FL = []; else { FL = FCACHE[key] || (FCACHE[key] = fleet(S)); }
  F.length = 0; if (S.man) F.push({ man: true, name: 'You', col: '#e0257a' }); else FL.forEach(f => F.push({ fl: f, name: f.name, col: f.col }));
  S.t = S.t0; fleetId++; hooks.forEach(h => h()); dirty = true;
}
const durAll = () => S.man ? 0 : Math.max(...FL.map(f => f.dur)), near = v => ['follow', 'ride', 'above', 'front', 'beam'].includes(v), inCab = v => v === 'pilot';
