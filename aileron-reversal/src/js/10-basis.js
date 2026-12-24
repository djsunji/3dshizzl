// Grundlagen: Hilfen und Zustand. Die Rechnungen stehen in 05-rechnen.js. Masse im Bild in Metern, y nach oben, x zur Nase, z nach rechts.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const f1 = n => { const v = Math.round(n * 10) / 10; return (v === 0 ? 0 : v).toFixed(1).replace('-', '−'); };
const f2 = n => (Math.round(n * 100) / 100).toFixed(2).replace('-', '−');
const f0 = n => String(Math.round(n) || 0).replace('-', '−');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const LOW = matchMedia('(pointer: coarse)').matches;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PCT = '\u00a0%';

/* ---------- Zustand ---------- */
// place: 'tun' Prüfflügel im Windkanal, 'sky' ein echtes Flugzeug
const DEF = () => ({
  kt: 110, ail: 15, al: 0, k: 1, E: 0.25, sw: 0, ea: 0.38, pos: 'out', stall: false,              // Prüfflügel: Fahrt, Querruder, Anstellwinkel, Drehsteifigkeit, Rudertiefe, Pfeilung, Drehachse
  skin: true, air: true, tint: true, arrows: true,
  ac: 'spit', mode: 'roll', akt: 300, ak: 1, a: 0, demo: true, lock: 'auto', out: true, inn: true, sp: true, lef: 0, n: 1, ft: 0, rigid: true,   // Flugzeug: akt angezeigte Fahrt, ak Drehsteifigkeit
  task: '',
});
const S = Object.assign({ place: 'tun', view: 'all', labels: true }, DEF());
const CC = { ail: '#f2a516', lift: '#1d9bf0', bad: '#e0364b', net: '#16a34a', ax: '#8f55e8', inn: '#f7d23e', sp: '#8f55e8', lef: '#16c79a', rig: '#dfe8f2' };

/* ---------- Umriss der Spitfire (Ellipse) für fluegelformen/30-typen.js, Schnitte an den Enden der Querruder ---------- */
const PL = (() => { const o = []; for (let i = 0; i <= 20; i++) { const t = Math.sin(i / 20 * Math.PI / 2) * 0.999, k = Math.sqrt(1 - t * t); o.push([t * 5.62, 2.67 - 0.91 * k, 2.53 * k, -0.72 + 0.53 * clamp((t * 5.62 - 0.55) / 5.07, 0, 1)]); } return { AC: { spit: { w: o } } }; })();
function ailCuts(S0) {
  const out = S0.slice(); for (const z of [2.844, 2.856, 4.944, 4.956]) { const i = out.findIndex(q => Math.abs(q.p[2]) > z), a = out[i - 1], b = out[i], u = (z - Math.abs(a.p[2])) / (Math.abs(b.p[2]) - Math.abs(a.p[2])); out.splice(i, 0, { p: a.p.map((v, k) => lerp(v, b.p[k], u)), c: lerp(a.c, b.c, u), t: lerp(a.t, b.t, u) }); }
  return out;
}
const spitPilot = () => makeGlasmensch(T, { linear: true, low: LOW }).sitz({ tint: '#8fb4e6', k: 0.84, at: [-4.12, -0.16, 0], lean: -0.12, hands: [V(-3.72, 0.06, -0.04), V(-3.75, 0.02, 0.04)], feet: [V(-3.28, -0.44, -0.12), V(-3.28, -0.44, 0.12)] });
