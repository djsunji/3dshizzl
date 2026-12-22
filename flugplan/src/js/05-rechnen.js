// Rechnen ohne Bild: Flugweg, Zeiten, Flugplanmeldung, NOTAM-Filter, Slotvergabe und Tagesablauf. Auch mit node prüfbar (pruefen.js).
// Zeiten: Minuten UTC am 2. März 2027. Strecken: Seemeilen. Wegpunkte, Rufzeichen, Sektor und NOTAM sind erfunden,
// Flughäfen und FIR echt (Grenzen vereinfacht). Geschwindigkeit und Treibstoff wie in flugprofil/ (A321neo, Zürich–Lissabon).
const D2R = Math.PI / 180;
const AD = { LSZH: [47.458, 8.548, 'Zurich'], LPPT: [38.774, -9.134, 'Lisbon'], LPPR: [41.236, -8.678, 'Porto'] };
const WP = { TOLVA: [47.25, 7.45], KEVOR: [46.5, 6.0], NASUK: [45.35, 2.95], PEKAB: [44.5, 0.55], BIRNU: [43.62, -2.05], ELMOR: [43.3, -4.9], GIRUX: [41.55, -6.55], ARVIM: [39.45, -8.75],
  LUPEK: [44.0, 4.6], DOMIS: [42.0, 3.1], SARTU: [41.0, -0.6], VENOL: [40.1, -5.2] };
const PT = id => AD[id] || WP[id];
const PATHS = {
  filed: ['LSZH', 'TOLVA', 'KEVOR', 'NASUK', 'PEKAB', 'BIRNU', 'ELMOR', 'GIRUX', 'ARVIM', 'LPPT'],
  direct: ['LSZH', 'TOLVA', 'KEVOR', 'NASUK', 'PEKAB', 'BIRNU', 'GIRUX', 'ARVIM', 'LPPT'],
  south: ['LSZH', 'TOLVA', 'KEVOR', 'LUPEK', 'DOMIS', 'SARTU', 'VENOL', 'LPPT'],
};
function nm(a, b) { const f1 = a[0] * D2R, f2 = b[0] * D2R, s = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((b[1] - a[1]) * D2R / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(s)); }
const cum = {};
for (const k in PATHS) { let d = 0; cum[k] = PATHS[k].map((id, i) => i ? d += nm(PT(PATHS[k][i - 1]), PT(id)) : 0); }
const lenOf = k => cum[k][cum[k].length - 1];
const distTo = (k, id) => cum[k][PATHS[k].indexOf(id)];
// Ort auf dem Weg nach d Seemeilen (zwischen den Punkten geradlinig in Breite/Länge: auf diese Entfernungen genau genug)
function posAt(k, d) {
  const C = cum[k]; d = Math.max(0, Math.min(lenOf(k), d)); let i = 1; while (i < C.length - 1 && d > C[i]) i++;
  const a = PT(PATHS[k][i - 1]), b = PT(PATHS[k][i]), u = (d - C[i - 1]) / (C[i] - C[i - 1]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}
/* ---------- Profil: Zeit und Höhe über der Strecke (Stützwerte aus flugprofil/) ---------- */
const GS = 423 / 60, CLB = [[0, 0, 14], [18, 4.6, 100], [50, 9.9, 212], [100, 17.2, 340], [120, 20.1, 360]], DES = [[124, 24.3, 380], [81, 18.1, 245], [31, 9.3, 89], [8, 3, 25], [0, 0, 4]];
const interp = (T, x, i, j) => { const up = T[0][i] < T[T.length - 1][i], P = up ? T : T.slice().reverse(); if (x <= P[0][i]) return P[0][j]; for (let n = 1; n < P.length; n++) if (x <= P[n][i]) { const a = P[n - 1], b = P[n]; return a[j] + (b[j] - a[j]) * (x - a[i]) / (b[i] - a[i]); } return P[P.length - 1][j]; };
function tripMin(k) { return CLB[4][1] + (lenOf(k) - 120 - 124) / GS + DES[0][1]; }
function timeAt(k, d) { const L = lenOf(k); if (d <= 120) return interp(CLB, d, 0, 1); if (d >= L - 124) return tripMin(k) - interp(DES, L - d, 0, 1); return CLB[4][1] + (d - 120) / GS; }
function distAt(k, t) { const L = lenOf(k), tt = tripMin(k); t = Math.max(0, Math.min(tt, t)); if (t <= CLB[4][1]) return interp(CLB, t, 1, 0); if (t >= tt - DES[0][1]) return L - interp(DES, tt - t, 1, 0); return 120 + (t - CLB[4][1]) * GS; }
// cap: Höhenbegrenzung (FL), z. B. 280 unter dem Sektor durch
function flAt(k, d, cap) {
  const L = lenOf(k), step = k === 'south' ? L / 2 : distTo(k, 'PEKAB'); let f;
  if (d <= 120) f = interp(CLB, d, 0, 2); else if (d >= L - 124) f = interp(DES, L - d, 0, 2); else f = d < step ? 360 : d < step + 14 ? 360 + (d - step) / 14 * 20 : 380;
  return cap ? Math.min(cap, f) : f;
}
/* ---------- FIR auf dem Weg ---------- */
const FIRS = [['LFMM', 'KEVOR', 'Marseille FIR'], ['LFBB', 'NASUK', 'Bordeaux FIR'], ['LECM', 'BIRNU', 'Madrid FIR'], ['LPPC', 'GIRUX', 'Lisbon FIR']];
const hm4 = m => { m = Math.round(m); return String(Math.floor(m / 60) % 24).padStart(2, '0') + String(m % 60).padStart(2, '0'); };
const EET = FIRS.map(f => [f[0], Math.round(timeAt('filed', distTo('filed', f[1]))), f[2]]);
const EET_TOTAL = Math.round(timeAt('filed', distTo('filed', 'ARVIM')));        // IFR: bis zum Anfangsanflugpunkt
/* ---------- Treibstoff (kg, Lehrwerte): Ausdauer für Feld 19 ---------- */
const FU = { min: 40, altn: 1500, cont: 0.05, fres: 1100 };
const ENDUR = Math.round(tripMin('filed') * (1 + FU.cont) + FU.altn / FU.min + 30);

/* ---------- Flugplan ---------- */
const FL0 = { cs: 'RDY418', reg: 'HBRDY', eobt: 580, taxi: 15, dof: '270302', pob: 186 };
const ROUTE = 'TOLVA DCT KEVOR DCT NASUK DCT PEKAB/N0447F380 DCT BIRNU DCT ELMOR DCT GIRUX DCT ARVIM';
const EQUIP = 'SDGIJ1RWY/LB1';
const I18 = 'PBN/B1D1O1S2 DOF/' + FL0.dof + ' REG/' + FL0.reg + ' EET/' + EET.map(e => e[0] + hm4(e[1])).join(' ') + ' CODE/4B1A2C OPR/ATPLREADY RMK/TCAS EQUIPPED';
function plan(o) {
  o = Object.assign({ cs: FL0.cs, rules: 'I', type: 'S', ac: 'A21N', wake: 'M', eq: EQUIP, dep: 'LSZH', eobt: hm4(FL0.eobt), spd: 'N0448', lvl: 'F360', route: ROUTE, dest: 'LPPT', eet: hm4(EET_TOTAL), altn: 'LPPR', i18: I18 }, o || {});
  return [['7', '-' + o.cs], ['8', '-' + o.rules + o.type], ['9', '-' + o.ac + '/' + o.wake], ['10', '-' + o.eq], ['13', '-' + o.dep + o.eobt], ['15', '-' + o.spd + o.lvl + ' ' + o.route], ['16', '-' + o.dest + o.eet + (o.altn ? ' ' + o.altn : '')], ['18', '-' + o.i18]];
}
const msgText = p => '(FPL' + p[0][1] + p[1][1] + '\n' + p.slice(2, 3).map(x => x[1]).join('') + p[3][1] + '\n' + p.slice(4).map(x => x[1]).join('\n') + ')';
// Form der Felder prüfen, wie es IFPS als Erstes tut. Rückgabe: Liste [Feld, Grund]
function checkPlan(p) {
  const f = Object.fromEntries(p.map(x => [x[0], x[1].slice(1)])), e = [];
  if (!/^[A-Z0-9]{1,7}$/.test(f['7'])) e.push(['7', 'at most 7 letters and digits']);
  if (!/^[IVYZ][SNGMX]$/.test(f['8'])) e.push(['8', 'flight rules I, V, Y or Z, then type S, N, G, M or X']);
  const m9 = f['9'].match(/^\d{0,2}([A-Z][A-Z0-9]{1,3})\/([JHML])$/); if (!m9) e.push(['9', 'type designator / wake category']); else if (m9[1] === 'A21N' && m9[2] !== 'M') e.push(['9', 'the A321neo is Medium']);
  const eq = f['10'].split('/'); if (eq.length !== 2) e.push(['10', 'equipment / surveillance']); else if (eq[0].includes('R') !== /\bPBN\//.test(f['18'])) e.push(['18', 'R in item 10 and PBN/ in item 18 go together']);
  if (!/^[A-Z]{4}([01]\d|2[0-3])[0-5]\d$/.test(f['13'])) e.push(['13', 'location indicator and four-figure UTC time']);
  if (!/^(N\d{4}|K\d{4}|M\d{3})(F\d{3}|A\d{3}|S\d{4}|M\d{4}|VFR) /.test(f['15'])) e.push(['15', 'speed N plus 4 digits or M plus 3 digits, then the level']);
  if (!/^[A-Z]{4}\d{4}( [A-Z]{4}){0,2}$/.test(f['16'])) e.push(['16', 'destination, total EET, up to two alternates']);
  const dof = f['18'].match(/DOF\/(\d\d)(\d\d)(\d\d)/); if (dof && (+dof[2] > 12 || +dof[3] > 31 || !+dof[3] || !+dof[2])) e.push(['18', 'DOF is year, month, day']); else if (dof && dof[1] + dof[2] + dof[3] !== FL0.dof) e.push(['18', 'date of flight more than 120 hours away']);
  return e;
}
const PUZZLES = [
  { p: { wake: 'H' }, item: '9', why: 'The A321neo has a maximum take-off mass of 97 t. Heavy starts at 136 t, so it is <b>M</b>.' },
  { p: { eobt: '1040' }, item: '13', why: 'The crew wants to leave the stand at 10:40 local time. In March Zurich is UTC + 1, so item 13 must say <b>0940</b>.', hint: 'Off blocks at 10:40 local time in Zurich.' },
  { p: { spd: '448' }, item: '15', why: 'A true airspeed in knots is <b>N</b> and four figures: N0448. A Mach number would be M078.' },
  { p: { i18: I18.replace('PBN/B1D1O1S2 ', '') }, item: '18', why: 'Item 10 has an <b>R</b> (PBN approved). Then item 18 must list the specifications after <b>PBN/</b>.' },
  { p: { i18: I18.replace('DOF/270302', 'DOF/020327') }, item: '18', why: 'DOF is year, month, day: <b>270302</b> for 2 March 2027.' },
  { p: { rules: 'V' }, item: '8', why: 'An airliner at FL 360 flies IFR all the way: <b>I</b>. V is VFR; Y starts IFR, Z starts VFR.' },
  { p: { eet: hm4(EET_TOTAL + FL0.eobt) }, item: '16', why: 'Item 16 wants the <b>duration</b> of the flight (hours and minutes), not the time of arrival.' },
];

/* ---------- NOTAM: aus der Q-Zeile wird ein Zylinder (Ort, Radius, Unter- und Obergrenze) ---------- */
const NOTAMS = [
  { id: 'A0412/27', fir: 'LSAS', code: 'QMRLC', tr: 'IV', pu: 'NBO', sc: 'A', lo: 0, hi: 999, c: '4727N00833E', r: 5, a: 'LSZH', b: '2703020500', e: '2703021130', t: 'RWY 10/28 CLSD DUE TO WIP.', s: 'Runway closed at Zurich', plain: 'Runway 10/28 closed for work until 11:30 UTC. Our take-off is planned at 09:55, so we need another runway: new take-off performance.' },
  { id: 'A0388/27', fir: 'LSAS', code: 'QMXLC', tr: 'IV', pu: 'M', sc: 'A', lo: 0, hi: 999, c: '4727N00833E', r: 5, a: 'LSZH', b: '2703012100', e: '2703020400', t: 'TWY N CLSD.', s: 'Taxiway closed last night', plain: 'Taxiway closed during the night. It is over before we start.' },
  { id: 'A0420/27', fir: 'LSAS', code: 'QAFTT', tr: 'IV', pu: 'BO', sc: 'E', lo: 0, hi: 999, c: '4654N00814E', r: 120, a: 'LSAS', b: '2702180000', e: '2703032359', t: 'TRIGGER NOTAM - PERM AIRAC AIP AMDT 02/27 WEF 18 FEB 2027. CHANGES TO ATS ROUTES.', s: 'Trigger NOTAM for the AIP', plain: 'Reminds you of an AIP amendment that came into force on the AIRAC date 18 February. It stays out for 14 days.' },
  { id: 'D1202/27', fir: 'LFMM', code: 'QOBCE', tr: 'IV', pu: 'M', sc: 'A', lo: 0, hi: 12, c: '4543N00505E', r: 5, a: 'LFLL', b: '2702150600', e: '2704301800', t: 'CRANE ERECTED 650M SW ARP, HGT 58M, ELEV 304M.', s: 'Crane near Lyon', plain: 'A crane next to an aerodrome that we only pass at FL 360.' },
  { id: 'D1190/27', fir: 'LFBB', code: 'QRDCA', tr: 'IV', pu: 'BO', sc: 'W', lo: 0, hi: 240, c: '4418N00100W', r: 22, a: 'LFBB', b: '2703020800', e: '2703021600', f: 'SFC', g: 'FL240', t: 'DANGER AREA LF-D 999 ACT. FIRING.', s: 'Danger area in the Landes', plain: 'Active while we pass, but only up to FL 240. We cross above it at FL 380.' },
  { id: 'E0555/27', fir: 'LECM', code: 'QRTCA', tr: 'IV', pu: 'BO', sc: 'W', lo: 245, hi: 410, c: '4232N00410W', r: 28, a: 'LECM', b: '2703021000', e: '2703021400', f: 'FL245', g: 'FL410', t: 'TEMPO RESTRICTED AREA ACT. MIL EXERCISE. ENTRY PROHIBITED.', s: 'Restricted area in Spain', plain: 'Active at our time and at our level, right on the direct line. The filed route goes around it by ELMOR.' },
  { id: 'E0561/27', fir: 'LECM', code: 'QRTCA', tr: 'IV', pu: 'BO', sc: 'W', lo: 0, hi: 450, c: '3836N00300W', r: 30, a: 'LECM', b: '2703020900', e: '2703021500', f: 'SFC', g: 'FL450', t: 'TEMPO RESTRICTED AREA ACT. MIL EXERCISE.', s: 'Restricted area south of Madrid', plain: 'Active, but far away from the route.' },
  { id: 'A0725/27', fir: 'LPPC', code: 'QFUAU', tr: 'IV', pu: 'NBO', sc: 'A', lo: 0, hi: 999, c: '4114N00841W', r: 5, a: 'LPPR', b: '2703020800', e: '2703021800', t: 'FUEL JET A1 NOT AVBL.', s: 'No fuel at the alternate', plain: 'Porto can still be the alternate, but after a diversion the aircraft is stuck there without fuel. Tell the operator.' },
  { id: 'A0731/27', fir: 'LPPC', code: 'QICAS', tr: 'I', pu: 'NBO', sc: 'A', lo: 0, hi: 999, c: '3846N00908W', r: 5, a: 'LPPT', b: '2703010800', e: '2703041700EST', t: 'RWY 02 ILS U/S.', s: 'ILS out of service at Lisbon', plain: 'No ILS on runway 02. Plan another approach (RNP) and check its minima.' },
  { id: 'A0744/27', fir: 'LPPC', code: 'QRDCA', tr: 'IV', pu: 'BO', sc: 'W', lo: 0, hi: 195, c: '3928N00930W', r: 20, a: 'LPPC', b: '2703021500', e: '2703021900', f: 'SFC', g: 'FL195', t: 'DANGER AREA LP-D 998 ACT. FIRING.', s: 'Danger area north of Lisbon', plain: 'Next to our approach, but active only from 15:00. By then we have long landed.' },
];
const coordOf = c => { const m = c.match(/^(\d\d)(\d\d)([NS])(\d{3})(\d\d)([EW])$/); return [(+m[1] + +m[2] / 60) * (m[3] === 'S' ? -1 : 1), (+m[4] + +m[5] / 60) * (m[6] === 'W' ? -1 : 1)]; };
// Zeit der Gruppe B) oder C) in Minuten ab 2. März 2027, 00:00 UTC
const minOf = s => (Date.UTC(2000 + +s.slice(0, 2), +s.slice(2, 4) - 1, +s.slice(4, 6), +s.slice(6, 8), +s.slice(8, 10)) - Date.UTC(2027, 2, 2)) / 60000;
const f3 = n => String(n).padStart(3, '0');
const qLine = n => [n.fir, n.code, n.tr, n.pu, n.sc, f3(n.lo), f3(n.hi), n.c + f3(n.r)].join('/');
const notamText = n => `${n.id.replace('/', '/')} NOTAMN\nQ) ${qLine(n)}\nA) ${n.a} B) ${n.b} C) ${n.e}\nE) ${n.t}` + (n.f ? `\nF) ${n.f} G) ${n.g}` : '');
// Trifft ein NOTAM unseren Flug? Reihenfolge wie im Briefing: Zweck, Ort, Zeit, Höhe. off = Startzeit (UTC, min)
function judge(n, k, off) {
  const p = coordOf(n.c), B = minOf(n.b), C = minOf(n.e), L = lenOf(k);
  if (n.pu === 'M') return { ok: false, by: 'purpose', why: 'Purpose M: not in the standard briefing, available on request.' };
  if (n.sc === 'A') {
    const rel = { LSZH: off, LPPT: off + tripMin(k), LPPR: off + tripMin(k) + 30 }[n.a];
    if (rel === undefined) return { ok: false, by: 'place', why: 'Not one of our aerodromes.' };
    if (rel < B || rel > C) return { ok: false, by: 'time', why: 'Not in force when we are there.' };
    return { ok: true, by: 'hit', why: { LSZH: 'Our departure aerodrome', LPPT: 'Our destination', LPPR: 'Our alternate' }[n.a] + ', in force at our time.' };
  }
  if (n.sc === 'E') return { ok: true, by: 'hit', why: 'En-route information in a FIR on our route.' };
  let best = 1e9, bd = 0; for (let d = 0; d <= L; d += 3) { const q = nm(posAt(k, d), p); if (q < best) { best = q; bd = d; } }
  const gap = best - n.r, t = off + timeAt(k, bd), fl = Math.round(flAt(k, bd));
  if (gap > 25) return { ok: false, by: 'place', gap, why: Math.round(gap) + ' NM away from the route.' };
  if (t < B || t > C) return { ok: false, by: 'time', gap, t, why: 'Not active when we pass at ' + hhmm5(t) + '.' };
  if (fl < n.lo || fl > n.hi) return { ok: false, by: 'level', gap, fl, why: 'We pass ' + (fl > n.hi ? 'above' : 'below') + ' it, at FL ' + fl + '.' };
  if (gap > 0) return { ok: true, by: 'near', gap, why: 'Active at our time and level. The route clears it by ' + Math.round(gap) + ' NM.' };
  return { ok: true, by: 'conflict', gap, why: 'The route runs through it while it is active.' };
}
const hhmm5 = m => { const s = hm4(m); return s.slice(0, 2) + ':' + s.slice(2); };

/* ---------- Slots: Sektor «BX» im Bordeaux ACC, wer zuerst geplant ist, bekommt zuerst einen Platz ---------- */
const SECTOR = { poly: [[46.0, 2.5], [46.1, 0.2], [45.0, -0.9], [43.55, -1.2], [43.35, 0.6], [44.3, 2.6]], lo: 295, hi: 400, from: 585, to: 780, cap: 24, norm: 40 };
function inPoly(P, la, lo) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][0] > la) !== (P[j][0] > la) && lo < (P[j][1] - P[i][1]) * (la - P[i][0]) / (P[j][0] - P[i][0]) + P[i][1]) c = !c; return c; }
const inSector = (la, lo, fl) => fl >= SECTOR.lo && fl <= SECTOR.hi && inPoly(SECTOR.poly, la, lo);
// Eintritt und Austritt unseres Wegs (Seemeilen); null, wenn er am Sektor vorbeiführt
function sectorSpan(k, cap) { let a = null, b = null; for (let d = 0; d < lenOf(k); d += 1) { const p = posAt(k, d); if (inSector(p[0], p[1], flAt(k, d, cap))) { if (a === null) a = d; b = d; } } return a === null ? null : [a, b]; }
const SPAN = sectorSpan('filed'), T_IN = timeAt('filed', SPAN[0]), T_OUT = timeAt('filed', SPAN[1]);
const ETOT = FL0.eobt + FL0.taxi, OUR_ETO = ETOT + T_IN;
// Verkehr: Ströme quer durch den Sektor [Breite, Länge] → [Breite, Länge]; unser Flug ist Nummer 0
const FLOWS = [[[49.4, 2.2], [41.6, -1.6]], [[42.0, 2.6], [47.4, -2.6]], [[47.2, 5.4], [42.6, -4.2]], [[48.3, -1.9], [41.7, 2.4]], [[43.2, -4.6], [46.2, 6.2]], [[48.9, 0.4], [40.8, 1.0]]];
const TRAFFIC = (() => {
  let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, L = [{ us: true, eto: OUR_ETO }];
  // Nachfrage je Viertelstunde ab 09:30: um 10 Uhr eine Welle
  [[570, 6], [585, 10], [600, 10], [615, 10], [630, 9], [645, 8], [660, 6], [675, 5], [690, 4], [705, 3], [720, 3], [735, 3]].forEach(([t0, n]) => { for (let i = 0; i < n; i++) L.push({ eto: t0 + (i + 0.15 + 0.7 * R()) * 15 / n, flow: Math.floor(R() * FLOWS.length), fl: 310 + 10 * Math.floor(R() * 9), off: (R() - 0.5) * 0.5 }); });
  L.sort((a, b) => a.eto - b.eto); L.forEach((f, i) => { f.i = i; }); return L;
})();
// Slotliste: ab Beginn der Regulierung alle 60/cap Minuten ein Platz; jeder Flug nimmt den ersten freien ab seiner geplanten Zeit.
// drop: so viele Flüge vor uns streichen ihren Plan (danach rückt die Liste nach)
function allocate(cap, drop, on) {
  const out = TRAFFIC.map(f => ({ f, eto: f.eto, cto: f.eto, reg: false, gone: false }));
  const me = out.find(o => o.f.us);
  if (drop) out.filter(o => !o.f.us && o.eto >= SECTOR.from && o.eto < me.eto).slice(-drop).forEach(o => { o.gone = true; });
  if (on === false) return { list: out, me, delay: 0 };
  const step = 60 / cap; let k = 0;
  out.forEach(o => { if (o.gone || o.eto < SECTOR.from || o.eto >= SECTOR.to) return; while (SECTOR.from + k * step < o.eto) k++; o.cto = SECTOR.from + k * step; k++; o.reg = true; });
  return { list: out, me, delay: me.cto - me.eto };
}
function slotOf(cap, drop) { const a = allocate(cap, drop), d = Math.round(a.delay), ctot = ETOT + d; return { delay: d, ctot, from: ctot - 5, to: ctot + 10, tsat: ctot - FL0.taxi }; }
// Einflüge je Stunde (gleitend, für die Säulen: je 20 Minuten hochgerechnet)
function binsOf(list, key, t0, n, w) { const b = Array(n).fill(0); list.forEach(o => { if (o.gone) return; const i = Math.floor((o[key] - t0) / w); if (i >= 0 && i < n) b[i]++; }); return b; }
// Auswege: Warten, südlich herum, unten durch
function optionsOf(cap, drop) {
  const s = slotOf(cap, drop), dS = lenOf('south') - lenOf('filed'), mS = tripMin('south') - tripMin('filed');
  return { wait: { min: s.delay, nm: 0, kg: 0 }, south: { min: Math.round(mS), nm: Math.round(dS), kg: Math.round(mS * FU.min / 10) * 10 }, low: { min: 2, nm: 0, kg: 380 } };
}

/* ---------- Der Tag ---------- */
const SLOT1 = slotOf(SECTOR.cap, 0), DROP = 4, SLOT2 = slotOf(SECTOR.cap, DROP);
const DAY = (() => {
  const push = SLOT2.tsat - 1, taxi = push + 5, to = SLOT2.ctot + 1, ld = to + Math.round(tripMin('filed'));
  return { t0: 330, file: 360, ack: 361, sam: FL0.eobt - 120, brief: 500, rea: FL0.eobt - 5, srm: FL0.eobt - 3, push, taxi, to, ld, end: ld + 12 };
})();
const EVENTS = [
  ['file', 'FPL', 'Flight plan sent to IFPS', 'Three and a half hours before off-block time. The limit for this flight is three hours.'],
  ['ack', 'ACK', 'IFPS accepts the plan', 'IFPS sends the plan to every ATC unit along the route.'],
  ['sam', 'SAM', 'Slot allocated: CTOT ' + hhmm5(SLOT1.ctot), 'Two hours before EOBT. The Bordeaux sector is full.'],
  ['brief', 'PIB', 'Crew reads the NOTAM', 'Runway 10/28 closed, ILS out at Lisbon, restricted area in Spain.'],
  ['rea', 'REA', 'Doors closed, ready to go', 'The tower tells the Network Manager that we can leave earlier.'],
  ['srm', 'SRM', 'Better slot: CTOT ' + hhmm5(SLOT2.ctot), 'Four flights ahead of us cancelled. The window is now ' + hhmm5(SLOT2.from) + ' to ' + hhmm5(SLOT2.to) + '.'],
  ['push', 'AOBT', 'Start-up and pushback', 'Within five minutes of the TSAT ' + hhmm5(SLOT2.tsat) + '.'],
  ['to', 'ATOT', 'Take-off inside the slot window', 'One minute after the CTOT.'],
  ['ld', 'ALDT', 'Landed in Lisbon', 'The tower sees the landing and closes the flight plan.'],
].map(e => ({ id: e[0], t: DAY[e[0]], m: e[1], n: e[2], d: e[3] }));

if (typeof module !== 'undefined' && module.exports) module.exports = { AD, WP, PATHS, PT, nm, lenOf, distTo, posAt, tripMin, timeAt, distAt, flAt, FIRS, EET, EET_TOTAL, ENDUR, plan, msgText, checkPlan, PUZZLES, NOTAMS, coordOf, minOf, qLine, notamText, judge, SECTOR, SPAN, T_IN, T_OUT, sectorSpan, TRAFFIC, allocate, slotOf, binsOf, optionsOf, SLOT1, SLOT2, DROP, DAY, EVENTS, ETOT, OUR_ETO, FL0, hm4, hhmm5, inSector };
