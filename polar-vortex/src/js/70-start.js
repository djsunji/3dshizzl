// Start: Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  vortex: [['side', 'From the side', 'Side'], ['top', 'Above the pole', 'Pole'], ['euro', 'Europe', 'Europe'], ['mast', 'Mast', 'Mast']],
  winter: [['front', 'From the front', 'Front'], ['slant', 'At an angle', 'Angle']],
  flight: [['atl', 'Atlantic', 'Route'], ['jet', 'Above the pole', 'Pole'], ['plane', 'Aircraft', 'Plane'], ['eu', 'Europe', 'Europe']],
};
const phone = () => matchMedia('(max-width:820px)').matches;
let tw = null; controls.addEventListener('start', () => { tw = null; });
const hudOn = () => $('#hud').offsetWidth > 0, tanF = Math.tan(19 * DEG);
// Abstand, bei dem die Breite w und die Höhe h neben der Wertekarte Platz haben
function fitD(w, h) { const W = stage.clientWidth, hd = phone() || !hudOn() ? 0 : 270, as = camera.aspect * (W - hd) / W; return Math.max(h / 2 / tanF, w / 2 / (tanF * as)); }
const uFl = () => { const d = clamp(S.t, 0, 64), x = d / 4 % 1; return x; };
function camPose(id) {
  const M = S.mode, ph = phone(), k = ph ? 1.22 : 1;
  if (M === 'winter') { const ev = S.src === 'events', m = S.src === 'mean', w = 2 * WX2 + 22, y0 = ev ? -4 : m ? -4 : -33, y1 = ev ? 76 : m ? 62 : 80, d = fitD(w, (y1 - y0) * (ph ? 1.5 : 1.2)) + 14, t = V(0, (y0 + y1) / 2, 0); return id === 'slant' ? { t, p: V(-d * 0.56, t.y + d * 0.26, d * 0.82) } : { t, p: V(0, t.y + d * 0.05, d) }; }
  if (id === 'top' || id === 'jet') { const d = fitD(2 * R1 * (id === 'jet' ? 0.86 : 0.92), 2 * R1 * (ph ? 0.98 : 0.9)); return { t: V(0, 40, 0), p: P3(-10, 0, 0).normalize().multiplyScalar(d * 0.07).add(V(0, 40 + d, 0)) }; }
  if (id === 'mast') { const o = P3(MLON, MLAT, 22), n = o.clone().normalize(), s = northV(MLON, MLAT).multiplyScalar(-1); return { t: o, p: o.clone().addScaledVector(s, 84 * k).addScaledVector(n, 18) }; }
  if (id === 'euro' || id === 'eu') { const o = P3(12, 60, 14); return { t: o, p: o.clone().addScaledVector(P3(14, 47, 0).normalize(), 104 * k).addScaledVector(northV(12, 50), -62 * k) }; }
  if (id === 'atl') { const o = P3(-38, 54, 2), n = o.clone().normalize(); return { t: o, p: o.clone().addScaledVector(n, 122 * k).addScaledVector(northV(-38, 54), -72 * k) }; }
  if (id === 'plane') { const q = gPL.position.clone(), n = q.clone().normalize(), z = V(0, 0, 0).crossVectors(V(1, 0, 0).applyQuaternion(gPL.quaternion), n), x = V(1, 0, 0).applyQuaternion(gPL.quaternion); return { t: q, p: q.clone().addScaledVector(n, 8 * k).addScaledVector(z, (S.dir === 'west' ? -1 : 1) * 17 * k).addScaledVector(x, -13 * k) }; }
  const d = fitD(2 * R1 * 0.86, R1 * 1.05), u = P3(-20, 36, 0).normalize(); return { t: V(0, 72, 0), p: V(0, 72, 0).addScaledVector(u, d) };
}
const farOf = () => S.mode === 'winter' ? 'w' + (S.src === 'wall' ? 'a' : S.src) : 'g';
function go(id, instant) {
  const L = VIEWS[S.mode]; if (!L.some(v => v[0] === id)) id = L[0][0]; S.view = id; go.h = hudOn(); buildViews(); const g = onGlobe(); if (S.mode === 'flight') placePlane(uFl(), 0, 0);
  const c = camPose(id), k = farOf(), jump = go.k !== k; go.k = k; controls.minDistance = g ? 9 : 30; controls.maxDistance = g ? 900 : 700; controls.maxPolarAngle = g ? Math.PI : Math.PI * 0.62;
  if (instant || jump || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); tw = null; controls.update(); } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1300 }; uiDirty = true;
}
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'mast') S.mast = true; go(b.dataset.v); syncUi(); })); } $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); }); }
function setMode(m, view) { S.mode = m; go(view || VIEWS[m][0][0]); syncUi(); }

/* ---------- Schilder ---------- */
const inV = () => S.mode === 'vortex' && have(Y()), inW = () => S.mode === 'winter', inF = () => S.mode === 'flight' && have(Y());
const gLab = (t, s, c, at, on, pr) => { let q = V(0, 0, 0); return label(t, s, c, () => q, () => { if (!on()) return false; q = at(); return !!q && front(q); }, pr); };
// Mitte des Wirbels und seiner Teile auf 30 km
let ctK = '', CT = []; function centres() { const k = Y() + '_' + Math.round(S.t); if (k !== ctK) { ctK = k; const F = PV.W[Y()].F.q, n = F.sh[2], o = (Math.round(S.t) * 13 + 6) * n * n, th = (1 - F.lo) / F.st, seen = new Uint8Array(n * n); CT = []; for (let s = 0; s < n * n; s++) { if (seen[s] || F.a[o + s] < th) continue; const Q = [s]; seen[s] = 1; let c = 0, X = 0, Z = 0; while (Q.length) { const e = Q.pop(), i = e % n, j = (e / n) | 0; c++; X += i; Z += j; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b, q = z * n + x; if (x >= 0 && z >= 0 && x < n && z < n && !seen[q] && F.a[o + q] >= th) { seen[q] = 1; Q.push(q); } } } if (c > 45) CT.push([c, ...PV.ll((X / c + 0.5) / n * 2 - 1, (Z / c + 0.5) / n * 2 - 1)]); } CT.sort((a, b) => b[0] - a[0]); } return CT; }
const ctP = i => { const c = centres()[i]; return c ? P3(c[1], c[2], 49) : null; }, two = () => { const c = centres(); return c.length > 1 && c[1][0] > c[0][0] * 0.3; };
gLab('Polar vortex', '', C.violet, () => ctP(0), () => inV() && S.skin && !S.cut && centres().length > 0 && !two(), 1);
gLab('First half', '', C.violet, () => ctP(0), () => inV() && S.skin && !S.cut && two(), 1); gLab('Second half', '', C.violet, () => ctP(1), () => inV() && S.skin && !S.cut && two(), 1);
let wmK = '', wmP = null; const lbWarm = gLab('Warm air', '', C.red, () => { const k = Y() + '_' + Math.round(S.t); if (k === wmK) return wmP; wmK = k; let m = [-999]; for (let la = 90; la > 65; la -= 5) for (let lo = 0; lo < 360; lo += 15) { const v = PV.vol(Y(), 't', Math.round(S.t), lo, la, 30); if (PV.vol(Y(), 'q', Math.round(S.t), lo, la, 30) < 0.8 && v > m[0]) m = [v, lo, la]; } return wmP = m[0] > -25 ? P3(m[1], m[2], 32) : null; }, () => inV() && S.view !== 'mast' && S.t > 0 && (S.cut || S.sink || S.skin), 3);
const jetTop = f => () => { const y = Y(), t = S.t; let m = [0]; for (let lo = -170; lo < 180; lo += 10) for (const la of [40, 50, 60, 70]) { const w = Math.hypot(PV.field(y, 'u' + f, t, lo, la), PV.field(y, 'v' + f, t, lo, la)), p = P3(lo, la, f === '10' ? 31 : 11); if (w > m[0] && front(p)) m = [w, p]; } return m[1] || null; };
let jK = '', jP = {}; const jetAt = f => () => { const k = f + Y() + Math.round(S.t * 2) + S.view; if (jP[f + 'k'] !== k) { jP[f + 'k'] = k; jP[f] = jetTop(f)(); } return jP[f]; };
gLab('Polar night jet', '30 km up', '#8796ab', jetAt('10'), () => inV() && S.wind === 'hi', 4); gLab('Jet stream', '10 km up', '#d99a00', jetAt('25'), () => (inV() || inF()) && (S.wind === 'jet' || S.mode === 'flight'), 3);
gLab('Waves', 'energy goes up', '#f08a1c', () => P3(-150 + (camera.position.x > 0 ? 100 : 0), 52, 20), () => inV() && S.waves && PV.hf(Y(), S.t) > 6, 3); gLab('Sinking air', 'gets warm', C.red, () => P3(0, 89, 42), () => inV() && S.sink, 2);
const rg = (p, n) => gLab(n, '', LVC[p], () => P3(-60, 60, LVK[p]), () => inV() && S.rings && !S.mast, 4); rg(500, '5 km'); rg(100, '16 km'); rg(10, '30 km'); rg(3, '37 km');
const mastOn = () => inV() && S.mast, mP = (h, s) => P3(MLON, MLAT, h).add(V(0, 0, 0).crossVectors(P3(MLON, MLAT).normalize(), northV(MLON, MLAT)).multiplyScalar(s));
gLab('Weather balloon', '30 to 35 km', '#e8590c', () => mP(34.5, 4), mastOn, 1); gLab('A321neo', 'FL 360, 11 km', C.mag, () => mP(13.5, 5), () => mastOn() && !S.rings, 1); gLab('U-2', '21 km', '#1d6fe0', () => mP(21, -2), mastOn, 2); gLab('Concorde', '18 km', '#64748b', () => mP(17, -2), mastOn, 3); gLab('Vortex, strongest winds', '30 to 50 km', '#7c3aed', () => mP(44, -2), mastOn, 2);
const lbPin = gLab('Berlin', '', C.mag, () => P3(CITY[S.pin][2], CITY[S.pin][1], 8.5), () => (inV() && S.ground && (S.view === 'euro' || S.view === 'top')) || inF() && S.view !== 'plane', 1);
const lbAc = gLab('A321neo', '', C.mag, () => gPL.position.clone().add(gPL.position.clone().normalize().multiplyScalar(2)), () => inF(), 1);
const wl = () => inW() && S.src !== 'events', wall = () => inW() && S.src === 'wall';
label('Stratosphere', '', '#7c3aed', () => V(-WX2 + 12, WY(S.src === 'mean' ? 18.5 : 40), 6), wl, 3); label('Troposphere', 'where you fly', '#1d6fe0', () => V(-WX2 + 12, WY(S.src === 'mean' ? 4 : 4.5), 6), wl, 3); label('30 km', '', '#8796ab', () => V(-WX2 - 3, WY(30), 0), wall, 4); label('10 km', '', '#8796ab', () => V(-WX2 - 3, WY(10), 0), wl, 4);
const lbRev = label('Easterly wind', '', '#e8590c', () => { const r = PV.reversal(S.y); return V(dayX(r.day + Math.min(r.n, 16) / 2), WY(37), 4); }, () => wall() && !!PV.reversal(S.y), 1); label('Westerly wind', '', '#3a7ad6', () => V(dayX(S.y === 2020 ? 75 : 30), WY(42), 12), () => wall() && !(S.y === 2019 || S.y === 2021), 3);
const lbBar = label('Berlin', '', C.mag, () => V(WX2 - 8, -12, 14), wall, 1); label('Day of the reversal', '', '#ff2f86', () => V(dayX(20), WY(21.5), 0), () => inW() && S.src === 'mean', 1); label('Weak vortex', 'high pressure over the pole', '#e8590c', () => V(dayX(36), WY(16), 8), () => inW() && S.src === 'mean', 2);
const evL = [['1985-01-01', '1985', 1], ['2018-02-12', '2018', 1], ['2019-01-01', '2019', 1], ['2001-12-30', '2002', 2]]; for (const [d, n, p] of evL) { const o = label(n, '', C.mag, () => { const i = PV.R.ev.d.indexOf(d), e = PV.R.ev.e[i]; return V(EVX(i), 47 + (e > 0 ? e * EVS + 1 : e * EVS - 5.5), 1); }, () => inW() && S.src === 'events', p); o.ev = d; }

/* ---------- Werte, Karte in der Bildecke, Ansage ---------- */
let uiDirty = true, lastPanel = 0; const row = (n, a, c, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, kurz = (a, b) => phone() ? b : a;
const cAn = () => PV.city(S.pin, S.y, S.t) - PV.city(S.pin, S.y, S.t, 'n'), ftC = () => { const c = S.pin, e = { osl: 681, hel: 179, lhr: 83, ber: 157, zrh: 1416, mad: 1998, jfk: 13 }[c]; return Math.max(0, PV.coldErr(1000, PV.city(c, S.y, S.t), e)); };
function hudHtml() {
  const u = PV.u10(S.y, S.t), n = PV.norm(PV.R.kU.m, sD());
  if (S.mode === 'vortex' && S.card === 'city') return row(CITY[S.pin][0], deg(PV.city(S.pin, S.y, S.t))) + row(kurz('Compared with normal', 'vs normal'), sg(cAn()) + ' °C') + row(kurz('Wind at 60° N, 30 km', 'Wind 60° N'), windS(u), u < 0 ? 'bad' : '', 1);
  if (S.mode === 'vortex') { const T0 = PV.t10(S.y, S.t); return row(kurz('Wind at 60° N, 30 km', 'Wind 60° N'), windS(u), u < 0 ? 'bad' : '') + row('Normal', windS(n), '', 1) + row(kurz('Temperature at the pole', 'Pole'), deg(T0)) + row('Normal', deg(PV.norm(PV.R.kT, sD())), '', 1); }
  if (S.mode === 'winter') { if (S.src === 'events') { const e = PV.R.ev; return row(kurz('Colder than normal', 'Colder'), `${e.cold} of 40`) + row(kurz('Usually', 'Usual'), Math.round(e.base * 100) + ' %') + row('Average', sg(e.mean, f1) + ' °C'); } if (S.src === 'mean') return row('Day', sg(Math.round(wDay() - 20))) + row(kurz('Over the pole, 20 km', 'At 20 km'), stw(PV.at(PV.R.ev.M[0], wDay()))) + row(kurz('Near the ground', 'Ground'), stw(PV.at(PV.R.ev.M[12], wDay()))); return row(kurz('Wind at 60° N, 30 km', 'Wind 60° N'), windS(u), u < 0 ? 'bad' : '') + row(CITY[S.pin][0], deg(PV.city(S.pin, S.y, S.t))) + row(kurz('Compared with normal', 'vs normal'), sg(cAn()) + ' °C'); }
  const w = PV.at(PV.ser(S.y).west, sD()), e = PV.at(PV.ser(S.y).east, sD()); return row(kurz('London to New York', 'To New York'), PV.hm(w)) + row(kurz('New York to London', 'To London'), PV.hm(e)) + row(CITY[S.pin][0], deg(PV.city(S.pin, S.y, S.t))) + row(kurz('Compared with normal', 'vs normal'), sg(cAn()) + ' °C', '', 1);
}
const stw = v => v > 0.75 ? 'much weaker' : v > 0.25 ? 'weaker' : v < -0.25 ? 'stronger' : 'normal';
const CARDS = { u10: [drawU, 480, 340, 'Wind at 60° N, 30 km up, in m/s. Dashed: normal. Below zero: easterly.'], t10: [drawT, 480, 330, 'Temperature above the pole, 30 km up, in °C. Dashed: normal.'], prof: [drawProf, 480, 380, 'Temperature near the pole, 12 to 48 km. Dashed: first day.'], city: [drawCity, 480, 330, 'Temperature on the ground. Line: normal.'], fly: [drawFl, 480, 340, 'Red: to New York. Blue: to London.'], ev: [drawEv, 480, 320, 'The 40 cases sorted, °C from normal.'] };
const cardOf = () => S.mode === 'winter' && phone() ? null : S.mode === 'vortex' ? S.card : S.mode === 'flight' ? 'fly' : S.src === 'events' ? 'ev' : S.src === 'mean' ? null : 'city';
const callEl = $('#call');
function updCall() {
  let c; const d = PV.dateOf(S.y, S.t), r = PV.reversal(S.y), tr = r ? r.t : 999;
  if (S.mode === 'winter' && S.src !== 'wall') { const q = Math.round(wDay() - 20); c = S.src === 'events' ? ['blue', '1960 to 2021', '40 sudden warmings'] : [q < 0 ? 'blue' : 'red', 'Average of 40', q === 0 ? 'The wind reverses' : `${Math.abs(q)} days ${q < 0 ? 'before' : 'after'}`]; }
  else if (S.mode === 'flight') c = [cAn() < -5 ? 'blue' : 'green', d, cAn() < -5 ? 'Very cold in ' + CITY[S.pin][0] : S.dir === 'west' ? 'London to New York' : 'New York to London'];
  else c = PV.u10(S.y, S.t) < 0 ? ['red', d, 'East wind: major warming'] : S.t < tr && tr - S.t < 9 ? ['amber', d, 'The wind drops, the pole warms'] : S.t > tr ? ['blue', d, 'The vortex is weak'] : ['green', d, PV.u10(S.y, S.t) > 25 ? 'The vortex turns fast' : 'The vortex is slow'];
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`;
}
function drawCards() {
  const k = cardOf(), c = $('#hudCv'); c.hidden = !k; setOut('#hudCap', k ? CARDS[k][3] : S.mode === 'winter' && S.src === 'mean' ? 'Red: high pressure over the pole. Blue: low pressure.' : ''); if (k) { if (c.width !== CARDS[k][1] || c.height !== CARDS[k][2]) { c.width = CARDS[k][1]; c.height = CARDS[k][2]; } CARDS[k][0](c); }
  const vis = n => { const e = $(`[data-panel=${n}]`); return !e.hidden && e.offsetWidth; }; if (vis('vortex')) { drawU($('#uCv')); drawT($('#tCv')); } if (vis('winter')) { if (S.src === 'wall') drawCity($('#cCv')); drawEv($('#eCv')); } if (vis('flight')) drawFl($('#fCv'));
}

/* ---------- Menü ---------- */
function setOut(id, h) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
const pick = (id, L, k) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${k}:${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); };
for (const id of ['#yrSeg', '#ywSeg', '#yfSeg']) pick(id, [2018, 2020, 2019, 2021].map(y => [y, ...WI[y]]), 'y'); pick('#skSeg', [['skin', 'Closed'], ['cut', 'Cut open'], ['off', 'Hidden']], 'show'); pick('#wdSeg', [['hi', 'Vortex', '30 km up'], ['jet', 'Jet stream', '10 km up'], ['off', 'Off']], 'wind'); pick('#srSeg', [['wall', 'One winter'], ['mean', 'Average', 'of 40'], ['events', 'All 40', 'one by one']], 'src');
for (const id of ['#piSeg', '#pfSeg']) pick(id, Object.keys(CITY).map(k => [k, CITY[k][0]]), 'pin'); pick('#diSeg', [['west', 'To New York', 'against the jet'], ['east', 'To London', 'with the jet']], 'dir');
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && !b.closest('.rl')) act(b.dataset.p); });
const sw = (id, k) => $(id).addEventListener('change', e => act(k + ':' + (e.target.checked ? 1 : 0))); sw('#rgBtn', 'rings'); sw('#wvBtn', 'waves'); sw('#grBtn', 'ground'); sw('#maBtn', 'mast'); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl'), hasT = () => !(S.mode === 'winter' && S.src === 'events');
function togglePlay() { if (!hasT()) return; if (!S.play && S.t >= 63.9) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value * 0.64; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tOut = () => S.mode === 'winter' && S.src === 'mean' ? 'day ' + (Math.round(wDay() - 20) ? sg(Math.round(wDay() - 20)) : 0) : PV.dateOf(S.y, S.t, 1);
function syncUi() {
  loadF('w' + S.y); buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); for (const [i, k] of [['#rgBtn', 'rings'], ['#wvBtn', 'waves'], ['#grBtn', 'ground'], ['#maBtn', 'mast'], ['#lblBtn', 'labels']]) $(i).checked = S[k];
  $('#timebar').hidden = !hasT(); $('#wiBox').hidden = S.src !== 'wall'; const r = PV.reversal(S.y), v = $('#voV'), w = $('#wiV'), e = PV.R.ev; v.className = 'verdict ' + (r ? 'bad' : 'good');
  setOut(v, r ? `<b>Major warming on ${PV.dateOf(S.y, r.t)}.</b> The wind at 60° N and 30 km turned easterly and stayed so for ${r.n} days.` : '<b>No major warming.</b> The wind at 60° N and 30 km stayed westerly all winter.');
  w.className = 'verdict'; setOut(w, S.src === 'events' ? `<b>${e.cold} of 40.</b> So often northern Europe was colder than normal in the weeks after. Without a warming it is ${Math.round(e.base * 100)}\u00a0%.` : S.src === 'mean' ? '<b>From top to bottom.</b> The weak vortex shows first at 20 km. Near the ground the signal is smaller and comes in bursts.' : r ? `<b>${WI[S.y][0]}.</b> The easterly wind began high up on ${PV.dateOf(S.y, r.t)}.` : `<b>${WI[S.y][0]}.</b> Strong westerlies at all heights until March.`);
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); tSl.value = S.t / 0.64; setOut('#hudT', S.mode === 'winter' && S.src !== 'wall' ? 'After 40 warmings' : WI[S.y][0]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
$('#specs').innerHTML = [['60° N, 10 hPa', 'where the vortex is measured, about 30 km up'], ['below 0', 'easterly wind there means a major warming'], ['about 6 in 10 years', 'major warmings in the north'], ['1', 'major warming in the south so far, in 2002'], ['+25 °C or more', 'in a week or less at the top of the vortex'], ['1 to 3 weeks', 'until it can reach the ground'], ['26 of 40', 'followed by a colder northern Europe'], ['4 %', 'altimeter error for every 10 °C below ISA']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.04) { resize.a = camera.aspect; go(S.view, true); } }
// Bildmitte neben die Wertekarte rücken, damit sie nichts verdeckt
let shK = 0, shV = 0; function shiftView(st) { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), on = hudOn(), ph = phone(), to = !on || ph ? 0 : (hd.offsetWidth + 16) / 2, tv = ph && on ? -h * 0.06 : 0, k = st ? 1 : 0.12; if (go.h !== on) { go.h = on; if (!tw) go(S.view, true); } shK += (to - shK) * k; shV += (tv - shV) * k; if (Math.abs(to - shK) < 0.3) shK = to; if (Math.abs(tv - shV) < 0.3) shV = tv; if (shK > 0.3 || Math.abs(shV) > 0.3) camera.setViewOffset(w, h, shK, shV, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0, flT = -1;
function frame(now, dt) {
  const g = onGlobe(); if (S.play && hasT()) { S.t += dt / DUR * 64; if (S.t >= 64) { S.t = 64; S.play = false; syncUi(); } } if (have(S.y)) shown = S.y;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (g) { const l = lerp(tw.p0.length(), tw.p1.length(), e); if (camera.position.length() < Math.min(l, 128)) camera.position.setLength(Math.min(l, 128)); } camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.near = g ? clamp((camera.position.length() - RE) * 0.03, 0.4, 5) : 2; camera.far = 4000; shiftView(window.PVM_STOP); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; if (m.uniforms.uT) m.uniforms.uT.value = now / 1000; });
  if (g && have(Y())) {
    const v = S.mode === 'vortex', y = Y(), t = S.t, days = S.play ? dt / DUR * 64 : dt * 0.9; setVol(y, t); earthU.uG.value = S.ground || !v ? 1 : 0; earthU.uDim.value = S.ground || !v ? 0.45 : 0; VU.uSkin.value = S.skin ? 1 : 0; VU.uOp.value = S.ground ? 0.34 : S.rings ? 0.2 : 0.88;
    const c = _t.copy(camera.position).setY(0).normalize(); VU.uCut.value.set(c.x, c.y, c.z, S.cut ? 1 : 0);
    RINGS.visible = v && S.rings; if (RINGS.visible) drawRings(y, t); FHI.m.visible = v && S.wind === 'hi' && !S.cut; if (FHI.m.visible) FHI.step(y, t, days); FJET.m.visible = !v || S.wind === 'jet'; if (FJET.m.visible) FJET.step(y, t, days); WVP.m.visible = v && S.waves; if (S.waves) drawWaves(y, t, now); SINK.visible = v && S.sink; if (S.sink) drawSink(now); MAST.visible = BAL.visible = v && S.mast; ROUTE.visible = !v; PIN.visible = !v || S.ground; drawPin(); gPL.visible = !v || S.mast;
    if (!v) { drawRoute(); placePlane(uFl(), dt, now); if (S.view === 'plane' && !tw) { if (flT >= 0) { const d = _n1.copy(gPL.position).sub(controls.target); if (d.length() < 12) { camera.position.add(d); controls.target.add(d); } else go('plane', true); } flT = 1; } else flT = -1; } else if (S.mast) placePlane('mast', dt, now);
    gKey.position.copy(camera.position).normalize().add(V(-0.35, 0.75, 0.15)).normalize(); drawGlobe(v && (S.skin || S.cut));
  } else if (g) { for (const o of [RINGS, FHI.m, FJET.m, WVP.m, SINK, MAST, BAL, ROUTE, PIN, gPL]) o.visible = false; gKey.position.copy(camera.position).normalize(); drawGlobe(false); } else drawWinter();
  if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); setOut('#tOut', tOut()); if (document.activeElement !== tSl) tSl.value = S.t / 0.64; const cn = CITY[S.pin][0], cs = `${deg(PV.city(S.pin, S.y, S.t))}, ${sg(cAn())} from normal`; setLabel(lbPin, cn, cs); setLabel(lbBar, cn, 'blue: colder than normal'); setLabel(lbAc, 'A321neo', PV.hm(PV.at(PV.ser(S.y)[S.dir], sD())) + ' to ' + (S.dir === 'west' ? 'New York' : 'London')); if (inV()) { const m = PV.mx10(S.y, S.t); setLabel(lbWarm, 'Warm air', 'up to ' + deg(m)); } { const r = PV.reversal(S.y); if (r) setLabel(lbRev, 'Easterly wind', `${r.n} days at 30 km`); } evL.forEach(([d, n]) => { const o = LB.find(x => x.ev === d); setLabel(o, n, sg(PV.R.ev.e[PV.R.ev.d.indexOf(d)], f1) + ' °C'); });
    if (S.mode === 'flight') { const c = PV.ser(S.y).c[S.pin], d = sD(), u = PV.at(c.u, d), v = PV.at(c.v, d), dir = Math.round(((Math.atan2(-u, -v) / DEG + 360) % 360) / 10) * 10 || 360, er = ftC(); setOut('#flT', [['Date', PV.dateOf(S.y, S.t)], ['Temperature, daily mean', deg(PV.city(S.pin, S.y, S.t))], ['Normal', deg(PV.city(S.pin, S.y, S.t, 'n'))], ['Average wind', `${String(dir).padStart(3, '0')}° / ${Math.round(Math.hypot(u, v) * KTS)} kt`], ['QNH', Math.round(PV.at(c.p, d)) + ' hPa'], ['You are lower than shown by', Math.round(er / 5) * 5 + ' ft']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')); } }
  updCall(); updLabels(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); if (now - lastPanel > (S.play ? 250 : 900)) { lastPanel = now; drawCards(); }
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.PVM_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los: erst die Zeitreihen und der Winter 2017/18, die anderen Winter nach und nach ---------- */
let started = false; onYear = () => {
  if (started) { uiDirty = true; return; } if (LD.reihen !== 1 || !have(2018) || !PV.R.w) return; started = true;
  buildLessons(); Rahmen.init({ onTab: n => { if (n === 'quiz') { if (!S.quiz) newQuestion(); } else { S.quiz = null; if (VIEWS[n] && S.mode !== n) setMode(n); } document.body.classList.toggle('quiz-on', n === 'quiz' && !QZ.answered); syncUi(); }, onLayout: resize });
  window.addEventListener('resize', resize); new MutationObserver(() => { lastPanel = 0; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  resize(); go(S.view, true); syncUi(); $('#load').classList.add('done'); setTimeout(() => $('#hint').classList.add('gone'), 8000); window.PVM_READY = true; requestAnimationFrame(tick);
};
for (const k of ['reihen', 'w2018']) loadF(k);
