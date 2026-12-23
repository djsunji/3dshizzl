// Landung abspielen (BR.land), Spoilerlogik am stehenden Flugzeug, selber bremsen (BR.step mit Hebeln und Pedal) und alles hinstellen.
let RUN = null, REF = null, cur = null; const JOBS = {};
const job = c => { const k = JSON.stringify(c); return JOBS[k] || (JOBS[k] = BR.land(c)); };
function recompute() { const c = rollCfg(); RUN = job(c); const n = { surf: c.surf, ab: c.ab === 'off' ? 'med' : c.ab, rev: 'idle', man: null }; REF = job(n); if (S.cas === 'tam' || JSON.stringify(n) === JSON.stringify(c)) REF = null; S.t = clamp(S.t, 0, RUN.T); buildMarks(RUN); }
const startT = () => RUN ? Math.max(0, RUN.e('td').t - 1.6) : 0;
const running = () => S.scene === 'roll';

/* ---------- Selber bremsen ---------- */
const TRY = { s: null, tr: [], res: null, lev: 'cl', ped: 0, fail: '', acc: 0, n: 0, end: 0 }, FAILN = { '': 'Nothing failed', spo: 'Spoilers did not extend', ab: 'Autobrake did not start', revL: 'Left reverser stayed closed' };
function tryReset() {
  const L = ['', 'spo', 'ab', 'revL']; TRY.fail = S.tf === 'any' ? L[Math.floor(Math.random() * 4)] : S.tf === 'none' ? '' : S.tf; TRY.s = BR.newState({ surf: S.ts, fail: TRY.fail, h: 22 }); TRY.lev = 'cl'; TRY.ped = 0; TRY.res = null; TRY.acc = TRY.n = TRY.end = 0; TRY.ga = 0; $('#pedSl').value = 0;
  TRY.tr = [BR.snap(TRY.s)]; cur = TRY.tr[0]; buildMarks({ ev: [] }); TRY.mk = 0; S.play = true; S.rate = 1;
}
function setLev(l) { if (TRY.res || !TRY.s) return; if (BR.isRev(l) && TRY.s.air) return; TRY.lev = l; syncUi(); }
function tryStep(dt) {
  const s = TRY.s; if (!s || TRY.res) return; TRY.acc += Math.min(dt, 0.1); let n = 0;
  while (TRY.acc >= 0.02 && n++ < 8) {
    TRY.acc -= 0.02; if (TRY.lev !== 'cl' && TRY.lev !== 'toga') BR.ev(s, 'idle'); BR.step(s, { arm: 1, lev: [TRY.lev, TRY.lev], ab: S.tab_, ped: TRY.ped }, 0.02); if (++TRY.n % 4 === 0) TRY.tr.push(BR.snap(s));
    if (!s.air && !TRY.mk) { TRY.mk = 1; buildMarks({ ev: s.ev }); }
    if (TRY.lev === 'toga' && !TRY.ga) TRY.ga = s.t; const ga = TRY.ga && s.t > TRY.ga + 5, stop = BR.has(s, 'stop'), far = s.x > BR.RWY.len + 60;
    if (ga || stop || far || s.t > 150) { TRY.res = BR.finish(s, TRY.tr, {}); TRY.res.how = ga ? BR.has(s, 'rev') ? 'garev' : 'ga' : stop ? 'stop' : 'far'; S.play = false; uiDirty = true; lastPanel = 0; syncUi(); if (matchMedia('(min-width:821px)').matches || true) tryPanel(); break; }
  }
  cur = BR.snap(s);
}

/* ---------- Stehendes Flugzeug: Logik der Bodenspoiler ---------- */
const PARK = { x: 1040 }, SYS = { spo: 0, l: 1, r: 1, rl: 0, rr: 0 };
const sysCmd = () => BR.spoilLogic({ arm: S.arm, lev: [S.ll, S.lr], gl: S.gl, gr: S.gr });
function sysStep(dt, inst) {
  const c = sysCmd(), tg = c === 'full' ? 1 : c === 'part' ? 0.2 : 0, k = inst ? 9 : dt, mv = (a, b, r) => a + clamp(b - a, -k * r, k * r); SYS.spo = mv(SYS.spo, tg, 1); SYS.l = mv(SYS.l, S.gl, 0.8); SYS.r = mv(SYS.r, S.gr, 0.8); const g = S.gl || S.gr; SYS.rl = mv(SYS.rl, g && BR.isRev(S.ll) ? 1 : 0, 0.53); SYS.rr = mv(SYS.rr, g && BR.isRev(S.lr) ? 1 : 0, 0.53);
  const a = smooth(SYS.l, 0, 1), b = smooth(SYS.r, 0, 1), up = 1 - Math.max(a, b), ph = (a - b) * -2.4 * DEG; cur = { park: 1, t: 0, x: PARK.x, h: EXT * Math.max(0, up) + up * 2.2 + Math.abs(ph) * 3.4, th: (up * 2.6 + (1 - up) * Math.max(0, 1 - Math.min(a, b)) * 2.2) * DEG, ph, spo: SYS.spo, rl: SYS.rl, rr: SYS.rr, nl: 0.34, nr: 0.34, wl: a * (b < 0.5 ? 0.35 : 1), wr: b * (a < 0.5 ? 0.35 : 1), wn: a > 0.99 && b > 0.99 ? 1 : 0, V: 0, gs: 0, kt: 0, air: g ? 0 : 1, L: 0, ad: 0, ar: 0, af: 0, ab: 0 };
}

/* ---------- Alles hinstellen ---------- */
let angShow = 0;
function placeAll(dt, inst) {
  const sc = S.scene; for (const k in LG) LG[k].visible = sc === k; hideForces(); airUp.visible = airBk.visible = false; for (const k in BARS) BARS[k].visible = false;
  if (labOn()) {
    cur = null; if (sc === 'eng') engStep(dt, inst); if (sc === 'tgt') tgtStep(dt, inst);
    if (sc === 'air') { angShow = inst ? S.ang : angShow + clamp(S.ang - angShow, -dt * 50, dt * 50); setSpoiler(angShow); airSet(angShow); smM.forEach(m => { m.uniforms.uS.value = renderer.getPixelRatio() * stage.clientHeight / (2 * Math.tan(camera.fov / 2 * DEG)); }); const q = S.kt * KT, sp = angShow / 50, W = BR.AC.m * BR.G, L = BR.lift(q, -0.35 * DEG, sp) / W, D = BR.drag(q, -0.35 * DEG, sp) / BR.AC.m; airUp.set(V(AC0.x + SEC.CH * 0.34, AC0.y + 0.36, 0.5), V(0, 1, 0), L * 3.1); airBk.set(V(AC0.x + SEC.CH * 1.12, AC0.y - 0.9, 0.5), V(1, 0, 0), D * 1.5); }
    if (sc === 'tgt') { labSun.target.position.set(4, 0, 0); } else labSun.target.position.set(0, 0, 0); return;
  }
  let R = null, t = 0; if (running()) { cur = BR.at(RUN.tr, S.t); R = RUN; t = S.t; } else if (sc === 'try') { R = TRY.s ? { ev: TRY.s.ev } : null; t = TRY.s ? TRY.s.t : 0; } else sysStep(dt, inst);
  const o = cur, m1 = BR.AC.m * BR.G * 0.46, cL = o.park ? EXT * o.wl : comp(o.wl), cR = o.park ? EXT * o.wr : comp(o.wr), h = o.air ? o.h : o.park ? Math.max(o.h, EXT - Math.max(cL, cR)) : EXT - Math.max(cL, cR) + Math.abs(o.ph) * 3.6 * 0; void m1;
  putAc(o.x, Math.max(0, h), 0, 0, o.th, o.ph); craft.updateMatrixWorld(true); setAc({ spo: o.spo, revL: o.rl, revR: o.rr, cL, cR, cN: o.wn > 0 ? EXT * 0.85 : 0.03, pitch: o.air && !o.park ? 0.25 : 0 }); body.visible = S.view !== 'pilot';
  FANS.forEach(f => { f.target = o.park ? 0.5 : 0.3 + 1.2 * o.nl; }); windsock(-5 * KT, 0); WET.visible = sc !== 'sys' && (running() ? rollCfg().surf : S.ts) !== 'dry'; WET.material.opacity = (running() ? rollCfg().surf : S.ts) === 'slip' ? 0.62 : 0.42;
  MARK.visible = !!R; MARK.material.uniforms.uX.value = o.x; effects(R, o, t, o.park ? 'dry' : running() ? rollCfg().surf : S.ts); if (!o.park) forces(o); acFlow(o, dt);
  if (running()) { stopBar('stop', RUN.stopped && RUN.stopX < BR.RWY.len + 30 ? RUN.stopX + 17 : null); stopBar('ref', REF && REF.stopped ? REF.stopX + 17 : null); stopBar('cut', S.cas === 'tam' ? 1940 : null); }
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f);
  blob.visible = body.visible; blob.position.set(o.x + 3, 0.12, 0); blob.scale.setScalar(1 + h / 90); blob.material.opacity = 0.85 * Math.max(0, 1 - h / 120);
}
