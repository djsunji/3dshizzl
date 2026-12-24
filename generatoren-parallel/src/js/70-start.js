// Start: Ort wählen, Ablauf des Synchronisierens, Kameras, Beschriftungen, Kurven, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, lastMode = '', snapNext = true, eqk = 0, cur0 = {};
const sm = {}, snap = () => { snapNext = true; };
const SPIN = 100, SLOW = 10;                                                     // Grad je Sekunde des Läufers im Bild; Drift und Schwingung sind zehnmal verlangsamt
const vKey = () => S.mode === 'net' ? S.net : S.mode, isPair = () => S.mode === 'syn' || S.mode === 'shr';
const TABOF = { syn: 'sync', shr: 'share', net: 'net', dc: 'dc' };
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }

/* ---------- Schliessen und Einschwingen ---------- */
// Z.st: 'open' offen, 'swing' schwingt ein, 'lock' im Gleichtakt, 'trip' Schutz hat geöffnet
const Z = { st: 'open', t: 0, w: 0, res: null, sh: 0, shake: 0, wait: 0 };
function syncReset() { Object.assign(Z, { st: 'open', t: 0, w: 0, res: null, sh: 0, shake: 0, wait: 0 }); ARC.stop(); }
function closeGb() { if (S.closed) return; const r = R.closing(S.v2, S.phi, S.seq); Object.assign(Z, { st: 'swing', t: 0, w: (S.f2 - R.N.f) * 360, res: r, phi0: S.phi, sh: 0, shake: r.kind === 'bang' ? 1 : r.kind === 'jolt' ? 0.35 : 0 }); S.closed = true; if (r.i > R.LIM.good) ARC.fire(clamp(r.i / 4, 0.25, 1)); snapNext = false; }
function openGb() { S.closed = false; S.auto = false; Object.assign(Z, { st: 'open', t: 0, sh: 0, res: null }); }
function stepSync(dt) {
  Z.t += dt; Z.shake = Math.max(0, Z.shake - dt * 1.6);
  if (S.closed) {
    if (Z.st === 'swing') { const o = { phi: S.phi, w: Z.w }; R.swing(o, dt / SLOW); S.phi = R.wrap(o.phi); Z.w = o.w; if (Z.res.kind === 'bang' && Z.t > 0.45) { S.closed = false; S.auto = false; Z.st = 'trip'; Z.t = 0; S.f2 = R.N.f; syncUi(); } else if (Z.t > 2.2 && Math.abs(S.phi) < 1.5) { Z.st = 'lock'; S.phi = 0; S.f2 = R.N.f; S.auto = false; syncUi(); } }
    else S.phi = 0; Z.sh = Math.min(1, Z.sh + dt / 2.6); return;
  }
  if (S.auto) {
    const g = (k, v, s) => { S[k] += clamp(v - S[k], -dt * s, dt * s); }; g('v2', R.N.v, 6); const far = Math.abs(R.wrap(S.phi)); g('f2', far < 60 ? 400.3 : 400.9, 1.6); uiDirty = true; if (S.seq < 0) Z.wait += dt; else if (R.ready(S) && S.phi > -4 && S.phi < 1 && Math.abs(S.v2 - 115) < 0.5) { closeGb(); syncUi(); return; }
  }
  S.phi = R.wrap(S.phi + (S.f2 - R.N.f) * 360 * dt / SLOW);
}

/* ---------- Kameras ---------- */
const VIEWS = {
  syn: [['all', 'Everything', 'All'], ['rot', 'Rotors', 'Rotors'], ['gb', 'Breaker and lamps', 'Lamps'], ['dial', 'Synchroscope', 'Dial'], ['scope', 'Oscilloscope', 'Scope']],
  shr: [['all', 'Everything', 'All'], ['rot', 'Rotors', 'Rotors'], ['cols', 'Load columns', 'Load'], ['scope', 'Oscilloscope', 'Scope']],
  jumbo: [['all', 'Power board', 'Board'], ['jet', 'In the aircraft', 'Aircraft']],
  twin: [['all', 'Power board', 'Board']],
  dc: [['all', 'Both generators', 'All']],
};
function buildViews() {
  const seg = $('#camSeg'), k = vKey(); if (seg._k === k) return; seg._k = k;
  seg.innerHTML = VIEWS[k].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
function place() {
  const jet = S.mode === 'net' && S.net === 'jumbo' && S.view === 'jet'; if (jet) buildJet(); PAIR.visible = isPair(); DCG.visible = S.mode === 'dc'; JB.g.visible = S.mode === 'net' && S.net === 'jumbo' && !jet; TB.g.visible = S.mode === 'net' && S.net === 'twin'; JET.visible = jet;
  FLOOR.m.visible = FLOOR.s.visible = isPair() || S.mode === 'dc'; FLOOR.put(0, -2.3, -0.4, 15, 9); keyL.position.set(-5, 12, 11); keyL.target.position.set(0, 0, 0); keyL.target.updateMatrixWorld(); camera.near = jet ? 0.5 : 0.1; camera.far = jet ? 600 : 200; camera.updateProjectionMatrix(); controls.maxDistance = jet ? 260 : 45; controls.minDistance = jet ? 5 : 0.8;
}
function setMode(m, view, force) { const same = S.mode === m && !force; S.mode = m; if (m === 'shr') { S.closed = true; } buildViews(); if (!same) snap(); go(view || (same ? S.view : 'all')); changed(); }
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud && !ph ? 268 : 0, t = ph ? 46 : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.y === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// Ziel x, y, z, Richtung zur Kamera, Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; };
  const pair = { all: () => P(0, 2.2, 0, 0.02, 0.16, 1, 11.4, 9.6), rot: () => P(0, -0.1, 0.5, 0.05, 0.22, 1, 11.2, 4.7), gb: () => P(2.2, 2.75, 0.3, -0.05, 0.1, 1, 5.4, 2.9), dial: () => P(0, 0.55, 0.4, 0, 0.05, 1, 3.4, 2.5), cols: () => P(0, 0.35, 0.4, 0.04, 0.1, 1, 3.8, 3.9), scope: () => P(0, 5.75, -0.2, 0, 0.04, 1, 7.0, 2.9) };
  return { syn: pair, shr: pair, jumbo: { all: () => P(0, 0.1, 0, 0.05, 0.06, 1, 13.7, 10.1), jet: () => P(-1, 0.5, 0, 0.42, 0.8, 0.62, 74, 52) }, twin: { all: () => P(0, -0.1, 0, 0.05, 0.06, 1, 10.9, 8.5) }, dc: { all: () => P(0, 0.05, 0, 0.06, 0.2, 1, 11.0, 6.0) } }[vKey()][id]();
}
let tw = null, home = null, novWas = null;
function refit() { const n = document.body.classList.contains('ar-fk-nov'); if (n === novWas) return; novWas = n; if (home && !phone() && (tw || camera.position.distanceTo(home) < 0.05)) go(S.view); }
function go(id, instant) {
  const L = VIEWS[vKey()].map(v => v[0]); if (L.indexOf(id) < 0) id = 'all'; const jw = JET.visible; S.view = id; place(); const kind = isPair() ? 'pair' : vKey(), fresh = lastMode !== kind || jw !== JET.visible; lastMode = kind;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  const c = camPose(id); home = c.p; renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m : [m]).includes(vKey()) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, PR = ['syn', 'shr'], inL = f => () => document.body.classList.contains('rl-open') && f(), GR = '#6b7784';
label('Generator 1', 'feeds the bus', SRC.g1, W3(-GX - 1.0, 1.75, 0.5), at(PR, 'all', 'rot'), 1); label('Generator 2', '', SRC.g2, W3(GX + 1.0, 1.75, 0.5), at(PR, 'all', 'rot'), 1); label('Breaker 1', 'GCB 1', GR, W3(-GX, 3.35, 0.2), at(PR, 'all'), 4); label('Breaker 2', 'GCB 2', GR, W3(GX, 3.35, 0.2), at(PR, 'all', 'gb'), 1); label('Lamp', 'between generator and bus', '#e59a12', W3(0.94, 3.2, 0.2), () => at('syn', 'all', 'gb')() && !S.closed, 2); label('Bus', 'phases A, B, C', GR, W3(-1.6, 4.25, 0), at(PR, 'all', 'gb'), 4); label('Load', '', '#e59a12', W3(1.05, -1.6, 0.3), at(PR, 'all'), 5);
label('Synchroscope', '', GR, W3(0, 1.55, 0.35), at('syn', 'all', 'dial', 'rot'), 2); label('Oscilloscope', '', GR, W3(0, 6.9, -0.2), at(PR, 'all'), 3); label('Rotor', 'an electromagnet', '#d23a3f', () => { const a = GEN[0].rot.rotation.z; return V(-GX + 0.8 * Math.cos(a), 0.8 * Math.sin(a), 0.9); }, at(PR, 'rot'), 2); label('Field winding', '', '#c8743a', () => { const a = GEN[1].rot.rotation.z + Math.PI; return V(GX + 0.5 * Math.cos(a), 0.5 * Math.sin(a), 0.85); }, at('shr', 'all', 'rot'), 2); label('Common field', 'of the network', CF2, () => { const a = GEN[1].gh.rotation.z; return V(GX + 1.3 * Math.cos(a), 1.3 * Math.sin(a), 1.0); }, () => at('shr', 'rot')() && GEN[1].gh.visible, 0); label('Torque', 'from the drive', '#7c3aed', W3(GX + 1.7, -0.9, 0.7), at('shr', 'all', 'rot'), 2); label('kW', 'real', GR, W3(-0.95, 2.05, 0.35), at('shr', 'all', 'cols'), 1); label('kvar', 'reactive', GR, W3(0.95, 2.05, 0.35), at('shr', 'all', 'cols'), 1);
label('Sync bus', 'in two halves', SRC.par, W3(-4.9, 2.02, 0.1), inL(at('jumbo', 'all')), 1); label('Split system breaker', 'SSB', GR, W3(0, 2.36, 0.1), inL(at('jumbo', 'all')), 2); JX.forEach((x, i) => { label('IDG ' + (i + 1), i ? '' : 'generator with drive', SRC['g' + (i + 1)], W3(x + 0.6, -2.98, 0.3), inL(at('jumbo', 'all')), 3 + i); label('BTB ' + (i + 1), '', GR, W3(x + 0.85, 0.3, 0.15), inL(() => at('jumbo', 'all')() && S.gen === '1011'), 4); }); label('APU gen 1', '', SRC.a1, W3(-3.2, 4.45, 0.2), () => at('jumbo', 'all')() && S.apu !== '00', 2); label('APU gen 2', '', SRC.a2, W3(3.2, 4.45, 0.2), () => at('jumbo', 'all')() && S.apu !== '00', 2);
[0, 1, 2, 3].forEach(i => { label('Engine ' + (i + 1), 'drives IDG ' + (i + 1), SRC['g' + (i + 1)], () => JW.pos ? JW.pos[i].clone().add(V(0, 0.8, 0)) : V(0, 0, 0), at('jumbo', 'jet'), 1); }); label('Four AC buses', 'main equipment centre', SRC.par, () => JA(8.6, -0.9, 0), at('jumbo', 'jet'), 1); label('APU', 'two generators', SRC.a1, () => JA(71.5, 2.4, 0), at('jumbo', 'jet'), 2);
label('Tie bus', '', GR, W3(-1.6, 2.85, 0.1), inL(at('twin', 'all')), 1); [-3.1, 3.1].forEach((x, i) => { label('Gen ' + (i + 1), 'engine ' + (i + 1), SRC['g' + (i + 1)], W3(x + 0.62, -2.15, 0.3), inL(at('twin', 'all')), 2); }); label('APU gen', '', SRC.a, W3(0.7, -2.15, 0.3), inL(at('twin', 'all')), 3);
label('Gen 1', '', SRC.g1, W3(-DX, -0.2, 0.6), at('dc'), 1); label('Gen 2', '', SRC.g2, W3(DX, -0.2, 0.6), at('dc'), 1); label('Regulator', 'sets the field', GR, W3(-DX + 1.55, 0.95, 0.2), at('dc'), 2); label('Equalising line', '', '#16b8a6', W3(0, 0.6, 0.1), () => at('dc')() && S.eqz, 2); label('Reverse current relay', '', GR, W3(-DX - 0.1, 2.15, 0.2), at('dc'), 2); label('Ammeter', '', GR, W3(DX + 0.6, 1.0, 0.2), at('dc'), 4);

/* ---------- Kurven ---------- */
const SC = { bg: '#0a1a17', grid: '#1d3d37', a: '#62a5ff', b: '#ff9d4a' };
function wave() {
  const a = S.t; if (S.mode === 'syn') { const lk = Z.st === 'lock'; return { now: a, max: 215, unit: 'V', ch: [[x => 163 * Math.cos(x * DEG), SC.a, lk ? 5 : 2.6], [x => S.v2 * Math.SQRT2 * Math.cos((x + S.phi) * DEG), SC.b, 2.6]] }; }
  if (S.mode === 'shr') { const i = [0, 1].map(k => [Math.hypot(sm['P' + k], sm['Q' + k]) / 90 * R.N.amp * Math.SQRT2, Math.atan2(sm['Q' + k], sm['P' + k]) / DEG]); return { now: a, max: 560, unit: 'A', ch: [[x => i[0][0] * Math.cos((x - i[0][1]) * DEG), SC.a, 4.6], [x => i[1][0] * Math.cos((x - i[1][1]) * DEG), SC.b, 2.4]] }; } return null;
}
function drawScope(c) {
  const w = wave(), g = c.getContext('2d'), W = c.width, H = c.height, span = 720; g.setTransform(1, 0, 0, 1, 0, 0); g.setLineDash([]); g.fillStyle = SC.bg; g.fillRect(0, 0, W, H); if (!w) return; const X = u => u * W, Y = v => H / 2 - v / w.max * H * 0.45, z = W / 480; g.lineWidth = 1; g.strokeStyle = SC.grid; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(W * i / 10, 0); g.lineTo(W * i / 10, H); } for (let i = 1; i < 6; i++) { g.moveTo(0, H * i / 6); g.lineTo(W, H * i / 6); } g.stroke(); g.strokeStyle = '#4d7a70'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  // getriggert auf Generator 1: seine Welle steht still, die andere wandert
  for (const [f, col, lw] of w.ch) { g.strokeStyle = col; g.lineWidth = lw * z; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 200; i++) { const y = Y(clamp(f(i / 200 * span - 180), -w.max, w.max)); i ? g.lineTo(X(i / 200), y) : g.moveTo(0, y); } g.stroke(); }
  g.fillStyle = '#8fc2b5'; g.font = `600 ${15 * z}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(Math.round(w.max * 0.9) + ' ' + w.unit, 6 * z, 5 * z);
}
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
function axes(cvs, x0, x1, y0, y1, xs, ys, xl, yl) { const b = chartBase(cvs), g = b.g, L = 62, r = 16, t = 34, u = b.H - 52; b.X = v => L + (v - x0) / (x1 - x0) * (b.W - L - r); b.Y = v => u - (v - y0) / (y1 - y0) * (u - t); g.font = `500 17px ${FONT}`; g.fillStyle = b.muted; g.strokeStyle = b.grid; g.lineWidth = 1; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const v of ys) { g.beginPath(); g.moveTo(L, b.Y(v)); g.lineTo(b.W - r, b.Y(v)); g.stroke(); g.fillText(fmt(v), L - 7, b.Y(v)); } g.textAlign = 'center'; g.textBaseline = 'top'; for (const v of xs) { g.beginPath(); g.moveTo(b.X(v), t); g.lineTo(b.X(v), u); g.stroke(); g.fillText(fmt(v), b.X(v), u + 6); } g.textAlign = 'right'; g.fillText(xl, b.W - r, u + 28); g.textAlign = 'left'; g.fillText(yl, L + 2, 6); return b; }
const path = (g, pts, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); }, dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function drawSurge(cvs) { const b = axes(cvs, -180, 180, 0, 6, [-180, -90, 0, 90, 180], [0, 1, 2, 3, 4, 5], 'phase difference, degrees', 'surge, times rated current'), p = [], col = R.closing(S.v2, S.phi, S.seq).kind; for (let a = -180; a <= 180; a += 3) p.push([b.X(a), b.Y(R.closing(S.v2, a, S.seq).i)]); path(b.g, [[b.X(-180), b.Y(R.LIM.trip)], [b.X(180), b.Y(R.LIM.trip)]], '#e0364b', 2, [7, 5]); path(b.g, p, '#1d6fe0', 4); dot(b.g, b.X(clamp(S.phi, -180, 180)), b.Y(R.closing(S.v2, S.phi, S.seq).i), { good: '#1fb866', jolt: '#f2a516', bang: '#e0364b' }[col], 9); }
function drawPQ(cvs) {
  const b = axes(cvs, -60, 120, -60, 120, [-50, 0, 50, 100], [-50, 0, 50, 100], 'kW', 'kvar'), g = b.g, p = []; for (let a = 0; a <= 360; a += 4) { const x = 90 * Math.cos(a * DEG), y = 90 * Math.sin(a * DEG); if (x >= -60 && y >= -60) p.push([b.X(x), b.Y(y)]); else if (p.length && p[p.length - 1]) p.push(null); } let seg = []; for (const q of p.concat([null])) { if (q) seg.push(q); else { if (seg.length > 1) path(g, seg, '#e0364b', 2.5, [8, 5]); seg = []; } }
  const cl = v => clamp(v, -58, 118); [0, 1].forEach(i => { const x = b.X(cl(sm['P' + i])), y = b.Y(cl(sm['Q' + i])); path(g, [[b.X(0), b.Y(0)], [x, y]], GC[i], 5 - i * 2); dot(g, x, y, GC[i], 10 - i * 2); });
}

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), row = (n, a, c) => `<tr><td>${n}</td><td class="${c === true || c === 'bad' ? 'bad' : 'ok'}">${a}</td></tr>`, good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`, mark = ok => ok ? good('✓') : bad('✗');
const srcName = l => !l || !l.length ? 'no power' : l.length > 1 ? 'parallel' : { g1: 'gen 1', g2: 'gen 2', g3: 'gen 3', g4: 'gen 4', a: 'APU', a1: 'APU 1', a2: 'APU 2' }[l[0]];
function hudHtml() {
  if (S.mode === 'syn') {
    if (S.closed || Z.st === 'trip') { const r = Z.res; return row('Breaker 2', S.closed ? 'closed' : 'tripped', !S.closed) + (r ? row('Closed at', fmt(Math.abs(Z.phi0)) + '°', Math.abs(Z.phi0) > 30) + row('Peak current', f1(r.i) + ' × rated', r.kind !== 'good') : '') + (S.closed ? row('Phase', fmt(S.phi) + '°') : ''); }
    const c = R.checks(S); return row('Sequence', (S.seq > 0 ? 'A B C ' : 'A C B ') + mark(c.seq)) + row('Voltage', fmt(S.v2) + ' V ' + mark(c.v)) + row('Frequency', f1(S.f2) + ' Hz ' + mark(c.f)) + row('Phase', fmt(Math.abs(S.phi)) + '° ' + mark(c.ph && c.seq));
  }
  if (S.mode === 'shr') { const r = cur0; return `<tr><th></th><th>Gen 1</th><th>Gen 2</th></tr>` + [['kW', r.P], ['kvar', r.Q], ['kVA', r.S]].map(([n, v], k) => `<tr><td>${n}</td>${[0, 1].map(i => `<td class="${k === 2 && r.over[i] || k < 2 && v[i] < -0.5 ? 'bad' : 'ok'}">${fmt(v[i])}</td>`).join('')}</tr>`).join('') + `<tr class="mi"><td>Bus</td><td colspan="2" class="ok">${fmt(r.v)} V · ${f1(r.f)} Hz</td></tr>`; }
  if (S.mode === 'net') { const r = cur0; if (S.net === 'jumbo') return [1, 2, 3, 4].map(n => row('AC bus ' + n, srcName(r.at['b' + n]), !r.at['b' + n].length)).join('') + (r.shed ? row('Switched off', r.shed > 1 ? 'galleys, utility' : 'galleys', true) : ''); return [1, 2].map(n => row('AC bus ' + n, srcName(r.at['b' + n]), !r.at['b' + n].length)).join('') + (r.shed ? row('Switched off', 'galleys', true) : '') + (S.vf ? row('Frequency', '480 / 512 Hz') : ''); }
  const r = cur0; return `<tr><th></th><th>Gen 1</th><th>Gen 2</th></tr><tr><td>Setting</td><td>${f1(S.d1)} V</td><td>${f1(S.d2)} V</td></tr><tr><td>Current</td>${r.i.map(x => `<td class="${x < -0.5 ? 'bad' : 'ok'}">${fmt(x)} A</td>`).join('')}</tr>` + `<tr><td>Bus</td><td colspan="2" class="ok">${f1(r.u)} V</td></tr>`;
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function outs() {
  const r = cur0; if (S.mode === 'syn') { const q = R.closing(S.v2, S.phi, S.seq), c = R.checks(S), miss = [!c.seq && 'phase sequence', !c.v && 'voltage', !c.f && 'frequency', !c.ph && 'phase angle'].filter(Boolean); setHtml($('#syOut'), Z.st === 'lock' ? good('In step.') + ' Generator 2 carries half of the load.' : Z.st === 'swing' ? 'Swinging into step …' : Z.st === 'trip' ? bad('Tripped.') + ` ${f1(Z.res.i)} times the rated current. The protection opened the breaker.` : (miss.length ? bad('Not yet:') + ' ' + miss.join(', ') + '.' : good('Ready to close.')) + ` Closing now gives about <b>${f1(q.i)}</b> times the rated current.`); }
  else if (S.mode === 'shr') { const ov = r.over.indexOf(true); setHtml($('#shOut'), !S.g2on ? 'Generator 1 carries everything.' + (ov >= 0 ? ' ' + bad('Overload.') : '') : !S.drv ? bad('Reverse power:') + ' the bus drives generator 2 as a motor.' : ov >= 0 ? bad('Generator ' + (ov + 1) + ' overloaded:') + ` ${fmt(r.S[ov])} kVA.` : S.xf ? bad('Excitation fault.') + ` Bus at ${fmt(r.v)} V, generator 2 at ${fmt(r.Q[1])} kvar.` : Math.abs(r.P[0] - r.P[1]) < 4 && Math.abs(r.Q[0] - r.Q[1]) < 4 ? good('Shared equally.') : `Difference: ${fmt(Math.abs(r.P[1] - r.P[0]))} kW and ${fmt(Math.abs(r.Q[1] - r.Q[0]))} kvar.`); }
  else if (S.mode === 'net') { const dead = Object.keys(r.load).filter(b => !r.at[b].length).map(b => 'AC bus ' + b[1]); setHtml($('#neOut'), (dead.length ? bad('No power:') + ' ' + dead.join(', ') + '. ' : good('All buses have power.') + ' ') + (r.groups > 1 ? `${r.groups} separate networks.` : r.groups ? 'One network.' : '') + (r.shed ? ' Galleys' + (r.shed > 1 ? ' and utility loads' : '') + ' are switched off.' : '')); }
  else setHtml($('#dcOut'), r.off >= 0 ? `Relay of gen ${r.off + 1} is ` + bad('open') + `. Gen ${2 - r.off} carries ${fmt(S.il)} A.` : r.i.some(x => x < -0.5) ? bad('Reverse current:') + ` ${fmt(Math.abs(Math.min(...r.i)))} A flow into gen ${r.i[0] < 0 ? 1 : 2}.` : `Bus <b>${f1(r.u)} V</b>. Gen 1 gives <b>${fmt(r.i[0])} A</b>, gen 2 <b>${fmt(r.i[1])} A</b>.`);
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const r = cur0; if (S.mode === 'syn') { const k = R.checks(S); c = Z.st === 'trip' ? ['red', 'Bang', f1(Z.res.i) + ' × rated current'] : Z.st === 'swing' ? Z.res.kind === 'good' ? ['green', 'Closed', 'Slides into step'] : ['amber', 'Jolt', 'Rotor is pulled into step'] : Z.st === 'lock' ? S.v2 > 120 || S.v2 < 110 ? ['amber', 'In step', 'Reactive current circulates'] : ['green', 'In step', 'Load is shared'] : S.auto ? S.seq < 0 ? ['red', 'Synchroniser', 'Refuses: wrong sequence'] : ['blue', 'Synchroniser', Math.abs(S.v2 - 115) > 1 ? 'Matches voltage' : Math.abs(S.f2 - 400) > 1 ? 'Matches frequency' : 'Waits for the phase'] : R.ready(S) ? ['green', 'Now', 'Ready to close'] : S.seq < 0 ? ['red', 'Phase sequence', 'Never in phase'] : null; }
  else if (S.mode === 'shr') c = !S.g2on ? r.over[0] ? ['red', 'Breaker 2 open', 'Generator 1 overloaded'] : ['blue', 'Breaker 2 open', 'Generator 1 alone'] : !S.drv ? ['red', 'Reverse power', 'Generator 2 is a motor'] : S.xf > 0 ? ['red', 'Bus voltage high', 'Generator 2 over-excited'] : S.xf < 0 ? ['red', 'Bus voltage low', 'Generator 2 under-excited'] : r.over.includes(true) ? ['red', 'Overload', 'Generator ' + (r.over.indexOf(true) + 1) + ' overloaded'] : null;
  else if (S.mode === 'net') { const d = Object.keys(r.load).filter(b => !r.at[b].length); c = S.tx === 'over' && S.net === 'twin' ? ['green', 'For an instant', 'Both feed the buses'] : d.length ? ['red', 'No power', d.map(b => 'AC bus ' + b[1]).join(', ') + ' dead'] : S.land && S.net === 'jumbo' ? ['blue', 'Autoland', 'Buses separated'] : null; }
  else c = r.off >= 0 ? ['amber', 'Relay open', 'Gen ' + (r.off + 1) + ' disconnected'] : r.i.some(x => x < -0.5) ? ['red', 'Reverse current', 'Gen ' + (r.i[0] < 0 ? 1 : 2) + ' is a motor'] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
const JB0 = { gen: '1111', bad: '0000', iso: '0000', land: false, apu: '00', ssb: true };
const JP = { norm: {}, g2: { gen: '1011' }, g3: { gen: '1101' }, g34: { gen: '1100' }, one: { gen: '1000' }, ssb: { ssb: false }, short3: { bad: '0010' }, land: { land: true }, land2: { gen: '1011', land: true }, m2: { gen: '1011', iso: '0001' }, m3: { gen: '1011', iso: '1011' }, apu: { gen: '0000', apu: '11' } };
const TW0 = { tg: '11', ta: false, tx: '', vf: false }, TP = { norm: {}, g1: { tg: '01' }, g1apu: { tg: '01', ta: true }, apu: { tg: '00', ta: true }, over: { tg: '00', ta: true, tx: 'over' }, brk: { tg: '00', ta: true, tx: 'break' }, done: { tg: '10', ta: true }, vf: { vf: true }, vf1: { vf: true, tg: '01' } };
const flip = (s, i) => [...s].map((c, k) => k === i ? (c === '1' ? '0' : '1') : c).join('');
function toNet(n) { if (S.mode === 'net' && S.net === n) return; S.net = n; setMode('net', 'all', true); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = m => { if (S.mode !== m) setMode(m); }, open = () => { to('syn'); if (S.closed || Z.st !== 'open') { openGb(); ARC.stop(); } S.auto = false; }, shr = () => { if (S.mode !== 'shr') { S.closed = true; setMode('shr'); } };
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { if (v === 'jet') toNet('jumbo'); go(v); syncUi(); return; }
  if (k === 'f2') { open(); S.f2 = +v; if (+v !== 400) S.play = true; } else if (k === 'v2') { open(); S.v2 = +v; } else if (k === 'phi') { open(); S.phi = +v; if (S.f2 !== 400) S.play = false; } else if (k === 'seq') { open(); S.seq = +v; S.play = true; } else if (k === 'lampx') { open(); S.lampx = v === '1'; S.play = true; } else if (k === 'strobe') { S.strobe = v === '1'; S.play = true; }
  else if (k === 'mess') { open(); Object.assign(S, v === '2' ? { f2: 397, v2: 124, phi: 150, seq: 1 } : { f2: 401, v2: 122, phi: 70, seq: 1 }); S.play = true; }
  else if (k === 'close') { to('syn'); S.play = true; if (v === '1') { if (S.closed) return; closeGb(); } else { openGb(); ARC.stop(); if (S.f2 === 400 && S.v2 === 115) { S.f2 = 400.4; S.phi = -60; } } } else if (k === 'slam') { open(); S.f2 = 400; S.v2 = 115; S.seq = 1; S.phi = +v; S.play = true; closeGb(); }
  else if (k === 'autom') { open(); S.seq = 1; if (R.ready(S) || Math.abs(S.v2 - 115) < 1) { S.f2 = 397; S.v2 = 124; S.phi = 150; } S.auto = true; S.play = true; } else if (k === 'seqa') { open(); S.seq = -1; S.auto = true; S.play = true; }
  else if (k === 'tf2') { shr(); S.tf2 = +v; S.eq = false; } else if (k === 'tv2') { shr(); S.tv2 = +v; S.eq = false; } else if (k === 'kw') { shr(); S.kw = +v; if (S.kvar > 55 && +v <= 80) S.kvar = 40; } else if (k === 'eq') { shr(); S.eq = v === '1'; S.play = true; } else if (k === 'gb2') { shr(); S.g2on = v === '1'; if (S.g2on) S.drv = true; S.play = true; } else if (k === 'drv') { shr(); S.drv = v === '1'; S.g2on = true; S.play = true; } else if (k === 'xf') { shr(); S.xf = +v; S.g2on = true; S.play = true; }
  else if (k === 'net') toNet(v); else if (k === 'jb') { toNet('jumbo'); Object.assign(S, JB0, JP[v]); S.play = true; } else if (k === 'tw') { toNet('twin'); Object.assign(S, TW0, TP[v]); S.play = true; } else if (k === 'tg') { toNet('jumbo'); S.apu = '00'; S.gen = flip(S.gen, +v); } else if (k === 'ts') { toNet('jumbo'); S.bad = flip(S.bad, +v); if (S.apu !== '00') { S.apu = '00'; S.gen = '1111'; } }
  else if (k === 'd2') { to('dc'); S.d2 = +v; } else if (k === 'eqz') { to('dc'); S.eqz = v === '1'; } else if (k === 'cut') { to('dc'); S.cut = v === '1'; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011, m = S.mode, all = (z, o) => Object.keys(z).every(n => S[n] === (n in o ? o[n] : z[n]));
  switch (k) {
    case 'view': return S.view === v; case 'f2': return m === 'syn' && !S.closed && eq(S.f2, +v); case 'v2': return m === 'syn' && eq(S.v2, +v); case 'phi': return m === 'syn' && !S.closed && Math.abs(Math.abs(S.phi) - Math.abs(+v)) < 0.5 && (S.f2 === 400 || !S.play); case 'seq': return S.seq === +v; case 'lampx': return S.lampx === (v === '1'); case 'strobe': return S.strobe === (v === '1');
    case 'close': return S.closed === (v === '1'); case 'slam': return !!Z.res && eq(Z.phi0, +v); case 'autom': return S.auto && S.seq > 0; case 'seqa': return S.auto && S.seq < 0;
    case 'tf2': return S.tf2 === +v; case 'tv2': return S.tv2 === +v; case 'kw': return S.kw === +v; case 'eq': return S.eq === (v === '1'); case 'gb2': return S.g2on === (v === '1'); case 'drv': return S.drv === (v === '1'); case 'xf': return S.xf === +v;
    case 'net': return m === 'net' && S.net === v; case 'jb': return m === 'net' && S.net === 'jumbo' && all(JB0, JP[v]); case 'tw': return m === 'net' && S.net === 'twin' && all(TW0, TP[v]); case 'tg': return S.gen[+v] === '1' && S.apu === '00'; case 'ts': return S.bad[+v] === '1'; case 'd2': return eq(S.d2, +v); case 'eqz': return S.eqz === (v === '1'); case 'cut': return S.cut === (v === '1');
  } return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
$('#clBtn').addEventListener('click', () => act(S.closed ? 'close:0' : Z.st === 'trip' ? 'mess:1' : 'close:1'));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); }), leave = () => { if (S.closed || Z.st !== 'open') openGb(); S.auto = false; };
slide('#f2', v => { leave(); S.f2 = Math.round(v * 10) / 10; }); slide('#v2', v => { leave(); S.v2 = v; }); slide('#t2', v => { S.tf2 = v; S.eq = false; }); slide('#e2', v => { S.tv2 = v; S.eq = false; }); slide('#kw', v => { S.kw = v; }); slide('#kq', v => { S.kvar = v; }); slide('#d1', v => { S.d1 = v; }); slide('#d2', v => { S.d2 = v; }); slide('#il', v => { S.il = v; });
const swi = (id, k, fn) => $(id + 'Btn').addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lbl', 'labels'); swi('#au', 'auto', () => { const on = S.auto; if (S.closed || Z.st !== 'open') openGb(); S.auto = on; if (on) S.play = true; }); swi('#st', 'strobe'); swi('#st2', 'strobe'); swi('#lx', 'lampx'); swi('#eq', 'eq'); swi('#gb', 'g2on'); swi('#ez', 'eqz'); swi('#cu', 'cut');
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.auto = false; if (Z.st === 'trip') openGb(); S.phi = +tSl.value; if (S.f2 !== 400) S.play = false; changed(); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && S.mode === 'syn' && !S.closed) { S.play = false; S.phi = R.wrap(S.phi + (e.key === 'ArrowRight' ? 5 : -5)); changed(); syncUi(); e.preventDefault(); }
});
function syncUi() {
  const m = S.mode; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $('#juBox').hidden = S.net !== 'jumbo'; $('#twBox').hidden = S.net !== 'twin'; setOut('#clBtn', S.closed ? 'Open breaker 2' : Z.st === 'trip' ? 'Reset the breaker' : 'Close breaker 2');
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); }; sl('#f2', S.f2, f1(S.f2) + ' Hz'); sl('#v2', S.v2, fmt(S.v2) + ' V'); sl('#t2', S.tf2, sgn(S.tf2, 1) + ' Hz'); sl('#e2', S.tv2, sgn(S.tv2) + ' V'); sl('#kw', S.kw, fmt(S.kw) + ' kW'); sl('#kq', S.kvar, fmt(S.kvar) + ' kvar'); sl('#d1', S.d1, f1(S.d1) + ' V'); sl('#d2', S.d2, f1(S.d2) + ' V'); sl('#il', S.il, fmt(S.il) + ' A');
  for (const [id, k] of [['lbl', 'labels'], ['au', 'auto'], ['st', 'strobe'], ['st2', 'strobe'], ['lx', 'lampx'], ['eq', 'eq'], ['gb', 'g2on'], ['ez', 'eqz'], ['cu', 'cut']]) $('#' + id + 'Btn').checked = S[k];
  $('#timebar').classList.toggle('solo', m !== 'syn'); stage.classList.add('ar-has-time'); tSl.disabled = S.closed; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', { syn: 'Generator 2', shr: 'Load sharing', net: S.net === 'jumbo' ? 'Boeing 747-400' : S.vf ? 'Twin, variable frequency' : 'Twin, split bus', dc: 'DC generators' }[m]); if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { const sp = [['Real load', 'drive torque, kW'], ['Reactive load', 'field current, kvar'], ['Generator limit', 'kVA² = kW² + kvar²'], ['747-400 IDG', '90 kVA, 400 Hz'], ['Closing at 180°', '5 × rated current'], ['Needle speed', '1 turn/s per Hz'], ['Opposite phase', '230 V across contacts'], ['DC', 'voltage only']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
themeHooks.push(() => { COL.forEach(c => { c.t._t = null; }); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; }, calm = matchMedia('(prefers-reduced-motion: reduce)');
let shT = 0;
function step(dt) {
  const m = S.mode, jump = snapNext || !dt; snapNext = false; const near = (k, v, tau) => { sm[k] = jump || sm[k] === undefined ? v : sm[k] + (v - sm[k]) * (1 - Math.exp(-dt / tau)); return sm[k]; }, pd = S.play ? dt : 0; if (S.play && !S.strobe) S.t = (S.t + SPIN * dt) % 360;
  if (m === 'syn') {
    if (pd) stepSync(pd); const u = S.closed ? 2 * Math.abs(Math.sin(S.phi * DEG / 2)) / (2 * R.N.x) : 0, sur = Z.st === 'swing' ? Math.max(0, u) : 0, dv = S.closed ? (S.v2 - 115) / 115 / (2 * R.N.x) : 0, sh = S.closed ? smooth(Z.sh, 0, 1) / 2 : 0, base = 0.62;
    drawPair({ a: S.t, phi: S.phi, I: [clamp(base * 2 * (1 - sh) * 0.75 + sur * 0.6 + Math.abs(dv) * 0.5, 0, 1.6), S.closed ? clamp(base * 2 * sh * 0.75 + sur * 0.8 + Math.abs(dv) * 0.8, 0, 1.6) : 0], fld: [1, S.v2 / 115 * 1.15 - 0.15], tq: [0.75 * (1 - sh), S.closed ? clamp(0.75 * sh - Math.sin(S.phi * DEG) * -1.0 * (Z.st === 'swing' ? 1 : 0), -1.3, 1.3) : 0.04], load: 0.7, bus: 1, kw: 60, lamps: R.lamps(S.v2, S.phi, S.seq, S.lampx), on: S.closed, shr: false, P: [0, 0], Q: [0, 0], d: [0, 0] }, pd);
    PAIR.position.set(calm.matches || !Z.shake ? 0 : Math.sin(Z.t * 70) * 0.05 * Z.shake, calm.matches || !Z.shake ? 0 : Math.cos(Z.t * 91) * 0.04 * Z.shake, 0);
  } else if (m === 'shr') {
    PAIR.position.set(0, 0, 0); eqk = jump ? (S.eq ? 0.95 : 0) : eqk + ((S.eq ? 0.95 : 0) - eqk) * (1 - Math.exp(-pd / 1.3)); const r = R.share({ kw: S.kw, kvar: S.kvar, tf: [S.tf1, S.tf2 * (1 - eqk)], tv: [S.tv1, S.tv2 * (1 - eqk)], x: [0, S.xf], on: [true, S.g2on], drive: [true, S.drv] }); cur0 = r; for (const i of [0, 1]) { near('P' + i, r.P[i], 0.35); near('Q' + i, r.Q[i], 0.35); } const P = [sm.P0, sm.P1], Q = [sm.Q0, sm.Q1], d = P.map(R.angle), I = P.map((p, i) => clamp(Math.hypot(p, Q[i]) / 60, 0, 1.6)), f = Q.map((q, i) => clamp(1 + (q - 20) / 55, 0.35, 2));
    drawPair({ a: S.t + d[0], phi: d[1] - d[0], I, lag: [0, 1].map(i => d[i] + Math.atan2(Q[i], P[i]) / DEG), fld: f, tq: P.map((p, i) => i && !S.g2on ? 0.03 : p / 60), load: clamp(S.kw / 90, 0.3, 1.4), bus: r.v / 115, kw: S.kw, lamps: [0, 0, 0], on: S.g2on, shr: true, P, Q, d }, dt);
  } else if (m === 'net') { cur0 = drawNet(dt); if (JET.visible) drawJet(cur0); } else { const r = cur0 = R.dc({ v: [S.d1, S.d2], il: S.il, eq: S.eqz, cut: S.cut }); near('i1', r.i[0], 0.25); near('i2', r.i[1], 0.25); drawDc2(r, sm, pd); }
  const mv = S.play && !(S.strobe && isPair()) ? dt : 0; for (const K of CURS) if (seen(K.im.parent)) stepCur(K, mv); if (isPair()) { drawScope(SCOPE.cv); SCOPE.tex.needsUpdate = true; } shT += dt; if (shT > 0.12) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 120) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs(); if (vis('sync') && S.mode === 'syn') { drawScope($('#syCv')); drawSurge($('#clCv')); if (S.auto) { $('#f2Sl').value = S.f2; setOut('#f2Out', f1(S.f2) + ' Hz'); $('#v2Sl').value = S.v2; setOut('#v2Out', fmt(S.v2) + ' V'); } } if (vis('share') && S.mode === 'shr') drawPQ($('#pqCv')); }
function frame(now, dt) {
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); step(dt); const sc = isPair() && S.view !== 'scope' && S.view !== 'all';
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); hudCv.hidden = !sc; if (sc) drawScope(hudCv); setOut('#tOut', sgn(Math.round(S.phi)) + '°'); if (document.activeElement !== tSl || S.play) tSl.value = S.phi; }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('net', 'all', true);
Rahmen.init({ onTab: n => { const h = { sync: 'syn', share: 'shr', net: 'net', dc: 'dc' }[n]; if (h && S.mode !== h) { S.play = true; if (h === 'syn') { S.closed = false; syncReset(); if (S.f2 === 400 && !S.phi) S.f2 = 400.5; } if (h === 'shr') S.g2on = true; setMode(h, 'all'); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.GENP = { S, R, Z, act, go, setMode, syncUi, camera, controls, LESSONS, scene, renderer, LB, JW, sm, get cur0() { return cur0; }, isActive, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); }, sim: s => { for (let t = 0; t < s; t += 0.04) step(0.04); } };
