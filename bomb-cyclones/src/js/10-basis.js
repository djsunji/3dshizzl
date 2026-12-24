// Grundlagen: Hilfen, Massstab, Zustand und Laden der Wetterdaten. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 45 km, x nach Osten, z nach Süden. Höhen in der Luft 0,42 Einheiten je km (19-fach), Berge 0,15 (7-fach).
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
const hmin = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Massstab ---------- */
const UK = 45, YK = 0.42, TK = 0.15, TOPK = 10.6, HX = BC.XW / UK, HZ = BC.NW / UK;  // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante der Wolken (km), halbe Breite und Tiefe
const X3 = x => x / UK, Z3 = n => -n / UK;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'wx', cas: 'gra', view: 'sky', t: 42, play: false,                              // Reiter, Fall, Ansicht, Stunde
  lay: '', flow: 'sfc', cloud: true, iso: true, trk: true,                              // Farbe auf der Karte (fa, t8, rh, gu, ct), Wind (off, sfc, jet), Wolken, Isobaren, Bahn
  at: '', px: 0, pn: 0, mk: false,                                                      // Marke
  g: 3, wcb: true, ccb: true, dry: true, stj: true, jet: true,                          // Deepening: Lebenslauf 0…4, Luftströme
  lat: 45, p0: 1005, p1: 975,                                                           // Rechner: Breite, Druck vor 24 Stunden und jetzt
  apt: 'New York', age: 3,                                                              // Airport: Platz, Alter des QNH in Stunden
  route: 'lhr-jfk', dep: 36, dev: 0, u: 0.4,                                            // Flight: Strecke, Abflug (Stunde), Umweg NM, Ort auf der Strecke
};
const S = Object.assign({ labels: true, quiz: null, halt: false, rel: 0, lift: 1 }, DEF);
const COL = { mk: '#ff2f86', L: '#e0364b' };

/* ---------- Wetterdaten laden (../wetter/<fall>.js ruft BOMBWX auf) ---------- */
const LD = {};
window.BOMBWX = (key, M, s) => {
  const done = b => { BC.unpack(key, M, b); LD[key] = 2; if (typeof onWx === 'function') onWx(key); };
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([BC.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => done(new Uint8Array(b))).catch(e => { console.error('Wetter', key, e); LD[key] = 0; });
};
function loadWx(key) { if (LD[key]) return; LD[key] = 1; const e = document.createElement('script'); e.src = 'wetter/' + key + '.js'; e.onerror = () => { LD[key] = 0; setOut('#wait', 'The weather data did not load. Check the connection and pick the storm again.'); }; document.head.appendChild(e); }
// Lehrbild (Reiter Deepening) oder ERA5?
const real = () => S.mode !== 'deep', WXR = () => !real() || !!BC.WX[S.cas], ready = WXR;
const W0 = () => { if (real()) return BC.WX[S.cas]; const g = Math.round(S.g * (S.play ? 20 : 40)) / (S.play ? 20 : 40); return BC.WX.idl && BC.WX.idl.g === g ? BC.WX.idl : BC.ideal(g); };
let FT2 = null, FNOW = null;                                                // Flug und Ort des Flugzeugs (45-flug.js)
const tn = () => S.mode === 'fly' && FNOW ? FNOW.t : S.t;                   // Zeit des gezeigten Wetters: im Flug läuft sie mit
// Der Sturm im Bild: Zentrum, Druck, Stärke 0…1
function cur() {
  if (!real()) return { x: BC.IX[0], n: BC.IX[1], p: BC.stg(BC.IP, S.g), s: smooth(S.g, 0.2, 3) };
  const q = BC.storm(S.cas, tn()); return q ? Object.assign(q, { s: smooth(1008 - q.p, 5, 50) }) : null;
}
