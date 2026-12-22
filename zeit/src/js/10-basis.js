// Grundlagen: Hilfen, Massstab, Zustand, Farben. Globus: 1 Einheit = 1000 km, x zu 0° N 0° O, y zum Nordpol.
// Drei Bühnen: globe (Erde, S.mode time, sun, flight), orbit (Umlaufbahn) und sky (Himmel über einem Beobachter: Kuppel und Horizont).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, RE = 6.371;
const clamp = cl, smooth = sm, lerp = (a, b, u) => a + (b - a) * u, V = (x, y, z) => new T.Vector3(x, y, z);
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), p3 = a => String(Math.round(n360(a)) % 360).padStart(3, '0') + '°';
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
// t: Stunden seit 1.1.2027 0000 UTC; fh: Flugstunden; sid: Lauf des Sonnentags 0 … 1
const S = { mode: 'time', view: 'pole', play: true, t: 0, fh: 0, sid: 0, labels: true, place: 'ZRH', lat: 47.46, lon: 8.55, map: 'day', ring: true, circ: false, idl: false, route: 'CON', az: 'set', quiz: null, cities: 'few' };
const COL = { sun: '#ffd34d', civ: '#ff9d3c', nau: '#b46cff', ast: '#4f7dff', night: '#8b98b5', idl: '#ff4fae', me: '#3ddc97' };
const day = () => Math.floor(S.t / 24) + 1, utcH = () => mod(S.t, 24), setDay = d => { S.t = (d - 1) * 24 + utcH(); }, setUtc = h => { S.t = (day() - 1) * 24 + h; };
const zoneOf = () => S.place ? CITY[S.place].z : 0;
const sceneOf = v => v === 'orbit' || v === 'near' || v === 'sid' ? 'orbit' : v === 'dome' || v === 'horizon' ? 'sky' : 'globe';
function ballOf(ll, h) { const v = vOf(ll), r = RE + (h || 0); return V(v[0] * r, v[1] * r, v[2] * r); }
function frameOf(ll) { const la = ll[0] * DEG, lo = ll[1] * DEG; return { up: V(...vOf(ll)), n: V(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)), e: V(-Math.sin(lo), 0, -Math.cos(lo)) }; }

/* ---------- Was gerade gilt ---------- */
let cur = null;
function updCur() {
  const fl = S.mode === 'flight' ? flAt(S.route, S.fh) : null; if (fl) S.t = fl.t;
  const s = sunAt(S.t), ll = fl ? fl.ll : [S.lat, S.lon]; cur = { s, ll, fl, alt: sunAlt(ll, S.t, s), az: sunAz(ll, S.t, s), lmt: S.t + ll[1] / 15, off: fl || !S.place ? seaZone(ll[1]) * 60 : offMin(zoneOf(), S.t) };
}
// Tagesdaten des gewählten Orts, für den Kalendertag dort (gemerkt)
const dayMemo = {}; function today(ll, d) { ll = ll || [S.lat, S.lon]; d = d || Math.floor((S.t + ll[1] / 15) / 24) + 1; const k = ll + '|' + d; return dayMemo[k] || (dayMemo[k] = Object.assign(dayOf(ll, d), { d, ll })); }
// Ortszeit LMT des Tages d in die Uhr am Ort (Standard- oder Sommerzeit)
const lmtToLocal = (x, d) => { const t = (d - 1) * 24 + x - S.lon / 15; return x + (S.place ? offMin(zoneOf(), t) : seaZone(S.lon) * 60) / 60 - S.lon / 15; };
const twName = a => a > -5 / 6 ? 'Day' : a > -6 ? 'Civil twilight' : a > -12 ? 'Nautical twilight' : a > -18 ? 'Astronomical twilight' : 'Night';
