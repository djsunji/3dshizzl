// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben,
// die E195-E2 fliegt nach +x, die rechte Fläche zeigt nach +z.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => n.toFixed(1), f2 = n => n.toFixed(2);
const sgn = (n, d) => (n < -0.5 * Math.pow(10, -(d || 0)) ? '−' : n > 0.5 * Math.pow(10, -(d || 0)) ? '+' : '') + Math.abs(n).toFixed(d || 0);
const deg = (r, d) => sgn(r / DEG, d) + '°';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// mode: 'static' oder 'modes'; axis: Achse der statischen Vorführung; run: Eigenform; t: Zeit seit der Störung (s, simuliert)
const S = {
  mode: 'static', axis: 'pitch', run: 'phugoid', play: true, t: 0, speed: 1, view: 'side', labels: true, arrows: true, flow: true,
  cg: CFG0.cg, tail: CFG0.tail, fin: CFG0.fin, dih: CFG0.dih, sweep: CFG0.sweep, wing: CFG0.wing, yd: false, fc: 'cruise',
};
const cfgNow = () => ({ cg: S.cg, tail: S.tail, fin: S.fin, dih: S.dih, sweep: S.sweep, wing: S.wing, yd: S.yd, fc: S.fc });
