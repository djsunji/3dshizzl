// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (LB). Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { clamp, lerp, smooth } = LB, DEG = Math.PI / 180, TAU = Math.PI * 2;
const fmt = n => Math.round(n).toLocaleString('en-US');
const mmss = s => { s = Math.max(0, Math.floor(s + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rnd = rng(7331);

/* ---------- Zustand ---------- */
// mode: 'bat' Batterie auf dem Tisch, 'cab' Kabine, 'deck' Cockpit, 'rule' Mitnahme
// bat: dev, soc, trig, does [[Zeit, Mittel]]; cab/deck: place, auto (läuft von selbst), no (weggelassener Schritt), late (Sekunden zu spät)
const DEF = { mode: 'bat', dev: 'bank', soc: 100, trig: 'crush', does: [], place: 'seat', auto: true, no: '', late: 0, rate: 1, item: 'bank', w: 74, where: 'cabin', cnt: 2 };
const S = Object.assign({ view: 'dev', play: true, t: 0, labels: true, night: false, quiz: null, st: {} }, DEF);
const C = { red: '#e0364b', green: '#16a34a', amber: '#f2a516', blue: '#1d6fe0', mag: '#d6246e', grey: '#7f8ea3', fire: '#e8590c', cyan: '#0e8fa8' };
