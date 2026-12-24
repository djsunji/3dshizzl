// Schilder im Bild: nur was die Lektion gerade braucht.
const LBT = []; {
  const tag = (get, show, txt, col, pr, cls) => { const o = label(cls || 'tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col]); return o; }, sc = s => S.scene === s, roll = () => (sc('to') || sc('live')) && S.view !== 'pilot', ePt = (i, dy) => { const e = J7[i]; return jPt(e.x + 2, e.y + (dy || 3), e.z); };
  // Triebwerke
  tag(() => ePt(dead() - 1), () => J7.length && ((roll() && S.view !== 'side') || (eng7() && S.view !== 'tail')), () => 'Engine ' + dead() + (eng7() ? S.off ? '<br><small>fan blades removed</small>' : '<br><small>windmilling</small>' : '<br><small>dead</small>'), () => C.red, 1);
  tag(() => ePt(4 - dead()), () => J7.length && roll() && cur.h < 60 && (S.view !== 'side'), () => 'Engine ' + (5 - dead()) + '<br><small>' + Math.round((cur.N ? cur.N[4 - dead()] : 0) * 100) + ' % thrust</small>', () => '#ff9f1c', 1);
  tag(() => ePt(S.f2 - 1), () => sc('to') && S.f2 > 0 && cur.t > (RUN.e('f2') || { t: 1e9 }).t, () => 'Engine ' + S.f2 + '<br><small>fails too</small>', () => C.red, 1);
  tag(() => { const e = J7[dead() - 1]; return jPt(e.x - 8, e.y - 1, e.z); }, () => eng7() && DRG.visible, () => 'Drag<br><small>' + (S.off ? 'about half' : 'fan turns in the wind') + '</small>', () => C.red, 2);
  tag(() => jPt(ARCE.end.x, 17, ARCE.end.z * 1.25), () => ARCE.visible && S.view === 'top', () => 'Engines', () => '#ff5a4a', 3); tag(() => jPt(ARCR.end.x, 17, ARCR.end.z * 1.6), () => ARCR.visible && S.view === 'top', () => 'Rudder, nose wheels', () => '#2f8cff', 3);
  tag(() => windA.position.clone().setY(5), () => windA.visible && roll(), () => 'Wind<br><small>' + (sc('live') ? LV.c.wind : Math.abs(S.wind)) + ' kt across</small>', () => '#1595e6', 3);
  // A321neo
  PINP.forEach((q, i) => tag(() => acPt(q[1], q[2] + 0.35, q[3]), () => sc('prep') && S.what === 'pins' && (S.view === 'whole' || (S.view === 'gearN') === !i) && (S.view === 'whole' || i < 2), () => q[0], () => C.red, 1 + i));
  tag(() => acPt(0, 1, 0), () => sc('gd') && S.view !== 'way' && cur.h > 5, () => S.down ? 'Gear down' : 'Gear up', () => S.down ? C.own : '#17b35a', 1);
  tag(() => V(GHOST.position.x, GHOST.position.y + 9, 0), () => GHOST.visible && S.view !== 'way', () => 'Same aircraft, gear up', () => '#17b35a', 2);
  for (const k of [0, 1]) tag(() => V(cur.x, pathH(k, cur.x) + 11, 0), () => sc('gd') && S.view === 'way' && pathH(0, cur.x) - pathH(1, cur.x) > 12, () => (k ? 'Gear down' : 'Gear up') + '<br><small>' + r10(pathH(k, cur.x) / FT) + ' ft</small>', () => k ? C.own : '#17b35a', k ? 1 : 2);
  // Karte
  for (const k in FY.AP) tag(() => APD[k].p.clone(), () => sc('map') && mapAps().includes(k), () => FY.AP[k].n, () => k === 'ZRH' ? C.red : C.navy, 2);
  const CEN = {}, cen = k => { if (!CEN[k]) { const q = k === 'TR' ? FY.proj(29.6, 40.1) : k === 'RS' ? FY.proj(22.0, 43.2) : k === 'BA' ? FY.proj(17.4, 43.3) : FY.RING[k][0].reduce((a, p, i, A) => [a[0] + p[0] / A.length, a[1] + p[1] / A.length], [0, 0]); CEN[k] = V(X3(q[0]), 0.6, Z3(q[1])); } return CEN[k]; }; for (const k of FY.OUT) tag(() => cen(k), () => sc('map') && S.show === 'perm' && MAP.R.states.includes(k), () => FY.NAME[k] + '<br><small>' + { ask: 'must be asked', yes: 'has agreed', no: 'says no' }[stOf(k)] + '</small>', () => STC[stOf(k)], stOf(k) === 'no' ? 1 : 3);
  tag(() => mapPt(MAP.R, MAP.xf, flAt(MAP, MAP.xf), 0.8), () => sc('map') && !!S.out && S.show === 'route', () => 'Engine fails', () => C.amb, 1); const wd = () => { if (MAP._b === undefined) { const P = MAP.R.P.filter(p => hitAt(MAP, p.d)); MAP._b = P.length ? P[P.length >> 1].d : -1; } return MAP._b; };
  tag(() => mapPt(MAP.R, wd(), flAt(MAP, wd()), 0.8), () => sc('map') && !!S.out && S.show === 'route' && wd() > 0, () => 'Too low here', () => C.red, 1);
  tag(() => mapPt(MAP.R, MAP.end, 5, 0.8), () => sc('map') && S.show === 'story' && cur.dry, () => 'Tanks empty<br><small>12 NM to go</small>', () => C.red, 1); tag(() => mapPt(FY.route('X', 'd'), 400, 330, 0.5), () => sc('map') && S.show === 'story', () => 'Planned: Hannover', () => '#7b8798', 4);
  const rp = (i, b) => { const g = FY.ring(FY.AP[S.from].g, RNGE[i].nm, 72)[b], q = FY.proj(g[0], g[1]); return V(X3(q[0]), 1, Z3(q[1])); }; [0, 1].forEach(i => tag(() => { for (const b of [66, 60, 70, 54, 2, 6, 50]) { const p = rp(i, b); if (Math.abs(p.x) < MW * 0.42 && Math.abs(p.z) < MH * 0.42) return p; } return rp(i, 60); }, () => sc('map') && S.show === 'range', () => (i ? 'Gear down' : 'Gear up') + '<br><small>' + r10(RNGE[i].nm) + ' NM</small>', () => i ? C.own : '#17b35a', 1));
}
function labelText() { if (cur) for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
