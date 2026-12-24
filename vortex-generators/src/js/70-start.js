// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
const hallOn = () => S.place !== 'sky';
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on || setPlace.m !== S.mode; setPlace.on = 1; setPlace.m = S.mode; S.place = p; const hall = p !== 'sky'; HALL.visible = TUN.visible = hall; SEC.visible = p === 'sec'; SWP.visible = p === 'swp'; SKY.visible = CLOUDS.g.visible = !hall; useEnv(hall); renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  if (hall) { hideAll([]); AR.sink.visible = false; } placeAll(0); shadowBox(); placeAll(0); go(view || Object.keys(viewsOf())[0], ch); shadows(); changed();
}
const bodyL = () => S.mode === 'duo' ? 24 : SIZE(S.mode === 'kit' ? 'c172' : S.mode);
function shadowBox() { const p = S.place, r = p === 'sky' ? bodyL() * 0.62 : p === 'sec' ? 1.9 : 2.6, c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: p !== 'sky' ? 60 : r * 6 + 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } oder { t: Ziel, p: Ort, k: Faktor für schmale Bilder } ---------- */
const secW = p => { SB.updateWorldMatrix(true, false); return SB.localToWorld(p); }, secP = b => () => { const P = []; for (const z of [-WW / 2, WW / 2]) P.push(secW(V(PIV * CC1 + 0.05, 0.1, z)), secW(V(-(1 - PIV) * CC1 - (b || 0), 0.05, z)), secW(V(0, S.mach ? 0.75 : 0.42, z)), secW(V(0, -0.2, z))); return P; };
const swpP = b => () => { const M0 = PB.w.chains[0], e = M0[M0.length - 1], P = []; SW.updateWorldMatrix(true, false); for (const s of [1, -1]) P.push(SW.localToWorld(V(-e.le, 0.12, s * e.s)), SW.localToWorld(V(-e.le - e.c - (b || 0), 0.1, s * e.s))); P.push(SW.localToWorld(V(-M0[0].le + 0.1, 0.1, 0)), SW.localToWorld(V(-M0[0].le - M0[0].c, -0.1, 0))); if (S.moment && S.fix === 'none') P.push(TUN.localToWorld(V(0.95, 0.92, 0))); return P; };
const EP = { mig: [[0, 0.3, 0], [10, 1.7, 0], [8.3, 2.5, 0], [7.5, -0.2, 5], [7.5, -0.2, -5]], lez: [[0, 0.2, 0], [4.6, 0.4, 0], [4.9, 1.7, 3.95], [4.9, 1.7, -3.95], [3, -0.8, 0]] };
const craftP = () => { if (S.mode === 'kit' || S.mode === 'duo') { const P = []; for (const id of S.mode === 'kit' ? ['c172'] : ['c172', 'c172b']) P.push(...[[1.9, -0.9, 0], [-6.2, 0.4, 0], [-6.0, 0.9, 0], [-0.6, 0.1, 5.5], [-0.6, 0.1, -5.5], [0, -2.0, 0]].map(q => cw(id, V(...q)))); if (S.mode === 'duo') P.push(V(0, -8.6, -DUZ), V(0, -8.6, DUZ), V(0, 0.5, -DUZ), V(0, 0.5, DUZ)); return P; } return EP[S.mode].map(q => wpt(S.mode, ...q)); };
const NEAR = {
  kit: () => { const P = u => cw('c172', cPt(FLEET.c172, 1)(u, 0.1)), t = P(0.42); return { t: [t.x - 0.18, t.y, t.z], p: [t.x + 1.35, t.y + 1.25, t.z + 1.15], k: 1.25 }; },
  mig: () => { const t = wpt('mig', 6.0, 0.05, 3.0); return { t: t.toArray(), p: [t.x + 2.4, t.y + 2.9, t.z + 3.9], k: 1.5 }; },
  lez: () => { const t = wpt('lez', 3.55, 0.42, 2.5); return { t: t.toArray(), p: [t.x + 2.6, t.y + 1.75, t.z + 1.7], k: 1.35 }; },
};
const VIEWS = {
  sec: {
    all: ['Whole piece', 'All', () => ({ d: [-0.55, 0.62, 0.95], P: secP(0.2) })], near: ['Close to the plates', 'Close', () => { const p = secW(secPt(0.62, clamp(S.x + 0.06, 0, 0.9))); return { t: p.toArray(), p: [p.x - 0.62, p.y + 0.46, p.z + 0.62], k: 1.25 }; }], side: ['From the side', 'Side', () => ({ d: [-0.10, 0.16, 1], P: secP(0.1) })],
    rear: ['From behind', 'Rear', () => ({ d: [-1, 0.42, 0.12], P: () => { const P = []; for (const z of [-WW / 2, WW / 2]) P.push(secW(secPt(0, 0.99).setZ(z)), secW(secPt(0, 0.2).setZ(z).add(V(0, 0.16, 0)))); return P; } })], top: ['From above', 'Top', () => ({ d: [-0.12, 1, 0.001], P: secP(0) })],
  },
  swp: {
    all: ['Whole wing', 'All', () => ({ d: [-0.75, 0.85, 0.80], P: swpP(0.2) })], top: ['From above', 'Top', () => ({ d: [-0.12, 1, 0.001], P: swpP(0) })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.42, 0.05], P: swpP(0) })],
    tip: ['Right wing', 'Right', () => { SW.updateWorldMatrix(true, false); const p = SW.localToWorld(swPt(1)(0.66, 0.4)); return { t: p.toArray(), p: [p.x - 1.35, p.y + 1.5, p.z + 1.55], k: 1.2 }; }], side: ['From the side', 'Side', () => ({ d: [-0.08, 0.14, 1], P: swpP(0.4) })],
  },
  sky: {
    all: ['Whole aircraft', 'All', () => ({ d: S.mode === 'duo' ? [-0.95, 0.35, 0.32] : [-0.62, 0.72, 0.80], P: craftP })], near: ['Close up', 'Close', () => (NEAR[S.mode] || NEAR.kit)()], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.0001], P: craftP })],
    fin: ['Fin', 'Fin', () => { const t = cw('c172', V(-5.15, 0.05, 0)); return { t: t.toArray(), p: [t.x + 1.0, t.y + 0.75, t.z + 2.9], k: 1.2 }; }], under: ['Under the tail', 'Under', () => { const t = cw('c172', V(-4.95, -0.78, 0.75)); return { t: t.toArray(), p: [t.x + 1.3, t.y - 1.35, t.z + 1.9], k: 1.2 }; }],
    front: ['From the front', 'Front', () => ({ d: [1, 0.10, 0.12], P: craftP })], side: ['From the side', 'Side', () => ({ d: [-0.10, 0.08, 1], P: craftP })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.35, 0.05], P: craftP })],
  },
};
const VOF = { kit: ['near', 'fin', 'under', 'all', 'front'], duo: ['all', 'side', 'rear', 'front'], mig: ['all', 'near', 'top', 'front', 'rear'], lez: ['near', 'all', 'top', 'front', 'rear'] };   // Ansichten je Flugzeug
const viewsOf = () => S.place === 'sky' ? Object.fromEntries(VOF[S.mode].map(k => [k, VIEWS.sky[k]])) : VIEWS[S.place];
// Kamera so weit weg und so verschoben, dass alle Punkte im freien Teil des Bildes liegen (oben Ansage und Werte, unten Ansichten)
// Verdeckt die Wertekarte etwas, wird daneben oder darunter Platz gesucht: der Ausschnitt mit dem grössten Bild gewinnt
const hudBox = () => { const e = $('#hud'), b = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = getComputedStyle(e); return b.width < 5 || c.visibility === 'hidden' || +c.opacity < 0.1 ? null : { l: b.left - s.left - 12, b: b.bottom - s.top + 10 }; };
function fitCam(d, P) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, ph = phone(), top = ph ? 50 : 72, bot = ph ? 68 : 80, m = W * 0.035, hb = hudBox(), full = fitRect(d, P, m, W - m, top, H - bot); if (!hb) return full;
  const Q = P.concat(P.flatMap((p, i) => P.slice(i + 1).flatMap(q => [0.25, 0.5, 0.75].map(u => p.clone().lerp(q, u))))), n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), t = Math.tan(camera.fov * DEG / 2);
  const hid = c => Q.some(p => { const q = p.clone().sub(c.p), z = -q.dot(n), X = (q.dot(r) / (z * t * W / H) + 1) / 2 * W, Y = (1 - q.dot(u) / (z * t)) / 2 * H; return X > hb.l && Y < hb.b; }); if (!hid(full)) return full;
  const L = [fitRect(d, P, m, hb.l, top, H - bot), fitRect(d, P, m, W - m, hb.b, H - bot)]; for (const k of [0.33, 0.6]) { const c = fitRect(d, P, m, lerp(hb.l, W - m, k), lerp(top, hb.b, 1 - k), H - bot); if (!hid(c)) L.push(c); }
  return L.sort((x, y) => x.D - y.D)[0];
}
function fitRect(d, P, px0, px1, py0, py1) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, t = Math.tan(camera.fov * DEG / 2), a = W / H, x0 = 2 * px0 / W - 1, x1 = 2 * px1 / W - 1, y1 = 1 - 2 * py0 / H, y0 = 1 - 2 * py1 / H;
  const n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), T0 = P.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length); let D = 3 * Math.max(...P.map(p => p.distanceTo(T0)));
  for (let i = 0; i < 24; i++) { let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const p of P) { const q = p.clone().sub(T0), z = Math.max(D * 0.05, D - q.dot(n)), X = q.dot(r) / (z * t * a), Y = q.dot(u) / (z * t); a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Y); b1 = Math.max(b1, Y); } const k = Math.max((a1 - a0) / (x1 - x0), (b1 - b0) / (y1 - y0)); T0.addScaledVector(r, ((a0 + a1) - (x0 + x1)) / 2 * D * t * a).addScaledVector(u, ((b0 + b1) - (y0 + y1)) / 2 * D * t); D *= clamp(k, 0.6, 1.7); }
  return { t: T0, p: T0.clone().addScaledVector(n, D), D };
}
const phone = () => matchMedia('(max-width:820px)').matches;
function buildViews() { const seg = $('#camSeg'), key = S.place + (S.place === 'sky' ? S.mode : ''); if (seg._k === key) return; seg._k = key; seg.innerHTML = Object.entries(viewsOf()).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
function camPose(id) { const v = viewsOf()[id][2](); if (v.P) return fitCam(v.d, v.P()); const t = V(...v.t), p = V(...v.p), f = Math.max(1, v.k / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
let tw = null;
function go(id, instant) {
  const L = viewsOf(); if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; shadowBox(); const p = S.place, hall = p !== 'sky', b = hall ? 1 : bodyL();
  controls.minDistance = hall ? 0.35 : 0.6; controls.maxDistance = hall ? 9 : b * 6; controls.maxPolarAngle = hall ? Math.PI * 0.62 : Math.PI; camera.near = hall ? 0.03 : 0.08; camera.far = hall ? 90 : 6000; camera.updateProjectionMatrix(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  if (LES) LES.refresh(); changed(); go.free = false;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), md = (m, f) => () => S.place === 'sky' && m.includes(S.mode) && (!f || f()), OCB = '#2f9bff', RED = '#e0364b', MAG = '#d6246e';
const secL = (u, x, y) => secW(secPt(u, x).add(V(0, y || 0, 0))), nFar = () => S.view !== 'near', swL = (sd, t, x, y) => SW.localToWorld(swPt(sd)(t, x).add(V(0, y || 0, 0)));
label('Boundary layer', '8 times thicker than real', '#ff8a1f', () => secL(1, S.x > 0.3 ? 0.85 : 0.45, 0.10), at('sec', () => S.view !== 'rear' && S.view !== 'top' && !S.mach && S.al < 15 && (S.lay === 'none' || S.chart === 'hgt')), 3);
label('Light sheet', '', OCB, () => secW(secPt(0.2, S.cut).add(V(0, LSH.hh * 0.9, 0))), at('sec', () => S.sheet && S.lay === 'none' && S.view !== 'rear'), 4);
label('Flow separates', '', RED, () => secL(S.mach ? 0.95 : 0.35, clamp(TB.f0 + 0.10, 0.1, 0.92), 0.03), at('sec', () => S.lay === 'none' && TB.f0 < 0.86), 1);
label('Vortex generator', '', MAG, () => { const v = TB.V.length ? TB.V.reduce((a, q) => Math.abs(q.z - 0.3) < Math.abs(a.z - 0.3) ? q : a) : { z: 0.3 }; return secW(secPt(0.5, S.x).setZ(v.z).add(V(0, S.h * dDraw(S.x), 0))); }, at('sec', () => S.lay === 'all' && !(S.sheet && S.view === 'rear')), 2);
label('Small vortex', '', OCB, () => { const v = TB.V.length ? TB.V.reduce((a, q) => Math.abs(q.z - 0.1) < Math.abs(a.z - 0.1) ? q : a) : { z: 0 }; return secW(secPt(0.5, S.x + 0.18).setZ(v.z).add(V(0, 0.10, 0))); }, at('sec', () => S.lay === 'all' && S.helix && S.view === 'near' && S.h < 1.5 && S.x < 0.5), 3);
label('With plates', '', OCB, () => secL(0.80, S.view === 'rear' ? 0.45 : 0.10, 0.17), at('sec', () => S.lay === 'half'), 1); label('Without plates', '', '#e09a1c', () => secL(0.20, S.view === 'rear' ? 0.45 : 0.10, 0.17), at('sec', () => S.lay === 'half'), 1);
label('Missing plates', '', RED, () => secL(0.49, S.x, 0.05), at('sec', () => S.lay === 'gap'), 1);
label('Shock wave', '', MAG, () => SHK.top ? secW(SHK.top.clone()) : V(0, 0, 0), at('sec', () => SHK.visible), 1); label('Supersonic flow', '', '#2f7de0', () => secL(1, TB.sh.x * 0.62, 0.13), at('sec', () => SHK.visible), 2);
label('Drift to the tip', '', '#1d5fe0', () => swL(1, 0.62, 0.8, 0.02), at('swp', () => S.fix === 'none' && S.sal > 4 && PB.st.dcp < 0.03), 2);
label('Tip stall', '', RED, () => swL(1, 0.93, 0.7, 0.03), at('swp', () => PB.st && swF(0.93) < 0.75), 1); label('Nose goes up', '', RED, () => TUN.localToWorld(V(0.62, 0.80, 0)), at('swp', () => MOM.visible && S.view !== 'top'), 2);
label('Wing fence', '', MAG, () => swL(1, VG.cuts(fixKey())[0], 0.35, 0.10), at('swp', () => S.fix === 'fence'), 1); label('Fence vortex', '', OCB, () => swL(-1, VG.cuts(fixKey())[0] + 0.05, 0.95, 0.09), at('swp', () => S.fix === 'fence' && S.sal > 6 && S.view !== 'top'), 3);
label('Sawtooth', '', MAG, () => swL(1, S.fpos + 0.05, 0.01, 0.02), at('swp', () => S.fix === 'saw'), 1); label('Vortex from the step', '', OCB, () => swL(-1, S.fpos + 0.05, 0.8, 0.09), at('swp', () => S.fix === 'saw' && S.sal > 6), 3);
label('Vortilon', '', MAG, () => swL(1, S.fpos, 0, -0.03), at('swp', () => S.fix === 'vort'), 1); label('Vortex generators', '', MAG, () => swL(1, 0.72, 0.15, 0.03), at('swp', () => S.fix === 'vg'), 1);
const kP = (u, x, y) => cw('c172', cPt(FLEET.c172, 1)(u, x).add(V(0, y || 0, 0)));
label('Vortex generators', 'drawn twice as large', MAG, () => kP(S.view === 'near' ? 0.5 : 0.7, 0.07, 0.02), md(['kit'], () => !S.miss && (S.view === 'near' || S.view === 'all' || S.view === 'front')), 1); label('Small vortices', '', OCB, () => kP(0.36, 0.6, 0.06), md(['kit'], () => S.view === 'near' && S.helix), 2); label('Missing plates', '', RED, () => kP((MISS[0] + MISS[1] + 1) / 80, 0.07, 0.03), md(['kit'], () => S.miss > 0), 1);
label('Plates on the fin', '20 on each side', MAG, () => cw('c172', FLEET.c172.M.C1.vtPt(1.25, 0.48, 1).add(FLEET.c172.M.off)), md(['kit'], () => S.view === 'fin'), 1); label('Rudder', '', '#8796ab', () => cw('c172', FLEET.c172.M.C1.vtPt(0.95, 0.85, 1).add(FLEET.c172.M.off)), md(['kit'], () => S.view === 'fin'), 3); label('Under the tailplane', 'in front of the elevator', MAG, () => cw('c172', FLEET.c172.M.C1.htPt(0.9, 0.42, false).add(FLEET.c172.M.off)), md(['kit'], () => S.view === 'under'), 1);
label('With kit', '', OCB, () => cw('c172', V(-0.5, 0.9, 0)), md(['duo']), 1); label('Without kit', '', '#e09a1c', () => cw('c172b', V(-0.5, 0.9, 0)), md(['duo']), 1);
label('Fence', '', MAG, () => wpt('mig', 5.0, 0.12, FZ[0]), md(['mig'], () => S.fences > 0), 1); label('Drift to the tip', '', '#1d5fe0', () => wpt('mig', 6.6, 0.05, 2.9), md(['mig'], () => !S.fences && S.mal > 4), 2); label('Tip stall', '', RED, () => wpt('mig', 7.0, 0, 4.6), md(['mig'], () => FLEET.mig && FLEET.mig.q && PL.sepAt(FLEET.mig.q, 0.92 * PB.w.h) > 0.25), 1);
label('Vortilon', '', MAG, () => wpt('lez', 3.35, 0.33, VZ[1]), md(['lez'], () => S.vort > 0 && S.view !== 'top'), 1); label('Vortex over the wing', '', OCB, () => wpt('lez', 4.3, 0.55, VZ[2]), md(['lez'], () => S.vort > 0 && S.lal > 11.5), 2); label('No vortex yet', '', '#8796ab', () => wpt('lez', 4.0, 0.52, VZ[2]), md(['lez'], () => S.vort > 0 && S.lal < 10.5), 3);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, v = k => lesVal(k), att = f => f > 0.93 ? 'attached' : f > 0.7 ? 'partly separated' : 'separated';
const DEVN = { none: 'Plain swept wing', fence: 'Wing fence', saw: 'Sawtooth', vort: 'Vortilon', vg: 'Vortex generators' };
function hudHtml() {
  if (S.place === 'sec') { const a = S.lay !== 'none', b = S.lay !== 'all', q = S.task; if (S.mach) return ['Mach ' + f2(S.mach), row('In front of the shock', TB.sh.on ? 'Mach ' + f2(TB.sh.Ml) : 'no shock') + row('Behind the shock', att(a ? TB.f1 : TB.f0), (a ? TB.f1 : TB.f0) < 0.93)]; return [a && b ? 'With and without plates' : a ? 'With plates' : 'Without plates', row('Angle of attack', v('al')) + (a ? row(b ? 'Flow with plates' : 'Flow', att(TB.f1), TB.f1 < 0.7) : '') + (b ? row(a ? 'Flow without' : 'Flow', att(TB.f0), TB.f0 < 0.7) : '') + (q ? '' : row('Lift coefficient', f2(VG.co(S.al, a ? gNow() : 0).cl), false, true)) + (a && !q ? row('Plate height, real', v('hmm'), false, true) : '')]; }
  if (S.place === 'swp') { const st = PB.st, tp = 1 - swF(0.9); return [DEVN[S.fix], row('Angle of attack', dg(S.sal)) + row('Flow at the tip', att(1 - tp), tp > 0.3) + (S.task ? '' : row('Lift coefficient', f2(st.CL), false, true) + row('Pitch-up from', v('spu'), false, true))]; }
  if (S.mode === 'kit') return ['Cessna 172 with kit', row('On the wings', S.miss ? '72 of 80' : '80', S.miss) + row('On the fin', '40') + row('Under the tailplane', '40') + row('Stall speed', '8 % lower', false, true)];
  if (S.mode === 'duo') { const a = SK.r0, b = SK.r1; if (!a) return ['', '']; const s = r => r.st ? 'stalled' : r.sep > 0.1 ? 'close to stall' : 'flies'; return ['Two Cessna 172', row('Speed', f0(SK.kt) + ' kt') + row('With kit', s(a), a.st) + row('Without kit', s(b), b.st) + (S.task ? '' : row('Angle, with kit', a.st ? 'too large' : f1(a.al) + '°', false, true) + row('Angle, without', b.st ? 'too large' : f1(b.al) + '°', false, true))]; }
  if (S.mode === 'mig') return ['MiG-15bis', row('Angle of attack', dg(S.mal)) + row('Fences', S.fences ? 'two on each wing' : 'removed') + row('Sweep', '35°', false, true)];
  return ['Rutan Long-EZ', row('Angle of attack', dg(S.lal)) + row('Vortilons', S.vort ? 'three on each wing' : 'removed') + row('Their vortices', !S.vort || S.lal < 10.5 ? 'none' : S.lal < 13 ? 'weak' : 'strong')];
}
const callEl = $('#call');
function callNow() {
  if (S.task) return null;
  if (S.place === 'sec') {
    if (S.mach) { const f = S.lay === 'none' ? TB.f0 : TB.f1; return !TB.sh.on || TB.sh.s < 0.05 ? ['green', 'Weak shock', 'The flow stays attached'] : f > 0.9 ? ['green', 'Attached behind the shock', 'The plates help'] : ['red', 'Separated behind the shock', S.lay === 'none' ? '' : 'Too fast, the plates are not enough']; }
    const f0a = TB.f0, f1a = TB.f1; if (S.lay === 'none') return f0a < 0.7 ? ['red', 'Stalled', 'The flow has left the wing'] : f0a < 0.93 ? ['amber', 'Separation starts', 'at the trailing edge'] : ['green', 'Attached flow', ''];
    if (S.lay === 'gap') return f0a < 0.7 && f1a > 0.7 ? ['red', 'Local stall behind the gap', ''] : f0a < 0.7 ? ['red', 'Stalled', ''] : ['green', 'Attached flow', '']; if (S.lay === 'half') return f1a < 0.7 ? ['red', 'Both halves stalled', 'The plates only delay it'] : f0a < 0.7 ? ['blue', 'One half has stalled', 'the one without plates'] : f0a < 0.93 ? ['amber', 'Separation starts', 'on the half without plates'] : ['green', 'Attached flow', 'on both halves'];
    if (S.x > f0a) return ['red', 'Plates in dead air', 'They make no vortex']; return f1a < 0.7 ? ['red', 'Stalled', f0a < 0.7 && VG.tab(VG.POS, S.x) < 0.6 ? 'Move the plates forward' : ''] : f0a < 0.7 ? ['blue', 'Stall delayed', 'Without plates it would have stalled'] : ['green', 'Attached flow', S.al < 6 ? 'No plates needed' : ''];
  }
  if (S.place === 'swp') { const q = PB.st; return q.dcp > 0.03 ? ['red', 'Pitch-up', 'The tips have lost lift'] : q.sep > 0.012 ? ['amber', 'Separation starts', ''] : ['green', 'Attached flow', S.fix === 'vort' && S.sal < 9 ? 'The vortilon still sleeps' : '']; }
  if (S.mode === 'duo') { const a = SK.r0, b = SK.r1; return !a ? null : a.st ? ['red', 'Both stalled', ''] : b.st ? ['blue', 'Only one still flies', 'the one with the kit'] : b.sep > 0.1 ? ['amber', 'Close to the stall', 'without the kit'] : ['green', 'Both fly', S.slow ? 'Slowing down' : '']; }
  if (S.mode === 'kit') return S.miss ? ['red', 'Eight plates missing', 'Check the manual'] : null; if (S.mode === 'mig') { const q = FLEET.mig && FLEET.mig.q; return !q ? null : q.sep > 0.05 ? ['red', 'The tips separate', ''] : ['green', 'Attached flow', '']; }
  return !S.vort ? null : S.lal < 10.5 ? ['green', 'Small angle', 'The vortilons do almost nothing'] : ['blue', 'Vortices over the wing', ''];
}
function updCall() { const c = callNow(), k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone'); }
// kleines Diagramm in der Wertekarte
const CHART = { prof: drawProf, cl: drawCL, hgt: drawHgt, pos: drawPos, drag: drawDrag, span: drawSpan, duo: drawDuo };
function chartKey() { if (S.task) return ''; if (S.place === 'sec') return S.mach ? '' : S.chart || (S.sheet ? 'prof' : 'cl'); return S.place === 'swp' ? 'span' : S.mode === 'duo' ? 'duo' : ''; }

/* ---------- Bedienung ---------- */
const setOut = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('#lessons')) act(b.dataset.act); });
let slT = 0; const slide = (k, e) => { const x = +e.target.value; if (HOME[k]) toHome(HOME[k]); S[k] = x; if (!S.task) after(k); S.fb = ''; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } };
const SLD = ['al', 'h', 'x', 'cut', 'mach', 'sal', 'fpos', 'kt', 'mal', 'lal']; for (const k of SLD) { const e = $('#' + k + 'Sl'); e.addEventListener('input', q => slide(k, q)); e.addEventListener('change', () => { if (S.view === 'near' && k === 'x') go('near'); syncUi(); }); }
$('#taSl').addEventListener('input', e => { const q = taskNow(); if (q) slide(q.k, e); }); $('#taSl').addEventListener('change', () => { const q = taskNow(); if (q && q.k === 'x' && S.view === 'near') go('near'); syncUi(); });
const TG = [['sheet', 'sheet'], ['smoke', 'smoke'], ['helix', 'helix'], ['streak', 'streak'], ['smokeb', 'smoke'], ['helixb', 'helix'], ['fences', 'fences'], ['vort', 'vort'], ['miss', 'miss']]; for (const [id, k] of TG) $('#' + id + 'Sw').addEventListener('change', e => { if (id === 'helixb') { S.helix = e.target.checked; changed(); syncUi(); } else act(k + ':' + (e.target.checked ? 1 : 0)); });
const BOX = { cut: () => S.sheet && !S.mach, vane: () => S.lay !== 'none', fpos: () => S.fix !== 'none' && S.fix !== 'vg', fn: () => S.fix === 'fence', kit: () => inM('kit'), duo: () => inM('duo'), mig: () => inM('mig'), lez: () => inM('lez'), task: () => !!S.task };
function syncUi() {
  buildViews(); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); }); $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons')) b.setAttribute('aria-pressed', lesActive(b.dataset.act)); });
  for (const k of SLD) { const e = $('#' + k + 'Sl'); if (!e.matches(':active')) e.value = k === 'mach' ? S.mach || 0.6 : S[k]; } for (const [id, k] of TG) $('#' + id + 'Sw').checked = !!S[k];
  setOut('#alOut', dg(S.al)); setOut('#hOut', f1(S.h) + ' layers, ' + v('hmm')); setOut('#xOut', pct(S.x) + ' of the chord'); setOut('#cutOut', pct(S.cut) + ' of the chord'); setOut('#machOut', S.mach ? 'Mach ' + f2(S.mach) : 'slow flight'); setOut('#salOut', dg(S.sal)); setOut('#fposOut', S.fix === 'fence' && S.fn > 1 ? S.fn + ' fences' : pct(S.fpos) + ' of the half span'); setOut('#ktOut', f0(S.kt) + ' kt'); setOut('#malOut', dg(S.mal)); setOut('#lalOut', dg(S.lal));
  { const h = Object.entries(TASKS).map(([k, q]) => `<button type="button" class="ev${S.task === k ? ' now' : ''}" data-act="task:${k}"><span>${DONE[k] ? '✓' : '○'}</span><b>${q.t}</b></button>`).join(''), e = $('#taskL'); if (e._h !== h) { e._h = h; e.innerHTML = h; } const q = taskNow(); if (q) { setOut('#taskD', q.d); setOut('#taN', q.n); const s = $('#taSl'); s.min = q.r[0]; s.max = q.r[1]; s.step = q.r[2]; if (!s.matches(':active')) s.value = S[q.k]; setOut('#taOut', q.u(S[q.k])); const f = $('#taskF'); f.hidden = !S.fb; f.className = 'fb ' + S.fb; if (S.fb) setOut('#taskF', S.fbt); if (taskSeen) { taskSeen = false; f.parentElement.scrollIntoView({ block: 'nearest' }); } } }
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Angle of a plate to the flow', '15 to 20°'], ['Height of a classic plate', 'about 1 boundary layer'], ['Height of a low-profile plate', '0.1 to 0.5 layers'], ['Kit for the Cessna 172', '160 plates, 8 % lower stall speed'], ['Loss in cruise, small aircraft', 'about 2 kt'], ['MiG-15', '35° sweep, two fences per wing']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
function placeAll(dt) {
  FL.t.value += dt; if (hallOn()) { keyL.position.set(4, 13, 6); keyL.target.position.set(0, 2.4, 0); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; if (S.place === 'sec') placeSec(dt); else placeSwp(dt); return; }
  placeSky(dt); const r = keyL.shadow.camera.right; CLOUDS.step(dt, 0, 45); keyL.position.copy(SUN).multiplyScalar(r * 3 + 20); keyL.target.position.set(0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
const PCV = [['#profCv', drawProf, () => S.place === 'sec' && !S.mach], ['#clCv', drawCL, () => S.place === 'sec' && !S.mach], ['#spanCv', drawSpan], ['#duoCv', drawDuo]];
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of PCV) { const e = $(id); if (e.offsetParent !== null) f(chartBase(e)); } $$('#lessons canvas[data-ch]').forEach(e => { if (e.offsetParent !== null) CHART[e.dataset.ch](chartBase(e)); }); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; if (S.play) { const k = S.place === 'swp' ? 'sal' : 'al'; setOut('#' + k + 'Out', dg(S[k]) + ', rising'); $('#' + k + 'Sl').value = S[k]; } if (S.slow) { setOut('#ktOut', f0(S.kt) + ' kt'); $('#ktSl').value = S.kt; } if (uiDirty && (S.play || S.slow || frame.was)) { uiDirty = false; syncUi(); } frame.was = S.play || S.slow; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); const D = phone() ? null : CHART[chartKey()]; tc.hidden = !D; if (D) D(small(tc)); refit(); }   // am Handy ist neben der Karte kein Platz für das Diagramm
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.VGF.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { sec: () => { if (S.place !== 'sec' || S.task) { S.task = ''; Object.assign(S, DEF(), { lay: 'half', al: 16 }); snap(); setPlace('sec', 'all'); } }, swept: () => { if (S.place !== 'swp' || S.task) { S.task = ''; Object.assign(S, DEF(), { fix: 'fence', sal: 14 }); snap(); setPlace('swp', 'all'); } }, craft: () => { S.task = ''; if (S.place !== 'sky') toSky('kit'); }, tasks: () => { if (!S.task) startTask(Object.keys(TASKS).find(k => !DONE[k]) || 'low'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
S.lay = 'half'; S.al = 16; snap(); setPlace('sec', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
