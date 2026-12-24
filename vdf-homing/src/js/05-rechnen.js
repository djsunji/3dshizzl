// Rechenkern des Modells «VDF & Homing» (auch mit node prüfbar, siehe ../pruefen.js): Peilantennen (Doppler-Kreis und Adcock) aus der
// Summe aller ankommenden Wellen, Q-Codes, Klassen, Sichtlinie, Standort aus mehreren Peilungen, Heimflüge mit Wind, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Intern sind Richtungen rechtweisend.
const NMK = 1.852, FTK = 0.0003048, KT = 0.514444, G0 = 9.80665, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Flugplatz und Peilstation ---------- */
// Waldau (erfunden, aus vor/): Piste 09/27, 2,600 m, 1,400 ft. Der Peiler steht 300 m westlich des Pistenendes.
const THR_FT = 1400, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const VAR = 3;                                               // Missweisung 3° Ost
const STN = { x: -1.6, z: -0.27, f: 120.15 };
STN.lam = 299.792458 / STN.f;                                // Wellenlänge rund 2.5 m
const NRING = 16, RING_D = 3, ADC_D = 0.6;                   // Doppler-Kreis: Antennen, Durchmesser (m); Adcock: Abstand der Paare (m)
const NOBRG = 70;                                            // ab diesem Höhenwinkel «No bearing» (Lernwert)

const slant = (p, q) => Math.hypot(p.x - q.x, p.z - q.z, (p.ft - (q.ft === undefined ? THR_FT : q.ft)) * FTK);
const hDist = p => Math.hypot(p.x - STN.x, p.z - STN.z);
const brgFrom = (s, p) => w360(Math.atan2(p.x - s.x, -(p.z - s.z)) / D2R);
const brgTrue = p => brgFrom(STN, p);
const elev = p => Math.atan2((p.ft - THR_FT) * FTK, hDist(p)) / D2R;
const onRadial = (mag, nm, ft) => { const d = dirT(mag + VAR); return { x: STN.x + d.x * nm * NMK, z: STN.z + d.z * nm * NMK, ft }; };
const rangeNm = (h1, h2) => 1.23 * (Math.sqrt(Math.max(0, h1)) + Math.sqrt(Math.max(0, h2)));   // Fuss, NM
// Die vier Q-Codes aus der rechtweisenden Peilung ab Station
const codes = (qte, v) => ({ qte: w360(qte), qdr: w360(qte - (v === undefined ? VAR : v)), quj: w360(qte + 180), qdm: w360(qte + 180 - (v === undefined ? VAR : v)) });
const CLS = { A: 2, B: 5, C: 10, D: 20 }, POSCLS = { A: 5, B: 20, C: 50 };
const clsOf = e => (e <= 2 ? 'A' : e <= 5 ? 'B' : e <= 10 ? 'C' : 'D');

/* ---------- Peilantennen ---------- */
// W: Wellen [{ b: Richtung zur Quelle (rechtweisend), a: Stärke, ph: Phase (rad), el: Höhenwinkel }]. Feld an der Stelle e m östlich, n m nördlich.
function field(W, e, n) { let r = 0, i = 0; for (const w of W) { const f = (w.ph || 0) + 2 * Math.PI / STN.lam * Math.cos((w.el || 0) * D2R) * (e * Math.sin(w.b * D2R) + n * Math.cos(w.b * D2R)); r += w.a * Math.cos(f); i += w.a * Math.sin(f); } return [r, i]; }
const wrap = f => Math.atan2(Math.sin(f), Math.cos(f));
// Doppler: die Antennen werden der Reihe nach abgefragt. Phasenschritt von Antenne zu Antenne = Frequenz der scheinbar kreisenden Antenne.
// Grundschwingung der aufsummierten Phase: ihre Spitze zeigt zur Quelle.
function ringDf(W) {
  const P = [], N = NRING; for (let k = 0; k < N; k++) { const a = k / N * 2 * Math.PI, f = field(W, Math.sin(a) * RING_D / 2, Math.cos(a) * RING_D / 2); P.push(Math.atan2(f[1], f[0])); }
  const step = P.map((p, k) => wrap(P[(k + 1) % N] - p)); let s = 0, c = 0, q = 0; const ph = [0]; for (let k = 0; k < N; k++) { q += step[k]; ph.push(q); } const lk = q / N;
  for (let k = 0; k < N; k++) { const a = k / N * 2 * Math.PI, v = ph[k] - lk * k; s += v * Math.sin(a); c += v * Math.cos(a); }
  return { b: w360(Math.atan2(s, c) / D2R), step, amp: Math.hypot(s, c) * 2 / N };
}
// Adcock: Spannungsunterschied der Paare Nord–Süd und Ost–West, bezogen auf die Mittelantenne (ohne sie: 180° zweideutig)
function adcDf(W) {
  const h = ADC_D / 2, n = field(W, 0, h), s = field(W, 0, -h), e = field(W, h, 0), w = field(W, -h, 0), o = field(W, 0, 0), m = o[0] * o[0] + o[1] * o[1] || 1e-9;
  const im = d => clampN((d[1] * o[0] - d[0] * o[1]) / m / 2, -1, 1), vn = im([n[0] - s[0], n[1] - s[1]]), ve = im([e[0] - w[0], e[1] - w[1]]);
  return { b: w360(Math.atan2(Math.asin(ve), Math.asin(vn)) / D2R), vn, ve };
}
const dfOf = (ant, W) => (ant === 'adc' ? adcDf(W) : ringDf(W));

/* ---------- Echo ---------- */
// Hindernis als Punktstreuer: Lage (km), Höhe (ft), L = Stärke (Lernwert, km)
const at0 = (brg, km) => { const d = dirT(brg); return { x: STN.x + d.x * km, z: STN.z + d.z * km }; };
const OBST = {
  none: null,
  turbine: Object.assign({ n: 'Wind turbine', ft: THR_FT + 400, L: 0.2 }, at0(20, 1.4)),
  hangar: { n: 'Hangars', ft: THR_FT + 30, L: 0.09, x: -0.86, z: -0.292 },
};
function echoGeo(ob, p) {
  const o = OBST[ob]; if (!o) return null;
  const r0 = slant(p, STN), r1 = Math.hypot(o.x - STN.x, o.z - STN.z), r2 = Math.max(0.05, slant(p, o));
  return { rho: Math.min(0.5, o.L * r0 / (r1 * r2)), psi: w360(2 * Math.PI * (r1 + r2 - r0) * 1000 / STN.lam / D2R) * D2R, b: brgTrue(o) };
}
const pol = bank => Math.max(0.12, Math.cos(bank * D2R));     // senkrechte Antenne in Schräglage: weniger senkrechtes Feld
// grösster möglicher Fehler an diesem Ort (über alle Gangunterschiede)
function echoMax(ant, g, b, k) { if (!g) return 0; let m = 0; for (let i = 0; i < 12; i++) m = Math.max(m, Math.abs(w180(dfOf(ant, [{ b, a: k || 1 }, { b: g.b, a: g.rho, ph: i / 6 * Math.PI }]).b - b))); return m; }

/* ---------- Empfang ---------- */
// E: { ant, obst, oth: anderes Flugzeug { x, z, ft } }, p: { x, z, ft, bank }, t: Zeit (s), los: Sicht zur Station, tx: Sendetaste gedrückt
function receive0(E, p, t, los, tx) {
  const th = brgTrue(p), el = elev(p), a0 = pol(p.bank || 0), W = [{ b: th, a: a0, el }], g = echoGeo(E.obst, p); let two = 0;
  if (g) W.push({ b: g.b, a: g.rho, ph: g.psi });
  if (E.oth) { two = slant(p, STN) / slant(E.oth, STN); W.push({ b: brgTrue(E.oth), a: two, ph: t * 2.3 }); }
  const d = dfOf(E.ant, W); let b = d.b; const wob = sst(45, NOBRG, el); b += wob * 16 * (0.6 * Math.sin(t * 0.8) + 0.4 * Math.sin(t * 2.1 + 1));
  const flag = !tx ? 'idle' : los === false ? 'los' : el > NOBRG ? 'cone' : '', err = w180(b - th);
  const spread = (E.ant === 'adc' ? 3 : 1.5) + echoMax(E.ant, g, th, a0) + wob * 16 + (two ? 60 * Math.min(1, two / a0) : 0) + (a0 < 0.6 ? 3 : 0);
  return { th, brg: w360(b), err, flag, el, W, d, eg: g, sig: a0, two, spread, cls: clsOf(spread), c: codes(b), tc: codes(th) };
}

/* ---------- Standort aus mehreren Peilern ---------- */
// Zwei weitere (erfundene) Peiler; e = fester Peilfehler (Lernwert)
const DFS = [{ n: 'Waldau', x: STN.x, z: STN.z, e: 4 }, { n: 'Nordholz', x: 14, z: -27, e: -4 }, { n: 'Ostried', x: 34, z: -4, e: 5 }];
const cross = (a, b) => { const d = Math.sin((b.b - a.b) * D2R); if (Math.abs(d) < 0.02) return null; const u = dirT(a.b), v = dirT(b.b), X = b.x - a.x, Z = b.z - a.z, D = u.x * v.z - u.z * v.x, k = (X * v.z - Z * v.x) / D; return { x: a.x + u.x * k, z: a.z + u.z * k }; };
function fixOf(p, n) {
  const L = DFS.slice(0, n).map(s => ({ x: s.x, z: s.z, n: s.n, b: w360(brgFrom(s, p) + s.e) })), C = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const c = cross(L[i], L[j]); if (c) C.push(c); }
  if (!C.length) return { L, C, p: null, err: null };
  // Punkt mit der kleinsten Summe der Abstandsquadrate zu allen Linien: fast parallele Linien verschieben ihn kaum
  let A = 0, B = 0, D = 0, U = 0, V = 0; for (const l of L) { const d = dirT(l.b), nx = -d.z, nz = d.x, c = nx * l.x + nz * l.z; A += nx * nx; B += nx * nz; D += nz * nz; U += nx * c; V += nz * c; }
  const det = A * D - B * B, q = { x: (D * U - B * V) / det, z: (A * V - B * U) / det }; return { L, C, p: q, err: Math.hypot(q.x - p.x, q.z - p.z) / NMK };
}

/* ---------- Flüge mit Wind ---------- */
const DT = 0.5, TASK = 100;
const LOW = { x: -17.5, z: 3.2, ft: 5500, trk: 152 };
const FLIGHTS = ['home', 'hold', 'track', 'brk', 'icpt', 'over', 'vdf', 'qgh', 'low'];
class Craft {
  constructor(o) { Object.assign(this, { x: 0, z: 0, ft: 5500, h: 0, bank: 0, v: TASK, wd: 0, wk: 0, vs: 0 }, o); this.hc = this.h; this.wind(); }
  wind() { const d = dirT(this.h), w = dirT(this.wd); this.vx = (d.x * this.v - w.x * this.wk) * KT / 1000; this.vz = (d.z * this.v - w.z * this.wk) * KT / 1000; this.trk = w360(Math.atan2(this.vx, -this.vz) / D2R); this.gs = Math.hypot(this.vx, this.vz) * 1000 / KT; }
  step(dt) { const e = w180(this.hc - this.h), b = clampN(e * 1.6, -17, 17); this.bank += clampN(b - this.bank, -8 * dt, 8 * dt); this.h = w360(this.h + G0 * Math.tan(this.bank * D2R) / (this.v * KT) / D2R * dt); this.wind(); this.x += this.vx * dt; this.z += this.vz * dt; this.ft += this.vs / 60 * dt; }
  get quj() { return w360(brgTrue(this) + 180); }
}
// Vorhaltewinkel, damit der Weg über Grund die Richtung trk hat
const wca = (trk, v, wd, wk) => Math.asin(clampN(wk * Math.sin((wd - trk) * D2R) / v, -0.7, 0.7)) / D2R;
const m3 = t => r3(t - VAR);                                  // rechtweisend → angesagte missweisende Zahl
// o: { hb: Peilung ab Station (missweisend), hn: NM, hft, wd (rechtweisend, woher), wk (kt) }
function fly(scn, o) {
  const F = { P: [], R: [], EV: [], want: null }, ti = scn === 'vdf' || scn === 'qgh' ? 10 : 20, ev = (c, s, b) => F.EV.push({ t, c, s, b });
  let t = 0; const s0 = onRadial(o.hb, o.hn, o.hft), a = new Craft({ ...s0, wd: o.wd, wk: o.wk, v: scn === 'vdf' || scn === 'qgh' ? 90 : TASK }); a.h = a.hc = a.quj; const q0 = a.quj; F.want = scn === 'icpt' ? 270 : scn === 'home' ? null : q0;
  if (scn === 'track' || scn === 'over') a.h = a.hc = q0 + wca(q0, a.v, o.wd, o.wk); if (scn === 'icpt') a.h = a.hc = 225;
  a.wind(); let I = 0, past = null, ph = 'in', tp = 0, minD = 1e9, end = 1500, lastC = ''; F.ph = [];
  const bracket = (want, k) => { const e = w180(a.quj - want); I = clampN(I + 0.28 * e, -25, 25); a.hc = want + clampN(k * e + I, -40, 40); };
  const mark = n => { F.ph.push([t, n]); };
  if (scn === 'vdf' || scn === 'qgh') { APP(scn); } else {
    for (; t <= end; t += DT) {
      const d = hDist(a), over = elev(a) > NOBRG; if (over && past === null) { past = t; end = t + 110; ev('amber', 'Waldau', 'No bearing: you are overhead'); } if (past === null && d > minD + 0.25 && d < 3) { past = t; end = t + 110; } if (scn === 'hold' && past === null && d > minD + 0.5) { past = t; end = t + 60; ev('red', 'Waldau', 'You are passing ' + (minD / NMK).toFixed(1) + ' NM beside us'); } minD = Math.min(minD, d);
      if (Math.abs(t / ti - Math.round(t / ti)) < 1e-6) {
        F.R.push({ t, x: a.x, z: a.z, ft: a.ft, h: a.h, q: a.quj, no: over }); if (past === null) { if (scn === 'home') a.hc = a.quj; if (scn === 'brk' && t > 0) bracket(q0, 2.2); if (scn === 'icpt' && ph === 'on') bracket(F.want, 2.2); }
      }
      if (scn === 'icpt' && ph === 'in' && w180(F.want - a.quj) < 4.5) { ph = 'on'; a.hc = F.want; I = 0; ev('green', 'Pilot', 'QDM ' + m3(a.quj) + ' and rising: turn on course'); }
      F.P.push([a.x, a.z, a.ft, a.h, a.bank, a.trk, a.gs, 0]); a.step(DT);
    }
  }
  // Anflug: über die Station, 3 min 20 s hinaus auf QDR 067, Rechtskurve, herein auf QDM 267 (Kurs 270 rechtweisend), sinken
  function APP(kind) {
    const pil = kind === 'vdf', say = (p, c) => ev('blue', pil ? 'Pilot' : 'Controller', pil ? p : c), OUT = 70, INB = 270; ev('blue', 'G-ABCD', pil ? 'Request VDF approach' : 'Request QGH approach'); mark('in');
    for (; t < 1200; t += DT) {
      const d = hDist(a), rep = Math.abs(t / ti - Math.round(t / ti)) < 1e-6;
      if (rep) { F.R.push({ t, x: a.x, z: a.z, ft: a.ft, h: a.h, q: a.quj, no: elev(a) > NOBRG });
        if (ph === 'in') a.hc = a.quj; if (ph === 'out' && t - tp > 45) bracketOut(); if (ph === 'fin') { const e = w180(a.quj - INB); I = clampN(I + 0.3 * e, -20, 20); a.hc = INB + clampN(2.6 * e + I, -30, 30); }
        if (!pil && (ph === 'fin' || ph === 'out') && t - tp > (ph === 'out' ? 70 : 20)) { const h = m3(Math.round(a.hc / 5) * 5 + VAR); if (h !== lastC && t % 20 === 0) { lastC = h; ev('blue', 'Controller', 'Steer heading ' + h); } } }
      if (ph === 'in' && (elev(a) > NOBRG || d < 0.45)) { ph = 'out'; tp = t; a.hc = OUT + wca(OUT, a.v, o.wd, o.wk); mark('over'); ev('amber', 'Waldau', 'No bearing'); say('Overhead, outbound, clock running', 'Overhead. Turn left heading ' + m3(a.hc) + ', descend 2,900 feet'); a.vs = -500; }
      if (ph === 'out' && t - tp >= o.tout) { ph = 'turn'; mark('turn'); a.vs = 0; say('Time is up, turning inbound', 'Turn right, inbound heading ' + m3(270 + wca(270, a.v, o.wd, o.wk))); a.right = true; }
      if (ph === 'turn') { const g = INB + wca(INB, a.v, o.wd, o.wk) + clampN(3 * w180(a.quj - INB), -40, 40); a.hc = w180(g - a.h) < 0 && w360(g - a.h) > 20 ? a.h + 90 : g; if (Math.abs(w180(a.h - g)) < 3) { ph = 'fin'; tp = t; I = wca(INB, a.v, o.wd, o.wk); mark('fin'); say('Inbound, QDM ' + m3(a.quj) + ', descending', 'Descend to minimum altitude 2,000 feet'); a.vs = -700; } }
      const lim = ph === 'fin' || ph === 'vis' ? 2000 : ph === 'in' ? o.hft : 2900; if (a.ft <= lim && a.vs < 0 && ph !== 'vis') { a.vs = 0; a.ft = lim; }
      if (ph === 'fin' && a.x < THR27.x + 2.6 && a.ft < 2300) { ph = 'vis'; mark('vis'); ev('green', 'Pilot', 'Runway in sight, landing visually'); }
      if (ph === 'vis') { const D = a.x - THR27.x; a.hc = INB + clampN(a.z * 60, -14, 14) * Math.min(1, D) + wca(INB, a.v, o.wd, o.wk); const tgt = THR_FT + 50 + Math.max(0, D) * 172; a.vs = clampN((tgt - a.ft) * 10, -700, 0); if (D < 0.05) { mark('end'); F.P.push([a.x, a.z, a.ft, a.h, 0, a.trk, a.gs, 5]); break; } }
      F.P.push([a.x, a.z, a.ft, a.h, a.bank, a.trk, a.gs, { in: 0, out: 1, turn: 2, fin: 3, vis: 4 }[ph]]); a.step(DT);
    }
    function bracketOut() { const e = w180(a.quj + 180 - OUT); a.hc = OUT + wca(OUT, a.v, o.wd, o.wk) - clampN(1.6 * e, -25, 25); }
  }
  F.end = (F.P.length - 1) * DT; F.past = past; F.min = minD; let x0 = STN.x, x1 = STN.x, z0 = STN.z, z1 = STN.z, len = 0; F.P.forEach((p, i) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); if (i && (past === null || i * DT <= past)) len += Math.hypot(p[0] - F.P[i - 1][0], p[1] - F.P[i - 1][1]); });
  F.len = len / NMK; F.box = { x0, x1, z0, z1 }; return F;
}
const FC = {}; function flight(scn, o) { const k = [scn, o.hb, o.hn, o.hft, o.wd, o.wk, o.tout].join(); return FC[k] || (FC[k] = fly(scn, o)); }
const isFl = scn => FLIGHTS.includes(scn), endT = (scn, o) => (scn === 'low' ? 225 : isFl(scn) ? flight(scn, o).end : 1e9);
function place(scn, o, t) {
  if (scn === 'low') { const v = 105 * KT / 1000, d = dirT(LOW.trk); return { x: LOW.x + d.x * v * t, z: LOW.z + d.z * v * t, ft: LOW.ft, h: LOW.trk, trk: LOW.trk, bank: 0, gs: 105 }; }
  if (!isFl(scn)) return { ...onRadial(o.pbrg, o.pnm, o.pft), h: w360(o.phdg + VAR), trk: w360(o.phdg + VAR), bank: o.pbank, gs: 0 };
  const P = flight(scn, o).P, i = clampN(t / DT, 0, P.length - 1), k = Math.min(P.length - 2, Math.floor(i)), u = i - k, p = P[k], q = P[k + 1], m = (j) => p[j] + (q[j] - p[j]) * u, an = j => w360(p[j] + w180(q[j] - p[j]) * u);
  return { x: m(0), z: m(1), ft: m(2), h: an(3), bank: m(4), trk: an(5), gs: m(6), ph: p[7] };
}

/* ---------- Übungsfragen ---------- */
const rng = seed => { let s = (seed % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const QTYPES = ['code', 'how', 'err', 'home', 'num'];
// [Thema, Frage, [richtig, falsch …], Begründung]
const QBANK = [
  ['code', 'What is a QDM?', ['Magnetic bearing to the station', 'Magnetic bearing from the station', 'True bearing from the station', 'True bearing to the station'], 'With no wind you can fly a QDM as a heading and arrive.'],
  ['code', 'What is a QTE?', ['True bearing from the station', 'Magnetic bearing from the station', 'True bearing to the station', 'Magnetic bearing to the station'], 'QTE is the bearing you can plot straight on a chart with true meridians.'],
  ['code', 'Which bearing matches a VOR radial?', ['QDR', 'QDM', 'QTE', 'QUJ'], 'A radial and a QDR are both magnetic bearings from the station.'],
  ['code', 'You want to draw a line of position on the chart. Which bearing saves you the conversion?', ['QTE', 'QDM', 'QDR', 'QNH'], 'True and from the station: exactly what you plot.'],
  ['code', 'A bearing of class B is accurate to within …', ['±5°', '±2°', '±10°', '±1°'], 'Class A ±2°, class B ±5°, class C ±10°. Class D is worse than class C.'],
  ['code', 'What does the tower give together with the bearing?', ['The class of bearing', 'The distance', 'The aircraft altitude', 'The drift angle'], 'A bearing without its class does not tell you how far you can trust it.'],
  ['code', 'Position class A from several direction finders means an accuracy of …', ['5 NM', '1 NM', '20 NM', '50 NM'], 'Position classes: A 5 NM, B 20 NM, C 50 NM.'],
  ['how', 'What does the aircraft need for VDF?', ['A VHF radio', 'An ADF receiver', 'A transponder', 'A VOR receiver'], 'The ground station measures where your voice comes from.'],
  ['how', 'Where is the bearing measured in VDF?', ['On the ground', 'In the aircraft', 'In a satellite', 'In both places'], 'That is the opposite of VOR and ADF.'],
  ['how', 'Which frequencies does civil VDF use?', ['118 to 137 MHz', '108 to 118 MHz', '190 to 1,750 kHz', '962 to 1,213 MHz'], 'The normal VHF voice band, including 121.5 MHz.'],
  ['how', 'How does a Doppler direction finder find the direction?', ['It samples a circle of antennas one after another and evaluates the change in frequency', 'It turns a dish towards the aircraft', 'It measures the time of a radar echo', 'It compares two transmitters on the ground'], 'Sampling round the circle acts like one antenna that runs in a circle.'],
  ['how', 'What is the job of the central antenna of an Adcock system?', ['It removes the 180° ambiguity', 'It transmits the reply', 'It measures the distance', 'It blocks lightning'], 'The two pairs alone give a line with two ends.'],
  ['how', 'One VDF station gives you …', ['a line of position', 'a position', 'a distance', 'a ground speed'], 'You need at least two lines for a position.'],
  ['err', 'Why should you not ask for a bearing in a steep turn?', ['The antenna is tilted and the signal is no longer vertically polarised', 'The frequency changes too much', 'The transmitter overheats', 'The compass is needed for the bearing'], 'The direct signal becomes weak and echoes gain influence.'],
  ['err', 'What limits the range of VDF most?', ['Line of sight', 'Night effect', 'Coastal refraction', 'The ionosphere'], 'VHF. Range in NM is about 1.23 × (√h1 + √h2).'],
  ['err', 'What happens when two aircraft transmit at the same time on the VDF frequency?', ['The bearing can be wrong', 'Both bearings are shown correctly', 'The range doubles', 'The station switches to UHF by itself'], 'The antennas receive the sum of both waves.'],
  ['err', 'The controller says «no bearing» while you home to the station. Most likely reason?', ['You are overhead', 'You are too fast', 'Your compass has failed', 'It is night'], 'Above the antenna there is no usable horizontal direction.'],
  ['err', 'Which antenna suffers less from echoes?', ['A wide Doppler circle', 'A narrow Adcock', 'Both suffer equally', 'A single whip'], 'The wide circle averages the echo over many places.'],
  ['err', 'May a station refuse to give a bearing?', ['Yes, and it states the reason', 'No, never', 'Only at night', 'Only to VFR flights'], 'For example when conditions are poor or you are outside the calibrated sector.'],
  ['home', 'You steer the QDM all the way in a crosswind. What does your path look like?', ['A curve that ends into the wind', 'A straight line', 'A circle around the station', 'A curve that never reaches the station'], 'The nose points at the station, but the wind carries you sideways.'],
  ['home', 'You fly towards the station and the QDM gets smaller. You have drifted …', ['to the right of track', 'to the left of track', 'closer to the station', 'away from the station'], 'Smaller QDM: turn left, towards the smaller number.'],
  ['home', 'Wanted QDM 090. The tower reports QDM 097. What do you do?', ['Turn right, past 097', 'Turn left, past 083', 'Hold 090', 'Turn to 277'], 'The QDM has grown, so you are left of track.'],
  ['home', 'The QDM stays exactly the same from call to call. That means …', ['you are flying straight to or from the station', 'the wind is calm', 'the station has failed', 'you are circling the station'], 'A steady bearing is a straight line through the station, whatever the wind.'],
  ['home', 'Who works out the headings in a QGH?', ['The controller', 'The pilot', 'The autopilot', 'Nobody, the heading is fixed'], 'In a VDF approach the pilot does it from the QDMs.'],
  ['home', 'Who works out the headings in a VDF approach?', ['The pilot', 'The controller', 'The approach radar', 'The flight information service'], 'The controller only passes QDMs.'],
  ['home', 'You are lost in marginal weather. How do you get VDF help?', ['Call and ask for a QDM, also on 121.5 MHz', 'Set 7700 and stay silent', 'Tune the station on the ADF', 'Switch on the landing lights'], 'Your transmission is all the station needs.'],
];
function shuffleQ(R, type, q, a, why) { const o = a.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(i => a[i]), c: o.indexOf(0), why }; }
const fmtN = n => Math.round(n).toLocaleString('en-US');
function numQ(R) {
  const k = Math.floor(R() * 5), pick = L => L[Math.floor(R() * L.length)], mk = (q, r, wrong, why) => { const a = [r]; for (const w of wrong) if (!a.includes(w)) a.push(w); return a.length < 4 ? numQ(R) : ['num', q, a.slice(0, 4), why]; };
  const q = 5 * (1 + Math.floor(R() * 72)), v = pick([-12, -8, -5, 4, 7, 10]), vt = Math.abs(v) + '° ' + (v > 0 ? 'E' : 'W');
  if (k === 0) return mk(`QDM ${r3(q)}. What is the QDR?`, r3(q + 180), [r3(360 - q), r3(q + 90), r3(q)], 'Reverse it by 180°. Both are magnetic.');
  if (k === 1) return mk(`The tower reports QDM ${r3(q)}. Variation at the station is ${vt}. Which QTE do you plot?`, r3(q + 180 + v), [r3(q + 180 - v), r3(q + v), r3(q + 180)], `QDR ${r3(q + 180)}, then ${v > 0 ? 'add variation east' : 'subtract variation west'}: ${r3(q + 180 + v)}.`);
  if (k === 2) return mk(`QTE ${r3(q)}, variation ${vt}. Which QDM would the tower give?`, r3(q + 180 - v), [r3(q + 180 + v), r3(q - v), r3(q + 180)], `QUJ ${r3(q + 180)}, then ${v > 0 ? 'subtract variation east' : 'add variation west'}: ${r3(q + 180 - v)}.`);
  if (k === 3) { const fl = pick([1000, 2500, 5000, 10000, 20000]), r = rangeNm(0, fl), f = x => fmtN(x) + ' NM'; return mk(`Theoretical VDF range at ${fmtN(fl)} ft, antenna at sea level?`, f(r), [f(r * 0.5), f(r * 1.6), f(r * 2.2)], `1.23 × √${fmtN(fl)} = ${f(r)}.`); }
  const nm = pick([12, 24, 30, 48, 60]), c = pick(['A', 'B', 'C']), r = nm * CLS[c] / 60, f = x => x.toFixed(1) + ' NM'; return mk(`Bearing class ${c}, ${nm} NM from the station. How far can you be off the line?`, f(r), [f(r * 2), f(r / 2), f(r * 3)], `±${CLS[c]}° × ${nm} / 60 = ${f(r)}.`);
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, KT, D2R, DT, THR_FT, THR27, VAR, STN, DFS, NRING, RING_D, ADC_D, NOBRG, codes, CLS, clsOf, field, ringDf, adcDf, OBST, echoGeo, echoMax, pol, receive0, fixOf, Craft, wca, fly, flight, place, endT, onRadial, elev, rangeNm, hDist, brgTrue, brgFrom, QBANK, QTYPES, makeQuestion, rng, w180, w360, r3, dirT };
