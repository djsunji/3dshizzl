// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  jet: [['all', 'Overview', 'All'], ['sect', 'Cross-section', 'Cut'], ['along', 'With the wind', 'Along'], ['top', 'From above', 'Above']],
  billow: [['side', 'From the side', 'Side'], ['front', 'Along the waves', 'Waves'], ['plane', 'At the aircraft', 'Aircraft']],
  ride: [['chase', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['sect', 'Cross-section', 'Cut']],
};
const phone = () => matchMedia('(max-width:820px)').matches, inJet = () => S.mode === 'jet' || S.mode === 'ride' && S.view === 'sect';
let tw = null; controls.addEventListener('start', () => { tw = null; });
const hudOn = () => { const e = $('#hud'); return e.offsetWidth > 0; };
// Abstand so wählen, dass die Breite w und die Höhe h (Einheiten) neben der Wertekarte Platz haben
function fitD(w, h) { const tn = Math.tan(38 * DEG / 2), W = stage.clientWidth, hd = phone() || S.mode === 'jet' || !hudOn() ? 0 : 270, as = camera.aspect * (W - hd) / W; return Math.max(h / 2 / tn, w / 2 / (tn * as)); }
function camPose(id) {
  const f = Math.max(phone() ? 1.15 : 1, 1.45 / Math.max(0.45, camera.aspect)), M = S.mode;
  if (inJet()) {
    const F = M === 'ride' ? RD.F : FJ, yc = F.cz * YK, cut = cutNow();
    if (M === 'ride' && !wallOn()) return { t: V(-42, 21, 4), p: V(-120 * f, 21 + 44 * f, 68 * f) };
    if (id === 'sect') { const y = (ZL0 + ZL1) / 2 * YK - 1, d = fitD(phone() ? 124 : S.mode === 'jet' ? 138 : 132, phone() ? 52 : 47), z = offX(cut) * (M === 'ride' ? 0 : 1); return { t: V(cut, y, z), p: V(cut - d, y + d * 0.07, z + d * 0.05) }; }
    if (id === 'along') return { t: V(80, yc - 9, offX(80)), p: V(cut + 7, yc + 13, offX(cut) + 13) };
    if (id === 'top') return { t: V(6, 12, 0), p: V(-8, 12 + 205 * f, 62 * f) };
    { const d = (S.cut + 45) * 0.7; return { t: V(d - 22, 14, -10), p: V(d - 137 * f, 14 + 68 * f, 100 * f) }; }
  }
  if (M === 'billow') {
    if (id === 'plane') return { t: V(WORLD.x - 8, LVY[S.lvl], 0), p: V(WORLD.x - 120 * f, LVY[S.lvl] + 34, 62 * f) };
    if (id === 'front') return { t: V(0, -40, 0), p: V(-1500 * f, -40 + 900 * f, 3900 * f) };
    return { t: V(0, 40, 0), p: V(350, 420, fitD(4300, 1900)) };
  }
  if (id === 'side') return { t: V(-2, 0, 0), p: V(30, 12, 112 * f) };
  return { t: V(-2, 1, 0), p: V(-104 * f, 24, 44 * f) };
}
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; calc(); buildViews(); if (S.mode === 'billow' && id === 'plane' && Math.abs(WORLD.x) > 3500) WORLD.x = -3000;
  const j = inJet(), c = camPose(id), far = j ? 'j' : S.mode, jump = go.k !== far; go.k = far; controls.minDistance = j ? 25 : S.mode === 'billow' && id !== 'plane' ? 300 : 45; controls.maxDistance = j ? 420 : S.mode === 'billow' ? 16000 : 5000; controls.maxPolarAngle = j ? Math.PI * 0.5 : Math.PI * 0.72; go.f = 38; go.x = WORLD.x;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = 38; tw = null; controls.update(); } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 }; uiDirty = true;
}
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && seg.scrollWidth > seg.clientWidth) seg.scrollLeft = b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2; }); }
function setMode(m, view) { S.mode = m; calc(); trace.length = 0; go(view || VIEWS[m][0][0]); syncUi(); }

/* ---------- Schilder ---------- */
let cmF = null, cmV = 0; function catMax() { if (cmF !== FJ) { cmF = FJ; cmV = 0; for (const c of FJ.C) if (c > cmV) cmV = c; } return cmV; }
const jm = () => S.mode === 'jet', wl = () => inJet() && WALL.visible, FF = () => S.mode === 'ride' ? RD.F : FJ, cs = (s, z) => jP(cutNow() - 0.4, s, z), side0 = () => S.view === 'sect' || S.view === 'all';
const lbCore = label('Jet core', '', '#e8590c', () => S.view === 'sect' ? cs(-240, FF().cz + 2.3) : S.view === 'all' ? jP(52, 0, FF().cz + 1.2) : jP(20, 0, FF().cz), () => jm(), 1);
const lbCold = label('Cold air', '', '#1d6fe0', () => S.view === 'top' ? jP(30, 480, 4) : cs(S.view === 'sect' ? 340 : 430, 5.4), () => inJet() && (wl() && side0() || S.view === 'top'), 3), lbWarm = label('Warm air', '', '#c2410c', () => S.view === 'top' ? jP(30, -430, 4) : cs(S.view === 'sect' ? -340 : -430, 5.4), () => inJet() && (wl() && side0() || S.view === 'top'), 3);
label('Tropopause', 'high over warm, low over cold air', '#7c3aed', () => S.view === 'sect' ? cs(-330, FF().o.zw + 0.15) : jP(40, -380, FF().o.zw), () => jm() && S.trop, 2);
label('Fold', 'stratospheric air under the core', '#7c3aed', () => S.view === 'sect' ? cs(-95, FF().cz - 4) : jP(cutNow(), -100, FF().cz - 4.1), () => jm() && S.trop && FF().o.sl > 40, 2);
label('Jet cirrus', 'on the warm side', '#64748b', () => jP(26, -210, FF().zt(-210) - 0.6), () => jm() && S.cir, 1);
label('CAT', 'strong wind shear', '#c2253b', () => S.view === 'sect' ? cs(115, FF().cz + 2.9) : jP(S.bend ? -30 : -8, 170, FF().cz - 0.9), () => jm() && S.cat && catMax() >= 1 || S.mode === 'ride' && inJet() && !(S.way === 'ask' && !asking()), 2);
label('Front', 'the main zone', '#c2253b', () => cs(170, FF().cz - 1.6), () => jm() && S.view === 'sect' && S.cat && FF().o.sl > 40, 3);
label('Trough', 'air flows around it', '#0e1b2c', () => jP(0, 230, 6), () => jm() && S.bend > 0 && S.view !== 'sect', 1);
const lbPr = label('Marker', '', C.mag, () => ORT.position.clone().add(V(0, 1, 0)), () => ORT.visible && jm(), 1);
const lbAcJ = label('A321neo ', '', C.mag, () => PL.a321.g.position.clone().add(V(0, 2.4, 0)), () => S.mode === 'ride' && inJet() && !!PL.a321.g, 1);
const bl = () => S.mode === 'billow' && S.view !== 'plane';
const lbAc = label('A321neo', '', C.mag, () => { const q = PL.a321.g.position; return V(q.x, q.y + (S.mode === 'billow' && S.view !== 'plane' ? 60 : 9), q.z); }, () => !inJet() && !!PL.a321.g && S.view !== 'plane', 1);
label('Faster air', 'marked blue', '#1d6fe0', () => V(-1500 + 13 * LY.dU, HD * 2.9, 90), () => bl() && S.prof, 2); label('Slower air', 'marked orange', '#e8590c', () => V(-1500 - 13 * LY.dU, -HD * 2.9 - 60, 90), () => bl() && S.prof, 2);
label('1,000 ft', 'the sheet with the shear', '#0e1b2c', () => V(-1500, HD + 20, 90), () => bl() && S.prof, 1);
label('Billow', 'about 1 NM long', '#5a6b80', () => { let b = 0, m = -9; for (let i = 0; i < 24; i++) { const x = -900 + i / 24 * LAM; const w = khW(x, 0); if (w > m) { m = w; b = x; } } return V(b, 560, 0); }, () => bl() && S.see !== 'eyes' && khCur && uDev(khCur) > 0.5 && khF < 85, 2);

/* ---------- Werte, Karte in der Bildecke, Ansage, Entscheid ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a, sevC = ['good', '', 'amb', 'bad'];
const riS = r => r > 20 ? 'over 20' : r < 1 ? f2(Math.max(0, r)) : f1(r), shS = v => f1(Math.abs(v)) + ' kt';
function hudHtml() {
  if (S.mode === 'jet') {
    if (S.probe) { const a = JS.at(FJ, S.probe[0], S.probe[1], catK(cutNow())), v = JS.sevE(a.edr); return row('Level', FLs(a.fl)) + row('Wind', Math.round(a.kt) + ' kt') + row('Temperature', deg(a.T)) + row(kurz('Shear per 1,000 ft', 'per 1,000 ft'), shS(a.vs), Math.abs(a.vs) >= 5 && v > 1 ? 'bad' : 'ok') + row(kurz('Shear per 150 NM', 'per 150 NM'), Math.round(Math.abs(a.hs)) + ' kt', Math.abs(a.hs) >= 40 && v > 1 ? 'bad' : 'ok') + row('Average Ri', riS(a.ri), '', 1) + row('CAT', v ? JS.SEV[v] : 'unlikely', sevC[v]); }
    return row('Core', Math.round(FJ.core) + ' kt') + row('Level', FLs(JS.flZ(FJ.cz))) + row('Latitude', FJ.o.dir < 0 ? '10–15° N' : 'about ' + FJ.o.lat + '° N') + row('From', FJ.o.dir < 0 ? 'the east' : 'the west', '', 1);
  }
  if (S.mode === 'billow') return row(kurz('Shear per 1,000 ft', 'Shear'), S.shear + ' kt') + row(kurz('Temperature per 1,000 ft', 'Temp.'), sg(S.lapse, v => v % 1 ? f1(v) : '' + v) + ' °C') + row(kurz('Richardson number', 'Ri'), riS(LY.ri), LY.breaks ? 'bad' : 'good') + row(kurz('Load on the aircraft', 'Load'), f2(GN.g) + ' g') + row('Vertical wind', (Math.abs(GN.w) < 0.05 ? '0' : sg(GN.w, f1)) + ' m/s', '', 1);
  const p = rNow(), v = JS.sevE(GN.e), q = JS.rideAt(RD, Math.max(0, S.tt.ride / 100 - 0.05)), d = (p.T - q.T); return row('Level', FLs(p.fl)) + row(kurz('Outside temperature', 'Temp.'), deg(p.T) + (Math.abs(d) < 0.3 || RD.o.kind === 'along' && S.way !== 'turn' ? ' →' : d > 0 ? ' ↗' : ' ↘')) + row('Wind', Math.round(p.kt) + ' kt') + row('Load', inJet() ? '–' : f2(GN.g) + ' g') + row('EDR', f2(inJet() ? p.edr : GN.e), sevC[JS.sevE(inJet() ? p.edr : GN.e)]);
}
const cardOf = () => S.mode === 'jet' ? (S.view === 'sect' ? null : 'sec') : S.mode === 'billow' ? 'ri' : 'ride';
const CARDS = { sec: [c => drawSec(c, FJ, { fs: 24, kind: S.sec, cat: S.cat, ends: true, bend: S.bend ? catK(cutNow()) : 1, dots: S.probe ? [[S.probe[0], S.probe[1], C.mag, 0.5]] : [] }), 480, 300, 'Cross-section, wind at your back'], ri: [drawRi, 480, 330, 'Across: shear in kt per 1,000 ft. Up: temperature change in °C per 1,000 ft.'], ride: [drawRide, 480, 420, 'Your way through the jet. Below: outside temperature.'] };
const callEl = $('#call');
function updCall() {
  let c = null; const q = khCur;
  if (S.mode === 'jet') c = S.probe ? null : S.bend ? ['amber', FJ.o.n, 'Sharp trough, more shear'] : null;
  if (S.mode === 'billow') { const d = q ? uDev(q) : 0; c = q && q.out.length < 4 ? ['blue', 'One moment', 'Calculating the airflow'] : !LY.breaks ? ['green', 'Ri ' + riS(LY.ri), khF < 12 ? 'A small ripple' : 'The layer stays smooth'] : d < 0.25 ? ['blue', 'Ri ' + riS(LY.ri), 'A ripple grows'] : khF < 42 ? ['amber', 'Ri ' + riS(LY.ri), 'The layer rolls up'] : khF < 72 ? ['red', 'Ri ' + riS(LY.ri), 'Billows break: turbulence'] : ['amber', 'Ri ' + riS(LY.ri), 'Decay into small eddies']; }
  if (S.mode === 'ride') { const e = inJet() ? rNow().edr : GN.e, v = JS.sevE(e); c = asking() ? ['red', 'Turbulence', 'Your decision'] : [['green', 'blue', 'amber', 'red'][v], 'Ride', v ? JS.SEV[v] + ' turbulence' : 'Smooth']; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
const WN = { hold: 'Hold the level', up: 'Climb 4,000 ft', down: 'Descend 4,000 ft', turn: 'Turn away' }, askEl = $('#ask');
function updAsk() { const on = asking(), k = on ? S.rc : ''; if (askEl._k === k) return; askEl._k = k; askEl.hidden = !on; document.body.classList.toggle('ask-on', on); if (on) { const tr = RD.dec.trend; askEl.dataset.n = JS.CASES[S.rc].ways.length; askEl.innerHTML = `<p>${RD.o.kind === 'along' ? 'You fly along the jet. The temperature is steady.' : `The temperature is <b>${tr > 0 ? 'rising' : 'falling'}</b>.`} What do you do?</p><div>` + JS.CASES[S.rc].ways.map(w => `<button type="button" data-w="${w}">${WN[w]}</button>`).join('') + '</div>'; askEl.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => act('way:' + b.dataset.w))); } if (on) S.play = false; }
function drawCards() {
  const k = cardOf(), c = $('#hudCv'); c.hidden = !k; $('#hudCap').textContent = k ? CARDS[k][3] : S.mode === 'jet' && !S.probe ? 'Tap the wall to read a point.' : ''; if (k) { if (c.width !== CARDS[k][1] || c.height !== CARDS[k][2]) { c.width = CARDS[k][1]; c.height = CARDS[k][2]; } CARDS[k][0](c); }
  const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('jet')) { const kk = [FJ.type, FJ.core, S.sec, S.cat, S.probe, S.bend, S.cut, isDark()].join(); if (kk !== drawCards.k) { drawCards.k = kk; drawSec($('#jetCv'), FJ, { fs: 20, kind: S.sec, cat: S.cat, axes: true, ends: true, isoT: S.sec === 'T', bend: S.bend ? catK(cutNow()) : 1, dots: S.probe ? [[S.probe[0], S.probe[1], C.mag, 0.5]] : [] }); } } if (vis('billow')) drawRi($('#riCv')); if (vis('ride')) drawTrace($('#gCv'));
}

/* ---------- Menü ---------- */
const setOut = (id, h) => { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
pick('#tySeg', Object.entries(JS.TYPES).map(([k, o]) => [k, o.n, o.s]), 'type'); pick('#scSeg', [['kt', 'Wind'], ['T', 'Temperature'], ['cat', 'Turbulence']], 'sec'); pick('#bdSeg', [['0', 'Straight'], ['1', 'Sharp trough']], 'bend');
pick('#seSeg', [['smoke', 'Smoke', 'below and above marked'], ['wind', 'Up and down', 'red up, blue down'], ['cloud', 'Humid air', 'fluctus clouds'], ['eyes', 'Your eyes', 'clear air']], 'see'); pick('#lvSeg', [['above', '4,000 ft above'], ['in', 'In the layer'], ['below', '4,000 ft below']], 'lvl');
pick('#rcSeg', Object.entries(JS.CASES).map(([k, o]) => [k, o.n, o.s]), 'rc'); pick('#srSeg', [['smoke', 'Air made visible', 'red up, blue down'], ['eyes', 'Clear sky', 'as the crew sees it']], 'seeR');
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && !b.closest('.rl')) act(b.dataset.p); });
const slide = (id, k) => $(id).addEventListener('input', e => { act(k + ':' + e.target.value); }); slide('#coSl', 'core'); slide('#shSl', 'shear'); slide('#laSl', 'lapse'); $('#cuSl').addEventListener('input', e => { if (S.mode !== 'jet') setMode('jet'); S.cut = +e.target.value; syncUi(); }); $('#cuSl').addEventListener('change', () => { if (S.view === 'sect') go('sect'); });
const sw = (id, k) => $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))); sw('#rvBtn', 'river'); sw('#caBtn', 'cat'); sw('#trBtn', 'trop'); sw('#ciBtn', 'cir'); sw('#pfBtn', 'prof'); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (S.mode === 'jet' || asking()) return; if (!S.play && S.tt[S.mode] >= 99.9) S.tt[S.mode] = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.tt[S.mode] = 0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.tt[S.mode] = S.mode === 'ride' && S.way === 'ask' ? Math.min(+tSl.value, RD.dec.u * 100 + 0.6) : +tSl.value; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tOut = () => S.mode === 'billow' ? Math.round(S.tt.billow / 100 * (JS.KH.frames - 1) * LY.tau / 60) + ' min' : S.mode === 'ride' ? Math.round(rNow().t) + ' min' : '';
function syncUi() {
  calc(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#coSl').max = FJ.o.mx || 200; $('#coSl').value = S.core; $('#cuSl').value = S.cut; $('#shSl').value = S.shear; $('#laSl').value = S.lapse; $('#rvBtn').checked = S.river; $('#caBtn').checked = S.cat; $('#trBtn').checked = S.trop; $('#ciBtn').checked = S.cir; $('#pfBtn').checked = S.prof; $('#lblBtn').checked = S.labels; $('#timebar').hidden = S.mode === 'jet';
  setOut('#coOut', S.core + ' kt'); setOut('#shOut', S.shear + ' kt per 1,000 ft'); setOut('#laOut', (S.lapse ? sg(S.lapse, v => v % 1 ? f1(v) : '' + v) : 'no change') + (S.lapse ? ' °C per 1,000 ft' : '')); setOut('#tyV', `<b>${FJ.o.n}, ${FLs(JS.flZ(FJ.cz))}.</b> ${FJ.o.wx}`);
  const v = $('#biV'); v.className = 'verdict ' + (LY.breaks ? 'bad' : 'good'); setOut(v, LY.breaks ? `<b>The layer breaks.</b> Ri = ${riS(LY.ri)}, below 0.25. At this layering it takes ${Math.round(LY.crit)} kt per 1,000 ft. In the billows: ${JS.SEV[JS.sevE(LY.edr)].toLowerCase()} turbulence (EDR ${f2(LY.edr)}).` : `<b>The layer holds.</b> Ri = ${riS(LY.ri)}, above 0.25. It would break from ${Math.round(LY.crit)} kt per 1,000 ft.`);
  const K = JS.CASES[S.rc], res = K.ways.map(w => [w, JS.ride(Object.assign({}, K, { act: w })).cat]); const rv = $('#rdV'); if (S.way === 'ask') { rv.className = 'verdict'; setOut(rv, 'The flight stops when the turbulence starts. Then you decide.'); $('#rdT').innerHTML = ''; } else { const me = res.find(r => r[0] === S.way)[1], bs = Math.min(...res.map(r => r[1])), good = me < bs + 1; rv.className = 'verdict ' + (good ? 'good' : 'bad'); setOut(rv, `<b>${WN[S.way]}: ${me < 1 ? 'less than 1' : Math.round(me)} min in moderate or stronger turbulence.</b> ${good ? 'The best way out here.' : me > res[0][1] + 1 ? 'Worse than doing nothing.' : 'There is a better way.'}`); $('#rdT').innerHTML = res.map(([w, m]) => `<tr><td>${WN[w]}</td><td>${m < 1 ? 'under 1' : Math.round(m)} min</td></tr>`).join(''); }
  $('#wySeg').innerHTML = K.ways.map(w => `<button type="button" data-p="way:${w}" aria-pressed="${S.way === w}">${WN[w]}</button>`).join('') + `<button type="button" class="${K.ways.length % 2 ? '' : 'wide'}" data-p="way:ask" aria-pressed="${S.way === 'ask'}">Let me decide</button>`;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (S.mode !== 'jet') tSl.value = S.tt[S.mode]; setOut('#hudT', S.mode === 'jet' ? (S.probe ? 'At the marker' : FJ.o.n) : S.mode === 'billow' ? 'Layer at FL 350' : K.n); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['60 kt', 'and more: a jet stream'], ['80 kt', 'shown on SIGWX charts'], ['5 kt / 1,000 ft', 'vertical shear: expect CAT'], ['40 kt / 150 miles', 'horizontal shear: expect CAT'], ['Ri < 0.25', 'waves can break'], ['0.20 / 0.45', 'EDR: moderate / severe'], ['0.5 g / 1 g', 'change: moderate / severe'], ['5,000 ft', 'typical depth of a CAT area']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
// Antippen der Wand: Marke setzen
const RC = new T.Raycaster(); let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', e => { if (!dn || S.mode !== 'jet' || !WALL.visible || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500) return; const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = RC.intersectObject(WALL)[0]; if (h) { S.probe = [Math.round((SEW - (h.uv.x) * 2 * SEW)), Math.round((ZL0 + h.uv.y * (ZL1 - ZL0)) * 10) / 10]; syncUi(); } });
$('#jetCv').addEventListener('click', e => { const c = $('#jetCv'), r = c.getBoundingClientRect(), k = c.width / r.width, L = 58, B = 34, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; if (x < L || y > c.height - B) return; if (S.mode !== 'jet') setMode('jet'); S.probe = [Math.round(SEW - (x - L) / (c.width - L) * 2 * SEW), Math.round((ZL1 - y / (c.height - B) * (ZL1 - ZL0)) * 10) / 10]; syncUi(); });

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.04) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; drawCards.k = ''; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
// Bildmitte neben die Wertekarte rücken, damit sie nichts verdeckt; auf dem Handy bleibt sie rechts oben, das Bild rückt etwas nach unten
let shK = 0, shV = 0; function shiftView(st) { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = getComputedStyle(hd).display !== 'none' && hd.offsetWidth > 0, ph = phone(), sj = S.mode === 'jet' && S.view === 'sect' && !ph, to = sj ? 0 : on && !ph ? (hd.offsetWidth + 16) / 2 : on && S.mode === 'ride' && S.view !== 'sect' ? 60 : 0, tv = sj ? (on ? -h * 0.12 : -h * 0.02) : ph && on ? -h * (S.view === 'sect' || S.view === 'side' && S.mode === 'billow' ? 0.17 : 0.09) : 0; if (S.mode === 'ride' && S.view === 'sect' && !ph && shiftView.on !== on) go('sect'); shiftView.on = on; const k = st ? 1 : 0.12; shK += (to - shK) * k; shV += (tv - shV) * k; if (Math.abs(to - shK) < 0.3) shK = to; if (Math.abs(tv - shV) < 0.3) shV = tv; if (shK > 0.3 || Math.abs(shV) > 0.3) camera.setViewOffset(w, h, shK, shV, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  const M = S.mode; khWork(COARSE ? 7 : 11);
  if (S.play && M !== 'jet') { const p = S.tt[M]; let n = p + dt / DUR[M] * 100; if (M === 'billow' && khCur) n = Math.min(n, Math.max(p, (khCur.out.length - 2) / (JS.KH.frames - 1) * 100)); if (M === 'ride' && S.way === 'ask' && n / 100 >= RD.dec.u + 0.006) n = Math.max(p, RD.dec.u * 100 + 0.6); if (n >= 100 || M === 'billow' && p < 100 && n > 99.1) { n = 100; S.play = false; S.tt[M] = n; syncUi(); } S.tt[M] = n; }
  const x0 = WORLD.x; if (inJet()) placeJet(dt, now); else placeAir(dt, now); const fol = M === 'billow' && S.view === 'plane';
  if (tw) { if (fol) { const d = WORLD.x - go.x; tw.p1.x += d; tw.t1.x += d; go.x = WORLD.x; } const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { if (fol) { const d = WORLD.x - x0; camera.position.x += d; controls.target.x += d; } controls.update(); }
  const cd = camera.position.distanceTo(controls.target); if (inJet()) { camera.near = 2; camera.far = 9000; } else { camera.near = clamp(cd * 0.02, 0.8, 60); camera.far = 700000; } shiftView(window.JET_STOP); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000; });
  if (inJet()) { if (sky.parent) sky.parent.remove(sky); draw(jS, jO); } else { if (sky.parent !== scene) scene.add(sky); draw(scene, overScene); }
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', tOut()); if (M !== 'jet' && document.activeElement !== tSl) tSl.value = S.tt[M]; const F = FF(), e = F.o.dir < 0; setLabel(lbCore, 'Jet core', Math.round(F.core) + ' kt · ' + FLs(JS.flZ(F.cz))); setLabel(lbCold, 'Cold air', e ? 'south' : 'north'); setLabel(lbWarm, 'Warm air', e ? 'north' : 'south'); if (S.probe && M === 'jet') { const a = JS.at(FJ, S.probe[0], S.probe[1]); setLabel(lbPr, Math.round(a.kt) + ' kt', deg(a.T)); } if (M === 'ride') { setLabel(lbAcJ, 'A321neo', FLs(rNow().fl)); setLabel(lbAc, 'A321neo', ''); } else setLabel(lbAc, 'A321neo', M === 'billow' && S.lvl !== 'in' ? 'smooth air' : ''); }
  updCall(); updAsk(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > 200) { lastPanel = now; drawCards(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.JET_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
buildLessons(); Rahmen.init({ onTab: n => { if (n === 'quiz') { if (!S.quiz) newQuestion(); } else { S.quiz = null; if (VIEWS[n] && S.mode !== n) { S.play = true; setMode(n); } } document.body.classList.toggle('quiz-on', n === 'quiz' && !QZ.answered); syncUi(); }, onLayout: resize });
resize(); go('all', true); syncUi(); setTimeout(() => $('#hint').classList.add('gone'), 8000); requestAnimationFrame(tick);
