// Start: Zeit, Ansagen, Beschriftungen, Kameras, Werte oben rechts, Menüs, Grösse, Bildschleife.

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0, oSaid = '', warnK = '';
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function advance(dt) {
  if (ocean()) { S.ot += dt * S.orate / 60; const e = S.dev ? O.D + 0.9 : S.dem.length || S.emg ? O.t1 : Math.min(O.t1, S.ofrom + 1.5); if (S.ot > e) { S.ot = S.ofrom; S.dem = []; if (S.emg) S.emg = 0; oSaid = ''; syncUi(); } events(); return; }
  S.t += dt * S.rate; if (S.t >= TEND - 1) { S.t = S.from > TEND - 150 ? 0 : S.from; }
}
function events() {
  const L = oReports(S.ot, oOpt()), r = L[L.length - 1]; if (!r) return; const k = r.k + r.t.toFixed(3); if (k === oSaid) return; const first = !oSaid; oSaid = k; if (first || S.quiz) return;
  if (r.k === 'level') say('amber', 'Event report: level range', 'FL' + Math.round(r.p.ft / 100), 6000); else if (r.k === 'lateral') say('amber', 'Event report: lateral deviation', '5 NM right of route', 6000); else if (r.k === 'waypoint') say('blue', 'Event report', 'Waypoint change'); else if (r.k === 'periodic') say('blue', 'ADS-C', 'Periodic report', 2400);
}

/* ---------- Beschriftungen im Bild ---------- */
const alpsOn = () => !ocean(), up = (p, d) => V(p.x, p.y + d, p.z);
for (const k of KN) { const o = label(AC[k].n, '', k === 'a321' ? '#ffffff' : '#c6d6e8', () => up(FLT[k].g.position, 0.007 * FLT[k].g.scale.x * (LEN[k] / 44)), () => alpsOn() && FLT[k].g.visible && !(S.view === 'chase' && k === S.foc), k === 'a321' ? 1 : 3); o.ac = k; o.d.style.pointerEvents = 'auto'; o.d.style.cursor = 'pointer'; o.d.addEventListener('click', () => { if (!ocean()) setFoc(k); }); }
for (const k in RAD) { const r = RAD[k], q = RADG[k]; label(r.n, '', COL.psr, () => up(q.g.position, q.h * q.g.scale.y * 1.05), () => alpsOn() && q.g.visible, 2); }
for (const r of RX) { const q = RXG[r.id]; label(r.n, '', COL.ads, () => up(q.g.position, q.h * q.g.scale.y * 1.05), () => alpsOn() && q.g.visible && !r.val, 4); }
label('GNSS jammed', '', COL.bad, () => V(JAM.x + 38, hY(JAM.x + 38, JAM.z + 8) + 3, JAM.z + 8), () => alpsOn() && S.gnss === 'jam', 1); label('Spoofed area', '', COL.bad, () => V(JAM.x + 38, hY(JAM.x + 38, JAM.z + 8) + 3, JAM.z + 8), () => alpsOn() && S.gnss === 'spoof', 4);
label('Reported position', '', COL.bad, () => up(GHOST.position, 0.007 * GHOST.scale.x), () => alpsOn() && GHOST.visible, 1);
const oUp = (u, h) => () => gv(u(), h), front = p => { const n = p.clone().normalize(), d = camera.position.clone().sub(p).normalize(); return n.dot(d) > 0.05; };
const oLab = (t, c, get, show, pr) => label(t, '', c, get, () => ocean() && show() && front(get()), pr);
oLab('777-9', '#ffffff', () => gv(OI.now ? OI.now.u : O.u, ALTH + 1.4 * camera.position.distanceTo(gv(OI.now ? OI.now.u : O.u)) * PX.k * 20), () => !!OI.now, 1); oLab('Controller’s estimate', '#ffd23f', () => gv(OI.seen ? OI.seen.u : O.u, ALTH - 0.3), () => OGH.visible && OI.err > 6, 1);
for (const g of OGS) oLab(g.n, COL.ads, () => gv(g.u, 0.6), () => S.grd, 4); O.wp.forEach((w, i) => oLab(Math.round(-w.lon) + '° West', '#dfe8f3', () => gv(oDir(w.nm), ALTH), () => S.view === 'close', 6));

/* ---------- Kameras ---------- */
const VA = [['over', 'Overview', 'All'], ['side', 'Close-up', 'Close'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top'], ['scope', 'Controller', 'ATC'], ['cdti', 'Cockpit', 'Cockpit']], VO = [['globe', 'Globe', 'Globe'], ['close', 'Close-up', 'Close'], ['sats', 'Satellites', 'Sats'], ['scope', 'Controller', 'ATC']]; let segK = '';
function viewBtns() { if (segK === S.sc) return; segK = S.sc; $('#camSeg').innerHTML = (ocean() ? VO : VA).map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); }
$('#camSeg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; go(b.dataset.v); syncUi(); });
const LOW = k => k === 'h145' || k === 'c172' || k === 'ask21', dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG)), CAM_FOL = ['chase', 'side', 'close'];
// verschiebt Kamera und Ziel um k Pixel nach rechts und m Pixel nach oben: das Motiv rückt nach links unten, frei von den Werten
function shift(c, k, m) { const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(camera.up).normalize(), s = rt.clone().multiplyScalar((phone() ? 0 : k) * D * PX.k).addScaledVector(rt.clone().cross(fw), (m || 0) * (phone() ? 0.5 : 1) * D * PX.k); return { t: c.t.clone().add(s), p: c.p.clone().add(s) }; }
const clear = (a, b) => { for (let i = 1; i <= 26; i++) { const q = i / 26, x = lerp(a.x, b.x, q), z = lerp(a.z, b.z, q); if (hY(clamp(x, EXT.x0, EXT.x1), clamp(z, EXT.z0, EXT.z1)) + 0.12 > lerp(a.y, b.y, q)) return false; } return true; };
function camPose(id) {
  const f = Math.max(phone() ? 1.15 : 1, 1.35 / Math.max(0.55, camera.aspect)), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r)) });
  if (ocean()) {
    const w = OI.now || oPos(S.ot, S.dev), up = V(...w.u), fw = fwdO(S.ot, ''), rt = fw.clone().cross(up), c = gv(w.u, 0);
    if (id === 'close') { const D = 15 * f; return shift({ t: c.clone().addScaledVector(fw, -0.5), p: c.clone().addScaledVector(up, D * 0.72).addScaledVector(rt, D * -0.62).addScaledVector(fw, -D * 0.35) }, 30); }
    const m = V(...oDir(O.nm * 0.45)), D = id === 'sats' ? 235 : 112; return { t: id === 'sats' ? V(0, 0, 0) : m.clone().multiplyScalar(RG * 0.78), p: m.clone().multiplyScalar(RG * (id === 'sats' ? 1 : 0.9)).add(m.clone().addScaledVector(V(0, -1, 0), id === 'sats' ? 0.1 : 0.62).normalize().multiplyScalar(D * f)) };
  }
  const a = acAt(S.foc, S.t), p = V(a.x, Y(a.ft), a.z), low = LOW(S.foc);
  if (id === 'chase' && low) { const d = dirT(a.hdg), r = dirT(a.hdg + 90); for (const el of [18, 28, 40, 52, 66, 80]) for (const s of [-0.35, 0.35]) { const u = d.clone().multiplyScalar(-1).addScaledVector(r, s).normalize().multiplyScalar(Math.cos(el * DEG)).setY(Math.sin(el * DEG)), q = p.clone().addScaledVector(u, 7); if (el === 80 || clear(p, q)) return { t: p.clone().addScaledVector(d, 1), p: q }; } }
  if (id === 'chase') { const d = dirT(a.hdg), r = dirT(a.hdg + 90), b = low ? 4.6 : 8.5; return { t: p.clone().addScaledVector(d, b * 0.8).add(V(0, -b * 0.22, 0)), p: p.clone().addScaledVector(d, -b).addScaledVector(r, -b * 0.42).add(V(0, b * 0.42, 0)) }; }
  if (id === 'top') return at(S.hyp || S.wave ? V(phone() ? 0 : 20, 0, -24) : V(phone() ? 4 : 26, 0, -34), [0, 1, 0.001], (S.hyp || S.wave ? 225 : 265) * f);
  if (id === 'side' && low) { const r = 24 * f, h0 = a.hdg; let best = null; for (const el of [34, 46, 58, 70]) { for (const d of [55, -55, 90, -90, 130, -130, 20, -20, 180]) { const d2 = dirT(h0 + d).multiplyScalar(Math.cos(el * DEG)).setY(Math.sin(el * DEG)); if (clear(p, p.clone().addScaledVector(d2, r))) { best = d2; break; } } if (best) break; } return shift({ t: p.clone(), p: p.clone().addScaledVector(best || V(0, 1, 0.05), r) }, 30, 20); }
  if (id === 'side') { if (S.wave) return shift(at(V(8, 8, -34), [0.75, 0.5, 0.62], 128 * f), 20, 40); return shift(at(p.clone().setY(p.y * 0.72), [0.86, 0.42, 0.45], 62 * f), 40, 35); }
  if (S.gnss === 'spoof') return shift(at(p.clone().addScaledVector(dirT(a.hdg), 14), [-0.42, 0.62, 0.66], 105 * f), 10, 45);
  if (S.gnss !== 'ok') return shift(at(V(10, 6, 34), [0.72, 0.5, 0.66], 178 * f), 40, 105); if (S.hyp || S.wave) return shift(at(V(8, 8, -24), [0.6, 0.62, 0.72], 185 * f), 30, 70); if (S.cov) return shift(at(V(2, 4, 0), [0.62, 0.66, 0.74], 300 * f), 40, 60);
  return shift(at(V(4, 6, -16), [0.7, 0.55, 0.62], 195 * f), 45, 95);
}
let tw = null, lastA = null;
const anchor = () => ocean() ? gv((OI.now || oPos(S.ot, S.dev)).u) : acP(S.foc);
function setScene() { const o = ocean(); ALP.visible = !o; setOut('.src', o ? 'Earth: NASA Blue Marble' : 'Contains modified Copernicus Sentinel data 2025/2026'); sky.visible = !o; OCE.visible = o; viewBtns(); if (o) { loadOcean(); stepOcean(); } camera.near = o ? 0.5 : 0.5; controls.minDistance = o ? 6 : 2.5; controls.maxDistance = o ? 420 : 640; controls.maxPolarAngle = o ? Math.PI : Math.PI * 0.495; camera.updateProjectionMatrix(); }
let wasSc = '';
function go(id, instant) {
  const ids = (ocean() ? VO : VA).map(v => v[0]); if (!ids.includes(id)) id = ids[0]; const was = S.view, sw = wasSc !== S.sc; S.view = id; if (sw) callT = 0; setScene(); wasSc = S.sc; const scr = id === 'scope' || id === 'cdti'; stage.classList.toggle('on-scope', scr); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  if (scr) { SCH.open(id); if (LES) LES.refresh(); return; } if (SCH.on) SCH.close(); const c = camPose(id); lastA = anchor(); camera.up.set(0, 1, 0);
  if (instant || sw || was === 'scope' || was === 'cdti' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), p1: c.p, t1: c.t };
  dirty = true; if (LES) LES.refresh();
}
function followCam() {
  if (!CAM_FOL.includes(S.view) || S.wave && S.view === 'side') return; const an = anchor(); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastA = an; return; }
  const d = an.clone().sub(lastA || an); lastA = an; if (d.length() > 14 || ((S.view === 'side' || S.view === 'chase') && LOW(S.foc) && !clear(an, camera.position))) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts: wer sieht das gewählte Luftfahrzeug? ---------- */
const row = (n, a, cls, c) => `<tr><td>${c ? `<i class="dot" style="background:${c}"></i>` : ''}${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
function hudHtml() {
  if (ocean()) { const i = OI, s = i.seen; if (!i.now) return ''; const h = Math.floor(S.ot), m = Math.floor(S.ot * 60 % 60), p = geo(i.now.u), L = [row('Flight time', `${h}:${String(m).padStart(2, '0')} h`), row('Longitude', `${Math.abs(p.lon).toFixed(1)}° ${p.lon < 0 ? 'W' : 'E'}`), row('Level', flT(i.now.ft), Math.abs(i.now.ft - 35000) > 300 ? 'bad' : 'ok')]; if (S.grd) L.push(row('ADS-B, ground', i.grd.length ? i.grd[0].n : 'nobody', i.grd.length ? 'ok' : 'bad')); if (S.sb) L.push(row('ADS-B, space', i.sats.length + ' satellites')); if (S.per || S.ev || S.dem.length) { L.push(row('Last ADS-C report', s ? (s.age < 60 ? 'now' : Math.floor(s.age / 60) + ' min ago') : 'none')); if (!S.sb && s) L.push(row('Estimate wrong by', f1(i.err) + ' NM', i.err > 5 ? 'bad' : 'ok')); } return L.join(''); }
  const a = acAt(S.foc, S.t), L = [row('Level', flT(a.ft))]; if (S.cov) { L.push(row('Sheet at', fmt(S.covFt) + ' ft'), row('Covered', Math.round(covPct) + ' %')); } if (S.hyp) { L.push(row('Stations', String(Math.min(HY.h.length, S.hyp + 1)))); if (HY.D) L.push(row('DOP', HY.D.h.toFixed(1), HY.D.h > 8 ? 'bad' : 'ok'), row('Error at 10 ns', fmt(HY.e.a * 1000) + ' m', HY.e.a > 0.05 ? 'bad' : 'ok')); return L.join(''); }
  for (const s of SRC) if (hasS(s)) { const w = WAY[s]; if (w) L.push(row({ psr: 'Primary', ssr: 'SSR', mlat: 'Multilat.', ads: 'ADS-B' }[s], w.ok ? (s === 'mlat' ? w.h.length + ' stations' : s === 'ads' ? (w.off > 1 ? 'wrong place' : w.h.length + (w.h.length === 1 ? ' station' : ' stations')) : 'seen') : w.why, w.ok && !(w.off > 1) ? 'ok' : 'bad', COL[s])); } return L.join('');
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Sensors», «Ocean», «Message» ---------- */
$('#acPick').innerHTML = KN.map(k => `<button type="button" data-k="${k}">${AC[k].n}<small>${AC[k].cs || 'no transponder'}</small></button>`).join('');
const LAY = [['psr', 'Primary radar', 'Echo, 60 NM, no identity'], ['ssr', 'SSR Mode S', 'Question and answer, 200 NM'], ['mlat', 'Multilateration', 'Arrival times at 3 or more stations'], ['ads', 'ADS-B', 'The aircraft reports its position']];
$('#srcPick').innerHTML = LAY.map(([k, n, s]) => `<button type="button" data-k="${k}" style="--c:${COL[k]}"><i></i><b>${n}</b><small>${s}</small></button>`).join('');
$('#rxPick').innerHTML = [['none', 'None', ''], ['one', '1 station', 'Zurich'], ['peaks', '4 stations', 'on summits'], ['wam', '4 stations', 'Central Alps'], ['val', '7 stations', 'in the valley'], ['all', '8 stations', 'everywhere']].map(([k, n, s]) => `<button type="button" data-k="${k}">${n}<small>${s || 'switched off'}</small></button>`).join('');
const pick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f(b.dataset.k); syncUi(); });
const toAlps = () => { if (ocean()) { S.sc = 'alps'; go('over'); } }, toOcean = () => { if (!ocean()) { S.sc = 'ocean'; S.ofrom = S.ot; go('globe'); } };
pick('#acPick', k => { toAlps(); setFoc(k); }); pick('#srcPick', k => { toAlps(); const s = new Set(S.src.split(' ').filter(Boolean)); s.has(k) ? s.delete(k) : s.add(k); S.src = SRC.filter(q => s.has(q)).join(' '); }); pick('#rxPick', k => { toAlps(); S.rx = k; });
pick('#covSeg', k => { toAlps(); S.cov = k; S.hyp = 0; S.wave = false; if (k && ['scope', 'cdti', 'chase', 'side'].includes(S.view)) go('over'); }); $('#covSl').addEventListener('input', e => { S.covFt = +e.target.value; if (!S.cov) S.cov = 'ads'; if (['scope', 'cdti'].includes(S.view)) go('over'); syncUi(); });
pick('#hypSeg', k => { toAlps(); S.hyp = +k; if (S.hyp) { S.cov = ''; S.wave = false; if (!hasS('mlat')) S.src += ' mlat'; if (['scope', 'cdti', 'chase'].includes(S.view)) go('over'); } else S.surf = false; }); pick('#gnssSeg', k => { toAlps(); S.gnss = k; if (k !== 'ok') { S.hyp = 0; S.cov = ''; S.surf = S.wave = false; S.foc = 'a321'; if (S.t < 480) S.t = S.from = k === 'spoof' ? 640 : 480; go(S.view === 'scope' ? 'scope' : 'over'); } });
for (const [id, k, f] of [['#radNBtn', 'radN'], ['#radSBtn', 'radS'], ['#xpBtn', 'xpOff', c => c ? S.foc : ''], ['#truthBtn', 'truth'], ['#cloudBtn', 'cloud']]) $(id).addEventListener('change', e => { toAlps(); S[k] = f ? f(e.target.checked) : e.target.checked; syncUi(); });
pick('#ivSeg', k => { toOcean(); S.per = k !== '0'; if (S.per) S.iv = +k; }); pick('#devSeg', k => { toOcean(); act('dev:' + (k === '0' ? '' : k)); }); pick('#oBtns', k => { toOcean(); act(k); });
for (const [id, k] of [['#evBtn', 'ev'], ['#grdBtn', 'grd'], ['#sbBtn', 'sb']]) $(id).addEventListener('change', e => { toOcean(); S[k] = e.target.checked; oK = ''; syncUi(); });
$('#otSl').addEventListener('input', e => { toOcean(); S.ot = S.ofrom = +e.target.value / 100; oSaid = ''; syncUi(); });
pick('#msgSeg', k => { S.m = k; });

/* ---------- Bedienung ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { if (ocean()) S.orate = [1, 3, 6, 12].find(r => r > S.orate) || 1; else S.rate = [1, 4, 10, 20].find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); if (wasSc !== S.sc) go(S.view);
  pr('#acPick', S.foc); $$('#srcPick button').forEach(b => b.setAttribute('aria-pressed', hasS(b.dataset.k))); pr('#rxPick', S.rx); pr('#covSeg', S.cov); pr('#hypSeg', S.hyp); pr('#gnssSeg', S.gnss); $('#covSl').value = S.covFt; setOut('#covOut', S.cov ? fmt(S.covFt) + ' ft' : 'off');
  $('#radNBtn').checked = S.radN; $('#radSBtn').checked = S.radS; $('#xpBtn').checked = !!S.xpOff; $('#xpBtn').disabled = !AC[S.foc].xp; setOut('#xpN', AC[S.foc].n); $('#truthBtn').checked = S.truth; $('#cloudBtn').checked = S.cloud;
  pr('#ivSeg', S.per ? S.iv : 0); pr('#devSeg', S.dev || 0); $('#evBtn').checked = S.ev; $('#grdBtn').checked = S.grd; $('#sbBtn').checked = S.sb; $$('#oBtns [data-k^=emg]').forEach(b => b.setAttribute('aria-pressed', !!S.emg === (b.dataset.k === 'emg:1'))); pr('#msgSeg', S.m); $('#msgBox').dataset.m = S.m;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', ocean() ? S.orate + ' min/s' : '×' + S.rate); terrU.uJam.value = S.gnss !== 'ok' ? 1 : 0; drawCov(); fillMsg(); legend(); if (LES) LES.refresh(); hyT = -9; wayT = -9; oK = ''; dirty = true;
}
function legend() {
  const it = []; if (ocean()) { if (S.per) it.push([RC.periodic, 'Periodic report']); if (S.ev) it.push([RC.waypoint, 'Waypoint change'], ...(S.dev ? [[RC.level, 'Deviation report']] : [])); if (S.dem.length) it.push([RC.demand, 'Demand report']); if (S.emg) it.push([RC.emergency, 'Emergency report']); if (S.per && !S.sb) it.push(['#ffd23f', 'Controller’s estimate']); if (S.grd) it.push([COL.ads, 'ADS-B from the coast']); if (S.sb) it.push(['#7fd9ff', 'Heard by satellite']); }
  else if (S.hyp) { it.push(...HYC.slice(0, S.hyp).map((c, i) => [c, `Stations 1 and ${i + 2}`])); if (S.hyp > 1) it.push(['#ffffff', 'Uncertainty × ' + ELLK]); } else { if (S.cov) it.push([COL[S.cov], 'Covered'], ['#e0364b', 'Not covered']); else for (const s of SRC) if (hasS(s)) it.push([COL[s], SNAME[s]]); }
  $('#legend').hidden = !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() { $('#specs').innerHTML = [['SSR and ADS-B', '1030 up, 1090 MHz down'], ['ADS-B position', '2 per second'], ['Extended squitter', '112 bits'], ['Multilateration 3D', '4 stations, 3 with level'], ['10 ns', '3 m'], ['Range', '1.23 × (√h₁ + √h₂)'], ['ADS-B Out, EU, IFR', '> 5,700 kg or > 250 kt'], ['Space-based ADS-B', '66 satellites, 780 km'], ['ADS-C contracts', 'periodic, event, demand']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, wayT = -9;
function render(now, dt) {
  if (now - wayT > 120 && !ocean()) { wayT = now; drawWays(); const q = S.gnss === 'spoof' && track('a321', S.t, cfg()), k = q && q.warn ? 'w' : ''; if (k !== warnK) { warnK = k; if (k && !S.quiz) say('red', 'ADS-B does not match', 'Target rejected', 6000); } }
  if (ocean()) stepOcean(); SCH.draw(now); updCall(now); if (SCH.on) return;
  if (tw) { const u = clamp((now - tw.s) / 1300, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (ocean()) { const m = Math.max(RG + 5, lerp(tw.p0.length(), tw.p1.length(), e)); if (camera.position.length() < m) camera.position.setLength(m); } camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); }
  if (ocean()) { if (camera.position.length() < RG + 2.5) { camera.position.setLength(RG + 2.5); camera.lookAt(controls.target); } }
  else {
    const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 1.2; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); } const nr = clamp((camera.position.y - gy + 1) * 0.12, 0.25, 12); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
    placeFleet(dt); placeSites(); stepBeam(); stepPulse(dt); drawHyp(); terrLod(); WOLK.step();
  }
  renderer.render(scene, camera); updLabels();
}
function tick(now) {
  if (!window.ADSB_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); render(now, dt);
  if (now - lastUi > 200) { lastUi = now; const hh = hudHtml(), h = $('#hudTab'); if (h._h !== hh) { h._h = hh; h.innerHTML = hh; } setOut('#hudT', ocean() ? 'RDY77, 777-9' : (AC[S.foc].cs ? AC[S.foc].cs + ', ' : '') + AC[S.foc].n); if (LES && LES.current >= 0) lesAfter(); else fillMsg(); if (ocean() && document.activeElement !== $('#otSl')) { $('#otSl').value = S.ot * 100; setOut('#otOut', `${Math.floor(S.ot)}:${String(Math.floor(S.ot * 60 % 60)).padStart(2, '0')} h`); } }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
skyU.uHigh.value = 0.45; S.ofrom = S.ot; S.zoom = 0; S.orate = 3; S.m = 'pos'; buildLessons(); buildInfo(); applyTheme();
let tabN = 'lessons';
Rahmen.init({ onTab: n => { const from = tabN; tabN = n; if (n === 'lessons' && from !== 'lessons' && LES && LES.current >= 0) { QZ.saved = null; setupLesson(LES.current); } if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); go(S.view); syncUi(); } if (n === 'ocean' && !ocean()) { toOcean(); syncUi(); } if (n === 'sensors' && ocean()) { toAlps(); syncUi(); } dirty = true; }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { t: 330, from: 200 }); go('over', true); }
resize(); syncUi(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
