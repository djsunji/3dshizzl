// Start: Ort wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Reiter mit Reglern und Radarbild, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) {
  S.mode = m; S.t = t || 0; recompute(); applyMode(); buildViews(); S.play = !!play && R.T > 0; runAll(S.t);
  const L = views().map(v => v[0]); go(view && (L.includes(view) || EXTRA[view]) ? view : L[0]); changed(); syncUi();
}
// neu rechnen nach einer Änderung; t null: Zeit behalten; play false: angehalten
function restart(t, play) { recompute(); applyMode(); buildViews(); if (t !== null) S.t = Math.min(t, R.T); S.play = play !== false && R.T > 0; runAll(S.t); go(S.view); changed(); syncUi(); if (LES) LES.refresh(); }

/* ---------- Kameras ---------- */
const CV = { all: ['all', 'Whole cabin', 'Cabin'], deck: ['deck', 'Flight deck', 'Deck'] };
const VIEWS = {
  calm: [CV.all, CV.deck], door: [['door', 'At the door', 'Door'], CV.deck, ['aisle', 'From the cabin', 'Aisle']], search: [CV.all, ['front', 'Front', 'Front'], ['rear', 'Rear', 'Rear']],
  special: [['spec', 'Rear cabin', 'Rear'], ['armed', 'Armed person', 'Armed'], CV.all], unruly: [['inc', 'At the incident', 'Incident'], CV.all, CV.deck],
  article: [['fund', 'At the article', 'Article'], ['lrbl', 'Least-risk location', 'LRBL'], CV.all], press: [['press', 'Whole cabin', 'Cabin'], ['psec', 'Cross-section', 'Section']],
  flight: [['side', 'From the side', 'Side'], ['behind', 'Behind', 'Behind'], ['above', 'From above', 'Above']],
  iso: [['pad', 'At the aircraft', 'Aircraft'], ['high', 'From above', 'Above'], ['near', 'At the stairs', 'Stairs'], ['crowd', 'Assembly point', 'Assembly']],
  hijack: [['pad', 'At the aircraft', 'Aircraft'], ['high', 'From above', 'Above'], ['port', 'Airport', 'Airport']], zones: [['zones', 'Overview', 'All'], ['zplan', 'From above', 'Above'], ['zapron', 'On the apron', 'Apron']],
};
const CLOSE = { inc: 1, fund: 1, spec: 1, armed: 1, lrbl: 1 };
const EXTRA = { all: 1, deck: 1 }, vKey = () => S.mode === 'cabin' ? S.sc : S.mode === 'flight' ? 'flight' : S.gsc === 'iso' && S.gcase === 'hijack' ? 'hijack' : S.gsc, views = () => VIEWS[vKey()];
function buildViews() { const seg = $('#camSeg'), k = vKey(); if (seg._k === k) return; seg._k = k; seg.innerHTML = views().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); if (S.mode !== 'cabin' && !views().some(v => v[0] === S.view)) S.view = views()[0][0]; if (S.mode === 'cabin' && !views().some(v => v[0] === S.view) && !EXTRA[S.view]) S.view = views()[0][0]; }
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const asp = Math.max(0.5, stage.clientWidth / Math.max(1, stage.clientHeight)), f = Math.max(phone() ? 1.25 : 1, 1.25 / asp), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) }), c = ACF.position;
  if (S.mode === 'cabin') { const a = SEC.SEATS[SEC.ART], u = SEC.SEATS[SEC.UNR], at = (X, w, h, d) => far(P(X, 4.15, 0.2), P(X + w, h, -d));
    if (id === 'deck') return far(P(3.5, 4.0, 0), P(1.9, 5.5, -4.6)); if (id === 'door') return far(P(4.4, 4.35, 0), P(6.4, 5.5, -5.2)); if (id === 'aisle') return { t: P(4, 4.5, 0), p: P(9.4, 5.0, 0), fov: 50 };
    if (id === 'front') return at(9.5, -5, 7.4, 12.5); if (id === 'rear') return at(32, 5, 7.4, 12.5); if (id === 'spec') return at(33.4, -2.0, 6.7, 4.4); if (id === 'armed') return at(28.0, -2.0, 6.8, 4.0);
    if (id === 'inc') return S.lvl === 4 ? far(P(5.0, 4.3, 0), P(7.3, 5.6, -5.4)) : far(P(u.X, 4.1, 0), P(u.X - 1.6, 6.9, -4.0)); if (id === 'fund') return far(P(a.X, 3.85, 0.1), P(a.X - 1.0, 6.9, -2.9)); if (id === 'lrbl') return far(P(35.3, 4.0, 0.6), P(33.0, 5.7, -5.6));
    if (id === 'psec') return far(P(16, 3.9, 0), P(9.5, 5.4, -9)); if (id === 'press') return far(P(20.5, 3.6, 0), P(27, 12, -42)); return far(P(20.8, 3.0, 0), P(25.5, 17, -43)); }
  if (S.mode === 'flight') { const k = S.vsm === 2000 && S.fsc === 'lost' ? 1.55 : 1, a = SEC.own(S, S.t).hdg * DEG, dx = Math.cos(a), dz = Math.sin(a), y = SEC.own(S, S.t).ft * SEC.FT, g = phone() ? 0.8 : 1, rel = (x, h, z) => V(c.x + dx * x - dz * z, y + h * k, c.z + dz * x + dx * z);
    if (id === 'above') return far(rel(250, 0, 0), rel(-330 * g, 1500 * g, 60)); if (id === 'behind') return far(rel(260, 0, 0), rel(-760 * k * g, 330 * g, 260 * k * g)); return far(rel(120, 10, 0), rel(-250 * k, 150, -830 * k * (phone() ? 0.9 : 1))); }
  const p = SEC.PADS[S.pad];
  if (id === 'zones') return far(V(-90, 0, -250), V(190, 270, 330)); if (id === 'zplan') return far(V(-90, 0, -235), V(-89, 720, 90)); if (id === 'zapron') return far(V(-70, 6, -300), V(90, 34, -120));
  if (id === 'high') return far(V(p.x + (S.pad === 'd' ? 60 : 0), 0, p.z + 20), V(p.x + 70, 380, p.z + 330)); if (id === 'port') return far(V(-60, 0, -200), V(340, 620, 780));
  if (id === 'crowd') return far(V(R.as.x, 1, R.as.z), V(R.as.x + (S.wf === 'w' ? -34 : 34), 15, R.as.z + 36));
  if (id === 'near') return far(V(c.x - 5, 2, c.z + (S.t < SEC.GT.STOP ? 0 : 2)), V(c.x - 30, 11, c.z - 34)); const s = S.wf === 'w' ? -1 : 1; if (S.gcase === 'bomb') return far(V(p.x + s * 100, 0, p.z + 6), V(p.x + s * 108, 105, p.z + 268)); return far(V(p.x + s * 26, 2, p.z), V(p.x + s * 88, 40, p.z + 108));
}
let tw = null; const FOLLOW = { flight: 1 };
function go(id, instant) {
  S.view = id; const cab = S.mode === 'cabin', inner = id === 'aisle'; setSkin(cab && !inner); glassIn(cab && !inner, S.sc === 'door' || (S.sc === 'unruly' && S.lvl === 4 && id === 'inc') || id === 'lrbl' || id === 'spec', CLOSE[id]); E.G.cabin.visible = S.mode !== 'flight';
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  const c = camPose(id); camera.fov = c.fov || 36; camera.updateProjectionMatrix(); controls.maxDistance = cab ? 140 : 3200; controls.maxPolarAngle = cab ? Math.PI * 0.8 : S.mode === 'flight' ? Math.PI * 0.85 : Math.PI * 0.49;
  if (instant || inner || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; dirtyCam = true; if (LES) LES.refresh(); changed();
}
let lastMode = '', dirtyCam = true;

/* ---------- Beschriftungen ---------- */
const inC = k => S.mode === 'cabin' && (!k || S.sc === k), inF = () => S.mode === 'flight', inG = () => S.mode === 'ground' && S.gsc === 'iso', inZ = () => S.mode === 'ground' && S.gsc === 'zones', seatP = (i, h) => { const s = SEC.SEATS[i]; return P(s.X, FLY + h, s.z); };
const wide = () => S.view === 'all' || S.view === 'press';
label('Flight crew', '', C.blue, () => P(2.8, 5.45, 0), () => inC() && (S.view === 'deck' || inC('calm')), 3);
label('Cabin crew', '', C.mag, () => P(5.75, FLY + 1.95, -0.2), () => inC('calm') || (inC('article') && S.view === 'all'), 4); label('Cabin crew', '', C.mag, () => P(35.2, FLY + 1.95, 0), () => inC('calm') && S.view === 'all', 5);
const FDL = label('Flight crew compartment door', '', C.green, () => V(FD.c.x, FD.c.y + 1.3, 0), () => inC('door') || (inC('unruly') && S.lvl === 4), 1);
const WHO = label('Cabin crew', '', C.mag, () => P(FD.X + 0.95, FLY + (S.dcase === 'ok' ? 1.9 : 2.5), 0), () => inC('door') && S.t > CT.CALL && (S.t < CT.IN - 1 || S.dcase !== 'ok'), 2);
const UNL = label('Level', '', C.red, () => S.lvl === 4 ? P(FD.X + 0.62, FLY + 2.5, 0) : seatP(SEC.UNR, S.lvl === 3 ? 2.05 : 2.5), () => inC('unruly') && S.view !== 'deck', 1);
label('Deportee', 'under escort', C.amber, () => seatP(SEC.DEP[0], 2.0), () => inC('special') && S.view !== 'armed', 1); label('Escorts', '', C.green, () => seatP(SEC.DEP[2], 1.95).add(V(-0.9, 0, 0)), () => inC('special') && S.view === 'spec', 2); label('Armed person', 'number and seat known', C.blue, () => seatP(SEC.ARMED, 2.0), () => inC('special'), 1);
label('Suspicious article', '', C.red, () => BAG.position.clone().add(V(0, 1.15 + (PILE.visible ? 0.2 : 0), 0)), () => inC('article') && S.t >= CT.FOUND, 1); label('Least-risk bomb location', 'aft right door', C.green, () => P(LRX, FLY + 0.35, LRZ), () => inC('article') && S.mv === 'lrbl' && S.t < CT.COVER, 2);
const PRL = label('Differential pressure', '', C.red, () => P(20.5, 6.9, 0), () => inC('press'), 1);
const AL = ARE.map(a => label(a.a.n, '', C.grey, () => a.a.ext ? P(20, 8.2, 0) : a.g.position.clone().add(V(0, a.a.b[2] > 3 ? 1.3 : -0.5, 0)), () => a.g.visible, 3));
const OWL = label('Your aircraft', '', C.mag, () => ACF.position.clone().add(V(0, E.CY * ZOOM - (phone() ? 125 : 62), 0)), inF, 2);
const TFL = ['b789', 'a359'].map((k, i) => label(FLEET[k].n, '', C.blue, () => FLEET[k].g ? FLEET[k].g.position.clone().add(V(0, 50, 0)) : V(0, 0, 0), () => inF() && FLEET[k].g && FLEET[k].g.visible, 2 + i));
const LVLL = LVL.map((l, i) => label('FL350', '', '#6d8fc7', () => l.g.position.clone().add(S.view === 'side' ? V(330, 0, 420) : V(-60, 0, 520)), () => inF() && S.view !== 'above', 4)); label('Assigned track', '', C.mag, () => V(ACF.position.x + 420, 0, 0), () => inF() && S.view !== 'side', 3);
const VSL = VSEP.map(b => label('Vertical separation', '', C.green, () => b.position.clone().add(V(0, 22, 0)), () => inF() && b.visible, 0));
const PDL = {}; for (const k in SEC.PADS) { const p = SEC.PADS[k]; PDL[k] = label(k === 'd' ? 'Isolated parking position' : p.n, '', C.grey, () => V(p.x, 14, p.z), () => inG(), k === S.pad ? 1 : 3); }
label('Fuel tanks', '', C.amber, () => V(430, 18, -341), () => inG() && S.pad !== 'd', 4); label('Fuel line', 'underground', C.amber, () => V(900, 1, SEC.PIPE_Z), () => inG() && S.pad === 'c', 2); label('Terminal', '', C.grey, () => V(-120, 18, -330), () => inG(), 5);
label('Assembly point', 'upwind, 200 m', C.green, () => V(R.as.x, 4, R.as.z), () => inG() && ASM.visible, 2); label('Wind', '', C.blue, () => V(WARR.position.x + (S.wf === 'w' ? 26 : -26), 3, WARR.position.z), () => inG() && WARR.visible && S.view !== 'near', 4); label('Fire services', '', C.red, () => TRUCKS[0].g.position.clone().add(V(0, 6, 0)), () => inG() && S.t > 40, 5);
label('Landside', 'open to everybody', C.land, () => V(-190, 18, -385), inZ, 1); label('Airside', 'controlled access', C.air, () => V(-340, 4, -110), inZ, 2); label('Security restricted area', 'only after screening', C.sra, () => V(-100, 18, -240), inZ, 1);
function dynLabels() {
  if (inC('door') || inC('unruly')) { const u = S.sc === 'door' && S.dcase === 'ok' && S.t > CT.OPEN && S.t < CT.LOCK; setLabel(FDL, 'Flight crew compartment door', u ? 'released' : 'locked', u ? C.green : C.red); }
  if (inC('door')) setLabel(WHO, S.dcase === 'ok' ? 'Cabin crew' : 'Unknown person', S.dcase === 'ok' ? 'calls on the interphone' : 'not a crew member', S.dcase === 'ok' ? C.mag : C.red);
  if (inC('unruly')) setLabel(UNL, 'Level ' + S.lvl, SEC.LEVELS[S.lvl].n, S.lvl > 2 ? C.red : C.amber);
  if (inC('press')) { const d = SEC.dp(S.alt, S.cab), l = SEC.dpLevel(d); setLabel(PRL, 'Differential pressure', d.toFixed(1) + ' psi', { high: C.red, mid: C.amber, low: C.green }[l]); }
  if (inF()) { const a = SEC.own(S, S.t), L = SEC.levels(S); setLabel(OWL, 'Your aircraft', flT(a.ft) + (S.t >= SEC.FT_.CODE ? ' · 7500' : ' · 2341')); SEC.traffic(S, S.t).forEach((q, i) => setLabel(TFL[i], FLEET[q.k].n, SEC.FL(q.ft))); LVLL.forEach((l, i) => setLabel(l, SEC.FL(L[i]), '')); VSL.forEach((l, i) => { if (VSEP[i].visible) setLabel(l, 'Vertical separation', fmt(Math.round(VSEP[i].v / 10) * 10) + ' ft', VSEP[i].v < 400 ? C.red : C.green); }); }
  if (inG()) for (const k in PDL) { const c = SEC.padCheck(k), on = k === S.pad; PDL[k].pr = on ? 1 : 6; setLabel(PDL[k], k === 'd' ? 'Isolated parking position' : SEC.PADS[k].n, on ? (c.ok ? 'nothing within 100 m' : c.pipe ? 'above a fuel line' : Math.round(c.d) + ' m to ' + c.near.n) : '', on ? (c.ok ? C.green : C.red) : C.grey); }
}
const flT = ft => Math.abs(ft % 1000) < 5 || Math.abs(ft % 500) < 5 ? SEC.FL(Math.round(ft / 100) * 100) : 'FL' + Math.round(350 + ft / 100);

/* ---------- Anzeige oben rechts, Ansage ---------- */
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
function hudHtml() {
  if (inC()) { const sc = S.sc;
    if (sc === 'press') { const d = SEC.dp(S.alt, S.cab); return row('Aircraft', fmt(S.alt) + ' ft') + row('Cabin altitude', fmt(S.cab) + ' ft') + row('Difference', d.toFixed(1) + ' psi', SEC.dpLevel(d) === 'high' ? 'bad' : 'ok'); }
    if (sc === 'door') { const u = S.dcase === 'ok' && S.t > CT.OPEN && S.t < CT.LOCK; return row('Door', u ? 'released' : 'locked', u ? '' : 'ok') + row('At the door', S.t < CT.CALL ? 'nobody' : S.dcase === 'ok' ? 'crew member' : 'unknown person', S.t >= CT.CALL && S.dcase !== 'ok' ? 'bad' : ''); }
    if (sc === 'article') { const X = S.mv === 'lrbl' && S.t > CT.MV2 ? LRX : SEC.SEATS[SEC.ART].X, m = SEC.SEATS.reduce((a, s, i) => { if (!SEC.taken[i]) return a; const j = R.rs[i] !== undefined && S.t > CT.CLR2 ? R.rs[i] : i; return Math.min(a, Math.abs(SEC.SEATS[j].X - X)); }, 99); return row('Article', S.t < CT.FOUND ? 'not found yet' : S.mv === 'lrbl' && S.t > CT.MV2 ? 'at the LRBL' : S.mv === 'lrbl' && S.t > CT.MOVE ? 'being moved' : 'not touched') + row('Nearest passenger', m < 0.4 ? 'same row' : m.toFixed(1) + ' m', S.t > CT.FOUND && m < 2 ? 'bad' : 'ok'); }
    if (sc === 'search') { const k = Math.min(R.list.length, Math.floor(S.t / CT.STEP)); return row('Procedure', S.srch === 'search' ? 'Security search' : 'Security check') + row('Areas done', k + ' of ' + R.list.length, 'ok'); }
    if (sc === 'unruly') return row('Threat', 'Level ' + S.lvl, S.lvl > 2 ? 'bad' : '') + row('Kind', SEC.LEVELS[S.lvl].s) + row('Flight deck door', 'locked', 'ok');
    if (sc === 'special') return row('Under escort', '1') + row('Escorts', '2') + row('Armed persons', '1'); return row('Door', 'locked', 'ok') + row('Passengers', SEC.PAX.length); }
  if (inF()) { const a = SEC.own(S, S.t), n = S.t >= SEC.FT_.CODE; return row('Transponder', n ? '7500' : '2341', n ? 'bad' : 'ok') + row('Level', flT(a.ft)) + row('Heading', hdg3(90 + a.hdg)) + row('Contact with ATS', S.fsc === 'sq' ? 'yes' : 'none', S.fsc === 'sq' ? 'ok' : 'bad') + (S.fsc === 'lost' ? row('Separation in use', fmt(S.vsm) + ' ft') : ''); }
  if (inZ()) return ''; const c = R.chk; return row('Position', SEC.PADS[S.pad].n) + row('Nearest object', Math.round(c.d) + ' m', c.far ? 'ok' : 'bad') + row('Fuel line below', c.pipe ? 'yes' : 'no', c.pipe ? 'bad' : 'ok') + (S.gcase === 'bomb' ? row('Off the aircraft', R.pax.filter(p => S.t >= p.out).length + ' of ' + R.pax.length) : '');
}
function updCall() { const e = evAt(S.t), h = `<b>${e[1]}</b>`; if (callEl._h !== h + e[3]) { callEl._h = h + e[3]; callEl.innerHTML = h; callEl.className = 'on ' + e[3]; } }

/* ---------- Reiter ---------- */
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`, note = (t, x, c) => `<div class="stg" style="--c:${c}"><b>${t}</b><span>${x}</span></div>`;
const evl = id => setHtml(id, R.E.map(e => `<button type="button" class="ev${evAt(S.t) === e ? ' now' : ''}" data-go="t:${e[0]}"><span>${R.T ? mmss(e[0]) : ''}</span><b>${e[1]}</b><small>${e[2]}</small></button>`).join(''));
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
// Radarbild: Norden oben, eigenes Flugzeug etwas ausser der Mitte; ohne Überdeckung bleibt es leer
function radar() {
  const c = $('#radCv'), g = c.getContext('2d'), w = 640, h = 440, n = S.t >= SEC.FT_.CODE, cx = 320, cy = 220; g.fillStyle = '#071410'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d4436'; g.lineWidth = 1.5; for (const r of [70, 140, 210, 280]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
  g.font = '700 19px ui-monospace, Menlo, monospace'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  if (S.fsc === 'lost') { g.fillStyle = '#7fb8a0'; g.textAlign = 'center'; g.fillText('NO RADAR OR ADS-B COVERAGE', cx, cy - 6); g.fillText('LAST KNOWN: TRACK 090  FL350', cx, cy + 22); return; }
  const a0 = SEC.own(S, 50), px = q => [cx + (q.x - a0.x) * 0.075, cy + (q.z - a0.z) * 0.075]; g.strokeStyle = '#2f6f58'; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy); g.stroke(); g.setLineDash([]);
  const tgt = (fn, l, col, up) => { for (let i = 6; i >= 1; i--) { const p = px(fn(Math.max(0, S.t - i * 2.2))); g.fillStyle = col; g.globalAlpha = 0.5 - i * 0.06; g.fillRect(p[0] - 2, p[1] - 2, 4, 4); } g.globalAlpha = 1; const p = px(fn(S.t)); g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.5; g.strokeRect(p[0] - 6, p[1] - 6, 12, 12); const x = clamp(p[0] + 22, 8, w - 190), y = clamp(p[1] + (up ? -58 : 34), 24, h - 50); g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0] + 6, p[1] + (up ? -6 : 6)); g.lineTo(x, y + (up ? 26 : -14)); g.stroke(); l.forEach((s, i) => g.fillText(s, x, y + i * 21)); };
  const T2 = SEC.traffic(S, S.t); tgt(t => SEC.traffic(S, t)[0], ['ALP 789', SEC.FL(T2[0].ft).slice(2) + '  B789'], '#8fe3bf', false); tgt(t => SEC.traffic(S, t)[1], ['JUR 359', SEC.FL(T2[1].ft).slice(2) + '  A359'], '#8fe3bf', false);
  const o = SEC.own(S, S.t), hot = n && (Math.floor(performance.now() / 500) % 2 || !S.play); tgt(t => SEC.own(S, t), [(n ? 'SSR 7500' : 'SSR 2341'), 'EDEL 321', String(Math.round(350 + o.ft / 100)) + '  A21N'], n ? (hot ? '#ff5a64' : '#ffb0b5') : '#d9fff0', true);
}
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 500)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden;
  if (vis('cabin') && inC()) { evl('#cbEv'); const d = SEC.dp(S.alt, S.cab), l = SEC.dpLevel(d); setHtml('#prBig', box3(d.toFixed(1) + ' psi', 'differential pressure', l === 'high') + box3(fmt(d * 0.0703 * 10000) + ' kg', 'on every m² of skin', l === 'high') + box3({ high: 'High', mid: 'Reduced', low: 'Low' }[l], 'load on the skin', l === 'high'));
    const m = +$('#mSl').value, s = +$('#sSl').value; setHtml('#thOut', note('Secure flight deck door: ' + (SEC.doorNeeded(m, s) ? 'required' : 'not required'), SEC.doorNeeded(m, s) ? (s > 60 ? 'More than 60 passenger seats.' : m > 54500 ? 'More than 54,500 kg.' : 'More than 45,500 kg and more than 19 seats.') : 'Below all three limits of ORO.SEC.100.', SEC.doorNeeded(m, s) ? C.green : C.grey) + note('Least-risk bomb location: ' + (SEC.lrblNeeded(m, s) ? 'required' : 'not required'), SEC.lrblNeeded(m, s) ? (s > 60 ? 'More than 60 passenger seats.' : 'More than 45,500 kg.') : 'Not above 45,500 kg and not more than 60 seats.', SEC.lrblNeeded(m, s) ? C.green : C.grey)); }
  if (vis('flight') && inF()) { radar(); evl('#flEv'); setHtml('#flNote', S.fsc === 'sq' ? note('ATS knows', 'The other traffic is moved. The aircraft gets priority until it has landed.', C.green) : S.off ? note('Between the levels', fmt(R.min) + ' ft to the traffic when the tracks cross.', C.green) : note('Same level as others', 'The tracks cross at the same level. An offset of ' + fmt(SEC.offsetFt(S.vsm)) + ' ft prevents this.', C.red)); }
  if (vis('airport') && S.mode === 'ground') { evl('#apEv'); setHtml('#padG', Object.keys(SEC.PADS).map(k => { const c = SEC.padCheck(k); return `<button type="button" data-pad="${k}" aria-pressed="${k === S.pad && inG()}" class="${k === S.pad && !c.ok ? 'bad' : ''}"><b>${k.toUpperCase()}</b><span>${k === S.pad ? (c.ok ? 'Suitable' : 'Not suitable') : { a: 'At the terminal', b: 'By the fuel tanks', c: 'East, remote', d: 'West, remote' }[k]}</span></button>`; }).join(''));
    const c = R.chk; setHtml('#apNote', inZ() ? '' : note(c.ok ? 'Correct position' : 'Wrong position', c.ok ? Math.round(c.d) + ' m to the nearest object and nothing under the ground.' : c.pipe ? 'The distance is fine, but a fuel line runs below the aircraft.' : 'Only ' + Math.round(c.d) + ' m to ' + c.near.n + '. At least 100 m are required.', c.ok ? C.green : C.red)); }
}

/* ---------- Bedienung ---------- */
$$('.ar-side [data-k]').forEach(q => q.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => act(q.dataset.k + ':' + b.dataset.v))));
$('#altSl').addEventListener('input', e => { S.alt = Math.max(+e.target.value, S.cab); restart(0); }); $('#cabSl').addEventListener('input', e => { S.cab = Math.min(+e.target.value, S.alt); restart(0); });
for (const id of ['#mSl', '#sSl']) $(id).addEventListener('input', () => { syncUi(); });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); }); $('#nightBtn').addEventListener('change', e => { S.night = e.target.checked; lightMode(); shadowT = 0; changed(); });
$('#padG').addEventListener('click', e => { const b = e.target.closest('[data-pad]'); if (!b) return; if (S.gsc === 'zones') { S.gsc = 'iso'; S.pad = b.dataset.pad; setMode('ground', 60, 'high', false); } else act('pad:' + b.dataset.pad); });
for (const id of ['#cbEv', '#flEv', '#apEv']) $(id).addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) act(b.dataset.go); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!R.T) return; if (!S.play && S.t >= R.T - 0.25) S.t = 0; S.play = !S.play; if (S.mode === 'flight') { runAll(S.t); go(S.view, true); } syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = R.T > 0; runAll(0); if (S.mode === 'flight') go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; const c0 = ACF.position.clone(); S.t = +tSl.value; shadowT = 0; if (S.mode === 'flight') { runAll(S.t); follow(c0); } syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('.ar-side [data-k]').forEach(q => { const k = q.dataset.k, cur = k === 'off' ? (S.off ? '1' : '0') : String(S[k]); q.querySelectorAll('[data-v]').forEach(b => { const on = b.dataset.v === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); });
  $$('.ar-side [data-if]').forEach(e => { const [k, v] = e.dataset.if.split('='); e.hidden = String(S[k]) !== v; });
  const sv = (id, v, o) => { const e = $(id); if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }; sv('#altSl', S.alt, fmt(S.alt) + ' ft'); sv('#cabSl', S.cab, fmt(S.cab) + ' ft'); setOut('#mSlOut', fmt(+$('#mSl').value) + ' kg'); setOut('#sSlOut', $('#sSl').value);
  $('#lblBtn').checked = S.labels; $('#nightBtn').checked = S.night;
  tSl.max = R.T || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t)); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#timebar').style.visibility = R.T ? '' : 'hidden'; $('#hud').classList.toggle('empty', inZ()); setOut('#hudT', inC() ? 'Cabin' : inF() ? 'Your aircraft' : 'Parking position'); changed();
}
$('#specs').innerHTML = [['7500', 'unlawful interference'], ['500 / 1,000 ft', 'offset at 1,000 / 2,000 ft separation'], ['54,500 kg', 'secure door, or 45,500 kg with 20 seats, or 61 seats'], ['45,500 kg / 60', 'above: least-risk bomb location'], ['≈ 1 psi', 'differential pressure to aim for'], ['100 m', 'isolated parking position'], ['4 levels', 'disruptive passengers'], ['1963 · 1970 · 1971', 'Tokyo · The Hague · Montreal']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (PIPE) PIPE.size(w, h); if (!first && !tw) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
const theme = () => { S.night = isDark(); lightMode(); shadowT = 0; syncUi(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
// Im Luftraum fährt die Kamera mit dem Flugzeug mit und dreht in der Kurve mit
function follow(c0) { if (!FOLLOW[S.mode]) return; const d = ACF.position.clone().sub(c0); if (d.lengthSq() < 1e-9) return; if (tw) { for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); } else { camera.position.add(d); controls.target.add(d); } }
function step(dt, now) {
  const c0 = ACF.position.clone(); if (S.play) { S.t = Math.min(R.T, S.t + dt * SPD[S.mode]); if (S.t >= R.T) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(S.t); if (S.play) follow(c0);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  if (S.mode === 'ground') camera.position.y = Math.max(1, camera.position.y);
  const near = S.mode === 'cabin' ? 0.08 : clamp(camera.position.distanceTo(controls.target) * 0.012, 0.3, 8); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
function draw(now) { if (now > shadowT) { shadowT = now + (S.play ? 90 : 400); renderer.shadowMap.needsUpdate = true; } drawScene(); }
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', evAt(S.t)[2]); setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); $('#hint').classList.add('gone'); }
  updLabels(); drawPanels(now);
}
let stopLoop = !!window.SECU_STOP;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); }

/* ---------- Start ---------- */
S.night = isDark(); buildLessons(); setMode('cabin', 0, 'all', false);
const TABM = { cabin: 'cabin', flight: 'flight', airport: 'ground' };
Rahmen.init({ onTab: n => { S.tab = n; const m = TABM[n]; if (m && S.mode !== m) { if (m === 'ground') S.gsc = 'iso'; setMode(m, m === 'flight' ? 16 : m === 'ground' ? 60 : 0, null, m === 'flight'); } changed(); }, onLayout: resize });
resize(); go('all', true); syncUi(); $('#load').classList.add('done');
requestAnimationFrame(tick);
// Für automatische Prüfungen: SECU_STOP = true vor dem Laden hält die Schleife an, frame(t) zeichnet ein Bild
window.SECU = { S, SEC, E, get R() { return R; }, go, act, openLesson, camera, controls, setMode, restart, LESSONS, renderer, HM, FLEET, PIPE, frame(t) { stopLoop = true; if (t !== undefined) { S.t = Math.min(t, R.T); S.play = false; runAll(S.t); } if (FOLLOW[S.mode]) go(S.view, true); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } const p = S.play; S.play = false; step(0, performance.now()); S.play = p; shadowT = 0; draw(performance.now()); uiDirty = true; lastPanel = 0; ui(performance.now()); return renderer.info.render.triangles; } };
