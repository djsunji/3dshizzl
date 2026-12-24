// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Die Kamera schaut von +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %', degC = n => fmt(n) + ' °C', r10 = n => fmt(Math.round(n / 10) * 10);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z || 0);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- Zustand (Anfangswerte setzt reset() in 70-start.js) ---------- */
const S = {
  mode: 'two', view: 'all', play: true, labels: true, slow: 1,        // two: Zweitakter im Schnitt, cmp: Vergleich, e5: ganzer 582, seiz: Kolbenspiel, n9: Rotax 912, gb: Getriebe
  th: 0, rpm: 6500,                                                    // Kurbelwinkel, Drehzahl des Zweitakters
  mix: 'good', thr2: 0.7, oil: true, cold: 'warm', warp: 1,            // Kolbenspiel: Gemisch, Gashebel, Öl, Kühlung
  thr: 0.75, key: 'BOTH', fault: '', show: true, burp: -1,             // 912: Gashebel, Zündkreise, Fehler, Drehen von Hand
  grpm: 5000, spring: true, clutch: true, hit: -1,                     // Getriebe: Drehzahl, Federn, Überlastkupplung, Zeit seit der Bodenberührung
};
let E = R.fresh9(), Z = R.freshS({ J: 72, load: 0.7, warm: true });    // Lauf des 912 und Kolben des 582 (05-rechnen.js)
