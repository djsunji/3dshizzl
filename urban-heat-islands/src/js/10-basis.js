// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (UH).
// Im Bild: 1 Einheit = 1 m. Nullpunkt = Schwelle 09 von London City, x = Osten, y = oben, z = Süden (wie steilanflug/, dort kommen Stadt und
// Bilder her). In den Ansichten der ganzen Region sind die Höhen der Luft um EX.v gestreckt, Boden und Stadt bleiben flach.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = UH.KT, NM = 1852;
const { clamp, smooth, lerp } = UH, RWY = { x0: -103, x1: 1405, w: 30, lda: 1319, tdz: 360 };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), deg = (v, d) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(d === undefined ? 0 : d).replace('-', '−').replace(/^−0$/, '0') + ' °C';
const plus = (v, d) => (v > 0.04 ? '+' : v < -0.04 ? '−' : '') + Math.abs(v).toFixed(d === undefined ? 1 : d) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches, COARSE = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand ---------- */
// scene: city ganze Region, wharf echte Stadt aus der Nähe, dio Strasse und Wiese aufgeschnitten, fly Flug ab oder nach London City
const STD = {
  h: 27, kt: 5, cl: 0, P: 9e6, hw: 1, look: 'std', se: 'sum', dt: 0,                    // Zeit (12 … 36), Wind (kt), Bewölkung, Einwohner, Strassenschlucht, Oberfläche, Jahreszeit, Feuchte
  heat: 1, wall: 0, line: 0, dome: 0, flow: 0, cu: 0, cb: 0, fog: 0, haze: 0, towns: 0, ring: 0, places: '',    // was im Bild der Region dazu steht
  ir: 0, arr: 1, rays: 0, fl: 'dep', th: 0, gust: 0,                                                    // Wärmebild, Energiepfeile, Himmelsstrahlen, Flug, Aufwinde
};
const S = Object.assign({ scene: 'city', view: 'over', play: false, t: 0, rate: 1, labels: true }, STD);
const C = { city: '#ff7a3c', land: '#2f9e6e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', own: '#d6246e' };
const EX = { v: 14, to: 14 };                                                                // Überhöhung der Luft
let NOW = UH.at(S, S.h); const O = () => S; function refreshNow() { NOW = UH.at(S, S.h); }
