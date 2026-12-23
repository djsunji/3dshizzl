// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übungen, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
function setMode(m, t, view, play) {
  S.mode = m; S.t = clamp(t || 0, T0(), Math.max(T0(), TMAX())); S.play = !!play && TMAX() > 0;
  S.view = ''; applyMode(); runAll(S.t, null); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  blast: [['all', 'Whole aircraft', 'All'], ['obj', 'Behind the engine', 'Behind'], ['reach', 'From above', 'Above'], ['intake', 'The intake', 'Intake']],
  stand: [['all', 'Whole stand', 'Stand'], ['engine', 'At the engine', 'Engine'], ['top', 'From above', 'Above'], ['tail', 'Between the wing tips', 'Tips']],
  arr: [['all', 'Whole stand', 'Stand'], ['engine', 'At the engine', 'Engine'], ['nose', 'At the nose gear', 'Nose'], ['top', 'From above', 'Above']],
  push: [['all', 'Whole aircraft', 'All'], ['nose', 'At the nose gear', 'Nose'], ['tail', 'At the tail', 'Tail'], ['cap', 'From the flight deck', 'Cockpit'], ['top', 'From above', 'Top'], ['tug', 'At the tug', 'Tug']],
  leave: [['all', 'Both aircraft', 'Both'], ['stairs', 'At the stairs', 'Stairs'], ['top', 'From above', 'Above']],
};
const views = () => VIEWS[S.mode].filter(v => (v[0] !== 'tail' || S.mode !== 'stand' || S.st === 'clr') && (v[0] !== 'tug' || S.pv === 'clear') && (v[0] !== 'engine' || S.mode !== 'stand' || S.st !== 'clr'));
function buildViews() { const seg = $('#camSeg'), L = views(), k = L.map(v => v[0]).join() + S.mode + (S.st === 'prop'); if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${S.mode === 'stand' && S.st === 'prop' && v === 'engine' ? 'At the propeller' : w}</span><span class="s">${S.mode === 'stand' && S.st === 'prop' && v === 'engine' ? 'Propeller' : s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
// Bezugspunkt, dem die Kamera folgt
function anchor() { const m = S.mode, v = S.view; if (m === 'push') { if (v === 'nose') return L2W(ACF, NX, 0, 0); if (v === 'tail') return S.pv === 'two' ? V(0, 0, 0) : L2W(ACF, -9, 0, 0); if (v === 'tug') return (TUG.visible ? TUG : TBL).position.clone(); if (v === 'all') return L2W(ACF, 5.5, 0, 0); return V(0, 0, 0); } if (m === 'blast' && v === 'obj') return V(0, 0, -PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), S.t)[0]); return V(0, 0, 0); }
const yawV = (a, x, y, z) => V(x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a));
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.12 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) }), m = S.mode;
  // Ein Rechteck von oben: b = Breite in Bildrichtung quer, h = Höhe; Blick schräg
  const over = (c, w, h, up) => { const d = Math.max(h / 2, w / 2 / asp) / Math.tan(18 * DEG) * 1.12; return { t: c, p: c.clone().add(up.clone().multiplyScalar(0.34 * d)).add(V(0, 0.94 * d, 0)) }; };
  if (m === 'blast') { const o = own(), c = PB.AC[S.ac], p = objP(), x = o.position.x, R = PB.reach(S.ac, S.th, PB.LIM), z0 = BZ + c.nose, zN = BZ + c.noz, L = clamp(Math.max(S.d + 14, Math.min(R, 75)), 45, 270), big = S.ac === 'b777' ? 1.35 : 1;
    if (id === 'reach') { const len = Math.max(R, S.d) + (z0 - zN) + 14, mid = (z0 + zN - Math.max(R, S.d)) / 2; if (asp > 1) return over(V(x, 0, mid), len * 1.05, c.span * 1.25, V(-1, 0, 0)); return over(V(x, 0, mid), c.span * 1.3, len * 1.04, V(0, 0, -1)); }
    if (id === 'obj') { p.z -= PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), S.t)[0]; return far(V(p.x, 1.6, p.z + 5), V(p.x + 13, 4.6, p.z - 13), Math.min(f, 1.7)); }
    if (id === 'intake') { const q = L2W(o, c.lip, c.ey, -c.ez), r = S.ac === 'b777' ? 1 : 0.62, u = S.show === 'zone' ? Math.max(1, (c.th[S.th].R || 4) / 8) : 1; return far(V(q.x + 2, q.y * 0.6, q.z + 2), V(q.x + 25 * r * u, 13 * r * u, q.z + 27 * r * u), Math.min(f, 1.6)); }
    return far(V(x + 3, 2, (z0 * 0.55 + (zN - L) * 0.45)), V(x + 46 * big * (L / 75 + 0.25), 21 * big * (L / 75 + 0.2), zN - L - 24 * big), Math.min(f, 1.7)); }
  if (m === 'stand') { if (id === 'top') return S.st === 'clr' ? asp > 1 ? over(V(0, 0, -20), 100, 58, V(-1, 0, 0)) : over(V(0, 0, -20), 84, 60, V(-1, 0, 0)) : S.st === 'idle' ? asp > 1 ? over(V(-4, 0, 0), 66, 46, V(0, 0, 1)) : over(V(-6, 0, 0), 44, 66, V(-1, 0, 0)) : over(V(2, 0, 0), 34, 38, V(-1, 0, 0)); if (id === 'tail') return far(V(-3, 3.6, -22), V(-33, 8, -23.5), Math.min(f, 1.5));
    if (id === 'engine') return S.st === 'prop' ? far(V(6.4, 1.8, -4.2), V(18.5, 4.8, -17), Math.min(f, 1.7)) : far(V(6.4, 1.2, -6.6), V(19.5, 7.2, -20.5), Math.min(f, 1.7) * (S.th === 'to' ? 1.7 : S.th === 'brk' ? 1.1 : 1)); return S.st === 'prop' ? far(V(2, 2, 0), V(27, 14, -30), Math.min(f, 1.6)) : S.st === 'clr' ? far(V(4, 1, 1), V(50, 30, 27), Math.min(f, 1.6)) : far(V(1, 2, 0), V(38, 22, -40), Math.min(f, 1.6)); }
  if (m === 'arr') { const s = S.av === 'apu' ? -1 : 1; if (id === 'engine') return far(V(7.4, 1.5, s * 7), V(17.5, 5, s * 21), Math.min(f, 1.7)); if (id === 'nose') return far(V(15.5, 1.4, 1), V(29.5, 5.2, 13.5), Math.min(f, 1.7)); if (id === 'top') return asp > 1 ? over(V(4, 0, 0), 64, 50, V(0, 0, 1)) : over(V(4, 0, 0), 50, 64, V(-1, 0, 0)); return s < 0 ? far(V(3, 1, 0), V(25, 21, -45), Math.min(f, 1.6)) : far(V(5, 1, 3), V(51, 25, 25), Math.min(f, 1.6)); }
  if (m === 'leave') { if (id === 'stairs') return far(V(-14.5, 2, -5.5), V(-27, 5.2, -20.5), Math.min(f, 1.7)); if (id === 'top') return asp > 1 ? over(V(-54, 0, 0), 178, 84, V(0, 0, 1)) : over(V(-54, 0, 0), 84, 178, V(-1, 0, 0)); return far(V(-60, 0, 2), V(-46, 60, -96), Math.max(1.2, Math.min(f, 2)) * 1.2); }
  // Pushback
  const a = ACF.rotation.y, v = S.pv, at = (x, y, z) => L2W(ACF, x, y, z); if (id === 'nose') return { t: at(NX + 1.2, 1.1, -0.4), p: at(NX + 1.2, 1.1, -0.4).add(yawV(a, 7.6, v === 'angle' ? 7 : 3.4, v === 'pin' ? -11 : -10.4).multiplyScalar(Math.min(f, 1.6))) };
  if (id === 'tail') { if (v === 'two') return far(V(-55, 2.5, -25), V(-103, 20, -37), Math.min(f, 1.5)); const t = at(-9, 2.5, 0); return { t, p: t.clone().add(yawV(a, -34, 13, 27).multiplyScalar(Math.min(f, 1.5))) }; }
  if (id === 'tug') { const g = (TUG.visible ? TUG : TBL).position, t = V(g.x, 1.4, g.z); return { t, p: t.clone().add(yawV(a, 15, 7, 17).multiplyScalar(Math.min(f, 1.6))) }; }
  if (id === 'cap') { const p = at(17.95, 5.02, -0.5); return { t: p.clone().add(yawV(a, 5.4, -1.3, -5.8)), p, fov: phone() ? 66 : 60 }; }
  if (id === 'top') return v === 'two' ? asp > 1 ? over(V(-46, 0, -24), 122, 104, V(-0.5, 0, 0)) : over(V(-38, 0, -24), 88, 112, V(-0.8, 0, 0)) : v === 'clear' ? over(at(4, 0, 0), 60, 52, V(-1, 0, 0)) : v === 'ok' && S.t < K.dis ? asp > 1 ? over(V(-34, 0, -10), 132, 78, V(0, 0, 1)) : over(V(-34, 0, -10), 72, 122, V(-1, 0, 0)) : over(at(4, 0, 0), 56, 56, V(-1, 0, 0));
  return { t: at(5.5, 1.5, 0), p: at(5.5, 1.5, 0).add(yawV(a * 0.5, 17, 21, -50).multiplyScalar(Math.min(f, 1.55))) };
}
let tw = null, lastMode = '', anch = V(0, 0, 0), lastView = '';
function go(id, instant) {
  const deck = S.mode === 'push' && id === 'cap'; E.ROOT.visible = !deck; DECK.visible = deck; const cut0 = S.view === 'cap' || id === 'cap'; S.view = id; shadowT = 0; runAll(S.t, 0);
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.maxDistance = 1600; controls.minDistance = 1; controls.maxPolarAngle = Math.PI * (id === 'cap' ? 0.9 : 0.492); anch = anchor();
  if (instant || cut0 || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; buildViews(); if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const isM = (...m) => () => m.includes(S.mode), pv = (...v) => S.mode === 'push' && v.includes(S.pv), hsP = V(0, 0, 0), headOf = id => () => { HM.IM.head.getMatrixAt(PIX[id], _m); return hsP.setFromMatrixPosition(_m).clone().add(V(0, 1.15, 0)); };
const OBJL = label('', '', C.dark, () => { const q = PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), S.t); return objP().add(V(0, { person: 2.1, cone: 1.1, cart: 2.6, cartb: 2.6, uld: 2.2, c172: 3.2 }[S.obj], -q[0])); }, () => S.mode === 'blast' && S.show === 'cont' && S.view !== 'intake', 1);
const LIML = label('30 kt', '', C.amber, () => { const c = PB.AC[S.ac]; return L2W(own(), c.noz - PB.reach(S.ac, S.th, PB.LIM), 0.1, one(S.ac) * c.ez); }, () => S.mode === 'blast' && S.show === 'cont', 2);
const ACL = label('', '', C.dark, () => S.mode === 'leave' ? L2W(craft('b777'), 10, 7.5, 0) : L2W(own(), 6, S.ac === 'b777' ? 8 : 6.4, 0), () => S.mode === 'leave' && S.view !== 'stairs' || S.mode === 'blast' && S.view !== 'intake', 4);
label('Running engine', '', C.red, () => L2W(own(), 5, 3.4, -PB.AC[S.ac].ez), () => S.mode === 'blast' && S.th === 'one', 3);
const INL = label('Intake zone', '', C.red, () => { if (S.mode === 'blast') { const c = PB.AC[S.ac], q = c.th[S.th]; return L2W(own(), c.lip + (q.R || 0) * 0.6, 0.2, -c.ez); } return L2W(ACF, 8.8, 0.2, S.mode === 'push' && (S.pv === 'clear' || PB.rpmPush(S.pv, S.t)[0] < 0.12) ? 5.75 : -5.75); }, () => S.mode === 'blast' && S.show === 'zone' && S.th !== 'one' || S.mode === 'stand' && S.st === 'idle' || S.mode === 'push' && Math.max(...PB.rpmPush(S.pv, S.t)) > 0.12, 2);
label('Exhaust zone', '', C.amber, () => L2W(ACF, -6, 0.2, -8), () => S.mode === 'stand' && S.st === 'idle', 3); label('Entry corridor', '', C.green, () => L2W(ACF, 0.6, 0.2, -13.5), () => S.mode === 'stand' && S.st === 'idle' && S.th !== 'to', 3); label('Propeller plane', '', C.red, () => V(5.6, 0.2, -5.4), () => S.mode === 'stand' && S.st === 'prop', 1);
label('Engine 1 running', '', C.red, () => L2W(ACF, 5, 3.3, -5.75), () => S.mode === 'arr' && S.av === 'apu' && S.t < B.cut, 1); label('Ground power', '', C.blue, () => GPU.position.clone().add(V(0, 2.2, 0)), () => GPU.visible && (S.mode === 'stand' || S.mode === 'arr' && S.t > (S.av === 'apu' ? B.gpu - 2 : A.bea + 8)), 3);
const CLRL = label('', '', C.dark, () => V(-3.6, 5.6, -22), () => S.mode === 'stand' && S.st === 'clr', 1); label('Red line', '', C.red, () => V(25.6, 0.1, S.mode === 'stand' ? 14 : -13), () => S.mode === 'stand' && S.st === 'clr' || S.mode === 'arr' && S.av !== 'apu' && S.t < A.bea, 3);
const BEAL = label('Beacon', '', C.red, () => L2W(ACF, 1, 6.6, 0), () => S.mode === 'arr', 2); label('Marshaller', '', C.amber, headOf('mar'), () => S.mode === 'arr' && S.t < A.stop + 2, 3); label('Loader', '', C.red, headOf('ld'), () => S.mode === 'arr' && S.av === 'early', 1); label('Chocks', '', C.amber, () => V(NX, 0.6, 0), () => S.mode === 'arr' && CHN.visible && S.view === 'nose', 2); label('Safety cone', '', C.amber, () => V(23.4, 0.9, 0), () => S.mode === 'arr' && CONES[0].visible, 3);
label('Headset operator', '', C.blue, headOf('hs'), () => S.mode === 'push' && S.view !== 'cap' && !(S.pv === 'pin' && S.t > 16), 2); label('Headset operator', '', C.blue, headOf('hs'), () => S.mode === 'push' && S.view === 'cap' && S.t > K.show, 2); label('Tug driver', '', C.amber, () => (TBL.visible ? TBL : TUG).position.clone().add(V(0, 2.9, 0)).add(yawV((TBL.visible ? TBL : TUG).rotation.y, 2.6, 0, 0)), () => S.mode === 'push' && (TUG.visible || TBL.visible), 3);
for (const w of ['w1', 'w2']) label('Wing walker', '', C.amber, headOf(w), () => S.mode === 'push' && S.pv !== 'pin' && S.pv !== 'brake' && S.view !== 'cap', 4);
label('Bypass pin', '', C.red, () => PINF.position.clone().add(V(0, 0.2, 0)), () => S.mode === 'push' && PINF.visible && !(S.pv === 'brake' && S.t > 9) && (S.view === 'nose' || S.t > K.safe - 5), 1); label('No pin', '', C.red, () => L2W(ACF, NX, 1.8, 0), () => pv('pin') && S.t < 15.5, 1); label('Tow bar', '', C.grey, () => TOWB.position.clone().add(yawV(TOWB.rotation.y, 2.6, 0.7, 0)), () => S.mode === 'push' && TOWB.visible && S.view === 'nose' && !(S.pv === 'brake' && S.t > 9), 4);
label('Shear pin', '', C.red, () => V(NX + 0.9, 0.9, 0), () => pv('brake') && S.t > 9, 1); for (const s of [0, 1]) label(s ? 'Engine 2' : 'Engine 1', '', C.amber, () => L2W(ACF, 5, 3.4, s ? 5.75 : -5.75), () => pv('ok') && S.view !== 'nose' && S.view !== 'cap' && PB.rpmPush('ok', S.t)[s] > 0.05 && S.t < K.stop + 8, 2);
const NWL = label('Nose wheel', '', C.green, () => L2W(ACF, NX, 0.1, 0).add(yawV(ACF.rotation.y + FAN.nd.rotation.y, 3.1, 0, 0)), () => S.mode === 'push' && FAN.visible, 1); label('Limit', '75°', C.red, () => L2W(ACF, NX, 0.1, 0).add(yawV(ACF.rotation.y + Math.sign(FAN.nd.rotation.y || 1) * 75 * DEG, 3.4, 0, 0)), () => pv('angle'), 2);
const GPL = label('Distance', '', C.red, () => GAPL.b.position.clone().add(V(0, 0.8, 0)), () => pv('two') && GAPL.visible, 1);
label('Stairs', '', C.dark, () => V(-15, 1.2, -9), () => S.mode === 'leave' && S.view === 'stairs', 3); const STL = label('Blast at the stairs', '', C.red, () => V(-15.4, 5.6, -5), isM('leave'), 1);
const VC2 = { go: C.green, lim: C.amber, no: C.red }, VC = { go: 'green', lim: 'amber', no: 'red' };
const vObj = () => PB.UR(S.ac, S.th, S.d, 0);
function dynLabels() {
  const m = S.mode; if (m === 'blast') { const o = PB.OBJ[S.obj]; setLabel(OBJL, { cart: 'Baggage cart', cartb: 'Baggage cart' }[S.obj] || o.n, kt(vObj()) + ' kt', VC2[PB.verdict(S.obj, vObj())]); setLabel(LIML, '30 kt', Math.round(PB.reach(S.ac, S.th, PB.LIM)) + ' m'); setLabel(ACL, PB.AC[S.ac].n, ''); const R = PB.AC[S.ac].th[S.th].R; setLabel(INL, 'Intake zone', R ? R + ' m' : ''); }
  if (m === 'leave') { const v = PB.stairV(S.ang, S.lth); setLabel(ACL, '777-9', ''); setLabel(STL, 'Blast at the stairs', kt(v) + ' kt', VC2[PB.rate(v)]); }
  if (m === 'stand') { setLabel(CLRL, 'Clearance', '8.2 m, minimum 4.5 m'); const R = PB.AC.a321.th[S.th] && PB.AC.a321.th[S.th].R; setLabel(INL, 'Intake zone', R ? R + ' m' : ''); } if (m === 'push') setLabel(INL, 'Intake zone', '');
  if (m === 'arr') { const b = PB.beaArr(S.av, S.t); setLabel(BEAL, b ? 'Beacon on' : 'Beacon off', b ? 'stay away' : 'come in', b ? C.red : C.green); }
  if (m === 'push') { const d = Math.abs(PB.pushPose(S.pv, S.t).d); setLabel(NWL, 'Nose wheel', Math.round(d) + '°', d > PB.NOSELIM ? C.red : d > 60 ? C.amber : C.green); if (S.pv === 'two') { const g = PB.gap(Math.min(S.t, PB.TS2)); setLabel(GPL, 'Distance', nm(g) + ' m', g < 12 ? C.red : C.amber); } }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const eng = r => r > 1.05 ? ['breakaway', 'bad'] : r > 0.95 ? ['idle', 'bad'] : r > 0.1 ? [S.mode === 'arr' ? 'slowing down' : 'starting', 'bad'] : ['off', 'ok'];
function hudHtml() {
  const m = S.mode, t = S.t; if (m === 'blast') { const v = vObj(), c = PB.AC[S.ac].th[S.th]; if (S.show === 'zone') return row('Intake zone', c.R ? c.R + ' m' : 'not given', 'bad') + (c.cone ? row('Exhaust zone', Math.round(c.cone) + ' m', 'bad') : '') + row('Thrust per engine', (c.lbf * 4.448 / 1000).toFixed(0) + ' kN', '', 1); return row('Distance', S.d + ' m') + row('Wind there', kt(v) + ' kt', v > PB.LIM ? 'bad' : 'ok') + row('', kmh(v) + ' km/h', '', 1) + row('30 kt reach', Math.round(PB.reach(S.ac, S.th, PB.LIM)) + ' m', 'ok'); }
  if (m === 'leave') { const v = PB.stairV(S.ang, S.lth); return row('Turned away', S.ang + '°') + row('At the stairs', kt(v) + ' kt', PB.rate(v) === 'no' ? 'bad' : 'ok') + row('Stairs tip at', kt(PB.stairLim) + ' kt', '', 1); }
  if (m === 'stand' && S.st === 'idle') { const c = PB.AC.a321.th[S.th]; return row('Intake zone', c.R + ' m', 'bad') + row('Exhaust zone', Math.round(c.cone) + ' m', 'bad'); }
  if (m === 'stand' && S.st === 'clr') return PB.CLR.map(([a, b]) => row('Code ' + a, b, a === 'C' ? 'ok' : '')).join('');
  if (m === 'arr') { const r = PB.rpmArr(S.av, t).map(eng), b = PB.beaArr(S.av, t); return row('Engine 1', ...r[0]) + row('Engine 2', ...r[1]) + row('Beacon', b ? 'on' : 'off', b ? 'bad' : 'ok') + row('Approach', b ? 'no' : 'yes', b ? 'bad' : 'ok'); }
  if (m === 'push') { const v = S.pv, r = PB.rpmPush(v, t).map(eng), d = Math.abs(PB.pushPose(v, t).d), pin = v === 'pin' ? 'missing' : v === 'ok' && (t < 2.4 || t > K.safe - 5.5) ? 'out' : 'in', br = v === 'brake' ? 'set' : v === 'pin' ? 'set' : t < K.rel ? 'set' : t < K.set ? 'released' : t < K.taxi && !(v === 'clear' && t > K.dis + 8) ? 'set' : 'released'; return row('Bypass pin', pin, pin === 'missing' ? 'bad' : 'ok') + row('Brakes', br, v === 'brake' ? 'bad' : 'ok') + row('Nose wheel', Math.round(v === 'pin' ? 60 * smooth(t, 16, 16.7) : d) + '°', d > PB.NOSELIM || v === 'pin' && t > 16 ? 'bad' : 'ok') + (v === 'ok' || v === 'clear' ? row('Engines 1 / 2', r[0][0] === r[1][0] ? r[0][0] : r[0][0] + ' / ' + r[1][0], '', 1) : ''); }
  return '';
}
const HUDT = () => ({ blast: PB.AC[S.ac].n + ', ' + PB.TH[S.th][0].toLowerCase(), stand: S.st === 'clr' ? 'Clearance on the stand' : 'A321neo, ' + (PB.TH[S.th] || [''])[0].toLowerCase(), arr: 'At the stand', push: 'Pushback', leave: '777-9, ' + PB.TH[S.lth][0].toLowerCase() })[S.mode];
const EVS = () => S.mode === 'arr' ? PB.EVA[S.av] : PB.EVP[S.pv];
function updCall() {
  let h = '', c = '', x = ''; const m = S.mode;
  if (m === 'blast' && S.show === 'cont') { const v = vObj(), k = PB.verdict(S.obj, v), o = PB.OBJ[S.obj], q = PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), TMAX()), mv = q[0] > 0.3 || q[1] > 0.5; h = S.t < 1.2 && S.play ? PB.TH[S.th][0] + ' thrust' : mv ? `${o.n} ${o.act}` : v > PB.LIM ? 'Too much wind for people' : `${o.n} stays`; c = S.t < 1.2 && S.play ? 'blue' : mv ? 'red' : k === 'go' && v < PB.LIM ? 'green' : 'amber'; }
  if (m === 'blast' && S.show === 'zone') { h = 'Nobody in the red zone'; c = 'red'; }
  if (m === 'leave') { const v = PB.stairV(S.ang, S.lth), k = PB.rate(v); h = S.t < 2.6 && S.play ? 'The 777-9 starts to roll' : { no: 'The stairs fall over', lim: 'Stairs stand, but a storm for people', go: 'The blast misses the stairs' }[k]; c = S.t < 2.6 && S.play ? 'blue' : VC[k]; }
  if (m === 'stand') { h = { clr: 'Enough room between the wing tips', idle: 'Engines running: stay out', prop: 'Never through the propeller plane' }[S.st]; c = S.st === 'clr' ? 'green' : 'red'; }
  if (m === 'arr' || m === 'push') { const E = EVS(), e = E[PB.evAt(E, S.t)]; h = e[1]; x = e[2]; c = e[3]; }
  if (S.tab === 'practice' && PQ.pick < 0) h = '';   // die Statuszeile würde die Antwort verraten
  h = h ? `<b>${h}${x && !phone() ? `: <i style="font-style:normal;font-weight:600;color:#fff">${x}</i>` : ''}</b>` : ''; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; } const k = h ? 'on ' + c : ''; if (callEl.className !== k) callEl.className = k;
}

/* ---------- Reiter ---------- */
const btn = (v, n, s) => `<button type="button" data-v="${v}">${n}${s ? `<small>${s}</small>` : ''}</button>`, list = (id, o) => { $(id).innerHTML = Object.keys(o).map(k => btn(k, ...(Array.isArray(o[k]) ? o[k] : [o[k].n, o[k].s]))).join(''); };
list('#acSeg', { a321: ['A321neo', 'Medium, 2 × LEAP-1A'], b777: ['777-9', 'Heavy, 2 × GE9X'] }); list('#thSeg', PB.TH); list('#objSeg', PB.OBJ); list('#lthSeg', { idle: ['Idle'], brk: ['Breakaway'], one: ['One engine'] });
list('#stSeg', { clr: ['Clearances', 'Red line, wing tips'], idle: ['Engines running', 'Intake and exhaust'], prop: ['Propeller', 'Dash 8-400'] }); list('#avSeg', PB.VARA); list('#pvSeg', PB.VARP); list('#tugSeg', { bar: ['With tow bar', 'Shear pin protects'], tbl: ['Towbarless', 'Lifts the nose wheels'] });
const evHtml = (E, on) => { const i = PB.evAt(E, S.t); return E.map(([t, n, x], j) => `<button type="button" class="ev ${on && j === i ? 'now' : ''}" data-ev="${t}"><span>${mmss(t - E[0][0])}</span><b>${n}</b><small>${x}</small></button>`).join(''); };
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 200 : 500)) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden;
  if (on('blast')) { const v = vObj(), o = PB.OBJ[S.obj], q = PB.simAt(PB.sim(S.ac, S.th, S.obj, S.d), PB.BT), mv = q[0] > 0.3 || q[1] > 0.5, k = mv ? 'no' : v > PB.LIM ? 'lim' : 'go'; setHtml('#blNote', note(mv ? `${o.n} ${o.act}` : v > PB.LIM ? 'Stays, but too much wind for people' : `${o.n} stays`, `${kt(v)} kt (${kmh(v)} km/h) at ${S.d} m. Our estimate: this one moves from about ${kt(PB.limits(S.obj).go)} kt.`, VC2[k])); setOut('#dOut', S.d + ' m'); setOut('#aOut', S.ang + '°'); const w = PB.stairV(S.ang, S.lth), r = PB.rate(w); setHtml('#lvNote', note({ no: 'The stairs fall over', lim: 'The stairs stand, people do not', go: 'The blast misses the stairs' }[r], `${kt(w)} kt at the stairs. Our estimate: they tip from about ${kt(PB.stairLim)} kt.`, VC2[r])); }
  if (on('stand')) { setHtml('#stNote', S.mode === 'stand' ? { clr: note('8.2 m between the wing tips', 'The minimum for code letter C is 4.5 m.', C.green), idle: note('Two dangers, one engine', 'The intake pulls, the exhaust pushes. Both zones grow with thrust.', C.red), prop: note('Nobody walks here', 'Also when the propeller stands still.', C.red) }[S.st] : ''); setHtml('#avEv', evHtml(PB.EVA[S.av], S.mode === 'arr')); }
  if (on('push')) setHtml('#pvEv', evHtml(PB.EVP[S.pv], S.mode === 'push')); if (on('practice')) setHtml('#prBox', prHtml());
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ev],[data-pq]'); if (!b) return; const d = b.dataset;
  if (d.pq === 'next') prOpen((PQ.i + 1) % PRAC.length); else if (d.pq) prPick(+d.pq); else { const ar = !!b.closest('#avEv'); if (ar && S.mode !== 'arr') act('av:' + S.av); if (!ar && S.mode !== 'push') act('pv:' + S.pv); act('t:' + d.ev); } changed();
});

/* ---------- Bedienung ---------- */
const segs = (sel, k) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => { if (k === 'th' && S.mode !== 'blast') { S.th = b.dataset.v; setMode('blast', 0, 'all', true); } else act(k + ':' + b.dataset.v); }));
segs('#acSeg', 'ac'); segs('#thSeg', 'th'); segs('#objSeg', 'obj'); segs('#lthSeg', 'lth'); segs('#stSeg', 'st'); segs('#avSeg', 'av'); segs('#pvSeg', 'pv'); segs('#tugSeg', 'tug');
$('#dSl').addEventListener('input', e => { S.show = 'cont'; act('d:' + e.target.value); }); $('#aSl').addEventListener('input', e => act('ang:' + e.target.value));
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => act('night:' + (e.target.checked ? 1 : 0)));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) { S.t = T0(); go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = T0(); S.play = true; go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; runAll(S.t, null); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))), at = (m, v) => S.mode === m ? v : '-';
  pr('#acSeg', at('blast', S.ac)); pr('#thSeg', at('blast', S.th)); pr('#objSeg', at('blast', S.obj)); pr('#lthSeg', at('leave', S.lth)); pr('#stSeg', at('stand', S.st)); pr('#avSeg', at('arr', S.av)); pr('#pvSeg', at('push', S.pv)); pr('#tugSeg', at('push', S.tug)); $('#dSl').value = S.d; $('#aSl').value = S.ang;
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = !!S.night; const m = TMAX(), bar = m > 0; tSl.min = T0(); tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = bar ? '' : 'hidden'; stage.classList.toggle('notime', !bar);
  setOut('#hudT', HUDT() || ''); changed();
}
$('#specs').innerHTML = [['40 / 70 / 190 m', 'A321neo: 30 kt behind the engines at idle, breakaway, take-off'], ['94 / 143 / 720 m', '777-9: the same three'], ['2.9 / 3.8 / 10 m', 'A321neo: intake zone at idle, breakaway, take-off'], ['30 to 60 s', 'the fan still turns after shutdown'], ['3 / 4.5 / 7.5 m', 'clearance on stands, code A and B / C / D to F'], ['75°', 'maximum nose wheel angle of the A321neo'], ['30 kt', 'design limit for people and vehicles, 56 km/h']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t = Math.min(m, S.t + dt); if (S.t >= m) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t, dt); const a = anchor(), d = a.clone().sub(anch); anch = a;
  if (d.lengthSq() > 1e-10 && d.lengthSq() < 400) { camera.position.add(d); controls.target.add(d); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); }
  if (S.mode === 'push' && S.view === 'cap' && S.play && !tw) { const c = camPose('cap'); camera.position.copy(c.p); controls.target.copy(c.t); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (camera.position.y < 0.35) camera.position.y = 0.35;
  const near = S.view === 'cap' ? 0.12 : clamp(camera.position.distanceTo(controls.target) * 0.02, 0.1, 4); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + 90; renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } setOut('#tOut', mmss(S.t - T0())); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); lightMode(); buildLessons(); setMode('push', K.go, 'all', false);
const TABM = { blast: ['blast', 'leave'], stand: ['stand', 'arr'], push: ['push'] };
Rahmen.init({ onTab: n => { const same = S.tab === n; S.tab = n; const M = TABM[n]; if (n === 'practice' && !same) prOpen(PQ.i); else if (M && !same && !M.includes(S.mode)) { Object.assign(S, DEFS()); setMode(M[0], 0, null, M[0] !== 'stand'); } else if (n === 'lessons' && !same && curLes >= 0 && lessonItems[curLes].set.mode !== S.mode) setupLesson(curLes); changed(); syncUi(); }, onLayout: resize });
{ const e = $('.ar-fk'); if (e && !PANELS.includes(e)) PANELS.push(e); }
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.PUSH_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: PUSH.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.PUSH = { S, PB, E, PQ, PRAC, go, act, openLesson, prOpen, camera, controls, setMode, LESSONS, lessonItems, renderer, scene, VIEWS, views, LB, camPose, craft, frame(t) { stopLoop = true; S.play = false; if (t !== undefined) S.t = t; runAll(S.t, 0.03); go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
