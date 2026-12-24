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

/* ---------- Gemeinsames GLSL für Himmel, Boden, Häuser und Nebel ---------- */
// Horizont bei tiefer Sonne: golden zur Sonne hin, rosa gegenüber. uWarm 0 … 1; f = Farbe des Dunsts ohne Sonne. Braucht uSun
const RANDL = 'uniform float uWarm; vec3 rand(vec3 d, vec3 f){ float a = dot(normalize(d.xz + vec2(1e-5)), normalize(uSun.xz)); return mix(f, mix(vec3(0.80, 0.735, 0.835), vec3(0.99, 0.85, 0.68), smoothstep(-0.7, 1.0, a)), uWarm); }';
// Polarlicht: Vorhänge entlang gewellter Linien, unten grün, oben violett
const POLARL = `float ph(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); } float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 polar(vec3 d){ vec3 c = vec3(0.0); for (int i = 0; i < 22; i++) { float k = float(i) / 21.0; vec2 p = d.xz / (d.y + 0.07) * (1.0 + 0.55 * k); float w = p.y + 1.1 * sin(p.x * 0.42 + uT * 0.02) + 1.5 * (pn(p * 0.33 + uT * 0.012) - 0.5), a = exp(-pow((w + 4.2) * 1.6, 2.0)) + 0.55 * exp(-pow((w + 8.0) * 0.9, 2.0)); a *= 0.35 + 0.65 * pn(vec2(p.x * 5.5 + uT * 0.10, w * 0.7)); a *= smoothstep(0.15, 0.75, pn(vec2(p.x * 0.28 - uT * 0.015, 3.0))); c += a * mix(vec3(0.10, 0.95, 0.48), vec3(0.50, 0.22, 0.85), smoothstep(0.25, 1.0, k)) * exp(-k * 2.3); } return c * 0.085 * smoothstep(0.015, 0.16, d.y); }`;
// Karte des Lampenscheins in der Nacht (37-schatten.js): Mitte und Breite in m
const GLOW = { x: 3400, z: -1700, w: 10400 };
