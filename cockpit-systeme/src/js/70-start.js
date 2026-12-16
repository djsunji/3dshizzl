// Start: Flug rechnen, Welt und Flugzeug stellen, Bildschirme zeichnen, Kameras, Reiter, Bedienung, Bildschleife.

/* ---------- Flug ---------- */
const RUNS = {};
let RUN = null;
function getRun() {
  if (S.ev) return R.simulate(S.scn, S.ev);
  return RUNS[S.scn] || (RUNS[S.scn] = R.simulate(S.scn));
}
function rebuild() { RUN = getRun(); setTrail(RUN.run); buildRoute(RUN.rt); evBuilt = null; tod = RUN.rt && RUN.rt.id === 'arr' && S.scn === 'vnav' ? R.todDist(RUN.rt, RUN.sc.s0.h) : undefined; changed(); }
let tod;
const ALIGN_T = () => { const a = R.alignTime(S.lat); return isFinite(a) ? a * 60 : 20 * 60; };
const runT = () => S.mode === 'fly' ? RUN.T : S.mode === 'align' ? ALIGN_T() + 120 : 60;
function speed() { if (S.mode === 'align') return 12; if (S.mode === 'gyro') return 1; return S.scn === 'vnav' ? 6 : S.scn === 'free' ? 2 : 4; }
let uiDirty = true, lastPanel = 0;
function changed() { uiDirty = true; dirty = true; lastPanel = 0; }
function setTime(t) { S.t = clamp(t, 0, runT()); changed(); }
const CK_VIEWS = ['seat', 'pfd', 'nd', 'gp', 'mcdu', 'eicas'];
function setMode(m, opt) {
  opt = opt || {};
  S.mode = m;
  if (opt.scn && (opt.scn !== S.scn || S.ev)) { S.scn = opt.scn; S.ev = null; S.took = false; rebuild(); }
  const fly = m === 'fly', al = m === 'align', gy = m === 'gyro';
  ACP.visible = !gy; WORLD.visible = !gy; SKY.m.visible = !gy; GYRO.visible = gy; EARTHV.visible = al;
  setGear(al || (fly && S.scn === 'ils'));
  buildViews(); setTime(opt.t || 0);
  go(opt.view || (gy ? 'rlg' : al ? 'gate' : 'seat'), opt.instant);
  evBuilt = null; changed();
}

/* ---------- Fahrwerk und Klappen: Pose des A321 ---------- */
let gearIs = -1, confIs = -1;
function setGear(down, conf) {
  const k = down ? 1 : 0, c = conf || 0; if (k === gearIs && c === confIs) return; gearIs = k; confIs = c;
  E.pose({ gear: k, conf: c });
}

/* ---------- Zustand zur Zeit ---------- */
// Am Boden (Ausrichten): stehendes Flugzeug am Vorfeld, Kurs 135°
function groundSample() {
  const base = RUNS._g || (RUNS._g = R.simulate('free').run[0]);
  return Object.assign({}, base, { E: -1650, N: -420, h: R.ELEV, cas: 0, tas: 0, gs: 0, M: 0, hdg: 135, trk: 135, bank: 0, pitch: 0.5, gam: 0, vs: 0, ra: 0, onGnd: 1, thr: 0, n1: 0, lat: '', latArm: '', vert: '', vertArm: '', at: '', ap: 0, atOn: 0, fd: 0, chg: { at: -99, lat: -99, vert: -99, ap: -99 }, apOff: -99, flaps: 0, gear: 1, shaker: 0, lim: 0, wind: [0, 0], t: S.t, sel: { hdg: 135, alt: 5000, spd: 160, vs: 0 }, spdTgt: 160, fmsSpd: 0, locOk: 0, gsOk: 0, xtk: 0, toGo: 0, along: 0, leg: 1, tat: 4, sat: 4 });
}
let cur = null;
function state() {
  if (S.mode === 'fly') return R.at(RUN.run, S.t);
  return groundSample();
}
// Luftdaten je Seite: links ADS 1 (mit Fehler), rechts ADS 2
function airSide(p, side) {
  if (S.mode !== 'fly') return null;
  const fail = side === 'L' && S.t >= S.failT ? S.fail : 'none';
  if (fail === 'ads') return null;
  const pf = fail !== 'none' ? R.probes(R.at(RUN.run, S.failT).h, R.at(RUN.run, S.failT).cas) : null;
  const a = R.sensed(p, fail, pf);
  if (a && a.vs === undefined) a.vs = p.vs;
  return a;
}
function irsState() {
  if (S.mode !== 'align') return { att: true, hdg: true, n: 'NAV', left: 0 };
  const T = ALIGN_T(), t = S.t, ok = isFinite(R.alignTime(S.lat));
  if (t < 3) return { att: false, hdg: false, n: 'OFF', left: T };
  if (t < 33) return { att: false, hdg: false, n: 'ALIGN', left: ok ? T - t : Infinity, phase: 'Levelling' };
  if (!ok) return { att: true, hdg: false, n: 'ALIGN FAULT', left: Infinity, phase: 'No north found' };
  if (t < T) return { att: true, hdg: false, n: 'ALIGN', left: T - t, phase: 'Gyrocompassing' };
  return { att: true, hdg: true, n: 'NAV', left: 0, phase: 'Ready' };
}
// Alle Daten für die Bildschirme
function dispData(p, side) {
  const ir = irsState(), aL = airSide(p, 'L'), aR = airSide(p, 'R');
  const ad = side === 'L' ? aL : aR;
  const cmp = aL && aR ? { ias: Math.abs(aL.cas - aR.cas) > 10, alt: Math.abs(aL.alt - aR.alt) > 200 } : { ias: false, alt: false };
  const ils = S.mode === 'fly' && (p.lat === 'LOC' || p.latArm === 'LOC' || p.vert === 'GS');
  const mins = S.scn === 'ils' && S.mode === 'fly' ? 200 : 0;
  const vmoCas = p.h > 20000 ? R.casFromQc(R.isa(p.h).p * (Math.pow(1 + 0.2 * R.AC.mmo * R.AC.mmo, 3.5) - 1)) : 999;
  return { p, side, ad, att: ir.att, hdg: ir.hdg, cmp, trend: S.mode === 'fly' ? R.trend(RUN.run, S.t) : 0, hl: side === 'L' ? S.pfdPart : '', t: simT, ils, mins: mins ? 'BARO 1600' : 0, minsMsl: R.ELEV + 200, vmoCas };
}
function posRows(p) {
  const hrs = S.mode === 'fly' ? 1.2 + S.t / 3600 : 0;
  const e1 = R.irsError(hrs), e2 = R.irsError(hrs, 0.9);
  return [['FMS POS', S.gnss ? 'GNSS + IRS' : 'DME/DME + IRS'], ['ANP / RNP', (S.gnss ? '0.05' : '0.25') + ' / ' + (p.lat === 'LOC' || p.vert === 'GS' ? '0.30' : '1.00') + ' NM'], ['IRS 1', e1.toFixed(1) + ' NM from FMS', e1 > 2 ? EF.amb : EF.grn], ['IRS 2', e2.toFixed(1) + ' NM from FMS', e2 > 2 ? EF.amb : EF.grn], ['GNSS', S.gnss ? '12 SATS · RAIM OK' : 'DESELECTED', S.gnss ? EF.grn : EF.amb]];
}

/* ---------- Bildschirme zeichnen ---------- */
const miniCv = $('#pfdMini'), miniG = miniCv.getContext('2d');
let lastScr = 0, lastSlow = 0;
function drawScreens(now, p, inCk) {
  const fast = now - lastScr > 70; if (!fast) return; lastScr = now;
  const DL = dispData(p, 'L');
  // Mini-PFD oben rechts
  if (!$('#hud').classList.contains('incock')) { miniG.setTransform(0.5, 0, 0, 0.5, 0, 0); drawPFD(miniG, DL); }
  if (!inCk) return;
  const rt = S.mode === 'fly' ? RUN.rt : null;
  drawPFD(SCR.pfdL.begin(), DL); SCR.pfdL.end();
  drawND(SCR.ndL.begin(), Object.assign({ rt, nd: S.nd, ndR: S.ndR, tod, ils: DL.ils, hl: S.view === 'nd' && S.pfdPart === 'nd' ? 'nd' : '' }, DL)); SCR.ndL.end();
  if (now - lastSlow > 250) {
    lastSlow = now;
    const DR = dispData(p, 'R'); drawPFD(SCR.pfdR.begin(), Object.assign(DR, { hl: '' })); SCR.pfdR.end();
    drawEICAS(SCR.mfdR.begin(), Object.assign({ cmpL: DL.cmp, adsFail: S.fail === 'ads' && S.t >= S.failT && S.mode === 'fly' }, DL)); SCR.mfdR.end();
    drawSD(SCR.sd.begin(), DL); SCR.sd.end();
    drawMCDU(SCR.mcduL.begin(), mcduLines(S.page, p, rt, mcduInfo(p))); SCR.mcduL.end();
  }
}
function mcduInfo(p) {
  const ec = R.econ(S.ci), rt = S.mode === 'fly' ? RUN.rt : null;
  const todNm = rt && tod !== undefined ? (tod > p.along ? ((tod - p.along) / 1852).toFixed(1) + ' NM' : 'PASSED') : '----';
  const e1 = R.irsError(1.2 + (S.mode === 'fly' ? S.t / 3600 : 0));
  return { ci: S.ci, econ: ec, desSpd: ec.des, desMach: ec.mach, todNm, scratch: S.took ? 'MOD' : '',
    pos: [['FMS POS', 'N47°21.4 E008°49.2', 'SOURCE', S.gnss ? 'GNSS' : 'DME/DME'], ['IRS 1', e1.toFixed(1) + ' NM', '', ''], ['IRS 2', (e1 * 0.75).toFixed(1) + ' NM', '', ''], ['GNSS', S.gnss ? '0.02 NM' : 'DESELECTED', '', '', S.gnss ? EF.grn : EF.amb], ['DME/DME', 'ZRH KLO HOC', '', '']],
    anp: (S.gnss ? '0.05' : '0.25') + ' NM', rnp: (p.lat === 'LOC' || p.vert === 'GS' ? '0.30' : '1.00') + ' NM', anpBad: false };
}

/* ---------- Kameras ---------- */
const VIEWS = {
  fly: [['seat', "Captain's seat", 'Seat'], ['pfd', 'PFD', 'PFD'], ['nd', 'ND', 'ND'], ['gp', 'FCU', 'FCU'], ['mcdu', 'MCDU', 'MCDU'], ['sensors', 'Probes and computers', 'Probes'], ['chase', 'Outside', 'Out'], ['map', 'From above', 'Map']],
  align: [['gate', 'At the gate', 'Gate'], ['ebay', 'ADIRUs in the avionics bay', 'ADIRU'], ['pfd', 'PFD', 'PFD'], ['seat', "Captain's seat", 'Seat']],
  gyro: [['rlg', 'Ring laser gyro', 'Gyro'], ['det', 'Detector', 'Det.'], ['iru', 'Three gyros in the IRU', 'IRU']],
};
function buildViews() {
  const L = VIEWS[S.mode], seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode;
  seg.innerHTML = L.map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join('');
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
const phone = () => matchMedia('(max-width:820px)').matches;
const isCk = v => CK_VIEWS.includes(v || S.view);
// Ansichten, in denen das Flugzeug fest steht und sich die Welt dreht
const isFix = v => isCk(v) || (v || S.view) === 'sensors';
const wpos = o => { o.updateMatrixWorld(true); return o.getWorldPosition(new T.Vector3()); };
const wdir = o => o.getWorldDirection(new T.Vector3());
function camPose(id) {
  const ph = phone();
  const facing = (o, d) => { const c = wpos(o), n = wdir(o); return { t: c, p: c.clone().addScaledVector(n, d * (ph ? 1.35 : 1)).add(V(0, d * 0.05, 0)) }; };
  if (S.mode === 'gyro') {
    if (id === 'det') { const d = wpos(RLG.det); return { t: d.clone().add(V(0, -0.1, 0)), p: d.clone().add(V(0.2, 0.2, ph ? 1.7 : 1.3)) }; }
    if (id === 'iru') return { t: IRU.position.clone(), p: IRU.position.clone().add(V(1.1, 1.0, 2.0)) };
    return { t: V(0.55, 0, 0), p: V(0.9, 0.5, ph ? 4.6 : 3.4) };
  }
  if (id === 'seat') { ACP.updateMatrixWorld(true); const a = wpos(CK.disp.ndL), b = wpos(CK.gpm); return { t: a.lerp(b, 0.3).add(V(0, 0, 0.2)), p: PW(ph ? 3.6 : 3.3, 4.86, -0.12) }; }
  if (id === 'pfd') return facing(CK.disp.pfdL, 0.36);
  if (id === 'nd') return facing(CK.disp.ndL, 0.36);
  if (id === 'eicas') { const c = wpos(CK.disp.mfdR).lerp(wpos(CK.disp.sd), 0.5), n = wdir(CK.disp.mfdR); return { t: c, p: c.clone().addScaledVector(n, ph ? 0.75 : 0.56).add(V(0, 0.03, 0)) }; }
  if (id === 'gp') return facing(CK.gpm, 0.6);
  if (id === 'mcdu') { const c = ph ? wpos(CK.mcduG[0]) : wpos(CK.mcduG[0]).add(wpos(CK.mcduG[1])).multiplyScalar(0.5), n = wdir(CK.mcdu[0]); return { t: c, p: c.clone().addScaledVector(n, ph ? 0.5 : 0.6).add(V(0.1, 0.02, 0)) }; }
  if (id === 'sensors') return { t: PW(4.2, 2.75, 0), p: PW(1.6, 3.5, ph ? -9.5 : -7.2) };
  if (id === 'ebay') return { t: PW(6.3, 2.7, 0), p: PW(8.0, 3.05, ph ? -6.6 : -5.0) };
  if (id === 'gate') return { t: V(0, 7, 0), p: ph ? V(-76, 20, 8) : V(-58, 16, 6) };   // von Westen: Norden zeigt nach links
  if (id === 'map') return { t: V(0, 0, 0), p: V(-9000, 14000, 16000) };
  // Aussen: hinter und über dem Flugzeug, in Flugrichtung
  const p = cur || state(), a = (90 - p.hdg) * DEG, back = V(-Math.cos(a), 0, Math.sin(a));
  return { t: V(0, 0, 0), p: back.multiplyScalar(ph ? 120 : 95).add(V(0, 22, 0)).add(V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(30)) };
}
let tw = null, chaseHdg = null, detLast = null;
function go(id, instant) {
  S.view = id;
  const ck = isCk(id);
  ACP.quaternion.identity(); ACP.updateMatrixWorld(true);
  if (!isFix(id) && S.mode === 'fly') { const p = state(); placeWorld(p, false); ACP.updateMatrixWorld(true); }
  // In der Karte ist das Flugzeug 70-fach vergrössert: Ziel mit Massstab 1 rechnen, sonst landet die Kamera weit draussen
  const s0 = ACP.scale.x; if (id !== 'map') { ACP.scale.setScalar(1); ACP.updateMatrixWorld(true); }
  const c = camPose(id);
  if (!ck) { ACP.scale.setScalar(s0); ACP.updateMatrixWorld(true); }
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
  controls.minDistance = ck ? 0.02 : id === 'sensors' ? 0.5 : S.mode === 'gyro' ? 0.3 : 3; controls.maxDistance = id === 'map' ? 120000 : S.mode === 'gyro' ? 12 : ck ? 3 : id === 'sensors' ? 30 : 900;
  chaseHdg = id === 'chase' ? (cur || state()).hdg : null;
  $('#hud').classList.toggle('incock', id === 'pfd' || id === 'nd'); // die Anzeige selbst ist im Bild: die kleine PFD würde das ND verdecken
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; dirty = true; return; }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
  changed();
}

/* ---------- Beschriftungen im Bild ---------- */
const inV = (...v) => () => v.includes(S.view);
const flyOut = () => S.mode === 'fly' && !isCk();
const dispL = (o, dy) => () => wpos(o).add(V(0, dy, 0));
label('PFD', 'captain', '#3ee07a', dispL(CK.disp.pfdL, 0.115), () => S.view === 'seat', 2);
label('ND', 'captain', '#ff4fd8', dispL(CK.disp.ndL, 0.115), () => S.view === 'seat', 2);
label('ECAM', 'engines and warnings', '#ffc233', dispL(CK.disp.mfdR, 0.115), () => S.view === 'seat', 3);
label('ND', 'first officer', '#ff4fd8', dispL(CK.disp.ndR, 0.115), () => S.view === 'seat' && !phone(), 6);
label('PFD', 'first officer', '#3ee07a', dispL(CK.disp.pfdR, 0.115), () => S.view === 'seat', 4);
label('FCU', 'autopilot modes', '#5fd3ff', dispL(CK.gpm, 0.075), () => S.view === 'seat', 1);
label('MCDU', 'FMS', '#c8d1dc', () => wpos(CK.mcdu[0]).add(V(0, 0.08, 0)), () => S.view === 'seat', 5);
PROBES.forEach((q, i) => label(q.lab, q.sub, '#ff8a1d', () => toW(q.p), () => S.view === 'sensors' && q.sd < 0, 2 + i));
label('TAT probe', 'total air temperature', '#ff5a3c', () => toW(TATP.p), inV('sensors'), 3);
for (const k of ['iru1', 'iru2', 'iru3', 'mau1', 'mau2']) label(BOX[k].lab, BOX[k].sub, BOX[k].c, () => toW(BOX[k].p).add(V(0, 0.1, 0)), () => (S.view === 'sensors' || S.view === 'ebay') && (S.view === 'ebay' || !/2$/.test(k)), /1$/.test(k) ? 3 : 6);
const WPL = {};
for (const n of Object.keys(R.WPT)) WPL[n] = label(n, '', '#ff4fd8', () => { const w = R.WPT[n], rw = RTL.rt && RTL.rt.w.find(x => x.n === n); return worldToScene(WP(w.E, w.N, rw && rw.alt ? rw.alt : R.ELEV + 1500)); }, () => S.mode === 'fly' && S.view === 'map' && RTL.rt && RTL.rt.w.some(x => x.n === n) && n !== 'RW27', 6);
label('RWY 27', '', '#ffffff', () => worldToScene(WP(-1500, 0, R.ELEV)), () => S.mode === 'fly' && (S.view === 'map' || S.view === 'chase'), 4);
label('Glide path 3°', '', '#3ee07a', () => worldToScene(WP(9000, 0, R.ELEV + 9300 * Math.tan(3 * DEG) / R.FT)), () => S.mode === 'fly' && S.scn === 'ils' && (S.view === 'chase' || S.view === 'map'), 5);
const EVL = {};
EVL.tip = label('Earth axis', '15° per hour', '#1d6fe0', () => EV.tip || V(), () => S.mode === 'align' && S.view === 'gate', 2);
EVL.hor = label('Horizontal part', 'points to true north', '#16a34a', () => EV.horP || V(), () => S.mode === 'align' && S.view === 'gate', 1);
EVL.ver = label('Vertical part', 'gives the latitude', '#d6246e', () => EV.verP || V(), () => S.mode === 'align' && S.view === 'gate', 3);
EVL.n = label('True north', '', '#ffffff', () => EV.nP || V(), () => S.mode === 'align' && S.view === 'gate', 4);
label('Mirror', '', '#c8d1dc', () => RLG.corners[1].clone().multiplyScalar(1.15).applyMatrix4(RLG.g.matrixWorld), () => S.mode === 'gyro' && S.view !== 'iru', 3);
label('Detector', 'fringes move when it turns', '#ff8a1d', () => RLG.det.getWorldPosition(new T.Vector3()).add(V(0, 0.08, 0)), () => S.mode === 'gyro' && S.view !== 'iru', 1);
label('Cathode', '', '#c99a3c', () => V(0, -0.36, 0.14).applyMatrix4(RLG.g.matrixWorld), () => S.mode === 'gyro' && S.view === 'rlg', 5);
label('Dither spring', 'shakes the block', '#9aa3ad', () => V(0, 0, 0.12).applyMatrix4(RLG.g.matrixWorld), () => S.mode === 'gyro' && S.view === 'rlg', 4);
label('Two laser beams', 'clockwise and anticlockwise', '#ff3b30', () => RLG.corners[2].clone().lerp(RLG.corners[0], 0.5).applyMatrix4(RLG.g.matrixWorld), () => S.mode === 'gyro' && S.view === 'rlg', 2);
label('Three gyros', 'one per axis', '#e8a65a', () => IRU.position.clone().add(V(0, 0.48, 0)), () => S.mode === 'gyro' && S.view === 'iru', 1);
label('Three accelerometers', '', '#1d6fe0', () => IRU.position.clone().add(V(-0.25, -0.38, 0.3)), () => S.mode === 'gyro' && S.view === 'iru', 2);

/* ---------- Ansage oben links: was sich gerade geändert hat ---------- */
const callEl = $('#call');
const MODE_TXT = { LNAV: 'NAV: following the FMS route', HDG: 'HDG: flying the selected heading', LOC: 'LOC captured', GS: 'G/S: glideslope captured', ALT: 'ALT: holding the altitude', ASEL: 'ALT*: capturing the selected altitude', VASEL: 'ALT*: capturing the altitude', FLCH: 'Open climb or descent: speed on elevator', VS: 'V/S: holding the vertical speed', VPTH: 'DES: managed descent on the computed path', VALT: 'ALT: level, managed' };
function updCall(p) {
  let c = null;
  if (S.mode === 'fly') {
    if (p.shaker) c = { k: 'red', s: 'Warning', b: 'Stick shaker · speed too low' };
    else if (!p.ap && p.apOff > 0 && S.t - p.apOff < 6) c = { k: 'red', s: 'Autopilot', b: 'Disconnected · hand flying' };
    else if (p.at === 'LIM') c = { k: 'amber', s: 'Autothrust', b: 'SPEED, but thrust is at the climb limit: speed decays' };
    else if (p.at === 'RETD') c = { k: 'green', s: 'Autothrust', b: 'THR IDLE: «RETARD», thrust to idle for touch-down' };
    else { const ch = [['lat', p.chg.lat], ['vert', p.chg.vert]].filter(x => x[1] > 0 && S.t - x[1] < 4 && S.t >= x[1]).sort((a, b) => b[1] - a[1])[0]; if (ch) { const m = p[ch[0]]; c = { k: 'green', s: 'New mode', b: MODE_TXT[m] || m }; } }
    if (!c && S.fail !== 'none' && S.t >= S.failT) c = { k: 'amber', s: 'Air data', b: S.fail === 'ads' ? 'ADR 1 failed: left PFD shows flags' : S.fail === 'pitot' ? 'Pitot 1 blocked' : 'Static 1 blocked' };
  } else if (S.mode === 'align') { const ir = irsState(); c = { k: ir.n === 'NAV' ? 'green' : ir.n === 'ALIGN FAULT' ? 'red' : 'amber', s: 'IRS', b: ir.n === 'ALIGN' ? 'ALIGN · ' + ir.phase + (isFinite(ir.left) ? ' · ' + mmss(ir.left) + ' left' : '') : ir.n === 'OFF' ? 'Switched to NAV: alignment starts' : ir.n + (ir.phase ? ' · ' + ir.phase : '') }; }
  const key = c ? c.k + c.b : '';
  if (callEl._k === key) return; callEl._k = key;
  callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Werte oben rechts (Ausrichten, Kreisel) ---------- */
const hudTab = $('#hudTab');
function row(n, a, bad) { return `<tr><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`; }
function gyroVals() { const sg = R.sagnac(S.rate, { dither: S.dither }); return { sg, meas: sg.df / sg.perDeg }; }
function hudHtml() {
  if (S.mode === 'gyro') { const g = gyroVals(); return row('Turn rate', f1(S.rate) + ' °/s') + row('Frequency difference', fmt(Math.abs(g.sg.df)) + ' Hz') + row('Fringes per second', fmt(Math.abs(g.sg.df))) + row('Gyro says', f1(g.meas) + ' °/s', g.sg.locked) + row('Dither', S.dither ? 'on' : 'off'); }
  if (S.mode === 'align') { const ir = irsState(), er = R.earthRate(S.lat); return row('IRS mode', ir.n, ir.n === 'ALIGN FAULT') + row('Time left', isFinite(ir.left) ? mmss(ir.left) : '—', !isFinite(ir.left)) + row('Earth rate, horizontal', f1(er.hor) + ' °/h') + row('Earth rate, vertical', f1(er.ver) + ' °/h') + row('Latitude', S.lat + '°'); }
  return '';
}

/* ---------- Reiter: Anzeigen im Menü ---------- */
const PFD_PARTS = [
  ['fma', 'Mode annunciator', 'Flight mode annunciator (FMA)', 'Top line as on Airbus: thrust · vertical · lateral · engaged systems (AP, FD, A/THR). Green = active, blue = armed (waits for its condition). A new mode is boxed for 10 seconds. Read it aloud at every change.'],
  ['att', 'Attitude', 'Attitude', 'Artificial horizon from the IRS: pitch ladder every 2.5°, bank scale 10/20/30/45/60° on top. The yellow symbol is the aircraft.'],
  ['fd', 'Flight director', 'Flight director bars', 'Green crossbars: the pitch and bank the flight guidance wants. Fly the aircraft symbol onto the cross. With the autopilot engaged they show what the autopilot is doing.'],
  ['spd', 'Speed tape', 'Speed tape', 'IAS from the ADC, 10 kt ticks. Yellow arrow: speed in 10 seconds (trend vector). Blue bug: speed selected on the FCU, magenta: managed speed from the FMGS. Amber band: low speed awareness, red: stall warning (shaker), red-black: VMO/MMO. Mach below.'],
  ['alt', 'Altitude tape', 'Altitude tape', 'Pressure altitude from the ADC with the barometric setting below (STD = 1013.25 hPa). Cyan bug and number on top: selected altitude; the number flashes amber when you approach or leave it.'],
  ['vs', 'Vertical speed', 'Vertical speed', 'From the ADC (rate of change of pressure altitude, often smoothed with IRS acceleration). The cyan bug shows the selected VS in VS mode.'],
  ['hdg', 'Heading', 'Heading', 'Compass arc with heading from the IRS. Cyan bug: selected heading. Green diamond: track over the ground; the difference is the drift from the wind.'],
  ['ils', 'ILS deviation', 'Localizer and glideslope', 'Magenta diamonds: localizer below the attitude, glideslope on the right. The diamond shows where the beam is: «fly to the diamond».'],
  ['ra', 'Radio altitude', 'Radio altitude', 'Height above the ground from the radio altimeter, shown below 2,500 ft. Here with the decision altitude (BARO minimum) for the ILS.'],
];
const COLS = [['#3ee07a', 'Green', 'Active modes, engaged systems, normal values'], ['#eef2f8', 'White', 'Scales, actual values, AP / FD / A/THR engaged, the TO waypoint'], ['#5fd3ff', 'Blue (cyan)', 'Armed modes and selected values (bugs, FCU altitude and heading)'], ['#ff4fd8', 'Magenta', 'Managed targets from the FMGS (speed, constraints) and the ILS diamonds'], ['#ffc233', 'Amber', 'Cautions: abnormal, needs attention soon'], ['#ff4d55', 'Red', 'Warnings and failure flags: act now']];
function buildDisp() {
  $('#pfdParts').innerHTML = PFD_PARTS.map(([k, n]) => `<button type="button" data-p="${k}">${n}</button>`).join('');
  $$('#pfdParts [data-p]').forEach(b => b.addEventListener('click', () => act('part:' + b.dataset.p)));
  $('#colTab').innerHTML = '<tr><th>Colour</th><th>Used for</th></tr>' + COLS.map(([c, n, d]) => `<tr><td><i style="--c:${c}"></i>${n}</td><td>${d}</td></tr>`).join('');
}
function drawAdc() {
  const cvs = $('#adcCv'), g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text').trim(), mu = cs.getPropertyValue('--ar-muted').trim(), bd = cs.getPropertyValue('--ar-border').trim();
  const p = cur; if (!p || S.mode !== 'fly') return;
  const pr = R.probes(p.h, p.cas), aL = airSide(p, 'L'), aR = airSide(p, 'R');
  const failing = S.t >= S.failT ? S.fail : 'none', pf = failing !== 'none' && failing !== 'ads' ? R.probes(R.at(RUN.run, S.failT).h, R.at(RUN.run, S.failT).cas) : null;
  const ptL = failing === 'pitot' ? pf.pt : pr.pt, psL = failing === 'static' ? pf.ps : pr.ps;
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.globalAlpha = 0.12; rr(g, x, y, w, h, 10); g.fill(); g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 2; rr(g, x, y, w, h, 10); g.stroke(); };
  const t2 = (s, x, y, c, sz, al, w) => { g.fillStyle = c; g.font = `${w || 600} ${sz}px Inter, sans-serif`; g.textAlign = al || 'left'; g.fillText(s, x, y); };
  const ins = [['Total pressure pt', fmt(ptL) + ' hPa', '#ff8a1d', failing === 'pitot'], ['Static pressure ps', fmt(psL) + ' hPa', '#1d6fe0', failing === 'static'], ['Total air temp. TAT', f1(pr.tat - 273.15) + ' °C', '#ff5a3c', false]];
  ins.forEach(([n, v, c, bad], i) => { const y = 30 + i * 112; box(10, y, 190, 84, bad ? '#e0364b' : c); t2(n, 22, y + 30, mu, 14); t2(v, 22, y + 62, bad ? '#e0364b' : ink, 24, 'left', 800); g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.moveTo(200, y + 42); g.lineTo(240, 190); g.stroke(); });
  box(240, 120, 130, 140, failing === 'ads' ? '#e0364b' : '#2f5d9a'); t2('ADR', 305, 175, ink, 26, 'center', 800); t2('side 1', 305, 200, mu, 14, 'center'); if (failing === 'ads') t2('FAILED', 305, 232, '#e0364b', 18, 'center', 800);
  const outs = aL ? [['IAS / CAS', Math.round(aL.cas) + ' kt', 'from pt − ps', aR && Math.abs(aL.cas - aR.cas) > 10], ['Mach', aL.M.toFixed(3), 'from (pt − ps) / ps'], ['TAS', Math.round(aL.tas) + ' kt', 'Mach × speed of sound'], ['Altitude', fmt(Math.round(aL.alt / 10) * 10) + ' ft', 'from ps (ISA, STD)', aR && Math.abs(aL.alt - aR.alt) > 200], ['Vertical speed', fmt(Math.round(aL.vs / 10) * 10) + ' ft/min', 'change of altitude'], ['SAT', f1(aL.sat - 273.15) + ' °C', 'TAT ÷ (1 + 0.2 M²)']] : [];
  outs.forEach(([n, v, h, bad], i) => { const y = 16 + i * 60; g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.moveTo(370, 190); g.lineTo(400, y + 26); g.stroke(); t2(n, 410, y + 18, mu, 13); t2(v, 410, y + 44, bad ? '#e0364b' : ink, 22, 'left', 800); t2(h, W - 8, y + 18, mu, 12, 'right', 500); });
  if (!aL) { t2('No output:', 400, 180, '#e0364b', 18, 'left', 700); t2('flags on the left PFD', 400, 204, '#e0364b', 16, 'left', 600); }
}
function drawAlign() {
  const cvs = $('#alCv'), g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), ink = cs.getPropertyValue('--ar-text').trim(), mu = cs.getPropertyValue('--ar-muted').trim(), bd = cs.getPropertyValue('--ar-border').trim();
  const L = 50, Rr = 16, top = 14, bot = H - 34, X = l => L + l / 90 * (W - L - Rr), Y = v => bot - v / 16 * (bot - top);
  g.font = '500 11px Inter, sans-serif'; g.fillStyle = 'rgba(224,54,75,.1)'; g.fillRect(X(78.25), top, X(90) - X(78.25), bot - top); g.fillStyle = '#e0364b'; g.textAlign = 'center'; g.fillText('no', X(84), top + 14); g.fillText('alignment', X(84), top + 28);
  g.strokeStyle = bd; g.fillStyle = mu; g.lineWidth = 1; g.textAlign = 'right'; for (let v = 0; v <= 15; v += 5) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + '°/h', L - 6, Y(v) + 4); }
  g.textAlign = 'center'; for (let l = 0; l <= 90; l += 15) g.fillText(l + '°', X(l), H - 12);
  for (const [k, c] of [['hor', '#16a34a'], ['ver', '#d6246e']]) { g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); for (let l = 0; l <= 90; l++) { const v = R.earthRate(l)[k]; l ? g.lineTo(X(l), Y(v)) : g.moveTo(X(l), Y(v)); } g.stroke(); }
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(S.lat), top); g.lineTo(X(S.lat), bot); g.stroke();
  g.textAlign = 'left'; g.fillStyle = '#16a34a'; g.fillText('horizontal (north)', X(2), Y(15.6)); g.fillStyle = '#d6246e'; g.fillText('vertical', X(70), Y(15.6));
}
function drawDrift() {
  const cvs = $('#drCv'), g = cvs.getContext('2d'), W = cvs.width, H = cvs.height; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.documentElement), mu = cs.getPropertyValue('--ar-muted').trim(), bd = cs.getPropertyValue('--ar-border').trim();
  const L = 50, Rr = 16, top = 14, bot = H - 34, X = h => L + h / 6 * (W - L - Rr), Y = v => bot - clamp(v, 0, 10) / 10 * (bot - top);
  g.font = '500 11px Inter, sans-serif'; g.strokeStyle = bd; g.fillStyle = mu; g.lineWidth = 1; g.textAlign = 'right';
  for (let v = 0; v <= 10; v += 2) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.fillText(v + ' NM', L - 6, Y(v) + 4); }
  g.textAlign = 'center'; for (let h = 0; h <= 6; h++) g.fillText(h + ' h', X(h), H - 12);
  for (const [v, c, n] of [[1, '#f2a516', 'RNP 1'], [2, '#f2a516', 'RNAV 2']]) { g.strokeStyle = c; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rr, Y(v)); g.stroke(); g.setLineDash([]); g.fillStyle = c; g.textAlign = 'right'; g.fillText(n, W - Rr - 4, Y(v) - 4); }
  g.strokeStyle = '#9b6bff'; g.lineWidth = 2.6; g.beginPath(); for (let h = 0; h <= 6; h += 0.02) { const v = R.irsError(h); h ? g.lineTo(X(h), Y(v)) : g.moveTo(X(h), Y(v)); } g.stroke();
  const fm = S.gnss ? R.ANP.gnss : R.ANP.dme; g.strokeStyle = '#16a34a'; g.beginPath(); g.moveTo(X(0), Y(fm)); g.lineTo(X(6), Y(fm)); g.stroke();
  g.textAlign = 'left'; g.fillStyle = '#9b6bff'; g.fillText('IRS alone (drift + Schuler, 84.4 min)', X(0.2), Y(7.8)); g.fillStyle = '#16a34a'; g.fillText('FMS position with ' + (S.gnss ? 'GNSS' : 'DME/DME'), X(0.2), Y(fm) - 6);
}
// FMA im Menü
function fmaHtml(p) {
  return fmaCells(p).map((c, i) => {
    const box = c.a && p.t - c.chg < 10 && c.chg > 0 && !c.red;
    const a = c.red ? `<span class="r">${c.red}</span>` : c.a ? (c.wht ? `<b class="w">${c.a}</b>` : `<b>${c.a}</b>`) : '<b>&nbsp;</b>';
    return `<div class="${box ? 'box' : ''}"><small>${['THRUST', 'VERTICAL', 'LATERAL', 'ENGAGED'][i]}</small>${a}<i class="${c.wht ? 'w' : ''}">${c.b || '&nbsp;'}</i></div>`;
  }).join('');
}
const FMA_NOTE = {
  SPDt: '<b>SPEED</b>: the autothrust varies the thrust to hold the speed; pitch does the path.', SPDe: '<b>THR CLB / THR IDLE</b>: thrust is fixed (climb or idle), pitch holds the speed.', LIM: '<b>SPEED</b>, but the thrust is already at the climb limit: the autothrust cannot hold the speed any more.', RETD: '<b>THR IDLE</b>: thrust to idle for the flare («RETARD»).',
  HDG: '<b>HDG</b>: turns to and holds the heading set on the FCU (knob pulled).', LNAV: '<b>NAV</b>: follows the lateral flight plan of the FMGS (knob pushed: managed).', LOC: '<b>LOC</b>: tracks the localizer.',
  ALT: '<b>ALT</b>: holds the altitude.', VS: '<b>V/S</b>: holds the selected vertical speed, whatever happens to the speed.', FLCH: '<b>OP CLB / OP DES</b> (open climb or descent, ALT knob pulled): climbs or descends to the FCU altitude at the target speed.', ASEL: '<b>ALT*</b>: capturing the FCU altitude.', VASEL: '<b>ALT*</b>: capturing the altitude.', GS: '<b>G/S</b>: follows the glideslope.', VPTH: '<b>DES</b>: managed descent on the path the FMGS has computed.', VALT: '<b>ALT CRZ / ALT</b>: level; the managed descent starts at the top of descent.',
};
function fmaNote(p) { const a = [p.at, p.lat, p.vert].filter(m => FMA_NOTE[m]).map(m => FMA_NOTE[m]); if (p.latArm || p.vertArm) a.push('<b>Blue</b> below: armed, engages when its condition is met (' + [abArm(p.latArm), abArm(p.vertArm)].filter(Boolean).join(', ') + ').'); return a.join(' '); }

/* ---------- Ereignisse (Autopilot) ---------- */
let evBuilt = null;
function apEvents() {
  if (!RUN) return [];
  const L = []; let pv = null;
  for (const s of RUN.run) {
    if (pv) {
      if (s.lat !== pv.lat) L.push([s.t, abLat(s) + ' active', MODE_TXT[s.lat] || '']);
      if (s.vert !== pv.vert) L.push([s.t, abVert(s) + ' active', MODE_TXT[s.vert] || '']);
      if (s.at !== pv.at && s.at) L.push([s.t, s.at === 'LIM' ? 'Thrust at the limit' : 'A/THR ' + abAt(s), (FMA_NOTE[s.at] || '').replace(/<[^>]+>/g, '')]);
      if (s.latArm && s.latArm !== pv.latArm) L.push([s.t, abArm(s.latArm) + ' armed', 'Blue in the FMA: waits for capture.']);
      if (s.vertArm && s.vertArm !== pv.vertArm && /GS/.test(s.vertArm) && !/GS/.test(pv.vertArm)) L.push([s.t, 'G/S armed', 'APPR pressed: glideslope waits for the localizer.']);
      if (!s.ap && pv.ap) L.push([s.t, 'Autopilot off', 'The pilot flies by hand, following the flight director.']);
      if (s.onGnd && !pv.onGnd) L.push([s.t, 'Touch-down', '']);
      if (s.sel.alt !== pv.sel.alt) L.push([s.t, 'Altitude set ' + fmt(s.sel.alt), 'New clearance on the ALT knob of the FCU.']);
    } else L.push([0, 'Start', RUN.sc.n]);
    pv = s;
  }
  return L.filter((e, i, a) => i === 0 || Math.abs(e[0] - a[i - 1][0]) > 0.4 || e[1] !== a[i - 1][1]).slice(0, 16);
}
function evList(el, Ev) {
  el.innerHTML = Ev.map(e => `<button type="button" class="ev" data-t="${e[0]}"><span>${mmss(e[0])}</span><b>${e[1]}</b><small>${e[2] || ''}</small></button>`).join('');
  el.querySelectorAll('.ev').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t); S.play = true; syncUi(); }));
}
function markEv(el) { let last = null; el.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t + 1e-6) last = b; }); if (last) last.classList.add('now'); }

/* ---------- Eingriffe: FCU, MCDU ---------- */
function userPress(a, v) {
  if (S.mode !== 'fly') return;
  const base = S.ev || R.events(S.scn);
  const t = S.t + 0.05;
  S.ev = base.filter(e => e.t <= S.t || e.a === 'auto:min').concat([{ t, a, v }]);
  S.took = true; S.play = true;
  RUN = getRun(); setTrail(RUN.run); evBuilt = null; changed(); syncUi();
}
function knob(k, d) {
  const p = cur || state();
  if (k === 'spd') userPress('spd', clamp(Math.round((p.fmsSpd ? p.spdTgt : p.sel.spd) + d), 120, 350));
  else if (k === 'hdg') userPress('hdg', R.wrap(Math.round(p.sel.hdg / 10) * 10 + d));
  else if (k === 'alt') userPress('alt', clamp(p.sel.alt + d, 2000, 41000));
  else if (k === 'vs') { if (p.vert !== 'VS') userPress('VS'); userPress('vs', clamp((p.vert === 'VS' ? p.sel.vs : 0) + d, -6000, 6000)); }
}

/* ---------- Knöpfe der Lektionen und des Menüs ---------- */
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1);
  if (k === 'tab') { Rahmen.show(v, true); return; }
  if (k === 'view') { if (VIEWS[S.mode].some(x => x[0] === v)) go(v); return; }
  if (k === 't') { setTime(+v); S.play = true; syncUi(); return; }
  if (k === 'scn') { setMode('fly', { scn: v, view: S.mode === 'fly' ? S.view : 'seat' }); S.ev = null; S.took = false; rebuild(); setTime(0); S.play = true; syncUi(); return; }
  if (k === 'part') { S.pfdPart = S.pfdPart === v ? '' : v; if (v === 'nd') { if (S.view !== 'nd') go('nd'); } else if (S.view !== 'pfd' && S.view !== 'seat') go('pfd'); changed(); syncUi(); return; }
  if (k === 'nd') { S.nd = v; changed(); syncUi(); return; }
  if (k === 'ndr') { S.ndR = +v; changed(); syncUi(); return; }
  if (k === 'fail') { S.fail = v; S.failT = S.mode === 'fly' ? Math.max(1, S.t) : 30; if (S.mode !== 'fly') setMode('fly', { scn: 'cruise', view: 'sensors', t: 20 }); S.play = true; changed(); syncUi(); return; }
  if (k === 'air') { if (v === 'adc') setMode('fly', { scn: 'cruise', view: 'sensors', t: 20 }); else if (v === 'align') setMode('align', { view: 'gate' }); else setMode('gyro', { view: 'rlg' }); S.play = true; syncUi(); return; }
  if (k === 'lat') { S.lat = +v; if (S.mode !== 'align') setMode('align', { view: 'gate' }); else setTime(0); S.play = true; changed(); syncUi(); return; }
  if (k === 'gnss') { S.gnss = v === '1'; changed(); syncUi(); return; }
  if (k === 'rate') { S.rate = +v; if (S.mode !== 'gyro') setMode('gyro', { view: 'rlg' }); changed(); syncUi(); return; }
  if (k === 'dither') { S.dither = v === '1'; changed(); syncUi(); return; }
  if (k === 'page') { S.page = v; changed(); syncUi(); return; }
  if (k === 'ci') { S.ci = +v; changed(); syncUi(); return; }
  if (k === 'gp') { if (v === 'RESET') { S.ev = null; S.took = false; rebuild(); setTime(0); } else userPress(v); S.play = true; syncUi(); return; }
  if (k === 'flow') { S.flow = v === '1'; changed(); syncUi(); return; }
}

/* ---------- Bedienung ---------- */
const sw = (id, k) => { const e = $(id); e.addEventListener('change', () => { S[k] = e.checked; changed(); syncUi(); }); };
sw('#lblBtn', 'labels'); sw('#flowBtn', 'flow'); sw('#gnssBtn', 'gnss'); sw('#ditherBtn', 'dither');
$$('#dsScn [data-s]').forEach(b => b.addEventListener('click', () => act('scn:' + b.dataset.s)));
$$('#apScn [data-s]').forEach(b => b.addEventListener('click', () => { act('scn:' + b.dataset.s); if (S.view === 'seat' || S.view === 'sensors') go('chase'); }));
$$('#ndMode [data-m]').forEach(b => b.addEventListener('click', () => act('nd:' + b.dataset.m)));
$$('#ndRange [data-r]').forEach(b => b.addEventListener('click', () => act('ndr:' + b.dataset.r)));
$$('#failSeg [data-f]').forEach(b => b.addEventListener('click', () => act('fail:' + b.dataset.f)));
$$('#airPart [data-a]').forEach(b => b.addEventListener('click', () => act('air:' + b.dataset.a)));
$$('#ratePick [data-r]').forEach(b => b.addEventListener('click', () => act('rate:' + b.dataset.r)));
$$('#gp [data-k]').forEach(b => b.addEventListener('click', () => knob(b.dataset.k, +b.dataset.d)));
$$('#gp [data-m]').forEach(b => b.addEventListener('click', () => act('gp:' + b.dataset.m)));
$$('#mcduPg [data-p]').forEach(b => b.addEventListener('click', () => act('page:' + b.dataset.p)));
$('#lskL').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<button type="button" data-l="${i}" aria-label="Left key ${i}"></button>`).join('');
$('#lskR').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<button type="button" data-r="${i}" aria-label="Right key ${i}"></button>`).join('');
$$('#lskL [data-l]').forEach(b => b.addEventListener('click', () => {
  if (S.page !== 'legs' || S.mode !== 'fly' || !RUN.rt) return; const p = cur, i = Math.max(1, p.leg) + (+b.dataset.l - 1), w = RUN.rt.w[i];
  if (w && +b.dataset.l > 1) { userPress('dct', w.n); $('#mcduCap').textContent = 'DIR TO ' + w.n + ': NAV now flies straight to it.'; }
}));
$('#latSl').addEventListener('input', e => act('lat:' + e.target.value));
$('#rateSl').addEventListener('input', e => { S.rate = +e.target.value; changed(); syncUi(); });
$('#ciSl').addEventListener('input', e => act('ci:' + e.target.value));
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { if (!S.play && S.t >= runT() - 0.05) setTime(0); S.play = !S.play; syncUi(); }
$('#playBtn').addEventListener('click', togglePlay);
$('#restartBtn').addEventListener('click', () => { setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl');
tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && !/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName)) { togglePlay(); e.preventDefault(); } });
function setOut(id, v) { const e = $(id); if (e.textContent !== v) e.textContent = v; }
function syncUi() {
  $('#lblBtn').checked = S.labels; $('#flowBtn').checked = S.flow; $('#gnssBtn').checked = S.gnss; $('#ditherBtn').checked = S.dither;
  $$('#dsScn [data-s]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'fly' && b.dataset.s === S.scn));
  $$('#apScn [data-s]').forEach(b => b.setAttribute('aria-pressed', S.mode === 'fly' && b.dataset.s === S.scn));
  $$('#ndMode [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.nd));
  $$('#ndRange [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === S.ndR));
  $$('#failSeg [data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === S.fail));
  const ap = S.mode === 'fly' ? 'adc' : S.mode;
  $$('#airPart [data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === ap));
  $('#adcBox').hidden = ap !== 'adc'; $('#alignBox').hidden = ap !== 'align'; $('#gyroBox').hidden = ap !== 'gyro';
  $$('#pfdParts [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.pfdPart));
  const pp = PFD_PARTS.find(x => x[0] === S.pfdPart); const ex = pp ? `<b>${pp[2]}</b>${pp[3]}` : ''; const ee = $('#pfdExpl'); if (ee._h !== ex) { ee._h = ex; ee.innerHTML = ex; }
  setOut('#ndCap', { arc: 'ARC: a 100° sector ahead, aircraft at the bottom. The usual map for flying the route.', rose: 'ROSE: full compass, aircraft in the middle. Shows what is behind as well.', plan: 'PLAN: north up, centred on the active waypoint. For checking the route, not for flying it.' }[S.nd]);
  $$('#mcduPg [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.page));
  setOut('#mcduCap', { legs: 'F-PLN: the flight plan, one waypoint per line, with speed and altitude constraints. Tap a left key next to a waypoint to fly DIR TO it.', vnav: 'PERF, descent page: the FMGS has computed the top of descent from the constraints, the path angle and the speed.', perf: 'INIT: weight, fuel, cruise level and cost index. The FMGS needs them for speeds, fuel predictions and the descent.', prog: 'PROG: distance and time to go, wind, cross-track error.', pos: 'POSITION MONITOR: where the FM position comes from and how good it is (estimated error against RNP).' }[S.page]);
  $('#latSl').value = S.lat; setOut('#latOut', S.lat + '° ' + (S.lat ? 'N' : ''));
  $('#rateSl').value = S.rate; setOut('#rateOut', f1(S.rate) + ' °/s');
  $$('#ratePick [data-r]').forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.dataset.r - S.rate) < 1e-6));
  $('#ciSl').value = S.ci; setOut('#ciOut', String(S.ci));
  $('#took').hidden = !S.took;
  $$('#camSeg [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  $('#timebar').hidden = S.mode === 'gyro'; tSl.max = runT() || 1; tSl.value = S.t; setOut('#tOut', mmss(S.t));
  const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play');
  setOut('#hudT', S.mode === 'gyro' ? 'Ring laser gyro' : S.mode === 'align' ? 'IRS alignment' : "Captain's PFD");
  uiDirty = true; lastPanel = 0;
}
function buildInfo() {
  const sp = [['Displays', '6 identical units: 2 PFD, 2 ND, 2 ECAM'], ['FMA colours', 'green active · blue armed'], ['ISA sea level', '1013.25 hPa · 15 °C'], ['Speed trend vector', 'speed in 10 s'],
    ['IRS alignment', 'about 10 min, longer at high latitude'], ['IRS drift', 'about 1–2 NM per hour'], ['Earth rate', '15.04° per hour'], ['Schuler period', '84.4 min'],
    ['Glideslope', '3° · about 318 ft per NM'], ['AIRAC cycle', '28 days'], ['Mass in this model', '75 t · wing 122.6 m²'], ['VMO / MMO', '350 kt / M 0.82']];
  $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join('');
  $('#posTab').innerHTML = '<tr><th>Source</th><th>Accuracy (typical)</th></tr>' + [['GNSS', 'a few metres; with RAIM integrity'], ['DME/DME', 'about 0.1–0.3 NM, needs two stations at a good angle'], ['VOR/DME', 'worse with distance (angle error)'], ['IRS alone', 'drifts about 1–2 NM per hour']].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
}

/* ---------- Grösse ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; uiDirty = true; }
window.addEventListener('resize', resize);
themeHooks.push(d => paintSky(d));
new MutationObserver(() => { applyTheme(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });

/* ---------- Bildschleife ---------- */
let simT = 0, fringe = 0, gyroAng = 0;
function placeAll(dt) {
  simT += dt;
  const p = state(); cur = p;
  const ck = isCk();
  if (S.mode === 'fly') {
    placeWorld(p, isFix());
    const sc = S.view === 'map' ? 70 : 1; ACP.scale.setScalar(lerp(ACP.scale.x, sc, 0.15));
    setGear(p.gear || p.onGnd, p.flaps); placeTrail(S.t);
    ILS.visible = S.scn === 'ils' && !isCk(); ROUTE.visible = !!RUN.rt && !isCk(); CLOUDS.visible = S.view !== 'map'; TRAIL.line.visible = TRAIL.fut.visible = !isFix();
    setSkin(S.view === 'sensors' ? 0.14 : 1); setAvionics(S.view === 'sensors'); cockpitOpen(false); xray(S.view === 'sensors');
    if (S.view === 'sensors') { placeFlow(dt, S.flow, S.t >= S.failT ? S.fail : 'none'); probeColors(S.t >= S.failT ? S.fail : 'none'); }
    ckLive(p, simT);
    if (chaseHdg !== null && S.view === 'chase' && !tw) { const d = R.dAng(chaseHdg, p.hdg) * DEG; if (Math.abs(d) > 1e-5) { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(V(0, 1, 0), -d); camera.position.copy(controls.target).add(off); chaseHdg = p.hdg; } }
  } else if (S.mode === 'align') {
    ACP.scale.setScalar(1); setGear(true);
    placeWorld(Object.assign({}, p, { pitch: 0 }), true, R.ELEV + 3.6 / R.FT);
    ILS.visible = false; ROUTE.visible = false; TRAIL.line.visible = TRAIL.fut.visible = false;
    const eb = S.view === 'ebay'; setSkin(eb ? 0.14 : 1); setAvionics(eb); xray(eb); if (eb) placeFlow(dt, S.flow, 'none');
    const v = placeEarthVec(S.lat, p.hdg); EV.tip = toW(V()).set(0, 0, 0).add(v.tip); EV.horP = v.hor; EV.verP = v.ver; EV.nP = v.north;
    EV.ver.visible = S.lat > 0.5; EV.hor.visible = S.lat < 89.5;
  } else {
    const rate = S.rate; gyroAng += rate * DEG * dt * (Math.abs(rate) > 1 ? 1 : 30);
    RLG.g.rotation.z = gyroAng;
    const g = gyroVals(); fringe += (g.sg.df / 600) * dt * Math.sign(rate);
    RLG.dith.rotation.z = S.dither ? Math.sin(simT * 40) * 0.12 : 0; RLG.g.position.x = S.dither ? Math.sin(simT * 40) * 0.003 : 0;
    drawFringes(fringe, g.sg.locked); placeBeams(simT, rate, S.flow);
    IRU.rotation.y += dt * 0.15;
  }
  return p;
}
let last = performance.now(), lastUi = 0;
function drawPanels(now) {
  if (now - lastPanel < (S.play ? 250 : 600)) return; lastPanel = now;
  const vis = n => !$('[data-panel=' + n + ']').hidden, p = cur;
  if (vis('air')) { if (S.mode === 'fly') { drawAdc(); const aL = airSide(p, 'L'), aR = airSide(p, 'R'); const h = `<div class="${aL && aR && Math.abs(aL.cas - aR.cas) > 10 ? 'bad' : ''}"><b>${aL ? Math.round(aL.cas) : '—'} / ${aR ? Math.round(aR.cas) : '—'}</b><small>IAS left / right, kt</small></div><div class="${aL && aR && Math.abs(aL.alt - aR.alt) > 200 ? 'bad' : ''}"><b>${aL ? fmt(Math.round(aL.alt / 10) * 10) : '—'}</b><small>altitude left, ft (right ${aR ? fmt(Math.round(aR.alt / 10) * 10) : '—'})</small></div><div><b>${aR ? Math.round(aR.tas) : '—'}</b><small>TAS, kt</small></div>`; const b = $('#adcBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; }
      setOut('#failCap', { none: 'Both sides agree. The comparators watch the difference between left and right.', pitot: 'Pitot and drain blocked (icing): the trapped total pressure stays. In the climb the static pressure falls, so the left IAS reads too high: the airspeed indicator behaves like an altimeter.', static: 'Static ports blocked: altitude freezes, VS shows zero, and in the climb the left IAS reads too low.', ads: 'ADR 1 gives no data: the left PFD shows red flags. The crew switches the captain\'s side to ADIRU 3 (AIR DATA switching: CAPT 3).' }[S.fail]); }
    else if (S.mode === 'align') { drawAlign(); drawDrift(); const ir = irsState(), h = `<div class="${ir.n === 'ALIGN FAULT' ? 'bad' : ''}"><b>${ir.n}</b><small>IRS mode</small></div><div><b>${isFinite(R.alignTime(S.lat)) ? R.alignTime(S.lat) + ' min' : 'not possible'}</b><small>alignment time here</small></div><div><b>${f1(R.earthRate(S.lat).hor)}°/h</b><small>earth rate towards north</small></div>`; const b = $('#alBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; } }
    else { const g = gyroVals(), h = `<div><b>${fmt(Math.abs(g.sg.df))}</b><small>Hz frequency difference</small></div><div class="${g.sg.locked ? 'bad' : ''}"><b>${f1(g.meas)}°/s</b><small>${g.sg.locked ? 'lock-in: gyro reads zero' : 'what the gyro measures'}</small></div><div><b>${fmt(g.sg.perDeg)}</b><small>fringes per degree of turn</small></div>`; const b = $('#gyBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; } }
  }
  if (vis('ap') && S.mode === 'fly') {
    const f = fmaHtml(p), fe = $('#fma'); if (fe._h !== f) { fe._h = f; fe.innerHTML = f; }
    const n = fmaNote(p), ne = $('#fmaNote'); if (ne._h !== n) { ne._h = n; ne.innerHTML = n; }
    setOut('#gpSpd', String(Math.round(p.fmsSpd ? p.spdTgt : p.sel.spd))); setOut('#gpHdg', pad3(p.sel.hdg)); setOut('#gpAlt', fmt(p.sel.alt)); setOut('#gpVs', p.vert === 'VS' ? (p.sel.vs > 0 ? '+' : '') + fmt(p.sel.vs) : '—');
    const lit = gpLit(p); $$('#gp [data-m]').forEach(b => { const l = lit[b.dataset.m] || 0; b.classList.toggle('on', l === 2); b.classList.toggle('arm', l === 1); });
    const e = $('#apEv'), k = S.scn + (S.ev ? S.ev.length : ''); if (evBuilt !== k) { evBuilt = k; evList(e, apEvents()); } markEv(e);
  }
  if (vis('fms') && S.mode === 'fly') {
    const c = $('#mcduCv').getContext('2d'); drawMCDU(c, mcduLines(S.page, p, RUN.rt, mcduInfo(p)));
    const ec = R.econ(S.ci), h = `<div><b>M ${ec.mach.toFixed(2)}</b><small>ECON cruise</small></div><div><b>${ec.clb} / ${ec.des}</b><small>climb / descent speed, kt</small></div><div><b>${Math.round(ec.fuel)} / ${Math.round(ec.time)}</b><small>fuel / time, CI 0 = 100</small></div>`; const b = $('#ciBig'); if (b._h !== h) { b._h = h; b.innerHTML = h; }
  }
}
function tick(now) {
  requestAnimationFrame(tick);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
  if (S.play && runT() > 0) { S.t = S.t + dt * speed(); if (S.mode === 'gyro') S.t %= 60; else if (S.t >= runT()) { S.t = runT(); S.play = false; syncUi(); } }
  const p = placeAll(dt);
  if (tw) {
    const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e);
    if (u >= 1) tw = null; camera.lookAt(controls.target);
  } else controls.update();
  // Detektor-Ansicht: der Block dreht sich, die Kamera fährt mit dem Detektor mit (auch während der Überblendung)
  if (S.mode === 'gyro' && S.view === 'det') {
    const d = wpos(RLG.det);
    if (detLast) { const k = d.clone().sub(detLast); camera.position.add(k); controls.target.add(k); if (tw) { tw.p1.add(k); tw.t1.add(k); } }
    detLast = d;
  } else detLast = null;
  const ck = isCk();
  camera.near = ck ? 0.02 : S.mode === 'gyro' || S.view === 'sensors' ? 0.05 : S.view === 'map' ? 20 : 0.5; camera.updateProjectionMatrix();
  drawScreens(now, p, S.mode !== 'gyro' && (ck || S.view === 'gate' || S.view === 'ebay' || S.view === 'sensors'));
  if (now - lastUi > 200 || uiDirty) {
    lastUi = now; uiDirty = false;
    const hh = hudHtml(); if (hudTab._h !== hh) { hudTab._h = hh; hudTab.innerHTML = hh; } hudTab.hidden = !hh; miniCv.hidden = S.mode === 'gyro';
    setOut('#hudCap', S.mode === 'fly' ? RUN.sc.n + ' · time ×' + speed() : S.mode === 'align' ? 'Time ×12' : 'Turn shown slowed down');
    setOut('#tOut', mmss(S.t)); if (document.activeElement !== tSl) tSl.value = S.t;
  }
  if (CLOUDS.visible) CLOUDS.userData.puffs.sort(camera);
  renderer.render(scene, camera); updLabels();
  updCall(p);
  if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
  drawPanels(now);
}

/* ---------- Start ---------- */
/* ---------- Im Cockpit anklicken: Bildschirm → Ansicht; FCU und MCDU bedienen ---------- */
const ray = new T.Raycaster(), _ndc = new T.Vector2();
const DISP_VIEW = { pfdL: 'pfd', ndL: 'nd', ndR: 'nd', mfdR: 'eicas', sd: 'eicas', pfdR: 'pfd' };
// FCU in mm um ihre Mitte (wie in a321neo/src/js/05d-cockpit-panels.js): Fenster, Drehknöpfe, Tasten
const FCU_WIN = [['spd', -205, 42], ['hdg', -100, 42], ['alt', 92, 66], ['vs', 215, 56]];
const FCU_PB = [['AP', -24, 60, 20, 13], ['AP', 24, 60, 20, 13], ['AT', 0, 104, 22, 13], ['APP', 258, 104, 15, 11], ['APP', -152, 104, 15, 11], ['FD', -449, 34, 14, 11], ['FD', 461, 34, 14, 11]];
function fcuHit(x, y, p) {
  for (const [a, cx, cy, w, h] of FCU_PB) if (Math.abs(x - cx) <= w / 2 + 3 && Math.abs(y - cy) <= h / 2 + 3) return { a: 'gp:' + a };
  // Drehknopf: linke Hälfte dreht zurück, rechte vor
  for (const [k, cx] of FCU_WIN) if (Math.hypot(x - cx, y - 96) <= 17) return { a: 'knob:' + k + ':' + (x < cx ? -1 : 1) };
  // Fenster: ziehen oder drücken (gewählt ↔ verwaltet)
  for (const [k, cx, w] of FCU_WIN) if (Math.abs(x - cx) <= w / 2 + 4 && Math.abs(y - 36) <= 17) {
    if (k === 'hdg') return { a: 'gp:' + (p.lat === 'HDG' ? 'NAV' : 'HDG') };
    if (k === 'alt') return { a: 'gp:' + (p.vert === 'FLCH' ? 'VNAV' : 'FLCH') };
    if (k === 'vs') return { a: 'gp:' + (p.vert === 'VS' ? 'ALT' : 'VS') };
    return null;
  }
  // EFIS-Bedienfeld: Drehschalter für Darstellung und Bereich des ND
  for (const xe of [-455, 455]) { if (Math.hypot(x - (xe + 16), y - 106) <= 13) return { a: 'ndmode' }; if (Math.hypot(x - (xe + 70), y - 106) <= 13) return { a: 'ndrange' }; }
  return null;
}
// MCDU in mm (146 × 228): Zeilentasten links und rechts, Seitentasten
const MCDU_PG = { DIR: 'legs', PROG: 'prog', PERF: 'vnav', INIT: 'perf', DATA: 'pos', 'F-PLN': 'legs' };
function mcduHit(x, y) {
  for (let i = 0; i < 6; i++) if (Math.abs(y - (22 + i * 13.4)) <= 4.5) { if (Math.abs(x - 8.5) <= 6) return { a: 'lskL' + (i + 1) }; if (Math.abs(x - 137.5) <= 6) return { a: 'lskR' + (i + 1) }; }
  const rows = [['DIR', 'PROG', 'PERF', 'INIT', 'DATA', ''], ['F-PLN', 'RAD NAV', 'FUEL PRED', 'SEC F-PLN', 'ATC COMM', 'MCDU MENU']];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) if (Math.abs(x - (14 + i * 23.4)) <= 10 && Math.abs(y - (111 + r * 13)) <= 5.5) { const pg = MCDU_PG[rows[r][i]]; return pg ? { a: 'page:' + pg } : null; }
  return null;
}
function pickHit(ev) {
  if (S.mode !== 'fly' || !isCk()) return null;
  const r = cv.getBoundingClientRect(); _ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(_ndc, camera);
  const hits = ray.intersectObjects(AK.meshes, false); if (!hits.length) return null;
  const p = cur || state();
  for (const h of hits) {
    if (h.distance > hits[0].distance + 0.03) break;
    const id = DUOBJ.get(h.object);
    if (id === 'mcdu') return S.view !== 'mcdu' ? { a: 'go:mcdu' } : null;
    if (id) { const v = DISP_VIEW[id]; return S.view === v ? (v === 'nd' ? { a: 'ndmode' } : null) : { a: 'go:' + v }; }
    const q = AK.panelHit(h); if (!q) continue;
    if (q.panel === 'MCD') return S.view !== 'mcdu' ? { a: 'go:mcdu' } : mcduHit(q.x, q.y);
    if (Math.abs(q.x) > 700 || q.y < 0 || q.y > 145) continue;
    if (S.view !== 'gp') return Math.abs(q.x) < 300 ? { a: 'go:gp' } : null;
    return fcuHit(q.x, q.y, p);
  }
  return null;
}
function doPick(a) {
  if (a.startsWith('go:')) { go(a.slice(3)); return; }
  if (a === 'ndmode') { const m = ['arc', 'rose', 'plan']; act('nd:' + m[(m.indexOf(S.nd) + 1) % 3]); return; }
  if (a === 'ndrange') { const m = [10, 20, 40, 80]; act('ndr:' + m[(m.indexOf(S.ndR) + 1) % m.length]); return; }
  if (a.startsWith('gp:')) { const b = $(`#gp [data-m="${a.slice(3)}"]`); if (b) b.click(); return; }
  if (a.startsWith('knob:')) { const [, k, sg] = a.split(':'); const b = $$(`#gp [data-k="${k}"]`).find(x => Math.sign(+x.dataset.d) === +sg); if (b) b.click(); return; }
  if (a.startsWith('page:')) { act(a); return; }
  if (a.startsWith('lskL')) { const b = $(`#lskL [data-l="${a.slice(4)}"]`); if (b) b.click(); }
}
{
  let down = null, hoverT = 0;
  cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', e => {
    if (!down) return; const d = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
    if (d > 6 || dt > 600) return; const h = pickHit(e); if (h) doPick(h.a);
  });
  cv.addEventListener('pointermove', e => {
    if (e.buttons) return; const now = performance.now(); if (now - hoverT < 60) return; hoverT = now;
    cv.style.cursor = pickHit(e) ? 'pointer' : '';
  });
}
const TAB_GO = {
  disp: () => { if (S.mode !== 'fly' || !['ils', 'climb', 'vnav'].includes(S.scn)) setMode('fly', { scn: 'ils', view: 'seat', t: 120 }); },
  air: () => { if (S.mode === 'fly' && S.scn !== 'cruise') setMode('fly', { scn: 'cruise', view: 'sensors', t: 20 }); },
  ap: () => { if (S.mode !== 'fly' || !['climb', 'vs', 'ils', 'free'].includes(S.scn)) setMode('fly', { scn: 'climb', view: 'chase' }); },
  fms: () => { if (S.mode !== 'fly' || S.scn !== 'vnav') setMode('fly', { scn: 'vnav', view: 'map', t: 60 }); },
};
buildLessons(); buildInfo(); buildDisp(); applyTheme(); paintSky(isDark());
rebuild();
Rahmen.init({ onTab: n => { if (n !== 'air' && n !== 'lessons') S.fail = 'none'; if (TAB_GO[n]) { TAB_GO[n](); S.play = true; } syncUi(); }, onLayout: resize });
resize(); setMode('fly', { scn: 'ils', view: 'seat', t: 150, instant: true }); syncUi();
$('#load').classList.add('done');
setTimeout(() => { $('#hint').classList.add('gone'); }, 9000);
requestAnimationFrame(tick);
window.EFIS = { pickHit, doPick, PW, SCR, ACP, WORLD, S, go, act, openLesson, setMode, setTime, syncUi, camera, controls, R, E, state, CK, RUNS, getRun: () => RUN, userPress };
