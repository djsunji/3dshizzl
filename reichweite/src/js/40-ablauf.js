// Abläufe: für jeden Teil (Reichweite, Warteschleife, Steigflug, Gleitflug, Cost Index) und jeden Vergleich die Bahnen
// (Name, Farbe, Rechnung) bauen, dann zur Zeit S.t jedes Flugzeug setzen und die Spuren zeichnen.
let SC = null;                       // aktueller Ablauf: { kind, lanes: [{ n, s, key, run, z, … }], T (h), play (s) }
const laneZ = (i, n, gap) => (i - (n - 1) / 2) * gap;
const laneSpan = () => SC ? Math.max(...SC.lanes.map(l => Math.abs(l.z))) : GAP;
const laneEnd = l => l.run.T + (SC && SC.kind === 'climb' ? l.tr || 0 : 0);
const laneDone = i => SC && SC.lanes[i] && S.t >= laneEnd(SC.lanes[i]) - 1e-6;
const isJet = () => S.ac === 'a321';
const ACN = () => ACS[S.ac].n;

// Namen der Fahrten
const SPN = {
  vmd: ['VMD', 'minimum drag'], vmp: ['VMP', 'minimum power'], minff: ['VMD', 'least fuel per hour'], mrc: ['MRC', 'maximum range cruise'], lrc: ['LRC', 'long-range cruise, 99 %'],
  'M0.82': ['M.82', 'fast, near MMO'], vmax: ['Max cruise', 'all the power'], 'x0.85': ['Slower', '0.85 × VMD'], mrcw: ['MRC for the wind', 'best over the ground'],
};
function rangeLanes(p) {
  const base = { ac: S.ac, m: p.m, fl: p.fl, fuel: p.fuel, wind: p.wind, dT: p.dT };
  const L = [];
  if (p.cmp === 'speed') {
    const ks = isJet() ? ['vmd', 'mrc', 'lrc', 'M0.82'] : ['vmp', 'vmd', 'lrc', 'vmax'];
    ks.forEach(k => { const nm = isJet() && k === 'vmd' ? ['VMD', 'max endurance speed'] : !isJet() && k === 'vmd' ? ['VMD', 'max range (propeller)'] : !isJet() && k === 'vmp' ? ['VMP', 'max endurance (propeller)'] : !isJet() && k === 'lrc' ? ['LRC', '99 % of max range'] : SPN[k]; L.push({ key: k, n: nm[0], s: nm[1], o: Object.assign({}, base, { spd: k }) }); });
  } else if (p.cmp === 'alt') {
    const opt = srByLevel({ ac: S.ac, m: p.m, dT: p.dT, wind: p.wind }).opt.fl;
    const fls = isJet() ? [20000, 28000, opt, 41000].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4) : [5000, 15000, 25000];
    fls.forEach(fl => L.push({ key: 'fl' + fl, n: flS(fl), s: fl === opt && isJet() ? 'optimum level' : (isJet() ? 'at MRC' : 'at VMD'), o: Object.assign({}, base, { fl, spd: 'mrc' }) }));
  } else if (p.cmp === 'wind') {
    const w = p.wind || -80, wn = (w < 0 ? -w + ' kt headwind' : w + ' kt tailwind');
    L.push({ key: 'calm', n: 'No wind', s: 'MRC', o: Object.assign({}, base, { wind: 0, spd: 'mrc' }) });
    L.push({ key: 'same', n: wn, s: 'same speed as in calm air', o: Object.assign({}, base, { wind: w, spd: curves(Object.assign({}, base, { wind: 0 })).mrc.ve / KT }) });
    L.push({ key: 'adj', n: wn, s: w < 0 ? 'flown faster: best for the wind' : 'flown slower: best for the wind', o: Object.assign({}, base, { wind: w, spd: 'mrcw' }) });
  } else if (p.cmp === 'mass') {
    const ms = isJet() ? [62, 78, 94] : [21, 25, 29];
    ms.forEach(m => L.push({ key: 'm' + m, n: m + ' t', s: 'at its own MRC', o: Object.assign({}, base, { m, spd: 'mrc' }) }));
  }
  L.forEach((l, i) => { l.run = cruiseRun(l.o); l.z = laneZ(i, L.length, GAP); l.y = Y(l.o.fl); });
  return { kind: 'line', lanes: L, T: Math.max(...L.map(l => l.run.T)), play: 22 };
}
function holdLanes(p) {
  const base = { ac: S.ac, m: p.m, fl: p.fl, fuel: p.fuel, dT: p.dT };
  const L = [];
  if (p.cmp === 'speed') {
    const ks = isJet() ? [['x0.85', 'Slower', '0.85 × VMD'], ['minff', 'VMD', 'max endurance (jet)'], ['mrc', 'MRC', 'max range speed']] : [['vmp', 'VMP', 'max endurance (propeller)'], ['vmd', 'VMD', 'max range speed'], ['lrc', 'LRC', 'faster']];
    ks.forEach(([k, n, s]) => L.push({ key: k, n, s, o: Object.assign({}, base, { spd: k }) }));
  } else if (p.cmp === 'alt') {
    (isJet() ? [10000, 20000, 30000] : [5000, 15000, 25000]).forEach(fl => L.push({ key: 'fl' + fl, n: flS(fl), s: isJet() ? 'at VMD' : 'at VMP', o: Object.assign({}, base, { fl, spd: isJet() ? 'minff' : 'vmp' }) }));
  } else if (p.cmp === 'mass') {
    (isJet() ? [60, 72, 84] : [20, 24, 28]).forEach(m => L.push({ key: 'm' + m, n: m + ' t', s: isJet() ? 'at its own VMD' : 'at its own VMP', o: Object.assign({}, base, { m, spd: isJet() ? 'minff' : 'vmp' }) }));
  }
  L.forEach((l, i) => {
    l.run = holdRun(l.o); l.z = laneZ(i, L.length, 13); l.y = Y(l.o.fl);
    const vt = l.run.vt0 / KT, r = Math.max(vt / (60 * Math.PI), (vt * KT) * (vt * KT) / (G0 * Math.tan(25 * DEG)) / NM);
    l.leg = vt / 60 * (l.o.fl > 14000 ? 1.5 : 1); l.r = r; l.per = 2 * l.leg + TAU * r;
  });
  return { kind: 'hold', lanes: L, T: Math.max(...L.map(l => l.run.T)), play: 20 };
}
function climbLanes(p) {
  const base = { ac: S.ac, m: p.m, h0: p.h0, dh: 10000, dT: p.dT, n: p.n };
  const L = [{ key: 'vx', n: 'Vx', s: 'best angle: most height per mile', o: Object.assign({}, base, { spd: 'vx' }) }, { key: 'vy', n: 'Vy', s: 'best rate: most height per minute', o: Object.assign({}, base, { spd: 'vy' }) }];
  // Startlauf vor dem Steigflug (nur Bild): aus dem Stand bis zum Abheben am Pistenende, gleichmässig beschleunigt.
  // Strecke und Abhebegeschwindigkeit als Lehrwerte je Muster und Masse; Steigflug-Rechnung bleibt unverändert.
  const A = ACS[S.ac], jet = S.ac === 'a321', mr = p.m / (jet ? 75 : 26);
  L.forEach((l, i) => {
    l.run = climbRun(l.o); l.z = i ? RWY_Z : -RWY_Z;
    l.dr = Math.min(RWY_L * 0.94, (jet ? 1.0 : 0.55) * mr * mr * (1 + (p.dT || 0) * 0.012));
    l.vlof = (jet ? 150 : 115) * Math.sqrt(mr);
    l.tr = 0.5 * 2 * l.dr / l.vlof;                         // im Bild halb so lang wie echt (sonst wartet man lange)
  });
  return { kind: 'climb', lanes: L, T: Math.max(...L.map(l => l.run.T + l.tr)), play: 18 };
}
function glideLanes(p) {
  const base = { ac: S.ac, m: p.m, fl: p.fl, wind: p.wind, dT: p.dT };
  const L = [{ key: 'vmd', n: 'VMD', s: 'best glide angle: farthest', o: Object.assign({}, base, { spd: 'vmd' }) }, { key: 'vmp', n: 'VMP', s: 'least sink: longest in the air', o: Object.assign({}, base, { spd: 'vmp' }) }, { key: 'x1.35', n: 'Faster', s: '1.35 × VMD', o: Object.assign({}, base, { spd: 'x1.35' }) }];
  if (p.wind) L.push({ key: 'best', n: 'Best for the wind', s: p.wind < 0 ? 'faster than VMD into the wind' : 'a little slower with the wind', o: Object.assign({}, base, { spd: 'best' }) });
  L.forEach((l, i) => { l.run = glideRun(l.o); l.z = laneZ(i, L.length, 2.4); });
  return { kind: 'glide', lanes: L, T: Math.max(...L.map(l => l.run.T)), play: 18 };
}
function ciLanes(p) {
  const base = { ac: 'a321', m: p.m, fl: p.fl, fuel: 30, wind: p.wind, dT: p.dT, dist: p.dist };
  const L = [[0, 'CI 0', 'least fuel = MRC'], [p.ci, 'CI ' + p.ci, 'your airline'], [999, 'CI 999', 'least time']].map(([ci, n, s]) => ({ key: 'ci' + ci, n, s, ci, o: Object.assign({}, base, { ci, spd: ci === 0 ? 'mrc' : 'econ' }) }));
  if (p.ci === 0 || p.ci === 999) L.splice(1, 1);
  L.forEach((l, i) => { l.run = cruiseRun(l.o); l.z = laneZ(i, L.length, GAP); l.y = Y(l.o.fl); });
  return { kind: 'line', lanes: L, T: Math.max(...L.map(l => l.run.T)), play: 18, dist: p.dist };
}
const BUILD = { range: rangeLanes, hold: holdLanes, climb: climbLanes, glide: glideLanes, ci: ciLanes };

/* ---------- Neu rechnen und die Welt dazu einrichten ---------- */
function recompute() {
  if (S.mode === 'ci') S.ac = 'a321';
  SC = BUILD[S.mode](P());
  if (S.sel >= SC.lanes.length) S.sel = 0;
  // Flugzeuge
  PLANES.forEach((p, i) => { if (p) p.out.visible = !!SC.lanes[i]; });
  SC.lanes.forEach((l, i) => planeFor(i, l.o.ac));
  // Welt
  const line = SC.kind === 'line';
  TICKS.visible = line; AIRP.visible = SC.kind === 'climb'; GLAP.visible = SC.kind === 'glide';
  if (line) { const maxD = Math.max(...SC.lanes.map(l => l.run.D)); const ty = Math.min(...SC.lanes.map(l => l.y)) - 0.4; TICKS.userData.y = ty; buildTicks(Math.ceil(maxD / 100) * 100 + 100, laneSpan() + 5, 100, ty); }
  if (SC.kind === 'climb') { buildRidge(P().ob); AIRP.position.y = Y(P().h0); }
  clearFixes(); if (SC.kind === 'hold') SC.lanes.forEach(l => { l.fix = fixAt(0, l.z); l.fix.ring.scale.setScalar(Math.max(1, l.r * 0.5)); });
  buildPlans();
  S.t = Math.min(S.t, SC.T);
}

/* ---------- Lage eines Flugzeugs zur Zeit t ---------- */
// Rückgabe: { p (Vector3), yaw, pitch, roll, a (Probe der Rechnung) }
function holdPos(l, s) {
  // Rennbahn rechts herum, Funkfeuer am Ende des Anflugschenkels (inbound nach +x), Mitte der Kurven in z + r
  const per = l.per, u = ((s % per) + per) % per, L = l.leg, r = l.r, x0 = -L, z = l.z;
  if (u < L) return { x: x0 + u, z, yaw: 0, roll: 0 };                                                     // inbound zum Fix
  if (u < L + Math.PI * r) { const a = (u - L) / r; return { x: Math.sin(a) * r, z: z + r - Math.cos(a) * r, yaw: -a, roll: 1 }; }   // Kurve am Fix
  if (u < 2 * L + Math.PI * r) { const q = u - L - Math.PI * r; return { x: -q, z: z + 2 * r, yaw: Math.PI, roll: 0 }; }          // outbound
  const a = (u - 2 * L - Math.PI * r) / r; return { x: x0 - Math.sin(a) * r, z: z + r + Math.cos(a) * r, yaw: Math.PI - a, roll: 1 };
}
function laneAt(l, t) {
  const R = l.run, a = runAt(R, t);
  if (SC.kind === 'line') return { p: V(a.d, l.y, l.z), yaw: 0, pitch: 0, roll: 0, a };
  if (SC.kind === 'hold') { const s = a.d, q = holdPos(l, s); return { p: V(q.x, l.y, q.z), yaw: q.yaw, pitch: 0, roll: q.roll * 25 * DEG, a }; }
  // Steigflug und Gleitflug: x Strecke über Grund (NM), h Höhe (ft)
  if (SC.kind === 'climb' && t < l.tr) {                     // Startlauf auf der Piste, am Ende rotieren
    const u = t / l.tr, x = -l.dr * (1 - u * u), rot = smooth(u, 0.86, 1) * 8 * DEG;
    return { p: V(x, Y(P().h0), l.z), yaw: 0, pitch: rot, roll: 0, gear: true, lk: 1, a: Object.assign({}, R.pts[0], { x: 0, h: P().h0, done: false, gnd: true, v: l.vlof * u }) };
  }
  if (SC.kind === 'climb') t -= l.tr;
  const P0 = R.pts; let i = 1; while (i < P0.length - 1 && P0[i].t < t) i++;
  const b0 = P0[i - 1], b1 = P0[i], u = clamp((t - b0.t) / ((b1.t - b0.t) || 1), 0, 1), x = lerp(b0.x, b1.x, u), h = lerp(b0.h, b1.h, u);
  const base = SC.kind === 'climb' ? Y(P().h0) : 0, hy = SC.kind === 'climb' ? Y(h - P().h0) + base : Y(h);
  // Lage im Bild passend zur (überhöhten) Bahn; nach dem Abheben weich von der Rotation in den Steigflug
  let pitch = SC.kind === 'climb' ? Math.atan(EX * (b0.gam || 0)) + 3 * DEG : -Math.atan(b0.sink / b0.vt) + 1 * DEG;
  let gear = false, lk = 0;
  if (SC.kind === 'climb') { const k = smooth(t, 0, 0.004); pitch = lerp(8 * DEG, pitch, k); gear = t < 0.0028; lk = 1 - smooth(t, 0, 0.003); }
  return { p: V(x, hy, l.z), yaw: 0, pitch, roll: 0, gear, lk, a: Object.assign({}, b0, { x, h, done: t >= R.T }) };
}
function placePlanes() {
  if (!SC) return;
  SC.lanes.forEach((l, i) => {
    const q = laneAt(l, S.t), pl = PLANES[i]; if (!pl) return;
    pl.out.position.copy(q.p); pl.lift = 0; pl.out.rotation.set(q.roll, q.yaw, q.pitch);
    setGear(pl, !!q.gear); pl.liftK = q.lk || 0;
    const done = laneDone(i) && SC.kind !== 'climb';
    pl.out.visible = !(done && (SC.kind === 'hold' || SC.kind === 'line'));
    l.now = q;
  });
}

/* ---------- Pläne (gestrichelt) und Spuren (durchgezogen) ---------- */
function pathPts(l, t1, n) {
  const out = [], T1 = Math.min(t1, laneEnd(l));
  if (SC.kind === 'line') return seg(V(0, l.y, l.z), V(runAt(l.run, T1).d, l.y, l.z), 160);
  if (SC.kind === 'hold') { const N = 120; for (let k = 0; k <= N; k++) { const q = holdPos(l, l.per * k / N); out.push(V(q.x, l.y, q.z)); } return out; }
  for (let k = 0; k <= n; k++) out.push(laneAt(l, T1 * k / n).p);
  return out;
}
function buildPlans() {
  const lines = [], poles = [];
  SC.lanes.forEach((l, i) => {
    const c = LANE_C[i], end = laneAt(l, laneEnd(l)).p;
    lines.push({ p: pathPts(l, laneEnd(l), 120), c, a: SC.kind === 'hold' ? 0.9 : 0.45, dash: SC.kind === 'hold' ? 0 : Math.max(8, Math.round(end.x / (SC.kind === 'line' ? 25 : 1.2))) });
    if (SC.kind === 'line' || SC.kind === 'glide') poles.push({ p: seg(V(end.x, 0, l.z), V(end.x, end.y, l.z), 24), c, a: 0.7 });
    if (SC.kind === 'hold') poles.push({ p: seg(V(0, 0, l.z), V(0, l.y, l.z), 24), c, a: 0.55, dash: 24 });
    ENDS[i].position.copy(end);
  });
  ENDS.forEach((e, i) => { e.visible = !!SC.lanes[i] && SC.kind !== 'hold' && SC.kind !== 'climb'; });
  planMesh.geometry = tubeGeo(lines, planMesh.geometry); poleMesh.geometry = tubeGeo(poles, poleMesh.geometry);
  trailT = -1;
}
let trailT = -1;
function scaleEnds() { ENDS.forEach(e => { const d = camera.position.distanceTo(e.position); e.scale.setScalar(d * PX.k * 6); }); }
function buildTrails() {
  if (!SC || Math.abs(trailT - S.t) < 1e-9) return; trailT = S.t;
  const lines = [];
  if (SC.kind !== 'hold') SC.lanes.forEach((l, i) => lines.push({ p: pathPts(l, S.t, 80), c: LANE_C[i], a: 1 }));
  trailMesh.geometry = tubeGeo(lines, trailMesh.geometry);
  poleMesh.visible = true;
}
