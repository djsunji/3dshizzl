// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs («Fly», «Calculate»), Grösse, Bildschleife.

/* ---------- Flug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
function events() {
  if (S.quiz) return; const a = S.ac, ph = a.ph, game = S.mode === 'game', real = S.mode === 'idle' || game;
  if (!real) return;
  if (!game && ph !== 'crz' && a.d > 40) once('tod', () => say('green', Math.round(a.d) + ' NM to go', 'Top of descent'));
  if (S.cut && a.s > CUT) once('cut', () => say('amber', 'Short cut', 'Direct: ' + SAVED + ' NM less'));
  if (S.min) { const m = RT[FL.o.rt].minAt(a.s); if (m && a.h < m - 1) once('min' + m, () => say('red', 'Too low', 'Minimum here ' + fmt(m) + ' ft')); }
  if (ph === 'brk') once('brk', () => say('blue', '10,000 ft', 'Slow to 250 kt'));
  if (ph === 'gp') once('gp', () => say('green', '3°', 'On the glide path')); if (ph === 'above') once('above', () => say('amber', 'Too high', 'Above the glide path'));
  for (const w of WINS) if (S.wins && a.d < w.d) once('w' + w.id, () => say(winOk(w) ? 'green' : 'red', w.id + ' at ' + altS(hAtD(w.d)), w.id + (winOk(w) ? ': within the limit' : ': limit missed')));
  if (FL.gate && a.d < FL.gate.d) once('gate', () => say(FL.gate.ok ? 'green' : 'red', 'Gate', FL.gate.ok ? 'Stable at 1,000 ft' : 'Not stable: go around', 7000));
}
function advance(dt) {
  if (S.mode === 'game') { if (GAME.over || !GAME.run) return; S.t += dt * S.rate; gameStep(); acUpdate(); events(); if (GAME.over) { S.t = flEnd(); acUpdate(); flHooks.forEach(f => f(FL)); syncUi(); } return; }
  if (S.t >= flEnd() - 0.01) { S.wait = (S.wait || 0) + dt; if (S.wait > 3.5) startAt(S.from); return; }
  S.wait = 0; S.t += dt * S.rate; acUpdate(); events();
}
function placeOwn() { const a = S.ac; OWN.position.set(a.x, Y(a.h), a.z); OWN.rotation.set(-a.bank * DEG, headRot(a.hdg), clamp((a.ph === 'crz' ? 1.5 : a.ph === 'ga' ? 7 : a.ang * 1.6 + 1), -9, 9) * DEG); }
function scaleOwn() { const px = S.view === 'chase' ? 190 : S.view === 'top' ? 46 : S.view === 'final' ? 74 : 62; OWN.scale.setScalar(clamp(camera.position.distanceTo(OWN.position) * PX.k * px * (phone() ? 0.72 : 1) / OWNL, 1, 900)); for (const [g, s] of [[GEM_P, 0.0085], [GEM_O, 0.0085]]) g.scale.set(1, 1.35, 1).multiplyScalar(camera.position.distanceTo(g.position) * PX.k * (phone() ? 5.5 : 8)); }

/* ---------- Beschriftungen im Bild ---------- */
const plP = d => () => pt(Math.min(d(), FL.d0 || 140), FL.pr.h(d())), prof0 = () => S.mode === 'idle' || S.mode === 'game';
label('Zurich', 'runway 34', '#1d6fe0', () => V(THR.x, hY(THR.x, THR.z) + 0.4, THR.z), () => S.view !== 'chase', 3);
const lbTod = label('Top of descent', '', '#0e1b2c', () => GEM_O.position.clone().setY(GEM_O.position.y + 1.2), () => GEM_O.visible, 1);
const lbIdeal = label('Path', '', COL.plan, () => GEM_P.visible ? GEM_P.position.clone().setY(GEM_P.position.y + 1.2) : pt(70, planH(70)), () => prof0() && showPlan() && (GEM_P.visible || FL.off > 300) && S.view !== 'chase', 2);
const cmpD = () => S.tw && S.w === S.tw ? ['No wind', profile({ ...FL.o, w: 0 })] : S.cas !== 300 && S.mode === 'idle' ? ['300 kt', profile({ ...FL.o, cas: 300 })] : (S.m !== 70 || S.ai) && S.mode === 'idle' ? ['70 t', profile({ ...FL.o, m: 70, ai: 0 })] : null;
let CMP = null; const GEM_C = gem('#ffffff'); GEM_C.material.transparent = true; GEM_C.material.opacity = 0.75;
const lbCmp = label('No wind', '', '#8796ab', () => GEM_C.position.clone().setY(GEM_C.position.y - 1), () => GEM_C.visible, 2); lbCmp.d.classList.add('dn');
flHooks.push(() => { CMP = S.mode === 'idle' && !S.quiz ? cmpD() : null; GEM_C.visible = !!CMP; if (CMP) { GEM_C.position.copy(pt(CMP[1].tod, CMP[1].top)); setLabel(lbCmp, CMP[0], Math.round(CMP[1].tod) + ' NM'); } });
label('Slow to 250 kt', '10,000 ft', '#5aa9ff', plP(() => FL.pr.dS + FL.pr.L2 / 2), () => prof0() && showPlan() && S.view !== 'chase' && FL.pr.L2 > 1, 3);
label('Slow for approach', '4,000 ft', '#5aa9ff', plP(() => FL.pr.dLow - 1), () => prof0() && showPlan() && S.view !== 'chase' && S.view !== 'final', 4);
label('Glide path', '3°', COL.gp, () => { const p = ahead(THR, RWH + 180, 5); return V(p.x, Y(gpFt(5)), p.z); }, () => S.gpv || prof0() && showPlan() && S.view === 'over', 3);
label('False glide path', 'near 9°', COL.red, () => { const p = ahead(THR, RWH + 180, 5); return V(p.x, Y(ELEV + 5 * ftNm(9)), p.z); }, () => S.falseGp && S.gpv, 2);
label('Gate 1,000 ft', '3 NM', COL.high, () => { const p = ahead(THR, RWH + 180, 2.99); return V(p.x, Y(gpFt(2.99)), p.z); }, () => S.gpv && !S.falseGp, 2);
const lbH = label('Height to lose', '', '#ffd34d', () => pt(triI.d2, (triI.h1 + triI.h2) / 2), () => !!triI, 2), lbD = label('Distance', '', '#0e1b2c', () => pt((triI.d1 + triI.d2) / 2, triI.h1), () => !!triI, 2), lbL = label('Slow down, wind', '', COL.high, () => pt(Math.max(2, triI.d2 - S.lvl / 2), triI.h2), () => !!triI && S.lvl > 1, 3);
const lbP = label('Path', '', COL.plan, () => { const m = (FL.pr.tod + (FL.o.at || 0)) / 2; return pt(m, planH(m)); }, () => S.mode === 'geo' && S.tri, 3); lbP.d.classList.add('dn');
for (const d of [80, 60, 40, 20]) label(d + ' NM', '', COL.plan, plP(() => d), () => S.tick, 2).tickD = d;
for (const id in WPT) label(id, '', COL.red, () => { const w = WINS.find(q => q.id === id); return w ? w.p : V(0, 0, 0); }, () => !!S.wins && WINS.some(q => q.id === id) && S.view !== 'chase', 1).win = id;
label('Minimum altitude', '', COL.min, () => { const r = rtNow(), p = r.at(105); return V(p.x, Y(r.minAt(105)), p.z); }, () => S.min && S.view !== 'chase', 2);
for (const k of ['RIVEK', 'WOLHU']) label(k, '', '#64748b', () => V(P[k].x, S.view === 'top' ? hY(P[k].x, P[k].z) + 0.5 : Y(planH(RT.std.L - RT.std.fs[k])), P[k].z), () => S.view === 'top' || S.cut === 1 && S.view === 'over', 2);
const lbOwn = label('A321neo', '', COL.own, () => V(OWN.position.x, OWN.position.y + 0.008 * OWN.scale.x, OWN.position.z), () => S.view !== 'chase', 1);
function labelTexts() {
  const a = S.ac, t = S.mode === 'game' ? GAME.tod : FL.o.tod; setLabel(lbTod, 'Top of descent', Math.round(t || 0) + ' NM'); setLabel(lbOwn, 'A321neo', altS(a.h)); setLabel(lbIdeal, 'Path', GEM_P.visible ? 'ideal TOD ' + Math.round(FL.pr.tod) + ' NM' : 'ideal descent');
  if (triI) { setLabel(lbH, 'Height to lose', fmt(triI.h1 - triI.h2) + ' ft'); setLabel(lbD, 'Distance', Math.round(triI.d1 - triI.d2) + ' NM'); setLabel(lbL, 'Slow down, wind', S.lvl.toFixed(0) + ' NM'); if (S.mode === 'geo') setLabel(lbP, 'Path', (+S.ang.toFixed(1)) + '°'); }
  for (const o of LB) { if (o.tickD && S.tick) setLabel(o, o.tickD + ' NM', HP(o.tickD) + ' ft'); if (o.win) { const w = WINS.find(q => q.id === o.win); if (w) setLabel(o, w.id, (w.op === '<' ? 'at or below ' : 'at or above ') + (w.h > 10000 ? 'FL' + w.h / 100 : w.op === '<' ? 'FL' + w.h / 100 : fmt(w.h) + ' ft')); } }
}

/* ---------- Strecken am Boden: nur von oben und bei der Abkürzung ---------- */
const GND = {}; for (const id in RT) { const m = GND[id] = tubes(2.6), R = RT[id], Q = []; for (let s = id === 'dir' ? RT.dir.fs.RIVEK : 0; s <= R.L; s += 0.5) { const p = R.at(s); Q.push(V(p.x, hY(p.x, p.z) + 0.5, p.z)); } tubeGeo([{ p: Q, c: id === 'dir' ? COL.cut : '#ffffff', dash: id === 'dir' ? 30 : 0 }], m.geometry); m.renderOrder = 6; scene.add(m); }

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['over', 'Overview', 'All'], ['mid', 'Last 70 NM', '70 NM'], ['final', 'Final', 'Final'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const acP = () => V(S.ac.x, Y(S.ac.h), S.ac.z);
// Strecke im Bild einpassen: Ausschnitt von d1 bis d2 NM, Blickrichtung dir, Breite aus dem Seitenverhältnis
function span(d1, d2, h1, h2, dir, pad, up) {
  const a = pt(d1, h1), b = pt(d2, h2), c = a.clone().lerp(b, 0.5), v = V(...dir).normalize(), rt = V(0, 1, 0).cross(v).normalize(), w = Math.abs(a.clone().sub(b).dot(rt)) * pad, tv = Math.tan(camera.fov * DEG / 2), hf = tv * camera.aspect, ht = (Y(Math.max(h1, h2)) - Y(1000)) * (up || 2.1); const D = Math.max(w / 2 / hf, ht / 2 / tv); return { t: c, p: c.clone().addScaledVector(v, D), D };
}
const shift = (c, x, y) => { const f = c.t.clone().sub(c.p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), k = c.D * PX.k, s = r.multiplyScalar(x * k).addScaledVector(u, y * k); return { t: c.t.clone().add(s), p: c.p.clone().add(s) }; };
function camPose(id) {
  const a = S.ac, u = V(0, 1, 0), ph = phone(), dE = S.mode === 'geo' || S.mode === 'vs' ? Math.max(0, FL.o.at - 14) : 0, d1 = Math.min(FL.d0, RT[FL.o.rt].L - 2), top = FL.pr.top;
  if (id === 'chase') { const d = dirT(a.hdg), r = dirT(a.hdg + 90), t = acP(), b = 8.5; return { t: t.clone().addScaledVector(d, b * 0.8).addScaledVector(u, -b * 0.18).addScaledVector(r, -b * 0.02), p: t.clone().addScaledVector(d, -b).addScaledVector(r, b * 0.34).addScaledVector(u, b * 0.3) }; }
  if (id === 'top') { const c = pt(48, 0); c.y = 0; c.x += ph ? 4 : 22; c.z += 4; const D = 178 * Math.max(1, 0.95 / camera.aspect); return { t: c, p: c.clone().add(V(0, D, 0.5)) }; }
  if (id === 'final') return shift(span(16.5, -1.5, 5500, 1400, [0.95, 0.11, -0.1], ph ? 1.2 : 1.24, 2.6), 0, ph ? 4 : 0);
  if (id === 'mid') return shift(span(68, -2, 24000, 1400, [0.95, 0.12, -0.12], ph ? 1.16 : 1.2, 1.9), 0, ph ? 0 : -20);
  if (id === 'over') return shift(span(d1, dE, top, 1400, [0.76, 0.5, 0.62], ph ? 1.4 : 1.5, 2.2), ph ? 0 : -14, ph ? -8 : -50);
  return shift(span(d1, dE, top, 1400, [0.95, 0.16, -0.18], ph ? 1.14 : 1.16, 2), ph ? 0 : 4, ph ? -4 : -40);
}
let tw = null, lastAnchor = null, lastH = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  S.view = id; $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id);
  const c = camPose(id); lastAnchor = acP(); lastH = S.ac.hdg; camera.up.set(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; }
  else if (!tw || tw.p1.distanceTo(c.p) > 0.5) tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t };
  changed(); if (LES) LES.refresh();
}
function followCam() {
  if (S.view !== 'chase') return; const an = acP(); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 14) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  const dh = w180(S.ac.hdg - lastH) * DEG; lastH = S.ac.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const a = S.ac, kin = S.mode === 'geo' || S.mode === 'vs', vs = Math.abs(a.vs) < 40 ? 'level' : f50(-a.vs) + ' ft/min';
  let h = row('To go', Math.max(0, a.d).toFixed(a.d < 20 ? 1 : 0) + ' NM') + row('Altitude', altS(a.h)) + row('Groundspeed', Math.round(a.gs) + ' kt') + row('Rate of descent', vs);
  if (kin) return h + row('Path', a.ang ? Math.abs(a.ang).toFixed(1) + '°' : 'level', 0, 1);
  h += row('Speed', spdTxt(a), 0, 1); if (showPlan()) h += row('Path', a.ph === 'crz' ? '–' : devTxt(a.dh), Math.abs(a.dh) > 350 && a.ph !== 'crz' ? 'bad' : 'ok'); return h + row('Thrust', a.idle ? 'idle' : 'needed', 0, 1) + (a.sb ? row('Speedbrakes', 'out', 'bad', 1) : '');
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }

/* ---------- Menü «Fly» ---------- */
$('#gGo').addEventListener('click', () => gameCmd('go')); $('#gNew').addEventListener('click', () => startGame()); $('#gAgain').addEventListener('click', () => startGame({ ...GAME.o }));
$$('#gMode button').forEach(b => b.addEventListener('click', () => gameCmd('m', b.dataset.k))); $$('#gCas button').forEach(b => b.addEventListener('click', () => gameCmd('cas', b.dataset.k)));
$('#gSb').addEventListener('click', () => gameCmd('sb')); $('#gGear').addEventListener('click', () => gameCmd('gear'));
$('#gShow').addEventListener('change', e => { GAME.show = e.target.checked; syncUi(); });
function startGame(o) { S.mode = 'game'; S.rate = 10; S.play = true; newGame(o); go(S.view === 'chase' ? 'chase' : 'side'); syncUi(); }
function gameUi() {
  const G = GAME, o = G.o; if (S.mode !== 'game' || !G.st) return; const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac, c = G.c;
  setOut('#gTask', r('Cruise level', 'FL' + o.fl) + r('Runway 34 Zurich', fmt(ELEV) + ' ft') + r('Descent speed', '300 kt, then 190 kt at 4,000 ft') + r('Average wind', o.w ? Math.round(Math.abs(o.w) * WAVG) + ' kt ' + (o.w > 0 ? 'tailwind' : 'headwind') : 'calm') + r('Mass', o.m + ' t'));
  setOut('#gNow', r('To go', Math.max(0, a.d).toFixed(0) + ' NM') + r('Altitude', altS(a.h)) + r('Groundspeed', Math.round(a.gs) + ' kt') + r('Rate of descent', Math.abs(a.vs) < 40 ? 'level' : f50(-a.vs) + ' ft/min') + r('Speed', Math.round(a.cas) + ' kt'));
  $('#gGo').disabled = !!G.tod || G.over; setOut('#gGo', G.tod ? `Descent started at ${Math.round(G.tod)} NM` : G.run || G.over ? 'Descend now' : 'Start the flight'); $('#gCtl').hidden = !G.tod || G.over; $$('#gMode button').forEach(b => b.setAttribute('aria-pressed', c.m === b.dataset.k)); $$('#gCas button').forEach(b => b.setAttribute('aria-pressed', c.cas === +b.dataset.k)); $('#gSb').setAttribute('aria-pressed', !!c.sb); $('#gGear').setAttribute('aria-pressed', !!c.gear); $('#gShow').checked = G.show;
  const R = G.res, v = $('#gRes'); v.hidden = !G.over; $('#gAgain').hidden = !G.over; if (!R) return; v.className = 'verd' + (R.ok ? '' : ' bad'); const dv = Math.round(R.tod - R.best), g = R.gate;
  setOut('#gRes', R.late ? '<b>You never started down.</b> The aircraft is still at cruise level close to the runway. Try again: height × 3 plus the miles for speed and wind.' : `<b>${R.ok ? 'Stable at 1,000 ft. Landing.' : 'Not stable at 1,000 ft. Go around.'}</b> ${!R.ok && g ? (g.dh > 130 ? `You were ${f100(g.dh)} ft too high.` : `Your speed was ${Math.round(g.cas)} kt.`) + ' ' : ''}Your TOD: <b>${Math.round(R.tod)} NM</b>. Ideal idle descent: <b>${Math.round(R.best)} NM</b>, so you were ${Math.abs(dv) < 2 ? 'spot on' : Math.abs(dv) + ' NM too ' + (dv > 0 ? 'early' : 'late')}${Math.abs(dv) < 4 && !R.ok && G.cas0 < 300 ? ' for 300 kt. A slower descent is flatter and needs more miles' : ''}. The rule of thumb gives ${Math.round(R.rule)} NM.${R.ok ? ` Extra fuel: ${Math.max(0, Math.round(R.fuel / 10) * 10)} kg.` : ''}${R.sb > 5 ? ` Speedbrakes out for ${Math.round(R.sb / 60 * 10) / 10} min.` : ''}`);
}

/* ---------- Menü «Calculate» ---------- */
const CK = { k: 'tod', fl: 350, alt: 3000, dv: 100, w: 0, from: 270, to: 100, dist: 40, gs: 360, rg: 140, ang: 3 };
$$('#cKind button').forEach(b => b.addEventListener('click', () => { CK.k = b.dataset.k; calcSet(true); }));
for (const e of $$('[data-ck]')) e.addEventListener('input', () => { CK[e.dataset.ck] = +e.value; calcSet(false); });
function calcSet(view) {
  const d = {}; if (CK.k === 'tod') { const p = plan(CK); Object.assign(d, { mode: 'geo', fl: CK.fl, alt: CK.alt, ang: Math.atan(1000 / 3 / 6076.1) / DEG, gs: 420, at: 6, lvl: Math.max(0, p.b + p.w), tri: true }); }
  else if (CK.k === 'cross') { if (CK.to > CK.from - 20) CK.to = CK.from - 20; const c = cross({ from: CK.from * 100, to: CK.to * 100, dist: CK.dist, gs: CK.gs }); Object.assign(d, { mode: 'vs', fl: CK.from, alt: CK.to * 100, gs: CK.gs, vs: c.vs, at: 45, tod: 45 + CK.dist, wins: 'KEMBO<' + CK.to }); }
  else Object.assign(d, { mode: 'geo', fl: 350, alt: 3000, ang: CK.ang, gs: CK.rg, at: 10, tri: true });
  Object.assign(S, DEF, d); S.play = true; flight(); startAt(FL.pr.tod + 6); if (view || S.view === 'final' || S.view === 'mid') go(S.view === 'over' ? 'over' : 'side'); else if (S.view !== 'chase') go(S.view); syncUi();
}
function calcUi() {
  const c = CK; $$('#cKind button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === c.k)); $$('[data-calc]').forEach(e => { e.hidden = e.dataset.calc !== c.k; }); for (const e of $$('[data-ck]')) if (+e.value !== c[e.dataset.ck]) e.value = c[e.dataset.ck];
  const O = { fl: 'FL' + c.fl, alt: fmt(c.alt) + ' ft', dv: c.dv + ' kt', w: c.w ? Math.abs(c.w) + ' kt ' + (c.w > 0 ? 'tailwind' : 'headwind') : 'calm', from: 'FL' + c.from, to: 'FL' + String(c.to).padStart(3, '0'), dist: c.dist + ' NM', gs: c.gs + ' kt', rg: c.rg + ' kt', ang: c.ang + '°' }; for (const e of $$('[data-co]')) { const v = O[e.dataset.co]; if (e.textContent !== v) e.textContent = v; }
  const r = (a, b, x) => `<tr${x ? ' class="sum"' : ''}><td>${a}</td><td>${b}</td></tr>`, sg = v => (v < 0 ? '− ' : '+ ') + Math.abs(v).toFixed(1).replace(/\.0$/, '') + ' NM';
  if (c.k === 'tod') { const p = plan(c); setOut('#cOut', r('Height to lose', fmt(p.lose) + ' ft') + r(`${+(p.lose / 1000).toFixed(1)} × 3`, +p.a.toFixed(1) + ' NM') + r('Slow down, 1 NM per 10 kt', sg(p.b)) + r('Wind, 10 % per 40 kt', sg(p.w)) + r('Start down at', Math.round(p.sum) + ' NM', 1)); setOut('#cNote', 'Distance to the point where you want to be at the target altitude and speed.'); }
  else if (c.k === 'cross') { const p = cross({ from: c.from * 100, to: c.to * 100, dist: c.dist, gs: c.gs }); setOut('#cOut', r('Height to lose', fmt(p.lose) + ' ft') + r('NM per minute', +(c.gs / 60).toFixed(2)) + r('Time', p.t.toFixed(1) + ' min') + r('Gradient', Math.round(p.g) + ' ft/NM, ' + p.pct.toFixed(1) + ' %') + r('Path', p.ang.toFixed(1) + '°') + r('Rate you need', f10(p.vs) + ' ft/min', 1)); setOut('#cNote', p.ang > 4.6 ? '<b>Too steep for idle.</b> A jet needs speedbrakes for this, or an earlier descent.' : p.ang > 3.6 ? 'Steeper than a normal idle descent. Be ready with the speedbrakes.' : p.ang < 2 ? 'Flatter than idle: some thrust is needed.' : 'Close to a normal idle descent.'); }
  else { const x = rodOf(c.rg, c.ang); setOut('#cOut', r('NM per minute', +(c.rg / 60).toFixed(2)) + r('Height per NM', Math.round(ftNm(c.ang)) + ' ft') + r('Gradient', (Math.tan(c.ang * DEG) * 100).toFixed(1) + ' %') + r('5 × groundspeed (only for 3°)', fmt(c.rg * 5) + ' ft/min') + r('Rate you need', f10(x) + ' ft/min', 1)); setOut('#cNote', 'Exact value: groundspeed × 101.3 × tan of the angle.'); }
}

/* ---------- Bedienung ---------- */
for (const [id, k] of [['#cloudBtn', 'cloud'], ['#cloudBtn2', 'cloud']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode === 'game' && !GAME.run && !GAME.over) { gameCmd('go'); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { S.rate = [5, 10, 20, 40].find(r => r > S.rate) || 5; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); visibility(); gameUi(); calcUi(); $('#cloudBtn').checked = $('#cloudBtn2').checked = S.cloud;
  const pb = $('#playBtn'); const on = S.play && (S.mode !== 'game' || GAME.run); pb.innerHTML = on ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', on ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); if (LES) LES.refresh(); changed();
}
function visibility() {
  const p = showPlan(), kin = S.mode === 'geo' || S.mode === 'vs'; drawWins(); drawAir(); PLANL.visible = p; CURT.visible = p; CURT.material.opacity = S.view === 'chase' ? 0.35 : 1; TICKS.visible = p; NUMS.visible = S.view !== 'chase'; FUT.visible = S.mode !== 'game'; for (const id in MING) MING[id].visible = S.min && FL.o.rt === id; TRI.visible = !!S.tri;
  GPG.visible = S.gpv; GPF.visible = S.falseGp; GND.std.visible = S.view === 'top' || !!S.cut; GND.dir.visible = !!S.cut; for (const d in numT) numT[d].visible = numT[d].userData.on;
  const it = [[COL.plan, kin ? 'Planned path' : 'Ideal idle path']]; if (!p) it.length = 0; it.push([COL.own, 'Flight path']); if (S.mode === 'idle' || S.mode === 'game' && GAME.over) { if (FL.DH.some(v => v > 350)) it.push([COL.high, 'Too high']); if (FL.DH.some(v => v < -350)) it.push([COL.low, 'Too low']); } if (S.min) it.push([COL.min, 'Minimum altitude'], [COL.red, 'Below the minimum']); if (AIR.visible) it.push([COL.wind, 'Wind']); if (S.wins) it.push([COL.red, 'Not allowed']); if (S.cut) it.push([COL.cut, 'Short cut']);
  setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() { $('#specs').innerHTML = [['Distance for the descent', '3 NM per 1,000 ft'], ['Height on 3°', '300 ft per NM (318)'], ['Rate of descent on 3°', '5 × groundspeed'], ['Slowing down, level', '1 NM per 10 kt'], ['Tailwind', '+10 % per 40 kt'], ['3° as a gradient', '5.2 %'], ['Stable in cloud', 'at 1,000 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let aspect0 = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); const k = (phone() ? 17 : 21) * PX.k; for (const d in numT) numT[d].scale.set(k * 2, k, 1); if (aspect0 && Math.abs(aspect0 - camera.aspect) > 0.04) go(S.view); aspect0 = camera.aspect; dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  placeOwn();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 0.8; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
  const nr = clamp((camera.position.y - gy + 1) * 0.12, 0.25, 12); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  drawTod(); scaleOwn(); GEM_C.scale.copy(GEM_O.scale).multiplyScalar(0.85); terrLod(); drawDrop(); drawPast(now); labelTexts(); WOLK.step(); AIR.material.uniforms.uT.value = now / 1000 % 1000; renderer.render(scene, camera); updLabels(); updCall(now); PROF.draw();
}
function tick(now) {
  if (!window.DESC_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); poseOwn(dt); spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', S.mode === 'game' ? 'Your descent' : S.mode === 'idle' ? 'Descent to Zurich' : S.mode === 'geo' ? 'Fixed angle' : 'Fixed rate'); if (S.mode === 'game') gameUi(); if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 560; controls.minDistance = 2.5; controls.maxPolarAngle = Math.PI * 0.495; skyU.uHigh.value = 0.45;
flight(); acUpdate(); resize(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n === tab0) return; const from = tab0; tab0 = n; if (from === 'practice') quizOff();
  if (n === 'practice') newQuestion(); else if (n === 'fly') startGame(GAME.st && !GAME.over ? { ...GAME.o } : null); else if (n === 'calc') calcSet(true);
  else if (n === 'lessons' && LES) { if (LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); startAt(118); go('side'); syncUi(); } } changed();
}, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { cloud: false }); startAt(112); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
