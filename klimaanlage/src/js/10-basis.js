// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Sieben Bilder, immer nur eines sichtbar: Flugzeug (net, cab) und
// Boeing 787 (b787) in Metern, Triebwerk (eng), Klimagerät (pack), Dampfkälteanlage (vap) und Mischer (mix) in Dezimetern. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
const tC = n => fmt(n) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Grundwerte einer Lektion: DEF in 60-lektionen.js) ---------- */
// np: Schaltung des Zapfluftnetzes; th, ft, ef: Leistung, Höhe, Ausfall am Triebwerk; day, want, block, shut: Klimagerät; run: Ablauf mit Zeitleiste
const NETS = {
  fly: { e1: 1, e2: 1, p: 3 }, wai: { e1: 1, e2: 1, p: 3, wai: 1 }, gapu: { apu: 1, p: 3, gr: 1 }, ggnd: { gnd: 1, xb: 'open', p: 3, gr: 1 }, start2: { apu: 1, p: 3, start: 2, gr: 1 }, xstart: { e1: 1, p: 3, start: 2, xb: 'open', gr: 1 },
  eout: { e2: 1, p: 3, xb: 'open' }, over: { e2: 1, p: 3, xb: 'open', wai: 1 }, over2: { e2: 1, p: 2, xb: 'open', wai: 1 }, hiss: { e1: 1, e2: 1, p: 3, hiss: 1 }, leak: { e1: 1, e2: 1, p: 3, leak: 'w1' }, toff: { e1: 1, e2: 1, b1: 0, b2: 0, p: 0 }, tapu: { e1: 1, e2: 1, b1: 0, b2: 0, apu: 1, p: 3 },
};
const S = { mode: 'net', play: false, view: 'all', labels: true, see: true, t: 0, hotf: false, sat: 0 };
