// Grundlagen: Hilfen und Zustand. Studio (Auge, Netzhaut): 1 Einheit = 10 mm, +x ist nach vorn, +z rechts, y oben.
// Blick des Piloten: Welt in km (x Ost, z Süd), Cockpit in m, Helligkeit überall in cd/m².
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const { clamp, lerp, smooth, rng } = R;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: eye (Auge im Schnitt), two (beide Augen), ret (Netzhaut vergrössert) im Studio; night, flash, look im Cockpit; test (Selbstversuche)
const S = {
  mode: 'eye', view: 'all', play: true, t: 0, labels: true,
  obj: 'far', fault: 'none', glasses: false, age: 30, logL: 3, dens: false, gz: 0,      // Auge
  d2: 0.4,                                                                              // beide Augen: Abstand in m
  ecc: 0, retL: 2.5,                                                                    // Netzhaut
  lamp: 'none', eye: 'both', ft: 0, smoke: false, oxy: false, flash: 'bolt', mark: false,   // Nacht
  how: 'steps', look: 'conv', brg: 20, head: 'mid', focus: 'far', glass: 'none',        // Ausguck
  test: 'blind',
};
const STUDIO = ['eye', 'two', 'ret'], inStudio = () => STUDIO.includes(S.mode), inPilot = () => ['night', 'flash', 'look'].includes(S.mode);
