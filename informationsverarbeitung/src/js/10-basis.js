// Grundlagen: Hilfen und Zustand. Im Bild y nach oben. Der gläserne Kopf schaut nach −x (links), das Cockpit nach +x.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const f2 = n => n.toFixed(2);
const pc = n => Math.round(n * 100) + ' %';
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: mind (Kopf), srk (Fertigkeit, Regel, Wissen), perc (Wahrnehmung), need (Bedürfnisse) im Studio;
//       react, span, radio, dual, count, flick (Versuche) im Cockpit
const S = {
  mode: 'mind', play: true, t: 0, view: 'all', labels: true,
  rate: 1.2, focus: 'all', rehearse: false, amn: false,                    // Kopf
  srk: 'skill', reps: 1,                                                   // Verhalten, Übung
  perc: 'b13', ctx: 'both', face: 0, rule: false, dials: 'same',           // Wahrnehmung
  need: 0,                                                                 // Bedürfnis (Stufe 0 … 4)
  n: 4, stress: false, moving: false, rare: false,                         // Reaktion
  chunk: false, dist: false,                                               // Gedächtnis
  blank: true, voice: false,                                               // Veränderung finden, Funk
};
const STUDIO = ['mind', 'srk', 'perc', 'need'];
const inStudio = () => STUDIO.includes(S.mode);
