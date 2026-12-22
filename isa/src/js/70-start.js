// Start: Zeit (Ballon steigt, beide Cessnas starten zusammen), Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs «Air» und
// «Take-off», Grösse, Bildschleife.

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 3800); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); AC.a = acAt(OW, S.t); AC.r = acAt(RE, S.t); }
function cross(t0, t1, k) { return k > 0 && t0 < k * DT && t1 >= k * DT; }
function advance(dt) {
  if (S.place === 'col') { if (S.asc) { S.h = Math.min(82000, S.h + dt * S.rate * 700); if (S.h >= 82000) { S.hold = (S.hold || 0) + dt; if (S.hold > 2.5) { S.hold = 0; S.h = 0; } } } return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3) { S.hold = 0; S.t = S.from || 0; acUpdate(); go(S.view); } return; }
  S.hold = 0; const t0 = S.t; S.t += dt * S.rate; acUpdate(); if (S.quiz) return;
  if (cross(t0, S.t, RE.lift)) say('blue', gLvl(), 'Lift-off after ' + f10(RE.roll) + ' ft');
  if (cross(t0, S.t, OW.lift)) say('red', 'Today', 'Lift-off after ' + f10(OW.roll) + ' ft');
  if (cross(t0, S.t, OW.i50)) say('red', 'Today', '50 ft after ' + f10(OW.d50) + ' ft');
  if (cross(t0, S.t, OW.iLake)) say('amber', 'St. Moritz lake', f10(OW.lakeH) + ' ft above the water', 5000);
}
const AIRL = 0.0013;
function placeAc() {
  const vis = S.place === 'sam', nose = S.view === 'nose';
  for (const [g, R, a, k, sh] of [[OWN, OW, AC.a, 0, shOwn], [GHO, RE, AC.r, 1, shGho]]) {
    g.visible = vis && !(k === 0 && inCab(S.view)) && !(k === 1 && nose); const gnd = a.ph === 'to', pitch = gnd ? 1.5 : a.ph === 'lift' ? 5 : clamp(Math.atan2(a.vs / 101.27, Math.max(40, a.tas)) / DEG + 3.5, 0, 13), sc = g.scale.x, n = a.hdg * DEG + Math.PI / 2, o = k ? 0.0135 * sc : 0;
    const x = a.x + Math.sin(n) * o, z = a.z - Math.cos(n) * o; g.position.set(x, gnd ? hAt(a.x, a.z) + (C172.userData.low + 0.0001) * sc : Math.max(Y(a.ft) + C172.userData.low * sc, hAt(a.x, a.z) + C172.userData.low * sc), z); g.rotation.set(a.bank * DEG, headRot(a.hdg), pitch * DEG); sh(g, a.hdg);
  }
}
function scaleAc() { const px = S.view === 'chase' ? 110 : S.view === 'rwy' ? 58 : 50; for (const g of [OWN, GHO]) g.scale.setScalar(clamp(camera.position.distanceTo(g.position) * PX.k * px / OWNL, 1, 260)); }

/* ---------- Beschriftungen im Bild ---------- */
const col = () => S.place === 'col', sam = () => S.place === 'sam', out = () => sam() && !inCab(S.view);
const tickX = () => S.view === 'low' ? CX - CW * 0.8 : CX - CW;
for (let h = 0; h <= 80000; h += 10000) { const o = label(h ? fmt(h) + ' ft' : 'Sea level', '', '#fff', () => V(tickX(), Y(h), CZP), () => col() && (S.view === 'col' || S.view === 'low') && !(S.probe === 'balloon' && h > S.h - 2500 && h < S.h + 9500 && S.view === 'col'), 6); o.d.className = 'lbl tick'; o.d.setAttribute('data-ar-keep', ''); }
for (const h of [5000, 15000]) { const o = label(fmt(h) + ' ft', '', '#fff', () => V(tickX(), Y(h), CZP), () => col() && S.view === 'low', 6); o.d.className = 'lbl tick'; o.d.setAttribute('data-ar-keep', ''); }
const lbC = {};
for (const [k, n] of [['T', 'Temperature'], ['p', 'Pressure'], ['r', 'Density']]) { const o = lbC[k] = label(n, '', RCOL[k], () => S.probe === 'none' ? cvPt(k, air(), S.view === 'low' ? 12000 : k === 'T' ? 26000 : k === 'p' ? 12000 : 7000) : cvPt(k, air(), S.h), () => col() && S.view !== 'box' && { T: S.cT, p: S.cP, r: S.cR }[k], 2); o.d.classList.add('probe'); }
const lbTrop = label('Tropopause', '', '#7f9be0', () => V(CX + CW * 0.45, Y(air().trop), CZP), () => col() && S.tro && S.view === 'col', 3);
for (const p of LEVS) { const o = label(p + ' hPa', fmt(Math.round(ISA.hOf(p) / 100) * 100) + ' ft in ISA', '#2f8cff', () => V(CX + CW * 0.8, Y(air().hOf(p)), CZP), () => col() && S.lev && S.view !== 'box', 4); }
const upFt = () => S.da ? daNow().da : daNow().pa;
const lbDa0 = label('Samedan', '5,600 ft', MAG, () => V(CX + CW * 0.72, Y(RW.ft), CZP), () => col() && S.view === 'low' && (S.da || S.pa), 1);
const lbDa1 = label('Density altitude', '', AMB, () => V(CX - CW * 0.3, Y(upFt()), CZP), () => col() && S.view === 'low' && (S.da || S.pa) && Math.abs(upFt() - RW.ft) > 100, 1);
const lbCe = CEILS.map(([r, c]) => label(r === 100 ? 'Service ceiling' : r + ' ft/min', '', c, () => V(CX - CW * 0.3, Y(ceilOf(r, S.dT)), CZP), () => col() && S.ceil, 2));
label('Balloon', '', '#e8590c', () => BAL.position.clone().add(V(0, 0.42 * balK(S.h) * 2.3 + 1.5, 0)), () => col() && S.probe === 'balloon' && S.view === 'col', 4);
const FLB = [['Cessna 172', '8,000 ft'], ['A321neo', '37,000 ft'], ['Concorde', '56,000 ft'], ['U-2', '70,000 ft']].map(([n, s]) => label(n, s, '#0b2350', () => { const f = FLEET.find(q => q.name === n); return f ? f.g.position.clone().add(V(0, 0.75, 0)) : V(0, -99, 0); }, () => col() && S.planes && S.view !== 'box' && FLEET.some(q => q.name === n), 3));
const up = (o, k) => () => V(o.position.x, o.position.y + 0.003 * o.scale.x * (k || 1), o.position.z);
const lbOwn = label('Today', '', MAG, up(OWN), () => out() && S.view !== 'nose' && !S.boxes, 1), lbGho = label('Sea level', '', BLU, up(GHO), () => sam() && S.view !== 'nose' && !S.boxes && !(inCab(S.view) && AC.r.s < AC.a.s), 1);
const lbL0 = label('Lift-off today', '', MAG, () => MK.o.lift.clone().add(V(0, 0.012, 0)), () => out() && S.marks && (S.view === 'rwy' || S.view === 'side'), 2), lbL1 = label('Lift-off sea level', '', BLU, () => MK.r.lift.clone().add(V(0, 0.012, 0)), () => out() && S.marks && (S.view === 'rwy' || S.view === 'side'), 2);
const lb50 = [['o', MAG], ['r', BLU]].map(([k, c]) => label('50 ft', '', c, () => MK[k].g50.clone().add(V(0, Y(50), 0)), () => out() && S.marks && S.view === 'rwy', 4));
const lbB0 = label('Sea level', '1.225 kg/m³', BLU, () => BOXR.g.position.clone().add(V(0, 0.0052, 0)), () => sam() && S.boxes, 1), lbB1 = label('Today', '', MAG, () => BOXO.g.position.clone().add(V(0, 0.0052, 0)), () => sam() && S.boxes, 1);
const at = (x, z, h) => () => V(x, hAt(x, z) + (h || 0.05), z);
label('St. Moritz lake', '5,800 ft', '#1d6fe0', at(LAKE.x, LAKE.z), () => out() && S.dir === '21' && ['over', 'back'].includes(S.view), 3);
label('Samedan', '5,600 ft', '#64748b', at(3.55, -2.55), () => out() && S.view === 'over', 3);
label('Silvaplana', '5,900 ft', '#64748b', at(-2.9, 6.4), () => out() && S.dir === '21' && S.view === 'over', 5);
label('Zuoz', '', '#64748b', at(9.4, -10.4), () => out() && S.dir === '03' && S.view === 'over', 5);
function fillLabels() {
  const A = air(), a = A.at(S.view === 'low' && S.probe === 'none' ? 12000 : S.h), pr = S.probe !== 'none';
  setLabel(lbC.T, 'Temperature', pr ? deg1(a.t) + ' °C' : ''); setLabel(lbC.p, 'Pressure', pr ? Math.round(a.p) + ' hPa' : ''); setLabel(lbC.r, 'Density', pr ? a.r.toFixed(3) + ' kg/m³' : '');
  setLabel(lbTrop, 'Tropopause', f10(A.trop + 0.1) + ' ft, ' + deg1(A.tT) + ' °C'); if (S.da || S.pa) setLabel(lbDa1, S.da ? 'Density altitude' : 'Pressure altitude', f10(upFt()) + ' ft'); if (S.ceil) lbCe.forEach((o, i) => setLabel(o, CEILS[i][0] === 100 ? 'Service ceiling' : CEILS[i][0] + ' ft/min', f10(ceilOf(CEILS[i][0], S.dT)) + ' ft'));
  if (sam()) {
    const g = gLvl(); setLabel(lbOwn, 'Today', AC.a.ph === 'to' ? kt(AC.a.ias) : '+' + f10(Math.max(0, AC.a.ft - RW.ft)) + ' ft'); setLabel(lbGho, g, AC.r.ph === 'to' ? kt(AC.r.ias) : '+' + f10(Math.max(0, AC.r.ft - RW.ft)) + ' ft');
    setLabel(lbL0, 'Lift-off today', f10(OW.roll) + ' ft'); setLabel(lbL1, 'Lift-off ' + g.toLowerCase(), f10(RE.roll) + ' ft'); setLabel(lb50[0], '50 ft', f10(OW.d50) + ' ft'); setLabel(lb50[1], '50 ft', f10(RE.d50) + ' ft');
    const r = REFS[S.ref]; setLabel(lbB0, g, rhoOf(r.pa0, r.t, 0).toFixed(3) + ' kg/m³'); setLabel(lbB1, 'Today', rhoOf(today().pa0, S.oat, S.rh).toFixed(3) + ' kg/m³');
  }
}

/* ---------- Kameras ---------- */
const VIEWS = { col: [['col', 'Whole column', 'All'], ['low', 'Lowest part', 'Low'], ['box', 'Box of air', 'Box']], sam: [['over', 'Overview', 'All'], ['rwy', 'Runway', 'Rwy'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['pilot', 'Pilot', 'Pilot'], ['back', 'Valley', 'Valley'], ['nose', 'Propeller', 'Prop'], ['boxes', 'Boxes', 'Boxes']] };
let viewK = '';
const noseOn = () => S.view === 'nose' || LES && LES.current >= 0 && S.place === 'sam' && !S.quiz && lessonItems[LES.current].set.view === 'nose';
function viewBtns() {
  const L = VIEWS[S.place].filter(v => v[0] === 'box' ? S.probe === 'box' : v[0] === 'boxes' ? S.boxes : v[0] === 'nose' ? noseOn() : S.boxes || noseOn() ? !['side', 'back'].includes(v[0]) : true), k = L.map(v => v[0]).join(); if (k !== viewK) { viewK = k; $('#camSeg').innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); $$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const inCab = v => v === 'pilot';
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const follows = v => ['chase', 'side', 'back', 'pilot', 'nose'].includes(v);
const acP = () => V(AC.a.x, Math.max(Y(AC.a.ft), hAt(AC.a.x, AC.a.z)) + 0.0013, AC.a.z);
const OVER = { 21: { r: 5.4, d: [0.55, 0.5, 0.72] }, '03': { r: 5.4, d: [0.75, 0.62, 0.45] } };
function anchor(v) { if (follows(v)) return acP(); if (v === 'low') return V(CX, 2.7, CZ); if (v === 'box') return BOX1.g.position.clone(); if (v === 'boxes') return boxSpot(0).p.lerp(boxSpot(1).p, 0.5); if (v === 'rwy') { const p = wayAt(S.dir, WAYS[S.dir][0].s + 0.405); return V(p.x, hAt(p.x, p.z), p.z); } if (v === 'over') { const s = WAYS[S.dir][0].s + Math.max(5.5, AC.a.s + 0.6), p = wayAt(S.dir, s), q = wayAt(S.dir, s - 1); return V((p.x + q.x) / 2, 2.15, (p.z + q.z) / 2); } return V(CX, Y(37500), CZ); }
function frame(c, k) {
  const hud = $('#hud'), hw = !phone() && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const sh = rt.multiplyScalar(hw / 2 * D * PX.k * (k || 0.4)); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => follows(id) ? camPose0(id) : frame(camPose0(id), { col: 0.7, low: 0.35, rwy: 0.05, boxes: 0.9, over: 0.6 }[id] || 0.4);
function camPose0(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.15 / Math.max(0.5, camera.aspect)), a = AC.a, t = anchor(id), d = dirT(a.hdg), n = dirT(a.hdg + 90), u = V(0, 1, 0), add = (b, s, h) => t.clone().addScaledVector(d, b).addScaledVector(n, s).addScaledVector(u, h);
  if (id === 'col') { const c = phone() && S.planes, D = 44 * Math.max(1, 0.86 / camera.aspect) * (c ? 1.2 : 1); if (c) t.y += 2.2; return { t, p: V(CX - D * 0.1, t.y + D * 0.06, CZ + D) }; }
  if (id === 'low') { const D = 14.5 * f; return { t, p: V(CX - D * 0.05, t.y + D * 0.17, CZ + CD + D * 0.88) }; }
  if (id === 'box') return { t, p: t.clone().add(V(4.5, 3.2, 11.5).multiplyScalar(f)) };
  if (id === 'boxes') { const s = 0.04 * f; return { t: add(0.002, -0.006, 0.0005), p: add(-s * 0.75, -s * 0.85, s * 0.3) }; }
  if (id === 'rwy') { const s = 1.12 * f, w = S.dir === '21' ? 1 : -1; return { t, p: t.clone().addScaledVector(dirT(a.ph === 'to' ? a.hdg : S.dir === '21' ? 207 : 27).cross(u).multiplyScalar(w), s * 0.88).add(V(0, s * 0.4, 0)) }; }
  if (id === 'chase') { const b = (a.ph === 'to' || a.ph === 'lift' ? 0.042 : 0.1) * f; const lo = phone() && S.chart !== 'prof' ? 0.7 : 0; return { t: add(b * 1.2, b * (0.18 - lo * 0.4), b * (0.02 - lo * 0.4)), p: add(-b, -b * 0.2, b * 0.36) }; }
  if (id === 'pilot') { const h = dirT(a.hdg), e = t.clone(); return { p: e, t: e.clone().add(V(h.x * 2, a.ph === 'to' ? -0.02 : -0.09, h.z * 2)) }; }
  if (id === 'back') return { t: add(1.5, 0, -0.25), p: add(-1.2 * f, -0.1, 0.5 * f) };
  if (id === 'nose') return { t: add(0.001, 0, 0.0003), p: add(0.0125 * f, -0.0075 * f, 0.0022) };
  if (id === 'side') { const L = (a.ph === 'to' || a.ph === 'lift' ? 0.06 : 0.6) * f; return { t: add(L * 0.15, 0.006, 0.001), p: add(L * 0.25, -L, a.ph === 'to' || a.ph === 'lift' ? 0.012 : L * 0.25) }; }
  const o = OVER[S.dir]; return { t, p: t.clone().add(V(...o.d).normalize().multiplyScalar(o.r * 2.6 * f)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastPh = '';
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const jump = VIEWS.col.some(v => v[0] === S._v) !== VIEWS.col.some(v => v[0] === id); if (id === 'box') stepBoxes(0); S.view = S._v = id; controls.enabled = !inCab(id); viewBtns(); const c = camPose(id);
  visibility(); showBtn(id); lastAnchor = anchor(id); lastTrk = AC.a.hdg; lastPh = AC.a.ph; camera.up.set(0, 1, 0);
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t }; changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = AC.a.hdg; return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-AC.a.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 3) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase' || S.view === 'back') { const dh = w180(AC.a.hdg - lastTrk) * DEG; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  lastTrk = AC.a.hdg; if (lastPh !== AC.a.ph) { const was = lastPh; lastPh = AC.a.ph; if (AC.a.ph === 'climb' && was === 'lift' && (S.view === 'chase' || S.view === 'side')) go(S.view); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function hudHtml() {
  const row = (n, a, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="ok">${a}</td></tr>`, r2 = (n, a, b, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="o">${a}</td><td class="r">${b}</td></tr>`;
  if (col()) {
    const ft = S.da || S.pa ? RW.ft : S.h, A = air().at(ft), i = ISA.at(ft), d = A.t - i.t; if (S.crh) A.r = rhoOf(ISA.hOf(A.p), A.t, S.crh);
    if (phone() && S.planes && S.view === 'col') return row('Altitude', fmt(ft) + ' ft') + row('Density', A.r.toFixed(3) + ' kg/m³');
    return row('Altitude', fmt(ft) + ' ft') + row('Temperature', deg1(A.t) + ' °C') + row('Pressure', (A.p < 100 ? A.p.toFixed(1) : Math.round(A.p)) + ' hPa') + row('Density', A.r.toFixed(3) + ' kg/m³') + row('Share of sea level', Math.round(A.r / R0 * 100) + ' %', 1) + (isStd() ? row('1 hPa is', Math.round(ftPerHpa(ft)) + ' ft', 1) : row('Compared with ISA', isaTxt(d) + (Math.abs(d) < 0.5 ? '' : ' °C')));
  }
  const a = AC.a, r = AC.r, h = q => q.ph === 'to' ? 'ground' : f10(q.ft - RW.ft) + ' ft';
  return `<tr><th></th><th>Today</th><th>${gLvl()}</th></tr>` + r2('Density alt.', f10(OW.da), f10(RE.da)) + r2('IAS', kt(a.ias), kt(r.ias)) + r2('TAS', kt(a.tas), kt(r.tas)) + r2('Climb ft/min', f10(a.vs), f10(r.vs)) + r2('Height gained', h(a), h(r)) + r2('Distance', a.s < 1.85 ? f10(a.s / FTK) + ' ft' : (a.s / 1.852).toFixed(1) + ' NM', r.s < 1.85 ? f10(r.s / FTK) + ' ft' : (r.s / 1.852).toFixed(1) + ' NM', 1);
}
const callEl = $('#call');
function updCall(now) {
  const k = callMsg && now < callT && sam() ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs ---------- */
const SL = [['h', '#hSl'], ['dT', '#dTSl'], ['cq', '#cqSl'], ['crh', '#crhSl'], ['oat', '#oatSl'], ['qnh', '#qnhSl'], ['rh', '#rhSl'], ['lb', '#lbSl'], ['hw', '#hwSl']];
const OUTS = { h: () => fmt(S.h) + ' ft', dT: () => S.dT ? 'ISA ' + sgn(S.dT) + ' °C' : 'ISA', cq: () => S.cq + ' hPa', crh: () => S.crh + ' %', oat: () => deg0(S.oat) + ' °C', qnh: () => S.qnh + ' hPa', rh: () => S.rh + ' %', lb: () => fmt(S.lb) + ' lb · ' + fmt(S.lb * 0.4536) + ' kg', hw: () => S.hw ? S.hw + ' kt' : 'calm' };
for (const [k, id] of SL) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'h') { S.asc = false; if (S.probe === 'none') S.probe = 'balloon'; } if (sam()) reFly(); syncUi(); });
const SEGS = [['#latSeg', 'lat'], ['#probeSeg', 'probe'], ['#dirSeg', 'dir'], ['#refSeg', 'ref'], ['#chartSeg', 'chart']];
for (const [id, k] of SEGS) $$(id + ' button').forEach(b => b.addEventListener('click', () => {
  S[k] = b.dataset.k; if (k === 'lat' && S.lat !== 'std') { S.dT = 0; S.cq = 1013; S.da = S.pa = S.ceil = false; } if (k === 'dir') { S.t = 0; S.from = 0; reFly(); go(S.view); } if (k === 'ref') reFly();
  if (k === 'probe') { if (S.probe === 'box') go('box'); else if (S.view === 'box') go('col'); } syncUi();
}));
const SW = [['#cTBtn', 'cT'], ['#cPBtn', 'cP'], ['#cRBtn', 'cR'], ['#levBtn', 'lev'], ['#troBtn', 'tro'], ['#daBtn', 'da'], ['#ceilBtn', 'ceil'], ['#planesBtn', 'planes'], ['#marksBtn', 'marks'], ['#boxesBtn', 'boxes']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'da' && S.da) { S.cR = true; S.pa = false; } if ((k === 'da' || k === 'ceil') && S[k]) go('low'); if (k === 'planes' && S.planes) go('col'); if (k === 'boxes') { if (S.boxes) { S.t = 0; acUpdate(); S.play = false; go('boxes'); } else if (S.view === 'boxes') go('chase'); } syncUi(); });
$('#againBtn').addEventListener('click', () => { S.t = 0; S.from = 0; S.play = true; S.boxes = false; if (['nose', 'boxes', 'over'].includes(S.view)) S.view = 'rwy'; acUpdate(); go(S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
// In der Säule heisst «Play»: der Ballon steigt
const running = () => S.play && (sam() || S.asc);
function togglePlay() { const on = !running(); S.play = on || !sam(); if (col()) { S.asc = on; if (on) { if (S.probe === 'none') S.probe = 'balloon'; if (S.h > 81000) S.h = 0; } } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 2, 4, 8]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
});
function airTable() {
  const a = air().at(S.h), pa = ISA.hOf(a.p), r = (x, y) => `<tr><td>${x}</td><td>${y}</td></tr>`, rh = rhoOf(pa, a.t, S.crh);
  return r('Temperature', deg1(a.t) + ' °C · ' + Math.round(a.t + KELV) + ' K') + r('Compared with ISA', isaTxt(a.t - isaT(S.h))) + r('Pressure', a.p.toFixed(1) + ' hPa · ' + Math.round(a.p / P0 * 100) + ' %') + r('Density', rh.toFixed(3) + ' kg/m³ · ' + Math.round(rh / R0 * 100) + ' %') + r('1 hPa is', Math.round(ftPerHpa(S.h)) + ' ft') + r('Pressure altitude', f10(pa) + ' ft') + r('Density altitude', f10(daOf(pa, a.t, S.crh)) + ' ft');
}
function chainHtml() {
  const o = today(), pa = o.pa0, i = isaT(pa), d = S.oat - i, c = (n, v, s, k) => `<div${k ? ' class="sum"' : ''}><span>${n}</span><b>${v}</b><small>${s}</small></div>`;
  return c('Elevation', '5,600 ft', 'Samedan') + c('Pressure altitude', f10(pa) + ' ft', `5,600 + 27 × (1013 − ${S.qnh}) = ${fmt(5600 + 27 * (1013 - S.qnh))} ft`) + c('Deviation from ISA', sgn(Math.round(d)) + ' °C', `OAT ${deg0(S.oat)} °C, ISA here ${deg0(i)} °C`) +
    c('Density altitude', f10(OW.da) + ' ft', `rule: + 120 × ${deg0(d)} = ${f10(daRule(pa, S.oat))} ft${S.rh ? ', humidity adds ' + f10(OW.da - daOf(pa, S.oat, 0)) + ' ft' : ''}`, 1) +
    c('Take-off run', f10(OW.roll) + ' ft', `sea level, ISA: ${f10(rollAt(0, 15))} ft`) + c('To 50 ft', f10(OW.d50) + ' ft', `with 50 % reserve ${f10(OW.d50 * 1.5)} ft of ${fmt(5905)} ft`) + c('TAS at lift-off', kt(VR * Math.sqrt(S.lb / MTOM) / Math.sqrt(sigma(pa, S.oat, S.rh))), `IAS ${kt(VR * Math.sqrt(S.lb / MTOM))}`) +
    c('Rate of climb', f10(OW.vs0) + ' ft/min', `${f10(OW.grad)} ft per NM, just after take-off`, 1);
}
function syncUi() {
  flight();
  for (const [k, id] of SL) { const e = $(id); if (+e.value !== S[k]) e.value = S[k]; setOut(id.replace('Sl', 'Out'), OUTS[k]()); }
  for (const [id, k] of SEGS) $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', S[k] === b.dataset.k)); for (const [id, k] of SW) $(id).checked = !!S[k];
  $$('[data-only]').forEach(e => { e.hidden = S.lat !== e.dataset.only; });
  viewBtns(); const pb = $('#playBtn'), on = running(); pb.innerHTML = on ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', on ? 'Pause' : col() ? 'Let the balloon rise' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', col() ? 'Air at this altitude' : 'Same aircraft, two days');
  setOut('#chain', chainHtml()); setOut('#airTbl', airTable()); if (LES) LES.refresh(); visibility(); changed();
}
function visibility() {
  const s = sam(), it = s ? [[MAG, 'Today'], [BLU, gLvl()]] : [...(S.cT ? [[RCOL.T, 'Temperature']] : []), ...(S.cP ? [[RCOL.p, 'Pressure']] : []), ...(S.cR ? [[RCOL.r, 'Density']] : []), ...(!isStd() || S.da || S.pa ? [['#ffffff', 'ISA']] : [])];
  $('#legend').hidden = !it.length || S.view === 'box'; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); $('#inst').hidden = !s || phone() && S.chart === 'prof' && !['over', 'back'].includes(S.view) || S.view === 'boxes'; stage.style.setProperty('--iw', s && !phone() && S.view !== 'boxes' ? '310px' : '0px');
}
function buildInfo() {
  $('#specs').innerHTML = [['ISA at sea level', '15 °C · 1013.25 hPa · 1.225 kg/m³'], ['Lapse rate', '1.98 °C per 1,000 ft'], ['Tropopause', '36,090 ft · −56.5 °C'], ['Half the pressure', '18,000 ft'], ['Half the density', '22,000 ft'], ['Pressure altitude', '27 ft per hPa'], ['Density altitude', '120 ft per °C'], ['TAS above IAS', '2 % per 1,000 ft'], ['C172S climb, sea level', '730 ft/min'], ['C172S service ceiling', '14,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; if (Math.abs(a0 - camera.aspect) > 0.08 && AC.a) go(S.view, true);
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  placeAc();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z), cab = inCab(S.view), gnd = AC.a.ph !== 'climb'; if (!cab) { const g = low + (sam() ? S.view === 'nose' || S.view === 'boxes' ? 0.0008 : gnd ? 0.004 : 0.03 : 0.2); if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); } }
  skyU.uHigh.value = col() && S.view === 'col' ? 1.15 : 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1); terrU.uFogD.value = col() && S.view === 'col' ? 0.006 : 0.0095;
  { const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : S.view === 'boxes' ? 0.2 : col() ? 12 : camera.position.distanceTo(OWN.position)) * 0.06, 0.0008, 0.8); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  scaleAc(); placeAc(); terrLod(); drawDrop(); stepColumn(now); fillLabels();
  const s = sam(); PATHO.visible = PATHR.visible = s && !cab && !['nose', 'boxes', 'rwy'].includes(S.view) && AC.a.ph === 'climb' || s && S.view === 'over'; PATHG.visible = PATHO.visible && S.view !== 'chase'; MARK.visible = s && S.marks && !cab;
  CU.step(); TREES.step(camera.position); if (col()) TREES.im.visible = false;
  renderer.render(scene, camera); updLabels(); updCall(now); if (s) PROF.draw();
}
function tick(now) {
  if (!window.ISA3D_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) advance(dt); spinFans(dt); stepBoxes(dt); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    if (S.asc) { $('#hSl').value = S.h; setOut('#hOut', OUTS.h()); if (!$('[data-panel=air]').hidden) setOut('#airTbl', airTable()); }
    if (LES && LES.current >= 0) lesAfter();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 70; controls.minDistance = 0.01; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 260; camera.updateProjectionMatrix();
flight(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
// «Air» zeigt die Säule, «Take-off» Samedan; «Lessons» stellt die offene Lektion wieder her
function toPlace(p) { if (S.place === p) return; const keep = S.lat; Object.assign(S, DEF, { place: p, lat: keep }); if (p === 'sam') { S.view = 'rwy'; S.t = S.from = 0; S.rate = 1; } else { S.view = 'col'; S.cP = S.cR = true; } flight(); acUpdate(); go(S.view); syncUi(); }
let lesAway = false;
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); return; }
  if (S.quiz || QZ.saved) { quizOff(); go(S.view); syncUi(); }
  if (n === 'air') toPlace('col'); else if (n === 'fly') toPlace('sam');
  if (n === 'lessons') { if (lesAway && LES && LES.current >= 0) openLesson(LES.current); lesAway = false; } else lesAway = true;
  changed();
}, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { planes: true, probe: 'none', cP: true, cR: true }); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
