// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, das Flugzeug steht im Ursprung (Flügelmitte) und fliegt nach +x, rechts ist +z, die Luft zieht nach −x.
// Der Reiter Atlantic hat eine eigene Szene: 1 Einheit = 1 Breitengrad (50-atlantik.js).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = FL.cl, smooth = FL.sm, lerp = FL.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), kg = n => fmt(Math.round(n / 10) * 10) + ' kg';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
const DEF = { L: 4600, R: 4600, kt: 140, hands: 1 };                                                      // Reiter Balance: Tankinhalt, Fahrt, Hände am Steuer
const S = Object.assign({ mode: 'flight', view: 'tanks', play: true, labels: true, tA: FL.AT.t0, pr: 0, dg: '', seen: {} }, DEF);   // pr: 1 = Übung mit verdecktem Fall, 2 = aufgelöst
// Flug: Anfang (INIT) und alle Handgriffe mit Uhrzeit (LOG). Zurückspulen rechnet von vorne.
let INIT = { case: 'ok', side: 0 }, LOG = [], F = FL.make(INIT), TEND = 160;
const TMAX = 160, SIDE = ['left', 'right'];
function applyA(s, e) { const [, k, v] = e; if (k === 'xf') FL.act.xf(s, v); else if (k === 'pL' || k === 'pR') FL.act.pump(s, k === 'pR' ? 1 : 0, v); else if (k === 'eL' || k === 'eR') FL.act.eng(s, k === 'eR' ? 1 : 0, v); else if (k === 'div') FL.divert(s); }
function simTo(t) { const s = FL.make(INIT); for (const e of LOG) { if (e[0] > t + 1e-6) break; FL.step(s, e[0] - s.t); if (!s.done) applyA(s, e); } FL.step(s, t - s.t); return s; }
function calcEnd() { TEND = simTo(400).t; }
function seek(t) { F = simTo(Math.max(0, t)); }
function newFlight(init, log, t) { INIT = init; LOG = (log || []).map(e => e.slice()); calcEnd(); seek(t || 0); }
function doAct(k, v) { if (F.done) return; LOG = LOG.filter(e => e[0] <= F.t + 1e-6); LOG.push([F.t, k, v]); applyA(F, LOG[LOG.length - 1]); FL.derive(F); calcEnd(); }
// Tankänderung der letzten 30 Minuten (kg), aus dem Verlauf
function rate30(s) { const h = s.hist, a = h[h.length - 1]; let b = h[0]; for (const q of h) if (q.t <= a.t - 30) b = q; return { dt: a.t - b.t, L: b.L - a.L, R: b.R - a.R, miss: (b.sum - a.sum) }; }
