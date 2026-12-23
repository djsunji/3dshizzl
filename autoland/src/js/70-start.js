// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Approach» und «Failures», Nebel, hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); S.gh = FG ? at(FG, Math.min(S.t, FG.end)) : null; S.low = FL.o.rvr < 1500 && !S.quiz; S.ceil = 60; }
// Ansagen: Modi, Höhen, Warnungen, Entscheid der Crew, Ergebnis
let EV = [];
function buildEvents() {
  const F = FL, P = F.P, o = F.o, L = [], add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }, tr = S.mode !== 'show', fma = (id, b, k) => add(P[id], k || 'green', 'Display', b);
  if (!tr) { fma('locs', 'LOC*'); fma('gss', 'G/S*'); add(P.h1000, 'blue', 'Voice', 'One thousand'); }
  fma('land', 'LAND'); add(P.h100, 'blue', 'Voice', 'One hundred'); fma('flare', 'FLARE'); fma('idle', 'THR IDLE'); add(P.h10, 'blue', 'Voice', 'Retard'); fma('rollout', 'ROLL OUT'); 
  if (!tr) { const n = { ap1: o.arch === 'mono' ? 'Autopilot flies a wrong command' : 'Autopilot 1 off', aps: 'Both autopilots off', ra: 'Radio altimeter 1 wrong', loc: 'Localizer off', gs: 'Glide path off', bend: 'Localizer bends', ath: 'Autothrust off', flare: 'No FLARE', roll: 'No ROLL OUT' }[o.f]; add(P.fault, 'red', 'Failure', n); }
  add(P.trip === undefined ? undefined : P.trip + (tr ? 0 : 1.6), 'amber', 'Triple click', 'Now ' + (o.f === 'ath' ? 'CAT 2' : 'CAT 3 SINGLE')); add(P.cav === undefined || P.light !== undefined ? undefined : P.cav + 0.2, 'red', 'Alarm', 'Autopilot off'); add(P.light === undefined ? undefined : P.light + (tr ? 0 : 0.9), 'red', 'Warning', 'AUTOLAND light');
  if (!tr && P.due !== undefined && P.ga !== undefined && P.light === undefined) add(P.due + 0.7, 'red', 'Pilot monitoring', F.why[0].toUpperCase() + F.why.slice(1));
  add(P.ga, 'blue', 'Pilot flying', 'Go around, flaps'); add(P.touch, 'amber', 'Runway', 'The wheels touch'); add(P.pos, 'green', 'Pilot monitoring', 'Positive climb'); add(P.gear, 'blue', 'Pilot flying', 'Gear up'); add(P.take, 'blue', 'Pilot flying', 'Autopilot off, I steer');
  if (P.td !== undefined && !tr) { const r = result(F); if (r.crash) add(P.td, 'red', 'Ground', r.td < 0 ? 'Hit the ground before the runway' : 'Crash landing'); else { add(P.td + (P.rollout !== undefined && !r.hard ? 2.2 : 0), r.hard ? 'red' : 'green', 'Touchdown', `${fmt(r.td)} m, ${fmt(r.fpm)} ft/min`); add(P.off, 'red', 'Wheels', 'Off the runway'); if (r.ok) add(P.end === undefined ? undefined : P.end - 0.5, 'green', 'Taxi speed', 'Autopilots off'); } }
  EV = L.sort((a, b) => a.t - b.t);
}
flHooks.push(buildEvents);
function events() { for (const e of EV) if (e.t > S.evT && e.t <= S.t) say(e.k, e.s, e.b, 4500); S.evT = S.t; }
function advance(dt) {
  if (S.t >= flEnd() - 0.01) { if (S.mode === 'drill') { landed(); return; } S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  if (S.mode === 'drill' && !TR.over && S.ac.ph === 'roll' && S.t > (FL.P.due > FL.P.td - 1 ? FL.P.due + 7 : FL.P.td + 6)) landed();
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const far = () => !inCab(S.view) && S.view !== 'sys' && S.mode !== 'drill' && !S.quiz, up = (o, k) => o.position.clone().add(V(0, 0.022 * o.scale.x * k, 0));
const cmpOn = () => far() && !!S.gh && GHOST && GHOST.visible;
const lowO = () => S.gh && S.gh.ft > S.ac.ft;   // das tiefere Flugzeug trägt sein Schild unten
const LN = () => (S.f === 'bend' ? ['Bent localizer', 'Straight'] : S.arch === 'mono' ? ['One alone', 'Two monitored'] : S.cmp === 'nob' ? ['Goes around', 'Nobody acts'] : S.f === 'ra' ? ['Wrong height', 'Normal flare'] : S.f === 'flare' ? ['No flare', 'Normal flare'] : S.f === 'roll' ? ['No roll-out', 'Normal'] : ['With the failure', 'Without it']);
const lbA = label('A321neo', '', COWN, () => up(OWN, lowO() ? -0.75 : 0.6), () => cmpOn(), 1), lbG = label('Comparison', '', CGO, () => up(GHOST, lowO() ? 0.6 : -0.75), () => cmpOn(), 1);
for (const [id, n] of MODES.concat([['fault', 'Failure'], ['light', 'AUTOLAND light'], ['ga', 'Go-around']])) { const f = () => POSTL.find(p => p.id === id), c = id === 'fault' || id === 'light' ? CP.lost : id === 'ga' ? CP.ga : MCOL[id];
  label(n, '', c, () => { const p = f(), h = p.y - THR_EL; return V(p.x, p.y + (h > 0.2 ? 0.12 : 0.012), p.z); }, () => far() && S.marks && S.view !== 'chase' && !!f() && f().t <= S.t, id === 'light' || id === 'ga' ? 2 : id === 'idle' ? 4 : 3); }
label('Radio height', '', '#22d3ee', () => V(OWN.position.x, (OWN.position.y + THR_EL) / 2, OWN.position.z), () => far() && RAB.visible && S.ac.ft - THR_FT > 8, 3);
label('Touchdown zone', '', '#22c55e', () => V(THR27.x - 0.72, THR_EL + 0.003, 0.021), () => far() && TDB.visible, 2);
label('Alert height 100 ft', '', '#22c55e', () => V(AHG.userData.x - AHG.userData.w * 0.42, AHG.userData.y, 0), () => far() && S.ah, 2);
label('DH 50 ft', '', '#f59e0b', () => V(DHG.userData.x, DHG.userData.y, 0), () => far() && S.dh, 2);
label('Limits', '', CP.lost, () => V(xAt(200), GPY(xAt(200), 1), 0), () => far() && S.mon, 2);
label('Localizer antenna', '', '#e4581f', () => V(LOC.x, THR_EL + 0.006, 0), () => (S.view === 'over' || S.view === 'top' || S.view === 'pilot') && !S.quiz && S.mode === 'show' && (S.view !== 'pilot' || S.ac.ph === 'roll') && !S.box, 4);
label('Glide path antenna', '', '#e4581f', () => V(GS.x, THR_EL + 0.013, GS.z), () => (S.view === 'over' || S.view === 'td') && far(), 5);
label('Departing aircraft', '', '#f59e0b', () => DEP.position.clone().add(V(0, 0.012, 0)), () => far() && !!DEP && DEP.visible, 2);
const sysOn = id => () => S.view === 'sys' && !S.quiz && S.mode === 'show' && !!SYS && SYS.parts[id].m.visible;
for (const [id, n, sm] of [['fg1', 'Autopilot 1', 'flight guidance computer'], ['fg2', 'Autopilot 2', 'flight guidance computer'], ['ils1', 'ILS receivers', 'localizer, glide path'], ['ant1', 'ILS antennas', 'in the nose'], ['ra1', 'Radio altimeters', 'height above ground'], ['elL', 'Elevator', 'flare'], ['rud', 'Rudder', 'align, roll-out'], ['aiL', 'Aileron', 'localizer, wing low'], ['nws', 'Nose wheel', 'roll-out'], ['enL', 'Autothrust', 'speed, idle']]) label(n, sm, id === 'fg2' ? SC[2] : SC[1], () => (id === 'fg2' ? sysP(id).clone().add(V(0, -0.0045, 0)) : sysP(id)), sysOn(id), /^fg/.test(id) ? 1 : 3);
function syncLabels() { const n = LN(); setLabel(lbA, n[0], ''); setLabel(lbG, n[1], ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['td', 'Touchdown', 'Touch'], ['pilot', 'Pilot', 'Pilot'], ['sys', 'Systems', 'System'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Bildmitte und halbe Breite (km) für Übersicht, Seite und Karte: vom Flugzeug bis zur Aufsetzzone, beim Ausrollen die Piste
// Alles läuft stetig, damit die Kamera nie springt
function box(v) {
  const a = S.ac, g = S.gh, P = FL.P, ra = a.ft - THR_FT, X = [a.x], H = [ra], tz = THR27.x - 0.35, air = clamp(Math.max(tz, a.x - (v === 'side' ? 3 : 6)), a.x - 40, a.x - 0.35);
  const b = v === 'side' && P.fault !== undefined ? sstep(P.fault - 9, P.fault - 5, S.t) * (P.td === undefined ? 1 : 1 - sstep(P.td, P.td + 3, S.t)) : 0; if (b >= 1) return boxF();
  if (g && P.fault !== undefined && S.t > P.fault - 6) { X.push(g.x); H.push(g.ft - THR_FT); }
  if (a.ga) X.push(at(FL, P.ga).x, lerp(Math.min(tz, a.x - 0.35), a.x - 0.35, sstep(P.ga, P.ga + 8, S.t))); else X.push(a.ph === 'roll' ? a.x - 0.35 : air, a.x + 0.35 * (1 - sstep(0, 250, ra)));
  if (FL.o.f === 'bend' && v !== 'side' && P.fault !== undefined) X.push(lerp(a.x, LOC.x, 1 - sstep(P.fault + 8, P.fault + 14, S.t)));
  const lo = Math.min(...X), hi = Math.max(...X), h = Math.max(...H) * FTK, z = a.z * 0.5, o = { x: v === 'side' ? (lo + hi) / 2 : lerp((lo + hi) / 2, a.x, 0.22), z, y: h * 0.5, r: Math.max((hi - lo) * (v === 'top' ? 0.7 : v === 'over' ? 0.8 : 0.7) + Math.abs(a.z) * 0.7, h * 1.45, 0.36) };
  if (b > 0) { const q = boxF(); for (const n in o) o[n] = lerp(o[n], q[n], b); } return o;
}
// Seite bei einem Ausfall: enger, vom Ausfall bis kurz vor das Flugzeug, damit man die beiden Flüge unterscheiden kann
function boxF() { const a = S.ac, g = S.gh, X = [a.x + 0.1, a.x - 0.3, Math.min(at(FL, Math.min(S.t, FL.P.fault)).x, a.x + 0.7)]; if (g && Math.abs(g.x - a.x) < 1) X.push(g.x); const lo = Math.min(...X), hi = Math.max(...X), h = Math.max(a.ft - THR_FT, g ? Math.min(g.ft - THR_FT, a.ft - THR_FT + 250) : 0) * FTK; return { x: (lo + hi) / 2, z: a.z * 0.5, y: h * 0.5, r: Math.max((hi - lo) * 0.62, h * 1.2, 0.26) }; }
// Touchdown: von der Seite tief über der Piste, folgt dem Flugzeug bis zum Ende der Aufsetzzone
const tdX = () => { const a = S.ac; return S.box ? THR27.x - 0.42 : clamp(a.x - 0.004, THR09.x, THR27.x + 1.2); };
function anchor(v) { if (v === 'chase' || inCab(v) || v === 'sys') return apos(); if (v === 'td') { const h = S.box ? 0 : S.ac.ft - THR_FT; return V(tdX(), THR_EL + Math.max(0.010, Y(h) * 0.62), S.ac.z * 0.5); } const b = box(v); return V(b.x, THR_EL + b.y, b.z); }
// Anzeige links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.inst && !S.quiz ? 200 : 0) - hw) * 0.4, dy = S.quiz ? 0 : h * (ph ? 0.12 : id === 'chase' ? 0.05 : id === 'sys' ? 0.02 : 0.08), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id), id);
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase' || inCab(id)) { const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.13 * f, s = 0.3; return { t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * s, 0.03 * f, -d.z * b + n.z * b * s)) }; }
  if (id === 'sys') { const d = dirT(a.hdg), n = dirT(a.hdg - 90), k = 0.043 * f; return { t: t.clone().add(V(-d.x * 0.002, -0.0005, -d.z * 0.002)), p: t.clone().add(V(d.x * k * 0.62 + n.x * k, k * 0.52, d.z * k * 0.62 + n.z * k)) }; }
  if (id === 'td') { const h = Y(a.ft - THR_FT), r = S.box ? 0.36 * f : Math.max(0.105, h * 2.1 + 0.04, S.gh && GHOST ? Math.abs(S.gh.x - a.x) * 0.9 + 0.05 : 0) * f; return S.box ? { t, p: t.clone().add(V(r * 0.5, r * 0.42, r * 1.05)) } : { t, p: V(t.x + r * 0.35, Math.max(THR_EL + 0.006, t.y + r * 0.16), t.z + r * 1.25) }; }
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.12, t.y + r * 0.22, t.z - r * 2.1) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.2, 0.02)) };
  return { t, p: t.clone().add(V(0.5, 0.5, 0.72).normalize().multiplyScalar(r * 2.3)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : v === 'td' ? camPose0('td').p.distanceTo(camPose0('td').t) : 1);
function go(id, instant) {
  const was = S.view; S.view = id; controls.enabled = !inCab(id); drawInst(); if (!inCab(id)) outCam(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (inCab(id)) { tw = null; visibility(); changed(); return; }
  if (instant || inCab(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 2.4) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase' || S.view === 'sys') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) for (const q of [camera.position, controls.target]) q.sub(an).multiplyScalar(k).add(an);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const dev = v => (Math.abs(v) < 0.05 ? 'centred' : Math.min(9.9, Math.abs(v)).toFixed(1) + ' dot');
function hudHtml() {
  const a = S.ac, ra = a.ft - THR_FT, F = FL, P = F.P, bad = P.fault !== undefined && S.t >= P.fault, y = yOf(a), drift = Math.abs(w180(a.hdg - a.trk)), diff = Math.abs(a.raA - a.raB) > 5, tr = S.mode === 'drill';
  const h = ra < 200 ? Math.round(ra) : Math.round(ra / 10) * 10, apT = a.ga ? 'off, by hand' : a.ap === 2 ? '1 and 2' : a.ap === 1 ? 'one' : a.man ? 'off, by hand' : 'none';
  const top = row(ra < 2500 ? 'Radio height' : 'Height', a.ph === 'roll' ? 'on ground' : diff && ra < 1500 ? `${fmt(a.raA)} / ${fmt(a.raB)} ft` : fmt(h) + ' ft', diff && ra < 1500 ? 'bad' : 'ok') + row('Speed', Math.round(a.kt) + ' kt');
  if (a.ph === 'roll') return top + row('Beside centre line', Math.abs(y) < 0.5 ? '0 m' : `${Math.abs(y).toFixed(1)} m ${y > 0 ? 'right' : 'left'}`, Math.abs(y) > 6 ? 'bad' : 'ok') + row('Autopilots', apT, a.ap === 0 && !a.man ? 'bad' : 'ok') + (tr ? '' : row('Touchdown at', fmt(result(F).td) + ' m') + row('Sink rate there', fmt(result(F).fpm) + ' ft/min', result(F).hard ? 'bad' : 'ok'));
  return top + row('Sink rate', (a.vs > 50 ? '+' : '') + fmt(Math.abs(Math.round(a.vs / 10) * 10)) + ' ft/min', !a.ga && ra < 8 && a.vs < -360 || a.vs < -1250 ? 'bad' : 'ok') + (a.ga ? row('Height lost', fmt(F.gaFt - Math.min(...F.S.filter(r => r.ga && r.t <= S.t + 0.05).map(r => r.ft))) + ' ft') : row('Localizer', bad && F.o.f === 'loc' ? 'no signal' : dev(a.ld), bad && F.o.f === 'loc' || (ra < 200 && Math.abs(a.ld) > 0.25) ? 'bad' : 'ok') + row('Glide path', bad && F.o.f === 'gs' ? 'no signal' : ra < 100 ? 'not used' : dev(a.gd), bad && F.o.f === 'gs' && ra > 100 ? 'bad' : 'ok') + row('Crab angle', drift.toFixed(1) + '°', 'ok', 1)) + row('Autopilots', apT, a.ap === 0 && !a.ga ? 'bad' : 'ok') + row('RVR', F.o.rvr + ' m', 'ok', 1);
}
function hudTitle() { const a = S.ac, P = FL.P; if (S.mode === 'drill') return 'Your approach'; return { ga: 'Go-around', lost: 'Nobody is flying', roll: 'Roll-out', flare: 'Flare', land: 'LAND', ils: a.ver === 'ALT' ? 'Catching the ILS' : 'On the ILS' }[phase(a, FL)]; }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Approach» und «Failures» ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
const again = () => { startAt(...S.from); go(S.view); };
on('.rvrSeg [data-r]', d => { S.rvr = +d.r; again(); });
on('#archA [data-a]', d => { S.arch = d.a; again(); });
$('#boxBtn').addEventListener('change', e => { S.box = e.target.checked; if (S.box) { startAt('td', -9); go('td'); } syncUi(); }); $('#ngBtn').addEventListener('change', e => { setNight(e.target.checked); syncUi(); });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); startAt(...S.from); acUpdate(); syncUi(); });
sl('#hwSl', v => { S.hw = v; }); sl('#cwSl', v => { S.cw = v; }); sl('#fhSl', v => { S.fh = v; });
const JUMP = [['locs', -5, 'LOC*', 'captures the localizer', 'over', 4], ['gss', -5, 'G/S*', 'captures the glide path', 'side', 4], ['h1000', -4, '1,000 ft', 'stable, RVR still good', 'chase', 2], ['land', -4, 'LAND', 'about 400 ft', 'side', 1], ['h100', -3, '100 ft', 'alert height', 'side', 1], ['flare', -3, 'FLARE', 'about 40 ft', 'td', 0.5], ['idle', -1, 'THR IDLE, align', 'about 30 ft', 'chase', 0.5], ['rollout', -2, 'ROLL OUT', 'touchdown', 'over', 1], ['end', -6, 'Taxi speed', 'autopilots off', 'chase', 1]];
$('#evs').innerHTML = JUMP.map(([k, d, n, t], i) => `<button type="button" class="ev" data-i="${i}"><span></span><b>${n}</b><small>${t}</small></button>`).join('');
on('#evs [data-i]', d => { const [k, dt, , , v, r] = JUMP[+d.i]; S.box = false; S.rate = r; startAt(k, dt); go(v); });
$('#fBtns').innerHTML = Object.entries(FAULTS).map(([k, c]) => `<button type="button" data-f="${k}">${c.n}<small>${c.s}</small></button>`).join('');
const fromOf = f => (f === 'none' ? ['h200', -4] : f === 'flare' ? ['h100', -3] : f === 'roll' ? ['td', -4] : ['fault', -5]), viewOf = f => (f === 'roll' || f === 'bend' ? 'over' : f === 'flare' ? 'td' : 'side');
function setFault(f) { S.f = f; S.fh = FAULTS[f].fh || null; if (f !== 'ap1' && S.arch === 'mono') S.arch = 'dual'; S.cmp = f === 'none' ? 'none' : 'norm'; S.mon = ['aps', 'ra', 'loc', 'gs', 'bend'].includes(f); S.ah = f === 'ap1'; startAt(...fromOf(f)); go(viewOf(f)); }
on('#fBtns [data-f]', d => setFault(d.f)); on('#archF [data-a]', d => { S.arch = d.a; again(); }); on('#actSeg [data-a]', d => { S.act = d.a === '1'; again(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4];
function togglePlay() { if (S.mode === 'drill' && TR.over && S.t >= flEnd() - 1) { newCase(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01); S.rate = RATES[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); placeAc(-1); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openApp() { setNight(false); Object.assign(S, DEF); startAt('h1000', -4); S.rate = 2; go('over'); syncUi(); }
function openFail() { setNight(false); Object.assign(S, DEF, { rate: 1 }); setFault('ap1'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
const wtxt = (v, a, b) => (v ? Math.abs(v) + ' kt ' + (v > 0 ? a : b) : 'none');
function syncUi() {
  acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('.rvrSeg [data-r]', d => +d.r === S.rvr); pr('#archA [data-a]', d => d.a === S.arch); pr('#archF [data-a]', d => d.a === S.arch); pr('#fBtns [data-f]', d => d.f === S.f); pr('#actSeg [data-a]', d => (d.a === '1') === S.act); pr('#camSeg [data-v]', d => d.v === S.view);
  $('#hwSl').value = S.hw; setOut('#hwOut', wtxt(S.hw, 'headwind', 'tailwind')); $('#cwSl').value = S.cw; setOut('#cwOut', wtxt(S.cw, 'from the right', 'from the left')); $('#boxBtn').checked = S.box; $('#ngBtn').checked = S.night;
  const f = FAULTS[S.f], hb = $('#fhBox'); hb.hidden = !f.fh; if (f.fh) { const e = $('#fhSl'); e.min = f.lo; e.max = f.hi; e.value = S.fh || f.fh; setOut('#fhOut', fmt(S.fh || f.fh) + ' ft'); } $('#archBox').hidden = S.f !== 'ap1';
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#tSl').hidden = $('#tOut').hidden = S.mode !== 'show'; $('#tSl').max = flEnd(); $('#tSl').value = S.t;
  resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
const endTxt = r => (r.k === 'ga' ? [`Go-around at ${fmt(r.at)} ft`, 'y'] : r.crash ? ['Hits the ground', 'n'] : r.off ? ['Leaves the runway', 'n'] : r.hard ? ['Hard landing', 'n'] : r.take ? ['Lands, pilot steers', 'y'] : ['Lands and rolls out', 'y']);
function resTables() {
  if (S.mode !== 'show') return; const F = FL, r = result(F), P = F.P, c = CAPS[ARCH[S.arch].cap];
  if ($('#appTbl').offsetParent) { const lim = S.hw > 30 || S.hw < -10 || Math.abs(S.cw) > 20, sc = S.box ? scatStat() : null; setOut('#appTbl', tr('Display', c.n) + tr('Needs', `${c.t}, RVR ${c.rvr} m`) + tr('RVR', S.rvr >= c.rvr ? 'enough' : 'too low', S.rvr >= c.rvr ? 'y' : 'n') + tr('Wind', lim ? 'above the limit' : 'within limits', lim ? 'n' : 'y') + tr('Result', ...endTxt(r)) + (r.k === 'ga' ? '' : tr('Touchdown', `${fmt(r.td)} m, ${fmt(r.fpm)} ft/min`)) + (sc ? tr(`${sc.n} landings`, `${fmt(sc.lo)} to ${fmt(sc.hi)} m`) : ''));
    $$('#evs .ev').forEach((b, i) => { const p = P[JUMP[i][0]]; b.hidden = p === undefined; b.firstChild.textContent = p === undefined ? '' : (at(FL, p).ft - THR_FT < 3 ? 'ground' : fmt(Math.round((at(FL, p).ft - THR_FT) / 5) * 5)); b.classList.toggle('now', p !== undefined && S.t >= p && !JUMP.slice(i + 1).some(q => P[q[0]] !== undefined && S.t >= P[q[0]])); }); }
  if ($('#fTbl').offsetParent) { const al = S.f === 'none' ? 'nothing' : [P.light !== undefined ? 'red AUTOLAND light' : '', P.trip !== undefined ? 'triple click, ' + (S.f === 'ath' ? 'CAT 2' : 'CAT 3 SINGLE') : '', P.cav !== undefined && P.light === undefined ? 'autopilot alarm' : '', S.f === 'flare' ? 'FLARE missing' : '', S.f === 'roll' ? 'ROLL OUT missing' : ''].filter(Boolean).join(', ') || (S.arch === 'mono' ? 'no warning at all' : 'nothing, not needed'), need_ = P.due === undefined ? ['continue', 'y'] : F.dueK === 'ga' ? ['go around', 'n'] : ['take over by hand', 'n'];
    setOut('#fTbl', tr('The crew sees', al) + tr('Right action', ...need_) + (P.due !== undefined && !/AUTOLAND/.test(F.why) ? tr('Because', F.why) : '') + tr('What happens', ...endTxt(r)) + (r.k === 'ga' ? tr('Lowest height', r.touch ? 'wheels touch' : fmt(r.min) + ' ft', r.touch ? 'n' : 'y') : r.crash ? '' : tr('Touchdown', `${fmt(r.td)} m, ${fmt(r.fpm)} ft/min`, r.hard ? 'n' : 'y') + tr('Largest offset', `${Math.abs(r.ym).toFixed(0)} m`, Math.abs(r.ym) > 6 ? 'n' : 'y'))); }
}
function visibility() {
  let it = []; if (S.ac && far() && S.view !== 'top') { const P = FL.P, t = S.t; it = [[CP.ils, 'ILS']]; if (P.land <= t) it.push([CP.land, 'LAND']); if (P.flare <= t) it.push([CP.flare, 'Flare']); if (P.td <= t) it.push([CP.roll, 'Roll-out']); if (P.fault <= t && FL.S.some(r => r.t <= t && phase(r, FL) === 'lost')) it.push([CP.lost, 'No guidance']); if (P.ga <= t) it.push([CP.ga, 'Go-around']); it = it.slice(-4); }
  if (S.view === 'sys' && !S.quiz) it = [[SC[1], 'System 1']].concat(FL.o.arch === 'dual' ? [[SC[2], 'System 2']] : [], [[SC.bad, 'Failed']]);
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['LAND', 'about 400 ft'], ['AUTOLAND light', 'below 200 ft'], ['Alert height', '100 ft'], ['FLARE', 'about 40 ft'], ['THR IDLE, align', 'about 30 ft'], ['"Retard"', '10 ft'], ['Headwind', 'max 30 kt'], ['Crosswind', 'max 20 kt'], ['Tailwind', 'max 10 kt'], ['Touchdown', '60 to about 820 m'], ['Wheels', 'max 21 m off centre'], ['CAT 3 DUAL', 'no DH, RVR 75 m'], ['CAT 3 SINGLE', 'DH 50 ft']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
const ambF = new T.Color();
// Nebel: im Cockpit nach RVR (5 % Kontrast bei der Sichtweite), oben durch die Nebeldecke hinaus ins Klare. Von aussen nur leichter Dunst,
// damit man den Flug sieht.
let hazeV = '';
function haze() {
  const agl = (camera.position.y - THR_EL) / FTK, cab = inCab(S.view), kR = 1.73 / Math.max(0.05, FL.o.rvr / 1000), inF = S.low && cab ? 1 - sstep(520, 760, agl) : 0, k = S.low && cab ? lerp(0.02, kR, inF) : S.low && S.view === 'chase' && agl < 900 ? 0.28 : cab || S.view === 'chase' || S.view === 'td' || S.view === 'sys' ? 0.03 : 0.013;
  scene.fog.density += (k - scene.fog.density) * (S.play && hazeV === S.view + FL.o.rvr + S.night ? 0.25 : 1); hazeV = S.view + FL.o.rvr + S.night; LUX.uK.value = cab ? scene.fog.density : 0.05; skyU.uHazeC.value.set(TH.fog); skyU.uHaze.value = S.low && (cab || S.view === 'chase') && agl < 1200 ? 1 : 0; skyU.uHigh.value = 0.6; skyU.uFill.value = inF; ambF.set(TH.fog);
}

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, lastEv = 0;
function render(now) {
  const cab = inCab(S.view);
  if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } }
    else { followCam(); controls.update(); }
    const g = hAt(camera.position.x, camera.position.z) + 0.006; if (camera.position.y < g) camera.position.y = g;
  }
  scaleAc(); placeAc(0); if (cab) cabCams(); liveCockpit(S.ac); showFields(now); drawPaths(); drawSys(now); CU.step(); TREES.step(camera.position, window.ALAND_STOP); waterU.uT.value = now / 1000; haze();
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(S.view === 'td' && S.box ? controls.target : OWN.position)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); drawScreens(now); drawLamp(now); LUX.uN.value = isDark() || S.night || cab ? 1 : 0; postBegin(); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 1.0; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  postEnd(isDark() || S.night || S.view === 'sys', S.view === 'sys' ? 0.75 : isDark() || S.night ? 0.85 : 0.5);
  updLabels(); updCall(now);
}
function tick(now) {
  if (!window.ALAND_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate();
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(), ht = hudTitle(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', ht); if (S.mode === 'show') { $('#tSl').value = S.t; setOut('#tOut', fmt(Math.max(0, Math.round((S.ac.ft - THR_FT) / 10) * 10)) + ' ft'); }
    if (LES && LES.current >= 0) lesAfter(); visibility(); if (tab0 === 'app') { drawFlareChart(); if (S.box) resTables(); } if (tab0 === 'fail') drawLatChart(); if (tab0 === 'app' && !S.box && now - lastEv > 900) { lastEv = now; resTables(); }
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.03; camera.far = 400; camera.updateProjectionMatrix();
OWN.traverse(o => { if (o.isPointLight) { CKLIGHT.push(o); o.visible = inside; } });
postInit(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'train') trainOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'train') trainOn(); else if (n === 'app') openApp(); else if (n === 'fail') openFail(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { setNight(false); Object.assign(S, DEF); startAt('go', 4); S.rate = 4; go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { startAt('go', 4); S.rate = 4; go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
