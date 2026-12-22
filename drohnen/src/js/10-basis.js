// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach Osten, z nach Süden, y nach oben; y = 0 ist die Ebene mit Stadt und Flughafen.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst, hsh = hshR, vnoise = vnR;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '\u2212');
const mtr = m => fmt(m) + ' m', ftm = m => fmt(m / FT) + ' ft', km = m => (m / 1000).toFixed(1) + ' km';
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'over', play: true, rate: 1, labels: true, t: 0, night: false,
  sc: 'all', op: '',                                                    // Szene und Variante
  us: true, ctr: false, geo: false, ids: false, vol: false, gp: false,  // U-space, CTR und 5 km, Zonen, Kennungen, Volumen, Gleitweg
  me: { ty: 'air3', x: 900, z: 2700, h: 40 },                           // eigene Drohne im Reiter «Fly»
  free: null,                                                           // eigener Antrag im Reiter «U-space»: [Verzögerung s, Höhe m, Polizei]
  quiz: null, tab: 'lessons',
};
let FL = null, FL_KEY = '';
const flHooks = [];
function scene0() {
  const k = S.sc + '|' + S.op + '|' + (S.sc === 'auth' && S.free ? S.free.join() : '');
  if (k !== FL_KEY) { FL_KEY = k; const c = SC[S.sc]; FL = c.mk(S.op || (c.ops ? c.ops[0] : ''), S); FL.dur = c.dur; for (const a of FL.act) if (a.ty === 'me') a.f = () => ({ x: S.me.x, h: hAt(S.me.x, S.me.z) + S.me.h, z: S.me.z, vx: 0, vh: 0, vz: 0, hd: 270 }); flHooks.forEach(f => f()); dirty = true; }
  return FL;
}
const actor = id => FL.act.find(a => a.id === id);
const P0 = { x: 0, h: 0, z: 0, vx: 0, vh: 0, vz: 0 };
const at = id => { const a = actor(id); return a ? a.now || a.f(S.t) : P0; };
