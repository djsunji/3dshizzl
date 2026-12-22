// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const pc = n => Math.round(n) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
const S0 = {
  alt: 0, run: 1, clog: 0,                                 // drei Druckarten: Höhe (ft), Motor (0 aus, 1 Reise, 2 Vollgas), Filter verstopft
  psi: 60, sp: 50,                                         // Bourdonrohr (psi), Halbleitersensor (% vom Messbereich)
  bt: 20, rt: 90, rf: 'ok',                                // Bimetall und Widerstandsfühler (°C), Fehler ok | open | short
  hot: 500, cold: 20, comp: 1, brk: 0,                     // Thermoelement, Vergleichsstelle (°C), Ausgleich, gebrochene Sonden im Ring
  mach: 0.78, sat: -56, heat: 1,                           // TAT-Sonde
  thr: 100, ice: 0, ai: 0,                                 // JT8D: Schubhebel (%), Pt2-Sonde vereist, Enteisung
  rpm: 60, link: 'cable', prpm: 60,                        // Drehzahlmesser (%)
  trq: 80, np: 1020,                                       // Drehmoment (%), Propellerdrehzahl (rpm)
  ub: 0, vn: 90,                                           // Unwucht: 0 keine, 1 N1, 2 N2; Drehzahl (%)
  fill: 60, bank: 0, ftmp: 15, water: 0,                   // Tank: Füllung (%), Querlage (°), Temperatur (°C), Wasser
  flow: 60, fft: 15, leak: 0,                              // Durchfluss (%), Temperatur (°C), Leck
  scn: 'app',                                              // Radiohöhe: Anflug oder Horizontalflug
};
const S = Object.assign({ mode: 'prs', play: true, view: 'all', labels: true, t: 0 }, S0);      // t: Weg 0 … 100 % (nur Radiohöhe)
