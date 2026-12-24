// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. In allen Bildern liegt vorn links (−x), der Strahl geht nach rechts (+x).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => { const r = Math.round(n); return (r === 0 ? 0 : r).toLocaleString('en-US').replace('-', '−'); };
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = u => fmt(u * 100) + ' %', ms = v => fmt(v) + ' m/s', kN = f => { const k = f / 1e3; return (k < 100 ? f1(k) : fmt(k)) + ' kN'; }, kgs = m => fmt(m) + ' kg/s', MW = p => f1(p / 1e6) + ' MW', kt = v => fmt(v / R.KT) + ' kt';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const LOWP = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'eng', play: true, view: 'all', labels: true, ch: 'eff',            // ch: Kurve
  eng: 'rise', pit: 'cruise', cut: true,                                    // Triebwerk, Blattstellung, aufgeschnitten
  kind: 'one', fly: 'cruise',                                               // Drall: ein Rotor, zwei Rotoren, Leitschaufeln; Flugzustand
  D: 3, M: 0.6,                                                             // Durchmesser im Vergleich mit und ohne Hülle; Machzahl der drei Blätter
  nz: '8,8', gap: 0.2, clip: false,                                         // Lärm: Blattzahlen, Abstand in Durchmessern, hinterer Rotor gekürzt
  ac: 'md80', off: 0, dir: 'body',                                          // Flugzeug; Blattbruch: 0 aus, sonst läuft er; Richtung
};
