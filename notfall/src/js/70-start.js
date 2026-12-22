// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Grafiken, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; recompute(); applyMode(); buildViews(); S.play = !!play; runAll(S.t, 0);
  const L = VIEWS[m].map(v => v[0]); go(L.includes(view) || EXTRA[view] ? view : L[0]); changed(); syncUi();
}
// neu rechnen nach einer Änderung; t null: Zeit behalten
function restart(t) { recompute(); applyMode(); if (t !== null) S.t = Math.min(t, R.T); S.play = true; runAll(S.t, 0); if (REGO[S.view]) go(S.view); changed(); syncUi(); if (LES) LES.refresh(); }
const REGO = { all: 1, aisle: 1, fire: 1, raft: 1, side: 1, chase: 1, high: 1, door: 1, over: 1 };
let recT = 0; const soon = t => { clearTimeout(recT); recT = setTimeout(() => restart(t), 140); };

/* ---------- Kameras ---------- */
const VIEWS = {
  smoke: [['all', 'Cabin', 'Cabin'], ['fire', 'At the fire', 'Fire'], ['aisle', 'In the aisle', 'Aisle'], ['floor', 'On the floor', 'Floor'], ['deck', 'Flight deck', 'Deck']],
  evac: [['over', 'Overview', 'All'], ['left', 'Left side', 'Left'], ['right', 'Right side', 'Right'], ['door', 'At a slide', 'Slide'], ['high', 'From above', 'Above']],
  ditch: [['chase', 'Behind', 'Behind'], ['side', 'From the side', 'Side'], ['low', 'At the water', 'Water'], ['plan', 'From above', 'Above'], ['raft', 'Slide-raft', 'Raft']],
};
const EXTRA = { eq: 1, front: 1, rear: 1, over: 1 };
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
const doorView = () => (R.use && (R.use.find(e => e.id === '4R') || R.use.find(e => e.id === '1R') || R.use[0])) || NF.EXITS[1];
const raftView = () => R.v.rafts.find(e => e.id === '1R') || R.v.rafts[0];
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.25 : 1, 1.25 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === 0 ? 1 : f)) }), W = (X, y, z) => P(X, y, z), c = ACF.position;
  if (S.mode === 'smoke') { const s = NF.SRC[S.src], dir = S.src === 'galley' ? 1 : -1;
    if (id === 'fire') return far(W(s.X + dir * 0.55, 4.35, 0.2), W(s.X + dir * 1.4, 5.0, -4.6));
    if (id === 'aisle') return { t: W(s.X, 4.6, 0), p: W(s.X + dir * (S.src === 'bin' ? 6.2 : 8), 4.95, 0) , fov: 58 };
    if (id === 'floor') return { t: W(35.5, 3.95, 0), p: W(25.1, 3.92, 0), fov: 58 };
    if (id === 'deck') return far(W(3.5, 4.0, 0), W(1.9, 5.5, -4.6));
    if (id === 'front') return far(W(5.2, 4.3, 0.2), W(6.2, 5.3, -7)); if (id === 'rear') return far(W(35.2, 4.3, 0.2), W(33.6, 5.3, -7));
    if (id === 'eq') return far(W(20, 3.9, 0), W(20.5, 13, -44)); return dir > 0 ? far(W(12.5, 3.7, 0), W(2.5, 8.8, -14.5)) : far(W(s.X > 30 ? 28.5 : 20.5, 3.7, 0), W(s.X > 30 ? 38.5 : 30.5, 8.8, -14.5)); }
  if (S.mode === 'evac') { const sg = NF.FIRES[S.fire].z > 0 ? 1 : -1;
    if (id === 'left') return far(V(3, 2.5, -4), V(23, 10, -45)); if (id === 'right') return far(V(-2, 2.5, 4), V(18, 9, 44));
    if (id === 'door') { const e = doorView(); return far(V(e.x, 2.1, e.sd * 4.6), V(e.x + (e.x < 0 ? -7.5 : 7.5), 3.6, e.sd * 14)); }
    if (id === 'high') { const s = Math.sign(R.as.z || 1), n = phone() ? 0 : 20, ox = -0.92 * s * n, oz = 0.39 * n, tx = R.as.x * 0.42 + ox, tz = R.as.z * 0.42 + oz; return far(V(tx, 0, tz), V(tx - 42, 180, tz - 100 * s)); }
    return far(V(0, 2, 0), V(44, 27, sg * 46)); }
  const a = S.hdg * DEG, dx = Math.sin(a), dz = -Math.cos(a), rel = (x, y, z) => V(c.x + dx * x - dz * z, y, c.z + dz * x + dx * z), y = c.y;
  if (id === 'plan') return { t: V(0, 0, 0), p: V(0, 860 * f, 330 * f) };
  if (id === 'raft') { const e = raftView(), q = V(e.x - 1, 3, e.sd * 5).applyMatrix4(ACF.matrixWorld), r = rel(e.x + 13, 0, e.sd * 17); q.y = Math.max(q.y, y + 2.5); return far(V(q.x, q.y, q.z), V(r.x, y + 9.5, r.z)); }
  if (id === 'over') return far(rel(0, y + 3, 0), rel(-6, y + 42, 38));
  if (id === 'low') return far(rel(2, y + 3, 0), rel(38, Math.max(2.8, y + 3 - Math.min(ditchPos(S.t).h, 60) * 0.7), -34));
  if (id === 'side') return far(rel(-2, y + 3, 0), rel(-9, y + 12, -70)); return far(rel(6, y + 4, 0), rel(-54, y + 17, 17));
}
let tw = null; const FOLLOW = { chase: 1, side: 1, low: 1, over: 1, raft: 1 };
function go(id, instant) {
  S.view = id; const cab = S.mode === 'smoke', inner = id === 'aisle' || id === 'floor'; setSkin(cab && !inner); glassIn(cab && !inner); E.G.cabin.visible = true;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.maxDistance = S.mode === 'smoke' ? 120 : 1600; controls.maxPolarAngle = S.mode === 'smoke' ? Math.PI * 0.8 : Math.PI * 0.497;
  if (instant || inner || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100, c0: ACF.position.clone() };
  lastMode = S.mode; dirtyCam = true; if (LES) LES.refresh(); changed();
}
let lastMode = '', dirtyCam = true;

/* ---------- Beschriftungen ---------- */
const inS = () => S.mode === 'smoke', inE = () => S.mode === 'evac', inD = () => S.mode === 'ditch', cabV = () => S.view !== 'floor' && S.view !== 'eq';
label('Fire', '', C.fire, () => { const s = NF.SRC[S.src]; return P(s.X, s.y + 0.45, s.z); }, () => inS() && S.t > 60 && cabV() && !S.show, 1);
label('Fire crew', 'smoke hood, extinguisher', C.mag, () => PBE[0].position.clone().add(V(0, 0.35, 0)), () => inS() && PBE[0].visible && cabV(), 2);
label('Second crew member', 'equipment, stands by', C.mag, () => PBE[1].position.clone().add(V(0, 0.35, 0)), () => inS() && PBE[1].visible && S.view === 'fire', 3);
label('Interphone', 'reports to the flight deck', C.blue, () => P(PHX(), FLY + 2, -0.3), () => inS() && S.t >= 60 && S.view === 'all', 4);
label('Outflow valve', 'smoke leaves here', C.grey, () => P(36.2, 3.3, 0.9), () => inS() && S.view === 'all' && !S.show, 5);
label('Pilots', 'masks on, 100 %', C.blue, () => P(2.8, 5.3, 0), () => inS() && S.view === 'deck', 2);
label('Floor path marking', '', C.green, () => P(28.5, FLY + 0.05, 0.24), () => inS() && S.view === 'floor', 2);
label('Exit sign', '', C.green, () => P(35.5, FLY + 2.1, 0.42), () => inS() && S.view === 'floor', 3);
EQ.ext.forEach(q => label('Fire extinguisher', q.deck ? 'flight deck' : '', C.red, () => P(q.X, FLY + 1.3, q.z), () => inS() && !!S.show, 2));
EQ.axe.forEach(q => label('Crash axe', '', '#b8860b', () => P(q.X, FLY + 1.75, q.z), () => inS() && !!S.show, 3));
EQ.meg.forEach(q => label('Megaphone', '', C.grey, () => P(q.X, FLY + 1.95, q.z), () => inS() && !!S.show, 4));
label('Fire', '', C.fire, () => { const f = NF.FIRES[S.fire]; return V(f.x, 5.5, f.z); }, () => inE() && S.fire !== 'none' && S.view !== 'door', 1);
const WLB = label('Wind', '', C.wind, () => { const w = NF.windVec(S.from); return V(-w.x * 40, 1, -w.z * 40); }, () => inE() && EVS.wind.visible, 3);
label('Assembly point', 'upwind, 100 m', C.green, () => V(R.as.x, 2.5, R.as.z), () => inE(), 3);
const EXL = {}; NF.EXITS.forEach(e => { EXL[e.id] = label('Door ' + e.id, '', C.green, () => V(e.x, e.y + 2.4, e.sd * 2.2).applyMatrix4(ACF.matrixWorld), () => S.view !== 'high' && S.view !== 'plan' && (inE() ? (camera.position.z * e.sd > 0 || S.view === 'over') : inD() && S.t > NF.DT.STOP && onSide(e)), 4); });
function onSide(e) { v3.set(0, 0, e.sd).transformDirection(ACF.matrixWorld); return v3.dot(_w.copy(camera.position).sub(ACF.position)) > 0; }
const sg0 = (b, r) => V(Math.sin(b * DEG) * r, 4, -Math.cos(b * DEG) * r), planV = () => inD() && S.view === 'plan';
const SWL = label('Swell', '', C.swell, () => sg0(S.swFrom, 340), planV, 1), WDL = label('Wind', '', C.wind, () => sg0(S.windFrom, 345), () => planV() && S.wind > 2, 2), HDL = label('Heading', '', C.mag, () => sg0(S.hdg, 205), planV, 1); label('Secondary swell', '', '#7c5ce0', () => sg0(S.swFrom + 90, 340), () => planV() && S.sec, 3);
function dynLabels() {
  if (inE()) { setLabel(WLB, 'Wind', S.kt + ' kt'); for (const e of R.ex) setLabel(EXL[e.id], 'Door ' + e.id, e.why === 'fire' ? 'blocked by fire' : e.why === 'smoke' ? 'blocked by smoke' : !e.use ? 'not used' : e.s.k === 'steep' ? 'slide very steep' : e.s.k === 'shallow' ? 'slide almost flat' : 'usable', e.why ? C.red : !e.use ? C.grey : e.s.k === 'ok' ? C.green : C.amber); }
  if (inD()) { setLabel(SWL, 'Swell', 'from ' + hdg3(S.swFrom) + ' · ' + S.swH + ' m'); setLabel(WDL, 'Wind', hdg3(S.windFrom) + ' / ' + S.wind + ' kt'); setLabel(HDL, 'Heading ' + hdg3(S.hdg), R.d.along ? 'along the swell' : R.d.into ? 'into the swell' : 'down the swell');
    for (const e of R.v.ex) { const ra = R.v.rafts.some(x => x.id === e.id), ai = R.v.aids.some(x => x.id === e.id && x.cnt); setLabel(EXL[e.id], ra ? 'Slide-raft ' + e.id : ai ? 'Slide ' + e.id : 'Closed ' + e.id, ra ? '' : ai ? 'as a flotation aid' : e.free <= 0.3 && e.raft ? 'sill below the water' : 'not needed', ra ? C.green : ai ? C.amber : e.raft ? C.red : C.grey); } }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  if (inS()) { const m = S.t / 60, a = R.at(m), z = a.z[6]; return row('Time', '+' + mmss(S.t)) + row('Fire', a.q < 0.01 ? (m > 1 ? 'out' : 'none') : Math.round(a.q * 100) + ' %', a.q > 0.4 ? 'bad' : '') + row('View, front rows', NF.vis(a.z[1]) >= 30 ? 'clear' : NF.vis(a.z[1]).toFixed(0) + ' m', NF.vis(a.z[1]) < 4 ? 'bad' : '') + row('View, aft rows', NF.vis(a.z[10]) >= 30 ? 'clear' : NF.vis(a.z[10]).toFixed(0) + ' m', NF.vis(a.z[10]) < 4 ? 'bad' : '') + row('Landing in', m < R.land ? mmss((R.land - m) * 60) : 'landed'); }
  if (inE()) { const te = S.t - NF.T0, out = R.pax.filter(p => te >= p.gnd).length; return row('Since command', te < 0 ? '–' : Math.floor(Math.min(te, isFinite(R.total) ? Math.max(R.total, 0) : te)) + ' s', te > 90 && out < NF.NPAX ? 'bad' : 'ok') + row('On the ground', out + ' of ' + NF.NPAX) + row('Doors used', R.use.length + ' of 8') + row('All out after', isFinite(R.total) ? Math.round(R.total) + ' s' : 'never', R.ok ? 'ok' : 'bad'); }
  const q = ditchPos(S.t), d = R.d, D = NF.DT, out = R.v.pax.filter(p => S.t >= p.out).length; if (S.t < D.STOP) return row('Height', q.h > 0.5 ? fmt(q.h / NF.FT / 10) * 10 + ' ft' : 'on the water') + row('Heading', hdg3(S.hdg)) + row('Ground speed', Math.round(S.t < D.TD ? d.gs : d.gs * (1 - (S.t - D.TD) / 10)) + ' kt') + row('Crosswind', Math.round(Math.abs(d.xw)) + ' kt', Math.abs(d.xw) > 25 ? 'bad' : '') + row('Vertical impact', (d.impact / NF.FT).toFixed(0) + ' ft/s', d.level === 'good' ? 'ok' : 'bad');
  return row('Out of the cabin', out + ' of ' + NF.NPAX) + row('Slide-rafts', R.v.rafts.length + ' of 4', R.v.rafts.length < 4 ? 'bad' : 'ok') + row('Aft door sills', R.v.ex[6].free > 0.15 ? Math.round(R.v.ex[6].free * 100) + ' cm above water' : 'under water', R.v.ex[6].free > 0.15 ? 'ok' : 'bad');
}
function updCall() { const e = evAt(S.t), h = S.show ? '' : `<small>${inS() ? '+' + mmss(e[0]) : inE() ? (e[0] >= NF.T0 ? '+' + Math.round(e[0] - NF.T0) + ' s' : 'Runway') : S.t < NF.DT.TD ? 'Approach' : 'On the water'}</small><b>${e[1]}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + e[3] : ''; } }

/* ---------- Reiter ---------- */
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const evl = id => setHtml(id, R.E.map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="t:${e[0]}"><span>${inE() ? (e[0] >= NF.T0 ? '+' + Math.round(e[0] - NF.T0) + ' s' : '') : mmss(e[0])}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''));
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function smChart() {
  const c = $('#smCv'), g = c.getContext('2d'), w = 640, h = 320, x0 = 44, x1 = 624, y0 = 282, y1 = 18, Tm = R.T / 60, X = m => x0 + m / Tm * (x1 - x0), Y = v => y0 - v * (y0 - y1); g.clearRect(0, 0, w, h); g.font = '600 18px ' + FONT; g.fillStyle = cssv('--ar-muted'); g.strokeStyle = cssv('--ar-border'); g.lineWidth = 1.5; g.textAlign = 'center';
  for (let m = 0; m <= Tm; m += 5) { g.beginPath(); g.moveTo(X(m), y0); g.lineTo(X(m), y1); g.stroke(); g.fillText(m + (m ? '' : ' min'), X(m) + (m ? 0 : 14), 306); }
  if (R.un !== null && R.un < Tm) { g.fillStyle = 'rgba(224,54,75,.13)'; g.fillRect(X(R.un), y1, x1 - X(R.un), y0 - y1); g.fillStyle = '#e0364b'; g.textAlign = 'left'; g.fillText(R.un < Tm - 5 ? 'not survivable' : '', X(R.un) + 8, y1 + 22); }
  const ln = (f, col) => { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 200; i++) { const m = i / 200 * Tm; g[i ? 'lineTo' : 'moveTo'](X(m), Y(Math.min(1, f(R.at(m))))); } g.stroke(); }; ln(a => a.m, '#7f8ea3'); ln(a => a.q, '#e8590c');
  g.setLineDash([7, 5]); g.strokeStyle = '#16a34a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(R.land), y0); g.lineTo(X(R.land), y1); g.stroke(); g.setLineDash([]); g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(X(S.t / 60), y0); g.lineTo(X(S.t / 60), y1); g.stroke();
}
function dial() {
  const c = $('#dial'), g = c.getContext('2d'), m = 330, r = 262, ang = b => (b - 90) * DEG; g.clearRect(0, 0, 660, 660); const p = (b, q) => [m + Math.cos(ang(b)) * q, m + Math.sin(ang(b)) * q];
  g.save(); g.beginPath(); g.arc(m, m, r, 0, TAU); g.fillStyle = isDark() ? '#0e3345' : '#cfe8f0'; g.fill(); g.clip(); g.translate(m, m); g.rotate(S.swFrom * DEG); const sp = 46; g.lineWidth = 5 + S.swH * 2; g.strokeStyle = isDark() ? '#3aa9c0' : '#7cc4d6'; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(-r, i * sp); g.lineTo(r, i * sp); g.stroke(); }
  if (S.sec) { g.rotate(Math.PI / 2); g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeStyle = '#7c5ce0'; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(-r, i * 30); g.lineTo(r, i * 30); g.stroke(); } g.setLineDash([]); } g.restore();
  g.strokeStyle = cssv('--ar-border'); g.lineWidth = 3; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke(); g.fillStyle = cssv('--ar-text'); g.font = '700 24px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let b = 0; b < 360; b += 30) { const q = p(b, r + 32); g.fillText(b % 90 ? String(b).padStart(3, '0') : 'NESW'[b / 90], q[0], q[1]); }
  const ar = (b0, q0, b1, q1, col, wd) => { const a = p(b0, q0), e = p(b1, q1), n = Math.atan2(e[1] - a[1], e[0] - a[0]); for (const [s, cc] of [[wd + 8, '#fff'], [wd, col]]) { g.strokeStyle = cc; g.fillStyle = cc; g.lineWidth = s; g.lineCap = 'round'; const hl = 30; g.beginPath(); g.moveTo(...a); g.lineTo(e[0] - Math.cos(n) * hl * 0.8, e[1] - Math.sin(n) * hl * 0.8); g.stroke(); const k = s > wd ? 6 : 0; g.beginPath(); g.moveTo(e[0] + Math.cos(n) * k, e[1] + Math.sin(n) * k); g.lineTo(e[0] - Math.cos(n) * (hl + k * 0.6) - Math.sin(n) * (17 + k), e[1] - Math.sin(n) * (hl + k * 0.6) + Math.cos(n) * (17 + k)); g.lineTo(e[0] - Math.cos(n) * (hl + k * 0.6) + Math.sin(n) * (17 + k), e[1] - Math.sin(n) * (hl + k * 0.6) - Math.cos(n) * (17 + k)); g.fill(); } g.lineCap = 'butt'; };
  ar(S.swFrom, r - 6, S.swFrom, r - 100, C.swell, 12); if (S.wind > 2) ar(S.windFrom, r - 6, S.windFrom, r - 36 - S.wind * 2.6, C.wind, 10);
  ar(S.hdg + 180, 120, S.hdg, 128, C.mag, 12);
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('smoke') && inS()) { smChart(); evl('#smEv'); setHtml('#smBig', box3(R.un === null ? 'never' : R.un.toFixed(0) + ' min', 'cabin no longer survivable', R.un !== null && R.un < R.land) + box3(R.land + ' min', 'on the ground') + box3(R.safe ? 'Survived' : 'Too late', 'with this reaction', !R.safe)); }
  if (vis('evac') && inE()) { evl('#evEv'); setHtml('#evBig', box3(isFinite(R.total) ? Math.round(R.total) + ' s' : '–', 'last passenger on the ground', !R.ok) + box3(R.use.length + ' of 8', 'doors open') + box3(R.ok ? 'Under 90 s' : 'Over 90 s', 'certification limit', !R.ok));
    const st = R.use.filter(e => e.s.k !== 'ok'); setHtml('#evNote', !R.use.length ? note('No door open', 'The passengers are trapped. Open at least one usable door.', C.red) : R.bad.length ? note('Wrong door open: ' + R.bad.map(e => e.id).join(', '), 'Fire or smoke outside. It comes into the cabin and people slide into it. Keep this door closed and send them to another exit.', C.red) : st.length ? note('Slides ' + st.map(e => e.id).join(', '), st.map(e => e.s.k).includes('steep') ? 'Very steep at the rear, almost flat at the front. Passengers leave more slowly there.' : 'Almost flat: passengers have to walk down.', C.amber) : note('Good choice', S.fire === 'none' ? 'No fire outside: every door can be used.' : 'All open doors are clear of fire and smoke.', C.green));
    setHtml('#exg', R.ex.map(e => `<button type="button" data-ex="${e.id}" aria-pressed="${e.use}" class="${e.why ? 'why ' : ''}${e.why && e.use ? 'bad' : ''}"><b>${e.id}</b><span>${e.why === 'fire' ? 'Fire outside' : e.why === 'smoke' ? 'Smoke outside' : 'Clear'}<br>${e.use ? e.cnt + ' passengers' : 'closed'} · slide ${Math.round(e.s.a)}°</span></button>`).join('')); }
  if (vis('ditch') && inD()) { dial(); evl('#diEv'); const d = R.d, w = Math.abs(diff(S.hdg, R.best)); setHtml('#diBig', box3((d.impact / NF.FT).toFixed(0) + ' ft/s', 'vertical impact', d.level !== 'good') + box3(Math.round(d.gs) + ' kt', 'ground speed') + box3(Math.round(Math.abs(d.xw)) + ' kt', 'crosswind', Math.abs(d.xw) > 25));
    const rel = d.along ? 'Along the swell' : d.into ? 'Into the swell' : 'Down the swell', best = w < 6; setHtml('#diNote', note(d.level === 'good' ? (best ? 'Best choice' : rel + ': smooth touchdown') : d.level === 'hard' ? rel + ': hard contact' : rel + ': the hull breaks', (d.along ? (d.hw >= 0 ? 'Flat water ahead and a headwind component of ' + Math.round(d.hw) + ' kt.' : 'Flat water ahead, but ' + Math.round(-d.hw) + ' kt of tailwind. The opposite heading is better.') : d.back ? 'Into the strong wind, on the back of the swell. Low ground speed limits the damage.' : d.into ? 'The aircraft runs into the rising face of the next swell.' : 'Faster than the swell, the aircraft runs into the back of the next one.') + (best ? '' : ' Recommended: ' + hdg3(R.best) + '.'), d.level === 'good' ? C.green : best ? C.amber : C.red)); }
}

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
segs('#srcSeg', v => act('src:' + v)); segs('#actSeg', v => act('act:' + v)); segs('#recSeg', v => act('rec:' + v)); segs('#fireSeg', v => act('fire:' + v)); segs('#gearSeg', v => act('gear:' + v)); segs('#openSeg', v => act('open:' + v));
const sl = (id, f, t) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); soon(t); });
sl('#divSl', v => { S.div = v; }, null); sl('#fromSl', v => { S.from = v; }, 40); sl('#ktSl', v => { S.kt = v; }, 40);
sl('#hdgSl', v => { S.hdg = v; }, null); sl('#sfSl', v => { S.swFrom = v; }, null); sl('#shSl', v => { S.swH = v; }, null); sl('#wfSl', v => { S.windFrom = v; }, null); sl('#wkSl', v => { S.wind = v; }, null);
$('#secBtn').addEventListener('change', e => act('sec:' + (e.target.checked ? 1 : 0))); $('#bestBtn').addEventListener('click', () => { S.hdg = R.best; restart(null); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
$('#exg').addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (!b) return; const cur = new Set(R.use.map(x => x.id)); if (cur.has(b.dataset.ex)) cur.delete(b.dataset.ex); else cur.add(b.dataset.ex); S.open = [...cur]; restart(14); });
for (const id of ['#smEv', '#evEv', '#diEv']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) act(b.dataset.go); });
{ const c = $('#dial'), f = e => { const r = c.getBoundingClientRect(); S.hdg = norm(Math.round((Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) / DEG + 90) / 5) * 5); syncUi(); soon(null); lastPanel = 0; }; c.style.cursor = 'pointer'; c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); f(e); }); c.addEventListener('pointermove', e => { if (e.buttons) f(e); }); }
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= R.T - 0.05) { S.t = 0; SPR.clear(); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; SPR.clear(); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; SPR.clear(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  pr('#srcSeg', S.src); pr('#actSeg', S.act); pr('#recSeg', S.recirc ? 1 : 0); pr('#fireSeg', S.fire); pr('#gearSeg', S.gear); pr('#openSeg', openKey());
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }, side = b => b === 0 ? 'ahead' : b < 90 ? 'front right' : b === 90 ? 'the right' : b < 180 ? 'rear right' : b === 180 ? 'behind' : b < 270 ? 'rear left' : b === 270 ? 'the left' : 'front left';
  sv('#divSl', S.div, S.div + ' min'); sv('#fromSl', S.from, side(S.from)); sv('#ktSl', S.kt, S.kt + ' kt'); sv('#hdgSl', norm(S.hdg) || 360, hdg3(S.hdg)); sv('#sfSl', S.swFrom, hdg3(S.swFrom)); sv('#shSl', S.swH, S.swH.toFixed(1) + ' m'); sv('#wfSl', S.windFrom, hdg3(S.windFrom)); sv('#wkSl', S.wind, S.wind + ' kt · ' + NF.seaState(S.wind));
  $('#secBtn').checked = S.sec; $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night;
  tSl.max = R.T; tSl.value = S.t; setOut('#tOut', mmss(S.t)); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#timebar').style.visibility = S.show ? 'hidden' : ''; $('#hud').classList.toggle('empty', !!S.show); setOut('#hudT', inS() ? 'Cabin, time ×12' : inE() ? 'Evacuation' : 'Ditching'); changed();
}
$('#specs').innerHTML = [['8–10 min', 'hidden fire out of control'], ['3 / 4', 'extinguishers for 61–200 / 201–300 seats'], ['90 s', 'evacuation with half of the exits'], ['10 s · 25 kt', 'slide ready · wind limit'], ['50 NM', 'life jackets'], ['120 min / 400 NM', 'life-rafts (one engine out capable)'], ['≈ 30 kt', 'above: ditch into the wind'], ['11° nose up', 'touchdown on the water']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); SPR.m.uniforms.uH.value = h * renderer.getPixelRatio() / (2 * Math.tan(18 * DEG)); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0; const cPrev = V(0, 0, 0);
function step(dt, now) {
  let d = 0; if (S.play) { const t0 = S.t; S.t = Math.min(R.T, S.t + dt * SPD[S.mode]); d = S.t - t0; if (S.t >= R.T) { S.play = false; syncUi(); } uiDirty = true; }
  cPrev.copy(ACF.position); runAll(S.t, d);
  // Kamera folgt dem Flugzeug auf dem Wasser
  if (S.mode === 'ditch' && FOLLOW[S.view]) { _v.copy(ACF.position).sub(cPrev); if (S.t > NF.DT.STOP) _v.y *= 0.25; if (tw) { tw.p1.add(_v); tw.t1.add(_v); tw.p0.add(_v); tw.t0.add(_v); } else { camera.position.add(_v); controls.target.add(_v); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (S.mode === 'ditch') { const y = seaH(camera.position.x, camera.position.z, S.t) + 0.8; if (camera.position.y < y) camera.position.y = y; } else if (S.mode === 'evac') camera.position.y = Math.max(0.5, camera.position.y);
  const near = S.mode === 'smoke' ? 0.08 : clamp(camera.position.distanceTo(ACF.position) * 0.012, 0.2, 3); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (S.mode !== 'ditch' && now > shadowT) { shadowT = now + (S.play ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', S.show ? '' : evAt(S.t)[2]); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = false;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('smoke', 0, 'all', false);
Rahmen.init({ onTab: n => { S.tab = n; if (VIEWS[n] && S.mode !== n) { S.show = ''; S.floor = false; setMode(n, n === 'smoke' ? 60 : n === 'evac' ? 14 : 20, n === 'ditch' ? 'plan' : null, true); } else if (VIEWS[n] && S.show) { S.show = ''; go('all'); syncUi(); } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
requestAnimationFrame(tick);
window.NOT = { S, NF, E, get R() { return R; }, go, act, openLesson, camera, controls, setMode, restart, LESSONS, renderer, HM, SLIDES, PIPE, frame(t) { stopLoop = true; if (t !== undefined) S.t = t; tw && (camera.position.copy(tw.p1), controls.target.copy(tw.t1), tw = null); S.play = false; const c0 = ACF.position.clone(); runAll(S.t, 0); if (S.mode === 'ditch' && FOLLOW[S.view]) go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); return renderer.info.render.triangles; }, go2(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
