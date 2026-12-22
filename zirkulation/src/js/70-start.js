// Start: Beschriftungen, Kameras, Anzeigen, Bedienung, Grösse, Bildschleife.
const phone = () => matchMedia('(max-width:820px)').matches;

/* ---------- Beschriftungen ---------- */
const camLL = () => llOf(camera.position), bel = () => GC.belts(S.m), tx = () => ideal() && (S.mode === 'cells' || S.mode === 'winds'), open = () => !(S.quiz && !QZ.answered);
// Länge, an der ein Schild steht: etwas neben der Bildmitte, im Schnitt am Rand der Erde
const lx = d => S.view === 'cut' ? S.lon : camLL()[0] + d, facing = () => { const c = camLL()[0]; return MERS().slice().sort((a, b) => Math.abs(((a - c + 540) % 360) - 180) - Math.abs(((b - c + 540) % 360) - 180))[0]; };
const CN = { had: 'Hadley cell', fer: 'Ferrel cell', pol: 'Polar cell', one: 'One big cell' }, cellAt = (id, n) => { const L = GC.cells(S.m, S.spin).filter(c => c.id === id), c = L[n ? 0 : L.length - 1]; return P3(S.view === 'cut' ? S.lon : facing(), (c.up + c.dn) / 2, c.top + 1); };
const cellOn = () => S.cells && S.mode === 'cells' && open();
for (const id of ['had', 'fer', 'pol']) label(CN[id], { had: 'warm air rises, sinks near 30°', fer: 'driven by its neighbours', pol: 'cold air sinks at the pole' }[id], CCOL[id], () => S.src === 'real' ? P3(S.view === 'cut' ? S.lon : facing(), { had: bel().itcz > 5 ? -10 : 13, fer: 45, pol: 70 }[id], { had: 16, fer: 11, pol: 9 }[id]) : cellAt(id, 1), () => cellOn() && S.spin, 1);
label('One big cell', 'from the equator to the pole', CCOL.one, () => cellAt('one', 1), () => cellOn() && !S.spin, 1);
const beltOn = () => S.mode === 'cells' && S.spin && open() && !S.sun;
const lbIt = label('ITCZ', 'equatorial low', '#ff4d3d', () => P3(lx(S.view === 'cut' ? 0 : 14), ideal() ? bel().itcz : GC.itcz(lx(14), S.m), 2), () => (S.mode === 'winds' ? S.itcz : beltOn()) && open(), 2);
label('Subtropical high', 'horse latitudes', '#e8590c', () => P3(lx(-12), bel().hiN, 1), beltOn, 3); label('Subtropical high', 'horse latitudes', '#e8590c', () => P3(lx(-12), bel().hiS, 1), () => beltOn() && S.view !== 'cut', 5);
label('Polar front', 'subpolar low', '#1d6fe0', () => P3(lx(10), bel().pfN, 1), beltOn, 3); label('Polar high', 'cold, sinking air', '#e8590c', () => P3(lx(0), 84, 1), beltOn, 4);
const windOn = () => tx() && S.wind && S.spin && open() && S.view !== 'cut' && !S.sun;
label('NE trade wind', '', '#d97706', () => P3(lx(6), (bel().itcz + bel().hiN) / 2 + 1, 1), windOn, 3); label('SE trade wind', '', '#d97706', () => P3(lx(6), (bel().itcz + bel().hiS) / 2, 1), windOn, 3); label('Westerlies', 'south-westerly', '#16a34a', () => P3(lx(-6), (bel().hiN + bel().pfN) / 2, 1), windOn, 3); label('Westerlies', 'roaring forties', '#16a34a', () => P3(lx(-6), (bel().hiS + bel().pfS) / 2, 1), windOn, 4); label('Polar easterlies', '', '#1d6fe0', () => P3(lx(20), 74, 1), windOn, 4);
const jetMax = (a, b) => { if (ideal()) { const w = wav(lx(-10)); return [lx(-10), a > 38 ? bel().pfN - 2 + w : bel().hiN]; } const U = GC.field('u2', S.m), c = lx(0); let q = [c, a, -9]; for (let lo = c - 28; lo <= c + 28; lo += 4) for (let la = a; la <= b; la += 2) { if (S.mode === 'fly' && FN && Math.abs(((lo - FN.lon + 540) % 360) - 180) < 22) continue; const v = GC.bil(U, lo, la); if (v > q[2]) q = [lo, la, v]; } return q; };
const lbJ1 = label('Subtropical jet', '', '#e8590c', () => { const q = jetMax(18, 38); return P3(q[0], q[1], 13); }, () => S.jets && S.mode !== 'clim' && ideal() && open(), 1), lbJ2 = label('Polar front jet', '', '#e8590c', () => { const q = jetMax(42, 62); return P3(q[0], q[1], 13); }, () => S.jets && ideal() && open(), 1);
const lbJ = label('Jet stream', '', '#e8590c', () => { const q = camLL()[1] < -5 ? jetMax(-60, -22) : jetMax(20, 60); return P3(q[0], q[1], 13); }, () => S.jets && !ideal() && S.mode !== 'clim' && open(), 1);
label('Tropopause', 'high in the tropics', '#64748b', () => P3(S.view === 'cut' ? S.lon : facing(), bel().itcz - 9, GC.trop(5, S.m)), () => S.trop && S.mode === 'cells' && open(), 2); label('Low tropopause', 'about 8 to 9 km', '#64748b', () => P3(S.view === 'cut' ? S.lon : facing(), 76, GC.trop(76, S.m)), () => S.trop && S.mode === 'cells' && open(), 3);
const lbS = label('Sun overhead', '', '#d99a00', () => P3(sunLon + 38, GC.decl(S.m), 1), () => S.sun && S.mode === 'cells' && open(), 1);
HL.forEach((h, i) => { h.lb = label(h.c.n, '', h.c.hi ? '#e8590c' : '#1d56d6', () => P3(h.c.lon, h.c.lat, 2).addScaledVector(camera.up, camera.position.distanceTo(P3(h.c.lon, h.c.lat, 2)) * PX.k * 10), () => !!h.on && open(), 2); h.lb.d.classList.add('hl'); });
label('SW monsoon', 'trade wind that crossed the equator', '#d6246e', () => P3(66, 12, 1), () => S.mode === 'winds' && !ideal() && S.wind && S.m > 5.3 && S.m < 8.7 && open(), 2);
label('Roaring forties', '', '#16a34a', () => P3(clamp(camLL()[0], -180, 180), -47, 1), () => S.mode === 'winds' && !ideal() && S.view === 'south' && open(), 2);
const lbC = GC.ST.map(s => label(s.n, GC.ZONES[s.z].n, GC.ZONES[s.z].c, () => { const p = P3(s.lon, s.lat, 0), k = Math.max(0.25, camera.position.distanceTo(p) * PX.k * 9); return p.addScaledVector(p.clone().normalize(), k * 5.2); }, () => S.mode === 'clim' && open(), 3));
const lbA = label('A350-900', '', '#d6246e', () => OWN.position.clone().addScaledVector(camera.up, OWN.scale.x * 0.3), () => S.mode === 'fly', 1), lbE = [0, 1].map(i => label(i ? 'End' : 'Start', '', '#2b8a3e', () => FEND[i].position, () => S.mode === 'fly' && !!FL, 3));
lbIt.d.setAttribute('data-ar-keep', '');
function updTexts() {
  setLabel(lbIt, 'ITCZ', S.mode === 'winds' ? monS() : ideal() ? 'near ' + latS(bel().itcz) : ''); setLabel(lbS, 'Sun overhead', 'at ' + latS(GC.decl(S.m)));
  for (const h of HL) if (h.on) setLabel(h.lb, h.c.n, Math.round(h.c.p) + ' hPa'); if (S.jets && !ideal()) { const q = camLL()[1] < -5 ? jetMax(-60, -22) : jetMax(20, 60); setLabel(lbJ, 'Jet stream', Math.round(q[2] * GC.KTS / 5) * 5 + ' kt, mean of ' + MS[monI(S.m)]); }
  if (S.jets && ideal()) { setLabel(lbJ1, 'Subtropical jet', '200 hPa · FL390'); setLabel(lbJ2, 'Polar front jet', '300 hPa · FL300'); }
  GC.ST.forEach((s, i) => { lbC[i].pr = s.id === S.city ? 1 : 3; }); if (S.mode === 'fly' && FN) { const n = GC.ROUTES[S.route].n.split(' → '); setLabel(lbE[0], n[0], ''); setLabel(lbE[1], n[1], ''); setLabel(lbA, BELT[FN.k].n, 'FL390'); }
}
const monS = () => MN[monI(S.m)];

/* ---------- Ansichten ---------- */
const MV = {
  cells: [['all', 'Overview', 'All'], ['cut', 'Cross-section', 'Cut'], ['trop', 'Tropics', 'Tropics'], ['pole', 'Pole', 'Pole']],
  winds: [['all', 'Atlantic', 'Atl'], ['asia', 'Asia', 'Asia'], ['pac', 'Pacific', 'Pac'], ['south', 'Southern hemisphere', 'Sth'], ['near', 'Marker', 'Pin']],
  clim: [['all', 'Africa and Europe', 'Afr.'], ['asia', 'Asia', 'Asia'], ['amer', 'Americas', 'Amer.'], ['near', 'Station', 'City']],
  fly: [['all', 'Overview', 'All'], ['follow', 'Follow', 'Follow'], ['side', 'From the side', 'Side']],
};
// Der Sonnenstand hat nur die Übersicht; andere Ansichten zeigen wieder Zellen und Wind
function sunOff() { if (S.sun) Object.assign(S, { sun: false, col: 'slp', cells: true, wind: true, clouds: true }); }
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v !== 'all') sunOff(); go(b.dataset.v); refresh(); syncUi(); })); } }
// Abstand, bei dem ein Kreis vom Radius r ins freie Bild passt; die Erde rückt von der Wertetafel weg nach links
const fit = r => { const a = Math.max(0.4, camera.aspect), t = Math.tan(camera.fov * DEG / 2), w = stage.clientWidth, free = w > 760 ? (w - 215) / w : 1; return r / Math.min(t, t * a * free) * 1.06; };
const orb = (lon, lat, r, t) => { const d = Math.hypot(fit(r), r); return { p: P3(lon, lat, 0).normalize().multiplyScalar(d), t: t || V(0, 0, 0) }; };
const nearTo = (lon, lat, d, tilt) => { const t = P3(lon, lat, 0), u = t.clone().normalize(), k = d * Math.max(1, 1.15 / camera.aspect); return { t, p: t.clone().addScaledVector(u, k * Math.cos((tilt || 35) * DEG)).addScaledVector(northV(lon, lat), -k * Math.sin((tilt || 35) * DEG)) }; };
function followPose() { const p = OWN.position.clone(), u = p.clone().normalize(), f = V(1, 0, 0).applyQuaternion(OWN.quaternion), k = Math.max(1, 0.95 / camera.aspect); return { t: p.clone().addScaledVector(f, 7).addScaledVector(u, -4), p: p.clone().addScaledVector(f, -44 * k).addScaledVector(u, 25 * k) }; }
function camPose(id) {
  const m = S.mode;
  if (m === 'fly') { const n = Math.floor(clamp(S.t / RUN, 0, 1) * 240), a = FL.P[120]; if (id === 'follow') return followPose(); if (id === 'side') { const c = P3(FL.P[n].lon, FL.P[n].lat, 0).normalize(), f = V(1, 0, 0).applyQuaternion(OWN.quaternion), r = f.clone().cross(c); const t = P3(FL.P[n].lon, FL.P[n].lat, 5), k = Math.max(1, 1 / camera.aspect); return { t, p: t.clone().addScaledVector(r, 62 * k).addScaledVector(c, 17 * k) }; } return orb(a.lon + (S.route === 'jnb' ? -14 : 0), a.lat * 0.8 + 6, 112); }
  if (id === 'near') { if (m === 'clim') { const s = stOf(S.city); return nearTo(s.lon, clamp(s.lat, -86, 86), 105, 25); } return nearTo(PB.lon, PB.lat, 110, 20); }
  if (m === 'cells') { if (S.sun) return orb(S.lon + 34, 6, 128); if (id === 'cut') return orb(S.lon + 90, 0, 121); if (id === 'trop') return nearTo(S.lon + 24, bel().itcz - 4, 130, 48); if (id === 'pole') return orb(S.lon + 30, 66, 122); return orb(S.lon + 34, 19, S.cells ? 120 : 110); }
  const L = m === 'clim' ? { all: [18, 12], asia: [108, 22], amer: [-85, 14], eur: [15, 40], north: [100, 58], ice: [20, -62] } : { all: [-28, 26], asia: [84, 24], pac: [-160, 20], south: [20, -58] }, q = L[id] || L.all; return orb(q[0], q[1], 106);
}
let tw = null, sunLon = 0;
function go(id, instant) {
  S.view = id; updAll(); placeOwn(0); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); setUp(1); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1400 };
  legend(); changed(); if (LES) LES.refresh();
}
const following = () => S.mode === 'fly' && (S.view === 'follow' || S.view === 'side') && !tw;
// Bei der Verfolgung zeigt «oben» vom Boden weg, sonst nach Norden
function setUp(k) { const want = S.mode === 'fly' && S.view !== 'all' && OWN.position.lengthSq() > 1 ? OWN.position.clone().normalize() : V(0, 1, 0); camera.up.lerp(want, k).normalize(); }
// Bei schwebender Tafel rechts die Erde nach links rücken
// Am Handy verdeckt das Klimadiagramm die Bildmitte: solange es offen ist, rückt das Bild nach links unten
const SH = { x: 0, y: 0 };
function shift(dt) {
  const w = stage.clientWidth, h = stage.clientHeight; if (w > 760) { camera.setViewOffset(w, h, 105, 0, w, h); return; }
  const on = S.mode === 'clim' && $('#hud').offsetParent && !$('#hudCv').hidden, near = S.view === 'near', x = on ? (near ? 0.24 : 0.17) : 0, y = on ? (near ? -0.14 : -0.1) : 0, k = dt === undefined ? 1 : Math.min(1, dt * 5);
  if (dt !== undefined && Math.abs(x - SH.x) + Math.abs(y - SH.y) < 1e-4) return; SH.x += (x - SH.x) * k; SH.y += (y - SH.y) * k; if (Math.abs(x - SH.x) + Math.abs(y - SH.y) < 0.002) { SH.x = x; SH.y = y; } camera.setViewOffset(w, h, SH.x * w, SH.y * h, w, h); uiDirty = true;
}

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { updOverlay(); updWind(); updCells(); updCurtain(); updFlight(); updSun(); }
function refresh() { updAll(); placeOwn(0); legend(); updTexts(); changed(); }
const isF = () => S.mode === 'fly';
function setMode(m, view) { if (S.mode !== m) { const keep = { m: S.m, city: S.city, route: S.route, lon: S.lon }; Object.assign(S, DEF, keep, MODE0[m], { mode: m }); S.t = 0; S.play = m === 'fly'; } if (isF()) { S.mode = m; updFlight(); } refresh(); buildViews(); go(view && MV[m].some(v => v[0] === view) ? view : 'all'); }
const MODE0 = { cells: {}, winds: { src: 'real', cells: false, iso: true, itcz: true, clouds: false }, clim: { cells: false, wind: false, clouds: false, pins: true }, fly: { cells: false, wind: false, up: true, col: 'none', itcz: true, src: 'real', view: 'follow' } };
function legend() {
  const el = $('#legend'), col = colOn(), bar = k => { const { L } = LUT[k], a = []; for (let i = 0; i <= 12; i++) { const c = L[Math.round(i * 255 / 12)]; a.push(`rgb(${mixC([200, 210, 222, 255], c, c[3] / 255).slice(0, 3).map(Math.round).join()})`); } return `<i class="rb" style="background:linear-gradient(90deg,${a.join()})"></i>`; }; let h = '';
  if (S.mode === 'clim') h = col === 'zones' ? '' : col === 'temp' ? `<span>Temperature, ${monS()}</span><span class="rg">−55 ${bar('temp')} +34 °C</span>` : col === 'rain' ? `<span>Rain, ${monS()}</span><span class="rg">0 ${bar('rain')} 17 mm per day</span>` : '';
  else if (S.mode === 'fly') h = '<span><i style="--c:#f1f6ff"></i>Wind on 200 hPa</span><span><i style="--c:#ffd166"></i>above 40 kt</span><span><i style="--c:#ff6b5e"></i>above 60 kt</span>';
  else if (S.view === 'cut' && !ideal()) h = S.sec === 'temp' ? '<span>Temperature</span><span class="rg">−85 <i class="rb" style="background:linear-gradient(90deg,#5a2ca0,#3b54cf,#3f98e6,#93d8ef,#f4f7fb,#ffd873,#ee6a2c)"></i> +27 °C</span>' : '<span>West wind, mean of all longitudes</span><span class="rg">−40 <i class="rb" style="background:linear-gradient(90deg,#17a2a0,#1a6b7a,#141d33,#29418f,#5a4fd8,#c04fd6,#ff7ab8)"></i> +80 kt</span>';
  else if (S.sun) h = `<span>Sun at the top of the atmosphere</span><span class="rg">0 ${bar('sun')} 540 W/m²</span>`;
  else if (col === 'slp' && ideal()) h = `<span>Pressure at sea level</span><span class="rg">Low ${bar('slp')} High</span>`; else if (col === 'slp') h = `<span>Pressure at sea level</span><span class="rg">976 ${bar('slp')} 1036 hPa</span>`; else if (col !== 'none') h = col === 'temp' ? `<span>Temperature, ${monS()}</span><span class="rg">−55 ${bar('temp')} +34 °C</span>` : `<span>Rain, ${monS()}</span><span class="rg">0 ${bar('rain')} 17 mm per day</span>`;
  if (S.jets && S.mode !== 'clim' && S.view !== 'cut') h += '<span><i class="bx" style="--c:#ff8a3d;opacity:1"></i>Jet, above 50 kt</span>';
  if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, r2 = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const hadley = t => { const F = GC.field('psi', t), W = GC.NL; let n = 0, s = 0; for (let j = 0; j < 14; j++) for (let i = 0; i < W; i++) { const la = -90 + 1.5 * i, v = F[j * W + i]; if (la > -36 && la < 36) { n = Math.max(n, v); s = Math.min(s, v); } } return [n * 10, -s * 10]; };   // Mt/s
function probeNow() { const t = S.m, u = GC.at('u', PB.lon, PB.lat, t), v = GC.at('v', PB.lon, PB.lat, t); return { p: GC.at('slp', PB.lon, PB.lat, t), w: windS(u, v), T: GC.at('t', PB.lon, PB.lat, t), r: GC.at('rain', PB.lon, PB.lat, t) }; }
let hudCity = '';
function hud() {
  let t = '', h = '', c = '', cvOn = false; const q = !open(), b = bel();
  if (S.mode === 'cells' && !q) {
    if (S.sun) { t = 'Sun in ' + monS(); h = row('Overhead at', latS(GC.decl(S.m))) + row('Noon, equator', Math.round(GC.noon(0, S.m)) + '° high') + row('Noon, Zürich', Math.round(GC.noon(47.4, S.m)) + '° high') + row('Daylight, Zürich', hm(GC.dayLen(47.4, S.m)), 0, 1); }
    else if (S.src === 'real') { const m = hadley(S.m); t = 'Measured cells, ' + monS(); h = row('Hadley, north', Math.round(m[0]) + ' Mt/s') + row('Hadley, south', Math.round(m[1]) + ' Mt/s'); c = 'Million tonnes of air per second. ERA5, mean 1990–2019.'; }
    else if (S.spin) { t = 'Belts in ' + monS(); h = row('ITCZ', latS(b.itcz)) + row('Subtropical highs', latS(b.hiN) + ' · ' + latS(b.hiS)) + row('Polar fronts', latS(b.pfN) + ' · ' + latS(b.pfS)) + row('Sun overhead', latS(GC.decl(S.m)), 0, 1); c = 'Textbook model, rounded.'; }
    else { t = 'Earth without rotation'; h = row('Cells per hemisphere', '1') + row('Surface wind', 'straight to the equator') + row('Coriolis force', 'none', 0, 1); }
  } else if (S.mode === 'winds' && !q) { if (ideal()) { t = 'Belts in ' + monS(); h = row('ITCZ', latS(b.itcz)) + row('Subtropical highs', latS(b.hiN) + ' · ' + latS(b.hiS)) + row('Polar fronts', latS(b.pfN) + ' · ' + latS(b.pfS)); } else { const p = probeNow(); t = `Mean of ${monS()} at ${latS(PB.lat)} ${lonS(PB.lon)}`; h = row('Pressure', Math.round(p.p) + ' hPa') + row('Wind, 10 m', p.w) + row('Temperature', degC(p.T), 0, 1) + row('Rain', p.r.toFixed(1) + ' mm per day', 0, 1); c = 'Tap the globe to move the marker.'; } }
  else if (S.mode === 'clim' && !(q && S.quiz.q.type !== 'diagram')) { const s = stOf(S.city), i = monI(S.m); cvOn = true; t = q ? 'Which climate is this?' : s.n + ' · ' + s.el + ' m'; const k = [S.city, i, isDark(), q].join(); if (k !== hudCity) { hudCity = k; const e = $('#hudCv'); drawClimate(e.getContext('2d'), e.width, e.height, s, S.m, 25); } h = q ? '' : row(MN[i], degC(s.t[i]) + ' · ' + (s.dry ? 'hardly any snow' : s.r[i] + ' mm')) + row('Climate', GC.ZONES[s.z].n, 0, 1); }
  else if (S.mode === 'fly' && FN) { t = 'FL390 · ' + monS(); h = row('Belt', BELT[FN.k].n) + (q ? '' : row(FN.tail < 0 ? 'Headwind' : 'Tailwind', Math.round(Math.abs(FN.tail)) + ' kt')) + row('Wind', windS(FN.u / GC.KTS, FN.v / GC.KTS), 0, 1) + row('Temperature', degC(FN.T) + ' · ISA ' + (FN.T + 56.5 < -0.5 ? '−' : '+') + Math.abs(Math.round(FN.T + 56.5)), 0, 1) + row('Tropopause', '≈ FL' + Math.round(GC.trop(FN.lat, S.m) * 32.81 / 10) * 10, 0, 1); c = 'Mean wind of the month, not a forecast.'; }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); $('#hudCv').hidden = !cvOn; $('#hud').classList.toggle('empty', !h && !cvOn); $('#hud').classList.toggle('pic', cvOn);
}

/* ---------- Menü ---------- */
const ZT_X = [null,
  { w: 'Within about 10° of the equator: Amazon, Congo, Indonesia', t: 'All months above 18 °C, 25 to 28 °C, little change through the year', r: 'Rain all year, at least 60 mm in the driest month', a: 'Afternoon Cb and heavy showers, freezing level near FL160, high humidity' },
  { w: 'On both sides of the rainforest: Sahel, East Africa, northern Australia, Brazil', t: 'Hot all year', r: 'Wet season with the ITCZ in summer, dry season under the subtropical high in winter', a: 'Line squalls and Cb in the wet season, dust and smoke haze in the dry season' },
  { w: 'Around 20 to 30° under the subtropical highs: Sahara, Arabia, Australia, Kalahari, Atacama', t: 'Very hot days, cool nights', r: 'Hardly any rain: less than half the dry limit', a: 'High density altitude, dust and sand storms, thermals and turbulence by day, strong night inversions' },
  { w: 'Between desert and moister climates: edge of the Sahara, Central Asia, Great Plains', t: 'Large contrast between seasons and between day and night', r: 'A little rain, not enough for trees', a: 'Dust, strong winds, summer thunderstorms with high cloud base' },
  { w: 'West coasts at 30 to 45°: Mediterranean, California, Chile, Cape, south-west Australia', t: 'Hot summers, mild winters', r: 'Dry summer under the subtropical high, wet winter in the westerlies', a: 'Summer: CAVOK, sea breeze, Mistral and Bora. Winter: fronts and depressions' },
  { w: 'Belt of the westerlies at 40 to 60°, and moist east coasts', t: 'Coldest month above 0 °C on this map, mild summers', r: 'Rain in all months, or more in summer', a: 'Fronts, low stratus and fog in winter, thunderstorms in summer, icing' },
  { w: 'Only in the northern hemisphere: Scandinavia, Russia, Siberia, Canada', t: 'Coldest month below 0 °C, warmest month above 10 °C', r: 'Mostly summer rain, a snow cover for months in winter', a: 'Very cold air: low true altitude, ice fog, contaminated runways; short summer with Cb' },
  { w: 'Arctic coasts, high mountains, Tibet', t: 'Warmest month between 0 and 10 °C', r: 'Little, mostly snow', a: 'Low stratus and fog over the open sea in summer, white-out, permafrost' },
  { w: 'Antarctica and Greenland', t: 'All months below 0 °C', r: 'Very little, always as snow', a: 'Strong inversions, katabatic winds, blowing snow, white-out' }];
let panKey = '';
function drawPanels(now) {
  if (now - lastPanel < 350) return; lastPanel = now; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.src, S.spin, S.m.toFixed(2), S.city, S.zone, S.route, isDark(), $$('.ar-tab[aria-selected=true]')[0].dataset.tab, open()].join();
  if (key !== panKey) { panKey = key;
    if (vis('cells')) { const a = $('#pCv'); drawProfile(a.getContext('2d'), a.width, a.height); const b = $('#sCv'); drawSun(b.getContext('2d'), b.width, b.height); }
    if (vis('winds')) setOut('#cTbl', S.mode === 'winds' && !ideal() ? HL.filter(h => h.on).map(h => `<tr><td><i style="--c:${h.c.hi ? '#e8590c' : '#1d56d6'}"></i>${h.c.n}</td><td>${Math.round(h.c.p)} hPa</td></tr>`).join('') : '');
    if (vis('clim')) { const s = stOf(S.city), a = $('#cCv'); drawClimate(a.getContext('2d'), a.width, a.height, s, S.m, 22, s.n + ', ' + latS(s.lat) + (s.lat < -89 ? '' : ' ' + lonS(s.lon))); const z = S.zone || s.z, x = ZT_X[z]; const k = GC.koppen(s.t, s.r, s.lat < 0)[0]; setOut('#cVer', `<b>${GC.ZONES[z].n}</b>${S.zone ? 'Köppen ' + GC.ZONES[z].k : s.n + ' is ' + k + ' on the Köppen scale'}`); $('#cVer').style.setProperty('--c', z === 9 || z === 8 ? '#64748b' : GC.ZONES[z].c); setOut('#zTbl', r2('Where', x.w) + r2('Temperature', x.t) + r2('Rain', x.r) + r2('For the pilot', x.a)); }
  }
  if (vis('fly') && isF() && FL) { drawFly(); if (FN) { const B = BELT[FN.k]; setOut('#bVer', `<b>${B.n}</b>${B.w[0].toUpperCase() + B.w.slice(1)}. ${B.d[0].toUpperCase() + B.d.slice(1)}.`); $('#bVer').style.setProperty('--c', B.c); } setOut('#fTbl', r2('Distance', fmt(FL.nm) + ' NM') + r2('Time at FL390, mean wind', hm(FL.h)) + r2('Time without wind', hm(FL.still)) + r2('Mean wind component', (FL.mean < 0 ? '−' : '+') + Math.abs(Math.round(FL.mean)) + ' kt')); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const done = () => { refresh(); syncUi(); };
const segB = (id, key, m, f) => $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { need(m); S[key] = b.dataset.k; f && f(); done(); }));
segB('#srcSeg', 'src', 'cells', () => { S.spin = true; S.sun = false; }); segB('#secSeg', 'sec', 'cells', () => { S.src = 'real'; sunOff(); go('cut'); }); segB('#colSeg', 'col', 'winds'); segB('#ccSeg', 'col', 'clim');
const sw = (id, key, m, f) => $(id).addEventListener('change', e => { need(m); S[key] = e.target.checked; f && f(e.target.checked); done(); });
sw('#spinBtn', 'spin', 'cells', () => { S.src = 'text'; S.sun = false; }); sw('#cellBtn', 'cells', 'cells'); sw('#tropBtn', 'trop', 'cells'); sw('#jetBtn', 'jets', 'cells'); sw('#cloudBtn', 'clouds', 'cells'); sw('#sunBtn', 'sun', 'cells', on => { S.col = on ? 'sun' : 'slp'; S.cells = !on; S.wind = !on; S.clouds = !on; S.src = 'text'; S.spin = true; go('all'); });
sw('#isoBtn', 'iso', 'winds'); sw('#windBtn', 'wind', 'winds'); sw('#upBtn', 'up', 'winds'); sw('#jet2Btn', 'jets', 'winds'); sw('#itBtn', 'itcz', 'winds'); sw('#jjBtn', 'jj', 'winds'); sw('#cl2Btn', 'clouds', 'winds');
const monthsHtml = [0, 3, 6, 9].map(i => `<button type="button" data-k="${i + 0.5}">${MN[i]}</button>`).join(''); $$('.monPick').forEach(e => { e.innerHTML = monthsHtml; e.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.m = +b.dataset.k; if (!isF()) S.play = false; done(); })); });
$('#ctPick').innerHTML = GC.ST.map(s => `<button type="button" data-k="${s.id}">${s.n}<small>${GC.ZONES[s.z].n.replace(' (snow forest)', '')}</small></button>`).join(''); $$('#ctPick button').forEach(b => b.addEventListener('click', () => { need('clim'); pickCity(b.dataset.k); }));
function pickCity(id) { S.city = id; S.zone = 0; go('near'); done(); }
$('#znPick').innerHTML = GC.ZONES.map((z, i) => z ? `<button type="button" data-k="${i}"><i style="--c:${z.c}"></i>${z.n}</button>` : '').join(''); $$('#znPick button').forEach(b => b.addEventListener('click', () => { need('clim'); S.col = 'slp'; S.zone = S.zone === +b.dataset.k ? 0 : +b.dataset.k; zoneCity(); if (S.view === 'near') go('all'); done(); }));
$('#rtPick').innerHTML = Object.entries(GC.ROUTES).map(([k, r]) => `<button type="button" data-k="${k}">${r.n.split(' → ')[0]}<small>to ${r.n.split(' → ')[1]}</small></button>`).join(''); $$('#rtPick button').forEach(b => b.addEventListener('click', () => { need('fly'); act('route:' + b.dataset.k); }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (isF() && !S.play && S.t >= RUN - 0.05) S.t = 0; S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (isF()) { S.t = 0; S.play = true; } else { S.m = 0.5; S.play = false; } done(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; if (isF()) S.t = +tSl.value; else S.m = +tSl.value; done(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const RC = new T.Raycaster(); let dn = null;
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; $('#hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || !open()) return; const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  if (S.mode === 'clim') { let b = null; for (const g of pinM) { const q = g.localToWorld(V(0, 3.2, 0)); if (!front(q)) continue; q.project(camera); const d = Math.hypot((q.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - q.y) / 2 * r.height - (e.clientY - r.top)); if (d < 34 && (!b || d < b.d)) b = { d, id: g.userData.s.id }; } if (b) { S.city = b.id; S.zone = 0; done(); return; } const h = RC.intersectObject(earth)[0]; if (h) { const l = llOf(h.point), z = zoneAt(l[0], l[1]); if (z) { S.col = 'slp'; S.zone = S.zone === z ? 0 : z; zoneCity(); done(); } } return; }
  if (S.mode === 'winds' && !ideal()) { const h = RC.intersectObject(earth)[0]; if (h) { setProbe(...llOf(h.point)); done(); } }
});
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); pr('#srcSeg', S.src); pr('#secSeg', S.view === 'cut' && S.src === 'real' ? S.sec : ''); pr('#colSeg', S.col); pr('#ccSeg', S.col); pr('#ctPick', S.city); pr('#znPick', S.zone); pr('#rtPick', S.route); pr('.monPick', monI(S.m) + 0.5);
  for (const [i, k] of [['#spinBtn', 'spin'], ['#cellBtn', 'cells'], ['#tropBtn', 'trop'], ['#jetBtn', 'jets'], ['#cloudBtn', 'clouds'], ['#sunBtn', 'sun'], ['#isoBtn', 'iso'], ['#windBtn', 'wind'], ['#upBtn', 'up'], ['#jet2Btn', 'jets'], ['#itBtn', 'itcz'], ['#jjBtn', 'jj'], ['#cl2Btn', 'clouds']]) $(i).checked = S[k];
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); tSl.max = isF() ? RUN : 12; tSl.value = isF() ? S.t : S.m; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); if (LES) LES.refresh(); changed();
}
function buildInfo() {
  $('#specs').innerHTML = [['Hadley cell', '0–30°, top ≈ 16 km'], ['Ferrel cell', '30–60°'], ['Polar cell', '60–90°, top ≈ 8 km'], ['ITCZ over the sea', 'about 5–10°N most of the year'], ['Sun overhead', '23.4°N in June, 23.4°S in December'], ['Tropopause', '16–17 km tropics, 8–9 km poles'], ['Tropopause temperature', '≈ −80 °C tropics, −50 °C poles'], ['Freezing level, tropics', '≈ FL160']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; shift(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.08 && LES && booted) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); done(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); done(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, yearAcc = 0;
function placeSun(dt) { const want = S.sun && S.mode === 'cells' ? S.lon + 34 - 82 : camLL()[0] - 34; let d = ((want - sunLon + 540) % 360) - 180; if (dt < 0) d *= 1; else d *= Math.min(1, dt * 2.5); sunLon += Math.abs(d) < 0.02 ? 0 : d; const p = P3(sunLon, S.mode === 'clim' ? clamp(camLL()[1] * 0.6, -35, 35) : GC.decl(S.m)).normalize(); sunDir.copy(p); keyL.position.copy(p).multiplyScalar(300); }
function frame(now, dt) {
  if (S.play) { if (isF()) { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } uiDirty = true; } else { yearAcc += dt; if (yearAcc > 0.16) { S.m = (S.m + yearAcc * 0.42) % 12; yearAcc = 0; updAll(); legend(); uiDirty = true; } } }
  const anim = !matchMedia('(prefers-reduced-motion: reduce)').matches; CL.t += dt * (anim ? 1 : 0); for (const m of [WIND, WUP, CELL]) m.material.uniforms.uT.value += dt * (anim ? 1 : 0);
  shift(dt); const p0 = OWN.position.clone(); placeOwn(dt);
  if (tw) { if (isF() && S.view !== 'all') { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; } const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    controls.target.lerpVectors(tw.t0, tw.t1, e); camera.position.lerpVectors(tw.p0, tw.p1, e); const rr = lerp(tw.p0.length(), tw.p1.length(), e); if (camera.position.length() < rr) { if (camera.position.length() < 1) camera.position.set(0, 1, 1); camera.position.setLength(rr); } setUp(u >= 1 ? 1 : 0.12); if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { if (following()) { const c = camPose(S.view), d = OWN.position.clone().sub(p0); if (d.length() < 20 && d.length() > 0) { const q = new T.Quaternion().setFromUnitVectors(p0.clone().normalize(), OWN.position.clone().normalize()); camera.position.applyQuaternion(q); controls.target.applyQuaternion(q); } setUp(1); } controls.update(); if (camera.position.length() < RE + 6) camera.position.setLength(RE + 6); }
  placeSun(dt); if (RAYS.visible) updSun(); scalePins(); placeHL();
  if (now - lastUi > 200 || uiDirty) { lastUi = now; uiDirty = false; updTexts(); hud(); setOut('#tOut', isF() ? (FN ? fmt(FN.nm) + ' NM' : '') : dateS(S.m)); if (document.activeElement !== tSl || S.play) tSl.value = isF() ? S.t : S.m; if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now); drawClouds(); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.halt) return; frame(now, dt); }
const callEl = $('#call');
function call() {
  let k = null; if (isF() && FN && open()) k = { c: 'blue', s: latS(FN.lat) + ' ' + lonS(((FN.lon + 540) % 360) - 180), b: BELT[FN.k].n }; else if (open() && S.mode !== 'fly' && (S.play || S.jj)) k = { c: 'amber', s: 'Month', b: monS() };
  const key = k ? k.c + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; if (k) $('#hint').classList.add('gone');
}

/* ---------- Los ---------- */
const TAB_MODE = { cells: 'cells', winds: 'winds', clim: 'clim', fly: 'fly' }; let booted = false;
setProbe(PB.lon, PB.lat); buildEnv(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) quizOff(); if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode) setMode(TAB_MODE[n], n === 'fly' ? 'follow' : 'all'); } syncUi(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('all', true); placeSun(-1); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000); requestAnimationFrame(t => { last = t; tick(t); });
