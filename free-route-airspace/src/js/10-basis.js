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
const UK = 27, YK = 1.05, TK = 0.5, TOPF = 460;                            // km je Einheit, Einheiten je km Höhe, Oberkante der gezeichneten Körper (FL)
const X3 = x => x / UK, Z3 = n => -n / UK, YF = fl => FR.zkm(fl) * YK;     // Flugfläche → Höhe im Bild bei voller Streckung
const MW = 2 * FR.XW / UK, MH = 2 * FR.NW / UK;                            // Karte in Einheiten

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'europe', view: 'chart', t: 0, play: false,
  sel: '', yr: 2026, vol: 'none',                                          // Europa: gewählter Staat, Jahr, Körper: none, see, all
  rt: 'buc', goal: 'dist', w: 'calm', fl: 350, on: '', net: true, show: 'both', pts: false,   // Vergleich; show: both, awy, fra
  task: 't1', pa: '', pb: '', mid: '', pfl: 350, filed: false, hl: '',     // Flugplan; hl: Punktarten hervorheben (E, X, I, D, A)
  kind: 'awy', cnt: 120, hc: '',                                           // Verkehr; Tafel in der Lektion
};
const S = Object.assign({ labels: true, quiz: null, halt: false, lift: 0 }, DEF);
const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const fl3 = f => 'FL' + String(f).padStart(3, '0'), flT = k => k === 'HU' ? '9,500 ft' : FR.C[k][2] ? fl3(FR.C[k][2]) : '';
const COL = { awy: '#e8590c', fra: '#16a34a', plan: '#d6246e', E: '#16a34a', X: '#e0364b', EX: '#7c3aed', I: '#2f7df6', AD: '#f2a516', tra: '#e0364b' };
