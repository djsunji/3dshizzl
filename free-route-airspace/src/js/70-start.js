// Start: Beschriftungen, Ansichten, Antippen, Anzeigen, Bedienung, Grösse, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches, hid = () => !!S.quiz && !QZ.answered, upY = fl => YF(fl) * S.lift;
const G3 = (p, y) => V(X3(p[0]), y, Z3(p[1]));

/* ---------- Beschriftungen ---------- */
const apEnd = [0, 1].map(e => label('', '', '#0f9d58', () => G3(FR.AP[e ? FR.RT[S.rt].b : FR.RT[S.rt].a].p, 0.4), () => S.mode === 'compare' && S.view !== 'air', 1)); apEnd.forEach(o => o.d.setAttribute('data-ar-keep', ''));
const lbA = label('Airways', '', COL.awy, () => PLA.position.clone().add(V(0, S.view === 'air' ? 1.2 : 1.4, 0)), () => PLA.visible, 2), lbF = label('Free route', '', COL.fra, () => S.show === 'both' && S.view !== 'air' ? PLF.position.clone().add(V(0, -0.02, 0.085).multiplyScalar(camera.position.distanceTo(PLF.position))) : PLF.position.clone().add(V(0, 1.3, 0)), () => PLF.visible, 0);
for (const t of FR.TRA) label(t.n, `FL${String(t.b).padStart(3, '0')}–FL${t.t}`, COL.tra, () => G3(t.c, upY(Math.min(t.t, TOPF)) + 0.3), () => traOn().includes(t.id) && !hid(), 1);
// Mitte eines Staats zum Beschriften: Punkt im Innern mit dem grössten Abstand zum Rand (grobes Raster)
const CEN = {}; for (const k in FR.C) { const b = FR.BOX[k], R = FR.RING[k][0]; let m = -1; for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = lerp(b[0], b[2], i / 14), n = lerp(b[1], b[3], j / 14); if (!FR.inPoly(R, x, n) || Math.abs(x) > 2300 || Math.abs(n) > 1800) continue; let d = 1e9; for (const p of R) d = Math.min(d, Math.hypot(p[0] - x, p[1] - n)); if (d > m) { m = d; CEN[k] = [x, n]; } } if (!CEN[k]) CEN[k] = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
Object.assign(CEN, { GB: FR.proj(-1.8, 53), IE: FR.proj(-8, 53.2), NO: FR.proj(9.5, 61.5), IT: FR.proj(12.8, 42.8), GR: FR.proj(22.3, 39.2), PT: FR.proj(-8.2, 39.7), ES: FR.proj(-3.8, 40.2), FR: FR.proj(2.6, 46.8), HR: FR.proj(16.2, 45.5), DK: FR.proj(9.3, 56), TR: FR.proj(33, 39), UA: FR.proj(31.5, 49), CY: FR.proj(33, 35), FI: FR.proj(26, 62.5), SE: FR.proj(15.5, 61.5) });
const GRPL = { see: [CEN.RO, 'SEE FRA'], secsi: [CEN.HR, 'SECSI FRA'], balt: [CEN.PL, 'BALTIC FRA'], bor: [CEN.SE, 'BOREALIS FRA'], esp: [CEN.ES, 'ESPORT FRA'] };
for (const g in GRPL) label(GRPL[g][1], '', FR.GRP[g][1], () => G3(GRPL[g][0], S.vol === 'all' ? upY(TOPF) : 0.4), () => S.mode === 'europe' && !S.sel && S.vol !== 'see' && S.yr >= 2026 && !hid(), 2);
const lbSt = label('', '', '#0b2350', () => G3(CEN[S.sel], (volSet().includes(S.sel) ? upY(TOPF) : 0) + 0.4), () => S.mode === 'europe' && !!S.sel && !hid(), 0); lbSt.d.setAttribute('data-ar-keep', '');
for (const k of FR.SEE) label(FR.C[k][0].replace(/ Republic/, ''), 'from ' + flT(k), FR.GRP.see[1], () => G3(CEN[k], S.view === 'low' ? upY(FR.floorOf(k)) : upY(TOPF) + 0.2), () => S.mode === 'europe' && S.vol === 'see' && S.sel !== k && !hid(), 1);
label('Serbia', 'not in this block', '#64748b', () => G3(CEN.RS, 0.3), () => S.mode === 'plan' && S.task === 't4', 2);
for (const e of ['a', 'b']) { const o = label('', '', COL.AD, () => G3(FR.AP[FR.TASK[S.task][e]].p, 0.4), () => S.mode === 'plan' && !!FR.AP[FR.TASK[S.task][e]] && !hid(), 0); o.tk = e; }
// Namen der Punkte auf der eigenen Route und des zuletzt berührten Punkts
let hover = null; const PL = [...Array(9)].map((_, i) => { const o = label('', '', COL.plan, () => { const q = o.q; return G3(q.p, upY(S.pfl) + 0.2); }, () => S.mode === 'plan' && !!(o.q = planL()[i]) && !hid(), 1); o.d.setAttribute('data-ar-keep', ''); return o; });
const lbH = label('', '', '#0b2350', () => G3(hover.p, upY(S.mode === 'plan' ? S.pfl : S.fl) + 0.2), () => !!hover && PTS.visible && !planL().includes(hover) && !hid(), 0); lbH.d.setAttribute('data-ar-keep', '');
const TN = [...Array(6)].map((_, i) => { const o = label('', '', COL.tra, () => V(CYL[i].position.x, (TBASE + CYL[i].scale.y) * S.lift + 0.1, CYL[i].position.z), () => S.mode === 'traffic' && CYL[i].visible && !hid() && (siteNow()[i] || { n: 0 }).n > 1, 3 + i); o.d.setAttribute('data-ar-keep', ''); return o; });
function updTexts() {
  if (S.mode === 'compare') { setLabel(apEnd[0], FR.AP[FR.RT[S.rt].a].n, ''); setLabel(apEnd[1], FR.AP[FR.RT[S.rt].b].n, ''); const n = o => fmt(Math.max(0, o.T - FR.posAt(o, S.t).d) / FR.NM); if (AWY) { setLabel(lbA, 'Airways', S.t >= AWY.end ? 'arrived' : n(AWY) + ' NM to go'); setLabel(lbF, 'Free route', S.t >= FRE.end ? 'arrived' : n(FRE) + ' NM to go'); } }
  if (S.sel) setLabel(lbSt, FR.C[S.sel][0], volSet().includes(S.sel) && flT(S.sel) ? 'from ' + flT(S.sel) : ''); if (S.mode === 'plan') { const L = planL(); PL.forEach((o, i) => { if (L[i]) setLabel(o, L[i].n, ''); }); for (const o of LB) if (o.tk) { const a = FR.AP[FR.TASK[S.task][o.tk]]; if (a) setLabel(o, a.n, ''); } }
  if (hover) setLabel(lbH, hover.n, { E: 'entry', X: 'exit', EX: 'entry and exit', I: 'intermediate', D: 'departure', A: 'arrival' }[S.mode === 'plan' ? kindOf(hover) : 'I']);
  if (S.mode === 'traffic') { const Q = siteNow(); TN.forEach((o, i) => { if (Q[i]) setLabel(o, String(Q[i].n), ''); }); }
}

/* ---------- Ansichten ---------- */
const MV = {
  europe: [['chart', 'Map', 'Map'], ['sky', '3D view', '3D'], ['see', 'SEE FRA', 'SEE'], ['low', 'From below', 'Below']],
  compare: [['sky', '3D view', '3D'], ['chart', 'From above', 'Above'], ['side', 'From the side', 'Side'], ['air', 'Behind the aircraft', 'Jet']],
  plan: [['chart', 'From above', 'Above'], ['sky', '3D view', '3D'], ['near', 'At the airport', 'Airport']],
  traffic: [['sky', '3D view', '3D'], ['chart', 'From above', 'Above']],
};
function buildViews() { const g = $('#camSeg'); if (g._k === S.mode) return; g._k = S.mode; g.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); g.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (S.mode === 'europe' && ['see', 'low'].includes(b.dataset.v)) S.vol = 'see'; go(b.dataset.v); syncUi(); })); }
const SEEC = FR.proj(20.6, 46.9), hAp = () => { const t = FR.TASK[S.task]; return FR.AP[t.a] ? t.a : FR.AP[t.b] ? t.b : ''; };
// Kamera: t Ziel, p Ort. fit(): Abstand so, dass ein Feld (halbe Breite a, halbe Tiefe b) aus der Richtung dir ganz im Bild liegt, frei von Karte und Leisten
function fit(P, dir, o) { o = o || {}; const a = fit1(P, dir, o, 0); if (!o.hud) return a; const b = fit1(P, dir, o, 1); return a.D <= b.D ? a : b; }
function fit1(P, dir, o, up) {
  const tn = Math.tan(camera.fov * DEG / 2), asp = Math.max(0.4, camera.aspect), d = dir.clone().normalize(), f = d.clone().negate(), r = V(0, 1, 0).cross(d).normalize(); if (r.lengthSq() < 0.5) r.set(1, 0, 0); const u = d.clone().cross(r).normalize(), w = stage.clientWidth || 1000, h = stage.clientHeight || 700, ph = phone();
  const L = -1 + 2 * 16 / w, R = 1 - 2 * (o.hud && !up ? (ph ? 148 : 276) : 14) / w, B = -1 + 2 * (ph ? 52 : S.mode === 'compare' ? 120 : 64) / h, Tp = 1 - 2 * (up ? (ph ? 150 : 200) : ph ? 74 : 58) / h, cx = (L + R) / 2, cy = (B + Tp) / 2, hx = (R - L) / 2, hy = (Tp - B) / 2;
  const c = P.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length); let D = 200; const t = c.clone();
  for (let k = 0; k < 24; k++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { const q = p.clone().sub(t), z = D + q.dot(f), x = q.dot(r) / (z * tn * asp), y = q.dot(u) / (z * tn); if (z < 1) { D += 20; } x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const s = Math.max((x1 - x0) / 2 / hx, (y1 - y0) / 2 / hy); t.addScaledVector(r, ((x0 + x1) / 2 - cx * s) * D * tn * asp).addScaledVector(u, ((y0 + y1) / 2 - cy * s) * D * tn); D *= 0.4 + 0.6 * s; }
  D = Math.max(D * (o.k || 1.04), o.min || 12); return { t, p: t.clone().addScaledVector(d, D), D };
}
const rout = () => [...(S.show !== 'fra' ? AWY.R : []), ...(S.show !== 'awy' ? FRE.R : [])].filter((_, i) => i % 3 === 0).concat([FRE.R[0], FRE.R[FRE.R.length - 1]]);
const seeP = y => FR.SEE.flatMap(k => FR.RING[k][0]).filter((_, i) => i % 3 === 0).map(p => G3(p, y));
function camPose(id) {
  const TOP = V(0, 1, 0.001);
  if (S.mode === 'europe') {
    if (id === 'see' || id === 'low') { const P = seeP(YF(95)).concat(seeP(YF(TOPF))); return fit(P, id === 'low' ? V(-0.55, 0.06, 1) : V(-0.35, 0.62, 1), { hud: 0 }); }
    const P = [[-1750, 1500], [1500, 1500], [-1750, -1450], [1500, -1450]].map(p => G3(p, 0)); return id === 'chart' ? fit(P, TOP, { k: phone() ? 0.86 : 0.98 }) : fit(P, V(-0.15, 0.75, 1), { k: 0.86 });
  }
  if (S.mode === 'compare') {
    plan(); const c = id === 'chart', P = rout().map(q => { const p = p3(q); if (c) p.y = 0; return p; }); if (id === 'air') { const G = S.show === 'awy' ? PLA : PLF, d = V(1, 0, 0).applyQuaternion(G.quaternion), p = G.position.clone(), k = Math.max(1, 1.5 / camera.aspect); return { t: p.clone().addScaledVector(d, 5), p: p.clone().addScaledVector(d, -12 * k).add(V(d.z * 4, 4.4, -d.x * 4)) }; }
    if (id === 'spot') { const o = traOn(), t = FR.TRA.find(q => q.id === (o[0] || 'KILO')), h = YF(Math.min(t.t, TOPF)); return fit([...t.F.map(p => G3(p, 0)), ...t.F.map(p => G3(p, Math.max(h, YF(S.fl))))], V(-0.5, 0.75, 1), { hud: 1, k: 1.5 }); }
    if (c) return fit(P, TOP, { hud: 1, k: 1.12, min: 40 }); const a = p3(FRE.R[0]), b = p3(FRE.R[FRE.R.length - 1]), u = b.sub(a).setY(0).normalize(), s = V(-u.z, 0, u.x); if (s.z < 0) s.negate(); return fit(P, id === 'side' ? s.setY(0.16) : s.setY(0.72), { hud: 1, k: 1.1, min: 30 });
  }
  if (S.mode === 'plan') { if (id === 'near' && hAp()) { const a = FR.AP[hAp()].p, P = FR.CON[hAp()].filter(q => FR.SEE.includes(q.k)).map(q => G3(q.p, YF(S.pfl))).concat([G3(a, 0)]); return fit(P, V(-0.3, 0.7, 1), { hud: 1, k: 1.15 }); } const P = seeP(0); return id === 'chart' ? fit(P, TOP, { hud: 1 }) : fit(seeP(YF(95)).concat(seeP(YF(TOPF))), V(-0.25, 0.85, 1), { hud: 1 }); }
  const P = [...Array(24)].map((_, i) => V(X3(FR.TC[0] + FR.TRAD * 1.1 * Math.cos(i / 24 * TAU)), id === 'chart' ? 0 : TBASE, Z3(FR.TC[1] + FR.TRAD * 1.1 * Math.sin(i / 24 * TAU)))); return fit(P, id === 'chart' ? TOP : V(-0.2, 0.6, 1), { hud: 1 });
}
let tw = null, liftT = 0, booted = false;
function go(id, instant) {
  if (id === 'near' && !hAp()) id = 'sky'; if (S.mode !== 'europe' && ['see', 'low'].includes(id)) id = 'sky'; if (!MV[S.mode].some(v => v[0] === id) && id !== 'spot') id = 'sky'; if (id === 'spot' && S.mode !== 'compare') id = 'sky';
  S.view = id; liftT = id === 'chart' ? 0 : 1; if (S.mode === 'europe' && S.vol !== 'none' && id === 'chart') S.vol = 'none'; if (S.mode === 'europe' && S.vol === 'none' && id === 'sky') S.vol = 'all'; if (id === 'air') { const l = S.lift; S.lift = 1; updRoute(); S.lift = l; }
  controls.minDistance = id === 'air' ? 3 : 8; controls.maxPolarAngle = Math.PI * 0.495; const c = camPose(id);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; S.lift = liftT; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, l0: S.lift, s: performance.now(), d: 1400 };
  refresh(); if (booted) syncUi();
}
function settle() { if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; S.lift = liftT; controls.update(); } refresh(); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { PU.uLift.value = S.lift; RAUM.scale.y = Math.max(0.004, S.lift); updRoute(); drawPlate(); VOLG.visible = S.lift > 0.02; updVol(); updTra(); updWind(); updPts(); updPlan(); updTraffic(); }
function refresh() { updAll(); legend(); updTexts(); changed(); }
function setMode(m, view) { if (S.mode !== m) { const q = S.quiz; Object.assign(S, DEF, { mode: m }); S.quiz = q; hover = null; $('#hint').classList.add('gone'); if (m === 'plan') setTask('t1'); if (m === 'compare') { plan(); S.t = 0.5 * endT(); } if (m === 'traffic') S.t = 1.5; } buildViews(); go(view || MV[m][0][0]); syncUi(); }
function legend() {
  const el = $('#legend'), i = (c, t) => `<span><i style="--c:${c}"></i>${t}</span>`; let h = '';
  if (!hid()) { if (S.mode === 'compare') { h = (S.show !== 'fra' ? i(COL.awy, 'Along airways') : '') + (S.show !== 'awy' ? i(COL.fra, 'Free route') : ''); if (S.w === 'jet') h += '<span class="rg">10 kt <i class="rb" style="background:linear-gradient(90deg,#7fb2e5,#38a5ee,#22b8a0,#f2c516,#f08a24)"></i> 130 kt</span>'; } else if (S.mode === 'traffic') h = i(COL.tra, 'Conflicts at one place'); }
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, row3 = (n, a, b, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="ok">${a}</td><td class="ok">${b}</td></tr>`;
const hmD = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
function hud() {
  let t = '', h = '';
  if (!hid()) {
    if (S.mode === 'compare' && AWY) { t = FR.RT[S.rt].n; h = `<tr class="cmpH"><th></th><th><i style="--c:${COL.awy}"></i>Airways</th><th><i style="--c:${COL.fra}"></i>Free</th></tr>` + row3('NM', fmt(AWY.nm), fmt(FRE.nm)) + row3('Time', hmD(AWY.h), hmD(FRE.h)) + row3('Fuel, kg', fmt(AWY.fuel), fmt(FRE.fuel)) + row3('Charges, €', fmt(AWY.eur), fmt(FRE.eur), 1); }
    else if (S.mode === 'plan') { const L = planL(); let d = 0; for (let i = 1; i < L.length; i++) d += FR.segKm(L[i - 1].p, L[i].p); t = FR.TASK[S.task].t; h = row('Level', 'FL' + S.pfl) + row('In FRA', L.length > 1 ? fmt(d / FR.NM) + ' NM' : '–') + row('Plan', S.filed ? CHK.ok ? 'accepted' : 'rejected' : 'not filed', S.filed && !CHK.ok ? 'bad' : ''); }
    else if (S.mode === 'traffic' && TR) { t = S.kind === 'awy' ? 'On airways' : 'On free routes'; h = row('Flights', S.cnt) + row('Conflicts so far', conNow(), conNow() ? 'bad' : '') + row('Places', siteNow().length); }
  }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', ''); $('#hud').classList.toggle('empty', !h);
}

/* ---------- Menü ---------- */
const TXT = { DE: 'Upper airspace (Karlsruhe, Maastricht) day and night, Munich and Bremen centres at night.', TR: 'Free planning at night only.', UA: 'Free route airspace on paper, but closed to civil flights since February 2022.', MA: 'Not in this list for its whole airspace. The Agadir centre offers it at night.', BE: 'Upper airspace, controlled from Maastricht.', NL: 'Upper airspace, controlled from Maastricht.', CZ: 'Joined SEE FRA in February 2023.', SK: 'Joined SEE FRA in 2021.', HU: 'The floor lies at 9,500 ft, a height above sea level instead of a flight level.', CH: 'Introduced on 1 December 2022.', PT: 'The first in Europe: 7 May 2009.', AL: 'Joined SECSI FRA in December 2021.', MK: 'Joined SECSI FRA in December 2021.', FR: 'Introduced in several steps, now in all five centres.' };
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 250) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.sel, S.yr, S.vol, rtKey, S.show, chkKey, S.filed, S.kind, S.cnt, S.mode === 'traffic' ? conNow() : S.t.toFixed(2), isDark(), vis('europe'), vis('compare'), vis('plan'), vis('traffic')].join(); if (key === panKey) return; panKey = key;
  if (vis('europe')) { const k = S.sel, e = $('#dec'); if (k && S.mode === 'europe') { const c = FR.C[k], g = FR.GRP[c[1]]; e.style.setProperty('--c', g[1]); setOut('#dec', `<b class="h">${c[0]}</b><p>${g[0]}${['ngt', 'shut', 'no'].includes(c[1]) ? '' : ', day and night'}</p><p>Floor: <b>${flT(k) || 'see the AIP of the state'}</b>${flT(k) || ['ngt', 'shut', 'no'].includes(c[1]) ? '' : ', drawn here at FL245'}</p>${c[3] ? `<p>Unit rate 2026: <b>€${c[3].toFixed(2)}</b></p>` : ''}${TXT[k] ? `<p>${TXT[k]}</p>` : ''}`); } else { e.style.setProperty('--c', 'var(--ar-border)'); setOut('#dec', '<b class="h">Europe</b><p>Tap a country, or pick one below.</p>'); } }
  if (vis('compare') && AWY) {
    const r = (n, a, b, u, dg) => { const d = b - a; return `<tr><td>${n}</td><td>${fmt(a)}</td><td>${fmt(b)}</td><td>${d > 0.5 ? '+' : ''}${fmt(d)}</td></tr>`; }, gcD = FR.direct(S.rt) / FR.NM;
    setOut('#cmpTbl', `<tr><th></th><th><i style="--c:${COL.awy}"></i>Airways</th><th><i style="--c:${COL.fra}"></i>Free</th><th>Change</th></tr>` + r('Distance, NM', AWY.nm, FRE.nm) + r('Time, min', AWY.h * 60, FRE.h * 60) + r('Fuel, kg', AWY.fuel, FRE.fuel) + r('CO₂, kg', AWY.co2, FRE.co2) + r('Route charges, €', AWY.eur, FRE.eur) + r('Fuel, time, charges, €', AWY.tot, FRE.tot) + `<tr><td>Longer than great circle</td><td>${((AWY.nm / gcD - 1) * 100).toFixed(1)} %</td><td>${((FRE.nm / gcD - 1) * 100).toFixed(1)} %</td><td></td></tr>`); drawSect($('#rtCv'));
  }
  if (vis('plan') && S.mode === 'plan' && CHK) {
    const L = planL(), e = $('#plRes'), t = FR.TASK[S.task]; setOut('#i15', L.length ? FR.item15(L, S.pfl) : 'Tap the first point'); const need = !S.pa ? `Tap a departure point (D) near ${FR.AP[t.a].n}, a yellow square.` : !S.pb ? `Tap an arrival point (A) near ${FR.AP[t.b].n}, a yellow square.` : 'Not filed yet. Bend the route if needed, then file it.';
    e.style.setProperty('--c', S.filed ? CHK.ok ? 'var(--ar-good)' : 'var(--ar-bad)' : 'var(--ar-primary)'); setOut('#plRes', S.filed ? CHK.ok ? '<b>Accepted (ACK)</b>The route follows all rules of this airspace.' : `<b>Rejected (REJ)</b><ul>${CHK.E.map(q => `<li>${q.x}</li>`).join('')}</ul>` : `<b>${t.t}</b>${need}`);
    setOut('#plPts', (S.mid ? S.mid.split('+') : []).map(n => `<button type="button" data-n="${n}" style="--c:${COL.plan}" aria-label="Remove ${n}">${n} ×</button>`).join('')); $('#fileBtn').disabled = !(S.pa && S.pb);
  }
  if (vis('traffic') && S.mode === 'traffic') { const A = FR.traffic('awy', S.cnt), F = FR.traffic('fra', S.cnt), r = (n, a, b) => `<tr><td>${n}</td><td>${a}</td><td>${b}</td></tr>`; setOut('#trTbl', `<tr><th>Whole period</th><th><i style="--c:${COL.awy}"></i>Airways</th><th><i style="--c:${COL.fra}"></i>Free</th></tr>` + r('Conflicts', A.X.length, F.X.length) + r('Places', A.S.length, F.S.length) + r('Most at one place', A.S[0] ? A.S[0].n : 0, F.S[0] ? F.S[0].n : 0) + r('Distance per flight, NM', fmt(A.km / A.F.length / FR.NM), fmt(F.km / F.F.length / FR.NM))); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const segB = (id, m, k, after) => $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need(m); if (after) after(b.dataset.k); else act(k + ':' + b.dataset.k); syncUi(); }));
segB('#volSeg', 'europe', '', v => { S.vol = v; if (v === 'see') S.sel = ''; go(v === 'none' ? 'chart' : v === 'see' ? 'see' : 'sky'); }); segB('#yrSeg', 'europe', 'yr'); segB('#goalSeg', 'compare', 'goal'); segB('#wSeg', 'compare', 'w'); segB('#showSeg', 'compare', 'show'); segB('#kindSeg', 'traffic', 'kind'); segB('#cntSeg', 'traffic', 'cnt');
segB('#onSeg', 'compare', '', v => { if (v && S.rt !== 'buc') { S.rt = 'buc'; plan(); S.t = 0.5 * endT(); } S.on = v; refresh(); go(S.view); });
$('#rtPick').innerHTML = Object.entries(FR.RT).map(([k, r]) => `<button type="button" data-k="${k}">${FR.AP[r.a].n}<small>to ${FR.AP[r.b].n}</small></button>`).join(''); $$('#rtPick [data-k]').forEach(b => b.addEventListener('click', () => { need('compare'); act('rt:' + b.dataset.k); }));
$('#taskList').innerHTML = Object.entries(FR.TASK).map(([k, t], i) => `<button type="button" class="ev" data-k="${k}"><span>Task ${i + 1}</span><b>${t.t}</b><small>${t.s}</small></button>`).join(''); $$('#taskList [data-k]').forEach(b => b.addEventListener('click', () => { need('plan'); hover = null; setTask(b.dataset.k); S.hl = ''; go(S.view === 'near' ? 'near' : S.view); syncUi(); if (phone()) scrollTo({ top: 0, behavior: 'smooth' }); }));
$('#grpList').innerHTML = Object.entries(FR.GRP).map(([g, [n, c]]) => `<span><i style="--c:${c}"></i><b>${n}<small>${Object.keys(FR.C).filter(k => FR.C[k][1] === g).map(k => FR.C[k][0]).join(', ')}</small></b></span>`).join('');
$('#stList').innerHTML = Object.keys(FR.C).sort((a, b) => FR.C[a][0].localeCompare(FR.C[b][0])).map(k => `<button type="button" data-k="${k}" style="--c:${FR.GRP[FR.C[k][1]][1]}">${FR.C[k][0]}</button>`).join(''); $('#stList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { need('europe'); act('sel:' + (S.sel === b.dataset.k ? '' : b.dataset.k)); } });
$('#netBtn').addEventListener('change', e => { need('compare'); act('net:' + (e.target.checked ? 1 : 0)); }); $('#ptsBtn').addEventListener('change', e => { need('compare'); act('pts:' + (e.target.checked ? 1 : 0)); });
$('#flSl').addEventListener('input', e => { need('compare'); act('fl:' + e.target.value); }); $('#pflSl').addEventListener('input', e => { need('plan'); S.pfl = +e.target.value; S.filed = false; refresh(); syncUi(); });
$('#fileBtn').addEventListener('click', () => { S.filed = true; panKey = ''; refresh(); syncUi(); }); $('#solBtn').addEventListener('click', () => { need('plan'); setMid('sol'); S.filed = true; refresh(); syncUi(); }); $('#clrBtn').addEventListener('click', () => { const t = FR.TASK[S.task]; S.pa = t.fr; S.pb = t.to; S.mid = ''; S.filed = false; refresh(); syncUi(); });
$('#plPts').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) togglePt(FR.byN[b.dataset.n]); });
function togglePt(q) {
  const t = FR.TASK[S.task], k = kindOf(q), M = S.mid ? S.mid.split('+') : []; S.filed = false; hover = q;
  if (k === 'D' && FR.AP[t.a] && !M.includes(q.n)) S.pa = S.pa === q.n ? '' : q.n; else if (k === 'A' && FR.AP[t.b] && !M.includes(q.n)) S.pb = S.pb === q.n ? '' : q.n;
  else if (q.n === S.pa || q.n === S.pb) { /* Anfang und Ende sind vorgegeben */ } else if (M.includes(q.n)) { M.splice(M.indexOf(q.n), 1); S.mid = M.join('+'); hover = null; }
  else if (M.length < 7) { const L = [S.pa || S.pb, ...M, S.pb || S.pa].map(n => FR.byN[n]).filter(Boolean); let b = 1e9, j = 0; const d = (a, c) => Math.hypot(a.p[0] - c.p[0], a.p[1] - c.p[1]); for (let i = 1; i < L.length; i++) { const v = d(L[i - 1], q) + d(q, L[i]) - d(L[i - 1], L[i]); if (v < b) { b = v; j = i - 1; } } M.splice(j, 0, q.n); S.mid = M.join('+'); }
  refresh(); syncUi();
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
const barOn = () => ['compare', 'traffic'].includes(S.mode) && !hid(), span = () => S.mode === 'traffic' && TR ? [0, Math.ceil(TR.T * 200) / 200] : S.mode === 'compare' && AWY ? [0, Math.ceil(endT() * 200) / 200] : [0, 3];
function togglePlay() { if (!barOn()) return; const [a, b] = span(); if (!S.play && S.t >= b - 0.005) S.t = a; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; refresh(); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; refresh(); if (S.view === 'air') go('air', true); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: in Europa der Staat unter dem Finger, im Plan der nächste Punkt
const RC = new T.Raycaster(); let dn = null;
function pickAt(cx, cy) {
  const r = cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
  if (S.mode === 'plan' || S.mode === 'compare' && S.pts) { let b = COARSE ? 30 : 20, q = null; const h = upY(S.mode === 'plan' ? S.pfl : S.fl); for (const o of ptList) { v3.copy(G3(o.q.p, h)).project(camera); if (v3.z > 1) continue; const d = Math.hypot((v3.x + 1) / 2 * r.width - x, (1 - v3.y) / 2 * r.height - y) - (o.t === 'I' ? 0 : 3); if (d < b) { b = d; q = o.q; } } return q; }
  if (S.mode !== 'europe') return null; RC.setFromCamera(new T.Vector2(x / r.width * 2 - 1, 1 - y / r.height * 2), camera); const p = RC.ray.intersectPlane(new T.Plane(V(0, 1, 0), S.lift > 0.5 && S.vol !== 'none' ? -YF(FR.FL0) : 0), V(0, 0, 0)); return p ? FR.atX(p.x * UK, -p.z * UK) : '';
}
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }, true);
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || hid()) return; dn = null; const q = pickAt(e.clientX, e.clientY); if (S.mode === 'plan') { if (q) togglePt(q); } else if (S.mode === 'europe') act('sel:' + (q === S.sel ? '' : q)); else if (q) { hover = q; refresh(); } });
cv.addEventListener('pointermove', e => { if (COARSE || e.buttons || S.mode !== 'plan' || hid()) return; const q = pickAt(e.clientX, e.clientY); if (q !== hover) { hover = q; cv.style.cursor = q ? 'pointer' : ''; updTexts(); } });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))), c = S.mode === 'compare';
  pr('#volSeg', S.vol); pr('#yrSeg', S.yr); pr('#stList', S.sel || '-'); pr('#rtPick', c ? S.rt : ''); pr('#goalSeg', S.goal); pr('#wSeg', S.w); pr('#onSeg', S.on); pr('#showSeg', S.show); pr('#kindSeg', S.kind); pr('#cntSeg', S.cnt); $$('#taskList [data-k]').forEach(b => b.classList.toggle('now', S.mode === 'plan' && b.dataset.k === S.task));
  $('#netBtn').checked = S.net; $('#ptsBtn').checked = S.pts; $('#flSl').value = S.fl; setOut('#flOut', 'FL' + S.fl); $('#pflSl').value = S.pfl; setOut('#pflOut', fl3(S.pfl));
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); if (b.dataset.v === 'near') b.hidden = !hAp(); });
  $('#timebar').hidden = !barOn(); const [a, b] = span(); tSl.min = a; tSl.max = b; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#tOut', hm(S.t));
  if (LES) LES.refresh(); changed();
}
function buildInfo() {
  const sp = [['Required in the EU', 'above FL305'], ['First in Europe', '7 May 2009, Portugal'], ['Route design, Dec 2007', '3.58 % longer'], ['Route design, July 2026', '1.42 % longer'], ['Lowest floor in the model', 'FL095'], ['Distance to the border', '3 or 5 NM'], ['Weight factor', '√(MTOW ÷ 50)'], ['CO₂ per kg of fuel', '3.16 kg']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  if (Math.abs(a0 - camera.aspect) > 0.05 && booted) go(S.view, true); changed();
}
window.addEventListener('resize', resize);
const reTheme = () => { applyTheme(); PU.uDark.value = isDark() ? 1 : 0; panKey = ''; refresh(); };
new MutationObserver(reTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', reTheme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, clockT = 0;
function frame(now, dt) {
  clockT = (clockT + dt) % 1000; WINDM.material.uniforms.uT.value = clockT;
  if (S.play) { const b = span()[1]; S.t = Math.min(b, S.t + dt * b / (S.mode === 'traffic' ? 28 : 24)); if (S.t >= b) { S.play = false; syncUi(); } updRoute(); updTraffic(); updTexts(); uiDirty = true; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.lift !== liftT) { S.lift = lerp(tw.l0, liftT, e); updAll(); } if (u >= 1) { tw = null; legend(); } camera.lookAt(controls.target); }
  else { if (S.view === 'air' && S.play) { const c = camPose('air'), k = 1 - Math.exp(-dt * 6); camera.position.lerp(c.p, k); controls.target.lerp(c.t, k); } controls.update(); }
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); setOut('#tOut', hm(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!S.halt) frame(now, dt); }
const callEl = $('#call');
function call() {
  let k = null; if (!hid()) { if (S.mode === 'plan' && S.filed) k = CHK.ok ? ['green', 'Flight plan', 'Accepted'] : ['red', 'Flight plan', 'Rejected']; else if (S.mode === 'traffic') k = ['blue', 'Same flights', S.kind === 'awy' ? 'On airways' : 'On free routes']; else if (S.mode === 'europe' && S.yr < 2026) k = ['blue', 'Year', String(S.yr)]; else if (S.mode === 'compare' && FRE && S.t >= FRE.end && S.show === 'both') k = ['green', 'Free route', S.t < AWY.end ? 'First at the destination' : fmt((AWY.end - FRE.end) * 60) + ' min earlier']; }
  const key = k ? k.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { europe: 'europe', compare: 'compare', plan: 'plan', traffic: 'traffic' };
buildLessons(); buildInfo(); applyTheme(); PU.uDark.value = isDark() ? 1 : 0;
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) { quizOff(); refresh(); } if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n]); } syncUi(); changed(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('chart', true); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 5000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
