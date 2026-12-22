// Rechenkern des Modells «Aerodrome Design» (auch mit node prüfbar, siehe ../pruefen.js): Referenzcode, Streifen, RESA, Freifläche
// und Stoppfläche, Hindernisbegrenzungsflächen nach ICAO Annex 14 Band I (Tabellen 4-1 und 4-2) und EASA CS-ADR-DSN (Tabellen J-1
// und J-2), Beurteilung eines Hindernisses, Fahrten und Flüge als Zeitreihe, Übungsfragen.
// Masse in Metern: x nach Osten, z nach Süden, Ursprung in der Pistenmitte, Höhen über der Schwelle. Im Bild ist 1 Einheit = 1 km.
const FTK = 0.0003048, KT = 0.514444, D2R = Math.PI / 180;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }

/* ---------- Flugplatz ---------- */
// Waldau (erfunden): Piste 09/27, 2,600 × 45 m, 1,400 ft (427 m), Referenzcode 4C. Gelandet und gestartet wird hier auf der 27:
// Anflug von Osten, Abflug nach Westen.
const THR_FT = 1400, THR_M = THR_FT * 0.3048, RWY_LEN = 2.6, EH = 1300;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                          // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }   // km

/* ---------- Referenzcode ---------- */
const codeNumber = m => (m < 800 ? 1 : m < 1200 ? 2 : m < 1800 ? 3 : 4);
const LETTERS = [['A', 0, 15], ['B', 15, 24], ['C', 24, 36], ['D', 36, 52], ['E', 52, 65], ['F', 65, 80]];
const codeLetter = s => { const l = LETTERS.find(q => s < q[2]); return l ? l[0] : '–'; };
// Pistenbreite nach Codezahl und OMGWS (Spurweite über die Aussenkanten des Hauptfahrwerks): unter 4.5, 6, 9, 15 m
const RWY_W = { 1: [18, 18, 23, 0], 2: [23, 23, 30, 0], 3: [30, 30, 30, 45], 4: [0, 0, 45, 45] };
const OMG = [4.5, 6, 9, 15];
const rwyWidth = (num, omgws) => RWY_W[num][OMG.findIndex(v => omgws < v)] || null;
// echte Flugzeuge der Reihe (Spannweite, Länge, Höhe in m); fn: Baufunktion (gemeinsam/flugzeug-auszug.js)
const FLEET = [
  { id: 'c172', n: 'Cessna 172', span: 11.0, len: 8.3, h: 2.7, x: 880 },
  { id: 'dh8d', n: 'Dash 8-400', span: 28.4, len: 32.8, h: 8.3, x: 815, fn: 'makeDH8D' },
  { id: 'a321', n: 'A321neo', span: 35.8, len: 44.5, h: 11.8, x: 730 },
  { id: 'b779', n: '777-9', span: 71.8, fold: 64.8, len: 76.7, h: 19.5, x: 635, fn: 'makeB7779' },
  { id: 'a388', n: 'A380', span: 79.8, len: 72.7, h: 24.1, x: 520, fn: 'makeA380' },
];

/* ---------- Masse je Pistenart und Codezahl ---------- */
// NI: ohne Instrumente, NP: Nichtpräzision, P1: Präzision CAT I, P2: Präzision CAT II/III (nur Code 3 und 4)
const RT = { NI: 'Non-instrument', NP: 'Non-precision', P1: 'Precision CAT I', P2: 'Precision CAT II/III' };
const TYPES = ['NI', 'NP', 'P1', 'P2'];
function dims(type, num) {
  if (type === 'P2' && num < 3) type = 'P1';
  const i = num - 1, big = num >= 3, inst = type !== 'NI', pr = type === 'P1' || type === 'P2', k = (a, b, c, d) => [a, b, c, d][i];
  const app = type === 'NI' ? { w: k(60, 80, 150, 150), d: k(30, 60, 60, 60), div: 0.10, sec: [[k(1600, 2500, 3000, 3000), k(0.05, 0.04, 0.0333, 0.025)]] }
    : big ? { w: 280, d: 60, div: 0.15, sec: [[3000, 0.02], [3600, 0.025], [8400, 0]] }
    : type === 'NP' ? { w: 140, d: 60, div: 0.15, sec: [[2500, 0.0333]] } : { w: 140, d: 60, div: 0.15, sec: [[3000, 0.025], [12000, 0.03]] };
  app.len = app.sec.reduce((s, q) => s + q[0], 0);
  return {
    type, num, inst, pr,
    strip: { half: inst ? (big ? 140 : 70) : k(30, 40, 75, 75), end: !inst && num === 1 ? 30 : 60, grade: inst ? (big ? 75 : 40) : k(30, 40, 75, 75) },
    resa: { min: big ? 90 : inst ? 90 : 0, rec: big ? 240 : inst ? 120 : 30 },
    ihs: { h: 45, r: type === 'NI' ? k(2000, 2500, 4000, 4000) : big ? 4000 : 3500 },
    con: { slope: 0.05, h: type === 'NI' ? k(35, 55, 75, 100) : big ? k(0, 0, 75, 100) : 60 },
    app, tr: big || pr ? 0.143 : 0.20,
    toc: { w: k(60, 80, 180, 180), d: k(30, 60, 60, 60), div: k(0.10, 0.10, 0.125, 0.125), fw: k(380, 580, 1200, 1200), len: k(1600, 2500, 15000, 15000), slope: k(0.05, 0.04, 0.02, 0.02) },
    ofz: pr ? (big ? { w: 120, d: 60, len: 900, slope: 0.02, tr: 0.333, bd: 1800, bdiv: 0.10, bs: 0.0333 } : { w: 90, d: 60, len: 900, slope: 0.025, tr: 0.40, bd: 2 * EH + 60, bdiv: 0.10, bs: 0.04 }) : null,
  };
}
const BASE = { type: 'P1', num: 4, cwy: 0, swy: 0 };
// Höhe der Anflugfläche im Abstand s vom inneren Rand
function appH(d, s) { let h = 0, r = s; for (const [L, m] of d.app.sec) { const u = Math.min(r, L); h += u * m; r -= u; if (r <= 0) break; } return h; }
const appHalf = (d, s) => d.app.w / 2 + d.app.div * s;
// Abstand, in dem die Anflugfläche die Höhe h erreicht
function appS(d, h) { let s = 0, y = 0; for (const [L, m] of d.app.sec) { if (m > 0 && y + L * m >= h) return s + (h - y) / m; s += L; y += L * m; } return d.app.len; }
const tocX0 = c => -(EH + Math.max(dims(c.type, c.num).toc.d, c.cwy));          // Beginn der Abflugfläche: 60 m hinter dem Pistenende oder am Ende der Freifläche
const tocHalf = (d, s) => Math.min(d.toc.fw / 2, d.toc.w / 2 + d.toc.div * s);
const stripW = c => -(EH + c.swy + dims(c.type, c.num).strip.end), stripE = c => EH + dims(c.type, c.num).strip.end;

/* ---------- Flächen an einem Punkt ---------- */
const SURF = {
  strip: { n: 'Runway strip', c: '#16a34a' }, app: { n: 'Approach surface', c: '#e8590c' }, tr: { n: 'Transitional surface', c: '#f2a516' }, ihs: { n: 'Inner horizontal surface', c: '#1d6fe0' },
  con: { n: 'Conical surface', c: '#7c3aed' }, toc: { n: 'Take-off climb surface', c: '#0d9488' }, iapp: { n: 'Inner approach surface', c: '#e0364b' }, itr: { n: 'Inner transitional surface', c: '#a21caf' }, balk: { n: 'Balked landing surface', c: '#0891b2' },
};
// alle Flächen über einem Punkt, die tiefste zuerst: [{ id, h }]
function olsAt(x, z, c, ofz) {
  const d = dims(c.type, c.num), a = Math.abs(z), L = [], put = (id, h) => L.push({ id, h }), xe = EH + d.app.d, xw = stripW(c);
  const s = x - xe, onStrip = x >= xw && x <= stripE(c) && a <= d.strip.half;
  if (onStrip) put('strip', 0);
  if (s >= 0 && s <= d.app.len && a <= appHalf(d, s)) put('app', appH(d, s));
  if (x >= xw && s < 0) { const q = a - d.strip.half; if (q > 0 && q * d.tr <= 45) put('tr', q * d.tr); }
  else if (s >= 0 && s <= appS(d, 45)) { const q = a - appHalf(d, s), h = appH(d, s) + q * d.tr; if (q > 0 && h <= 45) put('tr', h); }
  const r = Math.hypot(x - clampN(x, -EH, EH), z);
  if (r <= d.ihs.r) put('ihs', 45); else if (r <= d.ihs.r + d.con.h / d.con.slope) put('con', 45 + (r - d.ihs.r) * d.con.slope);
  const t = tocX0(c) - x; if (t >= 0 && t <= d.toc.len && a <= tocHalf(d, t)) put('toc', t * d.toc.slope);
  if (ofz && d.ofz) {
    const o = d.ofz, xb = EH - o.bd; // Beginn der Fläche für die abgebrochene Landung
    if (s >= 0 && s <= o.len && a <= o.w / 2) put('iapp', s * o.slope);
    const b = xb - x; if (b >= 0 && b * o.bs <= 45 && a <= o.w / 2 + b * o.bdiv) put('balk', b * o.bs);
    const bh = s >= 0 ? s * o.slope : b >= 0 ? b * o.bs : 0, bw = o.w / 2 + (b >= 0 ? b * o.bdiv : 0), q = a - bw;
    if (s <= o.len && bh < 45 && q > 0 && bh + q * o.tr <= 45) put('itr', bh + q * o.tr);
  }
  return L.sort((p, q) => p.h - q.h);
}
/* ---------- Hindernis ---------- */
const OBK = {
  crane: { n: 'Crane', h: 60, max: 160 }, building: { n: 'Building', h: 25, max: 120 }, mast: { n: 'Radio mast', h: 90, max: 250 }, turbine: { n: 'Wind turbine', h: 150, max: 250 }, lorry: { n: 'Lorry', h: 4, max: 5 },
};
// Lage x, z und Höhe h über Grund, gh: Gelände über der Schwelle
// RESA an beiden Enden, anschliessend an den Streifen, so breit wie gezeichnet (planierter Teil)
function inResa(x, z, c) { const d = dims(c.type, c.num), L = c.resa === undefined ? d.resa.rec : c.resa, e = x > 0 ? x - stripE(c) : stripW(c) - x; return e > 0 && e <= L && Math.abs(z) <= d.strip.grade; }
function assess(o, c, gh) {
  const L = olsAt(o.x, o.z, c, false), top = gh + o.h, g = L[0] || null, d = dims(c.type, c.num), pen = g ? top - g.h : null;
  const through = L.filter(q => top > q.h).map(q => q.id);
  let verdict, kind;
  if (!g) { const big = o.h >= 150; kind = big ? 'warn' : 'ok'; verdict = big ? 'Outside, but 150 m or more: an obstacle' : 'Outside all surfaces, below 150 m'; }
  else if (g.id === 'strip') { kind = 'bad'; verdict = 'Not allowed on the strip'; }
  else if (inResa(o.x, o.z, c)) { kind = 'bad'; verdict = 'In the RESA: to be removed'; }
  else if (pen <= 0) { kind = 'ok'; verdict = 'Below all surfaces'; }
  else {
    const strict = through.some(i => i === 'tr' || i === 'toc' || (i === 'app' && (d.pr || o.x - EH - d.app.d < 3000)));
    kind = 'bad'; verdict = strict ? 'Not permitted, unless shielded' : 'Only after an aeronautical study'; if (!strict) kind = 'warn';
  }
  return { top, g, pen, L, through, kind, verdict };
}
// Hindernisfeuer nach Höhe über Grund (Annex 14, Kapitel 6)
const lightFor = h => (h < 45 ? 'Low intensity, red' : h < 150 ? 'Medium intensity' : 'High intensity, white');

/* ---------- Neue Flächen ab 21.11.2030 (Annex 14, Änderung 18), ADG IIC wie die A321neo ---------- */
const NEW = { d: 60, w: 155, div: 0.10, len: 4500, slope: 0.0333, tr: 0.20, trH: 60, hr: 10750, hh: 90 };

/* ---------- Fahrten und Flüge als Zeitreihe (0.1 s) ---------- */
// Felder: x, z, h (m), trk, hdg, pit, bank, v (m/s), gear, conf, ph
const PHN = { app: 'Approach', land: 'Landing roll', roll: 'On the runway', off: 'Off the runway', stop: 'Stopped', ga: 'Balked landing', to: 'Take-off roll', climb: 'Climb', hold: 'Holding', edge: 'Undershoot' };
const DEC_GRASS = 2.4, DEC_EMAS = 7;                        // Verzögerung auf Gras und im Fangbett (Lehrwerte)
const stopDist = (kt, emas) => { const v = kt * KT, a = DEC_GRASS; if (!emas) return v * v / 2 / a; const u = Math.max(0, v * v - 2 * a * 60); return u > 0 ? 60 + u / 2 / DEC_EMAS : v * v / 2 / a; };
function fly(kind, o) {
  o = o || {}; const P = [], dt = 0.1, add = p => P.push(Object.assign({ z: 0, h: 0, hdg: 270, pit: 0, bank: 0, gear: 1, conf: 4 }, p)); let t = 0;
  const T3 = Math.tan(3 * D2R), aim = EH - 286;
  if (kind === 'app' || kind === 'balk') {
    let x = kind === 'app' ? 9500 : 4200, v = 72, h = (x - aim) * T3;
    const lim = kind === 'app' ? 9 : 12;
    while (h > lim) { x -= v * dt; h = (x - aim) * T3; t += dt; add({ x, h, v, ph: 'app', pit: 2.5 }); }
    if (kind === 'app') { let vs = v * T3; while (h > 0) { vs = Math.max(0.7, vs - 0.75 * dt); x -= v * dt; h = Math.max(0, h - vs * dt); v -= 0.4 * dt; t += dt; add({ x, h, v, ph: 'app', pit: 4.5 }); } let p = 4.5; while (v > 8) { v -= 2.3 * dt; x -= v * dt; p = Math.max(0, p - 1.2 * dt); t += dt; add({ x, v, ph: 'land', pit: p }); } while (v > 0) { v = Math.max(0, v - 1.5 * dt); x -= v * dt; t += dt; add({ x, v, ph: 'land' }); } }
    else { let vs = -v * T3, p = 2.5, t0 = t; while (h < 520) { vs = Math.min(11, vs + 2.2 * dt); p = Math.min(12, p + 2.5 * dt); x -= v * dt; h += vs * dt; v = Math.min(78, v + 0.4 * dt); t += dt; add({ x, h, v, ph: 'ga', pit: p, gear: t - t0 > 7 ? 0 : 1, conf: 3 }); } }
  } else if (kind === 'over') {
    const ve = (o.kt || 50) * KT; let x = -EH + 900, v = Math.sqrt(ve * ve + 2 * 1.9 * 900);
    while (x > -EH) { x -= v * dt; v -= 1.9 * dt; t += dt; add({ x, v, ph: 'roll' }); }
    v = ve; x = -EH; while (v > 0) { const a = o.emas && x < -EH - 60 ? DEC_EMAS : DEC_GRASS; x -= Math.max(0, v * dt - a * dt * dt / 2); v = Math.max(0, v - a * dt); t += dt; add({ x, v, ph: 'off' }); }
  } else if (kind === 'under') {
    const td = EH + (o.short || 190); let x = td + 2600, v = 70, h = (x - td) * T3;
    while (h > 0) { x -= v * dt; h = Math.max(0, (x - td) * T3); t += dt; add({ x, h, v, ph: 'app', pit: 3 }); }
    while (v > 0) { v = Math.max(0, v - (x > EH ? 2.6 : 2.2) * dt); x -= v * dt; t += dt; add({ x, v, ph: x > EH ? 'edge' : 'land' }); }
  } else if (kind === 'veer') {
    let x = 700, v = 56, z = 0, a = 0; const t0 = 3;
    while (v > 0) { const u = t - t0; a = u < 0 ? 0 : u < 2.6 ? a + 3.4 * dt : a - 0.75 * dt; a = clampN(a, 0, 9); const dec = z > 22 ? 3.4 : 1.8; v = Math.max(0, v - dec * dt); x -= v * Math.cos(a * D2R) * dt; z += v * Math.sin(a * D2R) * dt; t += dt; add({ x, z, v, hdg: 270 - a, ph: z > 22 ? (v > 0 ? 'off' : 'stop') : 'roll' }); }
  } else if (kind === 'to') {
    let x = EH - 60, v = 0, h = 0, p = 0; while (v < 74) { v += 1.95 * dt; x -= v * dt; if (v > 70) p = Math.min(9, p + 3 * dt); t += dt; add({ x, v, ph: 'to', pit: p, conf: 2 }); }
    let vs = 0; const t0 = t; while (x > -13500) { vs = Math.min(10.5, vs + 2.4 * dt); p = Math.min(13, p + 2.5 * dt); x -= v * dt; h += vs * dt; v = Math.min(82, v + 0.15 * dt); t += dt; add({ x, h, v, ph: 'climb', pit: p, conf: 2, gear: t - t0 > 6 ? 0 : 1 }); }
  } else if (kind === 'hold') { for (; t < 30; t += dt) add({ x: EH - 20, z: -(90 + 24), v: 0, hdg: 180, ph: 'hold' }); }
  else for (; t < 30; t += dt) add({ x: EH - 60, v: 0, ph: 'hold' });
  const e = P[P.length - 1]; if (e.v < 0.5 && kind !== 'hold' && kind !== 'park') { e.v = 0; for (let k = 0; k < 40; k++) add(Object.assign({}, e, { ph: 'stop' })); }
  return { kind, P, dt, end: P.length * dt, last: e };
}
function posAt(F, t) {
  const u = clampN(t / F.dt, 0, F.P.length - 1.001), i = Math.floor(u), k = u - i, a = F.P[i], b = F.P[Math.min(F.P.length - 1, i + 1)], o = {};
  for (const f of ['x', 'z', 'h', 'hdg', 'pit', 'bank', 'v']) o[f] = a[f] + (b[f] - a[f]) * k;
  o.ph = a.ph; o.gear = a.gear; o.conf = a.conf; return o;
}
// Strecken der Piste 27 in m
const declared = c => ({ TORA: 2600, TODA: 2600 + c.cwy, ASDA: 2600 + c.swy, LDA: 2600 });
// Bilanz einer Fahrt über das Pistenende: im Streifen, in der RESA oder darüber hinaus
function overResult(kt, emas, resa, c) { const d = stopDist(kt, emas), end = dims(c.type, c.num).strip.end; return { d, zone: d <= end ? 'strip' : d <= end + resa ? 'resa' : 'beyond' }; }

/* ---------- Übungsfragen ---------- */
function rng(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const QBANK = [
  ['code', 'What does the code number (1 to 4) come from?', ['The aeroplane reference field length', 'The wingspan', 'The pavement strength', 'The number of runways'], 'Number: reference field length of the critical aeroplane. Letter: its wingspan.'],
  ['code', 'What does the code letter (A to F) come from?', ['The wingspan', 'The reference field length', 'The approach speed', 'The maximum take-off mass'], 'The letter follows the wingspan. Approach speed gives the aircraft approach category, which is something else.'],
  ['code', 'The reference field length of an aeroplane is given for:', ['Maximum certificated take-off mass, sea level, ISA, still air, zero slope', 'The actual mass and weather of the day', 'Maximum landing mass, wet runway', 'Sea level, ISA + 15, 10 kt headwind'], 'It is a standard value, so aeroplanes can be compared. It is not the runway length available.'],
  ['code', 'A runway 2,600 m long serves only aeroplanes with a reference field length of 1,100 m. Which code number applies?', ['2', '4', '3', '1'], 'The number follows the aeroplane, not the runway: 800 m up to but not including 1,200 m is code 2.'],
  ['code', 'Since 2018, what decides the runway width together with the code number?', ['The outer main gear wheel span (OMGWS)', 'The code letter', 'The fuselage diameter', 'The length of the runway'], 'The wheels must stay on the pavement, so the width follows the OMGWS.'],
  ['code', 'How wide is the runway for code number 4?', ['45 m', '30 m', '60 m', '23 m'], 'Code 4: 45 m for an OMGWS from 6 m up to but not including 15 m.'],
  ['area', 'How far does the runway strip extend beyond the end of the runway (code 4)?', ['60 m', '30 m', '90 m', '240 m'], 'At least 60 m beyond the runway end, or beyond the stopway if there is one.'],
  ['area', 'How wide is the strip of a precision approach runway, code 4, on each side of the centre line?', ['140 m', '75 m', '60 m', '300 m'], '140 m on each side, 280 m in total. The inner edge of the approach surface has the same width.'],
  ['area', 'What may stand on the runway strip?', ['Only equipment needed for air navigation, on frangible mounts', 'Any object lower than 3 m', 'Parked aircraft with lights on', 'Nothing at all'], 'For example the glide path antenna or the PAPI. They must be frangible and as low as possible.'],
  ['area', 'What is the graded portion of the strip for?', ['To limit the damage if an aircraft runs off the runway', 'To park snow ploughs', 'To taxi in the opposite direction', 'To extend the TORA'], 'It must carry an aeroplane that leaves the runway without serious damage.'],
  ['area', 'Where does the RESA begin?', ['At the end of the runway strip', 'At the end of the runway', 'At the end of the clearway', 'At the threshold'], 'First the strip (60 m), then the RESA.'],
  ['area', 'What is the minimum length of the RESA for code 4, and what is recommended?', ['90 m, recommended 240 m', '60 m, recommended 90 m', '240 m, recommended 300 m', '150 m, recommended 240 m'], 'At least 90 m, as far as practicable 240 m, both measured from the end of the strip.'],
  ['area', 'What is the smallest width of the RESA?', ['Twice the width of the runway', 'The width of the runway', '280 m', '150 m'], 'At least twice the runway width, and where practicable the width of the graded strip.'],
  ['area', 'What is the RESA for?', ['To reduce the damage of an undershoot or overrun', 'To lengthen the ASDA', 'To climb over obstacles', 'To hold aircraft before take-off'], 'It counts for no declared distance.'],
  ['area', 'What may replace part of the RESA length?', ['An engineered arresting system (EMAS)', 'A clearway', 'A blast pad', 'A longer PAPI'], 'A bed of crushable material stops the aircraft in a shorter distance.'],
  ['area', 'Which statement about the clearway is correct?', ['It is under the control of the authority and lets the aeroplane climb to the screen height', 'It must be paved', 'It can carry an aeroplane in a rejected take-off', 'It may be longer than the runway'], 'It can even be water. It counts for the TODA and is not longer than half the TORA.'],
  ['area', 'Which surface must be able to support the aeroplane in a rejected take-off?', ['The stopway', 'The clearway', 'The RESA', 'The strip outside the graded portion'], 'The stopway is as wide as the runway and counts for the ASDA.'],
  ['area', 'How wide is the clearway at least?', ['75 m on each side of the extended centre line', '30 m on each side', '45 m in total', '140 m on each side'], '150 m in total for instrument runways.'],
  ['ols', 'At which height above the aerodrome lies the inner horizontal surface?', ['45 m', '60 m', '100 m', '150 m'], '45 m (about 150 ft) above the reference elevation.'],
  ['ols', 'What is the radius of the inner horizontal surface for code 4?', ['4,000 m', '2,000 m', '6,000 m', '15,000 m'], '4,000 m for code 3 and 4.'],
  ['ols', 'What is the slope of the conical surface?', ['5 %', '2 %', '14.3 %', '2.5 %'], '5 % upwards and outwards from the edge of the inner horizontal surface.'],
  ['ols', 'What is the slope of the transitional surface for a precision approach runway?', ['14.3 % (1:7)', '5 %', '33.3 %', '2 %'], '14.3 % is 1:7. For code 1 and 2 without precision approach it is 20 %.'],
  ['ols', 'What is the slope of the first section of the approach surface, precision approach, code 4?', ['2 %', '2.5 %', '5 %', '5.2 %'], '2 % for the first 3,000 m, then 2.5 % for 3,600 m, then horizontal. The 3° glide path is 5.2 %.'],
  ['ols', 'How long is the approach surface of an instrument runway, code 4?', ['15,000 m', '6,600 m', '3,000 m', '4,000 m'], '3,000 + 3,600 + 8,400 m = 15,000 m.'],
  ['ols', 'What is the slope of the take-off climb surface for code 3 and 4?', ['2 %', '2.5 %', '3.3 %', '5 %'], '2 % over 15,000 m. Code 1: 5 %, code 2: 4 %.'],
  ['ols', 'Where does the take-off climb surface begin if there is a long clearway?', ['At the end of the clearway', 'At the runway end', 'At the end of the RESA', 'At the threshold'], 'Normally 60 m beyond the runway end, or at the end of the clearway if that is farther.'],
  ['ols', 'Two surfaces lie above each other. Which one limits a new building?', ['The lower one', 'The higher one', 'The average of both', 'The approach surface in every case'], 'Every surface must stay free, so the lowest one governs.'],
  ['ofz', 'What makes up the obstacle free zone?', ['Inner approach, inner transitional and balked landing surfaces and part of the strip', 'Inner horizontal and conical surfaces', 'RESA and clearway', 'Approach and take-off climb surfaces'], 'It is the airspace above these inner surfaces and the strip between them.'],
  ['ofz', 'What may penetrate the obstacle free zone?', ['Only low-mass, frangible equipment for air navigation', 'Aircraft at the holding point', 'Cranes with lights', 'Buildings below 15 m'], 'During a landing no vehicle or aircraft may be in it either.'],
  ['ofz', 'For which runways must an OFZ be established?', ['Precision approach CAT II and III', 'All runways', 'Non-instrument runways', 'Only runways without ILS'], 'For CAT II/III it is required, for CAT I it is recommended.'],
  ['ofz', 'From where is the balked landing surface measured (code 4)?', ['1,800 m after the threshold, or the runway end if that comes first', 'From the threshold', '60 m before the threshold', 'From the middle of the runway'], 'It protects an aeroplane that goes around late. Slope 3.33 %.'],
  ['obst', 'A new building penetrates the transitional surface. When can it be permitted?', ['When it is shielded by an existing immovable object', 'When it has red lights', 'When a NOTAM is published', 'When it is painted red and white'], 'Above the transitional and approach surfaces new objects are not permitted, unless shielded.'],
  ['obst', 'A new mast penetrates only the conical surface. What must be shown?', ['An aeronautical study: no harm to safety or regularity', 'Nothing, the conical surface is only advice', 'That it is lower than 150 m', 'That it is outside the control zone'], 'Shielding or an aeronautical study can allow objects above the conical and inner horizontal surfaces.'],
  ['obst', 'From what height above ground is an object an obstacle even outside all surfaces?', ['150 m', '45 m', '60 m', '300 m'], 'Objects of 150 m (about 500 ft) or more are treated as obstacles, unless a study shows no hazard.'],
  ['obst', 'Which lights are usual for a fixed obstacle 100 m high?', ['Medium intensity', 'Low intensity', 'Steady green', 'None'], 'Below 45 m low, 45 to below 150 m medium, from 150 m high intensity.'],
  ['obst', 'What do low-intensity lights on a fixed obstacle look like?', ['Steady red', 'Flashing white', 'Flashing yellow', 'Steady green'], 'Types A and B are fixed red. High-intensity lights flash white.'],
  ['obst', 'Which obstacle data can force a displaced threshold?', ['An object through the approach surface that cannot be removed', 'A tall building in the city', 'A tower below the inner horizontal surface', 'A lake beside the runway'], 'The threshold moves until the approach surface clears the object. The LDA becomes shorter.'],
];
// Rechenfragen: Zahlen wechseln
function numQuestion(r, type) {
  const pick = a => a[Math.floor(r() * a.length)], f = n => Math.round(n).toLocaleString('en-US'), uniq = (ok, L) => { const S = [ok]; for (const v of L) if (!S.includes(v) && S.length < 4) S.push(v); return S; };
  if (type === 'code') {
    if (r() < 0.5) { const p = pick([['Dash 8-400', 28.4, 1300], ['A321neo', 35.8, 2300], ['787-9', 60.1, 2800], ['A380', 79.8, 2900], ['Cessna 172', 11.0, 500], ['Embraer 145', 20.0, 2270], ['767-300', 47.6, 2600]]), ok = codeNumber(p[2]) + codeLetter(p[1]);
      return { q: `${p[0]}: reference field length ${f(p[2])} m, wingspan ${p[1].toFixed(1)} m. Which reference code?`, a: uniq(ok, [codeNumber(p[2]) + 'DEFCAB'[Math.floor(r() * 6)], '3' + codeLetter(p[1]), '4E', '3C', '2B', '4D', '1B']), why: `${f(p[2])} m gives number ${codeNumber(p[2])}, ${p[1].toFixed(1)} m gives letter ${codeLetter(p[1])}.` }; }
    const w = pick([14.9, 15, 23.9, 24, 35.9, 36, 51.9, 52, 64.9, 65]), ok = codeLetter(w), i = 'ABCDEF'.indexOf(ok); return { q: `Wingspan ${w} m: which code letter?`, a: uniq(ok, ['ABCDEF'[i - 1] || 'C', 'ABCDEF'[i + 1] || 'D', 'ABCDEF'[(i + 2) % 6], 'ABCDEF'[(i + 3) % 6]]), why: 'Limits: 15, 24, 36, 52, 65 and 80 m. «Up to but not including», so the limit itself belongs to the next letter.' };
  }
  if (type === 'ols') {
    const k = Math.floor(r() * 3), d = dims('P1', 4);
    if (k === 0) { const s = pick([500, 1000, 1500, 2000, 5000, 5500, 6000]), h = appH(d, s); return { q: `Precision runway, code 4. How high may an object reach on the extended centre line, ${f(s)} m from the inner edge of the approach surface?`, a: uniq(f(h) + ' m', [f(s * 0.05) + ' m', f(s * 0.025 + 5) + ' m', f(s * 0.0143) + ' m', '45 m']), why: s <= 3000 ? `2 % of ${f(s)} m = ${f(h)} m.${h > 45 ? ' Within 4 km of the threshold the inner horizontal surface (45 m) would limit first.' : ''}` : `60 m after 3,000 m, then 2.5 % of ${f(s - 3000)} m: ${f(h)} m.` }; }
    if (k === 1) { const q = pick([70, 140, 210, 280]), h = q / 7; return { q: `Precision runway, code 4. A hangar stands ${140 + q} m from the centre line, beside the runway. How high may it be?`, a: uniq(f(h) + ' m', [f((140 + q) / 7) + ' m', f(q * 0.05) + ' m', '45 m', '60 m']), why: `The transitional surface starts at the strip edge, 140 m from the centre line: ${q} m ÷ 7 = ${f(h)} m.` }; }
    const e = pick([400, 800, 1200, 1600]), h = 45 + e * 0.05; return { q: `Code 4: a mast stands ${f(e)} m outside the inner horizontal surface, under the conical surface. How high is the surface there?`, a: uniq(f(h) + ' m', [f(e * 0.05) + ' m', '45 m', f(45 + e * 0.02) + ' m', f(45 + e * 0.1) + ' m']), why: `45 m + 5 % of ${f(e)} m = ${f(h)} m.` };
  }
  return null;
}
function makeQuestion(r, type, last) {
  for (let n = 0; n < 60; n++) {
    const pool = type ? QBANK.filter(q => q[0] === type) : QBANK, num = (type === 'code' || type === 'ols' || !type) && r() < 0.35 ? (type || (r() < 0.5 ? 'code' : 'ols')) : null; let q;
    if (num) { const m = numQuestion(r, num); q = { type: num, q: m.q, a: m.a, why: m.why }; } else { const b = pool[Math.floor(r() * pool.length)]; q = { type: b[0], q: b[1], a: b[2], why: b[3] }; }
    if (q.q === last) continue;
    const ok = q.a[0], a = q.a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return { type: q.type, q: q.q, a, c: a.indexOf(ok), why: q.why };
  }
}
if (typeof module !== 'undefined') module.exports = { dims, olsAt, appH, appS, appHalf, codeNumber, codeLetter, rwyWidth, assess, fly, posAt, stopDist, overResult, declared, makeQuestion, QBANK, rng, BASE, TYPES, FLEET, SURF, tocX0, tocHalf, stripW, lightFor, EH, NEW };
