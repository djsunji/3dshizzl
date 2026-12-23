// Start: Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Approach» und «Go-around», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); S.gh = FG ? at(FG, Math.min(S.t, FG.end)) : null; S.low = !!FL.o.fog; S.ceil = FL.o.fog || 1500; }
// Ansagen: Tore, Schritte des Durchstartens, Folgen
let EV = [];
function buildEvents() {
  const F = FL, P = F.P, L = [], o = F.o, add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }, tr = S.mode !== 'show', nm = f => (f.length > 2 ? f.length + ' points fail' : f.map(c => c.n).join(', '));
  if (!F.live) for (const h of [1000, 500]) if (P['h' + h] !== undefined) { const f = gate(F, h), soft = h === 1000 && !(S.imc || o.imc); add(P['h' + h], tr ? '' : f.length ? (soft ? 'amber' : 'red') : 'green', fmt(h) + ' ft', tr ? 'Stable?' : f.length ? (soft ? 'Not yet stable: ' : 'Unstable: ') + nm(f) : 'Stable'); }
  if (o.fog && P.h200 !== undefined && P.ga !== P.h200) add(P.h200, 'red', 'Decision altitude', 'No runway in sight');
  const g = F.g || {}; if (P.ga !== undefined && !F.live) { add(P.ga, 'blue', 'Pilot flying', g.stop ? 'Go around (lever stops short)' : 'Go around, flaps'); if (g.stop || g.late) add(P.toga, 'blue', 'Pilot flying', 'TOGA'); if (P.flap !== undefined) add(P.flap, g.flaps === 'zero' ? 'red' : 'blue', 'Pilot monitoring', g.flaps === 'zero' ? 'Flaps lever at 0!' : 'Flaps 3'); add(P.pos, 'green', 'Pilot monitoring', 'Positive climb'); add(P.gear, 'blue', 'Pilot flying', 'Gear up'); add(P.push, 'red', 'Pilot flying', 'Pushes the nose down'); }
  add(P.touch, 'amber', 'Runway', 'The wheels touch'); add(P.prot, 'red', 'Warning', 'Angle of attack at the limit'); add(P.turn, 'red', 'Pilot flying', 'Turns before the MAPt'); add(P.clb, 'blue', 'Pilot flying', 'Levers to climb'); add(P.alt, 'green', 'Autopilot', '4,000 ft');
  if (P.td !== undefined && !tr) { const l = landing(F); if (F.tdx > THR27.x) add(P.td, 'red', 'Ground', 'Hit the ground before the runway'); else { add(P.td, l.left < 700 ? 'red' : 'green', 'Touchdown', fmt(l.td) + ' m, ' + l.kt + ' kt'); add(P.end === undefined ? undefined : P.end - 1, l.left < 700 ? 'red' : 'green', 'Stopped', leftTxt(l.left).replace(/ m$/, ' m left').replace(/^none, (.*) over$/, '$1 beyond the runway')); } }
  EV = L.sort((a, b) => a.t - b.t);
}
flHooks.push(buildEvents);
function events() { for (const e of EV) if (e.t > S.evT && e.t <= S.t) say(e.k, e.s, e.b, 4500); S.evT = S.t; }
function advance(dt) {
  if (S.mode === 'drill') { drillRun(dt * S.rate); acUpdate(); return; }
  if (S.t >= flEnd() - 0.01) { if (S.mode === 'decide') { landed(); return; } S.hold = (S.hold || 0) + dt; if (S.hold > 3) { startAt(...S.from); go(S.view); } return; }
  if (S.mode === 'decide' && !TR.over && (S.ac.ph === 'roll' && S.t > (FL.P.td || 0) + 3)) landed();
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Beschriftungen im Bild ---------- */
const far = () => !inCab(S.view) && S.mode !== 'decide' && !S.quiz, up = (o, k) => o.position.clone().add(V(0, 0.022 * o.scale.x * k, 0));
const cmpOn = () => far() && !!S.gh && GHOST && GHOST.visible;
const LN = () => (S.cmp === 'cont' ? ['Goes around', 'Continues'] : S.cmp === 'two' ? ['One engine', 'Two engines'] : S.stop ? ['Lever stopped short', 'TOGA at once'] : S.push ? ['Follows the feeling', 'Follows the display'] : S.flp !== 'one' ? ['Other flaps', 'One step'] : S.pit ? ['Other pitch', '15° and SRS'] : S.late ? ['Late thrust', 'By the book'] : ['This go-around', 'By the book']);
const lbA = label('A321neo', '', COWN, () => up(OWN, 0.6), () => cmpOn(), 1), lbG = label('By the book', '', CGA, () => up(GHOST, 0.6), () => cmpOn(), 1);
for (const G of GATES) label(fmt(G.h) + ' ft', '', '#64748b', () => G.P[1].clone().lerp(G.P[2], 0.5), () => far() && S.gates && (S.view !== 'gate' || S.gt === G.h), 2);
label('± 1 dot', '', COK, () => { const x = THR27.x + 4.6; return V(x, GPY(x, 1), GPZ(x, S.view === 'top' ? 1 : 0)); }, () => far() && S.tube && !S.ac.ga && S.view !== 'gate' && S.view !== 'side' && S.ac.x > THR27.x + 5.4, 3);
label('DA 1,600 ft', '', '#f59e0b', () => V(xAt(DA), GPY(xAt(DA), 0) + 0.02, 0), () => far() && DAF.visible, 2);
label('Touchdown', '', '#64748b', () => V(FL.tdx, THR_EL + 0.004, FL.S[0].z * 0), () => far() && FL.P.td !== undefined && S.t > FL.P.td && S.view !== 'chase', 2);
label('On the runway', '', '#f59e0b', () => V(BLOCK.position.x, FLOOR + 0.014, 0), () => far() && !!FL.o.block, 2);
const oisL = (t, x, c) => label(t, '', c, () => V(x, Y(oisFt(x)), S.view === 'side' ? 0 : 0.2), () => far() && S.ois && S.view !== 'chase', 2);
oisL('Initial', (xAt(DA) + SOCX) / 2, '#f59e0b'); oisL('Intermediate', (SOCX + FINX) / 2 - 1, '#f97316'); oisL('Final', FINX - 2.6, '#a855f7'); oisL('SOC', SOCX, '#64748b');
label('2.5 % surface', '', '#f97316', () => V(FINX + 1.8, Y(oisFt(FINX + 1.8)), 0), () => far() && S.ois && S.view !== 'chase', 3);
label('Missed approach track', '', '#64748b', () => { const r = REF.S.find(q => q.x < XTURN + 1.2); return V(r.x, Y(r.ft), r.z); }, () => far() && S.ois && S.view === 'top', 3);
label('MAPt', '', '#64748b', () => V(xAt(DA), GPY(xAt(DA), 0), 0), () => far() && S.ois && S.view !== 'chase', 2);
function syncLabels() { const n = LN(); setLabel(lbA, n[0], ''); setLabel(lbG, n[1], ''); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['pilot', 'Pilot', 'Pilot'], ['lev', 'Levers', 'Levers'], ['gate', 'Gate', 'Gate'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Bildmitte und halbe Breite (km) für Übersicht, Seite und Karte
function box(v) {
  const a = S.ac, g = S.gh; if (S.ois) { const x0 = Math.min(a.x, FINX - 3.2), x1 = Math.max(xAt(DA) + 0.6, a.x), n = a.nav ? a.z * 0.5 : 0; return { x: (x0 + x1) / 2, z: n, y: 0.35, r: (x1 - x0) * 0.66 + Math.abs(n) * 1.3 }; }
  const X = [a.x], Yy = [a.ft - THR_FT]; if (g) { X.push(g.x); Yy.push(g.ft - THR_FT); } if (a.ga) { X.push(at(FL, FL.P.ga).x); if (!a.nav) X.push(Math.min(...X) - 0.5); } else if (!(S.ga !== null && FL.P.ga !== undefined)) X.push(THR27.x - 0.35); else X.push(at(FL, FL.P.ga).x - 0.5);
  const lo = Math.min(...X), hi = Math.max(...X), h = Math.max(...Yy) * FTK, land = a.ph === 'roll', n = a.nav ? a.z * 0.6 : a.z * 0.3; return { x: (lo + hi) / 2, z: n, y: h * 0.5, r: Math.max((hi - lo) * 0.72 + Math.abs(n) * 0.4, h * 1.5, v === 'side' ? (S.ga !== null ? 0.42 : 0.55) : land ? 0.9 : 0.8) };
}
const gateOf = () => GATES.find(g => g.h === S.gt) || GATES[0];
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'gate') { const g = gateOf(); return V(g.x, GPY(g.x, 0), 0); } const b = box(v); return V(b.x, THR_EL + b.y, b.z); }
// Anzeige links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const w = stage.clientWidth, h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.inst && !S.quiz ? 200 : 0) - hw) * 0.4, dy = S.quiz ? 0 : h * (ph ? 0.12 : id === 'chase' || id === 'gate' ? 0.05 : 0.08), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id), id);
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase' || inCab(id)) { const d = dirT(a.trk), n = dirT(a.trk + 90), b = 0.15 * f, s = S.felt ? 0.8 : 0.42; return { t: t.clone().add(V(d.x * 0.02, 0.001, d.z * 0.02)), p: t.clone().add(V(-d.x * b + n.x * b * s, 0.034 * f, -d.z * b + n.z * b * s)) }; }
  if (id === 'gate') { const g = gateOf(), r = Math.max(0.42, Math.abs(g.P[2].z) * 2.6) * f; return { t: t.clone().add(V(0.05, 0, 0)), p: t.clone().add(V(-0.8, 0.12, 0.62).normalize().multiplyScalar(r * 1.25)) }; }
  const r = box(id).r * f;
  if (id === 'side') return { t, p: V(t.x + r * 0.12, t.y + r * 0.22, t.z - r * 2.1) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.2, 0.02)) };
  return { t, p: t.clone().add(V(0.5, 0.5, 0.72).normalize().multiplyScalar(r * 2.3)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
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
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TICK = '<i class="tk y">✓</i>', CROSS = '<i class="tk n">✕</i>';
const SHORT = { path: 'Path', loc: 'LOC', spd: 'Speed', vs: 'Sink', cfg: 'Config', thr: 'Thrust', att: 'Bank', chk: 'Checks' }, nam = c => `<span class="w">${c.n}</span><span class="s">${SHORT[c.k]}</span>`;
function hudHtml() {
  const a = S.ac, agl = a.ft - THR_FT, o = FL.o; let h = '';
  if (S.mode === 'decide' && !S.shown) return checks(a, o).map(c => row(nam(c), c.v)).join('') + row('Height', fmt(Math.round(agl / 10) * 10) + ' ft');
  if (a.ga || S.mode === 'drill') { const g = S.gh && GHOST && GHOST.visible && S.cmp !== 'cont' ? S.gh : null, lost = a.ga ? FL.gaFt - Math.min(...FL.S.filter(r => r.ga && r.t <= S.t + 0.05).map(r => r.ft)) : 0;
    return row('Height', fmt(agl < 200 ? agl : Math.round(agl / 10) * 10) + ' ft') + row('Speed', Math.round(a.kt) + ' kt', a.kt < cfg(a.conf, 'vls') - 8 || a.kt > cfg(Math.max(a.conf, a.confT), 'vfe') ? 'bad' : 'ok') + row('Climb', fmt(Math.round(a.vs / 50) * 50) + ' ft/min', a.vs < -50 && a.ga && S.t - (FL.P.ga || 0) > 4 ? 'bad' : 'ok') + row('Pitch', Math.round(a.pitch) + '°') + row('Thrust N1', Math.round(a.n1 * 100) + ' %') + row('Flaps', CF[Math.round(a.conf)].n, 0, 1) + row('Gear', a.gear > 0.98 ? 'down' : a.gear < 0.02 ? 'up' : 'moving', 0, 1) + (a.ga ? row('Height lost', fmt(lost) + ' ft', lost > 100 ? 'bad' : 'ok') : ''); }
  if (a.ph === 'roll') { const l = landing(FL); return row('Speed', Math.round(a.kt) + ' kt') + row('Touchdown at', fmt(l.td) + ' m') + row('Touchdown speed', l.kt + ' kt', l.kt > 150 ? 'bad' : 'ok') + row('Left at stop', leftTxt(l.left), l.left < 700 ? 'bad' : 'ok'); }
  const C_ = checks(a, o); return C_.map(c => `<tr><td>${c.ok ? TICK : CROSS}${nam(c)}</td><td class="${c.ok ? 'ok' : 'bad'}">${c.v}</td></tr>`).join('');
}
function hudTitle() { const a = S.ac, agl = fmt(Math.round((a.ft - THR_FT) / 10) * 10) + ' ft'; if (S.mode === 'decide' && !S.shown) return 'Your approach'; if (a.ga || S.mode === 'drill') return a.ga ? 'Go-around' : 'Approach'; if (a.ph === 'roll') return 'Landing roll'; const n = checks(a, FL.o).filter(c => !c.ok).length; return n ? `Not stable · ${agl}` : `Stable · ${agl}`; }
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Approach» und «Go-around» ---------- */
$('#scBtns').innerHTML = Object.entries(SCN).map(([k, c]) => `<button type="button" data-s="${k}"${k === 'fog' ? ' class="wide"' : ''}>${c.n}<small>${c.s}</small></button>`).join('');
$$('#scBtns [data-s]').forEach(b => b.addEventListener('click', () => { act('scn:' + b.dataset.s + '|from:h1000,-10'); }));
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
on('#imcSeg [data-i]', d => { S.imc = d.i === '1'; FL_KEY = ''; }); on('#gtJump [data-j]', d => { startAt(...d.j.split(',').map((v, i) => (i ? +v : v))); go(S.view); });
// Eigener Anflug: Fahrt, Höhe über dem Gleitweg, Wind und Ort der letzten Klappenstufe bei 5.9 NM Start
const CU0 = { nm: 5.9, v0: 165, h0: 0, hw: 5, fl: 4.4 };
function custom() { const c = S.cuv; const f = c.fl; S.scn = 'good'; S.cu = { nm: c.nm, v0: c.v0, h0: c.h0, hw: c.hw, vsMax: c.h0 > 250 ? 1700 : 1200, cf: [[9, c.v0 > 190 ? 1 : 2], [Math.min(5.4, f + 1.4), 3], [f + 0.5, 4], [f, 5]], gear: Math.min(5.9, f + 1.2), chk: 6 }; }
S.cuv = Object.assign({}, CU0);
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); const m = S.from; startAt(...m); acUpdate(); syncUi(); });
sl('#v0Sl', v => { S.cuv.v0 = v; custom(); }); sl('#h0Sl', v => { S.cuv.h0 = v; custom(); }); sl('#hwSl', v => { S.cuv.hw = v; custom(); }); sl('#flSl', v => { S.cuv.fl = v; custom(); });
const gaH = v => Math.round(v < 10 ? 5 + v * 9.5 : 100 + (v - 10) * 45);                 // Regler fein nahe am Boden
sl('#gaSl', v => { S.ga = gaH(v); }); const gaSet = (sel, k, f) => on(sel, d => { S[k] = f(d); startAt(...S.from); go(S.view); });
gaSet('#engSeg [data-e]', 'eng', d => { S.cmp = d.e === '1' ? 'two' : 'norm'; return +d.e; }); gaSet('#pitSeg [data-p]', 'pit', d => +d.p); gaSet('#flpSeg [data-f]', 'flp', d => d.f);
on('#thrSeg [data-t]', d => { S.late = d.t === 'late' ? 4 : 0; S.stop = d.t === 'stop'; startAt(...S.from); go(S.view); });
$('#grBtn').addEventListener('change', e => { S.gr = e.target.checked; startAt(...S.from); syncUi(); }); $('#pushBtn').addEventListener('change', e => { S.push = e.target.checked ? 9 : 0; startAt(...S.from); syncUi(); }); $('#oisBtn').addEventListener('change', e => { S.ois = e.target.checked; S.tube = !S.ois; go(S.ois ? 'side' : S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4];
function togglePlay() { if (S.mode === 'drill' && TR.over) { newDrill(); return; } if (S.mode === 'decide' && TR.over && !S.play && S.t >= flEnd() - 1) { newCase(); return; } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01); S.rate = RATES[i < 0 ? 0 : i]; if (S.mode === 'drill') S.rate = Math.min(1, S.rate); syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value; S.evT = S.t; S.play = false; acUpdate(); placeAc(-1); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openApp() { S.cuv = Object.assign({}, CU0); setNight(false); Object.assign(S, DEF, { scn: 'rush' }); startAt('h1000', -10); go('side'); syncUi(); }
function openGa() { setNight(false); Object.assign(S, DEF, { ga: 200, cmp: 'norm', rate: 1 }); startAt('ga', -4); go('side'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function syncUi() {
  acUpdate(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#scBtns [data-s]', d => !S.cu && d.s === S.scn); pr('#imcSeg [data-i]', d => (d.i === '1') === !!FL.o.imc); pr('#camSeg [data-v]', d => d.v === S.view); pr('#engSeg [data-e]', d => +d.e === S.eng); pr('#pitSeg [data-p]', d => +d.p === S.pit); pr('#flpSeg [data-f]', d => d.f === S.flp); pr('#thrSeg [data-t]', d => d.t === (S.stop ? 'stop' : S.late ? 'late' : 'now'));
  const c = S.cuv; $('#v0Sl').value = c.v0; setOut('#v0Out', c.v0 + ' kt'); $('#h0Sl').value = c.h0; setOut('#h0Out', c.h0 ? '+ ' + fmt(c.h0) + ' ft' : 'on the path'); $('#hwSl').value = c.hw; setOut('#hwOut', c.hw ? Math.abs(c.hw) + ' kt ' + (c.hw > 0 ? 'headwind' : 'tailwind') : 'calm'); $('#flSl').value = c.fl; setOut('#flOut', c.fl.toFixed(1) + ' NM out');
  if (S.ga !== null) { let v = S.ga <= 100 ? (S.ga - 5) / 9.5 : 10 + (S.ga - 100) / 45; $('#gaSl').value = v; setOut('#gaOut', fmt(S.ga) + ' ft'); } $('#grBtn').checked = S.gr; $('#pushBtn').checked = !!S.push; $('#oisBtn').checked = S.ois;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#tSl').hidden = $('#tOut').hidden = S.mode !== 'show'; $('#tSl').max = flEnd(); $('#tSl').value = S.t;
  resTables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function resTables() {
  if (S.mode !== 'show') return; const G = h => { const f = gate(FL, h); return f === null ? ['not reached', ''] : f.length ? [f.map(c => c.n).join(', '), 'n'] : ['stable', 'y']; };
  if ($('#appTbl').offsetParent) { const a = G(1000), b = G(500), l = landing(FL), d = due(FL); setOut('#appTbl', tr('At 1,000 ft', ...a) + tr('At 500 ft', ...b) + tr('Go-around', d ? 'due at ' + fmt(Math.round((at(FL, d.t).ft - THR_FT) / 10) * 10) + ' ft' : 'not needed', d ? 'n' : 'y') + (l ? (l.td < 0 ? tr('If continued', 'ground contact ' + fmt(-l.td) + ' m short', 'n') : tr('If continued, touchdown', fmt(l.td) + ' m at ' + l.kt + ' kt', l.td > 900 || l.kt > 152 ? 'n' : 'y') + tr('Runway left at the stop', leftTxt(l.left), l.left < 700 ? 'n' : 'y')) : '')); }
  if ($('#gaTbl').offsetParent && FL.P.ga !== undefined) { const r = goRes(FL), q = FG && FG.P.ga !== undefined ? goRes(FG) : null, c = (f, k) => f(r[k]) + (q ? ` <small>${f(q[k])}</small>` : ''); setOut('#gaTbl', `<tr><td></td><td>this one <small>${S.cmp === 'two' ? 'two engines' : 'by the book'}</small></td></tr>` + tr('Height lost', c(v => fmt(v) + ' ft', 'loss'), r.loss > 100 ? 'n' : 'y') + tr('Lowest height', r.touch ? 'wheels touch' : c(v => fmt(v) + ' ft', 'min'), r.touch ? 'n' : 'y') + tr('Slowest speed', c(v => Math.round(v) + ' kt', 'vmin'), r.vmin < 131 ? 'n' : 'y') + tr('400 ft higher after', c(v => (v ? Math.round(v) + ' s' : 'never'), 't400')) + tr('Climb gradient', c(pct, 'grad'), r.grad < 2.5 ? 'n' : 'y')); }
}
function visibility() {
  const it = []; if (S.ac && far() && S.view !== 'gate' && S.view !== 'top') { if (S.t < (FL.P.ga ?? 1e9) && !S.ois) it.push([COK, 'Stable'], [CBAD, 'Not stable']); if (S.ga !== null && !S.ois) it.push([CGA, 'Go-around']); if (S.felt) it.push(['#94a3b8', 'Weight'], ['#f59e0b', 'Acceleration'], ['#ff3b5c', 'What you feel']); }
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Gate in IMC', '1,000 ft'], ['Gate in VMC', '500 ft'], ['Circling, wings level', '300 ft'], ['ILS', '± 1 dot'], ['Speed', 'VREF to VREF + 20'], ['Sink rate', 'max 1,000 ft/min'], ['3° path', 'GS × 5 ft/min'], ['Pitch A320 family', '15°, one engine 12.5°'], ['Missed approach', '2.5 %'], ['Clearance intermediate', '30 m'], ['Clearance final', '50 m'], ['Approach climb twin', '2.1 %'], ['Landing climb', '3.2 %'], ['Last chance', 'before reverse']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
const ambF = new T.Color();
function haze() {
  const agl = (camera.position.y - THR_EL) / FTK, near = inCab(S.view) || S.view === 'chase', inC = S.low && near ? sstep(S.ceil - 25, S.ceil + 60, agl) * (1 - sstep(S.ceil + 1000, S.ceil + 1200, agl)) : 0;
  const k = inC > 0 ? lerp(0.35, 7, inC) : S.low && near && agl < S.ceil ? 0.35 : near ? 0.02 : 0.013; scene.fog.density += (k - scene.fog.density) * (S.play ? 0.2 : 1); skyU.uHazeC.value.set(TH.fog); skyU.uHaze.value = S.low && near && agl < S.ceil + 1100 ? 1 : 0; skyU.uHigh.value = 0.6;
  if (skyU.uFill) skyU.uFill.value = inC; ambF.set(TH.fog);
}

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  const cab = inCab(S.view);
  if (!cab) {
    if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } }
    else { followCam(); controls.update(); }
    const g = hAt(camera.position.x, camera.position.z) + 0.006; if (camera.position.y < g) camera.position.y = g;
  }
  scaleAc(); placeAc(0); if (cab) cabCams(); liveCockpit(S.ac); showFields(); drawPaths(now); CU.step(); TREES.step(camera.position, window.STAB_STOP); waterU.uT.value = now / 1000; haze();
  { const nr = cab ? 0.012 : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(S.view === 'gate' ? controls.target : OWN.position)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); drawScreens(now); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updCall(now);
}
function tick(now) {
  if (!window.STAB_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); placeAc(dt * S.rate); } else acUpdate();
  if (S.play) spinFans(dt); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(), ht = hudTitle(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', ht); if (S.mode === 'show') { $('#tSl').value = S.t; setOut('#tOut', fmt(Math.max(0, Math.round((S.ac.ft - THR_FT) / 10) * 10)) + ' ft'); }
    if (LES && LES.current >= 0) lesAfter(); visibility(); if (tab0 === 'app') drawAppChart(); if (tab0 === 'ga') drawGaChart();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.03; camera.far = 400; camera.updateProjectionMatrix();
acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'train') trainOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'train') trainOn(); else if (n === 'app') openApp(); else if (n === 'ga') openGa(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { setNight(false); Object.assign(S, DEF); startAt('h1000', -30); go('chase'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { startAt('h1000', -30); go('chase', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
