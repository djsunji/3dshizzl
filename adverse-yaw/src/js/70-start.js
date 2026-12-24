// Start: Ort wählen, Kameras, Schilder, Werte, Ansage, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; const YAX = V(0, 1, 0), sunV = SUN.clone(), sizeNow = () => S.twin ? 2.2 * SPAN[S.ac] : SPAN[S.ac];
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on || setPlace.ac !== S.ac; setPlace.on = 1; setPlace.ac = S.ac; S.place = p; const hall = p === 'bench'; HALL.visible = BEN.visible = hall; SKY.visible = !hall; CLOUDS.g.visible = !hall; renderer.toneMappingExposure = hall ? 0.74 : 0.95;
  if (hall) hideSky(); shadowBox(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function shadowBox() { const r = S.place === 'bench' ? 6 : 10, c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 70 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } ---------- */
const at0 = i => S.twin ? (i ? 1 : -1) * 0.62 * Math.max(SPAN[S.ac], SPAN[cfg2().ac]) : 0;
const skyP = o => () => { const P1 = []; for (const i of S.twin ? [0, 1] : [0]) { const id = i ? cfg2().ac : S.ac, b = SPAN[id] / 2, z = at0(i), [n, t, h, w] = LEN[id], x = craft(id, i).M.te(b * 0.98).x, A = !o.roll ? [0] : ['drop', 'push'].includes(S.demo) ? [0, 15, -60] : [32, 0, -32]; for (const a of A) { const sn = Math.sin(a * DEG), cs = Math.cos(a * DEG); for (const s of [1, -1]) P1.push(V(x, -s * sn * b, z + s * cs * b * 1.02), V(t, -s * sn * w, z + s * cs * w)); P1.push(V(t, h * cs, z + h * sn)); } P1.push(V(S.twin ? t * 1.4 : t, 0, z), V(n, 0, z)); if (o.nose && S.path) P1.push(V(n * 1.12 + b * 2 * (id === 'b779' ? 0.62 : id === 'ask' ? 0.5 : 0.62), 0, z)); if (S.lift && o.roll) P1.push(V(0, b * 0.42, z + b), V(0, b * 0.42, z - b)); } return P1; };
const wingP = sd => () => { const b = SPAN[S.ac] / 2, P1 = [], x = craft(S.ac, 0).M.te(sd * b * 0.98).x; for (const a of S.demo ? [30, -30] : [0]) { const y = sd * -Math.sin(a * DEG) * b, z = sd * Math.cos(a * DEG) * b; P1.push(V(x, y, z)); if (S.lift) P1.push(V(x, y * 0.8 + b * 0.34, z * 0.8)); } P1.push(V(0, 0, sd * b * 0.12), V(-SPAN[S.ac] * 0.06, 0, sd * b * 0.5)); return P1; };
const benP = L => () => { const P1 = []; for (const s of L) { const x = -s * 1.75; for (const q of [[1.1, 0], [-1.95, 0], [0, 1.45], [0, -0.75]]) P1.push(V(x + q[0], 2.55 + q[1], -BW / 2)); } return P1; };
const VIEWS = {
  sky: {
    rear: ['From behind', 'Rear', () => ({ d: [-1, 0.24, 0.001], P: skyP({ roll: true }) })], top: ['From above', 'Top', () => ({ d: [-0.16, 1, 0.0001], P: skyP({ nose: true }) })], all: ['Whole aircraft', 'All', () => ({ d: [-0.85, 0.75, -0.55], P: skyP({ roll: true, nose: true }) })], front: ['From the front', 'Front', () => ({ d: [1, S.ac === 'b779' ? 0.42 : 0.12, 0.001], P: skyP({ roll: true }) })],
    wl: ['Left wing', 'Left', () => ({ d: [-0.75, 0.45, -0.6], P: wingP(-1) })], wr: ['Right wing', 'Right', () => ({ d: [-0.75, 0.45, 0.6], P: wingP(1) })], tail: ['Tail', 'Tail', () => { const [n, t, h] = LEN[S.ac], b = SPAN[S.ac]; void n; return { d: [-0.9, 0.55, -0.45], P: () => [V(t, 0, -b * 0.14), V(t, h, b * 0.14), V(t * 0.72, 0, 0), V(t, h * 1.2, 0)] }; }], pilot: ['Pilot', 'Pilot', () => ({ pilot: 1 })],
  },
  bench: { both: ['Both wings', 'Both', () => ({ d: [0.0, 0.1, -1], P: benP([-1, 1]) })], left: ['Left wing', 'Left', () => ({ d: [0.0, 0.08, -1], P: benP([-1]) })], right: ['Right wing', 'Right', () => ({ d: [0.0, 0.0, -1], P: benP([1]) })], angle: ['At an angle', 'Angle', () => ({ d: [-0.45, 0.35, -1], P: benP([-1, 1]) })] },
};
// Kamera so weit weg und so verschoben, dass alle Punkte im freien Teil des Bildes liegen (übernommen aus aileron-reversal/)
const hudBox = () => { const e = $('#hud'), b = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = getComputedStyle(e); return b.width < 5 || c.visibility === 'hidden' || +c.opacity < 0.1 ? null : { l: b.left - s.left - 12, b: b.bottom - s.top + 10 }; };
function fitCam(d, P1) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, ph = phone(), top = ph ? 50 : 72, bot = (ph ? 68 : 80) + (S.man ? 96 : 0), m = W * 0.035, hb = hudBox(), full = fitRect(d, P1, m, W - m, top, H - bot); if (!hb) return full;
  const Q = P1.concat(P1.flatMap((p, i) => P1.slice(i + 1).flatMap(q => [0.25, 0.5, 0.75].map(u => p.clone().lerp(q, u))))), n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), t = Math.tan(camera.fov * DEG / 2);
  const hid = c => Q.some(p => { const q = p.clone().sub(c.p), z = -q.dot(n), X = (q.dot(r) / (z * t * W / H) + 1) / 2 * W, Y = (1 - q.dot(u) / (z * t)) / 2 * H; return X > hb.l && Y < hb.b; }); if (!hid(full)) return full;
  const L = [fitRect(d, P1, m, hb.l, top, H - bot), fitRect(d, P1, m, W - m, Math.min(hb.b, H - bot - 60), H - bot)]; for (const k of [0.33, 0.6]) { const c = fitRect(d, P1, m, lerp(hb.l, W - m, k), lerp(top, hb.b, 1 - k), H - bot); if (!hid(c)) L.push(c); }
  return L.sort((x, y) => x.D - y.D)[0];
}
function fitRect(d, P1, px0, px1, py0, py1) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, t = Math.tan(camera.fov * DEG / 2), a = W / H, x0 = 2 * px0 / W - 1, x1 = 2 * px1 / W - 1, y1 = 1 - 2 * py0 / H, y0 = 1 - 2 * py1 / H;
  const n = V(...d).normalize(), r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), T0 = P1.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / P1.length); let D = 3 * Math.max(...P1.map(p => p.distanceTo(T0)));
  for (let i = 0; i < 24; i++) { let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (const p of P1) { const q = p.clone().sub(T0), z = Math.max(D * 0.05, D - q.dot(n)), X = q.dot(r) / (z * t * a), Y = q.dot(u) / (z * t); a0 = Math.min(a0, X); a1 = Math.max(a1, X); b0 = Math.min(b0, Y); b1 = Math.max(b1, Y); } const k = Math.max((a1 - a0) / (x1 - x0), (b1 - b0) / (y1 - y0)); T0.addScaledVector(r, ((a0 + a1) - (x0 + x1)) / 2 * D * t * a).addScaledVector(u, ((b0 + b1) - (y0 + y1)) / 2 * D * t); D *= clamp(k, 0.6, 1.7); }
  return { t: T0, p: T0.clone().addScaledVector(n, D), D };
}
const vList = () => Object.entries(VIEWS[S.place]).filter(([v]) => v !== 'pilot' || S.ac === 'ask');
function buildViews() { const seg = $('#camSeg'), k = S.place + S.ac; if (seg._k === k) return; seg._k = k; seg.innerHTML = vList().map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); }); }); }
let tw = null;
function setLens(pilot) { const f = pilot ? (camera.aspect < 1.2 ? 72 : 62) : 34; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } }
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id] || (id === 'pilot' && S.ac !== 'ask')) id = Object.keys(L)[0]; buildViews(); const was = S.view === 'pilot'; S.view = id; CLOUDS.g.visible = S.place === 'sky' && id !== 'top'; const pilot = id === 'pilot' && S.place === 'sky'; if (pilot && S.twin) S.twin = ''; setLens(pilot); controls.enabled = !pilot;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const b = S.place === 'bench' ? 3 : SPAN[S.ac]; Object.assign(controls, { minDistance: b * 0.25, maxDistance: S.place === 'bench' ? 15 : b * 8, maxPolarAngle: S.place === 'bench' ? Math.PI * 0.6 : Math.PI }); camera.near = pilot ? 0.03 : S.place === 'bench' ? 0.05 : Math.max(0.05, b * 0.01); camera.far = S.place === 'bench' ? 90 : 6000; camera.updateProjectionMatrix(); if (LES) LES.refresh(); changed(); go.free = false; if (pilot) { tw = null; return; }
  camera.up.set(0, 1, 0); const v = L[id][2](), c = fitCam(v.d, v.P()); if (instant || was || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}
// Blick des vorderen Piloten: Kamera sitzt fest im Rumpf
const _q1 = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q2 = new T.Quaternion();
function pilotCam() { const C = craft('ask', 0); C.body.updateMatrixWorld(true); camera.position.copy(EYE21).applyMatrix4(C.body.matrixWorld); C.body.getWorldQuaternion(_q2); camera.quaternion.copy(_q2).multiply(_q1).multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -0.06)); }

/* ---------- Schilder ---------- */
const CN = () => P[0].C, sky = f => () => S.place === 'sky' && S.view !== 'pilot' && !!CN() && (!f || f()), ben = f => () => S.place === 'bench' && (!f || f()), headOf = a => a.localToWorld(a.userData.hd.position.clone()), onB = p => CN().body.localToWorld(p.clone());
const W0 = () => P[0].s.W, near2 = () => ['wl', 'wr'].includes(S.view), noseAt = () => { const C = CN(), b = P[0].s.be, r = C.end * 0.98; return C.g.localToWorld(V(Math.cos(b) * r, C.path.position.y, -Math.sin(b) * r)); };
label('Nose', '', CC.nose, noseAt, sky(() => CN().nose.visible && !S.twin && Math.abs(P[0].s.be) > 1.5 * DEG), 2);
label('Flight path', '', '#64748b', () => CN().g.localToWorld(V(CN().end * (Math.abs(P[0].s.be) < 6 * DEG ? 0.78 : 0.98), CN().path.position.y, 0)), sky(() => CN().path.visible && !S.twin), 3);
const TWN = { rud: ['Feet still', 'With rudder'], c172: ['ASK 21', 'Cessna 172'] }, tails = i => { const id = i ? cfg2().ac : S.ac; return P[i].C.g.localToWorld(V(LEN[id][1], LEN[id][2] * 1.1, 0)); }, lbT = [0, 1].map(i => label('', '', i ? '#16a34a' : '#d6246e', () => tails(i), sky(() => !!S.twin && !!P[i].C), 1));
label('Held back', '', CC.bad, () => headOf(CN().drag), sky(() => S.lift && CN().drag.visible && !['drop', 'push'].includes(S.demo)), 1); label('Lift', '', CC.lift, () => headOf(CN().L[CN().n - 2].a), sky(() => S.lift && CN().L[CN().n - 2].a.visible), 4);
label('Rudder', '', CC.rud, () => headOf(CN().rud), sky(() => CN().rud.visible), 2);
const lowS = () => (P[0].s.p >= 0 ? 1 : -1), moving = () => S.wind && Math.abs(P[0].s.p) > 3 * DEG; label('Air from below', '', CC.wind, () => { const a = CN().wind[lowS()]; return a.localToWorld(V(0, 0, 0)); }, sky(moving), 1); label('Air from above', '', CC.wind, () => { const a = CN().wind[-lowS()]; return a.localToWorld(V(0, 0, 0)); }, sky(moving), 1);
const ailSide = () => S.view === 'wl' ? -1 : S.view === 'wr' ? 1 : (P[0].s.a >= 0 ? -1 : 1), midAil = k => { const [a, b] = R.AC[S.ac][k]; return (a + b) / 2; }, big = () => S.ac === 'b779';
label('Aileron', '', CC.ail, () => onB(CN().M.te(ailSide() * midAil('ail'))), sky(() => !big() && !S.wind && Math.abs(P[0].s.a) > 0.1), 3); label('Outboard aileron', '', CC.ail, () => onB(CN().M.te(-midAil('ail') * (S.view === 'wr' ? -1 : 1))), sky(() => big() && S.out && !S.lift), 2);
const lbO = LB[LB.length - 1]; label('Flaperon', '', '#d9b400', () => onB(CN().M.te(-midAil('inn') * (S.view === 'wr' ? -1 : 1))), sky(() => big() && S.inn && !S.lift), 3); label('Spoilers', '', CC.sp, () => { const d = P[0].s.de, s = d.sR >= d.sL ? 1 : -1; return onB(CN().M.top(s * midAil('spo'), 0.75)); }, sky(() => big() && P[0].s.de && Math.max(P[0].s.de.sR, P[0].s.de.sL) > 3), 1);
const stSide = () => { const W = W0(); if (!W) return 0; let l = 0, r = 0; const n = R.N; for (let i = 0; i < n * 0.42; i++) { l = Math.max(l, W.sep[i]); r = Math.max(r, W.sep[n - 1 - i]); } return Math.max(l, r) < 0.35 ? 0 : l >= r ? -1 : 1; }; label('Stalled', '', CC.bad, () => onB(CN().M.top(stSide() * SPAN[S.ac] * 0.36, 0.2)), sky(() => ['drop', 'push'].includes(S.demo) && stSide() !== 0), 1);
label('Yaw string', '', '#e3202e', () => craft('ask', 0).M.yarn.localToWorld(V(-0.2, 0.05, 0)), () => S.place === 'sky' && S.view === 'pilot', 1);
const QL = SEC[-1], QR = SEC[1], hq = (q, x, y) => q.g.localToWorld(V(x, y, -BW / 2));
label('Left wing', '', '#5a6b80', () => hq(QL, -0.1, -0.52), ben(() => S.view !== 'right'), 2); const lbL = LB[LB.length - 1]; label('Right wing', '', '#5a6b80', () => hq(QR, -0.1, -0.52), ben(() => S.view !== 'left'), 2); const lbR = LB[LB.length - 1];
label('More drag', '', CC.bad, () => { const q = QL.dr >= QR.dr ? QL : QR; return headOf(q.A.drag); }, ben(() => !S.roll && Math.abs(QL.dr - QR.dr) > 0.06 && (S.view === 'both' || S.view === 'angle' || (S.view === 'left') === (QL.dr >= QR.dr))), 1);
for (const [t, q, k] of [['Pulls back', -1, CC.bad], ['Pulls forward', 1, CC.good]]) label(t, '', k, () => headOf((QR.bl > 0) === (q > 0) ? QR.A.back : QL.A.back), ben(() => Math.abs(QR.bl) > 0.1), 1);
label('Frise nose', '', CC.bad, () => { const q = QR.de < 0 ? QR : QL; const [x, y] = world(0.715, -0.075); return hq(q, x, y - 0.06); }, ben(() => S.type === 'frise' && Math.min(QL.de, QR.de) < -8 && (S.view !== 'left' && QR.de < 0 || S.view !== 'right' && QL.de < 0)), 1); label('Aileron', '', CC.ail, () => { const q = S.view === 'left' ? QL : QR, [x, y] = world(0.95, 0.03); return hq(q, x, y); }, ben(() => S.view === 'left' || S.view === 'right'), 4);
function relabel() {
  if (S.twin) { const t = TWN[S.twin] || [TYN[S.type], TYN[S.twin]]; t.forEach((x, i) => setLabel(lbT[i], x, '')); }
  setLabel(lbO, 'Outboard aileron', R.locked(cfg()) ? 'locked' : ''); const rr = S.roll && Math.abs(BS.r) > 0.2, up = BS.r > 0; setLabel(lbL, rr ? (up ? 'Goes up' : 'Goes down') : 'Left wing', rr ? 'left wing' : ''); setLabel(lbR, rr ? (up ? 'Goes down' : 'Goes up') : 'Right wing', rr ? 'right wing' : '');
}

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const v = lesVal, s = P[0].s; if (S.place === 'bench') { const A = q => (q.de > 0.5 ? f0(q.de) + '° down' : q.de < -0.5 ? f0(-q.de) + '° up' : 'neutral'); return [TYN[S.type], row('Left aileron', A(QL)) + row('Right aileron', A(QR)) + (S.roll ? row('Lift tilt, left', f0(Math.abs(QL.t / BTILT)) + '° ' + (QL.t < 0 ? 'back' : 'forward')) + row('Lift tilt, right', f0(Math.abs(QR.t / BTILT)) + '° ' + (QR.t < 0 ? 'back' : 'forward')) : '')]; }
  if (S.twin) return [R.AC[S.ac].n + (S.twin === 'c172' ? ' and Cessna' : ''), row('Speed', S.twin === 'c172' ? f0(S.kt) + ' and ' + kn(cfg2().kt) : kn(S.kt), 0, true) + row('Left: nose', v('be'), Math.abs(s.be) > 5 * DEG) + row('Right: nose', v('be2'), Math.abs(P[1].s.be) > 5 * DEG) + row('Bank, left', v('ph')) + row('Bank, right', v('ph2'))];
  const lim = S.ac === 'b779' ? 2.5 : 5; return [R.AC[S.ac].n, row('Speed', kn(S.kt)) + row('Bank', v('ph')) + row('Roll rate', v('p'), 0, true) + row('Nose off the path', v('be'), Math.abs(s.be) > lim * DEG) + (S.man || S.co || S.d ? row('Rudder', v('d')) : '')];
}
const callEl = $('#call');
function updCall() {
  let c = null; const s = P[0].s, b = s.be / DEG, off = Math.abs(b) > (S.ac === 'b779' ? 1.5 : 3);
  if (S.man) { const g = grade(); c = FLY.done ? [g[0], g[1], 'Average ' + f1(FLY.sum / FLY.t) + '° off the path'] : ['blue', (FLY.want > 0 ? 'Roll right' : 'Roll left') + ' to 30°', FLY.n + ' of 5 done']; }
  else if (S.place === 'bench') { const a = Math.abs(BS.a) > 0.15, r = BS.a > 0; c = !a ? ['green', 'No roll', 'Both wings alike'] : S.roll ? ['amber', 'Nose turns ' + (r ? 'left' : 'right'), 'Lift tilts on both wings'] : S.type === 'frise' ? ['green', 'Drag on the down-going wing', ''] : S.type === 'diff' ? ['green', 'Drag nearly equal', ''] : ['red', 'Nose turns ' + (r ? 'left' : 'right'), 'Adverse yaw']; }
  else if (S.demo === 'drop') c = demoT < 0.7 ? ['amber', 'Left wing hangs', 'Close to the stall'] : stSide() ? ['red', 'Wing drops', 'Right aileron, but it rolls left'] : ['amber', 'Right aileron', ''];
  else if (S.demo === 'push') c = demoT < 0.7 ? ['amber', 'Left wing hangs', 'Close to the stall'] : demoT < 1.7 ? ['blue', 'Push', 'Angle of attack falls'] : Math.abs(s.ph) > 5 * DEG ? ['blue', 'Aileron and rudder', 'The wing comes up'] : ['green', 'Wings level', ''];
  else { const r = s.ph > 0 ? 'Right' : 'Left', q = note === 'turn' ? r + ' turn' : note === 'level' ? 'Wings level' : s.a > 0.12 ? 'Rolls right' : s.a < -0.12 ? 'Rolls left' : ''; const adv = off && b * s.a > 0 && Math.abs(s.a) > 0.12; if (q) c = adv && S.path ? ['red', q, 'Nose swings ' + (b > 0 ? 'left' : 'right')] : [note === 'turn' || note === 'level' ? 'green' : 'blue', q, S.slow ? 'Slow motion' : '']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = $$('input[type=range][data-k]');
for (const e of SL) { const k = e.dataset.k; e.addEventListener('input', () => { if (k === 'a' || k === 'd') { S.demo = ''; if (k === 'd') S.co = false; } if (k === 'ckt') { CMP.kt = +e.value; S.kt = CMP.kt; S.hud = 'cmp'; } else S[k] = +e.value; changed(); syncUi(); }); }
$$('input[data-t]').forEach(e => e.addEventListener('change', () => { S[e.dataset.t] = e.checked; if (e.dataset.t === 'co') S.d = 0; changed(); syncUi(); }));
padWire('#padA', 'a'); padWire('#padD', 'd'); $('#fHelp').addEventListener('change', e => { FLY.help = e.target.checked; padDraw(); });
const BOX = { jet: () => S.ac === 'b779', small: () => S.ac !== 'b779', man: () => !S.demo }, OUT = { kt: kn, ckt: kn, a: v => Math.abs(v) < 0.02 ? 'neutral' : f0(Math.abs(v) * 100) + ' % ' + (v > 0 ? 'right' : 'left'), d: v => Math.abs(v) < 0.02 ? 'neutral' : f0(Math.abs(v) * 100) + ' % ' + (v > 0 ? 'right' : 'left'), brk: v => f0(v * 100) + ' %' };
function syncUi() {
  buildViews(); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); });
  for (const e of SL) { const k = e.dataset.k, c = k === 'ckt'; if (k === 'kt' || c) { const a = R.AC[c ? CMP.ac : S.ac]; e.min = a.vmin; e.max = a.vmax; } if (!e.matches(':active')) e.value = c ? CMP.kt : S[k]; } $$('[data-o]').forEach(e => { const k = e.dataset.o, v = OUT[k](k === 'ckt' ? CMP.kt : S[k]); if (e.textContent !== v) e.textContent = v; });
  $$('input[data-t]').forEach(e => { e.checked = !!S[e.dataset.t]; }); const w = $('#ways'), wk = CMP.ac; if (w._k !== wk) { w._k = wk; w.innerHTML = WAYS[wk].map(q => `<button type="button" data-act="way:${q[0]}">${q[1]}</button>`).join(''); w.querySelectorAll('button').forEach(b => b.addEventListener('click', () => act(b.dataset.act))); } w.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act)));
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function flyUi() { const e = $('#fState'); if (!S.man) return; const t = FLY.t > 0.3, g = grade(), h = `<tr><td>Changes of bank</td><td>${FLY.n} of 5</td></tr><tr><td>Average angle off the path</td><td>${t ? f1(FLY.sum / FLY.t) + '°' : '–'}</td></tr><tr><td>Largest angle</td><td>${f1(FLY.max)}°</td></tr>${FLY.best[S.ac] ? `<tr><td>Best average with this aircraft</td><td>${f1(FLY.best[S.ac])}°</td></tr>` : ''}`; if (e._h !== h) { e._h = h; e.innerHTML = h; } const m = $('#fMsg'), x = FLY.done ? '✓ ' + g[1] + '.' : 'Bank 30° ' + (FLY.want > 0 ? 'right' : 'left') + ', then change sides.'; if (m.textContent !== x) m.textContent = x; m.classList.toggle('ok', FLY.done && g[0] === 'green'); }
function buildInfo() { $('#specs').innerHTML = [['ASK 21, wing span', '17 m'], ['Cessna 172, wing span', '11 m'], ['Boeing 777-9, wing span in flight', '71.8 m'], ['Cessna 172 ailerons, up and down', '20° / 15°'], ['Steady roll rate grows with', 'TAS'], ['Adverse yaw grows with', 'lift coefficient']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const HIGH = HALL.children.filter(o => o.isInstancedMesh || o.position.y > 9);
function placeAll(dt) {
  if (S.place === 'bench') { keyL.position.set(-3, 9, -9); keyL.target.position.set(0, 2.4, 0); hemiL.intensity = TH.hemi * 0.55; keyL.intensity = TH.key * 0.95; placeBench(dt); const hi = camera.position.y < 8.5; if (HIGH[0].visible !== hi) HIGH.forEach(o => { o.visible = hi; }); if (dt) shadows(); return; }
  placeSky(dt); CLOUDS.step(dt * slowF(), hd / DEG, S.ac === 'b779' ? 100 : 34); sunV.copy(SUN).applyAxisAngle(YAX, hd); keyL.position.copy(sunV).multiplyScalar(60); keyL.target.position.set(0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
let hudK = ''; function refit() { if (S.view === 'pilot') return; const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; if (vis('#cmpCv')) { drawCmp(chartBase($('#cmpCv'))); const h = cmpTable(), t = $('#cmpTab'); if (t._h !== h) { t._h = h; t.innerHTML = h; } } if (vis('#barCv')) drawBars(chartBase($('#barCv'))); flyUi(); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt); if (S.place === 'sky' && S.view === 'pilot') pilotCam();
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (S.man) padDraw();
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; relabel(); const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); const D = S.place === 'bench' ? null : { str: drawSlip, bars: drawBars, cmp: drawCmp }[S.hud]; const hide = !D || (phone() && S.hud === 'str' && (S.view === 'pilot' || !S.path && !S.man)); tc.hidden = hide; if (!hide) D(small(tc)); refit(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.ADY.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const toSky = () => { if (S.place !== 'sky') { Object.assign(S, DEF()); restart(); setPlace('sky', 'rear'); } };
const TABP = { lab: () => { flyOff(); toSky(); }, cmp: () => { flyOff(); if (S.hud !== 'cmp') act('cac:' + (S.ac || 'ask')); }, fly: () => { if (!S.man) act('fly:' + (S.ac === 'b779' ? 'ask' : S.ac)); } };
// Der Rahmen lässt das kleine Handybild der Frage stehen, wenn man den Reiter wechselt: hier wieder gross machen (aus yaw-damper/)
let away = false, quizWas = false; const quizAway = n => { const c = document.body.classList; if (n !== 'lessons') { if (c.contains('rl-quiz')) { quizWas = true; c.remove('rl-quiz'); resize(); } } else if (quizWas) { quizWas = false; if (c.contains('rl-open')) { c.add('rl-quiz'); resize(); } } };
Rahmen.init({ onTab: n => { quizAway(n); if (TABP[n]) { TABP[n](); away = true; } else { flyOff(); if (away && LES && LES.current >= 0) setupLesson(LES.current); away = false; } changed(); syncUi(); }, onLayout: resize });
setPlace('sky', 'rear'); resize(); syncUi(); go('rear', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
