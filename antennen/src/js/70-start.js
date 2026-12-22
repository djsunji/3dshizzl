// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Diagramme (Wertekarte, Menü), Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, lastMode = '', lap = 0;
const PLACES = { wav: WAV, dip: DIP, typ: TYP, mod: MOD, ac: ACG, size: SIZ };
const TABOF = { wav: 'wave', dip: 'ant', typ: 'ant', mod: 'mod', ac: 'ac', size: 'ac' };
const turns = () => S.mode === 'wav' || (S.mode === 'dip' && S.show !== 'pat') || (S.mode === 'typ' && (S.look !== 'pat' || S.type === 'loop')) || S.mode === 'mod';
function changed() { uiDirty = true; lastPanel = 0; renderer.shadowMap.needsUpdate = true; }
const rate = () => ({ wav: 130, dip: 100, typ: 150, mod: 42 })[S.mode] || 0;                       // Grad je Sekunde auf der Zeitleiste

/* ---------- Kameras ---------- */
const VIEWS = {
  wav: [['all', 'From the side', 'Side'], ['cir', 'At an angle', 'Angle'], ['end', 'Along the wave', 'Along']],
  dip: [['all', 'Whole field', 'Field'], ['near', 'At the rod', 'Rod'], ['pat', 'Pattern', 'Pattern'], ['top', 'From above', 'Above'], ['gnd', 'On metal', 'Metal']],
  typ: [['all', 'Whole beam', 'Beam'], ['ant', 'Antenna', 'Antenna'], ['top', 'From above', 'Above'], ['loop', 'With transmitter', 'Station']],
  mod: [['all', 'Everything', 'All'], ['wav', 'Modulated wave', 'Wave'], ['spec', 'Spectrum', 'Spectrum']],
  ac: [['all', 'Whole aircraft', 'All'], ['top', 'From above', 'Above'], ['low', 'From below', 'Below'], ['one', 'Antenna', 'Antenna']],
  size: [['all', 'Quarter wave', 'λ/4']],
};
const viewList = () => VIEWS[S.mode].filter(([v]) => !(S.mode === 'typ' && (S.type === 'loop' ? v === 'all' : v === 'loop')) && !(v === 'gnd' && !S.gnd) && !(v === 'one' && !S.ant));
function buildViews() {
  const seg = $('#camSeg'), l = viewList(), k = l.map(v => v[0]).join() + S.mode; if (seg._k === k) return; seg._k = k; seg.hidden = l.length < 2;
  seg.innerHTML = l.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
function setShadow(e) { keyL.position.set(-0.45 * e * 1.6, e * 1.5, 0.9 * e * 1.2); keyL.target.position.set(0, 0, 0); keyL.target.updateMatrixWorld(); const c = keyL.shadow.camera; Object.assign(c, { left: -e, right: e, top: e, bottom: -e, near: e * 0.05, far: e * 5 }); c.updateProjectionMatrix(); keyL.shadow.normalBias = e * 0.0025; keyL.shadow.bias = -0.0006; }
function placeFloor() {
  const m = S.mode, h = sizeL(), F = { wav: [0, WFL, 0.3, 17, 7], dip: [0, DFL, 0, 12, 10], typ: [0, TFL, 0, 17, 11], mod: [0.2, MFL, 0.8, 17, 9], ac: S.plane === 'c172' ? [-2.9, 0, 0, 15, 15] : [0, 0, 0, 62, 50], size: [0, 0, 0, Math.max(h * 4, 0.2) + (h > 0.35 ? 60 : 0), Math.max(h * 4, 0.2) + (h > 0.35 ? 60 : 0)] }[m];
  FLOOR.put(...F); FLOOR.s.scale.setScalar(m === 'ac' ? 2 : 1); FLOOR.m.material.opacity = m === 'size' ? 0.45 : m === 'ac' ? 0.7 : 1; setShadow(m === 'ac' ? (S.plane === 'c172' ? 7 : 27) : m === 'size' ? clamp(h * 2.2, 0.06, 60) : 13);
}
function setMode(m, view, force) {
  const same = S.mode === m && !force; S.mode = m; for (const k in PLACES) PLACES[k].visible = false; PLACES[m].visible = true; if (m === 'size') ACG.visible = true; hmShow(m === 'size');
  if (m === 'typ' && (S.type === 'dipole' || S.type === 'mono')) S.type = 'yagi'; if (m === 'ac') drawAc(); if (m === 'size') { drawSize(); placeHuman(); } placeFloor(); controls.minDistance = m === 'size' ? 0.01 : 0.6; controls.maxDistance = m === 'ac' ? 170 : m === 'size' ? 1500 : 40; if (m !== 'mod') hush();
  buildViews(); go(view || (same ? S.view : 'all'), force && false); changed();
}
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste. Das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), r = hud && !ph ? 268 : 0, t = ph ? (hud && S.mode === 'size' ? 140 : 46) : hud ? 10 : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// P: Ziel, Richtung zur Kamera, Breite und Höhe, die ins Bild müssen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, ax = TX[S.type] ? TX[S.type][0] : 0, h = sizeL();
  const one = () => { const sp = AC.spots[S.plane][S.ant]; if (!sp) return AV.all(); const r = lobeR(), a = antOf(S.ant), n = sp.n, big = a.beam === 'narrow', c = S.plane === 'c172'; return P(sp.p.x + (big ? 2.2 : a.beam === 'fwd' ? 1.2 : 0), sp.p.y + (a.beam === 'down' ? -r * 0.4 : a.beam === 'up' ? r * 0.35 : big || a.beam === 'fwd' ? 0 : n.y * r * 0.15), sp.p.z, big || a.beam === 'fwd' ? 0.35 : 0.7, n.y < -0.5 ? -0.28 : 0.36, 1, r * (big ? 1.5 : 3.0), r * (big ? 0.9 : c ? 2.4 : 2.5)); };
  const AV = S.plane === 'c172' ? { all: () => P(-2.9, 1.25, 0, -0.75, 0.5, 1, 11, 4.8), top: () => P(-2.9, 1.6, 0, -0.3, 1, 0.5, 11.5, 9), low: () => P(-2.9, 1.2, 0, 0.7, -0.22, 1, 11, 4.8), one } : { all: () => P(1.5, 4.6, 0, 0.62, 0.42, 1, 46, 17), top: () => P(0, 5, 0, 0.12, 1, 0.42, 44, 26), low: () => P(1.5, 4.6, 0, 0.55, -0.28, 1, 44, 17), one };
  return {
    wav: { all: () => P(0, -0.35, 0, 0.12, 0.2, 1, 12.6, 5.4), cir: () => P(0, -0.4, 0, 0.75, 0.42, 1, 11.4, 5.6), end: () => P(1.5, 0, 0, 1, 0.22, 0.42, 6.4, 5.0) },
    dip: { all: () => P(0, 0, 0, 0.14, 0.16, 1, 12.4, 8.2), near: () => P(-0.1, S.gnd ? 0.9 : 0, 0, 0.18, 0.16, 1, 5.4, S.L > 0.8 ? 5.6 : 4.0), pat: () => P(0, -0.3, 0, 0.45, 0.5, 1, 7.4, 6.2), top: () => P(0, 0, 0, 0.02, 1, 0.16, 7.4, 6.6), gnd: () => P(0, 0.2, 0, 0.25, 0.3, 1, 9.4, 7.2) },
    typ: { all: () => S.type === 'patch' ? P(0, 0.4, 0, 0.35, 0.42, 1, 7.4, 7.8) : P(ax + 3.1, -0.4, 0, 0.12, 0.72, 1, 10.6, 7.4), ant: () => P(ax + (S.type === 'dish' ? 0.5 : S.type === 'yagi' ? 0.7 : 0), -0.2, 0, 0.8, 0.4, 0.8, S.type === 'array' ? 6 : 4.9, S.type === 'array' && S.n > 10 ? 6.6 : 4.6), top: () => P(S.type === 'patch' ? 0 : ax + 3.4, 0, 0, 0, 1, 0.08, S.type === 'patch' ? 7 : 11, 8), loop: () => P(1.35, -0.9, 0.2, 0.05, 0.62, 1, 13.2, 7.4) },
    mod: { all: () => P(0.15, -0.55, 0.4, 0.1, 0.2, 1, 12.6, 9.4), wav: () => P(0.3, S.side === 'rx' ? 0.45 : -1.75, 0.2, 0.06, 0.12, 1, 11.4, S.side === 'rx' ? 8 : 4.6), spec: () => P(0.35, -3.05, 2.4, 0.04, 0.42, 1, 11.8, 3.6) },
    ac: AV, size: { all: () => h > 12 ? P(0, h * 0.47, 0, 0.35, 0.12, 1, h * 0.9 + 12, h * 1.14) : h > 0.35 ? P(h * 0.1 + 0.15, Math.max(h, 1.8) * 0.5, 0, 0.18, 0.14, 1, Math.max(h * 1.5, 3), Math.max(h, 1.8) * 1.22) : P(h * 0.2, Math.max(h, 0.05) * 0.55, 0, 0.18, 0.2, 1, Math.max(h, 0.05) * 2, Math.max(h, 0.05) * 1.5) },
  }[S.mode][id]();
}
let tw = null, home = null, novWas = null;
// Wertekarte auf oder zu: Bild neu einpassen, solange die Kamera noch dort steht, wo die Ansicht sie hingestellt hat
function refit() { const n = document.body.classList.contains('ar-fk-nov'); if (n === novWas) return; novWas = n; if (home && !phone() && (tw || camera.position.distanceTo(home) < 0.05)) go(S.view); }
function clip() { const d = camera.position.distanceTo(controls.target), m = S.mode; camera.near = m === 'size' ? Math.max(0.002, d * 0.02) : m === 'ac' ? Math.max(0.05, d * 0.02) : 0.1; camera.far = d * 6 + (m === 'size' ? 260 : 220); camera.updateProjectionMatrix(); }
function go(id, instant) {
  const L = viewList().map(v => v[0]); if (L.indexOf(id) < 0) id = L[0]; S.view = id; const key = S.mode + (S.mode === 'ac' ? S.plane : ''), fresh = lastMode !== key; lastMode = key;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  if (S.mode === 'mod') chanBox(); const c = camPose(id); home = c.p; renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); clip(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const is = (m, ...v) => () => (Array.isArray(m) ? m : [m]).includes(S.mode) && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; }, GR = '#6b7784', and = (...f) => () => f.every(g => g());
const crest = x0 => { const l = WV.lam, t = S.t / 360, n = Math.round((x0 + WX) / l - t); return -WX + l * (n + t); };
label('Electric field', '', CE, () => S.pol === 'h' ? V(crest(-1.2), 0, 1.6) : V(crest(-1.2), 1.5 * S.amp, 0), and(is('wav'), () => !S.two), 1); label('Magnetic field', '', CH, () => S.pol === 'h' ? V(crest(1.4), -1.4, 0) : V(crest(1.4), 0, 1.5 * S.amp), and(is('wav'), () => S.hf && !S.two), 1);
label('Direction of travel', '', GR, W3(0, 2.1, 0), is('wav'), 4); const LW = label('One wavelength', '3 m', '#d6246e', W3(0, -2.0, 0), and(is('wav', 'all', 'cir'), () => !S.two), 2); label('Phase difference', '', '#16a34a', W3(0, -2.0, 0), and(is('wav'), () => S.two && S.dph > 0), 1);
label('Wave 1', '', CE, () => V(crest(-1.4), 1.5 * S.amp, 0), and(is('wav'), () => S.two), 2); label('Wave 2', '', '#16a34a', () => { const c = crest(1.8) - S.dph / 360 * WV.lam; return V(c, 1.5 * S.amp, 0); }, and(is('wav'), () => S.two), 2);
label('Transmitting antenna', '', '#c79a2e', () => V(-WX + 0.1, S.pol === 'h' ? 0.3 : WV.lam / 4 + 0.1, 0), is('wav'), 3); label('Receiving antenna', '', '#c79a2e', () => V(WX, WV.lam / 4 * Math.cos(S.tilt * DEG) + 0.15, 0), is('wav'), 3); label('Received voltage', '', GR, W3(WX, -1.2, 0.8), is('wav'), 3);
label('Field lines', 'electric field', CE, W3(3.3, 1.9, 0), and(is('dip', 'all', 'gnd', 'near'), () => S.show !== 'pat'), 2); label('Current', 'most in the middle', '#e08a00', () => V(S.iv ? 1.25 : 0.3, S.gnd ? 0.5 : 0.1, 0), and(is('dip', 'all', 'near', 'gnd'), () => S.show !== 'pat' || S.iv), 1); label('Voltage', 'most at the ends', '#1d9bf0', () => V(-0.9, S.L * DLAM / 2 * 0.85, 0), and(is('dip'), () => S.iv), 1); const LL = label('Length', '', '#d6246e', () => V(S.iv ? -1.55 : -0.6, S.gnd ? S.L * DLAM / 4 : -S.L * DLAM / 2 * 0.55, 0), and(is('dip'), () => DI.dl.visible), 1);
label('Strongest', 'all round', '#e8420c', () => { const b = DI.P ? DI.P.best : [1, 0, 0]; return V(Math.max(Math.hypot(b[0], b[2]), 0.001) * 2.9, Math.abs(b[1]) > 0.1 ? b[1] * 2.9 : 0, 0); }, and(is('dip'), () => S.show !== 'field'), 1); label('No radiation', 'along the rod', '#2f5fd0', () => V(0, Math.max(S.L * DLAM / 2, 0.8) + 0.05, 0), and(is('dip', 'pat', 'top', 'all', 'gnd'), () => S.show !== 'field'), 1);
label('Metal surface', 'ground plane', GR, W3(1.9, 0, 1.6), and(is('dip'), () => S.gnd), 2); label('Mirror image', '', '#c79a2e', () => V(0.05, -S.L * DLAM / 2 * 0.7, 0), and(is('dip'), () => S.gnd), 2); label('Quarter-wave rod', '', '#c79a2e', () => V(0, S.L * DLAM / 2 + 0.05, 0), and(is('dip'), () => S.gnd && S.show === 'field'), 1);
const ty = (k, ...v) => and(is('typ', ...v), () => (Array.isArray(k) ? k : [k]).includes(S.type)), yx = i => { const E = R.yagi(S.el), e = E[i]; return e ? V(TX.yagi[0] + e.x * TX.yagi[1], 0.08, -e.len * TX.yagi[1] / 2) : V(0, 0, 0); }, LX = TX.loop[0];
label('Reflector', 'a little longer', '#c79a2e', () => yx(0).add(V(0, 0, -1.0)), and(ty('yagi'), () => S.el > 1), 1); label('Driven rod', 'connected to the radio', '#e8590c', () => S.el > 1 ? yx(1).add(V(0, 0, S.look === 'pat' ? 0 : 1.0)) : yx(0), ty('yagi'), 1); label('Director', 'a little shorter', '#c79a2e', () => yx(S.el - 1).add(V(0.1, 0, -0.9)), and(ty('yagi'), () => S.el > 2), 1);
label('Feed horn', 'at the focus', '#c79a2e', W3(TX.dish[0] + 1.45, 0.25, 0), ty('dish'), 1); label('Parabolic reflector', '', GR, W3(TX.dish[0] + 0.4, 1.6, 0), ty('dish'), 2); label('Slots', 'each sends a little', '#7a4a18', W3(TX.plate[0], 1.3, 0.3), ty('plate'), 1);
label('Main beam', '', '#e8420c', () => { const a = S.type === 'array' ? S.steer * DEG : 0, r = S.type === 'yagi' ? 4.3 : 5.8; return V(TX[S.type][0] + r * Math.cos(a), 0.15, r * Math.sin(a)); }, and(ty(['yagi', 'dish', 'plate', 'array']), () => S.look !== 'wave'), 2);
label('Side lobes', '', '#18a5b8', () => { const D = S.D, a = 105 / D * DEG; return V(TX[S.type][0] + 0.4 + 2.6 * Math.cos(a), 0.1, 2.6 * Math.sin(a)); }, and(ty(['dish', 'plate']), () => S.look !== 'wave'), 2); label('Elements', 'colour = phase', '#3b9bff', () => V(TX.array[0], S.n * 0.35 / 2 + 0.05, 0), ty('array'), 1); label('Beam direction', '', '#d6246e', () => V(TX.array[0] + 3.2 * Math.cos(S.steer * DEG), 0.1, 3.2 * Math.sin(S.steer * DEG)), and(ty('array'), () => S.look === 'wave'), 1);
label('Loop', '', '#c8743a', W3(LX, 1.1, 0), ty('loop'), 1); label('Sense antenna', '', '#c79a2e', W3(LX - 1.6, 1.35, 0), and(ty('loop'), () => S.sense), 1); label('Transmitter', 'far away', M_red(), W3(LX + 6.6, 0.4, 0), ty('loop'), 2); label('Received voltage', '', GR, W3(LX + 0.9, -1.15, 2.0), ty('loop'), 1);
label('Metal patch', '', '#c79a2e', W3(0.5, 0.1, 0.5), ty('patch'), 1); label('Electric field', 'rotates', CE, W3(0.6, 2.4, 0), and(ty('patch'), () => S.look !== 'pat'), 2);
function M_red() { return '#d8262e'; }
const mo = (...f) => and(is('mod', 'all', 'wav'), ...f), tx = () => S.side === 'tx', rx = () => S.side === 'rx', row = i => W3(MX0 + 1.0, MY[i] + 0.85, 0), voi = () => S.src === 'voice';
label('Voice', 'from the microphone', CAU, row(0), mo(tx, tone, voi), 1); label('Tone', 'from the microphone', CAU, row(0), mo(tx, tone, () => !voi()), 1); label('Morse key', '', CAU, row(0), mo(tx, () => S.kind === 'key'), 1); label('Data bits', '0 and 1', CAU, row(0), mo(tx, () => S.kind === 'psk'), 1); label('Trigger', '', CAU, row(0), mo(tx, () => S.kind === 'pulse'), 1);
label('Carrier', 'from the oscillator', CCA, row(1), mo(tx), 1); label('Modulated wave', '', CMO, row(2), mo(tx, () => S.kind !== 'cw'), 1); label('Envelope', 'copy of the message', CAU, W3(3.0, MY[2] + 0.85, 0), mo(tx, () => S.kind === 'am'), 2); label('Received wave', '', CMO, row(0), mo(rx), 1); label('Half wave', 'after the diode', CCA, row(1), mo(rx, () => S.kind === 'am' || S.kind === 'pulse'), 2); label('Carrier added', 'by the BFO', CCA, row(1), mo(rx, () => (S.kind === 'ssb' || S.kind === 'key') && S.bfo), 2); label('Audio', 'to the headset', CAU, row(2), mo(rx), 1);
const sb = (f, h) => () => V(0.35 + MB.sx(f()), MFL + 0.1 + h(), 2.35), sp3 = (...f) => and(is('mod', 'spec', 'all'), ...f), top = () => S.kind === 'fm' ? 1 : R.topTone(sig()); label('Carrier line', '', '#e0a000', sb(() => 0, () => 2.35), sp3(() => S.view === 'spec' && S.kind !== 'ssb' && S.kind !== 'psk'), 1); label('Lower sideband', '', '#1d8fe8', sb(() => -top(), () => 1.2), sp3(() => S.view === 'spec' && S.kind === 'am'), 1); label('Upper sideband', '', '#1d8fe8', sb(() => top(), () => 1.2), sp3(() => (S.view === 'spec' && S.kind === 'am') || S.kind === 'ssb'), 1); label('8.33 kHz channel', '', '#16a34a', sb(() => 3.7, () => 2.55), sp3(() => S.view === 'spec' && S.kind === 'am'), 2); label('Spectrum', '', '#1d8fe8', W3(-4.6, MFL + 0.3, 2.4), is('mod', 'all'), 4);
const LQ = label('Quarter wave', '', '#d6246e', () => V(0, sizeL(), 0), is('size'), 1); label('Person', '1.8 m', GR, () => { const h = sizeL(); return V(h > 12 ? h * 0.05 + 2 : Math.max(0.55, h * 0.35), 1.85, 0); }, and(is('size'), () => sizeL() > 0.35), 2); label('Pencil', '18 cm', '#c79a2e', () => V(SZ.pen.position.x, 0.18, 0), and(is('size'), () => sizeL() < 1.2), 2); label('A321neo', '44.5 m long', '#0b2350', W3(-6, 6.2, -19), and(is('size'), () => sizeL() > 1.2), 3);
for (const [pl, l] of [['a321', R.ANT], ['c172', ANTC]]) for (const a of l) label(a.n, a.shape, kindOf(a.id), () => { const s = AC.spots[pl][a.id]; return s ? s.s.position : V(0, 0, 0); }, () => S.mode === 'ac' && S.plane === pl && (S.view !== 'one' ? true : S.ant === a.id) && (S.view === 'one' || !under(pl, a.id)), S.ant === a.id ? 0 : ['vhf1', 'gps', 'wxr', 'vor', 'hf', 'ra', 'com1', 'vorc'].includes(a.id) ? 1 : 3);
const under = (pl, id) => { const s = AC.spots[pl][id]; return s && Math.abs(s.n.y) > 0.9 && (camera.position.y - s.p.y) * s.n.y < 0; };               // auf der abgewandten Seite

/* ---------- Diagramme ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.setLineDash([]); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: cvs.width, H: cvs.height, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.grid) }; }
const isFine = () => S.mode === 'typ' && ['dish', 'plate', 'array'].includes(S.type);
// Polardiagramm: Dipol im senkrechten Schnitt, die anderen von oben gesehen (Hauptstrahl nach rechts)
function drawPolar(cvs) {
  const b = chartBase(cvs), g = b.g, z = b.W / 560, fz = cvs === hudCv ? 1.9 : 1, r0 = Math.min(b.W, b.H) / 2 - 24 * z, cx = b.W / 2, cy = b.H / 2, fine = isFine(), vert = S.mode === 'dip' || S.type === 'patch', P = S.mode === 'dip' ? DI.P : typP(); if (!P) return;
  g.lineWidth = 1.4 * z; g.strokeStyle = b.grid; g.font = `600 ${17 * z * fz}px ${FONT}`; g.fillStyle = b.muted; for (const q of [0.25, 0.5, 0.75, 1]) { g.beginPath(); g.arc(cx, cy, r0 * q, 0, TAU); g.stroke(); } for (let a = 0; a < 360; a += 30) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r0 * Math.cos(a * DEG), cy + r0 * Math.sin(a * DEG)); g.stroke(); }
  const rot = S.mode === 'typ' && S.type === 'loop' ? S.turn * DEG : 0; g.beginPath(); for (let i = 0; i <= 1440; i++) { const a = i / 1440 * TAU, d = vert ? (S.mode === 'dip' ? [Math.cos(a), Math.sin(a), 0] : [Math.sin(a), Math.cos(a), 0]) : [Math.cos(a - rot), 0, Math.sin(a - rot)], v = P.e(d), r = r0 * (fine ? clamp(1 + 20 * Math.log10(Math.max(v, 1e-6)) / 34, 0, 1) : v), x = cx + r * Math.cos(a), y = vert ? cy - r * Math.sin(a) : cy + r * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fillStyle = 'rgba(232,89,12,.2)'; g.fill(); g.strokeStyle = CE; g.lineWidth = 3.4 * z; g.lineJoin = 'round'; g.stroke();
  if (S.mode === 'dip') { const h = r0 * 0.22; g.strokeStyle = '#c79a2e'; g.lineWidth = 7 * z; g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx, S.gnd ? cy : cy + h); g.stroke(); if (S.gnd) { g.strokeStyle = b.muted; g.beginPath(); g.moveTo(cx - r0 * 0.6, cy); g.lineTo(cx + r0 * 0.6, cy); g.stroke(); } }
  g.fillStyle = b.muted; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(fine ? 'Rings: 8.5 dB each' : 'Field strength', 6 * z, b.H - 4 * z); g.textAlign = 'right'; g.fillText(vert ? 'side view' : 'from above', b.W - 6 * z, b.H - 4 * z);
}
function drawSpec(cvs) {
  const b = chartBase(cvs), g = b.g, z = b.W / 640, fz = cvs === hudCv ? 1.8 : 1, L = 20 * z, r = 20 * z, u = b.H - 28 * z - 21 * z * fz, X = f => L + (f + 6.2) / 12.4 * (b.W - L - r), q = sig(); const c833 = q.kind === 'am' || q.kind === 'ssb'; if (c833) { g.fillStyle = 'rgba(34,197,94,.16)'; g.fillRect(X(-4.165), 14 * z, X(4.165) - X(-4.165), u - 14 * z); }
  g.strokeStyle = b.muted; g.lineWidth = 1.5 * z; g.beginPath(); g.moveTo(L, u); g.lineTo(b.W - r, u); g.stroke(); g.fillStyle = b.muted; g.font = `500 ${18 * z * fz}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top'; for (let f = fz > 1 ? -4 : -6; f <= 6; f += fz > 1 ? 4 : 2) g.fillText(f ? (f > 0 ? '+' : '−') + Math.abs(f) : 'carrier', X(f), u + 6 * z); g.textAlign = 'right'; g.fillText('kHz', b.W - r, u + (fz > 1 ? 6 : 27) * z);
  const S0 = R.spectrum(q); for (const [f, h] of S0) if (Math.abs(f) <= 6.2) { const w = (S0.length > 26 ? 4 : 9) * z, y = h * (u - 24 * z); g.fillStyle = !f && q.kind !== 'psk' ? '#f0a500' : q.kind === 'am' && q.m > 1 && Math.abs(f) > R.topTone(q) + 0.01 ? '#e0364b' : '#2f8fe8'; g.fillRect(X(f) - w / 2, u - y, w, y); }
}
function drawPhasor(cvs) { const b = chartBase(cvs), g = b.g, cx = b.W / 2, cy = b.H / 2, r = Math.min(b.W, b.H) / 2 - 26; g.strokeStyle = b.grid; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); for (let a = 0; a < 360; a += 30) { g.beginPath(); g.moveTo(cx + (r - 10) * Math.cos(a * DEG), cy + (r - 10) * Math.sin(a * DEG)); g.lineTo(cx + r * Math.cos(a * DEG), cy + r * Math.sin(a * DEG)); g.stroke(); } const a0 = -S.t * DEG, a1 = a0 + S.dph * DEG; g.fillStyle = 'rgba(22,163,74,.18)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.45, a0, a1); g.closePath(); g.fill(); for (const [a, c] of [[a0, CE], [a1, '#16a34a']]) { g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * 0.9 * S.amp * Math.cos(a), cy + r * 0.9 * S.amp * Math.sin(a)); g.stroke(); } g.lineCap = 'butt'; }

/* ---------- Werte ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv'), rowH = (n, a, bad) => `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
const TN = { yagi: 'Yagi', dish: 'Parabolic dish', plate: 'Flat plate', array: 'Phased array', patch: 'Patch', loop: 'Loop' }, KN = { cw: 'N0N', key: 'A1A', am: 'A3E', ssb: 'J3E', fm: 'F3E', pulse: 'P0N', psk: 'G1D' };
const LEN = () => S.gnd ? f2(S.L / 2) + ' λ' : f2(S.L) + ' λ', back = () => 1 - clamp(R.match(S.L), 0, 1);
function hudHtml() {
  const m = S.mode; if (m === 'wav') return S.two ? rowH('Frequency', hz(S.f)) + rowH('Phase', S.dph + '°') + rowH('Sum of both', pc(2 * S.amp * Math.abs(Math.cos(S.dph / 2 * DEG))), Math.abs(S.dph - 180) < 20) : rowH('Frequency', hz(S.f)) + rowH('Wavelength', f2(R.lambda(S.f)) + ' m') + rowH('Polarisation', { v: 'vertical', h: 'horizontal', c: 'circular' }[S.pol]) + rowH('Received', pc(S.amp * R.receive(S.pol, S.tilt)), R.receive(S.pol, S.tilt) < 0.2);
  if (m === 'dip') return rowH('Length', LEN()) + rowH('Sent back', pc(back()), back() > 0.3) + rowH('Gain', DI.P ? f1(DI.P.dbi) + ' dBi' : '');
  if (m === 'typ') { const P = typP(), c = P.c; if (S.type === 'loop') return rowH('Turned', S.turn + '°') + rowH('Received', pc(loopV()), loopV() < 0.1) + rowH('Nulls', S.sense ? '1' : '2'); return rowH('Gain', f1(P.dbi) + ' dBi') + rowH('Beamwidth', f1(c.bw) + '°') + (S.type === 'yagi' ? (S.el > 1 ? rowH('Behind', '−' + f1(-20 * Math.log10(P.e([-1, 0, 0]))) + ' dB') : '') : S.type === 'patch' ? '' : rowH('Side lobes', f1(c.sl) + ' dB')) + (S.type === 'array' ? rowH('Phase step', fmt(180 * Math.sin(S.steer * DEG)) + '°') : ''); }
  if (m === 'mod') { const q = sig(), w = R.bandwidth(q); return rowH('Class', KN[S.kind]) + (S.kind === 'am' ? rowH('Depth', pc(S.m), S.m > 1) : S.kind === 'pulse' ? rowH('Sending', S.pw + ' % of the time') : '') + (w === undefined ? rowH('Bandwidth', 'wide') : rowH('Bandwidth', S.kind === 'cw' ? 'almost 0' : f1(w) + ' kHz', S.kind === 'am' && S.m > 1)) + (S.kind === 'am' && S.src === 'tone' && S.m <= 1 ? rowH('Power in sidebands', pc(R.sideShare(S.m))) : ''); }
  if (m === 'size') return rowH('Frequency', hz(S.sf)) + rowH('Band', R.band(S.sf)) + rowH('Wavelength', len(R.lambda(S.sf))) + rowH('Quarter wave', len(sizeL()));
  const a = S.ant && antOf(S.ant); return a ? rowH('Frequency', hz(a.f)) + rowH('Band', R.band(a.f)) + rowH('Polarisation', a.pol.replace(' (right-hand)', '')) + rowH('Quarter wave', len(R.quarter(a.f))) : rowH('Aircraft', S.plane === 'c172' ? 'Cessna 172' : 'A321neo') + rowH('Communication', '<span style="color:' + ACC.com + '">orange</span>') + rowH('Navigation', '<span style="color:' + ACC.nav + '">blue</span>') + rowH('Surveillance', '<span style="color:' + ACC.sur + '">green</span>');
}
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function outs() {
  const m = S.mode; if (m === 'wav') { const v = R.receive(S.pol, S.tilt); setHtml($('#waOut'), S.two ? `At ${S.dph}° the two waves add up to <b>${pc(2 * S.amp * Math.abs(Math.cos(S.dph / 2 * DEG)))}</b> of one full wave.` : `300 ÷ ${S.f} = <b>${f2(300 / S.f)} m</b>. A half-wave dipole is ${f2(150 / S.f)} m long.<br>${v < 0.2 ? bad('Crossed polarisation:') + ' almost nothing is received.' : 'The receiver gets <b>' + pc(S.amp * v) + '</b> of the possible voltage.'}`); }
  else if (m === 'dip') setHtml($('#anOut'), (S.gnd ? `Quarter-wave antenna on metal. ` : `Dipole of ${f2(S.L)} λ. `) + (back() > 0.3 ? bad(pc(back())) + ' of the power goes back to the transmitter.' : good('Good match:') + ' the power goes into the antenna.') + (S.L > 1 ? ' The pattern splits into several lobes.' : ''));
  else if (m === 'typ') { const P = typP(); setHtml($('#anOut'), S.type === 'loop' ? (loopV() < 0.1 ? good('Null:') + ' the station lies on the axis of the loop.' : `The loop receives <b>${pc(loopV())}</b>.`) + (S.sense ? ' With the sense antenna there is only one null.' : ' There are two nulls, 180° apart.') : S.type === 'yagi' ? `${S.el === 1 ? 'One rod: no preferred direction across it.' : S.el + ' rods: <b>' + f1(P.dbi) + ' dBi</b>, about ' + f1(P.gain) + ' times the power of an antenna that sends equally in all directions.'}` : S.type === 'patch' ? 'Covers almost the whole sky above. Circular polarisation.' : S.type === 'array' ? `Phase step ${fmt(180 * Math.sin(S.steer * DEG))}° from element to element: beam at <b>${S.steer}°</b>, ${f1(P.c.bw)}° wide.` : `70 × λ ÷ D = 70 ÷ ${S.D} = <b>${f1(70 / S.D)}°</b> by the rule of thumb. Calculated: ${f1(P.c.bw)}°.`); }
  else if (m === 'mod') { const k = S.kind; setHtml($('#moOut'), k === 'cw' ? 'A steady carrier. It carries no message.' : k === 'key' ? (S.bfo ? 'The BFO makes the dots and dashes audible.' : bad('BFO off:') + ' nothing to hear.') : k === 'am' ? (S.m > 1 ? bad('Overmodulated:') + ' distorted, and it disturbs the channels next to it.' : S.m < 0.35 ? 'The voice arrives, but quietly.' : good('Clear.') + ` Bandwidth 2 × ${f1(R.topTone(sig()))} = <b>${f1(R.bandwidth(sig()))} kHz</b>.`) : k === 'ssb' ? (!S.bfo ? bad('Carrier missing:') + ' the voice cannot be understood.' : S.off ? bad('Off tune:') + ' every tone is shifted by the same amount.' : good('Clear.') + ` Bandwidth only <b>${f1(R.bandwidth(sig()))} kHz</b>.`) : k === 'fm' ? `Constant strength. Bandwidth about <b>${f1(R.bandwidth(sig()))} kHz</b>.` : k === 'pulse' ? `The transmitter sends for <b>${S.pw} %</b> of the time. Average power is ${S.pw} % of the peak power.` : 'The phase jumps by 180° at each change of the bit.'); }
  else { const a = m === 'ac' && S.ant && antOf(S.ant); setHtml($('#acOut'), m === 'size' ? `${hz(S.sf)}: wavelength ${len(R.lambda(S.sf))}, a quarter of it is <b>${len(sizeL())}</b>.` : a ? `<b>${a.n}</b><br>${a.shape}. ${hz(a.f)}${a.f2 ? ' and ' + hz(a.f2) : ''}, polarisation ${a.pol}, ${a.mod}.<br>${a.why}` : 'Each ring in the picture is an antenna. Tap one.'); }
}
/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode; if (m === 'wav' && !S.two) c = R.receive(S.pol, S.tilt) < 0.2 ? ['red', 'Crossed', 'Almost no reception'] : null; else if (m === 'wav') c = S.dph === 180 ? ['red', '180°', 'The waves cancel'] : S.dph % 360 === 0 ? ['green', 'In phase', 'The waves add up'] : null;
  else if (m === 'dip') c = back() > 0.3 ? ['amber', S.L < 0.5 ? 'Too short' : 'Does not fit', pc(back()) + ' sent back'] : null; else if (m === 'typ' && S.type === 'loop') c = loopV() < 0.1 ? ['green', 'Null', 'Direction found'] : null;
  else if (m === 'mod') c = S.kind === 'am' && S.m > 1 ? ['red', 'Overmodulated', 'Voice distorted'] : S.side === 'rx' && (S.kind === 'key' || S.kind === 'ssb') && !S.bfo ? ['red', 'BFO off', S.kind === 'key' ? 'Nothing to hear' : 'Not readable'] : S.side === 'rx' && S.kind === 'ssb' && S.off ? ['amber', 'Off tune', 'Voice too ' + (S.off > 0 ? 'high' : 'low')] : null;
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen und des Menüs ---------- */
function setTime(t) { S.t = ((t % 360) + 360) % 360; changed(); }
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) setMode(m, w); };
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = false; }
  else if (k === 'f') { to('wav'); S.f = +v; } else if (k === 'amp') { to('wav'); S.amp = +v / 100; } else if (k === 'pol') { to('wav'); S.pol = v; S.two = false; if (v === 'h') S.tilt = 90; if (v === 'v') S.tilt = 0; } else if (k === 'tilt') { to('wav'); S.tilt = +v; S.two = false; } else if (k === 'dph') { to('wav'); S.two = true; S.dph = +v; } else if (k === 'hf') { to('wav'); S.hf = v === '1'; }
  else if (k === 'type') { S.play = true; if (v === 'dipole' || v === 'mono') { S.type = v; S.gnd = v === 'mono'; S.L = 0.5; setMode('dip', S.show === 'pat' ? 'pat' : S.gnd ? 'gnd' : 'all', true); } else { S.type = v; setMode('typ', v === 'loop' ? 'loop' : 'all', true); } }
  else if (k === 'L') { to('dip'); S.L = +v / 100; if (S.view === 'near') go('near'); } else if (k === 'gnd') { to('dip'); S.gnd = v === '1'; S.type = S.gnd ? 'mono' : 'dipole'; buildViews(); go(S.show === 'pat' ? 'pat' : S.gnd ? 'gnd' : 'all'); } else if (k === 'show') { to('dip'); S.show = v; S.play = true; if (v !== 'pat' && (S.view === 'pat' || S.view === 'top')) go(S.gnd ? 'gnd' : 'all'); else if (v === 'pat' && S.view !== 'top') go('pat'); }
  else if (k === 'look') { to('typ'); S.look = v; S.play = true; } else if (k === 'el') { if (S.type !== 'yagi') act('type:yagi'); S.el = +v; } else if (k === 'D') { if (S.type !== 'dish' && S.type !== 'plate') act('type:dish'); S.D = +v; } else if (k === 'n' || k === 'steer') { if (S.type !== 'array') act('type:array'); S[k] = +v; if (k === 'n' && S.view === 'ant') go('ant'); } else if (k === 'turn') { if (S.type !== 'loop') act('type:loop'); S.turn = +v; } else if (k === 'sense') { if (S.type !== 'loop') act('type:loop'); S.sense = v === '1'; }
  else if (k === 'kind') { to('mod'); S.kind = v; S.play = true; S.bfo = true; S.off = 0; hush(); } else if (k === 'side') { to('mod'); S.side = v; S.play = true; if (S.view === 'wav') go('wav'); } else if (k === 'src') { to('mod'); S.src = v; } else if (k === 'tone') { to('mod'); S.src = 'tone'; S.n1 = +v; } else if (k === 'm') { to('mod'); if (S.kind !== 'ssb') S.kind = 'am'; S.m = +v / 100; } else if (k === 'dev') { to('mod'); S.kind = 'fm'; S.dev = +v; }
  else if (k === 'pw' || k === 'prf') { to('mod'); S.kind = 'pulse'; S[k] = +v; } else if (k === 'bfo') { to('mod'); S.bfo = v === '1'; if (S.kind !== 'ssb' && S.kind !== 'key') S.kind = 'key'; S.side = 'rx'; } else if (k === 'off') { to('mod'); S.kind = 'ssb'; S.off = +v; S.bfo = true; S.side = 'rx'; } else if (k === 'hear') { to('mod'); if (S.side !== 'rx') { S.side = 'rx'; if (S.view === 'wav') go('wav'); } hear(); }
  else if (k === 'plane') { S.plane = v; S.ant = ''; setMode('ac', 'all', true); } else if (k === 'ant') { const p = R.ANT.some(a => a.id === v) ? 'a321' : 'c172', nw = S.mode !== 'ac' || S.plane !== p; S.plane = p; S.ant = v; if (nw) setMode('ac', 'one', true); else { drawAc(); buildViews(); go('one'); } }
  else if (k === 'size') { if (+v > 1) S.sf = +v; setMode('size', 'all', true); } else if (k === 'sf') { S.sf = +v; if (S.mode !== 'size') setMode('size', 'all', true); else { placeHuman(); drawSize(); placeFloor(); go('all'); } }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), eq = (a, b) => Math.abs(a - b) < 0.011, m = S.mode, b1 = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 't': return !S.play && eq(S.t, +v); case 'f': return S.f === +v; case 'amp': return eq(S.amp * 100, +v); case 'pol': return S.pol === v; case 'tilt': return S.tilt === +v; case 'dph': return S.two && S.dph === +v; case 'hf': return S.hf === b1;
    case 'type': return m === 'dip' ? v === (S.gnd ? 'mono' : 'dipole') : m === 'typ' && S.type === v; case 'L': return eq(S.L * 100, +v); case 'gnd': return S.gnd === b1; case 'show': return S.show === v; case 'look': return S.look === v; case 'el': return S.el === +v; case 'D': return S.D === +v; case 'n': return S.n === +v; case 'steer': return S.steer === +v; case 'turn': return S.turn === +v; case 'sense': return S.sense === b1;
    case 'kind': return S.kind === v; case 'side': return S.side === v; case 'src': return S.src === v; case 'tone': return S.src === 'tone' && S.n1 === +v; case 'm': return eq(S.m * 100, +v); case 'dev': return S.dev === +v; case 'pw': return S.pw === +v; case 'prf': return S.prf === +v; case 'bfo': return S.bfo === b1; case 'off': return S.off === +v;
    case 'plane': return m === 'ac' && S.plane === v && !S.ant; case 'ant': return m === 'ac' && S.ant === v; case 'size': return m === 'size' && (v === '1' || S.sf === +v); case 'sf': return m === 'size' && Math.abs(S.sf / +v - 1) < 0.02;
  } return false;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if (b) act(b.dataset.act); });
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
const inMode = (m, v) => { if (S.mode !== m) setMode(m, v); };
slide('#fr', v => { S.f = v; }); slide('#am', v => { S.amp = v / 100; }); slide('#ti', v => { S.tilt = v; S.two = false; }); slide('#dp', v => { S.dph = v; }); slide('#le', v => { S.L = v / 100; }); slide('#el', v => { S.el = v; }); slide('#di', v => { S.D = v; }); slide('#nn', v => { S.n = v; }); slide('#st', v => { S.steer = v; }); slide('#tu', v => { S.turn = v; });
slide('#to', v => { S.n1 = v; }); slide('#md', v => { S.m = v / 100; }); slide('#dv', v => { S.dev = v; }); slide('#pw', v => { S.pw = v; }); slide('#pf', v => { S.prf = v; }); slide('#of', v => { S.off = v; S.side = 'rx'; });
const SF0 = 0.3, SF1 = 10000, sfOf = v => { const f = SF0 * Math.pow(SF1 / SF0, v / 100); return +f.toPrecision(3); }, sfTo = f => Math.round(100 * Math.log(f / SF0) / Math.log(SF1 / SF0)); slide('#sf', v => { S.sf = sfOf(v); if (S.mode !== 'size') setMode('size', 'all', true); placeHuman(); drawSize(); placeFloor(); go('all', true); });
const swi = (id, k, fn) => $(id + 'Btn').addEventListener('change', e => { S[k] = e.target.checked; if (fn) fn(); changed(); syncUi(); });
swi('#lbl', 'labels'); swi('#hf', 'hf', () => { if (S.hf) S.two = false; }); swi('#tw', 'two'); swi('#iv', 'iv', () => { if (S.iv) go('near'); }); swi('#se', 'sense'); swi('#bf', 'bfo', () => { S.side = 'rx'; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { lap = 0; setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(Math.min(359.9, +tSl.value)); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && turns()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 5 : -5)); syncUi(); e.preventDefault(); }
});
// Antenne im Bild antippen (ohne Ziehen)
{ let dn = null; const rc = new T.Raycaster(), q = new T.Vector2(), find = e => { const r = cv.getBoundingClientRect(); q.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rc.setFromCamera(q, camera); const l = Object.entries(AC.spots[S.plane]).filter(([id, s]) => s.s.visible && !under(S.plane, id)).map(([, s]) => s.s); const h = rc.intersectObjects(l, false); if (!h.length) return ''; const best = h.map(x => [x.object.userData.ant, x.object.position.clone().project(camera)]).sort((a, b) => Math.hypot(a[1].x - q.x, a[1].y - q.y) - Math.hypot(b[1].x - q.x, b[1].y - q.y)); return best[0][0]; };
  cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!dn || S.mode !== 'ac' || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const id = find(e); if (id) act('ant:' + id); }); cv.addEventListener('pointermove', e => { if (S.mode === 'ac' && !e.buttons && e.pointerType === 'mouse') cv.style.cursor = find(e) ? 'pointer' : ''; else if (cv.style.cursor) cv.style.cursor = ''; }); }
function syncUi() {
  const m = S.mode, sh = (id, on) => { $(id).hidden = !on; }, k = S.kind, tn = tone(); buildViews();
  sh('#phBox', S.two); sh('#diBox', m !== 'typ'); sh('#lkBox', m === 'typ'); sh('#yaBox', m === 'typ' && S.type === 'yagi'); sh('#dmBox', m === 'typ' && (S.type === 'dish' || S.type === 'plate')); sh('#arBox', m === 'typ' && S.type === 'array'); sh('#loBox', m === 'typ' && S.type === 'loop'); sh('#auBox', tn); sh('#toBox', tn && S.src === 'tone'); sh('#mdBox', k === 'am'); sh('#dvBox', k === 'fm'); sh('#puBox', k === 'pulse'); sh('#bfBox', k === 'ssb' || k === 'key'); sh('#ofBox', k === 'ssb'); sh('#szBox', m === 'size'); sh('#acList', m !== 'size'); $('#heBtn').disabled = k === 'cw';
  const lk = S.plane + S.ant; if ($('#acList')._k !== lk) { $('#acList')._k = lk; $('#acList').innerHTML = antList().map(a => `<button type="button" class="ev${a.id === S.ant ? ' now' : ''}" data-act="ant:${a.id}"><span style="color:${kindOf(a.id)}">${R.band(a.f)}</span><b>${a.n}</b><small>${hz(a.f)} · ${a.shape}</small></button>`).join(''); }
  $$('[data-act]').forEach(b => { if (!/^hear/.test(b.dataset.act)) b.setAttribute('aria-pressed', isActive(b.dataset.act)); }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); };
  sl('#fr', S.f, S.f + ' MHz'); sl('#am', Math.round(S.amp * 100), pc(S.amp)); sl('#ti', S.tilt, S.tilt + '°'); sl('#dp', S.dph, S.dph + '°'); sl('#le', Math.round(S.L * 100), f2(S.L) + ' λ'); sl('#el', S.el, String(S.el)); sl('#di', S.D, S.D + ' λ'); sl('#nn', S.n, `${S.n} × ${S.n}`); sl('#st', S.steer, S.steer + '°'); sl('#tu', S.turn, S.turn + '°'); sl('#to', S.n1, f1(S.n1 / 2) + ' kHz'); sl('#md', Math.round(S.m * 100), pc(S.m)); sl('#dv', S.dev, '± ' + f1(S.dev / 2) + ' kHz'); sl('#pw', S.pw, S.pw + ' % of the cycle'); sl('#pf', S.prf, String(S.prf)); sl('#of', S.off, S.off ? (S.off > 0 ? '+' : '−') + Math.abs(S.off) : 'on tune'); sl('#sf', sfTo(S.sf), hz(S.sf));
  for (const [id, q] of [['lbl', 'labels'], ['hf', 'hf'], ['tw', 'two'], ['iv', 'iv'], ['se', 'sense'], ['bf', 'bfo']]) $('#' + id + 'Btn').checked = S[q];
  const tb = turns(); $('#timebar').hidden = !tb; stage.classList.toggle('ar-has-time', tb); tSl.value = S.t; setOut('#tOut', Math.round(S.t) + '°'); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setLabel(LW, 'One wavelength', f2(R.lambda(S.f)) + ' m'); setLabel(LL, 'Length', LEN()); setLabel(LQ, 'Quarter wave', len(sizeL()));
  setOut('#hudT', m === 'wav' ? (S.two ? 'Two waves' : 'Wave') : m === 'dip' ? (S.gnd ? 'Quarter wave on metal' : 'Dipole') : m === 'typ' ? TN[S.type] : m === 'mod' ? NAMES[k] : m === 'size' ? 'Size' : S.ant ? antOf(S.ant).n : 'Antennas');
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { const sp = [['Speed', '300,000 km/s'], ['Wavelength in m', '300 / MHz'], ['Dipole', 'λ / 2'], ['On metal', 'λ / 4'], ['Beamwidth', '70 × λ / D'], ['Bandwidth, AM', '2 × audio'], ['VHF voice', 'A3E'], ['HF voice', 'J3E']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
const seen = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let shT = 0;
function step(dt) {
  const m = S.mode, t = S.t / 360; if (m === 'wav') drawWave(t, dt); else if (m === 'dip') drawDip(t, dt); else if (m === 'typ') drawTyp(t, dt); else if (m === 'mod') drawMod(lap + t, dt); else if (m === 'ac') drawAc();
  const mv = S.play ? dt : 0; for (const K of CURS) if (seen(K.im.parent)) stepCur(K, mv); shT += dt; if (shT > 0.12 && turns()) { shT = 0; renderer.shadowMap.needsUpdate = true; }
}
let last = performance.now(), lastUi = 0;
const chartOf = () => S.mode === 'wav' ? (S.two ? drawPhasor : null) : S.mode === 'dip' || (S.mode === 'typ' && S.type !== 'patch') ? drawPolar : S.mode === 'mod' ? drawSpec : null;
function panels(now) { if (now - lastPanel < 120) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs(); if (vis('ant') && (S.mode === 'dip' || S.mode === 'typ')) drawPolar($('#poCv')); if (vis('mod') && S.mode === 'mod') drawSpec($('#spCv')); }
function frame(now, dt) {
  if (S.play && turns()) { const a = S.t + dt * rate(); if (a >= 360) lap = 1 - lap; S.t = a % 360; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  clip(); refit(); shift(dt); step(dt); const ch = chartOf();
  if (now - lastUi > 100 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); hudCv.hidden = !ch; if (ch) ch(hudCv); setOut('#tOut', Math.round(S.t) + '°'); if (document.activeElement !== tSl || S.play) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('wav', 'all', true);
Rahmen.init({ onTab: n => { const h = { wave: 'wav', ant: 'dip', mod: 'mod', ac: 'ac' }[n]; if (h && TABOF[S.mode] !== n) { S.play = true; setMode(h); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.ANT3D = { S, R, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, AC, soundOf, sig, openLesson: k => LES.open(k, 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
