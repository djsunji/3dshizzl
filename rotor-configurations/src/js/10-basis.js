// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn, z nach rechts, y nach oben; y = 0 ist die Startfläche.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const f1 = n => (Math.round(n * 10) / 10 || 0).toFixed(1).replace('-', '\u2212');
const rund = (n, k) => Math.round(n / k) * k;
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
// id: single (UH-60L), tandem (CH-47F), coax (Ka-32), mesh (K-MAX), quad (alle vier). kt Fahrt, rate Zeitlupe der Rotoren
// ctl: Steuereingabe, die als Schleife gezeigt wird (pitch, roll, yaw, up); hand: der Benutzer steuert selbst mit STK
// kraft Schubpfeile, mom Drehmomente auf den Rumpf, dreh Drehsinn, scheibe Rotorkreise, teil Schub in hoch und seitlich zerlegt, spitze Blattspitzen
// pw Leistung (1 = Schweben, 0 = Autorotation), umk Umkehr der Pedalwirkung, ph Versatz der K-MAX-Rotoren (90 = richtig), cg Schwerpunkt der CH-47F
// gap Abstand der Blattspitzen (Ka-32), naht kürzester Blattabstand (K-MAX), gnd am Boden, man Person am Boden (front, side)
const DEF = { id: 'quad', kt: 0, view: 'front', rate: 12, play: true, air: false, rings: true, slice: true, kraft: false, mom: false, dreh: false, scheibe: false, teil: false, spitze: false, ctl: '', hand: false, pw: 1, umk: true, ph: 90, cg: 0, gap: false, naht: false, gnd: false, man: '', sweep: false, psi: null };
const S = Object.assign({ labels: true, site: 'field', quiz: null, night: false, hw: 0 }, DEF);
const quad = () => S.id === 'quad';
const STK = { pitch: 0, roll: 0, yaw: 0, up: 0 };                                     // Steuer in der Hand des Benutzers, -1 … 1
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0, ALT = 300;
