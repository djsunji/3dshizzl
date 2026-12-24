// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer × TV.uVE, Ursprung = Flughafen Aberdeen, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = SF.cl, smooth = SF.sm, lerp = SF.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', d3 = n => String(Math.round(n) || 360).padStart(3, '0') + '°';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
if (!window.KUESTE) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('KUESTE'); }
SF.load(window.KUESTE);
// Gemeinsame Werte für Boden und Nebel: Überhöhung, Feld (Obergrenze m, Untergrenze m, Menge 0 … 1, Temperatur °C), Abstand zur Küste
const TV = { uVE: { value: 1.8 }, tF: { value: null }, tC: { value: null } };

/* ---------- Zustand ---------- */
// e: die Lage an der Küste, t: Stunden UTC am Junitag, p: Flugweg in %, sst: Wassertemperatur als Farben, flow: Luftbahnen, rt: Entscheidung
const DEF = { sst: false, flow: true, rt: 'go', cse: 'haar' };
const S = Object.assign({ mode: 'coast', view: 'sat', play: true, labels: true, t: 11, p: 0, e: Object.assign({}, SF.E0) }, DEF);
