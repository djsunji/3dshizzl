// Grundlagen: Hilfen, Massstab, Zustand, Farben der Dosisleistung.
// Globus: 1 Einheit = 1000 km (Achsen wie in edto/), Höhen zwölffach. Luftsäule (Reiter Air): 1 Einheit = 1 km, massstäblich.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371, ALT_X = 12, FT = 0.0003048;
const clamp = cl, smooth = sm, lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
const fD = d => d < 0.1 ? d.toFixed(2) : d < 20 ? f1(d) : fmt(d);          // Dosisleistung
const fl = f => f < 1 ? 'Ground' : 'FL ' + String(Math.round(f)).padStart(3, '0');
const hm = h => { const m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
const hmS = h => { const m = Math.round(Math.abs(h) * 60); return (h < -0.008 ? '−' : '') + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new T.Vector3(x, y, z);
const altU = ft => ft * 0.3048 / 1e6 * ALT_X;
function posOf(ll, ft, out) { const v = vOf(ll), r = RE + altU(ft || 0); return (out || V(0, 0, 0)).set(v[0] * r, v[1] * r, v[2] * r); }
function frameOf(ll) {
  const p = ll[0] * DEG, l = ll[1] * DEG;
  return { up: V(Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)), east: V(-Math.sin(l), 0, -Math.cos(l)), north: V(-Math.sin(p) * Math.cos(l), Math.cos(p), Math.sin(p) * Math.sin(l)) };
}
function dirOf(ll, tr) { const f = frameOf(ll); return f.north.multiplyScalar(Math.cos(tr * DEG)).addScaledVector(f.east, Math.sin(tr * DEG)); }

/* ---------- Zustand ---------- */
const S = {
  mode: 'shield', view: 'all', play: true, t: 0, labels: true,
  sun: 0.5, fl: 370, rig: 2, field: true, parts: true, map: true, place: 'ZRH',
  aft: 35000, alat: 'mid',
  route: 'JFK', ffl: 370, hours: 700, preg: false,
  sub: 'flight', resp: 'stay', sroute: 'LAX', day: 0,
};
const PLACES = {
  ZRH: { n: 'Zürich', ll: ZRH }, ANC: { n: 'Anchorage', ll: [61.17, -149.99] }, JFK: { n: 'New York', ll: ROUTES.JFK.ll }, MIA: { n: 'Miami', ll: [25.79, -80.29] },
  GRU: { n: 'São Paulo', ll: ROUTES.GRU.ll }, SIN: { n: 'Singapore', ll: ROUTES.SIN.ll }, SYD: { n: 'Sydney', ll: [-33.95, 151.18] }, KEF: { n: 'Keflavík', ll: [63.98, -22.61] },
};
const ALATS = { pole: ['Pole', 0], mid: ['Zürich', rcOf(ZRH)], eq: ['Mag. equator', 17] };
const RIGS = [[2, '2 GV', 'weak'], [6, '6 GV', 'medium'], [18, '18 GV', 'strong']];

/* ---------- Farben der Dosisleistung (µSv/h) ---------- */
const DST = [[0, '#17245c'], [1, '#1f4fb0'], [2, '#1f86c4'], [3, '#23b0a4'], [4.5, '#6cc664'], [6, '#d9d648'], [8, '#ffad2e'], [13, '#ff6a2b'], [30, '#ee2f55'], [80, '#ff8be6']];
const DCOL = DST.map(d => new T.Color(d[1]));
function doseCol(d, out) { out = out || new T.Color(); for (let i = 1; i < DST.length; i++) if (d <= DST[i][0]) return out.copy(DCOL[i - 1]).lerp(DCOL[i], clamp((d - DST[i - 1][0]) / (DST[i][0] - DST[i - 1][0]), 0, 1)); return out.copy(DCOL[DCOL.length - 1]); }
const doseHex = d => '#' + doseCol(d).getHexString();
const DOSE_GLSL = `vec3 ramp(float d){ vec3 c = vec3(${DCOL[0].toArray().map(x => x.toFixed(4)).join(',')});
${DST.slice(1).map((s, i) => `  c = mix(c, vec3(${DCOL[i + 1].toArray().map(x => x.toFixed(4)).join(',')}), clamp((d - ${DST[i][0].toFixed(2)}) / ${(s[0] - DST[i][0]).toFixed(2)}, 0.0, 1.0));`).join('\n')}
  return c; }`;
const PC = { prim: '#ffffff', p: '#ffd23f', n: '#ff5f57', mu: '#58c8ff', e: '#7dffb0' };
