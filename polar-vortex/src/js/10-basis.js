// Grundlagen: Hilfen, Massstab, Zustand, Daten laden. Die Rechnungen stehen in 05-rechnen.js.
// Globus (Reiter Vortex und Flight): Erdradius 100, Höhen 45-fach überhöht (1 km = 0.7 Einheiten). Reiter Winter: Wand mit Zeit nach rechts und Höhe nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = PV.cl, smooth = PV.sm, lerp = PV.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), sg = (n, f) => { const s = (f || fmt)(Math.abs(n)); return (/[1-9]/.test(s) ? n < 0 ? '−' : '+' : '±') + s; };
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C', KTS = 1.943844, windS = u => Math.abs(Math.round(u * KTS)) + ' kt ' + (Math.round(u) < 0 ? 'easterly' : 'westerly');
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Winter und Orte ---------- */
const WI = { 2018: ['Winter 2017/18', 'it splits in two'], 2020: ['Winter 2019/20', 'it stays strong'], 2019: ['Winter 2018/19', 'it breaks, little follows'], 2021: ['Winter 2020/21', 'it is pushed aside'] };
const CITY = { osl: ['Oslo', 59.9, 10.8], hel: ['Helsinki', 60.3, 25], lhr: ['London', 51.5, -0.5], ber: ['Berlin', 52.4, 13.5], zrh: ['Zurich', 47.5, 8.6], mad: ['Madrid', 40.5, -3.6], jfk: ['New York', 40.6, -73.8] };

/* ---------- Zustand ---------- */
const DEF = {
  y: 2018, t: 0, col: 'T', skin: true, cut: false, rings: false, wind: 'hi', ground: false, waves: false, sink: false, mast: false, card: 'u10',   // Reiter Vortex
  src: 'wall', pin: 'ber',                                                                                                                           // Reiter Winter: wall, mean, events
  dir: 'west',                                                                                                                                       // Reiter Flight
};
const S = Object.assign({ mode: 'vortex', view: 'side', play: false, labels: true, quiz: null }, DEF);
const DUR = 46, onGlobe = () => S.mode !== 'winter';

/* ---------- Daten: ../daten/*.js rufen PVX und PVR auf. Ein Winter wird erst geladen, wenn er gezeigt wird ---------- */
const LD = {}; let onYear = () => {};
window.PVR = o => { PV.setR(o); LD.reihen = 1; onYear(); };
window.PVX = (name, M, s) => {
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([PV.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => { PV.unpack(name, M, new Uint8Array(b)); LD[name] = 2; onYear(); }).catch(e => { console.error('Daten', name, e); fail('The weather data could not be unpacked. Please reload the page.'); });
};
function loadF(k) { if (LD[k]) return; LD[k] = 1; const e = document.createElement('script'); e.src = 'daten/' + k + '.js'; e.onerror = () => { LD[k] = 0; fail('The weather data did not load. Check the connection and reload the page.'); }; document.head.appendChild(e); }
const have = y => !!PV.W[y]; let shown = 2018; const Y = () => shown;                                          // Y(): der Winter, dessen Volumen gerade im Bild ist
