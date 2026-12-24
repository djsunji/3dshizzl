// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Zwei Bilder: Reiter Surf und Fly (1 Einheit = 1 m, Abstand der Flugzeuge verkürzt gezeichnet) und Pair (Karte des Nordatlantiks).
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = FF.cl, smooth = FF.sm, lerp = FF.mix;
const fmt = n => Math.round(n).toLocaleString('en-US'), f1 = n => (Math.round(n * 10) / 10).toFixed(1), t10 = n => fmt(Math.round(n / 10) * 10), mt = n => fmt(n) + ' m';
const COARSE = matchMedia('(pointer: coarse)').matches, V = (x, y, z) => new T.Vector3(x, y, z), phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
const DEF = {
  who: 'a350', y: 70, z: 0, d: 1.2, m: 215, wind: 0, map: 'air', real: false, hum: false, card: 'curve',   // Reiter Surf; z: Höhe über der Wirbelmitte
  pair: 'zrh', save: 5, late: 0,                                                                        // Reiter Pair
  day: 'calm', auto: false, peek: false,                                                                // Reiter Fly
};
const S = Object.assign({ mode: 'surf', view: 'back', play: false, labels: true, tt: { pair: 0, fly: 0 } }, JSON.parse(JSON.stringify(DEF)));
const inAir = () => S.mode !== 'pair', geese = () => S.mode === 'surf' && S.who === 'goose', kind = () => S.mode === 'fly' || S.who === 'goose' ? 'a350' : S.who;
const YLIM = 150, ZLIM = 45;

/* ---------- Der Hintermann bewegt sich weich an seinen neuen Platz ---------- */
const CUR = { y: 70, z: 0, d: 1.2, wind: 0, m: 215 }; let K = null, RES = null, cKey = '', FLY = null;
function ease(dt) {
  const go1 = (k, to, v) => { const e = to - CUR[k], st = dt ? clamp(e * (1 - Math.exp(-dt * 2.4)), -v * dt, v * dt) : e; CUR[k] = Math.abs(e) < 0.002 * v ? to : CUR[k] + st; };
  go1('y', S.y, 34); go1('z', S.z, 20); go1('d', S.d, 2.5); go1('wind', S.wind, 25); go1('m', S.m, 60);
}
function calc() {   // K: Wirbel am Ort des Hintermanns, RES: was der Hintermann davon hat
  if (S.mode === 'fly' && FLY) { K = FF.kOf(FLY); RES = FF.follow(K, FLY.y, FLY.z); cKey = 'fly' + FLY.t; return RES; }
  const k = [CUR.y.toFixed(2), CUR.z.toFixed(2), CUR.d.toFixed(3), CUR.wind.toFixed(2), CUR.m.toFixed(1), kind()].join(); if (k === cKey) return RES; cKey = k;
  K = FF.wake({ d: CUR.d, wind: CUR.wind, m: CUR.m, f: kind() }); return RES = FF.follow(K, CUR.y, CUR.z - K.sink, kind());
}
const folY = () => S.mode === 'fly' ? FLY.y : CUR.y, folZ = () => S.mode === 'fly' ? FLY.z : CUR.z - K.sink;
