// Start: Zeit, Bedienung, Kameras, Beschriftungen, Werte oben rechts, Reiter «Polar», «Flights» und «Fly», Grösse, Bildschleife.
const padEl = $('#pad'), phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot', follows = v => v === 'chase' || v === 'side' || inCab(v);
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }
let callMsg = null, callT = 0; function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4500); }
const endT = () => S.mode === 'pol' ? MINU : S.mode === 'leg' ? legEnd() : flEnd();
function restart() { S.t = 0; S.hold = 0; callT = 0; boardBuild(); flBuild(); if (S.mode === 'th') thReset(); if (S.mode === 'man') manReset(); polStep.k = ''; tubeGeo([], OWNTR.geometry); advance(0); dirty = true; }
// im Mitflug und beim Kreisen läuft die Zeit nicht schneller als ×10
const rateNow = () => follows(S.view) && S.view !== 'side' ? Math.min(S.rate, AC.bank > 25 ? 4 : 10) : S.rate;
function advance(dt) {
  const d = dt * rateNow(); if (S.mode === 'th') { thStep(d); return; } if (S.mode === 'man') { manTick(d); manEvents(); return; }
  const e = endT(); if (S.t < e) S.t = Math.min(e, S.t + d); else if (dt > 0) { S.hold += dt; if (S.hold > (S.mode === 'pol' ? 9 : 7)) { S.t = 0; S.hold = 0; if (follows(S.view)) lastAnchor = null; } }
  if (S.mode === 'pol') polStep(S.t); else if (S.mode === 'leg') legStep(S.t); else flStep(S.t);
}

/* ---------- Selber fliegen ---------- */
function manStart() { setup({ mode: 'man', rate: 20 }, 'chase'); $('#manRes').hidden = true; say('blue', 'You have control', 'Glide to the Ridge, 11 NM', 6000); padShow(); }
function manOff() { if (S.mode === 'man') setup({ mode: 'race', rate: 40 }, 'over'); $('#manRes').hidden = true; }
function manEvents() {
  const q = MAN.q, s = MAN.said, P = PTS[q.i], once = (k, f) => { if (!s[k]) { s[k] = 1; f(); } }; if (!q || !P) return;
  if (q.end) { once('end', () => { const ok = q.end === 'home'; say(ok ? 'green' : 'red', 'Result', ok ? 'Montricher reached in ' + minT(q.t) + ' min' : q.end === 'low' ? 'Montricher reached, but too low for a pattern' : 'Too low: landing in a field', 60000); manCard(); }); return; }
  if (q.circ && q.h >= BASE - 2) once('base' + q.i, () => say('amber', 'Cloud base', 'Leave the thermal', 5000));
  if (!q.circ && !MAN.c.circ && q.i < PTS.length - 1 && dist(q, P) < 2.2) once('near' + q.i, () => say('green', 'Thermal at ' + P.n, 'Climb ' + fmt(rnd(MAN.task.climb[q.i] / FPM, 10)) + ' ft/min. Circle?', 6000));
  if (!q.circ && q.h - gM(q.x, q.z) < 250) once('low' + q.i, () => say('red', 'Low', 'Less than 800 ft above the ground', 5000));
}
function manCard() {
  const q = MAN.q, g = { ...MAN.g }, e = $('#manRes'), r = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`; let n = 0; const c = { auto: true }; while (!g.end && n++ < 9000) manStep(g, c, MAN.task, 0.5); const ok = q.end === 'home', D = LSUM[5] * 1000; e.hidden = false;
  e.innerHTML = `<h3 class="ar-h3">Your flight</h3><p class="mr ${ok ? 'ok' : 'bad'}">${ok ? 'Montricher reached' : q.end === 'low' ? 'Arrived too low' : 'Landed on the way'}</p><table class="res">` + r('Time', minT(q.t) + ' min') + (ok ? r('Average speed', kts(D / q.t)) : r('Still to go', nmT((LSUM[5] - courseS(q)) * 1000), 1)) + r('MacCready pilot', minT(g.t) + ' min · ' + kts(D / g.t)) + (q.end !== 'out' ? r('Height above the field', ftT(q.h - HOME.h), !ok) : '') + `</table><p class="scrcap">${!ok ? 'Take one more climb, or glide slower when you are low.' : q.t < g.t + 60 ? 'As fast as the MacCready pilot. Very good.' : 'Follow the needle on the ring: faster in sink, slower in lift. And leave out weak thermals.'}</p>`; padShow();
  if (phone() && !$('[data-panel=fly]').hidden) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const CTRL = { slow: () => { MAN.c.v = clamp(MAN.c.v - 5 * KT, 38 * KT, 105 * KT); }, fast: () => { MAN.c.v = clamp(MAN.c.v + 5 * KT, 38 * KT, 105 * KT); }, circ: () => { MAN.c.circ = !MAN.c.circ; }, again: () => { restart(); $('#manRes').hidden = true; go(S.view); } };
$$('#pad [data-c]').forEach(b => b.addEventListener('click', () => { if (S.mode !== 'man') return; CTRL[b.dataset.c](); padShow(); changed(); }));
function padShow() { if (S.mode !== 'man' || !MAN.c) return; const q = MAN.q, c = MAN.c, b = $('#pad [data-c=circ]'); setOut('#pIas', kts(c.v)); setOut('#pCirc', q.circ ? (c.circ ? 'Leave' : 'Leaving') : c.circ ? 'Will circle' : q.i < PTS.length - 1 ? 'Circle' : 'Final'); b.setAttribute('aria-pressed', c.circ); b.disabled = !!q.end || !q.circ && q.i >= PTS.length - 1; setOut('#pNext', q.end ? 'finished' : 'at ' + PTS[q.i].n); }

/* ---------- Beschriftungen ---------- */
const bl = (x, y) => GROW.localToWorld(V(x, y, 0.02)), pol = () => S.mode === 'pol', full = () => S.t >= MINU * 0.55;
const lbSel = label('', '', COL.own, () => V(AC.x, AC.y - (S.mode === 'pol' ? 0.03 : 0), AC.z), () => AC.on && !inCab(S.view) && S.view !== 'chase' && (S.mode !== 'th' || S.cmp), 1), lbOpt = label('', '', '#15a34a', () => { const q = polPt(Vopt()); return bl(q.x, q.y); }, () => pol() && S.tan && full() && Math.abs(Vk() - Vopt()) > 0.6, 3), lbClimb = label('Climb', '', COL.up, () => bl(0, ky(S.mc)), () => pol() && S.mc > 0 && full(), 2), lbAvg = label('Average speed', '', '#e8590c', () => bl(kx(avgSpeed(Vk(), S.mc * FPM, S.air * FPM, S.m) / KT), 0), () => pol() && S.mc > 0 && !S.hw && full(), 2);
const lbG = [0, 1, 2, 3].map(i => label('', '', '#fff', () => GHOSTS[i].position, () => GHOSTS[i].visible && S.mode !== 'pol' && !inCab(S.view), 3));
PTS.forEach((p, i) => label(p.n, i === 5 ? 'airfield' : i === 0 ? 'start' : '', i === 5 ? '#1d6fe0' : '#64748b', () => V(p.x, p.h / 1000 + 0.05, p.z), () => ['race', 'man'].includes(S.mode) || S.mode === 'home' && i === 5 || S.mode === 'dol' && (i === 0 || i === 2) || S.mode === 'th' && i === 2, i === 5 ? 2 : 6));
label('1,000 ft above the field', '', '#15a34a', () => V(HOME.x, (HOME.h + SAFE) / 1000, HOME.z), () => S.mode === 'home' && !S.reach && S.view !== 'top', 4);
function labelText() {
  const t = LEGNOW.t, col = (o, c) => o.d.style.setProperty('--c', c);
  if (S.mode === 'pol') { const best = !S.v && S.tan; setLabel(lbSel, best ? S.mc ? 'Speed to fly' : S.hw || S.air ? 'Longest distance' : 'Best glide' : Math.abs(Vk() - vMin(S.m)) < 0.8 ? 'Minimum sink' : kts(Vk()), best || Math.abs(Vk() - vMin(S.m)) < 0.8 ? kts(Vk()) : ''); setLabel(lbOpt, S.mc ? 'Speed to fly' : S.hw || S.air ? 'Longest distance' : 'Best glide', kts(Vopt())); setLabel(lbClimb, 'Climb', '+' + S.mc + ' ft/min'); setLabel(lbAvg, 'Average speed', kts(avgSpeed(Vk(), S.mc * FPM, S.air * FPM, S.m))); col(lbSel, COL.own); }
  else if (S.mode === 'leg') { const D = LEGNOW.D, f = q => t >= q.T ? 'back up in ' + minT(q.T) : kts(q.v); if (D.length) { setLabel(lbSel, D[1].name, f(D[1])); setLabel(lbG[0], D[0].name, f(D[0])); setLabel(lbG[1], D[2].name, f(D[2])); col(lbSel, D[1].c); col(lbG[0], D[0].c); col(lbG[1], D[2].c); } }
  else if (S.mode === 'th') { setLabel(lbSel, S.bank + '°', ftT(AC.h)); TH1.L.slice(1).forEach((q, i) => { setLabel(lbG[i], q.b0 + '°', ftT(q.h)); col(lbG[i], [COL.slow, COL.fast][i]); }); col(lbSel, COL.own); }
  else if (S.mode === 'man') { setLabel(lbSel, 'You', ftT(AC.h, 100)); setLabel(lbG[0], 'MacCready pilot', ftT(MAN.g.h, 100)); col(lbSel, COL.own); col(lbG[0], COL.best); }
  else { const M0 = flMain(); let g = 0; for (const f of FL) if (f.now) { const o = f === M0 ? lbSel : lbG[g++], e = f.now.end; setLabel(o, f.n, e ? f.R.res.k === 'home' ? (S.mode === 'home' ? ftT(f.R.res.h) + ' above the field' : 'arrives after ' + minT(last(f.R))) : S.mode === 'dol' ? ftT(f.now.h, 10) : f.R.res.k === 'low' ? ftT(f.R.res.h) + ' above the field' : 'lands in a field' : ftT(f.now.h, 100)); col(o, f.c); } }
}

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['top', 'Map', 'Map']], viewOk = v => v === 'over' || (v === 'top' ? ['race', 'dol', 'home', 'man'].includes(S.mode) : v === 'pilot' || v === 'side' ? !onBoard() : true);
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG)), acP = () => V(AC.x, AC.y, AC.z), VT = Math.tan(20 * DEG);
// freier Teil des Bilds neben den Werten (Breite) und das Seitenverhältnis darin
const hudW = () => { const h = $('#hud'); return !phone() && h && h.offsetParent ? h.offsetWidth + 24 : 0; }, freeAsp = () => Math.max(0.5, (stage.clientWidth - hudW()) / (stage.clientHeight || 1));
// Bild c mit Breite w und Höhe h aus Richtung d; die Werte rechts und die Anzeigen unten links bleiben daneben frei
const insH = () => onBoard() ? 0 : phone() ? 90 : 150;
function shot(c, w, h, d, k) { const H = stage.clientHeight || 1, fr = clamp(1 - insH() / H, 0.5, 1), D = Math.max(w / 2 / freeAsp(), h / 2 / fr) / VT * (k || 1.12), u = d.clone().normalize(), rt = u.clone().multiplyScalar(-1).cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(u.clone().multiplyScalar(-1)), sh = rt.multiplyScalar(hudW() / 2 * D * PX.k).addScaledVector(up, -insH() / 2 * D * PX.k); return { t: c.clone().add(sh), p: c.clone().add(sh).addScaledVector(u, D) }; }
// Mitte der Fliegenden, ruhig nachgeführt (Übersicht im Rennen, im Delfinflug und beim Selberfliegen)
const PACK = V(0, 2, 0); let packOk = false; const packed = () => ['race', 'dol', 'man'].includes(S.mode);
function packStep(dt) { const L = [OWN.position, ...GHOSTS.filter(g => g.visible).map(g => g.position)], m = V(0, 0, 0); if (S.mode === 'man') m.copy(L[0]); else { L.forEach(p => m.add(p)); m.multiplyScalar(1 / L.length); } m.y = 1.9; if (!packOk || tw || PACK.distanceTo(m) > 6) { PACK.copy(m); packOk = true; } else PACK.lerp(m, Math.min(1, dt * 1.6)); }
const mid = (a, b, h) => V((a.x + b.x) / 2, h, (a.z + b.z) / 2);
function camPose(id) {
  const t = acP(), h = dirT(chaseHdg()), n = dirT(chaseHdg() + 90), f = Math.max(phone() ? 1.2 : 1, 1.1 / camera.aspect), up = V(0, 1, 0);
  if (id === 'chase') { const b = (onBoard() ? 0.55 : 0.042) * f; return { t: t.clone().addScaledVector(h, b * 0.7).addScaledVector(up, -b * 0.06), p: t.clone().addScaledVector(h, -b).addScaledVector(n, b * 0.3).addScaledVector(up, b * 0.34) }; }
  if (id === 'pilot') return { p: t.clone(), t: t.clone().addScaledVector(h, 0.02) };
  if (id === 'side') { if (S.mode === 'th') return shot(V(TC.x, AC.y, TC.z), 0.62, 0.42, V(0.55, 0.05, 0.85)); const L = S.mode === 'dol' ? 2.4 : 0.09; return { t: t.clone(), p: t.clone().addScaledVector(sideN(), L * f).addScaledVector(up, L * 0.16) }; }
  if (onBoard()) { const w = PAN.x1 - PAN.x0, H = PAN.y1 - PAN.y0; return shot(bP((PAN.x0 + PAN.x1) / 2, (PAN.y0 + PAN.y1) / 2), w, H, BN.clone().addScaledVector(BU, -0.16).addScaledVector(up, 0.2), phone() ? 1.06 : 1.14); }
  if (S.mode === 'th') return shot(V(TC.x, 1.22 + AC.y * 0.45, TC.z), 0.72, 0.8, V(0.5, 0.12, 0.8), 1.02);
  if (S.mode === 'home') { const a = homeStart(S.km), top = id === 'top', c = mid(a, HOME, top ? 0.8 : 0.95); if (S.reach) return top ? shot(V(HOME.x + 4, 0.8, HOME.z - 5), 40, 36, V(0, 1, 0.02), 1.1) : shot(V((a.x + HOME.x) / 2, 0.9, (a.z + HOME.z) / 2), 26, 15, V(0.35, 0.6, 0.72), 1.1); return top ? shot(c, S.km * 0.95, S.km * 0.95, V(0, 1, 0.02), 1.15) : shot(c, S.km * 1.02, S.km * 0.34, V(0.9, 0.3, 0.42), 0.95); }
  if (id === 'top') { const d = S.mode === 'dol', c = d ? mid(PTS[0], DEND, 1.9) : mid(PTS[0], PTS[5], 1.2); return shot(c, d ? 24 : 38, d ? 20 : 48, V(0, 1, 0.02), 1.12); }
  return S.mode === 'dol' ? shot(PACK, 12, 4, V(0.62, 0.2, 0.8), 1.1) : shot(PACK, 19, 7, V(0.86, 0.3, 0.56), 1.05);
}
// Kurs für die Kamera dahinter: im Aufwind dreht sie nicht mit
let camH = 45; const circNow = () => AC.bank > 15 || AC.bank < -15, chaseHdg = () => camH, sideN = () => { const d = dirT(S.mode === 'dol' || S.mode === 'race' || S.mode === 'man' ? trkTo(PTS[0], PTS[5]) - 90 : HTRK - 90); return d; };
const anchor = v => S.mode === 'th' && (v === 'over' || v === 'side') ? V(TC.x, v === 'side' ? AC.y : AC.y * 0.45, TC.z) : follows(v) ? acP() : v === 'over' && packed() ? PACK.clone() : V(0, 0, 0);
let tw = null, lastAnchor = null, lastH = 45;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setFov() { const f = inCab(S.view) ? (camera.aspect < 1.3 ? 72 : 62) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function go(id, instant) {
  if (!viewOk(id)) id = 'over'; const cab0 = inCab(S.view); S.view = id; setFov(); controls.enabled = !inCab(id); camH = AC.hdg; lastH = camH; placeOwn(); packOk = false; packStep(0); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === id); b.hidden = !viewOk(b.dataset.v); }); showBtn(id); lastAnchor = anchor(id); camera.up.set(0, 1, 0);
  if (instant || inCab(id) || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1200, p1: c.p, t1: c.t }; changed();
}
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion();
function followCam(dt) {
  const v = S.view, an = anchor(v); if (!circNow() || inCab(v)) camH = w360(camH + w180(AC.hdg - camH) * Math.min(1, dt * 3 + 0.02));
  if (inCab(v)) { OWN.scale.setScalar(1); placeOwn(); OWN.updateMatrixWorld(true); camera.position.copy(EYE).applyMatrix4(OWN.matrixWorld); camera.quaternion.copy(OWN.quaternion).multiply(FX).multiply(_q.setFromAxisAngle(V(1, 0, 0), -9 * DEG)); camera.updateMatrixWorld(); lastAnchor = an; return; }
  if (tw) { const c = camPose(v); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = camH; return; }
  if (!lastAnchor) { go(v, true); return; } const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 3) { go(v, true); return; } camera.position.add(d); controls.target.add(d);
  if (v === 'chase') { const dh = w180(camH - lastH) * DEG; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); } lastH = camH;
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`, ms = v => ` <small>${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)} m/s</small>`;
const windT = () => S.hw ? Math.abs(S.hw) + ' kt ' + (S.hw > 0 ? 'head' : 'tail') : 'calm', NAMES = { pol: 'After one minute', leg: 'One leg, 2.2 NM', th: 'In the thermal', race: 'Soliat to Montricher', dol: 'Dolphin flight', home: 'Final glide', man: 'You have control' };
function hudHtml() {
  if (S.mode === 'pol') { const v = Vk(), s = sinkOf(v, S.m), g = glideRatio(v, S.air * FPM, S.hw * KT, S.m); return row('Airspeed', kts(v)) + row('Sink rate', sinkT(s)) + (S.hw ? row('Wind', windT()) : '') + (S.air ? row('Vertical speed', ftm(S.air * FPM - s)) : '') + row(S.hw ? 'Ratio over ground' : 'Glide ratio', g > 300 ? 'climbs' : g < 0 ? '–' : g.toFixed(0)) + (S.mc ? row('Average speed', kts(avgSpeed(v, S.mc * FPM, S.air * FPM, S.m))) : g > 300 ? '' : row('From 1,000 ft', VALS.per())) + row('Mass', kg(S.m), 0, 1); }
  if (S.mode === 'leg') return '<tr><th></th><th>Height lost</th><th>Time</th></tr>' + LEGNOW.D.map(q => `<tr><td>${kts(q.v)}</td><td>${ftT(q.loss, 10)}</td><td class="ok">${LEGNOW.t >= q.T ? minT(q.T) : minT(LEGNOW.t)}</td></tr>`).join('');
  if (S.mode === 'th') return row('Altitude', ftT(AC.h, 10)) + row('Vertical speed', ftm(AC.vs), AC.vs < 0 ? 'bad' : 'ok') + row('Average climb', ftm(meanClimb(thO(S.bank)))) + row('Bank', Math.round(TH1.L[0].bank) + '°', 0, 1) + row('Airspeed', kts(AC.v), 0, 1);
  const tim = row('Time', minT(S.t)); if (S.mode === 'man') { const q = MAN.q, last_ = q.i === PTS.length - 1; return tim + row('Altitude', ftT(q.h, 100)) + row('Above ground', ftT(Math.max(0, q.h - gM(q.x, q.z)), 100), q.h - gM(q.x, q.z) < 300 ? 'bad' : 'ok') + row('Airspeed', kts(q.v)) + row('To ' + PTS[q.i].n, q.circ ? 'here' : nmT(dist(q, PTS[q.i]) * 1000)) + (last_ ? row('Arrive at', arrTxt(q), arrM(q) < SAFE - 20 ? 'bad' : 'ok') : row('Climb there', fmt(rnd(MAN.task.climb[q.i] / FPM, 10)) + ' ft/min', 0, 1)); }
  if (S.mode === 'home') { const d = dist(AC, HOME), v = FL[0].R.v0, a = AC.h - HOME.h - d * 1000 / glideRatio(v, 0, S.hw * KT, S.m); return row('To Montricher', nmT(d * 1000)) + row('Above the field', ftT(AC.h - HOME.h)) + row('Arrive with', a < 0 ? 'short' : ftT(a), a < SAFE - 15 ? 'bad' : 'ok') + row('Airspeed', kts(v)) + row('Wind', windT(), 0, 1) + row('Ratio over ground', glideRatio(v, 0, S.hw * KT, S.m).toFixed(0), 0, 1); }
  return '<tr><th></th><th>Speed</th><th>Altitude</th></tr>' + FL.map(f => f.now ? `<tr><td><i class="dt" style="--c:${f.c}"></i>${f.n}</td><td>${f.now.end ? minT(last(f.R)) : kts(f.now.v)}</td><td class="ok">${ftT(f.now.h, 100)}</td></tr>` : '').join('') + row('Time', minT(S.t)).replace('<td class', '<td></td><td class');
}
const arrM = q => q.h - HOME.h - dist(q, HOME) * 1000 / glideRatio(MAN.c.v, 0, 0, M1), arrTxt = q => { const a = arrM(q); return a < 0 ? 'short' : ftT(a) + ' above'; };
const callEl = $('#call'); function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }

/* ---------- Menüs ---------- */
const FLIGHTS = [['race', 'Race', 'Soliat to Montricher'], ['leg', 'One leg', 'Three speeds, 2.2 NM'], ['dol', 'Dolphin flight', 'Lift and sink in turn'], ['th', 'Thermal', 'Over the Chasseron'], ['home', 'Final glide', 'To Montricher']], RATE0 = { pol: 10, leg: 20, th: 4, race: 40, dol: 20, home: 40, man: 20 };
$('#flPick').innerHTML = FLIGHTS.map(([m, n, s], i) => `<button type="button" data-m="${m}"${i === 4 ? ' class="wide"' : ''}>${n}<small>${s}</small></button>`).join('');
$$('#flPick [data-m]').forEach(b => b.addEventListener('click', () => setup({ mode: b.dataset.m, rate: RATE0[b.dataset.m], climb: S.climb }, 'over')));
const seg_ = (id, k) => $$(id + ' button').forEach(b => b.addEventListener('click', () => act(k + ':' + b.dataset.k))); [['#climbSeg', 'climb'], ['#setsSeg', 'sets'], ['#bankSeg', 'bank'], ['#offSeg', 'off'], ['#rtSeg', 'rt'], ['#mSeg', 'm'], ['#hMc', 'mc']].forEach(a => seg_(...a));
$$('#rateSeg button').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.k; syncUi(); }));
const SL = [['#pV', 'v', 'pol'], ['#pMc', 'mc', 'pol'], ['#pHw', 'hw', 'pol'], ['#pAir', 'air', 'pol'], ['#hKm', 'km'], ['#hHw', 'hw'], ['#fV', 'fast']]; let slT = 0;
for (const [id, k, m] of SL) $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'km') S.h0 = 0; if (m && S.mode !== 'pol') { S.mode = 'pol'; go('over'); } if (m) { S.t = MINU; S.hold = 0; } uiOut(); changed(); clearTimeout(slT); slT = setTimeout(() => { if (!m) restart(); if (S.mode === 'home') go(S.view); syncUi(); }, 140); });
$('#pBest').addEventListener('click', () => { S.v = 0; changed(); syncUi(); }); $('#pTwo').addEventListener('change', e => { S.two = e.target.checked; changed(); syncUi(); }); $('#reachBtn').addEventListener('change', e => { S.reach = e.target.checked; changed(); syncUi(); }); $$('#h0Seg button').forEach(b => b.addEventListener('click', () => { S.h0 = b.dataset.k === '0' ? 0 : rnd((homeNeed() - HOME.h) / FT + +b.dataset.k, 50); restart(); syncUi(); }));
$('#manBtn').addEventListener('click', () => { if (S.mode === 'man') manOff(); else manStart(); }); $('#manNew').addEventListener('click', () => { S.seed = S.seed % 12 + 1; manStart(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'; function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = [1, 2, 4, 10, 20, 40].find(r => r > S.rate) || 1; syncUi(); });
const KEYC = { ArrowUp: 'fast', ArrowDown: 'slow', c: 'circ', Enter: 'circ' };
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox') return; if (S.mode === 'man' && KEYC[e.key] && !(e.key === 'Enter' && e.target.tagName === 'BUTTON') && !e.ctrlKey && !e.metaKey) { if (KEYC[e.key] !== 'circ' || !$('#pad [data-c=circ]').disabled) CTRL[KEYC[e.key]](); padShow(); e.preventDefault(); e.stopImmediatePropagation(); return; } if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } }, true);
function uiOut() {
  const o = (id, v, t) => { $(id).value = v; setOut(id + 'O', t); }; o('#pV', S.v || Math.round(Vopt() / KT), S.v ? S.v + ' kt' : 'best, ' + kts(Vopt())); o('#pMc', S.mc, S.mc ? S.mc + ' ft/min' : 'zero'); for (const id of ['#pHw', '#hHw']) o(id, S.hw, S.hw ? Math.abs(S.hw) + ' kt ' + (S.hw > 0 ? 'headwind' : 'tailwind') : 'calm'); o('#pAir', S.air, S.air ? ftm(S.air * FPM) : 'still'); o('#hKm', S.km, nmT(S.km * 1000)); o('#fV', S.fast, S.fast + ' kt');
}
function polTable() { const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, v = Vk(); return r('Airspeed', kts(v)) + r('Sink rate', sinkT(sinkOf(v, S.m)) + ms(sinkOf(v, S.m))) + r(S.hw ? 'Glide ratio over the ground' : 'Glide ratio', VALS.ld()) + (S.mc ? r('Average speed', VALS.avg()) : '') + r('Minimum sink speed', kts(vMin(S.m))) + r('Best glide, still air', kts(vBest(S.m))) + r('Stall speed', kts(vStall(S.m))); }
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`; if (S.mode === 'race') return FL.map(f => r(`<i class="dt" style="--c:${f.c}"></i>${f.n}, ${kts(f.R.vg)}`, f.R.res.k === 'home' ? minT(last(f.R)) + ' · ' + kts(f.R.avg) : 'lands on the way')).join('');
  if (S.mode === 'leg') return legData().map(q => r(`<i class="dt" style="--c:${q.c}"></i>${q.name}, ${kts(q.v)}`, '−' + ftT(q.loss, 10) + ' · ' + minT(q.T))).join(''); if (S.mode === 'dol') return FL.map(f => r(`<i class="dt" style="--c:${f.c}"></i>${f.n}`, '−' + ftT(f.R.loss, 10) + ' · ' + (f.R.eq / KT).toFixed(1) + ' kt')).join('');
  if (S.mode === 'th') { const c = circle(S.bank, S.W0, S.Rt, S.m); return r('Airspeed', kts(c.v)) + r('Radius', ftT(c.R, 10)) + r('Sink rate of the glider', sinkT(c.sink)) + r('Average climb', ftm(meanClimb(thO(S.bank)))) + r('Load factor', c.n.toFixed(2)); }
  if (S.mode === 'home') return r('Speed', kts(FL[0].R.v0)) + r('Needed above the field', VALS.need()) + r('Start above the field', VALS.above()) + r('Arrival', VALS.arr()) + r('Time', VALS.time()); return '';
}
function syncUi() {
  boardBuild(); flBuild(); const pr = (id, k) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(S[k]) === b.dataset.k)), man = S.mode === 'man'; [['#climbSeg', 'climb'], ['#setsSeg', 'sets'], ['#bankSeg', 'bank'], ['#offSeg', 'off'], ['#rtSeg', 'Rt'], ['#mSeg', 'm'], ['#hMc', 'mc'], ['#rateSeg', 'rate']].forEach(a => pr(...a));
  $$('#flPick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === b.dataset.m)); $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); }); { const d = S.h0 ? S.h0 - (homeNeed() - HOME.h) / FT : 0; $$('#h0Seg button').forEach(b => b.setAttribute('aria-pressed', Math.abs(d - b.dataset.k) < 60)); }
  uiOut(); $('#pTwo').checked = S.two; $('#reachBtn').checked = S.reach; const mb = $('#manBtn'); mb.textContent = man ? 'Stop flying' : 'Take control'; mb.classList.toggle('prim', !man); document.body.classList.toggle('man', man); stage.classList.toggle('quiz-on', !!S.quiz && !QZ.answered); padEl.hidden = !man; padShow();
  $$('#camSeg [data-v]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === S.view); b.hidden = !viewOk(b.dataset.v); }); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', NAMES[S.mode]); $('#varF').hidden = onBoard() || inCab(S.view); $('#inst').hidden = inCab(S.view);
  const cab = inCab(S.view), it = S.mode === 'pol' ? [['#ffffff', S.two ? 'Polar ' + kg(S.m) : 'Polar'], ...(S.two ? [['#c79bff', 'Polar ' + kg(S.m === M1 ? M2 : M1)]] : []), ...(S.hw || S.air ? [['#c4d0e0', 'Still air']] : []), ...(S.tan ? [[COL.best, 'Tangent']] : [])] : S.mode === 'th' ? [[COL.up, 'Rising air'], [COL.dn, 'Sinking air']] : S.mode === 'dol' ? [[COL.up, 'Rising air'], [COL.dn, 'Sinking air']] : S.mode === 'home' ? S.reach ? [['#29cc6b', 'Arrive with 1,000 ft'], ['#ffb821', 'Just in reach']] : [[COL.own, 'Flight path'], [COL.best, 'Height needed']] : []; $('#legend').hidden = cab || !it.length; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
  PATHS.visible = !cab && !(S.reach && S.mode === 'home'); OWNTR.visible = !cab; NEEDL.visible = !cab && !S.reach; HWALL.visible = S.mode === 'home' && !cab && !S.reach && S.view !== 'top'; if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } changed();
}
function buildInfo() { $('#specs').innerHTML = [['Wing span · length', '17 m · 8.35 m'], ['Mass, one pilot · maximum', '470 · 600 kg'], ['Best glide ratio', '34 at 49 kt'], ['Minimum sink', '125 ft/min at 37 kt'], ['Stall speed, 470 · 600 kg', '35 · 40 kt'], ['Never exceed speed', '151 kt (280 km/h)']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Grösse und Bildschleife ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setFov(); dirty = true; if (Math.abs(a0 - camera.aspect) > 0.02 && !tw && S.said) go(S.view, true); }
window.addEventListener('resize', resize); let lastPanel = 0; function changed() { dirty = true; lastPanel = 0; }
OWN.traverse(o => o.layers.enable(1)); { const l = new T.PointLight(0xffffff, 0.7, 0.004, 1); l.position.copy(EYE).add(V(-0.0002, 0.0003, 0.0002)); l.layers.set(1); OWN.add(l); } scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); }); renderer.autoClear = false;
let lastT = performance.now(), lastUi = 0;
function render(now, dt) {
  const cab = inCab(S.view); placeOwn(); packStep(dt || 0); followCam(dt || 0);
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else if (!cab) controls.update();
  const low = hAt(camera.position.x, camera.position.z); if (!cab && camera.position.y < low + 0.01) { camera.position.y = low + 0.01; camera.lookAt(controls.target); }
  terrU.uReach.value = S.reach && S.mode === 'home' ? 1 : 0; if (S.reach && S.mode === 'home') { const v = speedTo(0, 0, S.hw * KT, S.m), u = Math.sin(HTRK * DEG), w = -Math.cos(HTRK * DEG); terrU.uAc.value.set(AC.x, AC.h / 1000, AC.z); terrU.uGl.value.set(v / 1000, sinkOf(v, S.m) / 1000, -u * S.hw * KT / 1000, -w * S.hw * KT / 1000); }
  terrU.uT.value = COLS.material.uniforms.uT.value = COLB.material.uniforms.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1);
  scalePlanes(); placeOwn(); terrLod(); CU.step(); BRETT.draw(); labelText(); for (const p of OWN.userData.crew) p.visible = true;
  const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : camera.position.distanceTo(OWN.position)) * 0.06, 0.001, 1.2); if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 260; camera.updateProjectionMatrix(); }
  renderer.clear(); if (cab) OWN.visible = false; renderer.render(scene, camera);
  if (cab) { const n0 = camera.near; OWN.visible = true; OWN.userData.crew[0].visible = false; camera.layers.set(1); camera.near = 0.00008; camera.far = 0.05; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.render(scene, camera); camera.layers.set(0); camera.near = n0; camera.far = 260; camera.updateProjectionMatrix(); }
  updLabels(); updCall(now); PROF.draw(); if (!onBoard()) VAR.draw();
}
let rA = 0, rE = 0; function moveParts(dt) { const e = clamp(-(AC.vs + 0.8) * 0.02, -0.2, 0.2), a = clamp((AC.bank - AC.roll) / Math.max(dt, 0.02) / 40, -1, 1); AC.roll = AC.bank; rA = lerp(rA, a, 0.2); rE = lerp(rE, e + (circNow() ? -0.35 : 0), 0.2); ruder(OWN, rA, rE, rA * 0.6); }
function tick(now) {
  if (!window.GLIDE_STOP) requestAnimationFrame(tick); const dt = clamp((now - lastT) / 1000, 0, 0.1); lastT = now; advance(S.play ? dt : 0); moveParts(dt); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } if (now - lastPanel > 300) { lastPanel = now; if (!$('[data-panel=polar]').hidden) { POLC.draw(); setOut('#polTbl', polTable()); } if (!$('[data-panel=flights]').hidden) setOut('#flyTbl', flyTable()); } if (S.mode === 'man') padShow(); if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; }); controls.maxDistance = 140; controls.minDistance = 0.012; controls.maxPolarAngle = Math.PI * 0.62; camera.far = 260; camera.updateProjectionMatrix();
S.said = {}; resize(); restart(); applyTheme(); buildInfo(); buildLessons();
Rahmen.init({ onTab: n => {
  if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) quizOff();
  if (n !== 'fly' && n !== 'practice' && S.mode === 'man') manOff(); if (n === 'polar' && S.mode !== 'pol') setup({ mode: 'pol', mc: 0 }, 'over'); if (n === 'flights' && (S.mode === 'pol' || S.mode === 'man')) setup({ mode: 'race', rate: 40 }, 'over'); if (n === 'fly' && S.mode === 'pol') setup({ mode: 'race', rate: 40 }, 'over');
  if (n === 'lessons' && LES && LES.current >= 0 && S.mode !== lessonItems[LES.current].set.mode) { const { view, ...o } = lessonItems[LES.current].set; setup(o, view); } changed();
}, onLayout: resize });
if (LES.current < 0) setup({ mode: 'pol', tan: true }, 'over'); syncUi(); go(S.view, true); setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { lastT = t; tick(t); });
