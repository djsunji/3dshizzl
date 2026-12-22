// Start: Flug abspielen (Zeitreihe aus 05-rechnen.js), selber fliegen, Beschriftungen, Kameras, Werte oben rechts, Ansage, Menü «Fly»,
// Grösse, Bildschleife. In der Ansicht «Pilot» wird die Kabine in einem zweiten Durchgang in echter Grösse gezeichnet.

/* ---------- Ansagen und Zeit ---------- */
let callMsg = null, callT = 0;
function say(k, s, b, ms) { callMsg = { k, s, b }; callT = performance.now() + (ms || 4000); }
function acUpdate() { flight(); S.t = clamp(S.t, 0, flEnd()); Object.assign(S.ac, acAt(S.t)); }
function once(k, f) { if (S.said[k]) return; S.said[k] = 1; f(); }
const Cap = s => s[0].toUpperCase() + s.slice(1);
function events() {
  const a = S.ac, end = S.t >= flEnd() - 0.3 && FL.res;
  if (end && S.mode !== 'glide') { once('end', () => say(FL.res.k === 'ok' ? 'green' : FL.res.k === 'water' || FL.res.k === 'long' ? 'amber' : 'red', 'Result', Cap(resTxt()), 9000)); return; }
  if (S.mode === 'man') return;
  if (FL.fail > 0 && a.i >= FL.fail && a.i < FL.fail + 12) once('fail', () => say('red', 'Engine failure', S.mode === 'efato' || S.mode === 'lake' ? 'Nose down, 70 kt' : 'Hold height, slow to 68 kt'));
  if (a.ph === 'high') once('high', () => say('blue', 'Turn to the field', 'High key first'));
  if (a.ph === 'orbit') once('orbit', () => say('amber', 'Too high', 'Full circle over the field'));
  if (a.ph === 'low') once('low', () => say('green', 'Low key ahead', 'Judge the angle to the field'));
  if (a.ph === 'final') once('final', () => say(S.err ? 'amber' : 'green', 'Final', S.err === 'high' ? 'Too high' : S.err === 'low' ? 'Too low' : 'Field assured, flaps'));
  if (a.ph === 'turnback') once('tb', () => say('red', '45° bank, 70 kt', 'Back to the runway'));
}
function advance(dt) {
  if (S.mode === 'man') { manStep(dt); return; }
  if (S.t >= flEnd() - 0.01) { S.hold = (S.hold || 0) + dt; events(); if (S.hold > 6) { S.hold = 0; startAt(...S.from); go(S.view); } return; }
  S.hold = 0; S.t += dt * S.rate; acUpdate(); events();
}

/* ---------- Selber fliegen: dieselbe Physik wie der Autopilot, der Pilot gibt Querlage, Fahrt, Klappen und Seitengleitflug vor ---------- */
const MAN = { s: null, E: null, c: null, id: 0 }, padEl = $('#pad');
function manStart() {
  quizOff(); const keep = S.mode === 'man' ? null : S.view; S.mode = 'man'; FL_KEY = ''; const s = start({ x: START1.x, z: START1.z, ft: S.ft, hdg: START1.hdg, trk: START1.hdg, ias: 68, pow: 0, ph: 'fly' });
  MAN.E = fieldEnv({ field: S.field, dir: S.dir, W: windNow(), m: S.m, aim: 1 / 3, surf: S.surf || undefined, wires: true }); MAN.c = { bank: 0, ias: 70, flap: 0, slip: false }; MAN.s = s; s.g = gFt(s.x, s.z);
  FL = rec(); FL.id = ++MAN.id; FL.fail = 0; FL.E = MAN.E; push(FL, s); step(s, MAN.c, MAN.E, DT); push(FL, s); flHooks.forEach(f => f(FL)); S.t = FL.t[0]; S.said = {}; S.from = ['fly', 0]; S.play = true; S.doors = true; S.err = ''; if (S.rate > 3) S.rate = 1; padEl.hidden = false; document.body.classList.add('man'); $('#manRes').hidden = true;
  acUpdate(); say('red', 'Engine failure', 'You have control', 5000); go(keep === 'pilot' ? 'pilot' : 'chase'); padShow(); syncUi();
}
function manOff() { if (S.mode !== 'man') return; S.mode = 'pfl'; FL = null; FL_KEY = ''; S.from = FROM0.pfl; S.doors = false; padEl.hidden = true; document.body.classList.remove('man'); callT = 0; $('#manRes').hidden = true; }
function manStep(dt) {
  const s = MAN.s; S.t += dt * S.rate; while (!s.end && s.t < S.t + DT) { if (s.on === 'ground') MAN.c.bank = 0; step(s, MAN.c, MAN.E, DT); s.ph = s.on === 'flare' ? 'flare' : s.on === 'ground' ? 'roll' : 'fly'; push(FL, s); }
  if (s.end && !FL.res) { FL.res = result(s, MAN.E); if (FL.res.k === 'short' && !FL.res.td) FL.res.k = 'short'; } acUpdate(); if (S.ac.stall) once('stall' + Math.floor(S.t / 8), () => say('red', 'Stall', 'Nose down, more speed', 2500));
  if (S.t >= flEnd() - 0.01 && FL.res && !S.said.card) { S.said.card = 1; const r = FL.res; say(r.k === 'ok' ? 'green' : 'red', 'Result', Cap(resTxt()), 60000); manCard(); } padShow();
}
function manCard() {
  const r = FL.res, d = r.td, e = $('#manRes'), row = (a, b, bad) => `<tr><td>${a}</td><td${bad ? ' class="bad"' : ''}>${b}</td></tr>`; e.hidden = false;
  e.innerHTML = `<h3 class="ar-h3">Your landing</h3><p class="mr ${r.k === 'ok' ? 'ok' : 'bad'}">${Cap(resTxt())}</p><table class="res">` + (d ? row('Touchdown', d.surf === 'runway' ? 'runway' : r.inF ? f10(r.tdT / FTK) + ' ft into the field' : SURF[d.surf].n, !r.inF && d.surf !== 'runway') + row('Speed · ground speed', kt(d.ias) + ' · ' + kt(d.gs), d.ias > 60) + row('Sink rate', f10(-d.vs) + ' ft/min', d.vs < -500) + row('Ground roll', f10(r.roll / FTK) + ' ft') + (r.stopIn ? row('Field left', f10(Math.max(0, r.left) / FTK) + ' ft') : '') : row('Contact', { wires: 'power line', trees: 'trees', hedge: 'hedge' }[r.end] || 'ground', 1)) + '</table>';
  if (phone() && !$('[data-panel=fly]').hidden) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const flapStep = d => { MAN.c.flap = clamp(MAN.c.flap + d, 0, 30); };
const CTRL = { left: () => { MAN.c.bank = clamp(MAN.c.bank - 15, -45, 45); }, level: () => { MAN.c.bank = 0; }, right: () => { MAN.c.bank = clamp(MAN.c.bank + 15, -45, 45); }, slow: () => { MAN.c.ias = clamp(MAN.c.ias - 5, 45, 110); }, fast: () => { MAN.c.ias = clamp(MAN.c.ias + 5, 45, 110); }, flap: () => { MAN.c.flap = MAN.c.flap >= 30 ? 0 : MAN.c.flap + 10; }, slip: () => { MAN.c.slip = !MAN.c.slip; }, again: () => manStart() };
$$('#pad [data-c]').forEach(b => b.addEventListener('click', () => { if (S.mode !== 'man') return; CTRL[b.dataset.c](); padShow(); changed(); }));
function padShow() {
  const c = MAN.c; if (!c) return; setOut('#pBank', c.bank ? Math.abs(c.bank) + '° ' + (c.bank < 0 ? 'left' : 'right') : 'level'); setOut('#pIas', c.ias + ' kt'); setOut('#pFlap', c.flap ? c.flap + '°' : 'up'); $('#pad [data-c=slip]').setAttribute('aria-pressed', c.slip); $('#pad [data-c=level]').setAttribute('aria-pressed', !c.bank);
}

/* ---------- Flugzeug im Bild ---------- */
function placeOwn() {
  const a = S.ac, k = 1 - sstep(80, 700, a.ft - a.g), sc = OWN.scale.x, gr = a.on === 'ground';
  OWN.position.set(a.x, (gr ? hAt(a.x, a.z) : Y(a.ft)) + GEARH * lerp(1, sc, k), a.z); OWN.rotation.set((a.bank + (a.slip ? 9 : 0)) * DEG, headRot(a.hdg + (a.slip ? 12 : 0)), a.pitch * DEG); SHADOW.update(a.hdg);
}
function scaleOwn() { const px = { chase: 110, side: 74, field: 56, top: 40 }[S.view] || 52; OWN.scale.setScalar(inCab(S.view) ? 1 : clamp(camera.position.distanceTo(OWN.position) * PX.k * px / OWNL, 1, 400)); }

/* ---------- Beschriftungen im Bild ---------- */
const ground = (x, z, h) => () => V(x, hAt(x, z) + (h || 0.03), z), out = () => !inCab(S.view), inM = (...m) => () => m.includes(S.mode);
const tgt = f => S.mode === 'pfl' || S.mode === 'man' ? S.field === f : S.mode === 'efato' && S.choice === 'ahead' && f === 'ahead';
for (const f in FIELDS) label(FIELDS[f].n, SURF[FIELDS[f].surf].n, f === 'plough' || f === 'crop' ? '#a86b2d' : '#16a34a', ground(FIELDS[f].x, FIELDS[f].z), () => tgt(f) || S.fields && f !== 'ahead', 3);
label('Yverdon', 'aerodrome, 1,421 ft', '#1d6fe0', ground((RWY.a.x + RWY.b.x) / 2, (RWY.a.z + RWY.b.z) / 2), () => 1, 4);
label('Lake Neuchâtel', '', '#1d6fe0', ground(3.9, -6.4), inM('lake'), 3);
label('Power line', '80 to 110 ft high', '#e0364b', () => WIRES.mid, () => S.line || S.fields, 2);
label('Smoke', 'shows the wind', '#64748b', () => V(SMOKE.P0.x, SMOKE.P0.y + 0.03, SMOKE.P0.z), () => S.smoke && S.ws > 0, 4);
label('Cattle', 'seen late from the air', '#e0364b', ground(FIELDS.slope.x, FIELDS.slope.z), () => S.view === 'cows', 1);
const lbHi = label('High key', '', '#2b86c9', () => KP.hi, () => S.keys && KP.on && KP.hi.y > 0 && out(), 2), lbLo = label('Low key', '', '#16a34a', () => KP.lo, () => S.keys && KP.on && out(), 2);
label('Aiming point', 'one third in', '#b8930a', () => V(KP.aim.x, KP.aim.y + 0.004, KP.aim.z), () => (S.keys || S.view === 'side' || S.view === 'field') && !!(FL.E && FL.E.F) && S.mode !== 'efato', 2);
const lbC = [0, 1, 2].map(i => label(['55 kt', '68 kt', '90 kt'][i], '', ['#b87400', '#15a34a', '#2478c8'][i], () => CMP[i] ? CMP[i].at : V(0, -99, 0), () => CMP.length > 0, 1));
const lbOwn = label('Cessna 172', '', MAG, () => V(OWN.position.x, OWN.position.y + 0.0016 * OWN.scale.x, OWN.position.z), () => out() && S.view !== 'chase' && S.view !== 'smoke' && S.view !== 'cows', 1);

/* ---------- Kameras ---------- */
const VIEWS = [['over', 'Overview', 'All'], ['chase', 'Behind', 'Behind'], ['pilot', 'Pilot', 'Pilot'], ['side', 'Side', 'Side'], ['field', 'From the field', 'Field'], ['top', 'Map', 'Map']];
$('#camSeg').innerHTML = VIEWS.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
$$('#camSeg [data-v]').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
const phone = () => matchMedia('(max-width:820px)').matches, inCab = v => v === 'pilot', dirT = t => V(Math.sin(t * DEG), 0, -Math.cos(t * DEG));
const acP = () => V(S.ac.x, Y(S.ac.ft) + GEARH, S.ac.z), follows = v => v === 'chase' || v === 'side' || inCab(v) || v === 'over' && S.mode === 'man';
// Übersicht: Rahmen um den Teil des Flugs, den die Lektion zeigt
let boxK = '', boxV = null;
function box() {
  if (S.mode === 'man') return { x: -4.1, z: 4.6, y: 0.55, w: 2, h: 2, r: 2.3 };
  const k = FL_KEY + S.from + S.cmp + S.view; if (k === boxK) return boxV; boxK = k; const i0 = S.from[0] === 'cruise' ? FL.fail : Math.max(0, Math.round((clamp(phaseT(S.from[0]) + Math.max(0, S.from[1]), 0, flEnd()) - FL.t[0]) / DT));
  const X = [], Z = [], add = (x, z) => { X.push(x); Z.push(z); }; for (let i = i0; i < FL.x.length; i += 8) add(FL.x[i], FL.z[i]); add(FL.x[FL.x.length - 1], FL.z[FL.z.length - 1]); const A = aimPt(); if (A) add(A.x, A.z); if (S.cmp && S.mode === 'glide') { drawCmp(); CMP.forEach(c => add(c.at.x, c.at.z)); } if (S.mode === 'lake') add(2.9, -6.6);
  if (S.fields && S.mode === 'pfl') { const F = FIELDS; add(F.meadow.x, F.meadow.z); add(F.wide.x, F.wide.z); if (S.view === 'top') { add(F.slope.x, F.slope.z); add(-6, 6.4); add(-1.3, 2.6); } } if (S.smoke && S.mode === 'pfl' && S.from[0] === 'low') add(SMOKE.P0.x, SMOKE.P0.z);
  const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Z), d = Math.max(...Z), x = (a + b) / 2, z = (c + d) / 2; return boxV = { x, z, y: hAt(x, z) + 0.12, w: Math.max(0.55, (b - a) / 2 + 0.1), h: Math.max(0.5, (d - c) / 2 + 0.1), r: Math.max(0.62, Math.hypot(b - a, d - c) / 2 + 0.06) };
}
const OVD = { pfl: [0.45, 0.62, 0.72], glide: [0.85, 0.2, 0.53], efato: [0.5, 0.52, 0.68], lake: [-0.55, 0.5, 0.75], man: [0.45, 0.62, 0.72] };
function anchor(v) {
  if (v === 'side') return sideAt().t; if (follows(v)) return acP(); if (v === 'field') { const p = acP(), c = fieldCam(), d = Math.hypot(p.x - c.x, p.z - c.z); p.y = Math.min(p.y, c.y + d * 0.2); return p; } if (v === 'smoke') return SMOKE.P0.clone(); if (v === 'cows') return V(-1.69, hAt(-1.69, 4), 4); const b = box(); return V(b.x, b.y, b.z);
}
const fieldCam = () => { const a = S.ac, A = aimPt() || { x: a.x, z: a.z, dir: a.trk }, end = S.mode === 'lake' ? 0.12 : FL.res && FL.res.k !== 'ok' && FL.E && FL.E.b1 ? 0.3 : 0.24, c = frF(A, end, -0.055); return V(c[0], hAt(...c) + 0.014, c[1]); };
let side0 = 1, treeUp = 0;
// Seitenansicht: im Anflug Flugzeug und Zielpunkt zusammen im Bild, nach dem Zielpunkt nur das Flugzeug
function sideAt() {
  const a = S.ac, p = acP(), A = aimPt(), agl = (a.ft - a.g) * FTK; let k = 0, q = 0, dir = a.trk; if (A && S.mode !== 'glide' && ['base', 'final', 'flare', 'roll', 'water', 'ahead', 'low', 'fly'].includes(a.ph)) { const t = -toF(A, a.x, a.z).t; q = Math.min(3, dist(A, a)); k = sstep(0, 0.12, t); if (S.mode === 'man') k *= 1 - sstep(1, 2, q); dir = A.dir; }
  const L = Math.max(0.05 + agl * 1.1 * (1 - k), k * (0.06 + q * 0.62 / (0.364 * Math.max(0.6, camera.aspect)))); if (k > 0) p.lerp(V(A.x, hAt(A.x, A.z) + agl * 0.3, A.z), 0.5 * k); return { t: p, L, dir };
}
function frame(c) {                                    // Bildmitte neben die Werte rücken
  const hud = $('#hud'), hw = !phone() && hud && hud.offsetParent ? hud.offsetWidth + 16 : 0; if (!hw) return c;
  const D = c.p.distanceTo(c.t), fw = c.t.clone().sub(c.p).normalize(), rt = fw.clone().cross(V(0, 1, 0)); if (rt.lengthSq() < 0.001) rt.set(1, 0, 0); rt.normalize();
  const sh = rt.multiplyScalar(hw / 2 * D * PX.k * (S.mode === 'glide' ? 0.9 : 0.3)); return { t: c.t.clone().add(sh), p: c.p.clone().add(sh) };
}
const camPose = id => follows(id) || id === 'field' ? camPose0(id) : frame(camPose0(id));
function camPose0(id) {
  const asp = Math.max(0.5, camera.aspect), f = Math.max(phone() ? 1.15 : 1, 1.15 / asp), a = S.ac, t = anchor(id), d = dirT(a.trk), n = dirT(a.trk + 90), u = V(0, 1, 0);
  if (id === 'chase') { const b = 0.034 * f; return { t: t.clone().addScaledVector(d, b * 1.2).addScaledVector(u, -b * 0.1), p: t.clone().addScaledVector(d, -b).addScaledVector(n, b * 0.24).addScaledVector(u, b * 0.34) }; }
  if (id === 'pilot') return { p: t.clone(), t: t.clone().addScaledVector(dirT(a.hdg), 0.02) };
  if (id === 'side') { const s = sideAt(), m = dirT(s.dir + 90); return { t: s.t, p: s.t.clone().addScaledVector(m, s.L * side0).addScaledVector(u, s.L * 0.2 + 0.004) }; }
  if (id === 'field') {                                // neben dem Feld, hinter dem Zielpunkt, Blick zum Flugzeug
    return { t, p: fieldCam() };
  }
  if (id === 'smoke') return { t: t.clone().add(V(0, 0.05, 0)), p: t.clone().add(V(0.32 * f, 0.13, 0.36 * f)) };
  if (id === 'cows') return { t, p: t.clone().add(V(0.03 * f, 0.022, 0.085 * f)) };
  if (id === 'over' && S.mode === 'man') return { t, p: t.clone().add(V(...OVD.man).normalize().multiplyScalar(2.2 * f)) };
  const b = box(), v = Math.tan(20 * DEG); if (id === 'top') return { t, p: t.clone().add(V(0, Math.max(b.h, b.w / asp) * 1.28 / v, 0.02)) };
  return { t, p: t.clone().add(V(...OVD[S.mode]).normalize().multiplyScalar((S.mode === 'glide' ? 0.74 * Math.max(1, 1.22 / (asp * (!phone() && $('#hud').offsetParent ? 1 - ($('#hud').offsetWidth + 16) / stage.clientWidth : 1))) : 1) * b.r * 1.18 / v * Math.max(phone() ? 0.95 : 0.92, 0.95 / asp) + 0.1)) };
}
function pickSide() { const m = dirT(sideAt().dir + 90); side0 = m.x * SUN.x + m.z * SUN.z >= 0 ? 1 : -1; }
let tw = null, lastAnchor = null, lastTrk = 0, lastL = 1;
function showBtn(id) { const s = $('#camSeg'), b = s.querySelector(`[data-v="${id}"]`); if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
function setFov() { const f = inCab(S.view) ? (camera.aspect < 1.3 ? 66 : 58) : 40; if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } PX.k = 2 * Math.tan(camera.fov * DEG / 2) / (stage.clientHeight || 1); lineMats.forEach(m => { m.uniforms.uPx.value = PX.k; }); }
function go(id, instant) {
  const cab0 = inCab(S.view); S.view = id; setFov(); if (id === 'side') { pickSide(); lastL = sideAt().L; } controls.enabled = !inCab(id); const c = camPose(id);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id)); showBtn(id); lastAnchor = anchor(id); lastTrk = S.ac.trk; camera.up.set(0, 1, 0);
  if (instant || inCab(id) || cab0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); camera.lookAt(c.t); if (!inCab(id)) controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), s: performance.now(), d: 1100, p1: c.p, t1: c.t }; changed();
}
const FX = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)), _q = new T.Quaternion();
function followCam() {
  const an = anchor(S.view), v = S.view;
  if (tw) { const c = camPose(v); tw.p1 = c.p; tw.t1 = c.t; lastAnchor = an; lastTrk = S.ac.trk; if (v === 'side') lastL = sideAt().L; return; }
  if (inCab(v)) { OWN.scale.setScalar(1); placeOwn(); OWN.updateMatrixWorld(true); camera.position.copy(EYE).applyMatrix4(OWN.matrixWorld); camera.quaternion.copy(OWN.quaternion).multiply(FX).multiply(_q.setFromAxisAngle(V(1, 0, 0), -7.5 * DEG)); camera.updateMatrixWorld(); lastAnchor = an; return; }
  if (v === 'field') { controls.target.copy(an); lastAnchor = an; return; }
  if (!lastAnchor) lastAnchor = an; const d = an.clone().sub(lastAnchor); lastAnchor = an; if (d.length() > 2) { go(v); return; } camera.position.add(d); controls.target.add(d);
  if (v === 'chase') { const dh = w180(S.ac.trk - lastTrk) * DEG; lastTrk = S.ac.trk; if (dh) for (const q of [camera.position, controls.target]) q.sub(an).applyAxisAngle(V(0, 1, 0), -dh).add(an); }
  if (v === 'side') { const L = sideAt().L; camera.position.sub(controls.target).multiplyScalar(L / lastL).add(controls.target); lastL = L; }
}

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, cls, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${cls || 'ok'}">${a}</td></tr>`;
// Höhe über dem Ziel, wenn man geradeaus dorthin gleitet
function arrival() { const a = S.ac, A = aimPt(); if (!A) return null; const d = dist(A, a), tr = Math.atan2(A.x - a.x, -(A.z - a.z)) / DEG, per = reach(a.ft, a.ft - 1000, tr, windAt(900, windNow()).s ? { wd: S.wd, ws: S.ws * 0.85 } : null, vGlide(), { m: S.m, flap: a.flap }); return { d, tr, ft: a.ft - d / Math.max(0.05, per) * 1000 - gFt(A.x, A.z) }; }
const side = tr => { const r = Math.round(w180(tr - S.ac.hdg) / 5) * 5; return Math.abs(r) < 5 ? 'ahead' : Math.abs(r) + '° ' + (r < 0 ? 'L' : 'R'); };
function hudHtml() {
  const a = S.ac, agl = Math.max(0, a.ft - a.g), g = a.on === 'ground', q = !failed(), ar = arrival(), lo = stallV(a.flap, a.bank, S.m);
  return row('Speed', kt(a.ias), !g && a.ias < lo + 4 ? 'bad' : 'ok') + row('Above ground', g ? 'on the ground' : (agl < 300 ? Math.round(agl / 10) * 10 : f50(agl)) + ' ft') + row('Vertical speed', (Math.abs(a.vs) < 25 ? '0' : (a.vs > 0 ? '+' : '−') + f10(Math.abs(a.vs))) + ' ft/min') +
    (ar && !g && !q && (S.mode !== 'lake') && !['base', 'final', 'flare'].includes(a.ph) ? row(S.mode === 'glide' || S.choice === 'back' && S.mode === 'efato' ? 'To the runway' : 'To the field', nm(ar.d) + (S.mode === 'man' ? ', ' + side(ar.tr) : '')) + row('Straight there', (ar.ft < 0 ? 'short' : 'at ' + f50(ar.ft) + ' ft'), ar.ft < 0 ? 'bad' : 'ok') : row('Flaps', a.flap < 1 ? 'up' : Math.round(a.flap / 5) * 5 + '°')) + row('Stall speed', kt(lo), 0, 1) + row('Ground speed', kt(a.gs), 0, 1) + row('Wind', S.ws ? r3(S.wd) + '° / ' + S.ws + ' kt' : 'calm', 0, 1);
}
const callEl = $('#call');
function updCall(now) { const k = callMsg && now < callT ? callMsg : null, key = k ? k.k + k.s + k.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = k ? 'on ' + k.k : ''; callEl.innerHTML = k ? `<small>${k.s}</small><b>${k.b}</b>` : ''; }
function setOut(id, v) { const e = $(id); if (e && e.innerHTML !== v) e.innerHTML = v; }

/* ---------- Menü «Fly» ---------- */
const FLIGHTS = [['pfl', 'Field landing', 'Failure in cruise'], ['efato', 'After take-off', 'Yverdon runway 22'], ['glide', 'Straight glide', 'To Yverdon'], ['lake', 'Ditching', 'Yverdon runway 04']];
$('#appPick').innerHTML = FLIGHTS.map(([m, n, s]) => `<button type="button" data-m="${m}">${n}<small>${s}</small></button>`).join('');
$('#fieldPick').innerHTML = Object.keys(FIELDS).filter(f => f !== 'ahead').map(f => `<button type="button" data-k="${f}">${FIELDS[f].n}<small>${f50(FIELDS[f].len / FTK)} ft · ${SURF[FIELDS[f].surf].n}</small></button>`).join('');
$$('#appPick [data-m]').forEach(b => b.addEventListener('click', () => { const w = [S.wd, S.ws]; manOff(); S.mode = b.dataset.m; [S.wd, S.ws] = w; S.err = ''; S.cmp = S.mode === 'glide'; S.reach = false; S.keys = S.mode === 'pfl'; startAt(...FROM0[S.mode]); S.play = true; go('over'); syncUi(); }));
$('#manBtn').addEventListener('click', () => { if (S.mode === 'man') { manOff(); startAt(...FROM0.pfl); go('over'); syncUi(); } else { S.reach = false; S.keys = true; manStart(); } });
const pick = (id, k, num) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { const v = { [k]: num ? +b.dataset.k : b.dataset.k }; if (k === 'field') { v.dir = 'auto'; v.surf = ''; } if (k === 'err') v.fix = b.dataset.k === 'low' ? 'glide' : 'slip'; re(v); syncUi(); }));
pick('#fieldPick', 'field'); pick('#dirSeg', 'dir'); pick('#mSeg', 'm', 1); pick('#bankSeg', 'bank', 1); pick('#errSeg', 'err'); pick('#hiSeg', 'fix'); pick('#loSeg', 'fix'); pick('#aglSeg', 'agl', 1); pick('#choSeg', 'choice');
$$('#rateSeg button').forEach(b => b.addEventListener('click', () => { S.rate = +b.dataset.k; syncUi(); }));
let slT = 0; const sl = (id, k) => $(id).addEventListener('input', e => { S[k] = +e.target.value; if (k === 'ias' && S.ias <= 48) S.ias = 0; uiOut(); clearTimeout(slT); slT = setTimeout(() => { re({}); syncUi(); }, 160); }); sl('#ftSl', 'ft'); sl('#iasSl', 'ias'); sl('#wdSl', 'wd'); sl('#wsSl', 'ws');
const SW = [['#reachBtn', 'reach'], ['#keysBtn', 'keys'], ['#fieldsBtn', 'fields'], ['#lineBtn', 'line'], ['#trailBtn', 'trail']];
for (const [id, k] of SW) $(id).addEventListener('change', e => { S[k] = e.target.checked; changed(); syncUi(); });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#rateBtn').addEventListener('click', () => { const R = S.mode === 'man' ? [1, 2, 3] : [1, 2, 5, 10]; S.rate = R.find(r => r > S.rate) || 1; syncUi(); });
const KEYC = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'fast', ArrowDown: 'slow', Enter: 'level', f: 'flap', s: 'slip' };
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  if (S.mode === 'man' && KEYC[e.key] && !(e.key === 'Enter' && e.target.tagName === 'BUTTON') && !e.ctrlKey && !e.metaKey) { CTRL[KEYC[e.key]](); padShow(); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { togglePlay(); e.preventDefault(); }
}, true);
function flyTable() {
  const r = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`, R = FL.res || {}, v = vGlide(); if (S.mode === 'man') return '';
  if (S.mode === 'glide') return r('Speed · sink rate', kt(v) + ' · ' + f10(sinkOf(v, S.ac.ft, { m: S.m })) + ' ft/min') + r('Glide distance', nm(FL.dist)) + r('Yverdon', nm(FL.home));
  return r('Landing', r3(FL.E.A ? FL.E.A.dir : RWY.hdg) + '°') + (R.td ? r('Speed · ground speed', kt(R.td.ias) + ' · ' + kt(R.td.gs)) + (S.mode === 'lake' ? '' : r('Ground roll', ft0(dist(R.td, R)))) : '') + r('Result', resTxt());
}
function uiOut() {
  $('#ftSl').value = S.ft; setOut('#ftOut', fmt(S.ft) + ' ft'); $('#iasSl').value = S.ias || 48; setOut('#iasOut', S.ias ? S.ias + ' kt' : 'best, ' + kt(vBest(S.m))); $('#wdSl').value = S.wd % 360; setOut('#wdOut', r3(S.wd) + '°'); $('#wsSl').value = S.ws; setOut('#wsOut', S.ws ? S.ws + ' kt' : 'calm');
}
function syncUi() {
  flight(); const pr = (id, k) => $$(id + ' button').forEach(b => b.setAttribute('aria-pressed', String(S[k]) === b.dataset.k)), man = S.mode === 'man';
  $$('#appPick [data-m]').forEach(b => b.setAttribute('aria-pressed', S.mode === b.dataset.m)); for (const [i, k] of [['#fieldPick', 'field'], ['#dirSeg', 'dir'], ['#mSeg', 'm'], ['#bankSeg', 'bank'], ['#errSeg', 'err'], ['#hiSeg', 'fix'], ['#loSeg', 'fix'], ['#aglSeg', 'agl'], ['#choSeg', 'choice'], ['#rateSeg', 'rate']]) pr(i, k);
  $$('[data-only]').forEach(e => { e.hidden = !e.dataset.only.split(' ').includes(S.mode); }); $$('[data-err]').forEach(e => { e.hidden = S.mode !== 'pfl' || e.dataset.err !== S.err; });
  const F = FIELDS[S.field]; setOut('#dirSeg [data-k=main]', r3(F.dir) + '°'); setOut('#dirSeg [data-k=rev]', r3(F.dir + 180) + '°'); uiOut(); for (const [id, k] of SW) $(id).checked = !!S[k];
  const mb = $('#manBtn'); mb.textContent = man ? 'Stop flying' : 'Take control'; mb.classList.toggle('prim', !man);
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); setOut('#rateBtn', '×' + S.rate); setOut('#hudT', man ? 'You have control' : FLIGHTS.find(f => f[0] === S.mode)[1]);
  drawCmp(); drawFields(); if (LES) { LES.refresh(); if (LES.current >= 0) lesAfter(); } visibility(); changed();
}
function visibility() {
  stage.classList.toggle('nah', S.view === 'chase' || inCab(S.view)); const cab = inCab(S.view), pf = S.mode === 'pfl' || S.mode === 'man', cm = S.cmp && S.mode === 'glide';
  FM.mp.visible = pf && S.field === 'meadow' && S.surf === 'plough'; FM.mc.visible = pf && S.field === 'meadow' && S.surf === 'crop'; WIRES.red.visible = S.line; WIRES.thin.visible = !S.line; COWS.visible = !(pf && S.field === 'slope');
  KEYL.visible = S.keys && !cab && pf; AIML.visible = pf || S.mode === 'efato' && S.choice === 'ahead'; PATHL.visible = !cab && !cm && S.view !== 'smoke' && S.view !== 'cows'; CMPL.visible = cm && !cab; TRAIL.mesh.visible = S.trail && !cab;
  const it = cm ? [['#ffb21e', '55 kt'], ['#3ddc7f', '68 kt'], ['#38a3ff', '90 kt']] : S.mode === 'man' ? [['#28b4ff', 'Your track']] : [[MAG, 'Glide path']]; if (!cm && S.mode !== 'glide' && S.mode !== 'man') it.unshift(['#b9c6d6', 'With engine']); if (S.reach) it.push(['#29cc6b', 'Arrive with 1,000 ft'], ['#ffb821', 'Just in reach']);
  $('#legend').hidden = cab; $('#legend').innerHTML = it.map(([c, n]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('');
}
function buildInfo() {
  $('#specs').innerHTML = [['Best glide, 2,550 lb, flaps up', '68 KIAS'], ['Glide distance, no wind', '1.5 NM per 1,000 ft'], ['Landing without power', '70 KIAS flaps up, 65 KIAS with flaps'], ['Stall speed, flaps up · full', '48 · 40 KIAS'], ['Ground roll, sea level', '575 ft'], ['Landing over 50 ft', '1,335 ft'], ['Distress', '121.5 MHz · 7700']].map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); setFov(); dirty = true; }
window.addEventListener('resize', resize);
let lastPanel = 0;
function changed() { dirty = true; lastPanel = 0; }

/* ---------- Bildschleife ---------- */
let last = performance.now(), lastUi = 0;
OWN.traverse(o => o.layers.enable(1)); { const l = new T.PointLight(0xffffff, 0.75, 0.004, 1); l.position.copy(EYE).add(V(-0.0002, 0.0002, 0.0003)); l.layers.set(1); OWN.add(l); }   // Licht in der Kabine
 scene.traverse(o => { if (o.isLight && !o.isPointLight) o.layers.enable(1); }); renderer.autoClear = false;
function render(now) {
  const cab = inCab(S.view); placeOwn();
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    followCam(); camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); camera.lookAt(controls.target); if (u >= 1) tw = null;
  } else { followCam(); if (!cab) controls.update(); }
  const low = hAt(camera.position.x, camera.position.z); { const p = camera.position, near = !cab && p.y - low < 0.09 && [[0, 0], [0.025, 0], [-0.025, 0], [0, 0.025], [0, -0.025]].some(([x, z]) => obstacle(p.x + x, p.z + z, 2, false)); treeUp = lerp(treeUp, near ? 1 : 0, 0.12); if (treeUp > 0.02 && p.y < low + 0.05 * treeUp) { p.y = low + 0.05 * treeUp; camera.lookAt(controls.target); } }
  if (!cab && camera.position.y < low + 0.003) { camera.position.y = low + 0.003; camera.lookAt(controls.target); }
  terrU.uReach.value = S.reach ? 1 : 0; if (S.reach) reachSet(); terrU.uT.value = now / 1000 % 1000; skyU.uHigh.value = 0.35 + 0.35 * clamp((camera.position.y - 1) / 6, 0, 1);
  const nr = clamp(Math.min(camera.position.y - low, cab ? 9 : camera.position.distanceTo(OWN.position)) * 0.06, 0.0008, 1.2);
  scaleOwn(); placeOwn(); terrLod(); drawDrop(); NAH.step(); setLabel(lbHi, 'High key', f50(KP.hiFt) + ' ft'); setLabel(lbLo, 'Low key', f50(KP.loFt) + ' ft'); setLabel(lbOwn, 'Cessna 172', S.ac.on === 'ground' ? kt(S.ac.gs) : f50(S.ac.ft - S.ac.g) + ' ft above ground'); lbC.forEach((l, i) => CMP[i] && setLabel(l, CMP[i].v + ' kt', nm(CMP[i].d)));
  CU.step(); TREES.step(camera.position); DIALS.draw();
  if (Math.abs(nr - camera.near) > camera.near * 0.1 || camera.far < 1) { camera.near = nr; camera.far = 260; camera.updateProjectionMatrix(); }
  renderer.clear(); OWN.visible = !cab; renderer.render(scene, camera);
  if (cab) { const n0 = camera.near; OWN.visible = true; camera.layers.set(1); camera.near = 0.00012; camera.far = 0.05; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.render(scene, camera); camera.layers.set(0); camera.near = n0; camera.far = 260; camera.updateProjectionMatrix(); }
  updLabels(); updCall(now); PROF.draw();
}
function tick(now) {
  if (!window.NOTL_STOP) requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play) { advance(dt); if (S.trail) trailAdd(); SMOKE.step(dt * Math.min(3, S.rate)); } else acUpdate();
  moveParts(S.play ? dt : 0); render(now);
  if (now - lastUi > 150) {
    lastUi = now; const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; }
    if (!$('[data-panel=fly]').hidden && now - lastPanel > 300) { lastPanel = now; setOut('#flyTbl', flyTable()); }
    if (LES && LES.current >= 0) lesAfter();
  }
}

/* ---------- Los ---------- */
controls.addEventListener('start', () => { tw = null; });
controls.maxDistance = 60; controls.minDistance = 0.012; controls.maxPolarAngle = Math.PI * 0.55; camera.far = 260; camera.updateProjectionMatrix();
S.said = {}; flight(); buildLessons(); buildInfo(); applyTheme();
Rahmen.init({ onTab: n => { if (n === 'practice') { if (!S.quiz) newQuestion(); } else if (S.quiz || QZ.saved) { quizOff(); startAt(...S.from); go(S.view); syncUi(); } if (n === 'lessons' && S.mode === 'man') { manOff(); if (LES.current >= 0) setupLesson(LES.current); else { startAt(...FROM0.pfl); go('over'); syncUi(); } } changed(); }, onLayout: resize });
if (LES.current < 0) { Object.assign(S, DEF, { keys: true }); startAt('fail', -6); go('over', true); }
syncUi(); resize(); go(S.view, true);
setTimeout(() => $('#hint').classList.add('gone'), 6000);
requestAnimationFrame(t => { last = t; tick(t); });
