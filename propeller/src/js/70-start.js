// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Verläufe, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
C1.propSpin.parent.add(SPIN_B); SPIN_B.position.copy(C1.propSpin.position);
const runT = () => S.mode === 'gov' ? GOV_RUNS[S.gov].T : S.mode === 'tp' ? TP_RUNS[S.tp].T : S.mode === 'fx' ? FX.T : 0;
let uiDirty = true, lastPanel = 0;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  if (S.mode === 'blade') bladeCompute(); else if (S.mode === 'gov') govRecompute(); else if (S.mode === 'tp') tpRecompute();
  // Kamera: nahe Teile brauchen eine kleine Nahgrenze, die Piste eine grosse Weite; so bleibt die Tiefe genau (kein Flimmern)
  camera.near = S.mode === 'fx' ? 0.2 : 0.02; camera.far = S.mode === 'fx' ? 4000 : 90; camera.updateProjectionMatrix();
  scene.fog = S.mode === 'fx' ? FOG : null;
  GB.visible = S.mode === 'blade'; GG.visible = S.mode === 'gov'; GT.visible = S.mode === 'tp'; GE.visible = S.mode === 'fx';
  // Die Cessna wird zwischen Blatt, Regler und Effekten weitergereicht
  const host = S.mode === 'fx' ? ACF : S.mode === 'gov' ? GG : GB;
  if (CRAFT.parent !== host) host.add(CRAFT);
  CRAFT.visible = S.mode !== 'tp';
  if (S.mode !== 'fx') { CRAFT.position.set(-C1.PROPX, 0, 0); CRAFT.rotation.z = 0; SPIN_B.scale.z = 1; }
  HUBG.visible = SPINNER_G.visible = S.mode === 'gov'; SHANKS.forEach(sh => { sh.visible = S.mode === 'gov'; }); SPINNER_B.visible = S.mode !== 'gov';
  setGhostCraft(S.mode === 'gov');
  TRI.visible = S.mode === 'blade'; for (const k in SLICES) { SLICES[k].a.visible = SLICES[k].b.visible = false; }
  ['panel', 'yokes', 'pedals', 'engine-controls'].forEach(id => { const g = CRAFT.getObjectByName(id); if (g) g.visible = S.mode !== 'gov'; });
  buildViews(); setTime(t || 0); placeAll(0); go(view || 'all');
  evBuilt = null; changed();
}
// Im Regler-Teil ist die Motorhaube durchsichtig, damit man Leitung und Nabe sieht
const _ghM = new WeakMap();
function setGhostCraft(on) {
  ['cowl', 'fuselage', 'doors', 'firewall'].forEach(id => { const g = CRAFT.getObjectByName(id); if (!g) return;
    g.traverse(o => { if (!o.isMesh) return; if (!_ghM.has(o)) _ghM.set(o, { m: o.material, g: Array.isArray(o.material) ? o.material.map(x => mGhost(x, 0.16)) : mGhost(o.material, 0.16) }); const e = _ghM.get(o); o.material = on ? e.g : e.m; }); });
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  blade: [['all', 'Overview', 'All'], ['section', 'Along the blade', 'Section'], ['prop', 'Whole propeller', 'Prop'], ['helix', 'Path of the tip', 'Path']],
  gov: [['all', 'Overview', 'All'], ['hub', 'Inside the hub', 'Hub'], ['gov', 'Governor', 'Governor']],
  tp: [['all', 'Overview', 'All'], ['engine', 'Inside the engine', 'Engine'], ['prop', 'Propeller', 'Prop']],
  fx: [['all', 'Overview', 'All'], ['behind', 'From behind', 'Behind'], ['above', 'From above', 'Above']],
};
function buildViews() {
  const L = VIEWS[S.mode], key = S.mode;
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = phone() ? 1.3 : 1, far = (t, p, up) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)), up });
  if (S.mode === 'blade') {
    const y = BL ? BL.st[S.sta].r : 0.6;
    if (id === 'section') { const z = phone() ? 0.15 : 0.22; return far(V(0.14, y, z), V(0.14, y + 1.25, z), V(1, 0, 0)); }
    if (id === 'prop') return far(V(0, 0.1, 0), V(2.1, 0.5, -1.7));
    if (id === 'helix') return far(V(-1.3, 0, 0), V(-0.9, 1.5, -4.6));
    return far(V(-0.6, 0.25, 0), V(2.4, 1.3, -3.1));
  }
  if (S.mode === 'gov') {
    if (id === 'hub') return far(V(0.08, 0.04, 0), V(0.25, 0.3, -0.75));
    if (id === 'gov') { const c = govW(V(0, 0.07, 0)); return far(c, c.clone().add(V(0.35, 0.18, -0.62))); }
    return far(V(-0.2, 0.42, 0), V(1.15, 0.85, -2.3));
  }
  if (S.mode === 'tp') {
    if (id === 'engine') return far(V(-1.0, 0, 0), V(-0.9, 0.55, -2.7));
    if (id === 'prop') return far(V(0.1, 0, 0), V(2.6, 0.6, -2.0));
    return far(V(-0.8, 0.1, 0), V(1.6, 1.5, -4.2));
  }
  if (id === 'behind') return far(V(-0.6, 0.6, 0), V(-11, 1.9, 0));
  if (id === 'above') return far(V(-1.4, 0.4, 0), V(-3.2, 21, 0));
  return far(V(-1.2, 0.6, 0), V(6.4, 5.6, -11.2));
}
let tw = null;
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  const up = c.up || V(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.copy(up); camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), u0: camera.up.clone(), p1: c.p, t1: c.t, u1: up, s: performance.now(), d: 1000 };
}
// Blick entlang des Blatts: Kamera fest (x zeigt im Bild nach oben), sonst frei drehbar
const fixedCam = () => S.mode === 'blade' && S.view === 'section';

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
// mi: am Handy ausgeblendet, damit die Anzeige das Bild nicht zudeckt
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'blade' && BL) {
    const s = BL.st[S.sta], p = BL.pc;
    return row('TAS', fmt(S.kt) + ' kt') + row('Rpm', fmt(BL.rpm), BL.rpm > 2705) + row('Blade angle', dg(s.b)) + row('Helix angle', dg(s.phi)) +
      row('Angle of attack', dg(s.aoa), s.aoa < 0 || s.stall) + row('Thrust', fmt(p.T) + ' N', p.T < 0, 1) + row('Power absorbed', fmt(p.P / 1000) + ' kW', 0, 1) + (BL.V > 2 && p.P > 1000 ? row('Efficiency', Math.round(p.eta * 100) + ' %', 0, 1) : '');
  }
  if (S.mode === 'gov' && govLast) {
    const r = govLast, st = govState(r);
    return row('Rpm', fmt(r.rpm), Math.abs(r.rpm - (r.set || r.rpm)) > 40 || r.rpm > 2705) + row('Selected', r.set > 0 ? fmt(r.set) : 'Feather') + row('Blade angle', dg(r.b75)) + row('Manifold pr.', r.fire ? Math.round(r.mp) + ' in' : '—', 0, 1) + row('Airspeed', fmt(r.kt) + ' kt', 0, 1) + row('Oil pressure', r.oil > 0.5 ? 'normal' : 'lost', r.oil < 0.5, r.oil > 0.5) + row('Governor', st.n, st.bad);
  }
  if (S.mode === 'tp' && tpLast) {
    const r = tpLast;
    return row('Power lever', r.pl < -0.05 ? 'Reverse' : r.pl < 0.1 ? 'Ground idle' : r.pl < 0.25 ? 'Flight idle' : Math.round(r.pl * 100) + ' %') + row('Condition', r.cl > 0.5 ? 'Run' : 'Cut-off / feather', 0, 1) + row('Blade angle', dg(r.b), r.b < 0) + row('Mode', TPMODE[r.mode] || r.mode, r.mode === 'reverse' || r.mode === 'feather') +
      row('N<sub>g</sub> (gas gen.)', Math.round(r.ng * 100) + ' %', 0, 1) + row('N<sub>p</sub> (propeller)', Math.round(r.np * 100) + ' %', 0, 1) + row('Torque', Math.round(r.tq * 100) + ' %', 0, 1) + row('Airspeed', fmt(r.kt) + ' kt', 0, 1);
  }
  if (S.mode === 'fx' && fxLast) {
    const s = fxLast.s, P = fxLast, tot = (FXON.torque ? P.torque * 0.5 : 0) + (FXON.slip ? P.slip : 0) + (FXON.pf ? P.pf : 0) + (FXON.gyro ? P.gyro : 0);
    return row('Airspeed', fmt(s.kt) + ' kt') + row('Phase', s.air ? 'Climb' : s.rot > 0.02 ? 'Rotation' : 'Take-off run', 0, 1) + row('Angle of attack', Math.round(s.aoa) + '°', 0, 1) + row('Yaw', Math.abs(tot) < 0.05 ? 'none' : tot > 0 ? 'to the left' : 'to the right', Math.abs(tot) > 0.05) + row('Rudder needed', Math.abs(tot) < 0.05 ? '—' : tot > 0 ? 'right' : 'left');
  }
  return '';
}
const TPMODE = { feather: 'Feather', beta: 'Beta (ground)', reverse: 'Reverse', 'fine stop': 'Flight fine stop', governing: 'Governing' };
function govState(r) {
  if (r.oil < 0.5) return { n: 'no oil', bad: true };
  if (r.b75 > 60) return { n: 'feathered', bad: false };
  if (r.set === 0) return { n: 'feathering', bad: true };
  if (r.stop === 'fine') return { n: 'fine pitch stop', bad: false };
  const e = r.rpm - r.set; return Math.abs(e) < 15 ? { n: 'on speed', bad: false } : e > 0 ? { n: 'overspeed', bad: true } : { n: 'underspeed', bad: true };
}

/* ---------- Hebel im Cockpit (oben rechts unter den Werten) ---------- */
const hudCv = $('#hudCv');
// Hebel in der Anzeige: ein Klick spielt den Ablauf, in dem sich dieser Hebel bewegt
const LEVER_RUN = { gov: [[40, 'gov:throttle'], [140, 'gov:lever']], tp: [[40, 'tp:landing'], [150, 'tp:start']] };
const leverAt = e => { const r = hudCv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * hudCv.width, L = LEVER_RUN[S.mode] || []; const h = L.find(([lx]) => Math.abs(x - lx) < 45); return h && h[1]; };
hudCv.addEventListener('click', e => { const g = leverAt(e); if (g) act(g); });
hudCv.addEventListener('pointermove', e => { hudCv.style.cursor = leverAt(e) ? 'pointer' : ''; });
hudCv.title = 'Click a lever to see it move';
function drawLevers() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, dark = TH === THEME.dark;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.fillStyle = dark ? '#151c2b' : '#2b3038'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, 10) : g.rect(0, 0, W, H); g.fill();
  const y0 = 22, y1 = H - 26, Y = u => y1 - u * (y1 - y0);
  const slot = (x, u, col, name, marks) => {
    g.fillStyle = '#0d0f12'; g.fillRect(x - 4, y0 - 4, 8, y1 - y0 + 8);
    g.font = `600 9.5px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#aab4c2';
    (marks || []).forEach(([v, t, c]) => { g.fillStyle = c || '#aab4c2'; g.fillRect(x + 7, Y(v) - 0.5, 6, 1.5); g.fillText(t, x + 15, Y(v) + 3.5); });
    g.fillStyle = '#c9d0d8'; g.fillRect(x - 1.5, Y(u), 3, y1 + 4 - Y(u));
    g.fillStyle = col; g.beginPath(); g.roundRect ? g.roundRect(x - 11, Y(u) - 8, 22, 16, 5) : g.rect(x - 11, Y(u) - 8, 22, 16); g.fill();
    g.fillStyle = '#e8edf3'; g.font = `700 10px ${FONT}`; g.textAlign = 'center'; g.fillText(name, x, H - 8);
  };
  if (S.mode === 'gov' && govLast) {
    const r = govLast;
    slot(40, r.thr, '#111', 'Throttle', [[1, 'full'], [0, 'idle']]);
    slot(140, r.set > 0 ? clamp((r.set - 1800) / 900, 0, 1) * 0.86 + 0.14 : 0, '#2a56b8', 'Propeller', [[1, '2,700'], [0.14 + 0.86 * (600 / 900), '2,400'], [0.14, '1,800']].concat(S.hub === 'twin' ? [[0, 'FEATHER', '#ff9aa5']] : []));
  } else if (S.mode === 'tp' && tpLast) {
    const r = tpLast, pu = r.pl >= 0.2 ? 0.45 + (r.pl - 0.2) / 0.8 * 0.55 : r.pl >= 0 ? 0.3 + r.pl / 0.2 * 0.15 : 0.3 * (1 + r.pl);
    slot(40, pu, '#111', 'Power', [[1, 'MAX'], [0.45, 'FLT IDLE'], [0.3, 'GND IDLE', '#ffc233'], [0, 'REVERSE', '#ff9aa5']]);
    slot(150, r.cl > 0.5 ? 1 : 0, '#c8282c', 'Condition', [[1, 'RUN'], [0, 'FEATHER', '#ff9aa5']]);
  }
}

/* ---------- Bilder im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Geschwindigkeitsdreieck am Schnitt: Ebene waagrecht, Flugrichtung nach oben
function drawTri() {
  const cvs = $('#triCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, s = BL.st[S.sta];
  const ox = 70, oy = H - 70, sc = Math.min((W - 150) / Math.max(s.u, 60), (H - 120) / Math.max(s.V, 1) * 0.9, 2.6);
  const P = (z, x) => [ox + z * sc, oy - x * sc];
  const arrowL = (a, b, c, w, dash) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); const an = Math.atan2(b[1] - a[1], b[0] - a[0]); g.beginPath(); g.moveTo(...b); g.lineTo(b[0] - 14 * Math.cos(an - 0.35), b[1] - 14 * Math.sin(an - 0.35)); g.lineTo(b[0] - 14 * Math.cos(an + 0.35), b[1] - 14 * Math.sin(an + 0.35)); g.fill(); };
  const txt = (t, x, y, c, al, w) => { g.fillStyle = c; g.font = `${w || 600} 15px ${FONT}`; g.textAlign = al || 'left'; g.fillText(t, x, y); };
  // Ebene
  g.strokeStyle = grid; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(20, oy); g.lineTo(W - 20, oy); g.stroke(); g.setLineDash([]);
  txt('Plane of rotation', W - 24, oy + 24, muted, 'right', 500);
  // Profil
  const be = s.b * DEG, c = 70, ch = [Math.cos(be), -Math.sin(be)];
  g.save(); g.translate(ox, oy); g.rotate(-be); g.fillStyle = TH === THEME.dark ? '#59657c' : '#1b1e22'; g.beginPath();
  for (let k = 0; k <= 30; k++) { const x = k / 30, yt = 5 * 0.12 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), yc = 0.035 / 0.16 * (2 * 0.4 * x - x * x) * (x < 0.4 ? 1 : 0.16 / 0.36); g.lineTo((0.38 - x) * c * 2, -(yc + yt) * c * 2); }
  for (let k = 30; k >= 0; k--) { const x = k / 30, yt = 5 * 0.12 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4), yc = 0.035 / 0.16 * (2 * 0.4 * x - x * x) * (x < 0.4 ? 1 : 0.16 / 0.36); g.lineTo((0.38 - x) * c * 2, -(yc - yt) * c * 2); }
  g.fill(); g.restore();
  // Sehne
  g.strokeStyle = '#d6246e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ox - ch[0] * 60, oy - ch[1] * 60); g.lineTo(ox + ch[0] * 230, oy + ch[1] * 230); g.stroke();
  // Vektoren: Drehung nach rechts, TAS nach oben, Anströmung von oben rechts
  const pu = P(s.u, 0), pv = P(s.u, s.V);
  arrowL([ox, oy], pu, C.rot, 4); if (s.V > 1) arrowL(pu, pv, C.tas, 4);
  const L = Math.hypot(pv[0] - ox, pv[1] - oy);
  if (L > 10) arrowL(pv, [ox + (pv[0] - ox) * 0.12, oy + (pv[1] - oy) * 0.12], C.rel, 3, [10, 6]);
  // Winkel
  const arc = (r, a0, a1, c, lab) => { if (Math.abs(a1 - a0) < 0.3) return; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(ox, oy, r, -Math.max(a0, a1) * DEG, -Math.min(a0, a1) * DEG); g.stroke(); const am = (a0 + a1) / 2 * DEG; txt(lab, ox + Math.cos(am) * (r + 12), oy - Math.sin(am) * (r + 12) + 5, c, 'left', 700); };
  arc(150, 0, s.b, '#d6246e', 'Blade ' + dg(s.b)); arc(105, 0, s.phi, C.rot, 'Helix ' + dg(s.phi)); arc(200, s.phi, s.b, '#d38b00', 'AoA ' + dg(s.aoa));
  txt('Rotation ' + Math.round(s.u) + ' m/s', ox + 6, oy + 26, C.rot, 'left', 600);
  if (s.V > 1) txt('TAS ' + Math.round(s.V) + ' m/s', pv[0] - 8, pv[1] + 2, C.tas, 'right', 600);
  txt('Relative airflow', Math.min(W - 10, pv[0] + 10), Math.max(20, pv[1] - 8), C.rel, pv[0] > W - 160 ? 'right' : 'left', 600);
}
function drawSpan() {
  const cvs = $('#spanCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 48, R = 14, lo = -10, hi = 60;
  const X = x => L + (x - 0.22) / 0.76 * (W - L - R), Y = v => H - 34 - (clamp(v, lo, hi) - lo) / (hi - lo) * (H - 50);
  g.font = `500 12px ${FONT}`; g.fillStyle = muted; g.strokeStyle = grid; g.lineWidth = 1; g.textAlign = 'right';
  for (let v = lo; v <= hi; v += 10) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(v + '°', L - 6, Y(v) + 4); }
  g.strokeStyle = muted; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(W - R, Y(0)); g.stroke();
  // Abreissgebiet
  g.fillStyle = 'rgba(224,54,75,.08)'; g.fillRect(L, Y(hi), W - L - R, Y(15.5) - Y(hi));
  g.fillStyle = muted; g.textAlign = 'left'; g.fillText('stall', L + 6, Y(15.5) - 6);
  const line = (k, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); BL.span.forEach((p, j) => { const x = X(p.x), y = Y(p[k]); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  line('b', '#d6246e', 2.6); line('phi', C.rot, 2.6); line('aoa', '#f2a516', 3.2);
  const sx = X(STATIONS[S.sta]); g.strokeStyle = ink; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(sx, 8); g.lineTo(sx, H - 30); g.stroke(); g.setLineDash([]);
  g.textAlign = 'center'; g.fillStyle = muted; [['Root', 0.3], ['Middle', 0.6], ['Tip', 0.9]].forEach(([n, x]) => g.fillText(n, X(x), H - 12));
}
function tCurve(cvs, T, lanes, mark) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 58, R = 14, lh = (H - 30) / lanes.length, X = t => L + t / T * (W - L - R);
  g.font = `600 13px ${FONT}`;
  lanes.forEach((ln, i) => {
    const y0 = 10 + i * lh, y1 = y0 + lh - 20, Y = v => y1 - (clamp(v, ln.lo, ln.hi) - ln.lo) / (ln.hi - ln.lo) * (y1 - y0 - 18);
    g.fillStyle = muted; g.textAlign = 'left'; g.fillText(ln.n, L, y0 + 10);
    g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); for (const v of ln.ticks) { g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); } g.stroke();
    g.textAlign = 'right'; g.font = `500 11px ${FONT}`; for (const v of ln.ticks) g.fillText(ln.f ? ln.f(v) : fmt(v), L - 6, Y(v) + 4); g.font = `600 13px ${FONT}`;
    for (const s of ln.series) { g.strokeStyle = s.c; g.lineWidth = s.w || 2.6; g.setLineDash(s.dash || []); g.beginPath(); let st = false; s.pts.forEach(([t, v]) => { const x = X(t), y = Y(v); st ? g.lineTo(x, y) : g.moveTo(x, y); st = true; }); g.stroke(); g.setLineDash([]); }
  });
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(mark), 6); g.lineTo(X(mark), H - 26); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center'; g.font = `500 11px ${FONT}`; for (let t = 0; t <= T; t += 5) g.fillText(t + ' s', X(t), H - 8);
}
function drawGov() {
  const R = GR.R.filter((r, i) => i % 4 === 0), mx = Math.max(2800, ...R.map(r => r.rpm)) + 100;
  tCurve($('#govCv'), GR.T, [
    { n: 'Rpm', lo: 0, hi: Math.ceil(mx / 500) * 500, ticks: [0, 1000, 2000, 3000].filter(v => v <= mx + 400), series: [{ c: '#8fa0bc', dash: [6, 5], w: 2, pts: R.map(r => [r.t, r.set > 0 ? r.set : 0]) }, { c: C.rot, pts: R.map(r => [r.t, r.rpm]) }] },
    { n: 'Blade angle at 75 % radius', lo: 0, hi: S.hub === 'twin' && /oil|feather/.test(S.gov) ? 90 : 35, ticks: S.hub === 'twin' && /oil|feather/.test(S.gov) ? [0, 30, 60, 90] : [10, 20, 30], f: v => v + '°', series: [{ c: '#d6246e', pts: R.map(r => [r.t, r.b75]) }] },
  ], S.t);
}
function drawTpScale() {
  const cvs = $('#tpCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 30, Rr = 30, X = b => L + (b + 20) / 110 * (W - L - Rr), y = 110;
  const band = (a, b, c, t, sub) => { g.fillStyle = c; g.fillRect(X(a), y - 22, X(b) - X(a), 44); g.fillStyle = '#fff'; g.font = `700 14px ${FONT}`; g.textAlign = 'center'; g.fillText(t, (X(a) + X(b)) / 2, y + 5); if (sub) { g.fillStyle = muted; g.font = `500 12px ${FONT}`; g.fillText(sub, (X(a) + X(b)) / 2, y + 42); } };
  band(-20, TP.rev, '#7a2230', ''); band(TP.rev, TP.gnd, '#c8282c', 'Reverse', 'power lever'); band(TP.gnd, TP.fine, '#d97a12', 'Beta', 'ground only'); band(TP.fine, 60, '#1d6fe0', 'Governing', 'governor sets rpm'); band(60, TP.feather - 3, '#5a6b80', ''); band(TP.feather - 3, 90, '#26303f', 'Feather', '');
  g.font = `600 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  [[TP.rev, '−15°'], [TP.gnd, '0°'], [TP.fine, '15° flight fine stop'], [TP.feather, '85°']].forEach(([b, t]) => { g.fillRect(X(b) - 1, y - 30, 2, 60); g.fillText(t, X(b) + (b === TP.fine ? 40 : 0), y - 38); });
  if (tpLast) { const x = X(tpLast.b); g.fillStyle = ink; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x - 11, y + 46); g.lineTo(x + 11, y + 46); g.fill(); g.fillStyle = ink; g.font = `700 15px ${FONT}`; g.fillText(dg(tpLast.b), x, y + 68); }
  g.fillStyle = muted; g.font = `500 12px ${FONT}`; g.textAlign = 'left'; g.fillText('Blade angle at 75 % radius (typical values)', L, H - 12);
}
function drawFx() {
  const pts = k => { const a = []; for (let t = 0; t <= FX.T; t += 0.25) { const p = fxParts(t, S.dir); a.push([t, k === 'total' ? (FXON.torque ? p.torque * 0.5 : 0) + (FXON.slip ? p.slip : 0) + (FXON.pf ? p.pf : 0) + (FXON.gyro ? p.gyro : 0) : k === 'torque' ? p.torque * 0.5 : p[k]]); } return a; };
  const series = ['torque', 'slip', 'pf', 'gyro'].filter(k => FXON[k]).map(k => ({ c: FXC[k], w: 2.2, pts: pts(k) })).concat([{ c: FXC.total, w: 3.4, pts: pts('total') }]);
  tCurve($('#fxCv'), FX.T, [{ n: 'Yaw: up = nose left, down = nose right', lo: -2, hi: 2.4, ticks: [-2, 0, 2], f: v => v > 0 ? 'left' : v < 0 ? 'right' : '0', series }], S.t);
}

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
function govEvents() {
  const twin = S.hub === 'twin', toHub = twin ? 'lets oil out of the hub' : 'sends oil to the hub', fromHub = twin ? 'sends oil to the hub' : 'lets oil out of the hub';
  const E = {
    throttle: [[0, 'On speed at 2,400 rpm', 'Flyweights and spring balance, the oil in the hub is trapped.'], [4, 'Throttle open', `Short overspeed: flyweights out, the pilot valve ${toHub}, blades coarser.`], [8, 'On speed again', 'Same rpm, more manifold pressure, larger blade angle.'], [17, 'Throttle back', `Short underspeed: flyweights in, the valve ${fromHub}, blades finer.`]],
    lever: [[0, 'On speed at 2,400 rpm', ''], [4, 'Lever forward to 2,700', `The speeder spring is pressed harder: underspeed, the valve ${fromHub}, blades finer, rpm up.`], [17, 'Lever back to 2,100', `Less spring force: overspeed, the valve ${toHub}, blades coarser, rpm down.`]],
    dive: [[0, 'Cruise, 110 kt', ''], [3, 'Dive, speeding up', 'The propeller wants to turn faster: the governor coarsens the blades.'], [17, 'Climb, slowing down', 'The propeller wants to slow: the governor fines the blades.']],
    idle: [[0, 'On speed at 2,400 rpm', ''], [4, 'Throttle closed', 'The governor fines the blades to hold the rpm …'], [9, 'Fine pitch stop', '… until they reach the stop. Now it acts like a fixed propeller and the rpm falls.']],
    oil: twin ? [[0, 'On speed', ''], [4, 'Oil pressure lost', 'Spring and counterweights turn the blades towards feather: the rpm falls.'], [13, 'Engine shut down', 'The propeller is feathered and stops: little drag.']]
      : [[0, 'On speed', ''], [4, 'Oil pressure lost', 'The centrifugal twisting moment turns the blades to fine pitch: overspeed!'], [11, 'Throttle back, slower', 'The pilot keeps the rpm below the red line. Full power would still be available.']],
    feather: [[0, 'On speed', ''], [4, 'Engine failure', 'The governor drives the blades to fine pitch: the propeller windmills and makes drag.'], [12, 'Lever to FEATHER', 'Oil out, spring and counterweights turn the blades to about 90°.'], [20, 'Feathered', 'The propeller stops. Least drag, less yaw.']],
  }[S.gov];
  return E.map(([t, b, s]) => ({ t, b, s }));
}
const TP_EV = {
  start: [[0, 'Condition lever at cut-off, propeller feathered', 'The blades stand edge-on, the propeller does not turn.'], [3, 'Start: gas generator spins up', 'Only N<sub>g</sub> turns. The free power turbine and the feathered propeller hardly load the starter.'], [14, 'Condition lever to run', 'Oil turns the blades out of feather to ground fine; the propeller turns.']],
  takeoff: [[0, 'Flight idle on the runway', 'Blades on the flight fine stop.'], [2, 'Power lever to take-off power', 'Torque rises, the governor coarsens the blades to hold N<sub>p</sub>.'], [17, 'Lift-off and climb', 'Faster: the blade angle goes on increasing.'], [18, 'Climb power', 'Less torque, slightly finer blades.']],
  landing: [[0, 'Approach, flight idle', 'Governing just above the flight fine stop.'], [6, 'Touch-down: lever over the gate to ground idle', 'Beta range: the power lever now sets the blade angle; ground fine about 0°.'], [12, 'Reverse', 'Blade angle −15°, more gas generator power: the air is blown forwards.'], [22, 'Back to ground idle', 'At low speed out of reverse, so that no stones or exhaust are blown into the engine.']],
  failure: [[0, 'Take-off power, autofeather armed', ''], [6, 'Engine failure', 'Torque falls with the power lever still at take-off power.'], [6.4, 'Autofeather', 'The system feathers the propeller and disarms the other engine.'], [20, 'Condition lever to cut-off', 'The crew completes the drill.']],
};
const FX_EV = [[0, 'Lined up, brakes on', ''], [1.5, 'Full power', 'Torque and slipstream are strongest now: high power, low speed.'], [15.5, 'Rotation at 55 kt', 'The nose comes up: precession yaws the nose right for a moment.'], [18, 'Lift-off and climb', 'High angle of attack: P-factor yaws left.'], [24, 'Climb at 75 kt', 'Less angle of attack, more speed: the yaw gets smaller.']];

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'gov' && govLast) { const st = govState(govLast); if (st.bad) c = { k: govLast.oil < 0.5 || govLast.rpm > 2750 ? 'red' : 'amber', s: 'Governor', b: st.n === 'overspeed' ? 'Overspeed: flyweights out, blades coarser' : st.n === 'underspeed' ? 'Underspeed: flyweights in, blades finer' : st.n === 'no oil' ? (S.hub === 'twin' ? 'No oil: blades turn to feather' : 'No oil: blades go to fine pitch') : 'Feathering: oil out, spring turns the blades' }; else if (st.n === 'fine pitch stop') c = { k: 'blue', s: 'Governor', b: 'Fine pitch stop: rpm below the selection' }; }
  if (S.mode === 'tp' && tpLast) { const m = tpLast.mode; if (tpLast.auto && tpLast.b < TP.feather - 1) c = { k: 'red', s: 'Autofeather', b: 'Propeller feathering' }; else if (m === 'reverse') c = { k: 'red', s: 'Beta range', b: 'Reverse: negative blade angle' }; else if (m === 'beta') c = { k: 'amber', s: 'Beta range', b: 'Power lever sets the blade angle' }; }
  if (S.mode === 'fx' && fxLast) { const s = fxLast.s; if (s.rot > 0.02 && s.rot < 0.98 && FXON.gyro) c = { k: 'green', s: 'Rotation', b: S.dir === 'cw' ? 'Nose up: precession yaws right' : 'Nose up: precession yaws left' }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#spinBtn', 'spin');
sw('#flatBtn', 'flat', () => setMode('blade', 0, S.view));
$$('#sitSeg [data-s]').forEach(b => b.addEventListener('click', () => act('sit:' + b.dataset.s)));
$$('#ptSeg [data-p]').forEach(b => b.addEventListener('click', () => act('pt:' + b.dataset.p)));
$$('#staSeg [data-k]').forEach(b => b.addEventListener('click', () => { act('sta:' + b.dataset.k); if (S.view === 'section') go('section'); }));
$$('#govSeg [data-g]').forEach(b => b.addEventListener('click', () => act('gov:' + b.dataset.g)));
$$('#hubSeg [data-h]').forEach(b => b.addEventListener('click', () => act('hub:' + b.dataset.h)));
$$('#tpSeg [data-t]').forEach(b => b.addEventListener('click', () => act('tp:' + b.dataset.t)));
$$('#dirSeg [data-d]').forEach(b => b.addEventListener('click', () => act('dir:' + b.dataset.d)));
// Effekt einschalten: wirkt er gerade nicht, springt die Zeit dorthin, wo er am stärksten ist (sonst sieht man keine Änderung)
const FXPEAK = { torque: 3, slip: 3, pf: 20, gyro: 16.6 };
$$('#fxBox [data-x]').forEach(b => b.addEventListener('change', () => { const x = b.dataset.x; FXON[x] = b.checked; if (S.mode !== 'fx') setMode('fx', 2, 'all');
  if (b.checked && Math.abs(fxParts(S.t, S.dir)[x]) < 0.1) { setTime(FXPEAK[x]); S.play = x !== 'gyro'; }
  changed(); syncUi(); }));
$('#ktSl').addEventListener('input', e => { S.kt = +e.target.value; S.sit = ''; bladeCompute(); if (S.mode !== 'blade') setMode('blade', 0, 'section'); changed(); syncUi(); });
$('#thrSl').addEventListener('input', e => { S.thr = +e.target.value / 100; S.sit = ''; bladeCompute(); if (S.mode !== 'blade') setMode('blade', 0, 'section'); changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const GOV_INTRO = { single: 'Single-engine hub: oil pressure makes the blades coarser, the centrifugal twisting moment of the blades makes them finer.', twin: 'Feathering hub of a light twin: oil pressure makes the blades finer, a spring and counterweights make them coarser, all the way to feather.' };
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#spinBtn').checked = S.spin; $('#flatBtn').checked = S.flat;
  $$('#sitSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.sit));
  $$('#ptSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.ptype));
  $$('#staSeg [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.sta));
  $$('#govSeg [data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === S.gov));
  $$('#hubSeg [data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === S.hub));
  $$('#tpSeg [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === S.tp));
  $$('#dirSeg [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === S.dir));
  $$('#fxBox [data-x]').forEach(b => { b.checked = FXON[b.dataset.x]; });
  $('#flatBox').hidden = S.ptype !== 'fixed';
  $('#ktSl').value = S.kt; setOut('#ktOut', S.kt + ' kt'); $('#thrSl').value = Math.round(S.thr * 100); setOut('#thrOut', S.thr < 0.02 ? 'closed' : Math.round(S.thr * 100) + ' %');
  setOut('#hubCap', GOV_INTRO[S.hub]);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  // Knöpfe in den Lektionen: was gerade zu sehen ist, ist markiert (Zeit-Sprünge und Reiter-Wechsel nicht)
  $$('.lc [data-go]').forEach(b => { const [k, v] = b.dataset.go.split(':'), m = S.mode;
    const on = k === 'view' ? S.view === v : k === 'sit' ? m === 'blade' && S.sit === v : k === 'pt' ? m === 'blade' && S.ptype === v : k === 'flat' ? m === 'blade' && S.flat === (v === '1') : k === 'sta' ? m === 'blade' && S.sta === v
      : k === 'gov' ? m === 'gov' && S.gov === v : k === 'hub' ? m === 'gov' && S.hub === v : k === 'tp' ? m === 'tp' && S.tp === v : k === 'dir' ? m === 'fx' && S.dir === v : null;
    if (on === null) b.removeAttribute('aria-pressed'); else b.setAttribute('aria-pressed', on); });
  $('#timebar').hidden = S.mode === 'blade'; tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'blade' ? (S.ptype === 'cs' ? 'Constant speed' : 'Fixed pitch') + ' · ' + { root: 'root', mid: 'middle', tip: 'tip' }[S.sta] : S.mode === 'gov' ? (S.hub === 'twin' ? 'Feathering hub' : 'Single-engine hub') : S.mode === 'tp' ? 'Turboprop · ' + TP_RUNS[S.tp].n : 'Take-off · ' + (S.dir === 'cw' ? 'clockwise' : 'anticlockwise'));
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Blade angle', 'helix angle + angle of attack'], ['Rotational speed', '2π × r × rev/s'], ['Geometric pitch', '2πr × tan(blade angle)'], ['This propeller', '2 blades · 1.93 m · 60 in pitch'],
    ['Tip speed at 2,700 rpm', `${Math.round(2700 / 60 * TAU * PR.R)} m/s`], ['Efficiency', 'thrust × TAS ÷ shaft power'], ['Overspeed', 'flyweights out → coarser'], ['Oil lost, single', 'fine pitch'], ['Oil lost, light twin', 'feather'],
    ['Feather', 'about 85–90°'], ['Reverse', 'negative blade angle, same rotation'], ['Clockwise from behind', 'yaw left, right rudder']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true;
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
function placeAll(dt) {
  if (S.mode === 'blade') bladePlace(dt); else if (S.mode === 'gov') govPlace(dt); else if (S.mode === 'tp') tpPlace(dt); else fxPlace(dt);
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 150 : 400)) return; lastPanel = now;
  if (S.mode === 'blade' && !$('[data-panel=blade]').hidden && BL) { drawTri(); drawSpan(); const s = BL.st[S.sta]; setOut('#triCap', s.stall ? 'The angle of attack is beyond the stall: this part of the blade is stalled.' : s.aoa < 0 ? 'Negative angle of attack: the air drives the blade (windmilling) and makes drag.' : `Blade angle ${dg(s.b)} = helix angle ${dg(s.phi)} + angle of attack ${dg(s.aoa)}.`); }
  if (S.mode === 'gov' && !$('[data-panel=gov]').hidden) { drawGov(); const e = $('#govEv'), k = 'g' + S.gov + S.hub; if (evBuilt !== k) { evBuilt = k; evList(e, govEvents()); } markEv(e); }
  if (S.mode === 'tp' && !$('[data-panel=tp]').hidden) { drawTpScale(); const e = $('#tpEv'), k = 't' + S.tp; if (evBuilt !== k) { evBuilt = k; evList(e, TP_EV[S.tp].map(([t, b, s]) => ({ t, b, s }))); } markEv(e); }
  if (S.mode === 'fx' && !$('[data-panel=fx]').hidden) { drawFx(); const e = $('#fxEv'), k = 'f' + S.dir; if (evBuilt !== k) { evBuilt = k; evList(e, FX_EV.map(([t, b, s]) => ({ t, b, s }))); } markEv(e); setOut('#fxCap', S.dir === 'cw' ? 'Clockwise propeller: the effects add up to a yaw to the left, the pilot holds right rudder. Only at rotation precession pulls the other way.' : 'Anticlockwise propeller: every effect is reversed, the pilot holds left rudder.'); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } dirty = true; }
  if (S.mode !== 'blade' || S.spin) dirty = true;
  placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.up.lerpVectors(tw.u0, tw.u1, e).normalize();
    if (u >= 1) tw = null; dirty = true;
    camera.lookAt(controls.target);
  }
  controls.enabled = !fixedCam();
  if (fixedCam() && !tw) { const c = camPose('section'); if (c.p.distanceToSquared(camera.position) > 1e-8) { camera.up.copy(c.up); camera.position.copy(c.p); controls.target.copy(c.t); dirty = true; } camera.lookAt(controls.target); }
  else if (!tw) { if (camera.up.y < 0.999) { camera.up.set(0, 1, 0); } if (controls.update()) dirty = true; }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    hudCv.hidden = !(S.mode === 'gov' || S.mode === 'tp'); if (!hudCv.hidden) drawLevers();
    setOut('#hudCap', S.mode === 'blade' ? (S.sit ? SITS[S.sit].n + ': ' + SITS[S.sit].s : 'Own setting') : S.mode === 'gov' ? GOV_RUNS[S.gov].n : S.mode === 'tp' ? '' : '');
    setOut('#tOut', Math.floor(S.t + 1e-6) + ' s');
    if (document.activeElement !== tSl) tSl.value = S.t;
    dirty = true;
  }
  if (lblWait) dirty = true;
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { blade: 'blade', gov: 'gov', tp: 'tp', fx: 'fx' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, n === 'blade' ? 'section' : 'all'); S.play = true; } syncUi(); }, onLayout: resize });
setMode('blade', 0, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.PROP = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, FXON, get BL() { return BL; }, get GR() { return GR; }, get TR() { return TR; } };
