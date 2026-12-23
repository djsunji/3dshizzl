// Grundlagen: Hilfen und Zustand. Vier Schauplätze: Studio (Körper, Last, Blöcke), Cockpit des A321neo, Gotthardpass, Alpenkarte.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, COARSE = matchMedia('(pointer: coarse)').matches;
const clamp = R.clamp, smooth = R.smooth, lerp = R.lerp;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('-', '−');
const pc = n => Math.round(n * 100) + ' %';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Zustand ---------- */
// Studio: acute (Minuten), gas (Wochen), load (Last), frame (Blöcke). Cockpit: tunnel, startle, quick, rule. Pass: pass, eyes, anchor. Karte: divert
const S = {
  mode: 'load', play: true, t: 0, view: 'all', labels: true,
  on: { storm: 1 }, act: false, cog: false, sym: false, exp: false, life: {},   // Last
  rest: false,                                                                 // Wochen
  ar: 0.4,                                                                     // Erregung
  how: 'act',                                                                  // Schreck: act, roc, brief
  press: false,                                                                // schnelle Entscheide
  gate: false, fly: false, div: null, fr: 'b',                                                                // eigene Grenze am Taleingang
  fd: -1, day: 45,                                                             // FOR-DEC-Schritt, Plan «halten bis»
};
const WORLD_OF = { acute: 'st', gas: 'st', load: 'st', frame: 'st', tunnel: 'ck', startle: 'ck', quick: 'ck', rule: 'ck', pass: 'ps', eyes: 'ps', anchor: 'ps', divert: 'mp' };
const place = () => WORLD_OF[S.mode], inStudio = () => place() === 'st';
