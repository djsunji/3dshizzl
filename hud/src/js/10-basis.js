// Grundlagen (aus nebel/): Hilfen, Gelände um Zürich, Pisten und der Zustand.
// Koordinaten wie im Luftraum- und Verfahren-Modell: x = Ost, n = Nord in km ab dem Flugplatzbezugspunkt LSZH, h in km über Meer.
// Im Bild: X = x, Z = −n, Y = h (Höhen NICHT gestreckt: Sicht, Wolkenhöhe und Gleitweg sollen so aussehen wie aus dem Cockpit).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const Z = window.ZH;
if (!Z) { fail('The terrain data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const FT = 0.0003048;                         // ft → km
const ftOf = km => km / FT;
const pad = (n, k) => String(n).padStart(k || 2, '0');
const V = (x, y, z) => new T.Vector3(x, y, z);
const P3 = (x, n, h) => V(x, h, -n);
let dirty = true;

/* ---------- Gelände (Meter, 250-m-Raster, Zeilen Nord → Süd) ---------- */
const TER = Z.ter, NX = TER.nx, NY = TER.ny, TSTEP = TER.step, X0 = TER.x0, N1 = TER.n1, X1 = X0 + (NX - 1) * TSTEP, N0 = N1 - (NY - 1) * TSTEP;
const HM = (() => { const b = atob(TER.data), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) / 10; return a; })();
// Höhe genau auf den Dreiecken des Geländenetzes (Lichter und Windsack stehen so auf dem Boden, nicht darüber oder darin)
function terrKm(x, n) {
  const fi = Math.min(NX - 1.0001, Math.max(0, (x - X0) / TSTEP)), fj = Math.min(NY - 1.0001, Math.max(0, (N1 - n) / TSTEP));
  const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * NX + i, a = HM[k], b = HM[k + 1], c = HM[k + NX], d = HM[k + NX + 1];
  return (u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d)) * 0.001;
}
const ELEV = 1416 * FT;                         // Flugplatzhöhe LSZH (AIP): Wolkenhöhen im METAR gelten darüber

/* ---------- Pisten (Enden aus OurAirports, km ab dem Bezugspunkt) ---------- */
function rwyOf(a, b, id, w) {
  const dx = b[0] - a[0], dn = b[1] - a[1], L = Math.hypot(dx, dn);
  return { id, x: a[0], n: a[1], x1: b[0], n1: b[1], ux: dx / L, un: dn / L, qfu: (Math.atan2(dx, dn) / DEG + 360) % 360, L, w: w || 0.06 };
}
const R14 = rwyOf([-1.09, 2.05], [1.15, -0.38], '14');
const R28 = rwyOf([1.6, -0.9], [-0.88, -0.65], '28');
const R16 = rwyOf([-1.0, 1.21], [0.57, -2.15], '16');
const RWYS = [R14, R28, R16];
R14.e = terrKm(R14.x, R14.n);
// Punkt d km vor (d > 0) oder hinter der Schwelle 14 auf der Achse, seitlich s km nach rechts
const on14 = (d, s) => [R14.x - R14.ux * d + R14.un * (s || 0), R14.n - R14.un * d - R14.ux * (s || 0)];

const HZ = HUDM;
// Lage in Bahnkoordinaten (m vor der Schwelle, m rechts, m über der Schwelle) ins Bild (km)
const posOf = (d, y, h) => { const [x, n] = on14(d / 1000, y / 1000); return P3(x, n, R14.e + h / 1000); };
const groundM = (d, y) => { const [x, n] = on14(d / 1000, (y || 0) / 1000); return (terrKm(x, n) - R14.e) * 1000; };

/* ---------- Zustand ---------- */
const S = {
  sc: 'ils', rvr: 550, top: 130, tod: 'day', op: 'none', led: false, wy: null,   // Lage
  t: 0, play: false, mode: 'rec',             // 'rec': aufgezeichneter Anflug, 'man': von Hand
  view: 'hud', ex: 0, ey: 0, optic: 'coll', focus: 'far', look: 0,   // Kopf, Bild gebündelt oder gemalt, Schärfe, Blick nach unten 0 … 1
  hud: true, sym: 'app', vis: 'none', bright: 1, hl: null, fail: null,   // Symbole: 'pri', 'app', 'vmc'; Bild im HUD: 'none', 'evs', 'svs', 'cvs'
  pfdSvs: false, labels: true, at: true,
};
