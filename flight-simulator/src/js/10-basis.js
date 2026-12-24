// Grundlagen: Hilfen und Zustand. Im Bild y nach oben, der Simulator schaut nach +x, der Kapitän sitzt links (z < 0).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// machine (Aufbau), axes (sechs Achsen), trick (Flugabläufe), thresh (Schwelle), picture (Spiegel), delay (Versuch), tune (Versuch), level (Klassen)
const S = {
  mode: 'machine', view: 'cut', labels: true,
  up: true, axis: 'all', own: [0, 0, 0, 0, 0, 0],       // Plattform oben, gezeigte Achse, eigene Regler (Anteil −1 … 1)
  fl: 'takeoff', t: 0, run: true, slow: 1, pic: true, mot: true, // Ablauf, Zeit, läuft, Tempo, Bild an, Bewegung an
  rate: 3, coll: true, seat: 0, lvl: 'D',               // Kipprate (°/s), Spiegel statt Schirm, Platz (0 Kapitän), Geräteklasse
  ks: 0, kt: 0.5, tr: 8,                                // eigene Einstellung: Sprung, Kippen, Kipprate
};
const clocked = () => S.mode === 'trick' || S.mode === 'tune';
