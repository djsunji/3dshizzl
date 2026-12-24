// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer × TV.uVE, Ursprung = Flughafen Buffalo, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = LE.cl, smooth = LE.sm, lerp = LE.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', ftT = m => fmt(Math.round(m / LE.FT / 100) * 100) + ' ft', d3 = n => String(Math.round(n) || 360).padStart(3, '0') + '°';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
if (!window.SEEN) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('SEEN'); }
LE.load(window.SEEN);
// Gemeinsame Werte für Boden und Wolken: Überhöhung, Feld (Fetch km, Eis, Schneehöhe cm), Schatten
const TV = { uVE: { value: 2.5 }, tF: { value: null }, tS: { value: null } };

/* ---------- Zustand ---------- */
// e: die Lage über dem See, t: Stunden am Flughafen, p: Flugweg in %, tot: Schneehöhe als Farben, flow: Strömung im Schnitt, rt: Entscheidung
const DEF = { tot: false, flow: true, rt: 'hold', cse: 'band' };
const S = Object.assign({ mode: 'lake', view: 'sat', play: true, labels: true, t: 0.5, p: 0, e: Object.assign({}, LE.E0) }, DEF);
