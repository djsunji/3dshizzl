// Grundlagen: Hilfen, Massstab, Zustand und Laden der Läufe. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: Europa 1 Einheit = 36 km, Alpen (Reiter Grid) 1 Einheit = 1,34 km; x nach Osten, z nach Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), mi = v => (Math.round(v) < 0 ? '−' : '') + Math.abs(Math.round(v)), d3 = v => String(Math.round(v)).padStart(3, '0');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Massstab ---------- */
// Luft: 1,05 Einheiten je km (Europa 38-fach, Alpen 1,4-fach überhöht); Berge in Europa flacher (18-fach)
const UK = 36, AK = FC.AW / 200, YK = 1.05, TK = 0.5, TOPK = 14, X3 = x => x / UK, Z3 = n => -n / UK;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'ens', view: 'tree', cas: 'ciaran', t: 144, play: false,               // Reiter, Ansicht, Wetterlage, Stunde des Hauptlaufs
  ld: 6, mem: 0, hi: -1, tru: false, at: '', bal: '', q: '', map: 'spag', pv: 'p',   // Tage vor dem Zieltag, gezeigter Lauf im Himmel, hervorgehobener Lauf, Wirklichkeit, Ort, Ballon, Grösse, Karte, Kurve
  net: '', cell: 0, sky: '', lev: false, pl: '',                              // Beobachtungen, Kantenlänge (0 = Gelände), Wolken im Gitter (cu, fog), Schichten, Ort in den Alpen
  p0: 'calm', eps: 0.6, ct: 0,                                                // Chaos: Startort, Startfehler, Zeit
};
const S = Object.assign({ labels: true, quiz: null, halt: false, lift: 0, cm: 0 }, DEF);
const COL = { tru: '#d6246e', run: '#1d6fe0', hi: '#e8590c', mean: '#0e1b2c', L: '#e0364b' };
const NEVER = 50, setK = k => new Set(k);

/* ---------- Läufe laden (laeufe/<lage>.js ruft RUNS auf) ---------- */
const LD = {};
window.RUNS = (key, M, s) => {
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the forecast data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([FC.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => { FC.unpack(key, M, new Uint8Array(b)); LD[key] = 2; if (typeof onRun === 'function') onRun(key); }).catch(e => { console.error('Läufe', key, e); LD[key] = 0; });
};
function loadRun(key) { if (LD[key]) return; LD[key] = 1; const e = document.createElement('script'); e.src = 'laeufe/' + key + '.js'; e.onerror = () => { LD[key] = 0; e.remove(); setOut('#wait', 'The forecast data did not load. Check the connection and pick the case again.'); }; document.head.appendChild(e); }
const RDY = () => !!FC.RUN[S.cas], R0 = () => FC.RUN[S.cas], CS = () => FC.CASES[S.cas], QK = () => S.q || CS().q, BL = () => S.bal || CS().bal, AT = () => S.at || CS().at;
const needRun = () => S.mode === 'ens' || S.mode === 'obs';
