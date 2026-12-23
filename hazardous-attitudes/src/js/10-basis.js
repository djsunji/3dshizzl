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
const COK = '#22c55e', CBAD = '#ff3b5c', COWN = '#d6246e', CPRE = '#2f7cf6';

/* ---------- Zustand ---------- */
// mode: att (Flug mit einer Haltung), jolt (Flug mit einem Schreck), ms (Schreckreflex in Zeitlupe), cool (Handlungen nach dem Schreck),
//       me (Selbsttest), who (Haltung raten)
// sc: Flug (05-rechnen.js), how: haz (mit der Haltung, erschrocken) oder anti (Gegenmittel, geübt); amp: Anspannung vor dem Knall; auto: Handlungen laufen von selbst
const DEF = { mode: 'att', sc: 'anti', how: 'haz', amp: 'calm', auto: true, rate: 1, play: true, from: ['go', 0], inst: true, clouds: true };
const S = Object.assign({ view: 'crew', labels: true, night: false, t: 0, evT: 0, quiz: null, ac: null, low: false, ceil: 1500 }, DEF);
const FRONT = ['crew', 'body'], inCab = v => v === 'crew' || v === 'behind' || v === 'pilot' || v === 'body', isFl = () => S.mode === 'att' || S.mode === 'jolt';
// Art des Flugs für Anzeigen und Kameras
const PHS = () => (!isFl() ? 'crz' : { anti: 'app', inv: 'app', macho: 'app', imp: 'to', v1: 'to', res: 'hold', crz: 'crz' }[S.sc]);
