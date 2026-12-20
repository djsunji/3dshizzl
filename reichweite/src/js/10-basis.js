// Grundlagen: Hilfen, Massstab und Zustand. Die Rechnungen stehen in 05-rechnen.js.
// Im Bild: 1 Einheit = 1 NM waagrecht; Höhen dreifach gezeichnet (EX = 3), y nach oben. Die Flugzeuge fliegen nebeneinander
// entlang +x (jedes in seiner Bahn, z quer dazu), in der Warteschleife je um ein eigenes Funkfeuer.
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const fmt = n => Math.round(n).toLocaleString('en-US');
const ftS = n => fmt(Math.round(n / 100) * 100) + ' ft';
const flS = n => n < 10000 ? fmt(n) + ' ft' : 'FL' + String(Math.round(n / 100)).padStart(3, '0');
const ktS = ms => Math.round(ms / KT) + ' kt';
const nmS = nm => fmt(nm) + ' NM';
const mS = M => 'M' + M.toFixed(2).replace(/^0/, '');
const tS = h => { const m = Math.round(h * 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const tonS = t => t.toFixed(1) + ' t';
const kgS = kg => fmt(Math.round(kg / 10) * 10) + ' kg';
let dirty = true;
const V = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- Massstab ---------- */
const EX = 3;                                    // Höhen dreifach
const Y = ft => ft / 6076.12 * EX;               // ft → Bild (NM)
const FTof = y => y / EX * 6076.12;
// Steigflug (Start, Vx und Vy, Bergkette): echte Höhen ohne Überhöhung, damit Flugzeug, Piste und Berg zusammenpassen
const EXC = 1;
const Yc = ft => ft / 6076.12 * EXC;
const KM = 1 / 1852;                             // Meter → NM

/* ---------- Zustand ---------- */
// mode: range (gleicher Treibstoff, wie weit?), hold (Warteschleife, wie lange?), climb (Vx und Vy), glide (ohne Schub), ci (Cost Index)
const S = {
  mode: 'range', ac: 'a321', play: true, t: 0, view: 'all', labels: true, chart: 'drag', sel: 0,
  range: { cmp: 'speed', m: 78, fl: 35000, fuel: 10, wind: 0, dT: 0 },
  hold: { cmp: 'speed', m: 70, fl: 20000, fuel: 4, dT: 0 },
  climb: { cmp: 'vxvy', m: 75, h0: 0, dT: 0, n: 2, ob: 6300 },
  glide: { cmp: 'speed', m: 70, fl: 35000, wind: 0, dT: 0 },
  ci: { cmp: 'ci', m: 78, fl: 35000, wind: 0, ci: 30, dist: 1000, dT: 0 },
};
// Werte je Flugzeug: beim Wechsel A321neo ↔ Dash 8-400 neu gesetzt
const AC_DEF = {
  a321: { range: { m: 78, fl: 35000, fuel: 10 }, hold: { m: 70, fl: 20000, fuel: 4 }, climb: { m: 75, ob: 6300 }, glide: { m: 70, fl: 35000 } },
  dash: { range: { m: 26, fl: 25000, fuel: 2.5 }, hold: { m: 24, fl: 15000, fuel: 1.2 }, climb: { m: 26, ob: 3000 }, glide: { m: 24, fl: 25000 } },
};
const P = () => S[S.mode];
// Farben der Bahnen (bis vier Flugzeuge nebeneinander)
const LANE_C = ['#1d6fe0', '#d6246e', '#16a34a', '#d48806'];
const GAP = 9;                                   // Abstand der Bahnen quer (NM)
