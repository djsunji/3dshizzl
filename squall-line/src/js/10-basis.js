// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, y = Höhe über Meer, Ursprung = Boden bei Zürich, +x Osten, +z Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = SQ.cl, smooth = SQ.sm, lerp = SQ.mix;
const fmt = n => Math.round(n).toLocaleString('en-US');
const deg = t => (Math.round(t) < 0 ? '−' : '') + Math.abs(Math.round(t)) + ' °C';
const ftT = m => fmt(SQ.kft(m)) + ' ft', km1 = m => (m / 1000).toFixed(1) + ' km';
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z);

const CA = { GND: SQ.GND };                                                                              // für 25-gelaende.js

/* ---------- Zustand ---------- */
// h: Stunden im Lebenslauf, t: Minuten nach der Böenfront am Platz, p: Flugweg in %, sec: Schnitt (0 aus, 1 Luftmassen, 2 Echo), flow: Strömung, echo: Radarbild statt Wolke, att: Dämpfung am Bordradar, shear: Scherung
const DEF = { h: 3, sec: 0, flow: '', echo: false, att: false, shear: 'bal', rt: 'end', syn: false };
const S = Object.assign({ mode: 'line', view: 'front', play: true, labels: true, t: -6, p: 0 }, DEF);
