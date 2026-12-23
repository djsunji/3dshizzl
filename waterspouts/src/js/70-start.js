// Start: Lage wählen, Zeit, Kameras, Beschriftungen, Werte, Diagramme, Reiter mit Reglern, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) { const was = S.mode; S.mode = m; if (m === 'fl') { if (was !== 'fl') FDEC = null; newFlight(); } if (m === 'fl' || m === 'pk') needAC(); S.t = clamp(t || 0, 0, endT()); buildViews(); S.play = !!play; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) ? view : L[0]); shadowT = 0; changed(); syncUi(); }
function restart() { S.t = Math.min(S.t, endT()); go(S.view, S.mode === 'fl' || S.mode === 'pk' || userCam === false && S.mode !== 'dd'); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  dd: [['far', 'Whole whirl', 'Whole'], ['eye', 'Stand next to it', 'Beside'], ['flow', 'Air flow', 'Flow']],
  da: [['air', 'Over the plain', 'Plain'], ['gnd', 'Eye level', 'Eye']],
  sp: [['col', 'Air column', 'Column']],
  ws: [['lake', 'From a boat', 'Boat'], ['near', 'Close up', 'Close'], ['air', 'From the air', 'Air'], ['flow', 'Air flow', 'Flow'], ['over', 'Cloud line', 'Line']],
  lk: [['air', 'Over the lake', 'Lake'], ['lake', 'From a boat', 'Boat']],
  cm: [['all', 'All three', 'All'], ['dd', 'Dust devil', 'Dust'], ['ws', 'Waterspout', 'Water'], ['to', 'Tornado', 'Tornado']],
  fl: [['chase', 'Behind', 'Behind'], ['rwy', 'From the runway', 'Runway'], ['side', 'Side view', 'Side']],
  pk: [['all', 'Apron', 'Apron'], ['close', 'Close up', 'Close']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
// Die Wertekarte deckt den rechten Rand zu: Bildmitte um die halbe Karte nach links schieben (Linse statt Kamera, so bleibt die Drehmitte richtig).
const phone = () => matchMedia('(max-width:820px)').matches, hudEl = $('#hud'); let lens = -1;
const hudW = () => phone() || !hudEl.offsetWidth ? 0 : Math.min(hudEl.offsetWidth + 16, stage.clientWidth * 0.45);
const hudH = () => phone() && hudEl.offsetWidth ? Math.min(hudEl.offsetHeight + 36, stage.clientHeight * 0.5) : 0;                                     // am Handy liegt sie oben: Bild nach unten schieben
let lensY = -1;
function setLens(k) {
  const w = stage.clientWidth, h = stage.clientHeight, z = hudW() * 0.5, y = hudH() * 0.42, sl = (a, b) => a < 0 || k || Math.abs(a - b) < 0.5 ? b : a + (b - a) * 0.15; lens = sl(lens, z); lensY = sl(lensY, y);
  const v = camera.view; if (v && v.enabled && v.fullWidth === w && v.fullHeight === h && Math.abs(v.offsetX - lens) + Math.abs(v.offsetY + lensY) < 0.02) return; camera.setViewOffset(w, h, lens, -lensY, w, h);
}
const asp = () => Math.max(0.5, (stage.clientWidth - hudW() * 0.75) / Math.max(1, stage.clientHeight)) * (hudH() ? 0.72 : 1), TAN = Math.tan(18 * DEG);
const acPt = (x, y, z) => { ACG.updateMatrixWorld(true); return ACG.localToWorld(V(x, y, z)); };
function camPose(id) {
  const A = asp(), f = clamp(1.25 / A, phone() ? 1.1 : 1, 1.8), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  // Abstand, damit ein Körper der Höhe h und Breite w ins Bild passt
  const fit = (h, w) => Math.max(h, w / A) / 2 / TAN * 1.12;
  if (S.mode === 'dd') {
    const s = ddState(), R = s.q.rc, H = s.q.H, x = s.x, z = s.z; if (id === 'eye') { const d = Math.max(9, R * 7.5 + 12); return { t: V(x, Math.min(H * 0.42, d * 0.42), z), p: V(x - d * 0.62, 1.75, z + d * 0.86), fov: 56 }; }
    if (id === 'flow') { const h = Math.max(H * 0.95, R * 8), d = fit(h * 1.15, R * 20); return { t: V(x, h * 0.44, z), p: V(x - d * 0.55, h * 0.44 + d * 0.30, z + d * 0.80) }; }
    const d = fit(H * 1.35, Math.max(R * 9, H * 0.8)); return { t: V(x, H * 0.55, z), p: V(x - d * 0.66, 2 + H * 0.10, z + d * 0.76) };
  }
  if (S.mode === 'da') return id === 'gnd' ? { t: V(-1010, 34, -300), p: V(-1200, 1.8, 62), fov: 52 } : far(V(-1040, 38, -330), V(-1290, 120, 330), clamp(1.15 / A, 0.95, 1.6));
  if (S.mode === 'sp') { const d = fit(330, 130); return { t: V(0, 142, -170), p: V(-d * 0.30, 120, -170 + d * 0.95) }; }
  if (S.mode === 'ws' || S.mode === 'lk') {
    if (id === 'near') return far(V(0, 46, 0), V(-120, 9, 265), clamp(1.2 / A, 0.95, 1.7));
    if (id === 'flow') { const d = fit(420, 300); return { t: V(0, 165, 0), p: V(-d * 0.42, 190, d * 0.90) }; }
    if (id === 'over') { const d = 3900 / TAN / Math.min(1.8, A) * 0.92; return { t: V(0, 500, 1500), p: V(-d * 0.14, d * 0.52, 1500 + d * 0.82) }; }
    if (id === 'air') { if (S.mode === 'lk') { const d = 1500 / TAN / Math.min(1.7, A); return { t: V(0, 820, -80), p: V(-d * 0.45, 700 + d * 0.10, d * 0.88) }; } return far(V(0, 24, 0), V(-330, 400, 560), clamp(1.15 / A, 0.95, 1.7)); }
    return { t: V(10, 300, 0), p: V(-420, 3.2, 1260), fov: clamp(38 / Math.min(1, A), 38, 56) };
  }
  if (S.mode === 'cm') { const [x, z] = CMP[id] || [0, 0]; if (id === 'dd') return far(V(x, 48, z), V(x - 95, 26, z + 225), clamp(1.2 / A, 1, 1.7)); if (id === 'ws') { const d = fit(760, 420); return { t: V(x + 20, 320, z), p: V(x - d * 0.25, 130, z + d) }; } if (id === 'to') { const d = fit(900, 1000); return { t: V(x + 30, 330, z), p: V(x - d * 0.35, 150, z + d * 0.94) }; }
    const d = fit(900, 2050); return { t: V(330, 300, -60), p: V(240, 150 + d * 0.05, d) }; }
  if (S.mode === 'pk') return id === 'close' ? far(V(PARK.x, 1.4, PARK.z), V(PARK.x + 7, 2.2, PARK.z + 10), clamp(1.2 / A, 1, 1.7)) : far(V(PARK.x - 2, 6.5, PARK.z), V(PARK.x + 22, 5.2, PARK.z + 36), clamp(1.15 / A, 1, 1.7));
  const p = FLT.at(S.t);
  if (id === 'rwy') return { t: V(p.x, Math.max(3, p.y * 0.9 + 1), p.z), p: V(-1060, 3.2, -19), fov: clamp(5 + 1700 / Math.max(40, Math.hypot(p.x + 1060, 30)), 6, 48) };
  if (id === 'side') { const g = S.meet === 'none' ? 60 : clamp(Math.abs(DDP.x - p.x), 30, 300), c = V(S.meet === 'none' ? p.x : p.x + Math.sign(DDP.x - p.x) * Math.min(Math.abs(DDP.x - p.x), 300) / 2, Math.max(10, p.y * 0.9 + 2), S.meet === 'none' ? p.z : p.z * 0.7), d = Math.max(50, (g * 0.74 + 20 + Math.max(0, p.z) * 0.3) / TAN / Math.min(1.8, A)); return { t: c, p: V(c.x - d * 0.12, c.y + d * 0.13 + 4, c.z + d * 0.97) }; }
  return far(V(p.x + 6, p.y + 2.5, p.z), V(p.x - 27, p.y + 7.2, p.z + 6), clamp(1.25 / A, 1, 1.9));
}
// mitgeführte Punkte: Staubteufel, Flugzeug
const ANC = V(0, 0, 0);
const anchor = () => S.mode === 'fl' ? ANC.copy(ACG.position) : S.mode === 'dd' ? ANC.set(ddState().x, 0, ddState().z) : null;
let userCam = false, hudLast = 0, tw = null, lastMode = ''; const folP = V(0, 0, 0);
const MAXD = { dd: 6000, da: 4000, sp: 3000, ws: 30000, lk: 30000, cm: 14000, fl: 5000, pk: 200 }, MIND = { dd: 3, ws: 30, lk: 60, cm: 20, fl: 6, pk: 4 };
function go(id, instant) {
  userCam = false; hudLast = hudW() + hudH();
  S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  runAll(0, performance.now()); const c = camPose(id); camera.fov = c.fov ? clamp(c.fov * (phone() ? 1.12 : 1), 6, 66) : 36; camera.updateProjectionMatrix(); controls.maxDistance = MAXD[S.mode]; controls.minDistance = MIND[S.mode] || 0.4; controls.maxPolarAngle = Math.PI * (S.mode === 'fl' || id === 'eye' || id === 'gnd' || id === 'lake' || id === 'near' || id === 'close' || S.mode === 'cm' || S.mode === 'pk' ? 0.98 : 0.497);
  const jump = c.p.distanceTo(camera.position) > 60000 || S.mode === 'fl' || S.mode === 'pk' && c.p.distanceTo(camera.position) > 200; if (instant || jump || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; const a = anchor(); if (a) folP.copy(a); if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const isM = (m, ...v) => S.mode === m && (!v.length || v.includes(S.view));
const ddTop = () => { if (S.mode === 'da') return V(DAYP[0][0], 118, DAYP[0][1]); if (S.mode === 'cm') return V(CMP.dd[0], WD.KIND.dd.H + 12, CMP.dd[1]); const q = sizeD(), k = S.mode === 'dd' ? Math.max(0.15, WD.devil(S.t).h) : 1, h = S.mode === 'pk' ? 11 : S.view === 'eye' ? Math.min(q.H, q.rc * 7.5 + 12) * 0.62 : S.mode === 'fl' ? Math.min(q.H, S.view === 'chase' ? 22 : 40) : q.H * 0.86; return V(DDP.x, h * k, DDP.z); };
const DDL = label('Dust devil', '', C.sand, ddTop, () => S.mode === 'dd' && S.view !== 'flow' && WD.devil(S.t).k > 0.15 || S.mode === 'da' && dayNow().n > 0 || isM('cm', 'all', 'dd') || S.mode === 'fl' && S.meet !== 'none' && Math.abs(FLT.at(S.t).x - DDP.x) > 40 || S.mode === 'pk' && Math.abs(WD.parked(S.t, S.tie).x) < 68, 1);
label('Clear sky', 'no cloud above', C.blue, () => V(DDP.x + sizeD().H * 0.30, sizeD().H * 1.12, DDP.z), () => isM('dd', 'far'), 3);
label('Air spirals in', 'along the hot ground', C.blue, () => { const s = ddState(); return V(s.x - s.q.rc * 5.5, s.q.rc * 0.6, s.z + s.q.rc * 5); }, () => isM('dd', 'flow'), 1);
label('Hot air rises', 'and turns', C.red, () => { const s = ddState(); return V(s.x, s.q.H * 0.80, s.z); }, () => isM('dd', 'flow'), 1); label('Air sinks around it', '', C.vio, () => { const s = ddState(); const a = Math.atan2(camera.position.x - s.x, -(camera.position.z - s.z)) + Math.PI, x = Math.cos(a) * s.q.rc * 7, z = Math.sin(a) * s.q.rc * 7, sg = x * (camera.position.z - s.z) - z * (camera.position.x - s.x) > 0 ? -1 : 1; return V(s.x + sg * x, s.q.H * 0.84, s.z + sg * z); }, () => isM('dd', 'flow'), 2);
const COLB = label('Edge of the column', '', C.amber, () => { const q = WD.column(colS); return V(q.r, 3 + q.h * 0.5, -170); }, () => S.mode === 'sp', 1); COLB.d.classList.add('rt'); label('Stretched upwards', '', C.red, () => V(0, 3 + WD.column(colS).h + 38, -170), () => S.mode === 'sp', 1); label('Air flows in', '', C.blue, () => V(-WD.column(colS).r - 34, 14, -170), () => S.mode === 'sp', 2);
const lkOn = () => S.mode === 'lk' && lake().k > 0, wsSt = () => WD.spout(S.t), WSL = label('Waterspout', '', C.cyan, () => S.mode === 'cm' ? V(CMP.ws[0], 330, CMP.ws[1]) : V(S.mode === 'ws' ? wsSt().tilt * 0.4 : 30, S.view === 'near' ? 96 : S.view === 'air' && S.mode === 'ws' ? 140 : S.mode === 'ws' ? Math.max(330, WD.BASE * (1.12 - wsSt().len)) : 330, 0), () => isM('ws', 'lake', 'near', 'over', 'air') && wsSt().len > (S.view === 'lake' || S.view === 'over' ? 0.35 : 0.85) || S.mode === 'lk' && lake().k === 2 || isM('cm', 'all', 'ws'), 1); WSL.d.classList.add('rt');
label('Funnel cloud', 'does not reach the water', C.amber, () => V(30, 420, 0), () => S.mode === 'lk' && lake().k === 1, 1);
label('Spray ring', 'over 40 kt', '#ffffff', () => V(S.view === 'near' ? 44 : 50, 16, 20), () => isM('ws', 'lake', 'near', 'air', 'flow') && wsSt().ring > 0.25, 1).d.classList.add('rt');
label('Dark spot', '', '#0b2350', () => V(0, 0, 58), () => isM('ws', 'air', 'near') && wsSt().spot > 0.5 && wsSt().ring < 0.25, 1); label('Spiral bands', '', C.blue, () => V(-100, 0, 80), () => isM('ws', 'air') && wsSt().spiral > 0.5, 2); label('Towering cumulus', 'flat, dark base', C.grey, () => V(-600, S.view === 'over' ? 3300 : 640, -100), () => isM('ws', 'lake', 'over'), 3); label('Shower', 'its cool air ends the whirl', C.blue, () => V(1300, 260, 0), () => isM('ws', 'lake', 'over') && wsSt().rain > 0.4, 2);
label('Cloud droplets', 'condensed from the air', C.grey, () => V(wsSt().tilt * 0.4 + 14, 290, 0), () => isM('ws', 'flow') && wsSt().len > 0.7, 1).d.classList.add('rt'); label('Air spirals in', 'warm and moist', C.blue, () => V(-120, 8, 105), () => isM('ws', 'flow'), 1); label('Moist air rises', 'and cools', C.red, () => V(-30, 235, 25), () => isM('ws', 'flow'), 2).d.classList.add('lf');
label('Under the cloud line', '', C.red, () => V(-2700, 380, -170), () => isM('ws', 'over') && S.route, 1); label('Around it, on the clear side', '', C.green, () => V(0, 380, 3300), () => isM('ws', 'over') && S.route, 1); const CNL = label('Winds meet', 'convergence', C.blue, () => V(-900, 20, 800), () => S.mode === 'lk', 2);
label('Tornado', '', C.red, () => V(CMP.to[0] + 140, 330, CMP.to[1]), () => isM('cm', 'all', 'to'), 1).d.classList.add('rt'); label('Wall cloud', 'lowered base', C.grey, () => V(CMP.to[0] - 330, 480, CMP.to[1] + 200), () => isM('cm', 'to'), 2); label('Debris', '', C.sand, () => V(CMP.to[0] + 200, 90, CMP.to[1] + 60), () => isM('cm', 'to'), 3);
const ACL = label('Cessna 172', '', C.mag, () => V(ACG.position.x, ACG.position.y + (S.mode === 'pk' ? 3.2 : S.view === 'side' ? 6 : 3.4), ACG.position.z), () => isM('fl', 'side') || S.mode === 'pk', 1); label('It drifts with the wind', '', C.blue, () => V(DDP.x, 1.5, DDP.z + 58 + sizeD().rc * 3), () => S.mode === 'fl' && S.meet !== 'none' && S.view !== 'rwy' && FLT.at(S.t).x < DDP.x - 60, 2); label('Rope', '', C.amber, () => V(PARK.x + 1.2, 1.0, PARK.z + 3.8), () => isM('pk', 'close') && S.tie, 2);

/* ---------- Werte ---------- */
const kt = v => Math.round(v) + ' kt', deg = v => sgn(Math.round(v)) + ' °C', ftT = m => { const v = m * FT; return fmt(v < 200 ? Math.round(v / 10) * 10 : v < 2000 ? Math.round(v / 50) * 50 : Math.round(v / 100) * 100) + ' ft'; }, clk = h => String(Math.floor(h + 1e-6)).padStart(2, '0') + String(Math.round((h % 1) * 60)).padStart(2, '0'), mT = m => m < 10 ? (Math.round(m * 10) / 10) + ' m' : Math.round(m) + ' m';
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const often = a => a > 6 ? 'many' : a > 3 ? 'some' : a > 0.8 ? 'a few' : 'none';
function dynLabels() {
  setLabel(DDL, 'Dust devil', S.mode === 'cm' ? '10 m wide, 30 kt' : S.mode === 'dd' && !S.dust ? 'without dust' : ''); setLabel(WSL, 'Waterspout', S.mode === 'cm' ? '40 m wide, 60 kt' : ''); const q = WD.column(colS); setLabel(COLB, kt(q.v), 'at ' + mT(q.r) + ' radius'); setLabel(ACL, 'Cessna 172', S.mode === 'pk' ? S.tie ? 'tied down' : 'no ropes' : Math.abs(FLT.at(S.t).roll) > 8 ? 'bank ' + Math.abs(Math.round(FLT.at(S.t).roll)) + '°' : ''); setLabel(CNL, S.conv ? 'Winds meet' : 'Same wind everywhere', S.conv ? 'convergence' : 'no convergence');
}
function hudHtml() {
  const m = S.mode; if (m === 'dd') { const q = WD.SIZE[S.size], d = WD.devil(S.t); return row('Stage', WD.DST[d.stage], 'ok') + row('Width of the core', mT(2 * q.rc)) + row('Height', ftT(q.H * Math.max(0.05, d.h))) + row('Strongest wind', kt(q.v * d.k), q.v * d.k > 25 ? 'bad' : '') + row('Rising air', fmt(Math.round(q.up * d.k * 196.85 / 50) * 50) + ' ft/min') + row('Pressure in the core', sgn(WD.drop(0, q.rc, q.v * d.k), 1) + ' hPa'); }
  if (m === 'da') { const d = dayNow(); return row('Local time', clk(S.h)) + row('Ground', deg(d.Tg), d.Tg - d.T > 15 ? 'bad' : '') + row('Air at 2 m', deg(d.T)) + row('Wind', kt(S.wind)) + row('Dust devils', often(d.act), d.act > 3 ? 'bad' : 'ok'); }
  if (m === 'sp') { const q = WD.column(colS); return row('Stretched', q.s.toFixed(q.s < 10 ? 1 : 0) + ' times') + row('Radius', mT(q.r)) + row('Wind at the edge', kt(q.v), 'ok') + row('Radius × wind', Math.round(q.r * q.v) + ' m kt') + row('One turn', q.turn.toFixed(q.turn < 10 ? 1 : 0) + ' s'); }
  if (m === 'ws') { const s = wsSt(); return row('Stage', (s.i + 1) + ' ' + s.stage, 'ok') + row('Strongest wind', kt(s.v), s.v >= 40 ? 'bad' : '') + row('Spray ring', s.ring > 0.2 ? 'yes' : 'no') + row('Visible funnel', s.len < 0.03 ? 'none' : s.len > 0.97 ? 'down to the water' : Math.round(s.len * 100) + ' % of the way') + row('Cloud base', ftT(WD.BASE)); }
  if (m === 'lk') { const q = lake(); return row('Water', deg(S.tw)) + row('850 hPa', deg(S.ta)) + row('Difference', Math.round(q.d) + ' °C', q.d >= 13 ? 'bad' : 'ok') + row('Wind at 850 hPa', kt(S.w8)) + row('Cloud depth', q.depth < 0.1 ? 'no deep cloud' : fmt(Math.round(q.depth * 3280.84 / 500) * 500) + ' ft') + row('Waterspouts', q.txt.toLowerCase(), q.k ? 'bad' : 'ok'); }
  if (m === 'cm') { const K = WD.KIND, v = S.view; if (v === 'all') return row('Dust devil', '10 m · 30 kt') + row('Waterspout', '40 m · 60 kt') + row('Tornado', '260 m · 140 kt', 'bad'); const q = K[v]; return row('Whirl', q.n) + row('Width', Math.round(q.rc * 2) + ' m') + row('Wind', kt(q.v), 'bad') + row('Pressure', sgn(WD.drop(0, q.rc, q.v, q.rho)) + ' hPa') + row('Lasts', q.life); }
  if (m === 'pk') { const p = WD.parked(S.t, S.tie); return row('Wind at the aircraft', kt(p.v), p.v > 25 ? 'bad' : 'ok') + row('Ropes', S.tie ? 'on wings and tail' : 'none', S.tie ? 'ok' : 'bad') + row('Turned by', Math.abs(Math.round(p.yaw)) + '°', Math.abs(p.yaw) > 5 ? 'bad' : '') + row('Dust devil', p.x < -8 ? Math.round(-p.x) + ' m away' : p.x > 8 ? 'has passed' : 'over the aircraft'); }
  const p = FLT.at(S.t); return row('Airspeed', kt(p.ias), Math.abs(p.ias - 63) > 9 && p.mode !== 'roll' && p.mode !== 'ga' ? 'bad' : 'ok') + row('Height', p.y < 0.05 ? 'on the runway' : fmt(p.y * FT) + ' ft') + row('Bank', Math.abs(Math.round(p.roll)) + '°' + (Math.abs(p.roll) >= 1 ? p.roll < 0 ? ' left' : ' right' : ''), Math.abs(p.roll) > 12 && p.mode !== 'ga' ? 'bad' : 'ok') + row('Load factor', p.n.toFixed(1) + ' g', p.n < 0.6 || p.n > 1.5 ? 'bad' : '') + row('Dust devil', S.meet === 'none' ? 'none' : p.d > 1.2 * WD.SIZE[S.fsz].rc ? Math.round(p.d / 5) * 5 + ' m away' : 'in it', p.d < 60 ? 'bad' : '');
}
function callTxt() {
  const m = S.mode; if (m === 'dd') { const d = WD.devil(S.t); return ['Dust devil', !S.dust ? 'No dust to see, same wind' : ['The whirl forms', 'Fully grown', 'It fades away'][d.stage], d.stage === 1 ? 'amber' : 'blue']; }
  if (m === 'da') { const d = dayNow(); return ['Day', d.act > 6 ? 'Best time for dust devils' : d.act > 0.8 ? 'Some dust devils' : S.surf === 'wet' ? 'Wet ground stays too cool' : S.wind > 14 && d.s > 0.7 ? 'Too windy' : S.cloud > 4 ? 'Not enough sun' : d.s < 0.7 ? 'Ground is not hot enough' : 'Hardly any whirls', d.act > 3 ? 'amber' : 'green']; }
  if (m === 'sp') { const q = WD.column(colS); return ['Air column', q.s < 1.5 ? 'Wide and slow' : q.s < 8 ? 'Narrower and faster' : 'Narrow and fast', q.s > 8 ? 'red' : 'blue']; }
  if (m === 'ws') { const s = wsSt(); return ['Stage ' + (s.i + 1), ['Dark spot on the water', 'Spiral pattern grows', 'Spray ring forms', 'Mature waterspout', 'Cool air ends it'][s.i], ['blue', 'blue', 'amber', 'red', 'green'][s.i]]; }
  if (m === 'lk') { const q = lake(); return ['Waterspouts', q.txt, ['green', 'amber', 'red'][q.k]]; } if (m === 'cm') return ['Same scale', { all: 'Three different whirls', dd: 'Dust devil', ws: 'Fair-weather waterspout', to: 'Tornado under a supercell' }[S.view], 'blue'];
  if (m === 'pk') { const p = WD.parked(S.t, S.tie); return ['Parked', S.t < 15 ? 'Dust devil comes closer' : S.tie ? S.t < 26 ? 'Ropes hold' : 'Still in place' : S.t < 18 ? 'Wind picks up' : 'Lifted and turned', S.t < 15 ? 'amber' : S.tie ? 'green' : 'red', p]; }
  const p = FLT.at(S.t); if (p.mode === 'ga') return ['Cessna 172', 'Go-around, upwind side', 'green']; if (Math.abs(p.roll) > 12) return ['Cessna 172', 'Rolled by the dust devil', 'red']; if (p.d < 2 * WD.SIZE[S.fsz].rc) return ['Cessna 172', 'In the dust devil', 'red']; if (p.mode === 'float') return ['Cessna 172', 'Airborne again', 'red']; if (p.mode === 'roll') return ['Cessna 172', 'Landed', 'green']; return ['Cessna 172', p.y < 6 ? 'Flare' : 'Approach to runway 09', 'blue'];
}
function updCall() { const e = callTxt(), h = `<small>${e[0]}</small><b>${e[1]}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = 'on ' + e[2]; } }

/* ---------- Diagramme: im Reiter gross, in der Wertekarte klein (fs: Schriftgrösse) ---------- */
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function pad(g, w, h, fs, q) { g.clearRect(0, 0, w, h); g.setLineDash([]); g.globalAlpha = 1; g.font = `600 ${fs}px ` + FONT; g.textBaseline = 'middle'; g.lineJoin = 'round'; const R = { x0: q.l, x1: w - q.r, y0: h - q.b, y1: q.t }; g.strokeStyle = cssv('--ar-border'); g.fillStyle = cssv('--ar-muted'); g.lineWidth = 1.5; return R; }
const poly = (g, L, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); };
const grid = (g, R, Y, vals, txt) => { g.textAlign = 'right'; for (const v of vals) { g.beginPath(); g.moveTo(R.x0, Y(v)); g.lineTo(R.x1, Y(v)); g.stroke(); g.fillText(txt(v), R.x0 - 6, Y(v)); } };
const nowLine = (g, R, x) => { g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(x, R.y0); g.lineTo(x, R.y1); g.stroke(); };
// Temperatur über der Höhe, Höhe logarithmisch von 1 cm bis 300 m; gestrichelt die Trockenadiabate
function profChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 3.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), d = dayNow(), lo = 10, hi = 65, X = v => lerp(R.x0, R.x1, (v - lo) / (hi - lo)), Y = z => lerp(R.y0, R.y1, Math.log10(z / 0.01) / 4.48); grid(g, R, Y, [0.01, 0.1, 2, 20, 300], v => v < 1 ? v * 100 + ' cm' : v + ' m'); g.textAlign = 'center'; for (const v of [20, 40, 60]) g.fillText(v + ' °C', X(v), h - fs * 0.7); const L = [], K = []; for (let i = 0; i <= 90; i++) { const z = 0.01 * Math.pow(10, 4.48 * i / 90); L.push([X(WD.prof(z, d)), Y(z)]); K.push([X(d.T - 0.0098 * (z - 2)), Y(z)]); } g.setLineDash([fs * 0.4, fs * 0.3]); poly(g, K, cssv('--ar-muted'), fs * 0.12); g.setLineDash([]); poly(g, L, C.red, fs * 0.24); }
function dayChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.8, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = v => lerp(R.x0, R.x1, (v - 6) / 15), Y = v => lerp(R.y0, R.y1, v / 10.5); grid(g, R, Y, [0, 5, 10], v => ['none', 'some', 'many'][v / 5]); g.textAlign = 'center'; for (const v of [9, 12, 15, 18]) g.fillText(clk(v), X(v), h - fs * 0.7); const L = []; for (let i = 0; i <= 120; i++) { const q = 6 + 15 * i / 120; L.push([X(q), Y(WD.day(q, S.wind, S.surf, S.cloud).act)]); } poly(g, L, C.sand, fs * 0.26); nowLine(g, R, X(S.h)); }
function lifeChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = t => lerp(R.x0, R.x1, t / WD.WSE), Y = v => lerp(R.y0, R.y1, v / 80); WD.WST.forEach((s, i) => { if (i % 2) { g.fillStyle = C.blue; g.globalAlpha = 0.08; const b = WD.WST[i + 1] ? WD.WST[i + 1][0] : WD.WSE; g.fillRect(X(s[0]), R.y1, X(b) - X(s[0]), R.y0 - R.y1); g.globalAlpha = 1; } }); g.fillStyle = cssv('--ar-muted'); grid(g, R, Y, [0, 20, 40, 60, 80], v => v || 'kt'); g.textAlign = 'center'; WD.WST.forEach((s, i) => { const b = WD.WST[i + 1] ? WD.WST[i + 1][0] : WD.WSE; g.fillText(i + 1, X((s[0] + b) / 2), h - fs * 0.7); }); g.setLineDash([fs * 0.4, fs * 0.3]); poly(g, [[R.x0, Y(40)], [R.x1, Y(40)]], C.red, fs * 0.14); g.setLineDash([]); const L = []; for (let i = 0; i <= 200; i++) L.push([X(WD.WSE * i / 200), Y(WD.spout(WD.WSE * i / 200).v)]); poly(g, L, C.blue, fs * 0.26); nowLine(g, R, X(S.t)); }
const KCOL = { dd: C.sand, ws: C.cyan, to: C.red };
function windChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.8, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = r => lerp(R.x0, R.x1, Math.log10(r) / Math.log10(1000)), Y = v => lerp(R.y0, R.y1, v / 150); grid(g, R, Y, [0, 50, 100, 150], v => v || 'kt'); g.textAlign = 'center'; for (const r of [1, 10, 100, 1000]) g.fillText(r === 1000 ? '1 km' : r + ' m', clamp(X(r), R.x0 + fs, R.x1 - fs * 1.1), h - fs * 0.7); for (const k in WD.KIND) { const q = WD.KIND[k], L = []; for (let i = 0; i <= 200; i++) { const r = Math.pow(1000, i / 200); L.push([X(r), Y(WD.rankine(r, q.rc, q.v))]); } g.globalAlpha = S.view === 'all' || S.view === k ? 1 : 0.35; poly(g, L, KCOL[k], fs * 0.24); g.globalAlpha = 1; } }
function dropChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.8, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = r => lerp(R.x0, R.x1, (r + 500) / 1000), Y = v => lerp(R.y0, R.y1, (v + 62) / 66); grid(g, R, Y, [0, -20, -40, -60], v => v ? '−' + -v : 'hPa'); g.textAlign = 'center'; for (const r of [-250, 0, 250]) g.fillText(Math.abs(r) + ' m', X(r), h - fs * 0.7); for (const k in WD.KIND) { const q = WD.KIND[k], L = []; for (let i = 0; i <= 400; i++) { const r = -500 + 2.5 * i; L.push([X(r), Y(WD.drop(Math.abs(r), q.rc, q.v, q.rho))]); } poly(g, L, KCOL[k], fs * 0.22); } }
// Schichtung über dem See: Luft vom Wasser steigt trockenadiabatisch, daneben die Temperatur der Umgebung
function lakeChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 3.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = v => lerp(R.x0, R.x1, (v + 6) / 36), Y = z => lerp(R.y0, R.y1, z / 5000); grid(g, R, Y, [0, 2500, 5000], v => v ? fmt(v) : 'lake'); g.textAlign = 'center'; for (const v of [0, 10, 20]) g.fillText(v + ' °C', X(v), h - fs * 0.7); poly(g, [[X(S.tw), Y(0)], [X(S.tw - 3 * 2000 / 1000), Y(2000)], [X(S.tw - 6 - 1.8 * 1.6), Y(3600)]], C.red, fs * 0.24); poly(g, [[X(S.tw), Y(0)], [X(S.ta), Y(3600)]], C.blue, fs * 0.24); }
function flyChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.6, r: 10, t: fs * 0.8, b: fs * 1.7 }), e = Math.max(40, FLT.T), X = t => lerp(R.x0, R.x1, t / e), Y = v => lerp(R.y0, R.y1, (v + 40) / 80); grid(g, R, Y, [-30, 0, 30], v => v ? Math.abs(v) + '°' : '0'); g.textAlign = 'center'; for (const t of [15, 30, 45]) if (t < e) g.fillText(t + ' s', X(t), h - fs * 0.7); if (S.meet !== 'none') { const t = WD.tEnc(WD.MEET[S.meet].x); g.fillStyle = C.sand; g.globalAlpha = 0.22; g.fillRect(X(t - 1.5), R.y1, X(t + 1.5) - X(t - 1.5), R.y0 - R.y1); g.globalAlpha = 1; } const a = []; for (const p of FLT.P) { if (p.t > S.t) break; a.push([X(p.t), Y(p.roll)]); } if (a.length > 1) poly(g, a, C.mag, fs * 0.24); }
const CHART = { da: profChart, ws: lifeChart, cm: windChart, lk: lakeChart, fl: flyChart }, CAP = { da: 'Temperature against height above the ground', ws: 'Wind in stages 1 to 5. Red: 40 kt', cm: 'Wind against distance from the centre', lk: 'Height in ft. Red: rising air. Blue: air around it', fl: 'Bank angle, up is right' };
const paint = (id, f, fs) => { const c = $(id); if (!c || !c.offsetParent) return; f(c.getContext('2d'), c.width, c.height, fs); };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`;
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const hudCharts = () => !!CHART[S.mode];
const SZT = { small: 'Knee-high to house-high. It throws paper around and hardly moves an aircraft.', typ: 'Wind of 30 kt in all directions within 10 m. Enough to roll a light aircraft.', big: 'Rare. It can damage roofs and turn over light aircraft.' };
const cmpTab = () => { const K = WD.KIND, q = k => K[k], r = (a, f) => `<tr><td>${a}</td>${['dd', 'ws', 'to'].map(k => `<td>${f(k)}</td>`).join('')}</tr>`; return '<tr><th></th><th>Dust devil</th><th>Waterspout</th><th>Tornado</th></tr>' + r('Cloud', k => ({ dd: 'none', ws: 'TCU, sometimes CB', to: 'CB, supercell' })[k]) + r('Starts', k => ({ dd: 'at the ground', ws: 'at the surface', to: 'in the storm' })[k]) + r('Width', k => Math.round(q(k).rc * 2) + ' m') + r('Wind', k => q(k).v + ' kt') + r('Pressure', k => sgn(WD.drop(0, q(k).rc, q(k).v, q(k).rho)) + ' hPa') + r('Lasts', k => ({ dd: 'minutes', ws: '5–15 min', to: 'minutes to 1 h' })[k]) + r('Moves', k => ({ dd: 'with the wind', ws: '10–15 kt', to: 'often 30 kt' })[k]) + r('METAR', k => ({ dd: 'PO', ws: '+FC', to: '+FC' })[k]); };
const flTxt = () => { const b = Math.round(FLT.bankM); return FLT.dec ? FLT.met ? '<b>Too late</b><span>The aircraft was already close to the whirl. Decide earlier.</span>' : '<b>Good decision</b><span>The aircraft climbs away on the upwind side and never meets the whirl. In a few minutes it has gone.</span>' : S.meet === 'none' ? '<b>Normal landing</b><span>No whirl, the wings stay level.</span>' : S.fsz === 'small' ? '<b>Hardly noticeable</b><span>A small whirl gives a short bump.</span>' : S.meet === 'final' ? '<b>Bank up to ' + b + '°, then level again</b><span>At about 100 ft there is still time to correct.</span>' : S.meet === 'roll' ? '<b>On the ground, but not safe</b><span>The gust pushes the aircraft sideways' + (FLT.P.some(p => p.mode === 'float') ? ' and lifts it off again.' : '. Keep the controls in the wind.') + '</span>' : '<b>Bank up to ' + b + '° close to the ground</b><span>' + (b > 24 ? 'The aircraft is thrown up and off the centre line. In reality such landings often end with a broken wing.' : 'The aircraft balloons and lands long. A go-around would have been better.') + '</span>'; };
let repSel = 'po';
function drawPanels(now) {
  if (now - lastPanel < (S.play && timed() ? 250 : 600)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden, m = S.mode; $('#hudCv').hidden = !hudCharts(); if (hudCharts()) paint('#hudCv', CHART[m], 34);
  if (vis('dd')) { $('#bxDd').hidden = m !== 'dd'; $('#bxDa').hidden = m !== 'da'; $('#bxSp').hidden = m !== 'sp'; if (m === 'dd') { const q = WD.SIZE[S.size]; setHtml('#ddBig', box3(mT(q.rc * 2), 'width of the core') + box3(ftT(q.H), 'height') + box3(q.v + ' kt', 'strongest wind', q.v > 25)); setHtml('#ddTxt', '<b>' + q.n + ' dust devil</b><span>' + SZT[S.size] + '</span>'); } if (m === 'da') { paint('#daCv', dayChart, 19); paint('#prCv', profChart, 19); } if (m === 'sp') { const q = WD.column(colS); setHtml('#spBig', box3(mT(q.r), 'radius') + box3(kt(q.v), 'wind at the edge') + box3(q.turn.toFixed(q.turn < 10 ? 1 : 0) + ' s', 'for one turn')); } }
  if (vis('ws')) { $('#bxWs').hidden = m !== 'ws'; $('#bxLk').hidden = m !== 'lk'; if (m === 'ws') { paint('#wsCv', lifeChart, 19); const i = wsSt().i; $$('#stgSeg button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); }); } if (m === 'lk') { const q = lake(); setHtml('#lkTxt', '<b>' + q.txt + '</b><span>' + q.why + '</span>'); paint('#lkCv', lakeChart, 19); } }
  if (vis('cm')) { setHtml('#cmTab', cmpTab()); paint('#cwCv', windChart, 19); paint('#cpCv', dropChart, 19); const r = WD.REP[repSel]; setHtml('#rpTxt', `<div class="met">${r.txt}=</div><table class="tbl sig">${r.p.map(a => `<tr><td><b>${a[0]}</b></td><td>${a[1]}</td></tr>`).join('')}</table>`); }
  if (vis('fl')) { const k = m === 'pk'; $('#bxFl').hidden = k; $('#bxPk').hidden = !k; if (m === 'fl') { paint('#flCv', flyChart, 19); const p = FLT.at(S.t); setHtml('#flBig', box3(Math.round(FLT.dec && !FLT.met ? 0 : FLT.bankM) + '°', 'bank from the whirl', !FLT.dec && FLT.bankM > 12) + box3((FLT.dec && !FLT.met ? 1 : FLT.nMax).toFixed(1) + ' g', 'highest load') + box3(FLT.met ? 'yes' : 'no', 'met the whirl', FLT.met)); $$('#decSeg button').forEach(b => { b.disabled = b.dataset.v === 'ga' && (p.mode !== 'app' || p.y < 14); }); setHtml('#flTxt', flTxt()); } }
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
const SEGS2 = [['#sizeSeg', 'size'], ['#rotSeg', 'rot'], ['#surfSeg', 'surf'], ['#strSeg', 'str'], ['#meetSeg', 'meet'], ['#fszSeg', 'fsz']];
for (const [id, k] of SEGS2) segs(id, v => act(k + ':' + v));
segs('#decSeg', v => act('dec:' + v)); segs('#stgSeg', v => act('t:' + v)); segs('#ddSeg', v => { if (S.mode !== v) { if (v === 'sp') colS = S.str; setMode(v, v === 'dd' ? 50 : 0, null, true); } }); segs('#wsSeg', v => { if (S.mode !== v) setMode(v, v === 'ws' ? 40 : 0, null, true); }); segs('#flSeg', v => { if (S.mode !== v) setMode(v, v === 'pk' ? 6 : ENC0(), null, true); }); segs('#rpSeg', v => { repSel = v; const w = { po: 'dd', vc: 'dd', fc: 'ws', pf: 'ws' }[v]; if (S.mode === 'cm' && S.view !== w) go(w); syncUi(); });
const SLD = [['#hSl', 'h', v => clk(v) + ' local time'], ['#wdSl', 'wind', v => v + ' kt'], ['#clSl', 'cloud', v => v + ' oktas'], ['#twSl', 'tw', v => v + ' °C'], ['#taSl', 'ta', v => sgn(v) + ' °C'], ['#w8Sl', 'w8', v => v + ' kt']];
for (const [id, k] of SLD) $(id).addEventListener('input', e => { S[k] = +e.target.value; syncUi(); });
$('#dustBtn').addEventListener('change', e => act('dust:' + (e.target.checked ? 1 : 0))); $('#convBtn').addEventListener('change', e => act('conv:' + (e.target.checked ? 1 : 0))); $('#tieBtn').addEventListener('change', e => act('tie:' + (e.target.checked ? 1 : 0))); $('#rteBtn').addEventListener('change', e => act('route:' + (e.target.checked ? 1 : 0))); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const T0M = () => S.mode === 'fl' ? 0 : 0;
function togglePlay() { if (!S.play && timed() && S.t >= endT() - 0.05) { S.t = T0M(); if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } if (anchor()) go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = T0M(); if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } S.play = true; if (anchor()) go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; if (anchor()) go(S.view, true); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tTxt = () => mmss(S.t);
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  for (const [id, k] of SEGS2) pr(id, S[k]); for (const [id, v] of [['#ddSeg', S.mode], ['#wsSeg', S.mode], ['#flSeg', S.mode], ['#decSeg', S.dec], ['#rpSeg', repSel]]) pr(id, v);
  for (const [id, k, f] of SLD) { if (document.activeElement !== $(id)) $(id).value = S[k]; setOut(id + 'Out', f(S[k])); } $('#dustBtn').checked = S.dust; $('#convBtn').checked = S.conv; $('#tieBtn').checked = S.tie; $('#rteBtn').checked = S.route; $('#lblBtn').checked = S.labels;
  $('#timebar').hidden = !timed(); $('#timebar').style.display = timed() ? '' : 'none'; tSl.max = endT(); tSl.value = S.t; setOut('#tOut', tTxt()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', { dd: 'Dust devil', da: 'Hot day', sp: 'Air column', ws: 'Waterspout', lk: 'Weather over the lake', cm: 'Same scale', fl: 'Cessna 172', pk: 'Parked Cessna 172' }[S.mode]); changed();
}
$('#specs').innerHTML = [['a few minutes', 'life of most dust devils'], ['100–300 ft', 'usual visible height of a dust devil'], ['1300–1400', 'local time with most dust devils'], ['2,000 ft/min', 'strongest updraught in a dust devil'], ['40 m', 'average waterspout in the Florida Keys'], ['5–15 min', 'life of most waterspouts'], ['40 kt', 'wind that makes a spray ring'], ['over 170', 'US accidents with dust devils since 1982']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; setLens(true); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(changed).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', changed);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  if (S.play && timed()) { const E1 = endT(); S.t = Math.min(E1, S.t + dt * speed()); if (S.t >= E1) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(dt, now); const a = anchor(); if (a) { const d = a.clone().sub(folP), hold = S.mode === 'fl' && S.view === 'rwy'; if (!hold) { camera.position.add(d); controls.target.add(d); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); } folP.copy(a);
    if (S.mode === 'fl' && !userCam && !tw) { const c = camPose(S.view), k = S.view === 'rwy' ? 1 : 1 - Math.exp(-dt * 3); camera.position.lerp(c.p, k); controls.target.lerp(c.t, k); if (c.fov) { const f = c.fov * (phone() ? 1.12 : 1); if (Math.abs(f - camera.fov) > 0.05) { camera.fov = f; camera.updateProjectionMatrix(); } } } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  setLens(); const c = camera.position; c.y = Math.max(SEE.visible ? 1.4 : 0.6, c.y); U.uAlt.value = c.y / 1000;
  const near = clamp(c.distanceTo(controls.target) * 0.01, 0.05, 30); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
const FOC = V(0, 0, 0);
function draw(now) {
  if (now > shadowT) { shadowT = now + (S.play ? 60 : 400); const fl = S.mode === 'fl', pk = S.mode === 'pk'; FOC.copy(fl ? ACG.position : pk ? PARK : SEE.visible ? V(-150, 0, 330) : SOCK.position); const sz = fl || pk ? 14 : 40; if (keyL.shadow.camera.right !== sz) { Object.assign(keyL.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = sz * 0.0012; }
    keyL.position.copy(FOC).addScaledVector(SUN, 120); keyL.target.position.copy(FOC); keyL.target.updateMatrixWorld(); shadeP.position.set(FOC.x, 0.012, FOC.z); shadeP.visible = !SEE.visible && FOC.y < 60; renderer.shadowMap.needsUpdate = true; }
  drawScene();
}
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', CAP[S.mode] || ''); setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); }
  { const w = hudW() + hudH(); if (Math.abs(w - hudLast) > 40 && !userCam) go(S.view); hudLast = w; }
  updLabels(); drawPanels(now);
}
let stopLoop = false, frames = 0;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); if (++frames === 2) $('#load').classList.add('done'); }
const hintOff = () => $('#hint').classList.add('gone'); setTimeout(hintOff, 6000); cv.addEventListener('pointerdown', () => { hintOff(); userCam = true; }); cv.addEventListener('wheel', () => { userCam = true; }, { passive: true });

/* ---------- Start ---------- */
drawTrack(); buildLessons(); setMode('dd', 50, 'far', true);
const TABM = { dd: [['dd', 'da', 'sp'], () => ['dd', 50, 'far']], ws: [['ws', 'lk'], () => ['ws', 560, 'lake']], cm: [['cm'], () => ['cm', 0, 'all']], fl: [['fl', 'pk'], () => ['fl', ENC0(), 'chase']] };
Rahmen.init({ onTab: n => { S.tab = n; const m = TABM[n]; if (m && !m[0].includes(S.mode)) setMode(...m[1](), true); changed(); }, onLayout: resize });
resize(); go(S.view, true); syncUi(); stopLoop = !!window.WIRBEL_STOP; if (!stopLoop) requestAnimationFrame(tick);
window.WIRBEL = { S, WD, get FLT() { return FLT; }, go, act, setMode, openLesson, camera, controls, renderer, scene, LESSONS, lessonItems, LB, VU, adv(s) { spin += s * 3; vT += s; flowP = (flowP + s * 0.1) % 1; colS = S.str; lkK = 1e-9 + Math.max(260, WD.lake(S.tw, S.ta, S.w8, S.conv).depth * 700); },
  frame(t) { stopLoop = true; if (t !== undefined) S.t = t; const p = S.play; S.play = false; const now = performance.now(); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } step(0, now); if (t !== undefined && anchor()) go(S.view, true), step(0, now); shadowT = 0; draw(now); uiDirty = true; lastPanel = 0; ui(now); $('#load').classList.add('done'); S.play = p; return renderer.info.render.triangles; }, run(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
