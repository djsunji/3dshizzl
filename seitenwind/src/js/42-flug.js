// Landung abspielen (LW.land), selber landen (LW.step mit Stick, Pedalen und Hebel) und alles an seinen Platz im Bild stellen.
let RUN = null, cur = null; const JOBS = {};
function recompute() { const c = landCfg(), k = JSON.stringify(c); RUN = JOBS[k] || (JOBS[k] = LW.land(c)); S.t = clamp(S.t, 0, RUN.T); buildPath(RUN); buildMarks(RUN); }
const EV = k => { if (!RUN) return null; if (k === 'td') return RUN.td[0]; if (k === 'td2') return RUN.td[1]; return RUN.e(k); };
// Ab wo läuft die Lektion? start: 300 ft, flare: kurz vor dem Abfangen, td: kurz vor dem Aufsetzen, roll: Bugrad am Boden, slow: Abstand vor dem Ereignis
const FROM = { start: ['', 0], flare: ['flare', 5], td: ['td', 3], bounce: ['bounce', 3], roll: ['ndn', 1.5], tail: ['tail', 4] };
const startT = () => { const [k, d] = FROM[S.from] || FROM.start, e = k && (EV(k) || EV('td')); return e ? Math.max(0, e.t - d) : 0; };

/* ---------- Selber landen ---------- */
// lvl 1: Abfangen und Hebel von Hand, 2: dazu die Pedale, 3: auch die Querruder. Den Rest fliegt der Pilot aus 05-rechnen.js.
const FLY = { s: null, tr: [], res: null, idle: false, toga: false, ped: 0, acc: 0, n: 0, tEnd: 0 };
const flyCfg = () => ({ cross: S.cross, head: 5, gust: S.gust, surf: S.surf, tech: 'part', flare: 'ok', after: 'hold' });
function flyReset() {
  const c = flyCfg(); FLY.s = LW.newPlane({ cross: c.cross, head: c.head, gust: c.gust, surf: c.surf, h: 70 }); FLY.tr = [LW.snap(FLY.s, {})]; FLY.res = null; FLY.idle = FLY.toga = false; FLY.ped = 0; FLY.acc = 0; FLY.n = 0; FLY.tEnd = 0; FLY.live = null; const e = $('#pedSl'); if (e) e.value = 0; cur = FLY.tr[0]; flyMarks(); S.play = true;
}
// Reifenspuren der eigenen Landung: gleich gebaut wie bei der gerechneten, nur alle Sekunden neu
const flyRun = () => ({ tr: FLY.tr, td: FLY.s.td, ev: FLY.s.ev }); function flyMarks() { buildMarks(flyRun()); FLY.mk = FLY.s ? FLY.s.t : 0; }
function flyStep(dt) {
  const s = FLY.s, c = flyCfg(); if (!s || FLY.res) return; FLY.acc += Math.min(dt, 0.1); let n = 0;
  while (FLY.acc >= 0.01 && n++ < 12) { FLY.acc -= 0.01; const on = s.td.length > 0, p = LW.pilot(s, c), u = Object.assign({}, p);
    if (!(on && S.lvl < 3 && s.gn > 0)) { delete u.th; u.y = ST.y; } u.lev = FLY.toga ? 'toga' : FLY.idle ? 'idle' : 'app'; if (!FLY.idle) { u.brk = 0; u.rev = 0; } else if (on && s.gn > 0) { u.brk = 0.5; u.rev = s.kt > 72 ? 1 : 0.1; }
    if (on && s.gn <= 0) u.brk = 0; if (S.lvl >= 2) u.ped = FLY.ped; if (S.lvl >= 3) u.x = ST.x; LW.step(s, u, 0.01); FLY.n++; if (FLY.n % 5 === 0) FLY.tr.push(LW.snap(s, u));
    if (!isFinite(s.y + s.psi + s.ph + s.th)) { flyReset(); return; }
    const still = !s.air && s.vx < 20 * KT, off = s.ev.some(e => e.k === 'off') && Math.abs(s.zm) > 36, up = FLY.toga && s.H > 60, bad = s.H < -2 || Math.abs(s.ph) > 1 || s.t > 150 || Math.abs(s.z) > 400;
    if (still || off || up || bad) { FLY.res = LW.finish(s, FLY.tr, c); FLY.res.how = up ? 'ga' : off ? 'off' : bad ? 'lost' : 'stop'; S.play = false; uiDirty = true; lastPanel = 0; syncUi(); break; } }
  cur = LW.snap(s, {}); cur.sy = ST.y; if (s.t - FLY.mk > 0.6 && !s.air) flyMarks();
}

/* ---------- Alles hinstellen ---------- */
const PARK = { x: 420 }, WPOS = { x: 296 };
const still = (th, ph, h) => ({ x: PARK.x, z: 0, h, psi: 0, th, ph, sx: 0, sy: -0.14, dr: 0, spo: 0, gear: 1, conf: 5, cL: LW.AC.EXT * (1 - S.ext), cR: LW.AC.EXT * (1 - S.ext), cN: 0, vz: 0, gs: 0, wx: 0, wz: 0 });
const HTV = /^(chase|top|front|over)$/;
function placeAll(dt) {
  const sc = S.scene; let R = null, t = 0;
  if (sc === 'land') { cur = LW.at(RUN.tr, S.t); R = RUN; t = S.t; } else if (sc === 'fly') { R = FLY.s ? flyRun() : null; t = FLY.s ? FLY.s.t : 0; }
  else if (sc === 'geo') { const ph = S.bank * DEG; cur = still(S.pitch * DEG, ph, LW.AC.EXT * S.ext + (LW.AC.zm + 0.46) * Math.sin(Math.abs(ph))); }
  else { const q = LW.comp(S.dir, S.kt); cur = still(0, 0, 0); cur.x = WPOS.x; cur.cN = LW.AC.EXT; cur.sy = 0; cur.wx = -q.head * KT; cur.wz = q.cross * KT; }
  const k = S.view === 'over' ? clamp(26 * PX.k * camera.position.distanceTo(craft.position) / 10, 1, 4.5) : 1;
  putAc(cur.x, cur.h, cur.z, cur.psi, cur.th, cur.ph); craft.scale.setScalar(k); craft.updateMatrixWorld(true); setAc(cur); body.visible = S.view !== 'pilot';
  FANS.forEach(f => { f.target = sc === 'geo' || sc === 'wind' ? 0 : 0.3 + 1.2 * (cur.thr || 0) + (cur.rev || 0) * 0.7; });
  const gW = { x: cur.wx || 0, z: cur.wz || 0 }; if (sc === 'land' && !gW.z && !gW.x) { const o = RUN.tr[2]; gW.x = o.wx; gW.z = o.wz; } windsock(gW.x, gW.z);
  streaks(_pt.set(cur.x, cur.h + 3, cur.z).clone(), gW.x, gW.z, S.play ? dt * (sc === 'land' ? S.rate : 1) : 0, sc !== 'geo' && S.view !== 'pilot' && S.view !== 'over', sc === 'wind');
  MARK.visible = !!R; MARK.material.uniforms.uT.value = t; effects(S.view === 'over' ? null : R, t);
  // Kurs, Spur, Wind am Flugzeug
  const chi = cur.gs > 5 ? Math.atan2(cur.vz, cur.gs * KT) : cur.psi, cr = Math.abs(cur.psi - chi) / DEG, y = Math.max(0.35, cur.h + 0.35); HT.visible = R !== null && HTV.test(S.view) && S.view !== 'over' && cur.gs > 25 && (cr > 0.8 || S.view === 'top');
  if (HT.visible) { HT.position.copy(acPt(16, 0, 0)); HT.position.y = y; setHT(cur.psi, chi); }
  const wk = Math.hypot(gW.x, gW.z) / KT; if (R && /^(chase|top|front)$/.test(S.view) && Math.abs(S.cross) > 3) { const L = clamp(wk * 1.05, 12, 36), nx = gW.x / wk / KT, nz = gW.z / wk / KT, d = S.view === 'front' ? 20 : 34; windA.set(V(cur.x + 2 - nx * (L + d - 8), y + 2, cur.z - nz * (L + d - 8)), nx * L, nz * L); } else windA.visible = false;
  for (const a of Object.values(AW)) a.visible = false; if (sc === 'wind') drawWind();
  OV.visible = sc === 'land' && S.view === 'over'; if (OV.visible) drawDone(RUN, S.t);
  gaps(sc === 'geo' || (R !== null && S.view === 'tail' && cur.h < 2.5 && cur.th > 3 * DEG)); if (S.view === 'tail' && sc !== 'geo') for (const o of GEO) if (o.k !== 'tail') o.m.visible = false;
  // Schatten
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); blob.visible = cur.h < 120 && S.view !== 'pilot'; blob.position.set(cur.x + 3, 0.12, cur.z); blob.rotation.z = -cur.psi; blob.scale.setScalar(k * (1 + cur.h / 90)); blob.material.opacity = 0.85 * (1 - cur.h / 120);
}
// Windpfeil und seine Anteile auf der Piste: Spitzen treffen sich im Punkt vor dem Flugzeug
const WC = V(352, 0.5, 0);
function drawWind() { const q = LW.comp(S.dir, S.kt), k = clamp(105 / Math.max(1, S.kt), 2, 3.3), wx = -q.head * k, wz = q.cross * k; AW.tot.set(V(WC.x - wx, 1.2, -wz), wx, wz); AW.head.set(V(WC.x - wx, 0.8, 0), wx, 0); AW.cross.set(V(WC.x - wx, 0.9, -wz), 0, wz); }
