// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on; setPlace.on = 1; S.place = p; const hall = p === 'tun'; HALL.visible = TUN.visible = hall; SKY.visible = !hall; CLOUDS.g.visible = p === 'sky'; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  placeOff(); if (hall) hideAll([]); shadowBox(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function shadowBox() { const p = S.place, r = p === 'tun' ? 7 : p === 'cmp' ? 95 : Math.max(5, SIZE(S.ac) * 0.62), c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: p === 'tun' ? 60 : r * 6 + 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } oder { t: Ziel, p: Ort, k: Faktor für schmale Bilder } ---------- */
// Eckpunkte eines Flugzeugs: Nase, Heck, Flügelspitzen, Leitwerk
const ends = (id, wv) => { const a = PL.AC[id], L = LEN[id], w = id === 'f14' ? PL.f14Wing(S.place === 'sky' ? S.sw : 20) : a.w, q = w[w.length - 1], n = L[1], h = a.ref[1], P = [wv(n, h, 0), wv(n + L[0], h, 0), wv(n + L[0] * 0.96, h + L[0] * (id === 'b2' ? 0.02 : 0.14), 0)]; for (const s of [1, -1]) P.push(wv(q[1], q[3], s * q[0]), wv(q[1] + q[2], q[3], s * q[0]), wv(n + L[0] * 0.97, h, s * a.b * (id === 'b2' ? 0 : 0.17))); if (id === 'lez') for (const s of [1, -1]) P.push(wv(5.3, 1.75, s * 4), wv(5.1, 0.1, s * 4)); return P; };
const skyP = () => { const id = S.ac, P = ends(id, (x, y, z) => wp(id, x, y, z)), m = S.mode; for (const k in AR) if (AR[k].visible) P.push(AR[k].position.clone(), AR[k].end.clone()); if (m === 'dim' || (m === 'plain' && id === 'f14')) { const q = an('span'), h = id === 'f14' ? PL.f14Span(S.sw) / 2 : PL.AC[id].b / 2; for (const s of [1, -1]) P.push(q.clone().setZ(s * h)); } if (m === 'comp') P.push(an('v')); if (m === 'can') P.push(wp(id, 2.9, 2.4, 0)); if (m === 'deep') P.push(wp(id, LEN[id][0] * 1.12, 2, 0)); return P; };
const cmpP = ids => ids.flatMap(id => { const o = CMPO[id], r = PL.AC[id].ref; return [...ends(id, (x, y, z) => V(o.x + (r[0] - x - midX(id)) * o.k, (y - r[1]) * o.k, o.z + z * o.k)), V(o.x - LEN[id][0] * o.k * 0.5 - 13, 0, o.z)]; });
const tunP = k => () => { const w = TB.w, q = w.chains[0], e = q[q.length - 1], o = q[0], P = []; for (const s of [1, -1]) P.push(V(-e.le, 2.95, s * w.h), V(-(e.le + e.c), 2.75, s * w.h)); P.push(V(-o.le, 3.05, 0), V(-(o.le + o.c), 2.7, 0), V(-o.le - 0.2, 3.35 + (S.moment ? 0.55 : 0), 0)); if (S.moment) P.push(V(0.95, 3.3, 0)); if (k) P.push(V(-(o.le + o.c) - k, 3.0, 0)); return P; };
const VIEWS = {
  tun: {
    all: ['Whole wing', 'All', () => ({ d: [-3.4, 3.2, 3.9], P: tunP(0.6) })], top: ['From above', 'Top', () => ({ d: [-0.1, 1, 0.001], P: tunP(0.8) })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.30, 0.16], P: tunP(0) })],
    tip: ['Right wing', 'Right', () => { const h = TB.w.h, q = cutC(TB.w.chains[0], 0.6, 0.604, h)[0]; return { t: [-(q.le + q.c * 0.6), 2.98, h * 0.6], p: [-(q.le + q.c * 0.6) - 1.6, 4.7, h * 0.6 + 1.9], k: 1.2 }; }], side: ['From the side', 'Side', () => ({ d: [-0.05, 0.12, 1], P: tunP(1.4) })],
  },
  sky: {
    all: ['Whole aircraft', 'All', () => ({ d: S.ac === 'b2' ? [-0.62, 0.78, -0.75] : [0.72, 0.72, 1.05], P: skyP })], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.0001], P: skyP })], front: ['From the front', 'Front', () => ({ d: [1, 0.035, 0.01], P: skyP })],
    side: ['From the side', 'Side', () => ({ d: [-0.13, 0.1, 1], P: skyP })], rear: ['From behind', 'Rear', () => ({ d: [-1, S.mode === 'slip' ? 0.62 : 0.4, 0.001], P: skyP })],
    tail: ['Trailing edge', 'Rear edge', () => { const s = SIZE(S.ac), x = midX(S.ac); return S.ac === 'b2' ? { t: [-5.6, 0, -17.5], p: [-20, 5.5, -26], k: 1.35 } : S.ac === 'conc' ? { d: [-37, 15, 22], P: () => { const P = []; for (const s of [1, -1]) P.push(wp('conc', 47, 3.4, 12.8 * s), wp('conc', 30, 4, 5 * s)); P.push(wp('conc', 61, 6, 0), wp('conc', 31, 5, 0)); for (const k in AR) if (AR[k].visible) P.push(AR[k].end.clone()); return P; } } : { t: [x - s * 0.25, 0, 0], p: [x - s * 0.95, s * 0.35, s * 0.45], k: 1.35 }; }],
  },
  cmp: {
    all: ['All eight', 'All', () => ({ d: [-0.7, 0.9, 0.0001], P: () => cmpP(CMP) })], top: ['From above', 'Top', () => ({ d: [-0.01, 1, 0.0001], P: () => cmpP(CMP) })],
    one: ['Chosen aircraft', 'One', () => ({ d: [0.6, 0.95, 0.95], P: () => cmpP([S.pick || 'a321']) })],
  },
};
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
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; if (id === 'one' && !S.pick) S.pick = 'a321'; shadowBox(); const c = camPose(id), p = S.place, b = p === 'sky' ? SIZE(S.ac) : 1;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const [mi, ma, ne] = p === 'tun' ? [0.7, 14, 0.05] : p === 'cmp' ? [10, 460, 1] : [b * 0.12, b * 6, Math.max(0.03, b * 0.012)]; controls.minDistance = mi; controls.maxDistance = ma; if (LES) LES.refresh(); controls.maxPolarAngle = p === 'tun' ? Math.PI * 0.62 : Math.PI; camera.near = ne; camera.far = p === 'tun' ? 90 : 6000; camera.updateProjectionMatrix(); changed();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; go.free = false; return; }
  go.free = false;
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), tg = v => TUN.localToWorld(v.clone()), inTW = (x, y, z) => TW.localToWorld(V(x, y, z)), chordAt = t => cutC(TB.w.chains[0], t, t + 0.004, TB.w.h)[0], an = k => FLEET[S.ac].body.localToWorld(AN[k].clone()), md = (m, f) => () => S.place === 'sky' && m.includes(S.mode) && (!f || f()) && FLEET[S.ac];
const tipOf = k => AR[k].end.clone(), sz = () => SIZE(S.ac), HDL = { x: 1 };
const lbStall = label('Stall starts here', '', '#e0364b', () => { const t = clamp(first().t, 0.08, 0.93), q = chordAt(t); return inTW(-(q.le + q.c * 0.85), q.c * 0.05, q.s); }, at('tun', () => S.shape !== 'delta' && S.shape !== 'ell' && first() && S.al >= first().al - 0.6), 2); void lbStall;
label('Lift moves forward', 'grey pin: before the stall', CC.lift, () => tg(TB.cp).add(V(0, 0.05 + 0.75 * TB.CL, 0)), at('tun', () => S.moment && TB.dcp > 0.025), 3);
const lbCp = label('Centre of pressure', '', CC.lift, () => tg(TB.cp).add(V(0, 0.05 + 0.75 * TB.CL, 0)), at('tun', () => S.moment && S.shape !== 'delta' && TB.dcp <= 0.025), 4); void lbCp;
label('Nose goes up', '', '#e0364b', () => TUN.localToWorld(V(0.62, 0.8, 0)), at('tun', () => MOM.visible && TB.dcp > 0.025), 1); label('Nose goes down', '', '#16a34a', () => TUN.localToWorld(V(0.72, 0.5, 0)), at('tun', () => MOM.visible && TB.dcp < -0.025), 1);
label('Leading-edge vortex', '', CC.lo, () => { const w = TB.w; return inTW(-(TB.w.chains[0][0].le + TB.w.chains[0][0].c * 0.72), 0.24, w.h * 0.52); }, at('tun', () => S.shape === 'delta' && S.al > 8), 1);
label('Vortices burst', 'the lift falls', '#e0364b', () => inTW(-(TB.w.chains[0][0].le + TB.w.chains[0][0].c * 0.95), 0.25, -TB.w.h * 0.6), at('tun', () => S.shape === 'delta' && PL.delta(S.al).burst > 0.3), 1);
for (const [k, n, sm, t] of [['fence', 'Fence', '', 0.55], ['wash', 'Washout', 'tip at a smaller angle', 0.97], ['saw', 'Sawtooth', '', 0.55], ['slat', 'Slat', '', 0.75]]) label(n, sm, '#d6246e', () => { const q = chordAt(t); return inTW(-(q.le + q.c * 0.02), 0.09, q.s); }, at('tun', () => fixNow() === k), 1);
label('Span', '', OC.dim, () => an('span'), md(['dim']), 1); label('Root chord', '', OC.mac, () => an('root'), md(['dim']), 2); label('Tip chord', '', OC.mac, () => an('tip'), md(['dim'], () => S.ac !== 'conc' && S.ac !== 'spit'), 2); label('Wing area', 'also inside the fuselage', OC.area, () => an('area'), md(['dim']), 3);
label('MAC', '', OC.mac, () => an('mac'), md(['mac']), 1); label('25 % MAC', '', OC.dim, () => an('q'), md(['mac']), 2); label('Quarter-chord line', '', OC.qc, () => an('qc'), md(['mac', 'sweep']), 3);
label('Sweep angle', '', OC.mac, () => an('sw'), md(['sweep'], () => Math.abs(swNow()) > 0.5), 1); label('Lateral axis', '', OC.dim, () => an('lat'), md(['sweep']), 2);
const lbDih = label('Dihedral', '', OC.mac, () => an('dih'), md(['dih']), 1); label('Lateral axis', '', OC.dim, () => an('hor'), md(['dih']), 2);
const lbV = label('Free stream', '', '#dfe8f2', () => an('v'), md(['comp']), 1), lbN = label('Normal to the wing', '', OC.qc, () => an('vn'), md(['comp']), 1); label('Along the span', 'makes no lift', OC.dim, () => an('vp'), md(['comp'], () => Math.abs(swNow()) > 5), 2);
label('Span now', '', OC.dim, () => an('span'), md(['plain'], () => S.ac === 'f14'), 1);
label('Leading-edge vortex', '', CC.lo, () => { const a = SKYP.th * DEG; return V(-13 * Math.cos(a), -13 * Math.sin(a) + 1.6, 8.5); }, md(['vortex'], () => S.aoa > 7), 2); label('Nose down for the view', '', '#e09a1c', () => wp('conc', 3, 6.4, 0), md(['vortex'], () => S.aoa > 7), 1);
label('Elevons', '', '#e09a1c', () => wp('conc', 46.4, 4.4, 8.5), md(['elev']), 1); label('Lift', '', CC.lift, () => tipOf('lw'), md(['elev']), 2);
label('Lift of the wing', '', CC.lift, () => tipOf('lw'), md(['trim']), 1); label('Weight', 'at the centre of gravity', '#9aa7b8', () => tipOf('wt').add(V(0, -sz() * 0.0, 0)), md(['trim']), 2); const lbT = label('Tailplane', '', '#e09a1c', () => tipOf('lt').add(V(0, -sz() * 0.075, 0)), md(['trim'], () => S.ac !== 'lez'), 1), lbC = label('Canard', '', '#e09a1c', () => tipOf('lt'), md(['trim'], () => S.ac === 'lez'), 1);
const lbCan = label('Canard', '', '#e09a1c', () => wp('lez', 0.55, 1.0, 1.7), md(['can']), 1), lbMw = label('Main wing', '', CC.lift, () => wp('lez', 3.6, 1.35, 2.9), md(['can']), 2);
label('Wake of the stalled wing', '', '#ff9a6a', () => { const G = PL.geo(PL.AC[S.ac].w), p = wp(S.ac, G.f(5)[0] + G.f(5)[1], 0, 3); p.x -= sz() * 0.20; p.y += sz() * 0.03; return p; }, md(['deep'], () => PL.wakeHit(S.ac, S.aoa).st > 0.2), 2); label('Tailplane', '', '#e09a1c', () => S.ac === 'crj9' ? wp('crj9', 34.8, 6.7, 3) : wp('a321', 41.6, 1.6, 5.5), md(['deep']), 1);
label('More lift', '', CC.lift, () => tipOf('rw'), md(['slip'], () => S.beta > 0), 1); label('Less lift', '', CC.lift, () => tipOf('lw'), md(['slip'], () => S.beta > 0), 2); label('Wind from the right', '', '#9fd3ff', () => AR.w3.position.clone(), md(['slip'], () => S.beta > 0), 3);
label('Drag rudder open', 'pulls this wing back', '#d6246e', () => wp('b2', 16.5, 1.4, -19.2), md(['wing'], () => S.yawr > 0.1), 1);
for (const id of CMP) label(PL.AC[id].s, PL.AC[id].form, id === 'conc' || id === 'b2' ? OC.mac : CC.eff, () => { const o = CMPO[id]; return V(o.x - (LEN[id][0] * o.k * 0.5 + 13), 0, o.z); }, at('cmp', () => S.view !== 'one'), 1).d.classList.add('fam');
function relabel() {                                                       // Schilder mit wechselndem Text
  if (S.place !== 'sky') return; const w = SKYP; if (S.mode === 'dih') { const a = PL.AC[S.ac].dih; setLabel(lbDih, a < 0 ? 'Anhedral' : 'Dihedral', f1(Math.abs(a)) + '°'); } if (S.mode === 'comp') { setLabel(lbV, 'Free stream', 'Mach ' + f2(S.mach)); setLabel(lbN, 'Normal to the wing', 'Mach ' + lesVal('Mn')); }
  if (S.mode === 'trim') { const t = lesVal('tt'); setLabel(lbT, 'Tailplane', t); setLabel(lbC, 'Canard', t); } if (S.mode === 'can') { setLabel(lbCan, 'Canard', w.cs > 0.5 ? 'stalled' : 'flying'); setLabel(lbMw, 'Main wing', w.ws > 0.5 ? 'stalled' : 'flying'); }
}

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (S.place === 'tun') { const d = S.shape === 'delta', q = first(); return [PL.SH[S.shape].n + ' wing', row('Angle of attack', dg(S.al)) + row('Lift coefficient', f2(TB.CL || 0)) + (d ? row('From the vortices', lesVal('cv')) : row('Stalled part', lesVal('sep'), TB.st.sep > 0.1) + row('Stall starts at', q ? dg(q.al) : '', false, true) + row('Place', q ? (S.shape === 'ell' ? 'whole span' : q.t < 0.25 ? 'root' : q.t > 0.78 ? 'near the tip' : f0(q.t * 100) + PCT + ' out') : ''))]; }
  if (S.place === 'cmp') { const id = S.pick || 'a321', a = PL.AC[id]; if (S.view === 'one') return [a.n, row('Span', met(a.b)) + row('Wing area', (a.S >= 100 ? fmt(a.S) : f1(a.S)) + ' m²') + row('Aspect ratio', f1(a.ar)) + row('Shape', a.form, false, true)]; return ['Aspect ratio', CMP.slice().sort((x, y) => PL.AC[y].ar - PL.AC[x].ar).map(k => row(PL.AC[k].s, f1(PL.AC[k].ar), false, !['a321', 'conc', 'c172'].includes(k))).join('')]; }
  const n = PL.AC[S.ac].n, m = S.mode, v = lesVal;
  const T1 = { dim: () => row('Span', v('b')) + row('Wing area', v('S')) + row('Aspect ratio', v('ar')) + row('Mean chord', v('cm'), false, true), mac: () => row('MAC', v('mac')) + row('Mean geometric chord', v('cm')), sweep: () => row('Sweep, ¼ chord', v('swg')) + (S.ac === 'f14' ? row('Leading edge', v('sw')) : ''), dih: () => row(PL.AC[S.ac].dih < 0 ? 'Anhedral' : 'Dihedral', f1(Math.abs(PL.AC[S.ac].dih)) + '°'),
    comp: () => row('Flight Mach', v('M')) + row('Normal Mach', v('Mn')) + row('Critical Mach', f2(PL.mcritReal(Math.abs(swNow()))), S.mach > PL.mcritReal(Math.abs(swNow()))), plain: () => S.ac === 'f14' ? row('Leading edge sweep', v('sw')) + row('Span', v('span')) + row('Aspect ratio', v('ar')) : '', vortex: () => row('Angle of attack', S.aoa + '°') + row('Lift coefficient', f2(PL.delta(S.aoa).CL)) + row('From the vortices', f2(PL.delta(S.aoa).v)) + row('Nose', S.aoa > 7 ? '12.5° down' : 'up', false, true),
    elev: () => row('Stick', S.elev > 0.05 ? 'pulled' : S.elev < -0.05 ? 'pushed' : 'centre') + row('Elevons', S.elev > 0.05 ? 'up' : S.elev < -0.05 ? 'down' : 'neutral') + row('Total lift, first moment', S.elev > 0.05 ? 'less' : S.elev < -0.05 ? 'more' : 'normal', false, true), trim: () => row('Wing', v('tw')) + row(PL.LAY[S.ac].t2, v('tt')) + row('CG', S.cg < 0.35 ? 'forward' : S.cg > 0.65 ? 'aft' : 'middle'),
    can: () => row('Angle of attack', v('aoan'), SKYP.ws > 0.5) + row('Canard', SKYP.cs > 0.5 ? 'stalled' : 'flying', SKYP.cs > 0.5) + row('Main wing', SKYP.ws > 0.5 ? 'stalled' : 'flying', SKYP.ws > 0.5), deep: () => { const h = PL.wakeHit(S.ac, S.aoa); return row('Angle of attack', S.aoa + '°') + row('Wing', h.st > 0.5 ? 'stalled' : h.st > 0.05 ? 'stall begins' : 'flying', h.st > 0.5) + row('Elevator effect', v('eleff'), h.hit > 0.5); },
    slip: () => row('Sideslip', S.beta + '°') + row('Left wing', v('ll')) + row('Right wing', v('lr')), wing: () => row('Span', v('b')) + row('Left drag rudder', S.yawr > 0.05 ? pct(S.yawr) : 'closed') + row('Nose goes', S.yawr > 0.05 ? 'left' : 'straight') };
  return [n, T1[m] ? T1[m]() : ''];
}
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.place === 'tun') { if (S.shape === 'delta') { const b = PL.delta(S.al).burst; c = b > 0.3 ? ['red', 'Vortices burst', 'The delta stalls'] : S.al > 8 ? ['blue', 'Vortex lift', 'Low pressure under the vortices'] : ['green', 'Small angle', 'Weak vortices']; } else { const s = TB.st.sep; c = s < 0.015 ? ['green', 'Smooth flow', ''] : TB.dcp > 0.025 ? ['red', 'Pitch-up', 'The tips have lost their lift'] : s < 0.3 ? ['amber', 'Stall begins', ''] : ['red', 'Stalled', '']; } }
  if (S.place === 'sky') {
    if (S.mode === 'comp') { const m = PL.mcritReal(Math.abs(swNow())); c = ['c172', 'lez', 'spit'].includes(S.ac) && S.mach > 0.6 ? ['amber', 'Only a thought experiment', 'This aircraft never flies so fast'] : S.mach > m + 0.004 ? ['red', 'Above the critical Mach number', 'Shock waves on the wing'] : ['green', 'Below the critical Mach number', '']; }
    if (S.mode === 'can') c = SKYP.ws > 0.5 ? ['red', 'Main wing stalled', 'The nose goes up, no recovery'] : SKYP.cs > 0.5 ? ['amber', 'Canard stalled', 'The nose drops by itself'] : ['green', 'Both wings fly', S.demo ? 'Stick comes back' : ''];
    if (S.mode === 'deep') { const h = PL.wakeHit(S.ac, S.aoa); c = h.hit > 0.5 ? ['red', 'Deep stall', 'The elevator has little effect'] : h.st > 0.15 ? ['amber', h.st > 0.5 ? 'Stalled' : 'Stall begins', 'The tail still works, push'] : ['green', 'Normal flight', 'The tail is in clean air']; }
    if (S.mode === 'slip') c = S.beta > 0 ? ['blue', 'Rolls left', 'Away from the wind'] : ['green', 'No sideslip', 'Equal lift on both sides'];
    if (S.mode === 'elev') c = S.elev > 0.05 ? ['amber', 'Nose goes up', 'Elevons push the tail down'] : S.elev < -0.05 ? ['amber', 'Nose goes down', 'Elevons push the tail up'] : ['green', 'Balanced', ''];
    if (S.mode === 'plain' && S.ac === 'f14') c = S.sw < 30 ? ['green', 'Slow flight', 'Take-off, landing, tight turns'] : S.sw > 60 ? ['blue', 'Fast flight', 'Low drag above Mach 1'] : ['amber', 'In between', 'High subsonic speed'];
  }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = NUM.map(k => ['#' + k + 'Sl', k]);
let slT = 0; for (const [id, k] of SL) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'al') S.play = false; if (k === 'sw') S.mode = S.ac === 'f14' && S.mode === 'dim' ? 'dim' : S.mode; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } }), $(id).addEventListener('change', () => syncUi());
const TG = [['#smBtn', 'smoke'], ['#wkBtn', 'wake'], ['#moBtn', 'moment']]; for (const [id, k] of TG) $(id).addEventListener('change', e => { S[k] = e.target.checked; TB.al = null; changed(); syncUi(); });
const BOX = { fix: () => S.shape === 'swept', local: () => S.shape !== 'delta', sw: () => S.ac === 'f14', mach: () => S.mode === 'comp', cg: () => S.mode === 'trim', can: () => S.mode === 'can', elev: () => S.mode === 'elev', aoa: () => S.mode === 'vortex' || S.mode === 'deep', delta: () => S.mode === 'vortex', beta: () => S.mode === 'slip', yawr: () => S.mode === 'wing' };
function outs() { if (!$('#alSl').matches(':active')) $('#alSl').value = S.al; setOut('#alOut', S.play ? dg(S.al) + ', rising' : dg(S.al)); }
function syncUi() {
  buildViews(); const sv = (id, v) => { if (!$(id).matches(':active')) $(id).value = v; }; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); });
  $('#alSl').max = S.shape === 'delta' ? 40 : 26; for (const [id, k] of SL) sv(id, S[k]); for (const [id, k] of TG) $(id).checked = S[k]; outs();
  setOut('#machOut', f2(S.mach)); setOut('#swOut', S.sw + '°'); setOut('#betaOut', S.beta + '°'); setOut('#aoaOut', S.aoa + '°'); setOut('#cgOut', S.cg < 0.05 ? 'forward limit' : S.cg > 0.95 ? 'aft limit' : S.cg < 0.35 ? 'forward' : S.cg > 0.65 ? 'aft' : 'middle'); setOut('#elevOut', S.elev > 0.05 ? 'pulled' : S.elev < -0.05 ? 'pushed' : 'centre'); setOut('#yawrOut', S.yawr > 0.05 ? pct(S.yawr) : 'closed');
  { const a = PL.AC[S.ac], v = lesVal, h = [['Aircraft', a.n], ['Span', v('b')], ['Wing area', v('S')], ['Aspect ratio', v('ar')], ['Taper ratio', S.ac === 'spit' || S.ac === 'conc' ? 'about 0' : v('tr')], ['MAC', v('mac')], ['Sweep, ¼ chord', v('swg')], [a.dih < 0 ? 'Anhedral' : 'Dihedral', a.dih ? f1(Math.abs(a.dih)) + '°' : 'about 0°']].map(([p, q]) => `<tr><td>${p}</td><td>${q}</td></tr>`).join(''), t = $('#acTab'); if (t._h !== h) { t._h = h; t.innerHTML = h; setOut('#acCap', a.job ? a.job + '.' : ''); } }
  { const h = '<tr><th></th><th>Span</th><th>Area</th><th>Aspect ratio</th></tr>' + CMP.map(id => { const a = PL.AC[id]; return `<tr class="${S.pick === id ? 'on' : ''}"><td>${a.s}</td><td>${f1(a.b)} m</td><td>${a.S >= 100 ? fmt(a.S) : f1(a.S)} m²</td><td>${f1(a.ar)}</td></tr>`; }).join(''), t = $('#cmTab'); if (t._h !== h) { t._h = h; t.innerHTML = h; } }
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Aspect ratio', 'b² / S'], ['Taper ratio', 'tip / root chord'], ['Mean geometric chord', 'S / b'], ['Aerodynamic centre, subsonic', '25 % MAC'], ['Speed normal to a swept wing', 'V · cos Λ'], ['Reference for the sweep angle', '¼-chord line']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const sunV = V(0, 0, 0), YAX = V(0, 1, 0);
function placeAll(dt) {
  FL.t.value += dt; if (S.place === 'tun') { keyL.position.set(5, 15, 7); keyL.target.position.set(0, 2, 0); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; placeTun(dt); return; }
  const r = keyL.shadow.camera.right; if (S.place === 'sky') placeSky(dt); else placeCmp(dt);
  CLOUDS.step(dt, 0, S.ac === 'lez' || S.ac === 'c172' ? 50 : 90); sunV.copy(SUN); keyL.position.copy(sunV).multiplyScalar(r * 3 + 20); keyL.target.position.set(S.place === 'sky' ? midX(S.ac) : 0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; if (S.place === 'tun') { if (vis('#loCv')) drawLocal(chartBase($('#loCv'))); if (vis('#clCv')) drawCL(chartBase($('#clCv'))); } else if (S.place === 'sky') { if (vis('#trCv')) drawTrim(chartBase($('#trCv'))); if (vis('#deCv')) drawDelta(chartBase($('#deCv'))); } lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; relabel(); if (S.play) outs(); const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); let D = S.place === 'tun' ? (S.shape === 'delta' ? drawDelta : drawLocal) : S.place === 'sky' ? { vortex: drawDelta, trim: drawTrim }[S.mode] : null; if (phone()) D = null; tc.hidden = !D; if (D) D(small(tc)); refit();   // am Handy ist neben der Karte kein Platz für den Verlauf
  }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.WPC.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TABP = { stall: () => toTun(), plan: () => { if (S.place !== 'sky' || !['dim', 'mac', 'sweep', 'comp', 'dih'].includes(S.mode)) toSky('dim', S.place === 'cmp' && S.pick ? S.pick : S.ac); }, lay: () => { if (S.place !== 'sky' || ['dim', 'mac', 'sweep', 'comp', 'dih', 'plain'].includes(S.mode)) toSky('trim', 'a321'); }, cmp: () => { if (S.place !== 'cmp') setPlace('cmp', 'all'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
S.al = 17; setPlace('tun', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
