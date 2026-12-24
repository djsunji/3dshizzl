// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer, Ursprung = Mitte der Piste 02L/20R in Fairbanks, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = IF.cl, smooth = IF.sm, lerp = IF.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C';
const visT = v => v > 9900 ? '10 km or more' : v >= 5000 ? Math.round(v / 500) / 2 + ' km' : v >= 1000 ? fmt(Math.floor(v / 100) * 100) + ' m' : v >= 50 ? fmt(Math.floor(v / 10) * 10) + ' m' : 'below 50 m';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), GND = 133;

/* ---------- Zustand ---------- */
// t: Temperatur °C, wind: kt, inv: Inversion, src: Wasserquellen, k: Wetter (ice, dust, frz, mist), night, mode, view; Start: st (s seit Beginn), base: Eisgehalt der Luft vor dem Start g/m³, min: verlangte RVR; Labor: lab, r: Teilchenradius µm
const ALL = ['cool', 'heat', 'cars', 'life'], DEF = { t: -42, wind: 0, inv: true, src: ALL, night: false, lab: 'size', r: 5, base: 0, min: 400 };
const S = Object.assign({ mode: 'field', k: 'ice', view: 'over', play: true, labels: true, st: 0 }, DEF);
const BASE = { none: 0, thin: 0.004, thick: 0.02 };
// Piste: u = Richtung 02L → 20R, q = quer nach rechts (Südosten); rel(s, q) mit s in m ab Mitte
const FB = window.FAIRBANKS; if (!FB) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('FAIRBANKS'); }
const RL = Math.hypot(FB.b[0] - FB.a[0], FB.b[1] - FB.a[1]), RU = [(FB.b[0] - FB.a[0]) / RL, (FB.b[1] - FB.a[1]) / RL], RQ = [-RU[1], RU[0]];
const rel = (s, q) => [RU[0] * s + RQ[0] * q, RU[1] * s + RQ[1] * q], relV = (s, y, q) => { const p = rel(s, q || 0); return V(p[0], GND + y, p[1]); }, yaw = -Math.atan2(RU[1], RU[0]);
const TOWN = [6805, -3110], PLANT = [6098, -3519], UNI = [1981, -4283];               // Stadtmitte, Kraftwerk am Chena River, Kraftwerk der Universität
const FLUSS = [6400, -3300];                                                         // offenes Wasser unterhalb des Kraftwerks
