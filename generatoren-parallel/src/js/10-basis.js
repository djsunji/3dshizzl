// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−').replace(/^−0\.0$/, '0.0');
const pc = n => Math.round(n * 100) + ' %';
const sgn = (n, d) => (n > 0.0001 ? '+' : '') + (d ? f1(n) : fmt(n));
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
// Farben der Quellen; «par» = mehrere Generatoren im Gleichtakt
const SRC = { g1: '#2f7de0', g2: '#e8590c', g3: '#c026d3', g4: '#d6a400', a: '#7c5cff', a1: '#7c5cff', a2: '#17a2b8', par: '#1fb866', dead: '#5b6675', bad: '#e0364b' };
const srcCol = l => !l || !l.length ? SRC.dead : l.length > 1 ? SRC.par : SRC[l[0]];

/* ---------- Zustand ---------- */
const S0 = {
  f2: 400, v2: 115, phi: 0, seq: 1, closed: false, auto: false, strobe: false, lampx: false,     // Synchronisieren: neuer Generator 2 (Hz, V, Vorsprung in Grad, Phasenfolge), Kreuzschaltung der Lampen
  kw: 80, kvar: 40, tf1: 0, tf2: 0, tv1: 0, tv2: 0, eq: false, drv: true, xf: 0, g2on: true,       // Lastverteilung: Vorgaben (Hz, V), Lastregler, Antrieb 2, Fehler im Spannungsregler 2 (V), Schütz 2
  net: 'jumbo', gen: '1111', bad: '0000', iso: '0000', ssb: true, land: false, apu: '00',                    // Netz der 747
  tg: '11', ta: false, tx: '', vf: false,                                                          // Netz des Zweistrahlers
  d1: 28, d2: 28, il: 80, eqz: false, cut: false,                                                  // Gleichstrom
};
const S = Object.assign({ mode: 'syn', play: true, view: 'all', labels: true, t: 0 }, S0);         // t: Winkel des Läufers von Generator 1
