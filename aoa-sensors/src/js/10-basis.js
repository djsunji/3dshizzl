// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern (Prüfstand: eigene Einheiten).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = RAD, TAU = Math.PI * 2, clamp = clip, lerp = mix;
const neg = s => String(s).replace('-', '−');
const fmt = n => neg((Math.round(n) || 0).toLocaleString('en-US'));
const d1 = v => { const r = (Math.round(v * 10) / 10).toFixed(1); return neg(r === '-0.0' ? '0.0' : r) + '°'; };
const V = (x, y, z) => new T.Vector3(x, y, z);
const isPhone = () => matchMedia('(max-width:820px)').matches;
let dirty = true;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Zustand ---------- */
// mode: 'nose' (Fahnen am Bug), 'bench' (aufgeschnittene Fühler), 'vote' (Abstimmung), 'fly' (ein Flug), 'cmp' (zwei Techniken).
const S = { mode: 'nose', view: 'left', labels: true, play: true, slow: 1, who: 'demo', scn: 'fast', tech: 'adr', flyTab: 'ok', coach: true, q: 'a' };
const NO = { a: 4, b: 0 };                                              // Bug: Anstellwinkel und Schieben (Grad)
const BE = { type: 'vane', a: 8, fault: 'ok', heat: true, sway: false, ice: 0, w: 8, dw: 0, mem: 8, shown: 8, wet: 0 };   // Prüfstand
const VO = { des: 'three', a: 4, f: ['ok', 'ok', 'ok'], mem: [4, 4, 4], w: [4, 4, 4] };   // Abstimmung: Bauart, wahrer Winkel, Fehler je Fahne
const SRC = [{ n: 'Vane 1', c: '#f0700c' }, { n: 'Vane 2', c: '#2b7cf0' }, { n: 'Vane 3', c: '#8b5cf6' }];
const TRUE_C = '#17a34a', TCOL = ['#16a34a', '#f0700c'];
const TYPES = { vane: 'Vane', cone: 'Slotted cone', mfp: 'Fixed probe', tab: 'Wing tab', reed: 'Reed horn' };
const FAULT = { ok: 'Healthy', stuck: 'Stuck', bent: 'Bent', snap: 'Broken off', cal: 'Set wrong' };
