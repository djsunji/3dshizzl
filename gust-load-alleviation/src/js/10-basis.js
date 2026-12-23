// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts, Schwerpunkt im Ursprung.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => { const v = Math.round(n * 10) / 10; return (v === 0 ? 0 : v).toFixed(1).replace('-', '−'); };
const f2 = n => { const v = Math.round(n * 100) / 100; return (v === 0 ? 0 : v).toFixed(2).replace('-', '−'); };
const f0 = n => String(Math.round(n) || 0).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PCT = '\u00a0%';

/* ---------- Zustand ---------- */
// gust: 'one' eine Böe, 'rough' Turbulenz, 'pull' Abfangen. Masse t, Fahrt kt, Länge H, Stärke k, Streckung ext; Rest: was das System benutzt und was das Bild zeigt
const DEF = () => ({ t: 210, kt: 280, H: 200, k: 1, flex: true, ext: 0, on: true, ail: true, spo: true, ele: true, sen: 'nose', look: 80, act: 60, gust: 'one', n: 2.5,
  ghost: true, lift: true, stress: true, air: true, sig: false, play: true, rate: 0.25, task: '' });
const S = Object.assign({ view: 'all', labels: true, tm: -0.5 }, DEF());
const RATE = { one: 0.25, rough: 1, pull: 0.5 }, SHOW = { one: 3.2, rough: 30, pull: 5 };   // Zeitlupe und gezeigte Dauer
const CC = { ail: '#f2a516', spo: '#8f55e8', ele: '#16a34a', lift: '#1d9bf0', bad: '#e0364b', up: '#19b3c4', down: '#d6246e', sen: '#ffe14d', ghost: '#ff6b78' };
const FL = (on) => R.flight(Object.assign({}, S, { on: on === undefined ? S.on : on }));      // Flug zum Zustand, mit oder ohne System
