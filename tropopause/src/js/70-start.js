// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  globe: [['all', 'Whole globe', 'Globe'], ['place', 'At the marker', 'Marker'], ['pole', 'From above the pole', 'Pole']],
  storm: [['side', 'From the side', 'Side'], ['top', 'From above', 'Above'], ['crew', 'From the aircraft', 'Aircraft']],
  flight: [['map', 'Over the route', 'Route'], ['sect', 'Cross-section', 'Cut'], ['plane', 'At the aircraft', 'Aircraft']],
};
const phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const hudOn = () => $('#hud').offsetWidth > 0, tanF = Math.tan(19 * DEG);
// Abstand, bei dem die Breite w und die Höhe h neben der Wertekarte Platz haben
function fitD(w, h) { const W = stage.clientWidth, hd = phone() || !hudOn() ? 0 : 270, as = camera.aspect * (W - hd) / W; return Math.max(h / 2 / tanF, w / 2 / (tanF * as)); }
function camPose(id) {
  const M = S.mode, ph = phone();
  if (M === 'globe') {
    const r = RE + (S.cut ? RTOP : 17) + 5, d = Math.max(r / Math.sin(19 * DEG), fitD(r * 2.1, 10)), o = V(0, 0, 0), sq = S.lat < 0 ? -1 : 1;
    if (id === 'pole') return { t: o, p: P3(S.lon, 86 * sq, 0).normalize().multiplyScalar(d) };
    if (id === 'place' && S.cut) { const q = S.lat < 0 ? -42 : 42, u = P3(S.lon, q).normalize(); return { t: u.clone().multiplyScalar(RE * 0.93), p: u.clone().multiplyScalar(RE * 0.93).addScaledVector(P3(S.lon + 86, 0, 0).normalize(), fitD(88, 92)).add(V(0, 26 * sq, 0)) }; }
    if (id === 'place') { const u = P3(S.lon, S.lat).normalize(), n = northV(S.lon, S.lat).multiplyScalar(-sq), e = V(0, 0, 0).crossVectors(u, n), a = Math.abs(S.lat) > 80 ? 0 : 1, k = ph ? 1.25 : 1; return { t: u.clone().multiplyScalar(RE + 7), p: u.clone().multiplyScalar(RE + 62 * k).addScaledVector(n, (a ? 52 : 74) * k).addScaledVector(e, 26 * k) }; }
    return S.cut ? { t: o, p: P3(S.lon + 74, 13, 0).normalize().multiplyScalar(d) } : { t: o, p: P3(S.lon + 14, clamp(S.lat * 0.62, -36, 40), 0).normalize().multiplyScalar(d) };
  }
  if (M === 'flight' && id !== 'plane') {
    const w = RN ? TP.lenKm(RN.r) / 6371 / 2 : 0.2, W = 2 * Math.sin(w) * (RE + KTOP), sag = RE * (1 - Math.cos(w)), y = RE + (KTOP - sag) / 2;
    if (id === 'sect') { const d = fitD(W * (ph ? 1.08 : 1.05), (KTOP + sag) * (ph ? 1.7 : 1.45)); return { t: V(0, y, 0), p: V(0, y + d * 0.05, d) }; }
    const d = fitD(W * 1.12, 40); return { t: V(0, y - 3, 0), p: V(-d * 0.22, y + d * 0.52, d * 0.86) };
  }
  if (M === 'storm') {
    const s = S.place === 'celtic' ? 0.52 : 1;
    if (id === 'crew') { const q = V(CREW.x, 390 / TP.FTM / 10 * 1000, CREW.z), k = ph ? 1.3 : 1; return { t: q.clone().add(V(14, 3, -8)), p: q.clone().add(V(-92 * k, 15, 58 * k)) }; }
    if (id === 'top') return { t: V(6000 * s, ST.el * 820, 0), p: V(-24000 * s, ST.el * 820 + 25000 * s, 48000 * s * (ph ? 1.4 : 1)) };
    const c = S.place === 'celtic', W0 = PLACES[S.place].W, l = S.board ? boardX() - (c ? 6500 : 8000) : -W0 * 0.72, r = W0 * (S.board ? 1.05 : 1.1), d = fitD(r - l, c ? 15500 : 22500), y = c ? 5900 : 8600; return { t: V((l + r) / 2, y, 0), p: V((l + r) / 2, ST.trop * 1000 + (c ? 1300 : 2600), d) };
  }
  const k = ph ? 1.25 : 1; return { t: V(-1, 0, 0), p: V(-66 * k, 13 * k, 58 * k) };
}
const farOf = () => S.mode === 'globe' ? 'g' : S.mode === 'storm' ? (S.view === 'crew' ? 'sc' : 's' + S.place) : S.view === 'plane' ? 'fp' : 'f' + S.route;
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; go.h = hudOn(); calc(); buildViews(); turnTo(S.mode === 'flight' ? S.route : null); const g = onGlobe();
  if (!g) camera.clearViewOffset(); const c = camPose(id), k = farOf(), jump = go.k !== k; go.k = k; controls.minDistance = g ? 18 : 25; controls.maxDistance = g ? 900 : S.mode === 'storm' && id !== 'crew' ? 230000 : 900; controls.maxPolarAngle = g ? Math.PI : id === 'crew' || id === 'plane' ? Math.PI * 0.72 : Math.PI * 0.5;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); tw = null; controls.update(); } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); })); } $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); }); }
function setMode(m, view) { S.mode = m; calc(); go(view || VIEWS[m][0][0]); syncUi(); }

/* ---------- Schilder ---------- */
const inG = () => S.mode === 'globe', inS = () => S.mode === 'storm', inW = () => S.mode === 'flight' && S.view !== 'plane', sd = () => inS() && S.view === 'side', vis3 = (p, on) => on && front(p);
// Schilder auf der Kugel: nur auf der sichtbaren Seite
const gLab = (t, s, c, at, on, pr) => { let q = V(0, 0, 0); return label(t, s, c, () => q, () => { if (!on()) return false; q = gW(at()); return front(q); }, pr); };
const lbPin = gLab('Place', '', C.mag, () => pinTop.clone().multiplyScalar(1.012), () => inG() && S.shell, 1);
const cutAt = (la, h, far) => P3(S.lon + (far ? 180 : 0), la, h), cutOn = () => inG() && S.cut && S.view !== 'pole';
gLab('Stratosphere', 'above', '#7c3aed', () => cutAt(58, 18.4), cutOn, 3); gLab('Troposphere', 'below', '#1d6fe0', () => cutAt(16, 6), cutOn, 3);
gLab('Tropical tropopause', 'high and cold', '#e0364b', () => cutAt(-8, 17.4), cutOn, 2); gLab('Polar tropopause', 'low and less cold', '#1d6fe0', () => cutAt(82, 9), cutOn, 2);
// Der steilste Abfall zwischen 20° und 60° Nord auf dem Längenkreis: dort liegt der Bruch
let brK = '', brP = [35, 14]; function breakAt() { const k = [S.src, S.m.toFixed(1), S.t.toFixed(1), Math.round(S.lon)].join(); if (k !== brK) { brK = k; let m = 0; for (let la = 20; la <= 58; la++) { const d = tropAt(S.lon, la - 2)[0] - tropAt(S.lon, la + 2)[0]; if (d > m) { m = d; brP = [la, (tropAt(S.lon, la - 2)[0] + tropAt(S.lon, la + 2)[0]) / 2]; } } } return brP; }
gLab('Break', 'jet stream here', '#e8590c', () => { const [la, h] = breakAt(); return P3(S.lon, la, h + 0.8); }, () => inG() && (S.cut || S.jet), 1);
// Höchste und tiefste Stelle der Fläche über dem Nordatlantik und Europa
let hlK = '', HL = null; function hiLo() { const k = Math.round(S.t * 4); if (k !== hlK) { hlK = k; let a = [99], b = [0]; for (let la = 42; la <= 66; la += 1) for (let lo = -45; lo <= 40; lo += 1.5) { const z = TP.dayAt('zt', S.t, lo, la); if (z < a[0]) a = [z, lo, la]; if (z > b[0]) b = [z, lo, la]; } HL = { lo: a, hi: b }; } return HL; }
const days = () => inG() && S.src === 'days', lbLo = gLab('Low tropopause', '', '#1d6fe0', () => { const [z, lo, la] = hiLo().lo; return P3(lo, la, z + 1.2); }, () => days() && S.shell, 2), lbHi = gLab('High tropopause', '', '#e0364b', () => { const [z, lo, la] = hiLo().hi; return P3(lo, la, z + 1.2); }, () => days() && S.shell, 2);
const stX = () => { const c = CL || cloudAt(0); return (0.04 + 0.26 * smooth(ST.shear, 10, 60)) * Math.max(0, c.top - ST.base) * 1000; };
const lbTr = label('Tropopause', '', '#7c3aed', () => S.view === 'side' ? V(PLACES[S.place].W * 1.25, ST.trop * 1000, 3000) : V(-PLACES[S.place].W * 1.1, ST.trop * 1000, 3000), () => inS() && S.sheet && S.view !== 'crew', 1);
label('Overshooting top', 'the dome above the anvil', '#e8590c', () => V(stX(), (CL ? CL.dome : 12) * 1000 + 300, 0), () => inS() && CL && CL.dome - CL.top > 0.3, 2);
label('Anvil', 'the cloud spreads sideways', '#0e1b2c', () => V(stX() + CL.W * 0.62, CL.top * 1000 - 900, 0), () => inS() && S.view !== 'crew' && CL && CL.W > PLACES[S.place].W * 0.45, 3);
label('Air around', 'white line', '#64748b', () => V(TAF.position.x + TAF.scale.x * 0.30, 3200, 0), () => sd() && TAF.visible, 4); label('Rising air', 'orange line', '#e8890c', () => V(TAF.position.x + TAF.scale.x * 0.26, 8600, 0), () => sd() && TAF.visible && CL && CL.top > 6, 4);
const wP = (u, h) => gcP(S.route, u, h), lowU = () => { const z = TP.tropR(RN.r).z; let m = 0; for (let i = 0; i < z.length; i++) if (z[i] < z[m]) m = i; return m / (z.length - 1); }, hiU = () => { const z = TP.tropR(RN.r).z; let m = 0; for (let i = 0; i < z.length; i++) if (z[i] > z[m]) m = i; return m / (z.length - 1); };
gLab('Stratosphere', '', '#7c3aed', () => wP(clamp(lowU(), 0.1, 0.9), 15.4), inW, 3); gLab('Troposphere', '', '#1d6fe0', () => wP(clamp(hiU(), 0.08, 0.92), 4.2), inW, 3);
gLab('Fold', 'dry air comes down', '#e8590c', () => wP(lowU(), TP.lerpA(TP.tropR(RN.r).z, lowU()) - 0.4), () => inW() && S.view === 'sect' && RN.lo < 6, 2);
const lbAc = gLab('A321neo', '', C.mag, () => { const p = gPL.position; return p.clone().multiplyScalar((p.length() + 2.2) / p.length()); }, inW, 1);
const lbSh = label('Tropopause', '', '#7c3aed', () => { const d = TP.lerpA(TP.tropR(RN.r).z, uF()) - fNow().h; return camera.position.clone().add(V(9000, d * 1000, -7000)); }, () => S.mode === 'flight' && S.view === 'plane' && S.lay, 2);

/* ---------- Werte, Karte in der Bildecke, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a, km1 = z => f1(z) + ' km', hFL = z => FLs(TP.ftK(z) / 100);
const hNow = () => { const [z, t] = tropAt(S.lon, S.lat); return { z, t }; }, ground = () => S.src === 'year' ? TP.onH(TP.yearProf(S.m, S.lon, S.lat), 0.2, 'T') : null, o3S = v => v < 100 ? Math.round(v / 10) * 10 + ' ppb' : Math.round(v / 50) * 50 + ' ppb';
function hudHtml() {
  if (S.mode === 'globe') { const { z, t } = hNow(); return row(kurz('Tropopause', 'Height'), km1(z)) + row('In feet', kft(z)) + row(kurz('Temperature there', 'Temp.'), deg(t)) + row('Compared with ISA', Math.abs(z - 11) < 0.25 ? 'the same height' : km1(Math.abs(z - 11)) + (z > 11 ? ' higher' : ' lower'), '', 1); }
  if (S.mode === 'storm') { const c = CL || cloudAt(0), top = Math.max(c.top, c.dome); return row('Cloud top', kft(top)) + row('Tropopause', kft(ST.trop)) + row(kurz('Temperature there', 'Temp.'), deg(ST.tropT)) + row(kurz('Strongest updraught', 'Updraught'), ST.deep ? Math.round(ST.wmax) + ' m/s' : '–', '', 1); }
  const a = fNow(); return row('Level', FLs(a.fl)) + row('Tropopause', hFL(a.trop)) + row(kurz('Outside temperature', 'Temp.'), deg(a.T)) + row('ISA', (Math.round(a.dev) ? sg(a.dev) : '±0') + ' °C') + row('Humidity', Math.min(100, Math.round(a.rh * 100)) + ' %', '', 1) + row('Ozone', o3S(a.o3)) + row('Wind', Math.round(a.wind) + ' kt', '', 1);
}
const cardOf = () => S.mode === 'globe' ? (S.src === 'days' && S.card !== 'season' ? 'merid' : S.card) : S.mode === 'storm' ? (TAF.visible ? null : 'storm') : phone() && S.view !== 'plane' ? null : 'fly';
const CARDS = { prof: [drawProf, 480, 380, 'Red: temperature here. Violet: tropopause. Dashed: standard atmosphere.'], merid: [drawMerid, 480, 330, 'Height of the tropopause in flight levels from pole to pole.'], season: [drawSeason, 480, 330, 'Height of the tropopause here through the year.'], storm: [drawStorm, 480, 380, 'Red: air around. Orange: rising air. Violet: tropopause.'], fly: [drawFly, 480, 420, 'Violet line: tropopause. Below: outside temperature on your level.'] };
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'globe') c = S.src === 'year' ? ['blue', 'Average', MN[Math.floor(S.m) % 12]] : ['blue', 'Real weather', TP.dateOf(S.t)];
  else if (S.mode === 'storm') { const q = CL || cloudAt(0); c = !ST.deep ? ['green', TP.SN[S.place].n, 'Shallow clouds, the lid is out of reach'] : q.st === 'grow' ? ['blue', TP.SN[S.place].n, 'The cloud grows'] : q.st === 'hit' ? ['amber', TP.SN[S.place].n, 'It hits the lid and shoots through'] : ['red', TP.SN[S.place].n, 'The anvil spreads under the lid']; }
  else { const a = fNow(); c = a.str ? ['amber', RT[S.route][0], 'In the stratosphere'] : a.fl < S.fl - 1 ? ['blue', RT[S.route][0], a.u < 0.5 ? 'Climb in the troposphere' : 'Descent in the troposphere'] : ['green', RT[S.route][0], 'In the troposphere']; }
  const key = c ? c.join() : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}
function drawCards() {
  const k = cardOf(), c = $('#hudCv'); c.hidden = !k; setOut('#hudCap', k ? CARDS[k][3] : ''); if (k) { if (c.width !== CARDS[k][1] || c.height !== CARDS[k][2]) { c.width = CARDS[k][1]; c.height = CARDS[k][2]; } CARDS[k][0](c); }
  const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('globe')) drawMerid($('#meCv')); if (vis('storm')) drawStorm($('#stCv')); if (vis('flight')) drawCut($('#cuCv'), S.route, S.fld, { axes: true, fs: 21, nums: true, dot: uF() });
}

/* ---------- Menü ---------- */
function setOut(id, h) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
pick('#srSeg', [['year', 'Average year', 'month by month'], ['8', 'Storm Eunice', '14 to 21 Feb 2022'], ['15', 'Heat wave', '19 Jul 2022']], 'when'); pick('#coSeg', [['h', 'Height'], ['T', 'Temperature']], 'col'); pick('#waSeg', [['0', 'Closed'], ['T', 'Temperature', 'cut open'], ['U', 'Wind', 'cut open']], 'open'); pick('#piSeg', ['zrh', 'jfk', 'sin', 'dub', 'tos', 'yak', 'pole', 'syd', 'sp'].map(k => [k, CITY[k][0]]), 'pin');
pick('#plSeg', Object.entries(TP.SN).map(([k, o]) => [k, o.n, o.s]), 'place'); pick('#roSeg', Object.entries(RT).map(([k, o]) => [k, o[0], o[1]]), 'route'); pick('#fdSeg', Object.entries(FLD).map(([k, o]) => [k, o[0]]), 'fld');
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && !b.closest('.rl')) act(b.dataset.p); });
const slide = (id, k) => $(id).addEventListener('input', e => { act(k + ':' + e.target.value); }); slide('#moSl', 'm'); slide('#dtSl', 'dT'); slide('#flSl', 'fl');
const sw = (id, k) => $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))); sw('#shBtn', 'shell'); sw('#jeBtn', 'jet'); sw('#clBtn', 'clouds'); sw('#seBtn', 'sheet'); sw('#boBtn', 'board'); sw('#laBtn', 'lay'); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
// Zeitleiste: am Globus läuft das Jahr oder die acht Tage, sonst das Gewitter und der Flug
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl'), hasT = () => !(S.mode === 'globe' && S.src === 'days' && S.t > 14.5);
const getT = () => S.mode === 'globe' ? (S.src === 'year' ? S.m / 12 * 100 : Math.min(14, S.t) / 14 * 100) : S.tt[S.mode], setT = v => { if (S.mode === 'globe') { if (S.src === 'year') S.m = clamp(v, 0, 99.99) * 0.12; else S.t = clamp(v, 0, 100) * 0.14; } else S.tt[S.mode] = v; };
function togglePlay() { if (!hasT()) return; if (!S.play && S.mode !== 'globe' && getT() >= 99.9) setT(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setT(0); S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; setT(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tOut = () => S.mode === 'globe' ? (S.src === 'year' ? MN[Math.floor(S.m) % 12].slice(0, 3) : S.t > 14.5 ? '19 Jul' : TP.dateOf(S.t).slice(0, 6)) : S.mode === 'storm' ? Math.round(S.tt.storm * 0.6) + ' min' : Math.round(uF() * TP.lenKm(RN.r) / 1.852 / 10) * 10 + ' NM';
function syncUi() {
  calc(); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#moSl').value = S.m; $('#dtSl').value = ST.dT; $('#flSl').value = S.fl; for (const [i, k] of [['#shBtn', 'shell'], ['#jeBtn', 'jet'], ['#clBtn', 'clouds'], ['#seBtn', 'sheet'], ['#boBtn', 'board'], ['#laBtn', 'lay'], ['#lblBtn', 'labels']]) $(i).checked = S[k];
  $('#moRow').hidden = S.src !== 'year'; $('#waBox').hidden = S.src !== 'year'; $('#clOpt').hidden = S.src === 'year'; $('#timebar').hidden = !hasT();
  $('#barC').className = 'bar ' + S.col; setOut('#barT', (S.col === 'h' ? ['4 km', '9 km', '13 km', '18 km'] : ['−90 °C', '−70 °C', '−50 °C', '−34 °C']).map(x => `<span>${x}</span>`).join(''));
  setOut('#moOut', MN[Math.floor(S.m) % 12]); setOut('#dtOut', '+' + f1(ST.dT) + ' °C'); setOut('#flOut', FLs(S.fl));
  const v = $('#stV'); v.className = 'verdict ' + (ST.deep ? 'bad' : 'good'); setOut(v, ST.deep ? `<b>The air rises to ${kft(ST.el)}.</b> There it is as warm as the air around it. Its momentum carries it on to ${kft(ST.top)}.` : `<b>The air stops at ${kft(ST.el)}.</b> A warm layer holds it down. Heat the ground a little more.`);
  const f = $('#flV'); f.className = 'verdict'; setOut(f, `<b>${Math.round(RN.strat * 100)} % of this flight is in the stratosphere.</b> The tropopause on the way lies between ${hFL(RN.lo)} and ${hFL(RN.hi)}.`); setOut('#flT', [['Outside temperature', `${deg(RN.Tmin)} to ${deg(RN.Tmax)}`], ['Highest ozone', o3S(RN.o3m)], ['Average wind along the route', (RN.tail > 0 ? 'tail ' : 'head ') + Math.round(Math.abs(RN.tail)) + ' kt']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join(''));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = getT(); setOut('#hudT', S.mode === 'globe' ? (CITY[S.pin] ? CITY[S.pin][0] : latS(S.lat) + ', ' + lonS(S.lon)) : S.mode === 'storm' ? TP.SN[S.place].n : RT[S.route][0]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['≤ 2 °C per km', 'WMO: here the tropopause begins'], ['11 km, −56.5 °C', 'ISA, 36,090 ft'], ['about 8 to 9 km', 'over the poles'], ['about 16 to 17 km', 'over the equator'], ['−80 °C', 'over the equator, the coldest'], ['−50 °C', 'over the poles, less cold'], ['0.25 / 0.1 ppm', 'ozone limits in the cabin'], ['+50 m', 'rise per ten years']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
// Antippen des Globus: Marke dorthin setzen
const RC = new T.Raycaster(), RSP = new T.Sphere(V(0, 0, 0), RE + 8); let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; });
cv.addEventListener('pointerup', e => { if (!dn || S.mode !== 'globe' || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500) return; const r = cv.getBoundingClientRect(), p = V(0, 0, 0); camera.updateProjectionMatrix(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); if (RC.ray.intersectSphere(RSP, p)) { const [lo, la] = llOf(p); S.lon = Math.round(lo * 10) / 10; S.lat = Math.round(la * 10) / 10; S.pin = ''; syncUi(); } });

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.04) { resize.a = camera.aspect; go(S.view, true); } }
// Bildmitte neben die Wertekarte rücken, damit sie nichts verdeckt
let shK = 0, shV = 0; function shiftView(st) { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = hudOn(), ph = phone(), to = !on ? 0 : !ph ? (hd.offsetWidth + 16) / 2 : S.mode === 'storm' && S.view !== 'side' || S.mode === 'storm' && !S.board || S.view === 'plane' || S.mode === 'globe' && S.view === 'place' ? 62 : 0, tv = ph && on ? -h * (S.view === 'sect' ? 0.15 : S.mode === 'storm' ? 0.02 : 0.07) : 0, k = st ? 1 : 0.12; if (go.h !== on) { go.h = on; if (!tw && S.mode !== 'globe') go(S.view, true); } shK += (to - shK) * k; shV += (tv - shV) * k; if (Math.abs(to - shK) < 0.3) shK = to; if (Math.abs(tv - shV) < 0.3) shV = tv; if (shK > 0.3 || Math.abs(shV) > 0.3) camera.setViewOffset(w, h, shK, shV, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0; const _c0 = V(0, 0, 0);
function frame(now, dt) {
  const g = onGlobe();
  if (S.play && hasT()) { let n = getT() + dt / (S.mode === 'globe' ? (S.src === 'year' ? 24 : 30) : DUR[S.mode]) * 100; if (S.mode === 'globe') { if (n >= 100) n -= 100; } else if (n >= 100) { n = 100; S.play = false; setT(100); syncUi(); } setT(n); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (S.mode === 'globe' && tw.t0.length() < 1 && tw.t1.length() < 1) camera.position.normalize().multiplyScalar(lerp(tw.p0.length(), tw.p1.length(), e)); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  const cd = camera.position.distanceTo(controls.target); if (g) { camera.near = clamp(camera.position.length() * 0.01, 0.6, 5); camera.far = 4000; } else { camera.near = clamp(cd * 0.02, 0.8, 900); camera.far = 700000; } shiftView(window.TROP_STOP); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000; });
  if (g) {
    setField(); const gl = S.mode === 'globe', cut = gl && S.cut && S.src === 'year'; SHELL.visible = gl ? S.shell : true; RING.visible = cut; PIN.visible = gl && S.shell; WAND.visible = RAHM.visible = gPL.visible = !gl; HU.uOp.value = gl ? (S.src === 'days' ? 0.62 : 0.8) : 0.5; HU.uFl.value = 0;
    if (cut) { drawRing(); RING.rotation.y = Math.round(S.lon) * DEG; const q = P3(Math.round(S.lon) + 90, 0, 0).normalize(); HU.uCut.value.set(q.x, q.y, q.z, 1); } else if (!gl) { const q = _c0.set(0, 0, 1).applyQuaternion(gG.quaternion.clone().invert()); HU.uCut.value.set(q.x, q.y, q.z, 1); const c = gcP(S.route, 0.5, 0).normalize(); HU.uFade.value.set(c.x, c.y, c.z, TP.lenKm(RN.r) / 6371 * 0.5 + 0.34); placeWall(dt, now); } else HU.uCut.value.w = 0; if (gl) { HU.uFade.value.w = 0; drawPin(); }
    gKey.position.copy(camera.position).normalize().add(V(-0.35, 0.75, 0.15)).normalize(); drawGlobe(S.clouds && (S.src === 'days' || !gl));
  } else { if (S.mode === 'storm') placeStorm(dt, now); else placeAir(dt, now); drawLocal(); }
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', tOut()); if (document.activeElement !== tSl) tSl.value = getT(); if (S.mode === 'globe') { const { z, t } = hNow(); setLabel(lbPin, CITY[S.pin] ? CITY[S.pin][0] : 'Here', `${km1(z)}, ${deg(t)}`); if (S.src === 'days') { const q = hiLo(); setLabel(lbLo, 'Low tropopause', km1(q.lo[0]) + ' over cold air'); setLabel(lbHi, 'High tropopause', km1(q.hi[0]) + ' over warm air'); } if (S.src === 'year' && S.play) { $('#moSl').value = S.m; setOut('#moOut', MN[Math.floor(S.m) % 12]); } } if (S.mode === 'storm') setLabel(lbTr, 'Tropopause', kft(ST.trop)); if (S.mode === 'flight') { const a = fNow(), d = (a.trop - a.h) * 1000 * TP.FTM; setLabel(lbAc, 'A321neo', `${FLs(a.fl)}, ${deg(a.T)}`); setLabel(lbSh, 'Tropopause', Math.abs(d) < 400 ? 'on your level' : fmt(Math.round(Math.abs(d) / 100) * 100) + ' ft ' + (d > 0 ? 'above you' : 'below you')); } }
  updCall(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > (S.play ? 250 : 900)) { lastPanel = now; drawCards(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.TROP_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */
TP.setStorms(GEWITTER);
loadData(() => {
  calc(); buildLessons(); Rahmen.init({ onTab: n => { if (n === 'quiz') { if (!S.quiz) newQuestion(); } else { S.quiz = null; if (VIEWS[n] && S.mode !== n) { S.play = n !== 'globe'; setMode(n); } } document.body.classList.toggle('quiz-on', n === 'quiz' && !QZ.answered); syncUi(); }, onLayout: resize });
  window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; tbKey = ''; wandKey = ''; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize(); go(S.view, true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 8000); window.TROP_READY = true; requestAnimationFrame(tick);
});
