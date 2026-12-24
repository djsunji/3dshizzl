// Start: Ablauf, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menü «Bearing», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, evT = -1;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { if (S.scn === 'game') { const a = S.gm.a; S.ac = { x: a.x, z: a.z, ft: a.ft, h: a.h, bank: a.bank, trk: a.trk, gs: a.gs }; return; } S.t = isFlight() ? Math.max(0, S.t) : 0; S.ac = place(S.scn, S, S.t); }
let losK = null;
function events() {
  if (S.quiz || S.game) { evT = S.t; return; } const F = flNow(); if (F) { for (const e of F.EV) if (e.t > evT && e.t <= S.t) say(e.c, e.s, e.b, 5500); evT = S.t; }
  if (S.scn === 'low') { const k = losOk(S.ac); if (losK !== null && k !== losK) say(k ? 'green' : 'red', 'Line of sight', k ? 'The station hears you' : 'Mountain in the way'); losK = k; } else losK = null;
}
function advance(dt) {
  if (S.scn === 'game') { gameStep(dt * S.rate); acUpdate(); return; }
  if (isFlight() && S.t >= endT(S.scn, S)) { S.end = (S.end || 0) + dt; if (S.end > 4) { restart(); go(S.view); } return; }
  if (isFlight()) S.t = Math.min(endT(S.scn, S), S.t + dt * S.rate); acUpdate();
}

/* ---------- Beschriftungen im Bild ---------- */
const nah = () => S.view === 'stn', out = () => !inCab(S.view), far = () => out() && !nah() && S.view !== 'obv', hid = () => acHidden();
// über dem Flugzeug, in der Karte nördlich davon, damit das Schild es nicht verdeckt
const over = (g, len) => { const k = len * g.scale.x; return g.position.clone().add(S.view === 'top' ? V(0, 0, -0.75 * k) : V(0, 0.2 * k, 0)); };
label('Cessna 172', '', '#d6246e', () => over(OWN, TYPES.c172.len), () => far() && S.view !== 'chase' && !hid(), 1);
label('A321neo', '', CVAR, () => over(OTH, TYPES.a321.len), () => far() && S.view !== 'chase' && OTH.visible, 2);
label('Waldau VDF', '', CSIG, () => SP(0, 14, 0), () => out() && !nah(), 2);
DFS.slice(1).forEach((s, i) => label(s.n + ' VDF', '', CSIG, () => V(s.x, hAt(s.x, s.z) + 0.6, s.z), () => far() && S.fix > i + 1 && !hid(), 3));
label('Wind turbine', '', CBAD, () => V(WTG.position.x, WTG.position.y + 0.19, WTG.position.z), () => out() && !nah() && S.obst === 'turbine', 2);
label('Hangars', '', CBAD, () => V(OBST.hangar.x, FLOOR + 0.02, OBST.hangar.z), () => out() && !nah() && S.obst === 'hangar', 2);
const arcOn = () => far() && S.arc && !hid(), aTip = (f, k) => { const A = arcPts(); return A.P(f(A), A.R * k); };
label('Magnetic north', '', '#64748b', () => aTip(A => A.n0, 1.35), () => arcOn() && codeN(S.q) > 0, 2); label('True north', '', CBAD, () => aTip(A => A.n0, 1.35), () => arcOn() && !codeN(S.q), 2);
const lbQ = label('Angle', '', '#eab308', () => aTip(A => A.n0 + A.v * 0.5, 1), arcOn, 1);
label('No bearing', 'overhead', CBAD, () => V(STN.x, VY + CONEH * 0.96, STN.z), () => far() && S.cone, 2);
label('Wanted line', 'QDM 267', CWNT, () => { const d = dirT(90); return V(STN.x + d.x * 5, Y(S.hft), STN.z); }, () => far() && S.scn === 'icpt' && S.plan, 3);
const lbW = label('Wind', '', CWIND, () => WINDP.clone(), () => WARR.visible, 2);
const sR = () => nah() && S.ant === 'ring', sA = () => nah() && S.ant === 'adc';
label('Sampled antenna', '', CWNT, () => SP(GLO.position.x, GLO.position.y + 0.8, GLO.position.z), () => sR() && GLO.visible, 1); label('16 dipoles', '3 m circle', '#64748b', () => SP(-1.2, AH + 0.7, 1), () => sR() && !phone(), 3); label('Reference antenna', '', '#e4581f', () => SP(0, AH + 0.8, 0), () => sR() && !phone(), 2);
label('Pair north–south', '', CWNT, () => SP(0, AH + 0.75, -ADC_D / 2), () => sA(), 1); label('Pair east–west', '', CVAR, () => SP(ADC_D / 2 + 0.3, AH + 0.2, 0), () => sA(), 2); label('Sense antenna', '', '#e4581f', () => SP(-0.15, AH - 0.45, 0.1), () => sA() && S.sense, 3);
function syncLabels() { const t = UP[S.q] + ' ' + r3(RX.tc[S.q]); if (lbQ._t !== t) { lbQ._t = t; setLabel(lbQ, t, ''); } const w = r3(S.wd) + '° / ' + S.wk + ' kt'; if (lbW._t !== w) { lbW._t = w; setLabel(lbW, 'Wind', w); } }
// Windpfeil neben dem Weg
const WARR = arrow(CWIND, 1); scene.add(WARR); const WINDP = V(0, 0, 0); WARR.traverse(o => { o.raycast = () => {}; if (o.material) { o.material.depthTest = false; o.material.transparent = true; } o.renderOrder = 10; });
function drawWind() {
  const on = far() && isFlight() && S.wk > 0 && S.scn !== 'low' && S.view !== 'chase' && !S.quiz; WARR.visible = on; if (!on) return; const b = box(S.view), d = dirT(S.wd + 180), L = b.r * 0.32, c = V(b.x + b.r * 0.2, Y(S.hft) + 0.2, b.z - b.r * 0.46), k = L * 0.03; WARR.scale.setScalar(1); const u = V(d.x, 0, d.z); c.addScaledVector(u, -L / 2);
  WARR.position.copy(c); WARR.quaternion.setFromUnitVectors(V(0, 1, 0), u); const { sh, hd } = WARR.userData; sh.scale.set(k, L * 0.75, k); sh.position.y = L * 0.375; hd.scale.set(k, L * 0.25 / 6, k); hd.position.y = L * 0.875; WINDP.copy(c).addScaledVector(u, L * 0.5).add(V(L * 0.12, 0, 0));
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['stn', 'Antenna', 'Antenna']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// Punkte, die in Übersicht, Seite und Karte zu sehen sein müssen: Station und der ganze Weg
function box(v) {
  const a = S.ac, R = hDist(a), y = clamp(Y(a.ft) - THR_EL, 0.4, 1.6) * 0.6;
  if (S.scn === 'game') { const G = S.gm; if (S.game && S.game.done) { let x0 = STN.x, x1 = STN.x, z0 = STN.z, z1 = STN.z; for (const p of G.P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: 0.8, r: Math.max(6, Math.max(x1 - x0, (z1 - z0) * 1.3) * 0.62) }; } return { x: STN.x + 6, z: STN.z - 3, y: 0.8, r: 14 }; }
  if (S.scn === 'low') return { x: (STN.x + a.x) / 2, z: (STN.z + a.z) / 2 + 0.6, y: 0.8, r: Math.max(8, R * 0.62) };
  if (S.scn === 'over') return S.cone ? { x: STN.x, z: STN.z, y: 1.3, r: v === 'side' ? 4 : 5 } : { x: STN.x, z: STN.z, y: 0.8, r: 9 };
  if (isFlight()) { const b = flight(S.scn, S).box; return { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, y: y, r: Math.max(5, Math.max(b.x1 - b.x0, (b.z1 - b.z0) * 1.35) * 0.53) }; }
  if (S.fix > 1) return { x: S.fix > 2 ? 9.5 : 8, z: S.fix > 2 ? -10.5 : -12.5, y: 0.6, r: S.fix > 2 ? 23 : 17 };
  if (S.oth) { const o = OTHA(); return { x: (STN.x + a.x + o.x) / 3, z: (STN.z + a.z + o.z) / 3, y: 0.8, r: Math.max(8, S.on * 1.35) }; }
  const k = S.arc ? 0.95 : 0.72, r = clamp(R * k, 3.2, 15); return { x: (STN.x + a.x) / 2, z: (STN.z + a.z) / 2, y: v === 'side' ? 0.9 : 0.5, r };
}
function anchor(v) { if (v === 'chase' || inCab(v)) return apos(); if (v === 'stn') return V(STN.x, antY(), STN.z); const b = box(v); return V(b.x, THR_EL + b.y, b.z); }
// Anzeigen links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche (nach unten, bei zwei Anzeigen auch nach rechts)
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, inst = S.inst && !S.quiz, two = inst && auxOn(), k = c.p.distanceTo(c.t) * PX.k;
  const flat = id === 'top' && isFlight();   // Karte eines Flugs: der flache, breite Weg liegt unter den Anzeigen und braucht die ganze Breite
  const near = ph && id === 'stn';
  const dx = flat ? 0 : clamp((two ? (near ? 150 : ph ? 40 : 300) : 0) - hw, -260, 260) * 0.34, dy = !inst ? 0 : h * (two ? (near ? 0.17 : ph ? 0.15 : 0.08) : ph ? 0.09 : 0.06), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const up = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(up, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
// Punkte, die im freien Teil des Bildes liegen müssen; reicht der Abstand nicht, geht die Kamera weiter weg
function mustSee() {
  const a = S.ac, st = V(STN.x, THR_EL, STN.z), P = [st]; if (S.scn === 'game') { if (S.game && S.game.done) for (const p of S.gm.P) if (!P.length || Math.hypot(p[0] - P[P.length - 1].x, p[1] - P[P.length - 1].z) > 2) P.push(V(p[0], Y(p[2]), p[1])); if (S.game && S.game.done) P.push(apos()); return P; }
  if (S.scn === 'low' || S.scn === 'over') return [];
  if (isFlight()) { const b = flight(S.scn, S).box, y = Y(S.hft); for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) P.push(V(x, y, z)); return P; }
  P.push(apos()); if (S.oth) { const o = OTHA(); P.push(V(o.x, Y(o.ft), o.z)); } for (let i = 1; i < S.fix; i++) P.push(V(DFS[i].x, THR_EL, DFS[i].z)); return P;
}
const FITC = new T.PerspectiveCamera();
function camPose(id) {
  if (id === 'chase' || inCab(id)) return camPose0(id); const c = frameC(camPose0(id), id); if (id === 'stn') return c;
  const P = mustSee(), h = stage.clientHeight || 1, w = stage.clientWidth || 1, mx = 1 - 90 / w, lo = -1 + (phone() ? 130 : 170) / h, hi = 1 - 90 / h; FITC.fov = camera.fov; FITC.aspect = camera.aspect; FITC.updateProjectionMatrix();
  const ins = $('#inst'), iv = S.inst && !S.quiz && !ins.hidden, ix = iv ? (ins.offsetLeft + ins.offsetWidth) / w * 2 - 1 : -2, hd = $('#hud'), hb = phone() && S.fix > 1 && hd.offsetParent ? hd.offsetTop + hd.offsetHeight : 0, full = hb > 0, iy = iv || full ? 1 - Math.max(iv ? ins.offsetTop + ins.offsetHeight : 0, hb) / h * 2 : 2; let g = null;   // full: Standort-Lektion am Handy, dort zählt auch die Karte mit den Werten. g: im Bild, aber ein Punkt liegt noch hinter den Anzeigen
  for (let i = 0; i < 16; i++) {
    FITC.position.copy(c.p); FITC.lookAt(c.t); FITC.updateMatrixWorld(); const Q = P.map(p => p.clone().project(FITC)), low = Math.min(...Q.map(q => q.y)), H = Q.filter(q => (full || q.x < ix + 0.06) && q.y > iy - 0.08);
    if (Q.every(q => Math.abs(q.x) < mx && q.y > lo && q.y < hi)) { if (!H.length) return c; if (!g) g = { p: c.p.clone(), t: c.t.clone() }; }
    // zuerst das Bild nach unten schieben, solange unten Platz ist, erst dann weiter weg
    const room = low - lo; if (H.length && room > 0.02) { const up = V(0, 1, 0).applyQuaternion(FITC.quaternion).multiplyScalar(Math.min(room, Math.max(...H.map(q => q.y)) - iy + 0.1) * c.p.distanceTo(c.t) * Math.tan(camera.fov * DEG / 2)); c.p.add(up); c.t.add(up); }
    else c.p.sub(c.t).multiplyScalar(1.09).add(c.t);
  }
  if (g) { c.p.copy(g.p); c.t.copy(g.t); } return c;
}
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id);
  if (id === 'chase') { const L = TYPES.c172.len, d = dirT(a.h), n = dirT(a.h + 90), b = L * 3.8 * f; return { t: t.clone().add(V(d.x * L * 6, L * 0.1, d.z * L * 6)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, L * 1.15 * f, -d.z * b + n.z * b * 0.3)) }; }
  if (inCab(id)) { const d = dirT(a.h), hx = TYPES.c172.len * 0.1, e = V(a.x + d.x * hx, Y(a.ft) + 0.002, a.z + d.z * hx); return { p: e, t: e.clone().add(V(d.x * 2, -2 * Math.tan(5 * DEG), d.z * 2)) }; }
  if (id === 'stn' && S.ant === 'ring' && !S.quiz && !auxOn()) { const c = V(STN.x + 0.0012, antY() - 0.0032, STN.z); return { t: c, p: c.clone().add(V(-0.42, 0.42, 1).normalize().multiplyScalar(0.0165 * f)) }; }   // ohne Kurve: der ganze Platz mit Haus und Zaun
  if (id === 'stn') { const w = (S.ant === 'ring' ? (phone() ? 0.0075 : 0.0086) : 0.0034) * f * (phone() && S.inst && !S.quiz && auxOn() ? 1.2 : 1), c = V(STN.x, antY() - (S.ant === 'ring' ? 0.0006 : 0.0001), STN.z); return { t: c, p: c.clone().add(V(-0.35, 0.62, 1).normalize().multiplyScalar(w)) }; }
  const two = S.inst && !S.quiz && auxOn(), r = box(id).r * f * (two && !(id === 'top' && isFlight()) ? 1.32 : phone() ? 1.12 : 1);
  if (id === 'side') return { t, p: V(t.x - r * 0.1, t.y + r * 0.26, t.z + r * 2.2) };
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.75, 0.02)) };
  if (S.scn === 'low') return { t, p: t.clone().add(V(0.75, 0.9, 0.3).normalize().multiplyScalar(r * 2.6)) };
  return { t, p: t.clone().add(V(0.12, 0.52, 0.88).normalize().multiplyScalar(r * 2.5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
function go(id, instant) {
  S.view = id; controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.h; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.h; lastR = boxR(S.view); return; }
  if (inCab(S.view)) { const c = camPose0(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); camera.rotateZ(-S.ac.bank * DEG); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { const dh = w180(S.ac.h - lastTrk) * DEG; lastTrk = S.ac.h; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = { home: 'Homing', hold: 'Heading held', track: 'Tracking', brk: 'Bracketing', icpt: 'Interception', over: 'Over the station', vdf: 'VDF approach', qgh: 'QGH approach', low: 'Along the mountains', probe: 'Cessna 172', game: 'Your flight' };
function hudHtml() {
  const a = S.ac, sil = RX.flag === 'idle' && !flNow(), sig = !RX.flag; let h = '';
  h += row('True ' + UP[S.q], r3(RX.tc[S.q]) + '°'); if (!flNow()) h += row('Measured', sig ? r3(RX.c[S.q]) + '°' : sil ? 'silent' : 'none', sig && Math.abs(RX.err) < 1 || sil ? 'ok' : 'bad');
  if (Math.abs(RX.err) > 0.4 && sig && !flNow()) h += row('Error', Math.abs(RX.err).toFixed(1) + '°', 'bad'); if (moving()) h += row('Heading', r3(a.h - VAR) + '°') + row('Track', r3(a.trk - VAR) + '°'); if (S.scn !== 'low' && moving()) h += row('Wind', S.wk ? r3(S.wd) + '° / ' + S.wk + ' kt' : 'calm');
  h += row('Distance', (hDist(a) / NMK).toFixed(1) + ' NM') + row('Altitude', fmt(Math.round(a.ft / 10) * 10) + ' ft'); if (S.cone) h += row('Elevation', Math.round(RX.el) + '°', RX.el > NOBRG ? 'bad' : 'ok'); return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menü «Bearing» ---------- */
const on = (sel, k) => $$(sel).forEach(b => b.addEventListener('click', () => act(k + ':' + b.dataset.x)));
on('#antSeg button', 'ant'); on('#qSeg button', 'q'); on('#auxSeg button', 'aux'); on('#obsSeg button', 'obst'); on('#clsSeg button', 'cls');
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); acUpdate(); placeAc(); receive(); syncUi(); });
sl('#brSl', v => { S.pbrg = v; }); sl('#nmSl', v => { S.pnm = v; }); sl('#ftSl', v => { S.pft = v; }); sl('#hdSl', v => { S.phdg = v; }); sl('#bkSl', v => { S.pbank = v; });
$('#brSl').addEventListener('change', () => go(S.view)); $('#nmSl').addEventListener('change', () => go(S.view));
const SW = [['#txBtn', 'tx'], ['#arcBtn', 'arc'], ['#othBtn', 'oth'], ['#snBtn', 'sense'], ['#wavBtn', 'waves']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; acUpdate(); receive(); if (k === 'oth' || k === 'arc') go(S.view === 'stn' ? 'over' : S.view); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 6, 12, 30];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length] || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openBearing() { Object.assign(S, DEF, { arc: true, pbrg: 57, pnm: 7 }); restart(); go('over'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function tables() {
  if (tab0 !== 'bearing' || S.scn !== 'probe') return; const no = RX.flag, v = q => (no ? 'none' : r3(RX.c[q]) + '°'), e = Math.abs(RX.err);
  setOut('#brgTbl', tr('QDM · magnetic, to', v('qdm')) + tr('QDR · magnetic, from', v('qdr')) + tr('QUJ · true, to', v('quj')) + tr('QTE · true, from', v('qte')) + tr('Error', no ? 'none' : e.toFixed(1) + '°', no ? '' : e > 5 ? 'n' : 'y') + tr('Class', no ? 'none' : RX.cls + (RX.cls === 'D' ? '' : ' (±' + CLS[RX.cls] + '°)')) + tr('Elevation', Math.round(RX.el) + '°', RX.el > NOBRG ? 'n' : ''));
  setOut('#brgWhy', RX.flag === 'los' ? 'A mountain is in the way. Climb.' : RX.flag === 'cone' ? 'You are overhead: no bearing.' : RX.flag === 'idle' ? 'The transmit button is released.' : S.oth ? 'Two aircraft transmit at once.' : S.pbank > 40 ? 'Steep turn: weak upright signal.' : S.obst !== 'none' ? 'An echo disturbs the bearing.' : 'Clean signal.');
}
let uiK = '';
function syncUi() {
  acUpdate(); const pr = (s, v) => $$(s).forEach(b => b.setAttribute('aria-pressed', b.dataset.x === v));
  pr('#antSeg button', S.ant); pr('#qSeg button', S.q); pr('#auxSeg button', S.aux); pr('#obsSeg button', S.obst); pr('#clsSeg button', S.cls); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const rg = (id, o, v, t) => { $(id).value = v; setOut(o, t); }; rg('#brSl', '#brOut', S.pbrg, 'QDR ' + r3(S.pbrg) + '°'); rg('#nmSl', '#nmOut', S.pnm, S.pnm.toFixed(1) + ' NM'); rg('#ftSl', '#ftOut', S.pft, fmt(S.pft) + ' ft'); rg('#hdSl', '#hdOut', S.phdg, r3(S.phdg) + '°'); rg('#bkSl', '#bkOut', S.pbank, S.pbank + '°'); for (const [id, k] of SW) $(id).checked = !!S[k]; $('#snRow').hidden = S.ant !== 'adc';
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#rateBtn').hidden = !moving(); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', TITLE[S.scn]);
  receive(); tables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  const it = []; if (S.ac && out() && !S.quiz && !S.game) {
    if (nah()) { if (S.ant === 'ring') it.push([CWNT, 'Running towards the wave: higher'], [CVAR, 'Running away: lower']); else it.push([CWNT, 'Pair north–south'], [CVAR, 'Pair east–west']); it.push([CSIG, 'Radio wave, 2.5 m long']); }
    else { if (S.waves && !isFlight()) it.push([CSIG, 'Your transmission']); if (S.oth) it.push([CVAR, 'Second aircraft']); if (S.obst !== 'none') it.push([CBAD, 'Echo'], [CBRG, 'Measured bearing']); if (S.fix > 1) it.push([CBRG, 'Bearings']); if (S.cls && S.fix < 2) it.push([CBRG, 'Accuracy of class ' + S.cls]); if (S.fld === 'los') it.push([CWNT, 'Station hears you'], [CBAD, 'Hidden by terrain']); if (isFlight() && S.scn !== 'low') { it.push(['#d6246e', 'Path flown']); if (S.plan) it.push([CWNT, 'Wanted line']); if (S.rep) it.push(['#ffffff', 'Nose at each call']); } }
  }
  const lg = $('#legend'); lg.hidden = !it.length; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Band', '118 to 137 MHz (voice)'], ['Emergency', '121.5 MHz'], ['Polarisation', 'vertical'], ['QDM · QDR', 'magnetic, to · from'], ['QUJ · QTE', 'true, to · from'], ['Class A · B · C', '±2° · ±5° · ±10°'], ['Position A · B · C', '5 · 20 · 50 NM'], ['Range (NM)', '1.23 × (√h1 + √h2)'], ['Overhead', '"no bearing"'], ['VDF approach', 'pilot interprets'], ['QGH', 'controller interprets']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
let rsT = 0; window.addEventListener('resize', () => { resize(); clearTimeout(rsT); rsT = setTimeout(() => go(S.view, true), 150); });
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
function haze() { const k = inCab(S.view) || S.view === 'chase' ? 0.02 : S.view === 'top' ? 0.004 : 0.0125; scene.fog.density += (k - scene.fog.density) * 0.12; skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); if (!inCab(S.view)) controls.update(); }
  const g = hAt(camera.position.x, camera.position.z) + (nah() ? 0.0025 : 0.02); if (!inCab(S.view) && camera.position.y < g) camera.position.y = g;
  scaleAc(); placeAc(); showFields(); drawTrail(); drawLines(); drawWind(); { const k = S.view === 'top' ? 1.6 : 1; DFM.forEach(g => g.scale.setScalar(clamp(camera.position.distanceTo(g.position) * 0.03, 1, 3) * k)); } placeBeacon(); CU.step(); TREES.step(camera.position, window.VDF_STOP); waterU.uT.value = now / 1000; haze();
  { const fp = nah() ? anchor('stn') : OWN.position, nr = clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), inCab(S.view) ? 9 : camera.position.distanceTo(fp)) * 0.05, 0.0002, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  syncLabels(); renderer.render(scene, camera); updLabels(); updCall(now); drawInst();
}
function tick(now) {
  if (!window.VDF_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); if (!S.hold) WT += dt * TAU / 6; spinFans(dt); } else acUpdate(); receive(); events(); placeStation(S.play ? dt : 0); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); tables(); if (S.game) gameShow(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 90; controls.minDistance = 0.002; camera.far = 400; camera.updateProjectionMatrix();
let tab0 = 'lessons';
acUpdate(); receive(); placeStation(0); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'home') gameOff(); if (n === tab0) return; tab0 = n; hush(); S.play = true;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'home') gameStart(); else if (n === 'bearing') openBearing(); else if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); restart(); go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { restart(); go('over', true); }
syncUi(); showScore(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
