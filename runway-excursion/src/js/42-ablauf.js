// Läufe abspielen (RX.land, RX.veer, RX.over), die Übung führen und alles an seinen Platz im Bild stellen.
let RUN = null, cur = null; const JOBS = {}, job = (k, f) => JOBS[k] || (JOBS[k] = f());
const DR = { c: null, ga: null, stop: null, j: null, n: 0, ok: 0, done: false };
const plainRun = () => { const c = chainCfg(); return job('o' + JSON.stringify(c), () => RX.land(c)); };
function recompute() {
  const sc = S.scene;
  if (sc === 'over') { RUN = plainRun(); if (S.ga) { const td = RUN.e('td').t, c = Object.assign(chainCfg(), { gaAt: S.ga === 'air' ? RUN.tr.find(o => o.alt < 14).t : td + 1 }); RUN = job('g' + JSON.stringify(c), () => RX.land(c)); } setBands(); }
  else if (sc === 'veer') { const c = veerCfg(); RUN = job('v' + JSON.stringify(c), () => RX.veer(c)); }
  else if (sc === 'end') RUN = job('e' + S.ekt + S.end, () => RX.over(S.ekt, S.end));
  else if (sc === 'dec') { const c = Object.assign({}, DR.c); if (DR.ga !== null) c.gaAt = DR.ga; if (DR.stop !== null) c.stopAt = DR.stop; RUN = RX.land(c); }
  else RUN = { T: CT, tr: null, ev: [], td: [], e: () => null };
  setEnd(sc === 'over' || sc === 'end' ? S.end : 'r240'); if (RUN.tr) { buildMarks(RUN); buildRuts(RUN); } S.t = clamp(S.t, 0, RUN.T);
}
const startT = () => { if (!RUN || !RUN.tr || S.scene === 'end') return 0; if (S.scene === 'veer') return Math.max(0, RUN.td[0].t - 3); const e = RUN.e('thr'); return e && S.scene === 'over' ? Math.max(0, e.t - 3) : 0; };
// Übung: ein zufälliger Anflug; gedrückt wird zur Zeit S.t, danach läuft die Rechnung mit dieser Entscheidung weiter
function newDrill() { let c, g = 0; do { c = RX.drill(Math.random); } while (DR.c && JSON.stringify(c) === JSON.stringify(DR.c) && g++ < 9); Object.assign(DR, { c, ga: null, stop: null, j: RX.judge(c), done: false }); S.t = 0; recompute(); S.play = true; S.rate = 1; }
function press(k) { if (S.scene !== 'dec' || DR.done || DR.ga !== null || (k === 'ga' && DR.stop !== null) || (k === 'stop' && (DR.stop !== null || cur.air))) return; DR[k] = S.t; recompute(); syncUi(); }
function drillOver() { if (DR.done) return; DR.done = true; DR.n++; if (drillVerdict()[0] === 'ok') DR.ok++; S.play = false; syncUi(); }

/* ---------- Alles hinstellen ---------- */
const PARK = { x: 1050 };
function placeAll(dt) {
  const t = S.t, sc = S.scene; void dt; placeLanes(t); placeBands(); const real = !!RUN.tr; craft.visible = real; if (!real) cur = { x: PARK.x, z: 0, h: 0, psi: 0, th: 0, ph: 0, gs: 0, kt: 0, air: 0, spo: 0, rev: 0, thr: 0, sx: 0, sy: 0, dr: 0, cL: 0.33, cR: 0.33, cN: 0.33, gear: 1, conf: 5, wx: 0, wz: 0, best: 0, rn: 0 }; else cur = LW.at(RUN.tr, t);
  const o = cur, soft = real && !o.air && softAt(o.x, Math.abs(o.z) + LW.AC.zm); if (sc === 'veer') o.rn = o.rev > 0.55 ? o.rev : 0.34;
  const big = S.view === 'map' ? clamp(26 * PX.k * camera.position.distanceTo(craft.position) / 10, 1, 3.6) : 1; putAc(o.x, o.h - (soft ? 0.13 * smooth(o.gs, 0, 4) + 0.02 : 0), o.z, o.psi, o.th, o.ph); craft.scale.setScalar(big); craft.updateMatrixWorld(true); setAc(o); setRev(o.rev > 0.15 && !o.air ? clamp(o.rev * (sc === 'veer' ? 3 : 1), 0, 1) : 0); body.visible = S.view !== 'pilot';
  FANS.forEach(f => { f.target = 0.3 + 1.2 * (o.thr || 0) + (o.rn > 0.5 ? 0.6 : 0); }); windsock(o.wx || (sc === 'over' || sc === 'dec' ? -1 : 0), o.wz || 0); streaks(_pt.set(o.x, o.h + 3, o.z).clone(), o.wx || 0, o.wz || 0, S.play ? dt * S.rate : 0, real && !/^(pilot|map)$/.test(S.view), false);
  HT.visible = false; for (const a of Object.values(AW)) a.visible = false; OV.visible = false; gaps(false); windA.visible = false;
  if (sc === 'veer' && /^(chase|top|side)$/.test(S.view)) { const w = Math.hypot(o.wx, o.wz) || 1, l = clamp(w / KT * 1.1, 10, 34); windA.set(V(o.x + 6 - o.wx / w * (l + 24), 3, o.z - o.wz / w * (l + 24)), o.wx / w * l, o.wz / w * l); }
  MARK.visible = RUT.visible = real; MARK.material.uniforms.uT.value = RUT.material.uniforms.uT.value = t; effects(real && S.view !== 'map' ? RUN : null, t); placeFx(o, soft); placeRubble(o.x);
  // Linien quer zur Piste
  const ln = (sc === 'over' || (sc === 'dec' && S.hint)) && !o.ga && S.view !== 'top', m = margin(o); tdzL.set(RX.TDZ, (sc === 'over' || sc === 'dec') && o.x < RX.TDZ + 250); bestL.set(o.best, ln && o.best > o.x + 12 && o.best > 0 && o.x < RX.L, mCol(m));
  const ec = sc === 'end' || sc === 'over'; ENDG.visible = ec || sc === 'dec'; ROAD.visible = sc !== 'cases'; fenceMid.visible = !(real && o.x + 21 > RX.fenceX(endK));
  const f = sunL.target.position; f.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(f); blob.visible = real && o.h < 120 && body.visible; blob.position.set(o.x + 3, 0.12, o.z); blob.rotation.z = -o.psi; blob.scale.setScalar(big * (1 + o.h / 90)); blob.material.opacity = 0.85 * (1 - o.h / 120);
}
