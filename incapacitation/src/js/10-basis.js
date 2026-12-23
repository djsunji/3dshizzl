// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 km, x nach Osten, z nach Süden, y nach oben. Das Cockpit liegt in einer eigenen Szene in Metern.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US');
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const Y = ft => ft * FTK;                       // ft → Bild (km)
const COK = '#22c55e', CBAD = '#ff3b5c', COWN = '#d6246e', CREF = '#5aa9ff';

/* ---------- Zustand ---------- */
// mode: flight (Ausfall im Flug), handle (Handlungen im Cockpit), solo (ein Pilot allein), cube (1-%-Regel), catch (selber übernehmen)
// ph, kind, at, react, delay, actn: Flug (05-rechnen.js); sick: wer ausfällt ('cap' links, 'fo' rechts); auto: Handlungen laufen von selbst
const DEF = {
  mode: 'flight', ph: 'app', kind: 'freeze', at: 1150, react: 'sop', delay: 30, actn: 'auto', sick: 'cap', auto: true, occ: 'alone', seen: false,
  rp: 1, rl: 60, rf: 1, crew: 2, rate: 1, play: true, from: ['go', 0], inst: true, clouds: true, cmp: true, spk: false,
};
const S = Object.assign({ view: 'crew', labels: true, night: false, t: 0, evT: 0, quiz: null, ac: null, low: false, ceil: 1500 }, DEF);
const inCab = v => v === 'crew' || v === 'behind' || v === 'pilot' || v === 'door';
