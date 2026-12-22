// Grundlagen: Hilfen, Massstab, Überhöhung und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben. Die Höhen über der Schwelle werden je nach Ansicht mit EX.k
// gestreckt (×5 für die grossen Flächen, ×1 an der Piste): alles Betroffene hängt in Gruppen mit scale.y = EX.k um die Schwellenhöhe.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const m0 = n => fmt(n) + ' m', m1 = n => (Math.abs(n) < 9.95 && Math.abs(n - Math.round(n)) > 0.04 ? n.toFixed(1) : fmt(n)) + ' m';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Überhöhung ---------- */
const EX = { k: 5, to: 5, u: { value: 5 }, groups: [], flat: [] };   // groups: mitgestreckt; flat: Häuser usw., die ihre Form behalten
const TH_Y = THR_FT * FTK;
const EY = y => TH_Y + (y - TH_Y) * EX.k;                   // Höhe im Gitter (km) → Bild
const mY = m => TH_Y + m / 1000 * EX.k;                     // m über der Schwelle → Bild
const hW = (x, z) => EY(hAt(x, z));                         // Gelände im Bild
const gM = (x, z) => (hAt(x / 1000, z / 1000) - TH_Y) * 1000;   // Gelände in m über der Schwelle, x und z in m
function exSet(k) { EX.k = k; EX.u.value = k; for (const g of EX.groups) { g.scale.y = k; g.position.y = g.userData.y0 !== undefined ? g.userData.y0 : TH_Y * (1 - k); } for (const g of EX.flat) g.scale.y = 1 / k; dirty = true; }
// Werkstoff, der seine Höhe behält (Häuser): im Shader durch die Streckung geteilt
function flachMat(m) { m.onBeforeCompile = sh => { sh.uniforms.uEx = EX.u; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uEx;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.y /= uEx;'); }; m.customProgramCacheKey = () => 'flach'; return m; }

/* ---------- Zustand ---------- */
const S = {
  view: 'over', foc: 'bowl', play: true, rate: 2, labels: true, ex: 'auto',
  type: 'P1', num: 4, cwy: 0, swy: 0, resa: 240, emas: false, kt: 50,        // Pistenart, Codezahl, Freifläche, Stoppfläche, RESA, Fangbett, Tempo am Pistenende
  show: ['app', 'tr', 'ihs', 'con', 'toc'], hi: null,                        // sichtbare Flächen, hervorgehobene Fläche
  area: [],                                                                  // Schutzflächen am Boden: strip, grade, resa, cwy, swy, ofz
  pen: true, neu: false, line: false, clouds: true, night: false,
  ob: null, obK: 'crane', hud: 'dims',                                       // Hindernis { k, x, z, h }
  fl: 'app', t: 0, quiz: null,
  ac: { x: 0, z: 0, h: 0, hdg: 270, pit: 0, bank: 0, v: 0, ph: 'app', gear: 1, conf: 4 },
};
const cfg = () => ({ type: S.type, num: S.num, cwy: S.cwy, swy: S.swy, resa: S.resa });
let FL = null, FL_KEY = '';
const flHooks = [];
function flight() {
  const k = [S.fl, S.fl === 'over' ? S.kt + '|' + S.emas : ''].join('|');
  if (k !== FL_KEY) { FL_KEY = k; FL = fly(S.fl, { kt: S.kt, emas: S.emas }); flHooks.forEach(f => f(FL)); dirty = true; }
  return FL;
}
const GROUND = f => ['over', 'veer', 'hold', 'park'].includes(f);
