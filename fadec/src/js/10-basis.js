// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Alle Schnittteile sind in der Ebene z = 0 aufgeschnitten, die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const p1 = n => f1(n) + ' %', kgh = n => fmt(Math.round(n / 10) * 10) + ' kg/h', degC = n => fmt(n) + ' °C';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'way', play: true, view: 'all', labels: true, ch: 'env',           // ch: Kurve oben rechts
  tla: 0, ap: false, run: true,                                            // Schubhebel in Grad; höherer Leerlauf im Anflug; Triebwerk läuft
  air: 'ok', vsv: 'auto', bleed: 'auto',                                   // Treibstoff: ok, rich, lean; Leitschaufeln: auto, open; Abblaseventil: auto, shut
  load: false, hot: false,                                                 // hydromechanischer Regler: Zapfluft, heisser Tag
  h: 'ok', tq: 'a',                                                        // Zumesseinheit: ok, stuck, bp, sov, open, openx; Kanal, der die Spule speist
  ff: '', f: {}, first: 'a',                                               // Störungen der Rechner; Kanal nach dem letzten Start
  at: '', want: 55, floor: false, oat: 15,                                 // Autothrust: '', air, boe
};
