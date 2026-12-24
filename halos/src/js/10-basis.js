// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer, Ursprung = Boden bei Zürich, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = HA.cl, smooth = HA.sm, lerp = HA.mix;
const fmt = n => Math.round(n).toLocaleString('en-US');
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C';
const ftT = m => fmt(HA.kft(m)) + ' ft', km1 = m => (m / 1000).toFixed(1) + ' km';
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// p: Erscheinung, el: Sonnenhöhe (Grad), r: Tropfenradius (µm), h: Höhe über der Wolke (m), cld: Wolke im Reiter Fly, lab: Versuch, v: Regler im Versuch 0 … 1, many: viele Strahlen
const DEF = { p: 'halo', el: 38, r: 9, h: 700, cld: 'cold', lab: 'bow1', v: 0.86, many: false };
const S = Object.assign({ mode: 'sky', view: 'see', play: true, labels: true, t: 0 }, DEF);
