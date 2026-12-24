// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, Höhen nicht gestreckt, Ursprung = Tal des San Joaquin River (37,28° N, 119,30° W), +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = FW.cl, smooth = FW.sm, lerp = FW.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', ftT = (m, r) => fmt(Math.round(m / FW.FT / (r || 500)) * (r || 500)) + ' ft';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
if (!window.SIERRA) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('SIERRA'); }
FW.load(window.SIERRA); FW.spread();
const TV = { tS: { value: null }, tA: { value: null }, tH: { value: null }, uAc: { value: 5 } };             // Schatten, Ankunft des Feuers, Geländehöhe, verbrannte Fläche (Tausend acres)

/* ---------- Zustand ---------- */
// e: eigene Mischung (Reiter Fire, Mix), t: Ortszeit am 5. September, f: Ortszeit in Fresno am Tag danach, p: Flugweg in %, rt: Weg, flow: Strömung im Schnitt, emb: Funkenflug, ring: 5 NM und 3000 ft
const DEF = { flow: true, emb: false, ring: false, rt: 'up', cse: 'creek' };
const S = Object.assign({ mode: 'day', view: 'wide', play: true, labels: true, t: 17, f: 8.5, p: 0, e: Object.assign({}, FW.E0) }, DEF);
const dayish = () => S.mode === 'day' || S.mode === 'mix';
