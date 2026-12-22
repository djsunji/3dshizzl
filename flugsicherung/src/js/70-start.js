// Start: Flug abspielen, Wechsel zwischen Karte und Flugplatz, Beschriftungen, Kameras, Kette der Stellen, Menüs, Bildschleife.

/* ---------- Flugplatz: erst bauen, wenn er gebraucht wird ---------- */
let ADR = null, adrBad = false;
function adr() {
  if (ADR || adrBad) return ADR; rstate('field');
  try { ADR = makeADR(); ADR.px(PX.k); } catch (e) { console.error('Aerodrome', e); adrBad = true; S.w = 'map'; rstate('map'); }
  return ADR;
}
function rstate(w) {
  const f = w === 'field'; renderer.outputEncoding = f ? T.sRGBEncoding : T.LinearEncoding; renderer.toneMapping = f ? T.ACESFilmicToneMapping : T.NoToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = f; renderer.shadowMap.type = T.PCFSoftShadowMap;
}
const inField = () => S.w === 'field' && ADR;

/* ---------- Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4200); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); Object.assign(S.v, VFR.at(S.alr ? LOST : S.vf + (S.vt || 0) / 3600 * VFR.GS)); }
function advance(dt) {
  S.tt = (S.tt || 0) + dt * Math.min(S.rate, S.w === 'field' ? 1 : S.rate); S.vt = (S.vt || 0) + dt * S.rate; if (S.vf + S.vt / 3600 * VFR.GS > VFR.L - 1) S.vt = 0;
  if (!S.own) { acUpdate(); return; }
  const end = S.to || flEnd(); if (S.t >= end - 0.01) { S.wait = (S.wait || 0) + dt; if (S.wait > 2) { const v = S.vt; startAt(S.from); S.vt = v; if (S.view === 'chase') go('chase'); } acUpdate(); return; }
  S.wait = 0; S.t = Math.min(end, S.t + dt * S.rate); acUpdate(); events();
}
function events() {
  if (S.quiz || S.who !== 'ifr' || S.beam === false) return; const u = unitAt(FL, S.t); if (S.lastU < 0) S.lastU = u; if (u !== S.lastU) { say({ gnd: 'grey', twr: 'amber', app: 'green', acc: 'blue' }[UNITS[u].kind], 'Handover to', UNITS[u].n, 3800); S.lastU = u; if (LES) LES.refresh(); }
  if (FL.hold && S.t > FL.hold[0] && S.t < FL.hold[1] && !S.said.hold) { S.said.hold = 1; say('red', 'Milan not ready', 'Zurich keeps the flight', 9000); }
}

/* ---------- Beschriftungen ---------- */
const mapOn = f => () => S.w === 'map' && f(), fldOn = f => () => !!inField() && f(), onG = (p, h) => () => V(p.x, hY(p.x, p.z) + (h || 0.6), p.z);
const airL = (id, x, z) => { const a = AIR.find(q => q.id === id), G = GRP[airGrp(id)]; label(a.name, a.lo ? `from ${alt(a.lo)}` : 'from the ground', COLA[a.k], () => V(x, Y(a.hi), z), mapOn(() => G.g > 0.5 && !S.quiz), 3); };
airL('zctr', ZRH.x + 6, ZRH.z - 6); airL('ztma3', ZC.x + 30, ZC.z - 34); airL('zcta', 56, -36); airL('mcta', 62, 80); airL('mtma3', MC.x + 28, MC.z + 26); airL('mctr', MXP.x + 6, MXP.z + 6);
const unitL = (k, f) => { const o = label('', '', CU.acc, () => houseTop(k).add(V(0, 0.4, 0)), mapOn(() => HOUSE[k].visible && !!f()), 2); o.upd = () => { const u = f(); if (u) { setLabel(o, u[0], u[1] || ''); o.d.style.setProperty('--c', u[2]); } }; return o; };
const uNow = () => UNITS[unitAt(FL, S.t)], own1 = () => S.own && S.beam !== false && !S.quiz;
const UL = [unitL('zrh', () => { const u = uNow(); return own1() && u.at === 'zrh' ? [{ app: 'Approach', twr: 'Tower', gnd: 'Tower' }[u.kind], '', CU[u.kind]] : null; }), unitL('mxp', () => { const u = uNow(); return own1() && u.at === 'mxp' ? [{ app: 'Approach', twr: 'Tower', gnd: 'Tower' }[u.kind], '', CU[u.kind]] : null; }),
  unitL('zac', () => S.who === 'vfr' && (S.beam !== false || S.alr) && !S.quiz ? ['Zurich Information', 'FIC', CU.fis] : own1() && uNow().id === 'zacc' ? ['Area Control', 'Zurich ACC', CU.acc] : S.both && S.beam !== false && !S.quiz ? ['Zurich Information', 'FIC', CU.fis] : null), unitL('mac', () => own1() && uNow().id === 'macc' ? ['Area Control', 'Milan ACC', CU.acc] : null)];
label('Zurich', '', '#64748b', onG(ZRH, 0.5), mapOn(() => (S.view === 'over' || S.view === 'top') ), 6); label('Milan Malpensa', '', '#64748b', onG(MXP, 0.5), mapOn(() => S.view === 'over' || S.view === 'top'), 6);
label('Clearance limit', 'Malpensa', '#c79a00', onG(MXP, 1.5), mapOn(() => S.clr), 1);
label('Switzerland FIR', '', CU.fis, onG({ x: -52, z: -52 }, 2), mapOn(() => S.fir), 2); label('Milano FIR', '', '#0b8ea0', onG({ x: 66, z: 128 }, 2), mapOn(() => S.fir), 2); label('FIR boundary', '', '#e0467f', () => { const x = S.view === 'near' ? S.ac.x - 14 : -26; return firP(x); }, mapOn(() => S.fir), 2);
label('Sector North', '', '#3b6fd0', () => V(-26, Y(TOPC), -34), mapOn(() => S.sect === 2), 2); label('Sector South', '', '#3b6fd0', () => V(-26, Y(TOPC), 6), mapOn(() => S.sect === 2), 2);
label('Arrivals', '', '#64748b', () => { const p = TRPOS[1] || S.ac; return V(p.x, Y(p.ft) + 0.8, p.z); }, mapOn(() => S.tr === 'app' && TRPOS.length > 1), 3);
label('Samedan', 'uncontrolled, AFIS', CU.fis, () => houseTop('smv').add(V(0, 0.4, 0)), mapOn(() => S.tr === 'afis'), 1);
label('Cessna 172', '', CU.fis, () => { const p = TRPOS[0] || S.v; return V(p.x, Y(p.ft) + 0.4, p.z); }, mapOn(() => S.tr === 'afis'), 2);
label('SIGMET', 'thunderstorm', '#e0364b', () => V(CBPOS.x + 4, Y(23000), CBPOS.z), mapOn(() => fisOn('wx')), 1); label('VOR out of service', '', '#e0364b', onG(VORP, 1.4), mapOn(() => fisOn('nav')), 1); label('Free balloon', 'unmanned', '#e8590c', () => V(BALP.x, Y(BALP.ft) + 1.7 * BAL.scale.y, BALP.z), mapOn(() => fisOn('bal')), 1);
label('Traffic', 'opposite direction', '#e8590c', () => { const p = TRPOS[0] || S.v; return V(p.x, Y(p.ft) + 0.2, p.z); }, mapOn(() => fisOn('trf')), 1);
label('Last known position', '', CU.alr, () => V(lostP.x, Y(lostP.ft) + 3, lostP.z), mapOn(() => S.alr > 0), 1); label('RCC', 'rescue coordination', CU.alr, () => houseTop('rcc').add(V(0, 0.3, 0)), mapOn(() => S.alr > 0), 1); label('Locarno', 'destination', '#64748b', onG(VTO), mapOn(() => S.alr > 0), 3); label('Birrfeld', 'departure', '#64748b', onG(VFROM), mapOn(() => S.alr > 0), 3);
const lbOwn = label('A321neo', '', '#d6246e', () => V(OWN.position.x, OWN.position.y + 0.007 * OWN.scale.x, OWN.position.z), mapOn(() => S.own && S.view !== 'chase'), 1), lbC = label('Cessna 172', '', CU.fis, () => V(CES.position.x, CES.position.y + 0.002 * CES.scale.x, CES.position.z), mapOn(() => CES.visible && S.view !== 'chase'), 1);
label('No contact, no plan', 'nobody would notice', '#64748b', () => { const p = TRPOS[0] || S.v; return V(p.x, Y(p.ft) + 0.4, p.z); }, mapOn(() => S.al && TRPOS.length > 0), 1);
const trL = () => { const p = ADR.st.tr; return p ? V(p.x, (p.y || 0) + 10, p.z) : V(0, 0, 0); };
label('A321neo', '', '#d6246e', () => ADR.local(4, 10, 0), fldOn(() => ADR.craft.visible && S.view !== 'chase' && !S.field), 2); label('Landing A321neo', '', '#7c3aed', trL, fldOn(() => !!ADR.st.tr), 1);
label('Vehicle', 'on the runway', '#e8a10c', () => ADR.TRF.car.position.clone().add(V(0, 5, 0)), fldOn(() => S.field === 'car'), 1);
label('ATIS broadcast', '', CU.fis, () => V(ADR.TOWER.x, 62, ADR.TOWER.z), fldOn(() => S.field === 'atis' && S.view === 'field'), 1);
label('Apron', '', '#f08a24', () => V(1230, 3, -345), fldOn(() => S.area === 'apr' || S.area === 'mov'), 1); label('Manoeuvring area', '', '#2f6fe4', () => V(1250, 3, -100), fldOn(() => S.area === 'man' || S.area === 'mov'), 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['near', 'Close-up', 'Close'], ['side', 'Side', 'Side'], ['chase', 'Behind', 'Behind'], ['top', 'From above', 'Top'], ['field', 'Aerodrome', 'Field'], ['tower', 'Tower', 'Tower']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const subj = () => S.who === 'vfr' ? S.v : S.who === 'afis' ? (TRPOS[0] || { x: SMV.x, z: SMV.z, ft: 6500, hdg: 25 }) : S.ac, subP = () => { const a = subj(); return V(a.x, Y(a.ft), a.z); };
const FIELDT = TLIFT + 40;                       // bis dahin zeigt «Behind» den Flugplatz, danach die Karte
const worldOf = id => id === 'field' || id === 'tower' || (id === 'chase' && S.who === 'ifr' && S.t < FIELDT) ? 'field' : 'map';
const FOCI = {   // Ziel, Richtung, Abstand
  zrh: [[ZRH.x, 1, ZRH.z], [0.35, 0.5, 0.9], 56], ztma: [[ZC.x + 2, 4, ZC.z + 12], [0.55, 0.3, 0.85], 150], app: [[ZRH.x + 12, 1.8, ZRH.z + 6], [0.45, 0.42, 0.85], 112], acc: [[10, 10, -14], [0.5, 0.6, 0.85], 150],
  fis: [[13, 6.8, -14], [-0.72, 0.5, 0.62], 104], smv: [[SMV.x, Y(5900), SMV.z], [-0.62, 1.05, 0.7], 25], alr: [[10, 2.7, -42], [0.82, 0.72, 0.6], 142],
};
function camPose(id) {
  const f = Math.max(phone() ? 1.12 : 1, 1.35 / Math.max(0.55, camera.aspect)), at = (t, d, r) => ({ t, p: t.clone().add(V(...d).normalize().multiplyScalar(r)) });
  if (worldOf(id) === 'field') return fieldPose(id, f);
  if (id === 'chase') { const a = subj(), d = dirT(a.hdg), r = dirT(a.hdg + 90), t = subP(), b = S.who === 'ifr' ? 8.5 : 6; return { t: t.clone().addScaledVector(d, b * 0.9).add(V(0, -b * 0.28, 0)), p: t.clone().addScaledVector(d, -b).addScaledVector(r, -b * 0.22).add(V(0, b * 0.4, 0)) }; }
  const lay = S.L === 'auto' ? areaNow() : '';
  if (id === 'top') { if (S.tr === 'afis') return at(V(SMV.x, 3, SMV.z), [0, 1, 0.001], 30 * f); if (S.tr === 'app') return at(V(ZC.x + 6, 0, ZC.z + 6), [0, 1, 0.001], 150 * f); if (S.tr === 'acc') return at(V(16, 0, -16), [0, 1, 0.001], 190 * f); if (S.who === 'vfr') return at(subP(), [0, 1, 0.001], 70 * f); return at(V(14, 0, 16), [0, 1, 0.001], 372 * f); }
  if (id === 'near') {
    if (S.foc === 'both') { if (S.who !== 'ifr' && S.fis) return at(...focus('fis', f)); const a = V(S.ac.x, Y(S.ac.ft), S.ac.z), b = V(S.v.x, Y(S.v.ft), S.v.z), m = a.clone().lerp(b, 0.5); return at(m.setY(m.y * 0.7).add(V(3, 0, -8)), [-0.5, 0.42, 0.9], Math.max(84, a.distanceTo(b) * 1.9) * f); }
    if (FOCI[S.foc]) return at(...focus(S.foc, f)); const t = subP(); return at(t.setY(t.y * 0.8).addScaledVector(dirT(subj().hdg), 7), [-0.8, 0.75, 0.42], 104 * f);
  }
  if (id === 'side') { if (/zctr$/.test(S.L)) return at(V(ZRH.x, 1.4, ZRH.z), [0.12, 0.16, -1], 58 * f); if (/ztma/.test(S.L)) return at(V(ZRH.x + 8, 4.5, ZRH.z + 14), [0.95, 0.24, 0.16], 160 * f); if (S.who === 'vfr') return at(V(16, 3.6, -30), [0.95, 0.24, 0.1], 150 * f); return at(V(14, 4.5, 4), [0.98, 0.26, 0.08], 272 * f); }
  return at(V(10, 1.8, 8), [-0.78, 0.62, 0.6], (S.fir ? 300 : 272) * f);
}
const focus = (k, f) => { const [t, d, r] = FOCI[k]; return [V(...t), d, r * f]; };
function fieldPose(id, f) {
  const far = (t, p, k) => ({ t, p: t.clone().add(p.clone().sub(t).multiplyScalar(k || f)) });
  if (id === 'tower') { const e = ADR.EYET.clone(), l = towerLook(); return { t: e.clone().addScaledVector(l, 1), p: e }; }
  if (id === 'chase') return far(ADR.local(8, 4, 0), ADR.local(-62, 18, -22));
  if (S.fcam === 'rwy') return far(V(640, 6, 10), V(1190, 62, -215), 1); if (S.fcam === 'atis') return far(V(760, 20, -330), V(1180, 250, -820)); if (S.fcam === 'own') return far(ADR.local(8, 3, 0), ADR.local(-80, 60, -80));
  return far(V(1130, 0, -200), V(1000, 520, -900));
}
const lookV = V(0, 0, 0);
// Blick aus dem Turm: zum Flugzeug, beim Fahrzeug auf der Piste zuerst zum Fahrzeug; dreht weich nach
function towerLook(soft) { const w = towerAim(); if (soft && lookV.lengthSq() > 0) lookV.lerp(w, 1 - Math.exp(-soft * 4)).normalize(); else lookV.copy(w); return lookV.clone(); }
function towerAim() {
  const q = S.field === 'car' && ADR.st.tr && ADR.st.tr.x < -1850 ? { x: 900, y: 0, z: -60 } : S.field ? (ADR.st.tr || { x: 300, y: 0, z: 0 }) : { x: ADR.craft.position.x, y: ADR.craft.position.y, z: ADR.craft.position.z }, d = V(q.x, (q.y || 0) + 2, q.z).sub(ADR.EYET); d.y = clamp(d.y / Math.hypot(d.x, d.z), -0.12, 0.45) * Math.hypot(d.x, d.z); if (S.field === 'car' && ADR.st.tr && ADR.st.tr.x > 200 && ADR.st.tr.x < 1000) d.lerp(V(1000, 2, 0).sub(ADR.EYET), 0.35); return d.normalize();
}
let tw = null, lastAnchor = null, lastH = 0, dragging = false, towerFree = false;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
const anchor = () => inField() ? ADR.craft.position.clone() : subP(), heading = () => S.who === 'ifr' ? S.ac.hdg : subj().hdg;
function limits() { const F = S.w === 'field', tow = S.view === 'tower'; controls.enableZoom = !tow; controls.enablePan = !tow; controls.minDistance = tow ? 0.5 : F ? 12 : 2.5; controls.maxDistance = tow ? 1.5 : F ? 5000 : 640; controls.maxPolarAngle = tow ? Math.PI * 0.8 : Math.PI * 0.495; controls.rotateSpeed = tow ? -0.35 : 1; }
function go(id, instant) {
  const w0 = S.w, v0 = S.view, w = worldOf(id); if (w === 'field' && !adr()) { if (id !== 'chase') id = 'over'; }
  S.view = id; S.w = ADR && w === 'field' ? 'field' : 'map'; rstate(S.w); $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === id))); showBtn(id); stage.dataset.w = S.w;
  if (S.w === 'field') stepField(0, performance.now()); limits(); towerFree = false;
  const c = camPose(id), fov = S.w === 'field' ? (id === 'tower' ? 42 : 38) : 40; if (camera.fov !== fov || w0 !== S.w) { camera.fov = fov; resize(); } lastAnchor = anchor(); lastH = heading(); if (ADR) S.lastR = ADR.craft.rotation.y / DEG; camera.up.set(0, 1, 0);
  if (instant || w0 !== S.w || id === 'tower' || v0 === 'tower' || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); controls.update(); tw = null; }
  else tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1300, p1: c.p, t1: c.t };
  dirty = true; if (LES) LES.refresh();
}
const follows = () => S.view === 'chase' || (S.view === 'near' && S.foc === 'own') || (S.view === 'near' && S.foc === 'both' && !S.fis);
function followCam() {
  if (S.view === 'tower') { if (!towerFree) { controls.target.copy(ADR.EYET).add(towerLook(Math.max(0.001, frameDt))); camera.position.copy(ADR.EYET); camera.lookAt(controls.target); } return; }
  if (S.view === 'field' && S.fcam === 'own') return; if (!follows() || S.view === 'field') return; const an = anchor(), h = heading();
  if (tw) { const c = camPose(S.view); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastH = h; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > (inField() ? 400 : 14)) { go(S.view, true); return; } camera.position.add(d); controls.target.add(d);
  if (S.view === 'chase') { let dh = 0; if (inField()) { const r = ADR.craft.rotation.y / DEG; dh = -w180(r - (S.lastR === undefined ? r : S.lastR)); S.lastR = r; } else dh = w180(h - lastH); lastH = h; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh * DEG).add(an); }
}

/* ---------- Kette der Stellen und Werte ---------- */
const chain = $('#chain');
function drawChain() {
  if (S.quiz && !(S.quiz.type === 'where' && QZ.answered)) { if (chain._k !== 'q') { chain._k = 'q'; chain.innerHTML = ''; } chain.hidden = true; return; }
  chain.hidden = S.who === 'afis' || S.alr > 0; if (chain.hidden) return;
  if (S.who === 'vfr') { if (chain._k !== 'v') { chain._k = 'v'; chain.innerHTML = `<span class="solo" style="--c:${CU.fis}"><b>FIC</b>Zurich Information</span>`; } return; }
  if (chain._k !== 'c') { chain._k = 'c'; chain.innerHTML = UNITS.map((u, i) => `${i === 5 ? '<i class="brd" title="FIR boundary"></i>' : ''}<button type="button" data-u="${u.id}" style="--c:${CU[u.kind]}" title="${u.n}">${u.s}</button>`).join(''); chain.querySelectorAll('button').forEach(b => b.addEventListener('click', () => jump(b.dataset.u))); }
  const u = unitAt(FL, S.t), f = freqAt(FL, S.t), k = u + '/' + f; if (chain._s === k) return; chain._s = k; chain.querySelectorAll('button').forEach((b, i) => { b.className = i === u ? 'on' : i < u ? 'was' : f === i ? 'soon' : ''; b.setAttribute('aria-current', i === u ? 'step' : 'false'); });
}
// auf eine Stelle springen: am Boden der Flugplatz, sonst die gewählte Ansicht
function jump(id) { S.to = 0; S.own = true; S.who = 'ifr'; startAt(timeOf(id)); S.play = true; const g = UI[id] < 3; go(g ? 'chase' : ['field', 'tower'].includes(S.view) ? 'over' : S.view); syncUi(); }
const hudTab = $('#hudTab'), row = (n, a, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td>${a}</td></tr>`;
function hud() {
  const no = !S.hud || !!S.field || S.alr > 0 || S.clr || !!S.area || (!!S.quiz && !(S.quiz.type === 'where' && QZ.answered)); $('#hud').classList.toggle('empty', no); if (no) return; let t = '', c = '', h = '';
  if (S.who === 'vfr') { t = 'Cessna 172, VFR'; c = CU.fis; h = row('Unit', 'Zurich Information') + row('Service', 'Information') + row('Altitude', f100(S.v.ft) + ' ft') + row('Separation', 'see and avoid', 1); }
  else if (S.who === 'afis') { t = 'Samedan'; c = CU.fis; h = row('Unit', 'AFIS') + row('Service', 'Information') + row('Clearances', 'none', 1); }
  else { const u = unitAt(FL, S.t), f = freqAt(FL, S.t), U = UNITS[u], a = S.ac, A = a.air ? airAt(a.x, a.z, a.ft, AREA[U.id]) : null; t = U.n; c = CU[U.kind]; h = row('Service', U.svc) + (f !== u ? row('On the radio', UNITS[f].n) : row('Next', UNITS[u + 1] ? UNITS[u + 1].n : '–')) + row('Airspace', A ? A.name : 'on the ground', 1) + row(!a.air ? 'Speed' : a.ft >= TRANS ? 'Flight level' : 'Altitude', a.air ? alt(a.ft) : fmt(a.gs) + ' kt'); }
  const k = t + h; if (hudTab._h !== k) { hudTab._h = k; hudTab.innerHTML = h; $('#hudT').textContent = t; $('#hud').style.setProperty('--c', c); }
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Reiter «Flight» und «Airspace» ---------- */
$('#unitList').innerHTML = UNITS.map(u => `<button type="button" class="ev" data-u="${u.id}" style="--c:${CU[u.kind]}"><span>${u.s}</span><b>${u.n}</b><small>${u.d}</small></button>`).join(''); $$('#unitList [data-u]').forEach(b => b.addEventListener('click', () => jump(b.dataset.u)));
$$('#depSeg button').forEach(b => b.addEventListener('click', () => { S.dep = b.dataset.k; flight(); S.to = 0; S.who = 'ifr'; S.own = true; startAt(GT.roll - 6); S.play = true; go('tower'); syncUi(); }));
$('#holdBtn').addEventListener('change', e => { S.hold = e.target.checked; flight(); S.to = 0; startAt(FL.tFir - (S.hold ? 60 : 70)); S.play = true; S.foc = 'own'; go('near'); syncUi(); });
const AIRL = [['zctr', 'Zurich CTR', 'Surface to 4,500 ft'], ['ztma', 'Zurich TMA', 'Three steps, 4,500 ft to FL195'], ['zcta', 'Zurich CTA', 'FL150 to FL245'], ['mcta', 'Milan CTA', 'FL150 to FL245'], ['mtma', 'Milan TMA', 'Three steps, 3,000 ft to FL195'], ['mctr', 'Milan CTR', 'Surface to 3,000 ft']];
$('#airPick').innerHTML = AIRL.map(([k, n, s]) => `<button type="button" data-k="${k}" style="--c:${COLA[GRP[k].kind]}"><i></i><b>${n}</b><small>${s}</small></button>`).join('');
const shown = () => S.L === 'auto' || S.L === 'all' ? Object.keys(GRP) : S.L.split(' ').filter(Boolean);
$$('#airPick button').forEach(b => b.addEventListener('click', () => { const s = new Set(shown()), k = b.dataset.k; if (s.has(k)) s.delete(k); else s.add(k); S.L = [...s].join(' '); S.hot = ''; if (S.w === 'field') go('over'); syncUi(); }));
$('#firBtn').addEventListener('change', e => { S.fir = e.target.checked; if (S.w === 'field') go('over'); syncUi(); }); $('#sectBtn').addEventListener('change', e => { S.sect = e.target.checked ? 2 : 0; if (S.w === 'field') go('over'); syncUi(); });
$$('#trSeg button').forEach(b => b.addEventListener('click', () => { S.tr = b.dataset.k; S.foc = { app: 'app', acc: 'acc' }[S.tr] || S.foc; go(S.tr ? 'near' : 'over'); syncUi(); }));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay); $('#rateBtn').addEventListener('click', () => { S.rate = [1, 2, 5, 10, 20, 30].find(r => r > S.rate) || 1; syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); } });
function syncUi() {
  flight(); const pr = (id, v) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === String(v)))); pr('#depSeg', S.dep); pr('#trSeg', S.tr); $('#holdBtn').checked = S.hold; $('#firBtn').checked = S.fir; $('#sectBtn').checked = S.sect === 2; const sh = shown(); $$('#airPick button').forEach(b => b.setAttribute('aria-pressed', String(sh.includes(b.dataset.k))));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); chain._s = ''; drawChain(); hud(); if (LES) LES.refresh(); dirty = true;
}
$('#specs').innerHTML = [['Control zone, sideways', 'at least 5 NM (9.3 km)'], ['Floor of a control area', 'at least 700 ft (200 m) above ground'], ['Units per controlled flight', 'one at a time'], ['INCERFA', '30 minutes without news'], ['ALERFA after landing clearance', '5 minutes'], ['Climbing out in IMC', 'transfer immediately after airborne']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); PX.k = 2 * Math.tan(camera.fov * DEG / 2) / h; lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); if (ADR) ADR.px(PX.k); dirty = true; }
window.addEventListener('resize', resize);

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0, frameDt = 0;
function stepField(dt, now) { ADR.step({ t: S.t, F: FL, field: S.field, area: S.area, fog: S.dep === 'imc' && !S.field && !S.area && S.t > GT.hold, view: S.view, dt, now: now / 1000, tt: S.tt || 0 }); }
function camStep(now) { if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; followCam(); if (!tw) return; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null; } else { followCam(); controls.update(); } }
function render(now, dt) {
  frameDt = dt || 0;
  if (S.view === 'chase' && worldOf('chase') !== S.w && !(adrBad && S.w === 'map')) go('chase', true);
  let near;
  if (S.w === 'field') {
    stepField(S.play ? dt : 0, now); camStep(now); if (S.view !== 'tower' && camera.position.y < 2) { camera.position.y = 2; camera.lookAt(controls.target); }
    near = S.view === 'tower' ? 0.6 : clamp(camera.position.distanceTo(controls.target) * 0.05, 1, 25); if (camera.far !== 90000 || Math.abs(near - camera.near) > camera.near * 0.15) { camera.near = near; camera.far = 90000; camera.updateProjectionMatrix(); }
    renderer.render(ADR.scene, camera);
  } else {
    const a = S.ac, pitch = clamp(Math.atan2(a.vs || 0, Math.max(120, a.gs) * 101.27) / DEG * 1.6 + 2, -6, 12); OWN.visible = S.own; CES.visible = S.who === 'vfr' && !S.alr || S.both; PATHL.visible = S.own && !S.clr && !S.quiz; VFRL.visible = CES.visible || S.alr > 0; CLR.visible = S.clr; CLR.material.uniforms.uT.value = BEAM.material.uniforms.uT.value = VBEAM.material.uniforms.uT.value = ALB.material.uniforms.uT.value = now / 1000 % 1000;
    camStep(now);
    const gy = hY(clamp(camera.position.x, EXT.x0, EXT.x1), clamp(camera.position.z, EXT.z0, EXT.z1)) + 0.8; if (camera.position.y < gy) { camera.position.y = gy; camera.lookAt(controls.target); }
    near = clamp((camera.position.y - gy + 1) * 0.1, 0.25, 12); if (S.view === 'chase' || S.foc === 'smv' && S.view === 'near') near = Math.min(near, 0.8); if (camera.far !== 2600 || Math.abs(near - camera.near) > camera.near * 0.1) { camera.near = near; camera.far = 2600; camera.updateProjectionMatrix(); }
    if (S.own) putAc(OWN, a, OWNL, S.view === 'chase' ? 150 : 54, pitch); if (CES.visible) putAc(CES, S.v, CESL, S.view === 'chase' && S.who === 'vfr' ? 130 : 44, 1);
    HOUSE.smv.visible = S.tr === 'afis'; scaleHouses(); stepTraffic(S.tt || 0); stepFis(now / 1000); stepAlr(now / 1000); stepSafe(); drawDrop(); drawBeam(); drawAir(dt); terrLod(); setLabel(lbOwn, 'A321neo', S.al ? 'under ATC: always' : ''); setLabel(lbC, 'Cessna 172', S.al ? 'flight plan: if practicable' : ''); for (const u of UL) u.upd(); renderer.render(scene, camera);
  }
  updLabels(); updCall(now);
}
function tick(now) {
  if (!window.ATS_STOP) requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (S.play) advance(dt); else acUpdate(); render(now, dt);
  if (now - lastUi > 150) { lastUi = now; drawChain(); hud(); if (LES && LES.current >= 0) lesAfter(); const u = unitAt(FL, S.t); $$('#unitList .ev').forEach((b, i) => b.classList.toggle('now', i === u && S.who === 'ifr')); }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; if (S.view === 'tower') towerFree = true; });
skyU.uHigh.value = 0.45; S.said = {}; S.lastU = -1; S.tt = 0; S.vf = VFR.d0; flight(); acUpdate(); buildLessons(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz) { quizOff(); if (LES.current >= 0 && n === 'lessons') setupLesson(LES.current); else apply({ view: 'over', from: TLIFT, rate: 20 }); } if ((n === 'flight' || n === 'airspace') && (S.who !== 'ifr' || !S.own || S.field || S.clr)) apply({ view: 'over', from: TLIFT, rate: 20, L: n === 'airspace' ? 'all' : 'auto' }); dirty = true; }, onLayout: resize });
if (LES.current < 0) apply({ view: 'over', from: TLIFT, rate: 20 });
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
