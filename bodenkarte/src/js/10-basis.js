// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 27 km, x nach Osten, z nach Süden. Höhen in der Luft 1,05 Einheiten je km (28-fach), Berge flacher (13-fach).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Massstab ---------- */
const UK = 27, YK = 1.05, TK = 0.5, TOPK = 14, RK = 0.4;                  // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante des Kastens (km), Einheiten je hPa im Druckrelief
const X3 = x => x / UK, Z3 = n => -n / UK;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'chart', scn: 'west', view: 'chart', t: 12, play: false,
  iso: true, step: 4, fr: true, ctr: true, stn: true, cloud: true, flow: 'off', sheet: false, trk: false,        // was zu sehen ist
  mk: false, px: 0, pn: 0, at: '', pt: '', arr: 'wind', rul: false, cn: 300, foc: '', zm: 1, hc: '',                                    // Marke, Pfeile an der Marke, Lineal, Schnitt und worauf er blickt, Ausschnitt der Karte, Zeichnung in der Lektion
  ex: 'front', part: '',                                                                                       // Station: Beispiel, gewähltes Zeichen
  task: '',
};
const S = Object.assign({ labels: true, quiz: null, halt: false, lift: 0, rel: 0, o: null }, DEF);
const hm = h => { h = ((h % 24) + 24) % 24; const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const d3 = v => String(Math.round(v)).padStart(3, '0');
const COL = { geo: '#1d6fe0', sfc: '#16a34a', pgf: '#e0364b', cor: '#7c3aed', mk: '#ff2f86' };
