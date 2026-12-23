// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Höhen in echtem Massstab (nicht überhöht).
// Die Region (33-region.js) ist ein eigenes Bild: 1 Einheit = 10 km, Höhen achtfach.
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
// Farben: Frage bernstein, Antwort türkis, andere Flugzeuge blaugrau, Umweg und Verlust rot, Füllimpulse violett
const COL = { ask: '#f59e0b', rep: '#14b8a6', oth: '#7f93b2', bad: '#ff4d6d', sq: '#a78bfa', sl: '#8b5cf6', gr: '#22c55e', ht: '#f97316', path: '#22d3ee', brg: '#ec4899' };

/* ---------- Zustand ---------- */
// scn: Flug (FLY in 05-rechnen.js); st: gewählte Station; slow: Zeitlupe 1 : slow (0 = laufende Zeit); reg: Bild der Region
const DEF = {
  scn: 'still', st: 'WAL', nm: 10, ft: 9000, brg: 70, rate: 1, play: true, from: ['go', 0], slow: 0, m: 'X', f: 113.3,
  link: true, crowd: false, echo: false, sta: true, jit: true, srch: false, zero: true, tri: false, ring: false, spd: false, dd: false, vor: false,
  reg: false, n: 0, los: false, rd: 150, rft: 35000, aux: 'none', inst: true, clouds: true, low: false, ceil: 1500,
};
const S = Object.assign({ view: 'over', labels: true, night: false, t: 0, clk: 0, quiz: null, ac: null }, DEF);
const isFlight = () => S.scn !== 'still' && !S.reg;
const flEnd = () => FLY[S.scn].end;
const stn = () => STN[S.st];
const SP = k => V(STN[k].x, Y(STN[k].ft), STN[k].z);
