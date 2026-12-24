// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−').replace(/^−0\.0$/, '0.0');
const f2 = n => (Math.round(n * 100) / 100).toFixed(2);
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
// Farben: Netz 1 blau, Netz 2 orange, Fehler rot, gut grün
const KC = { s1: '#2f7de0', s2: '#e8590c', bad: '#e0364b', ok: '#1fb866', warn: '#f2a516', grey: '#6b7784', fuel: '#2f86f0', rub: '#23272c' };

/* ---------- Zustand ---------- */
const S0 = {
  h: 0, clamp: true, grom: true, lift: false,                                     // Scheuern: Flugstunden, Schelle hält, Kantenschutz, Bündel angehoben
  iclamp: true, far: true, loop: true, swarf: false,                              // Einbau: Schelle in der Mitte, Abstand zur Treibstoffleitung, Tropfschlaufe, Späne
  fault: 'none', prot: 'th',                                                      // Sicherung: Fehler und Bauart (th Bimetall, af mit Lichtbogenschutz)
  tk: 0, mat: 'pi', wet: true, rst: false,                                        // Kriechspur: Zeit im Film, Isolierung, Wasser, Automaten wieder gedrückt
  fm: 0, old: true, sr: false,                                                    // Brand: Minuten nach dem ersten Geruch, alte Hülle der Matten, Ablauf Swissair 111
  spot: '', sys: 'all',                                                           // Flugzeug: Stelle, gezeigtes Netz
};
const S = Object.assign({ mode: 'chf', play: true, view: 'all', labels: true }, S0);
