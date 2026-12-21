// Grundlagen: Hilfen, Pistenplan und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. x = Start- und Landerichtung (Piste 27, x = 0 an der Schwelle), y = oben, z = rechts davon.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ft = m => fmt(Math.round(m / FT / 10) * 10) + ' ft';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Pistenplan (m ab der Schwelle 27) ---------- */
const RW = { L: NA.RWY.len, W: NA.RWY.w, H: NA.RWY.w / 2, thr: 0, stop: NA.RWY.len, clear: NA.RWY.len, resa: NA.RWY.len + 240, clW: 76, twZ: -190 };

/* ---------- Zustand ---------- */
// mode: dep Abflug, arr Anflug. proc (Abflug): 1, 2, both, own. prof (Anflug): cdo, step, both. map: Teppich a, b, diff, off
const S = {
  mode: 'dep', play: true, t: 0, rate: 5, view: 'over', labels: true,
  proc: '1', cut: 1000, acc: 2000, thr: 'flex', route: 'str', m: 83000,
  prof: 'cdo', cfg: 'late', map: 'a', mic: 'birch', cert: false, sound: false,
};
const STD = { proc: '1', cut: 1000, acc: 2000, thr: 'flex', route: 'str', m: 83000, prof: 'cdo', cfg: 'late', map: 'a', cert: false };
// Farben: erstes Flugzeug rosa, zweites blau (auch auf der Karte der Unterschiede)
const C = { a: '#d6246e', b: '#1d6fe0', ok: '#16a34a', bad: '#e0364b', amb: '#b26b00', navy: '#0b2350' };
const DBC = ['#73c79e', '#a8d95c', '#fad945', '#fa9e29', '#eb5429', '#c21f57', '#7a1a80'];   // 50, 55 … 80 dB(A)
const dbC = L => L < 50 ? '#8fa0b4' : DBC[clamp(Math.floor((L - 50) / 5), 0, 6)];
// Standort am Dorfrand für den Blick aus dem Dorf: das Flugzeug kommt über die Dächer auf einen zu
const camAt = v => [v.x + v.big * 3.5 + 110, v.z + 230];
const VK = m => Object.keys(NA.VIL).filter(k => NA.VIL[k].m === (m || S.mode));
