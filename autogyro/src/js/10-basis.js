// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0, Pistenrichtung), z nach rechts, y nach oben; y = 0 ist die Piste.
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
  kind: 'level', act: 'ok', mass: 450, pa: 0, oat: 15, wind: 0, wdir: 0, kt: 60, h0: 500, bank: 0, zt: 0, f: 1,
  air: false, slice: true, rings: false, disc: false, force: false, trace: true, duo: false, rud: 0,   // Luftströmung, Schnitt, Randwirbel, Blattbereiche, Kräfte, Flugweg, R44 daneben, Seitenruder
  blatt: 0.6, from: 0, zoom: 1, quiz: null, ask: null, hand: false, hw: 0, h: NEW(),                   // blatt: Schnitt im Blattbild (Anteil am Radius)
};
S.h.ph = 'fly';
// Grundeinstellung je Art des Flugs
const KDEF = { level: {}, glide: { h0: 1500 }, vert: { h0: 1500 }, takeoff: { h0: 0 }, land: { h0: 300, trace: true }, slow: { h0: 1500 }, rpm: {}, push: { kt: 60 } };
const STEADY = ['level', 'glide', 'vert'], stet = () => STEADY.includes(S.kind) && !S.hand;
const flOpt = o => Object.assign({ kind: S.kind, act: S.act, m: S.mass, pa: S.pa, oat: S.oat, wind: S.wind, kt: S.kt, h0: S.h0, bank: S.bank, zt: S.zt, f: S.f }, o || {});
const FCACHE = new Map();
function getFlight(o) { const k = JSON.stringify(o); let f = FCACHE.get(k); if (!f) { f = flight(o); FCACHE.set(k, f); if (FCACHE.size > 30) FCACHE.delete(FCACHE.keys().next().value); } return f; }
let FL = null, FL_KEY = '', OFF = [0, 0];
const flHooks = [], AIM = 130, START = 0;                                              // Aufsetzpunkt und Startplatz auf der Piste (m)
// Verschiebung ins Bild: der richtig geflogene Flug setzt am Zielpunkt auf, Fehler beginnen am gleichen Ort
function offOf(o) { if (o.kind === 'takeoff') return [START, 0]; if (o.kind !== 'land') return [-300, 0]; const R = getFlight(Object.assign({}, o, { act: 'ok' })); return [AIM - (R.tTD ? stateAt(R, R.tTD).x : 500), 0]; }
function curFlight() { if (S.hand) return FL; const o = flOpt(), k = JSON.stringify(o); if (k !== FL_KEY) { FL_KEY = k; FL = getFlight(o); OFF = offOf(o); flHooks.forEach(f => f()); dirty = true; } return FL; }
const flEnd = () => FL.T[FL.n - 1];
const siteAt = () => atmo(S.pa, S.oat);
// Fahrtmesser: Das Staurohr schaut nach vorn. Kommt die Luft steil von unten, misst es fast nichts
const staurohr = h => { const a = Math.abs((h.pit || 0) - Math.asin(clamp(h.vy / Math.max(0.5, h.V), -1, 1))); return Math.cos(clamp((a - 0.35) * 1.5, 0, Math.PI / 2)); };
const iasKt = h => h.V * staurohr(h) * Math.sqrt(siteAt().sig) / KTM;
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0;
