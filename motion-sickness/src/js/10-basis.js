// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js (MS). Masse im Bild in Metern, y nach oben.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const { clamp, lerp, smooth } = MS, DEG = Math.PI / 180, TAU = Math.PI * 2;
const V = (x, y, z) => new T.Vector3(x, y, z);
const TOUCH = matchMedia('(pointer: coarse)').matches;
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- Zustand ---------- */
// mode: 'head' Kopf mit drei Signalen, 'cab' Kabine, 'sim' Cockpit im Simulator, 'fly' Flugstunde, 'crowd' Menschen einer Studie
// sit: was der Mensch tut (MS.SIT); ad: gewöhnt; f, a: Schwingung in Hz und g; gaze: Blick der Fluggäste (read, closed, mix)
// t: Minuten seit Beginn; set: Studie (ear, hab, sim); list: Entscheide der Fluglehrerin; frame: 'own' Blick des Schülers
const DEF = { mode: 'head', sit: 'read', ad: false, f: 0.2, a: 0.1, gaze: 'read', set: 'ear', list: [], auto: false };
const S = Object.assign({ view: 'head', play: true, t: 0, labels: true, night: false, quiz: null, rate: 1, wall: 0 }, DEF);
const C = { eye: '#1d6fe0', ear: '#d6246e', exp: '#e8a20c', bad: '#e0364b', ok: '#16a34a', grey: '#7f8ea3' };
const T_MAX = 120;
