// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Verläufe, Ereignisse), Bedienung, hell/dunkel, Grösse, Bildschleife.

/* ---------- Teil und Zeit ---------- */
const runT = () => S.mode === 'pitot' ? PS.T : S.mode === 'gyro' ? GY[S.gy].T : CMP[S.cmp].T;
let uiDirty = true, lastPanel = 0;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  if (S.mode === 'pitot') psRecompute(); else if (S.mode === 'compass') cmpRecompute();
  GP.visible = S.mode === 'pitot'; GG.visible = S.mode === 'gyro'; GC.visible = S.mode === 'compass';
  buildViews(); setTime(t || 0); placeAll(0); go(view || 'all');
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, runT()); psFaceT = -1; changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  pitot: [['all', 'Overview', 'All'], ['panel', 'Cockpit', 'Cockpit'], ['inst', 'Behind the panel', 'Inside'], ['pitot', 'Pitot tube', 'Pitot'], ['static', 'Static port', 'Static']],
  gyroStand: [['all', 'Overview', 'All'], ['front', 'From the front', 'Front'], ['above', 'From above', 'Above']],
  gyroPlane: [['all', 'Overview', 'All'], ['behind', 'From behind', 'Behind'], ['above', 'From above', 'Above']],
  gyroEarth: [['all', 'Overview', 'All'], ['spot', 'Close-up', 'Close']],
  compass: [['all', 'Overview', 'All'], ['compass', "Pilot's view", 'Pilot'], ['earth', 'Earth field', 'Earth']],
};
const VIEWS_OF = () => S.mode === 'pitot' ? VIEWS.pitot : S.mode === 'compass' ? VIEWS.compass : S.gy === 'earth' ? VIEWS.gyroEarth : /rigid|prec/.test(S.gy) ? VIEWS.gyroStand : VIEWS.gyroPlane;
function buildViews() {
  const L = VIEWS_OF(), key = L.map(v => v[0]).join();
  const seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function camPose(id) {
  const f = Math.max(matchMedia('(max-width:820px)').matches ? 1.25 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, p) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)) });
  if (S.mode === 'pitot') {
    // Punkte im Rumpfsystem der Cessna; die Kamera folgt der Neigung des Flugzeugs
    const P = { all: [V(-1.2, 0.2, -1.2), V(1.7, 1.25, -6.2)], panel: [V(-0.47, 0.1, -0.2), V(-1.12, 0.32, -0.27)], inst: [V(-0.4, 0.09, -0.22), V(-0.2, 0.5, -0.5)],
      pitot: [PTIP.clone().add(V(-0.1, 0, 0)), PTIP.clone().add(V(0.22, -0.13, -0.42))], static: [SP.clone(), SP.clone().add(V(0.12, 0.05, -0.42))],
      asi: [V(-0.4, G6.asi.y, G6.asi.z), V(-0.24, G6.asi.y + 0.16, G6.asi.z - 0.11)], alt: [V(-0.4, G6.alt.y, G6.alt.z), V(-0.24, G6.alt.y + 0.16, G6.alt.z - 0.11)],
      vsi: [V(-0.4, G6.vsi.y, G6.vsi.z), V(-0.24, G6.vsi.y + 0.15, G6.vsi.z - 0.13)] }[id] || [V(-1.6, 0.0, -1.2), V(4.2, 1.6, -10.5)];
    AC.updateWorldMatrix(true, true);
    return far(CR.localToWorld(P[0].clone()), CR.localToWorld(P[1].clone()));
  }
  if (S.mode === 'gyro') {
    if (S.gy === 'earth') {
      EP.updateWorldMatrix(true, false); const p = EP.getWorldPosition(V(0, 0, 0)), n = p.clone().normalize();
      if (id === 'spot') return far(p, p.clone().addScaledVector(n, 6.5).add(V(0, 2.2, 0)));
      return far(V(0, 0.8, 0), n.clone().multiplyScalar(17).add(V(0, 3, 0)));
    }
    if (/rigid|prec/.test(S.gy)) return far(V(0, 0, 0), { all: V(8.5, 5, 11.5), front: V(0.5, 1, 13.5), above: V(0.3, 14, 1.5) }[id] || V(8.5, 5, 11.5));
    return far(V(0, 0, 0), { all: V(-16, 9.5, 19), behind: V(-23, 5, 1), above: V(0.4, 27, 1) }[id] || V(-16, 9.5, 19));
  }
  if (id === 'earth') return far(V(-6.2, 0.9, -1.5), V(-5.6, 2.4, 5.5));
  if (id === 'compass') { const h = ((cmpLast ? cmpLast.hd : CMP[S.cmp].h0)) * DEG, b = V(-Math.sin(h), 0, Math.cos(h)); return far(V(0, 0.2, 0), V(0, 1.7, 0).addScaledVector(b, 9.5)); }
  return far(V(0.4, 0.4, 0), V(2.5, 5, 14.5));
}
let tw = null;
// Kamera dreht um die senkrechte Achse durch den Ursprung mit (Erde dreht sich, Kompass im Flugzeug dreht sich)
const _yq = new T.Quaternion(), _Y = new T.Vector3(0, 1, 0);
function yawFollow(da) {
  if (!da) return; _yq.setFromAxisAngle(_Y, da);
  camera.position.applyQuaternion(_yq); controls.target.applyQuaternion(_yq);
  if (tw) for (const k of ['p0', 't0', 'p1', 't1']) tw[k].applyQuaternion(_yq);
  dirty = true;
}
function go(id, instant) {
  S.view = id; const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
function row(n, a, b, bad) { return `<tr><td>${n}</td><td>${a}</td><td class="${bad ? 'bad' : 'ok'}">${b}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'pitot' && psLast) {
    const r = psLast;
    return '<tr><th></th><th>True</th><th>Shown</th></tr>' + row('Airspeed', fmt(r.kt) + ' kt', fmt(r.ias) + ' kt', Math.abs(r.ias - r.kt) > 3) +
      row('Altitude', fmt(r.h) + ' ft', fmt(Math.round(r.hInd / 10) * 10) + ' ft', Math.abs(r.hInd - r.h) > 30) + row('Vertical speed', sgn(Math.round(r.vs / 10) * 10), sgn(Math.round(r.vsInd / 10) * 10), Math.abs(r.vsInd - r.vs) > 300);
  }
  if (S.mode === 'compass' && cmpLast) {
    const r = cmpLast;
    return '<tr><th></th><th>True</th><th>Compass</th></tr>' + row('Magnetic heading', hdg(r.hd), hdg(r.ind), Math.abs(r.err) > 2) +
      `<tr><td>Error</td><td></td><td class="${Math.abs(r.err) > 2 ? 'bad' : 'ok'}">${Math.abs(r.err) < 0.5 ? '0°' : (r.err > 0 ? '+' : '−') + Math.abs(Math.round(r.err)) + '°'}</td></tr>` +
      `<tr><td>Dip here</td><td></td><td>${Math.abs(Math.round(CMR.dip))}°</td></tr>`;
  }
  return '';
}
const GY_INTRO = {
  rigid: 'A rotor in two gimbals on a stand. The stand tilts and turns. Watch the spin axis (magenta) with the rotor spinning and stopped.',
  prec: 'The same gyro. A force pushes the top of the rotor towards you. Watch where the spin axis goes.',
  ai: 'An aircraft banks left and right, then pitches up. Inside, the gyro of the attitude indicator keeps its spin axis vertical.',
  di: 'An aircraft turns right to 090° and back to 000°. The gyro of the heading indicator keeps its spin axis horizontal and pointing the same way.',
  turn: 'An aircraft flies straight, then turns at rate one, at rate two, and at rate one to the left. The gimbal of the rate gyro tilts against its springs.',
  earth: 'A heading indicator stands still on the ground for 24 hours (1 s in the model = 1 hour). The gyro keeps its direction in space while the Earth turns.',
};
function gyCaption() {
  const g = gyState || {};
  if (S.gy === 'rigid') return S.spin ? 'Spinning: the spin axis keeps its direction in space while the stand moves.' : 'Stopped: the rotor turns with the stand. No rigidity.';
  if (S.gy === 'prec') return S.t < 2.5 ? 'Wait for the push …' : S.spin ? 'Pushed at the top, the spinning rotor turns sideways: the force acts 90° further on.' : 'Pushed at the top, the stopped rotor simply tilts where it is pushed.';
  if (S.gy === 'ai') return `Bank ${Math.abs(Math.round(g.bank || 0))}° ${g.bank > 0.5 ? 'right' : g.bank < -0.5 ? 'left' : ''} · pitch ${Math.round(g.pitch || 0)}° ${g.pitch > 0.5 ? 'up' : ''}`.replace(/\s+·/, ' ·');
  if (S.gy === 'di') return `Heading ${hdg(g.h || 0)}: the card is held by the gyro, the aircraft turns round it.`;
  if (S.gy === 'turn') { const r = Math.abs(g.r || 0); return r < 0.3 ? 'Straight: the gimbal stands upright, the needle is in the middle.' : `Turning ${g.r > 0 ? 'right' : 'left'} at ${r.toFixed(1)}°/s${Math.abs(r - 3) < 0.3 ? ' = rate one' : Math.abs(r - 6) < 0.3 ? ' = rate two' : ''}.`; }
  if (S.gy === 'earth') { const mi = Math.round(S.t * 60), h = Math.floor(mi / 60) + ' h' + (mi % 60 ? ' ' + String(mi % 60).padStart(2, '0') + ' min' : ''), d = earthDrift(S.lat, S.t); return `After ${h} at ${Math.abs(S.lat)}° ${S.lat >= 0 ? 'N' : 'S'}: drift ${Math.abs(d).toFixed(0)}° ${d >= 0 ? 'clockwise' : 'anticlockwise'} (${Math.abs(15 * Math.sin(S.lat * DEG)).toFixed(1)}°/h). The heading indicator reads ${hdg(-d)} instead of 360°.`; }
  return '';
}

/* ---------- Zifferblätter der Kreiselinstrumente (2D) ---------- */
function drawGyroFace(cvs) {
  const g = cvs.getContext('2d'), W = cvs.width, s = W / 600, st = gyState || {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.setTransform(s, 0, 0, s, 0, 0);
  const R = 285; g.save(); g.beginPath(); g.arc(300, 300, R, 0, TAU); g.clip();
  g.fillStyle = '#151b24'; g.fillRect(0, 0, 600, 600);
  const txt = (t, x, y, sz, c, w) => { g.fillStyle = c || '#f4f6fa'; g.font = `${w || 700} ${sz}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  if (S.gy === 'ai') {
    g.save(); g.translate(300, 300); g.rotate(-(st.bank || 0) * DEG); const py = (st.pitch || 0) * 6;
    g.fillStyle = '#2f7fd6'; g.fillRect(-500, -900 + py, 1000, 900); g.fillStyle = '#8a5a2b'; g.fillRect(-500, py, 1000, 900);
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(-500, py); g.lineTo(500, py); g.stroke();
    g.lineWidth = 3; for (const p of [-20, -10, 10, 20]) { const w = Math.abs(p) === 10 ? 70 : 110; g.beginPath(); g.moveTo(-w, py - p * 6); g.lineTo(w, py - p * 6); g.stroke(); }
    g.restore();
    g.save(); g.translate(300, 300); g.rotate(-(st.bank || 0) * DEG); g.strokeStyle = '#fff'; g.lineWidth = 5;
    for (const a of [-60, -30, -20, -10, 10, 20, 30, 60]) { g.save(); g.rotate(a * DEG); g.beginPath(); g.moveTo(0, -R + 6); g.lineTo(0, -R + (Math.abs(a) % 30 === 0 ? 46 : 30)); g.stroke(); g.restore(); }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -R + 8); g.lineTo(-14, -R + 34); g.lineTo(14, -R + 34); g.fill(); g.restore();
    g.fillStyle = '#ffc233'; g.beginPath(); g.moveTo(300, 50); g.lineTo(286, 76); g.lineTo(314, 76); g.fill();
    g.strokeStyle = '#ffc233'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 300); g.lineTo(255, 300); g.lineTo(285, 325); g.lineTo(300, 300); g.lineTo(315, 325); g.lineTo(345, 300); g.lineTo(430, 300); g.stroke();
    g.fillStyle = '#ffc233'; g.beginPath(); g.arc(300, 300, 9, 0, TAU); g.fill();
  } else if (S.gy === 'di' || S.gy === 'earth' || S.gy === 'rigid' || S.gy === 'prec') {
    const h = S.gy === 'di' ? (st.h || 0) : S.gy === 'earth' ? -(st.d || 0) : 0;
    g.save(); g.translate(300, 300); g.rotate(-h * DEG); g.strokeStyle = '#f4f6fa';
    for (let v = 0; v < 360; v += 5) { g.save(); g.rotate(v * DEG); g.lineWidth = v % 10 ? 2 : 4; g.beginPath(); g.moveTo(0, -R + 6); g.lineTo(0, -R + (v % 30 === 0 ? 46 : v % 10 ? 22 : 32)); g.stroke();
      if (v % 30 === 0) { const t = v === 0 ? 'N' : v === 90 ? 'E' : v === 180 ? 'S' : v === 270 ? 'W' : String(v / 10); txt(t, 0, -R + 82, /[NESW]/.test(t) ? 52 : 44, t === 'N' ? '#ff8a95' : '#f4f6fa', 800); }
      g.restore(); }
    g.restore();
    g.fillStyle = '#ffc233'; g.beginPath(); g.moveTo(300, 18); g.lineTo(284, 52); g.lineTo(316, 52); g.fill();
    g.strokeStyle = '#ffc233'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, 210); g.lineTo(300, 390); g.moveTo(230, 290); g.lineTo(370, 290); g.moveTo(265, 375); g.lineTo(335, 375); g.stroke();
    txt(hdg(h), 300, 452, 40, '#ffc233', 800);
  } else if (S.gy === 'turn') {
    const r = st.r || 0, a = clamp(r / 3, -2.2, 2.2) * 22 * DEG;
    g.strokeStyle = '#f4f6fa'; g.lineWidth = 10;
    for (const m of [-22, 0, 22]) { g.save(); g.translate(300, 300); g.rotate(m * DEG); g.beginPath(); g.moveTo(0, -R + 10); g.lineTo(0, -R + 70); g.stroke(); g.restore(); }
    txt('L', 165, 140, 44); txt('R', 435, 140, 44); txt('2 MIN', 300, 400, 34); txt('TURN', 300, 210, 26, '#8fa0bc', 700);
    g.save(); g.translate(300, 300); g.rotate(a); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9, 60); g.lineTo(-6, -R + 40); g.lineTo(0, -R + 20); g.lineTo(6, -R + 40); g.lineTo(9, 60); g.fill(); g.restore();
    g.fillStyle = '#2a313c'; g.beginPath(); g.arc(300, 300, 24, 0, TAU); g.fill();
    // Kugel (Libelle): koordiniert, also in der Mitte
    g.fillStyle = '#0b0f16'; g.strokeStyle = '#8fa0bc'; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(170, 455, 260, 50, 25) : g.rect(170, 455, 260, 50); g.fill(); g.stroke();
    g.fillStyle = '#e8eef7'; g.beginPath(); g.arc(300, 480, 20, 0, TAU); g.fill(); g.strokeStyle = '#8fa0bc'; g.beginPath(); g.moveTo(272, 455); g.lineTo(272, 505); g.moveTo(328, 455); g.lineTo(328, 505); g.stroke();
  }
  g.restore();
  g.strokeStyle = '#2a313c'; g.lineWidth = 14; g.beginPath(); g.arc(300, 300, R + 4, 0, TAU); g.stroke();
}

/* ---------- Verläufe ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function drawPsChart() {
  const cvs = $('#psChart'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 64, Rr = 14, lanes = [['Airspeed (kt)', 'kt', 'ias', 0, 220], ['Altitude (ft)', 'h', 'hInd', 3800, 5200], ['Vertical speed (ft/min)', 'vs', 'vsInd', -2200, 2200]];
  const lh = (H - 30) / 3, X = t => L + t / PS.T * (W - L - Rr);
  g.font = `600 13px ${FONT}`;
  lanes.forEach(([n, a, b, lo, hi], i) => {
    const y0 = 10 + i * lh, y1 = y0 + lh - 22, Y = v => y1 - (clamp(v, lo, hi) - lo) / (hi - lo) * (y1 - y0 - 18);
    g.fillStyle = muted; g.textAlign = 'left'; g.fillText(n, L, y0 + 10);
    g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); for (const v of [lo, (lo + hi) / 2, hi]) { g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); } g.stroke();
    g.textAlign = 'right'; g.font = `500 11px ${FONT}`; for (const v of [lo, (lo + hi) / 2, hi]) g.fillText(fmt(v), L - 6, Y(v) + 4); g.font = `600 13px ${FONT}`;
    const line = (k, c, w, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); PSR.R.forEach((r, j) => { if (j % 10) return; const x = X(r.t), y = Y(r[k]); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
    line(a, muted, 2, [6, 5]); line(b, C.mag, 2.6);
  });
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(S.t), 6); g.lineTo(X(S.t), H - 26); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center'; g.font = `500 11px ${FONT}`; for (let t = 0; t <= PS.T; t += 25) g.fillText(t + ' s', X(t), H - 8);
  if (S.fault !== 'none') { g.fillStyle = 'rgba(224,54,75,.12)'; g.fillRect(X(PS.tF), 6, 2, H - 32); }
}
function drawCmpChart() {
  const cvs = $('#cmpChart'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 58, Rr = 14, h0 = CMP[S.cmp].h0;
  const un = v => { let d = wrap180(v - h0); if (/^turn/.test(S.cmp) && d < -60) d += 360; return d; };
  let lo = 1e9, hi = -1e9; for (const r of CMR.R) { lo = Math.min(lo, un(r.hd), un(r.ind)); hi = Math.max(hi, un(r.hd), un(r.ind)); }
  lo = Math.floor((lo - 5) / 10) * 10; hi = Math.ceil((hi + 5) / 10) * 10;
  const X = t => L + t / CMR.T * (W - L - Rr), Y = v => H - 30 - (v - lo) / (hi - lo) * (H - 46);
  const step = hi - lo > 80 ? 30 : 10;
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 11px ${FONT}`; g.fillStyle = muted; g.textAlign = 'right';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(hdg(h0 + v), L - 6, Y(v) + 4); }
  const line = (k, c, w, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); CMR.R.forEach((r, j) => { if (j % 4) return; const x = X(r.t), y = Y(un(r[k])); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); };
  line('hd', muted, 2, [6, 5]); line('ind', C.mag, 2.6);
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(S.t), 6); g.lineTo(X(S.t), H - 26); g.stroke();
  g.textAlign = 'center'; for (let t = 0; t <= CMR.T; t += 10) g.fillText(t + ' s', X(t), H - 8);
}

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function cmpEvents() {
  const R = CMR.R, at = t => R[clamp(Math.round(t / 0.05), 0, R.length - 1)], E = [], c = CMP[S.cmp], hemi = S.hemi === 'N' ? 'northern' : 'southern';
  if (/^turn/.test(S.cmp)) {
    const card = S.cmp === 'turnN' ? 0 : 180; let tc = 0; for (const r of R) if (Math.abs(wrap180(r.hd - card)) < 1.6) { tc = r.t; break; }
    E.push({ t: 0, b: `Straight on ${hdg(c.h0)}`, s: 'Steady flight: the compass is right.' });
    E.push({ t: 4, b: 'Rate one turn to the right', s: 'The bank swings the magnet system sideways.' });
    const r = at(tc), lead = wrap180(r.ind - r.hd);
    E.push({ t: tc, b: `Passing ${hdg(card)}`, s: `The compass shows ${hdg(r.ind)}: it ${lead > 0 ? 'leads' : 'lags'} by ${Math.abs(Math.round(lead))}° (${hemi} hemisphere).` });
    E.push({ t: 45, b: `Rolled out on ${hdg(c.h0 + 120)}`, s: 'After a few seconds of swinging the compass is right again.' });
  } else {
    const dec = S.cmp === 'decE', r = at(12), d = wrap180(r.ind - r.hd);
    E.push({ t: 0, b: `Straight on ${hdg(c.h0)}`, s: 'Steady speed: the compass is right.' });
    E.push({ t: 4, b: dec ? 'Slowing down' : 'Speeding up', s: 'The low centre of gravity of the magnet system swings.' });
    E.push({ t: 12, b: Math.abs(d) < 1 ? 'No error' : `The compass shows ${hdg(r.ind)}`, s: Math.abs(d) < 1 ? 'On north and south there is no acceleration error.' : `An apparent turn towards ${(d < 0) === (c.h0 === 90) ? 'north' : 'south'}, although the aircraft flies straight.` });
    E.push({ t: 18, b: 'Steady speed again', s: 'The magnet system settles, the compass is right.' });
  }
  return E;
}
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'pitot' && PSR) { for (const e of PSR.ev) if (e.t <= S.t && S.t - e.t < 7 && e.k === 'fault') c = { k: 'red', s: 'Failure', b: e.b }; }
  if (S.mode === 'gyro' && S.gy === 'prec' && gyState.pushing) c = { k: 'amber', s: 'Push', b: S.spin ? 'Force on top, the axis turns sideways' : 'Force on top, the rotor tilts' };
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#spinBtn', 'spin', () => setTime(S.gy === 'prec' ? 1 : S.t));
$$('#faultSeg [data-f]').forEach(b => b.addEventListener('click', () => act('fault:' + b.dataset.f)));
$$('#gySeg [data-g]').forEach(b => b.addEventListener('click', () => act('gy:' + b.dataset.g)));
$$('#cmpSeg [data-c]').forEach(b => b.addEventListener('click', () => act('cmp:' + b.dataset.c)));
$$('#hemiSeg [data-h]').forEach(b => b.addEventListener('click', () => act('hemi:' + b.dataset.h)));
$('#latSl').addEventListener('input', e => { S.lat = +e.target.value; changed(); syncUi(); });
$('#mlatSl').addEventListener('input', e => { S.mlat = +e.target.value; cmpRecompute(); evBuilt = null; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const tTxt = () => S.mode === 'gyro' && S.gy === 'earth' ? Math.floor(S.t + 1e-6) + ' h' : Math.floor(S.t + 1e-6) + ' s';
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#spinBtn').checked = S.spin;
  $$('#faultSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.fault));
  $$('#gySeg [data-g]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === S.gy));
  $$('#cmpSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cmp));
  $$('#hemiSeg [data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === S.hemi));
  $('#gySpinBox').hidden = !/rigid|prec/.test(S.gy); $('#gyLatBox').hidden = S.gy !== 'earth';
  $('#latSl').value = S.lat; setOut('#latOut', Math.abs(S.lat) + '° ' + (S.lat > 0 ? 'N' : S.lat < 0 ? 'S' : '') + ' · ' + Math.abs(15 * Math.sin(S.lat * DEG)).toFixed(1) + '° per hour');
  $('#mlatSl').value = S.mlat; setOut('#mlatOut', S.mlat + '° · dip ' + Math.abs(Math.round(dipOf(S.mlat))) + '°');
  $('#gyFaceH').hidden = $('#gyFace').hidden = /rigid|prec/.test(S.gy);
  setOut('#gyFaceH', { ai: 'Attitude indicator', di: 'Heading indicator', turn: 'Turn indicator', earth: 'Heading indicator on the ground' }[S.gy] || '');
  setOut('#gyIntro', GY_INTRO[S.gy]);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = runT(); tSl.value = S.t; setOut('#tOut', tTxt());
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'pitot' ? 'Instruments: ' + FAULTS[S.fault].n : S.mode === 'gyro' ? GY[S.gy].n : 'Magnetic compass · ' + (S.hemi === 'N' ? 'north' : 'south'));
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Total pressure', 'static + dynamic'], ['Dynamic pressure', '½ ρ V²'], ['VSI lag', 'a few seconds'], ['Rate one turn', '3°/s · 2 min for 360°'],
    ['Apparent drift', '15° × sin(latitude) per hour'], ['At 47° N', `${(15 * Math.sin(47 * DEG)).toFixed(1)}° per hour`], ['Align the DI', 'every 10 to 15 min'], ['Dip around Zurich', 'about 63°'],
    ['Acceleration error', 'ANDS (north)'], ['Turning error', 'UNOS (north)']];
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
  if (S.mode === 'pitot') { psPlace(dt); psFaces(); }
  else if (S.mode === 'gyro') gyPlace(dt);
  else cmpPlace();
}
let last = performance.now(), lastUi = 0, faceT = -1;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 120 : 400)) return; lastPanel = now;
  if (S.mode === 'pitot' && !$('[data-panel=pitot]').hidden) { drawPsChart(); const e = $('#psEv'); if (evBuilt !== 'p' + S.fault) { evBuilt = 'p' + S.fault; evList(e, PSR.ev.map(x => ({ t: x.t, b: x.b, s: x.s }))); } markEv(e); }
  if (S.mode === 'gyro' && !$('[data-panel=gyro]').hidden) { if (!$('#gyFace').hidden) drawGyroFace($('#gyFace')); setOut('#gyCap', gyCaption()); }
  if (S.mode === 'compass' && !$('[data-panel=compass]').hidden) { drawCmpChart(); const e = $('#cmpEv'), k = 'c' + S.cmp + S.hemi + S.mlat; if (evBuilt !== k) { evBuilt = k; evList(e, cmpEvents()); } markEv(e); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } dirty = true; }
  if (S.mode === 'pitot' || S.mode === 'gyro' && S.play) dirty = true; // Luft in den Leitungen, Läufer drehen
  placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; dirty = true;
  }
  // Sicht des Piloten: Kamera sitzt fest hinter dem Kompass und dreht mit dem Flugzeug
  controls.enabled = !(S.mode === 'compass' && S.view === 'compass');
  if (!controls.enabled && !tw) { const c = camPose('compass'); if (c.p.distanceToSquared(camera.position) > 1e-8) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); dirty = true; } }
  else if (controls.update()) dirty = true;
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    const face = S.mode === 'gyro' && !/rigid|prec/.test(S.gy); hudCv.hidden = !face;
    $('#hud').classList.toggle('empty', !hh && !face && matchMedia('(max-width:820px)').matches);
    if (face && faceT !== S.t) { faceT = S.t; drawGyroFace(hudCv); }
    setOut('#hudCap', S.mode === 'gyro' ? gyCaption() : S.mode === 'pitot' ? (PS_PHASES.filter(p => p[0] <= S.t).pop() || [0, ''])[1] : (CMP[S.cmp].n));
    setOut('#tOut', tTxt());
    if (document.activeElement !== tSl) tSl.value = S.t;
    dirty = true;
  }
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { pitot: 'pitot', gyro: 'gyro', compass: 'compass' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, 'all'); S.play = true; } syncUi(); }, onLayout: resize });
setMode('pitot', 0, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.INSTR = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, get PSR() { return PSR; }, get CMR() { return CMR; } };
