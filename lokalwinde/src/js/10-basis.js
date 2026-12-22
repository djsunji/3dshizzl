// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten (Meer), z nach Süden, y nach oben. Höhen sind doppelt so hoch gezeichnet (VX).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US'), f10 = n => fmt(Math.round(n / 10) * 10), f100 = n => fmt(Math.round(n / 100) * 100);
const kt = v => Math.round(v) + ' kt', r3 = v => String(((Math.round(v / 10) * 10 % 360) + 360) % 360 || 360).padStart(3, '0');
const clock = h => { const m = Math.round(((h % 24) + 24) % 24 * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => Y0 + ft * FTK * VX;                       // ft über Meer → Bild
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, labels: true, quiz: null,
  h: 14, rate: 0,                                          // Uhrzeit, Stunden je Sekunde beim Abspielen (0 = steht)
  wd: 270, ws: 4,                                          // allgemeiner Wind (Strömung über der Reibungsschicht)
  flow: true, wall: false, iso: false, heat: false, cloud: true, therm: false, prof: false, wakeOn: true,
  ride: '', t: 0, alt: 2000, ias: 105, sev: 1, slow: 1,    // Flug durch die unruhige Luft
  ac: { x: 0, z: 0, ft: 0, yd: 1, hdg: 90, ias: 0, w: 0, n: 1, gu: 0, grd: false, ph: '', bank: 0, i: 0 },
};
let RD = null, RD_KEY = '';
const rdHooks = [];
function flight() {
  if (!S.ride) { RD = null; RD_KEY = ''; return null; }
  const k = [S.ride, S.h.toFixed(2), S.wd, S.ws, S.alt, S.ias, S.sev].join('|');
  if (k !== RD_KEY) { RD_KEY = k; RD = ride(S.ride, { h: S.h, wd: S.wd, ws: S.ws, alt: S.alt, ias: S.ias, sev: S.sev }); rdHooks.forEach(f => f(RD)); dirty = true; }
  return RD;
}
const rdEnd = () => RD ? RD.T[RD.T.length - 1] : 0;
function acAt(t) {
  const R = RD, f = clamp(t / RDT, 0, R.T.length - 1), i = Math.min(R.T.length - 2, Math.floor(f)), u = f - i, m = A => lerp(A[i], A[i + 1], u);
  return { x: m(R.X), z: m(R.Z), ft: m(R.FT), yd: m(R.YD), hdg: R.HDG[i], ias: m(R.IAS), w: m(R.W), n: m(R.N), gu: m(R.GU), grd: R.GRD[i], ph: R.PH[i], bank: m(R.BANK), i };
}
