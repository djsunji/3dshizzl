// Start: Teil wählen, Zeit, Kameras, Anzeigen (oben rechts, Bilder im Menü, Ereignisse), Bedienung, hell/dunkel, Bildschleife.

/* ---------- Teil und Zeit ---------- */
const iceFog = new T.Fog(0xc6cfd9, 6, 30);
themeHooks.push(d => iceFog.color.set(d ? '#2a3444' : '#c6cfd9'));
const runT = () => S.mode === 'ice' ? ICE_T : S.mode === 'fx' ? (fxRecompute(), FR.T) : S.mode === 'prot' ? PROT_T[S.prot] : (gndRecompute(), GP.T);
let uiDirty = true, lastPanel = 0;
function setMode(m, t, view) {
  S.mode = m || S.mode;
  const onAc = S.mode === 'fx' || (S.mode === 'prot' && ['wing', 'engine', 'elec'].includes(S.prot));
  GI.visible = S.mode === 'ice' || (S.mode === 'prot' && S.prot === 'boots');
  GF.visible = onAc; GG.visible = S.mode === 'gnd'; GC.visible = S.mode === 'prot' && S.prot === 'carb';
  if (S.mode === 'gnd') { if (GA.parent !== GPLANE) GPLANE.add(GA); GA.position.set(0, 2.25, 0); }
  else { if (GA.parent !== GF) GF.add(GA); GA.position.set(0, 0, 0); GPLANE.position.set(0, 0, 0); }
  // Teile anderer Abschnitte zurückstellen
  if (S.mode !== 'prot') { setCut(SLATS_L, false); setCut(NAC_L, false); GW.visible = GE.visible = GL.visible = false; wsOver.forEach(([a, b]) => { a.visible = b.visible = false; }); bootMesh.visible = bootChunks.visible = false; glowMat.opacity = 0; }
  // Tiefenauflösung: nahe Schnittebene je Szene (sonst flimmern Türen und Bodenmarkierungen)
  camera.near = (GI.visible || GC.visible) ? 0.01 : S.mode === 'gnd' ? 0.4 : 0.2; camera.updateProjectionMatrix(); controls.minDistance = (GI.visible || GC.visible) ? 0.12 : 1.2;
  WSNOW.visible = S.mode === 'gnd';
  if (S.mode !== 'fx') { sepPlace(0, 0, false); flowIM.visible = false; }
  if (S.mode === 'gnd' || (S.mode === 'prot' && S.prot !== 'wing')) acIce(0, 'rime');
  if (S.mode !== 'gnd') { sprayIM.visible = false; }
  hotIM.visible = false; hotE.visible = false;
  iceMeshI = null; cfgNow = ''; acIceKey = ''; sepKey = '';
  setSky(S.mode === 'ice' ? (S.cloud === 'frost' ? 'dawn' : 'cloud') : S.mode === 'gnd' ? (S.wx === 'frost' ? 'dawn' : 'snow') : S.mode === 'prot' && S.prot === 'carb' ? 'shop' : 'cloud');
  scene.fog = S.mode === 'ice' && S.cloud !== 'frost' ? iceFog : null;
  if (S.mode === 'fx') { frKey = ''; fxRecompute(); }
  if (S.mode === 'prot') { prKey = ''; protRun(); }
  if (S.mode === 'gnd') { gpKey = ''; gndRecompute(); }
  buildViews(); setTime(t || 0); placeAll(0); go(view || 'all', false);
  evBuilt = null; changed();
}
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }

/* ---------- Kameras ---------- */
const VIEWS = {
  ice: [['all', 'Overview', 'All'], ['nose', 'Leading edge', 'Nose'], ['side', 'Along the span', 'Side']],
  fx: [['all', 'Overview', 'All'], ['wing', 'Wing', 'Wing'], ['tail', 'Tailplane', 'Tail'], ['side', 'From the side', 'Side']],
  'prot-wing': [['all', 'Overview', 'All'], ['wing', 'Slats', 'Slats']],
  'prot-engine': [['all', 'Overview', 'All'], ['engine', 'Engine inlet', 'Inlet']],
  'prot-elec': [['all', 'Overview', 'All'], ['nose', 'Nose and probes', 'Probes'], ['ws', 'Windshield', 'Window']],
  'prot-boots': [['all', 'Overview', 'All'], ['nose', 'Leading edge', 'Nose'], ['side', 'Along the span', 'Side']],
  'prot-carb': [['all', 'Overview', 'All'], ['throat', 'Venturi', 'Venturi']],
  gnd: [['all', 'Overview', 'All'], ['wing', 'Wing', 'Wing'], ['follow', 'Behind the aircraft', 'Behind']],
};
const viewKey = () => S.mode === 'prot' ? 'prot-' + S.prot : S.mode;
function buildViews() {
  const key = viewKey(), L = VIEWS[key], seg = $('#camSeg'); if (seg._k === key) return; seg._k = key;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
function camPose(id) {
  const f = Math.max(phone() ? 1.35 : 1, 1.25 / Math.max(0.5, camera.aspect)), far = (t, p, up) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(f)), up });
  GA.updateMatrixWorld(true);
  const sec = S.mode === 'ice' || (S.mode === 'prot' && S.prot === 'boots');
  if (sec) {
    if (id === 'nose') return far(V(PX(0.02), 0.0, SPN / 2 - 0.55), V(PX(0) - 0.75, 0.32, SPN / 2 + 0.75));
    if (id === 'side') return far(V(PX(0.38), 0, 0), V(PX(0.3), 0.25, SPN / 2 + 3.6));
    return far(V(PX(0.24), 0.08, 0.55), V(PX(0) - 1.15, 0.54, 3.75)); // Profil etwas tiefer im Bild, unter der Tafel
  }
  if (S.mode === 'prot' && S.prot === 'carb') { if (id === 'throat') return far(V(0, 0.05, 0), V(0.35, 0.35, 1.5)); return far(V(0.3, -0.15, 0), V(1.4, 0.9, 4.4)); }
  if (S.mode === 'gnd') {
    const a = V(taxiX, 2, 0);
    if (id === 'wing') { const w = acW(EW[-1].pt(9, 0.4, 1)); return far(w, w.clone().add(V(-10, 12, -15))); }
    if (id === 'follow') return far(a.clone().add(V(-4, 1, 0)), a.clone().add(V(-48, 9, -16)));
    return far(a.clone().add(V(-2, 0, -4)), a.clone().add(V(34, 17, -44)));
  }
  if (S.mode === 'prot') {
    if (id === 'wing') { const w = acW(EW[-1].pt(11.6, 0.04, 1)); return far(w, w.clone().add(V(3.9, 6.8, -3.9))); }
    if (id === 'engine') { const w = acW(V(XLIP - 0.4, YLIP, ZL)); return far(w, w.clone().add(V(3.6, 1.6, -3.6))); }
    if (id === 'nose') { const w = acW(PROBES.pitot.p.clone().add(V(-0.35, 0.3, 0))); return far(w, w.clone().add(V(2.3, -1.5, -3.3))); }
    if (id === 'ws') { const w = acW(WS_C.clone()); return far(w, w.clone().add(V(3.6, 0.9, -3.0))); }
    return far(V(7, 0.5, -3), V(36, 6, -34)); // ganzes Flugzeug mit Nase (Sonden) im Bild
  }
  if (id === 'wing') { const w = acW(EW[-1].pt(9, 0.55, 1)); return far(w, w.clone().add(V(-9, 7, -7))); }
  if (id === 'tail') { const w = acW(EH[-1].pt(3.2, 0.3, 0)); return far(w, w.clone().add(V(6.5, -1.2, -6.5))); }
  if (id === 'side') return far(V(0, 1.5, 0), V(0, 3, -64));
  return far(V(-2, 0.5, -3), V(30, 13, -42));
}
let tw = null, trackX = 0, trackY = 0, gaPrev = null; const gaInv = new T.Matrix4();
function go(id, instant) {
  S.view = id; const c = camPose(id); trackX = taxiX; trackY = GPLANE.position.y;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  const up = c.up || V(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.up.copy(up); camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), u0: camera.up.clone(), p1: c.p, t1: c.t, u1: up, s: performance.now(), d: 1000 };
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad, mi) { return `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function hudHtml() {
  if (S.mode === 'ice') {
    const c = CLOUDS[S.cloud], k = iceNow, fr = S.cloud !== 'frost';
    return row('Outside air', degC(S.oat)) + row(fr ? 'Skin (kinetic heating)' : 'Skin (radiating)', degC(k.ts), k.ts <= 0) +
      (fr ? row('Droplets', c.d >= 1000 ? f1(c.d / 1000) + ' mm' : c.d + ' µm', 0, 1) + row('Liquid water', (Math.round(lwcAt(S.cloud, S.oat) * 100) / 100) + ' g/m³', 0, 1) : '') +
      row('Ice', k.k === 'none' ? 'none' : k.n, k.k !== 'none') + row('Growth', iceRateNow > 0 ? f1(iceRateNow) + ' mm/min' : '—', iceRateNow > 0, 1) + (fr ? row('Intensity (about)', intensity(iceRateNow), iceRateNow >= 1) : '') +
      (fr && k.k !== 'none' ? row('Freezes on impact', Math.round(freezeNow(k.ts) * 100) + ' % of a drop', 0, 1) : '');
  }
  if (S.mode === 'fx' && frLast) {
    const r = frLast;
    if (S.fx === 'stall') return row('Airspeed', fmt(r.kt) + ' kt') + row('Angle of attack', dg(r.al), r.stalled) + row('Critical angle', dg(WINGS[S.ice].as), 0, 1) + row('Stall speed', fmt(vStall(S.ice)) + ' kt', S.ice > 0, 1) + row('Stall warning', r.shaker ? 'SHAKER' : 'quiet', r.shaker) + row('Wing', r.stalled ? 'STALLED' : 'flying', r.stalled);
    if (S.fx === 'tail') return row('Airspeed', fmt(r.kt) + ' kt') + row('Flaps', FLAP_N[Math.round(r.f)]) + row('Tail angle of attack', dg(r.at), r.at < r.lim + 1) + row('Tail stalls at', dg(r.lim), 0, 1) + row('Tailplane', r.tstall ? 'STALLED' : 'down-force', r.tstall);
    return row('Airspeed', fmt(r.kt) + ' kt', r.kt < 205) + row('Ice', r.k < 0.05 ? 'none' : r.k < 0.6 ? 'light' : r.k < 1.3 ? 'moderate' : 'severe', r.k > 0.6) + row('Drag', '+' + Math.round(Math.max(0, r.drag)) + ' %', r.drag > 10) + row('Angle of attack', dg(r.al), 0, 1) + row('Ice mass, about', fmt(r.mass) + ' kg', 0, 1);
  }
  if (S.mode === 'prot' && prLast) {
    const r = prLast, on = S.on;
    if (S.prot === 'wing') return row('Wing anti-ice', on ? (S.t >= 2 ? 'ON' : 'off') : 'OFF', !on) + row('Slat skin', degC(r.a)) + row('Ice on slats', r.b > 0.1 ? f1(r.b) + ' mm' : 'none', r.b > 0.1) + row('Thrust available', on && S.t >= 2 ? 'reduced' : 'full', 0, 1);
    if (S.prot === 'engine') return row('Engine anti-ice', on ? (S.t >= 2 ? 'ON' : 'off') : 'OFF', !on) + row('Inlet lip', degC(r.a)) + row('Ice on lip', r.b > 0.1 ? f1(r.b) + ' mm' : 'none', r.b > 0.1) + row('Fan', !on && S.t > 16 ? 'ice ingested' : 'clean', !on && S.t > 16);
    if (S.prot === 'elec') return row('Probe heat', on ? 'ON' : 'OFF', !on) + row('Detector frequency', f1(r.a) + ' %', r.x.det) + row('Ice signal', r.x.det ? 'ICE' : '—', r.x.det) + row('Indicated airspeed', fmt(r.b) + ' kt', r.b < 240);
    if (S.prot === 'boots') return row('Boots', on ? 'cycling' : 'OFF', !on) + row('Tubes', r.a > 5 ? 'inflated' : on ? 'suction' : 'flat', r.a > 5) + row('Ice on boots', f1(r.b * 1.4) + ' mm', r.b > 6);
    return row('OAT / dew point', '+12 / +10 °C', 0, 1) + row('Carb heat', r.x.heat ? 'ON' : 'off', r.x.heat) + row('Venturi air', r.x.heat ? '+18 °C' : '−8 °C', !r.x.heat) + row('Rpm', fmt(r.a), r.a < 2200) + row('Ice', r.b < 0.05 ? 'none' : r.b < 0.5 ? 'forming' : 'blocking', r.b > 0.2);
  }
  if (S.mode === 'gnd' && GP && gLast) {
    const g = gLast, p = GP, rem = p.hotA - g.m, tk = g.ph === 'takeoff' ? takeoffAt(g.u) : null;
    return row('Weather', WX[S.wx]) + row('Clock', 'min ' + Math.floor(g.m), 0, 1) + row('Holdover time', p.hot[0] === p.hot[1] ? hhmm(p.hot[0]) : hhmm(p.hot[0]) + ' – ' + hhmm(p.hot[1])) +
      row('HOT running since', g.m >= p.h0 ? 'min ' + p.h0 : '—', 0, 1) + row('Status', g.m < p.h0 ? 'treatment' : g.m <= p.hotA ? 'protected' : g.m <= p.hotB ? 'check needed' : 'EXCEEDED', g.m > p.hotA) + (tk ? row('Speed', fmt(tk.kt) + ' kt') : '');
  }
  return '';
}

/* ---------- Bilder im Menü ---------- */
function chartBase(cv) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const cs = getComputedStyle(document.documentElement); return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
// Eisart nach Temperatur und Tropfengrösse
function drawMap() {
  const cvs = $('#mapCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height;
  if (S.cloud === 'fzra' || S.cloud === 'fzdz') return drawProfile(cvs, g, ink, muted, grid, W, H);
  if (S.cloud === 'frost') return drawFrostMap(g, ink, muted, grid, W, H);
  const L = 62, R = 16, Tp = 16, B = 48, X = t => L + (t + 45) / 50 * (W - L - R), Y = ld => Tp + (1 - (ld - 1) / 2.4) * (H - Tp - B);
  const COL = { clear: 'rgba(80,170,255,.42)', mixed: 'rgba(40,150,170,.32)', rime: 'rgba(160,170,185,.32)', none: 'rgba(0,0,0,0)' };
  for (let i = 0; i < 100; i++) for (let j = 0; j < 60; j++) {
    const t = -45 + (i + 0.5) / 100 * 50, ld = 1 + (j + 0.5) / 60 * 2.4, d = Math.pow(10, ld), cl = d > 100 ? 'fzdz' : d > 22 ? 'cu' : 'st';
    const k = iceType(cl, t, S.kt).k; g.fillStyle = COL[k] || COL.none; g.fillRect(X(t - 0.25), Y(ld + 0.04), (W - L - R) / 100 + 0.6, (H - Tp - B) / 60 + 0.6);
  }
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  for (let t = -40; t <= 0; t += 10) { g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), H - B); g.stroke(); g.fillText((t < 0 ? '−' : '') + Math.abs(t) + ' °C', X(t), H - B + 18); }
  g.textAlign = 'right'; [[10, '10 µm'], [100, '100 µm'], [1000, '1 mm']].forEach(([d, s]) => { const y = Y(Math.log10(d)); g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke(); g.fillText(s, L - 6, y + 4); });
  g.fillStyle = muted; g.textAlign = 'center'; g.fillText('Outside air temperature', (L + W - R) / 2, H - 8);
  g.save(); g.translate(14, (Tp + H - B) / 2); g.rotate(-Math.PI / 2); g.fillText('Droplet size', 0, 0); g.restore();
  g.font = `700 14px ${FONT}`; g.fillStyle = ink; g.textAlign = 'center';
  [['Rime', -30, 1.15], ['Mixed', -15, 1.5], ['Clear', -5, 2.2], ['No ice', -43, 2.9]].forEach(([s, t, ld]) => g.fillText(s, X(t), Y(ld)));
  const d = CLOUDS[S.cloud].d, x = X(clamp(S.oat, -45, 5)), y = Y(Math.log10(Math.max(10, d)));
  g.fillStyle = '#d6246e'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.stroke(); g.fill();
  g.fillStyle = ink; g.font = `700 13px ${FONT}`; g.textAlign = x > W - 140 ? 'right' : 'left'; g.fillText(CLOUDS[S.cloud].n, x + (x > W - 140 ? -14 : 14), y - 10);
}
// Temperatur über der Höhe bei gefrierendem Regen: warme Schicht über kalter Luft
function drawProfile(cvs, g, ink, muted, grid, W, H) {
  const L = 62, R = 16, Tp = 14, B = 42, X = t => L + (t + 12) / 20 * (W - L - R), Y = ft => H - B - ft / 10000 * (H - Tp - B);
  const prof = [[0, S.oat + 1], [1500, S.oat], [3200, S.oat - 0.5], [4500, 3], [6000, 2.5], [7500, -1], [10000, -8]];
  g.fillStyle = 'rgba(224,54,75,.10)'; g.fillRect(X(0), Tp, X(8) - X(0), H - Tp - B);
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  for (let t = -10; t <= 8; t += 5) { g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), H - B); g.stroke(); g.fillText((t < 0 ? '−' : t > 0 ? '+' : '') + Math.abs(t) + ' °C', X(t), H - B + 18); }
  g.textAlign = 'right'; for (let f = 0; f <= 10000; f += 2000) { g.beginPath(); g.moveTo(L, Y(f)); g.lineTo(W - R, Y(f)); g.stroke(); g.fillText(fmt(f) + ' ft', L - 6, Y(f) + 4); }
  g.strokeStyle = '#d6246e'; g.lineWidth = 3.4; g.beginPath(); prof.forEach(([f, t], i) => i ? g.lineTo(X(t), Y(f)) : g.moveTo(X(t), Y(f))); g.stroke();
  g.strokeStyle = muted; g.setLineDash([6, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), Tp); g.lineTo(X(0), H - B); g.stroke(); g.setLineDash([]);
  g.font = `700 13px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#c8282c'; g.fillText('Warm layer: rain', X(3.3), Y(5300));
  g.fillStyle = '#1d6fe0'; g.fillText(S.cloud === 'fzra' ? 'Freezing rain' : 'Freezing drizzle', X(-11.5), Y(900)); g.fillText('below 0 °C', X(-11.5), Y(400));
  // Flugzeug in der kalten Schicht, Pfeil nach oben in die warme Luft
  const ax = X(S.oat - 0.2), ay = Y(2200); g.fillStyle = ink; g.beginPath(); g.moveTo(ax + 16, ay); g.lineTo(ax - 12, ay - 6); g.lineTo(ax - 12, ay + 6); g.fill();
  g.strokeStyle = '#16a34a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ax, ay - 12); g.lineTo(ax + 40, Y(4300)); g.stroke();
  g.fillStyle = '#16a34a'; g.font = `600 12px ${FONT}`; g.fillText('climb into the warm air', ax + 44, Y(4300) + 4);
  g.fillStyle = muted; g.textAlign = 'center'; g.font = `500 12px ${FONT}`; g.fillText('Temperature (typical profile ahead of a warm front)', (L + W - R) / 2, H - 6);
}
function drawFrostMap(g, ink, muted, grid, W, H) {
  const L = 62, R = 16, Tp = 18, B = 46, X = t => L + (t + 8) / 16 * (W - L - R), Y = v => H - B - v * (H - Tp - B);
  g.strokeStyle = grid; g.font = `500 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  for (let t = -8; t <= 8; t += 2) { g.beginPath(); g.moveTo(X(t), Tp); g.lineTo(X(t), H - B); g.stroke(); g.fillText((t < 0 ? '−' : t > 0 ? '+' : '') + Math.abs(t) + ' °C', X(t), H - B + 18); }
  const bar = (y, t0, t1, c, s) => { g.fillStyle = c; g.fillRect(X(t0), y - 16, X(t1) - X(t0), 32); g.fillStyle = ink; g.textAlign = 'left'; g.font = `700 13px ${FONT}`; g.fillText(s, X(t0) + 8, y + 5); };
  bar(Y(0.75), -8, S.oat, 'rgba(242,165,22,.35)', 'Air ' + degC(S.oat));
  bar(Y(0.4), -8, S.oat - 3, (S.oat - 3) <= 0 ? 'rgba(80,170,255,.45)' : 'rgba(22,163,74,.3)', 'Skin ' + degC(S.oat - 3) + ((S.oat - 3) <= 0 ? ': frost' : ': dew'));
  g.strokeStyle = '#d6246e'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(X(0), Tp); g.lineTo(X(0), H - B); g.stroke(); g.setLineDash([]);
  g.fillStyle = muted; g.textAlign = 'center'; g.fillText('On a clear night the skin radiates and gets colder than the air', (L + W - R) / 2, H - 8);
}
function tCurve(cvs, Tt, lanes, mark, unit) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 62, R = 14, lh = (H - 30) / lanes.length, X = t => L + t / Tt * (W - L - R);
  g.font = `600 13px ${FONT}`;
  lanes.forEach((ln, i) => {
    const y0 = 10 + i * lh, y1 = y0 + lh - 20, Y = v => y1 - (clamp(v, ln.lo, ln.hi) - ln.lo) / (ln.hi - ln.lo) * (y1 - y0 - 18);
    g.fillStyle = muted; g.textAlign = 'left'; g.fillText(ln.n, L, y0 + 10);
    if (ln.band) { g.fillStyle = ln.band.c; const a = Y(ln.band.hi), b = Y(ln.band.lo); g.fillRect(L, Math.min(a, b), W - L - R, Math.abs(b - a)); }
    g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); for (const v of ln.ticks) { g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); } g.stroke();
    g.textAlign = 'right'; g.font = `500 11px ${FONT}`; g.fillStyle = muted; for (const v of ln.ticks) g.fillText(ln.f ? ln.f(v) : fmt(v), L - 6, Y(v) + 4); g.font = `600 13px ${FONT}`;
    for (const s of ln.series) { g.strokeStyle = s.c; g.lineWidth = s.w || 2.6; g.setLineDash(s.dash || []); g.beginPath(); let st = false; s.pts.forEach(([t, v]) => { const x = X(t), y = Y(v); st ? g.lineTo(x, y) : g.moveTo(x, y); st = true; }); g.stroke(); g.setLineDash([]); }
  });
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(mark), 6); g.lineTo(X(mark), H - 26); g.stroke();
  g.fillStyle = muted; g.textAlign = 'center'; g.font = `500 11px ${FONT}`; for (let t = 0; t <= Tt; t += 5) g.fillText(t + ' s', X(t), H - 8);
}
// Auftriebskurven sauber, leicht und schwer vereist
function drawCl() {
  const cvs = $('#clCv');
  if (S.fx === 'tail') {
    const R = FR.R.filter((r, i) => i % 3 === 0);
    return tCurve(cvs, FR.T, [{ n: 'Tailplane angle of attack (negative = pushing down)', lo: -18, hi: 2, ticks: [-15, -10, -5, 0], f: v => v + '°', band: { lo: -18, hi: TAIL_LIM[S.ice], c: 'rgba(224,54,75,.12)' }, series: [{ c: '#e0364b', w: 1.6, dash: [6, 5], pts: [[0, TAIL_LIM[S.ice]], [FR.T, TAIL_LIM[S.ice]]] }, { c: '#1d6fe0', pts: R.map(r => [r.t, r.at]) }] },
      { n: 'Flap setting', lo: 0, hi: 3, ticks: [0, 1, 2, 3], f: v => FLAP_N[v], series: [{ c: '#16a34a', pts: R.map(r => [r.t, r.f]) }] }], S.t);
  }
  if (S.fx === 'drag') {
    const R = FR.R.filter((r, i) => i % 3 === 0);
    return tCurve(cvs, FR.T, [{ n: 'Drag compared with the clean aircraft', lo: 0, hi: 50, ticks: [0, 20, 40], f: v => '+' + v + ' %', series: [{ c: '#e0364b', pts: R.map(r => [r.t, Math.max(0, r.drag)]) }] },
      { n: 'Airspeed with the same thrust', lo: 180, hi: 215, ticks: [180, 190, 200, 210], f: v => v + ' kt', series: [{ c: '#1d6fe0', pts: R.map(r => [r.t, r.kt]) }] }], S.t);
  }
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 52, Rr = 14, Tp = 14, B = 40, X = a => L + (a + 2) / 22 * (W - L - Rr), Y = c => H - B - c / 1.8 * (H - Tp - B);
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  for (let a = 0; a <= 20; a += 5) { g.beginPath(); g.moveTo(X(a), Tp); g.lineTo(X(a), H - B); g.stroke(); g.fillText(a + '°', X(a), H - B + 17); }
  g.textAlign = 'right'; for (let c = 0; c <= 1.6; c += 0.4) { g.beginPath(); g.moveTo(L, Y(c)); g.lineTo(W - Rr, Y(c)); g.stroke(); g.fillText(c.toFixed(1), L - 6, Y(c) + 4); }
  g.textAlign = 'center'; g.fillText('Angle of attack', (L + W - Rr) / 2, H - 6);
  // Überziehwarnung
  g.strokeStyle = '#f2a516'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(X(SHAKER), Tp); g.lineTo(X(SHAKER), H - B); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#c47f00'; g.textAlign = 'left'; g.font = `600 12px ${FONT}`; g.fillText('Stall warning', X(SHAKER) + 5, Tp + 12);
  const cols = ['#1d6fe0', '#7c3aed', '#e0364b'], names = ['Clean', 'Light ice', 'Severe ice'];
  for (let i = 0; i < 3; i++) { g.strokeStyle = cols[i]; g.lineWidth = i === S.ice ? 3.6 : 1.8; g.globalAlpha = i === S.ice ? 1 : 0.55; g.beginPath(); for (let a = -2; a <= 19; a += 0.1) { const x = X(a), y = Y(Math.max(0, clOf(i, a))); a > -2 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); const w = WINGS[i]; g.fillStyle = cols[i]; g.beginPath(); g.arc(X(w.as), Y(clMax(i)), 4.5, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  if (frLast) { const x = X(clamp(frLast.al, -2, 20)), y = Y(Math.max(0, clOf(S.ice, frLast.al))); g.fillStyle = ink; g.strokeStyle = TH === THEME.dark ? '#0b1426' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.stroke(); g.fill(); }
}
function drawProt() {
  const R = PRUN.R.filter((r, i) => i % 3 === 0), T2 = PRUN.T, cvs = $('#protCv');
  const L = {
    wing: [{ n: 'Slat skin temperature', lo: -10, hi: 45, ticks: [0, 20, 40], f: v => v + ' °C', series: [{ c: '#ff6a2a', pts: R.map(r => [r.t, r.a]) }] }, { n: 'Ice on the slats', lo: 0, hi: 26, ticks: [0, 10, 20], f: v => v + ' mm', series: [{ c: '#5a6b80', pts: R.map(r => [r.t, r.b]) }] }],
    engine: [{ n: 'Inlet lip temperature', lo: -10, hi: 80, ticks: [0, 40, 80], f: v => v + ' °C', series: [{ c: '#ff6a2a', pts: R.map(r => [r.t, r.a]) }] }, { n: 'Ice on the lip', lo: 0, hi: 20, ticks: [0, 10, 20], f: v => v + ' mm', series: [{ c: '#5a6b80', pts: R.map(r => [r.t, r.b]) }] }],
    elec: [{ n: 'Ice detector: frequency', lo: 98.8, hi: 100.2, ticks: [99, 100], f: v => v === 100 ? 'natural' : 'threshold', band: { lo: 98.8, hi: 99.05, c: 'rgba(124,58,237,.14)' }, series: [{ c: '#7c3aed', pts: PRUN.R.map(r => [r.t, r.a]) }] }, { n: 'Indicated airspeed', lo: 0, hi: 280, ticks: [0, 100, 200], f: v => v + ' kt', series: [{ c: '#1d6fe0', pts: R.map(r => [r.t, r.b]) }] }],
    boots: [{ n: 'Boot pressure (minus = suction)', lo: -5, hi: 20, ticks: [0, 10, 20], f: v => v + ' psi', series: [{ c: '#26303f', pts: PRUN.R.map(r => [r.t, r.a]) }] }, { n: 'Ice on the boots', lo: 0, hi: 34, ticks: [0, 10, 20, 30], f: v => v + ' mm', series: [{ c: '#5a6b80', pts: R.map(r => [r.t, r.b * 1.4]) }] }],
    carb: [{ n: 'Engine rpm', lo: 1700, hi: 2400, ticks: [1800, 2000, 2200, 2400], series: [{ c: '#1d6fe0', pts: R.map(r => [r.t, r.a]) }] }, { n: 'Ice in the carburettor', lo: 0, hi: 1.6, ticks: [0, 1], f: v => v ? 'much' : 'none', series: [{ c: '#5a6b80', pts: R.map(r => [r.t, r.b]) }] }],
  }[S.prot];
  tCurve(cvs, T2, L, S.t);
}
// Vergaservereisung: Gefahr nach Temperatur und Taupunkt (vereinfacht nach der Karte der UK CAA)
const hudCv = $('#hudCv');
function drawCarbRisk() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height, dark = TH === THEME.dark;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const L = 26, R = 6, Tp = 6, B = 18, X = t => L + (t + 10) / 45 * (W - L - R), Y = d => H - B - (d + 15) / 45 * (H - Tp - B);
  for (let i = 0; i < 45; i++) for (let j = 0; j < 30; j++) {
    const t = -10 + i + 0.5, d = -15 + (j + 0.5) * 1.5; if (d > t) continue;
    const rh = Math.exp(17.6 * d / (243 + d) - 17.6 * t / (243 + t)), bell = Math.exp(-Math.pow((t - 12) / 14, 2));
    const k = clamp((rh - 0.35) / 0.6, 0, 1) * (0.35 + 0.65 * bell) * (t > 32 || t < -12 ? 0 : 1);
    g.fillStyle = k > 0.7 ? 'rgba(224,54,75,.75)' : k > 0.45 ? 'rgba(242,120,40,.6)' : k > 0.2 ? 'rgba(242,190,40,.5)' : 'rgba(120,140,160,.12)';
    g.fillRect(X(t - 0.5), Y(d + 0.75), (W - L - R) / 45 + 0.5, (H - Tp - B) / 30 + 0.5);
  }
  g.strokeStyle = dark ? '#8fa0bc' : '#5a6b80'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(-10), Y(-10)); g.lineTo(X(30), Y(30)); g.stroke();
  g.fillStyle = dark ? '#a8b6ca' : '#5a6b80'; g.font = `500 9px ${FONT}`; g.textAlign = 'center'; [-10, 0, 10, 20, 30].forEach(t => g.fillText(t + '°', X(t), H - 6));
  g.save(); g.translate(9, (Tp + H - B) / 2); g.rotate(-Math.PI / 2); g.fillText('dew point', 0, 0); g.restore();
  g.fillStyle = dark ? '#eaf1fb' : '#0e1b2c'; g.beginPath(); g.arc(X(12), Y(10), 4.5, 0, TAU); g.fill();
  g.textAlign = 'left'; g.font = `600 9px ${FONT}`; g.fillText('serious icing', X(-8), Y(24));
}

/* ---------- Holdover: Zeitleiste und Tabelle ---------- */
function drawHot() {
  const cvs = $('#hotCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, p = GP, L = 16, R = 16;
  const max = Math.max(p.to + 15, Math.min(p.hotB + 10, 140), 60), X = m => L + m / max * (W - L - R);
  const bar = (y, a, b, c, s, dark) => { if (b <= a) return; g.fillStyle = c; g.fillRect(X(a), y, Math.max(2, X(Math.min(b, max)) - X(a)), 30); g.fillStyle = dark ? '#fff' : ink; g.font = `700 12.5px ${FONT}`; g.textAlign = 'left'; if (X(Math.min(b, max)) - X(a) > 70) g.fillText(s, X(a) + 6, y + 20); };
  bar(20, p.step1[0], p.step1[1], C.t1, S.proc === 'two' ? 'De-ice' : 'Type I', 1); if (p.step2) bar(20, p.step2[0], p.step2[1], C.t4, 'IV', 1);
  // HOT: grün bis zum unteren Wert, gelb bis zum oberen, danach rot
  bar(66, p.h0, p.hotA, 'rgba(22,163,74,.75)', 'Protected', 1); bar(66, p.hotA, p.hotB, 'rgba(242,165,22,.8)', 'Light precip. only', 0); bar(66, p.hotB, max, 'rgba(224,54,75,.55)', 'Exceeded', 1);
  g.font = `600 12px ${FONT}`; g.fillStyle = muted; g.textAlign = 'left'; g.fillText('Treatment', L, 14); g.fillText('Holdover time from min ' + p.h0, L, 60);
  // Startzeit und jetzt
  const xt = X(p.to); g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(xt, 14); g.lineTo(xt, 128); g.stroke();
  g.fillStyle = ink; g.textAlign = xt > W - 120 ? 'right' : 'left'; g.font = `700 13px ${FONT}`; g.fillText('Take-off min ' + p.to, xt + (xt > W - 120 ? -6 : 6), 140);
  if (gLast) { const xn = X(gLast.m); g.fillStyle = '#d6246e'; g.beginPath(); g.moveTo(xn, 104); g.lineTo(xn - 8, 116); g.lineTo(xn + 8, 116); g.fill(); }
  g.strokeStyle = grid; g.lineWidth = 1; g.font = `500 11px ${FONT}`; g.fillStyle = muted; g.textAlign = 'center';
  const st = max > 100 ? 20 : 10; for (let m = 0; m <= max; m += st) { g.beginPath(); g.moveTo(X(m), 172); g.lineTo(X(m), 178); g.stroke(); g.fillText(m, X(m), 192); }
  g.fillText('Minutes from the start of de-icing', W / 2, 212);
  g.font = `700 13px ${FONT}`; g.fillStyle = p.st === 'ok' ? '#16a34a' : p.st === 'check' ? '#c47f00' : '#e0364b'; g.textAlign = 'left';
  g.fillText(p.st === 'ok' ? 'Take-off within the holdover time' : p.st === 'check' ? 'Within the range: only if the precipitation is light' : 'Holdover time exceeded: treat again', L, H - 14);
}
function buildHotTbl() {
  const b = S.band, rows = Object.keys(WX).map(k => `<tr class="${k === S.wx ? 'on' : ''}"><td>${WX[k]}</td><td>${fmtHot(HOT.one[b][k])}</td><td>${fmtHot(HOT.two[b][k])}</td></tr>`).join('');
  $('#hotTbl').innerHTML = `<tr><th>${b === 'a' ? '−3 °C and above' : 'Below −3 to −6 °C'}</th><th>Type I</th><th>Type IV 100/0</th></tr>` + rows;
}
const fmtHot = h => h[0] === h[1] ? hhmm(h[0]) : h[0] + '–' + h[1] + ' min';

/* ---------- Ereignisse ---------- */
let evBuilt = null;
function evList(el, E) {
  el.innerHTML = E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${Math.round(e.t)} s</span><b>${e.b}</b><small>${e.s || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }
function fxEvents() {
  if (S.fx === 'stall') {
    const E = [{ t: 0, b: 'Level flight, 230 kt', s: 'Thrust at idle: the aircraft slows by 2 kt per second, the angle of attack rises.' }];
    for (const [t, k] of FR.ev) E.push(k === 'shaker' ? { t, b: 'Stick shaker', s: 'Warning at ' + SHAKER + '° angle of attack: push and add power.' } : k === 'stall' ? { t, b: 'Stall before any warning', s: 'The iced wing stalls at ' + WINGS[S.ice].as + '°: the flow separates, the wing drops.' } : k === 'push' ? { t, b: 'Recovery: push', s: 'Reduce the angle of attack first, then power.' } : { t, b: 'Flow attached again', s: '' });
    return E;
  }
  if (S.fx === 'tail') {
    const E = [{ t: 0, b: 'Approach, flaps 0, 190 kt', s: 'The tailplane pushes down at a negative angle of attack.' }, { t: 6, b: 'Flaps 2', s: 'More downwash on the tail.' }, { t: 14, b: 'Flaps 4', s: '' }, { t: 22, b: 'Flaps full', s: 'Most downwash: the tail angle is most negative.' }];
    const ts = FR.ev.find(e => e[1] === 'tailstall'), fu = FR.ev.find(e => e[1] === 'flapsup');
    if (ts) E.push({ t: ts[0], b: 'Tailplane stall', s: 'Down-force lost: the nose pitches down sharply.' });
    if (fu) E.push({ t: fu[0], b: 'Pull, flaps back to 4', s: 'Less downwash: the tail flies again. Power with care.' });
    if (!ts) E.push({ t: 24, b: 'Tailplane holds', s: S.ice ? 'Light ice: still a little margin.' : 'Clean: plenty of margin.' });
    return E.sort((a, b) => a.t - b.t);
  }
  return [{ t: 0, b: 'Holding in cloud at 210 kt', s: 'Same thrust all the time.' }, { t: 6, b: 'Ice building', s: 'Every leading edge collects ice.' }, { t: 24, b: S.ice ? 'Slower, higher angle of attack' : 'No change', s: S.ice ? 'More drag: the speed has fallen. More thrust is needed; leave icing.' : 'Clean aircraft.' }];
}
function gndEvents() {
  const p = GP, two = S.proc === 'two', E = [];
  const segT = ph => (GP.seg.find(s => s[4] === ph) || [0])[0];
  E.push({ t: 0, b: S.wx === 'frost' ? 'Frost on the wings' : 'Snow on the wings', s: 'Contaminated: no take-off (clean aircraft concept).' });
  E.push({ t: segT('step1'), b: two ? 'Step 1: de-icing, hot Type I' : 'One-step: hot Type I', s: two ? 'Removes snow and ice. Both wings alike.' : 'Cleans and protects in one go. Holdover time starts now.' });
  if (two) E.push({ t: segT('step2'), b: 'Step 2: anti-icing, Type IV', s: 'Before step 1 can freeze. The holdover time starts now (min ' + p.h0 + ').' });
  E.push({ t: segT('wait'), b: 'Anti-icing code to the crew', s: (two ? 'Type IV 100/0' : 'Type I') + ', start min ' + p.h0 + ', post-treatment check done. Taxi and wait.' });
  E.push({ t: segT('check'), b: p.st === 'ok' ? 'Holding point: within HOT' : p.st === 'check' ? 'Holding point: in the HOT range' : 'Holding point: HOT exceeded', s: p.st === 'ok' ? 'Commander checks the wings from inside: clean.' : p.st === 'check' ? 'Valid only in light precipitation: check the wings carefully.' : 'No take-off: return for a new treatment or an outside check.' });
  if (p.st !== 'out') E.push({ t: segT('takeoff'), b: 'Take-off', s: 'The thickened fluid flows off before rotation at ' + VR + ' kt.' });
  return E;
}

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.mode === 'ice' && S.flow) { const k = iceNow; if (k.k === 'none' && k.why) c = { k: 'blue', s: 'No icing', b: k.n }; else if (iceNow.sld && S.heat && iceMm > 1) c = { k: 'red', s: 'SLD', b: 'Ice ridge behind the protected area' }; else if (iceRateNow >= 3) c = { k: 'red', s: 'Icing', b: 'Severe: leave at once' }; }
  if (S.mode === 'fx' && frLast) { const r = frLast; if (S.fx === 'stall') { if (r.stalled) c = { k: 'red', s: 'Stall', b: r.shaker && FR.ev[0] && FR.ev[0][1] === 'stall' ? 'Stalled before the warning' : 'Wing stalled' }; else if (r.shaker) c = { k: 'amber', s: 'Stall warning', b: 'Stick shaker' }; }
    if (S.fx === 'tail' && r.tstall) c = { k: 'red', s: 'Tailplane stall', b: 'Nose down: pull, flaps up one step' }; }
  if (S.mode === 'prot' && prLast) { const r = prLast;
    if (S.prot === 'elec' && r.x.det) c = { k: 'blue', s: 'Ice detector', b: 'ICE: probe heats itself free' };
    if (S.prot === 'elec' && !S.on && S.t > 13) c = { k: 'red', s: 'Pitot blocked', b: 'Airspeed unreliable' };
    if (S.prot === 'wing' && !S.on && S.t > 12) c = { k: 'amber', s: 'Caution', b: 'ICE DETECTED' };
    if (S.prot === 'engine' && !S.on && S.t > 16 && S.t < 20) c = { k: 'red', s: 'Engine', b: 'Ice ingested: vibration' };
    if (S.prot === 'boots' && r.a > 5) c = { k: 'blue', s: 'De-ice boots', b: 'Tubes inflated: ice cracks' };
    if (S.prot === 'carb') c = r.x.heat ? { k: 'blue', s: 'Carb heat', b: S.t < 17 ? 'Rpm drops first' : 'Ice melting, rpm rising' } : r.a < 2200 ? { k: 'amber', s: 'Carburettor', b: 'Rpm falling: carb ice' } : null; }
  if (S.mode === 'gnd' && gLast) { const g = gLast, p = GP;
    if (g.ph === 'check' || g.ph === 'takeoff') c = p.st === 'ok' ? { k: 'green', s: 'Holdover time', b: 'Within HOT: take-off' } : p.st === 'check' ? { k: 'amber', s: 'Holdover time', b: 'Only if the snow is light' } : { k: 'red', s: 'Holdover time', b: 'EXCEEDED: no take-off' };
    else if (g.ph === 'before') c = { k: 'red', s: 'Contaminated', b: 'No take-off' }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Bedienung ---------- */
const sw = (id, k, fn) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; if (fn) fn(); changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow');
$('#heatBtn').addEventListener('change', e => act('heat:' + (e.target.checked ? 1 : 0)));
$('#protBtn').addEventListener('change', e => act('on:' + (e.target.checked ? 1 : 0)));
$$('#cloudSeg [data-c]').forEach(b => b.addEventListener('click', () => act('cloud:' + b.dataset.c)));
$$('#fxSeg [data-f]').forEach(b => b.addEventListener('click', () => act('fx:' + b.dataset.f)));
$$('#iceSeg [data-i]').forEach(b => b.addEventListener('click', () => act('ice:' + b.dataset.i)));
$$('#protSeg [data-p]').forEach(b => b.addEventListener('click', () => act('prot:' + b.dataset.p)));
$$('#wxSeg [data-w]').forEach(b => b.addEventListener('click', () => act('wx:' + b.dataset.w)));
$$('#oatSeg [data-o]').forEach(b => b.addEventListener('click', () => act('band:' + b.dataset.o)));
$$('#procSeg [data-q]').forEach(b => b.addEventListener('click', () => act('proc:' + b.dataset.q)));
$('#oatSl').addEventListener('input', e => { S.oat = +e.target.value; if (S.mode !== 'ice') setMode('ice', 0, 'all'); iceMeshI = null; changed(); syncUi(); });
$('#tasSl').addEventListener('input', e => { S.kt = +e.target.value; if (S.mode !== 'ice') setMode('ice', 0, 'all'); iceMeshI = null; changed(); syncUi(); });
$('#toSl').addEventListener('input', e => { S.toMin = +e.target.value; if (S.mode !== 'gnd') setMode('gnd', 0, 'all'); else { gndRecompute(); S.t = Math.min(S.t, runT()); } evBuilt = null; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
const timeTxt = () => S.mode === 'ice' ? f1(S.t * ICE_MIN_PER_S).replace('.0', '') + ' min' : S.mode === 'gnd' && gLast ? 'min ' + Math.floor(gLast.m) : Math.floor(S.t + 1e-6) + ' s';
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#heatBtn').checked = S.heat; $('#protBtn').checked = S.on;
  $$('#cloudSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cloud));
  $$('#fxSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.fx));
  $$('#iceSeg [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.ice));
  $$('#protSeg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.prot));
  $$('#wxSeg [data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === S.wx));
  $$('#oatSeg [data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === S.band));
  $$('#procSeg [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === S.proc));
  $('#oatSl').min = S.cloud === 'frost' ? -10 : -45; $('#oatSl').max = S.cloud === 'frost' ? 8 : 5;
  $('#oatSl').value = S.oat; setOut('#oatOut', degC(S.oat)); $('#tasSl').value = S.kt; setOut('#tasOut', S.kt + ' kt · skin +' + f1(Math.pow(S.kt / 100, 2)) + ' °C');
  $('#tasBox').hidden = S.cloud === 'frost'; $('#heatBox').hidden = S.cloud === 'frost';
  setOut('#mapH', S.cloud === 'fzra' || S.cloud === 'fzdz' ? 'Where freezing rain forms' : S.cloud === 'frost' ? 'Why frost forms' : 'Which ice?');
  setOut('#mapCap', S.cloud === 'frost' ? 'The skin is about 3 °C colder than the air: below 0 °C water vapour turns into frost, above it into dew.' : iceNow.why || (iceNow.k === 'none' ? '' : `${iceNow.n} at ${degC(S.oat)} with ${CLOUDS[S.cloud].d >= 1000 ? f1(CLOUDS[S.cloud].d / 1000) + ' mm' : CLOUDS[S.cloud].d + ' µm'} drops. The point marks the cloud you chose.`));
  setOut('#clH', S.fx === 'stall' ? 'Lift and angle of attack' : S.fx === 'tail' ? 'Tailplane angle and flaps' : 'Drag and airspeed');
  $('#clLeg').innerHTML = S.fx === 'stall' ? '<span><i style="--c:#1d6fe0"></i>Clean</span><span><i style="--c:#7c3aed"></i>Light ice</span><span><i style="--c:#e0364b"></i>Severe ice</span><span><i class="th" style="--c:#f2a516"></i>Stall warning</span>' : S.fx === 'tail' ? '<span><i style="--c:#1d6fe0"></i>Tail angle of attack</span><span><i class="th" style="--c:#e0364b"></i>Tail stalls (with this ice)</span>' : '';
  const PI = PROT_INFO[S.prot]; setOut('#protSwT', PI.sw[0]); setOut('#protSwS', PI.sw[1]); setOut('#protH', PI.h); setOut('#protCap', PI.cap(S.on));
  $('#toSl').value = S.toMin; setOut('#toOut', S.toMin + ' min');
  if (S.mode === 'gnd') { buildHotTbl(); setOut('#hotCap', 'Holdover times from the FAA tables, winter 2025–2026: generic values for an aluminium wing. The lower value applies in heavier, the upper in lighter precipitation.'); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', timeTxt());
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  changed();
}
function buildInfo() {
  const sp = [['Supercooled water', '0 to −40 °C'], ['Most icing', '0 to −15 °C'], ['Clear ice', 'large drops, near 0 °C'], ['Rime ice', 'small drops, colder'], ['Kinetic heating', '(TAS/100)² °C'], ['Freezes on impact', '1/80 per °C'],
    ['CLmax with ice', 'up to −30 %'], ['Stall speed', '× 1/√(CLmax ratio)'], ['Carb icing', '−10 to +30 °C, humid'], ['Type I fluid', 'hot, orange, short HOT'], ['Type IV fluid', 'green, thickened, longest HOT'], ['HOT starts', 'at the final step']];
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
  if (S.mode === 'ice') icePlace(dt); else if (S.mode === 'fx') fxPlace(dt); else if (S.mode === 'prot') protPlace(dt); else gndPlace(dt);
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 150 : 400)) return; lastPanel = now;
  if (S.mode === 'ice' && !$('[data-panel=ice]').hidden) drawMap();
  if (S.mode === 'fx' && !$('[data-panel=fx]').hidden) { drawCl(); const e = $('#fxEv'), k = 'f' + S.fx + S.ice; if (evBuilt !== k) { evBuilt = k; evList(e, fxEvents()); } markEv(e); }
  if (S.mode === 'prot' && !$('[data-panel=prot]').hidden) { drawProt(); const e = $('#protEv'), k = 'p' + S.prot + S.on; if (evBuilt !== k) { evBuilt = k; evList(e, PRUN.ev); } markEv(e); }
  if (S.mode === 'gnd' && !$('[data-panel=gnd]').hidden) { drawHot(); const e = $('#gndEv'), k = 'g' + gpKey; if (evBuilt !== k) { evBuilt = k; evList(e, gndEvents()); } markEv(e); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = Math.min(runT(), S.t + dt); if (S.t >= runT()) { S.play = false; syncUi(); } dirty = true; }
  if (S.flow || S.mode !== 'ice') dirty = true;
  placeAll(S.play ? dt : 0);
  // Kamera fährt am Boden mit dem Flugzeug mit
  // Wing/Tailplane: Kamera fährt mit dem Flugzeug mit, wenn es die Nase hebt oder senkt
  GA.updateMatrixWorld(true);
  if (S.mode === 'fx' && (S.view === 'wing' || S.view === 'tail') && !tw && gaPrev) { const d = GA.matrixWorld.clone().multiply(gaInv.copy(gaPrev).invert()); camera.position.applyMatrix4(d); controls.target.applyMatrix4(d); }
  (gaPrev || (gaPrev = new T.Matrix4())).copy(GA.matrixWorld);
  if (S.mode === 'gnd' && !tw) { const dx = taxiX - trackX, dy = GPLANE.position.y - trackY; if (dx || dy) { camera.position.x += dx; controls.target.x += dx; camera.position.y += dy; controls.target.y += dy; trackX = taxiX; trackY = GPLANE.position.y; } }
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.up.lerpVectors(tw.u0, tw.u1, e).normalize();
    if (u >= 1) { tw = null; trackX = taxiX; trackY = GPLANE.position.y; } dirty = true;
    camera.lookAt(controls.target);
  } else { if (camera.up.y < 0.999) camera.up.set(0, 1, 0); if (controls.update()) dirty = true; }
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh;
    hudCv.hidden = !(S.mode === 'prot' && S.prot === 'carb'); if (!hudCv.hidden) drawCarbRisk();
    setOut('#hudT', S.mode === 'ice' ? CLOUDS[S.cloud].n : S.mode === 'fx' ? ['Clean', 'Light ice', 'Severe ice'][S.ice] : S.mode === 'prot' ? PROT_INFO[S.prot].sw[0] : 'Ground de-icing');
    setOut('#hudCap', S.mode === 'ice' ? CLOUDS[S.cloud].s : S.mode === 'prot' && S.prot === 'carb' ? 'Carb icing risk (simplified, after the UK CAA chart)' : '');
    setOut('#tOut', timeTxt());
    if (document.activeElement !== tSl) { tSl.max = runT() || 1; tSl.value = S.t; }
    dirty = true;
  }
  if (A321 && A321.fanSeen && A321.fanSeen()) dirty = true;   // Fans drehen: weiter zeichnen, solange sie im Bild zu sehen sind
  if (dirty) { renderer.render(scene, camera); updLabels(); dirty = false; }
  updCall();
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme();
const TAB_MODE = { ice: 'ice', fx: 'fx', prot: 'prot', gnd: 'gnd' };
Rahmen.init({ onTab: n => { if (TAB_MODE[n] && S.mode !== TAB_MODE[n]) { setMode(TAB_MODE[n], 0, 'all'); S.play = true; } syncUi(); }, onLayout: resize });
setMode('ice', 6, 'all'); resize(); syncUi(); go('all', true);
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.ICE = { S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, get DROP() { return DROP; }, get GP() { return GP; }, get FR() { return FR; }, A321 };
