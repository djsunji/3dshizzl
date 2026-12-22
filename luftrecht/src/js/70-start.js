// Start: Kameras, Ansichten, Wertekarte, Bedienung, Bildschleife.
const VIEWS = {
  globe: [['world', 'Globe', 'Globe'], ['route', 'Route', 'Route'], ['chase', 'Aircraft', 'Aircraft']],
  air: [['over', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['low', 'Close', 'Close'], ['top', 'From above', 'Top']],
  hall: [['hall', 'Whole hall', 'Hall'], ['assembly', 'Assembly', 'States'], ['council', 'Council', 'Council'], ['anc', 'Commission', 'ANC']],
  annex: [['over', 'Whole airport', 'Airport'], ['pin', 'Annex', 'Annex'], ['gate', 'Gate', 'Gate'], ['runway', 'Runway', 'Runway']],
  coin: [['all', 'All', 'All'], ['injury', 'Injury', 'Injury'], ['delay', 'Delay', 'Delay'], ['bag', 'Baggage', 'Bag'], ['cargo', 'Cargo', 'Cargo']],
};
const viewsNow = () => VIEWS[S.mode].filter(v => S.mode !== 'globe' || S.route || v[0] === 'world').filter(v => v[0] !== 'pin' || S.annex);
const runT = () => S.mode === 'globe' ? (S.route ? globeT : 0) : S.mode === 'air' ? SC[S.sc].T : S.mode === 'hall' && S.sarp ? SARP_T : 0;
const camF = () => Math.max(1, (phone() ? 1.02 : 1.1) / Math.max(0.4, Math.min(1.25, camera.aspect)));
const orb = (t, d, az, el) => { const a = az * DEG, e = el * DEG; return { t, p: t.clone().add(V(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d)), up: V(0, 1, 0) }; };
function camPose(id) {
  const f = camF(), Y = V(0, 1, 0);
  if (S.mode === 'globe') {
    if (id === 'chase') { const rt = V(0, 0, 0).crossVectors(AC.fw, AC.up), g = Math.max(1, 1.15 / Math.max(0.55, camera.aspect)); return { t: AC.p.clone().addScaledVector(AC.fw, 0.05), p: AC.p.clone().addScaledVector(AC.fw, -0.72 * g).addScaledVector(AC.up, 0.27 * g).addScaledVector(rt, 0.30 * g), up: AC.up.clone() }; }
    if (id === 'route' && S.route) { const r = RT(), m = r.at(0.5), a = distNM(r.a[1], r.b[1]) / 60, d = V(...vOf(m)); if (S.route === 'JNB') d.add(V(0, 0.1, 0.42)).normalize(); else d.add(V(0, (S.route === 'BOS' ? -0.12 : -0.55) * (m[0] > 0 ? 1 : -1), 0)).normalize(); return { t: d.clone().multiplyScalar(RE * 0.35), p: d.multiplyScalar(lerp(15, 27, clamp((a - 30) / 70, 0, 1)) * Math.pow(f, 0.9)), up: Y }; }
    const l = S.look, d = Math.max(l[2] * (l[2] > 18 ? f : Math.pow(f, 0.7)), RE + 1.5); return { t: V(0, 0, 0), p: V(...vOf(l)).multiplyScalar(d), up: Y };
  }
  if (S.mode === 'air') { if (id === 'top') return { t: V(0, 0, 0), p: V(0, 215 * f, 2), up: Y }; if (id === 'side') { const x = S.sc === 'tokyo' ? -28 : S.sc === 'state' ? -36 : 0, w = S.sc === 'tokyo' || S.sc === 'state' ? 0.62 : 1; return orb(V(x, 6, 0), 186 * f * w, 0, 9); } if (id === 'low') { const t = S.sc === 'rome' ? V(-3, 3.5, -10) : S.sc === 'icept' ? V(12, 5, -4) : V(S.sc === 'own' ? 8 : -28, 5, 0); return orb(t, (S.sc === 'rome' ? 50 : 82) * f, S.sc === 'icept' ? 28 : 20, 17); } return orb(V(0, 2, 0), 206 * f, 14, 30); }
  if (S.mode === 'hall') { if (id === 'assembly') return orb(V(0, 2.4, -15), 40 * f, 0, 26); if (id === 'council') return orb(V(HALL.cou.x, 0.6, HALL.cou.z), 21 * f, 10, 36); if (id === 'anc') return orb(V(HALL.ana.x, 0.6, HALL.ana.z), 17 * f, -12, 34); return orb(V(0, 1.2, -3), 82 * f, 0, 33); }
  if (S.mode === 'annex') { if (id === 'pin' && S.annex) { const q = PINS[S.annex], p = S.annex === 2 && CES ? V(CES.g.position.x, 62, CES.g.position.z) : V(q[0], q[1], q[2]); p.y += Math.min(q[3], 14) * 0.35 + ({ 1: 0, 4: -13, 5: -10, 9: -8, 12: -12, 15: -5, 19: -13 }[S.annex] || 0); return orb(p, q[4] * 1.15 * Math.pow(f, 0.8), q[5], q[6]); } if (id === 'gate') return orb(V(-30, 6, 0), 150 * f, 35, 18); if (id === 'runway') return orb(V(-120, 0, 100), 190 * f, -62, 16); return orb(V(-4, 0, 10), 880 * f, 8, 37); }
  if (id === 'all' || !(id in kindX)) return orb(V(1.0, 3.8, 0), 60 * f, 0, 13); const big = S.calc && id === S.kind && id !== 'injury' ? Math.max(1, S.claim / 8500) : 1; return orb(V(kindX[id], id === 'injury' ? 4.6 : 3.6 * Math.pow(big, 0.9), 0), (id === 'injury' ? 29 : 23 * big) * f, id === 'injury' ? -10 : -14, 13);
}
let lastF = null;
const setUp = c => { if (camera.up.distanceTo(c.up) > 1e-3) { camera.up.copy(c.up); makeControls(); } };
const limits = () => { const m = S.mode; [controls.minDistance, controls.maxDistance] = m === 'globe' ? S.view === 'chase' ? [0.35, 6] : [RE + 0.9, 60] : m === 'air' ? [14, 420] : m === 'annex' ? [22, 1500] : m === 'hall' ? [6, 170] : [7, 130]; controls.maxPolarAngle = m === 'globe' ? Math.PI : 1.54; controls.enablePan = m !== 'globe'; };
function sceneNow() { for (const k in SCN) SCN[k].visible = k === S.mode; stage.className = 'ar-stage ' + (runT() ? 'ar-has-time ' : '') + S.mode; setLight(S.mode); if (S.mode === 'annex') buildAnnex(); }
function go(id, instant) {
  const v0 = viewsNow(); if (!v0.some(v => v[0] === id)) id = v0[0][0]; const was = S.view; S.view = id; if (S.mode === 'annex' && id !== 'pin') { S.annex = 0; buildViews(); } if (!SCN[S.mode].visible || !go.on) { go.on = 1; sceneNow(); instant = true; } if (S.mode === 'air') updAir(); if (S.mode === 'globe') placePlane(); if (S.mode === 'annex') updAnnex(0, performance.now());
  const c = camPose(id); setUp(c); limits(); if (instant || REDUCED) { cut(); return; } if (id === 'chase' || was === 'chase') { cut(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1400 }; lastF = null; uiDirty = true;
}
function cut() { if (S.mode === 'globe') placePlane(); const c = camPose(S.view); setUp(c); camera.position.copy(c.p); controls.target.copy(c.t); limits(); camera.lookAt(c.t); controls.update(); tw = null; lastF = null; uiDirty = true; }
function buildViews() {
  const seg = $('#camSeg'), L = viewsNow(), k = L.map(v => v[0]).join(); if (seg._k !== k) { seg._k = k; seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (S.mode === 'coin') act('kind:' + b.dataset.v); else { go(b.dataset.v); syncUi(); } })); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
}

/* ---------- Werte oben rechts, Ansage ---------- */
let uiDirty = true; const hudTab = $('#hudTab'), callEl = $('#call');
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, yn = b => b ? ['yes', 'good'] : ['no', ''];
function hudHtml() {
  if (S.mode === 'globe') {
    if (S.route) { const l = legNow(), r = RT(); return row('Sovereign', l.high ? 'nobody' : l.n) + row('Rules of the air', l.high ? 'Annex 2' : 'of this State') + row('Registry', NAMES[r.a[2]] + ' (' + r.reg + ')') + row('Flown', fmt(r.D * clamp(S.t / globeT, 0, 1)) + ' of ' + fmt(r.D) + ' NM', '', 1); }
    if (S.sel) { const k = S.sel; return [['ICAO', 'icao'], ['Transit Agreement', 'transit'], ['Montréal 1999', 'mc99'], ['EASA', 'easa']].map(([n, s]) => row(n, ...yn(SETS[s].has(k)))).join(''); }
    const M = MAPS[S.map]; if (S.map === 'none') return row('States', '193'); return M[2].map(c => row(`<i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${c[1]};margin-right:5px"></i>` + { icao: 'Members', c1: 'Part I', c2: 'Part II', c3: 'Part III', c4: 'New 2026', transit: 'Parties', transport: 'Parties', mc99: 'Parties', eu: 'EU', easa: 'EFTA', eurocontrol: 'Members', ecac: 'Members' }[c[0]], S.map === 'easa' && c[0] === 'easa' ? 4 : SETS[c[0]].size)).join('');
  }
  if (S.mode === 'air') { const p = AIRP[0], r = p ? regionAt(p) : 'H'; if (S.sc === 'tokyo') { const k = tokyo(S.t); return row('In flight, Art. 1', ...yn(k.flight)) + row('Powers, Art. 5', ...yn(k.powers)) + row('Doors', S.t >= TK.close && S.t < TK.open ? 'closed' : 'open') + row('Below', { A: 'State A', B: 'State B', T: 'Sea of A', H: 'High seas' }[r], '', 1); }
    if (S.sc === 'rome') return row('Liable', 'operator') + row('Proof of fault', 'not needed') + row('Protects', 'people below'); return row('Below', { A: 'State A', B: 'State B', T: 'Territorial sea', H: 'High seas' }[r]) + row('Sovereign', { A: 'State A', B: 'State B', T: 'State A', H: 'nobody' }[r]) + row('Rules of the air', r === 'H' ? 'Annex 2' : r === 'B' ? 'of State B' : 'of State A'); }
  if (S.mode === 'hall') { if (S.sarp) { const k = sarpAt(S.t); return row('Step', (k + 1) + ' of 7') + row('Time', SARP[k][3]) + (k === 4 ? row('In favour', Math.min(34, S.t > 28.6 ? 34 : [...Array(40).keys()].filter(i => votes(i) && S.t > 24.5 + ((i * 17) % 40) * 0.1).length) + ' of 40') + row('Needed', twoThirds(40)) : ''); } return row('Assembly', '193 States') + row('Council', '40 States') + row('Commission', '21 members') + row('Headquarters', 'Montréal', '', 1); }
  if (S.mode === 'annex') return S.annex && !S.quiz ? row('Annex', S.annex + ' of 19') : row('Annexes', 19) + row('Tap', 'a number');
  if (!S.calc) return row('Injury, tier 1', fmt(SDR.injury)) + row('Delay', fmt(SDR.delay)) + row('Baggage', fmt(SDR.bag)) + row('Cargo per kg', SDR.cargo); const r = claimNow(); return row('Claim', fmt(S.claim) + ' SDR') + row('Paid', fmt(r.paid) + ' SDR', 'good') + row(S.kind === 'injury' ? 'First tier' : 'Limit', fmt(r.limit) + ' SDR');
}
const hudTitle = () => S.mode === 'globe' ? S.route ? RT().n : S.sel ? nameOf(S.sel) : MAPS[S.map][0] : S.mode === 'air' ? SC[S.sc].n : S.mode === 'hall' ? S.sarp ? 'A new standard' : 'ICAO' : S.mode === 'annex' ? S.annex && !S.quiz ? ANNEX[S.annex][0] : 'The 19 Annexes' : S.calc ? KINDS.find(k => k[0] === S.kind)[1] : '1 coin = 100 SDR';
function globeCall() { if (S.trip) return mc99(S.from, S.to, S.ret).on ? ['green', 'International carriage', 'Montréal 1999 applies'] : ['amber', 'Not covered', 'Montréal 1999 does not apply']; if (!S.route) return null; const l = legNow(); return S.t >= globeT - 0.05 ? ['green', 'Arrived', RT().b[0]] : l.high ? ['blue', 'No sovereign', 'High seas: Annex 2 applies'] : ['amber', 'Sovereign airspace', 'Airspace of ' + l.n]; }
function annexCall() { return S.annex && !S.quiz ? ['amber', 'One of 19', 'Annex ' + S.annex + ': ' + ANNEX[S.annex][0]] : null; }
function updCall() {
  const c = S.quiz ? null : { globe: globeCall, air: airCall, hall: hallCall, annex: annexCall, coin: () => null }[S.mode](), key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Menü ---------- */
const pick = (id, L) => { const el = $(id); el.innerHTML = L.map(([c, a, b]) => `<button type="button" data-p="${c}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); el.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => act(b.dataset.p))); };
pick('#mapSeg', Object.keys(MAPS).map(k => ['map:' + k, MAPS[k][0], MAPS[k][1]])); pick('#routeSeg', Object.keys(ROUTES).map(k => ['route:' + k, ROUTES[k].n, k === 'SCL' ? '787-9, across the Pacific' : k === 'BOS' ? 'A350-900, across the Atlantic' : 'A350-900, across Africa']).concat([['route:', 'No flight', 'only the map']]));
pick('#scSeg', [['sc:own', 'Borders', 'land, sea, high seas'], ['sc:sched', 'Scheduled or not', 'Articles 5 and 6'], ['sc:state', 'State aircraft', 'Article 3'], ['sc:icept', 'Interception', 'Article 3 bis'], ['sc:tokyo', 'Offence on board', 'Tokyo 1963'], ['sc:rome', 'Damage below', 'Rome 1952']]); pick('#permSeg', [['perm:0', 'Not given'], ['perm:1', 'Given']]);
pick('#orgSeg', [['sarp:0', 'Who does what', 'Assembly, Council, ANC'], ['sarp:1', 'How a standard is born', 'seven steps'], ['world:council', 'Council on the map', '40 States'], ['offices:1', 'Offices', 'seven regions']]); pick('#kindSeg', [['kind:injury', 'Death, injury'], ['kind:delay', 'Delay'], ['kind:bag', 'Baggage'], ['kind:cargo', 'Cargo'], ['kind:all', 'Compare all']]); $('#kindSeg').lastElementChild.classList.add('wide');
$('#anList').innerHTML = ANX.map(i => `<button type="button" data-p="annex:${i}"><i>${i}</i>${ANNEX[i][0]}</button>`).join(''); $$('#anList button').forEach(b => b.addEventListener('click', () => { act(b.dataset.p); if (phone()) $('#anCard').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
const byName = MEMBERS.slice().sort((a, b) => NAMES[a].localeCompare(NAMES[b])), optsH = byName.map(k => `<option value="${k}">${NAMES[k]}</option>`).join(''); $('#selState').innerHTML = '<option value="">Choose a State</option>' + optsH; $('#fromSel').innerHTML = $('#toSel').innerHTML = optsH;
$('#selState').addEventListener('change', e => act('sel:' + e.target.value));
function setTrip(a, b, ret) { S.from = a; S.to = b; S.ret = ret; S.trip = a + '-' + b + '-' + (ret ? 1 : 0); S.map = 'mc99'; S.route = ''; S.sel = ''; S.wall = false; S.offices = false; const A = centre(a), B = centre(b), m = a === b ? A : slerpLL(A, B, 0.5), d = distNM(A, B); S.look = [clamp(m[0], -60, 65), m[1], clamp(13 + d / 280, 13, 27)]; if (S.mode !== 'globe') toMode('globe'); else go('world'); }
const centre = k => { const o = S.sel; S.sel = k; const l = selLL(); S.sel = o; return l || [0, 0]; };
const tripNow = () => setTrip($('#fromSel').value, $('#toSel').value, $('#retBtn').checked); for (const id of ['#fromSel', '#toSel', '#retBtn']) $(id).addEventListener('change', () => { tripNow(); syncUi(); });
$('#wallBtn').addEventListener('change', e => { S.wall = e.target.checked; if (S.wall && !S.route && !S.sel) act('sel:CH'), S.wall = true; syncUi(); }); $('#offBtn').addEventListener('change', e => { S.offices = e.target.checked; syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; });
const CLM = { injury: 320000, delay: 15000, bag: 5000, cargo: 20000 }; $('#clSl').addEventListener('input', e => { S.claim = Math.round(+e.target.value / 100 * CLM[S.kind] / 100) * 100; if (!S.calc || S.mode !== 'coin') { S.calc = true; toMode('coin', S.kind); } else go(S.kind); syncUi(); }); $('#kgSl').addEventListener('input', e => { S.kg = +e.target.value; syncUi(); });
$('#defBtn').addEventListener('change', e => act('defence:' + (e.target.checked ? 1 : 0))); $('#wilBtn').addEventListener('change', e => act('wilful:' + (e.target.checked ? 1 : 0)));
$('#euSl').addEventListener('input', () => euOut()); function euOut() { const km = +$('#euSl').value; setOut('#euOut', fmt(km) + ' km'); setOut('#euFx', `Three hours late or more: <b>${EU261(km / 1.852)} €</b> per passenger<br><small>Not in extraordinary circumstances. Flights inside the EU above 3,500 km: 400 €.</small>`); }
$('#limTbl').innerHTML = '<tr><th>Case</th><th>1999</th><th>2019</th><th>2024</th></tr>' + [['injury', 'Injury, first tier'], ['delay', 'Delay'], ['bag', 'Baggage'], ['cargo', 'Cargo per kg']].map(([k, n]) => `<tr><td>${n}</td><td class="num">${fmt(SDR99[k])}</td><td class="num">${fmt(SDR19[k])}</td><td>${fmt(SDR[k])}</td></tr>`).join('');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) S.t = 0; S.play = !S.play; if (S.view === 'chase') cut(); syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; if (S.view === 'chase') cut(); syncUi(); });
tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; if (S.view === 'chase') cut(); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && runT() && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
// Antippen: Staat auf der Kugel oder Nadel am Flugplatz
let down = null; cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || S.quiz) return; const r = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  if (S.mode === 'annex') { const h = rc.intersectObjects(pinHit)[0]; if (h) { act('annex:' + h.object.userData.n); if (LES) LES.refresh(); } return; }
  if (S.mode !== 'globe' || S.route || S.view !== 'world') return; const o = rc.ray.origin, d = rc.ray.direction, b = o.dot(d), q = b * b - o.lengthSq() + RE * RE; if (q <= 0) return; const p = o.clone().addScaledVector(d, -b - Math.sqrt(q)), g = gebAt(llOf([p.x, p.y, p.z])); S.sel = g && g.n !== 'Antarctica' ? g.k || g.n : ''; S.trip = ''; syncUi();
});
const SCT = { own: 'Sovereignty covers the land and 12 NM of sea. Beyond that line no State can forbid the flight.', sched: () => S.perm ? '<b>Both may enter.</b> The scheduled service has its permission, the private flight needs none.' : '<b>The airline must turn back.</b> Article 6 asks for permission. The private flight may enter under Article 5.', state: () => S.perm ? '<b>Authorised.</b> The fighter may cross under the terms State A has set.' : '<b>No entry.</b> Military, customs and police aircraft need special authorisation.', icept: 'The interceptor identifies, guides and leads to an airport. <b>No weapons</b> against a civil aircraft in flight.', tokyo: 'The powers of the commander start when the <b>doors close</b> and end when a <b>door opens</b>. "In flight" for offences is shorter: take-off power to the end of the landing run.', rome: 'The <b>operator</b> pays for damage on the ground. The victim need not prove fault, but the sum is limited.' };
function cardHtml() {
  if (!S.sel) return `<p>${S.route ? 'Choose "No flight" below to tap a State.' : 'No State chosen.'}</p>`; const k = S.sel, Y = (n, b) => `<tr><td>${n}</td><td class="${b ? 'y' : 'n'}">${b ? 'yes' : 'no'}</td></tr>`, part = ['c1', 'c2', 'c3', 'c4'].findIndex(c => SETS[c].has(k)); if (!NAMES[k]) return `<h4>${k}</h4><p>No entry of its own on the lists of ICAO.</p>`;
  return `<h4>${NAMES[k]}</h4>${k === 'LI' ? '<p>The Chicago Convention applies through Switzerland.</p>' : ''}<table class="tbl">${Y('ICAO member', SETS.icao.has(k))}<tr><td>ICAO Council</td><td class="${part < 0 ? 'n' : 'y'}">${part < 0 ? 'no' : part === 3 ? 'since November 2026' : 'Part ' + ['I', 'II', 'III'][part]}</td></tr>${Y('Transit Agreement', SETS.transit.has(k))}${Y('Transport Agreement', SETS.transport.has(k))}${Y('Montréal Convention 1999', SETS.mc99.has(k))}${SETS.ecac.has(k) || SETS.easa.has(k) ? Y('EASA', SETS.easa.has(k)) + Y('EUROCONTROL', SETS.eurocontrol.has(k)) + Y('ECAC', SETS.ecac.has(k)) : ''}</table>`;
}
function legHtml() { if (!S.route) return ''; const L = legs(S.route), seen = [...new Set(L.filter(l => !l.high).map(l => l.n))], hi = L.filter(l => l.high).reduce((s, l) => s + l.u1 - l.u0, 0); return `<div class="legs">${L.map(l => `<i style="--c:${l.high ? '#7fc4e8' : wallCol[l.k || l.n] || '#e0a21b'};width:${((l.u1 - l.u0) * 100).toFixed(2)}%" title="${l.n}" data-u="${(l.u0 + l.u1) / 2}"></i>`).join('')}</div><p class="scrcap">${seen.length} States: ${seen.join(', ')}. High seas: ${Math.round(hi * 100)} % of the way.</p>`; }
const MCW = { domestic: 'Both places are in one State. National law applies.', return: 'A return ticket starts and ends in the same party State, with a stop abroad.', both: 'Both States are parties.', dest: 'The State of destination is not on the list. Older Warsaw rules or national law apply. Try a return ticket.', origin: 'The State of departure is not on the list.', none: 'Neither State is on the list.' };
function syncUi() {
  buildViews(); drawPol(); drawSel(); drawTrip(); drawWalls(); for (const o of LB) if (o.trip !== undefined && S.trip) setLabel(o, NAMES[S.trip.split('-')[o.trip]]); document.body.classList.toggle('quizopen', !!S.quiz); offG.visible = S.offices; earthU.uPol.value = 1;
  $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p)));
  $('#timebar').hidden = !runT(); stage.classList.toggle('ar-has-time', !!runT()); tSl.max = runT() || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#wallBtn').checked = S.wall; $('#offBtn').checked = S.offices;
  $('#selState').value = NAMES[S.sel] && S.sel !== 'LI' ? S.sel : ''; setOut('#stCard', cardHtml()); const M = MAPS[S.map]; setOut('#mapKey', M[2].map(c => `<span><i style="--c:${c[1]}"></i>${c[2]}</span>`).join('') + (M[3] ? `<span><i style="--c:#8b8f98"></i>${M[3]}</span>` : ''));
  const lb = $('#legBox'), lh = legHtml(); if (lb._h !== lh) { lb._h = lh; lb.innerHTML = lh; lb.querySelectorAll('[data-u]').forEach(e => e.addEventListener('click', () => { S.t = +e.dataset.u * globeT; S.play = false; if (S.view === 'chase') cut(); syncUi(); })); }
  $('#permBox').hidden = !/sched|state/.test(S.sc); const st = SCT[S.sc]; setOut('#scTxt', typeof st === 'function' ? st() : st); $('#scTxt').className = 'verdict' + (/sched|state/.test(S.sc) && !S.perm ? ' warn' : '');
  setOut('#anCard', S.annex ? `<b>Annex ${S.annex}: ${ANNEX[S.annex][0]}</b>${ANNEX[S.annex][1]}.<small>${ANNEX[S.annex][2]}</small>` : 'Tap a number on the airport or in the list.');
  $('#fromSel').value = S.from; $('#toSel').value = S.to; $('#retBtn').checked = S.ret; const m = mc99(S.from, S.to, S.ret); $('#mcV').className = 'verdict' + (m.on ? '' : ' warn'); setOut('#mcV', `<b>${m.on ? 'Montréal 1999 applies.' : 'Montréal 1999 does not apply.'}</b> ${MCW[m.why]}`);
  $('#clSl').value = S.claim / CLM[S.kind] * 100; setOut('#clOut', fmt(S.claim) + ' SDR'); $('#kgBox').hidden = S.kind !== 'cargo'; $('#kgSl').value = S.kg; setOut('#kgOut', S.kg + ' kg'); const inj = S.kind === 'injury'; $('#defBox').hidden = !(inj || S.kind === 'delay'); $('#wilBox').hidden = !(S.kind === 'delay' || S.kind === 'bag'); $('#defBtn').checked = S.defence; $('#wilBtn').checked = S.wilful;
  setOut('#defT', inj ? 'Carrier proves: not negligent' : 'Carrier took all reasonable measures'); setOut('#defS', inj ? 'Or that only a third party was at fault' : 'Or it was impossible to take them'); const r = claimNow(); setOut('#payFx', `Claim <b>${fmt(S.claim)} SDR</b><br>${inj ? 'First tier, without fault' : 'Limit' + (S.kind === 'cargo' ? ` = ${S.kg} kg × 26` : '')} <b>${fmt(r.limit)} SDR</b><hr>Paid <b class="t">${fmt(r.paid)} SDR</b>`);
  $('#claimBox').hidden = !S.calc; if (LES) LES.refresh(); uiDirty = true;
}
$('#specs').innerHTML = [['7 Dec 1944', 'Convention signed in Chicago'], ['193', 'member States'], ['40', 'seats on the Council'], ['19', 'Annexes'], ['12 NM', 'territorial waters'], ['151,880 SDR', 'first tier, death or injury'], ['1,519 SDR', 'baggage, per passenger'], ['26 SDR', 'cargo, per kilogram']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; shift(1); camera.updateProjectionMatrix(); RES.value.set(w, h); uiDirty = true; if (go.on && (!resize.a || Math.abs(resize.a - camera.aspect) > 0.15)) { resize.a = camera.aspect; go(S.view, true); } }
let shX = 0, shY = 0; // Bild nach links und unten rücken, solange die Wertekarte offen ist
function shift(dt) { const w = stage.clientWidth, h = stage.clientHeight, on = !document.body.classList.contains('ar-fk-nov') && !S.quiz, ph = phone(), x = on ? ph ? 0.08 : 0.06 : 0, y = ph ? 0.04 : w > 760 ? 0.02 : 0.06; shX = near(shX, x, dt, 0.5); shY = near(shY, y, dt, 0.4); camera.setViewOffset(w, h, shX * w, -shY * h, w, h); }
window.addEventListener('resize', resize);
let last = performance.now(), lastUi = 0, hold = false;
function frame(now, dt) {
  const rT = runT(); if (S.play && rT) { S.t += dt; if (S.t >= rT) { S.t = rT; S.play = false; syncUi(); } }
  if (S.mode === 'globe') { placePlane(); const c = camera.position.clone().normalize(); sunDir.copy(c).add(V(0, 0.35, 0)).addScaledVector(V(0, 0, 0).crossVectors(camera.up, c), 0.7).normalize(); sunL.position.copy(sunDir).multiplyScalar(50); }
  else if (S.mode === 'air') updAir(); else if (S.mode === 'hall') updHall(); else if (S.mode === 'annex') updAnnex(dt, now); else updCoins(dt);
  if (S.mode === 'globe' && S.view === 'chase' && !tw) { const p = AC.p, up = AC.up; if (lastF) { const d = p.clone().sub(lastF.p), q = new T.Quaternion().setFromUnitVectors(lastF.up, up), f0 = lastF.fw.clone().applyQuaternion(q), turn = Math.atan2(V(0, 0, 0).crossVectors(f0, AC.fw).dot(up), f0.dot(AC.fw)); q.premultiply(new T.Quaternion().setFromAxisAngle(up, turn)); if (d.length() > 1e-7) { camera.position.sub(lastF.p).applyQuaternion(q).add(p); controls.target.sub(lastF.p).applyQuaternion(q).add(p); camera.up.copy(up); if (lastF.n++ % 20 === 0 && !dragging) { makeControls(); limits(); } camera.lookAt(controls.target); } } lastF = { p: p.clone(), up: up.clone(), fw: AC.fw.clone(), n: lastF ? lastF.n : 1 }; }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, c = camPose(S.view); camera.position.lerpVectors(tw.p0, c.p, e);
    if (S.mode === 'globe') { const r = lerp(tw.p0.length(), c.p.length(), e); if (camera.position.length() > 1) camera.position.setLength(r); } // um die Erde herum
    controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); if (u >= 1) { tw = null; controls.update(); }
  } else controls.update();
  shift(dt); const cd = camera.position.distanceTo(controls.target); camera.near = S.mode === 'globe' ? S.view === 'chase' ? 0.02 : 0.4 : Math.max(0.1, cd * 0.04); camera.far = S.mode === 'globe' ? 3000 : cd * 12 + 200; camera.updateProjectionMatrix();
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudT', hudTitle()); setOut(hudTab, hudHtml()); if (S.mode === 'globe') updGlobeText(); else if (S.mode === 'air') updAirText(); else if (S.mode === 'coin') updCoinText(); setOut('#tOut', rT ? S.mode === 'hall' ? SARP[sarpAt(S.t)][3].replace('about m', 'M') : Math.floor(S.t) + ' s' : ''); if (document.activeElement !== tSl) tSl.value = S.t; }
  updCall(); renderer.render(scene, camera); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
const TABGO = { world: () => { if (S.mode !== 'globe') { Object.assign(S, { map: 'icao', sel: '', route: '', wall: false, look: [38, 12, 24] }); toMode('globe', 'world'); } }, airspace: () => { if (S.mode !== 'air') { S.sc = 'own'; S.t = 0; S.play = true; toMode('air', 'over'); } }, icao: () => { if (S.mode !== 'hall' && S.mode !== 'annex') { S.annex = 0; toMode('annex', 'over'); } }, liability: () => { if (S.mode !== 'coin' && !(S.mode === 'globe' && S.map === 'mc99')) { S.calc = false; toMode('coin', 'all'); } } };
function onTab(n) { if (n === 'practice') { QZ.q && !QZ.done ? showQuestion() : newQuestion(); return; } if (S.quiz) S.quiz = null; if (n === 'lessons') { if (LES && LES.current >= 0) openLesson(LES.current); return; } if (TABGO[n]) TABGO[n](); syncUi(); }
buildLessons(); syncUi(); euOut(); go('world', true); Rahmen.init({ onTab, onLayout: resize }); resize(); go('world', true); syncUi();
setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.LAW = { S, act, go, syncUi, camera, get controls() { return controls; }, LESSONS, scene, renderer, QZ, POOL, answer, newQuestion, LB, SC, AIRP, posAt, regionAt, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e5; lastUi = 0; coinU = 0.999; frame(n, dt || 0); if (S.mode === 'coin') { frame(n + 1, 0.1); } } };
