// Start: Orte und Ansichten, Beschriftungen, Werte oben rechts, Menü «Explore», Zeitleiste, hell/dunkel, Grösse, Bildschleife.

/* ---------- Orte ---------- */
const VIEWS = {
  unit: [['all', 'Whole unit', 'All'], ['rlg', 'Laser gyro', 'Gyro'], ['acc', 'Accelerometers', 'Accel.'], ['gim', 'Gimbal vs strapdown', 'Gimbal']],
  gate: [['apron', 'Apron', 'Apron'], ['plat', 'IRS platform', 'Platform'], ['earth', 'Earth rate', 'Earth']],
  globe: [['route', 'Whole route', 'Route'], ['follow', 'Follow the A321', 'Follow'], ['side', 'Schuler view', 'Schuler']],
};
const CAMS = { unit: { near: 0.004, far: 60, min: 0.06, max: 3.5 }, gate: { near: 0.25, far: 8000, min: 4, max: 420 }, globe: { near: 0.4, far: 5000, min: 2, max: 1100 } };
function setPlace(p, view) {
  const ch = S.place !== p;
  S.place = p;
  UNIT.visible = p === 'unit'; GATE.visible = p === 'gate'; GLOBE.visible = p === 'globe';
  const c = CAMS[p]; camera.near = c.near; camera.far = c.far; camera.updateProjectionMatrix(); controls.minDistance = c.min; controls.maxDistance = c.max;
  controls.maxPolarAngle = p === 'globe' ? Math.PI : Math.PI * 0.495;
  $('#camSeg').innerHTML = VIEWS[p].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  $$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
  placeLook(); buildInst(); sizeInst();
  if (p === 'gate') gateStep(0);
  if (p === 'globe') flightUpdate(true);
  go(view || VIEWS[p][0][0], ch);
}
function placeLook() {
  const d = isDark();
  skyU.uSpace.value = S.place === 'globe' ? 1 : 0;
  if (S.place === 'unit') { skyU.uTop.value.set(d ? '#141c2b' : '#c9d4e2'); skyU.uHor.value.set(d ? '#1f2a3d' : '#eef2f6'); skyU.uBot.value.set(d ? '#151d2c' : '#dfe5ec'); skyU.uDark.value = 0; }
  UFLOOR.material.color.set(d ? '#3a4558' : '#ffffff');
  hemiL.intensity = S.place === 'globe' ? 0.5 : TH.hemi * 0.55;
  keyL.position.copy(S.place === 'globe' ? SUNG : SUN).multiplyScalar(200);
  dirty = true;
}
themeHooks.push(() => placeLook());

/* ---------- Beschriftungen im Bild ---------- */
const wp = o => o.getWorldPosition(V(0, 0, 0));
const at = p => () => S.place === p;
label('ADIRU', 'inertial reference unit', '#334155', () => V(0.245, 0.24, 0), at('unit'), 4);
label('Laser gyros', 'roll · pitch · yaw', '#e0364b', () => wp(GZ.g).add(V(0, 0.06, 0.01)), at('unit'), 2);
label('Accelerometers', '', '#16a34a', () => wp(AZ.g).add(V(0, 0.02, 0.01)), at('unit'), 2);
label('Computer', 'cards and power supply', '#334155', () => wp(CARDS[2]).add(V(0, 0.09, 0.01)), at('unit'), 5);
label('Laser beams', 'clockwise · anticlockwise', '#ff2d2d', () => V(GY.P[1].x, GY.P[1].y, 0).applyMatrix4(GY.g.matrixWorld), () => S.place === 'unit' && S.view === 'rlg', 2);
label('Detector', 'fringes move when it turns', '#ff2d2d', () => wp(GY.fr), () => S.place === 'unit' && S.view === 'rlg', 2);
label('Dither wheel', 'piezo shaker', '#d8b04a', () => wp(GY.g).add(V(0, 0.01, 0)), () => S.place === 'unit' && S.view === 'rlg', 3);
label('Gimballed platform', 'held level by gimbals', '#d8b04a', () => wp(GIM).add(V(0, 0.19, 0)), () => S.place === 'unit' && S.gimbal, 2);
label('Computed platform', 'level and north', '#1d6fe0', () => wp(VPLAT).add(V(-0.12, 0, -0.14)), () => S.place === 'unit' && S.vplat, 2);
label('IRS platform', 'computed level and north', '#1d6fe0', () => PL_POS.clone().add(V(0, 0.6, 0)).add(V(-3.2, 0, 2.6)), () => S.place === 'gate' && PLAT.visible, 2);
label('Gravity', 'g', '#334155', () => PL_POS.clone().add(V(0.4, -3.3, 0)), () => S.place === 'gate' && AR_G.visible, 2);
const erDir = () => { const p = apt().lat * DEG; return NORTH.clone().multiplyScalar(Math.cos(p)).add(UP.clone().multiplyScalar(Math.sin(p))); };
label('Earth rate', '15.04°/h', '#d6246e', () => PL_POS.clone().add(erDir().multiplyScalar(ER_L * 1.05)), () => S.place === 'gate' && AR_E.visible, 1);
label('Horizontal part', 'points true north', '#f2a516', () => PL_POS.clone().add(NORTH.clone().multiplyScalar(ER_L * Math.cos(apt().lat * DEG) * 0.55)).add(V(0, -0.3, 0)), () => S.place === 'gate' && AR_EN.visible && Math.cos(apt().lat * DEG) > 0.25, 2);
label('Vertical part', '', '#0f9fb0', () => PL_POS.clone().add(NORTH.clone().multiplyScalar(ER_L * Math.cos(apt().lat * DEG))).add(V(0, ER_L * Math.sin(apt().lat * DEG) * 0.5, 0)), () => S.place === 'gate' && AR_EU.visible && Math.sin(apt().lat * DEG) > 0.25, 3);
label('True north', '', '#ffffff', () => NMARK.clone().add(V(0, 0.4, 0)), () => S.place === 'gate', 3);
label('Earth axis', 'parallel to the earth rate', '#d6246e', () => wp(MINI).add(erDir().multiplyScalar(MINI_R * 1.6)), () => S.place === 'gate' && S.mini, 3);
label('Zürich', '', '#d6246e', () => llV(ZRH.lat, ZRH.lon, RE * 1.01), at('globe'), 4);
label('New York', 'JFK', '#d6246e', () => llV(JFK.lat, JFK.lon, RE * 1.01), at('globe'), 4);
label('True position', '', '#334155', () => TRUE_AC.position.clone().multiplyScalar(1.004), at('globe'), 1);
label('MIX IRS', '', MIXC, () => MIX_M.position.clone(), () => S.place === 'globe' && MIX_M.visible, 2);
label('GNSS/IRS', 'hybrid', HYBC, () => HYB_M.position.clone().multiplyScalar(1.003), () => S.place === 'globe' && HYB_M.visible, 2);
label('Earth centre', '', '#f2a516', () => V(0, 0, 0), () => S.place === 'globe' && S.vert, 2);

/* ---------- Kameras ---------- */
const phone = () => matchMedia('(max-width:820px)').matches;
const acpG = () => { const p = flightPos(S.ft); return llV(p.lat, p.lon, AC_R); };
function anchor(v) {
  if (S.place === 'globe' && v === 'follow') return acpG();
  if (S.place === 'globe' && v === 'side') return acpG().multiplyScalar(0.5);
  return null;
}
// Ziel im freien Teil des Bildes: rechts des Bedienfelds (Desktop) und links der Wertekarte
function frame(c) {
  const ph = phone(), iw = parseFloat(getComputedStyle(stage).getPropertyValue('--iw')) || 0, hud = $('#hud'), hw = hud && hud.offsetParent && getComputedStyle(hud).display !== 'none' ? hud.offsetWidth + 16 : 0;
  const dx = ph ? 0 : ((iw ? iw + 28 : 0) - hw) / 2, dy = ph ? (INST.c ? -40 : 0) : 0;
  if (!dx && !dy) return c;
  const D = c.p.distanceTo(c.t), k = D * PX.k, fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(camera.up).normalize(), up = rt.clone().cross(fw).normalize();
  if (!isFinite(rt.x) || rt.lengthSq() < 0.5) return c;
  const sh = rt.multiplyScalar(-dx * k).add(up.multiplyScalar(dy * k));
  return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect));
  const P = (t, o) => ({ t, p: t.clone().add(o.multiplyScalar(f)) });
  if (S.place === 'unit') {
    if (id === 'rlg') { const t = BC.clone().add(V(0, 0.064, 0)); return P(t, V(0.08, 0.2, 0.12)); }
    if (id === 'acc') { const t = V(0.02, 0.13, 0.04); return P(t, V(0.13, 0.07, 0.27)); }
    if (id === 'gim') return P(V(0.3, 0.14, 0), V(0.22, 0.5, 1.05));
    return P(V(0.0, 0.1, 0), V(0.5, 0.42, 0.82));
  }
  if (S.place === 'gate') {
    if (id === 'plat') { const t = PL_POS.clone().add(V(0, 0.5, 0)); return P(t, acW(30, 18, 16).sub(acW(16.5, 10.5, 0))); }
    if (id === 'earth') { const m = wp(MINI), t = PL_POS.clone().lerp(m, 0.5), d = PL_POS.distanceTo(m); return P(t, acW(40, 12, 26).sub(acW(0, 0, 0)).normalize().multiplyScalar(d * 1.25 + 14)); }
    return P(acW(4, 8, -4), acW(58, 32, 46).sub(acW(4, 8, -4)));
  }
  const p = flightPos(S.ft), fr = frameAt(p.lat, p.lon), trk = flightTrk(S.ft) * DEG;
  const dir = fr.north.clone().multiplyScalar(Math.cos(trk)).add(fr.east.clone().multiplyScalar(Math.sin(trk)));
  if (id === 'follow') { const t = acpG(); return { t, p: t.clone().add(fr.up.clone().multiplyScalar(17 * f)).add(dir.clone().multiplyScalar(-8 * f)).add(dir.clone().cross(fr.up).multiplyScalar(4 * f)) }; }
  if (id === 'side') { const t = acpG().multiplyScalar(0.5), side = dir.clone().cross(fr.up).normalize(); return { t, p: t.clone().add(side.multiplyScalar(-250 * f)).add(fr.up.clone().multiplyScalar(30)) }; }
  const mid = gcPoint(ZRH, JFK, 0.5), t = llV(mid.lat, mid.lon, RE * 0.9);
  return { t, p: llV(mid.lat + 4, mid.lon, RE * 2.9 * f) };
}
let tw = null, lastAnchor = null;
function go(id, instant) {
  S.view = id;
  if (S.place === 'unit' && (id === 'rlg' || id === 'acc') && S.cover) { S.cover = false; syncUiSoon(); }
  camera.up.set(0, 1, 0);
  const c = frame(camPose(id));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  lastAnchor = anchor(id);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed(); if (LES) LES.refresh();
}
function followCam() {
  const an = anchor(S.view);
  if (!an) { lastAnchor = null; return; }
  if (tw) { const c = frame(camPose(S.view)); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an;
  const d = an.clone().sub(lastAnchor); camera.position.add(d); controls.target.add(d); lastAnchor = an;
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
const MOTS = { still: 'Hold still', yaw: 'Yaw', roll: 'Roll', pitch: 'Pitch', push: 'Push' };
const rateS = r => Math.abs(r) < 0.1 ? Math.abs(r).toFixed(3) + '°/s' : Math.abs(r).toFixed(1) + '°/s';
const PHN = { test: 'Self-test', level: 'Levelling', gyro: 'Gyrocompassing', att: 'Attitude only' };
function hudHtml() {
  if (S.place === 'unit') {
    const locked = S.mot !== 'still' && S.mot !== 'push' && U.meas === 0 && Math.abs(U.rate) > 0;
    return row('Motion', MOTS[S.mot]) + row('Turn rate', S.mot === 'still' || S.mot === 'push' ? '0°/s' : rateS(U.rate)) + row('Gyro output', locked ? '0 · lock-in' : S.mot === 'still' || S.mot === 'push' ? '0°/s' : rateS(U.meas), locked ? 'bad' : 'ok') +
      row('Laser counts', Math.round(Math.abs(rlgHz(U.meas))).toLocaleString('en-US') + ' /s', 0, 1) + row('Accel. forward', (U.ax / 9.81).toFixed(2) + ' g') + row('Accel. vertical', '1.00 g', 0, 1) + row('Dither', S.dither ? 'on' : 'off', S.dither ? 'ok' : 'bad', 1);
  }
  if (S.place === 'gate') {
    const a = apt(), st = AL.st, Tm = alignMin(a.lat);
    return row('Airport', a.n) + row('Latitude', latS(a.lat), 0, 1) + row('IR mode', AL.mode.toUpperCase()) +
      row('Phase', !st ? '–' : AL.mode === 'att' ? (st.done ? 'Attitude only' : 'Levelling') : Tm === null ? 'No north found' : st.done ? (AL.ok ? 'Aligned' : 'Waiting') : PHN[st.ph], Tm === null && st ? 'bad' : 'ok') +
      row('Time', st ? ms(S.at) + (AL.mode === 'nav' && Tm ? ' / ' + ms(Tm * 60) : '') : '–', 0, 1) +
      row('Tilt', st ? st.tilt.toFixed(1) + '°' : '–') + row('North error', st && AL.mode === 'nav' ? st.az.toFixed(0) + '°' : '–', st && st.az > 5 ? 'bad' : 'ok') +
      row('Computed lat.', st && st.lat !== null && st.lat !== undefined ? latS(st.lat) : '–', 0, 1) + row('Entered', S.pos !== null ? latS(S.pos) : 'nothing', S.pos !== null && Math.abs(S.pos - a.lat) > 1 ? 'bad' : 'ok', 1);
  }
  const k = errK(), f = S.ft, d = Math.min(ROUTE.dist, f * ROUTE.gs);
  let h = row('Flight time', hm(f) + ' h') + row('Flown', Math.round(d).toLocaleString('en-US') + ' NM', 0, 1);
  for (let i = 0; i < 3; i++) if (S.show[i] && (!S.gnss || S.irsAlso)) h += row(`<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${ECOL[i]};margin-right:5px"></i>IRS ${i + 1}`, nm(irsErr(i, f, k).r));
  if (S.mix) h += row(`<i style="display:inline-block;width:8px;height:8px;border-radius:50%;border:2px solid ${MIXC};margin-right:5px;box-sizing:border-box"></i>MIX IRS`, nm(mixErr(f, k).r));
  if (S.gnss) h += row(`<i style="display:inline-block;width:8px;height:8px;border-radius:50%;border:2px solid ${HYBC};margin-right:5px;box-sizing:border-box"></i>GNSS/IRS`, nm(hybErr(f, k, S.outage ? OUTAGE : null).r), 'ok');
  h += row('Drift rate MIX', f > 0.3 ? driftRate(mixErr(f, k).r, f).toFixed(2) + ' NM/h' : '–', 0, 1) + row('Errors drawn', '×' + S.exag, 0, 1);
  return h;
}
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
const callEl = $('#call');
function updCall() {
  let k = null;
  if (S.place === 'gate' && AL.mode !== 'off' && !S.quiz) {
    if (S.moved > 0) k = { k: 'red', s: 'Alignment lost', b: 'Aircraft moved: realign' };
    else if (AL.st && AL.st.T === null && S.at > 60) k = { k: 'red', s: 'IR fault', b: 'No north above 78°' };
    else if (AL.flash) k = { k: 'amber', s: 'ALIGN flashing', b: S.pos === null ? 'Enter present position' : 'Check present position' };
    else if (AL.ok) k = { k: 'green', s: AL.mode === 'att' ? 'ATT' : 'NAV', b: AL.mode === 'att' ? 'Attitude only: enter heading' : 'IRS aligned' };
  }
  if (S.place === 'globe' && S.gnss && S.outage && S.ft >= OUTAGE[0] && S.ft <= OUTAGE[1]) k = { k: 'amber', s: 'GNSS lost', b: 'IRS coasting' };
  if (S.place === 'unit' && S.mot !== 'still' && S.mot !== 'push' && U.meas === 0 && Math.abs(U.rate) > 0) k = { k: 'red', s: 'Lock-in', b: 'Gyro shows no rotation' };
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}

/* ---------- Menü «Explore» ---------- */
$$('#placeSeg [data-p]').forEach(b => b.addEventListener('click', () => { quizOff(); setPlace(b.dataset.p); syncUi(); }));
$('#motPick').innerHTML = Object.entries(MOTS).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$$('#motPick [data-k]').forEach(b => b.addEventListener('click', () => act('mot:' + b.dataset.k)));
const rateFromSl = v => Math.round(0.01 * Math.pow(6000, v / 100) * 1000) / 1000, slFromRate = r => Math.round(Math.log(r / 0.01) / Math.log(6000) * 100);
$('#rateSl').addEventListener('input', e => { S.rate = rateFromSl(+e.target.value); if (S.mot === 'still' || S.mot === 'push') S.mot = 'yaw'; changed(); syncUi(); });
$('#aptPick').innerHTML = Object.entries(PLACES).map(([k, p]) => `<button type="button" data-k="${k}">${p.n}<small>${latS(p.lat)}</small></button>`).join('');
$$('#aptPick [data-k]').forEach(b => b.addEventListener('click', () => act('apt:' + b.dataset.k)));
$$('#irSeg [data-m]').forEach(b => b.addEventListener('click', () => act('ir:' + b.dataset.m)));
$$('[data-g]').forEach(b => b.addEventListener('click', () => { const g = b.dataset.g; if (g === 'pos') act('pos:ok'); else if (g === 'bad') act('pos:bad'); else if (g === 'move') act('move'); else { S.at = 0; S.moved = 0; S.pos = null; changed(); syncUi(); } }));
$$('#arateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.arate = +b.dataset.r; syncUi(); }));
$$('#errSeg [data-e]').forEach(b => b.addEventListener('click', () => { S.err = b.dataset.e; changed(); syncUi(); }));
$$('#exagSeg [data-x]').forEach(b => b.addEventListener('click', () => { S.exag = +b.dataset.x; changed(); syncUi(); }));
$$('#frateSeg [data-r]').forEach(b => b.addEventListener('click', () => { S.frate = +b.dataset.r; syncUi(); }));
const SW = [['#ditherBtn', 'dither'], ['#coverBtn', 'cover'], ['#axesBtn', 'axes'], ['#vplatBtn', 'vplat'], ['#gimBtn', 'gimbal'], ['#erBtn', 'er'], ['#miniBtn', 'mini'], ['#mixBtn', 'mix'], ['#gnssBtn', 'gnss'], ['#outBtn', 'outage'], ['#vertBtn', 'vert']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; if (k === 'gnss' && S.gnss) S.irsAlso = true; changed(); syncUi(); });
$('#irsBtn').addEventListener('change', e => { S.show = [0, 1, 2].map(() => e.target.checked); if (S.gnss) S.irsAlso = true; changed(); syncUi(); });
function exploreTables() {
  if (S.place === 'unit') {
    const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    setOut('#unitTbl', r('Gyro triangle', 'side 10 cm, He-Ne laser 633 nm') + r('One count', rlgArcsec().toFixed(1) + '″ of rotation') + r('Counts at this rate', Math.round(rlgHz(S.rate)).toLocaleString('en-US') + ' /s') +
      r('Lock-in below (teaching value)', RLG.lock + '°/s = ' + Math.round(RLG.lock * 3600) + '°/h') + r('Earth rate', '15.04°/h = 0.004°/s'));
  } else if (S.place === 'gate') {
    const a = apt(), er = earthRate(a.lat), m = alignMin(a.lat), r = (x, y) => `<tr><td>${x}</td><td>${y}</td></tr>`;
    setOut('#gateTbl', r('Earth rate, horizontal', er.n.toFixed(1) + '°/h') + r('Earth rate, vertical', er.up.toFixed(1) + '°/h') + r('Latitude = atan (vert / horiz)', latS(latFromRate(er.n, er.up))) + r('Alignment time', m === null ? 'not possible (above 78°)' : Math.round(m) + ' min'));
  } else {
    const r = (x, y) => `<tr><td>${x}</td><td>${y}</td></tr>`;
    setOut('#flyTbl', r('Route', 'Zürich – New York, ' + Math.round(ROUTE.dist).toLocaleString('en-US') + ' NM') + r('Ground speed', ROUTE.gs + ' kt, ' + hm(ROUTE.hours) + ' h') +
      r('Schuler period', schulerMin().toFixed(1) + ' min') + r('Transport rate at 460 kt', transportRate(ROUTE.gs).toFixed(1) + '°/h') + r('MIX IRS at the gate', nm(mixErr(ROUTE.hours, errK()).r)));
  }
}

/* ---------- Zeitleiste ---------- */
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; if (S.play && S.place === 'globe' && S.ft >= ROUTE.hours - 1e-3) S.ft = 0; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
const gateMax = () => { const m = alignMin(apt().lat); return AL.mode === 'att' ? 60 : m === null ? 180 : Math.ceil(m * 60 * 1.12); };
$('#rateBtn').addEventListener('click', () => {
  if (S.place === 'gate') { const R = [10, 30, 60], i = R.indexOf(S.arate); S.arate = R[(i + 1) % R.length]; }
  else if (S.place === 'globe') { const R = [300, 600, 1200], i = R.indexOf(S.frate); S.frate = R[(i + 1) % R.length]; }
  else { const R = [5, 20, 60], i = R.indexOf(S.rate); S.rate = R[(i + 1) % R.length]; if (S.mot === 'still') S.mot = 'yaw'; }
  syncUi();
});
$('#tSl').addEventListener('input', e => { const v = +e.target.value; if (S.place === 'gate') { S.at = v; S.moved = 0; } else if (S.place === 'globe') S.ft = v; changed(); });
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
});
function timebar() {
  const sl = $('#tSl'), out = $('#tOut'), rb = $('#rateBtn'), un = S.place === 'unit';
  sl.hidden = out.hidden = un; rb.hidden = false;
  if (S.place === 'gate') { const mx = gateMax(); if (+sl.max !== mx) { sl.max = mx; sl.step = 1; } sl.value = Math.min(S.at, mx); setOut('#tOut', ms(S.at)); setOut('#rateBtn', '×' + S.arate); }
  else if (S.place === 'globe') { const mx = Math.round(ROUTE.hours * 100) / 100; if (+sl.max !== mx) { sl.max = mx; sl.step = 0.01; } sl.value = S.ft; setOut('#tOut', hm(S.ft)); setOut('#rateBtn', '×' + S.frate); }
  else setOut('#rateBtn', S.rate < 0.1 ? S.rate.toFixed(2) + '°/s' : Math.round(S.rate) + '°/s');
}

function syncUi() {
  buildInst();
  $$('#placeSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.place));
  $('#secUnit').hidden = S.place !== 'unit'; $('#secGate').hidden = S.place !== 'gate'; $('#secFlight').hidden = S.place !== 'globe';
  $$('#motPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.mot));
  $('#rateSl').value = slFromRate(S.rate); setOut('#rateOut', S.rate < 0.1 ? S.rate.toFixed(2) + '°/s · ' + Math.round(S.rate * 3600) + '°/h' : S.rate + '°/s');
  $$('#aptPick [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.apt));
  $$('#irSeg [data-m]').forEach(b => b.setAttribute('aria-pressed', S.ir.every(m => m === b.dataset.m)));
  $$('#arateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.arate));
  $$('#errSeg [data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === S.err));
  $$('#exagSeg [data-x]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.x === S.exag));
  $$('#frateSeg [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.frate));
  for (const [id, k] of SW) $(id).checked = !!S[k];
  $('#irsBtn').checked = S.show.some(Boolean);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.place === 'unit' ? 'ADIRU on the bench' : S.place === 'gate' ? 'A321neo at the gate' : 'A321neo LR · ZRH – JFK');
  document.body.classList.toggle('quiz-on', !!S.quiz && !QZ.answered);
  timebar(); legend(); exploreTables();
  if (LES) LES.refresh();
  changed();
}
function legend() {
  const lg = $('#legend'); let h = '';
  if (S.place === 'gate' && (AR_E.visible || S.er)) h = `<span><i style="--c:#d6246e"></i>Earth rate 15°/h</span><span><i style="--c:#f2a516"></i>Horizontal: north</span><span><i style="--c:#0f9fb0"></i>Vertical</span><span><i style="--c:#334155"></i>Gravity</span>`;
  if (S.place === 'unit' && S.axes) h = `<span><i style="--c:#e0364b"></i>Roll axis</span><span><i style="--c:#16a34a"></i>Pitch axis</span><span><i style="--c:#1d6fe0"></i>Yaw axis</span>`;
  lg.hidden = !h; if (lg._h !== h) { lg._h = h; lg.innerHTML = h; }
}
function buildInfo() {
  const sp = [['Earth rate', '15.04°/h'], ['Horizontal part', '15 × cos lat'], ['Vertical part', '15 × sin lat'], ['Alignment', '≈ 10 min (5–17)'], ['No alignment', 'above ≈ 78°'],
    ['Schuler period', '84.4 min'], ['Typical drift', '≈ 1 NM/h'], ['Transport rate', 'GS / R'], ['RLG output', 'rate (Sagnac)'], ['ATT mode', 'attitude only']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  sizeInst(); dirty = true;
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }
function syncUiSoon() { setTimeout(syncUi, 0); }
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.place === 'unit') unitStep(S.play ? dt : 0);
  else if (S.place === 'gate') { if (S.play && S.at >= gateMax()) S.at = gateMax(); gateStep(S.play ? dt : 0); }
  else {
    if (S.play) { S.ft += dt * S.frate / 3600; if (S.ft >= ROUTE.hours) { S.ft = ROUTE.hours; S.play = false; syncUi(); } }
    flightUpdate(); satStep(); iconScale();
  }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { followCam(); controls.update(); }
  if (now - lastUi > 150) {
    lastUi = now;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    timebar(); updCall();
    if (!$('[data-panel=explore]').hidden) exploreTables();
    if (LES && LES.current >= 0) lesAfter();
  }
  drawInst(now);
  renderer.render(scene, camera); updLabels();
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); syncUi(); } changed(); }, onLayout: resize });
if (LES.current < 0) setPlace('unit', 'all');
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
