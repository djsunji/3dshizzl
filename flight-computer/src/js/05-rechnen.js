// Rechenkern des Navigationsrechners: Skalen, Fenster, Winddreieck, Aufgaben mit Schritten und Übungsfragen. Ohne Browser prüfbar: ../pruefen.js
// Winkel in Grad, im Uhrzeigersinn ab oben. Aussen (fest) und innen (Scheibe) steht der Wert v bei A(v) = 360 · log10(v), nur die Ziffern zählen.
// Dreht die Scheibe um th, steht innen n unter aussen m, wenn A(m) = A(n) + th. Ein Dreh gilt damit für alle Paare mit gleichem Verhältnis.
const D2R = Math.PI / 180, T0 = 288.15, FTM = 0.3048;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { a = w360(a); return a > 180 ? a - 360 : a; };
const L10 = v => Math.log10(v), A = v => w360(360 * L10(v)), sind = a => Math.sin(a * D2R), cosd = a => Math.cos(a * D2R), atan2d = (y, x) => Math.atan2(y, x) / D2R;
const digits = a => Math.pow(10, w360(a) / 360 + 1);           // Winkel → Ziffern auf der Skala (10 … 100)
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sig = (v, n) => { if (!v) return 0; const p = Math.pow(10, Math.ceil(L10(Math.abs(v))) - (n || 3)); return +(Math.round(v / p) * p).toPrecision(12); };
const F = (v, n) => sig(v, n || 3).toLocaleString('en-US', { maximumFractionDigits: 3 });      // so genau liest man den Rechner ab
const r3 = a => String(Math.round(w360(a)) || 360).padStart(3, '0'), sgn = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v);
const hm = m => Math.floor(Math.round(m) / 60) + ' h ' + String(Math.round(m) % 60).padStart(2, '0') + ' min';

/* ---------- Atmosphäre (ISA) ---------- */
const Tisa = ft => T0 - 0.0065 * Math.min(ft * FTM, 11000), isaC = ft => Tisa(ft) - 273.15;
const delta = ft => { const h = ft * FTM; return h <= 11000 ? Math.pow(1 - 0.0065 * h / T0, 5.25588) : 0.223361 * Math.exp(-(h - 11000) / 6341.62); };
const sigIsa = ft => delta(ft) * T0 / Tisa(ft);
const snd = C => 38.9679 * Math.sqrt(C + 273.15);                                                  // Schallgeschwindigkeit in kt
const tas0 = (cas, pa, C) => cas * Math.sqrt((C + 273.15) / T0 / delta(pa));                      // ohne Kompressibilität: das zeigt das Fenster
function tasX(cas, pa, C) { const q = Math.pow(1 + 0.2 * (cas / 661.47) ** 2, 3.5) - 1, M = Math.sqrt(5 * (Math.pow(q / delta(pa) + 1, 2 / 7) - 1)); return M * snd(C); }
const COMP = 4.3;                                                                                   // Grad je Teilstrich im Fenster COMP. CORR.
const compDiv = t => Math.max(0, t / 100 - 3), tasC = (cas, pa, C) => { const t = tas0(cas, pa, C); return t * Math.pow(10, -compDiv(t) * COMP / 360); };
function densAlt(pa, C) { const s = delta(pa) * T0 / (C + 273.15); let a = -20000, b = 60000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (sigIsa(m) > s) a = m; else b = m; } return (a + b) / 2; }
const trueAlt = (h, C) => h * (C + 273.15) / Tisa(h);

/* ---------- Skalen in den Fenstern: fest = auf der Grundplatte, disc = auf der Scheibe ---------- */
const WIN = {
  as: { c: 0, r0: 4.1, r1: 4.6, a0: -14, a1: 32, fix: ft => -180 * L10(delta(ft)), disc: C => -180 * L10((C + 273.15) / T0) },
  alt: { c: 135, r0: 3.3, r1: 3.75, a0: 114, a1: 186, fix: ft => 135 - 360 * L10(Tisa(ft) / T0), disc: C => 135 - 360 * L10((C + 273.15) / T0) },
  mach: { c: 290, r0: 3.3, r1: 3.75, a0: 272, a1: 308, fix: C => w360(290 + 360 * L10(snd(C) / 100)), disc: () => 290 },
  da: { c: 75, r0: 2.55, r1: 2.95, a0: 58, a1: 92, fix: ft => 75 - 180 * L10(sigIsa(ft)), disc: () => 75 },
  comp: { c: 250, r0: 1.85, r1: 2.2, a0: 226, a1: 274, fix: n => n * COMP, disc: () => 250 },
};
const thTas = (pa, C) => 180 * L10((C + 273.15) / T0 / delta(pa)), thMach = C => 360 * L10(snd(C) / 100), thAlt = (h, C) => 360 * L10((C + 273.15) / Tisa(h));

/* ---------- Marken für Einheiten auf der festen Skala ---------- */
const LBK = 2.20462;
const MK = {
  km: { v: 122.232, n: 'km', g: 'len' }, nm: { v: 66, n: 'NM', g: 'len' }, sm: { v: 75.95, n: 'st m', g: 'len' }, ft: { v: 143.996, n: 'ft', g: 'h' }, m: { v: 43.89, n: 'm', g: 'h' },
  l: { v: 50, n: 'litres', g: 'vol' }, usg: { v: 13.2086, n: 'US gal', g: 'vol' }, ig: { v: 10.9985, n: 'imp gal', g: 'vol' }, kg: { v: 26, n: 'kg', g: 'mass' }, lb: { v: 57.32, n: 'lb', g: 'mass' },
};
const SGk = s => 50 * s, SGl = s => 50 * s * LBK;                                                     // Orte der Dichteskalen «sp. gr.» kg und lb
const conv = (x, a, b) => x * MK[b].v / MK[a].v;

/* ---------- Windseite ---------- */
// Skala des Schiebers: Seite L 0.1 cm je kt (40 … 300), Seite H 0.04 cm je kt (100 … 750); Quadratgitter unten auf Seite L
const SL = { L: { k: 0.1, a: 40, b: 300 }, H: { k: 0.04, a: 100, b: 750 } }, GRID0 = 3.2;
function forTrack(trk, tas, wd, ws) { const s = ws * sind(wd - trk) / tas; if (Math.abs(s) >= 1) return null; const w = Math.asin(s) / D2R, gs = tas * cosd(w) - ws * cosd(wd - trk); return gs > 0 ? { hdg: w360(trk + w), wca: w, gs } : null; }
// Ablesung bei Richtung th unter dem Index: Punkt auf dem Ring (Winkel ang, Abstand d in kt), Geschwindigkeit s unter der Mitte
function atDot(th, s, dot) { const a = dot.ang - th, x = dot.d * sind(a), y = s + dot.d * cosd(a); return { drift: atan2d(x, y), gs: Math.hypot(x, y), x, y: dot.d * cosd(a) }; }
function windOf(hdg, tas, trk, gs) { const x = gs * sind(trk) - tas * sind(hdg), y = gs * cosd(trk) - tas * cosd(hdg); return { ws: Math.hypot(x, y), wd: w360(atan2d(x, y) + 180), ang: w360(atan2d(x, y)) }; }
// Zwei Abtriftlinien (gleiche TAS, zwei Steuerkurse): Schnittpunkt auf dem Ring
function multi(h1, d1, h2, d2, tas) {
  const line = (h, d) => { const u = h + d; return { px: -tas * sind(h), py: -tas * cosd(h), ux: sind(u), uy: cosd(u) }; }, a = line(h1, d1), b = line(h2, d2), D = a.ux * b.uy - a.uy * b.ux;
  if (Math.abs(D) < 1e-6) return null; const t = ((b.px - a.px) * b.uy - (b.py - a.py) * b.ux) / D, x = a.px + a.ux * t, y = a.py + a.uy * t; return { ang: w360(atan2d(x, y)), d: Math.hypot(x, y), wd: w360(atan2d(x, y) + 180), ws: Math.hypot(x, y) };
}
const lr = d => Math.abs(d) < 0.5 ? 'zero' : Math.round(Math.abs(d)) + '° ' + (d > 0 ? 'right' : 'left');

/* ---------- Aufgaben ---------- */
// steps(v) → [{ t: Anweisung, th: Scheibe, m: Marken, f: Blickpunkt }]. Marke: { a: Winkel (fest), o / i: Schild aussen / innen, c: 'set' | 'read', w: Fenster }
const O = 'set', R_ = 'read';
const inp = (k, n, a, b, s, d, u) => ({ k, n, a, b, s, d, u });
const rim = (a, o, i, c) => ({ a: w360(a), o, i, c });
const pair = (o, uo, i, ui) => ({ o: F(o) + ' ' + uo, i: F(i) + ' ' + ui });
const TASKS = [
  { id: 'mult', g: 'num', n: 'Multiply', ins: [inp('a', 'First number', 1.1, 9.9, 0.1, 2, ''), inp('b', 'Second number', 1.1, 9.9, 0.1, 3, '')], strip: 1,
    val: v => v.a * v.b, unit: '', name: 'Product', q: v => `${v.a} × ${v.b}`,
    steps: v => { const th = A(v.a); return [{ t: `Turn the inner 10 under ${v.a}`, th, m: [rim(th, String(v.a), '10', O)] }, { t: `Go to ${v.b} on the inner ring. Read above it: ${F(v.a * v.b)}`, th, m: [rim(th, String(v.a), '10', O), rim(A(v.a * v.b), F(v.a * v.b), String(v.b), R_)] }]; } },
  { id: 'time', g: 'std', n: 'Time', ins: [inp('d', 'Distance', 10, 124, 1, 124, 'NM'), inp('gs', 'Groundspeed', 60, 240, 1, 110, 'kt')], strip: 1, fly: v => ({ d: v.d, t: v.d / v.gs * 60, uo: 'NM' }),
    val: v => v.d / v.gs * 60, unit: 'min', name: 'Time', q: v => `${v.d} NM at a groundspeed of ${v.gs} kt. How many minutes?`,
    steps: v => { const th = A(v.gs) - A(60), t = v.d / v.gs * 60, s = rim(A(v.gs), v.gs + ' kt', '60 min', O); return [{ t: `Turn the 60 under ${v.gs} kt`, th, m: [s] }, { t: `Find ${v.d} NM outside. Read inside: ${F(t)} min`, th, m: [s, rim(A(v.d), v.d + ' NM', F(t) + ' min', R_)] }]; } },
  { id: 'gs', g: 'std', n: 'Groundspeed', ins: [inp('d', 'Distance', 10, 124, 1, 46, 'NM'), inp('t', 'Time', 5, 120, 1, 23, 'min')], strip: 1, fly: v => ({ d: v.d, t: v.t, uo: 'NM' }),
    val: v => v.d / v.t * 60, unit: 'kt', name: 'Groundspeed', q: v => `You fly ${v.d} NM in ${v.t} min. What is the groundspeed?`,
    steps: v => { const th = A(v.d) - A(v.t), g = v.d / v.t * 60, s = rim(A(v.d), v.d + ' NM', v.t + ' min', O); return [{ t: `Turn ${v.t} min under ${v.d} NM`, th, m: [s] }, { t: `Go to the 60. Read above it: ${F(g)} kt`, th, m: [s, rim(A(g), F(g) + ' kt', '60 min', R_)] }]; } },
  { id: 'dist', g: 'std', n: 'Distance', ins: [inp('gs', 'Groundspeed', 60, 240, 1, 105, 'kt'), inp('t', 'Time', 5, 70, 1, 38, 'min')], strip: 1, fly: v => ({ d: v.gs * v.t / 60, t: v.t, uo: 'NM' }),
    val: v => v.gs * v.t / 60, unit: 'NM', name: 'Distance', q: v => `How far do you fly in ${v.t} min at a groundspeed of ${v.gs} kt?`,
    steps: v => { const th = A(v.gs) - A(60), d = v.gs * v.t / 60, s = rim(A(v.gs), v.gs + ' kt', '60 min', O); return [{ t: `Turn the 60 under ${v.gs} kt`, th, m: [s] }, { t: `Find ${v.t} min inside. Read outside: ${F(d)} NM`, th, m: [s, rim(A(d), F(d) + ' NM', v.t + ' min', R_)] }]; } },
  { id: 'fuel', g: 'std', n: 'Fuel used', ins: [inp('ff', 'Fuel flow', 15, 60, 1, 33, 'l/h'), inp('t', 'Time', 5, 68, 1, 68, 'min')], strip: 1, fly: v => ({ d: 110 * v.t / 60, t: v.t, fuel: v.ff * v.t / 60, uo: 'l' }),
    val: v => v.ff * v.t / 60, unit: 'l', name: 'Fuel used', q: v => `Fuel flow ${v.ff} l/h. How much fuel do you use in ${v.t} min?`,
    steps: v => { const th = A(v.ff) - A(60), f = v.ff * v.t / 60, s = rim(A(v.ff), v.ff + ' l/h', '60 min', O); return [{ t: `Turn the 60 under ${v.ff} l/h`, th, m: [s] }, { t: `Find ${v.t} min inside. Read outside: ${F(f)} l`, th, m: [s, rim(A(f), F(f) + ' l', v.t + ' min', R_)] }]; } },
  { id: 'flow', g: 'std', n: 'Fuel flow', ins: [inp('f', 'Fuel used', 5, 60, 1, 24, 'l'), inp('t', 'Time', 5, 68, 1, 42, 'min')], strip: 1, fly: v => ({ d: 110 * v.t / 60, t: v.t, fuel: v.f, uo: 'l' }),
    val: v => v.f / v.t * 60, unit: 'l/h', name: 'Fuel flow', q: v => `You used ${v.f} l in ${v.t} min. What is the fuel flow?`,
    steps: v => { const th = A(v.f) - A(v.t), f = v.f / v.t * 60, s = rim(A(v.f), v.f + ' l', v.t + ' min', O); return [{ t: `Turn ${v.t} min under ${v.f} l`, th, m: [s] }, { t: `Go to the 60. Read above it: ${F(f)} l/h`, th, m: [s, rim(A(f), F(f) + ' l/h', '60 min', R_)] }]; } },
  { id: 'conv', g: 'unit', n: 'Units', ins: [inp('x', 'Amount', 10, 5000, 10, 230, ''), { k: 'a', n: 'From', opt: Object.keys(MK), d: 'km' }, { k: 'b', n: 'To', opt: Object.keys(MK), d: 'nm' }], strip: 1,
    val: v => conv(v.x, v.a, v.b), unit: v => MK[v.b].n, name: 'Result', q: v => `${F(v.x, 4)} ${MK[v.a].n} in ${MK[v.b].n}?`,
    steps: v => { const a = MK[v.a], b = MK[v.b], th = A(a.v) - A(v.x), y = conv(v.x, v.a, v.b), s = rim(A(a.v), a.n + ' mark', F(v.x, 4), O); return [{ t: `Turn ${F(v.x, 4)} under the ${a.n} mark`, th, m: [s] }, { t: `Go to the ${b.n} mark. Read inside: ${F(y)}`, th, m: [s, rim(A(b.v), b.n + ' mark', F(y), R_)] }]; } },
  { id: 'mass', g: 'unit', n: 'Volume to mass', ins: [inp('x', 'Volume', 20, 5000, 10, 180, ''), { k: 'a', n: 'Unit', opt: ['l', 'usg', 'ig'], d: 'l' }, inp('sg', 'Specific gravity', 0.65, 0.85, 0.01, 0.72, ''), { k: 'b', n: 'Mass in', opt: ['kg', 'lb'], d: 'kg' }],
    val: v => conv(v.x, v.a, 'l') * v.sg * (v.b === 'lb' ? LBK : 1), unit: v => v.b, name: 'Mass', q: v => `${F(v.x, 4)} ${MK[v.a].n} of fuel, specific gravity ${v.sg}. Mass in ${v.b}?`,
    steps: v => { const a = MK[v.a], th = A(a.v) - A(v.x), y = conv(v.x, v.a, 'l') * v.sg * (v.b === 'lb' ? LBK : 1), p = v.b === 'kg' ? SGk(v.sg) : SGl(v.sg), s = rim(A(a.v), a.n + ' mark', F(v.x, 4), O); return [{ t: `Turn ${F(v.x, 4)} under the ${a.n} mark`, th, m: [s] }, { t: `Go to ${v.sg.toFixed(2)} on the ${v.b} density scale. Read inside: ${F(y)} ${v.b}`, th, m: [s, rim(A(p), `sp. gr. ${v.sg.toFixed(2)}`, F(y) + ' ' + v.b, R_)] }]; } },
  { id: 'tas', g: 'air', n: 'TAS from CAS', ins: [inp('cas', 'CAS', 80, 340, 5, 170, 'kt'), inp('pa', 'Pressure altitude', 0, 41000, 500, 18000, 'ft'), inp('c', 'Temperature (COAT)', -65, 40, 1, -30, '°C')],
    val: v => tasC(v.cas, v.pa, v.c), unit: 'kt', name: 'TAS', q: v => `CAS ${v.cas} kt, pressure altitude ${F(v.pa, 5)} ft, COAT ${sgn(v.c)} °C. TAS?`,
    steps: v => { const th = thTas(v.pa, v.c), t = tas0(v.cas, v.pa, v.c), n = compDiv(t), w = { a: w360(WIN.as.fix(v.pa)), w: 'as', o: `COAT ${sgn(v.c)} °C`, i: F(v.pa / 1000, 4) + ' thousand ft', c: O };
      const L = [{ t: `Airspeed window: put ${F(v.pa / 1000, 4)} thousand ft under ${sgn(v.c)} °C`, th, m: [w] }, { t: `Find CAS ${v.cas} inside. Read outside: ${F(t)} kt`, th, m: [w, rim(A(t), F(t) + ' kt', 'CAS ' + v.cas, R_)] }];
      if (n > 0.05) { const t2 = tasC(v.cas, v.pa, v.c), h2 = th - n * COMP; L.push({ t: `Above 300 kt: ${F(t)} ÷ 100 − 3 = ${n.toFixed(1)}. Turn left by ${n.toFixed(1)} divisions`, th: h2, m: [{ a: w360(250 + h2), w: 'comp', o: n.toFixed(1) + ' divisions left', c: O }], from: th }); L.push({ t: `Read again above CAS ${v.cas}: TAS ${F(t2)} kt`, th: h2, m: [rim(A(t2), F(t2) + ' kt', 'CAS ' + v.cas, R_)] }); } return L; } },
  { id: 'mach', g: 'air', n: 'TAS from Mach', ins: [inp('M', 'Mach number', 0.4, 0.95, 0.01, 0.78, ''), inp('c', 'Temperature (COAT)', -70, 30, 1, -50, '°C')],
    val: v => v.M * snd(v.c), unit: 'kt', name: 'TAS', q: v => `Mach ${v.M.toFixed(2)} at a COAT of ${sgn(v.c)} °C. TAS?`,
    steps: v => { const th = thMach(v.c), t = v.M * snd(v.c), w = { a: WIN.mach.fix(v.c), w: 'mach', o: 'Mach index', i: `COAT ${sgn(v.c)} °C`, c: O }; return [{ t: `Mach window: turn the index to ${sgn(v.c)} °C`, th, m: [w] }, { t: `Find Mach ${v.M.toFixed(2)} inside. Read outside: ${F(t)} kt`, th, m: [w, rim(A(t), F(t) + ' kt', 'M ' + v.M.toFixed(2), R_)] }, { t: `Above Mach 1 (the 10) stands the speed of sound: ${F(snd(v.c))} kt`, th, m: [rim(A(snd(v.c)), F(snd(v.c)) + ' kt', 'M 1.00', R_)] }]; } },
  { id: 'da', g: 'air', n: 'Density altitude', ins: [inp('pa', 'Pressure altitude', 0, 14000, 250, 5000, 'ft'), inp('c', 'Temperature', -30, 45, 1, 30, '°C')],
    val: v => densAlt(v.pa, v.c), unit: 'ft', name: 'Density altitude', q: v => `Pressure altitude ${F(v.pa, 5)} ft, temperature ${sgn(v.c)} °C. Density altitude?`,
    steps: v => { const th = thTas(v.pa, v.c), d = densAlt(v.pa, v.c), w = { a: w360(WIN.as.fix(v.pa)), w: 'as', o: `${sgn(v.c)} °C`, i: F(v.pa / 1000, 4) + ' thousand ft', c: O }; return [{ t: `Airspeed window: put ${F(v.pa / 1000, 4)} thousand ft under ${sgn(v.c)} °C`, th, m: [w] }, { t: `Density altitude window: read ${F(d / 1000, 2)} thousand ft`, th, m: [w, { a: w360(75 + th), w: 'da', o: 'Density altitude', i: F(d / 1000, 2) + ' thousand ft', c: R_ }] }]; } },
  { id: 'true', g: 'air', n: 'True altitude', ins: [inp('h', 'Indicated altitude', 2000, 35000, 500, 20000, 'ft'), inp('c', 'Temperature (COAT)', -60, 30, 1, -35, '°C')],
    val: v => trueAlt(v.h, v.c), unit: 'ft', name: 'True altitude', q: v => `Indicated altitude ${F(v.h, 5)} ft (pressure altitude the same), COAT ${sgn(v.c)} °C. True altitude?`,
    steps: v => { const th = thAlt(v.h, v.c), y = trueAlt(v.h, v.c), w = { a: w360(WIN.alt.fix(v.h)), w: 'alt', o: `COAT ${sgn(v.c)} °C`, i: F(v.h / 1000, 4) + ' thousand ft', c: O }; return [{ t: `Altitude window: put ${F(v.h / 1000, 4)} thousand ft over ${sgn(v.c)} °C`, th, m: [w] }, { t: `Find ${F(v.h, 5)} inside. Read outside: ${F(y)} ft`, th, m: [w, rim(A(y), F(y) + ' ft', F(v.h, 5) + ' ft', R_)] }]; } },
  { id: 'hdg', g: 'wind', wind: 1, n: 'Heading and GS', ins: [inp('trk', 'Track', 0, 359, 1, 36, '°'), inp('tas', 'TAS', 90, 480, 5, 170, 'kt'), inp('wd', 'Wind from', 0, 359, 1, 83, '°'), inp('ws', 'Wind speed', 5, 100, 1, 35, 'kt')],
    val: v => { const f = forTrack(v.trk, v.tas, v.wd, v.ws); return f ? f.hdg : NaN; }, unit: '°', name: 'Heading', val2: v => forTrack(v.trk, v.tas, v.wd, v.ws).gs, q: v => `Track ${r3(v.trk)}, TAS ${v.tas} kt, wind ${r3(v.wd)}/${v.ws}. Heading and groundspeed?`,
    steps: v => { const f = forTrack(v.trk, v.tas, v.wd, v.ws), sd = v.tas > 250 ? 'H' : 'L', dot = { ang: w360(v.wd + 180), d: v.ws }, a = atDot(v.trk, v.tas, dot), h1 = v.trk - a.drift, b = atDot(h1, v.tas, dot);
      const L = [{ t: `Turn the wind ${r3(v.wd)} to the index. Mark ${v.ws} kt below the centre`, th: v.wd, s: v.tas, sd, dot, sh: { w: 1 } }, { t: `Turn the track ${r3(v.trk)} to the index. The cross shows drift ${lr(a.drift)}`, th: v.trk, s: v.tas, sd, dot, sh: { d: 1 } }, { t: `Turn into the wind by that drift: heading ${r3(h1)}. Drift is now ${lr(b.drift)}`, th: h1, s: v.tas, sd, dot, sh: { d: 1 } }];
      L.push({ t: `Balanced: heading ${r3(f.hdg)} and drift ${lr(-f.wca)} give track ${r3(v.trk)}. GS ${Math.round(f.gs)} kt`, th: f.hdg, s: v.tas, sd, dot, sh: { d: 1, g: 1 } }); return L; } },
  { id: 'wind', g: 'wind', wind: 1, n: 'Find the wind', ins: [inp('hdg', 'Heading', 0, 359, 1, 227, '°'), inp('tas', 'TAS', 90, 480, 5, 420, 'kt'), inp('dr', 'Drift (+ right)', -20, 20, 1, 7, '°'), inp('gs', 'Groundspeed', 80, 550, 5, 385, 'kt')],
    val: v => windOf(v.hdg, v.tas, v.hdg + v.dr, v.gs).wd, unit: '°', name: 'Wind from', val2: v => windOf(v.hdg, v.tas, v.hdg + v.dr, v.gs).ws, q: v => `Heading ${r3(v.hdg)}, TAS ${v.tas} kt, track ${r3(v.hdg + v.dr)}, GS ${v.gs} kt. Wind?`,
    steps: v => { const w = windOf(v.hdg, v.tas, v.hdg + v.dr, v.gs), sd = v.tas > 250 ? 'H' : 'L', dot = { ang: w.ang, d: w.ws }; return [{ t: `Heading ${r3(v.hdg)} to the index, TAS ${v.tas} under the centre`, th: v.hdg, s: v.tas, sd, sh: {} }, { t: `Mark the cross at drift ${lr(v.dr)} and GS ${v.gs}`, th: v.hdg, s: v.tas, sd, dot, sh: { d: 1, g: 1 } }, { t: `Turn until the cross is straight below the centre. Wind ${r3(w.wd)}/${Math.round(w.ws)}`, th: w.wd, s: v.tas, sd, dot, sh: { w: 1 } }]; } },
  { id: 'xw', g: 'wind', wind: 1, n: 'Crosswind', ins: [inp('rw', 'Runway direction', 0, 359, 1, 190, '°'), inp('wd', 'Wind from', 0, 359, 1, 150, '°'), inp('ws', 'Wind speed', 5, 45, 1, 25, 'kt')],
    val: v => Math.abs(v.ws * sind(v.wd - v.rw)), unit: 'kt', name: 'Crosswind', val2: v => v.ws * cosd(v.wd - v.rw), q: v => `Runway ${r3(v.rw)}°, wind ${r3(v.wd)}/${v.ws}. Crosswind?`,
    steps: v => { const dot = { ang: w360(v.wd + 180), d: v.ws }, x = v.ws * sind(v.wd - v.rw), h = v.ws * cosd(v.wd - v.rw), hd = Math.round(Math.abs(h)) + (h >= 0 ? ' kt headwind' : ' kt tailwind'); return [{ t: `Squared grid, 0 under the centre. Wind ${r3(v.wd)} to the index, mark ${v.ws} kt down`, th: v.wd, s: 0, sd: 'G', dot, sh: { w: 1 } },
      { t: `Runway ${r3(v.rw)} to the index: ${hd}, ${Math.round(Math.abs(x))} kt from the ${x < 0 ? 'left' : 'right'}`, th: v.rw, s: 0, sd: 'G', dot, sh: { x: 1 } }]; } },
  { id: 'multi', g: 'wind', wind: 1, n: 'Two drifts', ins: [inp('h1', 'First heading', 0, 359, 1, 195, '°'), inp('d1', 'Drift (+ right)', -15, 15, 1, 6, '°'), inp('h2', 'Second heading', 0, 359, 1, 278, '°'), inp('d2', 'Drift (+ right)', -15, 15, 1, -4, '°'), inp('tas', 'TAS', 90, 250, 5, 220, 'kt')],
    val: v => { const m = multi(v.h1, v.d1, v.h2, v.d2, v.tas); return m && m.d < 90 ? m.wd : NaN; }, unit: '°', name: 'Wind from', val2: v => multi(v.h1, v.d1, v.h2, v.d2, v.tas).ws, q: v => `TAS ${v.tas} kt. Heading ${r3(v.h1)}: drift ${lr(v.d1)}. Heading ${r3(v.h2)}: drift ${lr(v.d2)}. Wind?`,
    steps: v => { const m = multi(v.h1, v.d1, v.h2, v.d2, v.tas), a = [v.h1, v.d1], b = [v.h2, v.d2], q = { sd: 'L', s: v.tas }; return [{ t: `Heading ${r3(v.h1)} to the index. Draw the drift line ${lr(v.d1)}`, th: v.h1, ...q, ln: [a], sh: {} }, { t: `Heading ${r3(v.h2)} to the index. Draw the drift line ${lr(v.d2)}`, th: v.h2, ...q, ln: [a, b], sh: {} }, { t: `Turn until the crossing is below the centre. Wind ${r3(m.wd)}/${Math.round(m.ws)}`, th: m.wd, ...q, ln: [a, b], dot: { ang: m.ang, d: m.d }, sh: { w: 1 } }]; } },
];
const TASK = Object.fromEntries(TASKS.map(t => [t.id, t])), TG = [['std', 'Time and fuel'], ['unit', 'Units'], ['air', 'Air data'], ['wind', 'Wind']];
const defs = id => Object.fromEntries(TASK[id].ins.map(i => [i.k, i.d]));
const unitOf = (t, v) => typeof t.unit === 'function' ? t.unit(v) : t.unit;
const okTask = (id, v) => { const t = TASK[id]; try { const x = t.val(v); if (!isFinite(x)) return false; if (id === 'conv') return MK[v.a].g === MK[v.b].g && v.a !== v.b; if (id === 'wind') { const w = windOf(v.hdg, v.tas, v.hdg + v.dr, v.gs); return w.ws < (v.tas > 250 ? 118 : 46) && w.ws > 1; } if (id === 'hdg') return v.ws <= (v.tas > 250 ? 118 : 46); if (id === 'multi') { const m = multi(v.h1, v.d1, v.h2, v.d2, v.tas); return m.ws < 46 && m.ws > 1; } return true; } catch (e) { return false; } };
// Antwort als Text
function ans(id, v, x, y) {
  const t = TASK[id]; if (x === undefined) { x = t.val(v); y = t.val2 ? t.val2(v) : 0; }
  if (id === 'hdg') return `${r3(x)}° and ${Math.round(y)} kt`; if (id === 'wind' || id === 'multi') return `${r3(x)}/${Math.round(y)} kt`; if (id === 'xw') return Math.round(x) + ' kt'; if (id === 'da') return F(Math.round(x / 100) * 100, 4) + ' ft';
  return F(x) + (unitOf(t, v) ? ' ' + unitOf(t, v) : '');
}

/* ---------- Übungsfragen ---------- */
function makeQuestion(rnd, grp) {
  const pool = TASKS.filter(t => t.g !== 'num' && (!grp || t.g === grp)), t = pool[Math.floor(rnd() * pool.length)], id = t.id, ri = (a, b, s) => Math.round((a + rnd() * (b - a)) / s) * s; let v, g = 0;
  do {
    v = {}; for (const i of t.ins) v[i.k] = i.opt ? i.opt[Math.floor(rnd() * i.opt.length)] : +ri(i.a, i.b, i.s).toFixed(2);
    if (id === 'tas') { v.pa = ri(2000, 38000, 1000); v.c = Math.round(isaC(v.pa) + ri(-12, 12, 1)); v.cas = v.pa < 14000 ? ri(90, 180, 5) : ri(180, 300, 5); }
    if (id === 'true') { v.h = ri(5000, 30000, 1000); v.c = Math.round(isaC(v.h) + (rnd() < 0.5 ? -1 : 1) * ri(8, 25, 1)); } if (id === 'da') v.c = Math.round(isaC(v.pa) + ri(10, 28, 1)); if (id === 'mach') v.c = ri(-65, -35, 1);
    if (id === 'hdg') { v.tas = rnd() < 0.5 ? ri(95, 180, 5) : ri(380, 480, 5); v.ws = v.tas > 250 ? ri(30, 90, 5) : ri(10, 40, 5); v.trk = ri(1, 359, 1); v.wd = ri(10, 360, 10); }
    if (id === 'wind') { v.tas = rnd() < 0.5 ? ri(95, 180, 5) : ri(380, 480, 5); v.gs = v.tas + ri(-30, 30, 5); v.dr = (rnd() < 0.5 ? -1 : 1) * ri(3, 9, 1); } if (id === 'xw') { v.rw = ri(10, 360, 10); v.wd = w360(v.rw + (rnd() < 0.5 ? -1 : 1) * ri(20, 70, 10)) || 360; v.ws = ri(15, 45, 1); }
    if (id === 'multi') { v.h1 = ri(10, 350, 10); v.h2 = w360(v.h1 + (rnd() < 0.5 ? -1 : 1) * ri(70, 100, 10)); const wd = ri(0, 350, 10), ws = ri(20, 40, 5); v.tas = ri(120, 200, 10); const dr = h => Math.round(atDot(h, v.tas, { ang: wd + 180, d: ws }).drift); v.d1 = dr(v.h1); v.d2 = dr(v.h2); }
    if (id === 'time' || id === 'gs' || id === 'dist') { if (v.gs) v.gs = ri(80, 160, 1); if (id === 'gs') { v.t = ri(12, 60, 1); v.d = Math.round(ri(85, 155, 1) * v.t / 60); } }
    if (id === 'conv') v.x = sig(v.x, 2);
  } while (++g < 400 && (!okTask(id, v) || (id === 'xw' && t.val(v) < 5) || (id === 'multi' && (!v.d1 || !v.d2)) || (t.ins[0].k === 'd' && (v.d < 10 || v.d > 124))));
  const x = t.val(v), y = t.val2 ? t.val2(v) : 0, W = [];
  if (id === 'time') W.push([v.gs / v.d * 60], [x * 10], [x / 60 * 100]); else if (id === 'gs') W.push([v.t / v.d * 60], [x / 10], [v.d * v.t / 60]); else if (id === 'dist' || id === 'fuel') W.push([x * 10], [(v.gs || v.ff) / v.t * 60], [x / 10]); else if (id === 'flow') W.push([v.t / v.f * 60], [x / 10], [v.f * v.t / 60]);
  else if (id === 'conv') W.push([v.x * v.x / x], [x * 10], [x / 10]); else if (id === 'mass') W.push([x / v.sg / v.sg], [x * 10], [v.b === 'kg' ? x * LBK : x / LBK]);
  else if (id === 'tas') W.push([v.cas * v.cas / x], [x > 300 ? tas0(v.cas, v.pa, v.c) : x * 1.12], [x * 0.88]); else if (id === 'mach') W.push([v.M * 661.5], [snd(v.c)], [x * 0.9]);
  else if (id === 'da') W.push([v.pa], [2 * v.pa - x], [x + (x - v.pa)]); else if (id === 'true') W.push([2 * v.h - x], [v.h], [v.h + (x - v.h) * 2]);
  else if (id === 'hdg') W.push([2 * v.trk - x, y], [x, 2 * v.tas - y], [2 * v.trk - x, 2 * v.tas - y]); else if (id === 'wind' || id === 'multi') W.push([x + 180, y], [x + 40, y], [x, y * 1.7]); else if (id === 'xw') W.push([Math.abs(y)], [v.ws], [x * 0.5]);
  const right = ans(id, v), as = [right]; for (const w of W) { const s = ans(id, v, w[0], w[1]); if (!as.includes(s)) as.push(s); }
  for (let k = 1; as.length < 4; k++) { const s = t.val2 && id !== 'xw' ? ans(id, v, x + k * 25, y * (1 + 0.15 * k)) : ans(id, v, x * (1 + 0.14 * k), y); if (!as.includes(s)) as.push(s); }
  const ord = as.map((a, i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(o => o[1]);
  return { id, v, q: t.q(v), a: ord.map(i => as[i]), c: ord.indexOf(0), why: t.steps(v).map((s, i) => `${i + 1}. ${s.t}`).join('.<br>') + '.' };
}
