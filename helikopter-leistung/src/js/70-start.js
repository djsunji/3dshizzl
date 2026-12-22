// Start: Flug abspielen (Zeitreihe aus 05-rechnen.js), Ansagen, Kameras, Werte oben rechts, Menü «Fly», hell/dunkel, Grösse, Bildschleife.

/* ---------- Ablauf ---------- */
let EV = [], evI = 0, callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 3800); }
const RTN = { aeo: 'Take-off power', mcp: 'Max continuous', o30: '30-s OEI', o2: '2-min OEI', oc: 'Continuous OEI', '0': 'No engine' };
function verdict() {
  const R = FL, two = HELI[S.heli].two; if (R.vTD === undefined) return null; const v = R.vTD > 3.2 ? ['red', 'Hard landing', fmt(R.vTD / FTM * 60) + ' ft/min'] : null, off = S.site === 'field' ? !R.inFato : Math.abs(R.xEnd) > 13.5;
  if (R.mode === null || R.mode === undefined) return ['green', 'Landed', 'Both engines running']; if (R.mode === 'forced') return ['red', S.site === 'deck' ? 'Forced landing in the street' : 'Forced landing', 'Neither back nor away']; if (R.crash) return ['red', 'No height left', 'Collision'];
  if (off) return ['red', 'Outside the FATO', 'Not enough space']; if (v) return v; return R.mode === 'auto' ? ['green', 'Autorotation complete', 'Run-on landing'] : ['green', R.mode === 'rej' ? 'Stopped inside the FATO' : 'Landed on one engine', R.rtodr ? 'RTODR ' + mtr(R.rtodr) : 'Inside the FATO'];
}
flHooks.push(() => {
  const R = FL, L = [], ld = S.op === 'ldg', two = HELI[S.heli].two, a = (t, k, s, b) => { if (t !== null && t !== undefined) L.push({ t, k, s, b }); }, P = p => phaseT(R, p);
  if (S.cls === 1 && two) a(R.tDP, 'blue', ld ? 'LDP' : 'TDP', ld ? 'From here: land' : 'From here: continue');
  if (CP && R.tFail === null) a(CP.tD, 'green', 'DPATO', 'Safe flight on one engine from here');
  a(R.tFail, 'red', 'Engine failure', two ? 'Engine 1 · recognised after 1 s' : 'Recognised after 1 s');
  if (R.tRec !== null) { const m = { rej: ['red', 'Reject', 'Land back on the FATO'], go: ['amber', 'Continue', 'Accelerate to VTOSS'], oland: ['amber', 'Land', 'On one engine'], bal: ['amber', 'Balked landing', 'Accelerate to VTOSS'], forced: ['red', 'Exposure', 'No safe way out'], auto: ['red', 'Autorotation', 'Collective down'] }[R.mode]; a(R.tRec, ...m); }
  if (R.xV !== undefined) a(P('go2'), 'green', 'VTOSS reached', 'First segment'); if (R.mode === 'go' && P('go3') !== null) a(P('go3'), 'blue', '200 ft', 'Accelerate to VY'); if (P('go4') !== null) a(P('go4'), 'blue', 'VY reached', 'Second segment'); if (P('flare') !== null) a(P('flare'), 'amber', 'Flare', 'Rotor energy cushions the landing');
  if (P('end') !== null && R.mode) a(P('end'), 'green', '1,000 ft', 'Take-off flight path complete'); const v = verdict(); if (v) a(R.tEnd, ...v);
  EV = L.sort((x, y) => x.t - y.t); evI = EV.findIndex(e => e.t >= S.t); if (evI < 0) evI = EV.length;
});
const GEHT = () => FL.mode === 'go' || FL.mode === 'bal';
function endT() {
  const e = flEnd(); if (S.to) { const p = S.to[0] === 'fail' ? FL.tFail : S.to[0] === 'dp' ? FL.tDP : phaseT(FL, S.to[0]); if (p !== null && p !== undefined) return Math.min(e, p + S.to[1]); }
  if (GEHT()) return S.segs ? e : Math.min(e, (phaseT(FL, 'go3') || e) + 5); if (S.op === 'to' && phaseT(FL, 'climb') !== null && !FL.mode) return Math.min(e, phaseT(FL, 'climb') + 12); return e;
}
const effRate = () => S.rate * (S.h.h > H200 && ['go3', 'go4', 'climb', 'end'].includes(S.h.ph) ? 5 : 1);
function heliUpdate() { curFlight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.h, stateAt(FL, S.t)); }
function startAt(t) { curFlight(); S.t = clamp(t, 0, flEnd()); S.hold = 0; callT = 0; evI = EV.findIndex(e => e.t >= S.t); if (evI < 0) evI = EV.length; heliUpdate(); }
const t0Of = () => { curFlight(); const f = S.from; if (typeof f === 'number') return f; const p = f[0] === 'dp' ? (FN.tDP || 0) : f[0] === 'fail' ? (FL.tFail === null ? FN.tDP || 0 : FL.tFail) : (phaseT(FL, f[0]) || 0); return Math.max(0, p + f[1]); };
function advance(dt) {
  if (S.t >= endT() - 0.01) { S.hold = (S.hold || 0) + dt; if (S.hold > 3.5 && !S.ask) startAt(t0Of()); else placeRot = 1; return; }
  S.hold = 0; S.t = Math.min(endT(), S.t + dt * effRate()); heliUpdate(); while (evI < EV.length && EV[evI].t <= S.t) { const e = EV[evI++]; say(e.k, e.s, e.b); }
  if (S.ask && S.t >= S.ask.t) askNow();
}
let placeRot = 0;
function failNow() { if (FL.tFail !== null && S.t >= FL.tFail || S.h.ph === 'stop') return; S.failT = Math.max(0.6, S.t); S.act = 'auto'; S.play = true; const t = S.t; S.to = null; curFlight(); S.t = t; evI = EV.findIndex(e => e.t >= t - 0.05); if (evI < 0) evI = EV.length; heliUpdate(); syncUi(); }

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['top', 'Top', 'Top']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot';
const BOX = { field: { to: [98, 9, 118], ldg: [-90, 22, 160] }, pad: { to: [24, 23, 58], ldg: [-52, 24, 92] }, deck: { to: [30, 4, 70], ldg: [-45, 17, 100] } };
function box() {
  const b = BOX[S.site][S.op]; let [x, y, r] = b; if (S.zoom) { const k = S.zoom / r; x = S.op === 'ldg' ? x * k * 0.8 : S.zoom * 0.72; y = Math.max(y, S.zoom * 0.13); r = S.zoom; }
  // Der Ausschnitt geht mit, sobald der Hubschrauber ihn verlässt
  const h = S.h; return { x: h.x > x + r * 0.25 ? h.x - r * 0.25 : h.x < x - r * 0.72 ? h.x + r * 0.72 : x, y: Math.max(y, h.h - r * 0.28), r };
}
const heliP = () => V(S.h.x, S.h.h + 1.8, 0);
function anchor(v) { if (v === 'chase' || inCab(v)) return heliP(); const b = box(); return V(b.x, v === 'top' ? 0 : b.y, 0); }
function frame(c) {
  const hud = $('#hud'), hw = !phone() && hud && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 10 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k * 0.38, fw = c.t.clone().sub(c.p).normalize(), rt = fw.cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize().multiplyScalar(hw / 2 * k); return { t: c.t.clone().add(rt), p: c.p.clone().add(rt) };
}
const FOV = 38, tanF = Math.tan(FOV * DEG / 2);
function camPose(id) {
  const t = anchor(id), b = box(), as = Math.max(0.5, camera.aspect), D = b.r * 1.04 / (tanF * Math.min(as, 1.75));
  if (id === 'chase') return { t: t.clone().add(V(14, 0.5, 0)), p: t.clone().add(V(-27, 7.5, 9).multiplyScalar(as < 1 ? 1.25 : 1)) };
  if (id === 'pilot') { const H = makeHeli(S.heli); H.g.updateWorldMatrix(true, true); const e = S.heli === 'h145' ? [1.62, 1.84, 0.42] : [1.5, 1.95, 0.36], dn = S.site === 'field' ? 7 : ['back', 'vert', 'rej', 'oland', 'dec', 'land', 'app'].includes(S.h.ph) || S.h.ph === 'fail' ? 17 : 9; return { p: H.M.ROOT.localToWorld(V(...e)), t: H.M.ROOT.localToWorld(V(e[0] + 20, e[1] - 20 * Math.tan(dn * DEG), e[2] - 1.2)), q: H.kipp.quaternion }; }
  if (id === 'top') return { t, p: t.clone().add(V(0, D * 0.98, 0.01)) };
  if (id === 'side') return frame({ t: t.clone().add(V(0, S.zoom ? 0 : D * (S.site === 'field' ? 0.055 : 0), 0)), p: t.clone().add(V(0, D * (S.site === 'pad' ? 0.13 : S.site === 'deck' ? 0.14 : S.zoom ? 0.1 : 0.045), D)) });
  return frame({ t, p: t.clone().add(V(-0.52, S.site === 'pad' ? 0.62 : S.site === 'deck' ? 0.33 : 0.25, 0.76).normalize().multiplyScalar(D * 0.94)) });
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  S.view = id; controls.enabled = !inCab(id); heliUpdate(); const c = camPose(id); CUT.value = BODU.uSchnitt.value = id === 'side' ? 17 : 1e9; TOR.children[1].visible = id !== 'chase' && id !== 'pilot'; const f = inCab(id) ? 66 : FOV; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); resizePx(); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id);
  if (instant || inCab(id) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1000 }; dirty = true;
}
function followCam() {
  const an = anchor(S.view); if (tw) { lastAnchor = an; return; }
  if (inCab(S.view)) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 60) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
const tqBar = (n, q, fail, oei) => { const m = 170, L = oei ? [[PCT.oc, 'a'], [PCT.o2, 'b'], [PCT.o30, 'c']] : [[PCT.mcp, 'a'], [100, 'c']], c = fail ? 'off' : q > L[0][0] + 1 ? 'hi' : ''; return `<div class="tq ${c}"><span>${n}</span><i><u style="width:${clamp(q / m * 100, 0, 100).toFixed(1)}%"></u>${L.map(([v, k]) => `<s class="${k}" style="left:${(v / m * 100).toFixed(1)}%"></s>`).join('')}</i><b>${fail ? 'FAIL' : Math.round(q) + '%'}</b></div>`; };
function hudHtml() {
  const h = S.h, two = HELI[S.heli].two, f = FL.tFail !== null && S.t >= FL.tFail, since = f ? S.t - FL.tFail : 0, r = !f ? RTN[h.ph === 'stop' ? 'mcp' : h.rt] : two ? RTN[h.rt] + (h.rt === 'o30' ? ' · ' + Math.max(0, Math.ceil(30 - since)) + ' s left' : '') : 'Engine out';
  return '<table>' + row('Phase', PHN[h.ph]) + row('Height', ftm(S.site === 'deck' && Math.abs(h.x) > 14 && h.h < -1 ? h.h : Math.max(0, h.h))) + row('Airspeed', Math.max(0, Math.round(iasKt(h))) + ' kt') + row('Climb', (h.w > 0.05 ? '+' : '') + fmt(Math.round(h.w / FTM * 6) * 10) + ' ft/min', h.w < -4 ? 'bad' : 'ok', 1) + row('Distance', mtr(h.x), 0, 1) + row('Rotor speed', Math.round(h.nr) + '%', h.nr < 95 ? 'bad' : 'ok') + '</table>' +
    `<div class="tqs">${two ? tqBar('Eng 1', h.q1, f && since > 0.4, f) + tqBar('Eng 2', h.q2, false, f) : tqBar('Engine', h.q1, f && since > 0.4, false)}</div><p class="cap">${r}</p>`;
}
const hudB = $('#hudB'), callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<b>${k.s}</b><small>${k.b}</small>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const SN = { field: ['Aerodrome', 'Long FATO'], pad: ['Forest helipad', '26 m, trees around'], deck: ['Hospital roof', '32 m above the street'] };
$('#sitePick').innerHTML = Object.entries(SN).map(([k, [a, b]]) => `<button type="button" data-s="${k}">${a}<small>${b}</small></button>`).join('');
const re = () => { curFlight(); startAt(t0Of()); S.play = true; go(S.view); syncUi(); };
const frei = () => { S.failT = null; S.act = S.act || 'auto'; S.from = 0; S.to = null; S.zoom = 0; };
$$('#sitePick [data-s]').forEach(b => b.addEventListener('click', () => { S.site = b.dataset.s; if (S.cls === 3 && S.site !== 'field' || S.cls === 2 && S.site === 'pad') { S.cls = 1; S.heli = 'h145'; } frei(); re(); }));
const segB = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { f(b.dataset.x); re(); } });
segB('#opSeg', x => { S.op = x; if (x === 'ldg' && S.cls !== 1) { S.cls = 1; S.heli = 'h145'; } if (S.fail === null) S.fail = null; frei(); });
segB('#clsSeg', x => { S.cls = +x; S.op = S.cls > 1 ? 'to' : S.op; S.heli = S.cls === 3 ? 'h125' : 'h145'; S.risk = S.cls === 2; if (S.cls === 3) { S.site = 'field'; S.mass = Math.min(S.mass, 2200); } else if (S.mass < 2900) S.mass = 3500; if (S.cls === 2 && S.site === 'pad') S.site = 'deck'; frei(); });
segB('#failSeg', x => { S.fail = x === 'none' ? null : +x; S.act = 'auto'; frei(); });
segB('#actSeg', x => { S.act = x; S.failT = null; });
const sl = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); S.failT = null; const t = S.t; curFlight(); S.t = Math.min(t, flEnd()); heliUpdate(); evI = EV.findIndex(e => e.t >= S.t); if (evI < 0) evI = EV.length; syncUi(); });
sl('#mSl', v => { S.mass = v; }); sl('#paSl', v => { S.pa = v; }); sl('#oatSl', v => { S.oat = v; }); sl('#hwSl', v => { S.hw = v; });
const SW = [['#pRBtn', 'pR'], ['#pGBtn', 'pG'], ['#clrBtn', 'clr'], ['#segBtn', 'segs']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; wegeSync(); syncUi(); });
$('#failBtn').addEventListener('click', failNow);
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const RATES = [0.25, 0.5, 1, 2]; $('#rateBtn').addEventListener('click', () => { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.play = false; S.t = +e.target.value; S.hold = 0; callT = 0; heliUpdate(); evI = EV.findIndex(e => e.t >= S.t); if (evI < 0) evI = EV.length; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } else if ((e.key === 'e' || e.key === 'E') && !S.quiz) failNow(); });
const tr = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
function flyTable() {
  const w = watM(S.pa, S.oat), at = siteAt(), F = SITES[S.site].fato, two = HELI[S.heli].two; let h = tr('Density altitude', fmt(at.da) + ' ft');
  if (!two) return h + tr('Hover ceiling margin', '—').replace(/<tr>.*Hover.*<\/tr>/, '') + (FL.vTD !== undefined ? tr('Touchdown', fmt(FL.vTD / FTM * 60) + ' ft/min, ' + Math.round(FL.uTD / KTM) + ' kt', FL.vTD > 3.2 ? 'bad' : 'good') : '');
  h += tr('Category A mass limit', fmt(w.m) + ' kg', S.mass > w.m ? 'bad' : 'good') + tr('1st segment at VTOSS', fmt(FN.vy1) + ' ft/min', FN.vy1 < 100 ? 'bad' : 'good') + tr('2nd segment at VY', fmt(FN.vy2) + ' ft/min', FN.vy2 < 150 ? 'bad' : 'good');
  if (S.cls === 1 && S.op === 'to') { if (FR && FR.rtodr) h += tr('RTODR / available', S.site === 'field' ? mtr(FR.rtodr) + ' / ' + F[1] + ' m' : FR.inFato ? 'inside the pad' : 'outside', FR.inFato && FR.rtodr < F[1] + 8 ? 'good' : 'bad'); if (FG && FG.todr) h += tr(S.site === 'deck' ? 'VTOSS reached at' : 'TODR', mtr(FG.todr)); if (FG && FG.clear) { const c = Math.min(...FG.clear.filter(x => x !== null)); h += tr('Smallest obstacle clearance', ftm(c), c < H35 ? 'bad' : 'good'); } }
  if (S.cls === 2 && CP) h += tr('DPATO', ftm(CP.D[1]) + ', ' + Math.round(CP.D[2]) + ' kt') + tr('Exposure time', CP.exp < 0.25 ? 'none' : CP.exp.toFixed(1) + ' s', CP.exp < 0.25 ? 'good' : 'bad');
  return h;
}
function syncUi() {
  curFlight(); wegeText(); const two = HELI[S.heli].two, press = (sel, at, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[at] === String(v)));
  press('#sitePick [data-s]', 's', S.site); press('#opSeg button', 'x', S.op); press('#clsSeg button', 'x', S.cls); press('#failSeg button', 'x', S.failT !== null ? 'now' : S.fail === null ? 'none' : S.fail); press('#actSeg button', 'x', S.act); press('#camSeg [data-v]', 'v', S.view);
  $('#actBox').hidden = S.cls !== 1 || (S.fail === null && S.failT === null); $('#opSeg').querySelector('[data-x=ldg]').disabled = S.cls !== 1; const m = $('#mSl'); m.min = two ? 2900 : 1600; m.max = two ? 3800 : 2370; m.value = S.mass; setOut('#mOut', fmt(S.mass) + ' kg');
  $('#dpT').textContent = S.cls === 1 ? (S.op === 'ldg' ? 'LDP' : 'TDP') : 'the end of the hover'; $('#paSl').value = S.pa; setOut('#paOut', fmt(S.pa) + ' ft'); $('#oatSl').value = S.oat; setOut('#oatOut', S.oat + ' °C'); $('#hwSl').value = S.hw; setOut('#hwOut', S.hw === 0 ? 'calm' : S.hw + ' kt headwind');
  for (const [id, k] of SW) $(id).checked = !!S[k]; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#tSl').max = endT().toFixed(1);
  setOut('#hudT', HELI[S.heli].n + ' · ' + SN[S.site][0]); setOut('#flyTbl', flyTable());
  const it = []; if (S.pN) it.push([S.risk && CP ? K.ok : K.n, S.risk && CP ? 'Failure covered' : 'Both engines']); if (S.risk && CP && CP.exp > 0.25) it.push([K.r, 'Exposure']); if (S.pR && FR || ['rej', 'oland', 'auto', 'forced'].includes(FL.mode)) it.push([K.r, FL.mode === 'auto' ? 'Autorotation' : FL.mode === 'forced' ? 'Forced landing' : S.op === 'ldg' ? 'Landing, one engine' : 'Rejected']); if (S.pG && FG || GEHT()) it.push([K.g, S.op === 'ldg' ? 'Balked landing' : 'Continued']);
  $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join(''); if (LES) LES.refresh(); drawCharts(true); dirty = true; lastUi = 0;
}
function buildInfo() { $('#specs').innerHTML = [['PC1: failure at any point', 'land safely or fly on'], ['Obstacle clearance, VFR · IFR', '35 ft · 35 ft + 0.01 DR'], ['First segment at VTOSS', '≥ 100 ft/min at 200 ft'], ['Second segment at VY', '≥ 150 ft/min at 1,000 ft'], ['En route, one engine out', '≥ 50 ft/min at 1,000 ft'], ['Wind credit', '≤ 50% head · ≥ 150% tail'], ['OEI ratings', '30 s · 2 min · continuous']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Schleife ---------- */
function resizePx() { PX.k = 2 * Math.tan(camera.fov * DEG / 2) / Math.max(1, stage.clientHeight); BODU.uPx.value = PX.k / Math.min(2, renderer.getPixelRatio()) * 1.0; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); resizePx(); dirty = true; drawCharts(true); }
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  if (ORT[S.site].visible !== true || BODU.uSite.value !== siteIx()) ortSync();
  if (tw) { const c = camPose(S.view), u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, c.p, e); controls.target.lerpVectors(tw.t0, c.t, e); camera.lookAt(controls.target); lastAnchor = anchor(S.view); if (u >= 1) tw = null; }
  placeHeli(dt || 0); if (!tw) { followCam(); if (!inCab(S.view)) controls.update(); }
  const cp = camera.position, gy = groundY() + 1.5 + Math.max(0, hAt(cp.x, cp.z)); if (!inCab(S.view) && cp.y < gy) { cp.y = gy; camera.lookAt(controls.target); }
  // Aus der Ferne wird der Hubschrauber grösser gezeichnet
  const H = HELIS[S.heli], d = cp.distanceTo(H.g.position); H.g.scale.setScalar(inCab(S.view) ? 1 : clamp(d * PX.k * (phone() ? 40 : 54) / 13.6, 1, 14));
  const nr = inCab(S.view) ? 0.12 : clamp(d * 0.05, 0.3, 40); if (Math.abs(nr - camera.near) > camera.near * 0.15) { camera.near = nr; camera.updateProjectionMatrix(); }
  sunAt(inCab(S.view) || S.view === 'chase' ? heliP() : V(controls.target.x, 0, 0), S.view === 'chase' || inCab(S.view) ? 130 : clamp(box().r * 1.5, 90, 900));
  TOR.children[0].visible = S.view !== 'pilot'; WEG.visible = HILF.visible = !inCab(S.view); sky.position.copy(cp); windStep(now / 1000); RAUCH(S.t); CU.step(); if (S.play && dt) VERKEHR.forEach(f => f(dt));
  renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) {
  if (!window.HPERF_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else heliUpdate(); render(now, S.play ? dt : 0); ui(now);
}
function ui(now) { if (now - lastUi < 110) return; lastUi = now; const hh = hudHtml(); if (hudB._h !== hh) { hudB._h = hh; hudB.innerHTML = hh; } const ts = $('#tSl'); if (document.activeElement !== ts || S.play) ts.value = S.t; $('#failBtn').disabled = FL.tFail !== null && S.t >= FL.tFail || S.h.ph === 'stop'; if (LES && LES.current >= 0) lesAfter(); drawCharts(); }

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
curFlight(); ortSync(); buildLessons(); buildInfo(); buildPractice(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); re(); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { startAt(0); go('over', true); }
syncUi(); resize(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
