// Start: Teil wählen, Kameras, Beschriftungen, Ansage, Menü, Bedienung, hell/dunkel, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, camReset = true, PSIC = 0, lastRun = 'pulse';

/* ---------- Teil und Kameras ---------- */
const VIEWS = {
  fly: [['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['ahead', 'From ahead', 'Ahead'], ['surf', 'Controls', 'Tail']],
  cmp: [['behind', 'From behind', 'Behind'], ['side', 'From the side', 'Side'], ['ahead', 'From ahead', 'Ahead']],
};
function setMode(m, view) {
  S.mode = m; const L = VIEWS[m]; buildViews();
  if (m === 'cmp') { S.fails = {}; if (!PL[1]) { plane(1); plane(2); } }
  PL.forEach((P, i) => { if (i && m === 'fly') { P.g.visible = false; P.trail.visible = false; } });
  reset(); go(view && L.some(x => x[0] === view) ? view : L.some(x => x[0] === S.view) ? S.view : L[0][0]);
}
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Lage relativ zum Flugzeug; x zeigt in Flugrichtung der Kamera (dreht mit dem Kurs mit)
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, c) => ({ t, p: t.clone().add(c.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'cmp') {
    if (id === 'side') return far(V(0, -2, 0), V(-22, 20, 205));
    if (id === 'ahead') return far(V(0, -2, 0), V(168, 26, -34));
    return far(V(0, -1, 0), V(-176, 38, 0));
  }
  if (id === 'side') return far(V(-1, 0, 0), V(-14, 7, 92));
  if (id === 'ahead') return far(V(0, 0, 0), V(74, 9, 40));
  if (id === 'surf') return far(V(-10, 0.5, 0), V(-52, 23, -22));
  return far(V(0, 1, 0), V(-88, 19, 0));
}
// Bild verschieben, damit das Flugzeug zwischen Sidestick (unten links) und PFD (oben rechts) frei steht. Anteile der Bildgrösse:
// x nach links, y nach oben
const SHIFT = { behind: [0.04, 0.03], side: [0.08, 0.08], ahead: [0.04, 0.05], surf: [0.05, 0.02] }, SHIFTP = { behind: [0.13, 0.06], side: [0.13, 0.09], ahead: [0.13, 0.06], surf: [0.12, 0.06] }, SHIFTCP = { behind: [-0.06, -0.06], side: [-0.03, -0.09], ahead: [0, -0.06] }, SHIFTC = { behind: [-0.05, 0], side: [-0.02, -0.03], ahead: [0, 0] };
let shX = 0, shY = 0;
function shiftView(dt) {
  const quiz = document.body.classList.contains('rl-quiz'), ph = phone(), q = (S.mode === 'cmp' ? (ph ? SHIFTCP : SHIFTC) : ph ? SHIFTP : SHIFT)[S.view] || [0, 0], k = quiz && ph ? 0.6 : 1, e = 1 - Math.exp(-dt / 0.25);
  shX += (q[0] * k - shX) * e; shY += (q[1] * k - shY) * e; const w = stage.clientWidth, h = stage.clientHeight;
  if (w && h) camera.setViewOffset(w, h, shX * w, shY * h, w, h);
}
let tw = null;
function rotY(v, a) { return v.applyAxisAngle(YUP, a); }
function go(id, instant) {
  S.view = id; const c = camPose(id); rotY(c.p, -PSIC); rotY(c.t, -PSIC);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (LES) LES.refresh();
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 900 };
}
function turnCam(d) { if (Math.abs(d) < 1e-7) return; rotY(camera.position, -d); rotY(controls.target, -d); if (tw) [tw.p0, tw.t0, tw.p1, tw.t1].forEach(v => rotY(v, -d)); }

/* ---------- Flugzeuge aufstellen ---------- */
const SLOT = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
const trackOf = s => Math.hypot(s.v[0], s.v[2]) > 25 ? Math.atan2(s.v[2], s.v[0]) : (s.trk || 0);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function placeAll(dt) {
  const s = cur();
  if (S.mode === 'fly') {
    const P = plane(0), tr = trackOf(s); s.trk = tr;
    if (camReset) { turnCam(-PSIC); PSIC = 0; camReset = false; }
    const d = wrap(tr - PSIC) * (1 - Math.exp(-dt / 0.35)); PSIC += d; turnCam(d);
    WPOS.set(s.pos[0], s.pos[1], s.pos[2]); placePlane(P, s, 0, 0, 0); tint(P, s.act, S.view === 'surf'); placeTrail(P, s, '#d6246e', V(0, 0, 0));
    placeArrows(s, S.view === 'side' || S.view === 'behind' && S.arrowsB); placeWorld(!!s.runway);
    return;
  }
  camReset = false; if (PSIC) { turnCam(-PSIC); PSIC = 0; }
  ARR.visible = false; const n = SIMS[0], mid = SIMS.reduce((a, q) => a + q.pos[1], 0) / 3;
  WPOS.set(n.dist, mid, 0);
  SIMS.forEach((q, i) => {
    const P = plane(i), k = i - 1, side = S.view === 'side', tx = side ? -k * 62 : 0, tz = side ? k * 8 : k * 50, y = 24 * Math.tanh((q.pos[1] - mid) / 160), e = 1 - Math.exp(-dt / 0.4);
    SLOT[i].x += (tx - SLOT[i].x) * e; SLOT[i].z += (tz - SLOT[i].z) * e; SLOT[i].y = y; const tr = trackOf(q); q.trk = tr;
    placePlane(P, q, SLOT[i].x, y, SLOT[i].z, tr); tint(P, q.act, false); placeTrail(P, q, LAWC[CMP_LAWS[i]], SLOT[i], true);
  });
  placeWorld(false);
}

/* ---------- Beschriftungen ---------- */
const lw = (P, x, y, z) => P.A.root.localToWorld(V(x, y, z));      // Punkt im Modell (Station, Höhe, links +)
label('Load factor', '', '#1d6fe0', () => tipN, () => ARR.visible, 2); const lbN = LB[0];
label('Weight', '1 g', '#334155', () => tipW, () => ARR.visible, 4);
const surfL = (t, k, x, y, z, pr) => { const o = label(t, '', C.green, () => lw(PL[0], x, y, z), () => S.mode === 'fly' && S.view === 'surf' && !!PL[0], pr); o.k = k; return o; };
const LSURF = [surfL('Elevator', ['elevL', 'elevR'], 42.9, 1.6, 4.2, 1), surfL('Stabiliser', ['ths'], 39.4, 1.4, -3.4, 2), surfL('Aileron', ['ailL', 'ailR'], 25.9, 0.6, 14.4, 2), surfL('Spoilers', ['sp2', 'sp3', 'sp4', 'sp5'], 23.4, 0.5, 9, 3), surfL('Rudder', ['rud'], 43.4, 5, 0, 4)];
const LCMP = CMP_LAWS.map((l, i) => { const o = label(LAWS[l], '', LAWC[l], () => SLOT[i].clone().add(V(0, 9.5, 0)), () => S.mode === 'cmp', 1); o.d.setAttribute('data-ar-keep', ''); return o; });
function updTexts(s) {
  setLabel(lbN, 'Load factor', gS(s.ground ? 1 : s.n));
  const T_ = { elevL: degS(s.de, 0) + (s.de > 0.01 ? ' up' : s.de < -0.01 ? ' down' : ''), ths: Math.abs(s.ih).toFixed(1) + '° ' + (s.ih < -0.05 ? 'nose down' : 'nose up'), ailL: '', sp2: '', rud: '' };
  for (const o of LSURF) { const lost = o.k.filter(k => s.act[k] === false).length; o.d.style.setProperty('--c', lost ? LAWC.direct : C.green); setLabel(o, o.txt, lost === o.k.length ? 'lost' : lost ? 'partly lost' : T_[o.k[0]]); }
  if (S.mode === 'cmp') LCMP.forEach((o, i) => { const q = SIMS[i]; setLabel(o, LAWS[CMP_LAWS[i]], q.stall ? 'stalled' : gS(q.n) + ' · ' + degS(q.th)); });
}

/* ---------- Ansage oben links: was die Computer gerade tun ---------- */
const callEl = $('#call');
function callOf(s) {
  const L = s.L;
  if (endMsg) return ['amber', 'Again', endMsg];
  if (S.mode === 'cmp') return null;
  if (s.runway) {
    if (s.ground) return [s.td > 420 ? 'red' : 'green', 'Ground mode', 'Touchdown at ' + fmt(Math.round(s.td / 10) * 10) + ' ft/min' + (s.td > 420 ? ': hard' : '')];
    if (L !== 'normal') return ['red', LAWS[L], 'Direct law: no flare mode'];
    return s.flare ? ['blue', 'Flare mode', s.flare.t30 !== null ? 'Flare mode: nose comes down' : 'Flare mode: attitude memorised'] : ['green', 'Flight mode', 'Flight mode · ' + fmt(Math.max(0, s.ra / FT / 5) ) * 5 + ' ft'];
  }
  if (s.stall) return ['red', 'Stall', 'The wing is stalled'];
  if (s.afloor && L === 'normal') return ['amber', 'Alpha floor', 'Alpha floor: TOGA thrust'];
  if (s.aoaP) return ['green', 'Protection', 'High angle of attack protection'];
  if (s.hsOn) return ['green', 'Protection', 'High speed protection: nose up'];
  if (s.attP) return ['green', 'Protection', 'Pitch limit ' + (s.attP === 'up' ? Math.round(CF[s.conf].th) + '° up' : '15° down')];
  if (s.sw) return ['red', 'Warning', 'Stall warning'];
  if (L === 'abn') return ['violet', 'Abnormal', 'Abnormal attitude law'];
  if (L === 'normal' && Math.abs(s.ph) > 63 * DEG) return ['green', 'Protection', 'Bank limit 67°'];
  if (s.nLimP && Math.abs(ST.y) > 0.8 && L !== 'direct' && L !== 'mech') return [L === 'normal' ? 'green' : 'amber', 'Limit', 'Load factor limit ' + (ST.y > 0 ? '+' + CF[s.conf].np.toFixed(1) : neg(CF[s.conf].nn)) + ' g'];
  if (s.lss > 0.04) return ['amber', 'Stability', 'Low speed stability: gently nose down']; if (s.hss > 0.04) return ['amber', 'Stability', 'High speed stability: gently nose up'];
  if (L === 'direct' && (s.n > 2.6 || s.n < -1.1)) return ['red', 'Overload', gS(s.n) + ': beyond the limit load'];
  if (s.kt > AF.VMO + 4) return ['red', 'Overspeed', 'Overspeed warning'];
  if (Math.abs(s.ph) > 67 * DEG) return ['red', 'Bank', 'Bank ' + Math.round(Math.abs(s.ph) / DEG) + '°: no protection'];
  if (s.th > 31 * DEG || s.th < -16 * DEG) return ['red', 'Pitch', 'Pitch ' + degS(s.th) + ': no protection'];
  return [{ normal: 'green', alt: 'amber', altnp: 'amber', direct: 'red', mech: 'violet' }[L], 'Law', { normal: 'Normal law', alt: 'Alternate law', altnp: 'Alternate law, no stabilities', direct: 'Direct law', mech: 'Mechanical backup' }[L]];
}
let callT = 0, callK = '';
function updCall(now) {
  const k = callOf(cur()), key = k ? k.join('|') : ''; if (callEl._k === key) return;
  if (now - callT < 450 && k && callK === k[1]) { if (!/^Pitch|^Bank|g:/.test(k[2]) && !cur().runway) return; } callT = now; callEl._k = key; callK = k ? k[1] : '';
  callEl.className = k ? 'on ' + k[0] : ''; callEl.innerHTML = k ? `<small>${k[1]}</small><b>${k[2]}</b>` : '';
}

/* ---------- Menü ---------- */
function setOut(id, v) { const e = $(id); if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
const LAWTXT = {
  normal: ['Stick back = load factor', 'Stick sideways = roll rate, 15°/s', 'Automatic trim, turn coordination', 'All protections'],
  alt: ['Stick back = load factor', 'Roll direct', 'Automatic trim, yaw damper only', 'Load factor limit, two stabilities'],
  direct: ['Stick back = elevator angle', 'Roll direct', 'Manual trim, no yaw damper', 'Only warnings'],
  mech: ['Trim wheel moves the stabiliser', 'Rudder pedals roll the aircraft', 'Stick has no effect', 'No protection'],
};
$('#lawPick').innerHTML = ['normal', 'alt', 'direct', 'mech'].map(l => `<button type="button" data-l="${l}" style="--c:${LAWC[l]}"><i></i><b>${l === 'mech' ? 'Mechanical backup' : LAWS[l] + ' law'}</b><small>${LAWTXT[l][0]}</small></button>`).join('');
$$('#lawPick [data-l]').forEach(b => b.addEventListener('click', () => { S.fails = {}; S.ini.law = b.dataset.l; if (S.script) play(S.script); else { const s = cur(); s.law = b.dataset.l; s.act = surfOf({}); s.abn = false; s.abnDone = false; s.afloor = false; s.acf = undefined; s.L = lawNow(s); S.play = true; if (endMsg) reset(); } syncUi(); }));
const FLY_RUN = [['pullhold', 'Full back stick'], ['pushhold', 'Full forward stick'], ['roll', 'Full right stick'], ['pulse', 'Pull, then let go']];
$('#flyRun').innerHTML = $('#cmpRun').innerHTML = FLY_RUN.map(([k, n]) => `<button type="button" class="btn" data-r="${k}">${n}</button>`).join('');
$$('#flyRun [data-r],#cmpRun [data-r]').forEach(b => b.addEventListener('click', () => { lastRun = b.dataset.r; play(b.dataset.r); }));
const START = { cruise: ['250 kt', 'Clean, level', { kt: 250 }], fast: ['335 kt', 'Dive towards VMO', { kt: 335, gam: -8, thr: 'man' }], slow: ['190 kt', 'Idle, near VLS', { kt: 190, thr: 'idle', afloor: false }], land: ['Landing', '138 kt, gear down', { kt: 138, conf: 5, gear: true, runway: true }] };
$('#startPick').innerHTML = Object.keys(START).map(k => `<button type="button" data-k="${k}">${START[k][0]}<small>${START[k][1]}</small></button>`).join('');
$$('#startPick [data-k]').forEach(b => b.addEventListener('click', () => { const law = S.ini.law; S.ini = Object.assign({}, INI0, START[b.dataset.k][2], { law }); S.fails = {}; S.script = null; S.user = true; reset(); S.play = true; go(b.dataset.k === 'land' ? 'side' : S.view); syncUi(); }));
$$('#thrSeg [data-m]').forEach(b => b.addEventListener('click', () => { S.ini.thr = b.dataset.m; SIMS.forEach(s => { s.thrMode = b.dataset.m; s.vt = Math.max(170, Math.min(320, s.kt)); s.ie = 0; if (b.dataset.m !== 'auto') s.afloor = false; }); syncUi(); }));
$$('#confSeg [data-c]').forEach(b => b.addEventListener('click', () => { S.ini.conf = +b.dataset.c; SIMS.forEach(s => { s.conf = S.ini.conf; if (s.conf) s.vt = Math.min(s.vt, s.conf === 5 ? 145 : 180); }); syncUi(); }));
$('#gearBtn').addEventListener('change', e => { S.ini.gear = e.target.checked; SIMS.forEach(s => { s.gear = S.ini.gear; }); syncUi(); });
$('#afBtn').addEventListener('change', e => { S.ini.afloor = e.target.checked; SIMS.forEach(s => { s.afArm = S.ini.afloor; if (!s.afArm) s.afloor = false; }); syncUi(); });
// Ausfälle
$('#failBox').innerHTML = FPARTS.map(([t, L]) => `<h3 class="ar-h3">${t}</h3><div class="chips">${L.map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`).join('');
$$('#failBox [data-f]').forEach(b => b.addEventListener('click', () => { S.fails[b.dataset.f] = !S.fails[b.dataset.f]; applyFails(); syncUi(); }));
$('#failClr').addEventListener('click', () => { S.fails = {}; S.ini.law = 'normal'; reset(); syncUi(); });
$$('#qSeg [data-q],#qSeg2 [data-q]').forEach(b => b.addEventListener('click', () => { S.q = b.dataset.q; syncUi(); }));
function failPanel() {
  const r = lawOf(S.fails), k = r.law === 'none' ? 'direct' : r.law, nm = { normal: 'Normal law', alt: 'Alternate law', altnp: 'Alternate law without stabilities', direct: 'Direct law', mech: 'Mechanical backup', none: 'No control left' }[r.law];
  const v = $('#failOut'); v.style.setProperty('--c', LAWC[k]); setOut('#failOut', `<b>${nm}</b>${r.why.join('. ')}.`);
  const N = { ailL: 'Left aileron', ailR: 'Right aileron', elevL: 'Left elevator', elevR: 'Right elevator', sp1: 'Spoiler 1', sp2: 'Spoiler 2', sp3: 'Spoiler 3', sp4: 'Spoiler 4', sp5: 'Spoiler 5', ths: 'Stabiliser', rud: 'Rudder', yd: 'Yaw damper' };
  const lost = Object.keys(N).filter(q => r.act[q] === false).map(q => N[q]); setOut('#failLost', lost.length ? 'Lost: ' + lost.join(', ') + '.' : 'All surfaces work.');
}
function cmpTable() {
  const row = (n, f, bad) => `<tr><td>${n}</td>${SIMS.map(s => `<td class="${bad && bad(s) ? 'bad' : ''}">${f(s)}</td>`).join('')}</tr>`;
  return `<tr><td></td>${CMP_LAWS.map(l => `<th style="--c:${LAWC[l]}">${LAWS[l]}</th>`).join('')}</tr>` + row('Load', s => gS(s.n), s => s.n > 2.55 || s.n < -1.05) + row('Pitch', s => degS(s.th), s => s.th > 31 * DEG || s.th < -16 * DEG) + row('Bank', s => degS(s.ph), s => Math.abs(s.ph) > 68 * DEG) + row('AoA', s => degS(s.a), s => s.stall) + row('Speed', s => Math.round(s.kt) + ' kt', s => s.kt > 368);
}
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { if (S.user && !S.script) { reset(); S.play = true; syncUi(); } else play(S.script || lastRun); });
$('#slowBtn').addEventListener('click', () => { S.slow = S.slow === 1 ? 0.5 : 1; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function syncUi() {
  if (S.script) lastRun = S.script; const s = cur(), any = !!failKey(), press = (sel, k, v) => $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k]) === String(v)));
  press('#lawPick [data-l]', 'l', any ? (s.law === 'altnp' ? 'alt' : s.law) : S.ini.law); press('#thrSeg [data-m]', 'm', S.ini.thr); press('#confSeg [data-c]', 'c', S.ini.conf); press('#qSeg [data-q],#qSeg2 [data-q]', 'q', S.q); press('#flyRun [data-r]', 'r', S.script); press('#cmpRun [data-r]', 'r', S.script); press('#camSeg [data-v]', 'v', S.view);
  $$('#startPick [data-k]').forEach(b => { const o = Object.assign({}, INI0, START[b.dataset.k][2]); b.setAttribute('aria-pressed', ['kt', 'gam', 'runway'].every(k => o[k] === S.ini[k])); });
  $$('#failBox [data-f]').forEach(b => b.setAttribute('aria-pressed', !!S.fails[b.dataset.f])); failPanel();
  $('#gearBtn').checked = S.ini.gear; $('#afBtn').checked = S.ini.afloor;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  $('#slowBtn').textContent = S.slow === 1 ? '1×' : '½×'; $('#slowBtn').setAttribute('aria-pressed', S.slow !== 1);
  $('#pfd').hidden = S.mode === 'cmp'; $('#cmp').hidden = S.mode !== 'cmp';
  const lt = LAWTXT[s.law === 'altnp' ? 'alt' : s.law] || LAWTXT.normal; setOut('#lawTxt', lt.map(t => `<li>${t}</li>`).join(''));
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Load factor, clean', '+2.5 / −1 g'], ['Slats or flaps out', '+2 / 0 g'], ['Pitch', '30° up · 15° down'], ['Bank, full stick', '67°'], ['Bank, hands off', '33°'], ['High AoA · high speed', '45° · 40°'], ['Roll rate, normal law', '15°/s'], ['Flare mode', '50 ft, −2° in 8 s'], ['Alternate, max speed', '320 kt'], ['Direct, max speed', '320 kt / M 0.77']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  if (Math.abs(a0 - camera.aspect) > 0.15 && SIMS.length) go(S.view, true);
  uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < 160) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('fly') && S.mode === 'fly') drawChart($('#flyCv'), SIMS, S.q); if (vis('cmp') && S.mode === 'cmp') drawChart($('#cmpCv'), SIMS, S.q);
}
function frame(now, dt) {
  advance(dt); placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  if (camera.position.y < 3 - WPOS.y) camera.position.y = 3 - WPOS.y;                   // nicht unter den Boden
  shiftView(dt); const s = cur(); keyL.position.copy(SUN).multiplyScalar(200);
  if (now - lastUi > 90 || uiDirty) {
    lastUi = now; uiDirty = false; updTexts(s);
    if (S.mode === 'fly') { drawPfd(s); setOut('#ecam', ecamHtml(s)); } else setOut('#cmpTab', cmpTable());
    const m = s.L === 'mech', d = s.L === 'direct' || s.L === 'abn'; $('#trim').hidden = S.mode === 'cmp' || !(m || d); $('#pedRow').hidden = !m; stickEl.classList.toggle('dead', m && S.mode === 'fly');
    $$('#trim [data-t]').forEach(b => { const [k, v] = b.dataset.t.split(':'); b.classList.toggle('on', (k === 'trim' ? ST.trimNow : ST.pedNow) * +v > 0.01); });
    setOut('#tOut', Math.floor(S.t) + ' s'); setOut('#stickCap', S.script ? 'Demo · drag to take over' : m && S.mode === 'fly' ? 'No effect' : 'Drag the stick');
  }
  drawPanels(now); stickUi(); renderer.render(scene, camera); updLabels(); updCall(now);
}
function tick(now) { if (!window.__stop) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; frame(now, dt); }

/* ---------- Los ---------- */
plane(0); buildLessons(); buildInfo(); applyTheme(); placeWorld(false);
function onTab(n) {
  if (n === 'cmp' && S.mode !== 'cmp') { S.ini = Object.assign({}, INI0, { kt: 300 }); setMode('cmp', 'side'); play('pullhold'); }
  else if ((n === 'fly' || n === 'fail') && S.mode !== 'fly') { S.ini = Object.assign({}, INI0); setMode('fly', n === 'fail' ? 'surf' : 'behind'); S.script = null; S.user = true; syncUi(); }
  else if (n === 'fail' && S.view !== 'surf') go('surf');
  if (n === 'fail') { S.ini = Object.assign({}, INI0); if (S.script !== 'roll3') play('roll3'); }
  if (SIMS.length) syncUi();
}
S.ini = Object.assign({}, INI0); setMode('fly', 'behind');
Rahmen.init({ onTab, onLayout: resize }); resize(); go('behind', true); play('pulse');
requestAnimationFrame(t => { last = t; $('#load').classList.add('done'); tick(t); });
