// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (aus winglets/) und 06-bodenflug.js (aus ground-effect/) und 07-reif.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---------- Zustand ---------- */
// place: 'look' geparktes Flugzeug mit Reif, 'mac' Haut unter der Lupe, 'sec' zwei Flügelschnitte im Wind, 'to' Start nach Skript, 'fly' Start von Hand
const DEF = () => ({
  ac: 'c172', mm: 0.4, L: 1, R: 1, part: 'full',                        // Reif: Höhe der Körner in mm, Anteil links und rechts, Lage
  fus: 1, bot: 0, wipe: 0, map: 0,                                      // Bild: Rumpf und Leitwerk bereift, Unterseite am Tank, gewischter Streifen, Farbe nach k/c
  aoa: 4, slat: 0, grain: 'frost', air: 1,                                      // Schnitt und Lupe
  how: 'normal', ghost: true,                                           // Start
});
const S = Object.assign({ place: 'look', view: 'all', labels: true, t: 0, play: true, rate: 1 }, DEF());
const isRun = () => S.place === 'to', isAir = () => S.place === 'to' || S.place === 'fly', isAc = () => S.place === 'look' || isAir();
const frostOf = () => ({ mm: S.mm, L: S.L, R: S.R, part: S.part });
