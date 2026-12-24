// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben; Gelände nicht überhöht. Nur die Tafel zeigt Höhen zehnfach.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
// Anzeigen: innen SI, im Bild kt, ft und ft/min
const fmt = n => Math.round(n).toLocaleString('en-US'), rnd = (n, k) => Math.round(n / k) * k;
const kts = v => Math.round(v / KT) + ' kt', ftm = v => { const n = rnd(v / FPM, 10); return (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n)) + ' ft/min'; }, sinkT = v => fmt(rnd(Math.abs(v) / FPM, 5)) + ' ft/min', ftT = (m, k) => fmt(rnd(m / FT, k || 50)) + ' ft', nmT = m => (m / NM).toFixed(1) + ' NM', minT = s => { const q = Math.round(s); return Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0'); };
const kg = m => m + ' kg';
const COL = { slow: '#ffb21e', best: '#3ddc7f', fast: '#38a3ff', own: '#ff5fa2', up: '#ff9a3c', dn: '#4aa8ff' };

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'pol',                                         // pol (Polare als Schwarm), leg (ein Abschnitt), th (Aufwind), race, dol, home, man (selber fliegen)
  v: 0, hw: 0, air: 0, m: M1, mc: 0,                    // kt (0 = beste Fahrt für die Lage), kt Gegenwind, ft/min, kg, ft/min
  tan: true, two: false,                               // Tangente, zweite Polare mit 600 kg
  climb: 400, bank: 40, off: 0, W0: 3.5, Rt: 170, cmp: false,      // Steigen ft/min; Aufwind: Querlage, Versatz m, Kern m/s, Radius m, Vergleich
  fast: 97, sets: 'std', km: 25, h0: 0, reach: false, ring: false, rate: 10, play: true,      // h0: ft über dem Platz (0 = genau die nötige Höhe)
};
const S = Object.assign({ view: 'over', labels: true, t: 0, hold: 0, quiz: null, night: false, seed: 1, snd: false }, DEF);
const Vk = () => S.v ? S.v * KT : speedTo(S.mc * FPM, S.air * FPM, S.hw * KT, S.m);                 // gewählte Fahrt m/s
const Vopt = () => speedTo(S.mc * FPM, S.air * FPM, S.hw * KT, S.m);
