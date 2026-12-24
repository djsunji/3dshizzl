// Start: Ort wählen, Kameras, Schilder, Werte, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || setPlace.m !== S.mode || !setPlace.on; setPlace.on = 1; setPlace.m = S.mode; S.place = p; const hall = p !== 'sky'; HALL.visible = hall; TUN.visible = FW.visible = p === 'tun'; UW.visible = p === 'use'; SKY.visible = CLOUDS.g.visible = !hall; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  if (hall) { hideAll([]); AR.L.visible = AR.T.visible = false; } placeAll(0); shadowBox(); placeAll(0); go(view || Object.keys(VIEWS[p])[0], ch); shadows(); changed();
}
function shadowBox() { const p = S.place, r = p === 'sky' ? LENG[S.mode] * 0.62 : 4, c = keyL.shadow.camera; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: p === 'sky' ? r * 6 + 60 : 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } ---------- */
const boxT = (x0, x1, y0, y1, zb) => () => { const L = [], one = (g, a, b) => { g.g.updateWorldMatrix(true, true); for (const x of [x0, x1]) for (const y of [a, b]) for (const z of zb ? [CW0 / 2, -CW0 / 2] : [CW0 / 2]) L.push(g.g.localToWorld(V((x - 0.42) * CL0, y * CL0, z))); }; if (S.duo) { one(A1, Math.max(y0, -0.17), 0.1); one(B1, -0.1, y1 < 0.3 || !S.field ? 0.12 : S.load ? 0.40 : 0.54); } else one(A1, y0, y1); return L; };
const useP = () => { UW.updateMatrixWorld(true); const P = []; for (const q of [uAt(UB.sw), uAt(US.ref.sw)]) for (const s of [0, US.sp]) for (const x of [0, 1]) { const a = q(s); P.push(UW.localToWorld(V(a[0] + x * a[1], 0.12, s))); } return P; };
const EP = { f8: [[0, 0, 0], [17.3, 0.6, 0], [16.8, 3.75, 0], [13, 0.4, 6.54], [13, 0.4, -6.54]], a321: [[0, 0, 0], [44.5, 1.5, 0], [43, 7.6, 0], [26, 0.6, 17.9], [26, 0.6, -17.9]] };
const skyP = () => { const P = EP[S.mode].map(q => wp(S.mode, ...q)); for (const k in AR) if (AR[k].visible) P.push(AR[k].position.clone(), AR[k].end.clone()); return P; };
const nearP = () => { const o = FLEET[S.mode].flow.o; return [[o.s0, 0], [o.s0, 1], [o.s1 * 0.94, 0], [o.s1 * 0.94, 1], [o.s1 * 0.5, 0], [o.s1 * 0.5, 1]].map(([s, x]) => onW(s, x, 0.2)); };
const VIEWS = {
  tun: {
    side: ['From the side', 'Side', () => ({ d: [0.0, 0.0, 1], P: boxT(-0.16, 1.16, -0.24, 0.52)() })], all: ['From the front side', 'All', () => ({ d: [-0.62, 0.42, 1], P: boxT(-0.05, 1.05, -0.16, 0.42, true)() })], close: ['Close up', 'Close', () => ({ d: [0.28, 0.34, 1], P: boxT(0.38, 1.06, -0.04, 0.34)() })],
    nose: ['The nose', 'Nose', () => ({ d: [-0.45, 0.10, 1], P: boxT(-0.03, 0.30, -0.09, 0.10)() })], rear: ['The rear end', 'Rear', () => ({ d: [0.35, -0.10, 1], P: boxT(0.62, 1.02, -0.08, 0.09)() })],
  },
  use: { all: ['Whole wing', 'All', () => ({ d: [-0.75, 0.62, 0.9], P: useP() })], top: ['From above', 'Top', () => ({ d: [-0.001, 1, 0.02], P: useP() })], tank: ['The tank', 'Tank', () => { const a = uAt(UB.sw), P = []; UW.updateWorldMatrix(true, true); for (const s of [0.05, 1.9]) for (const x of [0, 1]) for (const y of [0.22, -0.14]) { const q = a(s); P.push(UW.localToWorld(V(q[0] + x * q[1], y, s))); } return { d: [-1, 0.42, 0.55], P }; }], front: ['From the front', 'Front', () => ({ d: [-1, 0.16, 0.12], P: useP() })] },
  sky: {
    near: ['The wing', 'Wing', () => ({ d: S.mode === 'f8' ? [-0.10, 1, 0.62] : [-0.30, 0.80, 0.62], P: nearP() })], all: ['Whole aircraft', 'All', () => ({ d: [0.62, 0.50, 0.9], P: skyP() })], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.0001], P: skyP() })], front: ['From the front', 'Front', () => ({ d: [1, 0.16, 0.12], P: skyP() })], side: ['From the side', 'Side', () => ({ d: [-0.06, 0.14, 1], P: skyP() })], rear: ['From behind', 'Rear', () => ({ d: [-1, 0.40, 0.25], P: skyP() })],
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
function camPose(id) { const v = VIEWS[S.place][id][2](); return fitCam(v.d, v.P); }
let tw = null, hudK = ''; const hudKey = () => { const b = hudBox(); return b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; };
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id]) id = Object.keys(L)[0]; buildViews(); S.view = id; shadowBox(); const p = S.place, b = p === 'sky' ? LENG[S.mode] : 1, [mi, ma, ne] = p === 'sky' ? [b * 0.12, b * 6, Math.max(0.03, b * 0.012)] : [0.5, 14, 0.05];
  controls.minDistance = mi; controls.maxDistance = ma; controls.maxPolarAngle = p === 'sky' ? Math.PI : Math.PI * 0.62; camera.near = ne; camera.far = p === 'sky' ? 6000 : 90; camera.updateProjectionMatrix(); hudK = hudKey(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  if (LES) LES.refresh(); changed(); go.free = false;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const RED = '#e0364b', AMB = '#e09a1c', at = (p, f) => () => S.place === p && (!f || f()), les = () => !S.task, U1 = () => A1.r && A1.r.U, hasS = u => u && u.xs !== null && u.m1 >= 1.04;
const fz = CW0 / 2 + 0.05, onF = (F, x, dy, low) => F.pt(x, F.surf(x, !low) + dy, fz), swR = () => S.place === 'use' ? UF.flow : FLEET[S.mode] && FLEET[S.mode].flow;
label('Classic', '', '#d9630f', () => B1.g.localToWorld(V(-0.52 * CL0, 0.02, fz)), at('tun', () => S.duo && !['nose', 'rear'].includes(S.view)), 1); label('Supercritical', '', '#1d6fe0', () => A1.g.localToWorld(V(-0.52 * CL0, 0.02, fz)), at('tun', () => S.duo && !['nose', 'rear'].includes(S.view)), 1);
label('Flat top', '', AMB, () => onF(A1, 0.45, 0.005), at('tun', () => S.duo && !S.field && S.view !== 'rear' && S.view !== 'nose'), 2); label('Rear curved down', '', AMB, () => onF(A1, 0.9, 0.0), at('tun', () => S.duo && !S.field && S.view !== 'nose'), 2);
const shP = F => { const u = F.r.U; return onF(F, clamp(u.xs, 0, 0.99), 0.07 + 0.09 * smooth(u.m1, 1.05, 1.4)); };
label('Shock wave', '', RED, () => shP(S.duo ? B1 : A1), at('tun', () => S.field && !S.load && !S.task && (S.duo ? B1.r && B1.r.U.m1 >= 1.2 && hasS(B1.r.U) : hasS(U1()) && U1().m1 >= 1.2)), 1); label('Weak shock', '', RED, () => shP(A1), at('tun', () => S.field && !S.load && !S.task && hasS(U1()) && U1().m1 < 1.2), 2);
const inPocket = () => A1.r && mxOf(A1.sol.st) > 1.02; label('Supersonic air', '', AMB, () => { const x = clamp(((hasS(U1()) ? U1().xs : 0.4) - 0.02) * 0.42, 0.12, 0.40); return onF(A1, x, 0.015); }, at('tun', () => S.field && !S.load && !S.duo && inPocket() && hasS(U1())), 3);
label('Mach 1', 'black line', '#0b1422', () => onF(A1, 0.3, 0.10), at('tun', () => S.field && !S.load && !S.duo && S.foil === 'n' && inPocket() && S.M <= 69), 3);
label('Separated flow', '', RED, () => onF(A1, 0.97, 0.05), at('tun', () => S.field && !S.load && !S.duo && A1.r && A1.r.sep > 0.05), 2);
label('Lift of the rear part', '', '#0a7a3a', () => onF(A1, 0.8, 0.15), at('tun', () => S.load), 2);
label('Thin rear end', '', AMB, () => onF(A1, 0.95, 0.0), at('tun', () => !S.duo && !S.load && S.view === 'rear'), 2); label('Hollow underside', '', '#1d6fe0', () => onF(A1, 0.78, -0.035, true), at('tun', () => !S.duo && !S.load && S.view === 'rear'), 3);
const uP = (s, x, h) => { const a = uAt(UB.sw)(s); return UW.localToWorld(V(a[0] + x * a[1], (UB.f ? UB.f.up(x) : 0) * a[1] + (h || 0), s)); }, oldP = (s, x) => { const a = uAt(US.ref.sw)(s); return UW.localToWorld(V(a[0] + x * a[1], 0, s)); };
label('Old wing', '', '#d6246e', () => oldP(US.sp, 0.5), at('use', () => les() && (Math.abs(S.us - 25) > 2 || Math.abs(S.ut - 11) > 1.5)), 2); label('Fuel', '', '#e8a21c', () => uP(1.0, 0.4, 0.05), at('use', () => !S.skin), 2);
label('Shock wave', '', RED, () => { const r = UF.flow.r; return uP(2.0, r.U.xs, 0.10); }, at('use', () => S.skin && les() && UF.flow && hasS(UF.flow.r && UF.flow.r.U)), 2); label('Supersonic air', '', AMB, () => uP(1.0, 0.3, 0.10), at('use', () => S.skin && les() && UF.flow && hasS(UF.flow.r && UF.flow.r.U)), 3); label('Separated flow', '', RED, () => uP(2.7, 1.0, 0.03), at('use', () => les() && UF.flow && UF.flow.r && UF.flow.r.sep > 0.05), 2);
const skyF = f => at('sky', () => S.skin && FLEET[S.mode] && FLEET[S.mode].flow.r && f(FLEET[S.mode].flow.r)); label('Shock wave', '', RED, () => onW(lerp(swR().o.s0, swR().o.s1, 0.55), clamp(swR().r.U.xs, 0, 1), swR().o.at(5)[1] * 0.10), skyF(r => hasS(r.U)), 1); label('Supersonic air', '', AMB, () => onW(lerp(swR().o.s0, swR().o.s1, 0.3), 0.3, swR().o.at(5)[1] * 0.10), skyF(r => hasS(r.U)), 3); label('Separated flow', '', RED, () => onW(lerp(swR().o.s0, swR().o.s1, 0.7), 1, 0.1), skyF(r => r.sep > 0.05), 2);
label('New wing', 'supercritical', '#d6246e', () => onW(3.6, 0.5, 0.05), at('sky', () => S.mode === 'f8' && !S.skin), 1); label('Lift', '', CC.lift, () => AR.L.end.clone(), at('sky', () => AR.L.visible), 1); label('Down force on the tail', '', '#f2a516', () => AR.T.position.clone(), at('sky', () => AR.T.visible), 1);

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, v = k => lesVal(k), NAME = { n: 'Classic', s: 'Supercritical', own: 'Your own section' }, SCALE = () => { const g = 'linear-gradient(90deg,' + MCOL.map(([m, c]) => `${c} ${((m - 0.5) / 0.9 * 100).toFixed(1)}%`).filter((_, i) => i > 0 && i < 9).join(',') + ')'; return `<tr class="sc"><td colspan="2"><i style="background:${g}"></i><span><b>M .5</b><b>1</b><b>1.4</b></span></td></tr>`; };
function hudHtml() {
  if (S.place === 'tun') {
    const r = A1.r, sc = S.field && !S.load ? SCALE() : ''; if (!r) return ['', '']; if (S.duo) { const n = B1.r; return ['Mach ' + v('M') + ', lift ' + v('cl'), `<tr><th></th><th>Classic</th><th>${phone() ? 'Supercr.' : 'Supercrit.'}</th></tr>` + [[phone() ? 'Mach' : 'Before the shock', 'm1n', 'm1', n && n.sep > 0.05, r.sep > 0.05], ['Shock at', 'xsn', 'xs'], ['Wave drag', 'cdn', 'cdw'], ['Rear lift', 'aftn', 'aft']].filter((q, i) => S.load ? i === 3 : i < 3).map(q => `<tr${q[0] === 'Shock at' ? ' class="mi"' : ''}><td>${q[0]}</td><td class="${q[3] ? 'bad' : 'ok'}">${v(q[1]).replace('no shock', '–')}</td><td class="${q[4] ? 'bad' : 'ok'}">${v(q[2]).replace('no shock', '–')}</td></tr>`).join('') + sc.replace('colspan="2"', 'colspan="3"')]; }
    return [NAME[S.foil] + ', ' + v('t'), row('Mach / lift', v('M') + ' / ' + v('cl')) + (S.load ? (S.task ? '' : row('Rear 40 % carry', v('aft')) + row('Pitching moment', v('cm'))) : row('Before the shock', S.task === 'thick' ? '?' : v('m1'), r.sep > 0.05) + row('Shock at', v('xs'), false, true) + row('Wave drag', v('cdw') + ' counts')) + sc];
  }
  if (S.place === 'use') { const u = useNow(); return [(S.uf === 's' ? 'Supercritical' : 'Classic') + ' wing', row('Sweep / thickness', v('us') + ' / ' + v('ut')) + row('Flight', 'M ' + v('um')) + (S.task ? '' : row('Drag rise', 'M ' + m2(u.dd), u.over) + row('Room for fuel', v('fuel')) + row('Structure weight', v('wt'), false, true))]; }
  const r = FLEET[S.mode].flow.r; if (S.load) return ['A321neo, M ' + v('am'), row('Wing section', S.af === 's' ? 'new' : 'old') + (r ? row('Pitching moment', v('cm')) : '')]; if (!S.skin) return ['NASA F-8 SCW', row('First flight', '9 March 1971') + row('Sweep', '42°') + row('Span', '13.1 m') + row('Length', '16.6 m', false, true)];
  return [(S.mode === 'f8' ? 'NASA F-8' : 'A321neo') + ', ' + (S.af === 's' ? 'new section' : 'old section'), row('Flight', 'M ' + v('am')) + row('Across the wing', 'M ' + v('mn')) + row('Before the shock', v('m1'), r && r.sep > 0.05) + SCALE()];
}
const callEl = $('#call');
function callNow() {
  if (S.task) return null; const r = curR(); if (!r) return null; if (S.place === 'tun') { if (!S.field) return null; if (S.load) return S.duo ? null : r.aft > 0.4 ? ['blue', 'Rear loading', 'The nose wants to go down'] : ['amber', 'The front does the work', '']; if (S.duo) { const n = B1.r; if (!n) return null; return n.sep > 0.05 && r.sep < 0.05 ? ['amber', 'Classic: buffet', 'Supercritical: smooth'] : n.sep > 0.05 ? ['red', 'Both have a strong shock', ''] : hasS(n.U) ? ['blue', 'Both are smooth', 'Compare the shocks'] : ['green', 'No shock yet', '']; } }
  if (S.place === 'use') { const u = useNow(); return u.over ? ['red', 'Above the drag rise', 'Too fast for this wing'] : S.uw === 'thick' ? ['green', 'Same speed, thicker wing', ''] : S.uw === 'straight' ? ['green', 'Same speed, less sweep', ''] : S.uw === 'fast' ? ['green', 'Same shape, faster', ''] : ['green', 'Below the drag rise', '']; }
  if (S.place === 'sky' && !S.skin) return null;
  if (r.sep > 0.05) return ['red', 'Buffet', 'The flow separates behind the shock']; if (hasS(r.U)) return r.U.m1 < 1.2 ? ['blue', 'Weak shock', 'Small wave drag'] : ['amber', 'Shock wave', 'Wave drag grows']; return S.place === 'tun' && inPocket() ? ['green', 'Just above Mcrit', 'A first spot is supersonic'] : ['green', 'All air subsonic', ''].map((q, i) => i === 1 && S.place === 'sky' ? 'No shock' : q);
}
function updCall() { const c = callNow(), k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b><span>${c[2]}</span>` : ''; if (c) $('#hint').classList.add('gone'); }
const CHART = { cp: drawCp, dr: drawDrag, bf: drawBuffet, ko: drawKorn };
function chartKey() { if (S.task) return S.place === 'tun' && !S.load ? 'cp' : ''; if (S.place === 'tun') return S.field ? S.chart || 'cp' : ''; return S.place === 'use' && S.skin ? 'ko' : ''; }

/* ---------- Bedienung ---------- */
const setOut = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.closest('#lessons')) act(b.dataset.act); });
let slT = 0; const slide = (k, e) => { const x = +e.target.value; if (HOME[k]) toHome(HOME[k]); S[k] = x; if (['a', 'b'].includes(k)) { S.foil = 'own'; if (S.duo) { S.duo = false; reframe(); } } if (['us', 'ut', 'um'].includes(k)) S.uw = ''; S.fb = ''; changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } };
const SLD = [['M', 'M'], ['CL', 'CL'], ['t', 't'], ['a', 'a'], ['b', 'b'], ['Mb', 'M'], ['us', 'us'], ['ut', 'ut'], ['um', 'um'], ['am', 'am']]; for (const [id, k] of SLD) { const e = $('#' + id + 'Sl'); e.addEventListener('input', q => slide(k, q)); e.addEventListener('change', () => { if (k === 'us') go(S.view); syncUi(); }); }
$('#taSl').addEventListener('input', e => { const q = taskNow(); if (q) slide(q.k, e); }); $('#taSl').addEventListener('change', () => { if (S.task === 'sweep') go(S.view); syncUi(); });
const TG = [['smoke', 'smoke'], ['pocket', 'pocket'], ['skin', 'skin'], ['load', 'load'], ['loadb', 'load'], ['skinb', 'skin'], ['skinc', 'skin']]; for (const [id, k] of TG) $('#' + id + 'Sw').addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0)));
const BOX = { task: () => !!S.task, sky: () => S.place === 'sky' }, mM = v => 'M ' + m2(v / 100), lab = { M: () => mM(S.M), CL: () => f2(S.CL / 100), t: () => lesVal('t'), a: () => S.a === 0 ? 'round' : S.a >= 100 ? 'flat' : S.a + PCT, b: () => S.b === 0 ? 'none' : S.b === 100 ? 'NASA shape' : S.b + PCT, us: () => S.us + '°', ut: () => lesVal('ut'), um: () => mM(S.um), am: () => mM(S.am) };
function syncUi() {
  buildViews(); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); }); $$('.ar-side [data-act]').forEach(b => { if (!b.closest('#lessons')) b.setAttribute('aria-pressed', lesActive(b.dataset.act)); });
  for (const [id, k] of SLD) { const e = $('#' + id + 'Sl'); if (k === 'am') e.min = S.mode === 'f8' ? 88 : 74, e.max = S.mode === 'f8' ? 99 : 82; if (!e.matches(':active')) e.value = S[k]; setOut('#' + id + 'Out', lab[k]()); } for (const [id, k] of TG) $('#' + id + 'Sw').checked = !!S[k];
  { const h = Object.entries(TASKS).map(([k, q]) => `<button type="button" class="ev${S.task === k ? ' now' : ''}" data-act="task:${k}"><span>${DONE[k] ? '✓' : '○'}</span><b>${q.t}</b></button>`).join(''), e = $('#taskL'); if (e._h !== h) { e._h = h; e.innerHTML = h; } const q = taskNow(); if (q) { setOut('#taskD', q.d); setOut('#taN', q.n); const s = $('#taSl'); s.min = q.r[0]; s.max = q.r[1]; s.step = q.r[2]; if (!s.matches(':active')) s.value = S[q.k]; setOut('#taOut', lab[q.k]()); const f = $('#taskF'); f.hidden = !S.fb; f.className = 'fb ' + S.fb; if (S.fb) setOut('#taskF', S.fbt); } }
  if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Drag rise, classic section, 12 % thick', 'about M ' + m2(mddOf('n', 0.6))], ['Drag rise, supercritical, 12 % thick', 'about M ' + m2(mddOf('s', 0.6))], ['NASA wind tunnel 1965, 13.5 % thick', 'M .67 and M .79'], ['Strong shock, separation', 'from about Mach 1.3 on the wing'], ['1 % more thickness', 'about .01 Mach less'], ['First flight of the F-8 with the new wing', '9 March 1971']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); FL.px.value = 1.1 * Math.tan(camera.fov * DEG / 2) / h * (LOW ? 1.4 : 1); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const ROOF = []; HALL.children.forEach(o => { const b = new T.Box3().setFromObject(o); if (b.min.y > 6.4) ROOF.push(o); });
function placeAll(dt) {
  FL.t.value += dt; if (S.place !== 'sky') { keyL.position.set(-3, 13, 8); keyL.target.position.set(0, 2.4, 0); hemiL.intensity = TH.hemi * 0.6; keyL.intensity = TH.key * 0.95; if (S.place === 'tun') placeTun(dt); else placeUse(dt); return; }
  const r = keyL.shadow.camera.right; placeSky(dt); CLOUDS.step(dt, 0, S.mode === 'f8' ? 260 : 230); keyL.position.copy(SUN).multiplyScalar(r * 3 + 20); keyL.target.position.set(0, 0, 0); hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
function refit() { const k = hudKey(); if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
const PCV = [['#cpCv', drawCp], ['#drCv', drawDrag], ['#bfCv', drawBuffet], ['#cpbCv', drawCp], ['#koCv', drawKorn]];
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f] of PCV) { const e = $(id); if (e.offsetParent !== null) f(chartBase(e)); } $$('#lessons canvas[data-ch]').forEach(e => { if (e.offsetParent !== null) CHART[e.dataset.ch](chartBase(e)); }); lesAfter(); }
const settle = () => { if (S.place === 'tun') settleTun(); else { const f = swR(); placeAll(0); f.settle(); } if (tw) tw.s = -1e9; uiDirty = true; lastPanel = 0; };
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt); if (S.place === 'tun') { fieldVis(); } for (const o of ROOF) o.visible = camera.position.y < 6.3;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } $('#hud').classList.toggle('empty', !h); updCall(); const D = phone() ? null : CHART[chartKey()]; tc.hidden = !D; if (D) D(small(tc)); refit(); }   // am Handy ist neben der Karte kein Platz für das Diagramm
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
const fieldVis = () => { for (const F of [A1, B1]) F.field.visible = S.field && !S.load; };
function tick(now) { if (window.SCW.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const fresh = (p, o, view) => { Object.assign(S, DEF(), o); S.task = ''; setPlace(p, view); };
const TABP = { tunnel: () => { if (S.place !== 'tun' || S.task || !S.field) fresh('tun', { duo: true }); }, shape: () => { if (S.place !== 'tun' || S.foil !== 'own' || S.task) fresh('tun', { foil: 'own' }); }, wing: () => { if (S.place !== 'use' || S.task) fresh('use', { uw: '' }); }, craft: () => { if (S.place !== 'sky') fresh('sky', {}, 'near'); }, tasks: () => { if (!S.task) startTask(Object.keys(TASKS).find(k => !DONE[k]) || 'ddn'); } };
Rahmen.init({ onTab: n => { if (TABP[n]) TABP[n](); changed(); syncUi(); }, onLayout: resize });
S.duo = true; setPlace('tun', 'side'); resize(); syncUi(); go('side', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
