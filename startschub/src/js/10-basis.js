// Grundlagen: Hilfen, Pistenplan und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Startrichtung (Piste 27, x = 0 am Anfang der Piste), y = oben, z = rechts davon.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const tons = m => (m / 1000).toFixed(1);
const phone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Pistenplan (m ab dem Anfang der Piste 27) ---------- */
const RW = { L: RT.RWY.len, W: RT.RWY.w, H: RT.RWY.w / 2, thr: 0, stop: RT.RWY.len, clear: RT.RWY.len + RT.RWY.clear, resa: RT.RWY.len + 240, clW: 76, twZ: -190 };
// Hügel mit dem Mast (h in m über dem Platz) und die Dörfer der Landschaft
const HILL = { x: RT.OBX, z: 40, h: 46 }, HILLV = [6100, 1350];
const VIL0 = { birch: { x: HILLV[0], z: HILLV[1], big: 60 }, hof: { x: 2700, z: 1250, big: 34 }, moos: { x: 21000, z: 0, big: 80 }, erl: { x: -7408, z: 0, big: 50 }, riet: { x: -17594, z: 0, big: 60 }, hoch: { x: -29632, z: 0, big: 70 } };
const camAt = v => [v.x + v.big * 2.2 + 62, v.z + 128];

/* ---------- Zustand ---------- */
// c: Bedingungen und Wahl (siehe RT.defaults). T: gesetzte angenommene Temperatur (null = grösste erlaubte, 'toga' = voller Schub).
// sc: norm (beide Triebwerke), go, stop (Ausfall links), wrong (falsche Eingabe: zu wenig Schub, Anteil fr; tg = Fahrt, bei der voller Schub gesetzt wird). cmp: toga | calc | off (blaues Vergleichsflugzeug)
const S = { c: RT.defaults(), T: null, sc: 'norm', cmp: 'toga', view: 'over', play: true, t: 0, rate: 1, labels: true, bars: true, mode: 'flex', quiz: false, goal: 'flex', lanes: true, fr: 1, tg: null, ck: null };
const C = { a: '#d6246e', b: '#1d6fe0', ok: '#16a34a', bad: '#e0364b', amb: '#b26b00', navy: '#0b2350' };
const LCOL = { field: '#2f7de1', climb: '#17a267', obst: '#e08a00', brake: '#d63a45', tyre: '#8b5cf6', struct: '#64748b' };
const setT = () => S.T === 'toga' ? S.c.oat : S.T === null ? (P0.f.use ? P0.f.T : S.c.oat) : S.T;   // wirkliche Schub-Temperatur
let P0 = null, PL = null, LM0 = null;                    // P0: Plan mit der grössten Flex-Temperatur, PL: mit der gewählten, LM0: Grenzen bei dieser Temperatur
const isFlex = () => PL && PL.T > Math.max(S.c.oat, RT.tref(S.c));
