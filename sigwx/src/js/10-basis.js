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
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Massstab ---------- */
const UK = 27, YK = 1.05, TK = 0.5, TOPK = 17;                             // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante des Kastens (km)
const X3 = x => x / UK, Z3 = n => -n / UK, YF = fl => SW.zkm(fl) * YK;     // Flugfläche → Höhe im Bild bei voller Streckung

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'chart', scn: 'jan', chart: 'swh', style: 'exam', view: 'chart', t: 12, play: false, sel: '',
  cloud: true, jet: true, turb: true, ice: true, trop: false, slab: true,   // was im 3D-Bild zu sehen ist
  sig: '', tok: -1, fir: true,                                             // Meldungen
  rt: 'r1', fl: 350, dep: 11, hc: '',                                      // Strecke
};
const S = Object.assign({ labels: true, quiz: null, halt: false, lift: 0 }, DEF);
const hm = h => { h = ((h % 24) + 24) % 24; const m = Math.round(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const HCOL = { cb: '#e0364b', turb: '#f2a516', sev: '#e8590c', ice: '#2f7df6', mtw: '#b7791f', ash: '#8b5e34', sand: '#c79a3b', sig: '#d6246e', st: '#64748b', wind: '#0f9d58', mt: '#475569' };
const colOf = f => (f.k === 'turb' || f.k === 'ice') && f.sev === 'SEV' ? (f.k === 'ice' ? '#7c3aed' : HCOL.sev) : HCOL[f.k] || '#64748b';
