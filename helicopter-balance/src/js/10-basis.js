// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m, x nach vorn (Kurs 0), z nach rechts, y nach oben; y = 0 ist die Landefläche.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, PI = Math.PI;
const clamp = clampR, lerp = lerpR, sstep = sst;
const fmt = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '\u2212');
const vz = (n, k) => { const a = Math.abs(n).toFixed(k || 0); return (+a === 0 ? '' : n > 0 ? '+' : '\u2212') + a; };
const V = (x, y, z) => new T.Vector3(x, y, z);
const COARSE = matchMedia('(pointer: coarse)').matches;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
let dirty = true;

/* ---------- Zustand ---------- */
const S = {
  view: 'side', play: true, labels: true, site: 'field', wind: 0, wdir: 0, hw: 0,
  ty: 'r44', L: { pf: 80, pl: 75 }, fuel: 100, mode: 'hover', V: 0, xray: true,      // Beladung (kg), Treibstoff (kg), Boden | Schweben | Flug (kt)
  arms: '', plate: false, force: false, line: true, trail: false, burn: false,         // Hebelarme 'x' | 'y', Grenzen am Schwerpunkt, Kräfte, Lot und Mast, Weg des Schwerpunkts, Verbrauch im Zeitraffer
  hand: false, quiz: null, f0: 100,
};
const T_ = () => TYP[S.ty];
let CG = null, CGK = '', CG0 = null, WEGCG = [];                                       // CG: jetzt, CG0: ohne Treibstoff, WEGCG: Weg des Schwerpunkts beim Verbrauch
const cgHooks = [];
function curCG() {
  const k = S.ty + JSON.stringify(S.L) + S.fuel.toFixed(2); if (k === CGK) return CG; const ty = CGK.slice(0, 4); CGK = k; CG = cgOf(S.ty, S.L, S.fuel); CG0 = cgOf(S.ty, S.L, 0); CG.ty = S.ty;
  if (ty !== k.slice(0, 4)) SIM = null; cgHooks.forEach(f => f()); dirty = true; return CG;
}
// Weg des Schwerpunkts vom Start bis zum leeren Tank
let WK = ''; function fuelPath() { const k = S.ty + JSON.stringify(S.L) + S.f0; if (k !== WK) { WK = k; WEGCG = []; for (let i = 0; i <= 40; i++) WEGCG.push(cgOf(S.ty, S.L, S.f0 * (1 - i / 40))); } return WEGCG; }
const trimNow = () => trimOf(S.ty, curCG(), S.mode === 'fwd' ? S.V * KTM : S.mode === 'hover' ? S.wind * KTM * Math.cos(S.wdir * DEG) : 0, S.mode === 'hover' ? S.wind * KTM * Math.sin(S.wdir * DEG) : 0);
function setLoad(ty, L, fuel) { S.ty = ty; S.L = Object.assign({}, L); S.fuel = S.f0 = fuel; S.burn = false; curCG(); }
/* Ablauf: ein laufender Schwebeflug (step aus 05-rechnen.js) */
let SIM = null;
const HOVH = () => S.ty === 'h145' && S.L.ho ? 7.5 : S.mode === 'fwd' ? 45 : 1.5;
const windXZ = () => [-S.wind * KTM * Math.cos(S.wdir * DEG), -S.wind * KTM * Math.sin(S.wdir * DEG)];
function simEnv() { const w = S.mode === 'fwd' ? [0, 0] : windXZ(); return { ty: S.ty, c: curCG(), wx: w[0], wz: w[1], mode: S.mode, V: S.V * KTM, hd: HOVH(), hand: S.hand && S.mode === 'hover' ? HAND() : null }; }
// Gleich in die ruhige Lage: für Lektionen, die nicht mit dem Abheben beginnen
function simSettle() {
  SIM = NEWS(); const e = simEnv(), q = trimNow(); e.hand = null; if (S.mode === 'ground') { sim(e, 1.5, SIM); return; }
  Object.assign(SIM, { h: e.hd, pit: q.pit, rol: q.rol, c1: q.c1, c2: q.c2, a0: q.a, b0: q.b, T: e.c.m * G, vx: S.mode === 'fwd' ? e.V : 0, gnd: 0, ph: 'air' }); sim(e, 2, SIM); if (S.mode !== 'fwd') SIM.x = SIM.z = 0; else SIM.x = -300;
}
const luft = () => SIM && SIM.ph === 'air';
const SITES = { field: { below: 0 }, pad: { below: 0 }, deck: { below: 32 } }, groundY = () => 0;   // Schauplätze aus helikopter-leistung, gebraucht wird der Flugplatz
