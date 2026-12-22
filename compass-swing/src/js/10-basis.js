// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (CSW). 1 Einheit = 1 m. Norden (missweisend) = −z, Osten = +x.
// Orte, immer nur einer sichtbar: swing (Cessna 172 auf der Kompassrose), site (Vermessung des Platzes), comp (grosser Kompass), bench (Magnettisch), flux (Fluxvalve).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { DEG, clamp, lerp, smooth, n360, s1, p3 } = CSW, TAU = Math.PI * 2;
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
let seed = 4711; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* ---------- Zustand ---------- */
// pre: Störung, cus: eigene Werte, k: Schrauben (Grad), prog: '' von Hand | 'abc' | 'faa', turn: 1 = Zeit dreht das Flugzeug, xray: Haut durchsichtig, parts: Eisenteile zeigen
const DEFS = () => ({ play: true, t: 0, h: 0, pre: 'clean', cus: null, k: { a: 0, b: 0, c: 0 }, prog: '', turn: 0, lat: 45, el: 0, head: 0, xray: 0, parts: 0, vec: 1, petal: 1, site: 'clean', sp: 'earth', cur: 1, quiz: 0, rec: [] });
const S = Object.assign({ mode: 'swing', view: '', tab: 'lessons', labels: true, night: false, hs: 0 }, DEFS());
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', dark: '#0b2350', pur: '#7c3aed', N: '#d9303f', So: '#2f6fe4' };
