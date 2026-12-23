// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x und z wie im Rechenkern, y nach oben. Das Cockpit liegt in einer eigenen Szene in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FTK = FT / 1000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US'), Y = ft => ft * FTK;
const V = (x, y, z) => new T.Vector3(x, y, z);
const phone = () => matchMedia('(max-width:820px)').matches;
const stGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }, stSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let dirty = true;
const CMIND = '#4da3ff', CREAL = '#f2801e', CBAD = '#ff3b5c', COK = '#22c55e';

/* ---------- Zustand ---------- */
// mode: case (die vier Fälle), crew (gemeinsames Bild), freeze (Standbild-Test), blocks (drei Stufen als Würfel), quiz
// c: Fall, tc: Zeitpunkt des Nachprüfens (null = nie), pane: both | mind | real | gap (beide Bilder in einem),
// lv: 1 sehen, 2 verstehen (Sollwert im Bild), 3 vorausdenken (Weg der nächsten Sekunden)
const DEF = { mode: 'case', c: 'bulb', tc: null, pane: 'both', lv: 0, rate: 4, play: true, cm: 'silent', seed: 5, from: 0 };
const S = Object.assign({ view: 'side', labels: true, night: false, t: 0, evT: 0, quiz: null, says: [] }, DEF);
