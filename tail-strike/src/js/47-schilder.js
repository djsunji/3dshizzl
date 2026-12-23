// Schilder im Bild: nur was die Lektion gerade braucht.
const LBT = []; {
  const tag = (get, show, txt, col, pr) => { const o = label('tag', get, show, pr || 2); o.d.setAttribute('data-ar-keep', ''); LBT.push([o, txt, col]); return o; }, G = GEO.find(o => o.k === 'tail');
  tag(() => G.a.clone().add(V(-1.5, 0.2, 0)), () => G.m.visible, () => 'Tail<br><small>' + (G.d <= 0.02 ? 'touches' : G.d < 1 ? Math.round(G.d * 100) + ' cm' : G.d.toFixed(1) + ' m') + '</small>', () => G.col || C.ok, 1);
  // Heck von innen
  const ins = () => S.scene === 'geo' && S.view === 'inside', at = (s, y, z) => () => acPt(stX(s), y, z || 0);
  tag(at(31.6, 1.1, -0.6), ins, () => 'Contact area<br><small>skin, frames, drain mast</small>', () => C.red, 1); tag(at(38.5, 6.0), ins, () => 'Rear pressure bulkhead', () => '#1d8cff', 1); tag(at(30.5, 5.9), ins, () => 'Pressurised cabin', () => '#5a6b80', 3); tag(at(42.6, 5.2), ins, () => 'APU, not pressurised', () => '#5a6b80', 3);
  // Vergleich der Flugzeuge
  const fl = () => S.scene === 'geo' && S.view === 'fleet', txt = (n, l) => n + '<br><small>' + (S.pitch >= l - 0.05 ? 'tail touches at ' : 'limit ') + l.toFixed(1) + '°</small>', col = l => S.pitch >= l - 0.05 ? C.red : C.ok;
  tag(() => V(PARK.x, 13, 0), fl, () => txt('Airbus A321neo', LW.pitchLimit(0)), () => col(LW.pitchLimit(0)), 1); for (const f of FLEET) tag(() => V(f.x, 13, 0), () => fl() && f.lim > 0, () => txt(f.n, f.lim), () => col(f.lim), 1);
  // Bildfolge: Pitch über jedem Bild
  for (let i = 0; i < SQ.n; i++) tag(() => { const q = SEQ.L[i]; return V(q.x, q.o.h + 13.5, 0); }, () => SEQ.g.visible && !!(SEQ.L[i] && SEQ.L[i].o) && S.t >= SEQ.L[i].t - 0.02, () => { const o = SEQ.L[i].o; return (o.th / DEG).toFixed(1).replace('-', '−') + '°'; }, () => { const o = SEQ.L[i].o, m = o.lim - o.th / DEG; return o.tail < 0.05 && o.h < 0.6 ? C.red : m < 1.6 ? C.amb : C.ok; }, 2);
}
function labelText() { if (cur) for (const [o, t, c] of LBT) if (o.show()) setLabel(o, t(), c()); }
