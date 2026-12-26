// Start: Beschriftungen, Kameras, Werte oben rechts, Menü «Radar», hell/dunkel, Grösse, Bildschleife.
const exOf = v => (v === 'over' || v === 'side' || v === 'top' || v === 'storm' && !S.ph ? 2 : 1);
let LES = null, tab0 = 'lessons';
function setOut(id, v) { const e = $(id); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Beschriftungen im Bild ---------- */
const out = () => !inCab(S.view) && !S.quiz && S.view !== 'nose', wx = () => out() && !S.hideWx;
const LBC = 'ABCDE'.split('').map((id, i) => { const g = () => CELLS.find(c => c.id === id), o = label('Storm ' + id, '', '#64748b', () => { const c = g(); return V(c.x, c.top * EX * 1.03, c.z); }, () => wx() && !!g(), 1 + (i > 2)); o.cell = g; return o; });
label('A321neo', '', COWN, () => OWN.position.clone().add(V(0, LEN * OWN.scale.x * 0.16, 0)), () => out() && farV(S.view) && !S.ph, 3);
const kAt = (nm, el, az) => { const a = (S.ac.hdg + (az || 0)) * DEG, d = nm * NMK; return V(S.ac.x + Math.sin(a) * d, beamFt(S.ac.ft, nm, el) * FTK * EX, S.ac.z - Math.cos(a) * d); };
label('Beam centre', '', CBEAM, () => { const c = focCell(), nm = c ? nmTo(c) * 0.5 : S.rng * 0.4; return kAt(nm, S.auto ? autoTilt(S.ac.ft, nm) : S.tilt); }, () => out() && S.view === 'side' && S.fan, 2);
label('Beam', '3.5° wide', CBEAM, () => kAt(S.rng * 0.42, S.tilt, RAD.az), () => out() && (S.view === 'over' || S.view === 'chase') && S.fan && !S.lit, 3);
label('Freezing level', '13,000 ft', '#0ea5e9', () => V(FRZG.position.x - 21, FRZ * EX, FRZG.position.z + 21), () => out() && FRZG.visible, 2);
label('Radar shadow', '', CSH, () => { const c = focCell(), b = Math.atan2(c.x - S.ac.x, -(c.z - S.ac.z)) / DEG, nm = Math.min(S.rng * 0.93, nmTo(c) + 17); return kAt(nm, S.tilt, w180(b - S.ac.hdg)); }, () => wx() && S.shad && !!focCell() && nmTo(focCell()) + 8 < S.rng, 1);
label('20 NM', '', CMID, () => { const c = focCell(); return V(c.x - edge(c) - 20 * NMK, S.ac.ft * FTK * EX, c.z); }, () => wx() && S.ring && !!focCell(), 2);
label('Microburst', '', '#e0263c', () => { const c = CELLS[0]; return V(c.x, 2.1 * EX, c.z); }, () => wx() && !!S.ph, 1);
label('Runway 35R', '', '#64748b', () => V(RWY.x + RDIR.x * 2.6, RWY.el * EX + 0.05, RWY.z + RDIR.z * 2.6), () => out() && !!S.ph && S.view !== 'top', 2);
for (const [n, la, lo] of [['Lago Maggiore', 46.0, 8.68], ['Lago di Como', 46.02, 9.27], ['Milano', 45.465, 9.19], ['Lago di Lugano', 45.97, 8.97], ['Novara', 45.446, 8.62], ['Torino', 45.07, 7.68], ['Zürich', 47.38, 8.54]]) { const p = ll(la, lo); label(n, '', n[0] === 'L' ? '#0ea5e9' : '#64748b', () => V(p.x, (hK(p.x, p.z) + 0.1) * EX, p.z), () => out() && S.mode === 'map' && farV(S.view), n[0] === 'L' ? 1 : 3); }
label('Antenna', '', CBEAM, () => ANT.getWorldPosition(V(0, 0, 0)).add(V(0, 0.0004, 0)), () => S.view === 'nose' && !S.gnd, 1);
label('Radome', '', '#64748b', () => ACF.localToWorld(E.PK(0.35, E.fTop(0.35) + 0.02, 0)), () => S.view === 'nose' && !S.gnd, 2);
label('Danger zone', 'about 5 m', '#e0263c', () => ACF.localToWorld(E.PK(-3.2, 0.05, 0)), () => S.view === 'nose' && S.gnd, 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map'], ['storm', 'Storm', 'Storm'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['nd', 'Display', 'ND'], ['nose', 'Nose', 'Nose']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const fwd = (d, h) => { const a = (h === undefined ? S.ac.hdg : h) * DEG; return V(Math.sin(a) * d, 0, -Math.cos(a) * d); };
// Bildmitte und halbe Breite (km): Flugzeug und Gewitter zusammen im Bild
function box(v) {
  const a = S.ac, X = [a.x], Z = [a.z], add = (x, z) => { X.push(x); Z.push(z); }, avo = S.mode2 === 'avoid', t = v === 'top';
  if (avo) { if (AV.done) { X.length = Z.length = 0; add(-45, Z1 - 12); add(45, Z0); for (const q of TRAIL) add(q[0] + (q[0] < 0 ? -12 : 12), q[1]); } else { const q = fwd(Math.min(S.rng, 90) * NMK); add(a.x + q.x, a.z + q.z); add(a.x - 40, a.z); add(a.x + 40, a.z); } }
  else if (S.path && !S.ph) { X.length = Z.length = 0; add(-55, 160); add(50, -25); add(a.x, a.z); }
  else { const f = focCell(), L = S.scn === 'one' || S.scn === 'soft' || S.scn === 'low' ? [f] : CELLS; if (f) for (const c of L) { const e = t ? edge(c) + 6 : edge(c) + 4; add(c.x - e, c.z - e); add(c.x + e, c.z + e); } else { const q = fwd(S.rng * NMK * 0.62); add(a.x + q.x - 42, a.z + q.z); add(a.x + q.x + 42, a.z + q.z); } }
  const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: (x1 - x0) / 2, d: (z1 - z0) / 2, r: Math.max(16, Math.hypot(x1 - x0, z1 - z0) / 2) };
}
const apos = ex => V(S.ac.x, S.ac.ft * FTK * ex + (S.ac.ft < THRFT + 2600 ? GH : 0), S.ac.z);
function anchor(v) { const ex = exOf(v); if (v === 'chase' || v === 'nose' || inCab(v)) return apos(ex); if (v === 'storm') { const c = focCell(); if (c) return V(c.x, c.burst ? 0.9 : c.top * 0.43 * ex, c.z); } const b = box(v); return V(b.x, v === 'side' ? 11 : v === 'top' ? 4 : 7, b.z); }
// Radarbild links und Karte rechts verdecken einen Teil: das Bild rückt in die freie Fläche
function frameC(c, id) {
  if (id === 'nose') return c; const h = stage.clientHeight, ph = phone(), hud = $('#hud'), hw = !ph && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0, k = c.p.distanceTo(c.t) * PX.k, dx = ph ? 0 : ((S.quiz ? 0 : 230) - hw) * (id === 'top' ? 0.5 : 0.3), dy = S.quiz ? 0 : h * (id === 'over' && (S.shad || S.lit) ? (ph ? 0.03 : -0.01) : id === 'top' && ph ? -0.05 : ph ? 0.13 : id === 'chase' ? 0.05 : id === 'side' ? 0.07 : id === 'top' ? -0.05 : 0.07), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const uu = rt.clone().cross(fw), sh = rt.multiplyScalar(-dx * k).addScaledVector(uu, dy * k); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => frameC(camPose0(id), id);
function camPose0(id) {
  const as = Math.max(0.5, camera.aspect), ph = phone(), wide = Math.max(1, 1.5 / as), t = anchor(id), a = S.ac;
  if (id === 'nose') { const n = V(0, 0, 0).copy(E.PK(S.gnd ? -0.6 : 0.55, S.gnd ? 1.7 : 3.55, 0)).sub(CG).multiplyScalar(0.001).applyEuler(new T.Euler(a.bank * DEG, headRot(a.hdg), a.pitch * DEG, 'YZX')), q = t.clone().add(n), f = fwd(1), l = fwd(1, a.hdg - 90), R = (S.gnd ? 0.0135 : 0.0062) * (ph ? 1.05 : 1) * Math.max(1, 1.25 / as); return { t: q.clone().add(f.clone().multiplyScalar(S.gnd ? 0.0008 : 0.0009)), p: q.clone().addScaledVector(f, R * 0.62).addScaledVector(l, R * 0.74).add(V(0, R * (S.gnd ? 0.3 : 0.16), 0)) }; }
  if (id === 'chase' || inCab(id)) { const d = fwd(1), n = fwd(1, a.hdg + 90), b = 0.15 * Math.max(1, 1.2 / as); return { t: t.clone().addScaledVector(d, 0.04).add(V(0, 0.004, 0)), p: t.clone().addScaledVector(d, -b).addScaledVector(n, b * 0.15).add(V(0, 0.032, 0)) }; }
  if (id === 'storm') { const c = focCell(); if (c && c.burst) { const l = fwd(1, RWY.hdg - 90), b = fwd(1, RWY.hdg + 180); return { t: t.clone().addScaledVector(b, 1.4), p: t.clone().addScaledVector(b, 7.4 * wide).addScaledVector(l, 10.5 * wide).add(V(0, 3.4, 0)) }; } if (c) { const R = (24 + c.r * 3.6) * wide; return { t: t.clone().add(V(c.r * 0.9, 0, 0)), p: t.clone().add(V(-0.42 * R, 0.3 * R, 1.12 * R)) }; } }
  const b = box(id), tn = Math.tan(20 * DEG);
  if (id === 'top') { const free = ph ? 0.6 : 0.74, h = Math.max(b.d / (tn * free), b.w / (tn * as * (ph ? 0.92 : 0.58))) * 1.08; return { t, p: t.clone().add(V(0, h, 0.05)) }; }
  if (id === 'side') { const h = Math.max(b.d + 7, 20) / (tn * as * (ph ? 0.94 : 0.8)); return { t, p: t.clone().add(V(h, h * 0.13, 0)) }; }
  const R = b.r * 1.02 / tn / Math.min(1, as * 0.86); return { t, p: t.clone().addScaledVector((S.shad ? V(-0.24, 0.86, 0.42) : S.lit ? V(-0.36, 0.66, 0.66) : V(-0.5, 0.36, 0.79)).normalize(), R * (S.shad || S.lit ? (ph ? 1.4 : 1.2) : 0.95)) };
}
let tw = null, lastAnchor = null, lastHd = 0;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  const was = S.view; S.view = id; controls.enabled = !inCab(id); drawInst(); if (!inCab(id)) outCam(); visibility(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastHd = S.ac.hdg; camera.up.set(0, 1, 0); controls.minDistance = id === 'nose' ? 0.0035 : id === 'chase' ? 0.06 : 2; if (LES) LES.refresh();
  const near = v => v === 'nose' || v === 'chase' || inCab(v); if (inCab(id)) { tw = null; EX = 1; changed(); return; }
  if (instant || near(was) !== near(id) || was === 'nose' || id === 'nose' || matchMedia('(prefers-reduced-motion: reduce)').matches) { EX = exOf(id); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; changed(); return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000, e0: EX }; changed();
}
function followCam() {
  const an = anchor(S.view); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastHd = S.ac.hdg; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > (farV(S.view) ? 25 : 4)) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase' || S.view === 'nose') { const dh = w180(S.ac.hdg - lastHd) * DEG; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); } lastHd = S.ac.hdg;
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, c) => `<tr><td>${n}</td><td class="ok"${c ? ` style="color:${c}"` : ''}>${a}</td></tr>`, TXC = { green: 'var(--ar-good)', yellow: '#c79a00', red: 'var(--ar-bad)', magenta: '#d42fc4' };
function hudHtml() {
  const c = S.hideWx ? null : focCell(), a = S.ac; let h = row('Tilt', S.auto ? 'AUTO' : sgn(S.tilt) + '°') + row('Gain', S.gain ? sgn(S.gain) + ' dB' : 'CAL') + row('Level', S.gnd ? 'on stand' : a.ft < 10000 ? fmt(Math.round(a.ft / 10) * 10) + ' ft' : FLT(a.ft));
  if (S.ph) { const w = wsAlert(); return h + row('Windshear', w || 'none', w === 'warning' ? 'var(--ar-bad)' : w === 'caution' ? '#d98200' : ''); }
  if (c) { const nm = nmTo(c), el = S.auto ? autoTilt(a.ft, nm) : S.tilt, n = nm > S.rng ? 'out of range' : cname(c); h += row('Distance ' + c.id, Math.round(nm) + ' NM') + row('Beam at ' + c.id, FLT(beamFt(a.ft, nm, el - BW / 2)) + '–' + FLT(beamFt(a.ft, nm, el + BW / 2)).slice(2)) + row('Echo ' + c.id, n, TXC[n]); } return h;
}

/* ---------- Menü «Radar» ---------- */
$('#scBtns').innerHTML = Object.entries(SCN).filter(([k]) => !k.startsWith('burst') && k !== 'climb').map(([k, c]) => `<button type="button" data-s="${k}">${c.n}<small>${c.s}</small></button>`).join('');
const on = (sel, f) => $$(sel).forEach(b => b.addEventListener('click', () => { f(b.dataset); syncUi(); }));
on('#scBtns [data-s]', d => { S.scn = d.s; S.x0 = 0; S.s = Math.min(S.s, 60); fresh(); go(S.view); }); on('#mdSeg [data-m]', d => { S.mode = d.m; }); on('.rgSeg [data-r]', d => { S.rng = +d.r; }); on('#ruleBtn', () => { S.auto = false; S.tilt = TILT_RULE[S.rng] || (S.rng < 40 ? -6 : -1); });
on('#calBtn', () => { S.gain = 0; });
const sl = (id, f) => $$(id).forEach(e => e.addEventListener('input', () => { f(+e.value); syncUi(); }));
sl('.tiSl', v => { S.tilt = v; S.auto = false; }); sl('.gaSl', v => { S.gain = v; }); sl('#flSl', v => { S.fl = v; }); sl('#bkSl', v => { S.bank = v; });
for (const [id, k] of [['.auBtn', 'auto'], ['#stBtn', 'stab'], ['#xrBtn', 'xray'], ['#shBtn', 'shad'], ['#ltBtn', 'lit'], ['#rgBtn', 'ring']]) $$(id).forEach(e => e.addEventListener('change', () => { S[k] = e.checked; syncUi(); }));
$('#ntBtn').addEventListener('change', e => { setNight(e.target.checked); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', RATES = [1, 2, 5, 10, 20];
function togglePlay() { if (S.mode2 === 'avoid' && AV.done) { newField(); return; } if (S.mode2 === 'show' && !S.play && S.s >= RT.L - 1) S.s = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { const i = RATES.findIndex(r => r > S.rate + 0.01); S.rate = RATES[i < 0 ? 0 : i]; syncUi(); });
$('#tSl').addEventListener('input', e => { S.s = +e.target.value; S.play = false; acUpdate(); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function openFree() { setNight(false); Object.assign(S, DEF, { scn: 'one', s: 10, tilt: -2 }); fresh(); go('side'); syncUi(); }
function syncUi() {
  acUpdate(); CLD.set(CELLS); CORE.set(CELLS); const pr = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
  pr('#scBtns [data-s]', d => d.s === S.scn); pr('#mdSeg [data-m]', d => d.m === S.mode); pr('.rgSeg [data-r]', d => +d.r === S.rng); pr('#camSeg [data-v]', d => d.v === S.view); $$('.tiSl').forEach(e => { e.value = S.tilt; e.disabled = false; }); $$('.tiOut').forEach(e => { e.textContent = S.auto ? 'AUTO' : sgn(S.tilt) + '°'; }); $$('.gaSl').forEach(e => { e.value = S.gain; }); $$('.gaOut').forEach(e => { e.textContent = S.gain ? sgn(S.gain) + ' dB' : 'CAL'; });
  $('#flSl').value = S.fl; setOut('#flOut', 'FL' + String(S.fl).padStart(3, '0')); $('#bkSl').value = S.bank; setOut('#bkOut', S.bank ? Math.abs(S.bank) + '° ' + (S.bank > 0 ? 'right' : 'left') : 'level'); $$('.auBtn').forEach(e => { e.checked = S.auto; }); for (const [id, k] of [['#stBtn', 'stab'], ['#xrBtn', 'xray'], ['#shBtn', 'shad'], ['#ltBtn', 'lit'], ['#rgBtn', 'ring'], ['#ntBtn', 'night']]) $(id).checked = S[k];
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); $('#tSl').hidden = S.mode2 !== 'show'; $('#timebar').hidden = S.gnd; $('#tSl').max = RT.L; $('#tSl').value = S.s; avUi(); drawInst(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() { const it = []; if (S.ph && out()) it.push(['#16a34a', 'Headwind'], ['#e0263c', 'Tailwind']); else if (S.xray && out() && !S.hideWx) it.push([RCOL[1], '20 dBZ'], [RCOL[2], '30 dBZ'], [RCOL[3], '40 dBZ'], [RCOL[4], '50 dBZ']); $('#legend').hidden = !it.length || !!S.quiz; setOut('#legend', it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')); }
$('#specs').innerHTML = [['Frequency, X band', '9.3 GHz, 3 cm'], ['Beam width', '3 to 5°'], ['1° at 1 NM', '100 ft'], ['Tilt at 320 / 160 NM', '−1° / −1.5°'], ['Tilt at 80 / 40 NM', '−3.5° / −6°'], ['Take-off and approach', '+4°'], ['Decide to deviate', '40 NM before'], ['Sideways distance', '20 NM'], ['Above the top', '5,000 ft'], ['Turbulence mode', 'up to 40 NM'], ['Windshear', 'up to 5 NM']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setPx(); if (LES && Math.abs(a0 / camera.aspect - 1) > 0.02) go(S.view, true); dirty = true; }
window.addEventListener('resize', resize);
function changed() { dirty = true; }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now) {
  const cab = inCab(S.view);
  if (!cab) { if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); EX = lerp(tw.e0, exOf(S.view), e); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { EX = exOf(S.view); followCam(); controls.update(); } if (S.view !== 'nose') { const g = hAt(camera.position.x, camera.position.z) * EX + 0.02; if (camera.position.y < g) camera.position.y = g; } } else EX = 1;
  W.scale.y = EX; W.updateMatrixWorld(); scaleAc(); placeAc(); if (cab) cabCams(); terrLod(); stepBeam(); stepLines(); const burst = !!S.ph && out(); WIND.visible = WINDS.visible = burst; if (burst) { const b = SCN.burst.cells[0]; WIND.position.set(CELLS[0].x - b.x, 0, CELLS[0].z - b.z); WINDS.position.copy(WIND.position); WIND.material.uniforms.uT.value = WINDS.material.uniforms.uT.value = now / 1000; }
  const fog = S.hideWx && (S.view === 'pilot' || S.view === 'chase'), op = S.xray && !cab ? 0.2 : S.view === 'top' ? 0.55 : 0.97; skyU.uFill.value = fog && S.view === 'pilot' ? 1 : 0; TERR.visible = FIELD.visible = !(fog && S.view === 'pilot'); for (const m of FIELD.children) m.position.y = RWY.el + m.userData.y * (farV(S.view) ? 1 : 0.04); FIELD.visible = FIELD.visible && Math.hypot(S.ac.x - RWY.x, S.ac.z - RWY.z) < 60; CLD.step(now, !S.hideWx && CLD.ok, op); CORE.step(!S.hideWx, S.xray && !cab, S.view === 'top' ? 0.85 : 1); skyU.uHigh.value = S.ac.ft > 15000 && !farV(S.view) ? 1 : 0.6;
  { const dg = Math.max(0.001, camera.position.y - hAt(camera.position.x, camera.position.z) * EX), nr = cab ? 0.012 : S.view === 'nose' ? 0.0006 : clamp(Math.min(dg, camera.position.distanceTo(OWN.position) - LEN * OWN.scale.x * 0.6) * 0.1, 0.004, 3); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  drawScreens(now); renderer.render(scene, camera);
  if (cab) { cabScene.environment = scene.environment; const d = isDark() || S.night; cabScene.userData.h.intensity = d ? 0.35 : 0.85; cabScene.userData.k.intensity = d ? 0.15 : 0.8; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cabScene, cabCam); renderer.autoClear = true; }
  for (const o of LBC) { const c = o.cell(); if (c) setLabel(o, 'Storm ' + c.id, 'top ' + FLT(c.top / FTK)); } updLabels();
}
function advance(dt) { if (S.mode2 === 'avoid') avStep(dt); else { const v = S.ph ? 0.072 : S.rt === 'dep' ? 0.15 : 0.2315; S.s += dt * S.rate * v; if (S.s >= RT.L) { S.s = RT.L; S.play = false; syncUi(); } } }
function tick(now) {
  if (!window.WXR_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); acUpdate(); sweep(dt); spinFans(dt); render(now);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } setOut('#hudT', S.hideWx ? 'Radar' : S.mode2 === 'avoid' ? 'Storm field' : SCN[S.scn].n); if (S.mode2 === 'show') $('#tSl').value = S.s; drawSec($('#hudC'), 212, 106); if (tab0 === 'radar') drawSec($('#secC'), 340, 190); if (LES && LES.current >= 0) lesAfter(); avUi(); visibility(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 900; camera.far = 3200; camera.updateProjectionMatrix();
fresh(); LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'wetterradar', open: setupLesson, act, isActive: lesActive, after: lesAfter }); applyTheme();
Rahmen.init({ onTab: n => {
  if (n !== 'practice') quizOff(); if (n !== 'avoid') avoidOff(); if (n === tab0) return; tab0 = n;
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (n === 'avoid') { if (S.mode2 !== 'avoid') newField(); } else if (n === 'radar') openFree(); else if (LES.current >= 0) setupLesson(LES.current); else home(); changed();
}, onLayout: resize });
function home() { setNight(false); Object.assign(S, DEF, { scn: 'field', s: 8, tilt: -2 }); fresh(); go('over', true); syncUi(); }
resize(); if (LES.current < 0 && tab0 === 'lessons') home(); syncUi(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
