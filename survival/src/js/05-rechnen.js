// Rechenkern: Orte, Tagesgang, Wasserverlust, Wärmehaushalt, Kälte im Wind, Zeit im Wasser, Plan über mehrere Tage. Auch mit node prüfbar.
// Quellen je Regel stehen im README; mit «Lehrwert» markierte Zahlen sind für dieses Modell gewählt.
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, u) => a + (b - a) * u;
const PLACES = {
  // tmax, tmin: Luft im Schatten (°C) · wind km/h · rise, set: Sonne (Ortszeit) · elev: grösste Sonnenhöhe (Grad) · land: Uhrzeit der Landung
  desert: { n: 'Desert', tmax: 43, tmin: 23, wind: 8, rise: 6, set: 18, elev: 72, land: 10 },
  arctic: { n: 'Arctic', tmax: -22, tmin: -30, wind: 30, rise: 9, set: 15.5, elev: 11, land: 10 },
  sea: { n: 'Sea', tmax: 12, tmin: 8, wind: 25, rise: 6.5, set: 18.5, elev: 46, land: 10, water: 10 },
  jungle: { n: 'Jungle', tmax: 32, tmin: 23, wind: 4, rise: 6, set: 18, elev: 76, land: 10 },
};
const PAX = 8, MASS = 70;
/* ---------- Tagesgang ---------- */
const airT = (p, h) => (p.tmax + p.tmin) / 2 + (p.tmax - p.tmin) / 2 * Math.cos((h - 15) / 12 * Math.PI);
const sunEl = (p, h) => { h = ((h % 24) + 24) % 24; const u = (h - p.rise) / (p.set - p.rise); return u >= 0 && u <= 1 ? p.elev * Math.sin(u * Math.PI) : -28 * Math.sin(clampR(h > p.set ? (h - p.set) / (24 - p.set + p.rise) : (h + 24 - p.set) / (24 - p.set + p.rise), 0, 1) * Math.PI); };
const isDay = (p, h) => sunEl(p, h) > 1e-6;
// Boden in der Sonne: im Death Valley bis über 80 °C gemessen (FAA). 30 cm darüber oder darunter viel kühler. Lehrwerte.
const sandT = (p, h) => airT(p, h) + 34 * Math.pow(Math.max(0, Math.sin(sunEl(p, h - 0.7) * Math.PI / 180)), 0.8) - (isDay(p, h) ? 0 : 5);
const sandDeep = p => (p.tmax + p.tmin) / 2 - 1;
const cabinT = (p, h) => airT(p, h) + 21 * Math.pow(Math.max(0, Math.sin(sunEl(p, h - 0.8) * Math.PI / 180)), 0.7);   // geschlossene Kabine in der Sonne (Lehrwert)
/* ---------- Wasser ---------- */
// Verlust in l/h: 1.1 l am Tag ohne Schweiss, dazu Schweiss ab 28 °C, Sonne wie 8 °C mehr, Arbeit und Gehen 0.45 l/h.
// Damit kommen die Überlebenszeiten nach Adolph (1947) und der Wasserbedarf beim Gehen nach FM 90-3 heraus.
const LOSS = { base: 1.1 / 24, k: 0.02, t0: 28, sun: 8, work: 0.45, lethal: 12.5 };
const waterLoss = (T, sun, act) => LOSS.base + LOSS.k * Math.max(0, T + (sun ? LOSS.sun : 0) - LOSS.t0) + (act ? LOSS.work : 0);
// Tage bis zum Tod bei Ruhe im Schatten, Tagesmaximum tmax, 20 °C Unterschied zur Nacht, W Liter Vorrat
function daysLeft(tmax, W) { const p = { tmax, tmin: tmax - 20 }; let d = 0; for (let h = 0; h < 24; h += 0.5) d += waterLoss(airT(p, h), false, false) * 0.5; return (LOSS.lethal + W) / d; }
const dayLoss = (p, o) => { let d = 0; for (let h = 0; h < 24; h += 0.25) { const day = isDay(p, h), wk = o.work === 'day' ? h >= 9 && h < 17 : o.work === 'night' ? h >= 19 || h < 3 : false; d += waterLoss(airT(p, h), day && (o.shel === 'none' || (wk && day)), wk) * 0.25; } return d; };
const dehyd = pct => (pct < 2 ? 'Thirst' : pct < 5 ? 'Tired, headache' : pct < 10 ? 'Dizzy, clumsy' : pct < 15 ? 'Confused' : 'Life in danger');
/* ---------- Kälte ---------- */
const windChill = (T, v) => (v < 5 ? T + (-1.59 + 0.1345 * T) / 5 * v : 13.12 + 0.6215 * T - 11.37 * Math.pow(v, 0.16) + 0.3965 * T * Math.pow(v, 0.16));
const FROST = [[-55, 'under 2 min'], [-48, '2 to 5 min'], [-40, '5 to 10 min'], [-28, '10 to 30 min'], [-10, 'only after a long time'], [99, 'unlikely']];
const frostbite = wc => { const w = Math.round(wc); for (const [t, s] of FROST) if (w <= t) return s; return FROST[5][1]; };
// Wärmehaushalt eines sitzenden Menschen (Lehrmodell). clo: Kleidung, v: Wind am Körper km/h, ground: Verlust in W/m², wenn man direkt auf Schnee oder über Wasser sitzt
const GRUND = { snow: 35, sea: 18 };
function heatNet(T, v, clo, ground) { return (33 - T) / (0.155 * (clo + 0.8 / (1 + v / 8))) + (ground || 0) - 52; }
// Körpertemperatur alle 6 Minuten; Zittern bringt bis 90 W/m², ermüdet aber
function cooling(f, hours) { let T = 37, cap = 90; const out = [37]; for (let i = 0; i < hours * 10; i++) { const o = f(i / 10), n = heatNet(o.T, o.v, o.clo, o.ground), sh = clampR(n, 0, cap); cap = Math.max(12, cap - sh * 0.1 * 0.032); T = clampR(T - (n - sh) * 0.00267 * (n - sh > 0 ? 1 : 1.5), 20, 37); out.push(T); } return out; }
const arcticIn = (shel, Tair) => (shel === 'built' ? Math.max(Tair, lerpR(0, -4, clampR((-Tair - 25) / 25, 0, 1))) : shel === 'cabin' ? Tair + 2 : Tair);
const coldRun = (shel, Tair, wind, clo, hours, mat) => cooling(() => ({ T: arcticIn(shel, Tair), v: shel === 'none' ? wind : 0, clo: clo + (shel === 'none' ? 0 : 0.25), ground: mat === false || shel === 'none' ? GRUND.snow : 0 }), hours);
const hoursTo = (run, T) => { const i = run.findIndex(q => q < T); return i < 0 ? Infinity : i / 10; };
/* ---------- Im Wasser (TP 13822: 50 % überleben 1 h bei 5 °C, 2 h bei 10 °C, 6 h bei 15 °C, bekleidet mit Schwimmweste) ---------- */
const SURV = [[5, 1], [10, 2], [15, 6]];
function survWater(t) { t = clampR(t, 5, 15); for (let i = 1; i < 3; i++) if (t <= SURV[i][0]) { const u = (t - SURV[i - 1][0]) / 5; return Math.exp(lerpR(Math.log(SURV[i - 1][1]), Math.log(SURV[i][1]), u)); } return 6; }
const HELPK = 1.5;                                             // ein Drittel langsamer auskühlen heisst 1.5-mal so lang
const waterStage = min => (min < 5 ? ['Cold shock', 'Gasping. Keep the airway clear.'] : min < 30 ? ['Swimming failure', 'Hands and arms lose their strength.'] : ['Hypothermia', 'The body core cools down.']);
/* ---------- Rettungsinsel ---------- */
// Wasserdefizit nach Tagen. mode: 'none', 'ration' (nichts am ersten Tag, dann 0.5 l), 'sea' (0.5 l Meerwasser). sick: seekrank ohne Tablette
function raftDef(mode, sick, days) { const out = [0]; let d = 0; for (let i = 1; i <= days * 4; i++) { const t = i / 4; d += 1.1 / 4 + (sick && t <= 1.5 ? 0.25 : 0); if (mode === 'ration' && t > 1) d -= 0.5 / 4; if (mode === 'sea' && t > 1) d += 0.35 / 4; out.push(Math.max(0, d)); } return out; }
const DRIFT = { no: 0.04, yes: 0.018 };                        // Abdrift der Insel als Teil des Windes, ohne und mit Treibanker (Lehrwerte)
const driftNM = (windKt, anchor, h) => windKt * (anchor ? DRIFT.yes : DRIFT.no) * h;
/* ---------- Vorschriften ---------- */
const amcWater = n => Math.ceil(n / 50) * 2;                   // AMC1 CAT.IDE.A.305: 2 l je 50 Personen oder Teil davon
const bags = n => Math.ceil(n / 3);                            // Polargebiet: Schlafsäcke für ein Drittel
const needSurv = (min, twin) => min > (twin ? 120 : 30);
/* ---------- Plan über mehrere Tage ---------- */
// Wahl: shel none|cabin|built, work day|night|none (nur Wüste), move stay|walk, sig 0…1, w Liter je Person (Wüste), clean, pill, canopy
const FOUND = { elt: 30, sig: 48, none: 150, walk: 96 };
function foundAt(k, o) { let t = o.elt ? FOUND.elt : o.sig ? FOUND.sig : FOUND.none; if (o.elt && !o.sig) t += 12; if (k === 'jungle' && !o.sig) t += 28; if (o.move === 'walk') t += FOUND.walk; return t; }   // Stunden nach der Landung, Lehrwerte
function planRun(k, o) {
  const p = PLACES[k], N = 240, W = [0], C = [37], F = [100], out = { W, C, F, end: null, why: '', found: foundAt(k, o) }; let def = 0, stock = k === 'desert' ? o.w : k === 'sea' ? 6 : 99, T = 37, cap = 90, ill = 0, worn = 0;
  for (let i = 1; i <= N; i++) {
    const h = (p.land + i) % 24, day = isDay(p, h), Ta = airT(p, h); let loss, clo = 0.6, v = 0, Te = Ta, gr = 0, act = 0;
    if (k === 'desert') { const wk = o.move === 'walk' ? (o.work === 'day' ? day : !day) : o.work === 'day' ? h >= 9 && h < 17 : o.work === 'night' ? h >= 19 && h < 23 : false, sun = day && (o.shel === 'none' || wk || o.move === 'walk'); loss = waterLoss(o.shel === 'cabin' && day && !wk ? cabinT(p, h) - 3 : Ta, sun, wk && i < 72); }
    else if (k === 'arctic') { const go = o.move === 'walk', on = go && h >= 8 && h < 17; loss = 1.4 / 24 + (on ? 0.12 : 0); act = on ? 95 : 0; const sh = go ? 'none' : o.shel; clo = 2 + (sh === 'none' ? 0 : 0.25); v = sh === 'none' ? p.wind * (go && !on ? 0.5 : 1) : 0; Te = arcticIn(sh, Ta); gr = sh === 'none' && !on || !o.mat ? GRUND.snow : 0; stock = o.melt ? 99 : 0; }
    else if (k === 'sea') { loss = 1.1 / 24 + (!o.pill && i < 36 ? 1 / 24 : 0) + (o.canopy ? 0 : 0.35 / 24); clo = 0.8; v = o.canopy ? 0 : p.wind * 0.25; Te = o.canopy ? Ta + 9 : Ta + 2; gr = !o.floor ? GRUND.sea : 0; if (!o.pill && i < 36) worn = Math.min(0.2, worn + 0.01); }
    else { const go = o.move === 'walk'; loss = waterLoss(Ta, false, go && day); if (!o.clean && i > 18) { ill = Math.min(1, ill + 1 / 48); loss += 4 / 24 * ill; } if ((o.shel !== 'built' || go) && !day) worn = Math.min(0.6, worn + 0.15 / 12); if (go && day) worn = Math.min(0.6, worn + 0.08 / 12); clo = 0.5; Te = Ta; }
    let drink = 0; if (k === 'desert') drink = Math.min(stock, Math.max(0, def - 0.7)); else if (k === 'sea') drink = o.salt ? 0 : i > 24 ? Math.min(stock, 0.5 / 24) : 0; else if (k === 'arctic') drink = o.melt ? Math.min(0.12, def) : 0; else drink = o.clean ? def : Math.min(def, 0.45 - 0.3 * ill);
    if (k === 'sea' && o.salt && i > 24) loss += 0.35 / 24 * 3;
    stock -= drink; def = clampR(def + loss - drink, 0, LOSS.lethal + 0.5);
    if (k !== 'desert' && k !== 'jungle') for (let j = 0; j < 10; j++) { const n = heatNet(Te, v, clo, gr) - act, sh = clampR(n, 0, cap); cap = Math.max(12, cap - sh * 0.1 * 0.032); if (sh < 25) cap = Math.min(90, cap + 0.4); T = clampR(T - (n - sh) * 0.00267 * (n > sh ? 1 : 1.5), 20, 37); }
    W.push(def); C.push(T); F.push(out.end ? 0 : 100 * clampR(Math.min(1 - def / LOSS.lethal, (T - 30) / 7) * (1 - 0.5 * ill - worn), 0, 1));
    if (!out.end && (def >= LOSS.lethal || T <= 30)) { out.end = i; out.why = T <= 30 ? 'cold' : 'water'; }
  }
  if (out.end) F[out.end] = 0;
  // Stand im Zeitpunkt der Rettung, oder am Ende, wenn die Hilfe zu spät kommt
  out.ok = !out.end || out.end > out.found; const at = out.ok ? Math.min(N, Math.round(out.found)) : out.end; out.at = at; out.pct = W[at] / MASS * 100; out.core = C[at]; out.fit = F[at]; return out;
}
const PLAN0 = { desert: { shel: 'none', work: 'day', move: 'stay', elt: false, sig: false, w: 2 }, arctic: { shel: 'cabin', move: 'stay', elt: false, sig: false, mat: false, melt: false }, sea: { canopy: false, pill: false, floor: false, salt: false, elt: false, sig: false, move: 'stay' }, jungle: { shel: 'none', move: 'stay', elt: false, sig: false, clean: false } };
const PLANOK = { desert: { shel: 'built', work: 'night', move: 'stay', elt: true, sig: true, w: 2 }, arctic: { shel: 'built', move: 'stay', elt: true, sig: true, mat: true, melt: true }, sea: { canopy: true, pill: true, floor: true, salt: false, elt: true, sig: true, move: 'stay' }, jungle: { shel: 'built', move: 'stay', elt: true, sig: true, clean: true } };
if (typeof module !== 'undefined') module.exports = { PLACES, PAX, MASS, airT, sunEl, isDay, sandT, sandDeep, cabinT, LOSS, waterLoss, daysLeft, dayLoss, dehyd, windChill, frostbite, heatNet, cooling, GRUND, coldRun, arcticIn, hoursTo, survWater, HELPK, waterStage, raftDef, driftNM, amcWater, bags, needSurv, foundAt, planRun, PLAN0, PLANOK };
