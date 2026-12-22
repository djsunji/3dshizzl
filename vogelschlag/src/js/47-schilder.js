// Schilder am Flughafen: nur was die Lektion gerade braucht (der Rahmen blendet die übrigen aus).
{ const apt = (...v) => () => S.scene === 'apt' && v.includes(S.view), tag = (n, get, show, c) => { const o = label('tag', get, show, 2); setLabel(o, n, c || C.blue); return o; };
  tag('Landfill', () => V(PLAN.TIP.x, TIPG.position.y + 60, PLAN.TIP.z), () => apt('over', 'circle', 'line')() && S.tip === 'open', C.amb); tag('Landfill, closed', () => V(PLAN.TIP.x, TIPG.position.y + 60, PLAN.TIP.z), () => apt('over', 'circle', 'line')() && S.tip !== 'open', C.ok);
  tag('Lake', () => V(PLAN.LAKE.x, 20, PLAN.LAKE.z), apt('circle')); tag('Runway 27', () => V(1400, 8, 0), apt('circle'), C.navy); tag('Pond', () => V(PLAN.POND.x, 12, PLAN.POND.z), () => apt('over')() && S.pond);
  { const o = tag('13 km', () => V(PLAN.ARP.x - 9200, 200, PLAN.ARP.z + 9190), apt('circle'), '#d9a800'); o.d.setAttribute('data-ar-keep', ''); }
  tag('Gulls', () => _g.copy(GRP.gull.home).setY(4), () => apt('over', 'ready')() && GRP.gull.st !== 'away', C.own); tag('Gulls on their way', () => { const p = lineAt(LINE.s0 - 300, 0); p.y = 95; return p; }, () => apt('line')() && S.tip === 'open', C.own);
  tag('Bird control', () => _g.copy(TRUCK.p).setY(S.view === 'truck' ? 3 : 5), apt('truck', 'ready', 'over'), C.amb);
  LINEUP.ks.forEach((k, i) => { const o = tag(`${BS.BIRDS[k].n}<br><small>${BS.BIRDS[k].m < 0.2 ? '80 g' : BS.BIRDS[k].m.toFixed(1) + ' kg'}, ${BS.BIRDS[k].span.toFixed(1)} m span</small>`, () => { const p = lineupP(i); p.y -= lineTall() ? [0.52, 0.62, 0.5, 0.6][i] : i % 2 ? 1.2 : 0.62; return p; }, apt('lineup'), [C.own, C.blue, C.amb, C.red][i]); o.d.setAttribute('data-ar-keep', ''); });
}
