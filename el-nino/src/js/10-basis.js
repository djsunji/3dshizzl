// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Globus: Erdradius 100, Nordpol nach +y, Länge 0 nach +x, 90° West nach +z, 1 Einheit = 1 km Höhe (64-fach überhöht).
// Pazifik-Block: 1 Einheit = 1° (x nach Osten, −z nach Norden), Luft 2,5 Einheiten je km, Meer 0,125 Einheiten je Meter.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const sgn = (v, d) => { const r = Math.abs(v).toFixed(d === undefined ? 1 : d); return (+r === 0 ? '' : v < 0 ? '−' : '+') + r; };
const latS = l => { const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 ? '' : l < 0 ? 'S' : 'N'); };
const lonS = l => { l = ((l + 540) % 360) - 180; const r = Math.round(Math.abs(l)); return r + '°' + (r === 0 || r === 180 ? '' : l < 0 ? 'W' : 'E'); };
const hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
const phone = () => matchMedia('(max-width:820px)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

const RE = 100, HK = 1;
const P3 = (lon, lat, km) => { const r = RE + (km || 0) * HK, c = Math.cos(lat * DEG) * r; return V(c * Math.cos(lon * DEG), Math.sin(lat * DEG) * r, -c * Math.sin(lon * DEG)); };
const llOf = p => { const r = p.length(); return [Math.atan2(-p.z, p.x) / DEG, Math.asin(clamp(p.y / r, -1, 1)) / DEG]; };
const eastV = lon => V(-Math.sin(lon * DEG), 0, -Math.cos(lon * DEG));
const northV = (lon, lat) => V(-Math.sin(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG), Math.sin(lat * DEG) * Math.sin(lon * DEG));
const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], evS = m => { const i = clamp(Math.round(m), 0, 23); return MS[i % 12] + ' ' + (i < 12 ? 1997 : 1998); };

/* ---------- Zustand ---------- */
// mode: pac (Pazifik im Schnitt), ev (1997/98), wor (Welt bei El Niño und La Niña), nao, fly (Flug bei NAO).
// p: Phase −1 … +1, pT: Ziel der Phase, m: Monat ab Januar 1997, col: Farbfläche, sec: Schnitt durch das Meer (temp, anom)
const DEF = {
  mode: 'pac', p: 0, pT: 0, m: 0, s: 'djf', col: 'sstA', sec: 'temp', wind: true, walk: true, clouds: true, iso: false, jets: false, track: false, places: false, box: false, base: false, view: 'all',
};
const S = Object.assign({ play: false, t: 0, labels: true, quiz: null }, DEF);
const inBox = () => S.mode === 'pac' || S.mode === 'ev', isF = () => S.mode === 'fly', isN = () => S.mode === 'nao' || S.mode === 'fly';
// Lage für den Rechenkern
const now = () => ({ src: S.mode === 'ev' ? 'ev' : isN() ? 'nao' : 'enso', p: S.p, s: S.mode === 'wor' ? S.s : 'djf', m: S.m });
const with_ = o => Object.assign(now(), o);
