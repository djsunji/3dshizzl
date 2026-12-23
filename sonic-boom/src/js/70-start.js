// Start: Ort wählen, Kameras, Schilder, Werte, Zeitleiste, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function setPlace(p, view) {
  const ch = S.place !== p || !setPlace.on, m = S.mode; setPlace.on = 1; S.place = p; const hall = p === 'area' && areaOK(); GND.visible = p === 'gnd'; NEAR.visible = p === 'near'; AREA.visible = p === 'area'; HALL.visible = hall; SKY.visible = !hall; CLOUDS.g.visible = p === 'area' && !hall; renderer.toneMappingExposure = hall ? 0.72 : 0.95;
  placeAll(0); shadowBox(); go(view || (m === 'both' && p === 'area' ? 'rear' : Object.keys(VIEWS[p])[0]), ch || setPlace.hall !== hall); setPlace.hall = hall; shadows(); changed();
}
function shadowBox() { const p = S.place, r = p === 'gnd' ? 30 : p === 'near' ? BM.AC[S.nac].len * 0.6 : areaOK() ? 11 : 44, c = keyL.shadow.camera; keyL.castShadow = p !== 'gnd'; if (c.right === r) return; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: areaOK() && p === 'area' ? 60 : r * 6 + 60 }); c.updateProjectionMatrix(); shadows(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras: [Name, kurz, Bild]. Bild: { d: Richtung zur Kamera, P: Punkte, die ganz im Bild sein sollen } ---------- */
const hz = () => FL.f.h / 1000 * VZ, L1 = () => BM.AC[S.nac].len, mode3 = () => areaOK() ? 'hall' : S.mode;
const gBox = (x0, x1, z) => () => { const h = hz(); return [V(x0, 0, z), V(x0, 0, -z), V(x1, 0, z), V(x1, 0, -z), V(x1, h * 1.12, 0), V(x0, h * 1.05, 0)]; };
const aBox = () => { const m = mode3(); return m === 'hall' ? [V(9, YP, 0), V(-9.4, YP, 0), V(-4, YP, 5.8), V(-4, YP, -5.8), V(-7, YP + 3.6, 0), V(8, YB - 1, 0), V(-8, YB - 1, 0)] : m === 'both' ? [V(9.5, 0, 13), V(9.5, 0, -13), V(-18.5, 0, 13), V(-18.5, 0, -13), V(-7, 3.5, 0)] : [V(38, 0, 0), V(-38, 14, 0), V(-14, 2, 34), V(-14, 2, -34), V(20, -9, 0)]; };
const nBox = (d0, d1) => () => { const P = []; for (const d of [d0, d1]) for (const x of [-0.35, 1.45]) P.push(nPt(x, d)); if (!d0) P.push(V(L1() * 0.55, L1() * 0.12, 0)); return P; };
const VIEWS = {
  gnd: {
    all: ['Whole picture', 'All', () => ({ d: S.kind === 'acc' ? [-0.25, 0.42, 1] : [-0.72, 0.55, 0.95], P: S.kind === 'acc' ? gBox(-75, 65, 26) : S.kind === 'dec' ? gBox(-60, 95, 34) : gBox(-52, 52, 44) })], side: ['From the side', 'Side', () => ({ d: [0, 0.09, 1], P: S.kind === 'acc' ? gBox(-75, 65, 0) : S.kind === 'dec' ? gBox(-60, 95, 0) : gBox(-48, 62, 0) })],
    rear: ['From behind', 'Rear', () => ({ d: [-1, 0.42, 0.22], P: gBox(-20, 45, 62) })], front: ['From the front', 'Front', () => ({ d: [1, 0.13, 0.04], P: gBox(-10, 10, 54) })], top: ['From above', 'Top', () => ({ d: [0.0001, 1, 0.012], P: S.kind === 'acc' ? gBox(-75, 65, 40) : S.kind === 'dec' ? gBox(-60, 95, 40) : gBox(-70, 70, 62) })],
    house: ['At house A', 'House', () => ({ d: [-0.30, 0.10, 1], P: () => [V(2, 0, 3), V(62, 0, 3), V(2, hz() + 3, 0), V(62, hz() + 3, 0)] })], coast: ['The coast', 'Coast', () => ({ d: [-0.35, 0.40, 1], P: gBox(-45, 98, 16) })],
  },
  near: { all: ['Down to the ground', 'All', () => ({ d: [0.10, 0.10, 1], P: nBox(0, 1.1) })], top: ['Close to the aircraft', 'Close', () => ({ d: [0.22, 0.14, 1], P: nBox(0, 0.16) })], ground: ['At the ground', 'Ground', () => ({ d: [0.2, 0.22, 1], P: nBox(0.72, 1.12) })], angle: ['Oblique', 'Oblique', () => ({ d: [0.9, 0.4, 0.9], P: nBox(0, 1) })] },
  area: { all: ['Oblique', 'Oblique', () => ({ d: mode3() === 'real' ? [0.45, 0.32, -1] : [-0.85, 0.30, 1], P: aBox })], side: ['From the side', 'Side', () => ({ d: [-0.02, 0.06, 1], P: aBox })], top: ['From above', 'Top', () => ({ d: [-0.02, 1, 0.30], P: aBox })], rear: ['From behind', 'Rear', () => ({ d: mode3() === 'both' ? [-0.75, 1.05, 0.001] : [-1, 0.16, 0.22], P: aBox })], front: ['Along the axis', 'Axis', () => ({ d: [-1, 0.03, 0.02], P: aBox })] },
};
const HIDE = { house: () => S.kind !== 'steady', rear: () => S.place === 'gnd' && S.kind !== 'steady', front: () => S.place === 'gnd' && S.kind !== 'steady', coast: () => S.kind !== 'dec' };
// Kamera so weit weg und so verschoben, dass alle Punkte im freien Teil des Bildes liegen (oben Ansage und Werte, unten Ansichten)
const hudBox = () => { const e = $('#hud'), b = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = getComputedStyle(e); return b.width < 5 || c.visibility === 'hidden' || +c.opacity < 0.1 ? null : { l: b.left - s.left - 12, b: b.bottom - s.top + 10 }; };
function fitCam(d, P) {
  const W = stage.clientWidth || 800, H = stage.clientHeight || 600, ph = phone(), sh = H < 260, top = sh ? 40 : ph ? 50 : 72, bot = sh ? 48 : ph ? 98 : 116, m = W * 0.035, hb = hudBox(), full = fitRect(d, P, m, W - m, top, H - bot); if (!hb) return full;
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
function buildViews() { const seg = $('#camSeg'), L = Object.entries(VIEWS[S.place]).filter(([v]) => !(S.place === 'gnd' && HIDE[v] && HIDE[v]())), k = S.place + L.map(q => q[0]).join(); if (seg._k === k) return; seg._k = k; seg.innerHTML = L.map(([v, a]) => `<button type="button" data-v="${v}"><span class="w">${a[0]}</span><span class="s">${a[1]}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
function camPose(id) { const v = VIEWS[S.place][id][2](); if (v.P) return fitCam(v.d, v.P()); const t = V(...v.t), p = V(...v.p), f = Math.max(1, v.k / Math.max(0.5, camera.aspect)); return { t, p: t.clone().add(p.sub(t).multiplyScalar(f)) }; }
let tw = null;
function go(id, instant) {
  const L = VIEWS[S.place]; if (!L[id] || (S.place === 'gnd' && HIDE[id] && HIDE[id]())) id = Object.keys(L)[0]; buildViews(); S.view = id; shadowBox(); const c = camPose(id), p = S.place;
  $$('#camSeg [data-v]').forEach(e => { const on = e.dataset.v === id, sg = $('#camSeg'); e.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = e.offsetLeft - (sg.clientWidth - e.offsetWidth) / 2; });
  const hall = p === 'area' && areaOK(), n = L1(), [mi, ma, ne, fa] = p === 'gnd' ? [6, 480, 0.5, 6000] : p === 'near' ? [n * 0.3, n * 9, n * 0.02, 6000] : hall ? [2.5, 34, 0.1, 120] : S.mode === 'real' ? [18, 380, 1, 6000] : [6, 160, 0.3, 6000]; controls.minDistance = mi; controls.maxDistance = ma; if (LES) LES.refresh(); controls.maxPolarAngle = p === 'gnd' ? Math.PI * 0.495 : hall ? Math.PI * 0.6 : Math.PI; camera.near = ne; camera.far = fa; camera.updateProjectionMatrix(); changed(); go.free = false;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 };
}

/* ---------- Schilder ---------- */
const at = (p, f) => () => S.place === p && (!f || f()), cp = V(0, 0, 0), conePt = (i, j) => { const P = CONE.geometry.attributes.position, k = i * NPH + j; return cp.set(P.getX(k), P.getY(k), P.getZ(k)).clone(); }, MIDJ = (NPH - 1) / 2;
label('Mach cone', '', '#4aa3e8', () => conePt(12, MIDJ + (S.view === 'side' ? 0 : 14)), at('gnd', () => S.cone && fr.any && S.kind !== 'acc'), 4);
label('Cone meets the ground', '', '#8a97a8', () => conePt(KA - 1, MIDJ + 9), at('gnd', () => S.cone && fr.any && S.kind === 'steady' && !S.rays), 3);
label('Boom carpet', '', CG.boom, () => { const x = conePt(KA - 1, MIDJ).x - (S.view === 'rear' ? 14 : 24); return V(x, 0, FL.f.e ? FL.f.e.y / 1000 * (S.view === 'rear' ? 0.45 : -0.35) : 0); }, at('gnd', () => S.carpet && S.kind === 'steady' && fr.any && S.view !== 'house' && conePt(KA - 1, MIDJ).x > -50), 2.5);
label('Carpet edge', '', CG.boom, () => V(rayX(), 0, FL.f.e.y / 1000), at('gnd', () => S.rays && S.kind === 'steady' && FL.f.e && S.t > rayT0() + FL.f.e.t), 2);
label('Never reaches the ground', '', '#6fa8f5', () => { const p = FL.f.L[RAYI()], q = BM.ray(p.M, FL.f.h, FL.f.e ? FL.f.e.ph + 12 : 0, { dz: 100, ymax: 95000 }), n = q.P.reduce((a, b) => b[2] < a[2] ? b : a); return V((p.X + n[0]) / 1000, n[2] / 1000 * VZ, n[1] / 1000); }, at('gnd', () => S.rays && S.kind === 'steady' && S.t > rayT0() + 45), 2);
label('Focus line', 'boom 2 to 5 times stronger', CG.boom, () => V(FL.f.fo.x / 1000, 0, 0), at('gnd', () => S.kind === 'acc' && FL.f.fo && S.t > FL.f.fo.t - 6), 1);
const RAYI = () => { const f = FL.f; return clamp(Math.round((-20000 - f.x0) / Math.max(1, f.L[1].X - f.L[0].X)), 2, f.L.length - 1); }, rayT0 = () => FL.f.L[RAYI()].t, rayX = () => (FL.f.L[RAYI()].X + FL.f.e.x) / 1000;
const lbP = PIN.map((p, i) => label(p.n, 'silent', '#5f7086', () => V(p.x, p.house.visible ? 2.7 : 3.4, p.z), at('gnd', () => p.on && p.g.visible && !(S.rays && S.kind === 'steady' && S.view !== 'house')), 1 + i * 0.1));
label('Ship', 'x', '#1f3d66', () => V(0, 0, 0), () => false, 9); label('Town', 'x', '#1f3d66', () => V(0, 0, 0), () => false, 9);
const lbN = Array.from({ length: 5 }, (_, i) => label('Shock', '', '#ff7a4a', () => { const s = nNames()[i]; return nPt(s[0] - 0.02, i % 2 ? 0.155 : 0.085); }, at('near', () => S.view === 'top' && S.d < 0.3 && nNames()[i]), 2 + i * 0.1)), nNames = () => BM.NEAR[S.nac].s.filter(s => s[2]);
const shX = l => { const s = BM.shocks(nearU, 0.015); return s.length ? s[l ? s.length - 1 : 0].x : 0; };
label('Bow shock', '', CG.boom, () => nPt(shX(0), S.d).add(V(0, L1() * 0.12, 0)), at('near', () => S.nac !== 'x59' && S.d > 0.25 && nearShocks() === 2), 1); label('Tail shock', '', CG.boom, () => nPt(shX(1), S.d).add(V(0, L1() * 0.05, 0)), at('near', () => S.nac !== 'x59' && S.d > 0.25 && nearShocks() === 2), 1); label('Many weak shocks', '', '#1fae7c', () => nPt((shX(0) + shX(1)) / 2, S.d).add(V(0, L1() * 0.05, 0)), at('near', () => S.nac === 'x59' && S.d > 0.5), 1);
const lbS = label('Section', '', AC2.sec, () => V(cutX(), YP + 2.7, 0), at('area', () => S.mode === 'slice' && !S.tilt), 1); label('Cut along the Mach angle', '', AC2.sec, () => V(cutX(), YP + 2.7, 0), at('area', () => S.mode === 'slice' && S.tilt), 1); const lb7 = label('Section', '', AC2.sec, () => V(76.25 * (0.5 - S.x), 14, 0), at('area', () => S.mode === 'real'), 2);
label('Same area at every station', '', AC2.body, () => S.ideal ? V(-5.5, YB - 1.25, 0) : V(-2, YB + Math.sqrt(areaAt(S.w, 0.62, 0) / Math.PI), 0), at('area', () => areaOK() && S.view !== 'top'), 1.5); label('Sears-Haack body', 'same length and volume', AC2.ideal, () => V(5.2, YB + 0.75, 0), at('area', () => S.mode === 'body' && S.ideal && S.view !== 'top'), 2);
label('Waist', '', '#d6246e', () => V(BM.len102(1) * (0.5 - 0.70), YP + 0.5, 0.75), at('area', () => areaOK() && S.w === 1 && S.view === 'top'), 2); label('Bulge at the tail', '', '#d6246e', () => V(-BM.len102(1) * 0.42, YP + 0.2, -0.9), at('area', () => areaOK() && S.w === 1 && S.view === 'top'), 2);
const lbA = ['YF-102', 'F-102A'].map((n, w) => label(n, '', w ? '#22a55a' : '#e0364b', () => V(7, 0.8, w ? 7.4 : -7.4), at('area', () => S.mode === 'both'), 1)); label('Upper deck', '', '#d6246e', () => V(24, 8.6, 0), at('area', () => S.mode === 'real'), 1); for (const w of [0, 1]) label('Drag', '', AC2.drag, () => V(-BM.len102(w) / 2 - 1.5 - (BM.CDF + BM.cdp(w, S.am)) * 320, 0, w ? 7.4 : -7.4), at('area', () => S.mode === 'both'), 3);
function relabel() {
  if (S.place === 'gnd') PIN.forEach((p, i) => { if (!p.on) return; const n = S.kind === 'dec' ? ['Ship', 'Town'][i] : p.n, on = p.hit && p.ago >= 0; setLabel(lbP[i], n, on ? (S.ac === 'x59' ? 'soft thump' : (p.ago < 14 ? 'BOOM ' : 'heard ') + f1(p.hit.dp) + ' psf') : p.hit ? 'silent' : S.t > FL.f.T * 0.62 ? 'no boom' : 'silent'); lbP[i].d.style.setProperty('--c', on ? (S.ac === 'x59' ? CG.soft : CG.boom) : '#5f7086'); });
  if (S.place === 'near') { const N = nNames(); lbN.forEach((l, i) => { if (N[i]) setLabel(l, N[i][2]); }); }
  if (S.place === 'area') { const a = lesVal('sa'); setLabel(lbS, 'Section', a); setLabel(lb7, 'Section', 'about ' + f0(area747(S.x, true)) + ' m²'); lbA.forEach((l, w) => setLabel(l, w ? 'F-102A' : 'YF-102', '')); }
}

/* ---------- Werte oben rechts und Ansage ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`, ftS = v => fmt(v * 1000) + ' ft';
function hudHtml() {
  const v = lesVal; if (S.place === 'gnd') { const q = FL.f, M1 = S.kind === 'steady' ? S.M : q.at(S.t).M, on = M1 > q.Mc; return [BM.AC[S.ac].n, row('Mach number', f2(M1)) + row('Altitude', ftS(S.ft), false, true) + row('Cut-off Mach', f2(q.Mc), !on) + (S.kind === 'steady' ? row('Boom below', S.ac === 'x59' ? on ? 'soft thump' : 'none' : on ? f1(q.b ? q.b.dp / BM.PSF : 0) + ' psf' : 'none') + row('Carpet width', on && q.e ? km(2 * q.e.y) : 'none', false, true) : '')]; }
  if (S.place === 'near') return [BM.AC[S.nac].n + ', Mach ' + f1(BM.AC[S.nac].M), row('Distance', v('dist')) + row('Shocks', v('ns'))];
  if (S.mode === 'both') return ['Mach ' + f2(S.am), row('Extra drag YF-102', v('cY'), BM.cdp(0, S.am) > 0.004) + row('Extra drag F-102A', v('cF'), BM.cdp(1, S.am) > 0.004)];
  if (S.mode === 'real') return ['Boeing 747-8', row('Section', 'about ' + v('sa').replace(/\.\d+/, ''))];
  return [S.w < 0.02 ? 'Convair YF-102' : S.w > 0.98 ? 'Convair F-102A' : 'In between', (S.mode === 'slice' ? row('Section', v('sa')) : '') + row('Largest section', v('am')) + (S.tilt ? row('Mach number', f2(S.am)) : '')];
}
const callEl = $('#call');
function updCall() {
  let c = null;
  if (TASK.on !== null) c = TASK.done[TASK.on] ? ['green', 'Task done', ''] : ['blue', TASKS[TASK.on].n, 'Task running'];
  else if (S.place === 'gnd') { const q = FL.f, M1 = S.kind === 'steady' ? S.M : q.at(S.t).M; if (S.kind === 'acc') { const f = q.fo && S.t > q.fo.t && S.t < q.fo.t + 45; c = f ? ['red', 'Focus boom', ''] : M1 < q.Mc ? ['blue', 'Accelerating', 'No boom on the ground yet'] : ['amber', 'Supersonic', 'The carpet starts']; } else if (S.kind === 'dec') c = M1 < 1 ? ['green', 'Subsonic', 'The last boom runs ahead'] : M1 < q.Mc ? ['blue', 'Below the cut-off Mach', ''] : ['amber', 'Slowing down', '']; else if (S.M <= 1.001) c = ['green', 'Subsonic', 'No Mach cone']; else if (!q.e) c = ['green', 'No boom on the ground', 'Below the cut-off Mach number']; else { const p = PIN[0]; c = p.hit && p.ago >= 0 && p.ago < 14 ? [S.ac === 'x59' ? 'green' : 'red', S.ac === 'x59' ? 'Thump at house A' : 'Boom at house A', ''] : p.hit && S.t < p.hit.t && q.at(S.t).X / 1000 > p.x ? ['blue', 'House A: still silent', 'The aircraft has already passed'] : null; } }
  else if (S.place === 'area' && S.mode === 'both') c = S.am < 0.9 ? ['green', 'Below the drag rise', ''] : S.am < 1 ? ['amber', 'Drag rise', 'Shock waves form'] : ['red', 'Wave drag', '']; const k = c ? c.join() : ''; if (callEl._k === k) return; callEl._k = k; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<b>${c[1]}</b>${c[2] ? `<span>${c[2]}</span>` : ''}` : ''; if (c) $('#hint').classList.add('gone');
}

/* ---------- Zeitleiste: Zeit, Tiefe oder Schnitt, je nach Ort ---------- */
const tSl = $('#tSl'), pB = $('#playBtn'), ICO = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>' };
const bar = () => S.place === 'gnd' ? { v: S.t / FL.f.T, on: S.play, t: f0(S.t) + ' s', n: 'Time' } : S.place === 'near' ? { v: S.d, on: S.scan, t: S.d < 0.02 ? 'Aircraft' : S.d > 0.99 ? 'Ground' : lesVal('dist'), n: 'Distance below the aircraft' } : S.mode === 'slice' || S.mode === 'real' ? { v: S.x, on: S.sweep, t: f0(S.x * 100) + ' %', n: 'Station of the cut' } : null;
function updBar() { const b = bar(), e = $('#timebar'); e.hidden = !b; if (!b) return; if (!tSl.matches(':active')) tSl.value = b.v * 1000; setOut('#tOut', b.t); if (pB._k !== b.on) { pB._k = b.on; pB.innerHTML = b.on ? ICO.pause : ICO.play; pB.setAttribute('aria-label', b.on ? 'Pause' : 'Play'); } if (tSl._n !== b.n) { tSl._n = b.n; tSl.setAttribute('aria-label', b.n); } }
tSl.addEventListener('input', () => { const v = tSl.value / 1000; if (S.place === 'gnd') { S.t = v * FL.f.T; S.play = false; FL.wait = 0; } else if (S.place === 'near') { S.d = v; S.scan = false; } else { S.x = v; S.sweep = false; } changed(); });
pB.addEventListener('click', () => { if (S.place === 'gnd') { if (!S.play && S.t >= FL.f.T) S.t = 0; S.play = !S.play; } else if (S.place === 'near') { if (!S.scan && S.d >= 1) S.d = 0; S.scan = !S.scan; } else { if (!S.sweep && S.x >= 1) S.x = 0; S.sweep = !S.sweep; } changed(); syncUi(); });

/* ---------- Bedienung ---------- */
const setOut = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
let slT = 0; for (const k of ['M', 'ft', 'w', 'am']) { const e = $('#' + k + 'Sl'); e.addEventListener('input', () => { const mv = k === 'M' || k === 'ft', fr0 = FL.f ? S.t / FL.f.T : 0; S[k] = +e.value; if (mv) { cap(); keepPos(fr0); } changed(); const n = performance.now(); if (n - slT > 60) { slT = n; syncUi(); } }); e.addEventListener('change', () => { syncUi(); if (k === 'ft' && !go.free) go(S.view); }); }
for (const k of ['rays', 'cone', 'carpet', 'tilt']) $('#' + k + 'Btn').addEventListener('change', e => { S[k] = e.target.checked; changed(); syncUi(); });
const BOX = { am: () => S.mode === 'both' || (S.mode === 'slice' && S.tilt), w: areaOK, tilt: () => S.mode === 'slice', hump: () => S.mode === 'real', drag: () => S.mode === 'both', acc: () => S.kind !== 'steady' };
function syncUi() {
  buildViews(); const sv = (id, v) => { if (!$(id).matches(':active')) $(id).value = v; }; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', lesActive(b.dataset.act))); $$('[data-box]').forEach(e => { e.hidden = !BOX[e.dataset.box](); });
  { const l = LIM[S.ac], a = $('#MSl'), b = $('#ftSl'); a.min = S.kind === 'steady' ? l[0] : 1.3; a.max = l[1]; b.min = l[2]; b.max = l[3]; } sv('#MSl', S.M); sv('#ftSl', S.ft); sv('#wSl', S.w); sv('#amSl', S.am); for (const k of ['rays', 'cone', 'carpet', 'tilt']) $('#' + k + 'Btn').checked = S[k];
  setOut('#MOut', f2(S.M)); setOut('#ftOut', ftS(S.ft)); setOut('#wOut', S.w < 0.02 ? 'YF-102' : S.w > 0.98 ? 'F-102A' : 'in between'); setOut('#amOut', f2(S.am));
  if (S.place === 'gnd') { const v = lesVal, h = [['Overpressure below', v('psf')], ['Time between the bangs', v('dt')], ['Carpet width', v('wid')], ['Delay after the overflight', v('del')], ['Cut-off Mach number', v('mc')], ['Mach angle', S.M > 1.001 ? v('mu') : 'none']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''), t = $('#boTab'); if (S.kind === 'steady' && t._h !== h) { t._h = h; t.innerHTML = h; } t.hidden = S.kind !== 'steady'; }
  if (TASK.k !== TASK.on) { TASK.k = TASK.on; drawTasks(); } if (LES) { LES.refresh(); lesAfter(); } uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Mach angle', 'sin μ = 1 / M'], ['Cut-off Mach number at FL360, ISA', 'about 1.15'], ['Carpet width', '1 mile per 1000 ft'], ['Concorde in cruise', '1.9 psf, 93 Pa'], ['Focus boom', '2 to 5 times'], ['Transonic area rule', 'cuts across the flow'], ['Supersonic area rule', 'cuts at the Mach angle']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse, hell und dunkel ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); const a0 = camera.aspect; camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.02) go(S.view, true); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
const themeCh = () => { applyTheme(); shadows(); changed(); };
new MutationObserver(themeCh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeCh);

/* ---------- Bildschleife ---------- */
const sunV = V(0, 0, 0);
function placeAll(dt) {
  const hall = S.place === 'area' && areaOK(); if (S.place === 'gnd') placeGnd(dt); else if (S.place === 'near') placeNear(dt); else placeArea(dt);
  if (hall) { keyL.position.set(6, 17, 8); keyL.target.position.set(0, 4, 0); hemiL.intensity = TH.hemi * 0.55; keyL.intensity = TH.key * 0.95; return; }
  const r = keyL.shadow.camera.right; if (S.place !== 'gnd') CLOUDS.step(dt, 0, S.place === 'area' ? 120 : 0); sunV.copy(SUN); keyL.position.copy(sunV).multiplyScalar(r * 3 + 20); keyL.target.position.set(0, 0, 0); if (S.place === 'near') keyL.position.z *= -1; hemiL.intensity = TH.hemi; keyL.intensity = TH.key * 1.1;
}
controls.addEventListener('start', () => { go.free = true; tw = null; });
// Karte geht auf oder zu oder wird höher: Ausschnitt neu wählen, solange niemand selbst gedreht hat
let hudK = ''; function refit() { const b = hudBox(), k = b ? Math.round(b.b / 24) + ',' + Math.round(b.l / 24) : ''; if (k === hudK) return; hudK = k; if (!go.free) go(S.view); }
const DRAWS = [['#trCv', drawTrace, 'gnd'], ['#neCv', drawNear, 'near'], ['#arCv', drawArea, 'area'], ['#drCv', drawDrag, 'area']];
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; for (const [id, f, p] of DRAWS) { const e = $(id); if (p === S.place && e.offsetParent !== null) f(chartBase(e)); } lesAfter(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  placeAll(dt); stepTask(dt);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; relabel(); updBar(); const [ti, h] = hudHtml(), tc = $('#trace'); setOut('#hudT', ti); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } updCall(); let D = S.place === 'gnd' ? (S.kind === 'steady' && !S.rays ? drawTrace : null) : S.place === 'near' ? drawNear : S.mode === 'both' ? drawDrag : drawArea; tc.hidden = !D; $('#hud').classList.toggle('graph', S.place === 'near' || (S.place === 'gnd' && S.view === 'house')); if (D) D(small(tc)); refit(); }
  renderer.render(scene, camera); updLabels(); drawPanels(now);
}
function tick(now) { if (window.BOOM.stop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); drawTasks();
const TABP = { boom: 'gnd', near: 'near', area: 'area' };
Rahmen.init({ onTab: n => { if (TABP[n] && S.place !== TABP[n]) { TASK.on = null; setPlace(TABP[n]); } changed(); syncUi(); }, onLayout: resize });
S.t = 150; setPlace('gnd', 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
