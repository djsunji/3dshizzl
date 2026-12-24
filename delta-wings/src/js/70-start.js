// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on; setPlace.on = 1; S.place = p; const hall = p === 'tun'; HALL.visible = TUN.visible = hall; SKY.visible = CLOUDS.g.visible = !hall; LAND.visible = p === 'rwy'; CLOUDS.g.position.y = p === 'rwy' ? 520 : 0; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  if (hall) { allOff(); hideAll([]); } placeAll(0); shadowBox(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
const bodyL = () => S.place === 'sky' && S.mode === 'cmp' ? 100 : SIZE(S.place === 'rwy' ? 'conc' : S.ac);
function shadowBox() { const p = S.place, r = p === 'tun' ? 4 : bodyL() * 0.62, c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: p === 'tun' ? 60 : r * 6 + 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } oder { t: Ziel, p: Ort, k: Faktor für schmale Bilder } ---------- */
const tunP = b => () => { const P = [], w = v => TWB.localToWorld(v), s = sT(TL); TUN.updateMatrixWorld(true); P.push(w(V(0, 0, 0)), w(V(-TL - (b || 0), 0.02, s)), w(V(-TL - (b || 0), 0.02, -s)), w(V(-TL, 0.42 * s + 0.1, 0)), w(V(-TL, -0.12, 0))); if (S.forces) for (const k of ['L', 'N', 'D']) if (AT[k].visible) { const a = AT[k]; P.push(TUN.localToWorld(V(0, a.userData.hd.position.y, 0).applyQuaternion(a.quaternion).add(a.position))); } if (S.slice) for (const z of [-1.5, 1.5]) P.push(w(V(-S.cut * TL, s * 0.8, z * s * S.cut)), w(V(-S.cut * TL, -s * 0.3, z * s * S.cut))); if (S.beta) P.push(TUN.localToWorld(V(1.85, 0.05, 0))); return P; };
const EP = { conc: [[0, 0.2, 0], [61.7, 0.6, 0], [58, 6, 0], [47.7, -1.2, 12.8], [47.7, -1.2, -12.8]], fa18: [[0, 0, 0], [17, 0, 2], [17, 0, -2], [15.5, 2.8, 2.2], [15.5, 2.8, -2.2], [11.5, 0.3, 6.2], [11.5, 0.3, -6.2]], a321: [[0, 0, 0], [44.5, 1.5, 0], [43, 7.6, 0], [26, 0.6, 17.9], [26, 0.6, -17.9]] };
const ends = id => EP[id].map(q => wp(id, ...q));
const skyP = () => { const P = S.mode === 'cmp' ? [...ends('conc'), ...ends('a321')] : ends(S.ac); for (const k in AR) if (AR[k].visible) P.push(AR[k].position.clone(), AR[k].end.clone()); return P; };
const wake = () => { const P = skyP(); if (S.mode === 'slow') P.push(V(-46, 4, 9), V(-46, 0, -9)); return P; };
const near = () => S.mode === 'strake' ? { t: [1.6, -0.5, 4.9], p: [12.5, 4.6, 3.9], k: 1.05 } : S.mode === 'lex' ? { d: [0.75, 0.75, 0.75], P: () => [wp('fa18', 3, 0.4, 0), wp('fa18', 12, 0.6, 3.4), wp('fa18', 12, 0.6, -3.4), wp('fa18', 14, 2.2, 2)] } : { d: [-0.7, 0.55, 0.8], P: () => [wp('conc', 12, 0, 0), wp('conc', 47, -1, 12.8), wp('conc', 47, -1, -12.8), wp('conc', 60, 2, 0)] };
const VIEWS = {
  tun: {
    all: ['Whole wing', 'All', () => ({ d: [-0.62, 0.72, 0.85], P: tunP(0.25) })], top: ['From above', 'Top', () => ({ d: [-0.05, 1, 0.001], P: tunP(0.35) })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.24, 0.0], P: tunP(0) })],
    side: ['From the side', 'Side', () => ({ d: [-0.06, 0.12, 1], P: tunP(0.7) })], nose: ['From the front', 'Front', () => ({ d: [1, 0.75, 0.35], P: tunP(0) })],
  },
  sky: {
    all: ['Whole aircraft', 'All', () => ({ d: S.mode === 'cmp' ? [0.75, 0.42, 0.9] : S.mode === 'lex' ? [0.52, 0.62, 0.85] : [0.55, 0.55, 0.95], P: wake })], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.0001], P: S.mode === 'plan' ? skyP : wake })], front: ['From the front', 'Front', () => ({ cmp: { t: [0, 8, 0], p: [175, 16, 14], k: 1.3 }, lex: { t: [-1, 0.4, 0], p: [27, 3, 3], k: 1.3 }, strake: { t: [0, 1, 0], p: [92, 5, 9], k: 1.3 } })[S.mode] || { t: [-4, 1, 0], p: [92, 5, 11], k: 1.1 }],
    side: ['From the side', 'Side', () => ({ d: [-0.10, 0.10, 1], P: wake })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.40, 0.12], P: skyP })], near: ['Close up', 'Close', near],
  },
  rwy: {
    side: ['From the side', 'Side', () => ({ d: [0.10, 0.07, 1], P: rwyP })], all: ['Whole aircraft', 'All', () => ({ d: [0.8, 0.28, 0.75], P: rwyP })], front: ['From the front', 'Front', () => ({ d: [1, 0.10, 0.05], P: rwyP })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.22, 0.25], P: rwyP })],
  },
};
// über der Piste: Flugzeug und Boden im Bild, beim Landen vom höchsten bis zum tiefsten Punkt
const rwyP = () => { const P = ends('conc'); const lo = S.land ? 0 : RW.h, up = S.land ? 40 - RW.h : 0; return [...P.map(p => p.clone().add(V(0, up * 0.5, 0))), ...P.map(p => p.clone().add(V(0, lo - RW.h, 0))), V(P[1].x, 0, 0), V(P[0].x, 0, 0), ...(AR.L.visible ? [AR.L.end.clone()] : []), ...(AR.e.visible ? [AR.e.end.clone()] : [])]; };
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
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.place) return; seg._k = S.place; seg.innerHTML = Object.entries(VIEWS[S.place]).map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
function camPose(id) { const v = VIEWS[S.place][id][2](); if (v.P) return fitCam(v.d, v.P()); const t = V(...v.t), p = V(...v.p), f = Math.max(1, v.k / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; shadowBox(); const p = S.place, b = p === 'tun' ? 1 : bodyL(), [mi, ma, ne] = p === 'tun' ? [0.7, 9, 0.05] : [b * 0.12, b * 6, Math.max(0.03, b * 0.012)];
  controls.minDistance = mi; controls.maxDistance = ma; controls.maxPolarAngle = p === 'tun' ? Math.PI * 0.62 : p === 'rwy' ? Math.PI * 0.497 : Math.PI; camera.near = ne; camera.far = p === 'tun' ? 90 : p === 'rwy' ? 9000 : 6000; camera.updateProjectionMatrix(); const c = camPose(id);
  if (p === 'rwy' && c.p.y < 2.2) c.p.y = 2.2;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  if (LES) LES.refresh(); changed(); go.free = false;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), md = (m, f) => () => S.place === 'sky' && m.includes(S.mode) && (!f || f()), OCB = '#2f9bff', RED = '#e0364b';
const inW = (x, y, z) => TWB.localToWorld(V(-x, z, y)), coreT = (u, sd, dz) => { const W = TB.F.at(u * TL).W[sd > 0 ? 0 : 1]; return inW(u * TL, W[0], W[1] + (dz || 0)); }, xbT = sd => TB.d[sd > 0 ? 'r' : 'l'].xb;
const burstP = (id, F, map, sd, xb, len) => { const x = xb * len, W = F.at(x).W[sd > 0 ? 0 : 1], q = map(x, W[0], W[1]); return FLEET[id].body.localToWorld(V(...q)); };
label('Leading-edge vortex', '', OCB, () => S.slice ? coreT(S.cut, 1, 0.06) : coreT(Math.min(0.62, 0.8 * xbT(1)), 1, 0.03), at('tun', () => TB.F && S.al >= 8 && !(S.round && TB.d.r.xo > 0.5) && xbT(1) > 0.35 && !S.forces), 2);
label('Low pressure', 'dark blue on the wing', '#1b3fd0', () => coreT(0.62, -1, -0.02), at('tun', () => TB.F && S.suc && !S.slice && !S.beta && S.al >= 14 && xbT(-1) > 0.95 && !S.forces), 3);
label('High pressure below', '', '#ff8a1f', () => inW(S.cut * TL, -0.25 * TL * S.cut * 0.466, -0.10), at('tun', () => S.slice && S.al >= 4), 3);
label('Vortex burst', '', RED, () => coreT(clamp(xbT(1), 0.08, 1.15), 1, 0.05), at('tun', () => TB.F && xbT(1) < 1.12 && !S.free), 1);
label('Vortex starts here', '', '#e09a1c', () => inW(clamp(TB.d.r.xo, 0, 1) * TL, sT(clamp(TB.d.r.xo, 0, 1) * TL), 0.02), at('tun', () => TB.d && S.round && TB.d.r.xo > 0.04 && TB.d.r.xo < 1), 1);
const tipT = k => () => { const a = AT[k]; return TUN.localToWorld(V(0, a.userData.hd.position.y + 0.02, 0).applyQuaternion(a.quaternion).add(a.position)); };
label('Lift', '', CC.lift, tipT('L'), at('tun', () => S.forces), 1); label('Total force', '', '#9aa7b8', tipT('N'), at('tun', () => S.forces), 2); label('Drag', '', CC.drag, tipT('D'), at('tun', () => S.forces), 1);
label('Wind from the right', '', '#9fd3ff', () => TUN.localToWorld(V(1.7, 0.07, 0)), at('tun', () => S.beta > 0), 2);
label('Curved edge', '', OC.edge, () => wp('conc', 41, 0.6, 11.4), md(['plan'], () => S.vap === 0), 1); label('Straight delta', '', OC.dim, () => wp('conc', 30, 0.6, -6.7), md(['plan'], () => S.vap === 0), 2);
label('Leading-edge vortex', '', OCB, () => { const F = VX.conc.F, W = F.at(24).W[0]; return FLEET.conc.body.localToWorld(V(...mapC(24, W[0], W[1] + 0.6))); }, md(['slow'], () => VX.conc && VX.conc.F && SK.al > 6.5 && S.smoke && !S.forces), 2);
label('Drooped nose', '', '#e09a1c', () => wp('conc', 3, 1.0, 0), md(['slow'], () => S.view !== 'top' && S.view !== 'rear' && noseOf(SK.al || 0) > 0), 3);
label('Lift', '', CC.lift, () => AR.L.end.clone(), md(['slow'], () => AR.L.visible), 1); label('Weight', '', '#9aa7b8', () => AR.W.end.clone(), md(['slow'], () => AR.W.visible), 2); label('Drag', '', CC.drag, () => AR.D.end.clone(), md(['slow'], () => AR.D.visible), 1); label('Thrust', '', '#f2a516', () => AR.F.end.clone(), md(['slow'], () => AR.F.visible), 1);
label('LEX', '', '#d6246e', () => wp('fa18', 6.6, 0.45, -1.1), md(['lex'], () => S.view !== 'side'), 2);
label('LEX vortex', '', OCB, () => { const c = coreF(8.2, 1); return FLEET.fa18.body.localToWorld(V(...mapF(8.2, c[0], c[1] + 0.25))); }, md(['lex'], () => SK.aoa >= 11 && DL.fxBurst(SK.aoa) > 12.2 && (S.smoke || S.vap > 0)), 2);
label('Vortex burst', '', RED, () => { const x = DL.fxBurst(SK.aoa) - FX.x0, c = coreF(x, 1); return FLEET.fa18.body.localToWorld(V(...mapF(x, c[0], c[1] + 0.3))); }, md(['lex'], () => DL.fxBurst(SK.aoa) < 17 && S.smoke), 1);
label('Fins', '', '#d6246e', () => wp('fa18', 14.7, 2.5, 2.1), md(['lex'], () => S.view === 'side' || S.view === 'rear'), 2);
label('Nacelle strake', '', '#d6246e', () => wp('a321', 15.7, -0.78, 4.6), md(['strake'], () => S.strk > 0), 1); label('Strake vortex', '', OCB, () => { const p = STR.path.getPointAt(0.55); return FLEET.a321.body.localToWorld(p.clone().add(V(0, 0.4, 0))); }, md(['strake'], () => S.strk > 0), 2);
label('Separated flow', 'behind the engine', RED, () => wp('a321', 22.5, 0.1, 5), md(['strake'], () => !S.strk), 1);
label('Concorde', 'vortex lift, 165 kt', '#d6246e', () => wp('conc', 30, 7, 0), md(['cmp']), 1); label('A321neo', 'slats and flaps, 140 kt', CC.eff, () => wp('a321', 22, 8.5, 0), md(['cmp']), 1);
label('More lift', '', CC.lift, () => AR.L.end.clone(), at('rwy', () => RW.g && RW.g.m > 0.12), 1); label('Extra lift at the rear', 'pushes the nose down', '#f2a516', () => AR.e.end.clone(), at('rwy', () => RW.g && RW.g.m > 0.12), 2); label('Elevons up', 'the pilot pulls', '#d6246e', () => wp('conc', 47, -1.2, 9), at('rwy', () => RW.g && RW.g.m > 0.4 && S.view !== 'side'), 3);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, v = k => lesVal(k);
function hudHtml() {
  if (S.place === 'tun') { const r = tunR(); if (S.free) return ['Free to roll', row('Bank angle', f0(Math.abs(TB.z.p / DEG)) + '° ' + (TB.z.p > 0.01 ? 'right' : TB.z.p < -0.01 ? 'left' : '')) + row('Angle of attack', v('al')) + row('Sweep', v('sw'))]; if (S.beta) { const d = TB.d, f = q => q.xb >= 1.005 ? 'whole' : 'bursts at ' + pct(clamp(q.xb, 0, 1)); return ['Sideslip ' + f0(S.beta) + '°', row('Angle of attack', v('al')) + row('Left vortex', f(d.l), d.l.xb < 1) + row('Right vortex', f(d.r), d.r.xb < 1)]; } if (S.task === 'sweep' || S.task === 'max') return ['Task', row('Angle of attack', v('al')) + row('Sweep', v('sw'))]; return ['Delta wing, ' + S.sw + '° sweep', row('Angle of attack', v('al')) + row('Lift coefficient', v('cl')) + row('From the vortices', v('cvp')) + (S.forces ? row('Lift / drag', v('ld')) : '') + row('Vortex bursts', r.xb >= 1.005 ? 'behind the wing' : r.xb <= 0.02 ? 'at the nose' : 'at ' + pct(r.xb), r.xb < 1, true)]; }
  if (S.place === 'rwy') return ['Concorde, landing', row('Wheels above runway', v('ht')) + row('Lift', v('gl')) + row('Pitch attitude', '11°', false, true)];
  if (S.mode === 'slow') { const r = slowR(); return ['Concorde, ' + S.mass + ' t', row('Speed', S.kt + ' kt') + (S.task ? '' : row('Angle of attack', r.ok ? v('cal') : 'no flight', r.al > DL.CO.shaker)) + row('From the vortices', r.ok ? v('cvc') : '', false, true) + (S.task ? '' : row('Thrust needed', v('cdn')))]; }
  if (S.mode === 'plan') return ['Concorde', row('Sweep at the front', 'about 75°') + row('Sweep further out', 'about 57°') + row('Span', '25.6 m') + row('Wing area', '358 m²', false, true)];
  if (S.mode === 'lex') return ['F/A-18C', row('Angle of attack', S.aoa + '°') + row('Burst point', S.aoa < 10 ? 'no vortex' : v('fbu'), S.aoa > 22) + row('Lift with LEX', f2(DL.fxCL(S.aoa, true)), false, true) + row('Lift without LEX', f2(DL.fxCL(S.aoa, false)), false, true)];
  if (S.mode === 'strake') return ['A321neo, slow flight', row('Nacelle strake', S.strk ? 'on' : 'removed', !S.strk) + row('Flow behind engine', S.strk ? 'attached' : 'separated', !S.strk)];
  return ['', ''];
}
const callEl = $('#call');
function callNow() {
  if (S.place === 'tun') {
    const r = tunR(); if (S.task) return null; if (S.free) return DL.rockAmp(S.sw, S.al) > 3 ? ['amber', 'Wing rock', 'It rolls left and right by itself'] : ['green', 'The rolling dies out', ''];
    if (S.beta) { const d = DL.slip(S.sw, S.al, S.beta, S.round); return d.roll > 0.004 ? ['red', 'Rolls right, into the wind', 'The right vortex has burst'] : d.roll < -0.004 ? ['blue', 'Rolls left, away from the wind', 'Stable in roll'] : ['amber', 'Hardly any roll', '']; }
    if (S.round && r.xo > 0.95) return ['green', 'No vortex yet', 'The flow follows the round edge']; if (S.al > DL.best(S.sw).al + 1) return ['red', 'Stalled', 'The lift goes down']; if (r.xb < 1) return ['amber', 'Vortices burst', 'Weaker suction behind the burst']; return S.al < 7 ? ['green', 'Small angle', 'Weak vortices'] : ['blue', 'Vortex lift', 'Vortices whole over the wing'];
  }
  if (S.place === 'rwy') return RW.h <= 0.05 ? ['green', 'Touchdown', ''] : RW.h < 20 ? ['blue', 'Ground effect', 'More lift, the nose wants to go down'] : ['green', 'Free air', S.land ? 'Descending' : 'Hardly any ground effect'];
  if (S.mode === 'slow') { const r = slowR(); return !r.ok ? ['red', 'Too slow', 'The wing cannot carry this mass'] : r.al > DL.CO.shaker + 0.05 ? ['red', 'Stick shaker', 'Angle of attack too large'] : r.al > 6.5 ? ['blue', 'Vortex lift', ''] : ['green', 'Small angle', 'Weak vortices']; }
  if (S.mode === 'lex') return S.aoa < 10 ? ['green', 'Small angle', 'Hardly any vortex'] : S.aoa <= 22 ? ['blue', 'Vortices whole', S.task ? '' : 'They burst behind the fins'] : S.aoa <= 35 ? ['amber', 'Fin buffet', 'Burst in front of the fins'] : ['red', 'Burst far forward', 'The wing loses lift'];
  if (S.mode === 'strake') return S.strk ? ['blue', 'Flow stays attached', ''] : ['red', 'Flow separates', 'Behind the engine']; return null;
}
function updCall() { const c = callNow(), k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone'); }
// kleines Diagramm in der Wertekarte
const CHART = { cl: drawCL, bu: drawBurst, suc: drawSuc, rock: drawRock, th: drawThrust, lex: drawLex, gr: drawGround };
function chartKey() { if (S.place === 'tun') return S.free ? 'rock' : S.chart || (S.slice ? 'suc' : S.beta || S.forces ? '' : 'cl'); if (S.place === 'rwy') return 'gr'; return S.task ? '' : { slow: 'th', lex: 'lex' }[S.mode] || ''; }

/* ---------- Bedienung ---------- */
const setOut = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('#lessons')) act(b.dataset.act); });
let slT = 0; const slide = (k, e) => { const x = +e.target.value; if (HOME[k]) toHome(HOME[k]); S[k] = x; if (k === 'al') S.play = false; if (k === 'h') S.land = false; if (k === 'beta' && x) S.free = false; if (k === 'cut') S.slice = true; S.fb = ''; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } };
const SLD = ['al', 'sw', 'beta', 'cut', 'aoa', 'kt', 'mass', 'h']; for (const k of SLD) { const e = $('#' + k + 'Sl'); e.addEventListener('input', q => slide(k, q)); e.addEventListener('change', () => { if (k === 'sw') go(S.view); syncUi(); }); }
$('#taSl').addEventListener('input', e => { const q = taskNow(); if (q) slide(q.k, e); }); $('#taSl').addEventListener('change', () => syncUi());
const TG = [['smoke', 'smoke'], ['smokeb', 'smoke'], ['smokec', 'smoke'], ['suc', 'suc'], ['slice', 'slice'], ['forces', 'forces'], ['forcesb', 'forces'], ['free', 'free'], ['gear', 'gear'], ['vap', 'vap'], ['vapb', 'vap'], ['vapc', 'vap']]; for (const [id, k] of TG) $('#' + id + 'Sw').addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
const BOX = { cut: () => S.slice, lex: () => inPl('lex'), strake: () => inPl('strake'), vap: () => inPl('lex'), slow: () => inPl('slow'), rwy: () => S.place === 'rwy', task: () => !!S.task };
const outsAl = () => { if (!$('#alSl').matches(':active')) $('#alSl').value = S.al; setOut('#alOut', dg(S.al) + (S.play ? ', rising' : '')); };
function syncUi() {
  buildViews(); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); }); $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons')) b.setAttribute('aria-pressed', lesActive(b.dataset.act)); });
  for (const k of SLD) { const e = $('#' + k + 'Sl'); if (!e.matches(':active')) e.value = S[k]; } for (const [id, k] of TG) $('#' + id + 'Sw').checked = !!S[k]; outsAl();
  setOut('#swOut', S.sw + '°'); setOut('#betaOut', S.beta + '°'); setOut('#cutOut', S.cut > 1.001 ? 'behind the wing' : pct(S.cut) + ' of the length'); setOut('#aoaOut', S.aoa + '°'); setOut('#ktOut', S.kt + ' kt'); setOut('#massOut', S.mass + ' t'); setOut('#hOut', f0(S.h) + ' m');
  { const h = Object.entries(TASKS).map(([k, q]) => `<button type="button" class="ev${S.task === k ? ' now' : ''}" data-act="task:${k}"><span>${DONE[k] ? '✓' : '○'}</span><b>${q.t}</b></button>`).join(''), e = $('#taskL'); if (e._h !== h) { e._h = h; e.innerHTML = h; } const q = taskNow(); if (q) { setOut('#taskD', q.d); setOut('#taN', q.n); const s = $('#taSl'); s.min = q.r[0]; s.max = q.r[1]; s.step = q.r[2]; if (!s.matches(':active')) s.value = S[q.k]; setOut('#taOut', q.k === 'kt' ? S.kt + ' kt' : dg(S[q.k])); const f = $('#taskF'); f.hidden = !S.fb; f.className = 'fb ' + S.fb; if (S.fb) setOut('#taskF', S.fbt); } }
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Vortex starts', 'sharp edge, from about 5°'], ['Burst at trailing edge, 65° sweep', '19.5°'], ['Burst at trailing edge, 75° sweep', '36°'], ['Highest lift, 65° sweep', 'about 31°'], ['Concorde on approach', 'about 14° angle of attack'], ['Concorde stick shaker', '16.5°']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const sunV = V(0, 0, 0);
function placeAll(dt) {
  FL.t.value += dt; if (S.place === 'tun') { keyL.position.set(4, 13, 6); keyL.target.position.set(0, 2.4, 0); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; placeTun(dt); if (S.free && dt) { ROLL.push([FL.t.value, TB.z.p / DEG]); while (ROLL.length && ROLL[0][0] < FL.t.value - 12.5) ROLL.shift(); } return; }
  const r = keyL.shadow.camera.right; if (S.place === 'sky') placeSky(dt); else placeRwy(dt); if (S.place === 'rwy') { const y = Math.round(RW.h); if (placeAll.y !== y) { placeAll.y = y; shadows(); } }
  CLOUDS.step(dt, 0, S.mode === 'lex' ? 70 : 90); sunV.copy(SUN); const m = S.place === 'rwy' ? 0.35 : 1; keyL.position.copy(sunV).multiplyScalar(r * 3 + 20); keyL.position.y *= S.place === 'rwy' ? 1.2 : 1; keyL.target.position.set(0, 0, 0); void m; hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
const PCV = [['#clCv', drawCL], ['#buCv', drawBurst], ['#lxCv', drawLex], ['#thCv', drawThrust], ['#grCv', drawGround]];
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of PCV) { const e = $(id); if (e.offsetParent !== null) f(chartBase(e)); } $$('#lessons canvas[data-ch]').forEach(e => { if (e.offsetParent !== null) CHART[e.dataset.ch](chartBase(e)); }); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; if (S.play) outsAl(); if (S.land) { setOut('#hOut', f0(S.h) + ' m'); $('#hSl').value = S.h; } const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); const D = phone() ? null : CHART[chartKey()]; tc.hidden = !D; if (D) D(small(tc)); refit(); }   // am Handy ist neben der Karte kein Platz für das Diagramm
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.DWV.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { tunnel: () => { if (S.place !== 'tun' || S.task) { S.task = ''; Object.assign(S, DEF()); snap(); setPlace('tun', 'all'); } }, craft: () => { S.task = ''; if (S.place !== 'sky' || S.mode === 'slow') toSky('lex'); }, slow: () => { S.task = ''; if (S.place !== 'rwy') toSky('slow'); }, tasks: () => { if (!S.task) startTask(Object.keys(TASKS).find(k => !DONE[k]) || 'max'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
setPlace('tun', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
