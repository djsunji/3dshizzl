// Start: Szene wählen, Zeit, Kameras, Beschriftungen, Anzeigen, Bedienung, Bildschleife.
let uiDirty = true, lastPanel = 0, snapNext = true, dmgV = 0, roll = 0, wall = 0;
const YEARS = 25, runT = () => S.mode === 'life' ? YEARS : S.mode === 'route' ? routeT() : 0;
const PV = 26, routeT = () => { const p = PATHS[S.rt], r = R.route(S.ac, mass(), S.rt); return (r.ok ? 1 : Math.max(0.001, p.at[r.stop])) * p.L / PV; };       // Rollen im Zeitraffer, m je s; hält vor der ersten zu schwachen Fläche
const ws = () => S.single && S.mode === 'cut' ? R.single(R.acr(S.ac, mass(), S.type, S.sub)) : R.wheels(S.ac, mass());
function changed() { uiDirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, runT() || 0); snapNext = true; changed(); }

/* Szene nach dem Zustand aufbauen */
function apply() {
  const m = S.mode, cut = m === 'cut', life = m === 'life', G = GEOM(S.ac), cross = S.view === 'cross';
  showAc(m === 'bars' || cut && S.single || life && cross ? null : m === 'light' ? 'c172' : S.ac);
  if (m !== 'route' && !(life && !cross)) { AC.g.position.set(0, 0, 0); AC.g.rotation.y = 0; } if (m === 'light') AC.g.position.set(660, 0, -262);
  const D = cut || life; setLayers(S.type, thick(), S.sub); GU.uWet.value = life && S.wet ? 1 : 0;
  let pit = null; const deep = cut ? 1 : 0.8;
  if (D && (cut || cross)) pit = cross ? [G.aft ? G.xc - 11 : G.xc, G.aft ? G.xc : G.xc + 11, (G.zo + G.zi) / 2 - 6.6, (G.zo + G.zi) / 2 + 6.6] : [G.xo - 6.6, G.xo + 6.6, G.zo, G.zo + (S.view === 'soil' ? 24 : 10)]; PIT.put(pit); PATCHR(life ? (cross ? [G.aft ? G.xc : G.xc - 45, G.aft ? G.xc + 45 : G.xc, -14, 14] : [-45, 45, -14, 14]) : null);
  GU.uP.value = [0, 1, 2, 3].map(i => life && G.rows[i] !== undefined ? G.rows[i] : 0); GU.uDmg.value = 0; GU.uRut.value = 0;
  GU.uPress.value = cut && S.press || life && cross ? 1 : 0; GU.uAmp.value = 1; setWheels(ws(), 0, S.single && cut ? G.zo : 0);
  ONE.g.visible = cut && S.single; if (ONE.g.visible) { ONE.set(R.dswl(R.acr(S.ac, mass(), S.type, S.sub)), G.zo); ONE.g.position.x = G.xo; setWheels(ws(), G.xo, G.zo); }
  FOOT.g.visible = false;
  const c = m === 'check' ? R.check(S.ac, mass(), pcrNow()) : null, vc = { ok: '#1f9d57', over: '#f0a21a', no: '#d8362e', tyre: '#d8362e' }; const tc = c ? lin(vc[c.v]) : null; GU.uTint.value.set(...(tc ? [tc.r, tc.g, tc.b, 0.5] : [0, 0, 0, 0])); if (c) { const r = REACH[S.ac]; GU.uTR.value.set(r[1] - 6, r[0] + 6, -20, 20); }
  GU.uArea.value = m === 'route' ? 1 : 0; if (m === 'route') { const r = R.route(S.ac, mass(), S.rt), all = ['rwy', 'twa', 'twb', 'ap1', 'ap2'].map(k => R.check(S.ac, mass(), R.FIELD[k])); all.forEach((q, i) => { const o = lin(vc[q.v]); GU.uCol.value[i].set(o.r, o.g, o.b); }); }
  for (const k in PATHS) PATHS[k].m.visible = m === 'route' && k === S.rt;
  BARS.g.visible = m === 'bars'; if (m === 'bars') buildBars();
  SIGN.g.visible = m === 'check' || m === 'light'; if (SIGN.g.visible) { drawSign(); if (m === 'light') { SIGN.g.position.set(653.5, 0, -272); SIGN.g.scale.setScalar(0.55); SIGN.g.rotation.y = 0; } else { const r = REACH[S.ac]; SIGN.g.scale.setScalar(signK()); SIGN.g.position.set((r[0] + r[1]) / 2, 0, signZ()); SIGN.g.rotation.y = 0; } }
  const q = REACH[S.ac] || [30, -30, 60]; if (cut || life) sunAt(0, 0, 4, life ? 46 : 30); else if (m === 'bars') sunAt(0, 2, BARS.z + 2, 44); else if (m === 'check') sunAt((q[0] + q[1]) / 2, 4, 0, Math.max(q[0] - q[1], q[2]) * 0.62); else if (m === 'light') sunAt(658, 0, -266, 14);
  changed();
}
function setMode(m, t, view) {
  S.mode = m; roll = 0; buildViews(); if (m === 'life' || m === 'cut') { if (m === 'life') { S.type = S.type || 'F'; } } S.t = 0; const L = VIEWS[m].map(v => v[0]); S.view = L.includes(view) ? view : L[0]; apply(); setTime(t || 0); snapNext = true; go(S.view);
}

/* ---------- Kameras ---------- */
const VIEWS = {
  cut: [['gear', 'Gear and ground', 'Gear'], ['soil', 'Into the ground', 'Ground'], ['cross', 'Cross-section', 'Across'], ['all', 'Whole aircraft', 'Aircraft']],
  bars: [['all', 'All bars', 'Bars'], ['low', 'Wheels', 'Wheels']],
  check: [['all', 'Whole aircraft', 'Aircraft'], ['board', 'PCR code', 'Code'], ['gear', 'Main gear', 'Gear']],
  life: [['road', 'Surface', 'Surface'], ['cross', 'Cross-section', 'Across']],
  route: [['all', 'Whole aerodrome', 'Map'], ['follow', 'Follow the aircraft', 'Follow']],
  light: [['all', 'Aircraft and sign', 'Aircraft'], ['board', 'Sign', 'Sign']],
};
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov') && !document.body.classList.contains('quiz-on'), flat = S.mode === 'bars' || S.mode === 'route', r = hud && !flat ? (ph ? 0 : 268) : 0, t = ph ? (hud && S.mode === 'cut' ? 84 : hud && S.mode === 'bars' ? 120 : 46) : hud ? (S.mode === 'bars' ? 150 : S.mode === 'route' ? 100 : 10) : 46, b = ph ? 48 : Math.min(120, $('#camSeg').offsetHeight + 24);
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(100, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// x, y, z: Ziel, dx, dy, dz: Richtung zur Kamera, w, h: Breite und Höhe in m, die ins Bild müssen
const signZ = () => { const r = REACH[S.ac]; return 47 * clamp((r[0] - r[1]) / 60, 0.72, 1); };
const signK = () => { const r = REACH[S.ac]; return 1.25 * clamp((r[0] - r[1]) / 60, 0.5, 1); };      // kleinere Tafel neben kleineren Flugzeugen
function camPose(id) {
  const F = free(), P = (x, y, z, dx, dy, dz, w, h) => { const tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(h / 2 / tn / F.h, w / 2 / tn / F.w), t = V(x, y, z); return { t, p: t.clone().addScaledVector(V(dx, dy, dz).normalize(), k) }; }, m = S.mode, G = GEOM(S.ac), q = REACH[S.ac] || [30, -40, 65, 16], L = q[0] - q[1], mx = (q[0] + q[1]) / 2;
  if (m === 'cut') return { gear: () => P(G.xo, -0.35, G.zo, 0.3, 0.3, 1, 12.5, 7.4), soil: () => P(G.xo, -1.75, G.zo, 0.12, 0.25, 1, 9.6, 5), cross: () => P(G.xc, -0.7, (G.zo + G.zi) / 2, G.aft ? -1 : 1, G.aft ? 0.26 : 0.24, G.aft ? 0.06 : 0.2, 10.5, 6.6), all: () => P(mx + 2, 3, 0, 0.5, 0.26, 1, L * 1.0, q[3] * 1.35) }[id]();
  if (m === 'bars') return { all: () => P(0, S.set === 'fleet' ? 7.5 : 11, BARS.z + 3, 0.12, 0.17, 1, BARS.w + 5, S.set === 'fleet' ? 25 : 32), low: () => P(-BARS.w * 0.2, 2.6, BARS.z + 8, 0.45, 0.5, 1, BARS.w * 0.52, 12) }[id]();
  if (m === 'check') return { all: () => P(mx + L * 0.03, 1, 13, 0.36, 0.42, 1, Math.max(L, q[2] * 0.8) * 1.12, 40), board: () => P(mx, 5 * signK(), signZ(), 0.03, 0.06, 1, 18 * signK(), 9 * signK()), gear: () => P(0, 2, G.zo, 0.75, 0.16, 1, 14, 6.5) }[id]();
  if (m === 'life') return { road: () => P(-3, 0.3, 4.2, 0.85, 0.62, 0.75, 21, 12), cross: () => P(G.xc, -0.7, (G.zo + G.zi) / 2, G.aft ? -1 : 1, 0.32, 0.16, 11, 5.2) }[id]();
  if (m === 'route') return { all: () => P(735, 0, -205, -0.1, 0.95, 0.85, 1620, 640), follow: () => { const a = AC.g.position; return P(a.x, 4, a.z, 0.5, 0.55, 0.9, 150, 80); } }[id]();
  return { all: () => P(655.6, 1.7, -265, 0.55, 0.22, 1, 14, 6.6), board: () => P(653.5, 2.2, -272, -0.62, 0.1, 1, 9.8, 3.6) }[id]();
}
let tw = null, lastMode = '', fitW = 0, moved = false; controls.addEventListener('start', () => { moved = true; });
function refit() { if (Math.abs(free().w - fitW) < 40 || !lastMode) return; if (moved) { fitW = free().w; return; } go(S.view); }
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = L[0]; const was = S.view; S.view = id; if (was !== id && (S.mode === 'cut' || S.mode === 'life')) { snapNext = true; apply(); } fitW = free().w; moved = false; const fresh = lastMode !== S.mode; lastMode = S.mode;
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; });
  controls.maxDistance = S.mode === 'route' ? 4200 : S.mode === 'light' ? 80 : 420; if (S.mode === 'route') place(0); const c = camPose(id);
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => (Array.isArray(m) ? m.includes(S.mode) : S.mode === m) && (!v.length || v.includes(S.view)), CL = ['cut', 'life'];
const face = (u, d) => { const G = GEOM(S.ac); return S.view === 'cross' ? V(G.xc, -d, (G.zo + G.zi) / 2 + u) : V(G.xo + u, -d, G.zo); }, mid = i => LAY[i] ? LAY[i].y0 + LAY[i].h / 2 : 0, inCut = () => S.mode === 'cut' && S.view !== 'all' || S.mode === 'life' && S.view === 'cross';
label('Asphalt', 'wearing surface', '#3b4048', () => face(4.3, mid(0)), () => inCut() && S.type === 'F', 1); label('Base course', 'crushed stone', '#9a958a', () => face(-4.3, mid(1)), inCut, 2); label('Subbase', 'gravel', '#a98a58', () => face(4.3, mid(2)), () => inCut() && S.type === 'F' && LAY[2].h > 0.1, 2); label('Concrete slab', 'carries by bending', '#8b98a8', () => face(-4.3, mid(0)), () => inCut() && S.type === 'R', 1); label('Joint', 'with a steel bar', '#6b4a33', () => face(3.75, 0.02), () => S.mode === 'cut' && S.view !== 'all' && S.view !== 'cross' && S.type === 'R' && Math.abs(GEOM(S.ac).xo) < 0.1, 2);
const LSUB = label('Subgrade', 'natural soil', '#7a5836', () => face(-4.3, Math.min(3.4, LAY.total + 0.75)), inCut, 1);
label('Tyre contact', '', '#e8590c', () => { const G = GEOM(S.ac); return S.view === 'cross' ? V(G.xc, 0.05, G.zo) : V(S.single ? G.xo : G.xf, 0.05, G.zo); }, () => S.mode === 'cut' && S.view !== 'all', 1);
const LONE = label('Single wheel', '', '#e8590c', () => ONE.g.localToWorld(V(0, 3.9, 0)), () => S.mode === 'cut' && S.single, 0);
label('Wheel path', 'ruts and cracks', '#d8362e', () => V(S.view === 'cross' ? GEOM(S.ac).xc + (GEOM(S.ac).aft ? 1 : -1) : 3, 0.05, GEOM(S.ac).rows[0]), at('life'), 1);
const LF = {}; for (const [k, x, z] of [['rwy', 1500, 0], ['twa', 60, -190], ['twb', 1100, -160], ['ap1', 760, -400], ['ap2', 1330, -370]]) { LF[k] = label(R.FIELD[k].n.replace(' 09/27', ''), R.code(R.FIELD[k]), '#8c9cab', () => V(x, 1, z), at('route'), k === 'rwy' ? 0 : 1); LF[k].d.setAttribute('data-ar-keep', ''); }

/* ---------- Anzeigen ---------- */
const hudTab = $('#hudTab'), hudCv = $('#hudCv');
const row = (n, a, st, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${st === true ? 'bad' : st || 'ok'}">${a}</td></tr>`;
const F = () => R.FLEET[S.ac], acrN = () => R.acr(S.ac, mass(), S.type, S.sub), perWheel = () => mass() * Math.max(...F().w.map(q => q[2]));
const kpa = v => fmt(Math.round(v / 5) * 5) + ' kPa', VERD = { ok: 'no restriction', over: 'overload, ask first', no: 'too heavy', tyre: 'tyre pressure too high' };
function hudHtml() {
  const m = S.mode, a = acrN();
  if (m === 'cut') { const L = LAY, pk = R.subPeak(ws(), L); return S.single ? row('Single wheel load', tonne1(R.dswl(a))) + row('Tyre pressure', mpa(1.5)) + row(`ACR ${S.type} ${S.sub}`, fmt(a)) : row('Mass', tonne(mass()), 0, 1) + row('Main wheels', F().wheels, 0, 1) + row('Load per wheel', tonne1(perWheel()), 0, 1) + row('Tyre pressure', mpa(R.tyreP(S.ac, mass())), 0, 1) + row('On the subgrade', 'about ' + kpa(pk)) + row(`ACR ${S.type} ${S.sub}`, fmt(a)); }
  if (m === 'bars') return S.set === 'eight' ? row('Mass', tonne(mass())) + row('Flexible, A to D', R.SUB.map(s => R.acr(S.ac, mass(), 'F', s)).join(' · '), 0, 1) + row('Rigid, A to D', R.SUB.map(s => R.acr(S.ac, mass(), 'R', s)).join(' · '), 0, 1) : row('Pavement', S.type === 'F' ? 'flexible' : 'rigid') + row('Subgrade', S.sub + ' ' + R.SUBS[S.sub].n.toLowerCase()) + row('Mass', S.u > 0.995 ? 'maximum' : S.u < 0.005 ? 'low' : 'in between') + (S.sheet ? row('PCR', S.pcr) : '');
  if (m === 'check') { const c = R.check(S.ac, mass(), pcrNow()); return row('PCR', R.code(pcrNow())) + row(`ACR ${S.type} ${S.sub}`, fmt(c.a), c.okA ? 'good' : c.over <= 0.1 ? 'warn' : 'bad') + row('Tyre pressure', mpa(c.pr), c.okT ? 'good' : 'bad') + row('Mass', tonne(mass())) + row('Result', VERD[c.v], c.v === 'ok' ? 'good' : c.v === 'over' ? 'warn' : 'bad'); }
  if (m === 'life') { const y = R.lifeYears(S.over, S.share, S.wet); return row('Years in use', f1(S.t)) + row('Life used', fmt(Math.min(999, S.t / y * 100)) + ' %', S.t >= y ? 'bad' : S.t > y * 0.7 ? 'warn' : 'good') + row('Lasts', fmt(y) + ' years') + row('Overload', S.over ? `${fmt(S.over * 100)} % on ${fmt(S.share * 100)} % of passes` : 'none'); }
  if (m === 'route') { const r = R.route(S.ac, mass(), S.rt); return r.L.map(q => row(R.FIELD[q.k].n.replace(' 09/27', ''), `ACR ${fmt(q.a)} / PCR ${R.FIELD[q.k].pcr}`, q.v === 'ok' ? 'good' : q.v === 'over' ? 'warn' : 'bad')).join(''); }
  return row('Mass limit', '4,800 kg') + row('Cessna 172', '1,157 kg', 'good') + row('Tyre limit', '0.60 MPa') + row('Cessna 172', 'about 0.3 MPa', 'good');
}
function chartBase(c) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const cs = getComputedStyle(document.documentElement), q = (n, d) => cs.getPropertyValue(n).trim() || d; return { g, W: c.width, H: c.height, ink: q('--ar-text', TH.ink), muted: q('--ar-muted', TH.muted), grid: q('--ar-border', TH.grid) }; }
const dot = (g, x, y, c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); };
function plot(cvs, small, o) {
  const { g, W, H, ink, muted, grid } = chartBase(cvs), fs = small ? 20 : 15, Lf = small ? 66 : 54, Rr = 16, top = 18, bot = H - 34, X = v => Lf + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - Lf - Rr), Y = v => bot - (v - o.y[0]) / (o.y[1] - o.y[0]) * (bot - top); g.font = `500 ${fs}px ${FONT}`; g.lineWidth = 1; g.strokeStyle = grid; g.fillStyle = muted; g.textAlign = 'right';
  for (const [v, t] of o.ys) { g.beginPath(); g.moveTo(Lf, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(t, Lf - 6, Y(v) + fs * 0.35); } g.textAlign = 'center'; for (const [v, t] of o.xs) { const w = g.measureText(t).width / 2; g.fillText(t, clamp(X(v), Lf + w * 0.4, W - w - 4), bot + (small ? 27 : 22)); }
  for (const [v, c, t] of o.lim || []) { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(Lf, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.textAlign = 'left'; g.fillText(t, Lf + 8, Y(v) - 7); }
  g.save(); g.beginPath(); g.rect(Lf, top - 8, W - Lf - Rr, bot - top + 10); g.clip(); for (const l of o.L) { g.strokeStyle = l.c; g.lineWidth = l.w || 4; g.setLineDash(l.dash || []); g.beginPath(); for (let i = 0; i <= 80; i++) { const x = lerp(o.x[0], o.x[1], i / 80), y = Y(l.f(x)); i ? g.lineTo(X(x), y) : g.moveTo(X(x), y); } g.stroke(); } g.setLineDash([]); g.restore(); for (const [x, y, c] of o.now || []) dot(g, X(x), Y(clamp(y, o.y[0], o.y[1])), c, small ? 9 : 7);
}
const steps = (a, b, n) => { const r = (b - a) / n, p = Math.pow(10, Math.floor(Math.log10(r))), s = [1, 2, 5, 10].map(q => q * p).find(q => q >= r), o = []; for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) o.push(v); return o; };
function drawMass(c, s) { const f = F(), a = f.lo.m, b = f.hi.m, ym = Math.max(R.acr(S.ac, b, S.type, S.sub), S.pcr) * 1.18, k = R.check(S.ac, mass(), pcrNow()), y0 = Math.max(0, R.acr(S.ac, a, S.type, S.sub) - 150); plot(c, s, { x: [a, b], y: [Math.min(y0, S.pcr * 0.9), ym], xs: steps(a / 1000, b / 1000, 4).map(v => [v * 1000, fmt(v) + ' t']), ys: steps(Math.min(y0, S.pcr * 0.9), ym, 4).map(v => [v, fmt(v)]), lim: [[S.pcr, '#8a6d1d', 'PCR ' + S.pcr]], L: [{ f: m => R.acrRaw(S.ac, m, S.type, S.sub), c: '#2f6fd6' }], now: [[mass(), R.acrRaw(S.ac, mass(), S.type, S.sub), k.okA ? '#1f9d57' : k.over <= 0.1 ? '#f0a21a' : '#d8362e']] }); }
function drawLife(c, s) { const f = (o, w) => t => t * R.cdfYear(o, S.share, w) * 100, bad = S.over > 0 || S.wet; plot(c, s, { x: [0, YEARS], y: [0, 160], xs: [0, 5, 10, 15, 20, 25].map(v => [v, v + (v || !s ? ' y' : '')]), ys: [0, 50, 100, 150].map(v => [v, v + ' %']), lim: [[100, '#d8362e', 'used up']], L: (bad ? [{ f: f(0, false), c: '#7f8ea3', w: 2.5, dash: [7, 5] }] : []).concat([{ f: f(S.over, S.wet), c: '#2f6fd6' }]), now: [[S.t, f(S.over, S.wet)(S.t), '#2f6fd6']] }); }
function drawWheels(c) { const { g, W, H, muted, grid } = chartBase(c), k = Math.min(30, (W - 40) / 16), cx = W / 2, cy = H / 2 - 12; g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, 8); g.lineTo(cx, H - 40); g.stroke(); for (const [x, z, kg, p] of R.wheels(S.ac, mass())) { const X = cx + z * k, Y = cy - x * k; g.fillStyle = grid; g.fillRect(X - 0.24 * k, Y - 0.63 * k, 0.48 * k, 1.26 * k); const a = Math.sqrt(kg * R.G / (p * 1e6) / Math.PI); g.fillStyle = '#e8590c'; g.beginPath(); g.ellipse(X, Y, a * 0.85 * k, a * 1.18 * k, 0, 0, TAU); g.fill(); } g.fillStyle = muted; g.font = `500 15px ${FONT}`; g.textAlign = 'center'; g.fillText(`${F().wheels} main wheels, up to ${tonne1(perWheel())} each`, cx, H - 12); }
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`, warn = s => `<span class="warn">${s}</span>`;
function outs() {
  const m = S.mode, a = acrN();
  if (m === 'cut') setHtml($('#paOut'), S.single ? `One wheel with <b>${tonne1(R.dswl(a))}</b> at 1.50 MPa needs the same pavement as the whole gear. ACR = 2 × ${fmt(R.dswl(a) / 100)} = <b>${fmt(a)}</b>.` : `About <b>${kpa(R.subPeak(ws(), LAY))}</b> reach the subgrade. Under the tyre it is ${kpa(R.tyreP(S.ac, mass()) * 1000)}.`);
  if (m === 'bars') { const i = barItems().slice().sort((x, y) => y.a - x.a), over = i.filter(q => q.a > S.pcr).length; setHtml($('#acOut'), S.set === 'eight' ? `The ${F().n} has eight ACRs, from <b>${fmt(i[7].a)}</b> to <b>${fmt(i[0].a)}</b>.` : S.sheet ? `<b>${7 - over} of 7</b> aircraft stay within PCR ${S.pcr}/${S.type}/${S.sub}. Tyre pressure comes on top.` : `Highest: <b>${i[0].n}</b> with ${fmt(i[0].a)}. Lowest: ${i[6].n} with ${fmt(i[6].a)}.`); }
  if (m === 'check' || m === 'light') { if (m === 'light') setHtml($('#chOut'), 'For aircraft up to 5 700 kg: mass limit and tyre pressure limit instead of a PCR.'); else { const c = R.check(S.ac, mass(), pcrNow()), q = R.maxMass(S.ac, S.pcr, S.type, S.sub), f = F(); setHtml($('#chOut'), (c.v === 'ok' ? good('No restriction.') + ` ACR ${fmt(c.a)} is not above PCR ${S.pcr}, and ${mpa(c.pr)} is allowed.` : c.v === 'tyre' ? bad('Tyre pressure too high.') + ` ${S.ty} allows up to ${mpa(R.TYRE[S.ty].p)}, the tyres have ${mpa(c.pr)}.` : c.v === 'over' ? warn('Overload.') + ` ACR ${fmt(c.a)} is ${Math.max(1, Math.round(c.over * 100))} % above the PCR. Possible now and then if the airport agrees.` : bad('Too heavy.') + ` ACR ${fmt(c.a)} is ${Math.round(c.over * 100)} % above the PCR.`) + (c.okA ? '' : q === null ? ` Even at ${tonne(f.lo.m)} the ACR is too high.` : ` Highest mass that fits: <b>${tonne(q)}</b>.`)); } }
  if (m === 'life') { const y = R.lifeYears(S.over, S.share, S.wet), one = R.dmg(1 + S.over, S.wet); setHtml($('#liOut'), `The runway lasts <b>${fmt(y)} years</b>.` + (S.over || S.wet ? ` One ${S.over ? 'overload ' : ''}pass wears it as much as <b>${one < 10 ? f1(one) : fmt(one)}</b> normal passes${S.wet ? ' on dry soil' : ''}.` : ' All passes have an ACR equal to the PCR.')); }
  if (m === 'route') { const r = R.route(S.ac, mass(), S.rt); setHtml($('#liOut'), r.ok ? good('The whole way is strong enough.') : bad(`Stops before: ${R.FIELD[r.L[r.stop].k].n.toLowerCase()}.`) + ` ACR ${fmt(r.L[r.stop].a)}, PCR ${R.FIELD[r.L[r.stop].k].pcr}${r.L[r.stop].v === 'tyre' ? `, and the tyre pressure is above the limit ${R.FIELD[r.L[r.stop].k].ty}` : ''}.`); }
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'check') { const k = R.check(S.ac, mass(), pcrNow()); c = { ok: ['green', 'ACR ≤ PCR', 'No restriction'], over: ['amber', 'ACR above PCR', 'Overload up to 10 %'], no: ['red', 'ACR above PCR', 'Too heavy'], tyre: ['red', 'Tyre pressure', 'Too high for ' + S.ty] }[k.v]; }
  else if (m === 'life') { const u = S.t / R.lifeYears(S.over, S.share, S.wet); c = u >= 1 ? ['red', 'Runway', 'Used up'] : u > 0.6 ? ['amber', 'Wheel paths', 'Ruts and cracks'] : u > 0.25 ? ['amber', 'Wheel paths', 'First cracks'] : ['green', 'Runway', 'Good condition']; }
  else if (m === 'route') { const r = R.route(S.ac, mass(), S.rt), e = S.t >= runT() - 0.05; c = !e ? ['blue', 'Taxiing', R.FLEET[S.ac].n] : r.ok ? ['green', 'Whole way', 'Strong enough'] : ['red', R.FIELD[r.L[r.stop].k].n, r.L[r.stop].v === 'tyre' ? 'Tyre pressure too high' : r.L[r.stop].v === 'over' ? 'Overload, ask first' : 'Too weak']; }
  else if (m === 'light') c = ['green', 'Cessna 172', 'Within both limits'];
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln ---------- */
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (!(Array.isArray(m) ? m : [m]).includes(S.mode)) setMode(Array.isArray(m) ? m[0] : m, 0, w); }, replay = () => { setTime(0); S.play = true; };
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { setTime(+v); S.play = +v === 0; } else if (k === 'yr') { to('life'); S.play = false; setTime(+v); }
  else if (k === 'mode') { const [m, w] = v.split(':'); if (m === 'bars') S.set = w || 'fleet'; setMode(m, 0, m === 'bars' ? 'all' : w); S.play = m === 'life' || m === 'route'; }
  else if (k === 'ac') { S.ac = v; if (S.mode === 'light') setMode('check'); if (S.mode === 'bars') S.set = 'eight'; apply(); if (S.mode === 'route') replay(); go(S.view); } else if (k === 'u') { S.u = +v; apply(); }
  else if (k === 'single') { to('cut'); S.single = v === '1'; if (S.view === 'all' || S.view === 'cross') go('gear'); apply(); } else if (k === 'press') { to('cut'); S.press = v === '1'; apply(); } else if (k === 'th') { to('cut'); S.type = 'F'; S.th = +v; S.press = true; apply(); } else if (k === 'slab') { to('cut'); S.type = 'R'; S.slab = +v; apply(); }
  else if (k === 'type') { S.type = v; apply(); } else if (k === 'sub') { S.sub = v; apply(); } else if (k === 'ts') { to('bars'); S.set = 'fleet'; S.type = v[0]; S.sub = v[1]; apply(); }
  else if (k === 'pcr') { S.pcr = +v; apply(); } else if (k === 'ty') { to('check'); S.ty = v; apply(); } else if (k === 'ev') { to('check'); S.ev = v; apply(); } else if (k === 'part') { to('check', 'board'); S.part = v; apply(); }
  else if (k === 'over') { to('life'); S.over = +v; apply(); replay(); } else if (k === 'share') { to('life'); S.share = +v; apply(); replay(); } else if (k === 'wet') { to('life'); S.wet = v === '1'; apply(); replay(); } else if (k === 'rt') { to('route'); S.rt = v; apply(); replay(); }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), M0 = m => S.mode === m, b = v === '1';
  switch (k) {
    case 'view': return S.view === v; case 'mode': { const [m, w] = v.split(':'); return M0(m) && (m !== 'bars' || S.set === (w || 'fleet')); } case 'ac': return S.ac === v && !M0('light') && !(M0('bars') && S.set === 'fleet'); case 'u': return Math.abs(S.u - +v) < 0.006; case 'single': return S.single === b; case 'press': return S.press === b; case 'th': return S.type === 'F' && S.press && Math.abs(S.th - +v) < 0.01; case 'slab': return S.type === 'R' && Math.abs(S.slab - +v) < 0.01;
    case 'type': return S.type === v; case 'sub': return S.sub === v; case 'ts': return S.type + S.sub === v; case 'pcr': return S.pcr === +v; case 'ty': return S.ty === v; case 'ev': return S.ev === v; case 'part': return S.part === v; case 'over': return Math.abs(S.over - +v) < 0.001; case 'share': return S.share === +v; case 'wet': return S.wet === b; case 'rt': return S.rt === v; case 'yr': return !S.play && Math.abs(S.t - +v) < 0.05;
  }
  return false;
}
document.addEventListener('click', e => { const b = e.target.closest('.ar-side [data-act]'); if (b) act(b.dataset.act); });
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); apply(); syncUi(); });
slide('#th', v => { if (S.type === 'F') S.th = v / 100; else S.slab = v / 100; }); for (const q of ['#ma', '#mb', '#mc']) slide(q, v => { S.u = v / 100; }); slide('#pc', v => { S.pcr = v; }); slide('#ps', v => { S.pcr = v; S.sheet = true; }); slide('#ov', v => { S.over = v / 100; }); slide('#sr', v => { S.share = v / 100; });
const swi = (id, fn) => $(id).addEventListener('change', e => { fn(e.target.checked); apply(); syncUi(); });
swi('#lblBtn', v => { S.labels = v; }); swi('#prBtn', v => { S.press = v; }); swi('#onBtn', v => { S.single = v; if (v && (S.view === 'all' || S.view === 'cross')) go('gear'); }); swi('#shBtn', v => { S.sheet = v; }); swi('#weBtn', v => { S.wet = v; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && runT() && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => {
  if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || !runT()) return;
  if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * runT() / 40); syncUi(); e.preventDefault(); }
});
const fmtT = t => S.mode === 'life' ? f1(t) + ' y' : fmt(t) + ' s';
function syncUi() {
  $$('.ar-side [data-act]').forEach(b => { if (!b.closest('.rl-host')) b.setAttribute('aria-pressed', isActive(b.dataset.act)); }); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  const m = S.mode, show = (id, v) => { $(id).hidden = !v; }; show('#lifeBox', m === 'life'); show('#routeBox', m === 'route'); show('#fleetBox', m === 'bars' && S.set === 'fleet'); show('#eightBox', m === 'bars' && S.set === 'eight'); show('#codeBox', m !== 'light');
  const sl = (id, v, o) => { const e = $(id + 'Sl'); if (+e.value !== v) e.value = v; setOut(id + 'Out', o); }, fx = S.type === 'F'; $('#thSl').min = fx ? 50 : 20; $('#thSl').max = fx ? 200 : 60; setOut('#thN', fx ? 'Total thickness' : 'Concrete slab'); sl('#th', Math.round(thick() * 100), fmt(thick() * 100) + ' cm'); for (const q of ['#ma', '#mc']) sl(q, Math.round(S.u * 100), tonne(mass())); sl('#mb', Math.round(S.u * 100), S.set === 'eight' ? tonne(mass()) : S.u > 0.995 ? 'maximum' : S.u < 0.005 ? 'low' : fmt(S.u * 100) + ' % of the range'); sl('#pc', S.pcr, String(S.pcr)); sl('#ps', S.pcr, String(S.pcr)); sl('#ov', Math.round(S.over * 100), fmt(S.over * 100) + ' % above PCR'); sl('#sr', Math.round(S.share * 100), fmt(S.share * 100) + ' % of passes');
  $('#lblBtn').checked = S.labels; $('#prBtn').checked = S.press; $('#onBtn').checked = S.single; $('#shBtn').checked = S.sheet; $('#weBtn').checked = S.wet; setOut('#codeTxt', 'PCR ' + R.code(pcrNow()));
  const T0 = runT(); $('#timebar').hidden = !T0; stage.classList.toggle('ar-has-time', !!T0); tSl.max = T0 || 1; tSl.step = 0.01; tSl.value = S.t; setOut('#tOut', fmtT(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); hudCv.hidden = !(m === 'check' || m === 'life'); $('#scale').hidden = !(m === 'cut' && S.press && S.view !== 'all' || m === 'life' && S.view === 'cross');
  setOut('#hudT', { cut: S.single ? 'Single wheel' : F().full, bars: S.set === 'eight' ? F().full : 'ACR of seven aircraft', check: F().full, life: 'Life of the runway', route: F().full, light: 'Light aircraft' }[m]);
  if (LES) LES.refresh(); uiDirty = true; lastPanel = 0;
}
function buildInfo() { $('#specs').innerHTML = [['Pavement types', 'F, R'], ['Subgrade, high to ultra low', 'A, B, C, D'], ['Tyres: unlimited', 'W'], ['Tyres: up to 1.75 MPa', 'X'], ['Tyres: up to 1.25 MPa', 'Y'], ['Tyres: up to 0.50 MPa', 'Z'], ['Overload, ACR above PCR', 'up to 10 %'], ['Overload movements a year', 'about 5 %'], ['PCR code for aircraft above', '5 700 kg'], ['Standard tyre pressure of the ACR', '1.50 MPa']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.15 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
function place(dt) {
  const m = S.mode; wall += dt; GU.uTime.value = wall; const jump = snapNext || !dt; snapNext = false;
  if (m === 'bars') stepBars(jump ? 0 : dt);
  if (m === 'life') {
    const u = clamp(S.t / R.lifeYears(S.over, S.share, S.wet), 0, 1.5); dmgV = jump ? u : lerp(dmgV, u, 1 - Math.exp(-dt / 0.15)); GU.uDmg.value = Math.min(1.15, dmgV); GU.uRut.value = S.type === 'F' ? 0.13 * Math.min(1.2, dmgV) : 0;
    if (S.play) roll += dt; const G = GEOM(S.ac);
    if (S.view === 'cross') { const p = (roll * 0.8) % 1, q = S.play ? Math.exp(-Math.pow((p - 0.5) / 0.17, 2)) : 1; GU.uAmp.value = 0.06 + 0.94 * q; }     // ein Fahrwerk nach dem anderen rollt über den Schnitt
    else { const span = 210, x = -150 + (roll * 62) % span; AC.g.position.set(S.play ? x : -130, -0.6 * GU.uRut.value, 0); setWheels(ws(), AC.g.position.x, 0); renderer.shadowMap.needsUpdate = true; }
  }
  if (m === 'route') { const p = PATHS[S.rt], u = clamp(S.t * PV / p.L, 0, 1), q = p.cu.getPointAt(u), d = p.cu.getTangentAt(u), o = AC.g.position.clone(); AC.g.position.set(q.x, 0, q.z); AC.g.rotation.y = Math.atan2(-d.z, d.x); if (S.view === 'follow' && dt) { o.sub(AC.g.position).negate(); camera.position.add(o); controls.target.add(o); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(o); } sunAt(q.x, 0, q.z, 55); }
}
let last = performance.now(), lastUi = 0;
function panels(now) { if (now - lastPanel < 200) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; outs(); if (vis('pave')) drawWheels($('#whCv')); if (vis('pcr')) drawMass($('#maCv')); if (vis('life') && S.mode === 'life') drawLife($('#liCv')); }
function frame(now, dt) {
  if (S.play && runT()) { S.t += dt * (S.mode === 'life' ? 2 : 1); if (S.t >= runT()) { S.t = runT(); S.play = false; syncUi(); } }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update();
  refit(); shift(dt); place(dt); const d = camera.position.distanceTo(controls.target), nr = clamp(d * 0.025, 0.12, 12); if (Math.abs(camera.near / nr - 1) > 0.05) { camera.near = nr; camera.updateProjectionMatrix(); } sky.position.copy(camera.position);
  setLabel(LSUB, 'Subgrade', `${S.sub}, ${R.SUBS[S.sub].soil}`); setLabel(LONE, 'Single wheel', S.single ? `${tonne1(R.dswl(acrN()))} at 1.50 MPa` : '');
  if (now - lastUi > 150 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); if (!hudCv.hidden) (S.mode === 'life' ? drawLife : drawMass)(hudCv, true); setOut('#tOut', fmtT(S.t)); if (document.activeElement !== tSl) tSl.value = S.t; }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone'); panels(now);
}
let hold = false;
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('cut', 0, 'gear');
Rahmen.init({ onTab: n => { const m = S.mode; if (n === 'pave' && m !== 'cut') { S.play = false; setMode('cut', 0, 'gear'); } else if (n === 'acr' && m !== 'bars') { S.play = false; setMode('bars', 0, 'all'); } else if (n === 'pcr' && m !== 'check') { S.play = false; S.part = ''; setMode('check', 0, 'all'); } else if (n === 'life' && !['life', 'route'].includes(m)) { S.play = true; setMode('life', 0, 'road'); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi();
$('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.RWS = { S, R, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, VIEWS, AC, GU, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = lastPanel = 0; frame(n, dt || 0); } };
