// Start: Bewegung, Kameras, Schilder, Anzeigen, Bedienung, Bildschleife.
const VIEWS = {
  min: [['side', 'From the side', 'Side'], ['above', 'From above', 'Above'], ['near', 'Behind the aircraft', 'Behind'], ['pilot', 'Pilot’s view', 'Pilot']],
  band: [['band', 'Towards the Alps', 'Alps'], ['bandlow', 'Close to the hills', 'Hills']],
  ctr: [['over', 'Zone', 'Zone'], ['slot', 'Aerodrome', 'Field'], ['near', 'Behind', 'Behind'], ['pilot', 'Pilot’s view', 'Pilot'], ['tower', 'Tower', 'Tower']],
  fly: [['near', 'Behind the aircraft', 'Behind'], ['side', 'From the side', 'Side'], ['pilot', 'Pilot’s view', 'Pilot']],
};
const viewsOf = () => VIEWS[S.band && S.mode === 'min' ? 'band' : S.mode];
const phone = () => matchMedia('(max-width:820px)').matches, inEye = v => v === 'pilot' || v === 'tower';
let tw = null; controls.addEventListener('start', () => { tw = null; });
const GND = 1700, MS = 0.514444;                                         // Boden unter der Bahn im Reiter Minima, gerundet (1,460 bis 1,960 ft)
const minNow = () => VM.check({ cls: S.cls, alt: S.alt, gnd: GND, vis: S.vis, dh: S.cl === 'side' ? S.dh : undefined, dv: S.cl === 'above' || S.cl === 'below' ? S.dv : undefined, kt: S.kt, heli: S.ac === 'h145', red: S.red, night: S.night, sight: S.cl !== 'below', ceil: S.night ? (S.cl === 'above' ? S.alt + S.dv - GND : null) : undefined });

/* ---------- Platzrunde und Wege in der Kontrollzone. Pistenrahmen: l entlang Piste 14, q nach rechts (m) ---------- */
const RW = (l, q) => [l * 0.643 - q * 0.766, l * 0.766 + q * 0.643];
function spline(P, closed, n = 24) { const m = P.length, q = i => closed ? P[(i + m) % m] : P[clamp(i, 0, m - 1)], O = []; for (let i = 0; i < (closed ? m : m - 1); i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); O.push([f(0), f(1), 0]); } } O.push(closed ? O[0].slice() : [...P[m - 1], 0]); let s = 0; for (let i = 1; i < O.length; i++) { s += Math.hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]); O[i][2] = s; } O.L = s; return O; }
const onPath = (P, s, o) => { s = clamp(s, 0, P.L); let a = 0, b = P.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P[m][2] <= s) a = m; else b = m; } const A = P[a], B = P[b], u = (s - A[2]) / Math.max(1e-6, B[2] - A[2]); o.x = lerp(A[0], B[0], u); o.z = lerp(A[1], B[1], u); return o; };
const CIRC = spline([[50, 0], [900, 0], [1900, 0], [2500, -420], [2550, -1150], [1900, -1650], [600, -1700], [-900, -1700], [-1950, -1450], [-2350, -850], [-2050, -220], [-1300, 0], [-600, 0]].map(p => RW(...p)), true);
const ORB = spline([...Array(10)].map((_, i) => [6900 + Math.cos(i / 10 * TAU) * 900, 8900 + Math.sin(i / 10 * TAU) * 900]), true), CROSS = spline([[8200, 6200], [4500, 3100], [600, -300], [-3200, -2900], [-7600, -4600]], false), ILS = spline([RW(-9500, 0), RW(-4000, 0), RW(1500, 0)], false), ENTRY = spline([[7600, 8300], [6000, 6300], [5000, 4400], RW(2900, -1750), RW(1800, -1700), RW(300, -1700)], false);
const P0 = {}, P1 = {}, PM = {};
// Flugzeug auf einen Weg setzen: Kurs und Querlage aus dem Weg
function along(a, P, s, alt, v, closed) {
  const w = q => closed ? (q % P.L + P.L) % P.L : q; onPath(P, w(s), PM); onPath(P, w(s - 40), P0); onPath(P, w(s + 40), P1); const h = (A, B) => Math.atan2(B.x - A.x, -(B.z - A.z)) / DEG, h0 = h(P0, PM), h1 = h(PM, P1), d = ((h1 - h0 + 540) % 360) - 180;
  a.pos.set(PM.x, alt, PM.z); a.hdg = h(P0, P1); a.bank += (clamp(Math.atan(v * v * d * DEG / 40 / 9.81) / DEG, -30, 30) - a.bank) * 0.2; return PM;
}
const ctrH = () => { const z = VM.zone(ctrCase()); return z.r === 'vfr' && (S.cov === 'BKN' || S.cov === 'OVC') ? clamp(S.ceil - 1050, 450, 1000) : clamp(S.ceil - 170, 380, 1000); };
let ctrSay = ''; function placeCtr(dt, now) {
  const a = own(), z = VM.zone(ctrCase()), v = (S.ac === 'h145' ? 38 : 40), H = ctrH(); S.t += dt; let on = true, ph = '';
  if (z.r === 'no' || hideAns()) { if (S.op === 'cross' || hideAns()) { along(a, ORB, S.t * v, ADM + Yf(Math.max(750, H)), v, true); a.pit = 1; ph = 'Not cleared: stays outside'; } else { const [x, zz] = RW(820, 190); a.pos.set(x, groundM(x, zz) + a.wheel, zz); a.hdg = 230; a.bank = 0; a.pit = 0; on = false; ph = 'Stays on the ground'; } }
  else if (S.ifr) {   // IFR-Anflug landet zuerst, danach kommt die Freigabe
    const T1 = 150, T2 = T1 + ENTRY.L / v, t = S.t % (T2 + 3), e = AC.e195; if (t < T1) { along(a, ORB, t * v, ADM + Yf(Math.max(750, H)), v, true); ph = 'Hold outside, IFR arrival first'; } else { along(a, ENTRY, (t - T1) * v, ADM + Yf(H), v); ph = 'Cleared into the zone'; }
    const s = Math.min(t * 72, 9900), d = Math.max(0, 9500 - s); if (t < 150) { along(e, ILS, s, 0, 72); e.pos.y = Math.max(groundM(e.pos.x, e.pos.z), ADM + d * 0.058 + 3); e.pit = d > 300 ? 1.5 : 4; e.bank = 0; e.cfg(1, 1); put(e, now, 80); e.on = true; }
  } else if (S.op === 'cross') { const L = CROSS.L; along(a, CROSS, (S.t * v) % L, ADM + Yf(Math.max(H, 700)), v); ph = z.r === 'svfr' ? 'Special VFR crossing' : 'VFR crossing'; }
  else { const L = CIRC.L, s = (S.t * v + 900) % L, r = 850, up = Math.max(0, s - r) * 0.085, dn = Math.max(0, L + 250 - s - 60) * 0.075, h = Math.min(Yf(H), up, dn); along(a, CIRC, s, 0, v, true); const g = groundM(a.pos.x, a.pos.z); a.pos.y = Math.max(ADM + h, g) + a.wheel; if (s < 250 || s > L - 200) a.bank = 0; a.pit = up < dn && up < Yf(H) && s > r ? 6 : dn < Yf(H) ? -2 : 1; ph = z.r === 'svfr' ? 'Special VFR circuit' : 'VFR circuit'; }
  ctrSay = ph; put(a, now, S.view === 'near' || S.view === 'pilot' ? 0 : S.view === 'tower' ? 26 : 64, on);
}

/* ---------- Reiter Minima: geradeaus nach Osten, dazu Verkehr ---------- */
const TRF = { t: 0, T: 1, left: 0 }; let mx = TRX0;
function placeMin(dt, now) {
  const a = own(), v = S.kt * MS; mx += v * dt; if (mx > TRX1) { mx = TRX0; shKey = ''; } a.pos.set(mx, Yf(S.alt), TRZ); a.hdg = 90; a.bank = 0; a.pit = S.ac === 'h145' ? -2 : 1.5; put(a, now, S.view === 'near' || S.view === 'pilot' ? 0 : 74);
  const e = AC.e195, cr = S.tr === 'cross' && S.cl === 'side', hd = S.tr === 'head'; if (cr || hd) { const vt = S.sp * MS; TRF.t += dt;
    if (cr) { TRF.T = S.dh / vt; const T1 = TRF.T + 7, t = TRF.t % T1 - 4; TRF.left = TRF.T - t; e.pos.set(mx + (TRF.T - t) * v, a.pos.y + 70, TRZ - (TRF.T - t) * vt); e.hdg = 180; }
    else { const w = v + vt, D = Math.max(S.vis * 1.25, S.vis + 600); TRF.T = S.vis / w; const T1 = D / w + 2, t = TRF.t % T1; TRF.left = D / w - t; e.pos.set(mx + TRF.left * w, a.pos.y + 45, TRZ + 25); e.hdg = 270; } e.pit = 2; e.bank = 0; e.cfg(0, 0); put(e, now, S.view === 'pilot' ? 0 : 100); e.on = true; }
}

/* ---------- Reiter Fly ---------- */
let FL = null, flK = '', FI = 0; const SPD = 8;
function flight() { const k = [S.wx, S.pm, JSON.stringify(S.cmd)].join(); if (k === flK) return FL; flK = k; FL = VM.fly({ wx: S.wx, mode: S.pm, cmd: S.cmd, ask: true }, (x, z) => gFt(x, z)); const L = []; let c = null, l = ''; FL.R.forEach((r, i) => { const q = r.X.length ? RED : GRN, p = V(r.x * 1000, Yf(r.alt), r.z * 1000); if (q !== l) { if (c) c.p.push(p); c = { p: [], c: q }; L.push(c); l = q; } c.p.push(p); }); tubeGeo(L.filter(x => x.p.length > 1), TRK.geometry); return FL; }
const FR = { base: 5000, vis: 9000, X: [], cls: 'E', st: 'fly', alt: 4500, s: 0, gnd: 1800, clr: '' };
function placeFly(dt, now) {
  const F = flight(), a = own(); if (S.play) { S.t += dt * SPD; if (S.t >= F.T) { S.t = F.T; S.play = false; uiDirty = true; } } S.t = clamp(S.t, 0, F.T); const i = Math.min(F.R.length - 2, Math.floor(S.t)), u = clamp(S.t - i, 0, 1), p = F.R[i], q = F.R[i + 1]; FI = i;
  for (const k of ['base', 'vis', 'alt', 's', 'gnd']) FR[k] = lerp(p[k], q[k], u); FR.X = p.X; FR.cls = p.cls; FR.st = p.st; FR.clr = p.clr; FR.svfr = p.svfr; FR.in = p.in;
  const x = lerp(p.x, q.x, u) * 1000, z = lerp(p.z, q.z, u) * 1000, g = groundM(x, z); a.pos.set(x, Math.max(Yf(FR.alt) , g + a.wheel), z); a.hdg = lerp(p.hdg, q.hdg, u); a.bank = lerp(p.bank, q.bank, u); a.pit = clamp(lerp(p.vs, q.vs, u) / 150, -4, 5) + 1; put(a, now, S.view === 'side' ? 74 : 0);
}

/* ---------- Kameras ---------- */
const look = (p, d, fov) => ({ p: p.clone(), t: p.clone().addScaledVector(d, 2), fov, l: true }), dirH = (h, el) => V(Math.sin(h * DEG) * Math.cos(el), Math.sin(el), -Math.cos(h * DEG) * Math.cos(el));
function eyeAt(o) { const a = own(); a.g.updateMatrixWorld(true); return a.root.localToWorld((o || V(0, 0, 0)).set(...a.eye)); }
function camPose(id) {
  const as = camera.aspect, f = Math.max(1, 1.3 / Math.max(0.45, as)), a = own(), p = a.pos;
  if (id === 'pilot') return look(eyeAt(), dirH(a.hdg - (S.mode === 'min' && S.cl === 'side' ? (S.ac === 'h145' ? 0 : 24) : 0), S.ac === 'h145' ? -0.1 : 0.01), phone() ? 70 : 62);
  if (id === 'tower') { const [x, z] = RW(760, 240); return look(V(x, groundM(x, z) + 24, z), dirH(68, 0.05), phone() ? 66 : 58); }
  if (id === 'near') { const h = a.hdg + (S.mode === 'min' ? -30 : 22), D = a.len * 3.3 * Math.min(1.7, f); return { t: p.clone().add(V(0, 0.4, 0)), p: p.clone().addScaledVector(dirH(h, 0), -D).add(V(0, D * (S.mode === 'min' ? 0.12 : 0.22), 0)), fov: 42 }; }
  if (id === 'band') return { t: V(-1500, 1050, 2000), p: V(-9000, 4200, -23500 * Math.min(1.25, f)), fov: 42 };
  if (id === 'bandlow') return { t: V(2500, 1150, 5200), p: V(-3600 * f, 1900, -2200 * f), fov: 44 };
  if (S.mode === 'ctr') { if (id === 'over') return { t: V(CX - 300, 800, CZ + 600), p: V(CX + 9500 * f, 800 + 7000 * f, CZ + 16500 * f), fov: 40 }; const h = ADM + Yf(clamp(S.ceil, 600, 2200)) * 0.5; return { t: V(700, h, -200), p: V(700 - 3900 * f, h + 820 * f, -200 + 5700 * f), fov: 40 }; }
  if (S.mode === 'fly') return { t: p.clone(), p: p.clone().add(V(-5200 * f, 1300 * f, 3300 * f)), fov: 40 };
  if (id === 'above') return { t: p.clone().add(V(0, 0, -300)), p: p.clone().add(V(0, 8200 * f, 700)), fov: 40 };
  const D = S.tr === 'head' ? S.vis * 0.75 + 2500 : S.vis < 3000 || S.turn ? Math.max(3000, S.vis * 1.9) : 6300, hi = S.cl === 'above' ? -0.04 : S.cl === 'below' ? 0.13 : 0.17, sh = S.tr === 'head' ? S.vis * 0.42 : 0; return { t: p.clone().add(V(sh, S.cl === 'above' ? Yf(S.dv) * 0.35 : 0, S.cl === 'side' ? -500 : 0)), p: p.clone().add(V(-D * 0.62 * f + sh, Math.max(D * hi * f, S.alt < 3300 && S.cl === 'above' ? -40 : -300), D * 0.78 * f)), fov: 42 };
}
function go(id, instant) {
  const L = viewsOf(); if (!L.some(v => v[0] === id)) id = L[0][0]; const was = S.view; S.view = id; place(0, performance.now()); buildViews();
  const c = camPose(id), jump = instant || go.k !== S.mode + S.band; go.k = S.mode + S.band; go.f = c.fov; go.l = !!c.l; controls.minDistance = c.l ? 1 : id === 'near' ? 14 : 500; controls.maxDistance = c.l ? 3 : id === 'near' ? 400 : 45000; controls.maxPolarAngle = c.l ? Math.PI * 0.95 : Math.PI * 0.6; controls.enableZoom = controls.enablePan = !c.l; controls.rotateSpeed = c.l ? -0.36 : 1; hdg0 = own().hdg;
  if (jump || c.l || inEye(was) || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.fov = c.fov; tw = null; controls.update(); uiDirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1200 }; uiDirty = true;
}
function buildViews() { const sg = $('#camSeg'), k = viewsOf().map(v => v[0]).join(); if (sg._k !== k) { sg._k = k; sg.innerHTML = viewsOf().map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); sg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); if (LES) LES.refresh(); })); } $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === S.view; b.setAttribute('aria-pressed', on); if (on && sg.scrollWidth > sg.clientWidth) sg.scrollLeft = b.offsetLeft - (sg.clientWidth - b.offsetWidth) / 2; }); }

function setMode(m, view) { if (m !== 'test') S.mode = m; if (S.mode === 'fly') { S.ac = 'c172'; S.night = false; } $('#timebar').hidden = S.mode !== 'fly'; own().bank = 0; go(view || viewsOf()[0][0], true); syncUi(); }
let hdg0 = 0; const HID = ['c172', 'h145', 'e195'], _d = V(0, 0, 0), _o = V(0, 0, 0);
function place(dt, now) { for (const k of HID) { AC[k].g.visible = false; AC[k].on = false; } if (S.mode === 'min') placeMin(S.play ? dt : 0, now); else if (S.mode === 'ctr') placeCtr(S.play ? dt : 0, now); else placeFly(dt, now); if (S.band && S.mode === 'min') own().g.visible = false; }

/* ---------- Schilder ---------- */
const lp = V(0, 0, 0), mMin = () => S.mode === 'min' && !S.band, mCtr = () => S.mode === 'ctr', out = () => !inEye(S.view);
const lbD = label('To the cloud', '', GRN, () => distAt(own().pos), () => DIST.visible && S.view !== 'near', 1);
const lbT = label('Traffic', 'IFR, E195-E2', MAG, () => lp.copy(AC.e195.pos).add(_t.set(0, 20 * AC.e195.k, 0)), () => S.mode === 'min' && AC.e195.on && (S.view !== 'pilot' || S.tr === 'head' ? TRF.left * (S.kt + S.sp) * MS < S.vis || S.tr === 'cross' && TRF.left < TRF.T : TRF.left < TRF.T), 1);
const lbV = label('Visibility', '', '#8796ab', () => lp.copy(own().pos).add(_t.set(S.vis * 0.77, 0, S.vis * 0.64)), () => VISR.visible && out(), 2);
label('Control zone', 'class D, to 3,500 ft', BLU, () => lp.set(CX - CR * 0.7, Yf(VM.CTR.top), CZ + CR * 0.7), () => CTRL.visible && S.view === 'over', 2);
const lbC = label('Ceiling', '', '#5a6b80', () => lp.set(-200, ADM + Yf(S.ceil), 700), () => RUL.visible && S.view === 'slot', 1);
label('600 ft', 'special VFR', AMB, () => lp.set(-370, ADM + Yf(600), 700), () => RUL.visible && S.view === 'slot' && Math.abs(S.ceil - 600) > 150, 4); label('1,500 ft', 'VFR', GRN, () => lp.set(-370, ADM + Yf(1500), 700), () => RUL.visible && S.view === 'slot' && Math.abs(S.ceil - 1500) > 150, 3);
const lbR = label('Room for the circuit', '', GRN, () => { const [lo, hi] = room(); return lp.set(SLC.x + 1500, ADM + Yf((lo + hi) / 2), SLC.z - 900); }, () => SLOT.visible && S.view === 'slot', 2);
label('IFR arrival', 'E195-E2', MAG, () => lp.copy(AC.e195.pos).add(_t.set(0, 12 * AC.e195.k, 0)), () => mCtr() && AC.e195.on && out(), 1); label('You', '', GRN, () => lp.copy(own().pos).add(_t.set(0, 3 * own().k, 0)), () => mCtr() && S.view === 'over', 1);
label('3,000 ft AMSL', 'low ground', BLU, () => S.view === 'band' ? lp.set(-4000, 930, -12500) : lp.set(3000, 930, 600), () => S.band && S.mode === 'min', 1); label('1,000 ft above terrain', 'high ground', '#ff9d2e', () => S.view === 'band' ? lp.set(1500, 1500, 9500) : lp.set(3300, 1300, 5600), () => S.band && S.mode === 'min', 1);
const lbB = label('Cloud base', '', '#5a6b80', () => lp.copy(own().pos).add(_t.set(500, Yf(FR.base - FR.alt), -700)), () => S.mode === 'fly' && S.view === 'side' && FR.base > FR.alt, 2);

/* ---------- Werte und Urteil ---------- */
let uiDirty = true; const setOut = (el, h) => { const e = typeof el === 'string' ? $(el) : el; if (e._h !== h) { e._h = h; e.innerHTML = h; } }, row = (n, a, c) => `<tr><td>${n}</td><td class="${c || 'ok'}">${a}</td></tr>`, m100 = n => fmt(Math.round(n / 10) * 10);
const MINT = r => r.m.no ? 'IFR only' : `${visT(r.m.vis)}, ${r.m.coc ? 'clear of cloud, surface in sight' : '1,500 m and 1,000 ft'}`;
function secs() { const t = S.tr === 'cross' ? VM.cross(S.dh, S.sp) : VM.headOn(S.vis, S.kt, S.sp), v = VM.verdict(t); return row('Time to react', t.toFixed(0) + ' s <small>needed about 12.5 s</small>', t < VM.NEED ? 'bad' : 'good'); }
function hudHtml() {
  if (S.mode === 'min') { if (S.band) return row('Limit', 'the higher one') + row('Blue', '3,000 ft AMSL') + row('Orange', 'terrain + 1,000 ft'); const r = minNow(); return row('Position', `Class ${S.cls}, ${fmt(S.alt)} ft`) + r.L.map(l => row(l.n, `${l.is}<small>${l.k === 'cls' || l.need === 'yes' ? 'required: ' + l.need : 'at least ' + l.need}</small>`.replace('at least 140 kt or less', '140 kt or less'), l.ok ? 'good' : 'bad')).join('') + ((S.tr === 'cross' && S.cl === 'side') || S.tr === 'head' ? secs() : '') + (S.turn ? row('Turn, 30° bank', fmt(VM.turn(S.kt).ahead) + ' m ahead', VM.turn(S.kt).ahead < S.vis ? 'good' : 'bad') : ''); }
  if (S.mode === 'ctr') { const c = ctrCase(), sv = c.heli ? 800 : 1500; return row(S.op === 'cross' ? 'Visibility on the ground' : 'Ground visibility', visT(S.gv), S.gv >= 5000 ? 'good' : S.gv >= sv ? 'ok' : 'bad') + row('Ceiling', c.ceil === null ? 'none' : fmt(c.ceil) + ' ft', c.ceil === null || c.ceil >= 1500 ? 'good' : c.ceil >= 600 ? 'ok' : 'bad') + row('VFR', '5 km, 1,500 ft') + row('Special VFR', `${fmt(sv)} m, 600 ft`) + row('Aircraft', ctrSay); }
  return row('Altitude', m100(FR.alt) + ' ft') + row('Airspace', `Class ${FR.cls}` + (FR.svfr ? ', special VFR' : '')) + row('Below cloud', FR.in ? 'in cloud' : m100(FR.base - FR.alt) + ' ft', FR.X.some(x => /ver|coc/.test(x)) ? 'bad' : 'good') + row('Visibility', FR.in ? 'almost none' : visT(Math.round(FR.vis / 100) * 100), FR.X.includes('vis') ? 'bad' : 'good') + row('Above ground', m100(Math.max(0, FR.alt - FR.gnd)) + ' ft', FR.X.includes('min') ? 'bad' : 'ok');
}
const callEl = $('#call'), ZW = { vfr: ['green', 'Zone', 'Normal VFR possible'], svfr: ['amber', 'Zone', 'Only with special VFR'], no: ['red', 'Zone', 'Not even special VFR'] };
function flyCall() { if (FR.st === 'land') return ['green', 'Bern', 'Landed in Bern']; if (FR.in) return ['red', 'Broken', 'In cloud']; if (FR.X.length) return ['red', 'Broken', VM.NAME[FR.X[0]]]; if (FR.st === 'hold') return ['amber', 'Special VFR', 'Waiting for the clearance']; if (FR.st === 'back') return ['blue', 'Decision', 'Turned back to Thun']; if (FR.svfr) return ['amber', 'Zone', 'Flying special VFR']; return ['green', 'VMC', 'VMC, all minima met']; }
function updCall() {
  let c; if (tab === 'test' && PR.pick < 0) c = ['blue', 'Case', PR.k === 'min' ? 'Is this VMC?' : PR.k === 'zone' ? 'Can it land?' : PR.k === 'metar' ? 'Find the ceiling' : 'Find the limit']; else if (S.mode === 'min') { if (S.band) c = ['blue', 'Low band', 'Up to the coloured surface']; else { const r = minNow(), b = r.L.find(l => !l.ok); c = r.ok ? ['green', 'Class ' + S.cls, 'VMC: VFR is legal'] : r.m.no ? ['red', 'Class A', 'No VFR in class A'] : ['red', 'Below VMC', VM.NAME[b.k]]; } } else if (S.mode === 'ctr') c = ZW[VM.zone(ctrCase()).r]; else c = flyCall();
  const key = c.join(); if (callEl._k === key) return; callEl._k = key; callEl.className = 'on ' + c[0]; callEl.innerHTML = `<small>${c[1]}</small><b>${c[2]}</b>`; $('#hint').classList.add('gone');
}

/* ---------- Bedienung ---------- */
const VISL = [500, 800, 1000, 1200, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000, 9000, 10000], visI = v => VISL.reduce((b, x, i) => Math.abs(x - v) < Math.abs(VISL[b] - v) ? i : b, 0);
const pick = (id, L) => { $(id).innerHTML = L.map(([v, a, b]) => `<button type="button" data-p="${v}">${a}${b ? `<small>${b}</small>` : ''}</button>`).join(''); $(id).querySelectorAll('[data-p]').forEach(x => x.addEventListener('click', () => act(x.dataset.p))); };
pick('#clsSeg', ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(c => ['cls:' + c, c])); pick('#clSeg', [['cl:side', 'Beside you'], ['cl:above', 'Above you'], ['cl:below', 'Below you'], ['cl:none', 'No cloud']]); const ACS = [['ac:c172', 'Cessna 172', 'aeroplane'], ['ac:h145', 'Airbus H145', 'helicopter']]; pick('#acSeg', ACS); pick('#ac2Seg', ACS);
const NS = [['night:0', 'Day'], ['night:1', 'Night']]; pick('#cnSeg', [...NS, ['red:0', '5 km rule', 'normal'], ['red:1', 'Reduced', 'authority permits']]); pick('#cn2Seg', [...NS, ['auth:0', 'Night special VFR', 'not permitted'], ['auth:1', 'Night special VFR', 'permitted'], ['ifr:0', 'No IFR arrival'], ['ifr:1', 'IFR arrival', 'lands first']]);
pick('#trSeg', [['tr:', 'None'], ['tr:cross', 'Out of the cloud', 'cloud beside you'], ['tr:head', 'Head-on'], ['view:pilot', 'Look from the cockpit']]); pick('#covSeg', ['FEW', 'SCT', 'BKN', 'OVC'].map(c => ['cov:' + c, c])); pick('#opSeg', [['op:land', 'Land, circuit'], ['op:cross', 'Cross the zone']]);
pick('#wxSeg', [['wx:good', 'High cloud', 'base 7,000 ft'], ['wx:low', 'Sinking cloud', 'to 2,750 ft'], ['wx:bad', 'Closing in', 'to 2,230 ft']]); pick('#pmSeg', [['pm:stay', 'Hold the altitude', '4,400 ft'], ['pm:duck', 'Slip under', 'follow the cloud down'], ['pm:vfr', 'Enter without asking', 'normal VFR'], ['pm:svfr', 'Ask for special VFR', 'before the zone'], ['pm:back', 'Turn back early', 'if VFR ends'], ['pm:hand', 'You choose', 'set the altitude']]);
const NUM = /^(alt|dh|dv|vis|kt|sp|gv|ceil)$/, BOOL = /^(red|night|band|turn|ifr|auth)$/;
function act(c) {
  let mv = false, vw = '';
  for (const one of c.split('|')) {
    const i = one.indexOf(':'), k = one.slice(0, i), v = one.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; }
    if (k === 'view') { vw = v; continue; } if (k === 't') { S.t = +v; S.play = true; continue; }
    if (NUM.test(k)) S[k] = +v; else if (BOOL.test(k)) S[k] = v === '1'; else S[k] = v;
    if (k === 'cl' || k === 'ac' || k === 'tr' || k === 'op' || k === 'ifr') { mv = true; TRF.t = 0; } if (/^(dh|sp)$/.test(k)) TRF.t = 0; if (k === 'ac') S.kt = v === 'h145' ? Math.min(S.kt, 130) : Math.max(S.kt, 90);
    if (k === 'tr' && v === 'cross') S.cl = 'side'; if (k === 'vis' && (S.turn || S.tr === 'head')) mv = true; if (/^(op|ifr)$/.test(k)) S.t = 0; if (k === 'ifr' && S.ifr) S.op = 'land'; if (k === 'wx' || k === 'pm') { S.t = S.pm === 'hand' ? 0 : 90; S.play = true; S.cmd = []; S.tgt = 4400; mv = true; }
    if ((k === 'cl' && (v === 'below' || v === 'side')) && S.alt < 3300 && v === 'below') S.alt = 4500;
  }
  if (vw) go(vw); else if (mv) go(S.view, S.mode === 'fly'); syncUi();
}
function isActive(c) { return c.split('|').every(one => { const i = one.indexOf(':'), k = one.slice(0, i), v = one.slice(i + 1); if (k === 'view') return S.view === v; if (NUM.test(k)) return S[k] === +v; if (BOOL.test(k)) return S[k] === (v === '1'); return S[k] === v; }); }
const slide = (id, f) => $(id).addEventListener('input', e => { f(+e.target.value); syncUi(); }); slide('#altS', v => { S.alt = v; if (v < 3300 && S.cl === 'below') S.cl = 'above'; if (S.mode === 'min') { place(0, performance.now()); go(S.view, true); } }); slide('#visS', v => { S.vis = VISL[v]; }); slide('#dhS', v => { S.dh = v; }); slide('#dvS', v => { S.dv = v; }); slide('#ktS', v => { S.kt = v; }); slide('#gvS', v => { S.gv = VISL[v]; }); slide('#ceS', v => { S.ceil = v; });
slide('#tgS', v => { S.tgt = v; const F = flight(); if (S.t >= F.T - 1) S.t = 0; S.cmd = S.cmd.filter(c => c[0] < S.t - 1); S.cmd.push([Math.round(S.t), v]); S.play = true; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>', tSl = $('#tSl');
function togglePlay() { if (!S.play && S.mode === 'fly' && S.t >= flight().T - 0.5) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = 0; S.play = true; go(S.view, true); syncUi(); }); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value / 100 * flight().T; go(S.view, true); syncUi(); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const FT0 = { stay: 'Holds 4,400 ft whatever the cloud does.', duck: 'Stays just below the cloud and follows it down, without a clearance.', vfr: 'Keeps the minima outside and then enters the zone as normal VFR.', svfr: 'Keeps the minima outside and asks for special VFR before the zone.', back: 'Asks before the zone. If normal VFR is not possible, the flight goes back to Thun.', hand: 'Fly it yourself.' };
function syncUi() {
  buildViews(); $$('[data-p]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.p))); $('#lblBtn').checked = S.labels; const r = minNow(), z = VM.zone(ctrCase()), b = r.L.filter(l => !l.ok);
  for (const [i, v, o, t] of [['#altS', S.alt, '#altO', fmt(S.alt) + ' ft AMSL'], ['#visS', visI(S.vis), '#visO', visT(S.vis)], ['#dhS', S.dh, '#dhO', fmt(S.dh) + ' m'], ['#dvS', S.dv, '#dvO', fmt(S.dv) + ' ft'], ['#ktS', S.kt, '#ktO', S.kt + ' kt'], ['#gvS', visI(S.gv), '#gvO', visT(S.gv)], ['#ceS', S.ceil, '#ceO', fmt(S.ceil) + ' ft'], ['#tgS', S.tgt, '#tgO', fmt(S.tgt) + ' ft']]) { $(i).value = v; setOut(o, t); }
  $('#dhB').hidden = S.cl !== 'side'; $('#dvB').hidden = !/above|below/.test(S.cl); $('#hndB').hidden = S.pm !== 'hand';
  const mv = $('#minV'); mv.className = 'verdict ' + (r.ok ? 'good' : 'bad'); setOut(mv, r.m.no ? '<b>No VFR in class A.</b> The weather does not matter.' : `<b>${r.ok ? 'VMC: VFR is legal.' : 'Below VMC.'}</b> ${r.ok ? 'Required: ' + MINT(r) + '.' : b.map(l => VM.NAME[l.k]).join('. ') + '.'}`);
  const cv0 = $('#ctrV'); cv0.className = 'verdict ' + { vfr: 'good', svfr: 'warn', no: 'bad' }[z.r]; setOut(cv0, `<b>${{ vfr: 'Normal VFR.', svfr: 'Only with special VFR.', no: 'Not possible.' }[z.r]}</b> ${z.W.join('. ')}.`);
  const B = r.m.band, fg = /[FG]/.test(S.cls); setOut('#minT', `<tr><th>Where</th><th>Visibility</th><th>From cloud</th></tr><tr class="${B === 'high' ? 'now' : ''}"><td>At and above 10,000 ft</td><td>8 km</td><td>1,500 m, 1,000 ft</td></tr><tr class="${B === 'mid' ? 'now' : ''}"><td>Below, down to the low band</td><td>5 km</td><td>1,500 m, 1,000 ft</td></tr><tr class="${B === 'low' && !fg ? 'now' : ''}"><td>Low band, B to E</td><td>5 km</td><td>1,500 m, 1,000 ft</td></tr><tr class="${B === 'low' && fg ? 'now' : ''}"><td>Low band, F and G</td><td>5 km, less if permitted</td><td>clear of cloud, surface in sight</td></tr>`);
  if (S.mode === 'fly') { const F = flight(), fv = $('#flyV'); fv.className = 'verdict ' + (F.bad ? 'bad' : 'good'); const W = [...new Set(F.R.flatMap(q => q.X))].map(x => VM.NAME[x]); setOut(fv, `<b>${FT0[S.pm]}</b> ${F.bad ? 'Rules broken for ' + Math.max(1, Math.round(F.bad / 60)) + ' min: ' + W.join(', ').toLowerCase() + '.' : F.end === 'land' ? 'Legal all the way, landed in Bern.' : F.end === 'back' ? 'Legal all the way, back towards Thun.' : 'Legal all the way.'}`); }
  $('#prof').hidden = S.mode !== 'fly'; setOut('#hudT', S.mode === 'min' ? S.band ? 'The low band' : 'Required and actual' : S.mode === 'ctr' ? 'At the aerodrome' : 'Thun to Bern, 8 × speed'); if (tab === 'test') drawCase();
  $('#hudTab').hidden = tab === 'test' && PR.pick < 0; $('#hud').style.display = tab === 'test' && PR.pick < 0 ? 'none' : ''; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (LES) LES.refresh(); uiDirty = true;
}
$('#specs').innerHTML = [['1,500 m · 1,000 ft', 'from cloud'], ['5 km', 'below 10,000 ft'], ['8 km', 'at and above 10,000 ft'], ['1,500 ft · 5 km', 'VFR in a control zone'], ['600 ft · 1,500 m', 'special VFR'], ['800 m', 'helicopter'], ['140 kt', 'reduced visibility, special VFR'], ['3,000 ft or +1,000 ft', 'low band, the higher one']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); sizeVol(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); uiDirty = true; if (!resize.a || Math.abs(resize.a - camera.aspect) > 0.12) { resize.a = camera.aspect; go(S.view, true); } }
window.addEventListener('resize', resize);
let shK = 0; function shiftView() { const w = stage.clientWidth, h = stage.clientHeight, hd = $('#hud'), to = !phone() && hd.offsetWidth > 0 && !inEye(S.view) ? (hd.offsetWidth + 16) / 2 : 0; shK += (to - shK) * (window.VMC_STOP ? 1 : 0.12); if (Math.abs(to - shK) < 0.3) shK = to; if (shK > 0.3) camera.setViewOffset(w, h, shK, 0, w, h); else camera.clearViewOffset(); }
let last = performance.now(), lastUi = 0;
function frame(now, dt) {
  _o.copy(own().pos); place(dt, now); const a = own(), follow = !S.band && (S.mode !== 'ctr' || S.view === 'near' || S.view === 'pilot');
  if (S.view === 'pilot') { const d = _d.copy(controls.target).sub(camera.position), dh = -(a.hdg - hdg0) * DEG; d.applyAxisAngle(_h.set(0, 1, 0), dh); hdg0 = a.hdg; a.g.position.copy(a.pos); eyeAt(camera.position); controls.target.copy(camera.position).add(d); }
  else if (follow) { _d.copy(a.pos).sub(_o); if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; tw.p0.add(_d); tw.t0.add(_d); } else { camera.position.add(_d); controls.target.add(_d); if (S.view === 'near' && S.mode !== 'min') { const dh = -(a.hdg - hdg0) * DEG; _d.copy(camera.position).sub(controls.target).applyAxisAngle(_h.set(0, 1, 0), dh); camera.position.copy(controls.target).add(_d); } } hdg0 = a.hdg; }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  camera.fov += (go.f - camera.fov) * Math.min(1, dt ? dt * 6 : 1); const cd = camera.position.distanceTo(controls.target), gy = groundM(camera.position.x, camera.position.z) + (S.view === 'near' ? 3 : go.l ? 1 : 40); if (camera.position.y < gy) camera.position.y = gy; camera.near = go.l ? 3 : clamp(cd * 0.03, 0.6, 300); camera.far = 200000;
  setNight(); setSky(S.mode === 'fly' ? FR.base : VM.AD + S.ceil); const vis = S.mode === 'fly' ? (FR.in ? 60 : FR.vis) : S.mode === 'ctr' ? (S.op === 'cross' ? Math.max(1500, S.gv) : S.gv) : S.vis, tru = inEye(S.view) || S.view === 'near'; setAir(vis >= 10000 ? 26000 : vis, tru);
  VC.uNr.value = S.mode === 'ctr' && out() && S.view !== 'near' ? cd * (S.view !== 'slot' ? 1.06 : COV[S.cov] < 0.7 ? 0.45 : 1) : S.mode === 'fly' && S.view === 'side' ? cd * 1.05 : 0; VC.uFar.value = 60000; VC.uBoil.value = now / 1000 * 2 % 100000;
  const nw = S.mode === 'min' && !S.band, r = minNow(), okC = !r.L.some(l => /hor|ver|coc/.test(l.k) && !l.ok); drawBubble(a.pos, nw && S.cl !== 'none' && !r.m.coc && !r.m.no && S.view !== 'pilot' && S.view !== 'near', okC); drawDist(a.pos, okC); drawVis(a.pos, S.vis, nw && !inEye(S.view) && S.view !== 'near' && (S.cl === 'none' || S.vis < 5000), nw && S.turn && !inEye(S.view), S.kt, 90); if (BANDM || S.band) bandMesh().visible = S.band && S.mode === 'min';
  const cz = S.mode === 'ctr' && S.view === 'over'; drawCtr(cz || (S.mode === 'fly' && S.view === 'side')); drawSlot(S.mode === 'ctr' && S.view === 'slot' && !hideAns()); TRK.visible = S.mode === 'fly' && S.view === 'side';
  { const p = a.pos, g = groundM(p.x, p.z), h = p.y - g, o = S.night || deckOver ? 0.35 : 0.5; SHAD.visible = !S.band && h < 160 && S.view !== 'pilot'; if (SHAD.visible) { SHAD.position.set(p.x, g + 0.12, p.z); SHAD.scale.setScalar(a.len * 1.25 * a.k); SHAD.material.opacity = o * (1 - h / 160); } }
  terrLod(); TREES.step(camera.position); shiftView(); camera.updateProjectionMatrix(); lineMats.forEach(m => { m.uniforms.uPx.value = 2 * Math.tan(camera.fov * DEG / 2) / stage.clientHeight; });
  draw(); if (now - lastUi > 160 || uiDirty) { lastUi = now; uiDirty = false; setOut('#hudTab', hudHtml()); if (S.mode === 'fly') { drawProf(flight(), FI); const T0 = Math.floor(S.t / 60); setOut('#tOut', T0 + ':' + String(Math.floor(S.t % 60)).padStart(2, '0')); if (document.activeElement !== tSl) tSl.value = S.t / flight().T * 100; }
    setLabel(lbD, S.cl === 'side' ? 'To the cloud: ' + fmt(S.dh) + ' m' : 'To the cloud: ' + fmt(S.dv) + ' ft', ''); lbD.d.style.setProperty('--c', okC ? GRN : RED); if (hideAns()) lbD.d.style.setProperty('--c', '#8796ab'); setLabel(lbV, 'Visibility ' + visT(S.vis), ''); setLabel(lbC, S.cov === 'BKN' || S.cov === 'OVC' ? 'Ceiling ' + fmt(S.ceil) + ' ft' : 'Cloud base ' + fmt(S.ceil) + ' ft', S.cov + ', ' + OKTA[S.cov]); { const [lo, hi, c] = room(); setLabel(lbR, 'Room: ' + fmt(hi - lo) + ' ft', c === AMB ? 'special VFR' : 'VFR circuit'); lbR.d.style.setProperty('--c', c); } setLabel(lbB, 'Cloud base ' + m100(FR.base) + ' ft', ''); }
  updCall(); updLabels();
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!window.VMC_STOP && !document.hidden) frame(now, dt); }

/* ---------- Los ---------- */

buildLessons(); S.view = 'side'; resize();
Rahmen.init({ onTab: n => { tab = n; if (n === 'test') { newCase(); setMode('test', S.view); } else if (n !== 'lessons' && (S.mode !== n || S.band)) { Object.assign(S, DEF); S.t = 0; S.cmd = []; S.play = true; TRF.t = 0; setMode(n); } syncUi(); }, onLayout: resize });
setMode('min', 'side'); requestAnimationFrame(tick);
