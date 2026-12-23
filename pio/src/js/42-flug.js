// Fälle rechnen und abspielen (LW.run), selber fliegen (LW.step mit dem Stick) und alles an seinen Platz im Bild stellen.
let RUN = null, cur = null; const JOBS = {};
const calc = c => { const k = JSON.stringify(c); return JOBS[k] || (JOBS[k] = LW.run(c)); };
const baseCfg = () => { const c = Object.assign({}, LW.CASE[S.cs].c, S.o); if (c.K2 && S.o.K) c.K2 = c.K2 * S.o.K / LW.CASE[S.cs].c.K; return c; };
// Die Reaktion kommt kurz nachdem das Aufschaukeln erkennbar ist, sonst nach 8 s
function cfg() { const c = baseCfg(); if (S.react !== 'fight') { const f = calc(c); c.react = S.react; c.tr = Math.round((f.pio ? f.pio + (S.react === 'ga' ? 0.7 : 1.3) : 8) * 10) / 10; } return c; }
function recompute() { RUN = calc(cfg()); if (RUN.ac === 'f22') build22(); S.t = clamp(S.t, 0, RUN.T); buildMarks(RUN); SEQ.run = S.view === 'seq' ? SEQ.run : null; }
const startT = () => 0.8;

/* ---------- Selber fliegen ---------- */
// Der Stick gehört dir. pitch: die Ziellinie springt alle paar Sekunden. roll: Böen heben einen Flügel. land: aus 200 ft bis zur Piste.
const FLY = { s: null, tr: [], res: null, acc: 0, n: 0, tg: 0, ph: 0, want: 0, sw: 0, seed: 1, bad: 0, msg: '' };
const flyTr = () => ({ tr: FLY.tr, td: FLY.s.td, ev: FLY.s.ev });
function flyReset() {
  const c = PLANE[S.ap].c, land = S.fly === 'land', s = FLY.s = LW.newPlane({ Td: c.Td, R: c.R, G: c.G, h: land ? 62 : 450, x: land ? -1050 : -4600, ga: land ? -3 * DEG : 0 }); s.gear = 1; if (!land) s.gear = S.fly === 'roll' ? 1 : 0;
  Object.assign(FLY, { res: null, acc: 0, n: 0, tg: 0, ph: 0, want: s.ga, sw: c.sw ? 8 + Math.random() * 8 : 0, seed: 1 + Math.random() * 1e6 | 0, bad: 0, hist: [0, 0] }); FLY.rnd = mulberry(FLY.seed); FLY.next = 3; FLY.goal = undefined; FLY.g = null; if (c.sw) s.gear = land ? 1 : 0;
  ST.x = ST.y = 0; FLY.tr = [flySnap()]; cur = FLY.tr[0]; buildMarks(flyTr()); FLY.mk = 0; S.play = true; S.rate = 1;
}
const flySnap = () => { const o = LW.snap(FLY.s, { y: ST.y, x: ST.x }, { th: FLY.tg, ph: 0 }); if (S.fly === 'land') o.tg = FLY.want + FLY.s.a.th0; return o; };
function flyStep(dt) {
  const s = FLY.s; if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1) * S.rate; let n = 0;
  while (FLY.acc >= LW.DT && n++ < 12) {
    FLY.acc -= LW.DT; const d = LW.DT, roll = S.fly === 'roll', land = S.fly === 'land';
    if (FLY.sw && s.t > FLY.sw) { const m = FLY.seed % 3; if (m === 0) s.G = 3; else if (m === 1) s.Td = 0.35; else s.R = 0.45; FLY.kind = m; FLY.sw = 0; s.ev.push({ k: 'sw', t: s.t }); }
    if (s.t > FLY.next) { FLY.next = s.t + 5 + FLY.rnd() * 2.5; if (roll) FLY.g = { p: (FLY.rnd() < 0.5 ? -1 : 1) * (12 + 7 * FLY.rnd()) * DEG, t: s.t + 0.5 }; else if (land) { if (s.h > 9) FLY.g = { q: (FLY.rnd() < 0.5 ? -1 : 1) * (9 + 5 * FLY.rnd()) * DEG, t: s.t + 0.5 }; } else { FLY.goal = (FLY.goal > 0 ? -1 : 1) * (1.5 + 2 * FLY.rnd()) * DEG; } }
    if (!roll && !land && FLY.goal !== undefined) FLY.tg += clamp(FLY.goal - FLY.tg, -4 * DEG * d, 4 * DEG * d);
    if (land) { FLY.want += (LW.flare(s) - FLY.want) * d / 0.7; FLY.tg = FLY.want; }
    // Achse, die gerade nicht geübt wird, hält das Modell selbst
    const th = s.ga + s.dth, ay = roll ? clamp(s.a.Kp * ((s.h > 460 ? -0.5 : 0.2) * DEG - th - 0.24 * s.q), -1, 1) / s.G : ST.y, ax = roll ? ST.x : 0;
    LW.step(s, s.gnd ? 0 : ay, s.gnd ? 0 : ax, d, FLY.g && s.t < FLY.g.t ? { p: FLY.g.p || 0, q: FLY.g.q || 0 } : null); if (!roll) { s.ph = 0; s.p = 0; }
    if (++FLY.n % 5 === 0) { FLY.tr.push(flySnap()); if (FLY.n % 20 === 0) { const m = LW.measure(FLY.tr, roll ? 'ph' : 'th', s.t); FLY.m = m; if (LW.isPio(m) && !s.gnd) { FLY.bad += 0.2; FLY.was = s.t; } } }
    const p = LW.pitchOf(s), lost = Math.abs(p) > 32 * DEG || Math.abs(s.ph) > 60 * DEG, hi = land && s.h > 90 || s.x > LW.RWY.len, end = s.gnd ? s.t > s.td[0].t + 3.5 : !land && s.t >= TASK[S.fly].T;
    if (lost || end || hi) { FLY.res = flyScore(lost ? 'lost' : hi ? 'high' : ''); S.play = false; uiDirty = true; lastPanel = 0; syncUi(); break; }
  }
  cur = flySnap(); if (s.gnd && s.t - FLY.mk > 0.6) { buildMarks(flyTr()); FLY.mk = s.t; }
}
function flyScore(how) {
  const k = S.fly === 'roll' ? 'ph' : 'th', L = FLY.tr.filter(o => o.t > 2 && !o.gnd), e = L.reduce((a, o) => a + Math.abs(o[k] - (k === 'th' ? o.tg : 0)), 0) / Math.max(1, L.length) / DEG, st = L.reduce((a, o) => a + Math.abs(S.fly === 'roll' ? o.sx : o.sy), 0) / Math.max(1, L.length);
  return { how, e, st, bad: FLY.bad, td: FLY.s.td[0], T: FLY.s.t };
}

/* ---------- Alles hinstellen ---------- */
const running = () => S.scene === 'run';
let gearF = 1;
function placeAll(dt) {
  let R = null, t = 0; if (running()) { cur = LW.at(RUN.tr, S.t); R = RUN; t = S.t; } else { R = FLY.s ? flyTr() : null; t = FLY.s ? FLY.s.t : 0; }
  const f = is22(), sq = S.view === 'seq', pil = S.view === 'pilot';
  putAc(cur.x, cur.h, cur.z, cur.psi, cur.th, cur.ph); craft.updateMatrixWorld(true); body.visible = !pil && !sq && !f; B22.visible = !pil && !sq && f;
  ghosts(S.view === 'tail', cur.cd); if (f) pose22(cur.d, cur.da, cur.gear); else setAc(Object.assign({}, cur, { sy: elv(cur.d), sx: cur.da }));
  lines(); seq(running() && sq, t); craft.updateMatrixWorld(true);
  FANS.forEach(q => { q.target = 0.7 + 0.5 * (cur.thr || 0) - (cur.gnd ? 0.5 : 0); }); windsock(-6 * KT, 1); STRK.visible = false; HT.visible = false; windA.visible = false; for (const a of Object.values(AW)) a.visible = false; OV.visible = false; for (const o of GEO) o.m.visible = false;
  MARK.visible = !!R && !sq && !f; MARK.material.uniforms.uT.value = t; effects(sq || !R ? null : R, t);
  // F-22 auf dem Bauch: Funken unter dem Rumpf
  if (f && cur.slide && !sq) SPK.forEach((s, i) => { const r = SPKR[i], q = (t * 2.4 + r[0]) % 1; s.visible = cur.V > 12; _p.copy(acPt(-1, 0.75, 0)); s.position.set(_p.x - q * 11, Math.max(0.15, 0.15 + q * r[1] * 1.6 - q * q * 1.4), _p.z + (i % 2 ? 1 : -1) * (0.3 + q * (1 + r[2] * 2.6))); s.scale.setScalar(0.5 * (1 - q) + 0.14); s.material.opacity = 1 - q; });
  const g = sunL.target.position; g.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(g); const c = sunL.shadow.camera, r = f ? 20 : 40; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
  const kf = f ? 0.42 : 1; blob.visible = cur.h < 120 && !pil && !sq; blob.position.set(cur.x + 3 * kf, 0.12, cur.z); blob.rotation.z = -cur.psi; blob.scale.setScalar((1 + cur.h / 90) * kf); blob.material.opacity = 0.85 * (1 - cur.h / 120); void dt;
}
