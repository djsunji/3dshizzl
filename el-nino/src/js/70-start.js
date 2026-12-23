// Start: Beschriftungen, Kameras, Anzeigen, Bedienung, Grösse, Bildschleife.

/* ---------- Beschriftungen ---------- */
const camLL = () => llOf(camera.position), boxOn = () => inBox() && open(), pName = () => isN() ? (S.p > 0.25 ? 'Positive NAO' : S.p < -0.25 ? 'Negative NAO' : 'Mean winter') : S.p > 0.25 ? 'El Niño' : S.p < -0.25 ? 'La Niña' : 'Normal';
const at3 = (lon, lat, h, z) => V(bx(lon), lift(lon, bo()) + h, z === undefined ? bz(lat) : z);
// wärmste Stelle am Äquator, damit das Schild mit dem Warmwasser wandert
const warmest = () => { let q = [150, -9]; const o = bo(); for (let lo = 132; lo <= 262; lo += 2) { const v = (NK.pac('sst', lo - 4, 1, o) + NK.pac('sst', lo, 1, o) + NK.pac('sst', lo + 4, 1, o)) / 3; if (v > q[1]) q = [lo, v]; } return q; };
const lbWP = label('Warm pool', '', '#e8501f', () => at3(warmest()[0], 11, 0.5), () => boxOn() && S.sec === 'temp' && S.view !== 'sec', 2), lbCT = label('Cold tongue', '', '#2f6fd6', () => at3(phone() ? 262 : 255, 4, 0.5), () => boxOn() && S.sec === 'temp' && S.view !== 'sec' && NK.pac('sst', 255, 0, bo()) < 26.2, 3);
const lbTC = label('Thermocline', '', '#475569', () => { const lo = S.view === 'east' ? 268 : 176; return V(bx(lo), seaY(lo, NK.d20(lo, bo()), bo()), 0.6); }, () => boxOn(), 1);
const lbTW = label('Trade wind', '', '#475569', () => at3(S.mode === 'ev' ? 170 : phone() ? 206 : 215, 0, 4.4, 2), () => boxOn() && S.wind, 2), lbWA = label('Walker circulation', '', '#d97706', () => at3(S.p > 0.4 && S.mode === 'pac' ? 232 : 214, 0, by(13.4), 1), () => boxOn() && S.walk, 2);
const lbUP = label('Upwelling', 'cold water rises', '#0891b2', () => { const t = UPW[0]; return V(bx(t.lon) - 1, seaY(t.lon, 95, bo()), 1); }, () => boxOn() && S.mode === 'pac' && (S.view === 'east' || S.view === 'sec') && UPW[0].e > 0.35 && S.sec === 'temp', 3);
label('Indonesia', '', '#64748b', () => at3(116, 2, 1), () => boxOn() && S.view !== 'east', 4); label('Ecuador', '', '#64748b', () => at3(282, 1, 1), () => boxOn() && S.view !== 'west', 4);
const lbN4 = label('Niño 3.4', '', '#0e1b2c', () => at3(215, 5, 1.2), () => boxOn() && S.box, 1);
// 1997/98: grösste Abweichung im Wasser (die Kelvinwelle)
const blob = () => { const F = NK.seaA(bo()); let q = [200, 150, -9]; for (let lo = 150; lo <= 276; lo += 3) for (let z = 40; z <= 220; z += 20) { const v = NK.seaAt(F, lo, z); if (v > q[2]) q = [lo, z, v]; } return q; };
let _bl = null, _bk = ''; const blobC = () => { const k = S.mode + S.m.toFixed(1) + S.p.toFixed(2); if (k !== _bk) { _bk = k; _bl = blob(); } return _bl; };
const lbKW = label('Warm water', '', '#c2261c', () => { const b = blobC(); return V(bx(b[0]), seaY(b[0], b[1], bo()), 0.8); }, () => boxOn() && S.sec === 'anom' && blobC()[2] > 1.5, 1);
// Welt
const worOn = () => S.mode === 'wor' && open(), lbP = PLACES.map(P => { const o = label(P.n, '', '#8796ab', () => P3(P.lon, P.lat, 1), () => worOn() && S.places && ((S.col === 'tA') === (P.k === 't') || P.id === 'zrh') && !(P.id === 'zrh' && S.view === 'pac'), P.id === 'zrh' ? 2 : 3); return o; });
const lbTa = label('Tahiti', '', '#475569', () => P3(-149.6, -17.6, 1), () => worOn() && S.col === 'slpA', 1), lbDa = label('Darwin', '', '#475569', () => P3(130.9, -12.4, 1), () => worOn() && S.col === 'slpA', 1);
const lbJ = label('Jet stream', '', '#e8590c', () => { const q = jetMax(); return P3(q[0], q[1], 13); }, () => S.jets && (S.mode === 'wor' || S.mode === 'nao') && open(), 1);
const jetMax = () => { const U = NK.map('u2', now()), [a, b, c, d] = S.mode === 'nao' ? [-60, 10, 25, 65] : [-132, -112, 20, 44]; let q = [a, c, -9]; for (let lo = a; lo <= b; lo += 4) for (let la = c; la <= d; la += 2) { const v = NK.bil(U, lo, la); if (v > q[2]) q = [lo, la, v]; } return q; };
// NAO
HL.forEach(h => { h.lb = label(h.hi ? 'Azores high' : 'Icelandic low', '', h.hi ? '#e8590c' : '#1d56d6', () => h.s.position.clone().addScaledVector(camera.up, camera.position.distanceTo(h.s.position) * PX.k * 14), () => !!h.on && open(), 1); h.lb.d.classList.add('hl'); });
const lbTr = label('Track of the lows', '', '#2a8fc4', () => P3(...trackAt(0.52, S.p), 3), () => S.mode === 'nao' && S.track && open(), 2);
const lbC = CITIES.map(c => label(c.n, '', '#8796ab', () => P3(c.lon, c.lat, 1), () => S.mode === 'nao' && S.places && open(), c.id === 'zrh' ? 1 : 3));
// Flug
const lbA = FK2.map((q, i) => label(FNAME[i], '', FCOL[i], () => q.g.position.clone().addScaledVector(camera.up, q.g.scale.x * 0.34), () => isF() && open() && !!q.fl, 1)), lbE = ['Zürich', 'New York'].map((n, i) => label(n, '', '#2b8a3e', () => FEND[i].position, () => isF() && open(), 3));
const mmS = v => (v < 0 ? '−' : '+') + Math.abs(Math.round(v)) + ' %', kts = u => Math.abs(Math.round(u * NK.KTS)) + ' kt', dgS = v => sgn(v, 1) + ' °C';
const trade = o => (NK.pac('u', 166, 0, o) + NK.pac('u', 170, 0, o) + NK.pac('u', 174, 0, o)) / 3;
function updTexts() {
  if (inBox()) { lbTC.pr = S.sec === 'anom' ? 3 : 1; const o = bo(), w = warmest(), t = S.view === 'east' ? 268 : 176; setLabel(lbWP, 'Warm pool', Math.round(w[1]) + ' °C'); setLabel(lbCT, 'Cold tongue', Math.round(NK.pac('sst', 255, 0, o)) + ' °C'); setLabel(lbTC, 'Thermocline', '20 °C at ' + Math.round(NK.d20(t, o) / 5) * 5 + ' m'); const u = trade(o); setLabel(lbTW, u > 0.6 ? 'Westerly wind' : 'Trade wind', kts(u) + ' at 170°E'); setLabel(lbWA, 'Walker circulation', S.p > 0.4 && S.mode === 'pac' ? 'weak, moved east' : ''); setLabel(lbN4, 'Niño 3.4', dgS(n34Now())); if (S.sec === 'anom') { const b = blobC(); setLabel(lbKW, 'Warm water', sgn(b[2], 0) + ' °C at ' + b[1] + ' m'); } return; }
  const o = now();
  if (S.mode === 'wor') { PLACES.forEach((P, i) => { const v = verdict(P, o), l = lbP[i]; l.d.style.setProperty('--c', v.c); setLabel(l, P.n, v.w); }); setLabel(lbTa, 'Tahiti', sgn(NK.dif('slp', -149.6, -17.6, o), 1) + ' hPa'); setLabel(lbDa, 'Darwin', sgn(NK.dif('slp', 130.9, -12.4, o), 1) + ' hPa'); }
  if (S.jets && !isF()) setLabel(lbJ, 'Jet stream', 'mean ' + Math.round(jetMax()[2] * NK.KTS / 5) * 5 + ' kt');
  if (S.mode === 'nao') { HL.forEach(h => setLabel(h.lb, h.hi ? 'Azores high' : 'Icelandic low', Math.round(h.v) + ' hPa')); const k = S.col === 'rainA' ? 'rain' : 't'; CITIES.forEach((c, i) => { const d = NK.dif(k, c.lon, c.lat, o), m = NK.bil(NK.mean('rain', o), c.lon, c.lat), z = Math.abs(S.p) < 0.1, r = d / m * 100; setLabel(lbC[i], c.n, z ? '' : k === 't' ? dgS(d) : 'rain ' + mmS(r)); lbC[i].d.style.setProperty('--c', z || (k === 't' ? Math.abs(d) < 0.3 : Math.abs(r) < 8) ? '#8796ab' : k === 't' ? (d > 0 ? WARM : COLD) : d > 0 ? '#148a83' : '#a8651f'); }); setLabel(lbTr, 'Track of the lows', S.p > 0.3 ? 'to Scandinavia' : S.p < -0.3 ? 'to the Mediterranean' : 'to north-west Europe'); }
  if (isF()) FK2.forEach((q, i) => { if (q.n) setLabel(lbA[i], FNAME[i], q.n.done ? 'landed after ' + hm(q.fl.h) : (q.n.tail < 0 ? 'headwind ' : 'tailwind ') + Math.abs(Math.round(q.n.tail)) + ' kt'); });
}
const n34Now = () => S.mode === 'ev' ? NK.n34(S.m) : NK.box('n34', now());

/* ---------- Ansichten ---------- */
const BV = [['all', 'Overview', 'All'], ['sec', 'Section', 'Cut'], ['west', 'Warm pool', 'West'], ['east', 'Off Ecuador', 'East'], ['top', 'Surface', 'Top']];
const MV = {
  pac: BV, ev: BV,
  wor: [['pac', 'Pacific', 'Pac'], ['amer', 'Americas', 'Am'], ['asia', 'Asia', 'Asia'], ['eu', 'Africa', 'Afr'], ['near', 'Marker', 'Pin']],
  nao: [['all', 'Atlantic', 'Atl'], ['eu', 'Europe', 'Eur.'], ['near', 'Marker', 'Pin']],
  fly: [['all', 'Overview', 'All'], ['east', 'Follow eastbound', 'East'], ['west', 'Follow westbound', 'West']],
};
function buildViews() { const seg = $('#camSeg'); if (seg._k !== S.mode) { seg._k = S.mode; seg.innerHTML = MV[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); refresh(); syncUi(); })); } }
// Abstand, bei dem ein Kreis vom Radius r ins freie Bild passt; die Erde rückt von der Wertetafel weg nach links
const freeW = () => { const w = stage.clientWidth; return w > 760 ? (w - 215) / w : 1; }, tanV = () => Math.tan(camera.fov * DEG / 2);
const fit = r => { const a = Math.max(0.4, camera.aspect), t = tanV(); return r / Math.min(t, t * a * freeW()) * 1.06; };
const orb = (lon, lat, r) => ({ p: P3(lon, lat, 0).normalize().multiplyScalar(Math.hypot(fit(r), r)), t: V(0, 0, 0) });
// Blick auf einen Ausschnitt der Kugel mit dem Radius r (Einheiten) um einen Ort, etwas von Süden her gesehen
const cap = (lon, lat, r, tilt) => { const t = P3(lon, lat, 0), u = t.clone().normalize(), d = fit(r); return { t: t.clone().multiplyScalar(0.96), p: t.clone().addScaledVector(u, d * Math.cos((tilt || 18) * DEG)).addScaledVector(northV(lon, lat), -d * Math.sin((tilt || 18) * DEG)) }; };
// Block: halbe Breite w und halbe Höhe h müssen ins Bild passen; el: Blick von oben, az: Blick von der Seite (Grad)
function boxPose(x, y, z, w, h, el, az) { const a = camera.aspect, d = Math.max(w / (tanV() * a), h / tanV()) * 1.05, e = el * DEG, q = (az || 0) * DEG, t = V(x, y, z); return { t, p: t.clone().add(V(Math.sin(q) * Math.cos(e), Math.sin(e), Math.cos(q) * Math.cos(e)).multiplyScalar(d)) }; }
function followPose(i) { const g = FK2[i].g, p = g.position.clone(), u = p.clone().normalize(), f = V(1, 0, 0).applyQuaternion(g.quaternion), r = f.clone().cross(u), k = Math.max(1, 0.95 / camera.aspect); return { t: p.clone().addScaledVector(f, 5).addScaledVector(u, -2), p: p.clone().addScaledVector(f, -34 * k).addScaledVector(u, 20 * k).addScaledVector(r, 26 * k) }; }
function camPose(id) {
  const m = S.mode, nar = camera.aspect < 1.25;
  if (inBox()) return id === 'sec' ? boxPose(0, 1, 0, 94, 46, 4) : id === 'west' ? boxPose(-44, 0, -8, 50, 44, 18, -14) : id === 'east' ? boxPose(52, -4, -6, 44, 36, 16, 16) : id === 'top' ? boxPose(0, -4, -13, 94, 32, 52) : boxPose(0, 0, -10, nar ? 94 : 98, 46, 23, -8);
  if (isF()) return id === 'all' ? cap(-34, 45, nar ? 56 : 50, 22) : followPose(id === 'west' ? 1 : 0);
  if (id === 'near') return cap(PB.lon, clamp(PB.lat, -80, 80), 48, 15);
  if (m === 'nao') return id === 'eu' ? cap(12, 49, 30, 14) : cap(-22, 47, 52, 16);
  const q = { pac: [-165, 6], amer: [-88, 21], asia: [118, 6], eu: [18, 26] }[id] || [-165, 6]; return orb(q[0], q[1], 106);
}
let tw = null, sunLon = 0;
function go(id, instant) {
  if (!MV[S.mode].some(v => v[0] === id)) id = MV[S.mode][0][0]; const wasBox = go.box; go.box = inBox(); if (wasBox !== undefined && wasBox !== go.box) instant = true;   // zwischen Block und Globus gibt es keinen Weg
  S.view = id; updAll(); placeOwn(0); const c = camPose(id); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); setUp(1); controls.update(); tw = null; } else tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1400 };
  legend(); changed(); if (LES) LES.refresh();
}
const chase = () => isF() && S.view !== 'all', me = () => FK2[S.view === 'west' ? 1 : 0].g;
function setUp(k) { const want = chase() && me().position.lengthSq() > 1 ? me().position.clone().normalize() : V(0, 1, 0); camera.up.lerp(want, k).normalize(); }
function shift() { const w = stage.clientWidth, h = stage.clientHeight; if (w > 760 && !inBox()) camera.setViewOffset(w, h, S.mode === 'wor' ? 105 : isF() ? 0 : 45, 0, w, h); else if (inBox() || isF() || S.mode === 'wor') camera.setViewOffset(w, h, 0, -h * 0.05, w, h); else camera.setViewOffset(w, h, 0, 0, w, h); }

/* ---------- Alles neu ---------- */
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function updAll() { if (isF()) S.p = S.pT; updPac(); updOverlay(); updWind(); updFlight(); }
function refresh() { updAll(); placeOwn(0); legend(); updTexts(); changed(); }
const MODE0 = { pac: {}, ev: { sec: 'anom', walk: false, m: 0 }, wor: { p: 1, col: 'rainA', places: true, clouds: false, wind: false, view: 'pac' }, nao: { p: 1, col: 'slp', iso: true, wind: true, track: true, clouds: false }, fly: { p: 1, col: 'none', jets: true, wind: false, clouds: false } };
function setMode(m, view) { if (S.mode !== m) { const keep = isN() && (m === 'nao' || m === 'fly') ? { p: S.pT, pT: S.pT } : {}; Object.assign(S, DEF, MODE0[m], { mode: m }, keep); S.pT = S.p; S.t = 0; S.play = m === 'fly' || m === 'ev'; if (m === 'wor') setProbe(-173, -2); if (m === 'nao') setProbe(8.5, 47.4); } refresh(); buildViews(); go(view || MV[m][0][0]); }
function legend() {
  const el = $('#legend'), bar = k => { const { L } = LUT[k], a = []; for (let i = 0; i <= 12; i++) { const c = L[Math.round(i * 255 / 12)]; a.push(`rgb(${mixC([200, 210, 222, 255], c, c[3] / 255).slice(0, 3).map(Math.round).join()})`); } return `<i class="rb" style="background:linear-gradient(90deg,${a.join()})"></i>`; }, grad = G => `<i class="rb" style="background:linear-gradient(90deg,${G.map(([v, c]) => `rgb(${c.slice(0, 3).join()}) ${((v - G[0][0]) / (G[G.length - 1][0] - G[0][0]) * 100).toFixed(0)}%`).join()})"></i>`; let h = '';
  if (inBox()) h = S.sec === 'anom' ? `<span>Surface: difference from normal</span><span class="rg">−3 ${bar('sstA')} +3 °C</span><span>Below: difference from normal</span><span class="rg">−6 ${grad(DRAMP)} +10 °C</span>` : `<span>Surface temperature</span><span class="rg">14 ${bar('sst')} 31 °C</span><span>Temperature below</span><span class="rg">8 ${grad(TRAMP)} 30 °C</span>`;
  else if (isF()) h = (S.view === 'all' ? '<span><i class="bx" style="--c:#ffd166;opacity:1"></i>Mean wind above 50 kt, 200 hPa</span>' : '') + '<span><i class="ds" style="--c:#94a3b8"></i>Great circle</span>';
  else { const c = S.col, n = { rainA: ['Rain: difference from normal', '−6', '+6 mm per day'], tA: ['Temperature: difference from normal', '−4', '+4 °C'], sstA: ['Sea temperature: difference from normal', '−3', '+3 °C'], slpA: ['Pressure: difference from normal', '−12', '+12 hPa'], slp: ['Pressure at sea level', '976', '1036 hPa'], rain: ['Rain', '0', '17 mm per day'], sst: ['Sea temperature', '14', '31 °C'] }[c]; if (n) h = `<span>${n[0]}</span><span class="rg">${n[1]} ${bar(c)} ${n[2]}</span>`; if (S.jets) h += '<span><i class="bx" style="--c:#ff8a3d;opacity:1"></i>Mean wind above 50 kt, 200 hPa</span>'; }
  if (S.quiz && !QZ.answered && S.quiz.type === 'picture' && inBox()) h = ''; if (el._h !== h) { el._h = h; el.innerHTML = h; } el.hidden = !h;
}

/* ---------- Werte oben rechts ---------- */
const row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, r2 = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, md = m => Math.round(m / 5) * 5 + ' m';
const seaDiff = o => Math.round((NK.height(147, o) - NK.height(272, o)) * 100 / 5) * 5;
const ORD = { rainA: 'rain', tA: 't', sstA: 'sst', slpA: 'slp', slp: 'slp', none: 't', rain: 'rain', sst: 'sst' };
function probeRows(o) {
  if (S.col === 'none') { const w = q => Math.hypot(NK.at('u2', PB.lon, PB.lat, q), NK.at('v2', PB.lon, PB.lat, q)) * NK.KTS; return row('Wind, 200 hPa', Math.round(w(o)) + ' kt') + row('In a normal winter', Math.round(w(Object.assign({}, o, { p: 0 }))) + ' kt'); }
  const k = ORD[S.col] || 'rain', d = NK.dif(k, PB.lon, PB.lat, o), m = NK.bil(NK.mean(k, o), PB.lon, PB.lat), a = NK.agree(k, PB.lon, PB.lat, o); if (Math.abs(S.p) < 0.05) return row('Difference', 'none');
  const val = k === 'rain' ? sgn(d, 1) + ' mm/day' : k === 'slp' ? sgn(d, 1) + ' hPa' : dgS(d); return row({ rain: 'Rain', t: 'Temperature', sst: 'Surface temp.', slp: 'Pressure' }[k], val) + (k === 'rain' && m > 0.3 ? row('Compared with normal', mmS(d / m * 100), 0, 1) : '') + (a ? row(isN() ? 'Winter months agreeing' : S.s === 'djf' ? 'Winters agreeing' : 'Summers agreeing', (d > 0 ? a[0] : a[1] - a[0]) + ' of ' + a[1], share(a) < 0.7 ? 'bad' : 'ok') : '');
}
let hudK = '';
function hud() {
  let t = '', h = '', c = '', cvd = null; const q = !open();
  if (q) { }
  else if (inBox()) { lbTC.pr = S.sec === 'anom' ? 3 : 1; const o = bo(), u = trade(o), n = n34Now(); t = S.mode === 'ev' ? evS(S.m) : S.box ? 'Winters since 1980' : pName() + ', Dec to Feb'; if (S.mode === 'ev' || S.box) cvd = S.mode === 'ev' ? drawEvent : drawRoni;
    h = row('Niño 3.4', dgS(n)) + (S.box ? '' : row(u > 0.6 ? 'Westerly, 170°E' : 'Trade wind, 170°E', kts(u)) + (S.mode === 'ev' ? '' : row('20 °C depth, 165°E', md(NK.d20(165, o)))) + row('20 °C depth, 95°W', md(NK.d20(265, o))) + (S.mode === 'ev' ? '' : row('Sea level, west higher by', '≈ ' + seaDiff(o) + ' cm', 0, 1) + row('Rain, 160°W', NK.pac('rain', 200, 0, o).toFixed(1) + ' mm/day', 0, 1))); c = S.box ? 'Relative index RONI of NOAA, December to February. Strong colour: at or beyond ±0.5 °C.' : ''; }
  else if (S.mode === 'wor') { t = `${latS(PB.lat)} ${lonS(PB.lon)}, ${S.s === 'djf' ? 'Dec to Feb' : 'Jun to Sep'}`; h = probeRows(now()); c = 'Tap the globe to move the marker.'; }
  else if (S.mode === 'nao') { const e = NK.centres(now()); t = pName(); h = row('Azores high', Math.round(e.az.v) + ' hPa') + row('Icelandic low', Math.round(e.ic.v) + ' hPa') + row('Lisbon − Reykjavik', Math.round(e.d) + ' hPa'); if (S.base) { t = 'NAO of the winters'; cvd = drawNaoW; c = 'Mean of December to March, in standard deviations.'; } else if (/A$/.test(S.col)) h += row(`${latS(PB.lat)} ${lonS(PB.lon)}`, '', 0, 1) + probeRows(now()).replace(/<tr>/g, '<tr class="mi">'); }
  else if (FK2[0].fl) { const a = FK2[0].fl, b = FK2[1].fl; t = pName() + ', FL390'; h = row('To Zürich', hm(a.h)) + row('To New York', hm(b.h)) + row('Both ways', hm(a.h + b.h), 0, 1); c = 'Cruise at 487 kt TAS in the mean wind.'; }
  setOut('#hudT', t); setOut('#hudTab', h); setOut('#hudCap', c); const e = $('#hudCv'); e.hidden = !cvd; if (cvd) { const k = cvd.name + (S.mode === 'ev' ? S.m.toFixed(1) : '') + isDark(); if (k !== hudK) { hudK = k; cvd(e.getContext('2d'), e.width, e.height, 25); } } $('#hud').classList.toggle('empty', !h && !cvd); $('#hud').classList.toggle('pic', !!cvd);
}

/* ---------- Menü ---------- */
const PTX = {
  pac: [['La Niña', 'The trade winds blow harder than usual. More cold water wells up in the east, the warm pool is pushed back to the west.', COLD], ['Normal', 'Steady trade winds hold the warm water in the west. It rains there, and the east stays cool and dry.', '#8796ab'], ['El Niño', 'The trade winds weaken. The warm water spreads eastwards and takes the rain and the rising air with it.', WARM]],
  nao: [['Negative NAO', 'High and low are both weak. The westerlies slacken, cold air reaches Europe from the east, and the lows move to the Mediterranean.', COLD], ['Mean winter', 'The average of all winters from 1979 to 2022.', '#8796ab'], ['Positive NAO', 'High and low are both strong. Strong westerlies carry mild, moist air to northern Europe, and the Mediterranean stays dry.', WARM]],
};
let panKey = '';
function drawPanels(now_) {
  if (now_ - lastPanel < 350) return; lastPanel = now_; const vis = n => !$(`[data-panel=${n}]`).hidden, key = [S.mode, S.p.toFixed(1), S.pT, S.m.toFixed(1), S.s, S.col, PB.lon, PB.lat, isDark(), $$('.ar-tab[aria-selected=true]')[0].dataset.tab, open()].join(); if (key === panKey) return; panKey = key;
  const say = (id, T_) => { const x = T_[S.p > 0.25 ? 2 : S.p < -0.25 ? 0 : 1]; setOut(id, `<b>${x[0]}</b>${x[1]}`); $(id).style.setProperty('--c', x[2]); };
  if (vis('pac')) { say('#pVer', PTX.pac); const a = $('#rCv'); drawRoni(a.getContext('2d'), a.width, a.height); }
  if (vis('ev')) { const a = $('#eCv'); drawEvent(a.getContext('2d'), a.width, a.height, 22); }
  if (vis('wor') && S.mode === 'wor') { const o = now(); setOut('#wTbl', PLACES.map(P => { const v = verdict(P, o); return `<tr><td><i style="--c:${v.c}"></i>${P.n}</td><td>${v.w}${v.a && !v.un ? `, ${v.n} of ${v.a[1]}` : ''}</td></tr>`; }).join('')); }
  if (vis('nao') && isN()) { say('#nVer', PTX.nao); const a = $('#nCv'); drawNaoW(a.getContext('2d'), a.width, a.height); if (isF() && FK2[0].fl) setOut('#fTbl', FK2.map((q, i) => r2(i ? 'Zürich to New York' : 'New York to Zürich', hm(q.fl.h)) + r2('Mean wind component', (q.fl.mean < 0 ? '−' : '+') + Math.abs(Math.round(q.fl.mean)) + ' kt')).join('')); else setOut('#fTbl', ''); }
}

/* ---------- Bedienung ---------- */
const need = m => { if (S.mode !== m) setMode(m); };
const done = () => { refresh(); syncUi(); };
const setP = v => { S.play = isF(); S.pT = v; if (isF()) S.t = 0; };
const segB = (id, f) => $$(id + ' [data-k]').forEach(b => b.addEventListener('click', () => { f(b.dataset.k); done(); }));
segB('#phP', k => { need('pac'); setP(+k); }); segB('#phW', k => { need('wor'); setP(+k); }); segB('#phN', k => { if (!isN()) setMode('nao'); setP(+k); });
segB('#secP', k => { need('pac'); S.sec = k; }); segB('#secE', k => { need('ev'); S.sec = k; }); segB('#seaS', k => { need('wor'); S.s = k; }); segB('#colW', k => { need('wor'); S.col = k; }); segB('#colN', k => { need('nao'); S.col = k; S.places = /A$/.test(k); S.iso = !S.places; S.track = !S.places; S.wind = !S.places; if (S.places && S.view === 'all') go('eu'); });
segB('#whatN', k => setMode(k));
const SWS = [['#wiP', 'wind', 'pac'], ['#waP', 'walk', 'pac'], ['#clP', 'clouds', 'pac'], ['#baP', 'base', 'pac'], ['#boP', 'box', 'pac'], ['#wiE', 'wind', 'ev'], ['#waE', 'walk', 'ev'], ['#clE', 'clouds', 'ev'], ['#plW', 'places', 'wor'], ['#wiW', 'wind', 'wor'], ['#jeW', 'jets', 'wor'], ['#clW', 'clouds', 'wor'], ['#isN', 'iso', 'nao'], ['#wiN', 'wind', 'nao'], ['#trN', 'track', 'nao'], ['#jeN', 'jets', 'nao'], ['#clN', 'clouds', 'nao']];
for (const [id, k, m] of SWS) $(id).addEventListener('change', e => { need(m); S[k] = e.target.checked; done(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (isF() && !S.play && S.t >= RUN - 0.05) S.t = 0; if (S.mode === 'ev' && !S.play && S.m >= 22.9) S.m = 0; S.play = !S.play; if (S.play && !isF() && S.mode !== 'ev') S.pT = S.p > 0.3 ? -1 : 1; if (!S.play) S.pT = S.p; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { if (isF()) { S.t = 0; S.play = true; } else if (S.mode === 'ev') { S.m = 0; S.play = true; } else setP(0); done(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; if (isF()) S.t = +tSl.value; else if (S.mode === 'ev') S.m = +tSl.value; else S.p = S.pT = Math.abs(+tSl.value) < 0.06 ? 0 : +tSl.value; done(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
const RC = new T.Raycaster(); let dn = null;
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; $('#hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6 || performance.now() - dn[2] > 500 || !open() || inBox() || isF()) return; const r = cv.getBoundingClientRect(); RC.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = RC.intersectObject(earth)[0]; if (h) { setProbe(...llOf(h.point)); done(); } });
const slider = () => isF() ? [0, RUN, 0.05, S.t] : S.mode === 'ev' ? [0, 23, 0.1, S.m] : [-1, 1, 0.05, S.p];
const tOutS = () => isF() ? hm(Math.min(S.t / RUN * HRS, FK2[1].fl ? FK2[1].fl.h : 9)).replace(' min', '') : S.mode === 'ev' ? evS(S.m) : phone() ? pName().split(' NAO')[0].replace('Mean winter', 'Mean') : pName();
function syncUi() {
  const pr = (id, v) => $$(id + ' [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v))); pr('#phP', S.pT); pr('#phW', S.pT); pr('#phN', S.pT); pr('#secP', S.sec); pr('#secE', S.sec); pr('#seaS', S.s); pr('#colW', S.col); pr('#colN', S.col); pr('#whatN', S.mode);
  $$('#evs [data-k]').forEach(b => b.classList.toggle('now', S.mode === 'ev' && Math.abs(S.m - b.dataset.k) < 0.3)); for (const [id, k] of SWS) $(id).checked = S[k]; $('#naoOpts').hidden = isF();
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); const [a, b, s, v] = slider(); tSl.min = a; tSl.max = b; tSl.step = s; tSl.value = v; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#timebar').hidden = !open(); if (LES) LES.refresh(); changed();
}
function buildInfo() {
  $('#evs').innerHTML = [[0, 'Jan 1997', 'Normal state, a lot of warm water in the west'], [2, 'Mar 1997', 'Westerly wind bursts near New Guinea'], [4, 'May 1997', 'The Kelvin wave reaches South America'], [11, 'Dec 1997', 'Peak of the event'], [16, 'May 1998', 'Cold water breaks through to the surface'], [20, 'Sep 1998', 'La Niña']].map(([m, a, b]) => `<button type="button" class="ev" data-k="${m}"><span>${a.replace(' 19', '<br>19')}</span><b>${b}</b></button>`).join(''); segB('#evs', k => { need('ev'); S.m = +k; S.play = false; });
  $('#specs').innerHTML = [['Surface water, normal', '≈ 29 °C west, 22–24 °C east'], ['Thermocline, normal', '≈ 150 m west, 30–40 m east'], ['Sea level, normal', '≈ 50 cm higher in the west'], ['El Niño starts at', '+0.5 °C in Niño 3.4'], ['La Niña starts at', '−0.5 °C in Niño 3.4'], ['Peak of both', 'November to January'], ['Return', 'every 2 to 7 years'], ['NAO, active season', 'November to April'], ['NAO, pressure difference', '≈ 38 hPa positive, 4 hPa negative']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; shift(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (Math.abs(a0 - camera.aspect) > 0.08 && LES && booted) go(S.view, true); changed(); }
window.addEventListener('resize', resize);
new MutationObserver(() => { applyTheme(); done(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); done(); });

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, acc = 0, holdT = 0;
function placeSun(dt) { if (inBox()) { keyL.position.set(-120, 200, 160); return; } const want = camLL()[0] - 34; let d = ((want - sunLon + 540) % 360) - 180; if (dt >= 0) d *= Math.min(1, dt * 2.5); sunLon += Math.abs(d) < 0.02 ? 0 : d; const p = P3(sunLon, isN() ? 8 : S.s === 'jjas' ? 20 : -14).normalize(); sunDir.copy(p); keyL.position.copy(p).multiplyScalar(300); }
function step(dt) {
  if (isF()) { if (S.play) { S.t = Math.min(RUN, S.t + dt); if (S.t >= RUN) { S.play = false; syncUi(); } uiDirty = true; } return; }
  if (S.mode === 'ev') { if (!S.play) return; acc += dt; if (acc > 0.12) { S.m = Math.min(23, S.m + acc * 1.1); acc = 0; if (S.m >= 23) { S.play = false; syncUi(); } updAll(); legend(); uiDirty = true; } return; }
  // Phase: gleitet zum Ziel; beim Abspielen pendelt sie zwischen beiden Lagen
  if (Math.abs(S.p - S.pT) > 1e-4) { acc += dt; if (acc > 0.08) { const d = S.pT - S.p, q = acc * 0.9; S.p = Math.abs(d) <= q ? S.pT : S.p + Math.sign(d) * q; acc = 0; holdT = 0; updAll(); legend(); uiDirty = true; } }
  else if (S.play) { holdT += dt; if (holdT > 1.6) { holdT = 0; S.pT = S.p > 0 ? -1 : 1; } }
}
function frame(now_, dt) {
  step(dt); const anim = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; CL.t += dt * anim; for (const m of [WIND, PW, WALK, TRK]) m.material.uniforms.uT.value += dt * anim; sfU.uT.value += dt * anim; bcU.uT.value += dt * anim * 0.6;
  shift(); const g = isF() ? me() : null, p0 = g && g.position.clone(); placeOwn(dt);
  if (tw) { if (chase()) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; } const u = clamp((now_ - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; controls.target.lerpVectors(tw.t0, tw.t1, e); camera.position.lerpVectors(tw.p0, tw.p1, e);
    if (!inBox()) { const rr = lerp(tw.p0.length(), tw.p1.length(), e); if (camera.position.length() < rr) { if (camera.position.length() < 1) camera.position.set(0, 1, 1); camera.position.setLength(rr); } } setUp(u >= 1 ? 1 : 0.12); if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else { if (chase()) { const d = g.position.distanceTo(p0); if (d < 20 && d > 0) { const q = new T.Quaternion().setFromUnitVectors(p0.clone().normalize(), g.position.clone().normalize()); camera.position.applyQuaternion(q); controls.target.applyQuaternion(q); } else if (d >= 20) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); } setUp(1); } controls.update(); if (!inBox() && camera.position.length() < RE + 6) camera.position.setLength(RE + 6); }
  placeSun(dt); scalePins(); placeHL();
  if (now_ - lastUi > 200 || uiDirty) { lastUi = now_; uiDirty = false; updTexts(); hud(); setOut('#tOut', tOutS()); if (document.activeElement !== tSl || S.play) tSl.value = slider()[3]; if (LES && LES.current >= 0) lesAfter(); call(); }
  drawPanels(now_); drawClouds(); drawBoxClouds(); renderer.render(scene, camera); updLabels(); dirty = false;
}
function tick(now_) { requestAnimationFrame(tick); const dt = clamp((now_ - last) / 1000, 0, 0.1); last = now_; if (S.halt || window.ENSO_STOP) return; frame(now_, dt); }
const callEl = $('#call');
function call() {
  let k = null; if (open()) { if (S.mode === 'ev') k = { c: 'amber', s: evS(S.m), b: EVT(S.m) }; else k = { c: S.p > 0.25 ? 'red' : S.p < -0.25 ? 'blue' : 'green', s: isN() ? 'Dec to Mar' : S.mode === 'wor' && S.s === 'jjas' ? 'Jun to Sep' : 'Dec to Feb', b: pName() }; }
  const key = k ? k.c + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.c : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : '';
}
const EVT = m => m < 1.5 ? 'Warm water waits in the west' : m < 3.3 ? 'Westerly wind bursts' : m < 6 ? 'Kelvin wave runs east' : m < 10 ? 'El Niño grows' : m < 13.5 ? 'Peak' : m < 16 ? 'Cold water spreads below' : m < 18 ? 'Sudden end' : 'La Niña';
// für Tests: bis zur Ruhe rechnen, ohne Bild
function settle() { for (let i = 0; i < 60 && (Math.abs(S.p - S.pT) > 1e-4); i++) step(0.1); if (tw) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); setUp(1); tw = null; } controls.update(); placeSun(-1); uiDirty = true; lastPanel = 0; }

/* ---------- Los ---------- */
const TAB_MODE = { pac: 'pac', ev: 'ev', wor: 'wor', nao: 'nao' }; let booted = false;
setProbe(PB.lon, PB.lat); buildEnv(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (booted) { if (n !== 'practice' && S.quiz) quizOff(); if (n === 'practice') newQuestion(); else if (TAB_MODE[n] && TAB_MODE[n] !== S.mode && !(n === 'nao' && isF())) setMode(TAB_MODE[n]); } syncUi(); }, onLayout: resize });
resize(); refresh(); buildViews(); go('all', true); placeSun(-1); syncUi(); showScore(); booted = true;
setTimeout(() => $('#hint').classList.add('gone'), 6000); requestAnimationFrame(t => { last = t; tick(t); });
