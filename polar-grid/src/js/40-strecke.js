// Was gerade gezeigt wird: Flug über die Pole (flight), Rechner an einem Ort (probe), Kreiselflug der 737-200 (gyro), Sonne am Pol (sun).
// Dazu Streckenlinien, Kreise der Regeln, Pole, Meridian- und Linienbeschriftungen.
const hemiOf = () => S.mode === 'probe' ? (S.lat >= 0 ? 1 : -1) : S.mode === 'flight' ? ROUTES[S.route].sgn : 1;
const acKey = () => S.mode === 'flight' ? ROUTES[S.route].ac : S.mode === 'gyro' ? 'b732' : S.mode === 'probe' ? S.lat >= 0 ? S.probeAc : 'b789' : 'a359';
let cur = null, G = null, gKey = '';
// Zeit: AY73 und QF28 4 s je Stunde, Yellowknife – Resolute 12 s je Stunde, ein Tag am Pol 24 s
const KT = () => S.mode === 'flight' ? 4 : S.mode === 'gyro' ? 12 : 1, TH = () => S.mode === 'flight' ? ROUTES[S.route].T : S.mode === 'gyro' ? ROUTES.YRB.T : S.mode === 'sun' ? 24 : 0, runT = () => TH() * KT(), nowH = () => S.t / KT();
const gyroOpt = () => ({ ref: S.ref, nut: S.nutOn ? S.nut : null, real: S.real, fix: S.fix });
function gyroNow() { const k = JSON.stringify(gyroOpt()); if (k !== gKey) { gKey = k; G = gyroRun(gyroOpt()); trackKey = ''; } const n = G.L.length - 1, u = clamp(nowH() / G.T, 0, 1) * n, i = Math.min(n - 1, Math.floor(u)), a = G.L[i], b = G.L[i + 1], f = u - i; return { h: nowH(), ll: slerpLL(a.ll, b.ll, f), e: lerp(a.e, Math.abs(b.e - a.e) > 3 ? a.e : b.e, f), gt: n360(a.gt + n180(b.gt - a.gt) * (Math.abs(b.e - a.e) > 3 ? 0 : f)), plan: a.plan, off: lerp(a.off, b.off, f), left: lerp(a.left, b.left, f), u }; }
function updCur() {
  if (S.mode === 'flight') { cur = stateAt(S.route, nowH()); const d = S.hemi * S.lon0; cur.conv = n180(cur.conv + d); cur.griv = n180(cur.griv + d); cur.gt = n360(cur.gt + d); return; }
  let ll, gt, tt; if (S.mode === 'gyro') { const g = gyroNow(); ll = g.ll; gt = g.gt; cur = { g }; } else if (S.mode === 'sun') { S.utc = nowH(); ll = [89.9999, 0]; gt = 345; cur = {}; } else { ll = [S.lat, S.lon]; tt = S.tt; cur = {}; }
  const c = conv(ll, S.lon0), f = field(ll); if (tt === undefined) tt = n360(gt - c); Object.assign(cur, { ll, tt, gt: n360(tt + c), conv: c, var: f.d, griv: n180(c + f.d), mh: n360(tt - f.d), f });
}

/* ---------- Linien ---------- */
let lineM = null, lineKey = '', caseM = null, routeM = null, routeKey = '', trackM = null, trackKey = '', ruleM = null, ruleKey = '';
const lineEnds = () => S.line.split(';').map(x => x.split(',').map(Number));
const route = () => ROUTES[S.mode === 'gyro' ? 'YRB' : S.route];
function updLines() {
  const on = S.mode === 'flight' || S.mode === 'gyro', k = on ? (S.mode === 'gyro' ? 'YRB' : S.route) : '';
  if (k !== routeKey) { routeKey = k; routeM = dropLine(routeM); caseM = dropLine(caseM); if (k) { const r = ROUTES[k], p = []; for (let i = 0; i <= 300; i++) p.push(ballOf(r.at(r.D * i / 300), 0.012)); let L = 0; for (let i = 1; i <= 300; i++) L += p[i].distanceTo(p[i - 1]); r.len = L; caseM = dropLine(caseM); caseM = lineMesh([{ p, c: '#071630', w: S.mode === 'gyro' ? 7 : 8 }], { op: 0.55, order: 5 }); routeM = lineMesh([{ p, c: S.mode === 'gyro' ? '#8df0b4' : '#ffffff', w: S.mode === 'gyro' ? 3 : 4 }], { op: 1 }); routeM.U.uDim.value = S.mode === 'gyro' ? 1 : 0.6; } }
  if (routeM && S.mode !== 'gyro') { routeM.U.uTo.value = route().len * nowH() / route().T; } if (routeM) routeM.material.uniforms.uOp.value = 1;
  const tk = S.mode === 'gyro' ? gKey : ''; if (tk !== trackKey) { trackKey = tk; trackM = dropLine(trackM); if (tk) { const p = G.L.map(x => ballOf(x.ll, 0.014)); let L = 0; for (let i = 1; i < p.length; i++) L += p[i].distanceTo(p[i - 1]); trackM = lineMesh([{ p, c: '#ff5266', w: 4 }], { order: 7 }); trackM.len = L; trackM.U.uDim.value = 0.28; } }
  if (trackM) trackM.U.uTo.value = trackM.len * nowH() / G.T;
  const rk = S.map === 'rules' ? 'r' + S.hemi : ''; if (rk !== ruleKey) { ruleKey = rk; ruleM = dropLine(ruleM); if (rk) { const s = S.hemi, L = []; const a = [], b = []; for (let i = 0; i <= 180; i++) { a.push(ballOf([s > 0 ? 78 : -60, i * 2], 0.01)); b.push(ballOf(destOf(MAGP[s > 0 ? 'n' : 's'], i * 2, 1000), 0.011)); } L.push({ p: a, c: '#3f8cff', w: 4 }, { p: b, c: '#ff9a1f', w: 4, dash: 0.22 }); ruleM = lineMesh(L); } }
  // Gerade auf der Karte zwischen zwei Orten (weiss), dazu der Grosskreis (blau gestrichelt)
  if (S.line !== lineKey) { lineKey = S.line; lineM = dropLine(lineM); if (S.line) { const [a, b] = lineEnds(), A = planeXY(a, S.hemi), B = planeXY(b, S.hemi), p = [], q = []; for (let i = 0; i <= 60; i++) { const u = i / 60, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u); p.push(ballOf([S.hemi * (90 - 2 * Math.atan(Math.hypot(x, y) / 2) / DEG), Math.atan2(x, -S.hemi * y) / DEG], 0.014)); q.push(ballOf(slerpLL(a, b, u), 0.016)); } lineM = lineMesh([{ p, c: '#071630', w: 7 }, { p, c: '#ffffff', w: 4 }, { p: q, c: '#2f7dff', w: 3, dash: 0.16 }]); } }
}

/* ---------- Beschriftungen ---------- */
const inFl = () => S.mode === 'flight' || S.mode === 'gyro', far = () => S.view !== 'chase';
const poleLb = mkLabel('', 'tag', () => posOf([S.hemi * 90, 0], 0.02), { pr: 3, c: '#5b9dff', show: () => far() && S.mode !== 'sun' && (!cur || distNM(cur.ll, [S.hemi * 90, 0]) > 260) });
const magLb = mkLabel('', 'tag', () => posOf(MAGP[S.hemi > 0 ? 'n' : 's'], 0.02), { pr: 3, c: '#ff8a1f', show: far });
const aLb = mkLabel('', 'ap', () => posOf(route().a[1], 0.01), { pr: 4, c: '#fff', show: inFl }), bLb = mkLabel('', 'ap', () => posOf(route().b[1], 0.01), { pr: 4, c: '#fff', show: inFl });
const acLb = mkLabel('', 'ac', () => AC.p.clone().addScaledVector(AC.up, AC.L * 0.2), { pr: 1, show: () => far() && S.mode !== 'probe' });
const tipL = (ang, r) => { const a = ang() * DEG, F = AC.F; return rose.position.clone().addScaledVector(F.gn, Math.cos(a) * AC.L * 1.02 * r).addScaledVector(F.ge, Math.sin(a) * AC.L * 1.02 * r); };
const nShow = c => () => S.arrows && S.norths.includes(c) && !!AC.F;
mkLabel('GN', 'nth', () => tipL(() => 0, 1.13), { pr: 0, c: '#d6248a', keep: 1, show: nShow('g') });
mkLabel('TN', 'nth', () => tipL(() => cur.conv, S.norths.includes('g') && Math.abs(cur.conv) < 24 ? 1.36 : 1.13), { pr: 0, c: '#178f4c', keep: 1, show: nShow('t') });
mkLabel('MN', 'nth', () => { const a = cur.griv + AC.wob, c = (S.norths.includes('g') && Math.abs(n180(a)) < 24) + (S.norths.includes('t') && Math.abs(n180(a - cur.conv)) < 24); return tipL(() => a, 1.06 + 0.23 * c + (c === 1 && Math.abs(cur.conv) < 24 && S.norths.length === 3 ? 0.23 : 0)); }, { pr: 0, c: '#c96a00', keep: 1, show: nShow('m') });
mkLabel('Sun', 'nth', () => tipL(() => sunGrid(S.utc), 1.42), { pr: 0, c: '#a87b00', keep: 1, show: () => S.mode === 'sun' && S.season === 'summer' });
const vFL = mkLabel('Magnetic force', 'tag', () => vF.localToWorld(V(0, vF.h.position.y, 0)), { pr: 2, c: '#ff7a3c', keep: 1, show: () => S.vec && inChase() });
const vHL = mkLabel('Horizontal part<small>turns the compass</small>', 'tag', () => vH.visible ? vH.localToWorld(V(0, vH.h.position.y, 0)) : null, { pr: 2, c: '#ffa02e', keep: 1, show: () => S.vec && inChase() }); void vFL; void vHL;
const RULE_L = [mkLabel('78°N<small>North Polar Area</small>', 'tag', () => S.hemi > 0 ? posOf([78, -20], 0.01) : posOf([-60, 60], 0.01), { pr: 2, c: '#3f8cff', keep: 1, show: () => S.map === 'rules' && far() }), mkLabel('1,000 NM<small>around the magnetic pole</small>', 'tag', () => posOf(destOf(MAGP[S.hemi > 0 ? 'n' : 's'], S.hemi > 0 ? 250 : 180, 1000), 0.01), { pr: 2, c: '#ff9a1f', keep: 1, show: () => S.map === 'rules' && far() })];
['A', 'B'].forEach((n, i) => mkLabel(n, 'ap', () => posOf(lineEnds()[i], 0.01), { pr: 1, c: '#2f7dff', keep: 1, show: () => !!S.line && far() }));
// Meridiane am Rand des Bildes
for (let l = -150; l <= 180; l += 30) mkLabel(lonT(l), 'mer', () => posOf([S.hemi * (S.mo > 0.5 ? 49 : 58), l], 0.01), { pr: 6, keep: 1, edge: false, show: () => far() && S.mode !== 'gyro' && (!phone() || l % 90 === 0) });
// Werte der Linien gleicher Variation oder Grivation: Schnittpunkte mit zwei Breitenkreisen
const ISO = [], isoL = []; let isoKey = '';
function updIso() {
  const k = S.map === 'var' || S.map === 'griv' ? S.map + S.hemi + S.lon0 : ''; if (k === isoKey) return; isoKey = k; ISO.length = 0; if (!k) return;
  const v = ll => S.map === 'var' ? field(ll).d : griv(ll, S.lon0); const st = S.map === 'var' ? 10 : 30; for (const la of phone() ? [62] : S.map === 'var' ? [77, 63] : [70, 60.5]) { let a = v([S.hemi * la, -180]); for (let l = -178; l <= 180; l += 2) { const b = v([S.hemi * la, l]), d = n180(b - a), lo = Math.min(a, a + d), hi = Math.max(a, a + d); for (let m = Math.ceil(lo / st) * st; m < hi; m += st) if (Math.abs(d) < 30 && !ISO.some(x => distNM(x.ll, [S.hemi * la, l]) < 380)) ISO.push({ ll: [S.hemi * la, l - 2 + 2 * Math.abs((m - a) / d)], t: ew(n180(m)) }); a = b; } }
  while (isoL.length < ISO.length) { const i = isoL.length; isoL.push(mkLabel('', 'iso', () => ISO[i] ? posOf(ISO[i].ll, 0.01) : null, { pr: 5, keep: 1, edge: false, show: () => far() && !!ISO[i] && !!isoKey })); } ISO.forEach((x, i) => setLabel(isoL[i], x.t));
}
function updLabelText() {
  const n = S.hemi > 0; setLabel(poleLb, n ? 'North Pole' : 'South Pole'); setLabel(magLb, `Magnetic pole<small>${n ? '85.4°N 133.5°E' : '63.8°S 135.0°E'}</small>`); if (inFl()) { setLabel(aLb, route().a[0]); setLabel(bLb, route().b[0]); }
  setLabel(acLb, TYPES[acKey()].n + (S.mode === 'gyro' ? `<small>${Math.abs(cur.g.off) < 0.5 ? 'on track' : fmt(Math.abs(cur.g.off)) + ' NM ' + (cur.g.off > 0 ? 'right' : 'left')}</small>` : S.mode === 'sun' ? '<small>at the North Pole</small>' : `<small>GT ${p3(cur.gt)} · TT ${p3(cur.tt)}</small>`)); setLabel(RULE_L[0], n ? '78°N<small>North Polar Area</small>' : '60°S<small>South Polar Area</small>');
}
