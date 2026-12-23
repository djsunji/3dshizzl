// Start: Flug abspielen, Wechsel zwischen Karte und Flugplatz, Beschriftungen, Kameras, Menüs, Bildschleife.

/* ---------- Flugplatz: erst bauen, wenn er gebraucht wird ---------- */
let ADR = null, adrBad = false;
function adr() {
  if (ADR || adrBad) return ADR; rstate('field');
  try { ADR = makeADR(); ADR.px(PX.k); } catch (e) { console.error('Aerodrome', e); adrBad = true; rstate('map'); }
  return ADR;
}
function rstate(w) {
  const f = w === 'field'; renderer.outputEncoding = f ? T.sRGBEncoding : T.LinearEncoding; renderer.toneMapping = f ? T.ACESFilmicToneMapping : T.NoToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = f; renderer.shadowMap.type = T.PCFSoftShadowMap;
}
const inField = () => S.w === 'field' && ADR;

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); if (!S.scn) Object.assign(S.ac, acAt(S.t)); }
function advance(dt) {
  S.tt += dt; const end = S.to || flEnd();
  if (S.t >= end - 0.01) { S.wait = (S.wait || 0) + dt; if (S.wait > 2) { const tt = S.tt; startAt(S.from); S.tt = tt; if (S.view === 'chase' || S.view === 'near') lastAnchor = null; } acUpdate(); return; }
  S.wait = 0; S.t = Math.min(end, S.t + dt * S.rate); acUpdate(); events();
}
const SIGK = { gs: 'green', gf: 'green', rs: 'red', rf: 'red', py: 'red', wf: 'grey' };
function events() {
  if (S.quiz) { S.lastT = S.t; return; }
  if (S.scn) { const s = sigOn(S.scn, S.t), c = SCN[S.scn]; if (s !== S.lastSig) { S.lastSig = s; if (s) say(SIGK[s], SIG[s].n, SIG[s][c.air ? 'air' : 'gnd'], 9000); } const u = c.ack === null ? -1 : S.t - c.ack; if (u >= 0 && u < 0.3 && S.ackv) say('blue', 'Acknowledge', S.night ? 'Landing lights twice' : c.air ? 'Rock the wings' : 'Move the ailerons', 6000); return; }
  for (const e of FL.ev) if (e.t > S.lastT && e.t <= S.t && !(S.sil && e.t >= FL.tS)) say(e.k, e.s, e.b, 4600); S.lastT = S.t;
}

/* ---------- Beschriftungen ---------- */
const mapOn = f => () => S.w === 'map' && f(), fldOn = f => () => !!inField() && f(), onG = (p, h) => () => V(p.x, hY(p.x, p.z) + (h || 0.6), p.z);
const farV = () => S.view === 'over' || S.view === 'top' || S.view === 'side';
label('Zurich', '', '#64748b', onG(ZRH, 0.5), mapOn(() => S.sc === 'arr' && (farV() || S.foc === 'arr' || S.foc === 'atc') || S.sc === 'dep'), 5); label('Milan Malpensa', '', '#64748b', onG(MXP, 0.5), mapOn(() => S.sc === 'vmc' || S.sc === 'arr' && farV()), 6);
label('Luzern-Beromünster', '', '#2fa85f', onG(LUZ, 0.3), mapOn(() => S.sc === 'vfr'), 2); label('Birrfeld', 'departure', '#64748b', onG(BIR, 0.3), mapOn(() => S.sc === 'vfr'), 4);
for (const k in wpM) label(k, k === 'NUDOR' ? 'holding fix' : '', k === 'NUDOR' ? '#8b5cf0' : '#64748b', () => wpM[k].position.clone().add(V(0, 0.8, 0)), mapOn(() => wpM[k].visible && S.sc !== 'vmc' && S.view !== 'chase'), k === 'NUDOR' ? 2 : 4).d.classList.toggle('dn', k === 'NUDOR');
label('Area control', '', COL.acc, () => houseTop(acc()).add(V(0, 0.3, 0)), mapOn(() => S.link !== '' && !S.quiz), 2);
const lbCh = label('Other channel', '', '#2fa85f', () => houseTop('mxp').add(V(0, 0.4, 0)), mapOn(() => S.tr === 'ch' && lost()), 1);
label('Satellite', '', '#64748b', () => HOUSE.sat.position.clone().add(V(0, 0.5 * HOUSE.sat.scale.x, 0)), mapOn(() => S.tr === 'dl'), 2);
label('Relay aircraft', '', '#64748b', () => REL.position.clone().add(V(0, 0.006 * REL.scale.x, 0)), mapOn(() => REL.visible), 2);
label('Protected airspace', '', '#4f8dff', () => V(FIX.BREMI.x + 9, Y(FILED + 1000), FIX.BREMI.z - 12), mapOn(() => S.prot), 2); label('Traffic', 'kept clear', '#64748b', () => TRJ[0].position.clone().add(V(0, 0.006 * TRJ[0].scale.x, 0)), mapOn(() => S.prot && TRJ[0].visible), 3);
label('Minimum FL140', 'Bernina', COL.mfa, () => V(99, Y(14000) + 0.2, 18), mapOn(() => S.mfa && S.sc === 'arr' && S.view !== 'chase'), 2);
label('A321neo', '', '#d6246e', () => V(OWN.position.x, OWN.position.y + 0.007 * OWN.scale.x, OWN.position.z), mapOn(() => OWN.visible && S.view !== 'chase'), 1); label('Cessna 172', '', '#d6246e', () => V(CES.position.x, CES.position.y + 0.002 * CES.scale.x, CES.position.z), mapOn(() => CES.visible && S.view !== 'chase'), 1);
label('Tower', '', '#64748b', () => V(ADR.TOWER.x, 56, ADR.TOWER.z), fldOn(() => S.view === 'field' || S.view === 'behind'), 3); label('Landing A321neo', '', '#7c3aed', () => { const p = ADR.st.tr; return p ? V(p.x, (p.y || 0) + 12, p.z) : V(0, 0, 0); }, fldOn(() => !!ADR.st.tr), 2);
label('Vehicle', 'on the runway', '#e8a10c', () => ADR.TRF.car.position.clone().add(V(0, 5, 0)), fldOn(() => ADR.TRF.car.visible && S.view !== 'pilot' && !S.quiz), 2); label('Cessna 172', '', '#d6246e', () => ADR.local(0, 5, 0), fldOn(() => S.view === 'field' || S.view === 'tower'), 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['near', 'Close-up', 'Close'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top'], ['field', 'Aerodrome', 'Field'], ['pilot', 'Pilot', 'Pilot'], ['behind', 'Behind', 'Behind'], ['tower', 'Tower', 'Tower']], FV = ['field', 'pilot', 'behind', 'tower'];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const subP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
function camPose(id) {
  const ph = phone(), f = Math.max(ph ? 1.12 : 1, 1.35 / Math.max(0.55, camera.aspect)), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r)) }), sc = S.sc;
  if (S.w === 'field') return fieldPose(id, f);
  if (id === 'chase') { const a = S.ac, d = dirT(a.hdg), r = dirT(a.hdg + 90), t = subP(), b = sc === 'vfr' ? 4 : 8.5; return { t: t.clone().addScaledVector(d, b * 0.9).add(V(0, -b * 0.28, 0)), p: t.clone().addScaledVector(d, -b).addScaledVector(r, -b * 0.22).add(V(0, b * 0.4, 0)) }; }
  if (sc === 'vfr') { const t = V(-15, 1.2, -83); if (id === 'near') return at(V(-14, 1.8, -74), [-0.75, 0.62, 0.7], 46 * f); return id === 'top' ? at(t, [0, 1, 0.001], 74 * f) : id === 'side' ? at(t, [-0.98, 0.26, 0.1], 62 * f) : at(t, [-0.75, 0.75, 0.6], 68 * f); }
  if (sc === 'vmc') { const t = V(-8, 2, 138); return id === 'top' ? at(t, [0, 1, 0.001], 150 * f) : id === 'side' ? at(t, [0.15, 0.3, 1], 140 * f) : id === 'near' ? at(V(-6, 2, 132), [-0.35, 0.55, 0.85], 122 * f) : at(t, [-0.6, 0.7, 0.7], 160 * f); }
  if (sc === 'dep') { const t = V(8, 3, -30); return id === 'top' ? at(V(6, 0, 0), [0, 1, 0.001], 268 * f) : id === 'near' ? at(V(2, 3, -70), [-0.8, 0.5, 0.6], 110 * f) : id === 'side' ? at(t, [-0.97, 0.3, 0.12], 190 * f) : at(V(8, 2, -2), [-0.78, 0.6, 0.6], 260 * f); }
  if (id === 'top') return S.foc === 'arr' ? at(V(44, 0, -110), [0, 1, 0.001], 100 * f) : at(V(34, 0, 44), [0, 1, 0.001], 410 * f);
  if (id === 'side') {   // das gezeigte Stück des Fluges von Osten her, Flugrichtung im Bild nach rechts
    const t0 = S.from, t1 = Math.max(t0 + 400, S.to || (t0 < FL.tFix ? FL.tFix : FL.tL)), a = pP(Math.floor(clamp(t0, 0, FL.end))), b = pP(Math.floor(clamp(t1, 0, FL.end))), m = a.clone().lerp(b, 0.5), L = Math.hypot(a.x - b.x, a.z - b.z); m.y = 4.5;
    return at(m, S.mfa ? [0.94, 0.34, 0.32] : [0.97, 0.3, 0.3], clamp(L * 1.32, 125, 330) * f);
  }
  if (id === 'near') {
    if (S.foc === 'arr') return at(V(48, 7, -116), [0.2, 0.5, 0.95], 118 * f); if (S.foc === 'atc') return at(V(58, 5, 16), [0.75, 0.62, 0.7], 285 * f); if (S.foc === 'vec') return at(V(26, 2, 132), [0.1, 0.85, 0.75], 178 * f);
    if (S.link !== '') { const h = houseTop(S.tr === 'ch' ? 'mxp' : acc()), t = subP().lerp(V(h.x, 1.5, h.z), 0.5), d = subP().distanceTo(h); if (S.tr === 'dl') t.y += 20; return at(t, [-0.55, 0.5, 0.85], (Math.max(90, d * (S.rad ? (ph ? 1.8 : 1.6) : 1.25)) + (S.tr === 'dl' ? 60 : 0)) * f); }
    const t = subP(); return at(t.setY(t.y * 0.8).addScaledVector(dirT(S.ac.hdg), 7), [-0.8, 0.75, 0.42], 104 * f);
  }
  return at(V(30, 1.8, ph ? 68 : 46), [-0.72, 0.68, 0.62], 325 * f);
}
function fieldPose(id, f) {
  const L = ADR.local, air = SCN[S.scn].air;
  if (id === 'tower' || id === 'pilot') { const e = eye(id), l = eyeLook(id); return { t: e.clone().addScaledVector(l, 1), p: e }; }
  if (id === 'behind') { const c = L(0, 2, 0), g = V(ADR.TOWER.x, 0, ADR.TOWER.z).sub(c).setY(0), k = air ? 1 : 0.85, d = g.lengthSq() > 1 ? g.normalize() : V(0, 0, 1); return { t: c.clone().addScaledVector(d, 7).add(V(0, 0.6, 0)), p: c.clone().addScaledVector(d, -21 * k * f).add(V(0, 6.5 * k, 0)).add(V(d.z, 0, -d.x).multiplyScalar(5)) }; }
  const c = L(0, 0, 0), t = c.clone().lerp(V(ADR.TOWER.x, 20, ADR.TOWER.z), 0.42), r = clamp(c.distanceTo(V(ADR.TOWER.x, 0, ADR.TOWER.z)) * 1.25 + 90, 230, 2900) * f; return { t, p: t.clone().add(V(-0.45, 0.42, 0.8).normalize().multiplyScalar(r)) };
}
const eye = id => id === 'tower' ? ADR.EYET.clone() : ADR.local(0.4, 2.0, 0), lookV = V(0, 0, 0);
// Blick aus dem Turm zum Flugzeug, aus dem Flugzeug zum Turm (solange kein Signal kommt, halb nach vorn); dreht weich nach
function eyeAim(id) {
  const e = eye(id); if (id === 'tower') { const c = ADR.local(0, 1.2, 0), tr = ADR.st.tr; const d = c.sub(e); return d.normalize(); }
  return V(ADR.TOWER.x, ADR.TOWER.y, ADR.TOWER.z).sub(e).normalize();
}
function eyeLook(id, soft) { const w = eyeAim(id); if (soft && lookV.lengthSq() > 0) lookV.lerp(w, 1 - Math.exp(-soft * 5)).normalize(); else lookV.copy(w); return lookV.clone(); }
let tw = null, lastAnchor = null, lastH = 0, free = false;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const isEye = () => S.view === 'tower' || S.view === 'pilot';
function limits() { const F = S.w === 'field', e = isEye(); controls.enableZoom = !e; controls.enablePan = !e; controls.minDistance = e ? 0.5 : F ? 9 : 2.5; controls.maxDistance = e ? 1.5 : F ? 5000 : 680; controls.maxPolarAngle = e ? Math.PI * 0.8 : Math.PI * 0.495; controls.rotateSpeed = e ? -0.35 : 1; }
function fovOf() { if (S.view === 'pilot') { const d = eye('pilot').distanceTo(V(ADR.TOWER.x, ADR.TOWER.y, ADR.TOWER.z)); return clamp(2 * Math.atan(75 / d) / DEG, 12, 45); } if (S.view === 'tower') { const d = eye('tower').distanceTo(ADR.local(0, 1, 0)); return clamp(2 * Math.atan(26 / d) / DEG, 1.6, 42); } return S.w === 'field' ? 38 : 40; }
function go(id, instant) {
  const w0 = S.w, v0 = S.view; if (S.scn && !adr()) S.scn = ''; S.w = S.scn ? 'field' : 'map'; if (S.scn && !FV.includes(id)) id = 'behind'; if (!S.scn && FV.includes(id)) id = 'over';
  S.view = id; rstate(S.w); $$('#camSeg [data-v]').forEach(b => { b.hidden = FV.includes(b.dataset.v) !== !!S.scn; b.setAttribute('aria-pressed', String(b.dataset.v === id)); }); showBtn(id); stage.dataset.w = S.w;
  if (S.w === 'field') stepField(0, performance.now()); limits(); free = false; lookV.set(0, 0, 0);
  const fov = fovOf(); if (camera.fov !== fov || w0 !== S.w) { camera.fov = fov; resize(); } const c = camPose(id); lastAnchor = anchor(); lastH = S.ac.hdg; camera.up.set(0, 1, 0);
  if (instant || S.w === 'field' || w0 !== S.w || v0 === 'tower' || v0 === 'pilot' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t };
  dirty = true; if (LES) LES.refresh();
}
const anchor = () => inField() ? ADR.local(0, 0, 0) : subP(), follows = () => S.view === 'chase' || S.view === 'near' && S.foc === 'own' && S.sc !== 'vfr' && S.sc !== 'vmc' && S.sc !== 'dep' && S.link === '';
function followCam() {
  if (S.w === 'field') {
    if (isEye()) { if (!free) { const e = eye(S.view); camera.position.copy(e); controls.target.copy(e).add(eyeLook(S.view, Math.max(0.001, frameDt))); camera.lookAt(controls.target); } const v = fovOf(); if (Math.abs(v - camera.fov) > camera.fov * 0.01) { camera.fov = v; resize(); } return; }
    if (!free) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); } else { const an = anchor(); if (lastAnchor && S.view === 'behind') { const d = an.clone().sub(lastAnchor); camera.position.add(d); controls.target.add(d); } } lastAnchor = anchor(); return;
  }
  if (!follows()) return; const an = anchor(), h = S.ac.hdg;
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = h; return; }
  if (!lastAnchor) { go(S.view, true); return; } const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 14) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(h - lastH); lastH = h; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh * DEG).add(an); }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td>${a}</td></tr>`;
function hud() {
  const no = !S.hud || !!S.scn || !!S.quiz; $('#hud').classList.toggle('empty', no); if (no) return; const a = S.ac, F = FL, t = S.t, e = Math.floor((t - F.t0) / 60), r = S.sil ? ['Silent aircraft'] : RULE[a.ph];
  const el = F.t0 > 1e8 || t < F.t0 ? '–' : e < F.o.win && F.tRel === undefined || F.o.sc === 'dep' && !F.o.pub && e < F.o.win ? `${e} of ${F.o.win} min` : 'over';
  const h = row('Time', clock(t)) + row(a.ft >= TRANS ? 'Flight level' : 'Altitude', altF(a.ft)) + (S.sc === 'arr' || S.sc === 'dep' ? row('Last assigned', altF(F.asg), 1) + row('Minimum here', F.MF[a.i] ? altF(F.MF[a.i]) : '–', 1) + (S.sc === 'arr' && !S.sil ? row(`Since ${S.surv ? '7600' : F.rep}`, el) : '') : '');
  const k = r[0] + h; if (hudTab._h !== k) { hudTab._h = k; hudTab.innerHTML = h; $('#hudT').textContent = r[0]; $('#hud').style.setProperty('--c', S.sil ? COL.try : COL[a.ph]); }
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Reiter «Flight» und «Signals» ---------- */
const FLT = { from: 60, rate: 20, mfa: true, filed: true };
const tabFlight = o => { const s = { ...FLT, view: 'over' }; for (const k of FK_) s[k] = o.sc ? FDEF[k] : S[k]; Object.assign(s, o); s.imc = s.sc === 'arr' || s.sc === 'dep'; s.prot = o.sc ? false : S.prot; s.mfa = o.sc ? s.imc : S.mfa; apply({ ...s, view: S.scn ? 'over' : S.view }); };
$$('#scSeg button').forEach(b => b.addEventListener('click', () => { S.scn = ''; S.view = 'over'; tabFlight({ sc: b.dataset.k }); }));
for (const [id, k] of [['winSeg', 'win'], ['asgSeg', 'asg']]) $$(`#${id} button`).forEach(b => b.addEventListener('click', () => tabFlight({ [k]: +b.dataset.k })));
$$('#rteSeg button').forEach(b => b.addEventListener('click', () => { const v = b.dataset.k; tabFlight({ dct: v === 'dct', vec: v === 'lim' || v === 'no' ? v : '' }); }));
for (const [id, k] of [['survBtn', 'surv'], ['eatBtn', 'eat'], ['pubBtn', 'pub']]) $('#' + id).addEventListener('change', e => tabFlight({ [k]: e.target.checked }));
for (const [id, k] of [['mfaBtn', 'mfa'], ['protBtn', 'prot'], ['filedBtn', 'filed']]) $('#' + id).addEventListener('change', e => { S[k] = e.target.checked; syncUi(); });
const SL = ['gs', 'gf', 'rs', 'rf', 'wf', 'py'], SC = { gs: '#18c95a', gf: '#18c95a', rs: '#f03a2e', rf: '#f03a2e', wf: '#ffffff', py: '#f03a2e' };
for (const f of ['air', 'gnd']) $(f === 'air' ? '#sigAir' : '#sigGnd').innerHTML = SL.filter(s => SIG[s][f]).map(s => `<button type="button" data-k="${f}-${s}" style="--c:${SC[s]}"><i class="${SIG[s].f === 1 ? 'fl' : SIG[s].f === 2 ? 'py' : ''}"></i><b>${SIG[s].n}</b><small>${SIG[s][f]}</small></button>`).join('');
$$('#sigAir button, #sigGnd button').forEach(b => b.addEventListener('click', () => { apply({ scn: b.dataset.k, view: S.scn ? S.view : 'behind', night: S.night }); }));
$('#nightBtn').addEventListener('change', e => { apply({ scn: S.scn || 'air-gs', view: S.scn ? S.view : 'behind', night: e.target.checked }); });
let evK = '';
function evList() { if (S.scn || evK === FL_KEY) return; evK = FL_KEY; const c = { red: COL.try, amber: COL.keep, blue: COL.filed, green: COL.des }; $('#evList').innerHTML = FL.ev.map(e => `<button type="button" class="ev" data-t="${e.t}" style="--c:${c[e.k]}"><span>${clock(e.t)}</span><b>${e.b}</b><small>${/^\d\d:/.test(e.s) ? RULE[FL.PH[Math.min(FL.n - 1, e.t + 1)]][0] : e.s}</small></button>`).join(''); $$('#evList .ev').forEach(b => b.addEventListener('click', () => { S.to = 0; startAt(+b.dataset.t - S.rate * 0.6); S.play = true; go(S.view); syncUi(); })); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = [1, 2, 5, 10, 20, 30].find(r => r > S.rate) || 1; if (S.scn && S.rate > 5) S.rate = 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); const pr = (id, v) => $$('#' + id + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === String(v)))), RT = S.dct ? 'dct' : S.vec || ''; pr('scSeg', S.sc); pr('winSeg', S.win); pr('asgSeg', S.asg); pr('rteSeg', RT); pr('sigAir', S.scn); pr('sigGnd', S.scn);
  for (const [id, k] of [['survBtn', 'surv'], ['eatBtn', 'eat'], ['pubBtn', 'pub'], ['mfaBtn', 'mfa'], ['protBtn', 'prot'], ['filedBtn', 'filed'], ['nightBtn', 'night']]) $('#' + id).checked = !!S[k]; $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.sc); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); evList(); hud(); if (LES) LES.refresh(); dirty = true;
}
$('#specs').innerHTML = [['Radio failure', 'code 7600'], ['IFR staying in VMC (EU)', 'code 7601'], ['Last assigned level (SERA)', '20 minutes'], ['ICAO Annex 2 with surveillance', '7 minutes'], ['Descent from the fix', 'at EAT, else at ETA'], ['Landing', 'within 30 minutes of ETA or EAT'], ['Emergency channel', '121.5 MHz']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; if (PROF.up && S.w === 'map') camera.setViewOffset(w, h, 0, PROF.up * (phone() ? 0.6 : 0.5) + (phone() ? 22 : 0), w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();   // Bildmitte über das Diagramm rücken
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (ADR) ADR.px(PX.k); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, frameDt = 0;
function stepField(dt, now) { ADR.step({ k: S.scn, t: S.t, night: S.night, view: S.view, dt, now: now / 1000 }); }
function camStep(now) { if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (!tw) return; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); if (S.w === 'map' || free) controls.update(); } }
function render(now, dt) {
  frameDt = dt || 0; let near;
  if (S.w === 'field') {
    stepField(S.play ? dt : 0, now); camStep(now); if (!isEye() && camera.position.y < 1.5) { camera.position.y = 1.5; camera.lookAt(controls.target); }
    near = isEye() ? 0.6 : clamp(camera.position.distanceTo(controls.target) * 0.05, 0.6, 25); if (camera.far !== 90000 || Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.far = 90000; camera.updateProjectionMatrix(); }
    renderer.render(ADR.scene, camera);
  } else {
    const a = S.ac, pitch = clamp(Math.atan2(a.vs || 0, Math.max(60, a.gs) * 101.27) / DEG * 1.6 + 2, -6, 12), vfr = S.sc === 'vfr', q = !!S.quiz && !QZ.answered; OWN.visible = !vfr; CES.visible = vfr; PATHL.visible = !q; FUT.visible = !q && S.view !== 'chase' || S.view === 'chase' && !q; FILE.visible = S.filed && !q; MFAG.visible = MFAE.visible = S.mfa && !q && S.view !== 'chase'; LNK.material.uniforms.uT.value = LNKB.material.uniforms.uT.value = now / 1000 % 1000;
    camStep(now);
    const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 0.8; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
    near = clamp((camera.position.y - gy + 1) * 0.1, 0.25, 12); if (S.view === 'chase') near = Math.min(near, 0.8); if (camera.far !== 2600 || Math.abs(near - camera.near) > camera.near * 0.1) { camera.near = near; camera.far = 2600; camera.updateProjectionMatrix(); }
    if (vfr) putAc(CES, a, CESL, S.view === 'chase' ? 130 : 50, pitch); else { putAc(OWN, a, OWNL, S.view === 'chase' ? 150 : 58, pitch); if (a.ph === 'app' || a.ph === 'gnd' || a.ph === 'vmc') OWN.position.y = Math.max(OWN.position.y, hY(a.x, a.z) + 0.25 + OWNL * OWN.scale.x * 0.09); }   // das vergrösserte Flugzeug nicht in den Boden setzen
   
    scaleHouses(); stepWpt(); stepTraffic(); WOLK.step(); drawPast(); drawDrop(); drawLinks(); drawIdent(); terrLod(); setLabel(lbCh, S.sil ? '121.5 MHz' : 'Other channel', S.sil ? 'emergency channel' : 'answers'); renderer.render(scene, camera);
  }
  updLabels(); updCall(now); PROF.draw(); RADAR.draw(now);
}
function tick(now) {
  if (!window.LOST_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; hud(); if (LES && LES.current >= 0) lesAfter(); if (LES && S.id > -90) LES.refresh(); if (!S.scn) { let k = -1; FL.ev.forEach((e, i) => { if (S.t >= e.t) k = i; }); $$('#evList .ev').forEach((b, i) => b.classList.toggle('now', i === k)); } }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; if (S.w === 'field') free = true; });
S.lastT = 0; flight(); acUpdate(); buildLessons(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); if (LES.current >= 0 && n === 'lessons') setupLesson(LES.current); else apply({ ...FLT, view: 'over' }); }
  if (n === 'flight' && (S.scn || S.link || S.to)) apply({ ...FLT, view: 'over' }); if (n === 'signals' && !S.scn) apply({ scn: 'air-gs', view: 'behind' }); dirty = true;
}, onLayout: resize });
if (LES.current < 0) apply({ ...FLT, view: 'over', mfa: false, from: 0 });
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
