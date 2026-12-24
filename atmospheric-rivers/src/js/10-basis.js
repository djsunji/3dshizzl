// Grundlagen: Hilfen, zwei Massstäbe, Zustand und Laden der Wetterdaten. Die Rechnungen stehen in 05-rechnen.js.
// Karte: 1 Einheit = 40 km, x nach Osten, z nach Süden; Luft 0,9 Einheiten je km (36-fach), Berge 0,45 (18-fach).
// Geländeblock: 1 Einheit = 4 km, x mit der Strömung; Luft und Berge 0,6 Einheiten je km (2,4-fach).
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
const UK = 40, YK = 0.9, TK = 0.45, TOPK = 12, HX = AR.XW / UK, HZ = AR.NW / UK;     // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante (km), halbe Breite und Tiefe
const X3 = x => x / UK, Z3 = n => -n / UK;
const BU = 4, BK = 0.6, BHX = AR.BL / BU / 2, BHZ = AR.BW / BU / 2, BTOP = 9;        // Block: km je Einheit, Einheiten je km Höhe, halbe Länge und Breite, Oberkante der Wolken (km)

/* ---------- Farben nach dem Dampftransport: jede Stufe der Skala hat eine Farbe ---------- */
const IVC = [[250, '#2f8fe0'], [500, '#2fb56a'], [750, '#f3cf3a'], [1000, '#f0822b'], [1250, '#d92a3c']].map(([v, c]) => [v, new T.Color(c), c]);
function ivCol(v, o) { for (let i = 0; i < 4; i++) if (v <= IVC[i + 1][0] || i === 3) return o.copy(IVC[i][1]).lerp(IVC[i + 1][1], clamp((v - IVC[i][0]) / 250, 0, 1)); return o; }
const CATC = ['#8796ab', '#2f8fe0', '#2fb56a', '#d9b21c', '#f0822b', '#d92a3c'];

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'wx', cas: 'cal', view: 'sky', t: 36, play: false,                            // Reiter, Fall, Ansicht, Stunde
  lay: '', flow: 'vap', cloud: false, haze: true, iso: true, axis: false,             // Farbe der Karte (wv, iv, pr, rt, fz), Wind (off, sfc, vap, jet), Wolken, Fluss, Isobaren, Achse
  at: '', px: 0, pn: 0, mk: false, cu: 0.3,                                           // Marke; Ort des Schnitts entlang des Flusses (0 = Küste, 1 = Anfang)
  iv: 450, ang: 0, fz: 2.7, hr: 72, hl: 'rt', hc: true, pt: '',                       // Mountains: Transport, Winkel, Nullgradgrenze, Stunden, Farbe (rt, rr, none), Wolken, Ort
  apt: 'Venice',                                                                      // Airport
  route: 'hnl-sfo', fl: 350, back: false, u: 0.5,                                     // Flight: Strecke, Flugfläche, Gegenrichtung, Ort auf der Strecke
};
const S = Object.assign({ labels: true, quiz: null, halt: false, lift: 1 }, DEF);
const COL = { mk: '#ff2f86', axis: '#ffffff' };

/* ---------- Wetterdaten laden (../wetter/<fall>.js ruft RIVERWX auf) ---------- */
const LD = {};
window.RIVERWX = (key, M, s) => {
  const done = b => { AR.unpack(key, M, b); LD[key] = 2; if (typeof onWx === 'function') onWx(key); };
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([AR.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => done(new Uint8Array(b))).catch(e => { console.error('Wetter', key, e); LD[key] = 0; });
};
function loadWx(key) { if (LD[key]) return; LD[key] = 1; const e = document.createElement('script'); e.src = 'wetter/' + key + '.js'; e.onerror = () => { LD[key] = 0; setOut('#wait', 'The weather data did not load. Check the connection and pick the river again.'); }; document.head.appendChild(e); }
const WXR = () => !!AR.WX[S.cas], W0 = () => AR.WX[S.cas], REGN = () => AR.CASES[S.cas].reg;
const isMap = () => S.mode === 'wx' || S.mode === 'fly', isBlk = () => !isMap();         // Karte der Region oder Geländeblock
const ready = () => (isMap() ? WXR() : S.mode === 'hill' ? !!BLOCK.H[S.cas] : WXR() && !!BLOCK.H[S.cas]);
const rivNow = () => WXR() ? AR.river(S.cas, S.t) : null;
