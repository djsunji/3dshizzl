// Schilder im Bild: nur was die Lektion gerade braucht.
{ const run = () => S.scene === 'land' || S.scene === 'fly', keep = o => { o.d.setAttribute('data-ar-keep', ''); return o; };
  const tag = (get, show, c, pr) => { const o = label('tag', get, show, pr || 2); o.c0 = c; return keep(o); }, dy = f => () => { const v = f(); return v; };
  const L = {
    crab: tag(() => { const a = (cur.psi + Math.atan2(cur.vz, Math.max(5, cur.gs * KT))) / 2, p = HT.position; return V(p.x + Math.cos(a) * 52, p.y + 1, p.z + Math.sin(a) * 52); }, () => run() && HT.visible && crabNow() > 1.2, '#d9a800', 1),
    hdg: tag(() => { const p = HT.position; return V(p.x + Math.cos(cur.psi) * HL, p.y, p.z + Math.sin(cur.psi) * HL); }, () => HT.visible && S.view === 'top' && crabNow() > 2, C.own, 3),
    trk: tag(() => { const p = HT.position, a = Math.atan2(cur.vz, Math.max(5, cur.gs * KT)); return V(p.x + Math.cos(a) * HL, p.y, p.z + Math.sin(a) * HL); }, () => HT.visible && S.view === 'top' && crabNow() > 2, C.sky, 3),
    wind: tag(() => windA.position.clone().setY(windA.position.y + 2), () => run() && windA.visible, '#1595e6', 2),
    tot: tag(() => AW.tot.position.clone().setY(3), () => S.view === 'plan' && S.kt > 2, '#1595e6', 1), head: tag(() => V((WC.x + AW.head.position.x) / 2, 2, 0), () => S.view === 'plan' && AW.head.visible && AW.cross.visible, '#16a34a', 2), cross: tag(() => V(AW.cross.position.x, 2, AW.cross.position.z * 0.55), () => S.view === 'plan' && AW.head.visible && AW.cross.visible, '#e8890c', 2),
    td: tag(() => V(RUN.td[0].x, 6, RUN.td[0].z), () => S.scene === 'land' && S.view === 'over' && !!RUN.td[0], C.own, 1), st: tag(() => V(RUN.stopX, 6, 0), () => S.scene === 'land' && S.view === 'over' && !!RUN.e('stop'), C.ok, 1), fl: tag(() => { const e = RUN.e('flare'), o = LW.at(RUN.tr, e.t); return V(o.x, o.h + 6, o.z); }, () => S.scene === 'land' && S.view === 'over' && !!RUN.e('flare'), C.amb, 2),
  };
  for (const o of GEO) { const l = L['g' + o.k] = tag(() => o.a.clone().add(V(o.k === 'tail' ? -1.5 : 0, 0.2, 0)), () => o.m.visible, C.ok, 1); l.g = o; }
  const crabNow = () => cur ? Math.abs(cur.psi - Math.atan2(cur.vz, Math.max(5, cur.gs * KT))) / DEG : 0;
  window.__lblText = () => { if (!cur) return;
    setLabel(L.crab, 'Crab ' + Math.round(crabNow()) + '°', '#d9a800'); setLabel(L.hdg, 'Heading', C.own); setLabel(L.trk, 'Track', C.sky); setLabel(L.wind, 'Crosswind ' + Math.abs(S.cross) + ' kt' + (S.gust ? '<br><small>gusts +' + S.gust + ' kt</small>' : ''), '#1595e6');
    const q = LW.comp(S.dir, S.kt); setLabel(L.tot, 'Wind ' + S.kt + ' kt', '#1595e6'); setLabel(L.head, (q.head < 0 ? 'Tailwind ' : 'Headwind ') + Math.abs(Math.round(q.head)) + ' kt', q.head < 0 ? C.red : '#16a34a'); setLabel(L.cross, 'Crosswind ' + Math.abs(Math.round(q.cross)) + ' kt', '#e8890c');
    if (RUN) { if (RUN.td[0]) setLabel(L.td, 'Touchdown<br><small>' + Math.round(RUN.td[0].x / 10) * 10 + ' m</small>', C.own); setLabel(L.st, 'Stop<br><small>' + fmt(Math.round(RUN.stopX / 10) * 10) + ' m</small>', C.ok); setLabel(L.fl, 'Flare', C.amb); }
    for (const o of GEO) setLabel(L['g' + o.k], o.n + '<br><small>' + (o.d <= 0.02 ? 'touches' : o.d.toFixed(o.d < 1 ? 2 : 1) + ' m') + '</small>', o.col || C.ok); };
}
const labelText = window.__lblText; delete window.__lblText;
