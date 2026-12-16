// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts, Ansage, Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const lbZrh = label('Zürich', '1,416 ft', '#2b8a3e', () => V(GEO.zrh.x, Y(GEO.zrh.ft) + 0.6, GEO.zrh.z), () => S.mode === 'dd', 6);
const lbTrn = label('Turin', '989 ft', '#2b8a3e', () => V(GEO.dest.x, Y(GEO.dest.ft) + 0.6, GEO.dest.z), () => S.mode === 'dd', 6);
const lbEsk = label('ESKAP', 'escape route starts', '#b45309', () => V(ESKAP, Y(hGrid(ESKAP, 0) + 4500), 0), () => S.mode === 'dd', 5);
const lbFail = label('Engine failure', '', '#e0364b', () => V(S.sF, Y(S.fl) + 1.6, 0), () => S.mode === 'dd', 2);
const lbLvl = label('Net level-off', '', '#d6246e', () => { const p = DD.rt.at(DD.lvlN.s); return V(p.x, Y(DD.lvlN.ft), p.z); }, () => S.mode === 'dd' && DD && DD.lvlN && !DD.pts[Math.round(DD.lvlN.s / 0.5)].fin, 4);
const lbLow = label('Lowest clearance', '', '#d48806', () => { const p = DD.rt.at(DD.minAt), a = DD.pts[Math.round(DD.minAt / 0.5)]; return V(p.x, Y(a.hn), p.z); }, () => S.mode === 'dd' && DD && DD.minClr < 1e8, 3);
const lbDP = label('Decision point', '', '#7c3aed', () => V(DP, Y(S.fl) * 0.92, 0), () => S.mode === 'dd' && DP != null, 4);
const lbGross = label('Gross flight path', '', '#16a34a', () => { const a = DD.pts[Math.min(DD.pts.length - 1, 60)], p = DD.rt.at(a.s); return V(p.x, Y(a.hg), p.z); }, () => S.mode === 'dd' && !!DD, 5);
const lbNet = label('Net flight path', 'gross − 1.1 %', '#d6246e', () => { const a = DD.pts[Math.min(DD.pts.length - 1, 120)], p = DD.rt.at(a.s); return V(p.x, Y(a.hn), p.z); }, () => S.mode === 'dd' && !!DD, 5);
// Reiseflug: Kräfte an den Pfeilspitzen (Welt), aus den Pfeilen gelesen
const tip = a => { a.updateWorldMatrix(true, false); const p = V(0, 0, 0); a.userData.hd.getWorldPosition(p); return p; };
const lbLift = label('Lift', '', '#1d6fe0', () => tip(AR.lift), () => S.mode === 'cruise', 3);
const lbWeight = label('Weight', '', '#334155', () => tip(AR.weight), () => S.mode === 'cruise', 3);
const lbThrust = label('Thrust', '', '#16a34a', () => tip(AR.thrust), () => S.mode === 'cruise', 3);
const lbDi = label('Induced drag', '', '#7c3aed', () => tip(AR.di), () => S.mode === 'cruise', 2);
const lbDp = label('Parasite drag', '', '#8796ab', () => tip(AR.dp), () => S.mode === 'cruise', 2);
const lbDw = label('Wave drag', '', '#e8590c', () => tip(AR.dw), () => S.mode === 'cruise' && AR.dw.visible, 3);

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  dd: [['all', 'Overview', 'All'], ['side', 'From the side', 'Side'], ['follow', 'Follow the A321', 'Follow'], ['top', 'Map', 'Map']],
  cruise: [['plane', 'Aircraft', 'Aircraft'], ['forces', 'Forces', 'Forces'], ['chart', 'Curve', 'Curve']],
};
let uiDirty = true, lastPanel = 0;
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode) S.t = 0;
  const L = MODE_VIEWS[S.mode], v = view && L.some(x => x[0] === view) ? view : L[0][0];
  refresh(); buildViews(); go(v);
}
function visibility() {
  const dd = S.mode === 'dd';
  PATHS.visible = MARK.visible = dd; BOARD.m.visible = !dd; FORCES.visible = !dd;
  const lg = $('#legend'); lg.hidden = false;
  lg.innerHTML = dd ? `<span><i style="--c:${ROUTES[S.route].c}"></i>Gross flight path</span><span><i class="ds" style="--c:#d6246e"></i>Net flight path</span><span><i class="bx" style="--c:#f2a516"></i>2,000 ft above terrain ±5 NM</span>`
    : `<span><i style="--c:#1d6fe0"></i>Lift · <i style="--c:#334155"></i>Weight</span><span><i style="--c:#16a34a"></i>Thrust</span><span><i style="--c:#8796ab"></i>Parasite · <i style="--c:#7c3aed"></i>Induced drag</span><span style="font-weight:500">Thrust and drag drawn 10× longer</span>`;
}
function refresh() {
  if (S.mode === 'dd') recompute(); else recruise();
  if (S.mode === 'cruise') placeCruise();
  visibility(); drawBoard(); changed();
}
function setTime(t) { S.t = clamp(t, 0, S.mode === 'dd' ? RUN : 0); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
// Zeitpunkte im Driftdown (s)
function tAt(k) {
  const pre = (S.sF - S0) / RATE;
  if (k === 'fail') return pre;
  if (k === 'level' && DD.lvlG) return pre + DD.lvlG.s / RATE;
  if (k === 'low' && DD.minClr < 1e8) return pre + DD.minAt / RATE;
  if (k === 'end') return RUN;
  return 0;
}

/* ---------- Reiseflug: Flugzeug, Pfeile, Tafel ---------- */
function placeCruise() {
  const c = curNow();
  OWN.position.copy(CRPOS);
  const alpha = (c.CL / 0.105 - 2) * DEG;  // Anstellwinkel ≈ Längsneigung im Horizontalflug
  OWN.rotation.set(0, 0, alpha);
  setForces(c, CR.Tav); setYaw(0);
  BOARD.m.position.set(CRPOS.x + 1.3, CRPOS.y + 1.5, CRPOS.z - 3.6); BOARD.m.rotation.set(0, 0, 0);
}

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function followPose() {
  const c = sampleAt(S.t) || { x: S.sF, z: 0, dx: 1, dz: 0, hg: S.fl }, p = V(c.x, Y(c.hg), c.z), d = V(c.dx, 0, c.dz);
  const cam = p.clone().addScaledVector(d, -14).add(V(0, 4.5, 0)).addScaledVector(V(-c.dz, 0, c.dx), 7);
  return { t: p.clone().addScaledVector(d, 4), p: cam };
}
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'cruise') {
    const P = CRPOS;
    if (id === 'forces') return far(V(P.x - 0.1, P.y + 0.1, P.z), V(P.x - 0.1, P.y + 0.15, P.z + 4.2));
    if (id === 'chart') return far(V(P.x + 1.3, P.y + 1.5, P.z - 3.6), V(P.x + 1.3, P.y + 1.5, P.z + 1.1));
    return far(V(P.x + 0.5, P.y + 0.6, P.z - 1), V(P.x - 2.6, P.y + 1.4, P.z + 4.6));
  }
  const mid = (S0 + GEO.dest.x) / 2;
  if (id === 'follow') return followPose();
  if (id === 'side') return far(V(mid, Y(17000), 0), V(mid, Y(19000), 360));
  if (id === 'top') return far(V(GEO.dest.x / 2 + 5, 0, -6), V(GEO.dest.x / 2 + 5, 470, 70));
  // Übersicht: der ganze Weg (Reiseflug vor dem Ausfall und Weg danach) im Bild
  let x0 = S0, x1 = S.sF, z0 = 0, z1 = 0; if (DD) for (let u = 0; u <= DD.rt.L; u += 5) { const q = DD.rt.at(u); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
  const w = Math.max(90, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return far(V(cx + w * 0.04, Y(12000), cz - 4), V(cx - w * 0.32, Y(12000) + w * 0.44, cz + w * 1.12));
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
const following = () => S.view === 'follow' && S.mode === 'dd' && !tw;

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'cruise') {
    const c = curNow(), roc = (CR.Tav - c.D) * c.vt / c.W;
    return row('Speed', ktS(c.ve) + ' IAS · ' + mS(c.M)) + row('True airspeed', ktS(c.vt), 0, 1) + row('Drag', (c.D / 1000).toFixed(1) + ' kN · L/D ' + (c.W / c.D).toFixed(1)) +
      row('Fuel flow', fmt(AC.tsfc * c.D) + ' kg/h', 0, 1) + row('Range per tonne', c.sr.toFixed(0) + ' NM') + row('Climb, 2 engines', roc > 0 ? fmt(roc / FT * 60) + ' ft/min' : 'none', roc > 0 ? 'ok' : 'bad', 1);
  }
  const c = sampleAt(S.t); if (!c) return '';
  if (c.ph === 'cruise') return row('Phase', 'Cruise, 2 engines') + row('Level', flS(S.fl)) + row('Engine fails in', nmS(S.sF - c.x), 0, 1) + row('Net ceiling, 1 engine', ftS(DD.ceilN), DD.ceilN < 14000 ? 'bad' : 'ok', 1);
  const clr = c.hn - c.terr, chk = !c.pt.fin && DD.rt.L - c.u >= 20;
  return row('Phase', c.ph === 'final' ? 'Descent to land' : c.g >= 0 ? 'Level at ceiling' : 'Driftdown') + row('Altitude', ftS(c.hg)) + row('Net path', ftS(c.hn), 0, 1) +
    row('Speed', ktS(c.ve) + (S.strat === 'gd' ? ' green dot' : ' IAS'), 0, 1) + row('Gradient', pcS(Math.min(0, c.g)) + ' · net ' + pcS(Math.min(0, c.gn))) +
    row('Net clearance', chk ? ftS(clr) : '—', chk && clr < 1990 ? 'bad' : 'ok');
}
const callEl = $('#call');
function updCall() {
  let k = null;
  if (S.mode === 'dd' && DD) {
    const c = sampleAt(S.t);
    if (c && c.ph === 'cruise') k = { k: 'blue', s: flS(S.fl) + ' · both engines', b: 'Over the Alps towards Turin' };
    else if (c && c.u < 12) k = { k: 'red', s: 'Eng 1 failure', b: 'MCT on engine 2 · ' + (S.strat === 'gd' ? 'green dot' : '300 kt') + ' · drift down' };
    else if (c && !c.pt.fin && DD.rt.L - c.u >= 20 && c.hn - c.terr < 1990) k = { k: 'red', s: 'Net path too low', b: ftS(c.hn - c.terr) + ' above the terrain, 2,000 ft needed' };
    else if (c && c.ph === 'final') k = { k: 'green', s: 'Descent', b: 'To ' + DD.dest.n + ', clear of the mountains' };
    else if (c && c.g >= 0) k = { k: 'green', s: 'Level-off', b: 'Gross ceiling ' + flS(DD.ceilG) };
    else if (c) k = { k: 'amber', s: 'Driftdown', b: 'Gross ' + pcS(c.g) + ', net ' + pcS(c.gn) };
  }
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}

/* ---------- Menü ---------- */
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
function ddTable() {
  const r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`, gd = vmdE(S.m, true);
  let h = r('Green dot (engine out)', ktS(gd) + ' IAS');
  h += r('Ceiling, 1 engine: gross · net', ftS(DD.ceilG) + ' · ' + ftS(DD.ceilN));
  h += r('Lowest net clearance', DD.minClr < 1e8 ? ftS(DD.minClr) + ' after ' + nmS(DD.minAt) : 'not limiting', DD.minClr < 1990);
  h += r('Way after the failure', ROUTES[S.route].n + ', ' + nmS(DD.rt.L));
  h += r('Time to ' + DD.dest.n, Math.round(DD.time / 60) + ' min');
  return h;
}
function routeRes(k) { const o = ddOpts(); o.route = k; return driftdown(o); }
function routesPanel() {
  const res = {}; for (const k of Object.keys(ROUTES)) res[k] = routeRes(k);
  $$('#routePick [data-r]').forEach(b => {
    const k = b.dataset.r, R = res[k], em = b.querySelector('em');
    b.disabled = !R; b.setAttribute('aria-pressed', k === S.route);
    em.className = !R ? '' : R.ok ? 'ok' : 'no'; em.textContent = !R ? 'after ESKAP' : R.ok ? (R.minClr < 1e8 ? ftS(R.minClr) : 'clear') : ftS(R.minClr);
  });
  const R = res[S.route], ok = R && R.ok, v = $('#routeVerdict');
  v.style.setProperty('--c', ok ? '#15803d' : '#c2253b');
  const okList = Object.keys(res).filter(k => res[k] && res[k].ok).map(k => ROUTES[k].n);
  setOut('#routeVerdict', `<b>${ok ? 'The net path clears the terrain' : 'The net path comes too low'}</b>${ok ? 'Lowest net clearance ' + (R.minClr < 1e8 ? ftS(R.minClr) : 'not limiting') + '.' : 'Only ' + ftS(R.minClr) + ' above the highest terrain within 5 NM, after ' + nmS(R.minAt) + '.'} ${okList.length ? 'Possible from here: ' + okList.join(', ') + '.' : 'No way works from here: the flight must be planned differently (lower mass, another route or level).'}`);
  const c = DM.cont, firstOk = c.find(a => a.clr >= 1990), b = DM.back, lastBack = [...b].reverse().find(a => a.clr >= 1990);
  setOut('#dCap', DP != null ? `Decision point after ${nmS(DP)}: if the engine fails earlier, continuing over the high Alps is too low${lastBack ? '; turning back works up to ' + nmS(lastBack.s) : ''}.` : `On this day continuing to Turin works wherever the engine fails${firstOk ? '' : ''}.`);
}
function crTable() {
  const c = curNow(), r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, w = S.cwind;
  return r('IAS · TAS · Mach', ktS(c.ve) + ' · ' + ktS(c.vt) + ' · ' + mS(c.M)) + r('Drag (thrust needed)', (c.D / 1000).toFixed(1) + ' kN') + r('Fuel flow', fmt(AC.tsfc * c.D) + ' kg/h') +
    r('Ground speed', ktS(c.vt + w * KT)) + r('Specific range', c.sr.toFixed(1) + ' NM per tonne') + r('VMD · MRC · LRC', [CR.vmd, CR.mrc, CR.lrc].map(x => ktS(x.ve)).join(' · '));
}
const SPD = [['vmd', 'VMD', 'Endurance', '#0e1b2c'], ['vmp', 'VMP', 'Min power', '#1d6fe0'], ['vy', 'Vy', 'Best climb', '#16a34a'], ['mrc', 'MRC', 'Max range', '#d6246e'], ['lrc', 'LRC', '99 %', '#b45309']];
$('#spdPick').innerHTML = SPD.map(([k, n, s, c]) => `<button type="button" data-k="${k}" style="--c:${c}">${n}<small>${s}</small></button>`).join('');
$('#routePick').innerHTML = Object.entries(ROUTES).map(([k, r]) => `<button type="button" data-r="${k}" style="--c:${r.c}"><i></i><b>${r.n}</b><small>${r.s}</small><em></em></button>`).join('');
$('#sitPick').innerHTML = Object.entries(SITS).map(([k, s]) => `<button type="button" data-k="${k}">${s.n}<small>${s.s}</small></button>`).join('');

/* ---------- Bedienung ---------- */
function ddChange() { S.sit = null; if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(0); S.play = true; syncUi(); }
const sl = (id, k, f) => $(id).addEventListener('input', e => { S[k] = +e.target.value; (f || ddChange)(); });
sl('#mSl', 'm'); sl('#flSl', 'fl'); sl('#dTSl', 'dT'); sl('#wSl', 'wind');
$('#sFSl').addEventListener('input', e => { S.sF = +e.target.value; if (S.mode !== 'dd') setMode('dd'); else refresh(); setTime(tAt('fail') - 1.5); S.play = true; syncUi(); });
$('#aiBtn').addEventListener('change', e => { S.ai = e.target.checked; ddChange(); });
$$('#stratSeg [data-s]').forEach(b => b.addEventListener('click', () => act('strat:' + b.dataset.s)));
$$('#sitPick [data-k]').forEach(b => b.addEventListener('click', () => act('sit:' + b.dataset.k)));
$$('#routePick [data-r]').forEach(b => b.addEventListener('click', () => act('route:' + b.dataset.r)));
const crChange = () => { if (S.mode !== 'cruise') setMode('cruise'); else refresh(); syncUi(); };
const csl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; crChange(); });
csl('#cmSl', 'cm'); csl('#cflSl', 'cfl'); csl('#cwSl', 'cwind');
$('#vSl').addEventListener('input', e => { S.cpick = null; S.cv = +e.target.value * KT; crChange(); });
$$('#spdPick [data-k]').forEach(b => b.addEventListener('click', () => act('spd:' + b.dataset.k)));
$$('#curveSeg [data-c]').forEach(b => b.addEventListener('click', () => act('curve:' + b.dataset.c)));
$('#propBtn').addEventListener('change', e => { S.prop = e.target.checked; crChange(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (S.mode !== 'dd') return; if (!S.play && S.t >= RUN - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  $$('#sitPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sit));
  $('#mSl').value = S.m; setOut('#mOut', S.m + ' t'); $('#flSl').value = S.fl; setOut('#flOut', flS(S.fl));
  $('#dTSl').value = S.dT; setOut('#dTOut', 'ISA ' + (S.dT < 0 ? '−' : '+') + Math.abs(S.dT) + ' °C');
  $('#wSl').value = S.wind; setOut('#wOut', S.wind === 0 ? 'calm' : S.wind > 0 ? S.wind + ' kt, tailwind south' : -S.wind + ' kt from the south');
  $('#aiBtn').checked = S.ai; $('#sFSl').value = S.sF; setOut('#sFOut', nmS(S.sF) + ' from Zürich');
  $$('#stratSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.strat));
  $('#lgGross').style.setProperty('--c', ROUTES[S.route].c);
  $$('#curveSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.curve));
  $$('#spdPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.cpick));
  if (CR) { $('#vSl').min = Math.ceil(CR.vsE / KT); $('#vSl').max = Math.floor(CR.vmaxE / KT); $('#vSl').value = Math.round(S.cv / KT); setOut('#vOut', ktS(S.cv) + ' · ' + mS(curNow().M)); }
  $('#cmSl').value = S.cm; setOut('#cmOut', S.cm + ' t'); $('#cflSl').value = S.cfl; setOut('#cflOut', flS(S.cfl));
  $('#cwSl').value = S.cwind; setOut('#cwOut', S.cwind === 0 ? 'calm' : S.cwind > 0 ? S.cwind + ' kt tailwind' : -S.cwind + ' kt headwind');
  $('#propBtn').checked = S.prop;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const dd = S.mode === 'dd'; $('#timebar').hidden = !dd; tSl.max = RUN || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', dd ? 'A321neo, engine 1 out' : 'A321neo in cruise');
  if (LES) LES.refresh();
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Net gradient, twin', 'gross − 1.1 %'], ['Three · four engines', '− 1.4 % · − 1.6 %'], ['Terrain clearance, descending', '2,000 ft'], ['Level, positive net gradient', '1,000 ft above'], ['Corridor either side', '5 NM (10 NM)'],
    ['Driftdown speed', 'green dot ≈ VMD'], ['Jet: max endurance', 'VMD'], ['Jet: max range', '≈ 1.32 VMD (Mach-limited)'], ['Propeller: max range · endurance', 'VMD · VMP'], ['LRC', '99 % of max range']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); refresh(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('drift') && DD) { drawProfile($('#pCv')); setOut('#ddTbl', ddTable()); }
  if (vis('routes') && DD) { routesPanel(); drawDecision($('#dCv')); }
  if (vis('cruise') && CR) { drawCurves($('#cCv').getContext('2d'), 640, 425, isDark()); setOut('#crTbl', crTable()); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && S.mode === 'dd') { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } uiDirty = true; }
  if (S.mode === 'dd') placeOwnDD(dt); else spinFans(dt, false);
  scaleOwn(); dirty = true;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else {
    if (following()) { const d = OWN.position.clone().add(V(0, 0, 0)).sub(controls.target).addScaledVector(V(Math.cos(OWN.rotation.y), 0, -Math.sin(OWN.rotation.y)), 4); controls.target.add(d); camera.position.add(d); }
    controls.update();
  }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    setOut('#hudCap', S.mode === 'dd' ? 'Net path = gross gradient − 1.1 %' : 'Level flight: lift = weight, thrust = drag');
    if (S.mode === 'dd') { const c = sampleAt(S.t); setOut('#tOut', c && c.u >= 0 ? '+' + nmS(c.u) : nmS(Math.max(0, S.sF - (c ? c.x : 0)))); }
    if (document.activeElement !== tSl) tSl.value = S.t;
    if (DD) {
      setLabel(lbFail, 'Engine failure', flS(S.fl) + ' · ' + nmS(S.sF) + ' from Zürich');
      if (DD.lvlN) setLabel(lbLvl, 'Net level-off', ftS(DD.lvlN.ft));
      if (DD.minClr < 1e8) { setLabel(lbLow, DD.minClr < 1990 ? 'Too low' : 'Lowest clearance', ftS(DD.minClr) + ' above terrain'); lbLow.d.style.setProperty('--c', DD.minClr < 1990 ? '#e0364b' : '#d48806'); }
      if (DP != null) setLabel(lbDP, 'Decision point', nmS(DP) + ' from Zürich');
      lbGross.d.style.setProperty('--c', ROUTES[S.route].c);
    }
    if (S.mode === 'cruise' && CR) { const c = curNow(); setLabel(lbDi, 'Induced drag', (c.Di / 1000).toFixed(1) + ' kN'); setLabel(lbDp, 'Parasite drag', ((c.Dp - c.Dw) / 1000).toFixed(1) + ' kN'); setLabel(lbThrust, 'Thrust', (c.D / 1000).toFixed(1) + ' kN'); }
    if (LES && LES.current >= 0) lesAfter();
  }
  drawPanels(now);
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { drift: 'dd', routes: 'dd', cruise: 'cruise' };
buildLessons(); buildInfo(); applyTheme(); recruise();
Rahmen.init({ onTab: n => { const m = TAB_MODE[n]; if (m && m !== S.mode) { setMode(m); S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('dd', 'all'); go('all', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
