// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv'), TOUCH = matchMedia('(pointer: coarse)').matches;
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
// Frequenz aus MHz, Länge aus m
const hz = f => f >= 1000 ? (f / 1000).toFixed(f % 1000 ? 2 : 0).replace(/(\.\d)0$/, '$1') + ' GHz' : f >= 1 ? (f >= 100 || f % 1 === 0 ? String(Math.round(f * 100) / 100) : f1(f)) + ' MHz' : fmt(f * 1000) + ' kHz';
const len = m => m >= 1000 ? f1(m / 1000) + ' km' : m >= 10 ? fmt(m) + ' m' : m >= 1 ? f1(m) + ' m' : m >= 0.1 ? fmt(m * 100) + ' cm' : m >= 0.01 ? f1(m * 100) + ' cm' : fmt(m * 1000) + ' mm';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
let seed = 7331; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
const S0 = {
  f: 100, amp: 1, pol: 'v', tilt: 0, two: false, dph: 90, hf: true,                              // Welle: Frequenz (MHz), Polarisation, Drehung der Empfangsantenne, zweite Welle, Magnetfeld zeigen
  L: 0.5, gnd: false, show: 'field', iv: false,                                              // Dipol: Länge in λ, Viertelwelle über Metall, Feldlinien oder Diagramm, Strom und Spannung
  type: 'yagi', el: 3, D: 8, n: 8, steer: 0, turn: 0, sense: false, look: 'both',              // Bauarten: Elemente, Durchmesser in λ, Strahler der Gruppe, Schwenk, Drehung der Schleife
  kind: 'am', src: 'tone', side: 'tx', n1: 2, m: 0.7, dev: 8, pw: 10, prf: 2, bfo: true, off: 0,     // Modulation; n1: Ton in halben kHz
  plane: 'a321', ant: '', sf: 127,                                                           // Flugzeug, gewählte Antenne, Frequenz für den Grössenvergleich
};
const S = Object.assign({ mode: 'wav', play: true, view: 'all', labels: true, t: 0 }, S0);         // t: 0 … 360, ein Umlauf (Zeitleiste)
const sig = () => ({ kind: S.kind, src: S.src, n: S.n1, m: S.m, dev: S.dev, pw: S.pw, prf: S.prf, bfo: S.bfo, off: S.off });
