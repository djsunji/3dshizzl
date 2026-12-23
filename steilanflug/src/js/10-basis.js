// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (SA).
// Im Bild: 1 Einheit = 1 m. Nullpunkt = Schwelle 09, x = Landerichtung 09 (fast genau Osten), y = oben, z = rechts davon (Süden).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, KT = 0.514444, NM = 1852;
const { clamp, smooth, lerp } = SA, RWY = SA.RWY;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0);
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const phone = () => matchMedia('(max-width:820px)').matches, COARSE = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand ---------- */
// scene: app gerechneter Anflug (abspielen), fly selber landen, calc Bahnwinkel und Fahrt frei wählen
const STD = {
  rwy: '09', g: 5.5, steep: true, head: 5, turb: 0, flare: 'ok', ga: '', surf: 'dry', h0: 1000, level: 0, from: 'start',   // Anflug
  paths: 'own', tower: false, zone: false,                                                                     // was im Bild dazu steht
  cg: 5.5, cgs: 125, eye: 5.5,                                                                                                       // Rechner: Bahnwinkel, Fahrt über Grund
  lvl: 1,                                                                                                                  // selber fliegen: 1 ab 300 ft, 2 ab 1000 ft, 3 ab 1000 ft mit Turbulenz
};
const S = Object.assign({ scene: 'app', play: true, t: 0, rate: 1, view: 'chase', labels: true }, STD);
const C = { own: '#d6246e', red: '#e0364b', amb: '#e8890c', ok: '#16a34a', blue: '#1d6fe0', navy: '#0b2350', sky: '#38b6ff', g3: '#e8890c', g45: '#7c3aed', g55: '#d6246e' };
const flyCfg0 = () => ({ g: S.g, steep: S.steep ? 1 : 0, head: S.head, turb: S.turb, h: S.h0 * FT, level: S.level, flare: S.flare, ga: S.ga, surf: S.surf, rev: 1 });
// Landerichtung nach Bild: Weg x hinter der eigenen Schwelle, seitlich q (rechts +)
const wX = x => S.rwy === '09' ? x : RWY.lda - x, wZ = q => S.rwy === '09' ? q : -q, yaw0 = () => S.rwy === '09' ? 0 : Math.PI, sgR = () => S.rwy === '09' ? 1 : -1;
