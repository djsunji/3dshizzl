// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern: +x Flugrichtung, y nach oben, +z rechts vom Flugzeug.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−'), f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const tonne = kg => (kg < 9950 ? f1(kg / 1000) : fmt(kg / 1000)) + ' t', tonne1 = kg => f1(kg / 1000) + ' t', mpa = p => f2(p) + ' MPa';
const V = (x, y, z) => new T.Vector3(x, y, z);
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const COARSE = matchMedia('(pointer: coarse)').matches;

/* ---------- Zustand ---------- */
const S = {
  mode: 'cut', play: false, view: 'gear', labels: true, t: 0,
  ac: 'b779', u: 1, single: false, press: true, th: 1.0, slab: 0.4,       // Flugzeug, Masse (0 bis 1 zwischen den Tabellenwerten), Einzelrad, Druck zeigen, Dicken
  type: 'F', sub: 'B', pcr: 740, ty: 'W', ev: 'T', part: '',                 // PCR-Code, hervorgehobener Teil
  set: 'fleet', sheet: false,                                                // Säulen: alle Flugzeuge oder acht Werte eines Flugzeugs
  over: 0, share: 0.05, wet: false,                                          // Lebensdauer
  rt: 'a',                                                                   // Rollweg
};
const mass = () => lerp(R.FLEET[S.ac].lo.m, R.FLEET[S.ac].hi.m, S.u);
const pcrNow = () => ({ pcr: S.pcr, type: S.type, sub: S.sub, ty: S.ty, ev: S.ev });
const thick = () => S.type === 'F' ? S.th : S.slab;
