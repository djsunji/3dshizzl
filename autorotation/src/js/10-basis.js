// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist die Landefläche.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const rund = (n, k) => Math.round(n / k) * k;
const ftm = (m, k) => fmt(rund(m / FTM, k || 1)) + ' ft';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'side', play: true, rate: 1, labels: true, t: 0, site: 'field',
  kind: 'full', act: 'ok', mass: 1088, pa: 0, oat: 15, wind: 0, wdir: 0, kt0: 90, h0: 700, tF: 3, delay: 1, kt: 70, nr: 100, turn: 0, bank: 0, pw: false, plan: undefined,
  air: false, slice: true, rings: true, disc: false, force: false, trace: true, cmp: null,        // Luftströmung, Schnitt, Randwirbel, Blattbereiche, Kräfte, Flugweg, Vergleichsflüge
  blatt: 0.5, from: 0, zoom: 1, quiz: null, ask: null, hand: false, hw: 0, h: NEW(),               // blatt: Schnitt im Blattbild (Anteil am Radius)
};
S.h.ph = 'fly';
// Grundeinstellung je Art des Flugs
const KDEF = { full: { view: 'side', trace: true }, hover: { view: 'side', h0: 5, kt0: 0, tF: 2.5, trace: false }, hold: { view: 'side', h0: 1500, trace: false } };
const FKEYS = ['kind', 'act', 'mass', 'pa', 'oat', 'wind', 'wdir', 'kt0', 'h0', 'tF', 'delay', 'kt', 'nr', 'turn', 'bank', 'pw', 'plan'];
const flOpt = o => { const q = {}; for (const k of FKEYS) if (S[k] !== undefined) q[k] = S[k]; return Object.assign(q, o || {}); };
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 40) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = '', OFF = [0, 0];
const flHooks = [], AIM = 60;                                                          // Zielpunkt: Dreieck auf der FATO bei x = 60 m
// Verschiebung ins Bild: der richtig geflogene Flug setzt am Zielpunkt auf. Fehler und Vergleiche beginnen am gleichen Ort und enden woanders.
function offOf(o) {
  if (o.kind === 'hold') return [-900, 0]; if (o.kind === 'hover' && o.h0 <= 16 && o.kt0 < 8) return [0, 0];
  const r = Object.assign({}, o, { act: 'ok' }); if (S.cmp) Object.assign(r, { kt: 70, nr: 100, wind: 0, mass: 1088, pa: 0, oat: 15 }); const R = getFlight(r); return [AIM - R.xT, -R.zT];
}
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o) + (S.cmp || ''); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); OFF = offOf(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1];
const siteAt = () => atmo(S.pa, S.oat);
const iasKt = h => h.V * Math.sqrt(siteAt().sig) / KTM;
/* Vergleichsflüge: gleicher Ausfall, anderer Weg nach unten */
const CMPS = {
  speed: () => [['55 kt', '#1d6fe0', { kt: 55, nr: 90 }], ['90 kt', '#16a34a', { kt: 90, nr: 90 }], ['30 kt', '#e8590c', { kt: 30, nr: 90 }]],
  wind: () => [['15 kt headwind', '#e8590c', { wind: 15, wdir: 0 }], ['Calm', '#1d6fe0', { wind: 0 }], ['15 kt tailwind', '#16a34a', { wind: 15, wdir: 180 }]],
};
const cmpFl = () => S.cmp ? CMPS[S.cmp]().map(([n, c, o]) => ({ n, c, o, R: getFlight(flOpt(Object.assign({ act: 'ok' }, o))) })) : [];
const cmpNow = o => Object.keys(o).every(k => S[k] === o[k] || (k === 'wdir' && !S.wind));
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0;
