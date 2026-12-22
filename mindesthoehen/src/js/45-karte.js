// Streckenkarte (Ansicht «Chart»): eigene Zeichnung im Stil der IFR-Streckenkarten, mit Grid MORA, zwei Luftstrassen, Punkten, Umschaltpunkt
// und FIR-Grenze. Ziehen verschiebt, Rad oder zwei Finger zoomen, Antippen erklärt das Zeichen und wählt die Fläche im 3D-Bild.
const KARTE = (() => {
  const c = $('#chart'), g = c.getContext('2d'), info = $('#cinfo'), v = { x: 0, z: 0, k: 3 }; let W = 0, H = 0, bg = null, hot = [], sel = null, on = false, need = true;
  texOK.push(img => { const b = document.createElement('canvas'); b.width = 1130; b.height = 1640; const q = b.getContext('2d'); q.drawImage(img, 0, 0, b.width, b.height); q.globalAlpha = 0.78; q.fillStyle = '#f7f4e9'; q.fillRect(0, 0, b.width, b.height); bg = b; need = true; });
  const sx = x => W / 2 + (x - v.x) * v.k, sy = z => H / 2 + (z - v.z) * v.k, F = '"Inter", system-ui, sans-serif';
  // erfundene FIR-Grenze ungefähr dem Alpenkamm entlang
  const FIR = [[45.92, 7.0], [45.93, 7.55], [45.95, 7.9], [46.22, 8.12], [46.42, 8.42], [46.1, 8.7], [45.95, 8.95], [46.15, 9.15], [46.48, 9.3], [46.35, 9.65], [46.4, 10.0]].map(([a, b]) => ll(a, b));
  function halo(t, x, y, col, w) { g.lineJoin = 'round'; g.lineWidth = w || 3.5; g.strokeStyle = 'rgba(250,248,240,.95)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  function box(t, x, y, bgc, fc) { const w = g.measureText(t).width + 10; g.fillStyle = bgc; g.fillRect(x - w / 2, y - 9, w, 18); g.strokeStyle = '#1b3a8a'; g.lineWidth = 1.2; g.strokeRect(x - w / 2, y - 9, w, 18); g.fillStyle = fc; g.fillText(t, x, y + 1); }
  function draw() {
    const r = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; }
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#efeade'; g.fillRect(0, 0, W, H); hot = []; const z = clamp(v.k / 4, 0.72, 1.5);
    if (bg) g.drawImage(bg, sx(HG.x0), sy(HG.z0), (HG.nx - 1) * HG.d * v.k, (HG.nz - 1) * HG.d * v.k);
    const si = selInfo(S.sel);
    if (si && si.k === 'c') { g.fillStyle = 'rgba(20,150,90,.16)'; g.fillRect(sx(si.c.x0), sy(si.c.z0), (si.c.x1 - si.c.x0) * v.k, (si.c.z1 - si.c.z0) * v.k); }
    if (si && si.k === 's') { g.lineCap = si.wide ? 'round' : 'butt'; g.strokeStyle = si.wide ? 'rgba(150,70,220,.2)' : 'rgba(255,150,10,.28)'; g.lineWidth = (si.wide ? 20 : 10) * NMK * v.k; g.beginPath(); g.moveTo(sx(si.s.a.x), sy(si.s.a.z)); g.lineTo(sx(si.s.b.x), sy(si.s.b.z)); g.stroke(); g.lineCap = 'butt'; }
    // Gradnetz
    g.strokeStyle = '#6b7f93'; g.lineWidth = 1; g.fillStyle = '#3f5266'; g.font = `600 11px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const a = ll(48, 7), b = ll(45, 10); for (let la = 45; la <= 48; la++) { const y = sy(ll(la, 7).z); g.strokeStyle = '#6b7f93'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx(a.x), y); g.lineTo(sx(b.x), y); g.stroke(); halo('N' + la, clamp(sx(a.x) + 16, 18, W - 20), y - 9, '#3f5266'); }
    for (let lo = 7; lo <= 10; lo++) { const x = sx(ll(45, lo).x); g.strokeStyle = '#6b7f93'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, sy(a.z)); g.lineTo(x, sy(b.z)); g.stroke(); halo('E0' + (lo < 10 ? '0' : '') + lo, x + (lo === 10 ? -24 : 24), clamp(sy(a.z) + 10, 68, H - 80), '#3f5266'); }
    // Grid MORA
    for (const q of CELLS) { const x = sx((q.x0 + q.x1) / 2 + (q.lo === 8 ? -21 : 0)), y = sy((q.z0 + q.z1) / 2 + (q.la === 46 ? (q.lo === 7 ? -26 : 36) : q.la === 47 ? -14 : 0)), T1 = String(Math.floor(q.alt / 1000)), T2 = String(q.alt / 100 % 10); g.font = `800 ${Math.round(34 * z)}px ${F}`; const w = g.measureText(T1).width; halo(T1, x, y, '#13784a', 5); g.font = `800 ${Math.round(18 * z)}px ${F}`; halo(T2, x + w / 2 + 6 * z, y - 8 * z, '#13784a', 4); hot.push({ x, y, r: 30 * z, k: 'cell', o: q }); }
    // FIR-Grenze
    g.strokeStyle = '#0c7f8f'; g.lineWidth = 2.4; g.setLineDash([12, 4, 3, 4]); g.beginPath(); FIR.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](sx(p.x), sy(p.z))); g.stroke(); g.setLineDash([]); g.font = `700 ${Math.round(10 * z)}px ${F}`; { const p = FIR[9]; halo('ALPINE NORTH FIR', sx(p.x) + 4, sy(p.z) - 17 * z, '#0c7f8f'); halo('ALPINE SOUTH FIR', sx(p.x) + 4, sy(p.z) + 14 * z, '#0c7f8f'); hot.push({ x: sx(p.x), y: sy(p.z), r: 22, k: 'fir' }); }
    // Luftstrassen. Weit weg nur Namen, näher auch Höhen, Punkte und Wege (lv 0, 1, 2)
    const lv = v.k < 1.6 ? 0 : v.k < 2.6 ? 1 : 2;
    for (const id in RT) {
      const R = RT[id]; g.strokeStyle = '#1b3a8a'; g.lineWidth = 2.2; g.beginPath(); R.fx.forEach((f, i) => g[i ? 'lineTo' : 'moveTo'](sx(P[f].x), sy(P[f].z))); g.stroke();
      R.seg.forEach((s, i) => {
        const dir = id === 'W12' || i > 1 ? 1 : -1, x = sx((s.a.x + s.b.x) / 2), y = sy((s.a.z + s.b.z) / 2); let h = Math.atan2(s.b.z - s.a.z, s.b.x - s.a.x); if (h > Math.PI / 2 - 0.01) h -= Math.PI; const len = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z) * v.k; g.save(); g.translate(x, y); g.rotate(h);
        g.font = `800 ${Math.round(12.5 * z)}px ${F}`; if (len > 88) { const o = len * 0.25; halo(String(s.mea), o * dir, -11 * z, '#0f2a66'); } else if (lv) halo(String(s.mea), 0, -12 * z, '#0f2a66');
        g.font = `600 ${Math.round(11 * z)}px ${F}`; { const q = len > 88 ? 18 : 12; if (lv === 2) halo(s.moca + 'T', 0, q * z, '#8a5200'); if (v.k > 2.6) halo(s.mora + 'a', 0, (q + 13) * z, '#6b2fa8'); } if (len > 88) { g.font = `700 ${Math.round(11 * z)}px ${F}`; box(id, 0, 0, '#1b3a8a', '#fff'); halo(String(Math.round(s.L)), -len * 0.27 * dir, -11 * z, '#0f2a66'); } else if (!lv && i === (id === 'W12' ? 4 : 1)) { g.font = `700 ${Math.round(11 * z)}px ${F}`; box(id, 0, 0, '#1b3a8a', '#fff'); } g.restore(); hot.push({ x, y, r: Math.min(26 * z, len * 0.32), k: 'seg', o: s });
      });
      // missweisender Weg an den Enden
      for (const [s, p, t, u] of [[R.seg[0], R.seg[0].a, R.seg[0].trk, 1], [R.seg[R.seg.length - 1], R.seg[R.seg.length - 1].b, w360(R.seg[R.seg.length - 1].trk + 180), -1]]) { const L = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z), x = sx(p.x + (s.b.x - s.a.x) / L * u * 30 / v.k), y = sy(p.z + (s.b.z - s.a.z) / L * u * 30 / v.k); g.font = `700 ${Math.round(10.5 * z)}px ${F}`; if (lv) halo(r3(t) + '°', x + (id === 'W12' ? -20 : 0), y + (id === 'W12' ? 0 : 13), '#0f2a66'); hot.push({ x, y, r: 13, k: 'trk', o: { t, id } }); }
    }
    { const R = RT.W12, p = R.at(R.cop), x = sx(p.x), y = sy(p.z), q = 7 * z; g.strokeStyle = '#1b3a8a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - q, y + q * 0.9); g.lineTo(x - q, y); g.lineTo(x + q, y); g.lineTo(x + q, y - q * 0.9); g.stroke(); g.font = `700 ${Math.round(10.5 * z)}px ${F}`; if (lv === 2) halo(R.cop + ' ALB', x + q + 30 * z, y - 7 * z, '#0f2a66'); if (lv === 2) halo(Math.round(R.L - R.cop) + ' LOM', x + q + 30 * z, y + 6 * z, '#0f2a66'); hot.push({ x, y, r: 12, k: 'cop' }); }
    for (const k in P) {
      const p = P[k], x = sx(p.x), y = sy(p.z);
      if (p.vor) {
        g.beginPath(); for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](x + Math.cos(i * TAU / 6) * 9, y + Math.sin(i * TAU / 6) * 9); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#1b3a8a'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fillStyle = '#1b3a8a'; g.fill();
        g.font = `700 ${Math.round(11 * z)}px ${F}`; const t = lv ? k + ' ' + p.f : k, w = g.measureText(t).width + 12, bx = x + (k === 'RAE' && lv ? -w - 12 : k === 'RHO' ? -w / 2 : 14), by = k === 'RHO' ? y + 15 : y - 24; g.fillStyle = '#fff'; g.fillRect(bx, by, w, 18); g.strokeRect(bx, by, w, 18); g.fillStyle = '#0f2a66'; g.fillText(t, bx + w / 2, by + 9.5); hot.push({ x, y, r: 16, k: 'vor', o: p }, { x: bx + w / 2, y: by + 9, r: 20, k: 'vor', o: p });
      } else {
        const q = 7; g.beginPath(); g.moveTo(x, y - q); g.lineTo(x + q, y + q * 0.75); g.lineTo(x - q, y + q * 0.75); g.closePath(); g.fillStyle = p.cr ? '#1b3a8a' : '#fff'; g.fill(); g.strokeStyle = '#1b3a8a'; g.lineWidth = 1.8; g.stroke(); g.font = `800 ${Math.round(11.5 * z)}px ${F}`; g.textAlign = 'left'; const L47 = k === 'ALETS' || k === 'SURSE'; if (lv) halo(k, x + (L47 ? 4 : 12), y + (L47 ? 17 : k === 'GOTAR' ? 16 : 1), '#0f2a66');
        const m = RT.W12.seg.find(s => s.b === p && s.mca); if (m && v.k > 2.4) { g.font = `700 ${Math.round(10 * z)}px ${F}`; halo(`MCA ${m.mca} S`, x + 12, y + 13 * z, '#a1123a'); hot.push({ x: x + 45, y: y + 13 * z, r: 14, k: 'mca', o: m }); } g.textAlign = 'center'; hot.push({ x, y, r: 13, k: 'fix', o: p });
      }
    }
    if (S.fly && S.mode !== 'none') { const q = S.ac, x = sx(q.x), y = sy(q.z); g.save(); g.translate(x, y); g.rotate(q.hdg * DEG); g.fillStyle = COL.own; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(2.2, -3); g.lineTo(10, 3); g.lineTo(10, 5); g.lineTo(2, 2.5); g.lineTo(1.4, 7); g.lineTo(4, 9.5); g.lineTo(-4, 9.5); g.lineTo(-1.4, 7); g.lineTo(-2, 2.5); g.lineTo(-10, 5); g.lineTo(-10, 3); g.lineTo(-2.2, -3); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    if (sel) { g.strokeStyle = COL.own; g.lineWidth = 2.5; const h = hot.find(h => h.k === sel.k && (h.o === sel.o || h.k === 'trk' && h.o.t === sel.o.t && h.o.id === sel.o.id)); if (h) { g.beginPath(); g.arc(h.x, h.y, h.r + 3, 0, TAU); g.stroke(); } }
  }
  const N = f => fmt(f) + ' ft';
  const TXT = {
    cell: q => [`Grid MORA ${Math.floor(q.alt / 1000)}<sup>${q.alt / 100 % 10}</sup> = ${N(q.alt)}`, `Highest point in this 1° field: ${f10(q.hi.ft)} ft${peakName(q.hi) ? ' (' + peakName(q.hi) + ')' : ''}, plus ${fmt(margin(q.hi.ft))} ft, rounded up.`],
    seg: s => [`${s.r}, ${s.a.id} to ${s.b.id}`, `MEA ${N(s.mea)} · MOCA ${N(s.moca)} («T») · Route MORA ${N(s.mora)} («a») · ${Math.round(s.L)} NM · magnetic track ${r3(s.trk)}°.`],
    trk: o => [`Magnetic track ${r3(o.t)}°`, `Outbound track of ${o.id} from this VOR: the radial you select. The other end shows the opposite direction.`],
    cop: () => ['Change-over point', `Tune LOM instead of ALB here, ${RT.W12.cop} NM from ALB and ${Math.round(RT.W12.L - RT.W12.cop)} NM from LOM. The midpoint would need no symbol.`],
    vor: p => [`VOR/DME ${p.id}, ${p.f} MHz`, `Hexagon with a dot. The box gives identifier and frequency. Station elevation ${f10(p.g)} ft.`],
    fix: p => [p.id, p.cr ? 'Filled triangle: compulsory reporting point.' : 'Open triangle: reporting point on request.'],
    mca: s => [`MCA ${s.b.id} ${N(s.mca)}, southbound`, `The segment behind ${s.b.id} has an MEA of ${N(s.mca)}. You must have it when you cross the fix.`],
    fir: () => ['FIR boundary', 'Another flight information region begins, with another centre and frequency. (Names and line are invented.)'],
  };
  function show(h) { sel = h; if (!h) { info.hidden = true; need = true; return; } const [a, b] = TXT[h.k](h.o); info.hidden = false; info.innerHTML = `<b>${a}</b><p>${b}</p>`; if (h.k === 'cell') S.sel = `c:${h.o.la}:${h.o.lo}`; else if (h.k === 'seg') S.sel = `s:${h.o.r}:${h.o.i}`; else S.sel = ''; setFoot(); drawPin(); syncUi(); need = true; }
  const lim = () => { v.k = clamp(v.k, Math.min(W / 250, H / 350), 9); v.x = clamp(v.x, -110, 110); v.z = clamp(v.z, -165, 165); need = true; };
  // Finger und Maus
  const pt = new Map(); let mv = 0, d0 = 0; const pos = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (x) {} pt.set(e.pointerId, pos(e)); mv = pt.size > 1 ? 99 : 0; d0 = 0; });
  c.addEventListener('pointermove', e => { const q = pt.get(e.pointerId); if (!q) return; const p = pos(e); if (pt.size === 1) { v.x -= (p.x - q.x) / v.k; v.z -= (p.y - q.y) / v.k; mv += Math.hypot(p.x - q.x, p.y - q.y); } pt.set(e.pointerId, p); if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d0) v.k *= d / d0; d0 = d; } lim(); });
  const up = e => { if (!pt.has(e.pointerId)) return; const p = pos(e); pt.delete(e.pointerId); if (mv < 6 && e.type === 'pointerup') { let b = null, m = 1e9; for (const h of hot) { const d = Math.hypot(h.x - p.x, h.y - p.y) - (h.k === 'cell' || h.k === 'seg' ? 0 : 8); if (d < h.r + 4 && d < m) { m = d; b = h; } } if (!b) { const q = cellAt(v.x + (p.x - W / 2) / v.k, v.z + (p.y - H / 2) / v.k); if (q) b = { k: 'cell', o: q }; } show(b); } };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); v.k *= Math.exp(-e.deltaY * 0.0012); lim(); }, { passive: false });
  return {
    open(o) { on = true; c.hidden = false; W = stage.clientWidth; H = stage.clientHeight; const ph = phone(), z = o || {}; v.k = clamp(z.k ? z.k * (ph ? 0.72 : 1) : Math.min(W / 250, H / 350), 0.7, 9); v.x = z.x === undefined ? 0 : z.x; v.z = z.z === undefined ? 0 : z.z; lim(); },
    close() { on = false; c.hidden = true; info.hidden = true; sel = null; },
    pick(k, o) { draw(); const h = (k === 'mca' ? hot.slice().reverse() : hot).find(h => h.k === k && (!o || h.o === o)); if (!h) return; show(h); const m = 60, b = H - 60 - (info.offsetHeight || 0) - 60, dx = h.x < m ? h.x - m : h.x > W - m ? h.x - W + m : 0, dy = h.y < m + 20 ? h.y - m - 20 : h.y > b ? h.y - b : 0; if (dx || dy) { v.x += dx / v.k; v.z += dy / v.k; lim(); } },
    step() { if (on && (need || S.play)) { need = false; draw(); } }, get picked() { return !sel ? '' : sel.k === 'seg' ? `s:${sel.o.r}:${sel.o.i}` : sel.k === 'cell' ? `c:${sel.o.la}:${sel.o.lo}` : sel.k + (sel.o && sel.o.id && (sel.k === 'fix' || sel.k === 'vor') ? ':' + sel.o.id : ''); }, get hot() { return hot; }, v, redraw() { need = true; }, get on() { return on; },
  };
})();
