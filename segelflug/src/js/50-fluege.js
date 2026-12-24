// Die Flüge über dem echten Jura: Kreisen im Aufwind über dem Chasseron, Rennen vom Soliat nach Montricher, Delfinflug, Endanflug, Selberfliegen.
const FLY = group(scene), PATHS = tubes(2.6), COURSE = tubes(1.8), COLS = flowTubes(2, 0.35), POLES = tubes(1.4), NEEDL = tubes(2.4), OWNTR = tubes(3.4); PATHS.renderOrder = 6; COURSE.renderOrder = 5; COLS.renderOrder = 4; POLES.renderOrder = 4; NEEDL.renderOrder = 8; OWNTR.renderOrder = 7; FLY.add(PATHS, COURSE, COLS, POLES, NEEDL, OWNTR);
const hP = (R, i) => V(R.x[i], R.h[i] / 1000, R.z[i]);
function pathOf(R, st) { const p = [], n = R.t.length - 1; for (let i = 0; i < n; i += R.ph[i] === 'climb' ? 5 : st || 8) p.push(hP(R, i)); p.push(hP(R, n)); return p; }
function at(R, t) { const f = clamp(t / DT, 0, R.t.length - 1), i = Math.min(R.t.length - 2, Math.floor(f)), u = f - i, m = A => lerp(A[i], A[i + 1], u); return { x: m(R.x), z: m(R.z), h: m(R.h), hdg: R.hdg[i] + w180(R.hdg[i + 1] - R.hdg[i]) * u, bank: m(R.bank), v: m(R.v), vs: m(R.vs), air: m(R.air), ph: R.ph[i + 1], s: m(R.s), i, end: t >= R.t[R.t.length - 1] - 0.01 }; }
const last = R => R.t[R.t.length - 1];
// Aufwind als wandernde Bänder: innen hinauf (orange), am Rand hinunter (blau)
function thermalLines(cx, cz, y0, y1, R, n, dn) {
  const L = [], q = rng(Math.round(Math.abs(cx * 997 + cz * 131)) + 3); for (let i = 0; i < n; i++) { const a = i * 2.39996, r = R * 0.8 * Math.sqrt((i + 0.4) / n), p = [], w = 0.4 * q(); for (let k = 0; k <= 18; k++) { const u = k / 18, f = (0.62 + 0.38 * sstep(0, 0.35, u)) * (1 + 0.5 * sstep(0.88, 1, u)); p.push(V(cx + Math.cos(a + u * w) * r * f, lerp(y0(cx + Math.cos(a) * r, cz + Math.sin(a) * r), y1, u), cz + Math.sin(a + u * w) * r * f)); } L.push({ p, c: COL.up, a: lerp(0.9, 0.55, r / R), dash: 5 }); }
  for (let i = 0; i < (dn || 0); i++) { const a = i / dn * TAU + 0.2, r = R * (1.45 + 0.3 * (i % 2)), p = []; for (let k = 0; k <= 12; k++) { const u = k / 12, f = 1 - 0.25 * (1 - sstep(0, 0.15, u)); p.push(V(cx + Math.cos(a) * r * f, lerp(y1 - 0.03, y0(cx + Math.cos(a) * r, cz + Math.sin(a) * r), u), cz + Math.sin(a) * r * f)); } L.push({ p, c: COL.dn, a: 0.7, dash: 4 }); } return L;
}
const grd = (x, z) => hAt(x, z) + 0.02;

/* ---------- Kreisen: Aufwind über dem Chasseron ---------- */
const TC = { x: PTS[2].x, z: PTS[2].z }, TH1 = { L: [], tr: [], h0: 1850, top: 2440 };
const thO = b => ({ bank: b, W0: S.W0, Rt: S.Rt, off: S.off, m: S.m });
function thReset() { TH1.L = (S.cmp ? [S.bank, 20, 60] : [S.bank]).map((b, i) => { const q = newTh(thO(b), TH1.h0); q.a = i * 2.1; q.b0 = i ? b : 0; return q; }); TH1.tr = []; TH1.t = 0; TH1.done = 0; }
function thStep(dt) {
  if (!TH1.L.length || (TH1.L.length > 1) !== S.cmp) thReset(); let n = Math.max(1, Math.ceil(dt / 0.1)); if (dt > 0) for (let k = 0; k < n; k++) TH1.L.forEach(q => { if (q.h < TH1.top) thermalStep(q, thO(q.b0 || S.bank), dt / n); else { const v0 = q.h; thermalStep(q, thO(q.b0 || S.bank), dt / n); q.h = Math.min(q.h, v0); q.top = 1; } }); TH1.t += dt;
  const pos = q => ({ x: TC.x + q.px / 1000, y: q.h / 1000, z: TC.z + q.pz / 1000, hdg: 180 + q.a / DEG, bank: q.bank, pitch: pitchOf(q.v, 0, S.m, q.bank) }), q = TH1.L[0], p = pos(q);
  ownPx = 96; Object.assign(AC, { ...p, h: q.h, v: q.v, vs: q.top ? 0 : q.vs, air: q.air, on: true }); ghostsOff(TH1.L.length - 1); TH1.L.slice(1).forEach((o, i) => gset(i, { ...pos(o), c: [COL.slow, COL.fast][i], px: 86 }));
  if (dt > 0) { const w = V(p.x, p.y, p.z), l = TH1.tr[TH1.tr.length - 1]; if (!l || l.distanceTo(w) > 0.012) { TH1.tr.push(w); if (TH1.tr.length > 130) TH1.tr.shift(); if (TH1.tr.length > 1) tubeGeo([{ p: TH1.tr, c: COL.own, a: 0.1, a1: 0.95 }], OWNTR.geometry); } }
  if (TH1.L.every(o => o.top) || TH1.L[0].h < 1700) { TH1.done += dt; if (TH1.done > 4 * S.rate) { thReset(); } } S.t = TH1.t;
}

/* ---------- Rennen, Delfinflug, Endanflug: fertig gerechnete Zeitreihen ---------- */
let FL = [], flK = '', flN = 0;
const homeNeed = () => needGlide(S.km, S.v ? S.v * KT : speedTo(S.mc * FPM, 0, S.hw * KT, S.m), S.hw * KT, S.m, 0), homeH0 = () => S.h0 ? HOME.h + S.h0 * FT : homeNeed() + 2;
const SETS = { std: () => [['Best glide', COL.slow, { mc: 0 }], ['MacCready', COL.best, { mc: S.climb * FPM }], [S.fast + ' kt', COL.fast, { v: S.fast * KT }]], risk: () => [['Set to half', COL.slow, { mc: S.climb * FPM / 2 }], ['Set right', COL.best, { mc: S.climb * FPM }], ['Set to three times', COL.fast, { mc: S.climb * FPM * 3 }]] };
function flBuild() {
  const k = S.mode === 'race' ? ['r', S.climb, S.fast, S.sets].join() : S.mode === 'dol' ? 'd' + S.climb : S.mode === 'home' ? ['h', S.km, S.h0, S.v, S.hw, S.m, S.mc].join() : S.mode === 'th' ? ['t', S.Rt, S.W0].join() : S.mode === 'man' ? 'm' + S.seed : ''; if (k === flK) return; flK = k; flN++; FLY.visible = !!k; FL = []; if (!k) return;
  const P = [], C1 = [], Z = [], N = [], O = [], c = S.climb * FPM; tubeGeo([], OWNTR.geometry);
  if (S.mode === 'race') FL = SETS[S.sets]().map(([n, col, o]) => ({ n, c: col, R: flyRace({ ...o, climb: PTS.map(() => c), m: M1 }) }));
  if (S.mode === 'dol') FL = [['Constant speed', COL.slow, false], ['Dolphin', COL.best, true]].map(([n, col, d]) => ({ n, c: col, R: flyDolphin({ mc: c, dolphin: d }) }));
  if (S.mode === 'home') { FL = [{ n: 'ASK 21', c: COL.own, R: flyHome({ km: S.km, h0: homeH0(), v: S.v ? S.v * KT : 0, mc: S.mc * FPM, hw: S.hw * KT, m: S.m }) }]; const a = homeStart(S.km), h = homeNeed(); N.push({ p: seg(V(a.x, h / 1000, a.z), V(HOME.x, (HOME.h + SAFE) / 1000, HOME.z), 20), c: COL.best, a: 1, dash: 40 }, { p: seg(V(HOME.x, (HOME.h + SAFE) / 1000, HOME.z), V(HOME.x, HOME.h / 1000, HOME.z), 4), c: '#ffffff' }); }
  FL.forEach(f => P.push({ p: pathOf(f.R), c: f.c, a: 0.9 }));
  if (S.mode === 'race' || S.mode === 'man') { for (let i = 1; i < 5; i++) C1.push(...thermalLines(PTS[i].x, PTS[i].z, grd, BASE / 1000, 0.42, 14)); for (let i = 0; i < 5; i++) { const n = Math.round(legLen(i) / 150); O.push({ p: [...Array(n + 1)].map((_, k) => { const x = lerp(PTS[i].x, PTS[i + 1].x, k / n), z = lerp(PTS[i].z, PTS[i + 1].z, k / n); return V(x, hAt(x, z) + 0.03, z); }), c: '#ffffff', a: 0.6 }); } }
  if (S.mode === 'th') { C1.push(...thermalLines(TC.x, TC.z, grd, BASE / 1000 + 0.05, S.Rt / 1000, 22, 14)); thReset(); }
  BANDS.visible = S.mode === 'dol'; HWALL.visible = S.mode === 'home'; if (S.mode === 'dol') bandsBuild(); if (S.mode === 'home') wallBuild(); STRIP.visible = true;
  tubeGeo(P, PATHS.geometry); tubeGeo(C1, COLS.geometry); tubeGeo(O, COURSE.geometry); tubeGeo(N, NEEDL.geometry); tubeGeo(Z, POLES.geometry); COLS.material.uniforms.uSp.value = S.mode === 'th' ? 0.45 : 0.3;
}
// Flugplatz Montricher: Graspiste (Mitte und Richtung aus dem Luftbild)
const STRIP = tubes(2.4), SDIR = 28; (function () { const u = Math.sin(SDIR * DEG), w = -Math.cos(SDIR * DEG), q = (s, a) => { const x = HOME.x + u * s - w * a, z = HOME.z + w * s + u * a; return V(x, hAt(x, z) + 0.006, z); }, P = []; for (const [s0, a0, s1, a1] of [[-0.24, -0.02, 0.24, -0.02], [0.24, -0.02, 0.24, 0.02], [0.24, 0.02, -0.24, 0.02], [-0.24, 0.02, -0.24, -0.02]]) for (let i = 0; i < 8; i++) P.push(q(lerp(s0, s1, i / 8), lerp(a0, a1, i / 8))); tubeGeo([{ p: P, c: '#ffffff', closed: true }], STRIP.geometry); STRIP.renderOrder = 4; scene.add(STRIP); })();
// Delfinflug: Vorhänge längs der Strecke, orange steigt die Luft, blau sinkt sie
const BANDS = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); BANDS.renderOrder = 3; BANDS.visible = false; BANDS.frustumCulled = false; FLY.add(BANDS);
function bandsBuild() { if (bandsBuild.k) return; bandsBuild.k = 1; const pos = [], col = [], I = [], a = PTS[0], tr = trkTo(a, PTS[2]) * DEG, n = 240, cu = new T.Color(COL.up), cd = new T.Color(COL.dn); for (let i = 0; i <= n; i++) { const s = i / n * DOL.D, x = a.x + Math.sin(tr) * s / 1000, z = a.z - Math.cos(tr) * s / 1000, w = dolAir(s) / DOL.A, c = w > 0 ? cu : cd, y0 = hAt(x, z); for (const [y, k] of [[y0, 0.25], [2.35, 0.62], [2.75, 0]]) { pos.push(x, y, z); col.push(c.r, c.g, c.b, Math.pow(Math.abs(w), 0.7) * k); } if (i) for (const o of [0, 1]) { const p = (i - 1) * 3 + o; I.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); } } const g = BANDS.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(I); }
// Endanflug: blasse Wand vom Boden bis zur nötigen Höhe, damit man die Höhe über Grund sieht
const HWALL = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COL.best, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide })); HWALL.renderOrder = 3; HWALL.frustumCulled = false; HWALL.visible = false; FLY.add(HWALL);
function wallBuild() { const a = homeStart(S.km), h = homeNeed(), pos = [], I = [], n = 120; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a.x, HOME.x, u), z = lerp(a.z, HOME.z, u); pos.push(x, hAt(x, z), z, x, lerp(h, HOME.h + SAFE, u) / 1000, z); if (i) { const p = i * 2 - 2; I.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); } } const g = HWALL.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); }
const DEND = (() => { const a = PTS[0], t = trkTo(a, PTS[2]) * DEG; return { x: a.x + Math.sin(t) * DOL.D / 1000, z: a.z - Math.cos(t) * DOL.D / 1000 }; })();
const flMain = () => FL.length > 1 ? FL[1] : FL[0], spin = () => performance.now() / 1000 * 110;
// Kreisen im Zeitraffer von weitem: ruhig drehen statt flimmern
const vis = (q, i) => { const far = S.rate >= 10 && !follows(S.view), c = q.ph === 'climb'; return { x: q.x, y: q.h / 1000, z: q.z, hdg: c && far ? spin() + i * 70 : q.hdg, bank: q.bank, pitch: pitchOf(q.v, q.vs, M1, q.bank) }; };
function flStep(t) {
  const M0 = flMain(); let g = 0; FL.forEach((f, i) => { const q = f.now = at(f.R, t), p = vis(q, i); if (f === M0) { ownPx = S.mode === 'home' ? 84 : 76; Object.assign(AC, p, { h: q.h, v: q.v, vs: q.vs, air: q.air, on: true }); } else gset(g++, { ...p, c: f.c, px: 66 }); }); ghostsOff(g);
}
const flEnd = () => FL.length ? Math.max(...FL.map(f => last(f.R))) : 1;

/* ---------- Selber fliegen ---------- */
const MAN = { q: null, g: null, c: null, task: null, rec: null, acc: 0 };
function manReset() { MAN.task = makeTask(S.seed); MAN.q = manNew(); MAN.g = manNew(); MAN.c = { v: vBest(M1), circ: false }; MAN.gc = { auto: true }; MAN.rec = { p: [], s: [0], h: [MAN.q.h], gs: [0], gh: [MAN.g.h] }; MAN.acc = 0; MAN.said = {}; S.t = 0; tubeGeo([], OWNTR.geometry); }
function manTick(dt) {
  if (!MAN.q) manReset(); MAN.acc += dt; let n = 0; while (MAN.acc >= 0.5) { MAN.acc -= 0.5; n++; const e0 = MAN.q.end; manStep(MAN.q, MAN.c, MAN.task, 0.5); manStep(MAN.g, MAN.gc, MAN.task, 0.5); if (!e0) S.t = MAN.q.t; }
  const q = MAN.q, R1 = MAN.rec, w = V(q.x, q.h / 1000, q.z); if (n) { const l = R1.p[R1.p.length - 1]; if (!l || l.distanceTo(w) > (q.circ ? 0.07 : 0.2)) { R1.p.push(w); if (R1.p.length > 1200) R1.p.shift(); if (R1.p.length > 1) tubeGeo([{ p: R1.p, c: COL.own, a: 0.5, a1: 0.95 }], OWNTR.geometry); R1.s.push(courseS(q)); R1.h.push(q.h); R1.gs.push(courseS(MAN.g)); R1.gh.push(MAN.g.h); } }
  const p = vis({ ...q, ph: q.circ ? 'climb' : 'glide' }, 0); ownPx = 80; Object.assign(AC, p, { h: q.h, v: q.v, vs: q.vs, air: q.air, on: true }); gset(0, MAN.g.end ? null : { ...vis({ ...MAN.g, ph: MAN.g.circ ? 'climb' : 'glide' }, 1), c: COL.best, px: 62 }); ghostsOff(1);
}
// Weg längs der Strecke in km
const LSUM = PTS.map((p, i) => PTS.slice(1, i + 1).reduce((s, _, k) => s + legLen(k) / 1000, 0)), courseS = q => { const i = Math.min(q.i, PTS.length - 1); return Math.max(0, LSUM[i] - dist(q, PTS[i])); };
