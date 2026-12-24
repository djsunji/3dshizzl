// Rechenkern des Flugdurchführungsplans (OFP), auch mit node prüfbar: Strecke, Wind, Temperatur, Flug als Zeitreihe, Treibstoff,
// Massen, Korrekturtabelle, Sicherheitshöhen. Flug, Namen der Wegpunkte, Wind und Leistungswerte sind Lehrwerte.
const RAD = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), li = (a, b, u) => a + (b - a) * u, w360 = v => ((v % 360) + 360) % 360, w180 = v => w360(v + 180) - 180;
const FLT = { no: 'RDY624', reg: 'HB-RDE', type: 'E195-E2', date: '12JAN27', off: 600, taxi: 12, fl: 380, mach: 0.78, ci: 25, sta: 710, on: 6 };   // Zeiten in Minuten UTC
const LIM = { mzfw: 51850, mtow: 61500, mlw: 54000 }, ZFW = 47800, TAXI = 200, EXTRA = 300, HOLD = 29;   // kg, HOLD in kg/min auf 1500 ft
// Wegpunkte: Name, Breite, Länge, Luftstrasse dorthin
const WPT = [['LSZH', 47.458, 8.548, ''], ['KEPOL', 46.92, 7.68, 'SID'], ['MOBLA', 46.27, 6.7, 'Z57'], ['SIRVA', 45.12, 5.42, 'UN85'], ['RODAN', 44.08, 4.72, 'UN85'], ['KAMAR', 43.2, 4.05, 'UM12'], ['GULFO', 42.33, 3.3, 'UM12'], ['BARSO', 41.3, 2.25, 'UM12'], ['EBRON', 40.55, 1.05, 'UM12'], ['KASTO', 39.95, 0.12, 'STAR'], ['LEVC', 39.489, -0.482, 'APP']];
const ALT = [['LEVC', 39.489, -0.482, ''], ['XATIO', 38.93, -0.72, 'DCT'], ['LEAL', 38.282, -0.558, 'DCT']];
const varE = lon => 1.5 + (lon + 0.5) * 0.24;                              // Ortsmissweisung in Grad Ost
function dist(a, b) { const p = a[1] * RAD, q = b[1] * RAD, s = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin((b[2] - a[2]) * RAD / 2) ** 2; return 2 * Math.asin(Math.sqrt(s)) * 3440.065; }
function route(W) {
  const L = [], c = [0]; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i], d = dist(a, b), tt = w360(Math.atan2((b[2] - a[2]) * Math.cos((a[1] + b[1]) / 2 * RAD), b[1] - a[1]) / RAD); L.push({ a, b, d, tt }); c.push(c[i - 1] + d); }
  const D = c[c.length - 1]; return { W, L, c, D, leg(d) { let i = 0; while (i < L.length - 1 && d > c[i + 1]) i++; return i; }, pos(d) { const i = this.leg(d), u = cl((d - c[i]) / L[i].d, 0, 1); return [li(L[i].a[1], L[i].b[1], u), li(L[i].a[2], L[i].b[2], u), L[i].tt]; } };
}
const MAIN = route(WPT), DIV = route(ALT);
/* ---------- Wetter: Westwind im Norden, Strahlstrom aus Nordwest über der Rhone, schwacher Wind in Spanien ---------- */
const WX = [[47.6, 262, 50, 2], [46.4, 280, 72, 1], [45.2, 312, 104, -2], [43.8, 332, 112, -4], [42.4, 342, 84, -2], [41.2, 344, 52, 1], [39.4, 335, 26, 4], [38, 330, 20, 4]];
function air(lat, fl) {
  let i = 0; while (i < WX.length - 2 && lat < WX[i + 1][0]) i++; const a = WX[i], b = WX[i + 1], u = cl((a[0] - lat) / (a[0] - b[0]), 0, 1), k = Math.exp(-(((fl - 350) / 190) ** 2));
  const isa = Math.max(-56.5, 15 - 1.98 * fl / 10), dev = li(a[3], b[3], u) * cl(fl / 200, 0.4, 1); return { dir: li(a[1], b[1], u) + (fl - 380) * 0.03, kt: li(a[2], b[2], u) * k + 3, dev, oat: isa + dev };
}
// Winddreieck: Weg über Grund und Vorhaltewinkel
function gsOf(tas, tt, dir, kt) { const a = (dir - tt) * RAD, x = kt * Math.sin(a), wca = Math.asin(cl(x / tas, -1, 1)); return { gs: tas * Math.cos(wca) - kt * Math.cos(a), wca: wca / RAD, head: kt * Math.cos(a), cross: x }; }
const tasOf = (fl, oat, mach, near) => Math.min((fl < 100 ? 250 : 290) * (1 + 0.0019 * fl), mach * 38.967 * Math.sqrt(oat + 273.15), near < 5 ? 145 + near * 4 : near < 14 ? 165 + (near - 5) * 9 : 999);
const OPT = 385, perNM = (fl, m) => { const x = (OPT - fl) / 10; return 4.3 * Math.pow(m / 52000, 0.75) * (1 + (x > 0 ? 0.0024 * x * x + 0.0035 * x : 0.012 * x * x)); };
/* ---------- Flug als Zeitreihe (t in Minuten ab dem Start) ---------- */
// o: { R, zfw, tof, fl, dw: zusätzlicher Gegenwind, leak: kg/min, leakAt: NM, lvlAt }
function run(o) {
  const R = o.R || MAIN, fc = o.fl || FLT.fl, D = R.D, dt = 0.05, dDes = (fc * 100 - 1500) / 318 + 6, out = { T: [], D: [], FL: [], F: [], GS: [], TAS: [], USED: [], R, len: D, fc, end: 0, toc: 0, tod: 0 };
  let t = 0, d = 0, fl = 1, used = 0, leak = 0, n = 0, nam = 0; const tof = o.tof, m = () => o.zfw + tof - used - leak; let ph = 0;
  for (; n < 20000; n++) {
    if (ph === 0 && fl >= fc) { ph = 1; out.toc = d; out.tToc = t; } if (ph < 2 && d >= D - dDes) { ph = 2; out.tod = d; out.tTod = t; }
    const p = R.pos(d), A = air(p[0], fl), tas = tasOf(fl, A.oat, FLT.mach, ph === 2 ? D - d : 99), g = gsOf(tas, p[2], A.dir, A.kt), gs = g.gs - (o.dw || 0) * cl(fl / 200, 0, 1);
    if (n % 4 === 0) { out.T.push(t); out.D.push(d); out.FL.push(fl); out.F.push(tof - used - leak); out.GS.push(gs); out.TAS.push(tas); out.USED.push(used); }
    if (d >= D) break; const h = Math.min(dt, (D - d) / gs * 60 + 1e-4), mm = m() / 52000;
    let b = ph === 0 ? (78 - fl * 0.085) * mm : ph === 1 ? perNM(fl, m()) * tas / 60 : fl > 100 ? 8 : D - d < 12 ? 27 : 17;
    used += b * h; if (o.leak && d > (o.leakAt || 0)) leak += o.leak * h; if (ph === 0) fl = Math.min(fc, fl + (3000 - fl * 5) / mm * h / 100); else if (ph === 2) fl = cl((D - d - 6) * 3.18 + 15, D - d < 6 ? 0.5 + (D - d) * 2.4 : 15, fl);
    d += gs / 60 * h; nam += tas / 60 * h; t += h;
  }
  const z = out.T.length; if (out.D[z - 1] < D - 1e-6) { out.T.push(t); out.D.push(D); out.FL.push(0.5); out.F.push(tof - used - leak); out.GS.push(145); out.TAS.push(145); out.USED.push(used); }
  out.end = t; out.burn = used; out.leak = leak; out.nam = nam; return out;
}
function find(A, v) { let a = 0, b = A.length - 1; if (v <= A[0]) return 0; if (v >= A[b]) return b; while (b - a > 1) { const m = (a + b) >> 1; if (A[m] <= v) a = m; else b = m; } return a + (v - A[a]) / Math.max(1e-9, A[b] - A[a]); }
function sample(r, f) { const i = Math.min(r.T.length - 2, Math.floor(f)), u = f - i, m = K => li(r[K][i], r[K][i + 1], u); return { t: m('T'), d: m('D'), fl: m('FL'), fob: m('F'), gs: m('GS'), tas: m('TAS'), used: m('USED') }; }
const atT = (r, t) => sample(r, find(r.T, t)), atD = (r, d) => sample(r, find(r.D, d));
/* ---------- Höhen: 10 NM beidseits, 1000 ft Abstand, über 5000 ft Gelände 2000 ft (Gipfel aus der Landeskarte ergänzt) ---------- */
const PEAKS = [['Finsteraarhorn', 46.537, 8.126, 4274], ['Grand Combin', 45.937, 7.299, 4314], ['Mont Blanc', 45.833, 6.865, 4808], ['Dents du Midi', 46.161, 6.923, 3257], ['La Tournette', 45.828, 6.286, 2351], ['Wildstrubel', 46.4, 7.528, 3243], ['Diablerets', 46.304, 7.189, 3210], ['Pointe Percée', 45.955, 6.556, 2750], ['Barre des Écrins', 44.922, 6.36, 4102], ['Chamechaude', 45.288, 5.788, 2082], ['Grand Veymont', 44.87, 5.526, 2341], ['Mont Ventoux', 44.174, 5.279, 1912], ['Mont Aigoual', 44.121, 3.581, 1565], ['Turó de l’Home', 41.775, 2.438, 1706], ['Mont Caro', 40.803, 0.343, 1441], ['Penyagolosa', 40.222, -0.35, 1813]];
function offTrack(q, a, b) { const k = Math.cos(q[0] * RAD), ax = a[2] * k, bx = b[2] * k, x = q[1] * k, u = cl(((x - ax) * (bx - ax) + (q[0] - a[1]) * (b[1] - a[1])) / ((bx - ax) ** 2 + (b[1] - a[1]) ** 2), 0, 1); return Math.hypot(x - li(ax, bx, u), q[0] - li(a[1], b[1], u)) * 60; }
function mora(a, b, hM) {
  let top = 0, name = ''; for (const p of PEAKS) if (offTrack([p[1], p[2]], a, b) <= 10 && p[3] > top) { top = p[3]; name = p[0]; }
  if (hM) for (let la = Math.min(a[1], b[1]) - 0.2; la <= Math.max(a[1], b[1]) + 0.2; la += 0.04) for (let lo = Math.min(a[2], b[2]) - 0.3; lo <= Math.max(a[2], b[2]) + 0.3; lo += 0.05) if (offTrack([la, lo], a, b) <= 10) { const h = hM(la, lo); if (h > top) { top = h; name = ''; } }
  const ft = top / 0.3048; return { ft: Math.max(2000, Math.ceil((ft + (ft > 5000 ? 2000 : 1000)) / 100) * 100), top: ft, name };
}
/* ---------- Der Plan ---------- */
const r10 = v => Math.round(v / 10) * 10, up10 = v => Math.ceil(v / 10) * 10;
// Fertige Treibstoffrechnung: Der Bedarf hängt von der Masse ab, deshalb drei Durchgänge
function plan(o) {
  o = Object.assign({ zfw: ZFW, fl: FLT.fl, extra: EXTRA }, o); let tof = 5400, m, dv, F;
  for (let k = 0; k < 6; k++) {
    m = run({ zfw: o.zfw, tof, fl: o.fl }); const trip = r10(m.burn); dv = run({ R: DIV, zfw: o.zfw, tof: Math.max(1200, tof - trip), fl: 140 }); const alt = up10(dv.burn + 110), frf = 30 * HOLD, c5 = 0.05 * trip, c = up10(Math.max(c5, 5 * HOLD));
    F = { taxi: TAXI, trip, cont: c, alt, frf, min: trip + c + alt + frf, extra: o.extra, tof: trip + c + alt + frf + o.extra }; F.block = F.tof + TAXI; if (F.tof === tof) break; tof = F.tof;
  }
  F.tTrip = Math.round(m.end); F.tCont = Math.round(F.cont / 34); F.tAlt = Math.round(dv.end) + 3; F.tFrf = 30; F.tExtra = Math.round(o.extra / HOLD);
  return { o, F, m, dv, tow: o.zfw + F.tof, lw: o.zfw + F.tof - F.trip, zfw: o.zfw, ld: F.tof - F.trip, rows: rowsOf(m, null), alt: rowsOf(dv, F.tof - F.trip) };
}
// Zeilen des Streckenteils: Werte der Teilstrecke bis zu diesem Punkt und Werte am Punkt. TOC, TOD und FIR-Grenzen sind eigene Zeilen
const FIRS = [['LFMM', 2], ['LECB', 6]];
function rowsOf(r, fob0) {
  const R = r.R, P = R.W.map((w, i) => ({ n: w[0], awy: w[3], d: R.c[i], w: i })); if (R === MAIN) { P.push({ n: 'TOC', d: r.toc, x: 1 }, { n: 'TOD', d: r.tod, x: 1 }); } P.sort((a, b) => a.d - b.d);
  let pt = 0, pd = 0, prev = null; return P.map((p, i) => {
    const s = atD(r, p.d), T0 = Math.round(s.t), Dd = Math.round(p.d), i0 = R.leg(prev === null ? 0 : (prev + p.d) / 2), q = { n: p.n, x: p.x, w: p.w, d: p.d, acc: T0, eet: T0 - pt, dist: Dd - pd, rem: Math.round(R.D) - Dd, fl: Math.round(s.fl), fob: r10(s.fob - (fob0 ? 110 : 0)), t: s.t, awy: p.x ? R.L[i0].b[3] : p.awy };
    if (R === MAIN) { const f = FIRS.find(k => k[1] === p.w); if (f) q.fir = f[0]; }
    if (i) { const a = find(r.D, prev), b = find(r.D, p.d), mid = (prev + p.d) / 2, g = R.pos(mid), A = air(g[0], sample(r, find(r.D, mid)).fl); let nam = 0, tm = sample(r, b).t - sample(r, a).t; for (let k = 0; k < 40; k++) nam += sample(r, a + (b - a) * (k + 0.5) / 40).tas / 40; const gs = (p.d - prev) / tm * 60, ab = air(R.pos(p.d)[0], s.fl), hi = air(g[0], 390), lo = air(g[0], 370); q.tas = Math.round(nam); q.gs = Math.round(gs); q.wc = q.gs - q.tas; q.dir = Math.round(w360(A.dir) / 5) * 5 || 360; q.kt = Math.round(A.kt); q.oat = Math.round(ab.oat); q.dev = Math.round(ab.dev); q.tt = Math.round(g[2]); q.mt = Math.round(w360(g[2] - varE(g[1]))); q.sr = shear(g[0], sample(r, find(r.D, mid)).fl); void hi; void lo; q.mid = mid; }
    pt = T0; pd = Dd; prev = p.d; return q;
  });
}
// Windscherung: Vektorunterschied des Winds in Knoten je 1000 ft
function shear(lat, fl) { const a = air(lat, fl + 15), b = air(lat, fl - 15), v = A => [A.kt * Math.sin(A.dir * RAD), A.kt * Math.cos(A.dir * RAD)], p = v(a), q = v(b), base = Math.hypot(p[0] - q[0], p[1] - q[1]) / 3; return Math.round(base + 4.2 * Math.exp(-(((lat - 44.6) / 0.75) ** 2)) * cl(fl / 300, 0, 1)); }
const clk = m => { const r = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0'); }, hm = m => { const r = Math.round(m); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
const WC = v => (v < 0 ? 'M' : 'P') + String(Math.abs(Math.round(v))).padStart(3, '0');
const P0 = plan(), ALTFL = [360, 340].map(fl => ({ fl, p: plan({ fl }) })), HEAVY = plan({ zfw: ZFW + 1000 }), LIGHT = plan({ zfw: ZFW - 1000 }), TO = FLT.off + FLT.taxi;
const COR = { up: HEAVY.F.trip - P0.F.trip, dn: LIGHT.F.trip - P0.F.trip, fl: ALTFL.map(a => ({ fl: a.fl, kg: a.p.F.trip - P0.F.trip, min: a.p.F.tTrip - P0.F.tTrip })) };
const AVG = { gd: Math.round(MAIN.D), nam: Math.round(P0.m.nam), wc: Math.round((MAIN.D - P0.m.nam) / P0.m.end * 60), dev: Math.round(P0.rows.filter(r => r.fl === FLT.fl && r.dev !== undefined).reduce((s, r, _, A) => s + r.dev / A.length, 0)) };
/* ---------- Der wirkliche Flug: fünf Tage ---------- */
const DAYS = {
  plan: { n: 'As planned', s: 'Wind and level as in the plan' },
  wind: { n: 'More headwind', s: 'The jet lies further south: 40 kt less ground speed', dw: 40 },
  low: { n: 'Only FL340', s: 'Other traffic: ATC keeps you 4,000 ft lower', fl: 340 },
  leak: { n: 'Fuel is missing', s: 'Times as planned, but less fuel at every check', leak: 18, leakAt: 175 },
  late: { n: 'Late and heavier', s: '15 minutes late, 1,000 kg more load, same fuel', late: 15, dz: 1000 },
};
const RUNS = {}; function dayRun(k) { if (!RUNS[k]) { const d = DAYS[k]; const r = run({ zfw: ZFW + (d.dz || 0), tof: P0.F.tof, fl: d.fl || FLT.fl, dw: d.dw, leak: d.leak, leakAt: d.leakAt }); r.to = TO + (d.late || 0); r.x = P0.rows.map(q => { const s = q.n === 'TOC' ? atD(r, r.toc) : q.n === 'TOD' ? atD(r, r.tod) : atD(r, q.d); return { t: s.t, clock: Math.round(r.to + s.t), fob: r10(s.fob), used: r10(s.used), d: s.d }; }); RUNS[k] = r; } return RUNS[k]; }
// Fuel check an Zeile i: Vergleich mit dem Plan und Erwartung bei der Landung
function check(k, i) { const r = dayRun(k), a = r.x[i], p = P0.rows[i], dF = a.fob - p.fob, dT = a.clock - (r.to + p.acc); return { dF, dT, land: P0.ld + dF, sum: a.fob + a.used, tof: P0.F.tof, need: P0.F.alt + P0.F.frf }; }
if (typeof module !== 'undefined') module.exports = { FLT, LIM, ZFW, WPT, ALT, MAIN, DIV, WX, air, gsOf, run, atT, atD, mora, plan, P0, COR, AVG, DAYS, dayRun, check, clk, hm, WC, shear, dist, HOLD, varE, TO, offTrack, PEAKS };
