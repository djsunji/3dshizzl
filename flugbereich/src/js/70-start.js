// Start: Teil wählen, Kameras, Beschriftungen, Anzeigen (oben rechts, Ansage, Menü), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Beschriftungen im Bild ---------- */
const tip = a => { a.updateWorldMatrix(true, false); const p = V(0, 0, 0); a.userData.hd.getWorldPosition(p); return p; };
const lbLift = label('Lift', '', '#1d6fe0', () => tip(liftR), () => liftR.visible && S.mode !== 'spin', 3);
const lbW = label('Weight', '', '#334155', () => tip(weightA), () => S.mode !== 'spin', 4);
const lbGust = label('Gust', '', '#d48806', () => V(F.x0 + F.L / 2, 38, 0), () => S.mode === 'gust' && !!F, 3);
const lbDown = label('Down-going wing', 'higher angle of attack', '#e8590c', () => { windL.updateWorldMatrix(true, false); return windL.getWorldPosition(V(0, 0, 0)); }, () => windL.visible, 2);

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  vn: [['side', 'From the side', 'Side'], ['chase', 'From behind', 'Behind'], ['chart', 'The board', 'Board']],
  gust: [['side', 'From the side', 'Side'], ['chase', 'From behind', 'Behind'], ['chart', 'The board', 'Board']],
  turn: [['chase', 'From behind', 'Behind'], ['front', 'From the front', 'Front'], ['above', 'From above', 'Above']],
  spin: [['chase', 'Follow', 'Follow'], ['side', 'From the side', 'Side'], ['above', 'From above', 'Above']],
};
let uiDirty = true, lastPanel = 0;
function setMode(m, view) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode) S.t = 0;
  const L = MODE_VIEWS[S.mode], v = view && L.some(x => x[0] === view) ? view : prev === S.mode && L.some(x => x[0] === S.view) ? S.view : L[0][0];
  refresh(); buildViews(); go(v);
}
function refresh() { recompute(); visibility(); changed(); }
function visibility() {
  const lg = $('#legend'), m = S.mode;
  lg.hidden = false;
  lg.innerHTML = m === 'spin' ? `<span><i style="--c:#d6246e"></i>Flight path</span><span><i style="--c:#e8590c"></i>Airflow at the wingtips</span>`
    : `<span><i style="--c:#1d6fe0"></i>Lift, each wing</span><span><i style="--c:#334155"></i>Weight (1 g)</span><span><i style="--c:#d6246e"></i>Flight path</span>` + (m === 'gust' ? `<span><i style="--c:#d48806"></i>Gust</span>` : '');
}
function setTime(t) { S.t = clamp(t, 0, F ? F.dur : 0); pathT = -1; resetPeaks(); changed(); if (F) placeBoard(cur(), true); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; boardDirty = true; }
let nHi = 1, nLo = 1;
function resetPeaks() { nHi = nLo = 1; if (!F) return; const k = Math.floor(S.t / DT); for (let i = 0; i <= k && i < F.pts.length; i++) { nHi = Math.max(nHi, F.pts[i].n); nLo = Math.min(nLo, F.pts[i].n); } }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Anker: wohin die Kamera mitgeht. full: Ort und Kurs, pos: Ort, y: nur die Höhe, none: fest
function anchor(fol, p) { return fol === 'full' || fol === 'pos' ? V(p.x, p.y, p.z) : fol === 'y' ? V(0, p.y, 0) : V(0, 0, 0); }
// Lage der Kamera relativ zum Anker
function camPose(id) {
  const p = cur(), f = Math.max(phone() ? 1.3 : 1, 1.2 / Math.max(0.5, camera.aspect));
  const far = (t, c, fol) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)), fol });
  const m = S.mode;
  if (m === 'vn' || m === 'gust') {
    if (id === 'chase') return far(V(5, 0.5, 0), V(-22, 6, 11), 'pos');
    if (id === 'chart') return far(V(-22, 20, -90), V(-26, 17, 16), 'pos');
    const sx = lerp(-11, -6, clamp((camera.aspect - 0.9) / 0.6, 0, 1));    // schmal: Tafel mehr in die Mitte
    return far(V(sx, 7, -20), V(sx - 6, 3, 33), 'pos');
  }
  if (m === 'turn') {
    if (id === 'above') { const r = F.T.r, c = V(F.cx, 0, F.cz); return { t: c.clone(), p: c.clone().add(V(-r * 0.2, Math.max(260, r * 2.6) * f, r * 0.9 * f)), fol: 'none' }; }
    const d = V(Math.cos(p.psi), 0, Math.sin(p.psi)), rt = V(-Math.sin(p.psi), 0, Math.cos(p.psi));
    if (id === 'front') return far(d.clone().multiplyScalar(2), d.clone().multiplyScalar(19).add(V(0, 1.5, 0)).addScaledVector(rt, -5), 'full');
    return far(d.clone().multiplyScalar(3).add(V(0, 0.8, 0)), d.clone().multiplyScalar(-24).add(V(0, 3.2, 0)).addScaledVector(rt, -3), 'full');
  }
  // Trudeln
  const c = V(F.cx, 0, F.cz);
  if (id === 'side') return { t: V(c.x, -6, c.z), p: V(c.x - 22 * f, 4, c.z + 72 * f), fol: 'y' };
  if (id === 'above') return { t: V(c.x, -4, c.z), p: V(c.x - 8, 95 * f, c.z + 22 * f), fol: 'y' };
  return far(V(0, -2, 0), V(-24, 12, 20), 'pos');
}
let tw = null, FOL = 'pos', lastA = V(0, 0, 0), lastPsi = 0;
function go(id, instant) {
  S.view = id;
  const c = camPose(id), p = cur(), A = anchor(c.fol, p);
  FOL = c.fol; lastA.copy(A); lastPsi = p.psi;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(A).add(c.p); controls.target.copy(A).add(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone().sub(A), t0: controls.target.clone().sub(A), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}
// Kamera mit dem Flugzeug mitführen
function follow(p) {
  const A = anchor(FOL, p), d = A.clone().sub(lastA);
  if (tw) { lastA.copy(A); lastPsi = p.psi; return A; }
  controls.target.add(d); camera.position.add(d);
  if (FOL === 'full') { const dp = p.psi - lastPsi; if (Math.abs(dp) > 1e-6 && Math.abs(dp) < 1) { const o = camera.position.clone().sub(controls.target).applyAxisAngle(V(0, 1, 0), -dp); camera.position.copy(controls.target).add(o); } }
  lastA.copy(A); lastPsi = p.psi; return A;
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
const ALT0 = 5000;
function hudHtml(p) {
  const st = p.warn === 'stall', lm = p.warn === 'limit' || p.warn === 'ult';
  if (S.mode === 'spin') {
    const P = F.pts, i = Math.max(0, Math.floor(p.t / DT) - 10), q = P[i], vs = i < Math.floor(p.t / DT) ? (p.y - q.y) / (p.t - q.t) : 0;
    const rot = Math.abs(p.om || 0) / DEG;
    return row('Airspeed', ktS(p.v)) + row('Sink rate', vs < -0.5 ? fmt(-vs / FT * 60 / 100) * 100 + ' ft/min' : 'level', vs < -15 ? 'bad' : 'ok') +
      row('Rotation', rot > 20 ? (360 / rot).toFixed(1) + ' s per turn' : '—', 0, 1) + row('Height lost', fmt(Math.max(0, -p.y / FT / 10) * 10) + ' ft', 0, 1) + row('Wing', st ? 'stalled' : 'flying', st ? 'bad' : 'ok');
  }
  if (S.mode === 'turn') {
    const T = F.T;
    return row('Bank', Math.round(Math.abs(p.ph) / DEG) + '°') + row('Load factor', n2(p.n) + ' g', st ? 'bad' : lm ? 'bad' : 'ok') + row('Stall speed now', ktS(vs(S.m) * Math.sqrt(Math.max(1, p.n))), st ? 'bad' : 'ok') +
      row('Radius · rate', fmt(T.r) + ' m · ' + T.rate.toFixed(1) + '°/s', 0, 1);
  }
  const L = nLim(p.v, optsOf());
  return row('Speed', ktS(p.v) + (p.v > AC.vne ? ' > VNE' : '')) + row('Load factor', n2(p.n) + ' g', st || lm ? 'bad' : 'ok') +
    row('Wing gives at most', n2(nMax(p.v, S.m, optsOf().flaps)) + ' g', 0, 1) + row('Limit', '+' + L.p.toFixed(1) + ' / ' + n2(L.n) + ' g', 0, 1) +
    row('State', st ? 'stalled' : p.warn === 'ult' ? 'over ultimate load' : p.warn === 'limit' ? 'over limit load' : 'within limits', st || lm ? 'bad' : 'ok');
}
const callEl = $('#call');
function updCall(p) {
  let k = null;
  if (S.mode === 'spin') { const e = [...F.EV].reverse().find(e => p.t >= e[0]); if (e) k = { k: e[1] === 'dev' || e[1] === 'incip' || e[1] === 'stall' || e[1] === 'spir' ? 'red' : e[1] === 'rec' || e[1] === 'pull' || e[1] === 'dive' ? 'amber' : e[1] === 'lvl' ? 'green' : 'blue', s: F.spiral ? 'Spiral dive' : 'Spin', b: e[2] }; }
  else if (p.warn === 'stall') k = { k: 'violet', s: 'Stall', b: S.mode === 'turn' ? 'Stall: VS in this turn ' + ktS(vs(S.m) * Math.sqrt(F.T.n)) + ', flying ' + ktS(S.tV) : 'Stall: the wing gives only ' + n2(nMax(p.v, S.m, optsOf().flaps)) + ' g at ' + ktS(p.v) };
  else if (p.warn === 'ult') k = { k: 'red', s: 'Over ultimate load', b: n2(p.n) + ' g: over ultimate load, the structure may fail' };
  else if (p.warn === 'limit') k = { k: 'amber', s: 'Over limit load', b: n2(p.n) + ' g: over limit load, may bend for good' };
  else if (S.mode === 'turn') k = p.k === 'turn' ? { k: 'green', s: 'Level turn', b: 'Level turn, ' + Math.round(S.bank) + '° bank · ' + n2(F.T.n) + ' g' } : p.k === 'roll' ? { k: 'blue', s: 'Rolling in', b: 'Rolling in: pull to hold the height' } : null;
  else if (S.mode === 'gust') k = p.k === 'in' ? { k: 'amber', s: S.down ? 'Down gust' : 'Up gust', b: (S.down ? 'Down gust ' : 'Up gust ') + S.ude + ' ft/s · ' + n2(p.n) + ' g' } : null;
  else if (p.k === 'hold' || p.k === 'ramp') k = { k: 'green', s: S.n >= 1 ? 'Pull' : 'Push', b: (S.n >= 1 ? 'Pull: ' : 'Push: ') + n2(p.n) + ' g at ' + ktS(p.v) };
  const key = k ? k.k + k.s + k.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}

/* ---------- Menü ---------- */
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
function verdict(sel, zoneK, title, text) {
  const v = $(sel); v.style.setProperty('--c', ZC[zoneK] || ZC.ok);
  setOut(sel, `<b>${title}</b>${text}`);
}
function envPanel() {
  const o = optsOf(), r = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`;
  const tg = target(), z = tg.zone, L = nLim(tg.V, o);
  let h = r('Stall speed (1 g) at ' + fmt(S.m) + ' kg', ktS(vs(S.m, o.flaps)));
  h += r('Manoeuvring speed VA', ktS(vs(S.m, o.flaps) * Math.sqrt(lim(S.cat, o.flaps).np)));
  h += r('Most the wing gives at ' + ktS(tg.V), n2(nMax(tg.V, S.m, o.flaps)) + ' g');
  h += r('Limit · ultimate', '+' + L.p.toFixed(1) + ' / ' + n2(L.n) + ' · +' + (L.p * ULT).toFixed(1) + ' g');
  if (S.mode === 'gust') h += r(S.ude + ' ft/s gust at ' + ktS(S.gV), (S.down ? '−' : '+') + gust(S.gV, S.ude, S.m).toFixed(2) + ' g → ' + n2(F.peak) + ' g', z === 'ok' ? '' : 'bad');
  setOut('#vnTbl', h);
  const what = S.mode === 'gust' ? `A ${S.ude} ft/s ${S.down ? 'downward' : 'upward'} gust at ${ktS(S.gV)} gives ${n2(F.peak)} g. ` : `${n2(S.n)} g at ${ktS(S.V)}. `;
  const why = { ok: 'The point lies inside the envelope.', stall: 'The wing stalls before it gets there' + (S.mode === 'gust' ? ': the gust stalls the aircraft for a moment.' : '.'), limit: 'Between limit and ultimate load: the structure may be bent for good.', ult: 'Beyond the ultimate load: the structure may break.', vd: 'Beyond VD: flutter and structural failure.', vfe: 'Above VFE with flaps extended.' }[z];
  verdict('#vnVerdict', z, ZN[z], what + why);
}
function turnPanel() {
  const T = F.T, r = (a, b, c) => `<tr><td>${a}</td><td${c ? ` class="${c}"` : ''}>${b}</td></tr>`, mb = maxBank(S.tV, S.m, S.cat);
  setOut('#tTbl', r('Load factor', n2(T.n) + ' g') + r('Stall speed in this turn', ktS(T.vsT) + ' (+' + Math.round((Math.sqrt(T.n) - 1) * 100) + ' %)', T.stall ? 'bad' : '') + r('Radius', fmt(T.r) + ' m') +
    r('Rate · 360° takes', T.rate.toFixed(1) + '°/s · ' + Math.round(T.t360) + ' s') + r('Steepest level turn at ' + ktS(S.tV), Math.floor(mb) + '° (' + (nMax(S.tV, S.m) < lim(S.cat).np ? 'stall' : 'limit load') + ')'));
  const z = F.zone;
  verdict('#tVerdict', z, z === 'stall' ? 'The wing stalls in this turn' : z === 'ok' ? 'The turn holds' : ZN[z], z === 'stall' ? `${Math.round(S.bank)}° needs ${n2(T.n)} g, so the stall speed rises to ${ktS(T.vsT)}: more than the ${ktS(S.tV)} flown.` : `${Math.round(S.bank)}° bank needs ${n2(T.n)} g.`);
  drawTurnChart($('#tCv').getContext('2d'), 640, 340, S.bank, S.tV, S.m, S.cat, isDark());
}
function spinPanel() {
  const p = cur();
  $$('#evList .ev').forEach((b, i) => { const e = F.EV[i], nx = F.EV[i + 1]; b.classList.toggle('now', !!e && p.t >= e[0] && (!nx || p.t < nx[0])); });
}
function buildSpinUi() {
  const ev = $('#evList'); if (ev._k === S.spin + (F && F.spiral)) return; ev._k = S.spin + (F && F.spiral);
  ev.innerHTML = F.EV.map(e => `<button type="button" class="ev" data-t="${e[0]}"><span>${e[0].toFixed(0)} s</span><b>${e[2]}</b><small>${e[3]}</small></button>`).join('');
  ev.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
$('#spinPick').innerHTML = [['spin', 'Spin', 'Stall plus yaw, recovery PARE', '#e0364b'], ['spiral', 'Spiral dive', 'Steep bank, speed builds up', '#e8590c']].map(([k, n, s, c]) => `<button type="button" data-s="${k}" style="--c:${c}"><i></i><b>${n}</b><small>${s}</small></button>`).join('');
$('#spTbl').innerHTML = [['', 'Spin', 'Spiral'], ['Wing', 'stalled', 'flying'], ['Airspeed', 'low, steady', 'high, rising'], ['Load factor', 'about 1 g', 'high, rising'], ['Recovery', 'PARE', 'idle, wings level, pull']].map((r, i) => i ? `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>` : `<tr><td></td><td><b>${r[1]}</b></td><td><b>${r[2]}</b></td></tr>`).join('');
const GVP = () => [['va', 'VA', va(S.m, S.cat)], ['vno', 'VNO', AC.vno], ['vne', 'VNE', AC.vne], ['slow', 'Slow', 70]];
$('#gvPick').innerHTML = [['va', 'VA', '#1d6fe0'], ['vno', 'VNO', '#16a34a'], ['vne', 'VNE', '#e0364b'], ['slow', 'Slow', '#7c3aed']].map(([k, n, c]) => `<button type="button" data-k="${k}" style="--c:${c}">${n}<small></small></button>`).join('');
$('#udePick').innerHTML = [[25, 'Design at VD'], [50, 'Design at VC'], [66, 'Severe']].map(([u, s]) => `<button type="button" data-u="${u}">${u} ft/s<small>${s}</small></button>`).join('');
$('#bankPick').innerHTML = [15, 30, 45, 60, 75].map(b => `<button type="button" data-b="${b}">${b}°<small>${n2(1 / Math.cos(b * DEG))} g</small></button>`).join('');

/* ---------- Bedienung ---------- */
function again() { refresh(); setTime(0); S.play = true; syncUi(); }
const sl = (id, k, mode) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (mode && S.mode !== mode) { S.mode = mode; setMode(mode); } again(); });
sl('#vSl', 'V', 'vn'); sl('#nSl', 'n', 'vn'); sl('#gvSl', 'gV', 'gust'); sl('#bSl', 'bank', 'turn'); sl('#tvSl', 'tV', 'turn'); sl('#mSl', 'm');
$('#flapBtn').addEventListener('change', e => { S.flaps = e.target.checked; if (S.flaps) { S.V = Math.min(S.V, AC.vfe); S.n = Math.min(S.n, 2); } if (S.mode !== 'vn') setMode('vn'); again(); });
$('#downBtn').addEventListener('change', e => { S.down = e.target.checked; if (S.mode !== 'gust') setMode('gust'); again(); });
$$('#kindSeg [data-k]').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.k); setTime(0); S.play = true; syncUi(); }));
$$('#catSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.cat = b.dataset.c; again(); }));
$$('#gvPick [data-k]').forEach(b => b.addEventListener('click', () => { S.gV = Math.round(GVP().find(x => x[0] === b.dataset.k)[2]); if (S.mode !== 'gust') setMode('gust'); again(); }));
$$('#udePick [data-u]').forEach(b => b.addEventListener('click', () => { S.ude = +b.dataset.u; if (S.mode !== 'gust') setMode('gust'); again(); }));
$$('#bankPick [data-b]').forEach(b => b.addEventListener('click', () => { S.bank = +b.dataset.b; if (S.mode !== 'turn') setMode('turn'); again(); }));
$$('#spinPick [data-s]').forEach(b => b.addEventListener('click', () => act('spin:' + b.dataset.s)));
// Tippen ins Diagramm: Fahrt und Lastvielfaches (bei der Böe nur die Fahrt)
$('#vnCv').addEventListener('click', e => {
  const c = e.currentTarget, r = c.getBoundingClientRect(), M = vnMap(c.width, c.height, false);
  const px = (e.clientX - r.left) * c.width / r.width, py = (e.clientY - r.top) * c.height / r.height;
  const v = clamp(Math.round(M.iv(px)), 40, 190), n = clamp(Math.round(M.inn(py) * 10) / 10, -3, 7);
  if (S.mode === 'gust') S.gV = clamp(v, 50, 185); else { S.V = v; S.n = n; if (S.flaps) S.V = Math.min(S.V, 120); }
  again();
});
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= F.dur - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  const env = S.mode === 'vn' || S.mode === 'gust';
  $$('#kindSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === (S.mode === 'gust' ? 'gust' : 'vn')));
  $('#boxMan').hidden = S.mode === 'gust'; $('#boxGust').hidden = S.mode !== 'gust';
  $('#vSl').value = S.V; setOut('#vOut', ktS(S.V)); $('#nSl').value = S.n; setOut('#nOut', n2(S.n) + ' g'); $('#flapBtn').checked = S.flaps;
  $('#gvSl').value = S.gV; setOut('#gvOut', ktS(S.gV)); $('#downBtn').checked = S.down;
  const gp = GVP(); $$('#gvPick [data-k]').forEach(b => { const x = gp.find(q => q[0] === b.dataset.k); b.querySelector('small').textContent = Math.round(x[2]) + ' kt'; b.setAttribute('aria-pressed', Math.round(x[2]) === S.gV); });
  $$('#udePick [data-u]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.u === S.ude));
  $$('#catSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cat));
  $('#mSl').value = S.m; setOut('#mOut', fmt(S.m) + ' kg · ' + fmt(S.m / 0.45359 / 10) * 10 + ' lb');
  $('#bSl').value = S.bank; setOut('#bOut', Math.round(S.bank) + '°'); $('#tvSl').value = S.tV; setOut('#tvOut', ktS(S.tV));
  $$('#bankPick [data-b]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.b === S.bank));
  $$('#spinPick [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.spin));
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = F ? F.dur : 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', 'Cessna 172 · ' + MODE_N[S.mode] + (env ? ' · ' + CATS[S.cat].n : ''));
  if (S.mode === 'spin') buildSpinUi();
  if (LES) LES.refresh();
  visibility(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Load factor', 'n = lift ÷ weight'], ['Level turn', 'n = 1 ÷ cos bank'], ['Stall speed at n', 'VS × √n'], ['Manoeuvring speed', 'VA = VS × √n limit'], ['Normal · utility', '+3.8/−1.52 · +4.4/−1.76 g'],
    ['Aerobatic · CS-25', '+6/−3 · +2.5/−1 g'], ['Flaps extended', '+2.0 g'], ['Ultimate load', '1.5 × limit'], ['Design gusts (CS-23)', '50 ft/s at VC, 25 at VD'], ['VNE', '0.9 × VD'], ['Spin recovery', 'PARE']];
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
let last = performance.now(), lastUi = 0, endHold = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 300 : 700)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('env') && (S.mode === 'vn' || S.mode === 'gust')) { const p = cur(); drawVn($('#vnCv').getContext('2d'), 640, 470, optsOf(), Object.assign({}, target(), { V: target().V }), trailNow(), { dark: isDark(), gust: S.mode === 'gust', ude: S.ude }); envPanel(); }
  if (vis('turn') && S.mode === 'turn') turnPanel();
  if (vis('spin') && S.mode === 'spin') spinPanel();
}
const gCv = $('#gCv'), gG = gCv.getContext('2d');
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) {
    S.t = Math.min(F.dur, S.t + dt);
    if (S.t >= F.dur) {
      if (S.mode === 'vn' || S.mode === 'gust') { endHold += dt; if (endHold > 1.2) { endHold = 0; setTime(0); } }
      else { S.play = false; syncUi(); }
    }
    uiDirty = true;
  }
  const p = cur();
  nHi = Math.max(nHi, p.n); nLo = Math.min(nLo, p.n);
  const sc = S.mode === 'turn' && S.view === 'above' ? Math.max(1, F.T.r / 45) : 1;
  ACG.scale.setScalar(lerp(ACG.scale.x, sc, 1 - Math.exp(-dt * 4)));
  placeAC(p, dt); updPath(F, S.t); placeBoard(p, false, dt);
  if (boardDirty || Math.abs(boardT - S.t) > 0.06) drawBoard();
  const A = follow(p);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e).add(A); controls.target.lerpVectors(tw.t0, tw.t1, e).add(A);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  const dist = camera.position.distanceTo(controls.target), nr = clamp(dist * 0.02, 0.1, 30);
  if (Math.abs(camera.near - nr) > nr * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); }
  keyL.position.copy(SUN).multiplyScalar(200).add(controls.target); keyL.target.position.copy(controls.target);
  CLOUDS.sort(camera);
  if (now - lastUi > 150 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(p); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    drawGmeter(gG, gCv.width, gCv.height, p.n, nHi, nLo, S.mode === 'spin' || S.mode === 'turn' ? { p: lim(S.cat).np, n: lim(S.cat).nn } : nLim(p.v, optsOf()), isDark());
    setOut('#hudCap', S.mode === 'turn' ? 'n = 1 ÷ cos bank · VS × √n' : S.mode === 'spin' ? 'Pink needles: highest and lowest g so far' : S.mode === 'gust' ? 'Δn grows with speed and gust strength' : 'Lift arrows: 1 g each = half the weight');
    setOut('#tOut', S.t.toFixed(1) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    setLabel(lbLift, 'Lift', n2(p.n) + ' × weight'); setLabel(lbGust, S.down ? 'Down gust' : 'Up gust', S.ude + ' ft/s');
    if (LES && LES.current >= 0) lesAfter();
  }
  drawPanels(now);
  renderer.render(scene, camera); updLabels();
  updCall(p);
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { env: null, turn: 'turn', spin: 'spin' };
buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { let m = TAB_MODE[n]; if (n === 'env' && S.mode !== 'vn' && S.mode !== 'gust') m = 'vn'; if (m && m !== S.mode) { setMode(m); setTime(0); S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('vn', 'side'); go('side', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
