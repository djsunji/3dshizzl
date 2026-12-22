// Start: Simulation laufen lassen, selber fliegen, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs «Turn lab» und «Fly»,
// Grösse, Bildschleife. In der Ansicht «Pilot» wird die Kabine in einem zweiten Durchgang in echter Grösse gezeichnet.
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot', near = v => ['chase', 'front', 'above', 'side', 'top3'].includes(v);

/* ---------- Ansagen und Zeit ---------- */
let callMsg = null, callT = 0, said = {};
function say(k, s, b, ms) { if (S.quiz) return; callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
function once(k, f) { if (said[k]) return; said[k] = 1; f(); }
hooks.push(() => { said = {}; callT = 0; });
let hold = 0, acc = 0;
function events() {
  const s = F[0]; if (s.stall) once('stall', () => say('red', 'Stall', S.man ? 'Nose down, less bank' : S.cmp === 'stall' ? (S.ball > 0 ? 'Stall: rolls into the turn' : S.ball < 0 ? 'Stall: rolls over the top' : 'Stall: the nose drops') : 'Stall: no more lift', 5000));
  if (S.cmp === 'spiral') { if (s.ph === 'away') once('aw', () => say('amber', 'Spiral dive', 'Bank and speed rise')); if (s.ph === 'roll') once('ro', () => say('green', 'Right', 'Power idle, wings level')); if (s.ph === 'ease') once('ea', () => say('green', 'Right', 'Ease out of the dive')); if (s.ph === 'pull') once('pu', () => say('red', 'Wrong', 'Pulling with bank')); if (s.n > 3.6) once('g', () => say('red', '3.8 g', 'Limit load factor reached')); if (s.ph === 'done') once('do', () => say('green', 'Recovered', 'Wings level, speed normal')); }
}
// Ende einer Vorführung: kurz stehen lassen, dann von vorn
function over() {
  const s = F[0]; if (s.end) return 2.5; if (S.man) return 0; if (S.cmp === 'lead') return Math.min(...F.map(q => q.on === 2 ? q.t : 0)) > 0 && s.t > 70 + S.dh * 0.3 ? 0.5 : 0; if (S.cmp === 'wind') return Math.hypot(s.x - HOME.x, s.z - HOME.z) > 4.6 ? 0.5 : 0;
  if (!S.cmp) { if (s.stall && s.t - s.ts > 4.5) return 0.6; if (s.ft < S.ft - (S.pull === 'fix' ? 250 : 1300) || s.ft > S.ft + 2600 || Math.hypot(s.x - HOME.x, s.z - HOME.z) > 13) return 0.4; } return 0;
}
function advance(dt) {
  const W = windNow(), e = over(); if (e) { hold += dt; if (hold > e) { hold = 0; rebuild(); go(S.view); } if (F[0].end || !e) return; } else hold = 0;
  acc += dt * S.rate; const h = S.rate > 5 ? 0.05 : 0.025; while (acc >= h) { acc -= h; for (const s of F) { step(s, W, h); if (S.man) { judge(s); if (gFt(s.x, s.z) > s.ft - 40) { s.end = 1; } } } }
  placeAll(); events(); trailAdd(); if (S.man) manWatch();
}

/* ---------- Selber fliegen: dieselbe Physik, der Pilot gibt Querlage, Nase und Leistung vor ---------- */
const padEl = $('#pad');
function manStart() { quizOff(); manOff(); Object.assign(S, DEF, { man: true, rings: false, rate: 1 }); rebuild(); document.body.classList.add('man'); padEl.hidden = false; $('#manRes').hidden = true; go('pilot'); say('blue', TASKS[S.task].n, S.task === 'free' ? 'You have control' : S.task === 'steep' ? '360° right, 45° of bank' : '360° right in 2 minutes', 9000); syncUi(); }
function manOff() { if (!S.man) return; S.man = false; padEl.hidden = true; document.body.classList.remove('man'); $('#manRes').hidden = true; callT = 0; }
function manWatch() {
  const s = F[0], J = s.J; if (s.end) once('ground', () => { say('red', 'Too low', 'Start again', 60000); }); if (J.on && !J.done) once('go', () => say('green', 'Turn started', 'Hold height, bank and speed', 3500)); if (J.on && !J.done && s.turned > 300) once('lead', () => say('amber', 'Roll out soon', 'Heading 360', 5000));
  if (J.done) once('card', () => { say(J.ok ? 'green' : 'amber', 'Result', J.ok ? 'All within limits' : 'Not yet within limits', 60000); const e = $('#manRes'); e.hidden = false; e.innerHTML = `<h3 class="ar-h3">Your turn</h3><p class="mr ${J.ok ? 'ok' : 'bad'}">${J.ok ? 'All within limits' : 'Not yet within limits'}</p><table class="res">${J.rows.map(r => `<tr><td>${r[0]}</td><td${r[2] ? '' : ' class="bad"'}>${r[1]}</td></tr>`).join('')}</table><p class="scrcap">Limits of this model: height ±150 ft, speed ±15 kt, bank ±6°, roll-out ±10°, time ±12 s.</p>`; if (phone() && !$('[data-panel=fly]').hidden) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
}
const cm = () => F[0].c, CTRL = { left: () => { cm().bank = clamp(Math.round(cm().bank / 5) * 5 - 5, -60, 60); }, right: () => { cm().bank = clamp(Math.round(cm().bank / 5) * 5 + 5, -60, 60); }, level: () => { cm().bank = 0; }, up: () => { cm().nose = clamp(cm().nose + 0.5, -15, 18); }, down: () => { cm().nose = clamp(cm().nose - 0.5, -15, 18); }, more: () => { cm().power = clamp(cm().power + 0.05, 0, 1); }, less: () => { cm().power = clamp(cm().power - 0.05, 0, 1); }, again: () => manStart() };
$$('#pad [data-c]').forEach(b => { let t = 0; const k = b.dataset.c, run = () => { if (S.man) { CTRL[k](); padShow(); } }, stop = () => { clearInterval(t); clearTimeout(t); t = 0; }; b.addEventListener('pointerdown', () => { stop(); if (k === 'again' || k === 'level') return; t = setTimeout(() => { t = setInterval(run, 130); }, 420); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop); b.addEventListener('click', run); });
function padShow() { const c = cm(); if (!S.man) return; setOut('#pBank', c.bank ? Math.abs(c.bank) + '° ' + (c.bank < 0 ? 'left' : 'right') : 'level'); setOut('#pNose', (c.nose < 0 ? '−' : '') + Math.abs(c.nose).toFixed(1) + '°'); setOut('#pPow', Math.round(c.power * 100) + ' %'); }

/* ---------- Beschriftungen im Bild ---------- */
const FAR = () => V(0, -99, 0), tip = k => () => TIPP[k] || FAR(), has = k => () => !!TIPP[k] && ARR[k].visible, low = k => () => { const p = TIPP[k]; if (!p) return FAR(); const d = p.clone().sub(F[0].ax.p).normalize(); return p.clone().addScaledVector(d, camera.position.distanceTo(p) * PX.k * 34); };   // Schild unter der Pfeilspitze
const LF = { lift: label('Lift', '', '#15a34a', tip('lift'), has('lift'), 1), wt: label('Weight', '', '#e0364b', low('wt'), has('wt'), 1), horz: label('Horizontal part', 'turns the aircraft', '#b87400', tip('horz'), has('horz'), 1), vert: label('Vertical part', 'carries the weight', '#2f9e63', tip('vert'), has('vert'), 2), app: label('Apparent weight', '', '#9333ea', low('app'), has('app'), 1), cf: label('Centrifugal force', '', '#0284c7', tip('cf'), has('cf'), 2), side: label('Side force', 'drawn × 4', '#d9531e', tip('side'), has('side'), 1),
  path: label('Flight path', '', '#64748b', tip('path'), has('path'), 1), nose: label('Nose', '', '#a38600', tip('nose'), has('nose'), 2), out: label('Outer wing', '', '#2478c8', tip('out'), has('out'), 1), in: label('Inner wing', '', '#b87400', tip('in'), has('in'), 1) };
// Flugzeuge: im Vergleich vom selben Startpunkt steht das Schild am fernen Rand des Kreises, sonst am Flugzeug
const lbP = [0, 1, 2, 3].map(i => label('', '', '#888', () => { const s = F[i]; if (!s) return FAR(); if (s.ring && ['bank', 'speed', 'best'].includes(S.cmp)) { const a = { bank: [0.1, 0.9, -0.9, -2.2], speed: [1.9, 0.9, -0.2], best: [-1.8, 0.4, 0.9] }[S.cmp][i]; return V(s.ring.x + Math.cos(a) * s.ring.R, Y(s.ft), s.ring.z + Math.sin(a) * s.ring.R); } return s.g.position.clone().addScaledVector(V(0, 1, 0), s.T.len / 4500 * s.k); }, () => !!F[i] && !inCab(S.view) && (!near(S.view) || i > 0), 1));
label('Waypoint', '', '#b8930a', () => V(LEADP.x, Y(S.ft), LEADP.z), () => S.cmp === 'lead', 1); label('Point on the ground', '', '#b8930a', () => V(HOME.x, hAt(HOME.x, HOME.z) + 0.03, HOME.z), () => S.cmp === 'wind' && !near(S.view), 2);
function names() { F.forEach((s, i) => { if (i > 3) return; lbP[i].d.style.setProperty('--c', S.cmp && S.cmp !== 'wind' ? s.col : '#e0257a'); setLabel(lbP[i], S.cmp === 'lead' ? s.name : S.cmp ? s.name : s.T.n, S.cmp === 'lead' ? '' : s.ring ? 'radius ' + dist(s.ring.R * 1000) : f10(s.ft) + ' ft'); }); if (TIPP.out && S.tips) { const t = tips(F[0]); const m = (t.outer + t.inner) / 2, d = (a, v) => S.climb && !S.cmp ? 'angle of attack ' + (a > m ? 'larger' : 'smaller') : v.toFixed(1) + ' kt'; setLabel(LF.out, 'Outer wing', d(t.outer, t.vo)); setLabel(LF.in, 'Inner wing', d(t.inner, t.vi)); } if (S.forces) { setLabel(LF.lift, 'Lift', F[0].n.toFixed(2) + ' × weight'); if (TIPP.app) setLabel(LF.app, 'Apparent weight', F[0].n.toFixed(2) + ' × weight'); } }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['top', 'Map', 'Map'], ['chase', 'Behind', 'Behind'], ['front', 'Front', 'Front'], ['side', 'Side', 'Side'], ['above', 'Above', 'Above'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
// Rahmen um alle Kreise (und um den Weg, den die Lektion zeigt)
function box() {
  const X = [], Z = [], add = (x, z, r) => { X.push(x - r, x + r); Z.push(z - r, z + r); }; let y = 0, y1 = -1;
  for (const s of F) { const b = Math.abs(s.c.bank), V1 = s.c.pw === 'hold' ? s.c.V : s.V, R = b > 2 && steadyCmp() ? radius(V1 / KTM, b) / 1000 : 0; y = Math.max(y, Y(s.ft)); y1 = y1 < 0 ? Y(s.ft) : Math.min(y1, Y(s.ft)); if (R && R < 40) { const d = Math.sign(s.c.bank) * R; add(s.x + Math.cos(s.hdg * DEG) * d, s.z + Math.sin(s.hdg * DEG) * d, R); } else add(s.x, s.z, 0.7); }
  if (S.cmp === 'lead') { X.length = Z.length = 0; const h = S.dh * DEG, w = 7 + S.dh * 0.025; add(LEADP.x, LEADP.z + 3.2, 0.5); add(LEADP.x + Math.sin(h) * w, LEADP.z - Math.cos(h) * w, 0.9); add(LEADP.x, LEADP.z - (S.dh > 45 ? 3.6 : 0.5), 0.4); } if (S.cmp === 'wind') { X.length = Z.length = 0; add(HOME.x, HOME.z, 0.8); add(HOME.x + (S.wmode === 'bank' ? 2.4 : 0), HOME.z, 0.8); }
  const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z); return { x: (a + b) / 2, z: (c + d) / 2, y: (y + y1) / 2, w: (b - a) / 2, h: (d - c) / 2, dy: (y - y1) / 2 };
}
const steadyCmp = () => S.cmp !== 'lead' && S.cmp !== 'spiral' && S.cmp !== 'stall' && !S.man;
const follows = v => near(v) || inCab(v) || v === 'over' && (S.man || !steadyCmp() && S.cmp !== 'lead');
const anchor = v => { if (follows(v)) return F[0].g.position.clone(); const b = box(); return V(b.x, b.y, b.z); };
function frame(c, k = 0.55) {                          // Bildmitte neben die Werte rücken
  const hud = $('#hud'), hw = (!phone() || k !== 0.55) && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize(); const sh = rt.multiplyScalar(hw / 2 * D * PX.k * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.1 : 1, 1.25 / asp), s = F[0], t = anchor(id), A = s.ax, L = Math.max(s.T.len, s.T.span * 0.8) / 1000, u = V(0, 1, 0), d = V(Math.sin(s.hdg * DEG), 0, -Math.cos(s.hdg * DEG)), n = V(Math.cos(s.hdg * DEG), 0, Math.sin(s.hdg * DEG)), sg = s.bank < 0 ? -1 : 1, off = 0;
  if (id === 'chase') { const q = t.clone().addScaledVector(u, S.forces ? -0.02 * L : 0).addScaledVector(n, off); return frame({ t: q, p: q.clone().addScaledVector(d, -3.5 * L * f).addScaledVector(u, 0.62 * L * f) }, S.forces === 'in' || s.bank < 0 ? 0.3 : phone() ? 0.4 : 0.95); }
  if (id === 'front') { const q = t.clone().addScaledVector(n, -off); return { t: q, p: q.clone().addScaledVector(d, 3.5 * L * f).addScaledVector(n, 0.5 * L).addScaledVector(u, 0.2 * L * f) }; }
  if (id === 'side') return { t: t.clone(), p: t.clone().addScaledVector(n, 3.4 * L * f * sg).addScaledVector(d, 0.8 * L * f).addScaledVector(u, 0.5 * L * f) };
  if (id === 'above' || id === 'top3') { const q = t.clone().addScaledVector(d, 0.3 * L).addScaledVector(n, off); return { t: q, p: q.clone().addScaledVector(d, (id === 'above' ? -0.25 : -1.5) * L * f).addScaledVector(u, 3.9 * L * f) }; }
  if (inCab(id)) return { p: t.clone(), t: t.clone().addScaledVector(d, 0.02) };
  if (follows(id)) return { t, p: t.clone().add(V(0.45, 0.4, 0.8).normalize().multiplyScalar((S.man ? 1.9 : 0.9) * f)) };
  const b = box(), v = Math.tan(20 * DEG), hudf = !phone() && $('#hud').offsetParent ? 1 - ($('#hud').offsetWidth + 16) / stage.clientWidth * 0.8 : 1, pad = 1.16;
  if (id === 'top') return frame({ t, p: t.clone().add(V(0, Math.max(b.h * (pad + 0.16) / v, b.w * pad / (v * asp * hudf)) + b.dy, 0.001 * Math.max(b.w, 1))) });
  const e = (S.cmp === 'alt' ? 24 : 38) * DEG, D = Math.max((b.h * Math.sin(e) + b.dy * Math.cos(e)) * pad / v + b.h * Math.cos(e) * 0.6, b.w * pad / (v * asp * hudf) + b.h * Math.cos(e) * 0.75); return frame({ t, p: t.clone().add(V(0.12 * D, Math.sin(e) * D, Math.cos(e) * D)) });
}
let tw = null, lastAnchor = null, lastTrk = 0;
function showBtn(id) { if (id === 'top3') id = 'above'; const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setFov() { const f = inCab(S.view) ? (camera.aspect < 1.3 ? 66 : 58) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function go(id, instant) {
  if (inCab(id) && F[0].type !== 'c172') id = 'chase'; const cab0 = inCab(S.view), ch = near(id) !== near(S.view); S.view = id; setFov(); controls.enabled = !inCab(id); stage.classList.toggle('nah', near(id)); stage.classList.toggle('fern', !near(id)); document.body.classList.toggle('nah', near(id)); document.body.classList.toggle('fern', !near(id)); if (ch) { F.forEach(s => { s.tl = []; s.tR = []; }); tubeGeo([], TIPT.geometry); ringK = ''; }
  const c = camPose(id); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id || id === 'top3' && b.dataset.v === 'above'); if (b.dataset.v === 'pilot') b.hidden = F[0].type !== 'c172'; }); showBtn(id); lastAnchor = anchor(id); lastTrk = F[0].hdg; camera.up.set(0, 1, 0);
  if (instant || inCab(id) || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t };
}
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion();
function followCam() {
  const v = S.view, s = F[0]; if (tw) { if (follows(v)) { const c = camPose(v); tw.p1 = c.p; tw.t1 = c.t; } lastAnchor = anchor(v); lastTrk = s.hdg; return; }
  if (inCab(v)) { s.g.scale.setScalar(1); s.g.updateMatrixWorld(true); camera.position.copy(EYE).applyMatrix4(s.g.matrixWorld); camera.quaternion.copy(s.g.quaternion).multiply(FX).multiply(_q.setFromAxisAngle(V(1, 0, 0), -((phone() ? 25 : camera.aspect < 1.3 ? 19 : 16) + (S.man ? 7 : 0)) * DEG)); camera.updateMatrixWorld(); return; }
  if (!follows(v)) return; const an = anchor(v), d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.5) { go(v); return; } camera.position.add(d); controls.target.add(d);
  if (near(v)) { const dh = w180(s.hdg - lastTrk) * DEG; lastTrk = s.hdg; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  const s = F[0]; if (F.length > 1 && S.cmp !== 'lead') return `<tr><th></th><th>Radius</th><th>Rate</th>${S.cmp === 'bank' || S.cmp === 'best' ? '<th>g</th>' : '<th>Bank</th>'}</tr>` + F.map(q => `<tr><td><i class="c" style="--c:${q.col}"></i>${q.name}</td><td>${dist(radOf(q))}</td><td>${Math.abs(q.rate).toFixed(1)}°/s</td><td>${S.cmp === 'bank' || S.cmp === 'best' ? q.n.toFixed(1) : d0(q.bank)}</td></tr>`).join('');
  if (S.cmp === 'lead') return row('Course change', S.dh + '°') + row('Radius', dist(radius(tasOf(250, S.ft), 25))) + row('Start of the turn', lesVal('lead') + ' before');
  const vs = vStall(s.T, s.n, s.ft), ias = iasKt(s); if (S.man) return row('Altitude', f10(s.ft) + ' ft', Math.abs(s.ft - 4000) > 150 && S.task !== 'free' ? 'bad' : 'ok') + row('Speed', kt(ias), Math.abs(ias - 100) > 15 && S.task !== 'free' || ias < vs + 4 ? 'bad' : 'ok') + row('Heading', r3(s.hdg) + '°') + row('Bank', Math.round(s.bank) + '°') + row('Rate of turn', Math.abs(s.rate).toFixed(1) + '°/s') + (s.J.on && S.task === 'rate' ? row('Time', Math.round((s.J.done ? s.J.time : s.t - s.J.t0)) + ' s') : row('Turned', Math.round(s.turned) + '°')) + row('Load factor', s.n.toFixed(2), 0, 1) + row('Stall speed', kt(vs), 0, 1);
  return row('Bank', Math.round(Math.abs(s.bank)) + '°') + row('Load factor', s.n.toFixed(2) + ' g', s.n > s.T.nmax ? 'bad' : 'ok') + row('Rate of turn', Math.abs(s.rate).toFixed(1) + '°/s') + (s.stall ? row('Wing', 'stalled', 'bad') : row('Radius', dist(radOf(s)))) + row('Speed', kt(ias) + ' IAS', ias < vs * 1.04 ? 'bad' : 'ok') + row('True airspeed', kt(tasKt(s)), 0, 1) + row('Stall speed', kt(vs), 0, 1) + (Math.abs(s.vs) > 150 ? row('Vertical speed', vsTxt(s.vs), s.vs < -1500 ? 'bad' : 'ok', 1) : row('360° in', secs(360 / Math.abs(s.rate)), 0, 1)) + (S.ws ? row('Wind', r3(S.wd) + '° / ' + S.ws + ' kt', 0, 1) + row('Ground speed', kt(s.gs), 0, 1) : '');
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menüs «Turn lab» und «Fly» ---------- */
const lab = o => set(Object.assign({ cmp: '', pw: 'hold', pull: 'level', climb: 0 }, o)), TYP0 = { c172: { ias: 100, bank: 30, ft: 4000 }, a321: { ias: 250, bank: 25, ft: 6000 }, f18: { ias: 350, bank: 60, ft: 6000 } };
$$('#typeSeg button').forEach(b => b.addEventListener('click', () => lab({ type: b.dataset.k, ...TYP0[b.dataset.k] }))); $$('#dirSeg button').forEach(b => b.addEventListener('click', () => lab({ dir: +b.dataset.k }))); $$('#ballSeg button').forEach(b => b.addEventListener('click', () => lab({ ball: +b.dataset.k })));
let slT = 0; const sl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; uiOut(); clearTimeout(slT); slT = setTimeout(() => { const v = S[k]; S[k] = NaN; if (k === 'bank') S.bank = 0; lab({ [k]: v }); }, 120); }); sl('#bankSl', 'bank'); sl('#iasSl', 'ias'); sl('#ftSl', 'ft'); sl('#wdSl', 'wd'); sl('#wsSl', 'ws');
$('#forBtn').addEventListener('change', e => { set({ forces: e.target.checked ? 'out' : '' }); if (e.target.checked && !near(S.view)) go('chase'); syncUi(); }); $('#ringBtn').addEventListener('change', e => set({ rings: e.target.checked })); $('#trailBtn').addEventListener('change', e => set({ trail: e.target.checked }));
function labTable() { const s = F[0], T0 = TYPES[S.type], t = tasOf(S.ias, S.ft), n = nOf(S.bank), nt = nTop(T0, t * KTM, S.ft), r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`, vs = vStall(T0, n, S.ft);
  return r('True airspeed', kt(t)) + r('Radius', S.bank ? dist(radius(t, S.bank)) : 'straight') + r('Rate of turn', rateOf(t, S.bank).toFixed(1) + '°/s') + r('360° in', S.bank ? secs(360 / rateOf(t, S.bank)) : '–') + r('Load factor', n.toFixed(2) + (n > T0.nmax ? ', above the limit' : ''), n > T0.nmax) + r('Stall speed', kt(vs) + (vs > S.ias ? ', stalls' : ''), vs > S.ias) + r('Bank for rate one', d0(bankFor(t, 3))) + r('Full power is enough', n <= nSust(T0, t * KTM, S.ft) + 0.005 ? 'yes' : 'no'); }
$('#taskPick').innerHTML = Object.keys(TASKS).map((k, i) => `<button type="button" data-k="${k}"${i === 2 ? ' class="wide"' : ''}>${TASKS[k].n}<small>${TASKS[k].s}</small></button>`).join('');
$$('#taskPick button').forEach(b => b.addEventListener('click', () => { S.task = b.dataset.k; if (S.man) manStart(); else syncUi(); }));
$('#manBtn').addEventListener('click', () => { if (S.man) { setup({ view: 'over' }); } else manStart(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = S.man ? [1, 2] : [1, 2, 4, 10]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
const KEYC = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'level', w: 'more', s: 'less' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  if (S.man && KEYC[e.key] && !(e.key === 'Enter' && e.target.tagName === 'BUTTON') && !e.ctrlKey && !e.metaKey) { CTRL[KEYC[e.key]](); padShow(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
}, true);
function uiOut() { const T0 = TYPES[S.type], i = $('#iasSl'), f = $('#ftSl'); i.min = T0.vmin; i.max = T0.vmax; f.max = S.type === 'c172' ? 12000 : 35000; i.value = S.ias; f.value = S.ft; $('#bankSl').max = { c172: 74, a321: 66, f18: 82 }[S.type]; $('#bankSl').value = S.bank; $('#wdSl').value = S.wd; $('#wsSl').value = S.ws; setOut('#bankOut', Math.round(S.bank) + '°'); setOut('#iasOut', kt(S.ias)); setOut('#ftOut', fmt(S.ft) + ' ft'); setOut('#wdOut', r3(S.wd) + '°'); setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm'); }
const HT = { bank: 'Same speed', speed: 'Same bank', race: 'Same bank', mass: '250 kt, same bank', rate: 'Rate one', alt: '250 KIAS, 25°', best: 'At the limit', lead: 'Lead', wind: 'Cessna 172', spiral: 'Spiral dive', stall: 'Stall in the turn' };
function syncUi() {
  const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(v) === b.dataset.k)); pr('#typeSeg', S.type); pr('#dirSeg', S.dir); pr('#ballSeg', S.ball); pr('#taskPick', S.task); uiOut(); $('#forBtn').checked = !!S.forces; $('#ringBtn').checked = S.rings; $('#trailBtn').checked = S.trail;
  const mb = $('#manBtn'); mb.textContent = S.man ? 'Stop flying' : 'Take control'; mb.classList.toggle('prim', !S.man); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', S.man ? TASKS[S.task].n : HT[S.cmp] || TYPES[S.type].n);
  document.body.classList.toggle('quiz-on', !!S.quiz); padShow(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } charts(); dirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Load factor, level turn', '1 ÷ cos bank'], ['Stall speed in a turn', 'VS × √n'], ['Radius', 'V² ÷ (g × tan bank)'], ['Rate of turn', 'g × tan bank ÷ V'], ['Rate one', '3°/s, 2 min for 360°'], ['Bank for rate one', 'TAS ÷ 10 + 7']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
let lastPanel = 0;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setFov(); if (F.length && Math.abs(a - w / h) > 0.08 && lastAnchor) go(S.view, true); lastPanel = 0; dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
renderer.autoClear = false;
function cabin() {                                     // Kabine und Licht liegen auf Ebene 1, erst wenn die Cessna gebaut ist
  if (DIALS || !C2) return; DIALS = makeDials(); const g = POOL.c172[0]; g.traverse(o => o.layers.enable(1)); const l = new T.PointLight(0xffffff, 0.75, 0.004, 1); l.position.copy(EYE).add(V(-0.0002, 0.0002, 0.0003)); l.layers.set(1); g.add(l); scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); });
}
function render(now) {
  const cab = inCab(S.view), H = F[0].g; if (cab) cabin();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); if (!cab) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z); if (!cab && camera.position.y < low + 0.01) { camera.position.y = low + 0.01; camera.lookAt(controls.target); }
  terrU.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1); terrU.uFogD.value = camera.position.y > 4 ? 0.0125 * clamp(8 / camera.position.y, 0.3, 1) : 0.0125;
  scaleAll(); drawRings(); drawForces(); TRAILS.visible = S.trail && !cab && !near(S.view); TIPT.visible = near(S.view); MARK.visible = !cab; names(); const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : Math.min(...F.map(s => camera.position.distanceTo(s.g.position)))) * 0.06, 0.0008, 1.2);
  terrLod(); CU.step(); TREES.step(camera.position); if (cab && DIALS) DIALS.draw(); GAUGE.draw();
  if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 260; camera.updateProjectionMatrix(); }
  renderer.clear(); H.visible = !cab; renderer.render(scene, camera); H.visible = true;
  if (cab) { const n0 = camera.near; camera.layers.set(1); camera.near = 0.00012; camera.far = 0.05; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.render(scene, camera); camera.layers.set(0); camera.near = n0; camera.far = 260; camera.updateProjectionMatrix(); }
  updLabels(); updCall(now);
}
function tick(now) {
  if (!window.TURN_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) { advance(dt); moveParts(dt); } render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (now - lastPanel > 300) { lastPanel = now; if (!$('[data-panel=lab]').hidden) { setOut('#labTbl', labTable()); charts(); } } if (LES && LES.current >= 0) lesAfter();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.012; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 260; camera.updateProjectionMatrix();
rebuild(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) quizOff(); if (n !== 'fly' && S.man) { manOff(); if (n === 'lessons' && LES.current >= 0) setupLesson(LES.current); else setup({ view: 'over' }); } if (n === 'lab' && S.cmp) setup({ view: 'over', forces: '' }); if (n === 'lessons' && LES.current >= 0 && lessonItems[LES.current].set.cmp && !S.cmp) setupLesson(LES.current); syncUi(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { cmp: 'bank', rate: 2 }); rebuild(); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
