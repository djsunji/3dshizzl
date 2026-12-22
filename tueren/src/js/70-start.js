// Start: Ort wählen, Zeit, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let simT = 0, uiDirty = true, lastPanel = 0;
const HALLP = ['door', 'cargo', 'glass', 'fit', 'cab'], inHall = () => HALLP.includes(S.place);
HM.lamp.color.setRGB(1.7, 1.78, 1.9);
function setPlace(p, view) {
  const ch = S.place !== p; S.place = p; const ac = p === 'ac', rain = p === 'rain', lab = inHall();
  HALL.visible = lab; APRON.visible = ac; ACG.visible = WIPG.visible = ac || rain; RW.visible = RST.visible = rain; SKY.visible = !lab; DG.visible = p === 'door'; CGG.visible = p === 'cargo'; GLG.visible = p === 'glass'; FITG.visible = p === 'fit'; CABG.visible = p === 'cab';
  skyU.uMode.value = rain ? 0 : 1; if (ac || rain) A321.pose({ gear: 1, conf: rain ? 5 : 0 }); for (const k of ['L', 'R']) PANE[k].m.visible = rain; WGLASS.forEach(o => { o.visible = !rain; }); NOZ.forEach(n => { n.visible = rain; }); if (rain) { RA.rain = rainBase(); RA.x = S.ias > 40 ? 4300 : 400; } if (ac) placeDoors(0);
  buildViews(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
// Die festen Cockpitscheiben des Modells machen den eigenen Frontscheiben Platz (die Seitenscheiben bleiben)
const WGLASS = []; A321.sub('Cockpit windows').forEach(o => { if (o.material.transparent) WGLASS.push(o); });
function changed() { uiDirty = true; dirty = true; lastPanel = 0; shadows(); }

/* ---------- Kameras: [Name, kurz, Ziel, Ort, versteckt] ---------- */
const VIEWS = {
  ac: { left: ['Left side', 'Left', [-0.4, 3.4, 0], [6, 9.5, -44]], right: ['Right side', 'Right', [-0.4, 3.2, 0], [6, 7, 44]], exits: ['Emergency exits', 'Exits', [1.7, 4.2, -2], [2.5, 7.5, -21], 1], d1: ['Door 1', 'Door 1', [15.6, 4.3, -2], [18.6, 5.2, -9.5], 1], cargo: ['Cargo door', 'Cargo', [12.8, 2.7, 2], [15.5, 3.4, 9.5]], fd: ['Flight deck door', 'Deck door', [17.0, 4.42, 0], [18.5, 4.85, 0.0], 1], fd2: ['From the cabin', 'Cabin', [17.0, 4.55, 0], [15.2, 4.95, 0], 1], slide: ['Sliding window', 'Slide', [18.65, 4.35, -1], [20.4, 5.0, -4.4], 1], nose: ['Nose', 'Nose', [18.6, 4.1, 0], [25.5, 5.6, -5.2]], seat: ["Captain's seat", 'Seat', [EYE.x + 3, EYE.y - 0.16, EYE.z + 0.3], [EYE.x, EYE.y, EYE.z], 1] },
  door: { cutv: ['Door from outside', 'Outside', [0.05, 2.1, 0.95], [1.5, 2.5, 4.9]], inside: ['From inside', 'Inside', [0, 2.0, 1.0], [-1.5, 2.45, -2.9]], stop: ['One stop', 'Stop', [0.45, 1.99, 1.29], [1.05, 2.22, 1.92]], out: ['Whole stand', 'All', [-0.4, 1.9, 0.9], [2.6, 2.4, 7.4], 1], win: ['Door window', 'Window', [0, 2.48, 1.2], [0.45, 2.62, 3.2]] },
  cargo: { all: ['Whole stand', 'All', [0.35, 1.95, 0.2], [2.4, 2.9, 8.8]], hold: ['Hooks on the door', 'Hooks', [-1.4, 0.92, 1.0], [-0.7, 1.75, 2.9]], big: ['Large model', 'Latch', [2.62, 1.55, 0.35], [2.9, 1.75, 4.7]], under: ['Under the floor', 'Floor', [-1.45, 1.75, -0.2], [2.7, 2.1, 3.9]] },
  glass: { all: ['Whole window', 'All', [0, 1.95, 0], [1.3, 2.3, 4.6]], lay: ['Layers', 'Layers', [0, 1.95, 0.25], [4.1, 2.7, 3.6]], edge: ['From the side', 'Edge', [0.5, 1.95, 0.02], [3.0, 2.1, 0.75], 1], gun: ['Bird strike test', 'Test', [0, 1.85, 1.2], [5.6, 2.9, 5.2], 1], corner: ['Lower corner', 'Corner', [GL.arcP.x + 0.12, WCY + GL.arcP.y + 0.3, 0.1], [GL.arcP.x + 0.6, WCY + GL.arcP.y + 0.6, 1.9], 1], in: ['From inside', 'Inside', [0, 1.95, 0], [-1.3, 2.3, -4.4]] },
  fit: { all: ['Both windows', 'All', [0, 1.65, 0], [2.6, 2.4, 6.4]], scr: ['Screws', 'Screws', [1.75, 1.9, 0.1], [2.9, 2.15, 1.35]], back: ['From inside', 'Inside', [0, 1.65, 0], [-2.2, 2.3, -6.0]] },
  cab: { all: ['Whole window', 'All', [0, 1.7, 0], [1.2, 2.1, 4.4]], lay: ['Panes', 'Panes', [0, 1.7, 0.05], [3.3, 2.3, 2.9]], hole: ['Breather hole', 'Hole', [0, 1.4, 0.05], [0.65, 1.6, 1.75]] },
  rain: { seat: ["Captain's seat", 'Seat', [EYE.x + 3, EYE.y - 0.16, EYE.z + 0.3], [EYE.x, EYE.y, EYE.z]], both: ['Both windows', 'Both', [EYE.x + 3, EYE.y - 0.12, 0], [EYE.x - 0.75, EYE.y + 0.04, 0]], nose: ['From outside', 'Outside', [19.0, 4.55, -0.1], [21.6, 5.7, -1.7]] },
};
const vShown = k => !VIEWS[S.place][k][4];
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.place) return; seg._k = S.place;
  seg.innerHTML = Object.entries(VIEWS[S.place]).filter(e => vShown(e[0])).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const WIDE = { ac: 1.55, door: 1.15, cargo: 1.5, glass: 1.15, fit: 1.35, cab: 1.1, rain: 1 }, FIXP = ['seat', 'fd', 'fd2', 'both'];
function camPose(id) { const L = VIEWS[S.place], v = L[id] || Object.values(L)[0], t = V(...v[2]), p = V(...v[3]), asp = Math.max(0.5, camera.aspect), f = FIXP.includes(id) ? 1 : Math.max(1, (['stop', 'win', 'hold', 'scr', 'hole', 'corner', 'slide', 'd1'].includes(id) ? 1.05 : WIDE[S.place]) / asp); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
let tw = null;
const inCk = () => FIXP.includes(S.view);
function setLens() { const lab = inHall(), w = inCk(); camera.fov = w ? (S.view === 'fd' || S.view === 'fd2' ? 62 : camera.aspect < 1 ? 62 : 52) : 34; camera.near = w ? 0.03 : lab ? 0.04 : 0.2; camera.far = lab ? 90 : 14000; camera.updateProjectionMatrix(); }
function go(id, instant) {
  buildViews(); const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; const was = inCk(); S.view = id; setLens(); const c = camPose(id), lab = inHall();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id, sg = $('#camSeg'); b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; });
  controls.minDistance = lab ? 0.5 : 1; controls.maxDistance = lab ? 13 : 130; controls.maxPolarAngle = inCk() ? Math.PI : 1.56; if (inCk()) { const d = c.t.distanceTo(c.p); controls.minDistance = d; controls.maxDistance = d; }
  if (instant || was !== inCk() || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}
// Im Cockpit dreht der Kopf: die Kamera bleibt am Augenpunkt, nur das Ziel wandert
function headFix() { if (!inCk() || tw) return; const v = VIEWS[S.place][S.view], p = V(...v[3]), d = camera.position.clone().sub(p); if (d.lengthSq() > 1e-10) { camera.position.copy(p); controls.target.sub(d); } }

/* ---------- Schilder ---------- */
const pl = (p, f) => () => S.place === p && (!f || f()), bw = (x, y, o) => () => barrel(x, y, o || 0).add(LEAF.position);
const acv = (k, f) => pl('ac', () => (S.look === 'all' || S.look === k) && (!f || f()));
label('Passenger door', '1 left', '#1d6fe0', () => paxP(1, -1), acv('pax', () => ['left', 'd1'].includes(S.view)), 1); label('Passenger door', '4 left', '#1d6fe0', () => paxP(4, -1), acv('pax', () => S.view === 'left'), 2);
label('Passenger door', '1 right', '#1d6fe0', () => paxP(1, 1), acv('pax', () => S.view === 'right'), 3); label('Emergency exit', '2 left', '#16a34a', () => paxP(2, -1), acv('exit', () => ['left', 'exits'].includes(S.view)), 1); label('Emergency exit', '3 left', '#16a34a', () => paxP(3, -1), acv('exit', () => ['left', 'exits'].includes(S.view)), 1);
label('Cargo door', 'forward', '#e8590c', () => cdP(0), acv('cargo', () => ['right', 'cargo'].includes(S.view)), 1); label('Cargo door', 'aft', '#e8590c', () => cdP(1), acv('cargo', () => S.view === 'right'), 2); label('Bulk cargo door', 'opens inwards', '#7c3aed', () => cdP(2), acv('cargo', () => S.view === 'right'), 1);
label('Flight deck door', '', '#5fd3ff', () => V(17.0, 5.15, 0), pl('ac', () => ['fd', 'fd2'].includes(S.view)), 1);
{ const m = i => WS_SIDE(i); label('Sliding window', 'opens inwards, then back', '#1d9bf0', () => m(1), pl('ac', () => ['slide', 'nose'].includes(S.view)), 1); label('Windshield', '', '#8f9db0', () => WS[1].pts.reduce((a, p) => a.addScaledVector(p, 1 / WS[1].pts.length), V(0, 0, 0)), pl('ac', () => ['slide', 'nose'].includes(S.view)), 2); }
function WS_SIDE(i) { const c = SK.cwPlane(SK.CWIN[i], 1).c0; return PT(c); }
const dl = f => pl('door', () => DR.fly < 0.01 && (!f || f()));
label('Stop on the frame', '', '#e8590c', () => barrel(DW + 0.06, SY[S.view === 'stop' ? 2 : 4] + (S.view === 'stop' ? 0.09 : 0), -0.03), dl(() => S.cut && ['cutv', 'stop', 'out'].includes(S.view)), 1);
label('Fitting on the door', '', '#1d6fe0', () => { const s = S.view === 'inside' ? 1 : S.view === 'stop' ? 1 : -1; return barrel(s * (DW + (S.view === 'stop' ? 0.09 : 0.03)), SY[2] - (S.view === 'stop' ? 0.04 : 0), -0.09).add(LEAF.position); }, dl(() => S.cut && ['cutv', 'stop', 'inside', 'out'].includes(S.view)), 1);
label('Cabin pressure', '', '#f2a516', () => barrel(0.2, D0 + 1.2, -0.9), dl(() => DR.p > 0.4 && DR.u < 0.1 && ['cutv', 'inside'].includes(S.view)), 2); label('Handle', '', '#d8262e', () => barrel(0.12, D0 + 0.98, -0.2).add(LEAF.position), dl(() => S.cut || S.view === 'inside'), 2);
label('Hook', 'holds the door down', '#16a34a', () => barrel(-DW - 0.03, D0 + 0.1, -0.12).add(LEAF.position), dl(() => S.bolts && S.view === 'inside'), 3); label('Residual pressure light', '', '#ff5a5a', () => DR.lamp.getWorldPosition(V(0, 0, 0)).add(V(0.13, 0.06, 0)), dl(() => S.view === 'win'), 1);
const cl2 = (v, f) => pl('cargo', () => v.includes(S.view) && (!f || f())), cw = (x, y, z) => () => V(x + 2.55, y + 0.35, z + 0.35);
label('Cargo door', '', '#e8590c', () => cp(CXS + 0.4, -0.52, 0.05), cl2(['all'], () => CG.st && CG.st.door > 0.9 && !CG.st.blow), 1); label('Hook', 'the latch', '#16a34a', () => { const p = CG.hooks[2].getWorldPosition(V(0, 0, 0)); return p; }, cl2(['hold'], () => CG.st && !CG.st.blow), 1); label('Spool', '', '#9da6b0', () => cp(CXS + 0.35, CA0, 0), cl2(['hold']), 1);
label('Latch', 'hook on the door', '#16a34a', cw(-0.36, 1.62, 0.12), cl2(['big']), 1); label('Spool', '', '#9da6b0', cw(-0.42, 0.42, 0.15), cl2(['big']), 2); label('Lock pin', '', '#c8282c', cw(1.02, 1.5, 0.1), cl2(['big']), 1); label('Vent door', '', '#19b3c4', cw(0.72, 0.5, 0.1), cl2(['big']), 1); label('Vent door', '', '#19b3c4', () => CG.vent.getWorldPosition(V(0, 0, 0)), cl2(['all'], () => CG.st && !CG.st.blow), 1);
label('Control cables', 'under the floor', '#e0364b', () => V(CXS + 0.5, FLR - 0.24, -0.6), cl2(['all', 'under']), 1); label('Floor vents', '', '#16a34a', () => V(CXS + 1.05, FLR + 0.05, 1.1), cl2(['all', 'under'], () => S.vents), 1);
const lz = (id, x, y) => () => { const l = GL.by(id); return V(x, WCY + 0.25 + y, l.g.position.z); }, gll = f => pl('glass', () => !GL.pop && (!f || f())), ex = () => glK > 0.6;
label('Outer glass', 'thin and hard', '#2f9f96', lz('outer', 0.0, WB.y1 * 0.92), gll(() => ex() || S.crack === 'outer'), 1); label('Heating film', '', '#e8801c', lz('film', 0.05, WB.y0 * 0.75), gll(() => ex() || S.gl === 'heat'), 1); label('Soft layer', 'plastic', '#7c6bc8', lz('soft1', -0.05, WB.y1 * 0.5), gll(ex), 3); label('Main glass', '', '#2f7f78', lz('main', 0, WB.y1 * 0.9), gll(() => ex() || S.crack === 'main'), 1); label('Inner glass', '', '#2f7f78', lz('inner', 0, WB.y1 * 0.9), gll(() => ex() || S.crack === 'inner'), 1);
label('Temperature sensor', '', '#4b5868', lz('film', 0.0, 0.1), gll(() => S.gl === 'heat'), 1); label('Test body', '1.8 kg gelatine', '#d99a2c', () => GL.proj.position.clone().add(V(0, 0.45, 0)), gll(() => S.gl === 'bird' && S.f < TL.proj), 1); label('Air cannon', '', '#c8282c', () => V(0.1, WCY + 0.55, 6), gll(() => S.gl === 'bird'), 2);
label('Water in the seal', '', '#4aa3ff', () => GL.wet.getWorldPosition(V(0, 0, 0)).add(V(0.12, -0.02, 0)), gll(() => S.gl === 'arc'), 1); label('Electric arc', '', '#8f8cff', () => GL.arc.getWorldPosition(V(0, 0, 0)).add(V(0, 0.16, 0)), gll(() => S.gl === 'arc' && GL.arc.visible), 1);
label('Fitted from inside', 'pressure seats it', '#16a34a', () => V(-1.25, 2.68, 0), pl('fit', () => S.view !== 'scr'), 1); label('Fitted from outside', 'screws carry the load', '#e8590c', () => V(1.25, 2.68, 0), pl('fit', () => S.view !== 'scr'), 1);
const cz = (i, x, y) => () => V(x, 1.75 + y, CW0.L[i].g.position.z); label('Outer pane', 'carries the load', '#2f9f96', cz(0, 0, 0.48), pl('cab', () => CW0.k > 0.5), 1); label('Middle pane', 'reserve', '#2f7f78', cz(1, 0, 0.48), pl('cab', () => CW0.k > 0.5), 1); label('Scratch pane', 'cover', '#8c9cab', cz(2, 0, 0.6), pl('cab', () => CW0.k > 0.5), 2); label('Breather hole', '', '#c8282c', cz(1, 0, -0.42), pl('cab'), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const WN = ['off', 'slow', 'fast'];
function hudHtml() {
  if (S.place === 'ac') return ['', ''];
  if (S.place === 'door') { const p = doorPsi(); return ['Cabin door', row('Pressure', psiT(p), p > 0.05 && p < 1) + row('Force on door', p < 0.01 ? '0 kN' : kN(R.force(p, R.AREA.door))) + row('That is', p < 0.01 ? '0 kg' : tTxt(R.force(p, R.AREA.door))) + (S.bolts ? row('Can it move?', R.canOpen(p) ? 'yes' : 'no') : row('Crept up', Math.round(DR.rise * 1000) + ' mm', true))]; }
  if (S.place === 'cargo') { const c = CG.st || R.cargo(S.seq, S.t); return ['Cargo door', row('Hooks', c.hook > 0.98 ? 'home' : c.hook > 0.8 ? 'not home' : 'open', c.hook > 0.8 && c.hook < 0.98) + row('Locks', c.locked ? 'engaged' : 'no', !c.locked) + row('Vent door', c.vent > 0.97 ? 'closed' : 'open') + row('Pressure', psiT(c.psi)) + row('Altitude', fmt(Math.round(c.ft / 100) * 100) + ' ft')]; }
  if (S.place === 'glass') { if (S.gl === 'bird') return ['Bird strike test', row('Speed', S.kts + ' kt') + row('Energy', f1(R.energy(S.kts) / 1000) + ' kJ') + row('Window', degC(GL.bT === undefined ? GL.st.T : GL.bT)) + row('Can absorb', f1(GL.res ? GL.res.cap / 1000 : 0) + ' kJ', GL.res && !GL.res.ok)]; if (S.gl === 'arc') return ['Sichuan 8633', row('Pressure', S.f > TL.pop ? '0 psi' : '8 psi') + row('Window heating', S.f > 2.5 ? 'arcing' : 'on', S.f > 2.5)]; if (S.gl === 'crack') return ['Cracked window', row('Outer glass', S.crack === 'outer' ? 'cracked' : 'intact', S.crack === 'outer') + row('Main glass', S.crack === 'main' ? 'cracked' : 'intact', S.crack === 'main') + row('Inner glass', S.crack === 'inner' ? 'cracked' : 'intact', S.crack === 'inner')]; return ['Window heating', row('Outside air', degC(amb())) + row('Film', degC(GL.st.T), GL.st.T > 58 || GL.st.T < 0) + row('Heating', GL.st.trip ? 'cut off' : GL.st.on ? S.heat === 'gnd' ? 'low' : 'normal' : 'off', GL.st.trip)]; }
  if (S.place === 'fit') return ['Windshield fitting', row('Pressure', psiT(FT0.psi || 0)) + row('Screws', S.fit === 'thin' ? '0.66 mm too thin' : 'correct', S.fit === 'thin')];
  if (S.place === 'cab') return ['Cabin window', row('Pressure', psiT(S.psi)) + row('Load', kN(R.force(S.psi, R.AREA.win))) + row('Carried by', S.pane ? 'middle pane' : 'outer pane', !!S.pane)];
  const c = clearNow(); return ['Approach in rain', row('Airspeed', S.ias + ' kt', S.ias > 230 && S.wL) + row('Height', S.ias < 40 ? 'ground' : fmt(Math.round(RA.h * 3.281 / 10) * 10) + ' ft') + row('Wipers L / R', WN[S.wL] + ' / ' + WN[S.wR]) + row('Clear view', c + ' %', c < 50)];
}
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.place === 'door') c = DR.fly > 0 ? ['red', 'Door lost', 'The fittings slipped past the stops'] : DR.jam > 0 ? ['green', 'It does not move', 'Jammed: ' + tTxt(R.slide(S.psi)) + ' needed to lift it'] : DR.msg === 'violent' && DR.u > 0.1 ? ['red', 'Door flies open', 'Residual pressure throws it out'] : !S.bolts ? ['amber', 'Door creeps up', 'A little with every flight'] : S.psi > 0.02 && S.psi < 0.8 && DR.u < 0.1 ? ['red', 'Residual pressure', 'Do not open'] : null;
  if (S.place === 'cargo') { const q = CG.st || {}, t = S.t; c = q.blow > 0 ? S.vents ? ['amber', 'Door lost, floor holds', 'Vents equalise the pressure'] : ['red', 'Door lost, floor collapses', 'Control cables cut'] : t < 3 ? ['blue', 'Door closes', 'Hydraulics move it'] : t < 5.2 ? ['blue', 'Hooks turn', 'Around the spools'] : t < 7.5 ? S.seq === 'ok' ? t < 6.7 ? ['blue', 'Locks move', 'Pin into the notch'] : ['green', 'Locked', 'Pin in, vent door closed'] : S.seq === 'short' ? ['amber', 'Lock pin blocked', 'Vent door stays open'] : ['red', 'Lock pin blocked', 'But the vent door closes'] : S.seq === 'ok' ? ['green', 'Climb', 'Hooks carry the load'] : S.seq === 'short' ? ['green', 'No pressure', 'Air escapes at the vent door'] : ['red', 'Climb with an unlocked door', 'No warning in the cockpit']; }
  if (S.place === 'glass') { if (S.gl === 'bird' && GL.hit) c = GL.res.ok ? ['green', 'Not penetrated', 'Outer glass broken, soft layer holds'] : ['red', 'Penetrated', 'Cold plastic is brittle']; if (S.gl === 'arc') c = GL.pop ? ['red', 'Window lost', 'Cabin pressure pushes it out'] : S.f > TL.crack ? ['red', 'Glass cracks', 'Layer after layer'] : S.f > 2.5 ? ['amber', 'Arcing', 'Glass gets hot at one spot'] : ['blue', 'Moisture in the seal', 'It reaches the connection']; if (S.gl === 'heat' && GL.st.trip) c = ['amber', 'Protection cut the power', 'Window too hot']; else if (S.gl === 'heat' && S.heat === 'off') c = GL.st.T < -3 ? ['red', 'Ice outside, brittle inside', 'Heating off'] : null; }
  if (S.place === 'fit' && S.f > 3.2) c = S.fit === 'thin' ? ['red', 'Right window lost', 'Screws pulled out'] : ['green', 'Both hold', 'With correct screws']; if (S.place === 'cab' && S.pane) c = ['amber', 'Outer pane broken', 'Middle pane carries the load'];
  if (S.place === 'ac' && ['fd', 'fd2'].includes(S.view)) c = S.fd ? ['amber', 'Decompression', 'Door released, opens to the cockpit'] : ['green', 'Locked', 'Normal flight'];
  if (S.place === 'rain') c = S.dry === 1 ? ['red', 'Wiping dry glass', 'Scratches'] : S.dry === 2 ? ['red', 'Repellent on dry glass', S.wL ? 'Wipers make it worse' : 'White smear'] : S.ias > 230 && (S.wL || S.wR) ? ['red', 'Too fast for the wipers', 'Limit 230 kt'] : S.fog ? ['amber', 'Mist and ice', 'Window heating off'] : S.wL !== S.wR ? ['amber', S.wL ? 'Right wiper off' : 'Left wiper off', 'The other pilot can see'] : S.ias < 40 && (S.coat || S.rep) && S.rain ? ['amber', 'No airflow', 'Beads stay on the glass'] : null;
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Zeitleiste (nur Frachttür) ---------- */
const tSl = $('#tSl'), tl = () => S.place === 'cargo', PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!tl()) return; if (!S.play && S.t >= R.CT.end - 0.01) S.t = 0; S.play = !S.play; changed(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; changed(); syncUi(); });
tSl.max = R.CT.end; tSl.step = 0.01; tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; changed(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
const reset = o => { Object.assign(S, DEF(), { fd: 0 }, o); startStand(); };
const PLACES = { ac: ['ac', 'left', {}], fd: ['ac', 'fd', { look: 'none' }], door: ['door', 'cutv', { psi: 8 }], cargo: ['cargo', 'all', {}], glass: ['glass', 'all', { gl: 'heat' }], bird: ['glass', 'gun', { gl: 'bird' }], arc: ['glass', 'corner', { gl: 'arc', f: 0 }], fit: ['fit', 'all', { fit: 'ok', f: 0 }], cab: ['cab', 'lay', { apart: true, psi: 8, fog: 1 }], rain: ['rain', 'seat', { rain: 3 }] };
const curP = () => S.place === 'ac' && ['fd', 'fd2'].includes(S.view) ? 'fd' : S.place === 'glass' && (S.gl === 'bird' || S.gl === 'arc') ? S.gl : S.place;
function openPlace(k) { const [p, v, o] = PLACES[k]; reset(o); if (k === 'bird') GL.bT = 38; setPlace(p, v); syncUi(); }
$$('.ar-side [data-place]').forEach(b => b.addEventListener('click', () => openPlace(b.dataset.place)));
$$('.ar-panel:not([data-panel=lessons]) [data-act]').forEach(b => b.addEventListener('click', () => { const c = b.dataset.act; if (c === 'fire') { S.f = 0; if (GL.bT === undefined) GL.bT = GL.st.T; changed(); syncUi(); return; } if (c.startsWith('warm:')) { const w = c === 'warm:1'; S.heat = w ? 'fly' : 'off'; GL.st = { T: w ? 38 : -30, on: w, trip: false }; GL.bT = GL.st.T; S.f = -1; changed(); syncUi(); return; } if (c === 'coat:1' && S.coat) { act('coat:0'); return; } if (c === 'blow:1' && S.blow) { act('blow:0'); return; } if (c === 'rep:0') { S.blow = 0; S.coat = 0; } act(c); }));
$$('[data-wip]').forEach(b => b.addEventListener('click', () => { const k = 'w' + b.dataset.wip; S[k] = (S[k] + 1) % 3; if (!S.rain && !S.dry && S[k]) { S.dry = 1; RA.spread.L = RA.spread.R = 0; } if (S.dry === 1 && !S.wL && !S.wR) S.dry = 0; changed(); syncUi(); }));
const slid = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slid('#psiSl', v => { if (v > 0.05 && DR.u > 0.05) { DR.u = 0; } S.want = 0; S.psi = v; DR.msg = ''; }); slid('#ktsSl', v => { S.kts = v; S.f = -1; }); slid('#iasSl', v => { S.ias = v; });
$('#fogBtn').addEventListener('change', e => act('fog:' + (e.target.checked ? 0 : 1)));
const OFFACT = c => c === 'warm:1' ? GL.bT > 0 : c === 'warm:0' ? GL.bT < 0 : c === 'fire' ? false : c === 'rep:0' ? !S.rep && !S.coat && !S.blow : lesActive(c);
function syncUi() {
  buildViews(); if (!VIEWS[S.place][S.view]) go(Object.keys(VIEWS[S.place])[0]); const sv = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  $$('.ar-panel:not([data-panel=lessons]) [data-act]').forEach(b => b.setAttribute('aria-pressed', OFFACT(b.dataset.act))); $$('[data-wip]').forEach(b => { const v = S['w' + b.dataset.wip]; b.setAttribute('aria-pressed', v > 0); b.querySelector('small').textContent = (b.dataset.wip === 'L' ? 'Captain: ' : 'First officer: ') + WN[v]; });
  const cur = curP(); $$('.ar-side [data-place]').forEach(b => b.setAttribute('aria-pressed', b.dataset.place === cur)); $$('[data-box]').forEach(b => { b.hidden = !b.dataset.box.split(' ').includes(cur); });
  sv('#psiSl', S.psi); setOut('#psiOut', psiT(S.psi)); sv('#ktsSl', S.kts); setOut('#ktsOut', S.kts + ' kt, ' + f1(R.energy(S.kts) / 1000) + ' kJ'); sv('#iasSl', S.ias); setOut('#iasOut', S.ias + ' kt'); $('#fogBtn').checked = !S.fog;
  const t = tl(); $('#timebar').hidden = !t; document.body.classList.toggle('no-time', !t); tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Force on a cabin door at 8 psi', '8.4 tonnes'], ['Unlocked door: cabin stays below', '½ psi'], ['Windshield bird strike', '4 lb at V<sub>C</sub>'], ['Window temperature', '35–42 °C'], ['Cracked inner glass, A320 family', 'FL 230 / 5 psi'], ['Wipers, A320 family', 'max 230 kt'], ['Open cockpit window, A320 family', 'max 200 kt'], ['Load-carrying panes per window', '2']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; setLens(); if (Math.abs(a0 - camera.aspect) > 0.05) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
let tmpT = 0;
function placeAll(dt) {
  simT += dt; ghost(); const lab = inHall(), d = isDark(), rain = S.place === 'rain';
  if (lab) { keyL.position.set(6, 9, 9); hemiL.intensity = TH.hemi * 0.42; keyL.intensity = TH.key * 0.85; rimL.intensity = 0.3; } else { keyL.position.copy(SUN.clone().multiplyScalar(60)); if (!rain) keyL.position.z *= S.view === 'left' || S.view === 'exits' || S.view === 'd1' || S.view === 'slide' || S.view === 'nose' ? -1 : 1; const k = rain ? 0.55 : 1; hemiL.intensity = TH.hemi * (rain ? 0.9 : 0.8) * (d ? 0.45 : 1); keyL.intensity = TH.key * k * (d ? 0.35 : 1.15) * (rain ? 0.4 : 1); rimL.intensity = rain ? 0.1 : 0.3; }
  if (placeAll.p !== S.place) { placeAll.p = S.place; const c = keyL.shadow.camera, r = lab ? 5 : 26; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 140 }); c.updateProjectionMatrix(); keyL.shadow.normalBias = lab ? 0.02 : 0.06; shadows(); }
  renderer.toneMappingExposure = lab ? (d ? 0.62 : 0.72) : rain ? 0.7 : 0.88; skyU.uDark.value = d ? 0.8 : 0; rfU.uDark.value = d ? 1 : 0; RA.scU.uDark.value = d ? 0.85 : 0; for (const m of DMK) m.visible = S.place === 'ac' && !S.open && S.view !== 'seat' && (S.look === 'all' || S.look === m.userData.k || S.look === 'cargo' && m.userData.k === 'bulk');
  if (S.place === 'ac') { placeDoors(dt); const t = S.fd ? 1 : 0; fdU = dt > 0 ? lerp(fdU, t, 1 - Math.exp(-dt * 5)) : t; FDD.rotation.y = 1.45 * fdU; for (const k of ['L', 'R']) PANE[k].arm.rotation.z = -R.wAng(0) * PANE[k].wg.userData.fl; if (dt > 0) shadows(); }
  if (S.place === 'door') { placeDoor(dt); shadows(); } if (S.place === 'cargo') { placeCargo(); shadows(); } if (S.place === 'glass') { placeGlass(dt); shadows(); tmpT += dt; if (tmpT > 0.12) { tmpT = 0; TMPH.push(GL.st.T); if (TMPH.length > 240) TMPH.shift(); } } if (S.place === 'fit') { placeFit(dt); shadows(); } if (S.place === 'cab') placeCab(dt); if (rain) placeRain(dt); if ((rain || S.place === 'ac') && inCk()) drawCockpit();
}
function drawPanels(now) { if (now - lastPanel < 110) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; for (const id of ['#ecamCv', '#ecamLes']) if (vis(id)) drawEcam(id); for (const id of ['#tmpCv', '#tmpLes']) if (vis(id)) drawTemp(id); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  if (tl() && S.play) { S.t = Math.min(R.CT.end, S.t + dt); if (S.t >= R.CT.end) { S.play = false; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else { controls.update(); headFix(); }
  camera.updateMatrixWorld(true); placeAll(dt);
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); if (tl()) { setOut('#tOut', f1(S.t) + ' s'); if (document.activeElement !== tSl || S.play) tSl.value = S.t; } updCall(); }
  if (S.place === 'rain') renderWorld(); renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.DOORS3D.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { doors: ['ac', ['ac', 'door', 'cargo']], windows: ['glass', ['glass', 'fit', 'cab']], rain: ['rain', ['rain']] };
Rahmen.init({ onTab: n => { if (TABP[n] && !TABP[n][1].includes(S.place)) openPlace(TABP[n][0]); changed(); syncUi(); }, onLayout: resize });
setPlace('ac', 'left'); resize(); syncUi(); go('left', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
