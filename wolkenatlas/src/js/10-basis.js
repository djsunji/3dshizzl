// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer, Ursprung = Boden bei Zürich, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = CA.cl, smooth = CA.sm, lerp = CA.mix;
const fmt = n => Math.round(n).toLocaleString('en-US');
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C';
const ftT = m => fmt(CA.kft(m)) + ' ft', km1 = m => (m / 1000).toFixed(1) + ' km';
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const DEF = { g: 'cu', sp: 'med', lat: 'temp', low: 0, tour: false, cold: false, ring: false };   // low: 1 = Abendlicht, cold: Wintertag (ISA −15 °C), ring: Finger-Massstab
const S = Object.assign({ mode: 'atlas', view: 'ground', play: true, labels: true, t: 0 }, DEF);
const flyK = () => S.tour ? 'tour' : S.g, isaD = () => S.cold ? -15 : 0;
const firstSp = g => ({ cu: 'med', cb: 'cap' })[g] || CA.G[g].sp[0][0];
