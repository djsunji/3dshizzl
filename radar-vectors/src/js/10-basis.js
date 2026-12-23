// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)
// Farben: Achse und Gleitweg türkis, Azimutstrahl violett, Höhenstrahl rosa, Rundsichtradar grün, befohlener Kurs weiss, Weg über Grund magenta
const COL = { path: '#22d3ee', az: '#8b5cf6', el: '#ec4899', asr: '#22c55e', cmd: '#ffffff', trk: '#ff4fa0', bad: '#ff4d6d', warn: '#f59e0b', ok: '#22c55e', wind: '#38bdf8' };

/* ---------- Zustand ---------- */
// scn: vec, thru, drift, desc, sra, par (Drehbuch in 05-rechnen.js) oder gv, gt (Spiel); die Werte darunter gehen in den Flug
const FLY = { ang: 30, D: 12, alt: 4000, kt: 180, wd: 180, wk: 0, y0: 0, vis: true, clr: true, fail: 'none', end: 2, say: true, cold: false, corr: true, app: 140, bias: 60 };
const DEF = Object.assign({ scn: 'vec', rate: 6, play: true, from: ['go', 0], beam: 'none', scope: 'ppi', cov: false, mva: false, acc: false, pics: 'none', path: true, plan: true, arrows: false, angle: false, link: true, clouds: true, low: false, ceil: 1500, inst: true }, FLY);
const S = Object.assign({ view: 'over', labels: true, night: false, voice: false, t: 0, evT: 0, clk: 0, quiz: null, ac: null }, DEF);
const live = () => S.scn === 'gv' || S.scn === 'gt', radarF = () => S.scn === 'par' || S.scn === 'sra' || S.scn === 'gt', ilsF = () => S.scn === 'vec' || S.scn === 'thru' || S.scn === 'gv';
let FL = null, FL_KEY = '';
function flight() {
  if (live()) return FL; const o = { mode: S.scn }; for (const k in FLY) o[k] = S[k];
  const k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = fly(o); dirty = true; } return FL;
}
// Spiel: der Flug wächst mit der Zeit
let liveN = 0;
function startLive(sim, scn) { S.scn = scn; FL = { s: sim, S: [rowOf(sim), rowOf(sim)], P: sim.P, EV: sim.EV, o: sim.o, live: true, end: 1e9 }; FL_KEY = 'live' + (++liveN); S.t = 0; S.evT = -1; S.hold = 0; }
function growLive() { const s = FL.s; while (s.t < S.t + DT * 2 && FL.end > 1e8) { s.step(); FL.S.push(rowOf(s)); if (s.done || (s.P.ga !== undefined && s.t > s.P.ga + 14) || s.t > 1500 || (S.scn === 'gv' && (Math.abs(s.a.z) > 33 || s.a.x < -30 || s.a.x > 37))) { FL.out = !s.done && s.P.ga === undefined; FL.end = (FL.S.length - 2) * DT; } } }
const flEnd = () => FL.end;
const inCab = v => v === 'pilot', near = v => v === 'par' || v === 'asr';
