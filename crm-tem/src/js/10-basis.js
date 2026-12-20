// Grundlagen: Hilfen und Zustand. Masse im Bild in Metern, y nach oben, x zur Nase.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: cheese (Schweizer Käse), tem (Threat and Error Management), crew (Zusammenarbeit), load (Belastung und Automation)
const S = {
  mode: 'cheese', play: true, t: 0, view: 'all', labels: true,
  plugs: [0, 0, 0, 0, 0],                        // Käse: welche Löcher gestopft sind (Abwehr wiederhergestellt)
  tStep: 0, th: 'rush', er: 'miss', uas: 'cont', // TEM: Schritt 0…3 und die Wahl der Besatzung
  crew: 'grad', grad: 0.5, pace: 0, fd: 0,      // CRM: Autoritätsgefälle, Ansprechen (PACE), Entscheiden (FOR-DEC)
  load: 'ar', ar: 0.5, task: 'complex', auto: 3,  // Belastung: Erregung und Leistung; Automationsstufe 0 … 3
};
