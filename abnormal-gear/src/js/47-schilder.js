// Schilder im Bild: nur was die Lektion gerade braucht.
const LBT = [], LAT = { nacL: [5.6, 3.1, -5.75], nacR: [5.6, 3.1, 5.75], noseB: [15.5, 6.3, 0], belly: [1.5, 6.3, 0], tailB: [-10.3, 6.3, 0], wheel: [16.9, 2, 0] }; {
  const tag = (get, show, txt, col, pr) => { const o = label('tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col]); return o; }, sc = s => S.scene === s;
  const leg = { l: [0.3, 0.9, -3.6, 'Left main gear'], r: [0.3, 0.9, 3.6, 'Right main gear'], n: [16.9, 0.9, 0, 'Nose gear'] };
  for (const k in leg) { const q = leg[k], st = () => cur && cur.g && sc('gear') && !moving(); tag(() => acPt(q[0], q[1], q[2]), () => st() && cur.g[k] < 0.99, () => q[3] + '<br><small>not locked</small>', () => C.red, 1); }
  tag(() => acPt(16.9, 0.9, 0), () => sc('gear') && S.fault === 'skew' && S.t > 10.6, () => 'Nose wheels<br><small>90° across</small>', () => C.amb, 1);
  tag(() => acPt(-1.6, 1, 4.4), () => sc('gear') && S.mode === 'grav' && S.t > 16.2 && S.fault !== 'left' && S.fault !== 'nose', () => 'Gear doors<br><small>stay open</small>', () => C.amb, 2);
  tag(() => { const q = LAT[LPT[0]]; return acPt(q[0], q[1], q[2]); }, () => !!LPT && !/^(pilot|map)$/.test(S.view), () => ({ nacL: 'Left engine', nacR: 'Right engine', noseB: 'Nose', belly: 'Belly', tailB: 'Rear fuselage', wheel: 'Nose tyres' }[LPT[0]]) + ' on the runway<br><small>' + Math.round(cur.gs) + ' kt</small>', () => C.red, 1);
  tag(() => windA.position.clone().setY(6), () => windA.visible && !sc('gear'), () => 'Wind<br><small>15 kt across</small>', () => '#1595e6', 3);
  const sd = () => S.view === 'restL' ? -1 : 1;
  for (const d of DOOR) if (d.n === 1 || d.n === 4) tag(() => acPt(d.x, d.y + 2.2, 2.1 * sd()), () => sc('rest') && S.view !== 'front', () => { const h = sillAt(d, sd(), cur); return 'Door ' + d.n + (S.evac === 'ok' ? '<br><small>' + h.toFixed(1) + ' m high</small>' : '<br><small>' + h.toFixed(1) + ' m, slide ' + Math.round(slideAng(h)) + '°</small>'); }, () => { const a = slideAng(sillAt(d, sd(), cur)); return a < 20 || a > 45 ? C.amb : C.ok; }, 1);
}
function labelText() { if (cur) for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
