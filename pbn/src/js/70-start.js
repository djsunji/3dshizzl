// Start: Flugzeug entlang der Bahn bewegen (Fehler, Wind, Temperatur, Durchstarten, Landung), Beschriftungen, Kameras,
// Werte oben rechts, Ansage, Menü «Fly», hell/dunkel, Grösse, Bildschleife.

/* ---------- Flugzeug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
const sDA = () => PATH.sThr - glideKm(curMin().ft);
function legName() {
  const p = PATH, a = S.ac; if (!p) return '';
  if (a.phase === 'land') return 'Landing on runway 24';
  const q = sampleAt(p, S.s), l = p.legs[q.leg], f = l.f.startsWith('IP_') ? '' : l.f;
  if (q.kind === 'fly-by') { const prev = p.legs[q.leg - 1]; return 'Fly-by turn at ' + (prev ? prev.f.replace('IP_', 'IP ') : ''); }
  if (q.kind === 'fly-over') { const prev = p.legs[q.leg - 1]; return 'Fly-over at ' + (prev ? prev.f : ''); }
  if (l.t === 'CF') return 'CF ' + l.crs + '° to ' + f;
  if (l.t === 'RF') return 'RF to ' + f + ' (R ' + (1 / Math.abs(q.k || 1) / NMK).toFixed(1) + ' NM)';
  if (l.t === 'DF') return 'DF to ' + f;
  return 'TF to ' + (f || l.f.replace('IP_', 'IP '));
}
// dt: Sekunden Flugzeit
function acUpdate(dt) {
  const p = curPath(), a = S.ac;
  if (dt > 0) S.t += dt;
  const gaS = S.ga ? (S.gaAt != null ? S.gaAt : sDA()) : Infinity;
  const landing = !S.ga && S.s > p.sThr;
  // Fahrt und Höhe
  let ias = iasAt(p, S.s), ftNom = altAt(p, S.s), ft;
  if (S.s > gaS) {
    const f0 = acTrueFt(p, gaS, altAt(p, Math.min(gaS, p.sThr)));
    ft = Math.min(MA_FT, f0 + (S.s - gaS) * MA_GRAD / FTK); ias = clamp(140 + (S.s - gaS) * 8, 140, 200); a.phase = 'ga';
  } else if (landing) {
    const d = S.s - p.sThr; ft = THR_FT + Math.max(0, TCH * (1 - d / 0.38)) ; ias = clamp(135 - Math.max(0, d - 0.4) * 95, 0, 135); a.phase = 'land';
    if (ias < 2 || d > RWY_LEN - 0.4) { ias = 0; if (!S.done) { S.done = true; S.doneT = S.t; say('green', 'Landed', 'Runway 24 Talheim'); } }
  } else {
    ft = acTrueFt(p, S.s, ftNom);
    if (S.proc === 'z' && S.mode === 'lpv' && S.isa !== 0) { const u = sstep(p.sFaf - 1.2, p.sFaf + 0.3, S.s); ft = lerp(trueAlt(ftNom, S.isa), ftNom, u); }
    a.phase = S.s >= p.sFaf ? 'final' : 'app';
  }
  const q = sampleAt(p, S.s), tas = tasOf(Math.max(ias, 1), ft), w = forTrack(q.trk, tas, S.wd, S.ws);
  a.ias = ias; a.tas = tas; a.gs = ias < 1 ? 0 : landing ? Math.max(0, ias - (S.ws * Math.cos((S.wd - RWY_TRK) * D2R))) : w.gs; a.trk = q.trk; a.hdg = landing ? RWY_TRK : w.hdg;
  // Querneigung aus der Krümmung der Bahn und der GS, mit Rollzeit
  const target = landing ? 0 : (q.k ? Math.sign(q.k) * bankFor(a.gs, 1 / Math.abs(q.k)) : 0);
  a.bank += (target - a.bank) * clamp(dt * 0.9, 0, 1); if (dt === 0) a.bank = target;
  a.bankT = target;
  // Fehler (NM, + = rechts)
  const t = S.t, quiet = !S.err;
  a.fte = quiet ? 0.008 * Math.sin(t / 17) : S.fte * (0.72 * Math.sin(t / 19) + 0.36 * Math.sin(t / 7.3 + 1));
  const lostMin = S.gnssLost ? (S.t - S.lostAt) / 60 : 0;
  a.epu = S.gnssLost ? 0.05 + 0.8 * lostMin : 0.05;
  a.nse = (quiet ? 0.004 * Math.sin(t / 29) : S.nse * (0.85 + 0.15 * Math.sin(t / 31))) + (S.gnssLost ? 0.55 * (a.epu - 0.05) : 0);
  a.pde = S.err ? S.pde : 0;
  if (landing || a.phase === 'land') { const k = clamp(1 - (S.s - p.sThr) / 0.3, 0, 1); a.fte *= k; a.nse *= k; a.pde *= k; }
  a.tse = a.pde + a.fte + a.nse; a.xt = a.tse;
  a.rnp = rnpAt(p, S.s, S.arRnp);
  const n = dirT(q.trk + 90);
  a.x = q.x + n.x * a.tse * NMK; a.z = q.z + n.z * a.tse * NMK; a.ft = ft;
  a.ex = q.x + n.x * (a.pde + a.fte) * NMK; a.ez = q.z + n.z * (a.pde + a.fte) * NMK;
  a.vs = a.phase === 'land' ? 0 : (a.ft - (a.lastFt === undefined ? a.ft : a.lastFt)) / Math.max(1e-3, dt) * 60; if (dt > 0) a.lastFt = a.ft;
  // Warnungen: EPU über RNP, Minimum
  a.alert = a.epu > a.rnp && !landing;
  if (a.alert && !S.alerted) { S.alerted = true; say('red', 'NAV ACCUR DOWNGRAD', 'UNABLE RNP ' + a.rnp.toFixed(2) + ' · EPU ' + a.epu.toFixed(2), 6000); if (S.s > p.sFaf - 2 && S.s < p.sThr && !S.ga) { S.ga = true; S.gaAt = S.s; } }
  const da = curMin();
  if (!S.minCalled && S.s < p.sThr && S.s > p.sFaf && altAt(p, S.s) <= da.ft) { S.minCalled = true; say(S.ga ? 'amber' : 'green', 'Minimum · ' + da.n + ' ' + da.k + ' ' + fmt(da.ft) + ' ft', S.ga ? 'No runway in sight: go around' : 'Runway in sight: continue', 4500); }
}
function fly(dt) {
  const p = curPath(); let h = dt * S.rate;
  if (S.done) { if (S.t - S.doneT > 6) startAt(...(S.from || ['WILDA', 0])); else S.t += h; acUpdate(0); return; }
  while (h > 1e-6) {
    const st = Math.min(0.5, h); h -= st;
    S.s += S.ac.gs * KT * st / 1000;
    if (S.s >= p.len - 0.05) { say('blue', 'End of the missed approach', 'SEPAS · back to the start'); startAt(...(S.from || ['WILDA', 0])); return; }
    acUpdate(st);
    if (S.done) break;
  }
}
// Nähe zum Boden (0 in der Luft, 1 auf der Piste): Flugzeug dann in echter Grösse, Räder auf der Piste
function groundK() { const a = S.ac; if (a.phase === 'land') return 1; if (!PATH || S.s < PATH.sThr - 1.5 || a.phase === 'ga') return 0; return clamp(1 - (a.ft - THR_FT - TCH) / 250, 0, 1); }
function placeOwn() {
  const a = S.ac;
  OWN.position.set(a.x, Y(a.ft) + (GEAR_Y * OWN.scale.x + 0.0003) * groundK(), a.z);
  const pitch = a.phase === 'land' ? 0.5 : clamp(Math.atan2(a.vs * FTK / 60, Math.max(1, a.gs) * KT / 1000) / DEG + 2.5, -4, 14);
  OWN.rotation.set(a.bank * DEG, headRot(a.hdg), pitch * DEG);
  OWN.visible = S.view !== 'pilot';
  SHADOW.update(a.hdg);
  const out = a.phase === 'ga' && S.s - (S.gaAt != null ? S.gaAt : sDA()) > 0.8 ? 1 : 0, near = PATH.sThr - S.s < 12 || a.phase === 'land';
  poseOwn(out || !near ? 0 : 1, a.phase === 'ga' ? (out ? 1 : 3) : near ? 4 : PATH.sThr - S.s < 22 ? 2 : 1);
  ESTM.visible = S.err && a.phase !== 'land'; ESTM.position.set(a.ex, Y(a.ft) + 0.004, a.ez);
}
function scaleOwn() {
  const d = camera.position.distanceTo(OWN.position), k = clamp(d * PX.k * (S.view === 'chase' ? 150 : S.view === 'top' ? 40 : 70) / PLANE_L, 1, 300);
  OWN.scale.setScalar(lerp(k, Math.min(k, 1.15), groundK()));
}

/* ---------- Beschriftungen im Bild ---------- */
// Schilder entlang der Bahn auseinandergezogen (PDE hinten, NSE vorne), damit sie sich nicht verdecken
const errMid = (a, b, k) => { const d = dirT(S.ac.trk); return a.clone().add(b).multiplyScalar(0.5).add(V(d.x * (k || 0) * 0.16, 0.03, d.z * (k || 0) * 0.16)); };
const lbPde = label('PDE', 'path definition', '#7c3aed', () => ERRP.pts ? errMid(ERRP.pts.P0, ERRP.pts.P1, -1) : V(0, 0, 0), () => S.err && ERRP.pts && Math.abs(S.ac.pde) > 0.004, 1);
const lbFte = label('FTE', 'flight technical', '#1d6fe0', () => ERRP.pts ? errMid(ERRP.pts.P1, ERRP.pts.P2) : V(0, 0, 0), () => S.err && ERRP.pts && Math.abs(S.ac.fte) > 0.004, 1);
const lbNse = label('NSE', 'navigation system', '#e8590c', () => ERRP.pts ? errMid(ERRP.pts.P2, ERRP.pts.P3, 1) : V(0, 0, 0), () => S.err && ERRP.pts && Math.abs(S.ac.nse) > 0.004, 1);
const tubeEdge = k => { const p = PATH, s = clamp(S.s + 2.2, 0, p.len), q = sampleAt(p, s), n = dirT(q.trk + 90), r = rnpAt(p, s, S.arRnp) * NMK * k; return V(q.x - n.x * r, pathY(p, s), q.z - n.z * r); };
const lbT1 = label('1 × RNP', '95 %', '#16a34a', () => tubeEdge(1), () => S.tube1 && S.ac.phase !== 'land', 3);
const lbT2 = label('2 × RNP', 'integrity', '#f2a516', () => tubeEdge(2), () => S.tube2 && S.ac.phase !== 'land', 3);
const lbFb = label('Fly-by at 230 kt', 'tailwind', '#e0364b', () => ghostPt('fast'), () => S.ghost && S.proc === 'y' && !!GHOSTP.fast, 2);
const lbFs = label('Fly-by at 140 kt', 'no wind', '#16a34a', () => ghostPt('slow'), () => S.ghost && S.proc === 'y' && !!GHOSTP.slow, 2);
function ghostPt(k) { const p = GHOSTP[k]; if (!p) return V(0, 0, 0); const s = p.fixS.JORIN ? p.fixS.JORIN.s - 2.3 : p.sThr - 4, q = sampleAt(p, s); return V(q.x, Y(altAt(PATH, Math.min(PATH.sThr, s))), q.z); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind the A321', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Profile', 'Side'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const acP = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
function procBox() {
  const p = PATH, end = S.ga || S.ac.phase === 'ga' ? p.len : p.sThr + 0.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let s = 0; s <= end; s += 0.5) { const q = sampleAt(p, s); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, sep: Math.max(8, Math.hypot(x1 - x0, z1 - z0)) };
}
function anchor(v) {
  if (v === 'chase' || v === 'pilot') return acP();
  if (v === 'side') { const p = PATH, q = sampleAt(p, p.sThr - 3.2); return V(q.x, Y(2300), q.z); }
  if (S.err && v === 'top') return V(S.ac.x, Y(S.ac.ft), S.ac.z);
  const b = procBox(); return V(b.x, v === 'top' ? 0.5 : 0.9, b.z);
}
function frame(c) {
  const ph = phone(), hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0;
  const dx = ph ? 0 : -hw / 2, dy = ph ? 0 : hw ? hud.offsetHeight * 0.25 : 0;
  if (!dx && !dy) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw).normalize();
  if (!isFinite(rt.x) || rt.lengthSq() < 0.5) { rt.set(1, 0, 0); up.set(0, 0, -1); }
  const sh = rt.multiplyScalar(-dx * k).add(up.multiplyScalar(dy * k));
  return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' || id === 'pilot' ? camPose0(id) : frame(camPose0(id)); }
function camPose0(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), a = S.ac, t = anchor(id);
  if (id === 'chase') { const d = dirT(a.trk), back = 0.16 * f; return { t: t.clone().add(V(d.x * 0.25, -0.005, d.z * 0.25)), p: t.clone().add(V(-d.x * back + dirT(a.trk + 90).x * back * 0.35, 0.04 * f, -d.z * back + dirT(a.trk + 90).z * back * 0.35)) }; }
  if (id === 'pilot') { const d = dirT(a.hdg), e = V(a.x + d.x * 0.02, Y(a.ft) + 0.004, a.z + d.z * 0.02); return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(4 * DEG), d.z * 2)) }; }
  // Profil: aus dem Becken hinter der Piste, seitlich versetzt, schräg auf den Endanflug (eine Ansicht von ganz der Seite stünde im Berg)
  if (id === 'side') { const d = dirT(RWY_TRK), n = dirT(RWY_TRK + 90), c = V(THR.x + d.x * 3.2 * f - n.x * 2.4 * f, Y(3600), THR.z + d.z * 3.2 * f - n.z * 2.4 * f); return { t, p: c }; }
  if (S.err && id === 'top') return { t, p: t.clone().add(V(0, 1.1 * f, 0.02)) };
  const b = procBox();
  if (id === 'top') return { t, p: t.clone().add(V(0, b.sep * 1.35 * f + 4, 0.02)) };
  return { t, p: t.clone().add(V(0.42, 0.62, 0.66).normalize().multiplyScalar(b.sep * 1.35 * f + 5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0;
function go(id, instant) {
  S.view = id; controls.enabled = id !== 'pilot';
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  lastAnchor = anchor(id); lastTrk = S.ac.trk;
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}
// Kamera folgt dem Anker; «Behind» dreht mit dem Kurs; «Pilot» sitzt fest im Flugzeug
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; return; }
  if (S.view === 'pilot') { const c = camPose0('pilot'); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an;
  const d = an.clone().sub(lastAnchor); camera.position.add(d); controls.target.add(d); lastAnchor = an;
  if (S.view === 'chase') {
    const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk;
    if (dh) { const off = camera.position.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); camera.position.copy(an).add(off); const ot = controls.target.clone().sub(an).applyAxisAngle(V(0, 1, 0), -dh); controls.target.copy(an).add(ot); }
  }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  const a = S.ac, p = PATH;
  if (S.specs) return SPECS.map(s => row(s.n, (s.v >= 1 ? s.v : s.v.toFixed(1)) + ' NM' + (s.mon ? ' · alert' : ''))).join('');
  const dThr = Math.max(0, p.sThr - S.s) / NMK, lr = v => Math.abs(v) < 0.005 ? '0.00' : Math.abs(v).toFixed(2) + (v > 0 ? ' R' : ' L');
  return row('Leg', legName()) + row('RNP · EPU', a.rnp.toFixed(2) + ' · ' + a.epu.toFixed(2), a.alert ? 'bad' : 'ok') + row('Off path (TSE)', lr(a.tse) + ' NM', Math.abs(a.tse) > a.rnp ? 'bad' : 'ok') +
    row('Altitude', fmt(a.ft) + ' ft', 0, 0) + row('IAS · GS', Math.round(a.ias) + ' · ' + kt(a.gs), 0, 1) + row('Bank', Math.abs(a.bank) < 0.5 ? 'wings level' : Math.abs(a.bank).toFixed(0) + '° ' + (a.bank > 0 ? 'R' : 'L'), 0, 1) +
    (a.phase === 'ga' || a.phase === 'land' ? row('Phase', a.phase === 'ga' ? 'Missed approach' : 'Landing', 0, 1) : row('To RW24', dThr.toFixed(1) + ' NM', 0, 1));
}
const callEl = $('#call');
function updCall(now) {
  let k = null;
  if (callMsg && now < callT) k = callMsg;
  else if (S.ac.alert) k = { k: 'red', s: 'UNABLE RNP ' + S.ac.rnp.toFixed(2), b: 'EPU ' + S.ac.epu.toFixed(2) + ' NM > RNP' };
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const APPS = [['y', null, 'RNP Y (AR)', 'RF legs through the valley'], ['z', 'lpv', 'RNP Z · LPV', 'SBAS, DA 1,700 ft'], ['z', 'lnavvnav', 'RNP Z · LNAV/VNAV', 'Baro-VNAV, DA 1,830 ft'], ['z', 'lnav', 'RNP Z · LNAV', '2D, MDA 1,950 ft']];
$('#appPick').innerHTML = APPS.map(([p, m, n, s], i) => `<button type="button" data-i="${i}">${n}<small>${s}</small></button>`).join('');
$$('#appPick [data-i]').forEach(b => b.addEventListener('click', () => { const [p, m] = APPS[+b.dataset.i]; S.proc = p; if (m) S.mode = m; curPath(); startAt(p === 'y' ? 'WILDA' : 'KUNDO', 0); S.play = true; go(S.view); syncUi(); }));
$$('#startSeg [data-s]').forEach(b => b.addEventListener('click', () => { const w = b.dataset.s, p = curPath(); startAt(w === 'iaf' ? (S.proc === 'y' ? 'WILDA' : 'KUNDO') : w === 'faf' ? p.fafId : 'RW24', w === 'thr' ? -4 : w === 'faf' ? -0.5 : 0); S.play = true; go(S.view); syncUi(); }));
$$('#arSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.arRnp = +b.dataset.r; changed(); syncUi(); }));
$$('#gaSeg [data-g]').forEach(b => b.addEventListener('click', () => { S.ga = b.dataset.g === '1'; S.gaAt = null; changed(); syncUi(); }));
$$('#rateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.r; syncUi(); }));
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); changed(); syncUi(); });
sl('#wdSl', v => { S.wd = v; }); sl('#wsSl', v => { S.ws = v; }); sl('#isaSl', v => { S.isa = v; });
sl('#fteSl', v => { S.fte = v; S.err = S.fte > 0 || S.nse > 0 || S.pde > 0; }); sl('#nseSl', v => { S.nse = v; S.err = S.fte > 0 || S.nse > 0 || S.pde > 0; }); sl('#pdeSl', v => { S.pde = v; S.err = S.fte > 0 || S.nse > 0 || S.pde > 0; });
const SW = [['#t1Btn', 'tube1'], ['#t2Btn', 'tube2'], ['#minBtn', 'minima'], ['#vpBtn', 'vpath'], ['#gtBtn', 'gtrack'], ['#cloudBtn', 'clouds'], ['#trailBtn', 'trail'], ['#foBtn', 'flyover'], ['#rfBtn', 'rfFlyBy'], ['#gnssBtn', 'gnssLost'], ['#ghostBtn', 'ghost']];
for (const [id, k] of SW) $(id).addEventListener('change', e => {
  S[k] = e.target.checked;
  if (k === 'gnssLost') { S.lostAt = S.t; S.alerted = false; }
  if (k === 'flyover' || k === 'rfFlyBy') { curPath(); startAt(...(S.from || ['WILDA', 0])); }
  changed(); syncUi();
});
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 3, 6], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
  else if (e.key === 'g' || e.key === 'G') act('ga');
});
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, a = S.ac, m = curMin();
  return r('Procedure', procName()) + r('Minimum', m.n + ' ' + m.k + ' ' + fmt(m.ft) + ' ft') + r('Ground speed · bank', kt(a.gs) + ' · ' + Math.abs(a.bank).toFixed(0) + '°') +
    r('TSE (PDE + FTE + NSE)', nm2(a.tse)) + r('EPU · RNP', a.epu.toFixed(2) + ' · ' + a.rnp.toFixed(2) + ' NM') + r('Baro path at ISA ' + (S.isa >= 0 ? '+' : '−') + Math.abs(S.isa), truePath(S.isa).toFixed(2) + '°' + (S.isa < LNAVVNAV_MIN_C - isaC(THR_FT) ? ' · below chart limit' : ''));
}
function syncUi() {
  $$('#appPick [data-i]').forEach(b => { const [p, m] = APPS[+b.dataset.i]; b.setAttribute('aria-pressed', S.proc === p && (!m || S.mode === m)); });
  $$('#arSeg [data-r]').forEach(b => { b.setAttribute('aria-pressed', Math.abs(+b.dataset.r - S.arRnp) < 1e-6); b.disabled = S.proc !== 'y'; });
  $$('#gaSeg [data-g]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.g === '1') === S.ga));
  $$('#rateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.rate));
  $('#wdSl').value = S.wd; setOut('#wdOut', r3(S.wd) + '°'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm');
  $('#isaSl').value = S.isa; setOut('#isaOut', 'ISA ' + (S.isa >= 0 ? '+' : '−') + Math.abs(S.isa) + ' · ' + Math.round(isaC(THR_FT) + S.isa) + ' °C');
  $('#fteSl').value = S.fte; setOut('#fteOut', S.fte.toFixed(2) + ' NM'); $('#nseSl').value = S.nse; setOut('#nseOut', S.nse.toFixed(2) + ' NM'); $('#pdeSl').value = S.pde; setOut('#pdeOut', S.pde.toFixed(2) + ' NM');
  for (const [id, k] of SW) $(id).checked = !!S[k];
  $('#rfBtn').disabled = $('#ghostBtn').disabled = S.proc !== 'y'; $('#foBtn').disabled = S.proc !== 'z';
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#rateBtn', '×' + S.rate);
  setOut('#hudT', S.specs ? 'Navigation specifications' : procName());
  if (LES) LES.refresh();
  visibility(); changed();
}
function visibility() {
  curPath();
  TUBE1.visible = S.tube1; TUBE2.visible = S.tube2; PATHG.visible = S.gtrack; TRAIL.mesh.visible = S.trail;
  buildTubes(); placeMinima(); drawVPath(); drawGhosts(); placeFixes();
  const lg = $('#legend'), items = [['#d6246e', 'Path (FMS)']];
  if (S.tube1) items.push(['#16a34a', '1 × RNP']); if (S.tube2) items.push(['#f2a516', '2 × RNP']);
  if (S.vpath) { items.push(['#ffffff', '3° path']); if (S.isa !== 0 && baroVert()) items.push([S.isa < 0 ? '#3b82f6' : '#e0364b', 'Baro path, true']); }
  if (S.ghost && S.proc === 'y') items.push(['#16a34a', 'Fly-by 140 kt'], ['#e0364b', 'Fly-by 230 kt']);
  lg.hidden = false; lg.innerHTML = items.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() {
  const sp = SPECS.map(s => [s.n, (s.v >= 1 ? s.v : s.v.toFixed(1)) + ' NM' + (s.mon ? ' · OBPMA' : ''), s.ph]);
  $('#specs').innerHTML = sp.map(([a, b, c]) => `<li><b>${b}</b><span>${a} · ${c}</span></li>`).join('') +
    [['TSE', 'PDE + FTE + NSE'], ['Accuracy', '≤ 1 × RNP, 95 %'], ['Integrity', '2 × RNP, 10⁻⁵/h'], ['RF bank', 'tan φ = GS² / (g·R)'], ['Baro-VNAV in cold air', 'path lower']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; lastPanel = 0; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastPanel = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { fly(dt); if (S.trail) trailAdd(); } else acUpdate(0);
  spinFans(dt); placeOwn(); scaleOwn(); drawErr(); CU.step();
  const tt = now / 1000; TUBE1.material.uniforms.uT.value = tt; TUBE2.material.uniforms.uT.value = tt; { const fk = S.view === 'chase' || S.view === 'pilot' ? 1 : 0; TUBE1.material.uniforms.uFarK.value = TUBE2.material.uniforms.uFarK.value = fk; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { followCam(); if (S.view !== 'pilot') controls.update(); }
  faceFixes();
  if (now - lastUi > 150) {
    lastUi = now;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); }
    if (LES && LES.current >= 0) lesAfter();
  }
  { const nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(OWN.position)) * 0.05, 0.002, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels();
  updCall(now);
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.02;
camera.far = 400; camera.updateProjectionMatrix();
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'fly' && S.specs) { S.specs = false; syncUi(); } if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); syncUi(); } changed(); }, onLayout: resize });
curPath(); drawPath();
if (LES.current < 0) { startAt('WILDA', 0); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
