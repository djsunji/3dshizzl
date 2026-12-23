// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, x nach Osten, z nach Süden.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const neg = s => String(s).replace('-', '−'), fmt = n => neg(Math.round(n).toLocaleString('en-US')), f1 = n => neg((Math.round(n * 10) / 10).toFixed(1));
const V = (x, y, z) => new T.Vector3(x, y, z);
let dirty = true, uiDirty = true;

/* ---------- Zustand ---------- */
// mode: 'fly' (Flug mit Situation) · 'reach' (Sender: Reichweite) · 'sys' (Systeme im Flugzeug) · 'game' (erkennen)
// rx: Reichweite {tx: ship | van, w: Leistung in W, alt: Flughöhe in ft, d: Abstand in m, kind} · gh: falsche Position zeigen
const S = { mode: 'fly', scn: 'norm', opt: {}, view: 'over', play: true, slow: 1, labels: true, gh: true, sig: 'ok', rx: { tx: 'ship', w: 2000, alt: 35000, d: 250000, kind: 'jam' }, t: 0 };
let fl = null;       // laufender Flug
const COL = { real: '#ff7a1a', gps: '#e935b8', fms: '#22c55e', irs: '#22b8e6', bad: '#f0384f', ok: '#2fbf71' };
