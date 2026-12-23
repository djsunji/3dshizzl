// Grundlagen: Hilfen, Massstab und Zustand. Im Bild: 1 Einheit = 1 m, x Osten, z Süden, y = Höhe über Meer, Ursprung = Schwelle 14 von Bern-Belp.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = VM.cl, smooth = VM.sm, lerp = VM.mix, FT = VM.FT;
const fmt = n => Math.round(n).toLocaleString('en-US'), visT = VM.visT;
const COARSE = matchMedia('(pointer: coarse)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z), Yf = ft => ft * FT;
const groundM = (x, z) => hAt(x / 1000, z / 1000) * 1000, groundF = (x, z) => gFt(x / 1000, z / 1000);

/* ---------- Zustand ---------- */
// Reiter Minima: cls Luftraum, alt Höhe (ft), cl Lage der Wolke, dh Abstand seitlich (m), dv Abstand in der Höhe (ft), tr Verkehr, sp dessen Fahrt
// Reiter Control zone: gv Sicht (m), ceil Untergrenze über dem Platz (ft), cov Bedeckung, op, ifr Anflug zur gleichen Zeit
// Reiter Fly: wx Wetter, pm Pilot, cmd Höhenbefehle
const DEF = { cls: 'E', alt: 5500, cl: 'side', dh: 2000, dv: 1500, vis: 10000, kt: 110, ac: 'c172', red: false, night: false, band: false, tr: '', sp: 180, turn: false, gv: 10000, ceil: 3000, cov: 'OVC', low: 0, op: 'land', ifr: false, auth: false, slot: false, wx: 'low', pm: 'svfr', ask: true };
let tab = 'lessons';                                                     // offener Reiter
const S = Object.assign({ mode: 'min', view: 'side', play: true, labels: true, t: 0, cmd: [], tgt: 4400 }, DEF);
