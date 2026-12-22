// Start: Flug abspielen (Reihe aus 05-rechnen.js), Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs, Grösse, Bildschleife.

/* ---------- Flug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
const rName = () => FL.r || 'Direct';
function events() {
  if (!S.fly || S.quiz) return; const a = S.ac, m = minsAt(FL.r, a.seg, a.x, a.z);
  if (FL.hit >= 0 && S.t >= flEnd() - 0.3) { once('hit', () => say('red', 'Too low for this terrain', 'Terrain', 9000)); return; }
  if (S.mode === 'dep') { if (a.ph === 'desc') once('dep', () => say('red', 'Cabin pressure lost', 'Emergency descent', 6000)); if (a.ph === 'low') once('low', () => say('amber', 'Level off', f10(a.ind) + ' ft: terrain first')); if (a.ph === 'low' && a.ind < 10050) once('ten', () => say('green', 'Terrain is lower', '10,000 ft')); return; }
  if (S.mode === 'climb') { if (a.ph === 'hold') once('hold', () => say('amber', 'Too low for ENGLO', 'Climb in the holding', 6000)); if (a.seg === 2) once('eng', () => say(a.ind >= A(2).mea - 5 ? 'green' : 'red', 'ENGLO at ' + f10(a.ind) + ' ft', a.ind >= A(2).mea - 5 ? 'MCA reached' : 'Below the MCA', 6000)); return; }
  if (S.tune === 'auto' && FL.r && a.d >= RT[FL.r].cop) once('cop', () => { if (a.d < RT[FL.r].cop + 6) say('blue', 'Change-over point', 'Tune ' + RT[FL.r].vb); });
  if (a.ft < lowNeed(FL, a.i)) once('low' + a.seg + (m.grid || ''), () => say('red', FL.r ? 'MOCA here ' + al(m.moca) : 'Grid MORA here ' + al(m.grid), FL.r ? 'Below the MOCA' : 'Below the Grid MORA'));
  else if (m.mea && a.ft < m.mea - 1) once('mea' + a.seg, () => say('amber', 'MEA here ' + al(m.mea), 'Below the MEA'));
}
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { S.wait = (S.wait || 0) + dt; if (S.wait > (FL.hit >= 0 ? 6 : 2.5)) startAt(S.from); return; }
  S.wait = 0; S.t += dt * S.rate; acUpdate(); events();
}
function placeOwn() { const a = S.ac; OWN.visible = S.fly; OWN.position.set(a.x, Y(a.ft), a.z); OWN.rotation.set(-a.bank * DEG, headRot(a.hdg), clamp(Math.atan2(a.vs, 420 * 101.27) / DEG * 1.6 + 2, -8, 9) * DEG); }
function scaleOwn() { const px = S.view === 'chase' ? 150 : S.view === 'top' ? 42 : 58; OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, 900)); }

/* ---------- Beschriftungen im Bild ---------- */
const onG = (o, h) => () => V(o.x, hY(o.x, o.z) + (h || 0.5), o.z), routeOf = k => Object.keys(RT).filter(r => RT[r].fx.includes(k));
const midR = (w, k) => () => { const i = selInfo(S.sel), s = i && i.k === 's' ? i.s : RT[actR()].seg[actR() === 'W12' ? 2 : 1]; const h = trkT(s.a, s.b) * DEG, q = lin(s.a, s.b, { mea: 0.85, mora: 0.5, moca: 0.3 }[k]), nx = Math.cos(h), nz = Math.sin(h), e = w * NMK * 0.95 * (nx * (camera.position.x - q.x) + nz * (camera.position.z - q.z) > 0 ? 1 : -1); return V(q.x + nx * e, Y(s[k]) + 0.2, q.z + nz * e); };
const segNow = () => { const i = selInfo(S.sel); return i && i.k === 's' ? i.s : RT[actR()].seg[actR() === 'W12' ? 2 : 1]; };
for (const k in P) { const p = P[k]; label(k, p.vor ? 'VOR ' + p.f : 'fix', p.vor ? '#1d6fe0' : '#64748b', p.vor ? onG(p, 2.4) : () => V(p.x, Y(Math.max(...routeOf(k).map(r => RT[r].seg.filter(s => s.a === p || s.b === p).map(s => s.mea)).flat())) + 0.4, p.z), () => S.mode !== 'direct' && routeOf(k).includes(actR()) || (p.vor && (S.tune === k || S.mode === 'direct' && (k === 'RHO' || k === 'LOM'))), p.vor ? 3 : 4); }
const lbHi = label('Highest point', '', COL.red, () => { const h = pinInfo.hi; return V(h.x, Y(h.ft) - 0.2, h.z); }, () => !!pinInfo, 1);
lbHi.d.classList.add('dn'); const lbTop = label('MOCA', '', COL.moca, () => { const h = pinInfo.hi; return V(h.x, Y(pinInfo.alt) + 0.3, h.z); }, () => !!pinInfo, 1);
const lbMea = label('MEA', '', COL.mea, midR(5, 'mea'), () => has('mea') && !!S.sel && S.sel[0] === 's', 2);
const lbMora = label('Route MORA', '', COL.mora, midR(10, 'mora'), () => has('mora') && !(pinInfo && pinInfo.wide), 3);
const lbMoca = label('MOCA', '', COL.moca, midR(5, 'moca'), () => has('moca') && !(pinInfo && pinInfo.k === 's' && !pinInfo.wide) && !has('mea'), 3);
label('Change over', RT.W12.cop + ' NM from ALB', '#1d6fe0', () => { const p = RT.W12.at(RT.W12.cop); return V(p.x, Y(12600), p.z); }, () => S.tune === 'auto' && actR() === 'W12' && S.mode !== 'direct', 2);
label('MCA', 'ENGLO 12,500 ft, southbound', COL.red, () => V(P.ENGLO.x, Y(A(2).mea) + 1.6, P.ENGLO.z), () => S.mode === 'climb', 1);
label('Dufourspitze', '15,203 ft', '#64748b', () => { const h = cl(45, 7).hi; return V(h.x, Y(h.ft) + 0.3, h.z); }, () => S.mode === 'direct', 3);
label('Pressure loss', '', COL.red, () => { let i = 0; while (i < FL.n - 1 && FL.D[i] < S.at) i++; return V(FL.X[i], Y(FL.TRUE[i]) + 0.5, FL.Z[i]); }, () => S.mode === 'dep', 2);
const lbAlt = label('Altimeter', '', '#ffffff', () => { const d = dirT(S.ac.hdg), q = S.view === 'chase' ? 3 : 12; return V(S.ac.x + d.x * q, Y(S.ac.ind) + 0.1, S.ac.z + d.z * q); }, () => S.fly && Math.abs(S.ac.ind - S.ac.ft) > 250, 2);
const lbOwn = label('A321neo', '', COL.own, () => V(OWN.position.x, OWN.position.y + 0.007 * OWN.scale.x, OWN.position.z), () => S.fly && S.view !== 'chase', 1);
function labelTexts() {
  const i = pinInfo, a = S.ac; if (i) { setLabel(lbHi, 'Highest point', (peakName(i.hi) ? peakName(i.hi) + ' ' : '') + ft(i.hi.ft)); setLabel(lbTop, i.k === 's' ? (i.wide ? 'Route MORA' : 'MOCA') : i.k === 'c' ? 'Grid MORA' : 'MSA', `${al(i.alt)} (+${fmt(i.k === 'm' ? 1000 : margin(i.hi.ft))})`); lbTop.d.style.setProperty('--c', i.k === 's' ? (i.wide ? COL.mora : COL.moca) : i.k === 'c' ? COL.grid : COL.msa); }
  const s = segNow(); setLabel(lbMea, 'MEA', al(s.mea)); setLabel(lbMora, 'Route MORA', al(s.mora)); setLabel(lbMoca, 'MOCA', al(s.moca));
  setLabel(lbAlt, 'Altimeter', S.fl ? 'FL' + Math.round(a.ind / 100) : ft(a.ind)); setLabel(lbOwn, 'A321neo', (Math.abs(a.ind - a.ft) > 60 ? 'true ' : '') + ft(a.ft));
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['seg', 'Close-up', 'Close'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top'], ['chart', 'Chart', 'Chart']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'chart' && S.view !== 'chart') chartAt = null; go(b.dataset.v); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
function frame(c, k) {   // Karte oben rechts und Profil unten links: Bildmitte etwas verschieben
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize(); const hw = phone() ? 0 : 40, sh = rt.multiplyScalar(hw * D * PX.k * (k || 1)); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.35 / Math.max(0.55, camera.aspect)), a = S.ac, u = V(0, 1, 0), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r)) });
  if (id === 'chase') { const d = dirT(a.hdg), t = acP(), b = 8.5; return { t: t.clone().addScaledVector(d, b * 0.9).addScaledVector(u, -b * 0.3).addScaledVector(dirT(a.hdg + 90), -b * 0.06), p: t.clone().addScaledVector(d, -b).addScaledVector(dirT(a.hdg + 90), -b * 0.22).addScaledVector(u, b * 0.42) }; }
  if (id === 'top') { const i = selInfo(S.sel), r = i ? (i.k === 'c' ? 190 : 125) : 400, c = i ? mid(i) : V(0, 0, 0); return at(c, [0, 1, 0.001], r * f); }
  if (id === 'seg') {
    const i = selInfo(S.sel); if (!i) { const t = acP(); return frame(at(t.setY(t.y * 0.75).addScaledVector(dirT(a.hdg), 9), [0.85, 0.42, 0.5], 62 * f)); }
    const c = mid(i); c.y = Y(i.alt) * 0.62; if (i.k === 'c') return frame(at(c, [0.45, 0.62, 0.95], 172 * f), 1); if (i.k === 'm') return frame(at(c, [0.5, 0.6, 0.85], 142 * f), 1);
    const W47 = i.s.r === 'W47'; return frame(at(c, W47 ? [0.25, 0.56, 0.9] : [0.95, 0.6, 0.5], (i.wide ? 112 : 80) * f * (i.s.L > 24 ? 1.15 : 1)), 1);
  }
  const R = S.mode === 'direct' ? 'direct' : actR();
  if (id === 'side' && S.mode === 'dep') return frame(at(V(4, 20, 14), [0.95, 0.34, 0.14], 262 * f)); if (id === 'side') return frame(R === 'W12' ? at(V(4, 9, 17), [0.95, 0.4, 0.14], 232 * f) : R === 'W47' ? at(V(phone() ? 34 : -4, phone() ? 6 : -5, 4), [0.3, 0.42, 0.9], 150 * f) : at(V(-24, -4, 70), [0.42, 0.42, 0.85], 150 * f));
  if (R === 'direct') return frame(at(V(-22, 4, 62), [0.55, 0.62, 0.72], 165 * f)); if (R === 'W47' && !has('grid')) return frame(at(V(0, 4, -4), [0.18, 0.6, 0.8], 190 * f));
  if (has('grid')) return frame(at(V(0, 6, 10), [0.32, 0.72, 0.85], 415 * f)); if (has('msa')) return frame(at(V(8, 2, 4), [0.6, 0.62, 0.7], 330 * f));
  return frame(at(V(2, 3, 12), [0.74, 0.56, 0.6], 236 * f));
}
const mid = i => i.k === 's' ? V((i.s.a.x + i.s.b.x) / 2, 0, (i.s.a.z + i.s.b.z) / 2) : i.k === 'c' ? V((i.c.x0 + i.c.x1) / 2, 0, (i.c.z0 + i.c.z1) / 2) : V(P[i.m.v].x, 0, P[i.m.v].z);
let tw = null, lastAnchor = null, lastH = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const was = S.view; S.view = id; stage.classList.toggle('on-chart', id === 'chart'); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id);
  if (id === 'chart') { KARTE.open(chartAt); if (LES) LES.refresh(); return; } if (KARTE.on) KARTE.close();
  const c = camPose(id); lastAnchor = acP(); lastH = S.ac.hdg; camera.up.set(0, 1, 0);
  if (instant || was === 'chart' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t };
  changed(); if (LES) LES.refresh();
}
function followCam() {
  if (S.view !== 'chase' && !(S.view === 'seg' && !S.sel)) return; const an = acP(); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 12) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.hdg - lastH) * DEG; lastH = S.ac.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, i = selInfo(S.sel); if (!S.fly) return i ? row('Highest point', ft(i.hi.ft)) + row('Margin', fmt(i.alt - Math.round(i.hi.ft / 10) * 10) + ' ft') + row(i.k === 'm' ? 'MSA' : 'Minimum', al(i.alt)) : '';
  const m = minsAt(FL.r, a.seg, a.x, a.z), er = Math.abs(a.ind - a.ft) > 20, r = (n, v, x) => v ? row(n, al(v), !x && a.ft < v - 1 ? 'bad' : 'ok') : '', rx = FL.r && S.mode !== 'dep';
  return (er ? row('Altimeter', S.fl ? 'FL' + Math.round(a.ind / 100) : ft(a.ind)) : '') + row(er ? 'True altitude' : 'Altitude', ft(a.ft)) + r('MOCA', m.moca) + r('MEA', m.mea) + r('Route MORA', m.mora, rx || S.use === 'grid') + r('Grid MORA', m.grid, FL.r && (rx || S.use === 'route')) + (S.tune ? row('VOR ' + RX.v, RX.ok ? 'received' : 'no signal', RX.ok ? 'ok' : 'bad') : row('Above ground', ft(Math.max(0, a.ft - a.g)), 0, 1));
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Layers» ---------- */
const LAY = [['moca', 'MOCA', '5 NM either side, obstacles only'], ['mea', 'MEA', '5 NM either side, plus reception'], ['mora', 'Route MORA', '10 NM either side'], ['grid', 'Grid MORA', 'One value per 1° field'], ['msa', 'MSA', '25 NM around ALB and LOM']];
$('#layPick').innerHTML = LAY.map(([k, n, s]) => `<button type="button" data-k="${k}" style="--c:${COL[k]}"><i></i><b>${n}</b><small>${s}</small></button>`).join('');
$$('#layPick button').forEach(b => b.addEventListener('click', () => { const s = new Set(S.L.split(' ').filter(Boolean)), k = b.dataset.k; if (s.has(k)) s.delete(k); else s.add(k); S.L = [...s].join(' '); if (S.view === 'chart') go('over'); changedSel(); syncUi(); }));
$('#segPick').innerHTML = Object.values(RT).flatMap(r => r.seg.map(s => `<button type="button" data-s="s:${s.r}:${s.i}">${s.a.id} – ${s.b.id}<small>${s.r} · MEA ${fmt(s.mea)}</small></button>`)).join('');
$('#cellPick').innerHTML = CELLS.map(c => `<button type="button" data-s="c:${c.la}:${c.lo}">${fmt(c.alt)}<small>N${c.la} E00${c.lo}</small></button>`).join('');
$$('#segPick button, #cellPick button').forEach(b => b.addEventListener('click', () => { const v = b.dataset.s; if (S.sel === v) { S.sel = ''; changedSel(); go('over'); syncUi(); return; } S.sel = v; if (v[0] === 'c') { if (!has('grid')) S.L += ' grid'; } else { if (!has('moca') && !has('mea') && !has('mora')) S.L += ' moca'; const m = v.split(':')[1] === 'W47' ? 'w47' : 'cruise'; if (S.mode !== m) { S.mode = m; S.tune = S.tune ? 'auto' : ''; startAt(0); } } changedSel(); go('seg'); syncUi(); }));
$('#tuneSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.tune = b.dataset.k; if (S.view === 'chart') go('side'); syncUi(); });
function selTable() { const i = selInfo(S.sel), r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`; if (!i) return ''; if (i.k === 's') { const s = i.s; return r('Highest point, 5 NM', ft(s.hi.ft)) + r('MOCA', al(s.moca)) + r('Reception from', ft(s.rec)) + r('MEA', al(s.mea)) + r('Highest point, 10 NM', ft(s.lo.ft)) + r('Route MORA', al(s.mora)); } return r('Highest point', (peakName(i.hi) ? peakName(i.hi) + ', ' : '') + ft(i.hi.ft)) + r(i.k === 'c' ? 'Grid MORA' : 'MSA', al(i.alt)); }

/* ---------- Menü «Check» ---------- */
const CK = { by: 'mea' }, ROUTES = [['cruise', 'W12', 'ALB – LOM'], ['w47', 'W47', 'RHO – RAE'], ['direct', 'Direct', 'LOM – RHO']];
$('#routePick').innerHTML = ROUTES.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join('');
const ckLayer = () => { S.L = S.mode === 'direct' ? 'grid' : CK.by; };
$$('#routePick button').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.k; S.sel = ''; S.tune = ''; ckLayer(); startAt(0); changedSel(); go(S.view === 'chart' ? 'chart' : S.view === 'seg' ? 'side' : S.view); syncUi(); }));
$$('#bySeg button').forEach(b => b.addEventListener('click', () => { CK.by = b.dataset.k; ckLayer(); changedSel(); syncUi(); }));
$$('#flSeg button').forEach(b => b.addEventListener('click', () => { re('fl', b.dataset.k === '1'); syncUi(); }));
const sl = (id, k) => $(id).addEventListener('input', e => { re(k, +e.target.value); syncUi(); });
sl('#altSl', 'alt'); sl('#qnhSl', 'qnh'); sl('#dtSl', 'dT'); sl('#wsSl', 'ws');
function checkUi() {
  const route = S.mode === 'direct' ? 'direct' : S.mode === 'w47' ? 'W47' : 'W12', o = { route, by: CK.by, qnh: S.qnh, dT: S.dT, ws: S.ws, fl: S.fl }, p = plan(o); $('#byBox').hidden = route === 'direct';
  setOut('#planTbl', `<tr><th>${route === 'direct' ? 'Field' : 'Segment'}</th><th>Minimum</th><th>You, true</th><th></th></tr>` + p.rows.map(r => { const t = trueFt(S.alt, o, r.mt), ok = t >= r.min - 1; return `<tr><td>${r.n}</td><td>${fmt(r.min)}</td><td class="${ok ? '' : 'bad'}">${f10(t)}</td><td class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : f10(r.min - t) + ' ft low'}</td></tr>`; }).join(''));
  const ok = S.alt >= p.need - 1, name = S.fl ? 'FL' + S.alt / 100 : al(S.alt), v = $('#verd'), dir = (S.alt / 1000 % 2 === 1) === (p.trk < 180); v.className = 'verd' + (ok ? '' : ' bad');
  setOut('#verd', `<b>${name} is ${ok ? 'high enough' : 'too low'}.</b> The altimeter must show at least ${ft(p.need)}. Track ${r3(p.trk)}° magnetic: ${p.trk < 180 ? 'odd' : 'even'} levels. Lowest usable: <b>${S.fl ? 'FL' + p.fl : al(p.fl * 100)}</b>.${ok && !dir ? ` ${name} does not fit the semicircular rule.` : ''}`);
}
/* ---------- Bedienung ---------- */
for (const [id, k] of [['#cloudBtn', 'cloud'], ['#tawsBtn', 'taws']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (S.view === 'chart') go('over'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = [5, 10, 20, 40].find(r => r > S.rate) || 5; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function changedSel() { setFoot(); drawPin(); drawSurf(); KARTE.redraw(); changed(); }
function syncUi() {
  flight(); const pr = (id, v, k) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset[k || 'k'] === String(v)));
  $$('#layPick button').forEach(b => b.setAttribute('aria-pressed', has(b.dataset.k))); const sel3 = S.sel.split(':').slice(0, 3).join(':'); pr('#segPick', sel3, 's'); pr('#cellPick', S.sel, 's'); setOut('#selTbl', selTable());
  const R = RT[S.mode === 'w47' ? 'W47' : 'W12']; setOut('#tuneSeg', [['', 'Off'], ['auto', 'Automatic'], [R.va, R.va], [R.vb, R.vb]].map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('')); pr('#tuneSeg', S.tune);
  pr('#routePick', S.mode); pr('#bySeg', CK.by); pr('#flSeg', S.fl ? 1 : 0); $('#altSl').value = S.alt; setOut('#altOut', S.fl ? 'FL' + S.alt / 100 : al(S.alt)); setOut('#altN', S.fl ? 'Flight level' : 'Altitude on QNH'); $('#qnhSl').value = S.qnh; setOut('#qnhOut', S.qnh + ' hPa');
  $('#dtSl').value = S.dT; setOut('#dtOut', S.dT ? 'ISA ' + (S.dT > 0 ? '+' : '−') + Math.abs(S.dT) + ' °C' : 'ISA'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm'); $('#cloudBtn').checked = S.cloud; $('#tawsBtn').checked = S.taws; checkUi();
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate);
  $('#timebar').style.visibility = S.fly ? '' : 'hidden'; $('#inst').hidden = !S.fly; if (LES) LES.refresh(); visibility(); changed();
}
function visibility() {
  drawSurf(); drawRec(); AIR.visible = S.ws > 0; PATHL.visible = S.fly; PATHI.visible = S.fly; const it = []; for (const [k, n] of LAY) if (has(k)) it.push([COL[k], n]); if (S.fly) it.push([COL.own, 'Flight path'], ...(FL.low ? [[COL.red, FL.r ? 'Below the MOCA' : 'Below the Grid MORA']] : [])); if (S.tune) it.push([COL.ok, 'VOR received'], [COL.red, 'VOR shadow']); if (S.fly && FL.err > 120) it.push(['#ffffff', 'What the altimeter says']); if (S.taws) it.push(['#d8232a', 'Terrain above you']);
  $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() { $('#specs').innerHTML = [['IFR over mountains, no published value', '2,000 ft within 8 km'], ['IFR elsewhere', '1,000 ft within 8 km'], ['Route MORA', '10 NM either side'], ['Grid MORA', 'usually 1° × 1°'], ['MSA', '1,000 ft within 25 NM'], ['Low pressure', '30 ft per hPa'], ['Cold air', '4 % per 10 °C'], ['Change-over point', 'midpoint, if not shown']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); KARTE.redraw(); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (S.view === 'chart') { KARTE.step(); return; }
  placeOwn();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 1.2; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
  const nr = clamp((camera.position.y - gy + 1) * 0.12, 0.25, 12); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  terrU.uAlt.value = Y(S.ac.ft); terrU.uTaws.value = S.taws && S.fly ? 1 : 0; scaleOwn(); terrLod(); drawDrop(); drawRay(); labelTexts(); if (PEAK.visible) { const s = clamp(camera.position.distanceTo(PEAK.position) * 0.0075, 0.2, 3); PEAK.scale.setScalar(s); PEAK.position.y = Y(pinInfo.hi.ft) + 1.2 * s; }
  WOLK.step(); AIR.material.uniforms.uT.value = now / 1000 % 1000; renderer.render(scene, camera); updLabels(); updCall(now); PROF.draw();
}
function tick(now) {
  if (!window.MINALT_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play && S.fly) advance(dt); else acUpdate(); spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', S.fly ? (FL.r ? FL.r + ', ' + (S.ac.ph === 'hold' ? 'holding ENGLO' : RT[FL.r].seg[S.ac.seg].a.id + ' – ' + RT[FL.r].seg[S.ac.seg].b.id) : 'Direct RHO') : (selInfo(S.sel) || { name: '' }).name); if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 640; controls.minDistance = 2.5; controls.maxPolarAngle = Math.PI * 0.495; skyU.uHigh.value = 0.45;
S.said = {}; flight(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startAt(S.from); go(S.view); syncUi(); } if (n === 'check') { if (!['cruise', 'w47', 'direct'].includes(S.mode)) { S.mode = 'cruise'; S.hold = false; S.alt = 13000; startAt(0); } S.fly = true; ckLayer(); if (S.sel) S.sel = ''; changedSel(); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { L: 'mea grid', alt: 18000 }); startAt(12); go('over', true); }
changedSel(); syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
