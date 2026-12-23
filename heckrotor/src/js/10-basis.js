// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist der Flugplatz.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// Was eine Lektion oder ein Knopf vorgibt. kt Fahrt, vs Steigrate (ft/min), h0 Höhe (m), feet: Füsse des Piloten 'hold' (hält die Nase), 'fixed' (Pedale stehen still), 'man' (Regler)
const VORGABE = { k: 'r44', m: null, pa: 0, oat: 15, kt: 0, vs: 0, h0: 3.2, feet: 'hold', pman: 0.2, rate: 0, eng: true, drv: true, cyc: true, slots: true, even: false, stat: true, view: 'over', zoom: 1, air: true, force: true, drill: true, fleet: false, speed: 1, ev: null, loop: 0, ansage: null };
const S = Object.assign({ play: true, labels: true, site: 'field', hw: 4, quiz: null, sz: null, st: NEUZ(), t: 0, evI: 0, night: false }, VORGABE);
const H_ = () => TYP[S.k], mir = () => H_().dir < 0, rhoNow = () => atmo(S.pa, S.oat).rho, massNow = () => S.m || H_().m;
const RSIDE = t => mir() ? t.replace(/\b(left|right)\b/gi, w => ({ left: 'right', right: 'left', Left: 'Right', Right: 'Left' })[w] || w) : t;
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0;
const flug = () => ({ k: S.k, m: massNow(), rho: rhoNow(), V: S.kt * KTM, vs: S.vs / FPM, feet: S.feet, pman: S.pman, psiT: S.psiT || 0, rate: S.rn || 0, eng: S.eng, drv: S.drv, cyc: S.cyc, slots: S.slots });
// Beginn einer Übung: erst still ins Gleichgewicht fliegen, dann an den Startplatz setzen
function beginn() {
  S.psiT = 0;
  const s = S.st = NEUZ(), o = Object.assign(flug(), { feet: S.feet === 'man' ? 'man' : 'hold', drv: true, eng: S.eng, cyc: true, rate: 0, slots: true }); s.V = o.V; s.vs = o.vs; s.h = 500; s.Qe = S.eng ? 1 : 0;
  for (let i = 0; i < 700; i++) schritt(s, Object.assign(o, { feet: 'hold' }), 1 / 120);
  if (S.feet === 'fixed' || S.feet === 'hold') S.pman = s.ped; s.x = S.kt > 5 ? -2600 : 0; s.z = 0; s.w = 0; s.h = S.h0; s.gnd = false; s.t = 0; s.psi = s.r = s.beta = 0; S.t = 0; S.evI = 0; S.psiT = 0; S.rn = 0;
}
