// Rechnungen ohne Grafik (auch in node prüfbar: node -e "const R=require('./muedigkeit/src/js/05-rechnen.js'); …").
// Lehrwerte aus dem ATPLReady-Kurs 040 (Lektionen «Body rhythms and sleep I/II», «Alcohol units», EASA ORO.FTL.105 für die WOCL):
// Körpertemperatur mit Tief um 04:00–06:00 und Hoch 17:00–21:00, Schlafzyklen von etwa 90 min, Schlafguthaben
// (1 h Schlaf = 2 Punkte, 1 h wach = −1, höchstens 16), Anpassung der inneren Uhr 1,5 h/Tag westwärts und 1 h/Tag ostwärts,
// Alkohol 0,2 ‰ und 8 h vor Dienstbeginn, Abbau 0,15 ‰ pro Stunde.
const NM_R = 3440.065, RAD = Math.PI / 180;
/* ---------- Kugel (wie edto/): x zu 0° N 0° O, y zum Nordpol, z zu 0° N 90° W ---------- */
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => [Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD, Math.atan2(-v[2], v[0]) / RAD];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angOf = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot3(a, b))));
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
function slerpLL(a, b, u) {
  const A = vOf(a), B = vOf(b), w = angOf(A, B);
  if (w < 1e-9) return a.slice();
  const s = Math.sin(w), k1 = Math.sin((1 - u) * w) / s, k2 = Math.sin(u * w) / s;
  return llOf([A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2]);
}
function courseOf(a, b) {
  const p1 = a[0] * RAD, p2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD;
  const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
// Richtung zur Sonne (Einheitsvektor) zur Weltzeit utc (h) am Tag doy des Jahres (Deklination vereinfacht)
function sunVec(utc, doy) { const dec = -23.44 * Math.cos(2 * Math.PI * ((doy || 15) + 10) / 365), lon = -15 * (utc - 12); return vOf([dec, lon]); }
const wrap24 = h => ((h % 24) + 24) % 24;
const hhmm = h => { const m = Math.round(wrap24(h) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

/* ---------- Innere Uhr: Körperkerntemperatur ---------- */
// Stützpunkte alle 2 h (00, 02 … 22 Uhr Körperzeit), geschlossene Catmull-Rom-Kurve:
// Tief 36,26 °C um 04:50, kleines Mittagstief um 14:00, Hoch 37,25 °C um 18:50.
const TEMP_K = [36.66, 36.42, 36.27, 36.30, 36.62, 36.88, 37.02, 36.98, 37.10, 37.24, 37.22, 36.98];
function tempAt(h) {
  const x = wrap24(h) / 2, i = Math.floor(x), u = x - i, p = j => TEMP_K[(j + 12) % 12];
  const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
  return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
}
const TEMP_MIN = 36.25, TEMP_MAX = 37.26;
// Wachheit aus der inneren Uhr allein, 0 (Tief) … 1 (Hoch)
const circAlert = h => Math.max(0, Math.min(1, (tempAt(h) - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)));
// WOCL (EASA ORO.FTL.105): 02:00–05:59 in der Zeitzone, an die man gewöhnt ist
const WOCL = [2, 6];
const inWocl = h => { const x = wrap24(h); return x >= WOCL[0] && x < WOCL[1]; };

/* ---------- Schlaf: Phasen einer Nacht ---------- */
// Stufen: 0 wach, 1 REM, 2 Stufe 1, 3 Stufe 2, 4 Tiefschlaf (Stufen 3 und 4, slow wave sleep)
const STAGES = [
  { k: 'wake', n: 'Awake', c: '#f5b84a' }, { k: 'rem', n: 'REM sleep', c: '#ff5f8f' }, { k: 'n1', n: 'Stage 1', c: '#8fb8ff' },
  { k: 'n2', n: 'Stage 2', c: '#4f7fe8' }, { k: 'sws', n: 'Deep sleep (3 + 4)', c: '#3b2fb0' },
];
// Hypnogramm für eine Schlafdauer dur (h): Zyklen von 90 min; früh viel Tiefschlaf, spät lange REM-Phasen.
// alcohol: weniger REM in der ersten Nachthälfte, unruhiger Schlaf und Aufwachen gegen Morgen.
// Rückgabe: Liste von Abschnitten { a, b (h ab Einschlafen), st }
function hypnogram(dur, o) {
  o = o || {};
  const segs = [], add = (len, st) => { if (len <= 0) return; const a = segs.length ? segs[segs.length - 1].b : 0; if (a >= dur) return; segs.push({ a, b: Math.min(dur, a + len), st }); };
  const n = Math.max(1, Math.ceil(dur / 1.5 - 0.01));
  for (let c = 0; c < n; c++) {
    const k = n > 1 ? c / (n - 1) : 0;                     // 0 im ersten Zyklus, 1 im letzten
    const rem = (o.alcohol && c < 2 ? 0.03 : 0.17 + 0.33 * k);     // REM: 10 min am Anfang, 30 min am Morgen
    const sws = o.alcohol && c >= 2 ? 0 : Math.max(0, 0.55 - 0.55 * k) * (o.alcohol && c < 2 ? 1.25 : 1); // Tiefschlaf vor allem früh
    const n1 = c === 0 ? 0.12 : 0.06;
    const n2 = Math.max(0.2, 1.5 - rem - sws - n1 - 0.06);
    add(n1, 2); add(n2 * 0.55, 3); add(sws, 4); add(n2 * 0.45, 3); add(0.06, 2); add(rem, 1);
    if (o.alcohol && c >= 2) add(0.12, 0);               // Aufwachen in der zweiten Nachthälfte
  }
  return segs;
}
// Stufe zur Zeit t (h nach dem Einschlafen)
function stageAt(segs, t) { for (const s of segs) if (t >= s.a && t < s.b) return s.st; return 0; }
// Anteile in Minuten je Stufe
function stageMinutes(segs) { const m = [0, 0, 0, 0, 0]; segs.forEach(s => { m[s.st] += (s.b - s.a) * 60; }); return m; }

/* ---------- Schlafguthaben (credit / debit) ---------- */
// 1 h Schlaf = 2 Punkte, 1 h wach = −1, höchstens 16. Unter null: Schlafschuld.
const CREDIT_MAX = 16;
// Verlauf über Stunden: blocks = [{ a, b, sleep: true }] in Stunden ab 0; start = Guthaben am Anfang
function creditCurve(blocks, start, H, step) {
  step = step || 0.25; let c = start == null ? CREDIT_MAX : start; const out = [];
  for (let t = 0; t <= H + 1e-9; t += step) {
    out.push([t, c]);
    const asleep = blocks.some(b => t >= b.a && t < b.b);
    c = asleep ? Math.min(CREDIT_MAX, c + 2 * step) : c - step;
  }
  return out;
}
const creditAt = (curve, t) => { for (let i = curve.length - 1; i >= 0; i--) if (curve[i][0] <= t + 1e-9) return curve[i][1]; return curve[0][1]; };

/* ---------- Wachheit während eines Diensttages ---------- */
// Zwei Kräfte: Schlafdruck (Guthaben) und innere Uhr. 0 … 100 %. Bei Schuld fällt die Wachheit stark ab.
function alertness(bodyH, credit) {
  const c = circAlert(bodyH);                                  // 0 … 1
  const s = credit >= 0 ? 0.35 + 0.65 * Math.min(1, credit / 10) : Math.max(0, 0.35 + credit * 0.07); // Schlafdruck
  return Math.round(Math.max(0, Math.min(1, 0.15 + 0.55 * s + 0.45 * c - 0.15)) * 100);
}

/* ---------- Zeitzonen und Jetlag ---------- */
// Winterzeit (Januar): Zürich UTC+1, New York UTC−5, Singapur UTC+8, Johannesburg UTC+2.
const PLACES = {
  ZRH: { n: 'Zürich', ll: [47.458, 8.548], utc: 1, tz: 'CET' },
  JFK: { n: 'New York', ll: [40.640, -73.779], utc: -5, tz: 'EST' },
  SIN: { n: 'Singapore', ll: [1.364, 103.991], utc: 8, tz: 'SGT' },
  JNB: { n: 'Johannesburg', ll: [-26.139, 28.246], utc: 2, tz: 'SAST' },
};
// Flüge: Abflug in Ortszeit, Blockzeit; Rückflug nach New York im Winter
const FLIGHTS = {
  west: { from: 'ZRH', to: 'JFK', dep: 13.0, block: 9.0, n: 'Zürich → New York', s: 'Westbound, 6 time zones, day flight' },
  east: { from: 'JFK', to: 'ZRH', dep: 18.5, block: 7.75, n: 'New York → Zürich', s: 'Eastbound, 6 time zones, overnight' },
  far: { from: 'ZRH', to: 'SIN', dep: 22.5, block: 12.0, n: 'Zürich → Singapore', s: 'Eastbound, 7 time zones, overnight' },
  south: { from: 'ZRH', to: 'JNB', dep: 23.0, block: 10.75, n: 'Zürich → Johannesburg', s: 'Southbound, 1 time zone, overnight' },
};
// Anpassung der inneren Uhr pro Tag (Kurs 040: westwärts etwa 1,5 h, ostwärts etwa 1 h)
const ADAPT = { west: 1.5, east: 1.0 };
function flightFacts(key) {
  const F = FLIGHTS[key], A = PLACES[F.from], B = PLACES[F.to];
  const shift = B.utc - A.utc;                     // + = ostwärts (Uhr vor), − = westwärts
  const dir = shift > 0 ? 'east' : shift < 0 ? 'west' : 'none';
  const depUTC = F.dep - A.utc, arrUTC = depUTC + F.block;
  const arrLocal = wrap24(arrUTC + B.utc), arrBody = wrap24(arrUTC + A.utc);   // innere Uhr noch auf Heimatzeit
  const rate = dir === 'none' ? 0 : ADAPT[dir], days = rate ? Math.abs(shift) / rate : 0;
  return { F, A, B, shift, dir, depUTC, arrUTC, arrLocal, arrBody, rate, days };
}
// Abstand innere Uhr – Ortszeit (h) d Tage nach der Ankunft; Vorzeichen wie shift
function lagAfter(fx, d) { const left = Math.max(0, Math.abs(fx.shift) - fx.rate * Math.max(0, d)); return Math.sign(fx.shift) * left; }

/* ---------- Alkohol ---------- */
// Einheit (UK): 10 ml reiner Alkohol ≈ 8 g. Eine Einheit hebt den Blutalkohol bei 75 kg um etwa 0,16 ‰ (Widmark, r 0,68);
// Aufnahme in etwa 45 min, Abbau fest 0,15 ‰ pro Stunde. Grenzen für die Besatzung: 0,2 ‰ und 8 h ohne Alkohol vor Dienstbeginn.
const DRINKS = {
  beer: { n: 'Beer', s: '500 ml, 5 %', u: 2.5 }, wine: { n: 'Wine', s: '250 ml, 13 %', u: 3.25 }, spirit: { n: 'Spirit', s: '25 ml, 40 %', u: 1 },
};
const PERMILLE_PER_UNIT = 0.16, ELIM = 0.15, BAC_LIMIT = 0.2, BOTTLE_H = 8, ABSORB_H = 0.75;
const units = (ml, pct) => ml * pct / 1000;
// Blutalkohol zur Zeit t (h, fortlaufend) bei Getränken [{ t, k }]
function bacCurve(drinks, t0, t1, step) {
  step = step || 0.05; const out = []; let bac = 0;
  for (let t = t0; t <= t1 + 1e-9; t += step) {
    let inflow = 0; for (const d of drinks) { const a = d.t, b = d.t + ABSORB_H; if (t >= a && t < b) inflow += DRINKS[d.k].u * PERMILLE_PER_UNIT / ABSORB_H; }
    bac = Math.max(0, bac + (inflow - (bac > 0 || inflow > 0 ? ELIM : 0)) * step);
    out.push([t, bac]);
  }
  return out;
}
function bacFacts(drinks, report) {
  const last = drinks.length ? Math.max(...drinks.map(d => d.t)) : -1e9, end = Math.max(report + 4, last + 14);
  const curve = bacCurve(drinks, drinks.length ? Math.min(...drinks.map(d => d.t)) - 0.5 : report - 10, end);
  const at = t => { let v = 0; for (const [x, y] of curve) { if (x > t + 1e-9) break; v = y; } return v; };
  let peak = [0, 0]; curve.forEach(p => { if (p[1] > peak[1]) peak = p; });
  const after = (lim) => { for (let i = curve.length - 1; i >= 0; i--) if (curve[i][1] > lim) return curve[Math.min(curve.length - 1, i + 1)][0]; return null; };
  const tLegal = after(BAC_LIMIT), tZero = after(0.005);
  const u = drinks.reduce((s, d) => s + DRINKS[d.k].u, 0);
  const bacRep = at(report), gap = report - (last + 0.25);           // letzter Schluck 15 min nach Beginn des Getränks
  return { curve, peak, tLegal, tZero, units: u, bacRep, gap, okBac: bacRep <= BAC_LIMIT, okGap: !drinks.length || gap >= BOTTLE_H, last: last + 0.25 };
}

/* ---------- Ausgabe für node ---------- */
if (typeof module !== 'undefined') module.exports = { NM_R, vOf, llOf, distNM, slerpLL, courseOf, sunVec, wrap24, hhmm, tempAt, circAlert, WOCL, inWocl, STAGES, hypnogram, stageAt, stageMinutes, CREDIT_MAX, creditCurve, creditAt, alertness, PLACES, FLIGHTS, ADAPT, flightFacts, lagAfter, DRINKS, PERMILLE_PER_UNIT, ELIM, BAC_LIMIT, BOTTLE_H, units, bacCurve, bacFacts };
