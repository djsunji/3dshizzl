// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: Erdradius 100, Nordpol nach +y, Länge 0 nach +x, 90° West nach +z. Höhen sind 64-fach überhöht (1 Einheit = 1 km).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const degC = t => (Math.round(t) < 0 ? '−' : Math.round(t) > 0 ? '+' : '') + Math.abs(Math.round(t)) + ' °C';
const latS = l => { const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 ? '' : l < 0 ? 'S' : 'N'); };
const lonS = l => { const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 || r === 180 ? '' : l < 0 ? 'W' : 'E'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

const RE = 100, HK = 1;                                                 // Erdradius, Einheiten je km Höhe
const P3 = (lon, lat, km) => { const r = RE + (km || 0) * HK, c = Math.cos(lat * DEG) * r; return V(c * Math.cos(lon * DEG), Math.sin(lat * DEG) * r, -c * Math.sin(lon * DEG)); };
const llOf = p => { const r = p.length(); return [Math.atan2(-p.z, p.x) / DEG, Math.asin(clamp(p.y / r, -1, 1)) / DEG]; };
const eastV = lon => V(-Math.sin(lon * DEG), 0, -Math.cos(lon * DEG));
const northV = (lon, lat) => V(-Math.sin(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG), Math.sin(lat * DEG) * Math.sin(lon * DEG));
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], MS = MN.map(m => m.slice(0, 3)), ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const monI = t => Math.floor(((t % 12) + 12) % 12);
const dateS = t => { const m = monI(t), f = (((t % 12) + 12) % 12) - m; return Math.min(ML[m], 1 + Math.floor(f * ML[m])) + ' ' + MS[m]; };

/* ---------- Zustand ---------- */
// mode: cells (Zellen), winds (Druck und Wind), clim (Klima), fly (Flug). src: text (Lehrbuch) oder real (ERA5-Mittel).
const DEF = {
  mode: 'cells', src: 'text', spin: true, m: 3.5, col: 'slp', wind: true, up: false, cells: true, jets: false, trop: false, clouds: true, iso: false, itcz: false, jj: false, sun: false, sec: 'wind',
  lon: 20, city: 'zrh', zone: 0, pins: false, route: 'jnb', view: 'all',
};
const S = Object.assign({ play: false, t: 0, labels: true, quiz: null }, DEF);
const stOf = id => GC.ST.find(s => s.id === id);
