// Start: Ort wählen, Kameras, Beschriftungen, Anzeigen, Reiter mit Knöpfen und Übung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0; function changed() { uiDirty = true; lastPanel = 0; }
const setHtml = (el, h) => { el = typeof el === 'string' ? $(el) : el; if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }, setOut = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const dg = v => { const r = Math.round(v); return s1(r === 0 ? 0 : r); }, d1 = v => { const r = Math.round(v * 10) / 10; return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(1) + '°'; };
function setMode(m, t, view, play) { S.mode = m; S.t = t || 0; S.play = !!play && TMAX() > 0; S.hs = S.h; applyMode(); runAll(S.t, 0); buildViews(); const L = views().map(v => v[0]); go(L.includes(view) ? view : L[0]); changed(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  swing: [['all', 'Aircraft', 'Aircraft'], ['cockpit', 'The compass', 'Compass'], ['top', 'From above', 'Above'], ['field', 'The fields', 'Fields']],
  site: [['all', 'The site', 'Site'], ['top', 'From above', 'Above'], ['man', 'The surveyor', 'Surveyor']],
  comp: [['all', 'Compass', 'Compass'], ['top', 'From above', 'Above'], ['screws', 'The screws', 'Screws'], ['read', 'Read it', 'Read']],
  bench: [['all', 'Table', 'Table'], ['top', 'From above', 'Above'], ['close', 'Close', 'Close']],
  flux: [['all', 'Sensor', 'Sensor'], ['top', 'From above', 'Above'], ['side', 'From the side', 'Side']],
};
const views = () => VIEWS[S.mode];
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = views().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.1 : 1, 1.3 / asp), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k === undefined ? f : k)) });
  if (S.mode === 'swing') {
    if (id === 'cockpit') { ACF.updateMatrixWorld(true); const q = v => ACF.localToWorld(v); return { t: q(V(0.05, CPY - 0.045, 0.0)), p: q(V(-0.56, CPY - 0.02, -0.04)), fov: Math.min(62, 36 * Math.max(1, 1.15 / asp)) }; }
    if (id === 'top') return far(V(0, 0, -0.3), V(0, 45, 0.4)); if (id === 'field' && S.xray && S.parts !== 'flux') return far(V(0.1, 1.15, 0), V(-3.4, 5.2, 7.2)); if (id === 'field') return far(V(0, 2.2, -0.2), V(-6.6, 11.5, 11.5)); return S.prog ? far(V(0, 0.4, 2.4), V(-14.5, 15.5, 28)) : far(V(0, 0.8, 0.3), V(-12.5, 14.5, 23)); }
  if (S.mode === 'site') { if (id === 'top') return far(V(0, 0, 0), V(0, 68, 0.6)); if (id === 'man') return far(V(-0.8, 1.1, 0.4), V(-4.4, 2.8, 6.2), Math.min(f, 1.5)); return far(V(1, 0, 0), V(-17, 25, 42)); }
  if (S.mode === 'comp') { if (id === 'top') return far(V(0, 0, -0.4), V(0, 22, 0)); if (id === 'read') { const h = NOW.h * DEG; return far(V(0, 0, 0), V(-Math.sin(h) * 9.5, 1.2, Math.cos(h) * 9.5)); } if (id === 'screws') return far(V(0, -2.15, 0), V(-3.6, 0.1, 7.4)); return far(V(0, -0.5, 0), V(-9.5, 8.5, 16.5)); }
  if (S.mode === 'bench') { if (id === 'top') return far(V(0, 0, 0), V(0, 21, 0.3), Math.max(1, 1.45 / asp)); if (id === 'close') return far(V(0, 0, 0), V(-3, 5.5, 7.2)); return far(V(0, 0, 0.3), V(-4.5, 13.5, 16)); }
  if (id === 'top') return far(V(0, 0, 0), V(0, 27, 0.3)); if (id === 'side') return far(V(0, 0, 0), V(-3, 2.6, 16)); return far(V(0, -0.6, 0), V(-7, 11.5, 15));
}
let tw = null, lastMode = ''; const inner = () => inCab();
function go(id, instant) {
  S.view = id; applyMode(); lightMode(); $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id), was = camera.fov; camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.enabled = !inner(); controls.maxDistance = isApr() ? 220 : 60; controls.minDistance = 1; controls.maxPolarAngle = isApr() ? Math.PI * 0.492 : Math.PI * 0.6;
  if (instant || inner() || was !== camera.fov || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); if (inner()) camera.lookAt(c.t); else controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  lastMode = S.mode; if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const sw = () => S.mode === 'swing' && !inCab(), vis = o => o.visible && o.parent.visible && o.parent.parent.visible, onA = v => () => ACF.localToWorld(v.clone()), up = (v, y) => V(v.x, v.y + y, v.z);
const tipOf = (G, a, y) => () => { G.updateMatrixWorld(true); return up(G.localToWorld(a.tip.clone()), y || 0.12); };
for (const [Q, on] of [[VA, () => sw() && VA.G.visible], [VB, () => S.mode === 'comp']]) {
  label('Magnetic north', phone() ? '' : 'the field of the Earth, H', C.green, () => up(Q.G.localToWorld(Q.eA.tip.clone().multiplyScalar(0.5)), 0.08), on, 2);
  label('P', phone() ? '' : 'fore and aft', C.red, () => { const v = Q.pA.position.clone().lerp(Q.pA.tip, 0.5); return up(Q.G.localToWorld(v), 0.1); }, () => on() && Q.pA.visible && Math.abs(NOW.f.P) > 0.04, 3); label('Q', phone() ? '' : 'across', C.amber, () => { const v = Q.qA.position.clone().lerp(Q.qA.tip, 0.5); return up(Q.G.localToWorld(v), 0.1); }, () => on() && Q.qA.visible && Math.abs(NOW.f.Q) > 0.04, 3);
  label('Compass north', phone() ? '' : 'where the needle points', C.pur, tipOf(Q.G, Q.sA, 0.3), () => on() && Math.abs(CSW.n180(NOW.f.psi)) > 1.2, 1);
}
const LBC = label('Compass', '', C.dark, () => up(CWP.clone().setX(0).setZ(0), 0.1), sw, 4), LBR = label('Lubber line', 'read here', '#ff4630', () => KB.H.localToWorld(V(-1.9, 0.75, 0)), () => S.mode === 'comp', 3);
label('Crankshaft', 'steel, hard iron', C.N, onA(AR.position.clone().add(V(0.42, 0.14, 0))), () => sw() && IRON.visible && S.parts !== 'flux', 2); label('Landing gear legs', 'soft iron', C.So, onA(AR.position.clone().add(V(-1.47, -0.62, 0.9))), () => sw() && IRON.visible && S.parts !== 'flux', 3); label('Control tubes', 'soft iron', C.So, onA(AR.position.clone().add(V(-0.6, 0.05, -0.3))), () => sw() && IRON.visible && S.parts !== 'flux', 4); label('Cables and radios', 'only with current', C.amber, onA(AR.position.clone().add(V(-0.2, 0.22, 0.2))), () => sw() && IRON.visible && S.parts !== 'flux', 3);
label('Headset', 'magnets beside the compass', C.amber, () => HEADS.getWorldPosition(V(0, 0, 0)).add(V(0, 0.05, 0)), () => S.mode === 'swing' && HEADS.visible, 1); label('Remote sensor', 'in the wing', C.green, () => FVP.getWorldPosition(V(0, 0, 0)).add(V(0, 0.15, 0)), () => sw() && FVP.visible, 1);
label('Deviation east', 'band outside the circle', '#ff6a3d', () => { let b = 0, m = -1; for (let h = 0; h < 360; h += 10) { const d = CSW.dev(h, NOW.d, NOW.k, S.lat); if (d > m) { m = d; b = h; } } const r = RB + m * KB1; return V(Math.sin(b * DEG) * r, 0.2, -Math.cos(b * DEG) * r); }, () => sw() && BAND.visible && !(NOW.p && NOW.p.s.kind === 'rec' && S.prog === 'abc') && CSW.maxDev(NOW.d, NOW.k, S.lat).m > 1.5 && S.view !== 'field', 5);
label('Deviation west', 'band inside the circle', '#2f8fff', () => { let b = 0, m = 1; for (let h = 0; h < 360; h += 10) { const d = CSW.dev(h, NOW.d, NOW.k, S.lat); if (d < m) { m = d; b = h; } } const r = RB + m * KB1; return V(Math.sin(b * DEG) * r, 0.2, -Math.cos(b * DEG) * r); }, () => sw() && BAND.visible && !(NOW.p && NOW.p.s.kind === 'rec' && S.prog === 'abc') && CSW.maxDev(NOW.d, NOW.k, S.lat).m > 1.5 && S.view !== 'field', 6);
label('Landing compass', 'the reference', C.dark, () => LC.position.clone().setY(1.75), () => LC.visible && !inCab(), 3);
const LBS = label('', '', C.red, () => ({ cable: V(-4, 0.4, CSW.SP.cable.z + 3), hangar: V(CSW.SP.hangar.x - 1, 7, CSW.SP.hangar.z), rebar: V(8, 0.4, 8), truck: V(CSW.SP.truck.x, 2.8, CSW.SP.truck.z) }[S.site] || V(0, 0, 0)), () => S.mode === 'site' && S.site !== 'clean', 1);
label('Fore-and-aft magnets', 'E-W screw, against P', C.red, () => KB.K.localToWorld(V(1.0, 0.5, 0)), () => S.mode === 'comp' && (S.view === 'screws' || S.view === 'all'), 2); label('Cross magnets', 'N-S screw, against Q', C.amber, () => KB.K.localToWorld(V(0, -0.5, 1.0)), () => S.mode === 'comp' && (S.view === 'screws' || S.view === 'all'), 2);
const LBB = label('', '', C.dark, () => S.sp === 'wire' ? V(0, 3.6, 0) : V(0, 0.55, 0), () => S.mode === 'bench' && S.sp !== 'earth', 1); label('Earth field', 'every needle points to N', C.green, () => V(6.4, 0.1, -4.2), () => S.mode === 'bench', 3);
label('Exciter coil', 'alternating current', '#d9a441', () => V(0, 0.75, 0), () => S.mode === 'flux', 3); ['Leg 1', 'Leg 2', 'Leg 3'].forEach((n, i) => label(n, phone() ? '' : 'pick-up coil', [C.red, C.amber, C.blue][i], () => { const q = i * 120 * DEG; return FLB.localToWorld(V(Math.cos(q) * 1.9, 0.6, Math.sin(q) * 1.9)); }, () => S.mode === 'flux', 2));
label('Nose', '', C.dark, () => FLB.localToWorld(V(4.2, 0.15, 0)), () => S.mode === 'flux', 2);
function dynLabels() {
  if (S.mode === 'swing') setLabel(LBC, 'Compass', phone() ? '' : 'on the windshield frame'); if (S.mode === 'site') setLabel(LBS, CSW.SITE[S.site][0], CSW.SITE[S.site][1]);
  if (S.mode === 'bench') { const m = CSW.softM(NOW.h); setLabel(LBB, CSW.SPEC[S.sp], { magnet: 'keeps its poles in every position', soft: Math.abs(m) < 0.25 ? 'across the field: hardly any poles' : m > 0 ? 'red end is the marked end' : 'the poles have changed ends', alu: 'no effect on the needles', wire: S.cur ? 'the field runs around the wire' : 'switched off: no field' }[S.sp] || ''); }
}

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call'), HC = $('#hudCv'), hg = HC.getContext('2d');
const hid = () => S.quiz && !S.quizDone;
function hudHtml() {
  const f = NOW.f, h = NOW.h, m = S.mode; if (hid()) return ''; if (m === 'swing' || m === 'comp') { const c = CSW.coefOf(NOW.d, NOW.k, S.lat), blind = S.tab === 'swing' && !S.show && !S.prog; return row('Magnetic heading', p3(h) + '°') + row('Compass reads', p3(f.hc) + '°', 'ok') + row('Deviation', dg(CSW.n180(Math.round(h) - Math.round(f.hc))), Math.abs(f.dev) > 10 ? 'bad' : 'ok') + (phone() || blind ? '' : row('A, B, C', [c.A, c.B, c.C].map(dg).join(' &nbsp;'))) + (S.lat !== 45 ? row('H at ' + Math.abs(S.lat) + '°', CSW.earth(S.lat).H.toFixed(0) + ' µT') : ''); }
  if (m === 'site') { const v = CSW.siteMax(S.site); return row('Largest error, 6 m', v.toFixed(1).replace(/^0\.0$/, '0.0') + '°', v > 0.25 ? 'bad' : 'ok') + row('Allowed', '0.25°') + (phone() ? '' : row('Verdict', v > 0.25 ? 'not usable' : 'usable', v > 0.25 ? 'bad' : 'ok')); }
  if (m === 'bench') return S.sp === 'earth' ? row('Needles', 'all to north', 'ok') : S.sp === 'wire' ? row('Current', S.cur ? S.cur > 0 ? 'up' : 'down' : 'off', 'ok') : row('Bar points to', p3(h) + '°') + row('Its magnetism', S.sp === 'magnet' ? '100 %' : S.sp === 'alu' ? '0 %' : Math.round(Math.abs(CSW.softM(h)) * 100) + ' %', 'ok');
  if (m === 'flux') { const v = CSW.flux(h); return row('Magnetic heading', p3(h) + '°', 'ok') + v.map((x, i) => row('Leg ' + (i + 1), Math.round(x * 100) + ' %'.replace('-', '−'))).join(''); } return '';
}
// Deviationskurve über dem Kurs
let hcK = '';
function drawCurve() {
  const on = (S.mode === 'swing' || S.mode === 'comp') && !hid() && !(S.tab === 'swing' && !S.show && !S.prog && !S.rec.length); HC.hidden = !on; if (!on) return; const P = NOW.p, rec = P && S.prog === 'abc' && P.s.kind === 'rec', only = S.tab === 'swing' && !S.show && !S.prog, k = JSON.stringify([NOW.d, NOW.k, S.lat, Math.round(NOW.h), rec, only, S.rec.length, isDark(), P && P.chk.length]); if (k === hcK) return; hcK = k;
  const W = HC.width, H = HC.height, dk = isDark(), mx = Math.max(12, Math.ceil(CSW.maxDev(NOW.d, NOW.k, S.lat).m / 5) * 5 + 2), X = h => 40 + h / 360 * (W - 54), Y = d => H / 2 - 6 - d / mx * (H / 2 - 26); hg.clearRect(0, 0, W, H); hg.fillStyle = dk ? '#0b1525' : '#f3f7fb'; hg.fillRect(0, 0, W, H); hg.fillStyle = dk ? 'rgba(74,222,128,.10)' : 'rgba(22,163,74,.10)'; hg.fillRect(X(0), Y(10), X(360) - X(0), Y(-10) - Y(10));
  hg.strokeStyle = dk ? '#33475f' : '#c5d2e0'; hg.lineWidth = 2; hg.fillStyle = dk ? '#a8b6ca' : '#50627a'; hg.font = '600 19px ' + FONT; hg.textAlign = 'center'; for (const h of [0, 90, 180, 270, 360]) { hg.beginPath(); hg.moveTo(X(h), 14); hg.lineTo(X(h), H - 34); hg.stroke(); hg.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W', 360: 'N' }[h], X(h), H - 11); } hg.textAlign = 'right'; for (const d of [10, 0, -10]) { hg.beginPath(); hg.moveTo(X(0), Y(d)); hg.lineTo(X(360), Y(d)); hg.stroke(); hg.fillText(d > 0 ? '+10' : d < 0 ? '−10' : '0', 34, Y(d) + 6); }
  if (!only) { const lim = rec ? P.s.h - (P.hold ? 0 : n360(P.s.h - NOW.h)) : 360; hg.strokeStyle = C.pur; hg.lineWidth = 5; hg.lineJoin = 'round'; hg.beginPath(); for (let h = 0; h <= lim; h += 3) { const y = Y(CSW.dev(h, NOW.d, NOW.k, S.lat)); h ? hg.lineTo(X(h), y) : hg.moveTo(X(h), y); } hg.stroke(); hg.fillStyle = C.pur; hg.beginPath(); hg.arc(X(NOW.h), Y(NOW.f.dev), 9, 0, TAU); hg.fill(); }
  const L = P ? P.chk.length ? P.chk.map(r => [r.h, r.d1]) : P.read.filter(r => r.kind === 'rec').map(r => [r.h, r.d0]) : S.tab === 'swing' ? S.rec : []; hg.fillStyle = '#f2a516'; hg.strokeStyle = dk ? '#0b1525' : '#fff'; hg.lineWidth = 2; for (const [h, d] of L) { hg.beginPath(); hg.arc(X(n360(h)), Y(d), 7, 0, TAU); hg.fill(); hg.stroke(); }
}
function progText() {
  const p = NOW.p, s = p.s, nm = { 0: 'north', 90: 'east', 180: 'south', 270: 'west' }[n360(s.h)]; if (s.kind === 'rec') return p.hold ? [`On ${nm}: deviation ${dg(s.d0)}`, 'blue'] : [`Turning to ${nm}`, 'blue'];
  if (s.kind === 'corr') { if (!p.hold) return [`Turning to ${nm}`, 'blue']; if (S.prog === 'abc') return n360(s.h) === 0 ? [`A ${dg(NOW.d.A + 0 && prog().coef.A)} and C ${dg(prog().coef.C)} are removed`, 'amber'] : [`B ${dg(prog().coef.B)} is removed`, 'amber']; const half = s.h >= 180; return [`On ${nm}: ${half ? 'half of ' + dg(s.d0) : dg(s.d0)} removed`, 'amber']; }
  return S.t > prog().T - 1.6 ? [`Largest residual ${CSW.maxDev(NOW.d, NOW.k).m.toFixed(1)}°`, 'green'] : ['Check swing: every 30°', 'green'];
}
function updCall() {
  let h = '', c = ''; if (hid()) h = ''; else if (S.mode === 'swing' && S.prog) { const q = progText(); h = `<b>${q[0]}</b>`; c = q[1]; } else if (S.mode === 'site') { const v = CSW.siteMax(S.site); h = `<b>${v > 0.25 ? 'Do not swing here' : 'Good place for a swing'}</b>`; c = v > 0.25 ? 'red' : 'green'; }
  else if ((S.mode === 'swing' || S.mode === 'comp') && S.pre !== 'clean' && S.tab !== 'swing') { const v = CSW.n180(Math.round(NOW.h) - Math.round(NOW.f.hc)); h = `<b>${v ? 'Deviation ' + CSW.ew(v).replace('E', 'east').replace('W', 'west') : 'No deviation here'}</b>`; c = Math.abs(v) > 10 ? 'red' : v ? 'amber' : 'green'; }
  if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = h ? 'on ' + c : ''; }
}

/* ---------- Reiter Swing: von Hand messen und stellen ---------- */
const cardTable = L => `<table class="dcard"><tbody>${[0, 1].map(r => `<tr><th>FOR</th>${L.slice(r * 6, r * 6 + 6).map(q => `<td>${{ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[q[0]] || p3(q[0])}</td>`).join('')}</tr><tr class="st"><th>STEER</th>${L.slice(r * 6, r * 6 + 6).map(q => `<td>${q[1] === null ? '' : p3(q[1])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
$('#preSeg').innerHTML = ['ferry', 'strike', 'stored', 'secret'].map(k => `<button type="button" data-v="${k}">${k === 'secret' ? 'Secret aircraft<small>Random values</small>' : CSW.PRE[k][0] + `<small>${{ ferry: 'Mostly B', strike: 'Large errors', stored: 'Mostly C' }[k]}</small>`}</button>`).join('');
$('#hdgSeg').innerHTML = Array.from({ length: 12 }, (_, i) => `<button type="button" data-v="${i * 30}">${{ 0: 'N', 3: 'E', 6: 'S', 9: 'W' }[i] || p3(i * 30)}</button>`).join('');
$('#spSeg').innerHTML = Object.entries(CSW.SPEC).map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join('');
$('#siteSeg').innerHTML = Object.entries(CSW.SITE).map(([k, n]) => `<button type="button" data-v="${k}">${n[0]}<small>${n[1]}</small></button>`).join('');
$('#qType').innerHTML = CSW.QTYPE.map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join('');
function record() { const h = Math.round(S.h), d = CSW.n180(h - Math.round(CSW.field(h, curD(), S.k, S.lat).hc)), i = S.rec.findIndex(r => r[0] === h); if (i >= 0) S.rec[i] = [h, d]; else S.rec.push([h, d]); S.rec.sort((a, b) => a[0] - b[0]); changed(); }
function swingPanel() {
  const g = h => { const r = S.rec.find(q => q[0] === h); return r ? r[1] : null; }, v = [0, 90, 180, 270].map(g), full = v.every(x => x !== null), c = full ? CSW.coef(...v) : null;
  setHtml('#recBox', `<table class="tbl"><thead><tr><th>Heading</th><th>N</th><th>E</th><th>S</th><th>W</th></tr></thead><tbody><tr><td>Deviation</td>${v.map(x => `<td>${x === null ? '–' : dg(x)}</td>`).join('')}</tr></tbody></table>` + (c ? `<div class="big">${box3(d1(c.A), 'A = (N+E+S+W)/4')}${box3(d1(c.B), 'B = (E−W)/2')}${box3(d1(c.C), 'C = (N−S)/2')}</div>` : note('Four headings are needed', 'Turn to N, E, S and W and record the deviation on each one.', C.blue)));
  for (const [k, id] of [['b', '#kB'], ['c', '#kC'], ['a', '#kA']]) { const e = $(id); if (document.activeElement !== e) e.value = S.k[k]; setOut(id + 'o', d1(S.k[k])); }
  const m = CSW.maxDev(curD(), S.k, S.lat).m; setHtml('#resBox', S.show ? note(`Largest deviation ${m.toFixed(1)}°`, m <= 3 ? 'A very good result. Write the correction card.' : m <= 5 ? 'Good enough for a primary compass in the CASA table (5°).' : m <= 10 ? 'Within the 10° of the certification rules, but it can be better.' : 'More than 10° on at least one heading. Not acceptable.', m <= 5 ? C.green : m <= 10 ? C.amber : C.red) + cardTable(CSW.card(curD(), S.k, S.lat)) : ''); setOut('#showBtn', S.show ? 'Hide the result' : 'Check swing: show the result');
}
function drawPanels(now) { if (now - lastPanel < 250) return; lastPanel = now; const on = n => !$('[data-panel=' + n + ']').hidden; if (on('swing')) swingPanel(); if (on('magnets')) { setOut('#latO', Math.abs(S.lat) + '° ' + (S.lat < 0 ? 'S' : 'N')); const e = CSW.earth(S.lat); setHtml('#latBox', box3(e.H.toFixed(0) + ' µT', 'horizontal, H') + box3(e.Z.toFixed(0) + ' µT', 'vertical, Z') + box3(Math.round(e.dip) + '°', 'dip')); setOut('#cBo', dg((S.cus || {}).B || 0)); setOut('#cCo', dg((S.cus || {}).C || 0)); setOut('#cAo', dg((S.cus || {}).A || 0)); setOut('#cDo', dg((S.cus || {}).D || 0)); } }
/* ---------- Übung ---------- */
let qs = (Date.now() & 0xffff) + 7; const qrnd = () => (qs = (qs * 16807) % 2147483647) / 2147483647, QZ = { type: 'all', q: null, done: false, n: 0, ok: 0 };
function newQ() { const q = QZ.q = CSW.question(qrnd, QZ.type); QZ.done = false; Object.assign(S, DEFS(), { cus: Object.assign(CSW.ZERO(), { A: q.d.A || 0, B: q.d.B || 0, C: q.d.C || 0 }), pre: 'clean', h: q.d.h || 0, quiz: 1, quizDone: 0, vec: 0, petal: 1 }); if (q.type === 'conv' || q.type === 'var') { const s = Math.sin((S.h) * DEG), c = Math.cos(S.h * DEG); S.cus = Object.assign(CSW.ZERO(), { B: q.d.B * s, C: q.d.B * c }); } setMode('swing', 0, 'all', false); showQ(); }
function showQ() { const q = QZ.q, box = $('#qBox'); box.innerHTML = `<p class="qq">${q.q}</p>` + q.a.map((a, i) => `<button type="button" data-j="${i}"><span class="oc">${'ABCD'[i]}</span><span>${a}</span></button>`).join('') + '<div class="qwhy" hidden></div>'; box.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => answer(+b.dataset.j))); setOut('#qScore', QZ.n ? `${QZ.ok} of ${QZ.n} right` : 'No answers yet'); }
function answer(j) { if (QZ.done) return; QZ.done = true; S.quizDone = 1; S.vec = 1; const q = QZ.q, ok = j === q.c, box = $('#qBox'); QZ.n++; if (ok) QZ.ok++; box.querySelectorAll('[data-j]').forEach(b => { const k = +b.dataset.j; b.disabled = true; if (k === q.c) b.classList.add('ok'); else if (k === j) b.classList.add('bad'); }); const w = box.querySelector('.qwhy'); w.hidden = false; w.className = 'qwhy ' + (ok ? 'ok' : 'bad'); w.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why}`; setOut('#qScore', `${QZ.ok} of ${QZ.n} right`); applyMode(); changed(); }
$('#qNext').addEventListener('click', newQ);

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
segs('#preSeg', v => { const o = v === 'secret' ? (() => { const r = (a, b) => Math.round((a + Math.random() * (b - a)) * 2) / 2, g = () => (Math.random() < 0.5 ? -1 : 1) * r(4, 13); return { A: r(-3, 3), B: g(), C: g(), D: 1 }; })() : null; Object.assign(S, { pre: v === 'secret' ? 'clean' : v, cus: o, k: { a: 0, b: 0, c: 0 }, rec: [], show: 0, prog: '', secret: v === 'secret' }); setMode('swing', 0, S.view, false); });
segs('#hdgSeg', v => { S.prog = ''; S.turn = 0; S.h = +v; if (S.mode !== 'swing') setMode('swing', 0, 'all', false); changed(); syncUi(); });
$('#recBtn').addEventListener('click', record); for (const [k, id] of [['b', '#kB'], ['c', '#kC'], ['a', '#kA']]) $(id).addEventListener('input', e => { S.k = Object.assign({}, S.k, { [k]: +e.target.value }); changed(); });
$('#showBtn').addEventListener('click', () => { S.show = S.show ? 0 : 1; S.cardOn = S.show; changed(); }); segs('#autoSeg', v => { act('prog:' + v); });
segs('#spSeg', v => act('sp:' + v)); segs('#siteSeg', v => act('site:' + v)); segs('#lenSeg', v => { S.cus = S.cus || CSW.ZERO(); act('mode:' + v); });
for (const c of 'ABCD') $('#c' + c).addEventListener('input', e => { S.pre = 'clean'; S.prog = ''; S.cus = Object.assign(CSW.ZERO(), S.cus, { [c]: +e.target.value }); if (S.mode !== 'comp' && S.mode !== 'swing') { S.turn = 1; setMode('comp', 0, 'all', true); } changed(); }); $('#latS').addEventListener('input', e => { S.lat = +e.target.value; if (S.mode !== 'comp' && S.mode !== 'swing') { S.turn = 1; setMode('comp', 0, 'all', true); } changed(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); hcK = ''; shadowT = 0; changed(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { const m = TMAX(); if (!m) return; if (!S.play && S.t >= m - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); }); const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); pr('#preSeg', S.secret ? 'secret' : S.pre); pr('#hdgSeg', S.prog ? '-' : S.h); pr('#autoSeg', S.prog); pr('#spSeg', S.mode === 'bench' ? S.sp : '-'); pr('#siteSeg', S.mode === 'site' ? S.site : '-'); pr('#lenSeg', S.mode); pr('#qType', QZ.type); for (const c of 'ABCD') $('#c' + c).value = (S.cus || {})[c] || 0; $('#latS').value = S.lat;
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night; const m = TMAX(); tSl.max = m || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').style.visibility = m ? '' : 'hidden'; stage.classList.toggle('notime', !m); setOut('#hudT', { swing: 'Compass', comp: 'Compass', site: 'Compass base', bench: CSW.SPEC[S.sp], flux: 'Flux valve' }[S.mode]); changed();
}
segs('#qType', v => { QZ.type = v; newQ(); });
$('#specs').innerHTML = [['10°', 'largest deviation after compensation, level flight (CS 25.1327)'], ['A', '(N + E + S + W) / 4'], ['B', '(E − W) / 2, largest on E and W'], ['C', '(N − S) / 2, largest on N and S'], ['0.25°', 'limit for the compass base (CAAS)'], ['45° or less', 'steps on the correction card (CS 25.1547)']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = ''; function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); const theme = () => { S.night = isDark(); lightMode(); hcK = ''; shadowT = 0; syncUi(); }; new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, stopLoop = false;
function step(dt, now) {
  const m = TMAX(); if (S.play && m) { S.t += dt; if (S.t >= m) { if (S.prog) { S.t = m; S.play = false; syncUi(); } else S.t %= m; } uiDirty = true; } runAll(S.t, dt);
  if (inner()) { const c = camPose('cockpit'); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); }
  else if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (isApr() && camera.position.y < 0.35) camera.position.y = 0.35; const near = clamp(camera.position.distanceTo(controls.target) * (isApr() && !inner() ? 0.05 : 0.02), 0.06, 3); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play || Math.abs(S.h - S.hs) > 0.1 ? 60 : 500); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) { if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; $('#hud').classList.toggle('empty', !h); } drawCurve(); setOut('#tOut', S.prog ? mmss(S.t) : S.mode === 'bench' || S.turn ? p3(NOW.h) + '°' : ''); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); } updLabels(); drawPanels(now); }
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); Object.assign(S, { pre: 'ferry', turn: 1 }); setMode('swing', 0, 'all', true);
Rahmen.init({ onTab: n => { const was = S.tab; S.tab = n; if (n === was) return; if (n === 'lessons') { S.quiz = 0; if (curLes >= 0) setupLesson(curLes); else { Object.assign(S, DEFS(), { pre: 'ferry', turn: 1, show: 0 }); setMode('swing', 0, 'all', true); } } if (n === 'swing') { Object.assign(S, DEFS(), { pre: 'ferry', show: 0, secret: false }); setMode('swing', 0, 'all', false); } if (n === 'magnets') { Object.assign(S, DEFS(), { sp: 'magnet' }); setMode('bench', 0, 'all', true); } if (n === 'practice') newQ(); changed(); }, onLayout: resize });
{ const e = $('.ar-fk'); if (e) PANELS.push(e); } resize(); go('all', true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 9000);
if (window.SWING_STOP) stopLoop = true; else requestAnimationFrame(tick);
// Zugriff für Prüfungen: SWING.frame(t) zeichnet genau ein Bild zur Zeit t und hält die Schleife an
window.SWING = { S, CSW, C2, QZ, go, act, openLesson, setMode, camera, controls, LESSONS, lessonItems, renderer, scene, VIEWS, LB, ACF, AR, HM, now: () => NOW, frame(t) { stopLoop = true; S.play = false; S.hs = S.h; if (t !== undefined) S.t = t; tw = null; go(S.view, true); step(0, performance.now()); shadowT = 0; draw(performance.now()); changed(); ui(performance.now()); return renderer.info.render.triangles; }, step(dt, n) { stopLoop = true; for (let i = 0; i < n; i++) step(dt, performance.now()); changed(); ui(performance.now()); }, draw() { shadowT = 0; draw(performance.now()); }, run() { stopLoop = false; last = performance.now(); requestAnimationFrame(tick); } };
