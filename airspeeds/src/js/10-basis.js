// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 m. Die Nase des Flugzeugs steht bei x = 0 und zeigt nach +x. Eine Geschwindigkeit wird als Strecke gezeichnet,
// die in einer Sekunde zurückgelegt wird: 100 kt = 51.4 m. Flugzeug, Balken und Schallstrecke haben so denselben Massstab.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u, sstep = (a, b, v) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const fmt = n => Math.round(n).toLocaleString('en-US').replace('-', '−'), kts = v => Math.round(v) + ' kt', mach = M => 'M ' + M.toFixed(2).replace(/^0/, '');
const COARSE = matchMedia('(pointer: coarse)').matches;
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);
const altS = h => h < 300 ? 'Sea level' : h > 10050 ? 'FL' + String(Math.round(h / 100)).padStart(3, '0') : fmt(Math.round(h / 100) * 100) + ' ft';
const isaS = d => d ? `ISA ${d > 0 ? '+' : '−'}${Math.abs(d)}` : 'ISA', tcS = c => Math.round(c).toString().replace('-', '−') + ' °C';
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Zustand ---------- */
const DEF = {
  mode: 'sec',                                   // sec (eine Sekunde Flug), race (drei Höhen), probe (Pitotrohr), port (statischer Druck am Rumpf)
  ac: 'a321', ft: 35000, prof: 'hold', hold: 'mach', v: 0.78, dT: 0, wind: 0, pe: 0,    // prof: hold (Wert bleibt), plan (250 / CAS / Mach)
  pc: 290, pm: 0.78,                             // Steigflugplan
  dir: 0, from: 0, to: 39000,                    // Höhe läuft: +1 steigt, −1 sinkt
  show: 'ias cas eas tas gs', tube: 0, snd: 0, lim: 0, mass: 75,
  comp: 1, port: 5.6, aoa: 2, gear: 0,
  r1: 0, r2: 20000, r3: 39000, rs: 0,            // Höhen im Vergleich; rs: Schall mitzeigen
  play: true,
};
const S = { view: 'side', labels: true, quiz: null, u: 0, now: null, ...DEF };
const has = k => (' ' + S.show + ' ').includes(' ' + k + ' ');
const specAt = ft => S.ac === 'c172' && S.hold === 'ias' ? { hold: 'cas', v: c172Cas(S.v), pe: S.v - c172Cas(S.v) } : S.prof === 'plan' ? planAt(ft, { lo: 250, cas: S.pc, m: S.pm }) : { hold: S.hold, v: S.v };
const calcAt = ft => speeds({ ft, dT: S.dT, wind: S.wind, pe: S.pe, ...specAt(ft) });
