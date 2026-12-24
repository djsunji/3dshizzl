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
const V = (x, y, z) => new T.Vector3(x, y, z), Y = ft => ft * FTK, W3 = a => V(a[0] / 1000, a[1] / 1000, a[2] / 1000), D3 = a => V(a[0], a[1], a[2]);
// Boden des Rechenkerns: das echte Gelände der Orbe-Ebene
GND.at = (x, z) => hAt(x / 1000, z / 1000) * 1000; GND.ft = hAt(HOME.x, HOME.z) / FTK;

/* ---------- Zustand ---------- */
// cmp: '' ein Flugzeug, sonst ein Vergleich aus VERGL; glass: Haut durchsichtig; t0/stop0: Anfang und Ende einer Schleife (s)
const DEF = { cmp: '', kind: 'level', agl: 1500, ias: 100, pull: 1.5, wind: 0, da: 0, m: 3600, after: 7, glass: false, rate: 1, play: true, t0: 0, stop0: 0 };
const S = Object.assign({ view: 'follow', labels: true, quiz: null, man: false, night: false, task: 'mid', t: 0 }, DEF);
let FL = [], F = [], fleetId = 0;                // FL: Abläufe (gerechnet), F: Flugzeuge im Bild, F[0] ist das eigene
const hooks = [], FCACHE = {}, SIMK = ['cmp', 'kind', 'agl', 'ias', 'pull', 'wind', 'da', 'm', 'after'];
function rebuild() {
  const key = SIMK.map(k => S[k]).join(); FL = S.man ? [] : FCACHE[key] || (FCACHE[key] = fleet(S));
  F.length = 0; if (S.man) F.push({ man: true, name: 'You', col: '#e0257a' }); else FL.forEach(f => F.push({ fl: f, name: f.name, col: f.col }));
  S.t = S.t0; fleetId++; hooks.forEach(h => h()); dirty = true;
}
const durAll = () => S.man ? 0 : Math.max(...FL.map(f => f.dur)), near = v => ['follow', 'close', 'front', 'above', 'ground'].includes(v), inCab = v => v === 'cabin' || v === 'crew';
