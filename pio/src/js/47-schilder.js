// Schilder im Bild: nur was die Lektion gerade braucht.
const LBT = []; {
  const tag = (get, show, txt, col, pr) => { const o = label('tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col]); return o; };
  const on = () => LSET.x1.G.visible || LSET.z1.G.visible || LSET.x2.G.visible, end = (g, r, set) => g.localToWorld(set === 'z' ? V(0, 0, r) : V(r, 0, 0)), roll = axisRoll;
  tag(() => { LG.updateMatrixWorld(true); return roll() ? end(LG, 33, 'z') : end(LG, 46 * LEN().k, 'x'); }, on, () => 'Target', () => '#16a34a', 2);
  tag(() => ARR[0].localToWorld(V(0, ARR[0].top || 1, 0)), () => ARR[0].visible && !LG.hide, () => { const v = roll() ? cur.sx : cur.sy; return 'Stick: ' + (roll() ? v > 0 ? 'right' : 'left' : v > 0 ? 'pull' : 'push'); }, () => C.st, 1);
  const tl = () => S.view === 'tail' && !cur.gnd, at = (x, y, z) => () => is22() ? acPt(z < -5 ? -7.6 : -5, z < -5 ? 2.1 : 2.9, z < -5 ? -3.6 : -2.1) : acPt(x, y, z);
  tag(at(-21.4, 5.0, -5.6), () => tl() && Math.abs(cur.cd - cur.d) > 0.06, () => 'Commanded', () => C.st, 1); tag(at(-20, 6.6, -1.6), tl, () => 'Elevator' + (cur.sat > 0.5 ? '<br><small>moving as fast as it can</small>' : ''), () => cur.sat > 0.5 ? C.red : C.own, 2);
  tag(() => { PV.g.updateMatrixWorld(true); return PV.t.localToWorld(V(260, 0, 40)); }, () => PV.g.visible, () => 'Target', () => '#16a34a', 2);
  for (let i = 0; i < SQ.n; i++) tag(() => { const q = SEQ.L[i], d = SQD[SEQ.kind]; return V(q.x, q.m.position.y + d.h * 0.52, 0); }, () => SEQ.g.visible && !!SEQ.L[i] && S.t >= SEQ.L[i].t - 0.02, () => { const o = SEQ.L[i].o, r = SEQ.kind === 'rear', v = r ? o.sx : o.sy, a = (r ? o.ph : o.th - o.tg) / DEG; return (o.gnd ? 'On the ground' : Math.abs(v) < 0.1 ? 'Neutral' : r ? v > 0 ? 'Right' : 'Left' : v > 0 ? 'Pull' : 'Push') + '<br><small>' + (Math.abs(a) < 0.3 ? 'on target' : r ? Math.abs(a).toFixed(0) + '° ' + (a > 0 ? 'right' : 'left') : Math.abs(a).toFixed(1) + '° ' + (a > 0 ? 'high' : 'low')) + '</small>'; }, () => C.st, 2);
}
function labelText() { if (cur) for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
