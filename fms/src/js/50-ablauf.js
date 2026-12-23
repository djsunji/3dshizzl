// Ablauf: Tasten drücken (von Hand oder vorgespielt), der Flug entlang des programmierten Plans, Eingriffe im Flug.
/* ---------- Tasten ---------- */
let offWas = false;
function changed() { if (S.find && S.find.done && !TY.q.length) showFind(); drawRoute(); drawMcs(true); drawInst(); hudNow(); legend(); if (typeof fillM === 'function') fillM(); dirty = true;
  const o = planOff(S.f.tmp || S.f.act); if (o !== offWas) { offWas = o; if (o && ['map', 'top', 'dep', 'arr', 'chase'].includes(S.view)) { say('red', 'The route leaves the map', 'Look at the whole Earth'); go('world'); } else if (!o && S.view === 'world' && !(S.mode === 'lessons' && CFG.view === 'world')) go(S.mode === 'lessons' && CFG.view || 'map'); }
  if (S.f.msg && S.f.msg.k === 2 && S.f.msg.s !== S.lm) say('amber', S.f.msg.s, MSGT[S.f.msg.s] || 'Message of the FMS'); S.lm = S.f.msg && S.f.msg.s; }
const MSGT = { 'CHECK DATA BASE CYCLE': 'The active navigation data is not valid today', 'DEST EFOB BELOW MIN': 'Not enough fuel at the destination', 'CRZ FL ABOVE MAX FL': 'Too heavy for this level', 'V1/VR/V2 DISAGREE': 'V1 must not exceed VR, VR must not exceed V2', 'TO SPEED TOO LOW': 'The speeds do not fit the weight', 'CHECK TAKEOFF DATA': 'The runway changed: speeds may be wrong' };
function rawKey(k) { if (S.f.act && fl) syncAir(); press(S.f, k); flash(k); if (fl) checkReplan(); }
function userKey(k) { if (TY.q.length) settleType(); rawKey(k); if (fl && S.rate > 1 && S.play) { S.rate = 1; say('blue', 'Time ×1 while you type', 'Speed up again at the time bar'); syncUi(); } if (S.find) findTouch(); changed(); }
/* ---------- Vorspielen: {q: Befehle, buf: Tasten} ---------- */
const TY = { q: [], buf: [], t: 0, ms: 130, done: null };
function typeS(s, o) { settleType(); o = o || {}; TY.q = parseS(s); TY.buf = []; TY.ms = o.ms || (TY.q.length > 60 ? 45 : 130); TY.done = o.done || null; TY.t = 0; }
function typeStep() { if (!TY.buf.length) { const k = TY.q.shift(); if (k === undefined) return false; if (k[0] === '!') { act(k.slice(1)); return true; } TY.buf = solve(S.f, k) || []; if (!TY.buf.length) return TY.q.length > 0; } rawKey(TY.buf.shift()); return true; }
function endType() { TY.q = []; TY.buf = []; const d = TY.done; TY.done = null; if (d) d(); }
function settleType() { if (!TY.q.length && !TY.buf.length) return; let n = 0; while ((TY.q.length || TY.buf.length) && n++ < 2000) typeStep(); endType(); changed(); }
function tickType(dt) { if (!TY.q.length && !TY.buf.length) return; TY.t += dt * 1000; let n = 0; while (TY.t >= TY.ms && n++ < 6 && (TY.q.length || TY.buf.length)) { const k = TY.buf[0] || TY.q[0] || ''; TY.t -= TY.ms * (/^(\{?[LR]\d|INIT|F-PLN|PERF|PROG|DATA|SEC|DIR|FUEL)/.test(k) ? 3.2 : 1); typeStep(); } if (!TY.q.length && !TY.buf.length) endType(); changed(); }

/* ---------- Flug ---------- */
const sigOf = p => p.L.map(e => e.k === 'disc' ? '-' : e.k === 'org' ? 'o' : e.id + e.la.toFixed(3) + (e.alt ? e.alt.t + e.alt.ft : '') + (e.ov ? 'v' : '')).join(',');
const tailSig = p => sigOf({ L: p.L.slice(1) });
function newLeg() {   // Bahn ab jetzt aus dem aktiven Plan rechnen
  const f = S.f, a = f.air, first = !a, base = cl(f.act); if (a && base.L[0].k === 'org') Object.assign(base.L[0], { la: a.la, lo: a.lo, el: a.h, alt: null }); const r = predict(base, first ? qOf(f) : qOf(f)); fl.base = base; fl.r = r; fl.lan = lanes(base); fl.d = 0; fl.lost = null; fl.fob0 = a ? a.fob : (f.block || 6.8) - TAXI; fl.sig = tailSig(f.act); if (fl.trk.length) fl.trk.push(null);
}
function startFly(u) {
  settleType(); const f = S.f; if (!f.act) { say('red', 'No flight plan', 'Type FROM/TO first'); return false; } f.air = null; f.tmp = null; f.which = 'act'; f.dup = f.dp = f.aw = null; if (S.home) f.act = S.home; else S.home = cl(f.act); f.act = cl(S.home);
  fl = { trk: [], d: 0, hdg: 276, vs: 0, gs: 0 }; newLeg(); if (/^(INIT|INITB|LAT|VERT|DEP|ARR|DUP|AWY)$/.test(f.page)) go_(f, 'FPLN'); seek((u || 0) * fl.r.D); S.play = true; if (S.rate < 10) S.rate = 60; return true;
}
const go_ = (f, p) => { f.page = p; f.scr = 0; };
function stopFly() { if (!fl) return; fl = null; S.f.air = null; if (S.home) S.f.act = S.home; S.home = null; S.f.tmp = null; }
// Ort auf der Bahn: null in einer Lücke
function posAt(d) { const L = fl.lan; for (let j = 0; j < L.length; j++) { const l = L[j], a = l[0].d, b = l[l.length - 1].d; if (d < a) return { gap: L[j - 1] }; if (d <= b + 1e-6) { let i = 1; while (i < l.length - 1 && l[i].d < d) i++; const p = l[i - 1], q = l[i], u = clamp((d - p.d) / Math.max(1e-6, q.d - p.d), 0, 1); return { x: lerp(p.x, q.x, u), z: lerp(p.z, q.z, u), h: Math.atan2(q.x - p.x, -(q.z - p.z)) / DEG }; } } return { gap: L[L.length - 1], end: 1 }; }
function seek(d) { fl.d = 0; fl.lost = null; fl.trk = fl.trk.lastIndexOf(null) >= 0 ? fl.trk.slice(0, fl.trk.lastIndexOf(null) + 1) : []; const n = Math.max(1, Math.ceil(d / 2)); for (let i = 0; i <= n; i++) if (!moveTo(d * i / n)) break; }
function moveTo(d) {
  const f = S.f, r = fl.r; d = Math.min(d, r.D); const p = posAt(d); if (p.gap) { const l = p.gap, q = l[l.length - 1], q0 = l[Math.max(0, l.length - 2)], v = r.at(q.d); fl.d = q.d; fl.lost = { x: q.x, z: q.z, h: Math.atan2(q.x - q0.x, -(q.z - q0.z)) / DEG, alt: v.h, t: v.t, fob: fl.fob0 - v.f }; fl.vs = 0; setAir(q.x, q.z, v.h, v.t, fl.fob0 - v.f); fl.hdg = wrap(fl.lost.h); sequence(); return false; }
  const v = r.at(d); fl.d = d; fl.hdg = wrap(p.h); fl.vs = v.vs; fl.gs = v.gs; setAir(p.x, p.z, v.h, v.t, fl.fob0 - v.f + (r.start ? 0 : 0)); sequence(); return true;
}
function setAir(x, z, h, t, fob) { const q = unmap(x, z); S.f.air = { la: q.la, lo: q.lo, h, t, fob }; const e = fl.trk[fl.trk.length - 1]; if (!e || Math.hypot(e.x - x, e.z - z) > 1.5) fl.trk.push({ x, z, h }); }
// überflogene Wegpunkte verlassen den aktiven Plan
function sequence() { const f = S.f, B = fl.base.L; let i = 0; for (let k = 1; k < B.length - 1; k++) if (isW(B[k]) && B[k].d <= fl.d - 1e-6) i = k; if ((fl.i || 0) === i && fl.iB === fl.base) return; fl.i = i; fl.iB = fl.base; const e = Object.assign({}, B[i], { k: 'org', el: B[i].h || B[i].el || 0, t0: 1, via: '' }), c = cl(f.act); c.L = [e].concat(B.slice(i + 1).map(q => Object.assign({}, q))); f.act = c; if (f.scr && !f.tmp && f.page === 'FPLN') f.scr = Math.max(0, f.scr - 1); fl.sig = tailSig(c); }
function syncAir() {}
function checkReplan() { const s = tailSig(S.f.act); if (s === fl.sig) return; newLeg(); fl.i = 0; fl.iB = fl.base; say('green', 'New route active', 'The aircraft follows it now'); }
function stepFly(dt) {
  const f = S.f, h = dt / 60; if (fl.lost) { const L = fl.lost, k = (fl.gs || 420) * NMKM * h / 60; L.x += Math.sin(L.h * DEG) * k; L.z -= Math.cos(L.h * DEG) * k; L.t += h; L.fob -= h * 0.043; if (!fl.told) { fl.told = 1; say('red', 'NAV lost: HDG', 'The route ends here. The aircraft flies straight on.', 7000); if (S.view !== 'seat') drawRoute(); } setAir(L.x, L.z, L.alt, L.t, L.fob); if (Math.hypot(L.x - map(APT.LEBL).x, L.z - map(APT.LEBL).z) > 1200) S.play = false; return; }
  fl.told = 0; if (fl.d >= fl.r.D - 1e-6) { if (!fl.end) { fl.end = 1; S.play = false; say('green', 'Arrived', 'Fuel on board ' + t1(f.air.fob) + ' t', 6000); syncUi(); } return; } fl.end = 0;
  let d = fl.d + Math.max(90, fl.gs || 200) * h / 60; const v0 = fl.r.at(fl.d); void v0; moveTo(d);
}
/* ---------- Flugzeug auf der Karte ---------- */
let hdV = null;
function placeAc() {
  AC.visible = !!S.f.air && S.view !== 'world'; if (!AC.visible) { hdV = null; TB.past.visible = false; return; } const a = S.f.air, q = map(a), y = Math.max(yh(a.h), gy(q.x, q.z) + 0.006); AC.position.set(q.x, y, q.z); hdV = hdV === null || S.view !== 'chase' && S.view !== 'seat' ? fl.hdg : wrap(hdV + clamp(w180(fl.hdg - hdV), -6, 6));
  const pit = clamp(Math.atan2(fl.vs * VX, (fl.gs || 300) * 101.3) / DEG, -6, 14), s = S.view === 'chase' || S.view === 'seat' ? 0.001 : Math.max(0.001, camera.position.distanceTo(AC.position) * PX.k * (phone() ? 34 : 46) / ACL); AC.scale.setScalar(s); AC.rotation.set(0, (90 - hdV) * DEG, pit * DEG); AC.children[0].visible = S.view !== 'seat';
  TB.past.visible = S.view !== 'seat';
}
let trT = 0;
function drawPast(now) { if (!fl || now - trT < 180) return; trT = now; const L = []; let c = []; fl.trk.forEach(e => { if (!e) { return; } c.push(V(e.x, yh(e.h), e.z)); }); c.push(AC.position.clone()); if (c.length > 1) L.push({ p: S.view === 'chase' ? fine(c, AC.position) : c, c: COL.past, a: 0.95 }); tubeGeo(L, TB.past.geometry); drawRoute(); }
