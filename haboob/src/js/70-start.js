// Start: Lage wählen, Zeit, Kameras, Beschriftungen, Werte, Diagramme, Reiter mit Reglern, Grösse, Bildschleife.
let uiDirty = true, lastPanel = 0, shadowT = 0;
function changed() { uiDirty = true; lastPanel = 0; }
function setMode(m, t, view, play) { const was = S.mode; S.mode = m; if (m === 'fl') { if (was !== 'fl') FDEC = null; newFlight(); } if (m === 'fl' || m === 'pk' || m === 'ae') needAC(); S.t = clamp(t || 0, 0, endT()); buildViews(); S.play = !!play; const L = VIEWS[m].map(v => v[0]); go(L.includes(view) ? view : L[0]); shadowT = 0; changed(); syncUi(); }
function restart() { S.t = Math.min(S.t, endT()); go(S.view, S.mode === 'fl'); shadowT = 0; changed(); syncUi(); if (LES) LES.refresh(); }

/* ---------- Kameras ---------- */
const VIEWS = {
  st: [['ahead', 'In front', 'Front'], ['side', 'Whole storm', 'Storm'], ['cut', 'Cut open', 'Cut'], ['over', 'From above', 'Above']],
  ae: [['gnd', 'On the ground', 'Ground'], ['tower', 'Tower', 'Tower'], ['air', 'Whole airfield', 'Airfield']],
  gr: [['wide', 'Overview', 'Wide'], ['near', 'Close up', 'Close']],
  ty: [['eye', 'Eye level', 'Eye'], ['far', 'From further away', 'Far']],
  wo: [['globe', 'Region', 'Region']],
  fl: [['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side view', 'Side']],
  pk: [['all', 'Aircraft', 'All'], ['eng', 'Engine', 'Engine'], ['probe', 'Pitot tubes', 'Pitot']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v))); }
// Die Wertekarte deckt den rechten Rand zu: Bildmitte um die halbe Karte nach links schieben (Linse statt Kamera, so bleibt die Drehmitte richtig).
const phone = () => matchMedia('(max-width:820px)').matches, hudEl = $('#hud'); let lens = -1;
const hudW = () => phone() || !hudEl.offsetWidth ? 0 : Math.min(hudEl.offsetWidth + 16, stage.clientWidth * 0.45);
const hudH = () => phone() && hudEl.offsetWidth ? Math.min(hudEl.offsetHeight + 36, stage.clientHeight * 0.5) : 0;                                     // am Handy liegt sie oben: Bild nach unten schieben
let lensY = -1;
function setLens(k) {
  const w = stage.clientWidth, h = stage.clientHeight, z = hudW() * 0.5, y = hudH() * 0.42, sl = (a, b) => a < 0 || k || Math.abs(a - b) < 0.5 ? b : a + (b - a) * 0.15; lens = sl(lens, z); lensY = sl(lensY, y);
  const v = camera.view; if (v && v.enabled && v.fullWidth === w && v.fullHeight === h && Math.abs(v.offsetX - lens) + Math.abs(v.offsetY + lensY) < 0.02) return; camera.setViewOffset(w, h, lens, -lensY, w, h);
}
const asp = () => Math.max(0.5, (stage.clientWidth - hudW() * 0.75) / Math.max(1, stage.clientHeight)) * (hudH() ? 0.72 : 1), TAN = Math.tan(18 * DEG);
const acPt = (x, y, z) => { ACG.updateMatrixWorld(true); return ACG.localToWorld(V(x, y, z)); };
function camPose(id) {
  const A = asp(), f = clamp(1.25 / A, phone() ? 1.1 : 1, 1.8), far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (S.mode === 'st') {
    if (id === 'side') { const c = V(14500, 6000, STORM.z), d = 29000 / TAN / Math.min(1.75, A); return { t: c, p: V(c.x - d * 0.10, 2600 + d * 0.05, c.z + d) }; }
    if (id === 'cut') { const x = frontX(STORM.z), k = wallH() / 1500, d = 2700 * k / TAN / Math.min(1.75, A); return { t: V(x + 1300 * k, 1350 * k, STORM.z), p: V(x + 900 * k, 1500 * k, STORM.z + d) }; }
    if (id === 'over') { const c = V(S.route ? 26000 : 18000, 0, S.route ? 6000 : 0), d = (S.route ? 62000 : 44000) / TAN / Math.min(1.7, A); return { t: c, p: V(c.x - d * 0.16, d * 0.80, c.z + d * 0.56) }; }
    const x = frontX(0); return far(V(x + 1500, 1100, -500), V(x - 9500, 520, 5200), clamp(1.15 / A, 0.95, 1.5));
  }
  if (S.mode === 'ae') { if (id === 'tower') return { t: V(700, 100, -90), p: V(128, 43.5, 366), fov: 52 }; if (id === 'air') return far(V(300, 260, 0), V(-3700, 820, 2300), Math.max(1, 1.15 / A)); return { t: V(-100, 22, 30), p: V(-299, 1.8, 96), fov: 52 }; }
  if (S.mode === 'gr') return id === 'near' ? far(V(1, 1.5, 0), V(-1.5, 3.4, 11.5), clamp(1.1 / A, 0.9, 1.5)) : far(V(0, 4.0, -1), V(-3, 9.5, 33), clamp(1.2 / A, 0.85, 1.6));
  if (S.mode === 'ty') {
    if (S.ty === 'devil') return id === 'eye' ? { t: V(-1040, 62, -170), p: V(-1240, 2.2, 62), fov: 46 } : far(V(-1040, 95, -170), V(-1500, 70, 420), clamp(1.2 / A, 1, 1.6));
    if (S.ty === 'drift') return id === 'eye' ? { t: V(-200, 1.35, 62), p: V(-310, 1.75, 100), fov: 46 } : far(V(-180, 0, 40), V(-360, 26, 170));
    if (S.ty === 'blow') return id === 'eye' ? { t: V(-100, 18, 30), p: V(-299, 1.8, 96), fov: 50 } : far(V(-500, 20, 60), V(-1900, 260, 900));
    return id === 'eye' ? { t: V(-100, 22, 30), p: V(-299, 1.8, 96), fov: 52 } : { t: V(2000, 2300, -9000), p: V(-9000, 5600, 11000), fov: 44 };
  }
  if (S.mode === 'wo') { const q = REG[S.reg], c = ll(q.lo, q.la - 4, 1), d = ER * 1.55 / Math.sin(18 * DEG) * 0.70 * Math.max(1, 0.95 / A); return { t: V(0, 0, 0), p: c.multiplyScalar(d) }; }
  if (S.mode === 'pk') { if (id === 'eng') { const e = AC ? AC.DIM.eng : { y: 1.8, z: 5.75 }, x = 6.7, s = S.nose === 'wind' ? 1 : 1; return far(acPt(x, e.y, e.z * s), acPt(x + 5.4, e.y + 0.8, e.z * s + 2.9), clamp(1.2 / A, 1, 1.7)); } if (id === 'probe') { const p = AC ? AC.probes.pitot : V(18.5, 2, 0.5); return far(acPt(p.x - 0.1, p.y, Math.abs(p.z)), acPt(p.x + 1.1, p.y + 0.15, Math.abs(p.z) + 1.9), clamp(1.2 / A, 1, 1.7)); }
    return far(acPt(2, 4.5, 0).setY(4.5), V(PARK.x - 37, 7.0, PARK.z + 42), clamp(1.2 / A, 1, 1.8)); }
  const p = FLT.at(S.t), a = (p.hd - 90) * DEG, hx = Math.cos(a), hz = Math.sin(a);
  if (id === 'pilot') { const q = V(p.x + hx * EYE.x - hz * EYE.z, p.y + EYE.y, p.z + hz * EYE.x + hx * EYE.z); return { t: V(q.x + hx * 80, q.y - (p.mode === 'app' ? 4.6 : 1), q.z + hz * 80), p: q, fov: 50 }; }
  if (id === 'side') { const fx = frontX(0), g = clamp(fx - p.x, 1200, 9000), c = V(p.x + g * 0.5, Math.max(500, p.y * 0.8), 0), d = (g * 0.62 + 700) / TAN / Math.min(1.7, A); return { t: c, p: V(c.x - d * 0.05, c.y + d * 0.06, d) }; }
  return far(V(p.x + hx * 10, p.y + 7, p.z + hz * 10), V(p.x - hx * 78 - hz * 16, p.y + 21, p.z - hz * 78 + hx * 16), clamp(1.3 / A, 1, 1.9));
}
// mitgeführte Punkte: Front (Ansichten davor und im Schnitt), Flugzeug
const ANC = V(0, 0, 0);
const anchor = () => S.mode === 'fl' ? ANC.copy(ACG.position) : S.mode === 'st' && (S.view === 'ahead' || S.view === 'cut') ? ANC.set(frontX(S.view === 'cut' ? STORM.z : 0), 0, 0) : null;
let userCam = false, hudLast = 0, tw = null, lastMode = ''; const folP = V(0, 0, 0);
const MAXD = { st: 260000, ae: 12000, gr: 60, ty: 26000, wo: 6500, fl: 30000, pk: 160 }, MIND = { gr: 3, wo: 1500, st: 800 };
function go(id, instant) {
  userCam = false; hudLast = hudW() + hudH();
  S.view = id; $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', String(on)); if (on) { const s = b.closest('#camSeg'); if (s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } });
  runAll(0, performance.now()); const c = camPose(id); camera.fov = c.fov ? clamp(c.fov * (phone() ? 1.12 : 1), 30, 66) : 36; camera.updateProjectionMatrix(); controls.maxDistance = MAXD[S.mode]; controls.minDistance = MIND[S.mode] || 0.4; controls.maxPolarAngle = Math.PI * (S.mode === 'fl' || S.mode === 'wo' || (S.mode === 'ae' && id !== 'air') || (S.mode === 'ty' && id === 'eye') ? 0.98 : 0.497);
  const jump = c.p.distanceTo(camera.position) > 60000 || S.mode === 'ae' || S.mode === 'ty' || S.mode === 'fl' || S.mode === 'pk' && c.p.distanceTo(camera.position) > 200; if (instant || jump || lastMode !== S.mode || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1100 };
  lastMode = S.mode; const a = anchor(); if (a) folP.copy(a); if (LES) LES.refresh(); changed();
}

/* ---------- Beschriftungen ---------- */
const isM = (m, ...v) => S.mode === m && (!v.length || v.includes(S.view)), side = (o, c) => { o.d.classList.add(c); return o; };
const FRL = label('Gust front', '', C.red, () => S.view === 'cut' ? V(frontX(STORM.z) - 60, 120, STORM.z) : S.view === 'over' ? V(frontX(0), 0, 0) : V(frontX(0) - 100, 60, 0), () => isM('st', 'ahead', 'side', 'over'), 1), WAL = label('Dust wall', '', C.sand, () => V(frontX(-2500) + 900, wallH() * 1.12, -2500), () => isM('st', 'ahead', 'side') || isM('ae'), 1);
label('Thunderstorm', '', '#0b2350', () => V(STORM.x, S.view === 'side' ? 14600 : S.view === 'over' ? 14000 : 9500, STORM.z), () => (isM('st', 'side', 'over', 'ahead') || isM('ae', 'air')) && S.t < 4800, 2); label('Anvil', '', C.grey, () => V(STORM.x - 19000, 12300, STORM.z), () => isM('st', 'side'), 4);
label('Downdraught', 'cooled by evaporation', C.blue, () => V(STORM.x - 700, -1900, STORM.z + 9000), () => isM('st', 'side') && S.t < 4200, 2); label('Outflow', 'cold air', C.blue, () => V(Math.min(STORM.x - 4000, frontX(STORM.z) + 9000), 3000, STORM.z + 9000), () => isM('st', 'side') && S.t > 500, 3); label('Warm air', '', C.red, () => V(frontX(STORM.z) - 10000, 3000, STORM.z + 9000), () => isM('st', 'side') && S.t > 500, 3); label('Rain shaft', 'much of it evaporates', C.cyan, () => V(STORM.x + 8500, 2200, STORM.z + 5000), () => isM('st', 'side', 'over') && S.view === 'side' && S.t < 4200, 5);
label('Airfield', '', C.mag, () => V(0, 0, 0), () => isM('st'), 2);
const cx = (dx, y) => { const k = wallH() / 1500; return V(frontX(STORM.z) + dx * k, y * k, STORM.z + 30); }, inC = () => isM('st', 'cut') && frontX(STORM.z) < STORM.x - 9500;
label('Nose', 'ahead of the wall foot', C.red, () => cx(60, 190), inC, 1); label('Head', 'highest and most turbulent', C.orange, () => cx(1100, 1680), inC, 1); label('Warm air is lifted', '', C.red, () => cx(1500, 2450), inC, 2); label('Cold air', 'pushes from behind', C.blue, () => cx(3500, 420), inC, 1);
const DRL = label('Direct route', '', C.red, () => V(-24000, 11500, STORM.z + 3000), () => isM('st', 'over') && S.route, 1); void DRL; label('Detour', 'more than 20 NM away', C.green, () => V(35000, 11500, 40500), () => isM('st', 'over') && S.route, 1); label('20 NM', 'around the storm', C.amber, () => V(STORM.x, 11500, STORM.z - 37040), () => isM('st', 'over') && S.route, 2);
const RWL = label('Far end of the runway', '', C.blue, () => V(1500, 1, 0), () => isM('ae', 'gnd', 'tower', 'air') || isM('ty', 'eye') && (S.ty === 'syn' || S.ty === 'blow'), 2); label('Windsock', '', C.orange, () => V(SOCK.position.x, 7.2, SOCK.position.z), () => isM('ae', 'gnd') || isM('ty', 'eye') && S.ty !== 'devil', 0); label('Parked A321neo', '', C.grey, () => V(PARK.x, 13, PARK.z), () => isM('ae', 'tower', 'air'), 4);
const gp = (L, i) => () => V(L[i].x, L[i].y + L[i].r + 0.2, L[i].z), pick = (L, f) => { let b = null, d = 1e9; for (const g of L) if (f(g)) { const q = Math.abs(g.x - 2) + Math.abs(g.z) * 0.6; if (q < d) { d = q; b = g; } } return b; }; let gS = null; void gp;
label('Saltation', 'sand grains hop', C.orange, () => V(gS.x, gS.y + 0.4, gS.z), () => { if (S.mode !== 'gr') return false; if (!gS || !gS.fly || gS.x > GW * 0.5) gS = pick(GRN, g => g.fly && g.y > 1.2 && g.x < 4 && g.x > -9); return !!gS; }, 1);
let gC = null; label('Creep', 'large grains roll', C.red, () => V(gC.x, gC.y + gC.r, gC.z), () => { if (S.mode !== 'gr' || S.wind < HB.THR0(S.soil) * 1.35) return false; if (!gC || gC.x > 11) gC = pick(CRP, g => g.x > 1 && g.x < 8 && g.z > 0); return !!gC; }, 1); label('Suspension', 'dust floats away', C.sand, () => V(9, 9.5, -2), () => S.mode === 'gr' && S.wind > HB.THR0(S.soil) * 1.1, 1); label('Wind', 'stronger with height', C.blue, () => V(-GW * 0.44, 9.9, -GD * 0.6), () => isM('gr', 'wide') && S.wind > 1, 3);
label('Dust devil', '', C.sand, () => V(DV.x, 150, DV.z), () => S.mode === 'ty' && S.ty === 'devil', 1);
const TOP = label('Top of the dust', '10,000 ft', C.sand, () => V(1500, isDay() ? 3000 : 700, -7000), () => isM('ty', 'far') && S.ty === 'syn', 1);
for (const k in REG) label(REG[k].n, REG[k].s, RCOL[REG[k].k], () => REG[k].p, () => S.mode === 'wo' && REG[k].p.dot(camera.position) > ER * camera.position.length() * 0.42, S.reg === k ? 1 : 3);
label('A321neo', '', C.blue, () => V(ACG.position.x, ACG.position.y + 30, ACG.position.z), () => isM('fl', 'side'), 1); label('Glide path', '3°', '#ffffff', () => V(HB.TH - 5200, 5200 * HB.GS + 15, 0), () => isM('fl', 'side'), 3); label('Dust wall', '', C.sand, () => V(frontX(0) + (S.view === 'side' ? 100 : 700), wallH() * (S.view === 'side' ? 1.12 : 0.9), 0), () => isM('fl', 'side', 'chase', 'pilot') && FLT.at(S.t).vis > 5000, 1); label('Runway 09', '', C.blue, () => V(HB.TH, 1, 0), () => S.mode === 'fl' && FLT.at(S.t).y > 20, 2);
const ENL = label('Engine cover', 'keeps sand out', C.red, () => acPt(6.9, 1.8, 5.75), () => isM('pk', 'eng') || isM('pk', 'all') && S.view === 'eng', 1), PIL = label('Pitot cover', '', C.red, () => { const p = AC ? AC.probes.pitot : V(18, 2, 0); return acPt(p.x, p.y + 0.05, Math.abs(p.z) + 0.1); }, () => isM('pk', 'probe'), 1); label('Nose', '', C.blue, () => acPt(21, 4.2, 0), () => isM('pk', 'all'), 2); label('Fin', 'turns the nose into the wind', C.amber, () => acPt(-18.5, 12, 0), () => isM('pk', 'all'), 2); label('Wheel chocks', '', C.amber, () => acPt(-1, 0.4, 3.4), () => isM('pk', 'all'), 3);

/* ---------- Werte ---------- */
const kmT = m => m < 0 ? '0 km' : m < 9950 ? (m / 1000).toFixed(1) + ' km' : Math.round(m / 1000) + ' km', visT = v => v >= 9999 ? '10 km or more' : fmt(HB.visG(v)) + ' m', degT = v => sgn(Math.round(v)) + ' °C', ftT = m => fmt(Math.round(m * FT / 100) * 100) + ' ft', kt3 = (d, s) => HB.p3(HB.r10(d)) + '° / ' + Math.round(s) + ' kt';
const row = (a, b, c) => `<tr><td>${a}</td><td class="${c || ''}">${b}</td></tr>`, hudTab = $('#hudTab'), callEl = $('#call');
const NW = () => HB.wx(S.t, S.sev), eta = () => HB.tPass(S.sev) - S.t, etaT = () => eta() > 0 ? Math.max(1, Math.round(eta() / 60)) + ' min' : 'arrived';
function dynLabels() {
  if (S.mode === 'st') { setLabel(FRL, 'Gust front', HB.sev(S.sev).u + ' kt'); setLabel(WAL, 'Dust wall', ftT(wallH()) + ' high'); } if (S.mode === 'ae') { setLabel(WAL, 'Dust wall', eta() > 0 ? kmT(-NW().s) + ' away' : ''); setLabel(RWL, 'Far end of the runway', S.view === 'gnd' ? '1.8 km away' : ''); }
  if (S.mode === 'ty') setLabel(TOP, 'Top of the dust', isDay() ? '10,000 ft' : '2,300 ft'), setLabel(RWL, 'Far end of the runway', '1.8 km away'); if (S.mode === 'pk') { setLabel(ENL, S.cov ? 'Engine cover' : 'Open intake', S.cov ? 'keeps sand out' : 'sand gets in'); setLabel(PIL, S.cov ? 'Pitot cover' : 'Pitot tube, open', S.cov ? 'remove before flight' : 'can clog'); }
}
function hudHtml() {
  const m = S.mode; if (m === 'st') { const r = HB.R(S.t, S.sev); return row('Front moves with', HB.sev(S.sev).u + ' kt') + row('Travelled', kmT(r)) + row('Height of the wall', ftT(wallH())) + row('To the airfield', eta() > 0 ? kmT(-NW().s) : 'reached') + row('Arrives in', etaT(), eta() > 0 && eta() < 900 ? 'bad' : 'ok'); }
  if (m === 'ae') { const w = NW(); return row('Wind', kt3(w.dir, w.mean)) + row('Gusts', Math.round(w.gust) + ' kt', w.gust > 25 ? 'bad' : '') + row('Visibility', visT(w.vis), w.vis < 1000 ? 'bad' : 'ok') + row('Temperature', degT(w.T)) + row('QNH', Math.floor(w.q) + ' hPa') + row(eta() > 0 ? 'Wall arrives in' : 'Wall arrived', eta() > 0 ? etaT() : Math.round(-eta() / 60) + ' min ago', 'ok'); }
  if (m === 'gr') { const v = HB.THR0(S.soil); return row('Wind at 10 m', S.wind + ' kt') + row('Sand moves from', Math.round(v) + ' kt', 'ok') + row('Soil', HB.SOIL[S.soil][0]) + row('Now', S.wind > v * 1.35 ? 'sand and dust fly' : S.wind > v * 1.05 ? 'first grains hop' : 'nothing moves', S.wind > v * 1.05 ? 'bad' : 'ok'); }
  if (m === 'ty') { const q = TYP[S.ty], d = isDay(); return row('Wind', q.u(d) + ' kt') + row('Visibility', visT(q.vis(d)), q.vis(d) < 5000 ? 'bad' : 'ok') + row('Dust up to', S.ty === 'drift' ? 'below 2 m' : ftT(q.H(d))) + row('In the METAR', q.code(d), 'ok'); }
  if (m === 'wo') { const q = REG[S.reg]; return row('Region', q.n) + row('Season', q.s, 'ok') + row('Typical', { haboob: 'haboob', wide: 'wide dust storm', both: 'both kinds' }[q.k]); }
  if (m === 'pk') { const w = NW(); return row('Wind', kt3(w.dir, w.now)) + row('Visibility', visT(w.vis), w.vis < 1000 ? 'bad' : 'ok') + row('Nose', S.nose === 'wind' ? 'into the storm wind' : 'tail to the storm wind', S.nose === 'wind' ? 'ok' : 'bad') + row('Covers', S.cov ? 'fitted' : 'missing', S.cov ? 'ok' : 'bad'); }
  const p = FLT.at(S.t), dv = p.ias - HB.VT; return row('Airspeed', Math.max(0, Math.round(p.ias)) + ' kt', p.mode === 'app' && p.y > 3 && Math.abs(dv) > 10 ? 'bad' : 'ok') + row('Ground speed', Math.max(0, Math.round(p.gs)) + ' kt') + row(p.hw >= 0 ? 'Headwind' : 'Tailwind', Math.abs(Math.round(p.hw)) + ' kt') + row('Height', fmt(Math.round(p.y * FT / 10) * 10) + ' ft') + row('Visibility', visT(p.vis), p.vis < 1000 ? 'bad' : 'ok') + row('Wall to runway', FLT.front(S.t) > 0 ? 'over it' : kmT(-FLT.front(S.t)), FLT.front(S.t) > -3000 ? 'bad' : '');
}
const PH = { app: 'Approach to runway 09', ga: 'Go-around', div: 'Turning away', roll: 'On the runway' };
function callTxt() {
  const m = S.mode; if (m === 'st') { const r = HB.R(S.t, S.sev); return S.t < HB.T0 ? ['Storm', 'Rain falls into dry air', 'blue'] : r < 9000 ? ['Storm', 'Cold air hits the ground', 'blue'] : S.t < HB.T0 + 3600 ? ['Haboob', 'The wall runs ahead', 'amber'] : ['Haboob', 'Storm dies, wall runs on', 'amber']; }
  if (m === 'ae') { const w = NW(); return eta() > 900 ? ['Airfield', 'Hot and calm', 'green'] : eta() > 0 ? ['Airfield', 'Wall arrives in ' + etaT(), 'amber'] : ['Airfield', w.vis < 200 ? 'Heavy duststorm' : w.vis < 1000 ? 'Duststorm' : w.vis < 5000 ? 'Blowing dust' : 'Clearing up', w.vis < 1000 ? 'red' : 'amber']; }
  if (m === 'gr') return ['Ground', S.wind > HB.THR0(S.soil) * 1.35 ? 'Sand hops, dust flies' : S.wind > HB.THR0(S.soil) * 1.05 ? 'First grains hop' : 'Too little wind', S.wind > HB.THR0(S.soil) * 1.05 ? 'amber' : 'green']; if (m === 'ty') return ['Type', TYP[S.ty].n + (S.ty === 'syn' ? isDay() ? ', afternoon' : ', night' : ''), 'amber']; if (m === 'wo') return ['World', REG[S.reg].n, 'blue'];
  if (m === 'pk') return S.nose === 'wind' && S.cov ? ['Parked', 'Ready for the storm', 'green'] : ['Parked', !S.cov ? 'Covers missing' : 'Tail to the wind', 'red'];
  const p = FLT.at(S.t); if (p.mode === 'roll' && p.vis < 1000) return ['A321neo', 'Landed, wall over the runway', 'red']; if (p.mode === 'app' && p.vis < 1000) return ['A321neo', 'In the dust, no runway in sight', 'red']; if (p.mode === 'ga' && p.vis < 1000) return ['A321neo', 'Go-around inside the dust', 'red']; return ['A321neo', PH[p.mode], p.mode === 'app' ? 'blue' : 'green'];
}
function updCall() { const e = callTxt(), h = `<small>${e[0]}</small><b>${e[1]}</b>`; if (callEl._h !== h) { callEl._h = h; callEl.innerHTML = h; callEl.className = 'on ' + e[2]; } }

/* ---------- Diagramme: im Reiter gross, in der Wertekarte klein (fs: Schriftgrösse) ---------- */
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
function pad(g, w, h, fs, q) { g.clearRect(0, 0, w, h); g.setLineDash([]); g.globalAlpha = 1; g.font = `600 ${fs}px ` + FONT; g.textBaseline = 'middle'; g.lineJoin = 'round'; const R = { x0: q.l, x1: w - q.r, y0: h - q.b, y1: q.t }; g.strokeStyle = cssv('--ar-border'); g.fillStyle = cssv('--ar-muted'); g.lineWidth = 1.5; return R; }
const poly = (g, L, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); };
const grid = (g, R, Y, vals, txt) => { g.textAlign = 'right'; for (const v of vals) { g.beginPath(); g.moveTo(R.x0, Y(v)); g.lineTo(R.x1, Y(v)); g.stroke(); g.fillText(txt(v), R.x0 - 6, Y(v)); } };
const nowLine = (g, R, x) => { g.strokeStyle = cssv('--ar-text'); g.lineWidth = 2; g.beginPath(); g.moveTo(x, R.y0); g.lineTo(x, R.y1); g.stroke(); };
// Sicht am Platz (logarithmisch) mit Grenze 1000 m
function visChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 3.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), e = HB.tEnd(S.sev), X = t => lerp(R.x0, R.x1, t / e), Y = v => lerp(R.y0, R.y1, Math.log10(clamp(v, 50, 10000) / 50) / Math.log10(200)); grid(g, R, Y, [50, 200, 1000, 5000, 10000], v => v >= 1000 ? v / 1000 + ' km' : v + ' m'); g.textAlign = 'center'; for (const q of [0.25, 0.5, 0.75]) g.fillText(HB.clock(e * q), X(e * q), h - fs * 0.7); const L = []; for (let i = 0; i <= 240; i++) L.push([X(e * i / 240), Y(HB.wx(e * i / 240, S.sev).vis)]); poly(g, L, C.sand, fs * 0.24); nowLine(g, R, X(S.t)); }
function windChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), e = HB.tEnd(S.sev), X = t => lerp(R.x0, R.x1, t / e), Y = v => lerp(R.y0, R.y1, v / 70); grid(g, R, Y, [0, 20, 40, 60], v => v || 'kt'); g.textAlign = 'center'; for (const q of [0.25, 0.5, 0.75]) g.fillText(HB.clock(e * q), X(e * q), h - fs * 0.7); const a = [], b = []; for (let i = 0; i <= 300; i++) { const q = HB.wx(e * i / 300, S.sev); a.push([X(e * i / 300), Y(q.mean)]); b.push([X(e * i / 300), Y(q.gust)]); } poly(g, b, C.red, fs * 0.16); poly(g, a, C.blue, fs * 0.24); nowLine(g, R, X(S.t)); }
function tempChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.6, r: fs * 3, t: fs * 0.8, b: fs * 1.7 }), e = HB.tEnd(S.sev), X = t => lerp(R.x0, R.x1, t / e), Y = v => lerp(R.y0, R.y1, (v - 20) / 25), Q = v => lerp(R.y0, R.y1, (v - 1003) / 9); grid(g, R, Y, [20, 30, 40], v => v + '°'); g.textAlign = 'left'; for (const v of [1004, 1008, 1012]) g.fillText(v, R.x1 + 4, Q(v)); g.textAlign = 'center'; for (const q of [0.25, 0.5, 0.75]) g.fillText(HB.clock(e * q), X(e * q), h - fs * 0.7); const a = [], b = []; for (let i = 0; i <= 300; i++) { const q = HB.wx(e * i / 300, S.sev); a.push([X(e * i / 300), Y(q.T)]); b.push([X(e * i / 300), Q(q.q)]); } poly(g, a, C.red, fs * 0.24); poly(g, b, C.vio, fs * 0.2); nowLine(g, R, X(S.t)); }
// Schwelle des Windes je Korngrösse, mit den drei Arten der Bewegung
function thrChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.4, r: 10, t: fs * 0.8, b: fs * 1.7 }), X = d => lerp(R.x0, R.x1, Math.log10(d / 5) / Math.log10(400)), Y = v => lerp(R.y0, R.y1, Math.min(v, 60) / 60); for (const [a, b, c] of [[5, 70, C.sand], [70, 500, C.orange], [500, 2000, C.red]]) { g.fillStyle = c; g.globalAlpha = 0.16; g.fillRect(X(a), R.y1, X(b) - X(a), R.y0 - R.y1); } g.globalAlpha = 1; g.fillStyle = cssv('--ar-muted'); grid(g, R, Y, [0, 20, 40, 60], v => v || 'kt'); g.textAlign = 'center'; for (const d of [10, 100, 1000]) g.fillText(d === 1000 ? '1 mm' : d + ' µm', X(d), h - fs * 0.7); const L = []; for (let i = 0; i <= 80; i++) { const d = 5 * Math.pow(400, i / 80); L.push([X(d), Y(HB.thr(d, S.soil))]); } g.save(); g.beginPath(); g.rect(R.x0, R.y1, R.x1 - R.x0, R.y0 - R.y1); g.clip(); poly(g, L, cssv('--ar-text'), fs * 0.2); g.restore(); poly(g, [[R.x0, Y(S.wind)], [R.x1, Y(S.wind)]], C.blue, fs * 0.2); }
function flyChart(g, w, h, fs) { const R = pad(g, w, h, fs, { l: fs * 2.6, r: 10, t: fs * 0.8, b: fs * 1.7 }), e = Math.max(200, FLT.T), X = t => lerp(R.x0, R.x1, t / e), Y = v => lerp(R.y0, R.y1, (v + 20) / 210); grid(g, R, Y, [0, 50, 100, 150], v => v || 'kt'); g.textAlign = 'center'; for (const t of [60, 120, 180]) g.fillText(t / 60 + ' min', X(t), h - fs * 0.7); const a = [], b = []; for (const p of FLT.P) { if (p.t > S.t) break; a.push([X(p.t), Y(Math.max(0, p.ias))]); b.push([X(p.t), Y(p.hw)]); } poly(g, [[R.x0, Y(140)], [R.x1, Y(140)]], cssv('--ar-border'), 3); if (a.length > 1) { poly(g, b, C.cyan, fs * 0.2); poly(g, a, C.mag, fs * 0.24); } }
const CHART = { ae: visChart, gr: thrChart, fl: flyChart, pk: windChart }, CAP = { ae: 'Visibility over the afternoon, UTC', gr: 'Wind needed for each grain size', fl: 'Pink: airspeed. Blue: headwind', pk: 'Blue: mean wind. Red: gusts' };
const paint = (id, f, fs) => { const c = $(id); if (!c || !c.offsetParent) return; f(c.getContext('2d'), c.width, c.height, fs); };
const box3 = (b, s, bad) => `<div class="${bad ? 'bad' : ''}"><b>${b}</b><small>${s}</small></div>`;
function setHtml(el, h) { el = $(el); if (el && el._h !== h) { el._h = h; el.innerHTML = h; } }
function setOut(id, v) { const e = $(id); if (e && e.textContent !== v) e.textContent = v; }
const hudCharts = () => !!CHART[S.mode];
let repK = '', REP = []; const reps = () => { if (repK !== S.sev) { repK = S.sev; REP = HB.reports(S.sev); } return REP; };
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now; const vis = n => !$('[data-panel=' + n + ']').hidden; $('#hudCv').hidden = !hudCharts(); if (hudCharts()) paint('#hudCv', CHART[S.mode], 34);
  if (vis('st')) { const q = HB.sev(S.sev); setHtml('#stBig', box3(q.u + ' kt', 'speed of the front') + box3(q.g + ' kt', 'gusts') + box3(q.vis + ' m', 'lowest visibility')); setHtml('#stTab', row('Height of the wall', ftT(q.H)) + row('Temperature drop', q.dT + ' °C') + row('Pressure rise', q.dq + ' hPa') + row('Airfield reached at', HB.clock(HB.tPass(S.sev)) + ' UTC')); }
  if (vis('du')) { const g = S.mode === 'gr', y = S.mode === 'ty', o = S.mode === 'wo'; $('#bxGr').hidden = !g; $('#bxTy').hidden = !y; $('#bxWo').hidden = !o; if (g) { paint('#duCv', thrChart, 19); const d = S.um, h = HB.fallTime(d, 1500) / 3600, kd = HB.kind(d); setHtml('#duBig', box3(d >= 1000 ? d / 1000 + ' mm' : d + ' µm', d < 63 ? 'dust' : 'sand') + box3(h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' days', 'to fall 5,000 ft') + box3(kd[0].toUpperCase() + kd.slice(1), 'moves by')); } if (y) { $('#dayBx').hidden = S.ty !== 'syn'; setHtml('#tyTxt', TYT[S.ty]); } if (o) setHtml('#woTxt', '<b>' + REG[S.reg].n + '</b><span>' + REG[S.reg].s + '. ' + REG[S.reg].w + '</span>'); }
  if (vis('ae')) { const k = S.mode === 'pk'; $('#bxAe').hidden = k; $('#bxPk').hidden = !k; if (!k) { paint('#aeCv', visChart, 19); paint('#awCv', windChart, 19); paint('#atCv', tempChart, 19); setHtml('#aeMet', HB.metar(S.t, S.sev, 'METAR')); const L = reps(); let cur = -1; L.forEach((r, i) => { if (r.t <= S.t + 1) cur = i; }); setHtml('#aeRep', L.map((r, i) => `<button type="button" class="ev${i === cur ? ' now' : ''}" data-t="${r.t}"><span>${HB.clock(r.t)}</span><b>${r.kind}: ${r.why}</b><small>${r.txt}</small></button>`).join('')); const s = HB.sigmet(S.sev); setHtml('#aeSig', s ? `<div class="met">${s.map(a => a[0]).join(' ').replace('– ', '–<br>')}=</div><table class="tbl sig">${s.map(a => `<tr><td><b>${a[0]}</b></td><td>${a[1]}</td></tr>`).join('')}</table>` : '<p class="ar-intro">Visibility stays above 200 m here, so there is no SIGMET for a heavy duststorm. The aerodrome warning still applies.</p>'); } }
  if (vis('fl') && S.mode === 'fl') { paint('#flCv', flyChart, 19); const p = FLT.at(S.t); setHtml('#flBig', box3(Math.round(FLT.iasMax) + ' kt', 'highest airspeed on approach', FLT.iasMax > 152) + box3(FLT.into ? 'yes' : 'no', 'flown into the dust', FLT.into) + box3(FLT.landed ? 'landed' : FDEC && FDEC.k === 'div' ? 'turned away' : 'go-around', 'result')); $$('#decSeg button').forEach(b => { b.disabled = p.mode !== 'app' || p.y < 5; }); setHtml('#flTxt', flTxt()); }
}
const flTxt = () => { const cut = FLT.met && FLT.landed; return FDEC && FDEC.k === 'div' ? FLT.into ? '<b>Late, but away from it</b><span>The aircraft had already met the dust when the crew turned.</span>' : '<b>Good decision</b><span>The aircraft turns away in clear air and never meets the wall. The crew can hold or divert.</span>' : FDEC && FDEC.k === 'ga' ? '<b>Go-around straight ahead</b><span>' + (FLT.into ? 'The climb leads straight into the wall: gusts, no visibility, dust in the engines.' : 'The aircraft climbs, but it still flies towards the wall. Turn away early.') + '</span>' : FLT.landed ? cut ? '<b>Landed, but only just</b><span>The wall crosses the runway during the landing roll. Taxiing is no longer possible.</span>' : '<b>Landed in good time</b><span>The wall is still ' + kmT(-FLT.front(FLT.T)) + ' from the runway when the aircraft stops.</span>' : '<b>The wall was faster</b><span>The gust front gives ' + Math.round(FLT.iasMax - HB.VT) + ' kt more airspeed within seconds. At the minimum no runway is in sight, the go-around happens inside the dust.</span>'; };
const TYT = {
  syn: '<b>Wide dust storm</b><span>Strong wind over a large area lifts the dust, for example the Shamal or a cold front. There is no wall. It lasts for days, is strongest in the afternoon and weaker at night.</span>',
  devil: '<b>Dust devil, PO in the METAR</b><span>A small whirl over hot ground on a calm, clear day. It lasts a few minutes. It has nothing to do with a thunderstorm.</span>',
  drift: '<b>Drifting dust, DRDU</b><span>The wind moves the dust below 2 m. At eye level the visibility stays good, but the markings on the ground disappear.</span>',
  blow: '<b>Blowing dust, BLDU</b><span>The dust reaches 2 m and higher and reduces the visibility at eye level.</span>',
};

/* ---------- Bedienung ---------- */
const segs = (sel, f) => $$(sel + ' [data-v]').forEach(b => b.addEventListener('click', () => f(b.dataset.v)));
for (const [id, k] of [['#sevSeg', 'sev'], ['#sevSeg2', 'sev'], ['#soilSeg', 'soil'], ['#umSeg', 'um'], ['#tySeg', 'ty'], ['#daySeg', 'day'], ['#regSeg', 'reg'], ['#gapSeg', 'gap'], ['#noseSeg', 'nose']]) segs(id, v => act(k + ':' + v));
segs('#jmpSeg', v => act('t:' + v)); segs('#decSeg', v => act('dec:' + v)); segs('#duSeg', v => { if (S.mode !== v) setMode(v, 0, null, true); }); segs('#aeSeg', v => { if (S.mode !== v) setMode(v, v === 'pk' ? pkT0() : HB.tPass(S.sev) - 600, null, true); });
$('#aeRep').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { S.t = +b.dataset.t; S.play = false; shadowT = 0; changed(); syncUi(); } });
$('#windSl').addEventListener('input', e => { S.wind = +e.target.value; syncUi(); }); $('#covBtn').addEventListener('change', e => act('cov:' + (e.target.checked ? 1 : 0))); $('#rteBtn').addEventListener('change', e => { S.route = e.target.checked; if (S.route && S.view !== 'over') go('over'); else go(S.view); }); $('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; changed(); });
const pkT0 = () => HB.tPass(S.sev) - 90;
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && timed() && S.t >= endT() - 0.05) { S.t = 0; if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } if (anchor()) go(S.view, true); } S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { S.t = S.mode === 'pk' ? pkT0() : 0; if (S.mode === 'fl') { FDEC = null; S.dec = 'none'; newFlight(); } S.play = true; if (anchor()) go(S.view, true); syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; S.t = +tSl.value; shadowT = 0; syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const tTxt = () => S.mode === 'st' || S.mode === 'ae' || S.mode === 'pk' ? HB.clock(S.t).replace(/(..)(..)/, '$1:$2') : mmss(S.t);
function syncUi() {
  const pr = (sel, v) => $$(sel + ' [data-v]').forEach(b => { const on = b.dataset.v === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  for (const [id, v] of [['#sevSeg', S.sev], ['#sevSeg2', S.sev], ['#soilSeg', S.soil], ['#umSeg', S.um], ['#tySeg', S.ty], ['#daySeg', S.day], ['#regSeg', S.reg], ['#gapSeg', S.gap], ['#noseSeg', S.nose], ['#duSeg', S.mode], ['#aeSeg', S.mode], ['#decSeg', S.dec]]) pr(id, v);
  if (document.activeElement !== $('#windSl')) $('#windSl').value = S.wind; setOut('#windSlOut', S.wind + ' kt'); $('#covBtn').checked = S.cov; $('#rteBtn').checked = S.route; $('#lblBtn').checked = S.labels;
  $('#timebar').classList.toggle('mini', !timed()); tSl.max = endT(); tSl.value = S.t; setOut('#tOut', tTxt()); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#hudT', { st: 'Haboob', ae: 'Airfield HXXX', gr: 'At the ground', ty: 'Kind of dust', wo: 'Where and when', fl: 'A321neo', pk: 'Parked A321neo' }[S.mode]); changed();
}
$('#specs').innerHTML = [['5,000 ft', 'typical height of the wall, up to about 8,000 ft'], ['20–40 kt', 'speed of the front'], ['up to 60 kt', 'gusts at the front'], ['60 NM', 'possible width'], ['below 200 m', 'visibility in a heavy duststorm'], ['1–3 h', 'until the visibility is good again'], ['12–15 kt', 'wind that moves loose, dry sand'], ['20 NM', 'distance to keep from a severe storm']].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');

/* ---------- Grösse, hell und dunkel ---------- */
let szK = '';
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = w + 'x' + h; if (k === szK) return; const first = !szK; szK = k; renderer.setSize(w, h, false); camera.aspect = w / h; setLens(true); if (PIPE) PIPE.size(w, h); if (!first) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(changed).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', changed);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function step(dt, now) {
  if (S.play && timed()) { const E1 = endT(); S.t = Math.min(E1, S.t + dt * speed()); if (S.t >= E1) { S.play = false; syncUi(); } uiDirty = true; }
  runAll(dt, now); const a = anchor(); if (a) { const d = a.clone().sub(folP); camera.position.add(d); controls.target.add(d); if (tw) for (const k of ['p0', 'p1', 't0', 't1']) tw[k].add(d); folP.copy(a);
    if (S.mode === 'fl' && !userCam && !tw) { const c = camPose(S.view), k = S.view === 'pilot' ? 1 : 1 - Math.exp(-dt * 2.5); camera.position.lerp(c.p, k); controls.target.lerp(c.t, k); } }
  if (S.mode === 'ae' && S.view === 'air' && !userCam && !tw) void 0;
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else controls.update();
  setLens(); const c = camera.position; if (S.mode !== 'wo') c.y = Math.max(S.mode === 'gr' ? 1 : 0.6, c.y); U.uAlt.value = S.mode === 'wo' ? 0 : c.y / 1000;
  const near = CP.visible ? 0.1 : clamp(c.distanceTo(controls.target) * 0.01, 0.05, 60); if (Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.updateProjectionMatrix(); }
}
const FOC = V(0, 0, 0);
function draw(now) {
  if (now > shadowT) { shadowT = now + (S.play ? 90 : 400); const fl = S.mode === 'fl', g = S.mode === 'gr'; FOC.copy(g ? V(0, 0, 0) : fl ? ACG.position : S.mode === 'pk' ? PARK : S.mode === 'ae' || S.mode === 'ty' ? SOCK.position : V(0, 0, 0)); const sz = g ? 26 : fl || S.mode === 'pk' ? 36 : 40; if (keyL.shadow.camera.right !== sz) { Object.assign(keyL.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz }); keyL.shadow.camera.updateProjectionMatrix(); keyL.shadow.normalBias = sz * 0.0012; }
    keyL.position.copy(FOC).addScaledVector(SUN, 120); keyL.target.position.copy(FOC); keyL.target.updateMatrixWorld(); shadeP.position.set(FOC.x, 0.012, FOC.z); shadeP.visible = FOC.y < 60; renderer.shadowMap.needsUpdate = true; }
  drawScene();
}
function ui(now) {
  if (now - lastUi > 180 || uiDirty) { lastUi = now; uiDirty = false; dynLabels(); const h = hudHtml(); if (hudTab._h !== h) { hudTab._h = h; hudTab.innerHTML = h; } setOut('#hudCap', CAP[S.mode] || ''); setOut('#tOut', tTxt()); if (document.activeElement !== tSl || S.play) tSl.value = S.t; updCall(); }
  { const w = hudW() + hudH(); if (Math.abs(w - hudLast) > 40 && !userCam) go(S.view); hudLast = w; }
  updLabels(); drawPanels(now);
}
let stopLoop = false, frames = 0;
function tick(now) { if (stopLoop) return; requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; step(dt, now); draw(now); ui(now); if (++frames === 2) $('#load').classList.add('done'); }
const hintOff = () => $('#hint').classList.add('gone'); setTimeout(hintOff, 6000); cv.addEventListener('pointerdown', () => { hintOff(); userCam = true; }); cv.addEventListener('wheel', () => { userCam = true; }, { passive: true });

/* ---------- Start ---------- */
drawTrack(); buildLessons(); setMode('st', 1700, 'ahead', true);
const TABM = { st: [['st'], () => ['st', 1200, 'ahead']], du: [['gr', 'ty', 'wo'], () => ['gr', 0, 'wide']], ae: [['ae', 'pk'], () => ['ae', HB.tPass(S.sev) - 600, 'gnd']], fl: [['fl'], () => ['fl', 0, 'chase']] };
Rahmen.init({ onTab: n => { S.tab = n; const m = TABM[n]; if (m && !m[0].includes(S.mode)) setMode(...m[1](), true); changed(); }, onLayout: resize });
resize(); go(S.view, true); syncUi(); stopLoop = !!window.HABOOB_STOP; if (!stopLoop) requestAnimationFrame(tick);
window.HABOOB = { S, HB, get FLT() { return FLT; }, go, act, setMode, openLesson, camera, controls, renderer, scene, LESSONS, lessonItems, LB, grains, VU, get ready() { return S.mode !== 'wo' || worldImg; },
  frame(t) { stopLoop = true; if (t !== undefined) S.t = t; const p = S.play; S.play = false; const now = performance.now(); if (tw) { camera.position.copy(tw.p1); controls.target.copy(tw.t1); tw = null; } step(0, now); if (t !== undefined && anchor()) go(S.view, true), step(0, now); shadowT = 0; draw(now); uiDirty = true; lastPanel = 0; ui(now); $('#load').classList.add('done'); S.play = p; return renderer.info.render.triangles; }, run(on) { stopLoop = !on; if (on) { last = performance.now(); requestAnimationFrame(tick); } } };
