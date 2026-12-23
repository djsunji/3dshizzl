// Start: Ablauf, Beschriftungen, Kameras, Werte oben rechts, Ansagen, Menüs «Receiver» und «Errors», Tageszeit, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0, evK = '';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { S.ac = place(S.scn, S, isFlight() ? S.t : 0); }
function events() {
  const st = S.scn === 'over' ? (RX.el > 90 - CONE ? 'in' : Math.abs(w180(RX.trb)) > 90 ? 'past' : '') : S.scn === 'out' ? (RX.off ? 'off' : '') : S.scn === 'storm' ? (strokeAt(S.t).v > 0.5 ? 'z' + strokeAt(S.t).n : evK.slice(5)) : '', k = S.scn + st; if (k === evK) return; const first = !evK || evK.slice(0, S.scn.length) !== S.scn; evK = k; if (first || S.quiz || S.find) return;
  if (st === 'in') say('red', 'Overhead', 'Needle unreliable: hold the heading'); else if (st === 'past') say('green', 'Station passage', 'Needle points to the tail'); else if (st === 'off') say('red', 'Ident gone', 'Station has failed, no flag'); else if (st[0] === 'z') say('amber', 'Lightning', 'Needle jumps to the storm', 1600);
}
function advance(dt) {
  const T1 = ENDT[S.scn]; if (S.t >= T1) { S.end = (S.end || 0) + dt; if (S.end > 3) { restart(); go(S.view); } return; }
  S.t += dt * (isFlight() ? S.rate : 1); acUpdate();
}
// Tageszeit: Himmel und Licht nur bei einem Wechsel neu bauen
let todK = ''; function setTod() { if (todK === S.tod) return; todK = S.tod; S.night = S.tod === 'night'; applyTheme(); }

/* ---------- Beschriftungen im Bild ---------- */
const near0 = v => ['stn', 'loop', 'ac'].includes(v), reg = () => isReg(), far = () => !near0(S.view), hid = () => acHidden(), SP = (x, y, z) => STG.localToWorld(V(x, y, z)), LP = (x, y, z) => LPG.localToWorld(V(x, y, z)), LR = (x, y, z) => LFR.localToWorld(V(x, y, z));
const lbA = label('A321neo', '', '#d6246e', () => OWN.position.clone().add(V(0, 0.2 * TYPES.a321.len * OWN.scale.x, 0)), () => far() && S.view !== 'chase' && !hid(), 1);
label('NDB WLD', '350 kHz', CGW, () => V(STN.x, antY() + 0.02, STN.z), () => far() && !reg(), 2);
label('Reflection', '', CBAD, () => MTP, () => far() && !reg() && S.echo && !inQuiz(), 3); label('Thunderstorm', '', '#8b5cf6', () => V(CBP.x, 10.4, CBP.z), () => far() && !reg() && S.storm, 3);
label('Cone', '40° to each side', CBAD, () => V(STN.x, VY + CONEH * 0.96, STN.z), () => far() && !reg() && S.cone, 3);
label('Antenna wires', '', '#c98a4b', () => SP(12, MH - 1.6, 0), () => S.view === 'stn', 1); label('Transmitter', '', '#64748b', () => SP(0, 3, 0), () => S.view === 'stn', 2); label('Mast', '24 m', CBAD, () => SP(-MD, MH, 0), () => S.view === 'stn', 2); label('Ground wires', 'buried', '#e8a35c', () => SP(9, 0.2, 9), () => S.view === 'stn', 4);
const lv = () => S.view === 'loop'; label('Loop antenna', '', '#e08a3c', () => LP(0, LCY - LW - 1.3, 0), lv, 1); label('Wave from the NDB', '', CGRN, () => { const d = dirT(LTO); return LP(d.x * 13, LCY + 1.6, d.z * 13); }, () => lv() && !S.pat, 2); label('Voltage', 'left and right side', CAMB, () => LR(LW + 0.45, 0.4, 0), () => lv() && !S.pat, 3); label('Difference', 'signal of the loop', '#94a3b8', () => LP(0, LCY + LW + 1.6, 0), () => lv() && !S.pat, 2); label('Sense antenna', '', CGRN, () => LP(0, 6.2, -2.6), () => lv() && S.sense, 2); label('Null', '', CNDL, () => LR(-0.6, 0, 0), () => lv() && S.sense && S.pat, 4);
const acv = () => S.view === 'ac'; label('ADF antenna', '', CNDL, () => ADFA.getWorldPosition(V(0, 0, 0)), () => acv() && S.aux === 'none', 3); label('Nose = 0°', '', '#64748b', () => { const d = dirT(S.ac.trk); return OWN.position.clone().add(V(d.x * RR0 * 1.05, 0.004, d.z * RR0 * 1.05)); }, acv, 4); label('Wave from the NDB', '', '#94a3b8', () => roseP(RX.tb, 1.5), acv, 2); label('Needle', '', CNDL, () => roseP(S.ac.trk + ND.a, 1.3), acv, 1);
const lbP = label('NDB PIN', '350 kHz', CGW, () => MST.position.clone().add(V(0, 1.3 * MST.scale.x, 0)), () => reg(), 2); label('NDB OCC, same frequency', '', CBAD, () => MSO.position.clone().add(V(0, 1.3 * MSO.scale.x, 0)), () => reg() && S.oth, 3);
label('Bay of Biscay', '', '#5b8db8', () => rpt(-190, -40, 0), () => reg() && S.view !== 'side' && !S.cst, 5); label('Pyrenees', '', '#8b7355', () => rpt(70, 165, 3), () => reg() && S.view !== 'side' && !S.oth, 5);
const dAz = k => { const s = SITES[S.site], b = brgT(s, S.ac), d = dirT(b); return [s.x + d.x * k, s.z + d.z * k]; }; label('D layer, 75 km', 'absorbs the wave', CAMB, () => rpt(...dAz(25), 75), () => reg() && LAYD.visible && S.view !== 'top', 3); label('E layer, 100 km', '', CSKY, () => rpt(...dAz(45), 101), () => reg() && S.sky && S.view !== 'top', 3);
const mid = (u, km) => { const s = SITES[S.site]; return rpt(lerp(s.x, S.ac.x, u), lerp(s.z, S.ac.z, u), km); }; label('Sky wave', '', CSKY, () => mid(0.72, 56), () => reg() && S.sky && S.tod !== 'day' && !inQuiz(), 2); label('Surface wave', '', CGW, () => mid(0.42, 2), () => reg() && S.sky && S.view === 'side' && !inQuiz(), 4);
label('You think you are here', '', CNDL, () => GHO.position.clone().add(V(camera.position.distanceTo(controls.target) * 0.09, 0, camera.position.distanceTo(controls.target) * 0.05)), () => reg() && GHO.visible && S.site !== 'cst' && dKm(plotPos(), S.ac) > 2, 1); label('Coast', '', CAMB, () => rpt(coastX(25), 25, 1), () => reg() && S.cst, 4);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['ac', 'Close up', 'Close'], ['stn', 'Station', 'Station'], ['loop', 'Loop', 'Loop']], viewOk = v => !reg() || ['over', 'side', 'top'].includes(v);
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches;
// Ausschnitt: Station und Flugzeug (oder der ganze Kreis) müssen zu sehen sein
function box(v) {
  const a = S.ac;
  if (reg()) { const s = SITES[S.site], ex = [[s.x, s.z], [a.x, a.z]]; if (S.oth) ex.push([OTH.x, OTH.z]); if (S.cst) ex.push([-62, 0], [22, 0]); if (S.cov && !S.oth && !S.find) { const m = rngSea(S.P) * NMK * 0.8; ex.push([s.x - Math.min(m, 210), s.z], [s.x, s.z - Math.min(m, 210)], [s.x + rngLand(S.P) * NMK, s.z + rngLand(S.P) * NMK]); } const X = ex.map(e => e[0]), Z = ex.map(e => e[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); let r = Math.max(5.5, Math.hypot(x1 - x0, z1 - z0) * 0.5 * RK * 1.12), y = 0; if (S.sky && v === 'side') { r = Math.max(8.4, r * 1.25); y = 4.2; } else if (S.sky && v === 'over') { r = Math.max(10, r); y = 3; } return { x: (x0 + x1) / 2 * RK, z: (z0 + z1) / 2 * RK, y, r }; }
  if (S.scn === 'over') return S.cone ? { x: STN.x, z: STN.z, y: 1.55, r: v === 'side' ? 6.6 : 6.6 } : { x: STN.x, z: STN.z, y: 0.8, r: 9 };
  if (S.scn === 'orbit') { const r = S.onm * NMK; return { x: STN.x, z: STN.z, y: v === 'side' ? 1 : 0.6, r: r * (v === 'top' ? 1.18 : auxOn() ? 1.3 : 1.08) }; }
  if (S.scn === 'turn') return { x: STN.x + 4, z: STN.z + 1.5, y: 0.6, r: 6.5 };
  if (S.scn === 'storm') return { x: 2.6, z: -5.6, y: v === 'side' ? 3.2 : 1.6, r: 12 }; if (S.scn === 'echo') return { x: -7.6, z: 1, y: 0.7, r: v === 'top' ? 10 : 8.6 }; if (S.scn === 'out') return { x: -6, z: 0.6, y: 0.5, r: 8 };
  const r = clamp(hDist(a) * 0.92, 3.4, 12); return { x: (STN.x + a.x) / 2, z: (STN.z + a.z) / 2, y: 0.5, r };
}
function anchor(v) { if (v === 'chase' || v === 'ac') return acPos(S.ac); if (v === 'stn') return V(STN.x, G0Y + 0.011, STN.z); if (v === 'loop') return V(LPOS.x, LPY + 0.0034, LPOS.z); const b = box(v); return V(b.x, (reg() ? 0 : THR_EL) + b.y, b.z); }
// Anzeigen links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, inst = S.inst && !S.quiz && !(S.find && !S.find.done), two = inst && auxOn(), k = c.p.distanceTo(c.t) * PX.k;
  const dx = clamp((two ? (ph ? 40 : 300) : 0) - hw, -260, 260) * 0.34, dy = !inst ? 0 : h * (two ? (ph ? (S.cst ? 0.2 : 0.15) : 0.08) : ph ? 0.09 : 0.06), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const up = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(up, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) { return id === 'chase' ? camPose0(id) : frameC(camPose0(id), id); }
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.25 / as), a = S.ac, t = anchor(id), two = S.inst && !S.quiz && !S.find && auxOn(), L = TYPES.a321.len;
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90), b = L * 3.8 * f; return { t: t.clone().add(V(d.x * L * 6, L * 0.1, d.z * L * 6)), p: t.clone().add(V(-d.x * b + n.x * b * 0.3, L * 1.15 * f, -d.z * b + n.z * b * 0.3)) }; }
  if (id === 'ac') { const d = dirT(a.trk), n = dirT(a.trk + 90), b = L * 3.1 * f * (two ? 1.25 : 1); return { t, p: t.clone().add(V(-d.x * b * 0.42 + n.x * b * 0.1, b * 0.9, -d.z * b * 0.42 + n.z * b * 0.1)) }; }
  if (id === 'stn') return { t, p: t.clone().add(V(0.42, 0.3, 1).normalize().multiplyScalar(0.098 * f)) };
  if (id === 'loop') { const q = S.pat ? V(-0.35, 0.95, 0.8) : V(-0.45, 0.42, 1); return { t, p: t.clone().add(q.normalize().multiplyScalar((S.pat ? 0.0205 : 0.0185) * f)) }; }
  const r = box(id).r * f * (two ? 1.3 : phone() ? 1.12 : 1);
  if (id === 'top') return { t, p: t.clone().add(V(0, r * 2.75, 0.02)) };
  if (reg() && id === 'side') { const b = brgT(SITES[S.site], a) + 90, d = dirT(b); return { t, p: t.clone().add(V(d.x, 0.13, d.z).normalize().multiplyScalar(r * 2.35)) }; }
  if (reg()) return { t, p: t.clone().add(V(0.05, S.sky ? 0.62 : 0.95, 0.85).normalize().multiplyScalar(r * 2.45)) };
  if (id === 'side') return { t, p: V(t.x - r * 0.1, t.y + r * 0.26, t.z + r * 2.2) };
  if (S.scn === 'storm') return { t, p: t.clone().add(V(-0.28, 0.42, 0.95).normalize().multiplyScalar(r * 2.4)) };
  return { t, p: t.clone().add(V(0.12, 0.62, 0.85).normalize().multiplyScalar(r * 2.5)) };
}
let tw = null, lastAnchor = null, lastTrk = 0, lastR = 0, lastReg = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const boxR = v => (v === 'over' || v === 'side' || v === 'top' ? box(v).r : 1);
function go(id, instant) {
  if (!viewOk(id)) id = 'over'; if (lastReg !== reg()) { instant = true; lastReg = reg(); } S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; lastR = boxR(id); camera.up.set(0, 1, 0); if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 }; visibility(); changed();
}
function followCam() {
  const an = anchor(S.view);
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; lastR = boxR(S.view); return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 1.6) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase' || S.view === 'ac') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  const r = boxR(S.view), k = r / (lastR || r); lastR = r; if (Math.abs(k - 1) > 1e-6) camera.position.sub(controls.target).multiplyScalar(k).add(controls.target);   // Ausschnitt wächst mit, der gewählte Zoom bleibt
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls) => `<tr><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const TITLE = { orbit: 'Circle around the NDB', probe: 'Held in place', over: 'Over the station', turn: 'Turning', echo: 'Past the mountains', storm: 'Past a thunderstorm', out: 'Towards the NDB', reg: 'South-west France' }, TODN = { day: 'day', dusk: 'dusk', night: 'night' };
function hudHtml() {
  const a = S.ac, e = errOf(); if (S.view === 'loop') { const v = S.sense ? cardV(S.lt) : Math.abs(loopV(S.lt)); return row('Loop turned by', Math.round(w360(S.lt)) + '°') + row('Signal', Math.round(v * 100) + ' %', v < 0.05 ? 'ok' : ''); }
  if (S.view === 'stn') return row('Frequency', '350 kHz') + row('Wavelength', '857 m') + row('Emission', S.em === 'a1a' ? 'N0N A1A' : 'N0N A2A');
  let h = row('Station, true', r3(RX.trb) + '° rel.') + row('Needle', r3(ND.a) + '° rel.', Math.abs(e) < 5 ? 'ok' : 'bad') + row('Error', Math.abs(e) < 0.05 ? '0°' : (e > 0 ? '+' : '−') + (Math.abs(e) < 9.95 ? Math.abs(e).toFixed(1) : Math.round(Math.abs(e))) + '°', Math.abs(e) < 5 ? 'ok' : 'bad');
  h += row('Distance', nmTxt(RX.d / NMK)); if (reg()) { h += row('Time', TODN[S.tod]) + row('Power', fmt(S.P) + ' W'); if (!S.cst) { const i = inRange(SITES[S.site], S.P, a.x, a.z); h += row('In range', i ? 'yes' : 'no', i ? 'ok' : 'bad'); } } else h += row('Heading', r3(magB(a.trk)) + '°'); if (S.cone) h += row('Elevation', Math.round(RX.el) + '°', RX.el > 90 - CONE ? 'bad' : 'ok'); if (S.cst) h += row('Altitude', fmt(a.ft) + ' ft'); if (a.bank) h += row('Bank', Math.round(Math.abs(a.bank)) + '°'); return h;
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } const f = $('#inst'), y = f.hidden ? 8 : f.offsetTop + f.offsetHeight + 8; if (callEl._y !== y) { callEl._y = y; callEl.style.top = y + 'px'; } }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }

/* ---------- Menüs «Receiver» und «Errors» ---------- */
$$('[data-k][data-x]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; act(k + ':' + b.dataset.x); }));
$$('#caseSeg button').forEach(b => b.addEventListener('click', () => openCase(b.dataset.c))); $$('#placeSeg button').forEach(b => b.addEventListener('click', () => openReceiver(b.dataset.p)));
const SLD = { '#brSl': ['#brOut', () => (reg() ? 'rbrg' : 'pbrg'), v => r3(v) + '°', 1], '#nmSl': ['#nmOut', () => (reg() ? 'rnm' : 'pnm'), v => v + ' NM', 1], '#hdSl': ['#hdOut', () => (reg() ? 'rhdg' : 'phdg'), v => r3(v) + '°'], '#ftSl': ['#ftOut', () => (reg() ? 'rft' : 'pft'), v => fmt(v) + ' ft'], '#ltSl': ['#ltOut', () => 'lt', v => v + '°'], '#enSl': ['#enOut', () => 'rnm', v => v + ' NM', 1], '#ebSl': ['#ebOut', () => 'rbrg', v => r3(v) + '°', 1], '#efSl': ['#efOut', () => 'rft', v => fmt(v) + ' ft'], '#ehSl': ['#ehOut', () => 'phdg', v => r3(v) + '°'], '#ekSl': ['#ekOut', () => 'pbank', v => v + '°'] };
for (const id in SLD) $(id).addEventListener('input', e => { S[SLD[id][1]()] = +e.target.value; acUpdate(); placeAc(); receive(-1); syncUi(); if (SLD[id][3]) { const c = camPose(S.view); if (['over', 'top', 'side'].includes(S.view) && !tw) { lastAnchor = anchor(S.view); lastR = boxR(S.view); camera.position.copy(c.p); controls.target.copy(c.t); } } });
for (const [id, k] of [['#wavBtn', 'waves'], ['#patBtn', 'pat'], ['#covBtn', 'cov'], ['#skyBtn', 'sky'], ['#senBtn', 'sense'], ['#eStorm', 'storm'], ['#eEcho', 'echo'], ['#eOth', 'oth']]) $(id).addEventListener('change', e => { S[k] = e.target.checked; if ((k === 'waves' || k === 'pat') && near0(S.view) && S.view !== 'loop') go('over'); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 6, 12];
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length] || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
let curPlace = 'near', curCase = 'night';
function openReceiver(p) { curPlace = p || curPlace; Object.assign(S, DEF, { near: { scn: 'probe', pbrg: 60, pnm: 5, phdg: 200 }, reg: { scn: 'reg', P: 400, rbrg: 100, rnm: 40 }, loop: { scn: 'probe', lt: 30, pat: true } }[curPlace]); restart(); go(curPlace === 'loop' ? 'loop' : 'over'); syncUi(); }
const CASES = { night: { scn: 'reg', P: 1600, rbrg: 100, rnm: 65, sky: true, cov: false, tod: 'night', aux: 'dist', view: 'side' }, oth: { scn: 'reg', P: 400, rbrg: 128, rnm: 72, oth: true }, coast: { scn: 'reg', P: 3600, rbrg: 345, rnm: 80, rft: 3000, cst: true, cov: false, aux: 'cst', view: 'top' }, mtn: { scn: 'echo', echo: true, waves: false, rate: 2 }, storm: { scn: 'storm', storm: true, waves: false, rate: 1, t0: 2 }, quad: { scn: 'probe', pbrg: 90, phdg: 225, qe: QE0, waves: false, aux: 'qe', view: 'ac' }, bank: { scn: 'probe', pbrg: 90, phdg: 225, pbank: 30, waves: false, aux: 'bank', view: 'ac' }, cone: { scn: 'over', cone: true, waves: false, view: 'side', t0: 45 } };
function openCase(k) { curCase = k; const c = CASES[k]; Object.assign(S, DEF, c); restart(); go(c.view || 'over'); syncUi(); }
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`, erC = e => (Math.abs(e) < 5 ? 'y' : 'n');
function tables() {
  const e = errOf(), base = () => tr('Needle error', (e > 0 ? '+' : '−') + Math.abs(e).toFixed(1) + '°', erC(e)) + tr('Null', nullTxt(RX.blur)[0], RX.blur < 0.06 ? 'y' : 'n');
  if (tab0 === 'receiver') setOut('#recTbl', S.view === 'loop' && curPlace === 'loop' ? tr('Loop alone', Math.round(Math.abs(loopV(S.lt)) * 100) + ' %') + tr('Loop + sense', Math.round(cardV(S.lt) * 100) + ' %') : tr('Magnetic heading', r3(magB(S.ac.trk)) + '°') + tr('+ relative bearing', r3(ND.a) + '°') + tr('= bearing to the NDB', r3(magB(S.ac.trk) + ND.a) + '°') + base());
  if (tab0 === 'errors') setOut('#errTbl', base() + ({ night: () => tr('Sky wave / surface wave', Math.round(RX.rho * 100) + ' %', RX.rho < 0.1 ? 'y' : 'n'), oth: () => tr('In range of PIN', inRange(SITES.pin, S.P, S.ac.x, S.ac.z) ? 'yes' : 'no'), coast: () => (RX.co ? tr('Angle to the coast', Math.round(RX.co.ang) + '°') + tr('Position too near by', lesVal('cshift')) : tr('Wave crosses the coast', 'no')), mtn: () => tr('Strength of the echo', S.echo ? Math.round(RX.rho * 100) + ' %' : 'none'), storm: () => tr('Lightning', strokeAt(S.t).v > 0.15 && S.storm ? 'now' : 'quiet'), quad: () => tr('Largest error', S.qe.toFixed(1) + '°'), bank: () => tr('Bank', Math.round(Math.abs(S.ac.bank)) + '°'), cone: () => tr('Elevation', Math.round(RX.el) + '°', RX.el > 90 - CONE ? 'n' : 'y') }[curCase] || (() => ''))());
}
function syncUi() {
  setTod(); acUpdate(); $$('[data-k][data-x]').forEach(b => b.setAttribute('aria-pressed', String(S[b.dataset.k]) === b.dataset.x)); $$('#caseSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === curCase)); $$('#placeSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === curPlace)); $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); b.hidden = !viewOk(b.dataset.v); });
  const R0 = reg(); { const n = $('#nmSl'); n.min = R0 ? 5 : 1; n.max = R0 ? 160 : 8; const f = $('#ftSl'); f.min = R0 ? 1000 : 4000; f.max = R0 ? 39000 : 12000; } for (const id in SLD) { const [o, k, t] = SLD[id]; $(id).value = S[k()]; setOut(o, t(S[k()])); }
  for (const [id, k] of [['#wavBtn', 'waves'], ['#patBtn', 'pat'], ['#covBtn', 'cov'], ['#skyBtn', 'sky'], ['#senBtn', 'sense'], ['#eStorm', 'storm'], ['#eEcho', 'echo'], ['#eOth', 'oth']]) $(id).checked = !!S[k]; $$('[data-place]').forEach(e => { e.hidden = !e.dataset.place.split(' ').includes(curPlace); }); $$('[data-case]').forEach(e => { e.hidden = !e.dataset.case.split(' ').includes(curCase); });
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#rateBtn').hidden = !isFlight(); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', S.view === 'loop' ? 'Loop antenna' : S.view === 'stn' ? 'NDB WLD' : TITLE[S.scn]);
  receive(-1); tables(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  const it = []; if (S.ac && !inQuiz()) {
    if (S.view === 'ac') it.push(['#ffffff', 'Wave from the NDB'], [CNDL, 'Needle']); else if (lv() || S.view === 'stn') { if (lv() && S.pat) it.push(...(S.sense ? [[CNDL, 'Loop + sense'], [CGRN, 'Sense alone']] : [[CGW, 'Loop, positive side'], [CAMB, 'Loop, negative side']])); }
    else if (reg()) { if (S.cov) it.push([CGW, 'Range of PIN']); else it.push([CGW, 'Surface wave']); if (S.oth) it.push([CBAD, 'Same frequency']); if (S.sky) it.push(S.tod === 'day' ? [CAMB, 'Sky wave, absorbed'] : [CSKY, 'Sky wave']); it.push([CNDL, S.cst ? 'Bearing and position line' : 'Needle']); }
    else { it.push(['#ffffff', 'Way of the wave'], [CNDL, 'Needle']); if (S.waves) it.push([CGW, 'Waves, 857 m apart']); if (S.echo) it.push([CBAD, 'Reflection']); if (S.storm) it.push(['#a78bfa', 'Static from lightning']); }
  }
  const lg = $('#legend'); lg.hidden = !it.length; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''));
}
function buildInfo() {
  $('#specs').innerHTML = [['Band (ICAO)', '190 to 1,750 kHz'], ['Polarisation', 'vertical'], ['Emission', 'N0N A1A or N0N A2A'], ['Ident tone', '1,020 or 400 Hz'], ['Range over sea', '≈ 3 √P'], ['Range over land', '≈ 2 √P'], ['Locator', '10 to 25 NM'], ['Accuracy by day', '±5°'], ['Protection ratio', '3 : 1, by day'], ['Night effect', 'beyond ≈ 70 NM land, 100 NM sea'], ['Coastal refraction', 'worst below 30°'], ['Quadrantal error', 'worst at 45° off nose or tail'], ['Overhead cone', '40° half angle'], ['Failure flag', 'none']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true;
}
let rsT = 0; window.addEventListener('resize', () => { resize(); clearTimeout(rsT); rsT = setTimeout(() => go(S.view, true), 150); });
function changed() { dirty = true; }
function haze() { const k = reg() ? 0.0015 : S.view === 'chase' ? 0.02 : S.view === 'top' ? 0.004 : 0.009; scene.fog.density += (k - scene.fog.density) * (reg() ? 1 : 0.12); skyU.uHazeC.value.set(TH.fog); }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); if (tw) { camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  } else { followCam(); controls.update(); }
  const R0 = reg(), gy = R0 ? 0.3 : hAt(camera.position.x, camera.position.z) + (S.view === 'stn' || lv() ? 0.0015 : 0.02); if (camera.position.y < gy) camera.position.y = gy;
  scaleAc(); placeAc(); showFields(); drawRegion(); drawTrail(); drawLines(); CU.step(); CB.step(); if (!R0) TREES.step(camera.position, window.NDB_STOP); waterU.uT.value = now / 1000; haze();
  { const nr = R0 ? 0.3 : clamp(Math.min(camera.position.y - hAt(camera.position.x, camera.position.z), camera.position.distanceTo(S.view === 'stn' || lv() ? anchor(S.view) : OWN.position)) * 0.05, 0.0004, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  renderer.render(scene, camera); updLabels(); updCall(now); drawInst(); if (S.find) drawFind();
}
function tick(now) {
  if (!window.NDB_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); WT += dt; spinFans(dt); } else acUpdate(); receive(S.play ? dt : 0); events(); placeStation(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (LES && LES.current >= 0) lesAfter(); if (tab0 === 'errors' || tab0 === 'receiver') tables(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 120; controls.minDistance = 0.008; camera.far = 400; camera.updateProjectionMatrix();
let tab0 = 'lessons';
acUpdate(); receive(-1); placeStation(0); buildLessons(); buildInfo(); setTod();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'find') findOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'find') { findStart(); if (FD.snd) toneOn(true); } else if (n === 'receiver') openReceiver(); else if (n === 'errors') openCase(curCase); else if (LES && LES.current >= 0) setupLesson(LES.current); else { Object.assign(S, DEF); restart(); go('over'); syncUi(); }
  changed();
}, onLayout: resize });
if (LES.current < 0 && tab0 === 'lessons') { restart(); go('over', true); }
syncUi(); showScore(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
