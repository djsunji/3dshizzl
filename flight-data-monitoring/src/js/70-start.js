// Start: Ablauf (Jahr oder Flug), Beschriftungen, Kameras, Werte oben rechts, Antippen, Menüs, Grösse, Bildschleife.
const FLV = { over: 'fleet', side: 'fleet', top: 'fleet', gate: 'fleet', td: 'fleet', ridge: 'fleet', graph: 'flight', chase: 'flight', pilot: 'flight', fmap: 'flight', ac: 'lab', office: 'lab', people: 'lab', rule: 'lab' };
const VIEWS = { fleet: [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['gate', '500 ft', '500 ft'], ['td', 'Runway', 'Runway'], ['ridge', 'Months', 'Months']], flight: [['graph', 'Graph', 'Graph'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['fmap', 'Overview', 'All']], lab: [['ac', 'Aircraft', 'Aircraft'], ['office', 'Office', 'Office'], ['people', 'People', 'People'], ['rule', '27 t', '27 t']] };
/* ---------- Ablauf ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 5000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); S.ac = at(FL, S.t); S.gh = null; S.low = false; if (S.sc === 'flight') buildFlight(); }
let EV = [];
function buildEvents() {
  const P = FL.P, L = [], add = (t, k, s, b) => { if (t !== undefined) L.push({ t, k, s, b }); }; add(P.h1000, '', 'Height', '1,000 ft, checks begin'); add(P.h500, '', 'Height', '500 ft'); const d = landing(FL), l = lvl(EVT[EI.td], d.td), g = lvl(EVT[EI.g], gOfFpm(d.fpm)); add(P.td, l || g ? 'amber' : 'green', 'Touchdown', fmt(d.td) + ' m' + (l ? ', long, level ' + l : g ? ', ' + gOfFpm(d.fpm).toFixed(1) + ' g, level ' + g : '')); EV = L;
}
flHooks.push(buildEvents);
let hitSaid = '';
function events() { for (const e of EV) if (e.t > S.evT && e.t <= S.t) say(e.k, e.s, e.b, 3200); const h = evHit(), k = h ? FL_N + '|' + S.par + '|' + h.l : ''; if (k !== hitSaid) { hitSaid = k; if (h && !AN.on) say(['', 'amber', 'amber', 'red'][h.l], 'FDM software', EVT[EI[PAR[S.par].ev]].n + ', level ' + h.l, 5000); } S.evT = S.t; }
function advance(dt) {
  if (S.sc === 'fleet') { if (S.yr >= 12) return; const m0 = Math.floor(S.yr); S.yr = Math.min(12, S.yr + dt * S.rate * 0.36); const m = Math.floor(S.yr); if (m !== m0 || S.yr - dt * S.rate * 0.36 <= 0) { if (m === 4) say('amber', 'May', 'New: 160 kt until 4 NM', 5200); else if (m === 9) say('green', 'October', 'Changed: 160 kt until 5 NM', 5200); } return; }
  if (S.sc !== 'flight') return; const stop = Math.min(flEnd(), (FL.P.td || flEnd()) + 7); if (S.t >= stop - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 4 && !AN.on) { startAt(...S.from); go(S.view); } return; } S.hold = 0; S.t = Math.min(stop, S.t + dt * S.rate); acUpdate(); events();
}
/* ---------- Beschriftungen ---------- */
const inF = v => S.sc === 'fleet' && !S.quiz && (!v || v.includes(S.view)), inG = () => S.sc === 'flight' && !S.quiz, inL = v => S.sc === 'lab' && !S.quiz && S.view === v;
label('Runway 27', '', '#64748b', () => V(THR27.x - 1, THR_EL + 0.01, 0), () => inF(['over', 'side', 'top']), 2);
label('90 % of flights', '', '#0ea5e9', () => { const x = THR27.x + 5.2 * NMK; return V(x, GPY(x, 0) + 0.05 * S.ex, 0); }, () => inF(['over', 'side', 'top']) && S.corr, 1);
label('± 1 dot', '', COK, () => V(GX, GPY(GX, 1), 0), () => inF(['gate']), 1); label('Glide path', '', '#64748b', () => V(GX, GPY(GX, 0), GPZ(GX, 1)), () => inF(['gate']), 3);
[0, 1, 2].forEach(l => label('Level ' + (l + 1), '', LC[l + 1], () => V(limX(l), THR_EL + 0.052, -0.034), () => inF(['td']), 1 + l));
const lbL = [0, 1, 2].map(l => label('Limit', '', LC[l + 1], () => V(0, 0, 0), () => false, 9));
MON.forEach((m, i) => label(m, '', '#64748b', () => V(RX(1250) - 0.05, RY + 0.004, RZ(i)), () => inF(['ridge']) && S.yr > i + 0.05, i === 6 || i === 0 || i === 11 ? 1 : 3));
label('Median', '', '#38bdf8', () => V(RX(540), RY + 0.01, RZ(11.6)), () => inF(['ridge']) && S.yr >= 12, 2);
const lbBar = label('Events per 100', '', LC[2], () => V(BARX, RID[6].top + 0.02, RZ(6)), () => inF(['ridge']) && S.yr > 7, 1);
const wx = () => clamp(S.ac.x, xAt(1000) - 1.6, xAt(1000) + 9);
[0, 1, 2].forEach(l => label('Level ' + (l + 1), '', LC[l + 1], () => { const P = PAR[S.par], a = S.win ? xAt(P.w[0]) : THR27.x + 11, b = xAt(P.w[1]); return V(clamp(S.ac.x - 0.2 - l * 0.27, b - 0.1, a), wY(P, P.lim()[l]), WZ); }, () => inG() && WALL.visible, 2 + l));
label('1,000 ft', '', '#e2e8f0', () => V(xAt(1000), WY + WH, WZ), () => inG() && WALL.visible && S.win && PAR[S.par].w[0] === 1000, 3); label('500 ft', '', '#e2e8f0', () => V(xAt(500), WY + WH, WZ), () => inG() && WALL.visible && PAR[S.par].w[0] === 500, 3);
const lbV = label('Speed', '', '#38bdf8', () => V(WDT.position.x, WY + WH, WZ), () => inG() && WALL.visible, 1);
SENS.forEach(([n, X, y, z, c]) => { if (!/2$/.test(n)) label(n, '', c, () => P_(X, y + 0.5, z), () => inL('ac'), 5); });
label('Data unit', '', '#475569', () => P_(5.6, 1.5, 0), () => inL('ac'), 2); label('QAR', '', '#1d6fe0', () => P_(8.4, 3.2, 0), () => inL('ac'), 1); label('FDR', '', '#ea580c', () => P_(35.6, 5.4, 0), () => inL('ac'), 1);
label('Server', '', '#1d6fe0', () => V(SX, FY + 4.1, 0), () => inL('office') || inL('ac'), 2); label('Analyst', '', '#3f7fe0', () => V(OX + 0.8, FY + 1.75, 0), () => inL('office') || inL('people'), 1); label('Gatekeeper', '', '#d99a00', () => V(OX + 2.5, FY + 1.95, -1.9), () => inL('people') || inL('office'), 1); label('Crew', '', '#0f9b83', () => V(OX + 4.4, FY + 1.95, 1.1), () => inL('people') || inL('office'), 1);
MT.forEach(([n, m], i) => label(n, fmt(m * 1000) + ' kg', i > 1 ? '#1d6fe0' : '#94a3b8', () => V(MX(i), FY + Math.max(0.15, m * MK) + 0.2, -90), () => inL('rule'), 2)); label('27,000 kg', '', '#e11d48', () => V(-21, FY + LIM27, -85.5), () => inL('rule'), 1);
/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
function camBar() { const b = $('#camSeg'); if (b._sc === S.sc) return; b._sc = S.sc; b.innerHTML = VIEWS[S.sc].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); b.querySelectorAll('[data-v]').forEach(q => q.addEventListener('click', () => { S.play = true; go(q.dataset.v); syncUi(); })); }
const apos = () => V(S.ac.x, Y(S.ac.ft), S.ac.z);
// t Blickziel, d Richtung zur Kamera, w und h: Breite und Höhe des Motivs (km oder m) am Ziel
const CAMS = {
  over: { t: [THR27.x + 4.3, THR_EL + 0.32, 0], d: [-0.62, 0.42, 0.72], w: 10.8, h: 3.4 }, side: { t: [THR27.x + 5.7, THR_EL + 0.42, 0], d: [0.03, 0.1, -1], w: 13.6, h: 2.6 }, top: { t: [THR27.x + 5.4, THR_EL, 0], d: [0, 1, 0.001], w: 14.4, h: 3 },
  gate: { t: [GX, GPY(GX, 0), 0], d: [-1, 0.16, 0.34], w: 0.235, h: 0.075 }, td: { t: [THR27.x - 0.62, THR_EL + 0.13, 0], d: [-0.12, 0.4, -0.9], w: 1.2, h: 0.52 }, ridge: { t: [RX(500), THR_EL + 0.05, RZ(5.6)], d: [-0.5, 0.72, 0.68], w: 2.1, h: 1.5 },
  ac: { t: [4, 0.6, 0], d: [0.12, 0.34, -1], w: 54, h: 17 }, office: { t: [OX - 2.2, FY + 1.4, 0], d: [0.45, 0.42, -0.95], w: 17, h: 6 }, people: { t: [OX + 2.4, FY + 1.6, -0.2], d: [0.42, 0.3, -1], w: 5.9, h: 3.9 }, rule: { t: [0, FY + 9, -90], d: [0.16, 0.26, 1], w: 42, h: 25 } };
function free(m) {   // freie Fläche des Bildes in Pixeln: neben Anzeige und Wertekarte
  const w = stage.clientWidth, h = stage.clientHeight, hud = $('#hud'), ph = phone(), hv = hud && getComputedStyle(hud).display !== 'none', gr = S.view === 'graph', l = 14 + (S.sc === 'flight' && !gr && !S.quiz && !ph ? 214 : 0), r = hv && !ph ? hud.offsetWidth + 28 : 14, t = ph ? (hv ? hud.offsetHeight + 40 : 40) : gr && h > 560 ? 236 : 46, b = (ph ? 52 : 66) + (S.view === 'td' && !ph ? 84 : 0); const A = { x0: l, x1: w - r, y0: t, y1: h - b, w, h }; if (ph || !hv) return A;
  // neben der Wertekarte oder darunter: das Motiv bekommt den Platz, in dem es grösser wird
  const B = { x0: 14, x1: w - 14, y0: Math.max(t, hud.offsetTop + hud.offsetHeight + 34), y1: h - b, w, h }, z = q => Math.min((q.x1 - q.x0) / (m ? m.w : 1), (q.y1 - q.y0) / (m ? m.h : 1)); return z(B) > z(A) * 1.04 ? B : A;
}
function camPose(id) {
  let c = CAMS[id]; const a = S.ac;
  if (id === 'chase') { const d = dirT(a.trk), n = dirT(a.trk + 90); c = { t: apos().toArray(), d: [-d.x + n.x * 0.45, 0.24, -d.z + n.z * 0.45], w: 0.085, h: 0.036 }; }
  else if (id === 'fmap') { const s = Math.max(1.6, a.x - THR27.x + 0.6); c = { t: [THR27.x + s / 2 - 0.6, THR_EL + s * 0.05, 0], d: [-0.45, 0.42, 0.85], w: s * 1.3, h: s * 0.5 }; }
  else if (id === 'graph') c = { t: [Math.max(a.x - 0.18, THR27.x + 0.2), WY + WH * 0.47, WZ * 0.7], d: [0.04, 0.06, -1], w: 1.75, h: 0.62 };
  if (!c) c = CAMS.over; const F = free(c), k = 2 * Math.tan(20 * DEG), fw = Math.max(120, F.x1 - F.x0), fh = Math.max(90, F.y1 - F.y0), pxu = Math.min(fw / c.w, fh / c.h), D = F.h / (pxu * k), t = V(...c.t), d = V(...c.d).normalize(), p = t.clone().addScaledVector(d, D);
  const f = d.clone().negate(), rt = f.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 1e-4) rt.set(1, 0, 0); rt.normalize(); const uu = rt.clone().cross(f), sx = ((F.x0 + F.x1) / 2 - F.w / 2) / pxu, sy = ((F.y0 + F.y1) / 2 - F.h / 2) / pxu, sh = rt.multiplyScalar(-sx).addScaledVector(uu, sy); return { t: t.add(sh), p: p.add(sh), D };
}
const moving = v => v === 'chase' || v === 'graph' || v === 'fmap', anchor = v => { const c = v === 'graph' ? V(Math.max(S.ac.x - 0.18, THR27.x + 0.2), 0, 0) : v === 'fmap' ? V(Math.max(1.6, S.ac.x - THR27.x + 0.6) / 2, 0, 0) : v === 'chase' ? apos() : V(0, 0, 0); return c; };
let tw = null, lastA = null, lastTrk = 0, lastSc = '', lastFree = '';
function setView(v) { S.view = v; S.sc = FLV[v]; if (S.sc === 'flight') acUpdate(); }
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) { const p = s.getBoundingClientRect(), q = b.getBoundingClientRect(); s.scrollLeft += q.left - p.left - (p.width - q.width) / 2; } }
function go(id, instant) {
  const was = lastSc + (inCab(S._v || '') ? 'c' : ''); setView(id); S._v = id; camBar(); controls.enabled = !inCab(id); drawInst(); if (!inCab(id)) outCam(); const lab = S.sc === 'lab'; controls.minDistance = lab ? 2 : 0.03; controls.maxDistance = lab ? 160 : 60; updHud(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastA = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0); if (LES) LES.refresh(); const jump = was !== S.sc; lastSc = S.sc; lastFree = freeKey(); if (inCab(id)) { tw = null; visibility(); changed(); return; }
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; dirty = true; visibility(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1000 }; visibility(); changed();
}
let touched = false; const freeKey = () => { const f = free(CAMS[S.view]); return [f.x0, f.x1, f.y0, f.y1, f.w, f.h].map(v => Math.round(v / 12)).join(); };
function followCam() {
  if (tw) return; const k = freeKey(); if (k !== lastFree) { lastFree = k; if (!touched) { tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 450 }; return; } }
  if (!moving(S.view)) return; const an = anchor(S.view); if (!touched) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); lastA = an; lastTrk = S.ac.trk; return; }
  const d = an.clone().sub(lastA || an); lastA = an; camera.position.add(d); controls.target.add(d);
}
/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, sw = l => `<i class="sw" style="--c:${LC[l]}"></i>`;
const evName = () => (S.ev === 'any' ? 'Any event' : S.ev === 'none' ? 'All flights' : S.ev === 'comb' ? 'Unstable and long' : EVT[EI[S.ev]].n);
function count() { const c = [0, 0, 0, 0]; let n = 0; for (let i = 0; i < NFL; i++) if (shown(i)) { n++; c[levOf(i, S.view === 'td' && S.ev !== 'td' ? 'td' : S.ev, S.view === 'td' && S.ev !== 'td' ? 0 : S.sh)]++; } return { n, c }; }
const SHOWV = (e, v) => (e.k === 'spd' ? (v < 0 ? '−' : '+') + Math.abs(Math.round(v)) + ' kt' : e.k === 'g' ? v.toFixed(1) + ' g' : e.k === 'path' || e.k === 'loc' ? v.toFixed(1) + ' dot' : fmt(e.k === 'vs' ? Math.round(v / 10) * 10 : v) + e.u);
function hudHtml() {
  if (S.sc === 'lab') { if (S.view === 'rule') return row('Limit', '27,000 kg') + row('A321neo', '97,000 kg') + row('FDM', 'required'); if (S.view === 'people') return row('Name visible to', S.who === 1 ? 'gatekeeper' : 'nobody here') + row('Step', ['event found', 'crew asked', 'crew answers'][S.who]); return row('Flights this year', fmt(NFL)) + row('FDR', 'protected') + row('QAR', 'quick access'); }
  if (S.sc === 'flight') { const a = S.ac, P = PAR[S.par], h = evHit(), roll = a.ph === 'roll', done = S.t >= FL.P.td; return row('Height', fmt(Math.max(0, Math.round((a.ft - THR_FT) / 10) * 10)) + ' ft') + row(P.n, roll ? 'landed' : P.f(recV(a, S.par)), h && !roll ? 'bad' : 'ok') + row('Event', h ? sw(h.l) + 'level ' + h.l : 'none so far') + row('Touchdown', done ? fmt(FL.P.td !== undefined ? landing(FL).td : 0) + ' m' : 'not yet'); }
  if (S.pick >= 0) { const i = S.pick; return row('Month', MON[MOF[i]]) + EVT.filter(e => ['spd', 'vs', 'flap', 'td'].includes(e.k)).map(e => { const v = FD.pk[i][EI[e.k]], l = lvl(e, v); return row(e.s, (l ? sw(l) : '') + SHOWV(e, v), l ? 'bad' : 'ok'); }).join('') + '<tr><td colspan="2" class="bt"><button type="button" class="btn" id="opnBtn">Open this flight</button></td></tr>'; }
  const { n, c } = count(), t = c[1] + c[2] + c[3]; return row('Landings', fmt(n)) + (S.ev === 'none' && S.view !== 'td' ? '' : [1, 2, 3].map(l => row(sw(l) + 'Level ' + l, fmt(c[l]))).join('') + row('Per 100 landings', n ? pc1(t / n * 100) : '0'));
}
function hudTitle() { if (S.sc === 'lab') return { ac: 'A321neo', office: 'FDM office', people: 'One case', rule: 'Who must do it' }[S.view]; if (S.sc === 'flight') return 'Flight ' + flNo(FL.i) + (FL.i >= 0 ? ' · ' + MON[MOF[FL.i]] : ''); if (S.pick >= 0) return 'Flight ' + flNo(S.pick); return (S.view === 'td' && S.ev !== 'td' ? 'Long landing' : evName()) + (S.mon ? ' · ' + MON[S.mon - 1] : ''); }
function updHud() { const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', hudTitle()); }
hudTab.addEventListener('click', e => { if (e.target.closest('#opnBtn')) openFlight(S.pick); });
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz && S.sc !== 'lab' ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k !== key) { callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; } callEl.classList.toggle('lft', S.sc !== 'flight'); }
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
function syncCard() { updHud(); }
/* ---------- Antippen: Linie oder Klotz ---------- */
const ray = new T.Raycaster(); let dn = null;
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); controls.addEventListener('start', () => { tw = null; }); cv.addEventListener('wheel', () => { touched = true; }, { passive: true });
cv.addEventListener('pointermove', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) touched = true; });
cv.addEventListener('pointerup', e => { const d = dn; dn = null; if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 6 || S.sc !== 'fleet' || S.quiz) return; pickAt(e.clientX, e.clientY); });
function pickAt(cx, cy) {
  const b = cv.getBoundingClientRect(), mx = cx - b.left, my = cy - b.top; let best_ = -1, bd = phone() ? 22 : 13;
  if (S.view === 'td') { ray.setFromCamera(new T.Vector2(mx / b.width * 2 - 1, 1 - my / b.height * 2), camera); const h = ray.intersectObject(PILE)[0]; if (h) best_ = PIX[h.instanceId]; }
  else if (S.view !== 'ridge') for (let i = 0; i < NFL; i++) { if (!shown(i) || (S.only && !LEVS[i])) continue; const bonus = LEVS[i] ? 0.6 : 1; if (S.view === 'gate') { v3.copy(hitG(i)).project(camera); const q = Math.hypot((v3.x + 1) / 2 * b.width - mx, (1 - v3.y) / 2 * b.height - my) * bonus; if (q < bd) { bd = q; best_ = i; } continue; } let px = 0, py = 0; for (let j = 0; j < NP; j++) { v3.copy(linePt(i, j)).project(camera); const x = (v3.x + 1) / 2 * b.width, y = (1 - v3.y) / 2 * b.height; if (j && v3.z < 1) { const dx = x - px, dy = y - py, u = clamp(((mx - px) * dx + (my - py) * dy) / (dx * dx + dy * dy || 1), 0, 1), q = Math.hypot(px + dx * u - mx, py + dy * u - my) * bonus; if (q < bd) { bd = q; best_ = i; } } px = x; py = y; } }
  S.pick = best_; const v = $('[data-fk=vals]'); if (best_ >= 0 && document.body.classList.contains('ar-fk-nov') && v) v.click(); updHud(); changed();
}
const PARQ = { spd: 'spd', vs: 'vs', path: 'path', loc: 'loc', thr: 'n1', flap: 'spd', td: 'spd', g: 'vs' };
function openFlight(i) { const ev = PARQ[S.ev] || (EVT.map(e => [lvl(e, FD.pk[i][EI[e.k]]), e.k]).sort((a, b) => b[0] - a[0])[0] || [0, 'spd'])[1]; pend = { i, par: PARQ[ev] || S.par, }; if (PARQ[S.ev]) pend.par = PARQ[S.ev]; document.querySelector('.ar-tab[data-tab=flight]').click(); }
let pend = null;
/* ---------- Menüs ---------- */
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); S.play = true; syncUi(); }));
$('#evBtns').innerHTML = [['any', 'Any event', 'all eight together']].concat(EVT.map(e => [e.k, e.n, e.d])).map(([k, n, s]) => `<button type="button" data-e="${k}"${k === 'any' ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
on('#evBtns [data-e]', d => { S.ev = d.e; S.sh = 0; S.pick = -1; if (d.e === 'td' && S.view !== 'td') go('td'); });
$('#limSl').addEventListener('input', e => { const E_ = EVT[EI[S.ev]]; if (!E_) return; S.sh = Math.round((+e.target.value - E_.lim[0]) * 100) / 100; syncUi(); });
$('#monSl').addEventListener('input', e => { S.mon = +e.target.value; S.yr = 12; S.pick = -1; syncUi(); });
$('#exSl').addEventListener('input', e => { S.ex = +e.target.value; syncUi(); });
$('#corBtn').addEventListener('change', e => { S.corr = e.target.checked; if (S.corr && !['over', 'side', 'top'].includes(S.view)) go('side'); syncUi(); }); $('#onlBtn').addEventListener('change', e => { S.only = e.target.checked; syncUi(); });
const CS = [['good', 'By the book', 'no event', 'spd'], ['fast', 'Fast approach', 'speed, level 3', 'spd'], ['sink', 'Dive', 'sink rate', 'vs'], ['offs', 'Beside the line', 'localizer', 'loc'], ['late', 'Late flaps', 'and too fast', 'spd'], ['thr', 'Low thrust', 'below 500 ft', 'n1'], ['long', 'Long landing', 'the longest of the year', 'spd'], ['hard', 'Hard landing', 'peak at touchdown', 'vs'], ['spike', 'Speed peaks', 'false data', 'spd'], ['freeze', 'Frozen speed', 'false data', 'spd'], ['bend', 'Localizer bend', 'false data', 'loc']];
$('#csBtns').innerHTML = CS.map(([k, n, s], i) => `<button type="button" data-c="${k}"${i === 10 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
on('#csBtns [data-c]', d => { const c = CS.find(q => q[0] === d.c), g = !!GLK[d.c]; S.sel = g ? 'good' : d.c; S.gl = g ? d.c : ''; S.par = c[3]; startAt(d.c === 'bend' ? 'h500' : 'h1000', d.c === 'freeze' ? -30 : -12); go(inCab(S.view) || S.view === 'chase' ? S.view : 'graph'); });
$('#parSeg').innerHTML = Object.entries({ spd: 'Speed', vs: 'Sink', path: 'G/S', loc: 'LOC', n1: 'N1' }).map(([k, n]) => `<button type="button" data-p="${k}">${n}</button>`).join('');
on('#parSeg [data-p]', d => { S.par = d.p; if (S.view !== 'graph') go('graph'); }); on('#durSeg [data-d]', d => { S.dur = +d.d; }); $('#winBtn').addEventListener('change', e => { S.win = e.target.checked; syncUi(); });
$('#trEv').innerHTML = ['any', 'td', 'spd', 'vs', 'flap', 'comb'].map(k => `<button type="button" data-e="${k}">${{ any: 'Any event', td: 'Long landing', spd: 'High speed', vs: 'Sink rate', flap: 'Late flaps', comb: 'Unstable and long' }[k]}</button>`).join('');
on('#trEv [data-e]', d => { S.ev = d.e; S.sh = 0; }); on('#bsSeg [data-b]', d => { S.base = d.b; }); on('#trPlay', () => { S.yr = 0; if (S.view !== 'ridge') go('ridge'); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [0.5, 1, 2, 4];
const fin = () => (S.sc === 'fleet' ? S.yr >= 12 : S.t >= Math.min(flEnd(), (FL.P.td || 1e9) + 7) - 0.02);
function togglePlay() { if (S.sc === 'fleet' && S.yr >= 12) { S.yr = 0; S.play = true; } else if (S.sc === 'flight' && fin()) { startAt(...S.from); S.play = true; go(S.view); } else S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01); S.rate = RATES[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { if (S.sc === 'fleet') { S.yr = +e.target.value; } else { S.t = +e.target.value; S.evT = S.t; acUpdate(); placeAc(-1); } S.play = false; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } if (AN.on && '123'.includes(e.key)) judge(['false', 'stat', 'call'][+e.key - 1]); });
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function syncUi() {
  acUpdate(); camBar(); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#evBtns [data-e]', d => d.e === S.ev); pr('#trEv [data-e]', d => d.e === S.ev); pr('#bsSeg [data-b]', d => d.b === S.base); pr('#camSeg [data-v]', d => d.v === S.view); pr('#parSeg [data-p]', d => d.p === S.par); pr('#durSeg [data-d]', d => +d.d === S.dur); pr('#csBtns [data-c]', d => (S.gl ? d.c === S.gl : d.c === S.sel));
  const E_ = EVT[EI[S.ev]], L = $('#limSl'); $('#limBox').hidden = !E_; if (E_) { L.min = E_.rg[0]; L.max = E_.rg[1]; L.step = E_.st; L.value = E_.lim[0] + S.sh; const v = E_.lim[0] + S.sh; setOut('#limOut', (E_.k === 'spd' ? 'VAPP + ' : E_.rev ? 'below ' : 'above ') + (E_.st < 1 ? v.toFixed(E_.st < 0.1 ? 2 : 1) : fmt(v)) + E_.u); }
  $('#monSl').value = S.mon; setOut('#monOut', S.mon ? MON[S.mon - 1] + ', ' + MFL[S.mon - 1] + ' landings' : 'whole year'); $('#exSl').value = S.ex; setOut('#exOut', S.ex === 1 ? 'true size' : '× ' + S.ex); $('#corBtn').checked = S.corr; $('#onlBtn').checked = S.only; $('#winBtn').checked = S.win;
  const pb = $('#playBtn'); pb.innerHTML = S.play && !fin() ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play && !fin() ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + (S.rate === 0.5 ? '½' : S.rate)); $('#timebar').hidden = S.sc === 'lab'; const sl = $('#tSl'); sl.max = S.sc === 'fleet' ? 12 : Math.min(flEnd(), FL.P.td + 7); sl.value = S.sc === 'fleet' ? S.yr : S.t;
  pr('#anBtns [data-a]', d => AN.over && AN.cs && d.a === AN.cs.a); $$('#anBtns button').forEach(b => { b.disabled = AN.over; }); $('#anNew').textContent = AN.over ? 'Next case' : 'Another case'; setOut('#anScore', AN.score.n ? `${AN.score.ok} of ${AN.score.n} right` : 'No case judged yet');
  tables(); updHud(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function tables() {
  if ($('#fltTbl').offsetParent) { const { n, c } = count(), t = c[1] + c[2] + c[3]; setOut('#fltTbl', tr('Landings', fmt(n)) + tr('With an event', fmt(t)) + tr('of these level 3', fmt(c[3]), c[3] ? 'n' : 'y') + tr('Per 100 landings', n ? pc1(t / n * 100) : '0')); drawDist(); }
  if ($('#oneTbl').offsetParent) { const pk = peaks(FL, GLX, S.dur); setOut('#oneTbl', EVT.map((e, k) => { const l = lvl(e, pk[k]); return `<tr><td>${e.n}</td><td>${l ? sw(l) + 'level ' + l + ' ' : ''}<small>${SHOWV(e, pk[k])}</small></td></tr>`; }).join('')); drawOne(); }
  if ($('#trC').offsetParent) { drawTrend(); const q = (m, k) => pctl(mPk(m, k), 0.5); setOut('#trTbl', '<tr><td></td><td>Apr</td><td>Jul</td><td>Dec</td></tr>' + [['Touchdown', 'td', ' m'], ['Speed above VAPP', 'spd', ' kt'], ['Flaps FULL at', 'flap', ' ft']].map(([n, k, u]) => `<tr><td>${n}</td>` + [4, 7, 12].map(m => `<td>${fmt(k === 'flap' ? Math.round(q(m, k) / 10) * 10 : q(m, k))}${u}</td>`).join('') + '</tr>').join('')); }
}
/* ---------- Kurven im Menü ---------- */
// Verteilung des gewählten Ereigniswerts über alle gezeigten Flüge
function drawDist() {
  const W_ = 340, H_ = 170, g = chartBase('#dsC', W_, H_); if (!g) return; const e = EVT[EI[S.ev]] || EVT[EI.td], k = EI[e.k], v = []; for (let i = 0; i < NFL; i++) if (shown(i)) v.push(FD.pk[i][k]); const rg = { spd: [-6, 40], vs: [640, 1600], path: [0, 2.4], loc: [0, 2.4], flap: [500, 1700], thr: [34, 60], td: [150, 1150], g: [1, 2.8] }[e.k], nb = 34, B = new Array(nb).fill(0), sh = S.ev === e.k ? S.sh : 0; v.forEach(q => { B[clamp(Math.floor((q - rg[0]) / (rg[1] - rg[0]) * nb), 0, nb - 1)]++; });
  const mx = Math.max(1, ...B), X = q => 10 + (q - rg[0]) / (rg[1] - rg[0]) * 320, m = css('--ar-muted'); B.forEach((n, i) => { const a = rg[0] + (i + 0.5) * (rg[1] - rg[0]) / nb, l = lvl(e, a, sh), h = n ? Math.max(2, Math.sqrt(n / mx) * 112) : 0; g.fillStyle = l ? LC[l] : '#4f86d1'; g.fillRect(11 + i * 320 / nb, 142 - h, 320 / nb - 2, h); }); g.fillStyle = m; g.fillRect(10, 142, 320, 1); e.lim.forEach((l, i) => { const x = X(l + sh); if (x > 10 && x < 330) { g.strokeStyle = LC[i + 1]; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 142); g.stroke(); g.setLineDash([]); } });
  g.fillStyle = css('--ar-text'); g.textAlign = 'left'; g.fillText(e.n + (e.u.trim() ? ',' + e.u : ''), 10, 13); g.fillStyle = m; [0, 0.5, 1].forEach(u => { const q = rg[0] + u * (rg[1] - rg[0]); g.textAlign = u === 0 ? 'left' : u === 1 ? 'right' : 'center'; g.fillText(rg[1] < 5 ? q.toFixed(1) : fmt(q), 10 + u * 320, 158); });
}
// Fahrt des Flugs im üblichen Bereich der Flotte
let bandS = null;
function drawOne() {
  const W_ = 340, H_ = 176, g = chartBase('#oneC', W_, H_); if (!g) return; bandS = bandS || { kt: FNM.map((n, j) => bandOf((i, q) => FD.kt[i * NP + q], j, 0)), vs: FNM.map((n, j) => bandOf((i, q) => FD.vs[i * NP + q] * 10, j, 0)) }; const vs = S.par === 'vs', B = vs ? bandS.vs : bandS.kt, rg = vs ? [0, 2100] : [120, 225], X = n => 10 + (6.5 - n) / 6.5 * 320, YY = v => 146 - clamp((v - rg[0]) / (rg[1] - rg[0]), 0, 1) * 122, m = css('--ar-muted'), kk = vs ? 'vs' : 'spd';
  g.fillStyle = 'rgba(14,165,233,.24)'; g.beginPath(); FNM.forEach((n, j) => g[j ? 'lineTo' : 'moveTo'](X(n), YY(B[j][2]))); [...FNM.keys()].reverse().forEach(j => g.lineTo(X(FNM[j]), YY(B[j][0]))); g.fill(); g.strokeStyle = '#0ea5e9'; g.setLineDash([4, 3]); g.beginPath(); FNM.forEach((n, j) => g[j ? 'lineTo' : 'moveTo'](X(n), YY(B[j][1]))); g.stroke(); g.setLineDash([]);
  g.strokeStyle = COWN; g.lineWidth = 2.4; g.beginPath(); let k = 0; for (const r of FL.S) { if (r.nm > 6.5 || r.ph === 'roll') continue; g[k++ ? 'lineTo' : 'moveTo'](X(r.nm), YY(recorded(FL, r, kk, GLX))); } g.stroke(); g.lineWidth = 1; g.fillStyle = css('--ar-text'); g.textAlign = 'left'; g.fillText(vs ? 'Sink rate, ft/min' : 'Speed, kt', 10, 13); g.fillStyle = m; g.fillRect(10, 146, 320, 1); [6, 4, 2, 0].forEach(n => { g.textAlign = n ? 'center' : 'right'; g.fillText(n ? n + ' NM' : 'runway', n ? X(n) : 330, 164); });
}
function drawTrend() {
  const W_ = 340, H_ = 176, g = chartBase('#trC', W_, H_); if (!g) return; const D_ = MON.map((_, m) => monStat(m, S.ev, S.sh)), f = d => (S.base === 'rate' ? d.r : d.n), mx = Math.max(1, ...D_.map(f)), m_ = css('--ar-muted'), t = css('--ar-text'); D_.forEach((d, i) => { const x = 10 + i * 26.8, h = f(d) / mx * 104; g.fillStyle = i >= 4 && i <= 8 ? LC[2] : '#4f86d1'; g.globalAlpha = S.yr > i ? 1 : 0.25; g.fillRect(x, 146 - h, 21, h); g.globalAlpha = 1; g.fillStyle = t; g.textAlign = 'center'; g.fillText(S.base === 'rate' ? pc1(d.r) : d.n, x + 10.5, 141 - h); g.fillStyle = m_; g.fillText(MON[i], x + 10.5, 163); }); g.fillStyle = m_; g.fillRect(10, 146, 320, 1); g.fillStyle = t; g.textAlign = 'left'; g.fillText(evName() + (S.base === 'rate' ? ', per 100 landings' : ', number of flights'), 10, 13);
}
function visibility() {
  const it = []; if (S.sc === 'fleet' && ['over', 'side', 'top', 'gate', 'td', 'ridge'].includes(S.view)) { if (S.view !== 'ridge') it.push([S.view === 'td' ? '#22a55b' : S.view === 'gate' ? '#7fb2ff' : '#3f74c4', 'No event']); if (S.ev !== 'none' || S.view === 'td') it.push([LC[1], 'Level 1'], [LC[2], 'Level 2'], [LC[3], 'Level 3']); if (S.view === 'ridge') it.push(['#38bdf8', 'Median'], [LC[2], S.base === 'rate' ? 'Events per 100' : 'Number of events']); if (S.pick >= 0) it.push([COWN, 'Your flight']); } else if (S.sc === 'flight' && S.view === 'graph') it.push(['#7dd3fc', 'Recorded'], [LC[1], 'Level 1'], [LC[2], 'Level 2'], [LC[3], 'Level 3']);
  const lg = $('#legend'); lg.hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('') + (S.sc === 'fleet' && ['over', 'side', 'top'].includes(S.view) && S.ex > 1 ? `<span class="nt">Deviations drawn × ${S.ex}</span>` : ''));
}
function buildInfo() { $('#specs').innerHTML = [['Mass limit', 'more than 27,000 kg'], ['Techniques', 'events, all flights, statistics'], ['Event', 'value, limit, condition, duration'], ['Speed', 'VAPP + 15, 20, 28 kt'], ['Sink rate', '1,100, 1,200, 1,500 ft/min'], ['Path', '1, 1.5, 2 dots'], ['Landing flaps', '1,000, 800, 600 ft'], ['Touchdown', '750, 900, 1,050 m'], ['Loop', 'find, assess, act, check']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }
/* ---------- Grösse, Dunst, Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); dirty = true; }
window.addEventListener('resize', resize); function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now) {
  const cab = inCab(S.view), lab = S.sc === 'lab';
  if (!cab) { if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; lastA = anchor(S.view); } } else { followCam(); if (!tw) controls.update(); }
    if (!lab) { const g = hAt(camera.position.x, camera.position.z) + 0.006; if (camera.position.y < g) camera.position.y = g; } else if (camera.position.y < FY + 0.3) camera.position.y = FY + 0.3; }
  const nr = lab ? 0.1 : cab ? 0.012 : clamp(Math.min(camera.position.y - THR_EL, camera.position.distanceTo(controls.target)) * 0.05, 0.0012, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  if (lab) { drawLab(now); renderer.render(LAB, camera); updLabels(); updCall(now); return; }
  drawFleet(); if (S.sc === 'flight') { scaleOwn(); placeAc(0); if (cab) cabCams(); liveCockpit(S.ac); } drawFlight(); CU.step(); TREES.step(camera.position, window.FDM_STOP); waterU.uT.value = now / 1000; scene.fog.density = cab || S.view === 'chase' ? 0.02 : 0.013; skyU.uHazeC.value.set(TH.fog); skyU.uHaze.value = 0; skyU.uHigh.value = 0.6;
  if (S.sc === 'flight') { drawScreens(now); setLabel(lbV, PAR[S.par].n + ' ' + (S.ac.ph === 'roll' ? '' : PAR[S.par].f(recV(S.ac, S.par))), ''); } setLabel(lbBar, S.base === 'rate' ? 'Events per 100' : 'Number of events', ''); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  updLabels(); updCall(now);
}
function tick(now) {
  if (!window.FDM_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { const f0 = fin(); advance(dt); if (S.sc === 'flight') { placeAc(dt * S.rate); spinFans(dt); } if (fin() !== f0) syncUi(); } render(now);
  if (now - lastUi > 180) { lastUi = now; updHud(); if (S.sc === 'fleet') { $('#tSl').value = S.yr; setOut('#tOut', S.yr >= 12 ? 'Dec' : MON[Math.floor(S.yr)]); } else if (S.sc === 'flight') { $('#tSl').value = S.t; setOut('#tOut', fmt(Math.max(0, Math.round((S.ac.ft - THR_FT) / 10) * 10)) + ' ft'); } if (LES && LES.current >= 0) lesAfter(); if (S.play && S.sc === 'fleet' && S.yr < 12) tables(); }
}
/* ---------- Los ---------- */
camera.far = 400; camera.updateProjectionMatrix(); acUpdate(); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  if (n !== 'train' || tab0 !== 'train') { quizOff(); trainOff(); } if (n === tab0) return; tab0 = n; touched = false; callT = 0; hitSaid = ''; const base = o => { setNight(false); Object.assign(S, DEF, o); S.pick = -1; };
  if (n === 'train') openTrain(TRK); else if (n === 'fleet') { base({ ev: 'any' }); go('over'); syncUi(); } else if (n === 'flight') { const p = pend; pend = null; base(p ? { sel: p.i, par: p.par } : { sel: 'fast' }); setView('graph'); startAt('h1000', -14); go('graph'); syncUi(); } else if (n === 'trends') { base({ ev: 'td' }); go('ridge'); syncUi(); } else if (LES && LES.current >= 0) setupLesson(LES.current); else { base({}); go('over'); syncUi(); } changed();
}, onLayout: resize });
let TRK = 'an'; function openTrain(k) { TRK = k; $('#anBox').hidden = k !== 'an'; $('#quBox').hidden = k !== 'qu'; $$('#trnSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); if (k === 'an') trainOn(); else { trainOff(); if (!S.quiz) newQuestion(); } }
$$('#trnSeg [data-k]').forEach(b => b.addEventListener('click', () => openTrain(b.dataset.k)));
$('#camSeg').addEventListener('click', () => { touched = false; }, true);
if (LES.current < 0) { S.yr = 0; go('over', true); } syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
