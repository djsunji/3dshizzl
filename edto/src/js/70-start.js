// Start: Teil wählen, rechnen, Kameras, Anzeigen (oben rechts, Ansage, Diagramme und Tabellen im Menü), Bedienung, Grösse, Bildschleife.

/* ---------- Teil wählen ---------- */
const MODE_VIEWS = {
  edto: [['all', 'North Atlantic', 'All'], ['gap', 'Mid-ocean', 'Ocean'], ['above', 'From above', 'Above'], ['chase', 'Behind the aircraft', 'Aircraft']],
  etp: [['all', 'North Atlantic', 'All'], ['etp', 'At the ETP', 'ETP'], ['above', 'From above', 'Above'], ['chase', 'Behind the aircraft', 'Aircraft']],
  pnr: [['all', 'North Atlantic', 'All'], ['pnr', 'At the PNR', 'PNR'], ['above', 'From above', 'Above'], ['chase', 'Behind the aircraft', 'Aircraft']],
  fuel: [['all', 'North Atlantic', 'All'], ['div', 'Diversion', 'Diversion'], ['side', 'Profile', 'Profile'], ['chase', 'Behind the aircraft', 'Aircraft']],
};
let uiDirty = true, lastPanel = 0;
function setMode(m, view, keepT) {
  const prev = S.mode; S.mode = m || S.mode;
  if (prev !== S.mode && !keepT) S.t = 0;
  const v = view || (MODE_VIEWS[S.mode].some(x => x[0] === S.view) ? S.view : 'all');
  S.view = MODE_VIEWS[S.mode].some(x => x[0] === v) ? v : 'all';
  refresh(); buildViews(); go(S.view);
}
// alles neu rechnen und zeichnen
function refresh() {
  C.RT = routeTimes(AC.tasCr, S.wd, S.ws);
  C.cov = coverage(S.ok, S.appr);
  C.plan = fuelPlan(S.wd, S.ws);
  const [A, B] = S.pair.split('-');
  C.etp = etp(A, B, S.sc, S.wd, S.ws);
  C.pnr = pnr(S.fob, S.res, S.wd, S.ws);
  C.fuel = edtoFuel(C.cov, S.wd, S.ws, { ice: S.ice, apu: S.apu });
  C.plan = C.fuel.plan;
  C.fsel = null;
  const P = C.fuel.pairs.filter(p => p.worst);
  if (P.length) {
    let k = S.fpair >= 0 && C.fuel.pairs[S.fpair] && C.fuel.pairs[S.fpair].worst ? S.fpair : -1;
    if (k < 0) { let best = -1e9; C.fuel.pairs.forEach((p, i) => { if (p.worst && p.worst.f.total - p.worst.have > best) { best = p.worst.f.total - p.worst.have; k = i; } }); }
    const pr = C.fuel.pairs[k], sc = S.fsc !== 'auto' && pr.cases[S.fsc] ? S.fsc : pr.worst.f.sc, cs = pr.cases[sc];
    C.fsel = { k, A: pr.A, B: pr.B, sc, e: cs.e, f: cs.f, have: cs.have, alt: pr.B };
  }
  buildRings(); buildRoute(); updAirports(); buildTimeline();
  S.t = clamp(S.t, 0, TL.T); requestAnimationFrame(evMarks);
  changed();
}
function setTime(t) { S.t = clamp(t, 0, TL.T); changed(); }

/* ---------- Marken auf der Zeitleiste: Einstieg und Ausstieg, ETP, PNR, Umleitung, Warteschleife ---------- */
let evEls = [];
function evMarks() {
  evEls.forEach(e => e.remove()); evEls = [];
  const tb = $('#timebar'); if (!tb || tb.hidden || !TL.T || !tb.offsetWidth) return;
  const E = [], g = TL.segs;
  if (S.mode === 'edto' && C.cov.edto) E.push([atS(C.RT.tOut, C.cov.sEntry) * SPH, 'EDTO entry point', COL.entry], [atS(C.RT.tOut, C.cov.sExit) * SPH, 'EDTO exit point', COL.entry]);
  if (S.mode === 'etp' && g[0]) E.push([g[0].t1 * SPH, 'ETP', COL.etp]);
  if (S.mode === 'pnr' && g[0]) E.push([g[0].t1 * SPH, 'PNR', COL.pnr]);
  if (S.mode === 'fuel' && g[2]) E.push([g[1].t0 * SPH, 'Diversion', SC_COL[C.fsel.sc]], [g[2].t0 * SPH, 'Holding', '#9fb4cc']);
  const rs = tSl.getBoundingClientRect(), rb = tb.getBoundingClientRect(), th = 8;
  for (const [t, n, c] of E) {
    const e = document.createElement('i'); e.className = 'evmk'; e.title = n;
    e.style.left = (rs.left - rb.left + th + (rs.width - 2 * th) * t / TL.T).toFixed(1) + 'px'; e.style.setProperty('--c', c);
    tb.appendChild(e); evEls.push(e);
  }
}
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
function buildViews() {
  const L = MODE_VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
// Blick auf einen Punkt ll aus der Richtung «von» (Breite/Länge) und der Höhe h über dem Boden
function look(ll, from, h, lift) { const t = posOf(ll, lift || 0), dir = posOf(from, 0).normalize(); const p = dir.multiplyScalar(RE + h); return { t, p }; }
function camPose(id) {
  const f = Math.max(phone() ? 1.3 : 1, 1.3 / Math.max(0.5, camera.aspect));
  const far = c => ({ t: c.t, p: c.t.clone().add(c.p.clone().sub(c.t).multiplyScalar(f)) });
  if (id === 'chase' && curSt) {
    const p = plane.position.clone(), up = p.clone().normalize(), fw = dirOf(curSt.ll, curSt.tr), rt = V(0, 0, 0).crossVectors(fw, up);
    return { t: p.clone(), p: p.clone().addScaledVector(fw, -0.42).addScaledVector(up, 0.17).addScaledVector(rt, 0.2) };
  }
  if (id === 'above') return far(look([51, -32], [51, -32], 8.6));
  if (id === 'gap') { const s = C.cov && C.cov.max ? C.cov.max.s : 1650, ll = routeAt(s); return far(look(ll, [ll[0] - 16, ll[1] + 2], 3.6)); }
  if (id === 'etp' && C.etp) {
    // Mitte zwischen ETP und den beiden Flughäfen, Abstand nach der Ausdehnung
    const e = C.etp, P = [e.ll, AP[e.A].ll, AP[e.B].ll], c = P.reduce((v, q) => v.add(posOf(q, 0)), V(0, 0, 0)).normalize();
    const ll = [Math.asin(c.y) / DEG, Math.atan2(-c.z, c.x) / DEG], D = Math.max(...P.map(q => distNM(q, e.ll)));
    return far(look(ll, [ll[0] - 15, ll[1] + 3], 2.4 + D / 520));
  }
  if (id === 'pnr' && C.pnr) { const ll = C.pnr.ll; return far(look(ll, [ll[0] - 14, ll[1] + 3], 3.4)); }
  if ((id === 'div' || id === 'side') && C.fsel) {
    const a = C.fsel.e.ll, b = AP[C.fsel.alt].ll, m = slerpLL(a, b, 0.5), D = distNM(a, b);
    if (id === 'div') return far(look(m, [m[0] - 12, m[1] + 4], 2.2 + D / 700));
    // Profil: von der Seite der Umleitung, tief, damit das Höhenprofil (zwölffach) zu sehen ist
    const up = posOf(m, 0).normalize(), fw = dirOf(m, courseOf(a, b)), side = V(0, 0, 0).crossVectors(fw, up), t = posOf(m, 12000);
    return { t, p: t.clone().addScaledVector(side, -(0.9 + D / 520) * f).addScaledVector(up, 0.32) };
  }
  return far(look([47, -36], [28, -35], 7.3));
}
let tw = null;
function go(id, instant) {
  S.view = id;
  const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.up.copy(c.t.clone().normalize()); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  changed();
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, cls, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`; }
function nearestNow(ll) { let best = null; for (const a of APS) { if (!isOk(a.id)) continue; const d = distNM(ll, a.ll); if (!best || d < best.d) best = { a, d }; } return best; }
let hudFuel = null;
function hudHtml() {
  hudFuel = null; const st = curSt, h = S.t / SPH; if (!st) return '';
  const lvl = st.ft > 500 ? (st.ft >= 10000 ? fl(st.ft / 100) : fmt(st.ft) + ' ft') : 'On the ground';
  if (S.mode === 'edto') {
    const n = nearestNow(st.ll), min = n ? n.d / AC.oeiTAS * 60 : Infinity, cls = min > S.appr ? 'bad' : min > 60 ? 'ok' : 'good';
    const zone = min > S.appr ? 'Beyond ' + S.appr + ' min!' : min > 60 ? 'EDTO segment' : 'Within 60 min';
    return row('From Zürich', nm(st.s)) + row('Flight time', hm(h), '', 1) + row('Level', lvl, '', 1) + row('Nearest aerodrome', n ? n.a.n : '—', '', 1) + row('One engine, still air', n ? nm(n.d) + ' · ' + Math.round(min) + ' min' : '—', cls) + row('Status', zone, cls);
  }
  if (S.mode === 'etp' && C.etp) {
    const e = C.etp, at = TL.segs[0];
    if (h <= at.t1 + 1e-6) return row('From Zürich', nm(st.s)) + row('Flight time', hm(h), '', 1) + row('ETP at', nm(e.s) + ' · ' + hm(at.t1), 'ok') + row('Then to ' + AP[e.A].n, hm(e.tA), '', 1) + row('Then to ' + AP[e.B].n, hm(e.tB), '', 1);
    const since = h - at.t1, gA = Math.max(0, e.tA - since), gB = Math.max(0, e.tB - since);
    return row('Since the ETP', hm(Math.min(since, e.tA))) + row('Left to ' + AP[e.B].n, hm(gB), gB < 0.01 ? 'good' : 'ok') + row('Left to ' + AP[e.A].n, hm(gA), gA < 0.01 ? 'good' : 'ok') + row('Case', { normal: 'Normal cruise', eng: 'Engine out', dep: 'Depressurised', both: 'Engine out, depress.' }[S.sc], '', 1) + row('Level', lvl, '', 1);
  }
  if (S.mode === 'pnr' && C.pnr) {
    const fob = fuelOnBoard(h), back = st.sg !== TL.segs[0], d = st.s; hudFuel = { v: fob, max: S.fob, lo: fob < S.res + 0.05 };
    return row('From Zürich', nm(d)) + row('Flight time', hm(h), '', 1) + row('Fuel on board', tF(fob), fob < S.res - 0.05 ? 'bad' : 'ok') + row('Status', back ? (st.u > 0.999 ? 'Back in Zürich' : 'Returning') : d > C.pnr.s - 5 ? 'At the PNR: turn now' : 'Can still return', back ? 'ok' : 'good') + row('Reserve to keep', tF(S.res), '', 1);
  }
  if (S.mode === 'fuel' && C.fsel) {
    const f = C.fsel, fob = fuelOnBoard(h), sg = st.sg, ph = sg.k === 'route' ? 'Normal cruise' : sg.k === 'div' ? AC.SC[f.sc].n : sg.k === 'hold' ? 'Holding 15 min, 1,500 ft' : 'Approach and landing';
    hudFuel = { v: fob, max: C.plan.tof, lo: fob < 2 };
    return row('Phase', ph, sg.k === 'route' ? 'ok' : 'bad') + row('Level', lvl) + row('Fuel on board', tF(fob), fob < 0 ? 'bad' : 'ok') + row('Flight time', hm(h), '', 1) + (sg.k !== 'route' ? row('To ' + AP[f.alt].n, hm(Math.max(0, TL.segs[1].t1 - h)), '', 1) : row('Critical point', nm(f.e.s), '', 1));
  }
  return '';
}
function hudTitle() {
  if (S.mode === 'edto') return 'EDTO · ' + (S.appr > 60 ? S.appr + ' min approved' : 'no approval (60 min)');
  if (S.mode === 'etp' && C.etp) return 'ETP ' + AP[C.etp.A].n + ' – ' + AP[C.etp.B].n;
  if (S.mode === 'pnr') return 'Point of no return · Zürich';
  if (S.mode === 'fuel' && C.fsel) return 'Critical fuel · ' + AC.SC[C.fsel.sc].n;
  return '';
}

/* ---------- Diagramme im Menü ---------- */
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
function axes(cvs, o) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = o.L || 62, R = o.R || 16, Tp = o.Tp || 16, B = 40;
  const X = v => L + (v - o.x0) / (o.x1 - o.x0) * (W - L - R), Y = v => H - B - (v - o.y0) / (o.y1 - o.y0) * (H - B - Tp);
  g.font = `500 12px ${FONT}`; g.lineWidth = 1;
  for (const v of o.yt) { g.strokeStyle = grid; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(o.yf ? o.yf(v) : v, L - 6, Y(v) + 4); }
  for (const v of o.xt) { g.fillStyle = muted; g.textAlign = 'center'; g.fillText(o.xf ? o.xf(v) : v, X(v), H - B + 18); }
  if (o.xl) { g.textAlign = 'right'; g.fillStyle = muted; g.fillText(o.xl, W - R, H - 5); }
  return { g, ink, muted, grid, X, Y, W, H, L, R, Tp, B };
}
const poly = (A, pts, c, w, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = w || 2.6; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => { const px = A.X(x), py = A.Y(y); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); g.setLineDash([]); };
const vline = (A, x, c, t, dash, top) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.X(x), A.Tp); g.lineTo(A.X(x), A.H - A.B); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; const r = A.X(x) > A.W - 110; g.textAlign = r ? 'right' : 'left'; g.fillText(t, A.X(x) + (r ? -5 : 5), (top || A.Tp) + 12); } };
const hline = (A, y, c, t, dash) => { const g = A.g; g.strokeStyle = c; g.lineWidth = 1.6; g.setLineDash(dash || [5, 4]); g.beginPath(); g.moveTo(A.L, A.Y(y)); g.lineTo(A.W - A.R, A.Y(y)); g.stroke(); g.setLineDash([]); if (t) { g.fillStyle = c; g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillText(t, A.L + 6, A.Y(y) - 6); } };
const dot = (A, x, y, c) => { const g = A.g; g.fillStyle = c; g.strokeStyle = isDark() ? '#091327' : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(A.X(x), A.Y(y), 7, 0, TAU); g.fill(); g.stroke(); };
const xtNM = [0, 1000, 2000, 3000], xfNM = v => v ? fmt(v) : '0';
function drawCov() {
  const c = C.cov, top = Math.max(1000, Math.ceil((Math.max(c.max.d, c.rule) + 80) / 200) * 200);
  const A = axes($('#covCv'), { x0: 0, x1: ROUTE.D, y0: 0, y1: top, yt: [0, 200, 400, 600, 800, 1000, 1200].filter(v => v <= top), yf: v => v + ' NM', xt: xtNM, xf: xfNM, xl: 'NM from Zürich' });
  const g = A.g;
  // Flächen: unter 60 min grün, EDTO blau, über der Zeit rot
  const pts = c.near.map((n, i) => [ROUTE.pts[i].s, Math.min(top, n.d)]);
  const band = (y0, y1, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => { const v = clamp(y, y0, y1); i ? g.lineTo(A.X(x), A.Y(v)) : g.moveTo(A.X(x), A.Y(v)); }); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(A.X(pts[i][0]), A.Y(y0)); g.closePath(); g.fill(); };
  band(0, c.thr, 'rgba(29,158,106,0.22)'); band(c.thr, Math.max(c.thr, c.rule), 'rgba(29,111,224,0.22)'); if (c.rule < top) band(c.rule, top, 'rgba(224,54,75,0.3)');
  poly(A, pts, A.ink, 2.4);
  hline(A, c.thr, '#1d9e6a', '60 min · ' + fmt(c.thr) + ' NM');
  if (S.appr > 60) hline(A, c.rule, '#1d6fe0', S.appr + ' min · ' + fmt(c.rule) + ' NM');
  if (c.edto) { vline(A, c.sEntry, '#c98500', 'Entry', [3, 3], 30); vline(A, c.sExit, '#c98500', 'Exit', [3, 3], 30); }
  if (curSt && curSt.s !== undefined) { const n = nearestNow(curSt.ll); if (n) dot(A, curSt.s, Math.min(top, n.d), n.d > c.rule ? '#e0364b' : n.d > c.thr ? '#1d6fe0' : '#1d9e6a'); }
  setOut('#covCap', `Farthest point ${fmt(c.max.s)} NM from Zürich: ${fmt(c.max.d)} NM to ${c.max.id ? AP[c.max.id].n : '—'}, ${Math.round(c.max.d / AC.oeiTAS * 60)} min with one engine. ` + (c.ok ? 'Inside the approved time everywhere.' : 'Above the blue line the route is outside the approved diversion time.'));
}
function drawEtp() {
  const e = C.etp, cvs = $('#etpCv'); if (!e) { chartBase(cvs); return; }
  const tas = AC.SC[S.sc].tas, xs = [], a = [], b = [];
  for (let i = 0; i <= 120; i++) { const s = ROUTE.D * i / 120, ll = routeAt(s); xs.push(s); a.push([s, timeTo(ll, e.A, tas, S.wd, S.ws).t]); b.push([s, timeTo(ll, e.B, tas, S.wd, S.ws).t]); }
  const top = Math.ceil(Math.max(...a.map(p => p[1]).filter(isFinite), ...b.map(p => p[1]).filter(isFinite)));
  const A = axes($('#etpCv'), { x0: 0, x1: ROUTE.D, y0: 0, y1: top, yt: [...Array(top + 1).keys()].filter(v => top <= 8 || v % 2 === 0), yf: v => v + ' h', xt: xtNM, xf: xfNM, xl: 'NM from Zürich' });
  poly(A, a, '#1d6fe0', 2.8); poly(A, b, '#d39b00', 2.8);
  vline(A, e.s, '#c026a8', 'ETP ' + fmt(e.s) + ' NM');
  // in Windstille zum Vergleich
  if (S.ws > 0) { const e0 = etp(e.A, e.B, S.sc, S.wd, 0); if (e0) vline(A, e0.s, A.muted, 'still air', [2, 4], 32); }
  dot(A, e.s, e.tA, '#c026a8');
  setOut('#etpCap', `Where the two lines cross, both aerodromes are ${hm(e.tA)} away at ${tas} kt TAS. ` + (S.ws > 0 ? `The wind moves the ETP ${e.s > etp(e.A, e.B, S.sc, S.wd, 0).s ? 'further along the route (west, into the wind)' : 'back towards Zürich (into the wind)'}.` : 'In still air the ETP is halfway between the two aerodromes in distance.'));
}
function drawPnr() {
  const p = C.pnr, E = p.E, A = axes($('#pnrCv'), { x0: 0, x1: Math.max(1, Math.ceil(E)), y0: 0, y1: Math.max(1000, Math.ceil(p.s / 500) * 500 + 500), yt: [0, 500, 1000, 1500, 2000, 2500, 3000].filter(v => v <= Math.max(1000, Math.ceil(p.s / 500) * 500 + 500)), yf: v => v + ' NM', xt: [...Array(Math.ceil(E) + 1).keys()], xf: v => v + ' h', xl: '' });
  // Windstille
  const p0 = pnr(S.fob, S.res, S.wd, 0);
  poly(A, [[0, 0], [p0.tOut, p0.s], [p0.E, 0]], A.muted, 2, [6, 5]);
  poly(A, [[0, 0], [p.tOut, p.s]], '#16a34a', 3); poly(A, [[p.tOut, p.s], [p.tOut + p.tBack, 0]], '#e8590c', 3);
  vline(A, p.tOut, '#e8590c', 'PNR ' + hm(p.tOut));
  dot(A, p.tOut, p.s, '#e8590c');
  if (curSt && curSt.s !== undefined) dot(A, S.t / SPH, curSt.s, '#1d6fe0');
  setOut('#pnrCap', `Safe endurance ${hm(E)}. Out and back must fit inside it. ` + (S.ws > 0 ? `With wind the PNR is ${fmt(p0.s - p.s)} NM closer to Zürich than in still air (${fmt(p0.s)} NM), whatever the wind direction.` : 'In still air the PNR is at half the safe endurance.'));
}
function drawFuel() {
  const cvs = $('#fuelCv'), fs = C.fsel; if (!fs) { chartBase(cvs); return; }
  const pr = C.fuel.pairs[fs.k], keys = CRIT_KEYS.filter(k => pr.cases[k]);
  const top = Math.ceil((Math.max(fs.have, ...keys.map(k => pr.cases[k].f.total)) + 3) / 5) * 5;
  const A = axes(cvs, { x0: 0, x1: keys.length, y0: 0, y1: top, yt: [...Array(top / 5 + 1).keys()].map(v => v * 5), yf: v => v + ' t', xt: [], L: 50 });
  const g = A.g, bw = (A.X(1) - A.X(0)) * 0.5;
  keys.forEach((k, i) => {
    const f = pr.cases[k].f, x = A.X(i + 0.5) - bw / 2; let y = 0;
    const seg = (v, c) => { g.fillStyle = c; g.fillRect(x, A.Y(y + v), bw, A.Y(y) - A.Y(y + v)); y += v; };
    seg(f.div, k === fs.sc ? SC_COL[k] : '#7a8aa3'); seg(f.cont + f.ice + f.apu, '#f2a516'); seg(f.hold + f.app, '#1d9e6a');
    g.fillStyle = A.ink; g.font = `700 13px ${FONT}`; g.textAlign = 'center'; g.fillText(tF(f.total), x + bw / 2, A.Y(f.total) - 6);
    g.fillStyle = k === fs.sc ? A.ink : A.muted; g.font = `${k === fs.sc ? 700 : 500} 12px ${FONT}`;
    const nm2 = { dep: ['Depressurisation', 'both engines, FL 100'], both: ['Engine failure +', 'depressurisation'], eng: ['Engine failure', 'drift down'] }[k];
    g.fillText(nm2[0], x + bw / 2, A.H - A.B + 16); g.fillText(nm2[1], x + bw / 2, A.H - A.B + 30);
  });
  hline(A, fs.have, '#1d6fe0', 'Planned at the ETP: ' + tF(fs.have));
}
const setOut = (id, v) => { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; };

/* ---------- Tabellen im Menü ---------- */
function tbl(rows, head) { return (head ? `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` : '') + rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.map((c, i) => `<td${i && i < r.length - 1 ? ' class="num"' : ''}>${c}</td>`).join('')}</tr>`).join(''); }
function panelEdto() {
  const c = C.cov;
  $('#covTbl').innerHTML = tbl([
    ['Threshold: 60 min × ' + AC.oeiTAS + ' kt', nm(c.thr)],
    ['Rule distance: ' + S.appr + ' min × ' + AC.oeiTAS + ' kt', S.appr > 60 ? nm(c.rule) : '—'],
    ['EDTO entry point<small>first point beyond 60 min</small>', c.edto ? fmt(c.sEntry) + ' NM · ' + hmS(atS(C.RT.tOut, c.sEntry)) + ' h' : '—'],
    ['EDTO exit point<small>back within 60 min</small>', c.edto ? fmt(c.sExit) + ' NM · ' + hmS(atS(C.RT.tOut, c.sExit)) + ' h' : '—'],
    ['Farthest from an aerodrome', c.max.id ? fmt(c.max.d) + ' NM · ' + Math.round(c.max.d / AC.oeiTAS * 60) + ' min' : '—'],
    ['En-route alternates', c.seq.map(id => AP[id].n).join(', ') || '—'],
  ]);
  const v = $('#covV');
  if (S.appr > AC.cargoFire - 15) { v.className = 'verdict bad'; v.innerHTML = `<b>Not possible with this aircraft.</b> Its cargo fire suppression lasts ${AC.cargoFire} min: diversions of at most ${AC.cargoFire - 15} min (15 min kept for approach and landing).`; }
  else if (c.ok) { v.className = 'verdict'; v.innerHTML = S.appr === 60 ? '<b>No EDTO needed.</b> Every point is within 60 min of a suitable aerodrome.' : `<b>Route possible with ${S.appr} min.</b> Every point is within ${S.appr} min of a suitable aerodrome.`; }
  else { const need = Math.ceil(c.max.d / AC.oeiTAS * 60); v.className = 'verdict bad'; v.innerHTML = `<b>Route not possible with ${S.appr === 60 ? 'no EDTO approval' : S.appr + ' min'}.</b> ${fmt(c.gaps.reduce((a, g) => a + g.s1 - g.s0, 0))} NM lie beyond the approved time. This route needs at least ${need} min` + (need <= AC.cargoFire - 15 ? ` (next approval level: ${[120, 138, 180, 240].find(x => x >= need) || '—'} min).` : '.'); }
  $$('#apprSeg [data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === S.appr));
  $$('#apList .aprow').forEach(r => { const id = r.dataset.id, on = isOk(id); r.classList.toggle('off', !on); r.querySelector('input').checked = on; r.querySelector('i').style.setProperty('--c', apColor(AP[id]) === '#ffffff' ? 'var(--ar-text)' : apColor(AP[id])); r.querySelector('.st').textContent = on ? AP[id].app + ' · ' + fmt(AP[id].rwy) + ' m' + (c.seq.includes(id) ? ' · en-route alternate' : '') : 'Not suitable (forecast below minima)'; });
}
function panelEtp() {
  const e = C.etp; if (!e) { $('#etpTbl').innerHTML = ''; setOut('#etpF', 'No equal time point on this route for this pair.'); return; }
  const c = AC.SC[S.sc], e0 = etp(e.A, e.B, S.sc, S.wd, 0);
  $('#etpTbl').innerHTML = tbl([
    ['ETP from Zürich', nm(e.s)], ['Reached after', hm(atS(C.RT.tOut, e.s)) + '<small>normal cruise</small>'],
    ['Position', fmtLL(e.ll)],
    ['To ' + AP[e.A].n, nm(e.dA) + ' · ' + hm(e.tA) + `<small>ground speed ${fmt(e.gsA)} kt</small>`],
    ['To ' + AP[e.B].n, nm(e.dB) + ' · ' + hm(e.tB) + `<small>ground speed ${fmt(e.gsB)} kt</small>`],
    ['Speed after the event', c.tas + ' kt TAS · ' + fl(c.fl)],
    ['ETP in still air', e0 ? nm(e0.s) : '—'],
  ]);
  const D = e.dA + e.dB, O = e.gsB, H = e.gsA, x = etpFormula(D, O, H);
  setOut('#etpF', `<b>Formula</b> (two aerodromes on one line): distance from the first = <code>D × H ÷ (O + H)</code><br>D = ${fmt(D)} NM (${AP[e.A].n} – ETP – ${AP[e.B].n}), O = ${fmt(O)} kt on to ${AP[e.B].n}, H = ${fmt(H)} kt back to ${AP[e.A].n}<br>${fmt(D)} × ${fmt(H)} ÷ (${fmt(O)} + ${fmt(H)}) = <b>${fmt(x)} NM</b> from ${AP[e.A].n}` + (e.A === 'LSZH' ? ` (the model: ${fmt(e.dA)} NM)` : `; the model, along the route: ${fmt(e.dA)} NM`));
  $$('#pairSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.pair));
  $$('#scSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.sc));
}
function panelPnr() {
  const p = C.pnr, f = pnrFormula(p.E, p.O, p.H);
  $('#pnrTbl').innerHTML = tbl([
    ['Usable for out and back', tF(S.fob - AC.taxi - AC.climbExtra - S.res) + `<small>${tF(S.fob)} − taxi and climb ${tF(AC.taxi + AC.climbExtra)} − reserve ${tF(S.res)}</small>`],
    ['Safe endurance E', hm(p.E) + `<small>at ${f1(AC.ffCr)} t/h</small>`],
    ['PNR from Zürich', p.beyond ? 'beyond New York' : nm(p.s)], ['Time to the PNR', hm(p.tOut)], ['Time back to Zürich', hm(p.tBack)],
    ['Ground speed out (O) · home (H)', fmt(p.O) + ' · ' + fmt(p.H) + ' kt'],
  ]);
  setOut('#pnrF', `<b>Formula</b>: time to the PNR = <code>E × H ÷ (O + H)</code>, distance = <code>E × O × H ÷ (O + H)</code><br>${hmS(p.E)} h × ${fmt(p.H)} ÷ (${fmt(p.O)} + ${fmt(p.H)}) = <b>${hm(f.t)}</b> · ${fmt(f.d)} NM`);
  $('#fobSl').value = S.fob; setOut('#fobOut', tF(S.fob)); $('#resSl').value = S.res; setOut('#resOut', tF(S.res));
}
function panelFuel() {
  const fs = C.fsel, F = C.fuel;
  $('#fpairSeg').innerHTML = F.pairs.map((p, k) => p.worst ? `<button type="button" data-k="${k}" aria-pressed="${fs && fs.k === k}">${AP[p.A].n} – ${AP[p.B].n}<small>ETP ${fmt(p.worst.e.s)} NM</small></button>` : '').join('') || '<p class="scrcap">No EDTO segment: no critical point.</p>';
  $$('#fpairSeg [data-k]').forEach(b => b.addEventListener('click', () => { S.fpair = +b.dataset.k; refresh(); syncUi(); }));
  $$('#fscSeg [data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === S.fsc));
  if (!fs) { $('#critTbl').innerHTML = ''; setOut('#fuelV', ''); return; }
  const f = fs.f, c = AC.SC[fs.sc];
  $('#critTbl').innerHTML = tbl([
    [`Diversion to ${AP[fs.alt].n}<small>${nm(f.d)} at ${c.tas} kt TAS, ${hm(f.t)}, ${f1(c.ff)} t/h</small>`, tF(f.div)],
    ['Contingency 5 %<small>wind and forecast errors</small>', tF(f.cont)], ['Icing', S.ice ? tF(f.ice) : '—'], ['APU', S.apu ? tF(f.apu) : '—'],
    ['Holding 15 min at 1,500 ft', tF(f.hold)], ['Approach and landing', tF(f.app)],
    Object.assign([`Critical fuel · ${c.n}`, tF(f.total)], { cls: 'sum' }),
    [`Planned on board at the ETP<small>normal flight plan, ${nm(fs.e.s)} from Zürich</small>`, tF(fs.have)],
  ]);
  const v = $('#fuelV'), need = F.extra;
  if (need > 0.05) { v.className = 'verdict bad'; v.innerHTML = `<b>Critical fuel is more than planned.</b> Carry ${tF(need)} extra fuel from Zürich: the take-off fuel becomes ${tF(C.plan.tof + need)}.`; }
  else { const m = Math.min(...F.pairs.filter(p => p.worst).map(p => p.worst.have - p.worst.f.total)); v.className = 'verdict'; v.innerHTML = `<b>The normal plan covers the critical fuel</b> at every ETP, with at least ${tF(m)} to spare. No extra fuel needed.`; }
  const r = C.plan.rows;
  $('#planTbl').innerHTML = tbl([
    ['Taxi', tF(r.taxi)], [`Trip fuel<small>${nm(ROUTE.D)}, ${hm(C.plan.tTrip)} with the wind</small>`, tF(r.trip)], ['Contingency 5 %', tF(r.cont)],
    ['Destination alternate (Boston)', tF(r.alt)], ['Final reserve 30 min', tF(r.fres)], ['Extra for EDTO', need > 0.05 ? tF(need) : '—'],
    Object.assign(['Take-off fuel', tF(C.plan.tof + need)], { cls: 'sum' }),
  ]);
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const st = curSt, h = S.t / SPH;
  if (st && S.mode === 'edto' && C.cov.edto && st.s !== undefined) {
    const n = nearestNow(st.ll), min = n ? n.d / AC.oeiTAS * 60 : 0;
    if (Math.abs(st.s - C.cov.sEntry) < 40) c = { k: 'amber', s: 'EDTO entry point', b: 'Now more than 60 min from a suitable aerodrome' };
    else if (Math.abs(st.s - C.cov.sExit) < 40) c = { k: 'green', s: 'EDTO exit point', b: 'Back within 60 min of an aerodrome' };
    else if (min > S.appr) c = { k: 'red', s: 'Not allowed', b: 'Beyond the approved diversion time' };
  }
  if (st && S.mode === 'etp' && C.etp) {
    const at = TL.segs[0].t1;
    if (h >= at - 0.04 && h < at + 0.12) c = { k: 'pink', s: 'Equal time point', b: S.sc === 'normal' ? 'Same time to ' + AP[C.etp.A].n + ' and ' + AP[C.etp.B].n : AC.SC[S.sc].n + ': ' + hm(C.etp.tA) + ' either way' };
    else if (h > at && TL.T - S.t < 0.4) c = { k: 'green', s: 'Both landed', b: 'At the same moment: ' + hm(C.etp.tA) + ' after the ETP' };
  }
  if (st && S.mode === 'pnr' && C.pnr) {
    const at = TL.segs[0].t1;
    if (Math.abs(h - at) < 0.1) c = { k: 'amber', s: 'Point of no return', b: 'Last moment to turn back to Zürich' };
    else if (h > at && TL.T - S.t < 0.4) c = { k: 'green', s: 'Back in Zürich', b: 'Landed with the reserve: ' + tF(fuelOnBoard(h)) };
  }
  if (st && S.mode === 'fuel' && C.fsel) {
    const at = TL.segs[0].t1, sc = C.fsel.sc;
    if (h >= at - 0.02 && h < at + 0.25) c = { k: 'red', s: sc === 'dep' ? 'Cabin pressure lost' : sc === 'eng' ? 'Engine failure' : 'Engine failure and depressurisation', b: sc === 'eng' ? 'Drift down, divert to ' + AP[C.fsel.alt].n : 'Emergency descent to FL 100, divert to ' + AP[C.fsel.alt].n };
    else if (TL.T - S.t < 0.4) { const fob = fuelOnBoard(h); c = fob >= 0 ? { k: 'green', s: 'Landed in ' + AP[C.fsel.alt].n, b: 'Fuel left: ' + tF(fob) } : { k: 'red', s: 'Not enough fuel', b: 'Short by ' + tF(-fob) + ': carry extra fuel' }; }
  }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Beschriftungen der Flugzeuge ---------- */
const acLbl = mkLabel('', 'ac', () => plane.visible ? plane.position.clone().addScaledVector(plane.position.clone().normalize(), 0.03) : null, { pr: 0, show: () => S.mode === 'etp' && !!ghostSt || S.mode === 'fuel' || S.mode === 'pnr' });
const ghLbl = mkLabel('', 'ac gh', () => ghost.visible ? ghost.position.clone().addScaledVector(ghost.position.clone().normalize(), 0.03) : null, { pr: 0, show: () => S.mode === 'etp' && !!ghostSt });
function updAcLabels() {
  const h = S.t / SPH;
  if (S.mode === 'etp' && C.etp && ghostSt) { const since = h - TL.segs[0].t1; setLabel(acLbl, 'To ' + AP[C.etp.B].n + `<small>${hm(Math.max(0, C.etp.tB - since))} to go</small>`); setLabel(ghLbl, 'To ' + AP[C.etp.A].n + `<small>${hm(Math.max(0, C.etp.tA - since))} to go</small>`); }
  else if (S.mode === 'pnr' || S.mode === 'fuel') setLabel(acLbl, tF(fuelOnBoard(h)) + `<small>${curSt ? (curSt.ft >= 10000 ? fl(curSt.ft / 100) : fmt(curSt.ft) + ' ft') : ''}</small>`);
}

/* ---------- Bedienung ---------- */
const sw = (id, k) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; refresh(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#c60Btn', 'c60'); sw('#cRuleBtn', 'cRule'); sw('#iceBtn', 'ice'); sw('#apuBtn', 'apu');
$('#apprSeg').innerHTML = APPRS.map(([v, a, b]) => `<button type="button" data-a="${v}">${a}<small>${b}</small></button>`).join('');
$$('#apprSeg [data-a]').forEach(b => b.addEventListener('click', () => act('appr:' + b.dataset.a)));
$('#apList').innerHTML = APS.map(a => `<label class="aprow" data-id="${a.id}"><i></i><span><b>${a.id} · ${a.n}</b><small class="st"></small></span><input type="checkbox" class="ar-sw" aria-label="${a.n} suitable"${a.role === 'dep' || a.role === 'dest' ? ' disabled' : ''}></label>`).join('');
$$('#apList .aprow input').forEach(inp => inp.addEventListener('change', () => { const id = inp.closest('.aprow').dataset.id; act((inp.checked ? 'open:' : 'close:') + id); }));
$('#pairSeg').innerHTML = PAIRS.map(([p, a, b]) => `<button type="button" data-p="${p}">${a}<small>${b}</small></button>`).join('');
$$('#pairSeg [data-p]').forEach(b => b.addEventListener('click', () => act('pair:' + b.dataset.p)));
$('#scSeg').innerHTML = SC_KEYS.map(k => `<button type="button" data-s="${k}"><i style="--c:${SC_COL[k]}"></i>${AC.SC[k].n}<small>${AC.SC[k].s}, ${AC.SC[k].tas} kt</small></button>`).join('');
$$('#scSeg [data-s]').forEach(b => b.addEventListener('click', () => act('sc:' + b.dataset.s)));
$('#fscSeg').innerHTML = [['auto', 'Most critical', 'The case that needs most fuel'], ['dep', 'Depressurisation', 'Both engines, FL 100'], ['both', 'Engine failure + depress.', 'One engine, FL 100'], ['eng', 'Engine failure', 'One engine, drift down']].map(([k, a, b]) => `<button type="button" data-s="${k}">${k !== 'auto' ? `<i style="--c:${SC_COL[k]}"></i>` : ''}${a}<small>${b}</small></button>`).join('');
$$('#fscSeg [data-s]').forEach(b => b.addEventListener('click', () => act('fsc:' + b.dataset.s)));
// Wind: dieselben Regler in den Teilen CP, PNR und Fuel
$$('.windbox').forEach(w => { w.innerHTML = '<div class="slrow"><span>Wind from</span><output class="wdOut"></output></div><input type="range" class="wdSl" min="0" max="355" step="5" aria-label="Wind direction"><div class="slrow"><span>Wind speed</span><output class="wsOut"></output></div><input type="range" class="wsSl" min="0" max="150" step="5" aria-label="Wind speed">'; });
$$('.wdSl').forEach(e => e.addEventListener('input', () => { S.wd = +e.value; refresh(); syncUi(); }));
$$('.wsSl').forEach(e => e.addEventListener('input', () => { S.ws = +e.value; refresh(); syncUi(); }));
$('#fobSl').addEventListener('input', e => { S.fob = +e.target.value; refresh(); syncUi(); });
$('#resSl').addEventListener('input', e => { S.res = +e.target.value; refresh(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= TL.T - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const windTxt = () => S.ws ? String(S.wd).padStart(3, '0') + '° · ' + (() => { const tr = 265, g = gsOf(tr, AC.tasCr, S.wd, S.ws); return g.hw > 1 ? 'headwind westbound' : g.hw < -1 ? 'tailwind westbound' : 'crosswind'; })() : 'calm';
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#c60Btn').checked = S.c60; $('#cRuleBtn').checked = S.cRule; $('#iceBtn').checked = S.ice; $('#apuBtn').checked = S.apu;
  $$('.wdSl').forEach(e => { e.value = S.wd; }); $$('.wdOut').forEach(e => { e.textContent = windTxt(); });
  $$('.wsSl').forEach(e => { e.value = S.ws; }); $$('.wsOut').forEach(e => { e.textContent = S.ws ? S.ws + ' kt' : 'calm'; });
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = TL.T || 1; tSl.value = S.t;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', hudTitle());
  panelEdto(); panelEtp(); panelPnr(); panelFuel();
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Aircraft', AC.n], ['EDTO threshold (twins, EU)', '60 min one engine'], ['EDTO speed of the model', AC.oeiTAS + ' kt TAS, still air'], ['Zürich – New York', nm(ROUTE.D) + ' great circle'], ['Initial course', Math.round(courseOf(AP.LSZH.ll, AP.KJFK.ll)) + '° true'],
    ['ETP from A', 'D × H ÷ (O + H)'], ['PNR time', 'E × H ÷ (O + H)'], ['PNR distance', 'E × O × H ÷ (O + H)'], ['Wind and the PNR', 'always closer to home'],
    ['Critical fuel cases', 'depressurisation · engine · both'], ['Allowances', '5 % · icing · APU · 15 min hold · approach'], ['Alternate planning minima', 'precision +200 ft, +800 m'], ['Cargo fire suppression', AC.cargoFire + ' min → 180 min max']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; });
  dirty = true; uiDirty = true; requestAnimationFrame(evMarks);
}
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, clT = 0, lastFollow = null;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const vis = n => !$(`[data-panel=${n}]`).hidden;
  if (vis('edto')) drawCov();
  if (vis('etp')) drawEtp();
  if (vis('pnr')) drawPnr();
  if (vis('fuel')) drawFuel();
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && TL.T > 0) { S.t = Math.min(TL.T, S.t + dt); if (S.t >= TL.T) { S.play = false; syncUi(); } uiDirty = true; }
  placeFlight(); plane.updateMatrixWorld(); updTrails(); updHalo(now / 1000);
  TWIN.spin(dt); TWIN.lights(now / 1000); ghostFans.forEach(f => { f.rotation.x -= dt * 38; });
  WIND.step(dt); clT += dt; cloudU.uT.value = clT * 0.002; const wv = dirOf([45, -30], S.wd + 180).multiplyScalar(S.ws / 100); cloudU.uWind.value.copy(wv);
  // Kamera folgt dem Flugzeug in der Ansicht «Behind the aircraft»
  if (S.view === 'chase' && curSt) {
    const p = plane.position;
    if (tw) { const c = camPose('chase'); tw.p1 = c.p; tw.t1 = c.t; }
    else if (lastFollow) { const d = p.clone().sub(lastFollow); camera.position.add(d); controls.target.add(d); }
    lastFollow = p.clone();
  } else lastFollow = null;
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.up.copy(controls.target.clone().normalize());
    if (u >= 1) { tw = null; if (S.view === 'chase') lastFollow = plane.position.clone(); } camera.lookAt(controls.target);
  } else controls.update();
  // Nah- und Fernebene nach dem Abstand zum Ziel (sonst flimmert die Tiefe)
  const cd = camera.position.distanceTo(controls.target); camera.near = clamp(cd * 0.02, 0.0005, 0.3); camera.far = 3000; camera.updateProjectionMatrix();
  // Wolken dünner, wenn die Kamera weit weg ist (sonst verdecken sie die Karte)
  cloudU.uA.value = lerp(0.5, 0.28, smooth(camera.position.length() - RE, 1, 8));
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    const fe = $('#hudFuel'); fe.hidden = !hudFuel; if (hudFuel) { const i = fe.firstChild; i.style.width = clamp(hudFuel.v / hudFuel.max * 100, 0, 100) + '%'; i.classList.toggle('lo', hudFuel.lo); }
    setOut('#tOut', hmS(S.t / SPH));
    if (document.activeElement !== tSl) tSl.value = S.t;
    updEventLabels(); updAcLabels();
  }
  drawPanels(now);
  renderer.render(scene, camera); updLabels();
  updCall();
  const hint = $('#hint'); if (callEl.classList.contains('on')) hint.classList.add('gone');
}
function updEventLabels() {
  const c = C.cov;
  if (c.edto) { setLabel(LBM.entry, `EDTO entry point<small>${fmt(c.sEntry)} NM · ${hmS(atS(C.RT.tOut, c.sEntry))} h</small>`); setLabel(LBM.exit, `EDTO exit point<small>${fmt(c.sExit)} NM · ${hmS(atS(C.RT.tOut, c.sExit))} h</small>`); }
  if (c.max.id) setLabel(LBM.max, `${fmt(c.max.d)} NM to ${AP[c.max.id].n}<small>${Math.round(c.max.d / AC.oeiTAS * 60)} min with one engine</small>`, c.ok ? '#ffffff' : COL.gap);
  if (C.etp) { const e = C.etp; setLabel(LBM.etp, `ETP<small>${fmt(e.s)} NM from Zürich</small>`); setLabel(LBM.legA, `${hm(e.tA)} to ${AP[e.A].n}<small>${nm(e.dA)} · GS ${fmt(e.gsA)} kt</small>`); setLabel(LBM.legB, `${hm(e.tB)} to ${AP[e.B].n}<small>${nm(e.dB)} · GS ${fmt(e.gsB)} kt</small>`); }
  if (C.pnr) setLabel(LBM.pnr, `PNR<small>${fmt(C.pnr.s)} NM · ${hm(C.pnr.tOut)}</small>`);
  if (C.fsel) { const f = C.fsel; setLabel(LBM.fetp, `Critical point<small>ETP ${AP[f.A].n} – ${AP[f.B].n}</small>`); setLabel(LBM.fdiv, `${AC.SC[f.sc].n}<small>${hm(f.f.t)} · ${tF(f.f.total)} needed</small>`, SC_COL[f.sc]); }
  if (C.fuel) C.fuel.pairs.forEach((p, k) => { if (fEtpLbl[k] && p.worst) setLabel(fEtpLbl[k], `ETP<small>${AP[p.A].n} – ${AP[p.B].n}</small>`); });
}

/* ---------- Los ---------- */
const TAB_MODE = { edto: 'edto', etp: 'etp', pnr: 'pnr', fuel: 'fuel' };
buildInfo(); applyTheme(); refresh(); buildLessons();
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n]); S.play = true; } syncUi(); changed(); }, onLayout: resize });
setMode('edto', 'all'); go('all', true); syncUi(); resize();
setTimeout(() => $('#hint').classList.add('gone'), 7000);
requestAnimationFrame(t => { last = t; tick(t); });
// Nur mit «?debug» in der Adresse: Zustand und Kamera für automatische Prüfungen
if (/[?&]debug\b/.test(location.search)) window.__dbg = { S, C, TL, camera, controls, plane, go, setMode, refresh, act, syncUi, V };
