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
// kind: disc (stetiger Flug, Rotoren in Zeitlupe), take / early / late / land (gerechnete Flüge der AW609), hand (selbst geflogen)
// id: tilt (AW609), comp (RACER), heli (H145), trio (alle drei nebeneinander). nac null = passend zur Fahrt
// ctl: Steuerausschlag, der gezeigt wird (roll, pitch, yaw, side). out: Triebwerke aus (1 rechts, 2 beide). fall: glide, auto, vrs
const DEF = { kind: 'disc', id: 'tilt', kt: 0, nac: null, view: 'front', rate: 20, play: true, air: false, rings: true, slice: true, kraft: false, glas: false, ctl: '', out: 0, fall: '', slow: true, push: true, spit: false, dreh: false, t: 0, from: 0, fr: 1, trace: false };
const S = Object.assign({ labels: true, site: 'field', quiz: null, night: false, hw: 0 }, DEF);
const disc = () => S.kind === 'disc', trio = () => S.id === 'trio';
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } };
const groundY = () => 0, ALT = 300;
const FLUG = {}, flugOf = k => FLUG[k] || (FLUG[k] = k === 'land' ? flight({ kind: 'land', pil: 'ok' }) : flight({ kind: 'take', pil: { take: 'ok', early: 'early', late: 'late' }[k] }));
let FL = null, H0 = null;                                                            // laufender Flug und sein Zustand
