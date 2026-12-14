// Rechnungen (auch mit node prüfbar): Grosskreis, Wind, die Strecke Zürich–New York, Ausweichflughäfen, EDTO-Bereich
// (Schwelle, Einstieg, Ausstieg, Lücken), gleichzeitige Punkte (ETP/CP) zwischen zwei Flughäfen, Point of no return und der
// Treibstoff für den kritischen Fall. Lehrmodell: ein Langstrecken-Zweistrahler mit typischen, gerundeten Werten.
// Einheiten: Strecken in NM, Zeiten in Stunden, Geschwindigkeiten in kt, Treibstoff in Tonnen (t).
const NM_R = 3440.065, RAD = Math.PI / 180;

/* ---------- Flughäfen ---------- */
// ll: Breite, Länge (° Nord, ° Ost). rwy: längste Piste in m (gerundet). app: bestes Anflugverfahren.
// role: dep (Start), dest (Ziel), land (an Land unterwegs), ocean (Ausweichflughafen am oder im Atlantik)
const APS = [
  { id: 'LSZH', n: 'Zürich', ll: [47.4647, 8.5492], rwy: 3700, app: 'ILS CAT III', role: 'dep' },
  { id: 'LFPG', n: 'Paris-CDG', ll: [49.0097, 2.5479], rwy: 4215, app: 'ILS CAT III', role: 'land' },
  { id: 'EGLL', n: 'London Heathrow', ll: [51.4700, -0.4543], rwy: 3902, app: 'ILS CAT III', role: 'land' },
  { id: 'EINN', n: 'Shannon', ll: [52.7020, -8.9248], rwy: 3199, app: 'ILS CAT II', role: 'ocean' },
  { id: 'BIKF', n: 'Keflavík', ll: [63.9850, -22.6056], rwy: 3065, app: 'ILS CAT II', role: 'ocean' },
  { id: 'LPLA', n: 'Lajes (Azores)', ll: [38.7618, -27.0908], rwy: 3314, app: 'ILS CAT I', role: 'ocean' },
  { id: 'CYQX', n: 'Gander', ll: [48.9369, -54.5681], rwy: 3109, app: 'ILS CAT I', role: 'ocean' },
  { id: 'CYHZ', n: 'Halifax', ll: [44.8808, -63.5086], rwy: 3200, app: 'ILS CAT II', role: 'land' },
  { id: 'KBOS', n: 'Boston', ll: [42.3656, -71.0096], rwy: 3073, app: 'ILS CAT III', role: 'land' },
  { id: 'KJFK', n: 'New York JFK', ll: [40.6398, -73.7789], rwy: 4423, app: 'ILS CAT III', role: 'dest' },
];
const AP = Object.fromEntries(APS.map(a => [a.id, a]));

/* ---------- Flugzeug: Boeing 777-300ER, gerundete Lehrwerte (nicht aus dem Flughandbuch) ---------- */
// Szenarien für die Umleitung: TAS (kt), Flugfläche, Treibstofffluss (t/h), Warteschleife 15 min (t), Anflug und Landung (t)
const AC = {
  n: 'Boeing 777-300ER', len: 73.9, span: 64.8, mtow: 351.5, fuelMax: 145,
  tasCr: 482, flCr: 370, ffCr: 7.5, // Reiseflug M 0.84 auf FL 370 (ISA), 7,5 t/h
  oeiTAS: 410, // EDTO-Geschwindigkeit: Reisefahrt mit einem Triebwerk, ISA, Windstille (vom Betreiber festgelegt)
  cargoFire: 195, // längste Löschzeit im Frachtraum (min): Umleitung höchstens 195 − 15 = 180 min
  climbExtra: 2.5, taxi: 0.75, altFuel: 4.0, finalRes: 3.0, // Treibstoffplan: Mehrverbrauch im Steigflug, Rollen, Ausweichflughafen Boston, Endreserve 30 min
  SC: {
    normal: { n: 'Normal cruise', s: 'Both engines, FL 370', tas: 482, fl: 370, ff: 7.5, hold: 1.6, app: 0.75, desc: 120, oei: false },
    eng: { n: 'Engine failure', s: 'One engine, drift down to FL 220', tas: 410, fl: 220, ff: 5.75, hold: 1.4, app: 0.65, desc: 150, oei: true },
    dep: { n: 'Depressurisation', s: 'Both engines, FL 100', tas: 340, fl: 100, ff: 9.5, hold: 1.6, app: 0.75, desc: 40, oei: false },
    both: { n: 'Engine failure and depressurisation', s: 'One engine, FL 100', tas: 320, fl: 100, ff: 7.25, hold: 1.4, app: 0.65, desc: 40, oei: true },
  },
  APU: 0.3, // t/h, wenn die APU während der Umleitung laufen muss
};
const SC_KEYS = ['normal', 'eng', 'dep', 'both'];
const CRIT_KEYS = ['dep', 'both', 'eng']; // die drei Fälle der Critical-fuel-Rechnung

/* ---------- Kugel ---------- */
// Einheitsvektor wie in der 3D-Szene: x zu 0° N 0° O, y zum Nordpol, z zu 0° N 90° W
const vOf = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; };
const llOf = v => [Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD, Math.atan2(-v[2], v[0]) / RAD];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angOf = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot3(a, b))));
const distNM = (a, b) => angOf(vOf(a), vOf(b)) * NM_R;
// Punkt auf dem Grosskreis von a nach b, u = 0 … 1
function slerpLL(a, b, u) {
  const A = vOf(a), B = vOf(b), w = angOf(A, B);
  if (w < 1e-9) return a.slice();
  const s = Math.sin(w), k1 = Math.sin((1 - u) * w) / s, k2 = Math.sin(u * w) / s;
  return llOf([A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2]);
}
// Anfangskurs (rechtweisend, °) von a nach b
function courseOf(a, b) {
  const p1 = a[0] * RAD, p2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD;
  const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
const fmtLL = ll => Math.abs(ll[0]).toFixed(0) + '° ' + (ll[0] >= 0 ? 'N' : 'S') + ' ' + Math.abs(ll[1]).toFixed(0) + '° ' + (ll[1] >= 0 ? 'E' : 'W');

/* ---------- Wind ---------- */
// Grundgeschwindigkeit auf dem Kurs tr (°) mit der TAS tas, Wind aus wd (°) mit ws (kt). Gegenwindanteil, Seitenwind, Vorhaltewinkel.
function gsOf(tr, tas, wd, ws) {
  const a = (wd - tr) * RAD, hw = ws * Math.cos(a), xw = ws * Math.sin(a);
  if (Math.abs(xw) >= tas) return { gs: 0, hw, xw, wca: 90 };
  const wca = Math.asin(xw / tas);
  return { gs: tas * Math.cos(wca) - hw, hw, xw, wca: wca / RAD };
}
// Flugzeit (h) von a nach b auf dem Grosskreis mit Wind: in Stücken von höchstens 60 NM, jedes mit seinem eigenen Kurs
function legTime(a, b, tas, wd, ws) {
  const d = distNM(a, b); if (d < 1e-6) return { t: 0, d: 0, gs: tas };
  const n = Math.max(2, Math.ceil(d / 60)); let t = 0, p = a;
  for (let i = 1; i <= n; i++) {
    const q = slerpLL(a, b, i / n), g = gsOf(courseOf(p, q), tas, wd, ws).gs;
    if (g <= 1) return { t: Infinity, d, gs: 0 };
    t += d / n / g; p = q;
  }
  return { t, d, gs: d / t };
}

/* ---------- Strecke ---------- */
// Grosskreis LSZH → KJFK in N Stücken. s: Strecke ab Zürich (NM), tr: Kurs des Stücks ab diesem Punkt.
function makeRoute(N) {
  N = N || 400;
  const a = AP.LSZH.ll, b = AP.KJFK.ll, D = distNM(a, b), pts = [];
  for (let i = 0; i <= N; i++) pts.push({ i, s: D * i / N, ll: slerpLL(a, b, i / N) });
  for (let i = 0; i < N; i++) pts[i].tr = courseOf(pts[i].ll, pts[i + 1].ll);
  pts[N].tr = pts[N - 1].tr;
  return { D, N, pts, ds: D / N, a, b };
}
const ROUTE = makeRoute(400);
// Punkt auf der Strecke bei s NM (Breite/Länge)
function routeAt(s) { const u = Math.max(0, Math.min(1, s / ROUTE.D)); return slerpLL(ROUTE.a, ROUTE.b, u); }
// Kurs auf der Strecke bei s
function routeTr(s) { const i = Math.max(0, Math.min(ROUTE.N - 1, Math.floor(s / ROUTE.ds))); return ROUTE.pts[i].tr; }
// Zeiten entlang der Strecke: tOut[i] von Zürich bis Punkt i (vorwärts), tBack[i] von Punkt i zurück nach Zürich
function routeTimes(tas, wd, ws) {
  const P = ROUTE.pts, n = ROUTE.N, tOut = [0], tBack = [0];
  for (let i = 1; i <= n; i++) {
    const tr = P[i - 1].tr, go = gsOf(tr, tas, wd, ws).gs, back = gsOf((tr + 180) % 360, tas, wd, ws).gs;
    tOut.push(go > 1 ? tOut[i - 1] + ROUTE.ds / go : Infinity); tBack.push(back > 1 ? tBack[i - 1] + ROUTE.ds / back : Infinity);
  }
  return { tOut, tBack, total: tOut[n] };
}
// Wert eines Felds bei s (linear zwischen den Punkten)
function atS(arr, s) { const x = Math.max(0, Math.min(ROUTE.N, s / ROUTE.ds)), i = Math.min(ROUTE.N - 1, Math.floor(x)), u = x - i; return arr[i] + (arr[i + 1] - arr[i]) * u; }

/* ---------- EDTO: Schwelle, genehmigte Zeit, Einstieg und Ausstieg ---------- */
// ok: Menge der geeigneten Flughäfen (ids). appr: genehmigte Umleitungszeit in min (60 = ohne EDTO-Genehmigung).
// Distanzen bei Windstille und ISA mit der Reisefahrt mit einem Triebwerk (CAT.OP.MPA.140, AMC 20-6).
function coverage(ok, appr) {
  const thr = AC.oeiTAS, rule = AC.oeiTAS * appr / 60, P = ROUTE.pts, list = APS.filter(a => ok.has(a.id));
  const near = P.map(p => { let best = null; for (const a of list) { const d = distNM(p.ll, a.ll); if (!best || d < best.d) best = { id: a.id, d }; } return best || { id: null, d: Infinity }; });
  let entry = null, exit = null, max = { d: 0, s: 0, id: null }; const gaps = [];
  near.forEach((n, i) => {
    if (n.d > thr) { if (entry === null) entry = i; exit = i; }
    if (n.d > max.d) max = { d: n.d, s: P[i].s, id: n.id, i };
    if (n.d > rule) { const g = gaps[gaps.length - 1]; if (g && g.i1 === i - 1) g.i1 = i; else gaps.push({ i0: i, i1: i }); }
  });
  // genauer: Einstieg und Ausstieg zwischen zwei Punkten einpassen
  const cross = (i, lim) => { if (i <= 0 || i >= P.length) return P[Math.max(0, Math.min(P.length - 1, i))].s; const a = near[i - 1].d, b = near[i].d; return P[i - 1].s + (lim - a) / (b - a || 1) * ROUTE.ds; };
  const sEntry = entry === null ? null : cross(entry, thr), sExit = exit === null ? null : cross(exit + 1, thr);
  // Ausweichflughäfen im EDTO-Abschnitt: der jeweils nächste, in der Reihenfolge entlang der Strecke
  const seq = [];
  if (entry !== null) for (let i = Math.max(0, entry - 1); i <= Math.min(P.length - 1, exit + 1); i++) { const id = near[i].id; if (id && seq[seq.length - 1] !== id) seq.push(id); }
  // Ausweichflughäfen vor und nach dem EDTO-Abschnitt dazunehmen, wenn sie schon die nächsten waren (Paare für ETPs)
  return { thr, rule, appr, near, sEntry, sExit, max, gaps: gaps.map(g => ({ s0: P[g.i0].s, s1: P[g.i1].s })), ok: gaps.length === 0, seq, edto: entry !== null };
}

/* ---------- ETP / Critical point zwischen zwei Flughäfen ---------- */
// Zeit von Punkt ll zum Flughafen id mit Szenario sc (TAS) und Wind. Für Zürich und New York: entlang der Strecke (derselbe Grosskreis).
const timeTo = (ll, id, tas, wd, ws) => legTime(ll, AP[id].ll, tas, wd, ws);
// Punkt auf der Strecke, von dem aus A und B gleich weit in der Zeit sind (A liegt hinten, B vorne). sc: Szenario.
function etp(idA, idB, sc, wd, ws) {
  const tas = AC.SC[sc].tas, P = ROUTE.pts;
  const f = s => { const ll = routeAt(s), a = timeTo(ll, idA, tas, wd, ws), b = timeTo(ll, idB, tas, wd, ws); return { v: a.t - b.t, a, b, ll }; };
  // Vorzeichenwechsel suchen (vorne: A weit weg, B nah: v > 0), dann halbieren
  let lo = null, hi = null, prev = f(0);
  for (let i = 1; i <= ROUTE.N; i += 4) { const s = P[Math.min(ROUTE.N, i)].s, c = f(s); if (prev.v <= 0 && c.v > 0) { lo = s - ROUTE.ds * 4; hi = s; break; } prev = c; }
  if (lo === null) return null;
  lo = Math.max(0, lo);
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(m).v > 0) hi = m; else lo = m; }
  const s = (lo + hi) / 2, r = f(s);
  // in Windstille zum Vergleich
  return { s, ll: r.ll, A: idA, B: idB, sc, dA: r.a.d, dB: r.b.d, tA: r.a.t, tB: r.b.t, gsA: r.a.gs, gsB: r.b.gs, tas };
}
// Lehrbuchformel für zwei Punkte auf derselben Linie: Abstand vom Start = D × H ÷ (O + H)
const etpFormula = (D, O, H) => D * H / (O + H);

/* ---------- Point of no return ---------- */
// fob: Treibstoff an Bord beim Start (t), res: Reserve, die bei der Rückkehr übrig bleiben muss (t). Normale Reisefahrt, Rückkehr nach Zürich.
function pnr(fob, res, wd, ws) {
  const ff = AC.ffCr, E = Math.max(0, (fob - AC.taxi - AC.climbExtra - res) / ff), RT = routeTimes(AC.tasCr, wd, ws);
  const sum = i => RT.tOut[i] + RT.tBack[i];
  let i = 0; while (i < ROUTE.N && sum(i + 1) <= E) i++;
  let s;
  if (i >= ROUTE.N) s = ROUTE.D; else { const a = sum(i), b = sum(i + 1); s = ROUTE.pts[i].s + (E - a) / (b - a || 1) * ROUTE.ds; }
  const tOut = atS(RT.tOut, s), tBack = atS(RT.tBack, s), O = s / (tOut || 1), H = s / (tBack || 1);
  return { E, s, ll: routeAt(s), tOut, tBack, O, H, beyond: i >= ROUTE.N, fuelOut: tOut * ff };
}
// Lehrbuchformel: Strecke zum PNR = E × O × H ÷ (O + H), Zeit zum PNR = E × H ÷ (O + H)
const pnrFormula = (E, O, H) => ({ d: E * O * H / (O + H), t: E * H / (O + H) });

/* ---------- Treibstoff ---------- */
// Normaler Treibstoffplan Zürich–New York (Operational flight plan, vereinfacht)
function fuelPlan(wd, ws, extra) {
  const RT = routeTimes(AC.tasCr, wd, ws), trip = AC.climbExtra + RT.total * AC.ffCr, cont = 0.05 * trip;
  const rows = { taxi: AC.taxi, trip, cont, alt: AC.altFuel, fres: AC.finalRes, extra: extra || 0 };
  const tof = trip + cont + AC.altFuel + AC.finalRes + (extra || 0);
  return { RT, rows, trip, tof, block: tof + AC.taxi, tTrip: RT.total };
}
// Geplanter Treibstoff an Bord bei s NM (normaler Flug)
const fuelAt = (plan, s) => plan.tof - AC.climbExtra * Math.min(1, s / 150) - atS(plan.RT.tOut, s) * AC.ffCr;
// Treibstoff für den kritischen Fall ab dem Punkt ll zum Flughafen id: Umleitung + 5 % + Vereisung + 15 min Warten + Anflug + APU
function critFuel(ll, id, sc, wd, ws, o) {
  o = o || {}; const c = AC.SC[sc], lt = timeTo(ll, id, c.tas, wd, ws), div = lt.t * c.ff;
  const r = { div, cont: 0.05 * div, ice: o.ice ? 0.1 * div : 0, hold: c.hold, app: c.app, apu: o.apu ? AC.APU * (lt.t + 0.5) : 0 };
  r.total = r.div + r.cont + r.ice + r.hold + r.app + r.apu;
  return Object.assign(r, { t: lt.t, d: lt.d, gs: lt.gs, sc, id });
}
// Alle ETPs der EDTO-Strecke (zwischen aufeinanderfolgenden Ausweichflughäfen) mit dem kritischen Treibstoff je Fall
function edtoFuel(cov, wd, ws, o, extra) {
  const plan = fuelPlan(wd, ws, extra), out = [];
  for (let k = 0; k + 1 < cov.seq.length; k++) {
    const A = cov.seq[k], B = cov.seq[k + 1], cases = {};
    let worst = null;
    for (const sc of CRIT_KEYS) {
      const e = etp(A, B, sc, wd, ws); if (!e) continue;
      // in Flugrichtung weiter zum Flughafen B (gleich lange wie zurück nach A)
      const f = critFuel(e.ll, B, sc, wd, ws, o), have = fuelAt(plan, e.s);
      cases[sc] = { e, f, have };
      if (!worst || f.total - have > worst.f.total - worst.have) worst = cases[sc];
    }
    out.push({ A, B, cases, worst });
  }
  let need = 0; for (const p of out) if (p.worst) need = Math.max(need, p.worst.f.total - p.worst.have);
  return { plan, pairs: out, extra: Math.max(0, need) };
}

if (typeof module !== 'undefined') module.exports = { NM_R, APS, AP, AC, SC_KEYS, CRIT_KEYS, vOf, llOf, distNM, slerpLL, courseOf, gsOf, legTime, ROUTE, routeAt, routeTr, routeTimes, atS, coverage, etp, etpFormula, pnr, pnrFormula, fuelPlan, fuelAt, critFuel, edtoFuel, fmtLL };
