// Handflug: ab dem Abheben hält der Lernende die Nase (Regler im Menü, Knöpfe im Bild, Pfeiltasten). Ziel: über die Stromleitung und
// dann möglichst schnell auf 1,000 ft. Das zweite Flugzeug zeigt VX bis über die Leitung und danach VY.
const FLY = { s: null, th: 10, on: false, done: null, hold: 0, ideal: null, c: { ob: true, obx: 1000, obh: 45 } };
const LV = { easy: { obh: 35, obx: 1100, pa: 0, oat: 15, n: 'Easy', d: '115 ft high' }, mid: { obh: 45, obx: 1000, pa: 0, oat: 15, n: 'Tight', d: '150 ft high' }, hot: { obh: 38, obx: 1350, pa: 3000, oat: 25, n: 'Hot and high', d: '3,000 ft, 25 °C' } }; let lv = 'easy';
const flyC = () => ({ ...P.defaults(), ob: true, obh: LV[lv].obh, obx: LV[lv].obx, pa: LV[lv].pa, oat: LV[lv].oat });
function prepFly() { S.mode = 'fly'; S.c = flyC(); S.T = 175; S.gate = S.plane = null; S.arrows = ''; S.rate = 1.5; S.loop = false; S.lanes = [{ n: 'You', v: 'vx', col: C.you, kt: false }, { n: 'Vx, then Vy', v: 'vxy', col: C.vy, kt: false }]; FLY.ideal = P.flyIdeal(S.c); FLY.e = P.env(S.c); FLY.s = P.flyStart(S.c); FLY.s.gam = 0; FLY.th = Math.round(P.thetaFor(S.c, P.speeds(S.c).vx) - 1); FLY.s.th = FLY.th - 3; FLY.s.vz = 0; FLY.on = false; FLY.done = null; FLY.n = 0; S.play = false; recompute(); S.t = FLY.s.t; placeCraft(); buildViews(); }
function startFly() { prepFly(); FLY.on = true; S.play = true; go(S.view === 'cockpit' ? 'cockpit' : 'chase', 1); syncUi(); verdictFly(); }
function stopFly() { FLY.on = false; FLY.hold = 0; if (S.mode === 'fly') S.mode = 'air'; }
function setTh(v) { FLY.th = clamp(v, 0, 22); }
function stepFly(dt) {
  if (!FLY.on || !S.play) return; if (FLY.hold) setTh(FLY.th + FLY.hold * dt * 3.2); let d = dt * S.rate; while (d > 1e-6 && FLY.on) { const h = Math.min(0.05, d); P.flyStep(S.c, FLY.s, FLY.th, h, FLY.e); d -= h; const s = FLY.s; if (FLY.n++ % 3 === 0) s.tr.push({ t: s.t, x: s.x, h: s.h, v: s.v, vz: s.vz, gs: s.gs, gam: s.gam, X: s.X, tas: s.tas, on: false }); if (s.end) endFly(); }
  S.t = FLY.s.t;
}
function endFly() {
  const s = FLY.s, i = FLY.ideal, f = s.clear === null ? null : Math.round(s.clear / FT); FLY.on = false; S.play = false; let r;
  if (s.end === 'hit') r = ['bad', 'Too low for the wires', `${-f} ft were missing, at ${kt(s.vOb)}. ${s.vOb > P.speeds(S.c).vx + 4 ? 'You were too fast: hold the blue mark until you are past the wires.' : 'Hold the blue mark from the start and do not pull below it.'}`];
  else if (s.end === 'stall') r = ['bad', 'Stalled', 'The speed fell below the stall. Lower the nose earlier and let the speed come back to the blue mark.'];
  else if (s.end === 'ground') r = ['bad', 'Back on the ground', 'The nose was too low after lift-off. Raise it until the aircraft climbs, then hold the blue mark.'];
  else if (s.end === 'late') r = ['bad', 'Out of time', 'Hold the green mark after the wires to climb faster.'];
  else { const d = Math.round(s.t - i.t); r = ['ok', 'Clear, and at 1,000 ft', `You passed ${f} ft above the wires and needed ${Math.round(s.t)} s from the start. The green aircraft: ${Math.round(i.clear / FT)} ft and ${Math.round(i.t)} s. ${d <= 1 ? 'As good as it gets.' : d <= 6 ? 'Very close.' : 'Once clear, lower the nose to the green mark sooner.'}`]; }
  FLY.done = r; verdictFly(); changed(); syncUi();
}
function verdictFly() { const v = $('#flyVerdict'), r = FLY.done; v.className = 'verdict ' + (r ? r[0] : ''); setHtml('#flyVerdict', r ? `<b>${r[1]}</b>${r[2]}` : FLY.on ? '<b>Hold the blue mark</b>Clear the wires first. Then lower the nose to the green mark.' : '<b>Ready after lift-off</b>Press start. You hold the nose, the engine is at full power.'); $('#flyBtn').textContent = r ? 'Fly again' : FLY.on ? 'Restart' : 'Start'; }
function flyCall() { const s = FLY.s, r = FLY.done, q = RUN && RUN.lanes[0].s; if (!s || !q) return null; if (r) return [r[0] === 'ok' ? 'green' : 'red', r[1]]; if (!FLY.on) return null; const past = s.x > S.c.obx + 10, v = past ? q.vy : q.vx, n = past ? 'green' : 'blue'; if (s.v < q.vs + 4) return ['red', 'Close to the stall: nose down']; return s.v < v - 3 ? ['amber', `Slow: nose down to the ${n} mark`] : s.v > v + 4 ? ['amber', `Fast: nose up to the ${n} mark`] : ['green', past ? 'Good: best rate' : 'Good: best angle']; }
$('#flyBtn').addEventListener('click', startFly); $('#lvSeg').innerHTML = Object.keys(LV).map(k => `<button type="button" data-k="${k}">${LV[k].n}<small>${LV[k].d}</small></button>`).join(''); $$('#lvSeg [data-k]').forEach(b => b.addEventListener('click', () => { lv = b.dataset.k; prepFly(); go('chase', 1); verdictFly(); syncUi(); }));
$('#thSl').addEventListener('input', e => setTh(+e.target.value)); $$('#pad [data-d]').forEach(b => { const d = +b.dataset.d; b.addEventListener('pointerdown', e => { e.preventDefault(); FLY.hold = d; }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, () => { FLY.hold = 0; }); b.addEventListener('contextmenu', e => e.preventDefault()); });
document.addEventListener('keydown', e => { if (S.mode !== 'fly' || !/^Arrow(Up|Down)$/.test(e.key) || e.target.type === 'range') return; e.preventDefault(); FLY.hold = e.key === 'ArrowUp' ? 1 : -1; }); document.addEventListener('keyup', e => { if (/^Arrow(Up|Down)$/.test(e.key)) FLY.hold = 0; }); window.addEventListener('blur', () => { FLY.hold = 0; });
