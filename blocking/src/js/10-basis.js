// Grundlagen: Hilfen, Massstab, Zustand und Laden der Wetterlagen. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 36 km, x nach Osten, z nach Süden. Höhen in der Luft 1,05 Einheiten je km (38-fach), Berge flacher (18-fach).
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
const UK = 36, YK = 1.05, TK = 0.5, TOPK = 14, HX = BK.XW / UK, HZ = BK.NW / UK;     // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante der Wolken (km), halbe Breite und Tiefe
const X3 = x => x / UK, Z3 = n => -n / UK;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'wx', cas: 'omega', view: 'relief', t: 252, play: false, foc: '',              // Reiter, Wetterlage, Ansicht, Stunde, Blickpunkt «lon,lat,Abstand»
  lay: '500', col: 'z', flow: 'jet', cloud: true, idx: false, trk: '', ctr: true, jet: false,   // Karte (500, sfc, both), Farbe der Fläche, Wind, Wolken, Index, Bahnen, Zentren, Starkwind
  mk: false, at: '', px: 0, pn: 0, cn: 0, hc: '',                                        // Marke, Schnitt (n in km), Zeichnung in der Lektion
  U: 15, n: 4, A: 100, wt: 0,                                                             // Wellen: Westwind m/s, Anzahl, Ausschlag m, Tage
  route: 'lis-rom', fl: 300, u: 0.5,
};
const S = Object.assign({ labels: true, quiz: null, halt: false, rel: 0, lift: 0, trop: 0 }, DEF);
const COL = { mk: '#ff2f86', H: '#1d6fe0', L: '#e0364b', trop: '#8b3fd6' };

/* ---------- Wetterlagen laden (../wetter/<lage>.js ruft BLOCKWX auf) ---------- */
const LD = {};
window.BLOCKWX = (key, M, s) => {
  const done = b => { BK.unpack(key, M, b); LD[key] = 2; if (typeof onWx === 'function') onWx(key); };
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([BK.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => done(new Uint8Array(b))).catch(e => { console.error('Wetter', key, e); LD[key] = 0; });
};
function loadWx(key) { if (LD[key]) return; LD[key] = 1; const e = document.createElement('script'); e.src = 'wetter/' + key + '.js'; e.onerror = () => { LD[key] = 0; setOut('#wait', 'The weather data did not load. Check the connection and pick the case again.'); }; document.head.appendChild(e); }
const WXR = () => !!BK.WX[S.cas], W0 = () => BK.WX[S.cas];
