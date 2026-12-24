// Grundlagen: Hilfen, Massstab, Zustand, Winddaten auspacken. Die Rechnungen stehen in 05-rechnen.js.
// Globus: Erdradius 100. Die Erde ist so gedreht, dass die Mitte der Strecke oben (+y) liegt und Norden nach hinten zeigt; der Westen liegt links.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−');
const mi = n => (Math.round(n) < 0 ? '−' : '') + Math.abs(Math.round(n));
const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
const hs = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const mins = h => Math.round(h * 60);
const d3 = d => String(Math.round(((d % 360) + 360) % 360) || 360).padStart(3, '0');
const phone = () => matchMedia('(max-width:820px)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Zustand ---------- */
// mode: trk (Strecken im Wind), val (Zeit-Tal), fly (eigene Strecke). day, rt, dir: Tag, Strecke, Richtung. fl, tas, wk: Flugfläche, TAS, Windstärke.
// Strecken: gc Grosskreis, mtt schnellste, ret Rückflug, alt zweites Tal, one ein Steuerkurs, old schnellste Strecke eines anderen Tages; zone: gesperrtes Gebiet
const DEF = { mode: 'trk', day: 'storm', rt: 'atl', dir: 0, fl: 340, tas: 480, wk: 1, gc: true, mtt: true, ret: false, alt: false, one: false, old: '', zone: false, wind: true, fronts: false, tri: false, h0: 0, view: 'all' };
const S = Object.assign({ t: 0, play: false, labels: true, quiz: null, H: [0, 0, 0, 0], rev: false }, DEF);
const O = x => Object.assign({ day: S.day, rt: S.rt, dir: S.dir, fl: S.fl, tas: S.tas, wk: S.wk, zone: S.zone }, x);
const portA = (rt, dir) => MT.PORTS[MT.ROUTES[rt || S.rt][dir === undefined ? S.dir : dir]], portB = (rt, dir) => MT.PORTS[MT.ROUTES[rt || S.rt][1 - (dir === undefined ? S.dir : dir)]];
const DAYN = k => WINDDATA[k][0].n, FF = 5.0;   // Lehrwert: 5 t Treibstoff je Stunde (787-9)
const open = () => !S.quiz || QZ.answered;

/* ---------- Lage der Erde im Bild ---------- */
const RE = 100, HT = 1.4, MQ = new T.Matrix4(), QE = new T.Quaternion();
let FR = null;   // Netz der Strecke in Flugrichtung
const vv = p => V(p[0], p[1], p[2]).applyMatrix4(MQ), up3 = (p, h) => vv(p).multiplyScalar(RE + (h || 0));
const P3 = (lon, lat, h) => up3(MT.vec(lon, lat), h);
const inv = p => { const q = p.clone().normalize().applyQuaternion(QE.clone().invert()); return [q.x, q.y, q.z]; };   // Bild → Einheitsvektor der Erde
function setFrame() {
  FR = MT.frameOf({ rt: S.rt, dir: S.dir }); const f = MT.frameOf({ rt: S.rt, dir: 0 }), m = f.at(f.L / 2, 0), s = f.n[1] >= 0 ? 1 : -1, U = V(...m), N = V(...f.n).multiplyScalar(s), E = N.clone().cross(U);   // E × U = −N: E rechts, U oben, N nach hinten
  MQ.makeBasis(E, U, N.clone().negate()).transpose(); QE.setFromRotationMatrix(MQ);
}

/* ---------- Wind auspacken ---------- */
function unpackAll(done) {
  if (typeof DecompressionStream === 'undefined') { fail('This browser is too old to unpack the wind data. The model works in a current version of Chrome, Edge, Firefox or Safari.'); return; }
  Promise.all(Object.entries(WINDDATA).map(([k, [m, s]]) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(r => MT.setDay(k, m, new Uint8Array(r))); })).then(done).catch(e => { console.error(e); fail('The wind data could not be unpacked. Please reload the page.'); });
}
