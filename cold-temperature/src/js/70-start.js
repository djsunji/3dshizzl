// Start: Temperatur gleiten lassen, Flug abspielen, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menüs «Table» und «Fly», Bildschleife.

/* ---------- Flugzeug ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 3600); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
const AIRV = v => v === 'col' || v === 'msa';
function events() {
  const a = S.ac, f0 = n => fmt(near10(n)), near = (s, d) => Math.abs(a.s - s) < (d || 0.12);
  if (near(PR.faf)) once('faf', () => say('blue', 'NORDA, D9', `Altimeter ${f0(a.ind)} ft, true ${f0(a.ft)} ft`));
  if (near(HILL.s, 0.1) && S.app === 'lnav') once('hill', () => { const c = a.ft - HILL.ft; say(c < 110 ? 'red' : c < 235 ? 'amber' : 'green', 'Over the hill', c > 0 ? f0(c) + ' ft clearance' : 'Below the top of the hill'); });
  if (near(PR.sdf) && S.app === 'lnav') once('sdf', () => say('blue', 'TINDE, D4.5', 'Descend to the minimum'));
  if (a.ph === 'fin' && a.ind <= FL.dec + 6 && a.s < 5) once('min', () => say('amber', S.app === 'lnav' ? 'MDA' : 'DA', `Altimeter ${f0(FL.dec)} ft, true ${f0(trueFt(FL.dec, S.tv, S.inv))} ft`));
  if (a.ph === 'ga') { once('ga', () => say('blue', 'Go around', `Climb to ${f0(FL.L.ma)} ft`)); if (a.ind > FL.L.ma - 6) once('ma', () => say(a.ft < PR.maAlt - 60 ? 'amber' : 'green', 'Level off', `Altimeter ${f0(a.ind)} ft, true ${f0(a.ft)} ft`)); }
  if (a.ph === 'td') once('td', () => say('green', 'RWY 28', 'Altimeter and height agree again'));
}
function advance(dt) {
  if (S.t >= flEnd() - 0.01 || S.view === 'hill' && S.app === 'lnav' && S.ac.s < 5.1) { S.hold = (S.hold || 0) + dt; if (S.hold > 2.5) { S.hold = 0; startAt(S.from === undefined ? 13.5 : S.from); if (follows(S.view)) go(S.view, true); } return; }
  S.hold = 0; S.t = Math.min(flEnd(), S.t + dt * S.rate); acUpdate(); events();
}
// Temperatur gleitet zum gewählten Wert: Säulen, Platten und Bahn sinken sichtbar
function ease(dt) { const d = S.oat - S.tv; if (!d) return; S.tv = Math.abs(d) < 0.12 ? S.oat : S.tv + d * (1 - Math.exp(-dt * 5)); acUpdate(); dirty = true; }
function placeOwn() {
  const a = S.ac, col = S.view === 'col';
  if (col) { const [h, c] = COL.pts; OWN.visible = GHOST.visible = true; OWN.position.set(c.o.x, c.y, c.o.z); GHOST.position.set(h.o.x, h.y, h.o.z); OWN.rotation.set(0, headRot(286), 0); GHOST.rotation.copy(OWN.rotation); setCfg(0, 0); SHADOW.update(286); return; }
  const gr = a.ph === 'td', on = !inCab(S.view) && S.view !== 'msa', pitch = gr ? 0 : clamp(Math.atan2(a.vs / 101.27, Math.max(60, a.gs)) / DEG + 3.5, -2, 11); OWN.visible = on;
  OWN.position.set(a.x, gr ? Y(PR.el) + 0.0035 : Math.max(Y(a.ft) + 0.001, hAt(a.x, a.z) + 0.0035), a.z); OWN.rotation.set(0, headRot(a.trk), pitch * DEG); SHADOW.update(a.trk);
  GHOST.visible = on && !gr && Math.abs(a.ind - a.ft) > 22; GHOST.position.set(a.x, Y(a.ind), a.z); GHOST.rotation.copy(OWN.rotation);
  const g = a.ph === 'td' || a.ph === 'fin' ? sstep(6.4, 5.8, a.s) : a.ph === 'ga' ? 1 - sstep(0, -0.8, a.s) : 0, f = a.ph === 'td' ? 1 : a.ph === 'fin' ? sstep(9, 5, a.s) : a.ph === 'ga' ? 0.4 * (1 - sstep(-2, -4, a.s)) : a.ph === 'int' ? 0.2 : 0; setCfg(g, Math.round(f * 10) / 10);
}
function scaleOwn() { const k = S.view === 'chase' ? 95 : S.view === 'col' ? 92 : phone() ? 44 : 62; for (const o of [OWN, GHOST]) o.scale.setScalar(clamp(camera.position.distanceTo(o.position) * PX.k * k / OWNL, S.view === 'chase' ? 1.35 : 1, 400)); }

/* ---------- Beschriftungen im Bild ---------- */
const inCab = v => v === 'pilot', world = () => !inCab(S.view) && !AIRV(S.view), has = (...k) => () => k.some(q => S.show.includes(q)) && world(), f0 = n => fmt(near10(n)) + ' ft';
const above = o => V(o.position.x, o.position.y + 0.006 * o.scale.x, o.position.z);
label('Bardufoss', PR.el + ' ft', '#1d6fe0', () => onG({ x: -R0.x * 1.4, z: -R0.z * 1.4 }, 0.05), () => world() && S.view !== 'low', 3);
for (const [n, s, ft, x] of [['FROST', PR.iaf - 0.8, PR.iafAlt, 'D15'], ['KULDE', PR.ifx, PR.iafAlt, 'IF · D12'], ['NORDA', PR.faf, PR.fafAlt, 'FAF · D9'], ['TINDE', PR.sdf, PR.sdfAlt, 'D4.5']]) label(n, x + ' · ' + fmt(ft) + ' ft', '#1d6fe0', () => P3(along(s, HALF), ft), () => world() && S.view !== 'hill' && S.view !== 'low' && S.view !== 'miss', 3);
const lbHill = label('Hill', f0(HILL.ft), RED, () => V(HP.x, HP.y - 0.24, HP.z), has('hill'), 1);
label('Published', '1,600 ft', BLU, () => P3(along(S.view === 'hill' ? 5.9 : 6.4, HALF), PR.sdfAlt), () => has('pub')() && S.view === 'hill', 2);
const lbOwn = label('True altitude', '', RED, () => { const p = above(OWN); if (S.view !== 'over') p.y -= 0.036 * OWN.scale.x; return p; }, () => OWN.visible && S.view !== 'col', 1), lbGh = label('Indicated', '', BLU, () => above(GHOST), () => GHOST.visible && S.view !== 'col', 1);
const lbDec = label('MDA', '', AMB, () => { const s = S.app === 'lnav' ? 1.6 : gpDist(PR.da); return P3(along(s, 0.25), trueFt(FL.dec, S.tv, S.inv)); }, () => S.view === 'low', 1);
label('Glide path', '3.0°, radio beam', GRN, () => { const s = S.view === 'low' ? 2.7 : 4.6; return P3(along(s), gpAlt(s)); }, () => world() && S.show.includes('gp') && S.app === 'ils', 2); label('3° path', 'as designed', GRN, () => { const s = S.view === 'low' ? 3 : 6.4; return P3(along(s), gpAlt(s)); }, () => world() && S.show.includes('gp') && S.app === 'vnav', 2);
const lbBent = label('Baro-VNAV path', '', RED, () => P3(along(1.7), trueFt(gpAlt(1.7), S.comp ? 15 : S.tv)), has('bent'), 1);
label('Go-around', 'D0.6', BLU, () => P3(along(PR.mapt), PR.mda), () => S.view === 'miss', 0); const lbMa = label('Missed approach altitude', '', BLU, () => { const s = -9; return V(F.x * s * NM, Y(trueFt(FL.L.ma, S.tv, S.inv)), F.z * s * NM); }, () => S.view === 'miss', 1);
const lbS1 = label('Standard air', '+15 °C', '#c97712', () => V(COL.pts[0].o.x, Y(5000) + 0.36, COL.pts[0].o.z), () => S.view === 'col', 2), lbS2 = label('Air today', '', BLU, () => V(COL.pts[1].o.x, COL.pts[1].cap.position.y + 0.36, COL.pts[1].o.z), () => S.view === 'col', 2);
const lbH = label('5,000 ft', '', RED, () => V((COL.pts[0].o.x + COL.pts[1].o.x) / 2, COL.pts[1].y - 0.05, -0.4), () => S.view === 'col', 1);
label('MSA', '6,600 ft, 25 NM', BLU, () => P3({ x: MSAP.x - 1.6, z: MSAP.z }, PR.msa), () => S.view === 'msa', 2); const lbMsa = label('True', '', RED, () => P3({ x: MSAP.x + 1.6, z: MSAP.z }, msaTrue()), () => S.view === 'msa', 1); label('Highest peak', f0(MSAP.ft), INK, () => V(MSAP.x, Y(MSAP.ft) - 0.55, MSAP.z), () => S.view === 'msa', 1);
function setLabels() {
  const a = S.ac; setLabel(lbOwn, S.view === 'side' || S.view === 'over' ? 'E195-E2' : 'True altitude', S.view === 'side' || S.view === 'over' ? 'true ' + f0(a.ft) : f0(a.ft)); setLabel(lbGh, 'Indicated', f0(a.ind)); const ok = Math.abs(a.ft - topAt(a.s)) > 0; lbOwn.d.style.setProperty('--c', a.s > 0.6 && ok ? clrCol(a.ft, a.s) : GRN);
  setLabel(lbDec, S.app === 'lnav' ? 'MDA' : 'DA', `${f0(FL.dec)} indicated, ${f0(trueFt(FL.dec, S.tv, S.inv))} true`); setLabel(lbBent, 'Baro-VNAV path', (S.comp ? 3 : vpa(S.tv)).toFixed(1) + '°'); setLabel(lbMa, 'Missed approach altitude', `${f0(FL.L.ma)} indicated, ${f0(trueFt(FL.L.ma, S.tv, S.inv))} true`);
  setLabel(lbS2, 'Air today', tC(S.tv) + (S.inv ? ' at the aerodrome' : '')); setLabel(lbH, fmt(S.H) + ' ft', (phone() ? 'really ' : 'on the altimeter, really ') + f0(trueH(S.H, PR.el, S.tv, S.inv))); setLabel(lbMsa, 'True', f0(msaTrue()));
}

/* ---------- Kameras ---------- */
const VIEWS = [['side', 'Side', 'Side'], ['hill', 'At the hill', 'Hill'], ['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Cockpit', 'Cockpit'], ['col', 'Air columns', 'Air']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { S.zoom = b.dataset.v === 'hill'; near(b.dataset.v); go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches;
const follows = v => v === 'chase' || inCab(v), acP = () => V(S.ac.x, Math.max(Y(S.ac.ft), hAt(S.ac.x, S.ac.z) + 0.003), S.ac.z);
const onS = L => L.map(([s, l, ft]) => P3(along(s, l), ft));
const VIEWP = {
  side: () => [onS([[S.app === 'lnav' ? 13.6 : 9.6, 0, 4300], [S.app === 'lnav' ? 13.6 : 9.6, 0, 1000], [-1.6, 0, 250], [6, 0, 4400]]), [0.12, 0.2, 0.97]], over: () => [onS([[14.4, 1, 4000], [14.4, -1, 4000], [-1.6, 0, 250], [6, 1.5, 900]]), [-0.62, 0.5, 0.75]],
  hill: () => [onS([[7.75, 0, 2050], [5.75, 0, 2050], [6.85, 0, 1150]]), [0.1, 0.06, 0.99]], low: () => [onS([[3.75, 0, 1350], [0.1, 0, 250], [1.6, 0, 1350]]), [0.1, 0.3, 0.95]], miss: () => [onS([[1.6, 0, 1000], [-10.5, 0, 4900], [-10.5, 0, 1200]]), [0.05, 0.34, 0.94]],
  col: () => [[V(-3.5, Y(250), -0.8), V(0.95, Y(250), 0), V(-2.7, Y(5650) + 0.3, -0.8), V(0, Y(5650) + 0.3, 0)], [0.1, 0.13, 0.99]], msa: () => [[-3.4, 3.4].flatMap(x => [P3({ x: MSAP.x + x, z: MSAP.z }, 7500), P3({ x: MSAP.x + x, z: MSAP.z }, 4000)]), [-0.25, 0.13, 0.96]],
};
// freier Teil der Bühne: am Handy unter dem Fenster «Side view», am Computer darüber; Werte oben rechts
const FREE = { ox: 0, oy: 0, tx: 1, ty: 0.36 };
function free() {
  const w = stage.clientWidth, h = stage.clientHeight, sr = stage.getBoundingClientRect(), on = S.chart !== 'off' && !AIRV(S.view), ph = phone(), kr = on ? KARTE.rect : null, hd = $('#hud'), hb = hd && hd.offsetParent && !follows(S.view) ? hd.getBoundingClientRect().bottom - sr.top : 0;
  const t = ph ? Math.max(on ? kr.bottom - sr.top : 40, Math.min(hb, h * 0.56)) : w < 1050 ? Math.min(hb, h * 0.32) : S.view === 'col' ? 104 : 20, b = ph ? 48 : on ? h - (kr.top - sr.top) : 64, k = Math.tan(camera.fov * DEG / 2) / (h / 2), H = Math.max(120, h - t - b); FREE.ox = 0; FREE.oy = (t - b) / 2; if (follows(S.view) && !ph) FREE.oy = 0; FREE.tx = k * w / 2 * 0.88; FREE.ty = k * H / 2 * 0.86; camera.setViewOffset(w, h, 0, -FREE.oy, w, h);
}
// Kamera so weit weg, dass alle Punkte im freien Teil liegen (aus anflugkarte/)
function fit(pts, d) {
  const u = V(...d).normalize(), up = V(0, 1, 0), rt = up.clone().cross(u).normalize(), v = u.clone().cross(rt), q = pts.map(p => [p.dot(rt), p.dot(v), p.dot(u)]), t = [0, 1, 2].map(i => (Math.min(...q.map(a => a[i])) + Math.max(...q.map(a => a[i]))) / 2); let D = 0.1;
  for (let k = 0; k < 12; k++) { D = 0.05; for (const a of q) D = Math.max(D, a[2] - t[2] + Math.max(Math.abs(a[0] - t[0]) / FREE.tx, Math.abs(a[1] - t[1]) / FREE.ty)); const lo = [9, 9], hi = [-9, -9]; for (const a of q) for (let i = 0; i < 2; i++) { const s = (a[i] - t[i]) / (D - (a[2] - t[2])); lo[i] = Math.min(lo[i], s); hi[i] = Math.max(hi[i], s); } for (let i = 0; i < 2; i++) t[i] += (lo[i] + hi[i]) / 2 * D * 0.7; }
  const c = rt.multiplyScalar(t[0]).addScaledVector(v, t[1]).addScaledVector(u, t[2]); return { t: c, p: c.clone().addScaledVector(u, D) };
}
function camPose(id) {
  const a = S.ac, t = acP(), hd = dir(a.trk), d = V(hd.x, 0, hd.z), n = V(-hd.z, 0, hd.x), u = V(0, 1, 0);
  if (id === 'chase') { const g = Y(a.ind) - Y(a.ft), b = Math.max(0.24, Math.abs(g) * 2.4) * Math.max(1, 0.4 / FREE.tx); return { t: t.clone().addScaledVector(d, b * 0.25).addScaledVector(u, g * 0.42), p: t.clone().addScaledVector(d, -b * 1.15).addScaledVector(n, -b * 0.6).addScaledVector(u, b * 0.22 + g * 0.5) }; }
  if (id === 'pilot') { const e = t.clone().addScaledVector(d, 0.016); e.y += 0.003; return { p: e, t: e.clone().add(V(hd.x * 2, a.ph === 'ga' ? 0.1 : -0.12, hd.z * 2)) }; }
  return fit(...(VIEWP[id] || VIEWP.side)());
}
let tw = null, lastAnchor = null;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function go(id, instant) {
  S.view = id; chartFor(id); controls.enabled = !inCab(id); visGroups(); free(); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = acP(); camera.up.set(0, 1, 0);
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1200, p1: c.p, t1: c.t }; changed();
}
const refit = () => go(S.view);
function followCam() {
  if (!follows(S.view)) return; const an = acP();
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; return; }
  if (inCab(S.view)) { const c = camPose(S.view); camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); lastAnchor = an; return; }
  const d = an.clone().sub(lastAnchor || an); lastAnchor = an; if (d.length() > 3) { go(S.view); return; } camera.position.add(d); controls.target.add(d);
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
// Höhe nach Karte an dieser Stelle: darunter wird die wahre Höhe rot
function floorAt(a) { if (a.ph === 'td') return 0; if (a.ph === 'ga') return a.ind > FL.L.ma - 10 ? PR.maAlt : 0; const f = FX.slice(0, 4).find(q => a.s <= q.a && a.s >= q.b); return S.app === 'lnav' || a.s >= PR.faf ? f ? f.ft : 0 : Math.min(PR.fafAlt, gpAlt(Math.max(0, a.s))); }
function hudHtml() {
  const a = S.ac; if (S.view === 'col') { const h = trueH(S.H, PR.el, S.oat, S.inv); return row('Aerodrome', tC(S.oat)) + row('Altimeter', '+' + fmt(S.H) + ' ft') + row('True height', '+' + f0(h), h < S.H - 5 ? 'bad' : 'ok') + row('To add (table)', '+' + fmt(tabAdd(S.H, S.oat)) + ' ft'); }
  if (S.view === 'msa') { const ind = PR.msa + (S.corr ? addFor(PR.msa, S.oat) : 0), f = trueFt(ind, S.oat); return row('Altimeter', fmt(ind) + ' ft') + row('True altitude', f0(f), f < PR.msa - 15 ? 'bad' : 'ok') + row('Above the peak', f0(f - MSAP.ft), f - MSAP.ft < 984 ? 'bad' : 'ok'); }
  const c = a.ft - topAt(a.s), ph = a.s > 0.6 && a.ph !== 'ga' && a.ph !== 'td', d = near10(a.ind - a.ft); return row('Altimeter', f0(a.ind)) + row('True altitude', f0(a.ft), a.ft < floorAt(a) - 20 ? 'bad' : 'ok') + row('Difference', d ? (d > 0 ? '−' : '+') + fmt(Math.abs(d)) + ' ft' : '0 ft', 0, 1) + (ph && a.s > 2.5 ? row('Above highest ground', f0(c), c < mocAt(a.s) - 14 ? 'bad' : 'ok') + row('Planned at least', mocAt(a.s) + ' ft', 0, 1) : '');
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT && !S.quiz && !AIRV(S.view) ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Table» ---------- */
$('#ctab').innerHTML = `<tr><th></th>${TH_.map(h => `<th>${h < 1000 ? h : h / 1000 + 'k'}</th>`).join('')}</tr>` + TT.map(t => `<tr><th>${mi(t)}°</th>${TH_.map(h => `<td><button type="button" data-t="${t}" data-h="${h}" aria-label="${mi(t)} °C, ${h} ft: ${tabAdd(h, t)} ft">${tabAdd(h, t)}</button></td>`).join('')}</tr>`).join('');
$('#ctab').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.oat = +b.dataset.t; S.H = +b.dataset.h; S.inv = false; if (S.view !== 'col') go('col'); syncUi(); });
const CI = { alt: 2500, el: 250, t: -30 };
for (const k of ['alt', 'el', 't']) $('#c_' + k).addEventListener('input', e => { const v = parseFloat(String(e.target.value).replace('−', '-')); CI[k] = v; calc(); });
function calc() {
  const H = CI.alt - CI.el, ok = [CI.alt, CI.el, CI.t].every(Number.isFinite) && H >= 0 && H <= 15000 && CI.el >= -1300 && CI.el <= 15000 && CI.t >= -70 && CI.t <= 50; if (!ok) { setOut('#cOut', '<p class="scrcap">Enter an altitude above the aerodrome (up to 15,000 ft above it) and a temperature from −70 to 50 °C.</p>'); return; }
  const dv = isaT(CI.el) - CI.t, w = dv <= 0, x = w ? 0 : coldAdd(H, CI.el, CI.t); setOut('#cOut', `<table class="res"><tr><td>Height above the station</td><td>${fmt(H)} ft</td></tr><tr><td>Colder than ISA by</td><td>${w ? '0' : Math.round(dv)} °C</td></tr><tr><td>Rule, 4 % per 10 °C</td><td>+${fmt(w ? 0 : near10(H * 0.004 * dv))} ft</td></tr><tr><td>Formula (ICAO), rounded up</td><td>+${fmt(up10(x))} ft</td></tr><tr><td><b>You fly</b></td><td><b>${fmt(CI.alt + up10(x))} ft</b></td></tr></table>` + (w ? '<p class="scrcap">ISA or warmer: nothing to add, and never subtract.</p>' : ''));
}
calc();

/* ---------- Menü «Fly» ---------- */
const seg0 = (id, f) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { f(b.dataset.k); syncUi(); }));
const MY = {}; FX.forEach(f => { MY[f.k] = 0; });
$('#my').innerHTML = FX.map(f => `<label class="myr"><span><b>${f.n}</b><small>${fmt(f.ft)} ft</small></span><span class="st"><button type="button" data-f="${f.k}" data-d="-10" aria-label="10 ft less">−</button><input type="text" inputmode="numeric" id="m_${f.k}" value="0" aria-label="Correction for ${f.n} in feet"><button type="button" data-f="${f.k}" data-d="10" aria-label="10 ft more">+</button></span><i id="r_${f.k}"></i></label>`).join('');
function myClear() { FX.forEach(f => { setOut('#r_' + f.k, ''); $('#r_' + f.k).className = ''; }); setOut('#myRes', ''); }
$('#my').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const k = b.dataset.f; MY[k] = clamp(MY[k] + +b.dataset.d, 0, 3000); $('#m_' + k).value = MY[k]; myClear(); });
FX.forEach(f => $('#m_' + f.k).addEventListener('input', e => { MY[f.k] = clamp(parseInt(e.target.value.replace(/\D/g, ''), 10) || 0, 0, 3000); myClear(); }));
$('#myFly').addEventListener('click', () => {
  S.app = 'lnav'; S.adds = Object.assign({}, MY); S.corr = false; S.qnh = false; S.show = ['pub', 'real', 'hill']; const o = { ok: 0 };
  for (const f of FX) { const j = judge(f.k, MY[f.k], S.oat), e = $('#r_' + f.k); e.className = j === 'ok' ? 'ok' : 'bad'; setOut('#r_' + f.k, j === 'ok' ? 'right' : (j === 'low' ? 'too low' : 'too high') + ', needs ' + fmt(addFor(f.ft, S.oat))); if (j === 'ok') o.ok++; }
  const c = near10(trueFt(PR.sdfAlt + MY.sdf, S.oat) - HILL.ft); setOut('#myRes', `<b>${o.ok} of ${FX.length} right.</b> Over the hill before TINDE you have ${c > 0 ? fmt(c) + ' ft' : 'nothing left'}, ${fmt(near10(PR.sdfAlt - HILL.ft))} ft are planned.`);
  S.rate = 8; S.play = true; startAt(13.5); S.zoom = false; go('side'); syncUi();
});
$('#oatSl').addEventListener('input', e => { S.oat = +e.target.value; myClear(); syncUi(); });
seg0('#appSeg', k => { S.app = k; S.adds = null; S.show = k === 'lnav' ? ['pub', 'real', 'hill'] : k === 'ils' ? ['gp'] : ['gp', 'bent']; S.comp = false; startAt(13.5); if (S.view === 'hill' && k !== 'lnav' || AIRV(S.view)) { S.zoom = false; go('side'); } });
seg0('#corrSeg', k => { S.corr = k === '1'; S.adds = null; startAt(13.5); if (follows(S.view)) go(S.view, true); }); seg0('#compSeg', k => { S.comp = k === '1'; startAt(9); if (follows(S.view)) go(S.view, true); }); seg0('#endSeg', k => { S.end = k; startAt(6); if (follows(S.view)) go(S.view, true); }); seg0('#rateSeg', k => { S.rate = +k; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = [1, 2, 4, 8, 15]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
$('#tSl').addEventListener('input', e => { S.t = +e.target.value / 1000 * flEnd(); S.said = {}; callT = 0; acUpdate(); if (follows(S.view)) go(S.view, true); changed(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); zeigen(); const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(v)));
  pr('#appSeg', S.app); pr('#corrSeg', S.adds ? 'x' : S.corr ? 1 : 0); pr('#compSeg', S.comp ? 1 : 0); pr('#endSeg', S.end); pr('#rateSeg', S.rate); $('#compBox').hidden = S.app !== 'vnav'; $('#oatSl').value = S.oat; setOut('#oatOut', tC(S.oat)); $('#myBox').hidden = S.app !== 'lnav';
  setOut('#flyNote', S.app === 'vnav' ? (S.oat < PR.minT && !S.comp ? `Colder than the chart limit of ${mi(PR.minT)} °C: LNAV/VNAV is not allowed without compensation. You see what would happen.` : S.comp ? 'The FMS lifts the path back to 3°.' : `Inside the chart limit of ${mi(PR.minT)} °C: the FAF is not corrected.`) : S.app === 'ils' ? 'The beam stays at 3°. Only the altimeter readings change.' : 'LNAV: every altitude is read on the altimeter.');
  $$('#ctab button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.t === S.oat && +b.dataset.h === S.H && S.view === 'col')); $('#kbar [data-z]').textContent = S.zoom ? 'All' : 'Hill'; const idle = AIRV(S.view); $('#timebar').hidden = idle;
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', S.view === 'col' ? 'Air column' : S.view === 'msa' ? 'MSA' : { lnav: 'RNP 28, LNAV', vnav: 'RNP 28, LNAV/VNAV', ils: 'ILS 28' }[S.app]); setOut('#phase', idle ? '' : tC(S.oat));
  if (LES) LES.refresh(); visGroups(); changed();
}
function buildInfo() {
  $('#specs').innerHTML = [['Rule per 10 °C below ISA', '4 % of the height'], ['Height to use', 'above the altimeter source'], ['Table at −30 °C, 1,000 ft', '190 ft'], ['Table at −30 °C, 5,000 ft', '950 ft'], ['ILS, GLS, LPV path', 'no change'], ['Baro-VNAV path at −30 °C', vpa(-30).toFixed(1) + '° instead of 3°'], ['Published altitudes', 'pilot corrects'], ['Radar vectors', 'fly as assigned']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const ch = resize.w !== w || resize.h !== h; resize.w = w; resize.h = h;
  renderer.setSize(w, h, false); camera.aspect = w / h; free(); camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); LIGHT.material.uniforms.uS.value = h / 130; COL.size(h * renderer.getPixelRatio()); dirty = true; if (ch && LES) go(S.view, true);
}
window.addEventListener('resize', resize);
function changed() { dirty = true; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
function render(now, dt) {
  ease(dt); zeigen(); placeOwn();
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; }
  else { followCam(); if (!inCab(S.view)) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z), cab = inCab(S.view); if (!cab) { const g = low + 0.01; if (camera.position.y < g) { camera.position.y = g; camera.lookAt(controls.target); } }
  skyU.uHigh.value = 0.2 + 0.35 * clamp((camera.position.y - 1) / 9, 0, 1); const ds = camera.position.distanceTo(controls.target); terrU.uFogD.value = cab || S.view === 'chase' ? 0.012 : 0.0095 * clamp(16 / ds, 0.16, 1); terrU.uVal.value = cab || S.view === 'chase' ? 0.55 : 0.5 * clamp(16 / ds, 0.12, 1);
  { const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : ds) * 0.06, 0.0015, 1.5); if (Math.abs(nr - camera.near) > camera.near * 0.1) { camera.near = nr; camera.updateProjectionMatrix(); } }
  scaleOwn(); placeOwn(); terrLod(); drawDrop(); const pth = world(); TRUEL.visible = pth; CURT.visible = pth && S.view !== 'chase'; INDL.visible = pth && S.view !== 'chase'; if (!pth) DROP.visible = false; setLabels(); COL.step(now / 1000); TREES.step(camera.position);
  renderer.render(scene, camera); updLabels(); updCall(now); KARTE.draw();
}
function tick(now) {
  if (!window.COLD_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play && !AIRV(S.view)) advance(dt); else acUpdate(); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } const ho = !!$('#hud').offsetParent; if (ho !== S.hudOn) { S.hudOn = ho; if (!follows(S.view)) go(S.view); } if (document.activeElement !== $('#tSl') || S.play) $('#tSl').value = S.t / flEnd() * 1000; if (LES && LES.current >= 0) lesAfter(); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 190; controls.minDistance = 0.05; controls.maxPolarAngle = Math.PI * 0.52; camera.far = 400; camera.updateProjectionMatrix();
const HOME = { view: 'side', at: 13.5, rate: 8, show: ['pub', 'real', 'hill'] };
S.said = {}; Object.assign(S, DEF, { show: HOME.show.slice(), rate: 8 }); flight(); KARTE.mode('card'); buildLessons(); buildInfo(); applyTheme();
let tab0 = 'lessons';
Rahmen.init({ onTab: n => {
  const was = tab0; tab0 = n; if (n === was && n !== 'practice') return;
  if (n === 'practice') { if (!S.quiz) newQuestion(); return; }
  if (S.quiz) { quizOff(); applySet(HOME); } if (n === 'table') { S.adds = null; S.inv = false; if (S.oat > 0 || S.oat % 10) S.oat = -30; if (!TH_.includes(S.H)) S.H = 1000; go('col'); } else if (n === 'fly') { applySet(Object.assign({}, HOME, { oat: S.oat })); } else if (n === 'lessons' && LES && LES.current >= 0) setupLesson(LES.current); else if (n === 'lessons') applySet(HOME); syncUi();
}, onLayout: resize });
if (LES.current < 0) applySet(HOME);
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
