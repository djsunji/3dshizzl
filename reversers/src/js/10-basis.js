// Grundlagen: Hilfen, Lageplan und Zustand. Die Rechnungen stehen in 05-rechnen.js (BR).
// Im Bild: 1 Einheit = 1 m. x = Pistenrichtung (Piste 27, x = 0 an der Schwelle), y = oben, z = rechts davon (Norden).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = BR, LW = { RWY: BR.RWY };
const fmt = n => Math.round(n).toLocaleString('en-US'), r10 = n => fmt(Math.round(n / 10) * 10);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Lageplan (m ab der Schwelle 27), wie in seitenwind/ ---------- */
const PLAN = { RWY: { len: LW.RWY.len, w: LW.RWY.w }, TIP: { x: 500, z: -1750 }, LAKE: { x: 250, z: 7400 }, POND: { x: 2130, z: 190 }, ARP: { x: 1400, z: 0 } };
const RW = { L: PLAN.RWY.len, W: PLAN.RWY.w, H: PLAN.RWY.w / 2, thr: 0, stop: PLAN.RWY.len, clear: PLAN.RWY.len, resa: PLAN.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// scene: roll gerechnete Landung (abspielen), sys stehendes Flugzeug mit der Spoilerlogik, air Flügelschnitt in der Luftströmung,
//        eng aufgeschnittenes Triebwerk, tgt Schalenumkehrer der 737-200, try selber bremsen
const STD = {
  surf: 'dry', spo: 'auto', ab: 'med', rev: 'idle', man: '0', cas: '',      // Landung; cas: fester Fall (tam, late, one …)
  arm: 1, ll: 'idle', lr: 'idle', gl: 1, gr: 1,                             // Spoilerlogik: scharf, Hebel links/rechts, Federbeine
  ang: 0,                                                                    // Spoilerwinkel im Luftstrom (Grad)
  k: 1, kt: 120, n: 1, locks: 'ccc',                                         // Umkehrer: Hülse, Fahrt, Drehzahl (1 voll, 0 Leerlauf), drei Verriegelungen (c zu, o offen)
  ts: 'dry', tab_: 'med', tf: 'any',                                         // selber bremsen: Piste, Autobrake, Störung
};
const S = Object.assign({ scene: 'roll', play: true, t: 0, rate: 1, view: 'side', labels: true, forces: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', aero: '#2f9bff', rev: '#ff9f1c', brk: '#f0465a', lift: '#8fd3ff', load: '#42d392' };
// Fälle mit festem Ablauf (überschreiben die Knöpfe)
const CASES = {
  tam: { n: 'One lever left in climb', c: { surf: 'wet', head: 0, old: 1, stuck: 1, ab: 'med', rev: 'max', man: [6, 1] } },
  late: { n: 'Reverse 15 s late', c: { surf: 'slip', ab: 'med', rev: 'max', revAt: 15 } },
  take: { n: 'Pedals at 60 kt', c: { surf: 'dry', ab: 'med', rev: 'idle', take: 60 } },
  inop: { n: 'Left reverser locked out', c: { surf: 'dry', ab: 'med', rev: 'max', inop: 1 } },
  full: { n: 'Max reverse down to 25 kt', c: { surf: 'dry', ab: 'med', rev: 'full' } },
};
const rollCfg = () => S.cas ? CASES[S.cas].c : { surf: S.surf, spo: S.spo, ab: S.ab, rev: S.rev, man: S.man === '1' ? [2, 1] : null };
