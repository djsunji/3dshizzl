// Grundlagen: Hilfen, Massstab, Zustand und Laden der Wetterdaten. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 20 km, x nach Osten, z nach Süden. Höhen in der Luft 0,3 Einheiten je km (6-fach), Berge 0,2 (4-fach).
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
const UK = 20, YK = 0.3, TK = 0.2, TOPK = 13, HX = MC.XW / UK, HZ = MC.NW / UK;     // km je Einheit, Einheiten je km Höhe (Luft, Berge), Oberkante der Wolken (km), halbe Breite und Tiefe
const X3 = x => x / UK, Z3 = n => -n / UK;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'wx', cas: 'ian', view: 'sky', t: 66, play: false, fol: true,                  // Reiter, Fall, Ansicht, Stunde, Kamera folgt dem Sturm
  lay: '', flow: 'sfc', cloud: true, iso: true, trk: true,                              // Farbe auf der Karte (st, hf, rt, gu), Wind (off, sfc, jet), Wolken, Isobaren, Bahn
  at: '', px: 0, pn: 0, mk: false,                                                      // Marke
  g: 3, sst: 26, t5: -8, big: false,                                                    // Engine: Lebenslauf 0…4, Meer °C, 500 hPa °C, Hurrikan daneben
  apt: 'Malta', off: 0, force: 'str', spd: 12, tt: -6,                                  // Airport: Platz, Abstand der Bahn km, Stärke, Zugtempo kt, Stunde
  route: 'mla-ath', dev: 0, u: 0.42,                                                    // Flight: Strecke, Umweg NM, Ort auf der Strecke
};
const S = Object.assign({ labels: true, quiz: null, halt: false, rel: 0, lift: 1 }, DEF);
const COL = { mk: '#ff2f86', L: '#e0364b', trk: '#ff2f86' };

/* ---------- Wetterdaten laden (../wetter/<fall>.js ruft MEDIWX auf) ---------- */
const LD = {};
window.MEDIWX = (key, M, s) => {
  const done = b => { MC.unpack(key, M, b); LD[key] = 2; if (typeof onWx === 'function') onWx(key); };
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the weather data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  new Response(new Blob([MC.raw(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(b => done(new Uint8Array(b))).catch(e => { console.error('Wetter', key, e); LD[key] = 0; });
};
function loadWx(key) { if (LD[key]) return; LD[key] = 1; const e = document.createElement('script'); e.src = 'wetter/' + key + '.js'; e.onerror = () => { LD[key] = 0; setOut('#wait', 'The weather data did not load. Check the connection and pick the storm again.'); }; document.head.appendChild(e); }
const WXR = () => !!MC.WX[S.cas], W0 = () => MC.WX[S.cas];
// Der Reiter braucht Wetterdaten?
const real = () => S.mode === 'wx' || S.mode === 'fly', ready = () => !real() || WXR();
// Mitte des idealen Sturms im Reiter Engine: auf dem Ionischen Meer, im letzten Schritt an der griechischen Küste
const IC = MC.proj(18.4, 36.2), ICL = MC.proj(21.2, 37.6);
// Der Sturm, der gerade gezeichnet wird: { x, n (km), s, e, fade, top, ph (Drehung), p … }
function cur() {
  if (S.mode === 'wx' || S.mode === 'fly') { const t = S.mode === 'fly' ? S.t : S.t, q = MC.storm(S.cas, t); return q ? Object.assign(q, { ph: MC.PHS(t) }) : null; }
  if (S.mode === 'engine') { const o = MC.ideal(S.g, MC.vmax(S.sst, S.t5)), u = smooth(S.g, 3.1, 4); return Object.assign(o, { x: lerp(IC[0], ICL[0], u), n: lerp(IC[1], ICL[1], u), ph: clock.value * 0.10 }); }
  const q = MC.pass(S.apt, S.off, S.force, S.spd, S.tt); return { x: q.cx, n: q.cn, s: S.force === 'str' ? 1 : 0.85, e: S.force === 'str' ? 1 : 0.55, fade: 1, top: 10.4, ph: 0.3 * S.tt, q };
}
