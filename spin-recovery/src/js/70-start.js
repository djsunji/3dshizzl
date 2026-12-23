// Start: Zeit, selber fliegen, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs «Lab» und «Fly», Grösse, Bildschleife.
// In der Ansicht «Pilot» wird die Kabine in einem zweiten Durchgang gezeichnet.
const phone = () => matchMedia('(max-width:820px)').matches;
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Zeit: der Ablauf ist gerechnet, S.t ist die Stelle darin ---------- */
const endT = () => S.stop || durAll(), HOLD = 3; let hold = 0;
function advance(dt) {
  if (S.man) { manAdvance(dt * S.rate); placeAll(); return; }
  if (S.t >= endT()) { hold += dt; if (hold > (S.stop ? 0 : HOLD)) { hold = 0; S.t = S.t0; } } else { hold = 0; S.t = Math.min(endT(), S.t + dt * S.rate); } placeAll();
}
hooks.push(() => { hold = 0; });
/* ---------- Ansage oben links: hängt nur von der Stelle im Ablauf ab, damit sie auch beim Ziehen am Regler stimmt ---------- */
const callEl = $('#call'), WAY = d => d < 0 ? 'left' : 'right';
function callOf() {
  if (S.quiz || !F[0]) return null; if (S.man) return manCall();
  if (S.cmp) { if (S.cmp !== 'low') return null; return F[1] && F[1].ft < floorFt() ? ['red', 'Skidding turn', 'Below the ground'] : null; }
  const f = FL[0], e = f.ev, t = S.t, d = f.P.dir, k = f.P.tech; if (e.level && t >= e.level) return ['blue', 'Add power, climb', 'Level flight']; if (e.again && t > e.again && (!e.pull || t < e.pull)) return ['red', 'Rudder was held', 'Second spin']; if (e.pull && t >= e.pull) return ['green', 'Rotation stopped', 'Ease out of the dive']; if (e.stop && t >= e.stop) return ['green', 'Rotation stopped', k === 'hold' ? 'Rudder still pushed' : 'Rudder neutral'];
  if (e.rec && t >= e.rec) { const u = t - e.rec; if (k === 'rudder') return ['amber', 'Recovery', 'Opposite rudder only']; if (k === 'elev') return ['amber', 'Recovery', 'Stick forward only']; return u < 0.25 ? ['amber', 'P, A', k === 'power' ? 'Full power' : k === 'with' ? 'Ailerons with the spin' : 'Power idle, ailerons neutral'] : u < 0.55 ? ['amber', 'R', 'Full ' + WAY(-d) + ' rudder'] : ['amber', 'E', 'Stick forward, hold']; }
  if (e.ground && t >= e.ground - 0.1) return ['red', 'Demonstration ends here', 'No recovery']; if (e.dev && t >= e.dev) return ['red', 'Steady until you act', 'Developed spin']; if (e.inc && t >= e.inc) return ['amber', 'Still changing', 'Incipient spin']; if (e.stall && t >= e.stall) return ['amber', 'Full ' + WAY(d) + ' pedal', 'Stall']; return ['blue', 'Entry', 'Idle, stick slowly back'];
}
function updCall() { const k = callOf(), key = k ? k.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : ''; }

/* ---------- Selber fliegen: dieselbe Physik, der Pilot bewegt Pedale, Steuer und Gas ---------- */
const padEl = $('#pad'); let manAcc = 0, manR = rng((Date.now() % 99991) + 11), holdAi = 0;
function manStart() {
  quizOff(); const v = S.man ? S.view : 'pilot'; if (S.man) manOff(); Object.assign(S, DEF, { man: true }); MAN = newMan(S.task, manR); MAN.tr = []; MAN.az = look(MAN).hdg; MAN.wait = S.task === 'enter' ? 0 : 1.2; manAcc = 0; holdAi = 0; cardOn = false;
  rebuild(); document.body.classList.add('man'); padEl.hidden = false; $('#manRes').hidden = true; go(near(v) || inCab(v) ? v : 'follow', true); syncUi();
}
function manOff() { if (!S.man) return; S.man = false; padEl.hidden = true; document.body.classList.remove('man'); $('#manRes').hidden = true; }
let cardOn = false;
function manAdvance(dt) {
  if (MAN.end) return; manAcc += dt; while (manAcc >= DT) { manAcc -= DT; if (holdAi) MAN.want.ai = holdAi; else MAN.want.ai = 0; manStep(MAN, DT, S.help); MAN.az = azStep(MAN.az, look(MAN), DT); if (Math.round(MAN.t / DT) % 5 === 0) { MAN.tr.push(snap(MAN, null, '')); if (MAN.tr.length > 50) MAN.tr.shift(); } if (MAN.J.low || MAN.h / FTM < 2000) { MAN.end = true; break; } }
  if (MAN.J.done && !cardOn) { cardOn = true; manCard(); }
}
function manCall() {
  const s = MAN, J = s.J, l = F[0].l; if (J.low) return ['red', 'Start again', 'Too low']; if (J.done) return J.ok ? ['green', 'Recovered', 'All correct'] : ['amber', 'Recovered', 'See the result']; if (!J.on) return ['blue', TASKS.enter.n, l.a > 15 ? 'Stalled: now one full pedal' : 'Throttle idle, stick slowly back'];
  if (J.stop) return s.want.ru ? ['amber', 'Rotation stopped', 'Stopped: pedals neutral'] : l.a > 17 ? ['red', 'Stick forward', 'Stalled again'] : ['green', 'Rotation stopped', 'Ease out of the dive'];
  if (J.re) return ['red', 'Spinning again', 'Opposite rudder, stick forward']; return S.task === 'left' ? ['red', 'Spin to the left', 'Recover now'] : ['red', 'Spin', S.task === 'find' ? 'Which way? Recover' : 'Recover now'];
}
function manCard() { const J = MAN.J, e = $('#manRes'); e.hidden = false; e.innerHTML = `<h3 class="ar-h3">Your recovery</h3><p class="mr ${J.ok ? 'ok' : 'bad'}">${J.ok ? 'All correct' : J.low ? 'Too low' : 'Recovered, with mistakes'}</p><table class="res">${J.rows.map(r => `<tr><td>${r[0]}</td><td${r[2] ? '' : ' class="bad"'}>${r[1]}</td></tr>`).join('')}</table>`; if (phone() && !$('[data-panel=fly]').hidden) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
const W0 = () => MAN.want, CTRL = { pedL: () => { W0().ru = -1; }, ped0: () => { W0().ru = 0; }, pedR: () => { W0().ru = 1; }, push: () => { W0().el = clamp(Math.round((W0().el - 0.1) * 10) / 10, -1, 1); }, pull: () => { W0().el = clamp(Math.round((W0().el + 0.1) * 10) / 10, -1, 1); }, stick0: () => { W0().el = 0; }, idle: () => { W0().th = 0; }, full: () => { W0().th = 1; }, again: () => manStart() };
$$('#pad [data-c]').forEach(b => {
  const k = b.dataset.c; let t = 0; const stop = () => { clearInterval(t); clearTimeout(t); t = 0; if (k === 'ailL' || k === 'ailR') { holdAi = 0; padShow(); } }, run = () => { if (S.man && CTRL[k]) { CTRL[k](); padShow(); } };
  b.addEventListener('pointerdown', () => { stop(); if (k === 'ailL' || k === 'ailR') { holdAi = k === 'ailL' ? -1 : 1; padShow(); } if (k === 'push' || k === 'pull') { t = setTimeout(() => { t = setInterval(run, 45); }, 240); } }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop); b.addEventListener('click', run); b.addEventListener('contextmenu', e => e.preventDefault());
});
function padShow() { if (!S.man) return; const w = W0(), pr = (k, v) => { const e = $(`#pad [data-c=${k}]`); if (e) e.setAttribute('aria-pressed', !!v); }; pr('pedL', w.ru < 0); pr('ped0', !w.ru); pr('pedR', w.ru > 0); pr('ailL', holdAi < 0); pr('ailR', holdAi > 0); pr('idle', w.th < 0.05); pr('full', w.th > 0.95); setOut('#pStick', Math.abs(w.el) < 0.05 ? 'neutral' : Math.round(Math.abs(w.el) * 100) + ' % ' + (w.el > 0 ? 'back' : 'forward')); }

/* ---------- Beschriftungen im Bild ---------- */
const FAR = () => V(0, -99, 0), tip = k => () => TIPP[k] || FAR(), has = (k, w) => () => near(S.view) && !!TIPP[k] && (!w || w());
const LF = {
  dn: label('Down-going wing', '', '#e0364b', () => TIPP[F[0].l.om < 0 ? 'fl' : 'fr'] || FAR(), () => near(S.view) && S.wing === 'force' && Math.abs(F[0].l.om) > 20, 2), up: label('Up-going wing', '', '#2478c8', () => TIPP[F[0].l.om < 0 ? 'fr' : 'fl'] || FAR(), () => near(S.view) && S.wing === 'force' && Math.abs(F[0].l.om) > 20, 2),
  al: label('Left wing', '', '#0284c7', tip('wl'), has('wl', () => S.wing === 'flow'), 2), ar: label('Right wing', '', '#0284c7', tip('wr'), has('wr', () => S.wing === 'flow'), 2),
  nose: label('Nose', '', '#a38600', tip('nose'), has('nose'), 2), path: label('Flight path', '', '#64748b', tip('path'), has('path'), 2), alpha: label('Angle of attack', '', '#e0364b', tip('alpha'), has('alpha'), 1),
  axis: label('Axis of rotation', '', '#a38600', tip('axis'), has('axis'), 3), eng: label('Engine', 'pulled outwards', '#7c3aed', tip('m0'), has('m0'), 2), tail: label('Tail', 'pulled outwards', '#7c3aed', tip('m1'), has('m1'), 2),
};
const lbP = [0, 1, 2, 3].map(i => label('', '', '#888', () => { const s = F[i]; return s ? s.g.position.clone().add(V(0, 0.0045 * s.k, 0)) : FAR(); }, () => !!F[i] && S.view === 'side', 1));
const lbT = [...Array(9)].map((_, i) => label('', '', '#64748b', () => LADT[i] ? LADT[i].p : FAR(), () => S.view === 'side' && !!LADT[i], 4));
const floorFt = () => FL.length ? FL[FL.length - 1].top - 500 : 0; label('Ground', '500 ft below the turn', '#e0364b', () => V(FLOOR.position.x - 0.42, FLOOR.position.y, FLOOR.position.z + 0.3), () => FLOOR.visible, 2);
const lostOf = s => S.man ? MAN.J.on ? MAN.J.ft0 - s.ft : 0 : s.fl.top - s.ft;
function names() {
  F.forEach((s, i) => { if (S.man || i > 3) return; lbP[i].d.style.setProperty('--c', s.col); setLabel(lbP[i], s.name, f10(Math.max(0, lostOf(s))) + ' ft lost'); });
  LADT.forEach((q, i) => { if (lbT[i]) setLabel(lbT[i], fmt(q.f) + ' ft'); }); if (S.wing === 'flow' && AW.l) { setLabel(LF.al, 'Left wing ' + degT(AW.l.a)); setLabel(LF.ar, 'Right wing ' + degT(AW.r.a)); } if (S.wing === 'force' && AW.l) { const L = F[0].l.om < 0; setLabel(LF.dn, 'Down-going wing ' + degT((L ? AW.l : AW.r).a)); setLabel(LF.up, 'Up-going wing ' + degT((L ? AW.r : AW.l).a)); } if (S.vec) setLabel(LF.alpha, 'Angle of attack ' + degT(F[0].l.a));
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Path', 'Path'], ['follow', 'Follow', 'Follow'], ['ride', 'Ride', 'Ride'], ['front', 'Front', 'Front'], ['beam', 'Side', 'Side'], ['above', 'Above', 'Above'], ['pilot', 'Pilot', 'Pilot']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const turnsWith = v => v === 'ride' || v === 'front' || v === 'beam', azOf = s => S.man ? MAN.az : azAt(s.fl, S.t);
// Mitdrehende Kamera: Kurs der Nase, geglättet (bei fast senkrechter Nase springt der Kurs) und fortlaufend gezählt
function azStep(a, l, dt) { const c = Math.cos(l.pitch * DEG); return a + l.om * dt + w180(l.hdg - a) * Math.min(1, 3 * c * c * dt); }
const AZ = new WeakMap(); function azAt(f, t) { let A = AZ.get(f); if (!A) { let a = look(f.L[0]).hdg; A = f.L.map((x, i) => i ? (a = azStep(a, look(x), OUT)) : a); AZ.set(f, A); } const x = clamp(t / OUT, 0, A.length - 1.001), i = Math.floor(x); return lerp(A[i], A[Math.min(i + 1, A.length - 1)], x - i); }
function frame(c, k) {                                 // Bildmitte neben die Werte rücken
  const hud = $('#hud'), hw = hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize(); const sh = rt.multiplyScalar(hw / 2 * D * PX.k * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const anchor = () => F[0].g.position.clone();
function camPose(id) {
  const asp = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.3 / asp), s = F[0], t = anchor(), L = 0.0088, u = V(0, 1, 0), a = azOf(s) * DEG, d = V(Math.sin(a), 0, -Math.cos(a)), n = V(Math.cos(a), 0, Math.sin(a)), g = S.man ? 1 : S.dir, m = t.clone().addScaledVector(u, -0.22 * L), P = (x, y, z) => ({ t: m.clone(), p: m.clone().addScaledVector(d, x * L * f).addScaledVector(u, y * L * f).addScaledVector(n, z * L * f) });
  if (id === 'ride') return frame(P(1.5, 1.2, 2.5 * g), 0.45); if (id === 'front') return frame(P(2.2, 0.7, 0.9 * g), 0.45); if (id === 'beam') return frame(P(0.4, 0.5, -4.2 * g), 0.45);
  if (id === 'follow') return frame({ t: t.clone(), p: t.clone().add(V(0.62, 0.42, 0.85).normalize().multiplyScalar(4 * L * f)) }, 0.45); if (id === 'above') return frame({ t: t.clone(), p: t.clone().add(V(0, 4 * L * f, 0.35 * L)) }, 0.45);
  if (inCab(id)) return { p: t.clone(), t: t.clone().addScaledVector(d, 0.02) };
  // Ganzer Weg von Süden, leicht von oben; Höhenleiter links mit im Bild
  const b = boxAll(), v = Math.tan(20 * DEG), hudf = $('#hud').offsetParent ? 1 - ($('#hud').offsetWidth + 16) / stage.clientWidth * (phone() ? 0.6 : 0.95) : 1, y1 = Math.max(b.y1, S.low ? 0 : 0), y0 = S.low ? Math.min(b.y0, Y(floorFt())) : b.y0, h = (y1 - y0) / 2 + 0.025, w = (b.x1 - b.x0) / 2 + 0.15, D = Math.max(h * 1.17 / v, w / (v * asp * hudf)) + 0.05, c = V((b.x0 + b.x1) / 2 - 0.05, (y0 + y1) / 2 - h * 0.1, HOME.z - 0.1);
  KFAR = clamp((phone() ? 62 : 88) * PX40() * D / 0.011, 1.6, 9); return frame({ t: c, p: c.clone().add(V(-D * 0.1, D * 0.1, D)) }, 0.95);
}
const PX40 = () => 2 * Math.tan(20 * DEG) / (stage.clientHeight || 1);
let tw = null, lastAnchor = null, lastAz = 0, ladK = '';
function setFov() { const f = inCab(S.view) ? (camera.aspect < 1.3 ? 66 : 58) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function go(id, instant) {
  if (S.man && id === 'side') id = 'follow'; const v0 = S.view; S.view = id; setFov(); controls.enabled = !inCab(id); const nah = near(id) || inCab(id); for (const e of [stage, document.body]) { e.classList.toggle('nah', nah); e.classList.toggle('fern', !nah); e.classList.toggle('cab', inCab(id)); }
  const c = camPose(id); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); if (b.dataset.v === 'side') b.hidden = S.man; }); { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  FLOOR.visible = S.low && id === 'side'; if (S.low) FLOOR.position.set(HOME.x, Y(floorFt()), HOME.z - 0.2); if (id === 'side') { buildBands(); ladder(); } const old = lastAnchor || anchor(); lastAnchor = anchor(); lastAz = azOf(F[0]); camera.up.set(0, 1, 0);
  const far = near(id) !== near(v0) || inCab(v0) || inCab(id);   // zwischen nah und fern ohne Fahrt, sonst fliegt die Kamera durch das vergrösserte Flugzeug
  if (instant || far || id === 'side' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(old), t0: controls.target.clone().sub(old), s: performance.now(), d: 900 };
}
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion();
function followCam(now) {
  const v = S.view, s = F[0]; if (v === 'side') return; const an = anchor();
  if (inCab(v)) { s.g.scale.setScalar(1); s.g.updateMatrixWorld(true); camera.position.copy(EYE).applyMatrix4(s.g.matrixWorld); camera.quaternion.copy(s.g.quaternion).multiply(FX).multiply(_q.setFromAxisAngle(V(1, 0, 0), -(phone() ? 25 : camera.aspect < 1.3 ? 19 : 16) * DEG)); camera.updateMatrixWorld(); return; }
  if (tw) { const c = camPose(v), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, a = tw.p0.clone(), b = c.p.clone().sub(an), r = lerp(a.length(), b.length(), e); camera.position.copy(a.lerp(b, e).setLength(r)).add(an); controls.target.copy(tw.t0.clone().lerp(c.t.clone().sub(an), e)).add(an); camera.lookAt(controls.target); lastAnchor = an; lastAz = azOf(s); if (u >= 1) tw = null; return; }
  const d = an.clone().sub(lastAnchor); lastAnchor = an; camera.position.add(d); controls.target.add(d);
  if (turnsWith(v)) { const dh = (azOf(s) - lastAz) * DEG; for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); } lastAz = azOf(s); controls.update();
}

/* ---------- Werte oben rechts ---------- */
const gT = n => (Math.abs(n) < 0.05 ? 0 : n).toFixed(1).replace('-', '−') + ' g', hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, neg = v => Math.max(0, v);
function hudHtml() {
  const s = F[0], l = s.l; if (F.length > 1) return `<tr><th></th><th>Rotation</th><th>Speed</th><th>Lost</th></tr>` + F.map(q => `<tr><td><i class="c" style="--c:${q.col}"></i></td><td>${Math.round(Math.abs(S.cmp === 'auto' ? q.l.p : q.l.om))}°/s</td><td>${kt(q.l.ias)}</td><td>${f10(neg(lostOf(q)))} ft</td></tr>`).join('');
  if (!AW.l || inCab(S.view) || S.view === 'side') wings(s); if (S.man) return row('Altitude', f10(s.ft) + ' ft', s.ft < 3500 ? 'bad' : 'ok') + row('Speed', kt(l.ias), l.ias > 150 ? 'bad' : 'ok') + row('Angle of attack', degT(l.a), l.a > 16 ? 'bad' : 'ok') + row('Load factor', gT(l.nz), l.nz > 3.8 ? 'bad' : 'ok') + row('Height lost', f10(neg(lostOf(s))) + ' ft', 0, 1);
  return row('Rotation', Math.round(Math.abs(l.om)) + '°/s') + row('Turns', Math.abs(s.x.turns).toFixed(1)) + row('Angle, left wing', degT(AW.l.a), AW.l.a > 15.5 ? 'bad' : 'ok') + row('Angle, right wing', degT(AW.r.a), AW.r.a > 15.5 ? 'bad' : 'ok') + row('Speed', kt(l.ias)) + row('Sink rate', fmt(Math.round(neg(-l.vs) / 100) * 100) + ' ft/min', 0, 1) + row('Load factor', gT(l.nz), 0, 1) + row('Height lost', f10(neg(lostOf(s))) + ' ft');
}
const HT = { yaw: 'Stall and yaw', auto: 'Rate of roll', turns: 'Turns before recovery', early: 'When you react', one: 'Rudder and stick', ail: 'Ailerons', power: 'Power', after: 'After the rotation', dive: 'Pull-out', cg: 'Centre of gravity', mass: 'Where the weight is', low: 'Turn onto final' };

/* ---------- Zeitregler mit den Phasen des eigenen Flugzeugs ---------- */
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.t = S.t0 + tSl.value / 1000 * (endT() - S.t0); S.play = false; hold = 0; placeAll(); const pb = $('#playBtn'); pb.innerHTML = PLAY_I; pb.setAttribute('aria-label', 'Play'); if (LES && LES.current >= 0) lesAfter(); });
let phK = ''; function phases() {
  const k = [fleetId, S.t0, S.stop, S.view === 'side'].join(); if (k === phK) return; phK = k; const lg = $('#legend'); if (S.man || !FL[0]) { lg.hidden = true; return; } const f = FL[FL.length > 1 ? FL.length - 1 : 0], n = 80, G = []; let p0 = ''; for (let i = 0; i <= n; i++) { const p = phaseOf(f, S.t0 + i / n * (endT() - S.t0)); if (p !== p0) { if (p0) G.push(`${PHN[p0][1]} ${i / n * 100}%`); G.push(`${PHN[p][1]} ${i / n * 100}%`); p0 = p; } } G.push(`${PHN[p0][1]} 100%`); tSl.style.setProperty('--ph', `linear-gradient(90deg,${G.join(',')})`);
  const all = new Set(); for (const q of FL) for (let i = 0; i < q.L.length; i += 5) all.add(phaseOf(q, q.L[i].t)); lg.hidden = S.view !== 'side'; lg.innerHTML = Object.keys(PHN).filter(p => all.has(p) && !(p === 'level')).map(p => `<span><i style="--c:${PHN[p][1]}"></i>${PHN[p][0]}</span>`).join('');
}
/* ---------- Menüs «Lab» und «Fly» ---------- */
const SEG = { dir: [['-1', 'Left'], ['1', 'Right']], th: [['0', 'Idle'], ['1', 'Full power']], ail: [['-1', 'Against'], ['0', 'Neutral'], ['1', 'With the spin']], B: [['-1.3', 'In the wings'], ['0', 'Normal'], ['1.3', 'In the fuselage']], flaps: [['0', 'Up'], ['1', 'Down']] };
for (const k in SEG) { const e = $(`[data-seg=${k}]`); e.innerHTML = SEG[k].map(([v, n]) => `<button type="button" data-k="${v}">${n}</button>`).join(''); e.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) lab({ [k]: +b.dataset.k }); }); }
const LTECH = [['pare', 'Standard', 'idle, rudder, stick'], ['rudder', 'Rudder only', 'stick stays back'], ['elev', 'Stick only', 'rudder stays in'], ['with', 'Ailerons with', 'plus rudder, stick'], ['power', 'Full power', 'plus rudder, stick'], ['hold', 'Rudder held', 'after the stop']];
$('#techPick').innerHTML = LTECH.map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s}</small></button>`).join(''); $$('#techPick button').forEach(b => b.addEventListener('click', () => lab({ tech: b.dataset.k })));
const LABK = ['dir', 'turns', 'tech', 'cg', 'B', 'th', 'ail', 'flaps'];
function lab(o) { const v = S.view, k = {}; for (const q of LABK) k[q] = S[q]; Object.assign(k, o); if (S.cmp || S.t0 || S.stop) { for (const q of LABK) k[q] = o[q] === undefined ? DEF[q] : o[q]; } setup({ ...k, view: v }); }
let slT = 0; for (const [id, k] of [['#turnSl', 'turns'], ['#cgSl', 'cg']]) $(id).addEventListener('input', e => { const v = +e.target.value; uiOut(k, v); clearTimeout(slT); slT = setTimeout(() => lab({ [k]: v }), 140); });
const kind = a => a < 20 ? 'not a full spin' : a < 30 ? 'steep' : a < 45 ? 'moderately steep' : a < 65 ? 'moderately flat' : 'flat';
function labTable() {
  const f = FL[0]; if (!f || S.cmp) return ''; const q = st_(f), r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`, no = f.recTurns === null;
  return r('Angle of attack', `${degT(q.a)}, ${kind(q.a)}`) + r('Rotation', omT(q.om)) + r('Sink rate', sinkT(q.vs)) + r('Rotation stopped', no ? 'never' : `after ${f.recTurns.toFixed(1)} turns, ${f.recTime.toFixed(1)} s`, no) + r('Height lost', f.loss ? f10(f.loss) + ' ft' : 'no recovery', !f.loss) + (no ? '' : r('Highest speed', kt(f.vmax) + (f.vmax > 163 ? ', above VNE' : ''), f.vmax > 163) + r('Highest load factor', f.nmax.toFixed(1) + ' g', f.nmax > 4.4)) + (f.ev.again ? r('Second spin', 'yes', true) : '') + r('Loading', S.cg <= CGU ? 'spins allowed (utility)' : S.cg <= CGN ? 'spins prohibited' : 'behind the aft limit', S.cg > CGU);
}
$('#taskPick').innerHTML = Object.keys(TASKS).map(k => `<button type="button" data-k="${k}">${TASKS[k].n}<small>${TASKS[k].s}</small></button>`).join('');
$$('#taskPick button').forEach(b => b.addEventListener('click', () => { S.task = b.dataset.k; if (S.man) manStart(); else syncUi(); }));
$('#manBtn').addEventListener('click', () => { if (S.man) setup({ view: 'side' }); else manStart(); }); $('#helpBtn').addEventListener('change', e => { S.help = e.target.checked; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; if (S.play && !S.man && S.t >= endT()) S.t = S.t0; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const R = S.man ? [0.5, 1] : [0.25, 0.5, 1, 2]; S.rate = R.find(r => r > S.rate) || R[0]; syncUi(); });
const KEYC = { ArrowUp: 'push', ArrowDown: 'pull', Enter: 'stick0', a: 'pedL', s: 'ped0', d: 'pedR', w: 'full', x: 'idle' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox' || e.ctrlKey || e.metaKey) return;
  if (S.man && (KEYC[e.key] || e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.key === 'Enter' && e.target.tagName === 'BUTTON')) { if (KEYC[e.key]) CTRL[KEYC[e.key]](); else holdAi = e.key === 'ArrowLeft' ? -1 : 1; padShow(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
}, true);
document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { holdAi = 0; padShow(); } });
function uiOut(k, v) { const q = { turns: S.turns > 50 ? 6 : S.turns, cg: S.cg }; if (k) q[k] = v; else { $('#turnSl').value = q.turns; $('#cgSl').value = q.cg; } setOut('#turnOut', q.turns < 1 ? q.turns + ' turn' : q.turns + (q.turns === 1 ? ' turn' : ' turns')); setOut('#cgOut', q.cg + ' %' + (q.cg <= CGU ? ', utility' : q.cg <= CGN ? ', normal' : ', behind the limit')); }
function syncUi() {
  for (const k in SEG) $$(`[data-seg=${k}] button`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === S[k])); $$('#techPick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.tech)); $$('#taskPick button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.task)); uiOut(); $('#helpBtn').checked = S.help;
  const mb = $('#manBtn'); mb.textContent = S.man ? 'Stop flying' : 'Take control'; mb.classList.toggle('prim', !S.man); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + ({ 0.25: '¼', 0.5: '½' }[S.rate] || S.rate)); setOut('#hudT', S.man ? TASKS[S.task].n : HT[S.cmp] || 'Cessna 172'); setOut('#labTbl', labTable());
  document.body.classList.toggle('quiz-on', !!S.quiz); padShow(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } charts(); dirty = true;
}
function buildInfo() { $('#specs').innerHTML = [['Spin needs', 'Stall + yaw'], ['Recovery', 'Power, ailerons, rudder, elevator'], ['Incipient spin, light aircraft', 'about 2 turns'], ['One turn and recovery, Cessna 172', 'about 1,000 ft'], ['Entry height for six turns, Cessna 172N', '6,000 ft above ground'], ['Flat spin', 'angle of attack 65 to 90°']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setFov(); if (F.length && lastAnchor && (S.view === 'side' || Math.abs(a - w / h) > 0.08)) go(S.view, true); charts(); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
renderer.autoClear = false;
function cabin() {                                     // Kabine und Licht liegen auf Ebene 1
  if (DIALS || !C2) return; DIALS = makeDials(); const g = POOL[0]; g.traverse(o => o.layers.enable(1)); const l = new T.PointLight(0xffffff, 0.75, 0.004, 1); l.position.copy(EYE).add(V(-0.0002, 0.0002, 0.0003)); l.layers.set(1); g.add(l); scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); });
}
let hudW = -1;
function render(now) {
  if (S.view === 'side') { const w = $('#hud').offsetWidth; if (w !== hudW && lastAnchor) go('side', true); hudW = w; }   // Werte ein- oder ausgeblendet: neu einpassen
  const cab = inCab(S.view), H = F[0].g, side = S.view === 'side'; if (cab) cabin(); followCam(now); if (side) controls.update();
  const low = hAt(camera.position.x, camera.position.z); if (!cab && camera.position.y < low + 0.01) { camera.position.y = low + 0.01; camera.lookAt(controls.target); }
  terrU.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1); terrU.uFogD.value = 0.0125;
  scaleAll(); drawNear(); bandMat.uniforms.uT.value = S.t; BANDS.visible = LAD.visible = side; FLOOR.visible = S.low && side; F.forEach((s, i) => { s.g.visible = !(cab || near(S.view)) || i === 0; }); names(); const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : camera.position.distanceTo(side ? controls.target : H.position)) * 0.06, 0.0008, 1.2);
  terrLod(); CU.step(); TREES.step(camera.position); if (cab && DIALS) DIALS.draw(); GAUGE.draw();
  if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 260; camera.updateProjectionMatrix(); }
  renderer.clear(); H.visible = !cab; renderer.render(scene, camera); H.visible = true;
  if (cab) { const n0 = camera.near; camera.layers.set(1); camera.near = 0.00012; camera.far = 0.05; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.render(scene, camera); camera.layers.set(0); camera.near = n0; camera.far = 260; camera.updateProjectionMatrix(); }
  updLabels(); updCall(); phases(); if (!S.man) { const v = String(Math.round((S.t - S.t0) / Math.max(0.1, endT() - S.t0) * 1000)); if (tSl.value !== v && document.activeElement !== tSl || S.play) tSl.value = v; setOut('#tOut', S.t.toFixed(1) + ' s'); }
}
function tick(now) {
  if (!window.SPIN_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) { advance(dt); moveParts(dt * S.rate); } else moveParts(0); render(now);
  if (now - lastUi > 120) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.012; controls.maxPolarAngle = Math.PI * 0.8; camera.far = 260; camera.updateProjectionMatrix();
rebuild(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) quizOff();
  if (n !== 'fly' && S.man) { manOff(); if (n === 'lessons' && LES.current >= 0) setupLesson(LES.current); else setup({ view: 'side' }); }
  if (n === 'lab' && (S.cmp || S.t0 || S.stop || S.turns > 50)) setup({ view: 'side' }); if (n === 'lessons' && LES.current >= 0) { const o = lessonItems[LES.current].set; if (Object.keys(DEF).some(k => !['rate', 'play', 'wing'].includes(k) && (o[k] === undefined ? DEF[k] : o[k]) !== S[k])) setupLesson(LES.current); } syncUi();
}, onLayout: resize });
if (LES.current < 0) setup({ view: 'side' });
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
