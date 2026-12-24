// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on; setPlace.on = 1; S.place = p; const hall = p === 'tun'; HALL.visible = TUN.visible = hall; SKY.visible = !hall; CLOUDS.g.visible = !hall; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  if (hall) hideSky(); else craft(S.ac); shadowBox(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function shadowBox() { const tun = S.place === 'tun', r = tun ? 5 : Math.max(5, SIZE[S.ac] * 0.62), c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: tun ? 60 : r * 6 + 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } oder { t: Ziel, p: Ort, k: Faktor für schmale Bilder } ---------- */
const tw2 = v => TWG.localToWorld(v.clone()), B0 = R.T0.b, wAt = (s, x, h, g) => tw2(V(...wingAt(s, x, h, g))), bowTip = a => a.localToWorld(a.children[1].position.clone()), headOf = a => a.localToWorld(a.userData.hd.position.clone());
// starrer Umriss, dazu Platz für Biegung, Pfeile und Zeiger; hängt nicht vom Augenblick ab, damit das Bild ruhig steht
const tunP = m => () => { const P = [], t = Math.tan(S.sw * DEG), X = (s, x) => -s * t - x; for (const s of [0, B0]) for (const x of [-0.1, 1.1]) P.push(tw2(V(X(s, x), 0, s))); P.push(tw2(V(X(B0, 0.4), 0.95, B0)), tw2(V(X(B0, 0.4), -0.75, B0)), tw2(V(-0.4, 0.85, 0)), tw2(V(-0.4, -0.85, 0)), tw2(V(X(B0, -0.45), 0, B0 + 0.2)), tw2(V(X(B0, 1.25), 0, B0 + 0.2))); if (m) P.push(tw2(V(X(B0, 0.6), 1.35, B0 * 0.8))); return P; };
const tipP = () => { const t = Math.tan(S.sw * DEG), X = x => -B0 * t - x, P = []; for (const x of [-0.45, 1.25]) for (const y of [-0.75, 1.15]) P.push(tw2(V(X(x), y, B0))); P.push(tw2(V(X(0.4) + 1.6 * t, 0, B0 - 1.6))); return P; };
const SPAN = () => R.AC[S.ac].b, skyP = (sw, all) => () => {
  const id = S.ac, b = SPAN(), [x, y] = OFF[id], L = LEN[id], P = [V(x - L[0], y, 0), V(x - L[1], y + L[2] * 0.7, 0), V(x - L[1], y, 0)], big = id === 'b779', xt = x - R.AC[id].le(b * 0.96); if (S.mode === 'load') { for (const s of [1, -1]) P.push(V(xt - 2, 9, s * b), V(xt, 13, s * b * 0.25), V(xt - 2, -1, s * b)); return P; }
  for (const s of [1, -1]) { P.push(V(xt, 0, s * b * 1.05)); if (sw) for (const a of [18, big ? 30 : 46]) for (const v of [1, -1]) P.push(V(xt, v * Math.sin(a * DEG) * b * (big ? 0.6 : 1.06), s * b * 1.06 * Math.cos(a * DEG))); } void all; return P;
};
const VIEWS = {
  tun: {
    all: ['Whole wing', 'All', () => ({ d: [-2.6, 1.7, 3.6], P: tunP(1) })], tip: ['From the tip', 'Tip', () => ({ d: [-0.32, 0.2, 1], P: tipP })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.16, 0.12], P: tunP(1) })], top: ['From above', 'Top', () => ({ d: [-0.05, 1, 0.001], P: tunP(0) })], front: ['From the front', 'Front', () => ({ d: [1, 0.3, 0.55], P: tunP(1) })],
  },
  sky: {
    rear: ['From behind', 'Rear', () => ({ d: [-1, S.mode === 'load' ? 0.16 : 0.34, 0.001], P: skyP(true) })], all: ['Whole aircraft', 'All', () => ({ d: [0.7, 1.0, -0.75], P: skyP(true) })], front: ['From the front', 'Front', () => ({ d: [1, 0.12, 0.001], P: skyP(true) })],
wing: ['Left wing', 'Wing', () => ({ d: [-1, 0.5, -0.55], P: () => { const a = R.AC[S.ac], b = a.b, x = OFF[S.ac][0], big = S.ac === 'b779', P = [V(x - a.le(a.y0), 0, -a.y0), V(x - a.le(a.y0) - a.c(a.y0), 0, 0)]; for (const u of S.mode === 'load' ? [0, 14] : big ? [-26, 26] : [-46, 46]) P.push(V(x - a.le(b), Math.sin(u * DEG) * b * (big ? 0.6 : 1), -b * Math.cos(u * DEG))); return P; } })], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.0001], P: skyP(false) })],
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
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; shadowBox(); const c = camPose(id), tun = S.place === 'tun', b = tun ? 1 : SIZE[S.ac];
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const [mi, ma, ne] = tun ? [0.7, 14, 0.05] : [b * 0.12, b * 6, Math.max(0.03, b * 0.012)]; controls.minDistance = mi; controls.maxDistance = ma; if (LES) LES.refresh(); controls.maxPolarAngle = tun ? Math.PI * 0.62 : Math.PI; camera.near = ne; camera.far = tun ? 90 : 6000; camera.updateProjectionMatrix(); changed();
  go.free = false; if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), arr = a => a.visible && a.parent.visible, C0 = () => CR[S.ac], own = (k, f) => at('sky', () => C0() && C0().ar[k] && arr(C0().ar[k][-1]) && (!f || f())), quiet = () => S.task === 'diag', tun = f => at('tun', () => !quiet() && f());
label('Tip twist', '', '#d6246e', () => NEED.localToWorld(V(0.8, 0, 0)), tun(() => !S.stall && Math.abs(TN.tw) > 0.3 && S.view !== 'front'), 3)._ = 'tw';
label('Aileron lift', '', CC.ail, () => headOf(TA.ail), tun(() => arr(TA.ail) && !S.stall), 1); label('Twist takes lift away', '', CC.bad, () => headOf(TA.bad), tun(() => arr(TA.bad)), 2);
label('Lift', '', CC.lift, () => headOf(TA.lift), tun(() => arr(TA.lift) && !S.stall), 2); label('Twist axis', '', '#8f55e8', () => S.view === 'tip' ? wAt(B0, S.ea, -0.05) : wAt(B0 * 0.45, S.ea, 0), tun(() => (S.view === 'tip' && !S.stall) || Math.abs(TN.ail) < 0.5), 5); label('Clamped root', '', '#5a6b80', () => TUN.localToWorld(V(-0.1, 0.95, Z0)), tun(() => S.view === 'all' && Math.abs(TN.ail) < 0.5), 6);
label('This wing goes up', '', CC.net, () => bowTip(TA.roll), tun(() => arr(TA.roll) && TN.rm > 0), 4); label('This wing goes down', '', CC.bad, () => bowTip(TA.rollB), tun(() => TA.rollB.visible), 4);
label('Stalled at the aileron', '', CC.bad, () => wAt((R.POS[S.pos][0] + R.POS[S.pos][1]) / 2, 0.55, 0.3), tun(() => S.stall && TN.st && TN.st.max > 0.4), 1);
label('Lift of the aileron', '', CC.ail, () => headOf(C0().ar.ail[-1]), own('ail', () => S.ac !== 'b779'), 1); label('Outboard aileron', '', CC.ail, () => headOf(C0().ar.ail[-1]), own('ail', () => S.ac === 'b779'), 1); label('Lost by twist', '', CC.bad, () => headOf(C0().ar.bad[-1]), own('bad'), 2);
label('Flaperon', '', '#f7d23e', () => headOf(C0().ar.inn[1]), own('inn'), 3); label('Spoilers', '', CC.sp, () => headOf(C0().ar.sp[1]), own('sp'), 3); label('Leading-edge flap', '', CC.lef, () => headOf(C0().ar.lef[1]), own('lef'), 1); label('Gained by twist', '', CC.lift, () => headOf(C0().ar.gain[-1]), own('gain'), 2);
label('Outboard aileron', 'locked', '#7d8a9a', () => C0().g.localToWorld(wp('b779', 1, 29, 0.85, true)), at('sky', () => S.ac === 'b779' && S.mode === 'roll' && C0() && R.locked(rollIn(S.akt, 1))), 4);
const sideNow = () => C0().bar.localToWorld(V(0, 0, SPAN() * (S.ac === 'b779' ? -0.8 : 0.86))); label('Rigid wing', '', CC.rig, sideNow, at('sky', () => C0() && C0().bar.visible && Math.abs(SK.phr - SK.ph) > 4), 2);
const lbTip = label('Tip bends up', '', CC.net, () => C0().g.localToWorld(wp('b779', 1, 33, 0.4, false).add(V(0, -5.5, 0))), at('sky', () => S.mode === 'load' && C0() && SK.n > 0.2), 1); label('Lift now', '', CC.lift, () => { const q = C0().LD[4].q; return headOf(q); }, at('sky', () => S.mode === 'load' && C0() && C0().LD.length && arr(C0().LD[4].q)), 2);
label('Rigid wing', '', CC.rig, () => { const W = R.wing('b779', S.ak), j = 31, k = 11 / (R.AC.b779.kg * R.G / 2 / R.N) * 0.55; return C0().g.localToWorld(wp('b779', 1, W.y[j], 0.25, true).add(V(0, 0.25 + SK.lv.rig[j] * k, 0))); }, at('sky', () => S.mode === 'load' && C0() && SK.lv && SK.n > 0.2), 3);
function relabel() { if (S.place === 'tun') setLabel(LB[0], 'Tip twist', dg(TN.tw || 0)); else if (S.mode === 'load') setLabel(lbTip, 'Tip bends up', lesVal('tipw')); }

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const v = lesVal; if (S.place === 'tun') { const hid = S.task === 'find', d = quiet(); if (S.stall) return ['Test wing', row('Airspeed', v('kt')) + row('Angle of attack', v('al'), S.al > 14) + row('Aileron', v('ail'))]; if (d) return ['Test wing', row('Airspeed', v('kt')) + row('Angle of attack', v('al')) + row('Aileron', v('ail'))];
    const a = Math.abs(S.ail) > 0.2; return ['Test wing', row('Airspeed', v('kt')) + (a ? row('Aileron', v('ail'), false, true) : '') + row('Tip twist', v('tw')) + (a && !hid ? row('Aileron effect', v('eff'), R.eff(R.test(S), Math.min(S.kt, vMax())) < 0) : '') + (hid ? '' : row('Reversal speed', isFinite(R.testVr(S)) ? v('vr') : 'none')) + (a ? '' : row('Divergence speed', v('vd'))) + (S.task === 'build' ? row('Weight', v('mass'), R.testMass(S) > 66) : '')]; }
  if (S.mode === 'load') return [R.AC[S.ac].s, row('Load factor', f1(S.n) + ' g') + row('Tip bends up', v('tipw')) + row('Tip twist', v('twac')) + row('Middle of lift', v('xb')) + row('Rigid wing', v('xr'), false, true)];
  return [R.AC[S.ac].s, row('Airspeed (IAS)', v('ias')) + (S.ft || S.akt === 600 && S.ac === 'fa18' && LES && lesActive('hgt:0') ? row('TAS at ' + (S.ft ? fmt(S.ft) + ' ft' : 'sea level'), v('tas')) : '') + row('Roll rate', v('roll'), SK.r && SK.r.p < 0) + row('With a rigid wing', v('rollr')) + row('Twist at the tip', v('twac'), false, true)];
}
const callEl = $('#call');
function updCall() {
  let c = null; const a = Math.abs(S.ail) > 0.2;
  if (S.task) { const t = taskState(0); c = t.ok ? ['green', 'Solved', t.txt] : null; if (!t.ok && S.task === 'diag') c = ['blue', 'What is wrong here?', 'Wing ' + (TS.i + 1) + ' of 3']; }
  else if (S.place === 'tun') {
    if (S.stall) { const x = TN.st; c = !x ? null : x.dM < -20 && TN.ail > 1 ? ['red', 'Reversal by stall', 'The wing with the lowered aileron drops'] : x.max > 0.4 ? ['amber', 'Air separates', 'The aileron gets weak'] : ['green', a ? 'Aileron works' : 'No aileron', '']; }
    else if (TN.div) c = ['red', 'Divergence', 'The twist grows until the wing breaks']; else if (!a) c = Math.abs(TN.tw) < 0.4 ? ['green', 'Little twist', ''] : TN.tw > 4 ? ['amber', 'Close to divergence', 'Lift twists the nose up'] : TN.tw > 0 ? ['blue', 'Lift twists the nose up', ''] : ['blue', 'Bending turns the nose down', ''];
    else c = TN.eff < -0.03 ? ['red', 'Aileron reversal', 'The wing moves the wrong way'] : TN.eff < 0.04 ? ['red', 'Reversal speed', 'No rolling moment'] : TN.eff < 0.55 ? ['amber', 'Aileron gets weak', 'Effect left: ' + pct(TN.eff)] : ['green', 'Aileron works', ''];
  } else if (S.mode === 'load') c = S.n > 2 ? ['amber', 'Limit load', 'The lift moves inboard'] : S.n < 0.05 ? ['green', 'No load', 'The wing keeps its shape'] : ['blue', 'Elastic washout', 'The tip turns nose down'];
  else { const e = effAc(), r = SK.r; if (r) c = !Object.keys(r.inp).length ? ['amber', 'No roll control', 'Switch a control on'] : r.p < -1 ? ['red', 'Aileron reversal', 'It rolls the wrong way'] : e < 0.06 ? ['red', 'Almost no roll', 'The twist cancels the aileron'] : S.lef > 0.05 && r.p > 30 ? ['blue', 'Front flap rolls the jet', 'Its twist adds lift'] : e < 0.45 ? ['amber', 'Weak roll', 'Effect left: ' + pct(e)] : ['green', 'Good roll control', '']; }
  const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const SL = $$('input[type=range][data-k]'); let slT = 0;
for (const e of SL) { e.addEventListener('input', () => { setNum(e.dataset.k, +e.value); if (e.dataset.k === 'sw' && !go.free) go(S.view, true); changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } }); e.addEventListener('change', () => syncUi()); }
$$('input[data-t]').forEach(e => e.addEventListener('change', () => { S[e.dataset.t] = e.dataset.t === 'lock' ? (e.checked ? 'on' : 'off') : e.checked; TN.key = ''; changed(); syncUi(); }));
const BOX = { roll: () => S.mode === 'roll', load: () => S.mode === 'load', b779: () => S.ac === 'b779', b779r: () => S.ac === 'b779' && S.mode === 'roll', fa18: () => S.ac === 'fa18' }, OUT = { kt: v => kn(v), ail: v => v > 0 ? f0(v) + '° down' : v < 0 ? f0(-v) + '° up' : 'neutral', al: v => dg(v), k: v => pct(v), E: v => pct(v) + ' of the chord', ea: v => pct(v) + ' of the chord', sw: v => v ? Math.abs(v) + '° ' + (v < 0 ? 'forward' : 'back') : 'straight', akt: v => kn(v), ak: v => pct(v), n: v => f1(v) + ' g', lef: v => v > 0.05 ? pct(v) + ', with the roll' : v < -0.05 ? pct(-v) + ', against it' : 'not used' };
function syncUi() {
  buildViews(); $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); }); $$('[data-task]').forEach(e => { e.hidden = !(S.task && TASKS[S.task].box.includes(e.dataset.task)); });
  for (const e of SL) { const k = e.dataset.k; if (k === 'al') e.max = S.stall ? 18 : 6; if (k === 'akt') { e.min = XR[S.ac][0]; e.max = S.ac === 'fa18' ? 700 : XR[S.ac][1]; } if (!e.matches(':active')) e.value = S[k]; } $$('[data-o]').forEach(e => { const v = OUT[e.dataset.o](S[e.dataset.o]); if (e.textContent !== v) e.textContent = v; });
  $$('input[data-t]').forEach(e => { e.checked = e.dataset.t === 'lock' ? S.lock === 'on' : S[e.dataset.t]; });
  tables(); if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
const tab = (id, L) => { const h = L.map(([p, q]) => `<tr><td>${p}</td><td>${q}</td></tr>`).join(''), t = $(id); if (t._h !== h) { t._h = h; t.innerHTML = h; } };
function tables() {
  tab('#wTab', [['Aileron effect left', lesVal('eff')], ['Reversal speed', lesVal('vr')], ['Divergence speed', lesVal('vd')], ['Weight of the wing', lesVal('mass')]]);
  if (S.mode === 'load') tab('#aTab', [['Tip bends up', lesVal('tipw')], ['Tip twist', lesVal('twac')], ['Middle of the lift', lesVal('xb')], ['Rigid wing', lesVal('xr')]]); else tab('#aTab', [['Roll rate', lesVal('roll')], ['With a rigid wing', lesVal('rollr')], ['Effect left', lesVal('eff2')], [S.ac === 'b779' ? 'Reversal, outboard aileron only' : 'Reversal speed, aileron', lesVal('vrac')]]);
}
function taskUi() { const t = S.task ? taskState(0) : null; $('#tCard').hidden = !t; if (!t) return; const q = TASKS[S.task]; setOut('#tTitle', q.t); setOut('#tDesc', q.d); const e = $('#tState'), x = (t.ok ? '✓ ' : '') + t.txt; if (e.textContent !== x) e.textContent = x; e.classList.toggle('ok', t.ok); $('#tNext').hidden = !t.ok; $$('#taskList button').forEach(b => { const id = b.dataset.act.slice(5); b.classList.toggle('done', !!TS.done[id]); }); }
$('#tNext').addEventListener('click', () => { const k = Object.keys(TASKS); startTask(k[(k.indexOf(S.task) + 1) % k.length]); });
function buildTasks() { $('#taskList').innerHTML = Object.entries(TASKS).map(([k, t]) => `<button type="button" data-act="task:${k}">${t.t}<small>${t.s}</small></button>`).join(''); $$('#taskList button').forEach(b => b.addEventListener('click', () => act(b.dataset.act))); }
function buildInfo() { $('#specs').innerHTML = [['Lift from angle of attack acts at', '25 % chord'], ['Aileron effect at reversal speed', '0 %'], ['Reversal speed grows with', '√ stiffness'], ['Twisting load grows with', '½ ρ V²'], ['Limit load factor, large aircraft', '2.5 g']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const HIGH = HALL.children.filter(o => o.isInstancedMesh || o.position.y > 9);        // Dach, Träger und Lampen: weg, wenn die Kamera darüber steht
function placeAll(dt) {
  if (S.place === 'tun') { keyL.position.set(5, 15, 7); keyL.target.position.set(0, 2, 0); hemiL.intensity = TH.hemi * 0.5; keyL.intensity = TH.key * 0.95; placeTun(dt); const hi = camera.position.y < 8.5; if (HIGH[0].visible !== hi) HIGH.forEach(o => { o.visible = hi; }); return; }
  const r = keyL.shadow.camera.right; placeSky(dt); CLOUDS.step(dt, 0, S.ac === 'spit' ? 60 : 110); keyL.position.copy(SUN).multiplyScalar(r * 3 + 20); keyL.target.position.set(0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1; shadows();
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const vis = id => { const e = $(id); return e && e.offsetParent !== null; }; if (S.place === 'tun') { if (vis('#efCv')) drawEff(chartBase($('#efCv'))); } else if (vis('#acCv')) (S.mode === 'load' ? drawSpan : drawRoll)(chartBase($('#acCv'))); lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt); if (S.task) { const o = TS.ok; taskState(dt); if (o !== TS.ok) uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; relabel(); taskUi(); tables(); const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); let D = S.place === 'tun' ? (S.stall || quiet() || S.task === 'find' || Math.abs(S.ail) < 0.2 ? null : drawEff) : S.mode === 'load' ? drawSpan : drawRoll; if (phone()) D = null; tc.hidden = !D; if (D) D(small(tc)); refit(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.ARV.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildTasks(); buildInfo(); applyTheme();
const TABP = { test: () => { if (S.place !== 'tun' || S.task) { S.place = ''; toTun(); } }, ac: () => { if (S.place !== 'sky' || S.task) { S.place = ''; toSky(S.ac); } }, task: () => { if (!S.task) startTask('find'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
setPlace('tun', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
