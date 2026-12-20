// Abläufe: für jeden Teil (Reichweite, Warteschleife, Steigflug, Gleitflug, Cost Index) und jeden Vergleich die Bahnen
// (Name, Farbe, Rechnung) bauen, dann zur Zeit S.t jedes Flugzeug setzen und die Spuren zeichnen.
let SC = null;                       // aktueller Ablauf: { kind, lanes: [{ n, s, key, run, z, … }], T (h), play (s) }
const laneZ = (i, n, gap) => (i - (n - 1) / 2) * gap;
const laneSpan = () => SC ? Math.max(...SC.lanes.map(l => Math.abs(l.z))) : GAP;
const laneEnd = l => l.run.T + (SC && SC.kind === 'climb' ? (l.tr || 0) + (l.dl || 0) : 0);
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
  // Startlauf vor dem Steigflug (nur Bild): ab der Schwelle aus dem Stand, gleichmässig beschleunigt bis zum Abheben bei x = 0.
  // Strecke und Abhebegeschwindigkeit als Lehrwerte je Muster und Masse; die Steigflug-Rechnung bleibt unverändert.
  // Nach dem Abheben beschleunigt das Flugzeug im Bild in TB Sekunden von der Abhebe- auf die Steiggeschwindigkeit
  // (auf derselben Bahn, nur etwas später): dl = Verzug in Stunden.
  const jet = S.ac === 'a321', mr = p.m / (jet ? 75 : 26);
  L.forEach((l, i) => {
    l.run = climbRun(l.o); l.z = i ? RWY_Z : -RWY_Z;
    l.dr = Math.min(RWY_L * 0.8, (jet ? 1.0 : 0.55) * mr * mr * (1 + (p.dT || 0) * 0.012));
    l.vlof = (jet ? 150 : 115) * Math.sqrt(mr);
    l.tr = 2 * l.dr / l.vlof;                                // Startlauf in Stunden
    l.r0 = clamp(l.vlof * KT / (l.run.pts[0].vt || 1), 0.3, 1);
    l.dl = (1 - l.r0) * TB * 0.5 / 3600;
  });
  const sc = { kind: 'climb', lanes: L, T: Math.max(...L.map(l => l.run.T + l.tr + l.dl)), play: 18 };
  // Zeit (Bild, h), wann die Flugzeuge den Grat erreichen: tA das erste 1,5 NM davor, tB das letzte 0,6 NM danach
  const at = (l, x) => { const a = l.run.at('x', x); return a ? l.tr + l.dl + a.t : sc.T; };
  sc.tA = Math.min(...L.map(l => at(l, OBX - 1.5))); sc.tB = Math.min(sc.T, Math.max(...L.map(l => at(l, OBX + 0.6))));
  sc.tV = at(L[1] || L[0], OBX); sc.tX = at(L[0], OBX);                // wann Vy und Vx über (oder in) den Grat fliegen
  // Zeitraffer (Sekunden Flug je Sekunde Bild): Startlauf zügig, Abheben langsam, dann schneller; am Grat (Vy, dann Vx)
  // fast wie in Echtzeit, damit man sieht, wer drüber kommt
  sc.rate = t => {
    const l = L[0], s = (t - l.tr) * 3600;
    if (s < 0) return lerp(10, 4, smooth(t / l.tr, 0.55, 0.95)) / 3600;
    const near = t0 => 1 - smooth(Math.abs(t - t0) * 3600, 3, 10);
    return lerp(lerp(3, 18, smooth(s, 10, 40)), 3.5, Math.max(near(sc.tV), near(sc.tX))) / 3600;
  };
  return sc;
}
const TB = 14;
// Zeit in der Rechnung (s) zur Zeit im Bild sv (s nach dem Abheben)
function runSec(l, sv) { if (sv >= TB) return sv - (1 - l.r0) * TB * 0.5; const u = sv / TB; return l.r0 * sv + (1 - l.r0) * TB * (u * u * u - u * u * u * u / 2); }
// Längsneigung im Steigflug: Bahnwinkel plus Anstellwinkel (grösser bei kleiner Fahrt)
const climbPitch = (gam, ve) => Math.atan(EXC * (gam || 0)) + clamp(7 * Math.pow(150 / Math.max(80, ve / KT), 2), 2, 9) * DEG;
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
  const cl = SC.kind === 'climb', base = cl ? Yc(P().h0) : 0;
  // Sonne: im Steigflug von Süden (Licht von der Seite, die Hänge bekommen Form), sonst wie bisher
  SUN.copy(cl ? SUN_CL : SUN_DEF); keyL.position.copy(SUN).multiplyScalar(200);
  RIDGE.visible = cl; RIDGE.position.y = base; ground.position.y = base; CLOUD.mesh.position.y = base; SHADOWS.visible = cl; groundU.uHaze.value = cl ? 1 : 0;
  if (cl) { buildRidge(P().ob); AIRP.position.set(-SC.lanes[0].dr - 46 * KM, base, 0); }
  useClouds(cl ? 'climb' : 'def');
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
  if (SC.kind === 'climb') {
    const h0 = P().h0, base = Yc(h0), p0 = R.pts[0];
    // Rotation ab VR (93 % der Rollzeit) mit gut 2,5°/s, beim Abheben rund 10°, dann weich in die Steiglage
    const tau = (t - l.tr * 0.93) * 3600, rotK = smooth(tau, 0, 5.5);
    if (t < l.tr) {                                          // Startlauf auf der Piste
      const u = t / l.tr, x = -l.dr * (1 - u * u);
      return { p: V(x, base, l.z), yaw: 0, pitch: rotK * climbPitch(p0.gam, p0.ve), roll: 0, gear: 1, conf: 2, lk: 1, a: Object.assign({}, p0, { x: 0, h: h0, done: false, gnd: true, v: l.vlof * u }) };
    }
    const sv = (t - l.tr) * 3600, tt = runSec(l, sv) / 3600;
    const P0 = R.pts; let i = 1; while (i < P0.length - 1 && P0[i].t < tt) i++;
    const b0 = P0[i - 1], b1 = P0[i], u = clamp((tt - b0.t) / ((b1.t - b0.t) || 1), 0, 1), x = lerp(b0.x, b1.x, u), h = lerp(b0.h, b1.h, u);
    const pitch = rotK * climbPitch(lerp(b0.gam, b1.gam, u), lerp(b0.ve, b1.ve, u));
    // Fahrwerk 3 s nach dem Abheben, in 9 s eingefahren; Klappen zwischen 1000 und 2600 ft über dem Platz eingefahren
    const gear = 1 - smooth(sv, 3, 12), conf = 2 * (1 - smooth(h - h0, 1000, 2600));
    return { p: V(x, base + Yc(h - h0), l.z), yaw: 0, pitch, roll: 0, gear, conf, lk: 1 - smooth(sv, 0, 10), a: Object.assign({}, b0, { x, h, done: tt >= R.T }) };
  }
  const P0 = R.pts; let i = 1; while (i < P0.length - 1 && P0[i].t < t) i++;
  const b0 = P0[i - 1], b1 = P0[i], u = clamp((t - b0.t) / ((b1.t - b0.t) || 1), 0, 1), x = lerp(b0.x, b1.x, u), h = lerp(b0.h, b1.h, u);
  const pitch = -Math.atan(b0.sink / b0.vt) + 1 * DEG;
  return { p: V(x, Y(h), l.z), yaw: 0, pitch, roll: 0, gear: 0, conf: 0, lk: 0, a: Object.assign({}, b0, { x, h, done: t >= R.T }) };
}
function placePlanes() {
  if (!SC) return;
  SC.lanes.forEach((l, i) => {
    const q = laneAt(l, S.t), pl = PLANES[i]; if (!pl) return;
    pl.out.position.copy(q.p); pl.lift = 0; pl.out.rotation.set(q.roll, q.yaw, q.pitch);
    setPose(pl, q.gear || 0, q.conf || 0); pl.liftK = q.lk || 0;
    const done = laneDone(i) && SC.kind !== 'climb';
    pl.out.visible = !(done && (SC.kind === 'hold' || SC.kind === 'line'));
    // Steigflug: unter dem Gelände rot durchscheinend; Boden für den Schatten
    const cl = SC.kind === 'climb';
    q.inside = cl && q.p.y < terrainY(q.p.x, q.p.z) - 0.002;
    setGhost(pl, !!q.inside); pl.gy = cl ? RIDGE.position.y : null;
    l.now = q;
  });
}

/* ---------- Pläne (gestrichelt) und Spuren (durchgezogen) ---------- */
function pathPts(l, t1, n) {
  const out = [], T1 = Math.min(t1, laneEnd(l));
  if (SC.kind === 'line') return seg(V(0, l.y, l.z), V(runAt(l.run, T1).d, l.y, l.z), 160);
  if (SC.kind === 'hold') { const N = 120; for (let k = 0; k <= N; k++) { const q = holdPos(l, l.per * k / N); out.push(V(q.x, l.y, q.z)); } return out; }
  const t0 = SC.kind === 'climb' ? l.tr : 0;                 // Steigflug: Spur ab dem Abheben (nicht auf der Piste)
  if (T1 <= t0) return out;
  for (let k = 0; k <= n; k++) out.push(laneAt(l, t0 + (T1 - t0) * k / n).p);
  return out;
}
// Steigflug: Stücke über und im Gelände trennen
function splitTerrain(pts) {
  const up = [], dn = []; let cur = null, inside = null;
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], s = p.y < terrainY(p.x, p.z) - 0.001;
    // neuer Abschnitt: den vorigen Punkt mitnehmen, damit die Linie am Übergang lückenlos ist
    if (s !== inside) { cur = k ? [pts[k - 1], p] : [p]; (s ? dn : up).push(cur); inside = s; } else cur.push(p);
  }
  return { up, dn };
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
  const lines = [], xr = [];
  if (SC.kind === 'climb') SC.lanes.forEach((l, i) => { const s = splitTerrain(pathPts(l, S.t, 140)); s.up.forEach(p => lines.push({ p, c: LANE_C[i], a: 1 })); s.dn.forEach(p => xr.push({ p, c: '#ff4d5e', a: 0.95, dash: Math.max(4, Math.round(p[0].distanceTo(p[p.length - 1]) / 0.05)) })); });
  else if (SC.kind !== 'hold') SC.lanes.forEach((l, i) => lines.push({ p: pathPts(l, S.t, 80), c: LANE_C[i], a: 1 }));
  trailMesh.geometry = tubeGeo(lines, trailMesh.geometry); trailX.geometry = tubeGeo(xr, trailX.geometry);
  poleMesh.visible = true;
}
