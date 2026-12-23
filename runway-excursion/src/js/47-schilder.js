// Schilder im Bild: nur was die Lektion gerade braucht.
const LBT = []; {
  const tag = (get, show, txt, col, pr) => { const o = label('tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col]); return o; }, sc = s => S.scene === s;
  tag(() => V(BAND.base.x1 * 0.5, 3, bandZ()[0]), () => BANDG.visible && S.view === 'map', () => 'Normal landing<br><small>' + r10(CH.base) + ' m</small>', () => C.base, 2);
  for (const k of RX.FK) { const b = BAND[k]; tag(() => { const [z, w] = bandZ(); return V((b.x0 + b.x1) / 2, 3, S.view === 'map' ? z + (30 + ((b.i - 1) % 3) * 31) * PX.k * camera.position.distanceTo(controls.target) / 0.62 : z); }, () => BANDG.visible && b.on && (S.view === 'map' || Math.abs((b.x0 + b.x1) / 2 - craft.position.x) < 260), () => RX.F[k].s + '<br><small>+' + r10(b.x1 - b.x0) + ' m</small>', () => RX.F[k].c, 2); }
  tag(() => V(bestL.m.position.x, S.view === 'map' ? 60 : 9, 0), () => bestL.m.visible, () => margin(cur) < 0 ? 'Too late to stop<br><small>' + r10(-margin(cur)) + ' m missing</small>' : 'You could stop here<br><small>' + r10(margin(cur)) + ' m to spare</small>', () => mCol(margin(cur)), 1);
  tag(() => V(RX.TDZ, S.view === 'map' ? 60 : 9, 0), () => tdzL.m.visible && !/^(rwyend)$/.test(S.view), () => 'End of the touchdown zone', () => '#5a6b80', 3);
  const nearEnd = () => (sc('end') || (sc('over') && (S.view === 'map' || S.view === 'rwyend' || cur.x > RX.L - 250))) && !S.ga;
  tag(() => V(RW.L + 30, 2, -30), () => nearEnd() && S.view !== 'map', () => 'Runway strip<br><small>60 m</small>', () => '#8b96a3', 4);
  tag(() => V(RW.L + RX.STRIP + RX.END[S.end].len * 0.6, 3, -34), () => nearEnd() && S.end !== 'emas', () => 'RESA<br><small>' + RX.END[S.end].len + ' m</small>', () => C.amb, 2);
  tag(() => V((RX.BED[0] + RX.BED[1]) / 2, 3, -24), () => nearEnd() && S.end === 'emas', () => 'EMAS<br><small>crushable blocks</small>', () => '#7c8794', 1);
  tag(() => V(RX.fenceX(endK) + 14, 3, 40), () => sc('end') && S.view !== 'rwyend', () => 'Fence and road', () => '#5a6b80', 4);
  tag(() => windA.position.clone().setY(5), () => sc('veer') && windA.visible, () => 'Wind<br><small>' + (S.vwind ? '24 kt across, gusts' : '12 kt across') + '</small>', () => '#1595e6', 2);
  tag(() => acPt(-2, 7, 0), () => sc('veer') && !cur.air && Math.abs(cur.z) > 3 && S.view !== 'pilot', () => (Math.abs(cur.z)).toFixed(0) + ' m off the centreline', () => cur.off > 0 ? C.red : Math.abs(cur.z) > 9 ? C.amb : C.ok, 1);
  tag(() => acPt(16, 7, 0), () => sc('end') && cur.x > RW.L, () => Math.round(cur.gs) + ' kt<br><small>' + Math.max(0, Math.round(cur.x - RW.L)) + ' m past the end</small>', () => cur.x > RX.fenceX(endK) ? C.red : C.amb, 1);
  for (const k in LANE) { const q = LANE[k], sel = () => LAN.visible && S.cs === k; tag(() => V(330, 4, q.z - 46), () => LAN.visible, () => q.n + (S.cs === k ? '<br><small>' + q.ac + ', ' + r10(q.len) + ' m</small>' : ''), () => S.cs === k ? C.own : '#5a6b80', 1); tag(() => V(q.td, 4, q.z + 190), () => sel() && q.x >= q.td, () => 'Touchdown<br><small>' + r10(q.td) + ' m</small>', () => '#e8a50c', 1); tag(() => V(q.len, 4, q.z + 190), () => sel() && q.x > q.len, () => 'Runway end<br><small>' + q.v1 + ' kt</small>', () => C.red, 1); }
}
function labelText() { if (cur) for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
