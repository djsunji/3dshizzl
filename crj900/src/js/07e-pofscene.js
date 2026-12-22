/* ====================== FLUGPHYSIK: DARSTELLUNG IM 3D-BILD ======================
   Das Flugzeug dreht um den Bezugspunkt (25 % MAC). Kräfte, Winkel und Linien liegen als Überlagerung im Raum und bleiben
   immer sichtbar; Wollfäden, Verdichtungsstoss und MAC-Lineal fliegen im Flugzeugsystem mit. */
const FLY = new T.Group(); scene.add(FLY); FLY.add(root);
const R0 = V(MACG.xRef, MACG.yRef, 0);
FLY.position.copy(R0); root.position.copy(R0).multiplyScalar(-1);
/* Am Boden steht der CRJ900 mit 1,6° tieferer Nase: um R0 gedreht und so weit verschoben, dass die Haupträder den Boden (GY) berühren */
function groundPose() {
  FLY.quaternion.setFromAxisAngle(V(0, 0, 1), TILT); FLY.position.copy(R0); FLY.updateMatrixWorld(true);
  FLY.position.y += GY - V(19.60, gyAt(19.60), 0).applyMatrix4(root.matrixWorld).y; FLY.updateMatrixWorld(true); syncOccInv();
}
function flightPose() { FLY.position.copy(R0); FLY.updateMatrixWorld(true); }
groundPose();
const PF = {
  prim: 'ias', ias: 270, alpha: 2, alt: 35000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true,
  dAl: 0, dAlV: 0, gust: 0, gustT: 0, lesson: 0, chart: 'drag', t: 0, shT: 0,
  show: { forces: 1, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1, wake: 0 }
};
let PR = pfSolve(PF);
const PO = { g: new T.Group(), body: new T.Group(), L: {} };
scene.add(PO.g); root.add(PO.body); PO.g.visible = PO.body.visible = false;
const UPV = V(0, 1, 0), ONE3 = V(1, 1, 1);
const OV = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op == null ? 1 : op, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
const OVK = OV(0x08101a, 0.5);
const PCOL = { L: 0x44d07f, W: 0xffb224, T: 0x38b6ff, D: 0xff6b6b, Lt: 0xc79bff, path: 0xffe066, axis: 0x9fe8ff, hor: 0xf2f6fa, alpha: 0xff8ad1, cg: 0xffb224, cp: 0x44d07f, np: 0xc79bff, ac: 0xb8c4ce };

/* ---------- Bausteine: Pfeil, Linie, Bogen (mit dunkler Kontur für jeden Hintergrund) ---------- */
function mkArrow(col, r, op) {
  const g = new T.Group(), hl = r * 7, mc = OV(col, op == null ? 1 : op), P = [];
  [[OVK, r * 1.9, r * 3.5, hl + r * 1.8, 30], [mc, r, r * 2.5, hl, 31]].forEach(q => {
    const s = new T.Mesh(new T.CylinderGeometry(q[1], q[1], 1, 10), q[0]), h = new T.Mesh(new T.ConeGeometry(q[2], q[3], 16), q[0]);
    s.renderOrder = h.renderOrder = q[4]; s.frustumCulled = h.frustumCulled = false; g.add(s, h); P.push({ s, h, hl: q[3] });
  });
  g.userData = { P, hl, r, mc }; PO.g.add(g); return g;
}
function setArrow(a, p, dir, len) {
  const u = a.userData, k = Math.min(1, len * 0.5 / u.hl), hl = u.hl * k, sl = Math.max(0.001, len - hl), e = u.r;
  a.position.copy(p); a.quaternion.setFromUnitVectors(UPV, dir); a.visible = len > 0.06;
  const o = u.P[0], i = u.P[1];
  i.s.scale.set(1, sl, 1); i.s.position.set(0, sl / 2, 0); i.h.scale.setScalar(k); i.h.position.set(0, sl + hl / 2, 0);
  o.s.scale.set(1, sl + e, 1); o.s.position.set(0, (sl - e) / 2, 0); o.h.scale.setScalar(k); o.h.position.set(0, sl - 0.9 * e * k + o.hl * k / 2, 0);
}
function mkLine(col, len, r, dash) {
  const g = new T.Group(), segs = [];
  if (dash) for (let y = 0; y < len - 0.01; y += dash * 1.75) segs.push([y, Math.min(len, y + dash)]); else segs.push([0, len]);
  [[OVK, r * 2.3, 30], [OV(col, 0.95), r, 31]].forEach(q => {
    const m = new T.Mesh(merge(segs.map(s => { const c = new T.CylinderGeometry(q[1], q[1], s[1] - s[0], 8, 1, true); c.translate(0, (s[0] + s[1]) / 2, 0); return c; })), q[0]);
    m.renderOrder = q[2]; m.frustumCulled = false; g.add(m);
  });
  PO.g.add(g); return g;
}
const setDir = (o, p, dir) => { o.position.copy(p); o.quaternion.setFromUnitVectors(UPV, dir); };
function mkArc(col) {
  const N = 56, A = { g: new T.Group(), N, parts: [] };
  const mk = OVK.clone(), mc = OV(col, 0.95); mk.side = mc.side = T.DoubleSide;
  [[mk, 0.2, 30], [mc, 0.1, 31]].forEach(q => {
    const geo = new T.BufferGeometry(), idx = [];
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    geo.setIndex(idx); const m = new T.Mesh(geo, q[0]); m.renderOrder = q[2]; m.frustumCulled = false; A.g.add(m); A.parts.push({ m, w: q[1] });
  });
  PO.g.add(A.g); return A;
}
/* Bogen um c mit Radius r von Winkel a0 bis a1 (Bogenmass); Ebene 'xy' (Seitenansicht) oder 'yz' (von vorn, 0 = senkrecht nach oben) */
function setArc(A, c, r, a0, a1, plane, wk) {
  A.parts.forEach(q => {
    const p = q.m.geometry.attributes.position, w = q.w * (wk || 1);
    for (let i = 0; i <= A.N; i++) {
      const a = lerp(a0, a1, i / A.N);
      for (let s = 0; s < 2; s++) {
        const rr = r + (s ? w : -w);
        if (plane === 'yz') p.setXYZ(i * 2 + s, c.x, c.y + rr * Math.cos(a), c.z - rr * Math.sin(a));
        else p.setXYZ(i * 2 + s, c.x + rr * Math.cos(a), c.y + rr * Math.sin(a), c.z);
      }
    }
    p.needsUpdate = true;
  });
  A.g.visible = Math.abs(a1 - a0) > 0.003;
}
function mkDot(col, r) { const g = new T.Group(); [[OVK, r * 1.45, 30], [OV(col), r, 31]].forEach(q => { const m = new T.Mesh(new T.SphereGeometry(q[1], 16, 10), q[0]); m.renderOrder = q[2]; g.add(m); }); return g; }

/* ---------- Überlagerungen anlegen ---------- */
const POV = {
  L: mkArrow(PCOL.L, 0.11), W: mkArrow(PCOL.W, 0.11), T: mkArrow(PCOL.T, 0.08), D: mkArrow(PCOL.D, 0.08), Lt: mkArrow(PCOL.Lt, 0.08),
  Lv: mkArrow(PCOL.L, 0.06, 0.65), Lh: mkArrow(PCOL.L, 0.06, 0.65),
  hor: mkLine(PCOL.hor, 48, 0.045, 0.9), path: mkLine(PCOL.path, 38, 0.05), pathB: mkLine(PCOL.path, 12, 0.04, 0.7), axis: mkLine(PCOL.axis, 50, 0.05),
  vert: mkLine(PCOL.hor, 14, 0.04, 0.7), horZ: mkLine(PCOL.hor, 28, 0.04, 0.7),
  aA: mkArc(PCOL.alpha), aT: mkArc(PCOL.axis), aG: mkArc(PCOL.path), aP: mkArc(PCOL.hor), mom: mkArc(0xff5d5d),
  momH: (function () { const g = new T.Group(); [[OVK, 0.55, 1.5, 30], [OV(0xff5d5d), 0.36, 1.15, 31]].forEach(q => { const m = new T.Mesh(new T.ConeGeometry(q[1], q[2], 14), q[0]); m.renderOrder = q[3]; m.frustumCulled = false; g.add(m); }); PO.g.add(g); return g; })()
};
/* MAC-Lineal über dem linken Flügel an der Station der MAC, mit Marken für Schwerpunkt, Druckpunkt, AC und Neutralpunkt */
const RUL = (function () {
  const g = new T.Group(), y = MACG.yR, z = MACG.ym, x0 = MACG.xle, L = MACG.mac, K = [];
  const bar = new T.Mesh(new T.BoxGeometry(L, 0.07, 0.07), OV(0xe3eaf0, 0.95)); bar.position.set(x0 + L / 2, y, z); bar.renderOrder = 31; K.push(bar);
  const bk = new T.Mesh(new T.BoxGeometry(L + 0.1, 0.16, 0.16), OVK); bk.position.copy(bar.position); bk.renderOrder = 30; K.push(bk);
  [0, 0.25, 0.5, 0.75, 1].forEach(f => { const t = new T.Mesh(new T.BoxGeometry(0.05, f % 0.5 ? 0.2 : 0.34, 0.05), OV(0xe3eaf0, 0.95)); t.position.set(x0 + f * L, y, z); t.renderOrder = 31; K.push(t); });
  K.forEach(o => { o.frustumCulled = false; g.add(o); });
  const M = { cg: mkDot(PCOL.cg, 0.16), cp: mkDot(PCOL.cp, 0.14), ac: mkDot(PCOL.ac, 0.1), np: mkDot(PCOL.np, 0.14) };
  Object.keys(M).forEach(k => { M[k].position.set(x0, y, z); g.add(M[k]); });
  PO.body.add(g); return { g, M, y, z };
})();
/* Wollfäden auf der Oberseite des linken Flügels */
const TUFT = (function () {
  const L = [];
  stepsBy(2.1, 11.2, 0.8).forEach(s => [0.14, 0.27, 0.40, 0.53, 0.65].forEach(f => { const p = fv(W, s, f, 1); p.y += 0.035; L.push({ s, f, p, ph: Math.random() * TAU, sep: 0 }); }));
  const geo = new T.BoxGeometry(0.62, 0.02, 0.06); geo.translate(0.31, 0, 0);
  const im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xff3b1f, fog: false, toneMapped: false }), L.length); im.frustumCulled = false; PO.body.add(im);
  return { im, L, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(0, 0, 0, 'YZX') };
})();
/* Verdichtungsstoss und Überschallgebiet auf der Flügeloberseite (beide Seiten) */
const SHK = { m1: new T.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), m2: new T.MeshBasicMaterial({ color: 0x2fa8ff, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), sheet: null, zone: null, key: '' };
function buildShock(xs, k) {
  const key = xs.toFixed(3) + '|' + k.toFixed(2); if (key === SHK.key) return; SHK.key = key;
  [SHK.sheet, SHK.zone].forEach(o => { if (o) { o.geometry.dispose(); PO.body.remove(o); } });
  const ss = stepsBy(1.7, 11.5, 0.4), h = 0.10 + 0.45 * k;
  const sheet = gridGeo(ss, [0, 1], (s, u) => { const p = foilPt(W, s, xs, 1); return [p[0], p[1] + 0.01 + u * h * (1 - 0.55 * s / TIP), p[2]]; });
  const zone = gridGeo(ss, range(0.06, xs, 10), (s, f) => { const p = foilPt(W, s, f, 1); return [p[0], p[1] + 0.014 + 0.05 * k * Math.sin(PI * (f - 0.06) / (xs - 0.06)), p[2]]; });
  SHK.sheet = new T.Mesh(both(sheet), SHK.m1); SHK.zone = new T.Mesh(both(zone), SHK.m2);
  SHK.sheet.renderOrder = SHK.zone.renderOrder = 6; SHK.sheet.frustumCulled = SHK.zone.frustumCulled = false; PO.body.add(SHK.sheet, SHK.zone);
}
/* Anströmung: Streifen, die mit der relativen Luftströmung am Flugzeug vorbeiziehen */
const STRK = (function () {
  const n = LOW ? 46 : 80, im = new T.InstancedMesh(new T.BoxGeometry(2.6, 0.04, 0.04), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false, fog: false }), n), P = [];
  const seed = p => { p.set(p.x, lerp(-13, 15, Math.random()), lerp(-26, 26, Math.random())); if (Math.abs(p.z) < 3 && Math.abs(p.y) < 3) p.y += p.y < 0 ? -3.5 : 3.5; return p; };
  for (let i = 0; i < n; i++) P.push(seed(V(lerp(-50, 62, Math.random()), 0, 0)));
  im.frustumCulled = false; im.renderOrder = 4; PO.g.add(im);
  return { im, P, n, seed, m4: new T.Matrix4(), v: V() };
})();
/* Randwirbel: Doppelwendel ab den Winglets, Achse in Richtung der Anströmung */
const VORT = (function () {
  const curve = ph => { const P = []; for (let x = 0; x <= 90; x += 0.3) { const r = 0.18 + 1.6 * (1 - Math.exp(-x / 14)), a = x * TAU / 6.5 + ph; P.push(V(x, r * Math.cos(a), r * Math.sin(a))); } return new T.CatmullRomCurve3(P); };
  const geo = merge([new T.TubeGeometry(curve(0), 700, 0.05, 5), new T.TubeGeometry(curve(PI), 700, 0.05, 5)]);
  const m = new T.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
  const sp = SD.pt(SD.le(1) + 0.55 * SD.ch(1), 0, 1), tip = V(sp[0], sp[1], sp[2]);
  return { m, tip, g: SIDES.map(side => { const o = new T.Group(), me = new T.Mesh(geo, m); me.frustumCulled = false; o.add(me); PO.g.add(o); return { o, me, side }; }) };
})();

/* Nachlauf des abgelösten Flügels: kurze, zitternde Striche hinter dem Flügel; ihre Bahn folgt der Anströmung, die Dicke wächst mit der Ablösung */
const WAKE = (function () {
  const n = LOW ? 150 : 260, im = new T.InstancedMesh(new T.BoxGeometry(0.75, 0.05, 0.05), new T.MeshBasicMaterial({ color: 0xffa24a, transparent: true, opacity: 0.75, depthWrite: false, fog: false, toneMapped: false }), n), P = [];
  for (let i = 0; i < n; i++) P.push({ x: Math.random() * 20, h: Math.random(), s: lerp(1.6, 9.5, Math.random()) * (i % 2 ? 1 : -1), ph: Math.random() * TAU });
  im.frustumCulled = false; im.renderOrder = 5; im.visible = false; PO.g.add(im);
  return { im, P, n, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(), sc: V(1, 1, 1) };
})();

/* ---------- Beschriftungen im Bild ---------- */
const pofLblEl = $('pofLabels');
function plbl(key, col, cls) { const el = document.createElement('div'); el.className = 'plbl' + (cls ? ' ' + cls : ''); el.style.setProperty('--c', hex(col)); pofLblEl.appendChild(el); const o = { el, p: V(), d: V(), hd: false, on: false, txt: '' }; PO.L[key] = o; return o; }
[['aA', PCOL.alpha, 'ang'], ['aT', PCOL.axis, 'ang'], ['aG', PCOL.path, 'ang'], ['aP', PCOL.hor, 'ang'], ['mom', 0xff5d5d, 'warn'],
 ['L', PCOL.L], ['W', PCOL.W], ['T', PCOL.T], ['D', PCOL.D], ['Lt', PCOL.Lt], ['hor', PCOL.hor], ['path', PCOL.path], ['axis', PCOL.axis], ['cg', PCOL.cg, 'mk'], ['cp', PCOL.cp, 'mk'], ['np', PCOL.np, 'mk'], ['ac', PCOL.ac, 'mk'],
 ['Lv', PCOL.L], ['Lh', PCOL.L], ['shock', 0x9fe8ff], ['vort', 0xf4f9ff], ['wake', 0xffa24a, 'warn'], ['wind', 0xffffff]].forEach(q => plbl(q[0], q[1], q[2]));
function setL(key, on, p, txt, dir) { const o = PO.L[key]; o.on = !!on; if (on) { o.p.copy(p); o.hd = !!dir; if (dir) o.d.copy(dir).normalize(); if (txt !== o.txt) { o.txt = txt; o.el.textContent = txt; o.w = 0; } } }
const _pv = V(), _pv2 = V();
/* Beschriftung am Punkt; mit Richtung liegt sie jenseits des Punkts (Pfeilspitze, Bogen), ohne ihn zu verdecken */
const LBL_BLOCK = ['pofHud', 'pofBar'].map(id => $(id));
function drawPofLabels(Wd, Hd) {
  /* HUD und Werkzeugleiste gelten als belegt: keine Beschriftung darunter */
  const placed = [], br = pofLblEl.getBoundingClientRect();
  LBL_BLOCK.forEach(el => { const b = el.getBoundingClientRect(); if (b.width) placed.push([b.left - br.left - 4, b.top - br.top - 4, b.right - br.left + 4, b.bottom - br.top + 4]); });
  Object.keys(PO.L).forEach(k => {
    const o = PO.L[k]; let vis = o.on && S.mode === 'pof';
    if (vis) { _pv.copy(o.p).project(camera); vis = _pv.z < 1 && Math.abs(_pv.x) < 1.1 && Math.abs(_pv.y) < 1.1; }
    if (vis) {
      if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
      const w = o.w, h = o.h; let cx = (_pv.x + 1) / 2 * Wd, cy = (1 - _pv.y) / 2 * Hd;
      if (o.hd) {
        _pv2.copy(o.d).multiplyScalar(4).add(o.p).project(camera);
        let dx = (_pv2.x + 1) / 2 * Wd - cx, dy = (1 - _pv2.y) / 2 * Hd - cy; const l = Math.hypot(dx, dy);
        if (l > 0.5) { dx /= l; dy /= l; const off = Math.min(Math.abs(dx) > 1e-3 ? w / 2 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? h / 2 / Math.abs(dy) : 1e9) + 6; cx += dx * off; cy += dy * off; }
      }
      /* am Rand nach innen schieben statt ausblenden */
      const x = Math.round(clamp(cx - w / 2, 2, Wd - 2 - w)), y = Math.round(clamp(cy - h / 2, 2, Hd - 2 - h));
      const r = [x, y, x + w, y + h];
      if (w > Wd - 4 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); o.el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    }
    o.el.style.visibility = vis ? 'visible' : 'hidden';
  });
}

/* ---------- Bild je Zustand aktualisieren ---------- */
const QW = new T.Quaternion(), QB = new T.Quaternion(), _q1 = new T.Quaternion(), _e = new T.Euler(), XA = V(1, 0, 0), ZA = V(0, 0, 1);
const bw = (x, y, z) => V(x, y, z).applyMatrix4(root.matrixWorld);
const kN = n => nf(n / 1000, 0) + ' kN', deg = (v, d) => (v < -0.05 ? '−' : '') + nf(Math.abs(v), d == null ? 1 : d) + '°';
let pofTuck = 0;
const tuckOf = R => PF.mtrim ? 0 : -7 * sstep(R.mc + 0.01, R.mc + 0.13, R.M);
function pofPose() {
  const R = PR;
  pofTuck = tuckOf(R);
  QW.setFromAxisAngle(ZA, -R.gam * D2R).multiply(_q1.setFromAxisAngle(XA, -R.phi * D2R));
  QB.copy(QW).multiply(_q1.setFromAxisAngle(ZA, -(R.aI + pofTuck) * D2R));
  if (!FLY.quaternion.equals(QB)) { FLY.quaternion.copy(QB); PF.shT = Math.max(PF.shT, 0.0001); }
  FLY.updateMatrixWorld(true); syncOccInv();
}
function pofOverlay() {
  const R = PR, sh = PF.show, Ls = 6.5, C = R0.clone(), turn = LESSONS[PF.lesson].id === 'turn';
  const up = UPV.clone().applyQuaternion(QW), wind = XA.clone().applyQuaternion(QW), fwd = XA.clone().negate().applyQuaternion(QB);
  /* Kräfte */
  const cpW = bw(R.xcp, RUL.y, RUL.z), cgW = bw(R.xcg, RUL.y, RUL.z), eW = bw(XE - 0.2, YE, ZE), tW = bw(MACG.xht, HTY - 0.08, 1.9);
  const f = sh.forces;
  const oL = turn ? C : cpW, oW = turn ? C : cgW, lenL = (turn ? R.L : R.Lw) / R.Wn * Ls;
  setArrow(POV.L, oL, up, f ? lenL : 0); setArrow(POV.W, oW, V(0, -1, 0), f ? Ls : 0);
  setArrow(POV.T, eW, fwd, f && !turn ? R.Treq / R.Wn * Ls * 5 : 0); setArrow(POV.D, cpW, wind, f && !turn ? R.D / R.Wn * Ls * 5 : 0);
  setArrow(POV.Lt, tW, R.Lt < 0 ? up.clone().negate() : up, f && !turn ? Math.abs(R.Lt) / R.Wn * Ls * 5 : 0);
  const dn = V(0, -1, 0), ltd = R.Lt < 0 ? up.clone().negate() : up;
  setL('L', f && lenL > 0.3, oL.clone().addScaledVector(up, lenL), (turn ? 'Lift ' : 'Wing lift ') + kN(turn ? R.L : R.Lw), up);
  setL('W', f, oW.clone().add(V(0, -Ls, 0)), 'Weight ' + kN(R.Wn), dn);
  setL('T', f && !turn, eW.clone().addScaledVector(fwd, R.Treq / R.Wn * Ls * 5), 'Thrust ×5 · ' + kN(R.Treq), fwd);
  setL('D', f && !turn, cpW.clone().addScaledVector(wind, R.D / R.Wn * Ls * 5), 'Drag ×5 · ' + kN(R.D), wind);
  setL('Lt', f && !turn && Math.abs(R.Lt) > 500, tW.clone().addScaledVector(ltd, Math.abs(R.Lt) / R.Wn * Ls * 5), 'Tail ×5 · ' + (R.Lt < 0 ? 'Downforce ' : 'Lift ') + kN(Math.abs(R.Lt)), ltd);
  /* Kurve von vorn: senkrechter und waagrechter Anteil des Auftriebs, Querneigung */
  const tv = f && turn && R.phi > 0.5, Lv = R.L * Math.cos(R.phi * D2R) / R.Wn * Ls, Lh = R.L * Math.sin(R.phi * D2R) / R.Wn * Ls, hz = V(0, 0, -1);
  setArrow(POV.Lv, C, V(0, 1, 0), tv ? Lv : 0); setArrow(POV.Lh, C, hz, tv ? Lh : 0);
  setL('Lv', tv, C.clone().add(V(0, Lv * 0.6, 0)), 'carries the weight', V(0, 0, 1));
  setL('Lh', tv, C.clone().add(V(0, 0, -Lh)), 'Centripetal force', hz);
  POV.vert.visible = POV.horZ.visible = !!(turn && f);
  setDir(POV.vert, C, V(0, 1, 0)); setDir(POV.horZ, C.clone().add(V(0, 0, 10)), hz);
  if (turn && f && R.phi > 0.5) { const hp = R.phi * D2R / 2, rd = V(0, Math.cos(hp), -Math.sin(hp)); setArc(POV.aP, C, 4.8, 0, R.phi * D2R, 'yz', 1.0); setL('aP', true, C.clone().addScaledVector(rd, 5.0), 'φ ' + deg(R.phi, 0), rd); }
  else { POV.aP.g.visible = false; setL('aP', false); }
  /* Winkel in der Seitenansicht: Horizont, Flugbahn, Längsachse */
  const a = !!sh.angles && !turn, th = Math.asin(clamp(fwd.y, -1, 1)) / D2R, g = R.gam;
  [POV.hor, POV.path, POV.pathB, POV.axis].forEach(o => { o.visible = a; });
  if (a) {
    setDir(POV.hor, C.clone().add(V(7, 0, 0)), V(-1, 0, 0));
    const pv = V(-Math.cos(g * D2R), Math.sin(g * D2R), 0); setDir(POV.path, C, pv); setDir(POV.pathB, C, pv.clone().negate());
    setDir(POV.axis, C.clone().addScaledVector(fwd, -9), fwd);
    const aA = (R.aI + pofTuck), rA = 19, rT = 22, rG = 25, eL = 28, vU = V(0, 1, 0), vD = V(0, -1, 0), onL = (d, r) => C.clone().addScaledVector(d, r);
    setArc(POV.aA, C, rA, PI - th * D2R, PI - g * D2R, 'xy', 1.2); setArc(POV.aT, C, rT, PI - th * D2R, PI, 'xy'); setArc(POV.aG, C, rG, PI - g * D2R, PI, 'xy');
    /* Winkelwerte am Bogenende, ausserhalb des Winkels: so bleiben auch kleine Winkel lesbar */
    setL('aA', true, onL(pv, rA), 'α ' + deg(aA), aA >= 0 ? vD : vU);
    setL('aT', Math.abs(th) > 0.05, onL(fwd, rT), 'θ ' + deg(th), th >= 0 ? vU : vD);
    setL('aG', Math.abs(g) > 0.05, onL(pv, rG), 'γ ' + deg(g), g >= 0 ? vU : vD);
    /* Namen der drei Linien an ihren Enden */
    setL('hor', true, C.clone().add(V(-eL, 0, 0)), 'Horizon', V(-1, 0, 0));
    setL('path', true, onL(pv, eL), 'Flight path', pv);
    setL('axis', true, onL(fwd, eL), 'Longitudinal axis', fwd);
  } else { [POV.aA, POV.aT, POV.aG].forEach(o => { o.g.visible = false; }); ['aA', 'aT', 'aG', 'hor', 'path', 'axis'].forEach(k => setL(k, false)); }
  /* MAC-Lineal mit Marken */
  RUL.g.visible = !!sh.ruler;
  const rm = { cg: R.xcg, cp: R.xcp, ac: R.xac, np: R.xnp }, rt = { cg: 'CG ' + nf(R.cgP, 0) + ' %', cp: 'CP ' + nf(R.cpP, 0) + ' %', ac: 'AC ' + nf(R.acP, 0) + ' %', np: 'NP ' + nf(R.npP, 0) + ' %' }, dy = { cg: -0.75, cp: 0.75, ac: -1.4, np: 1.4 };
  /* Marken über dem Lineal rechts daneben, darunter links: so bleiben Auftriebs- und Gewichtspfeil frei */
  Object.keys(rm).forEach(k => { RUL.M[k].position.x = rm[k]; setL(k, sh.ruler, bw(rm[k], RUL.y + dy[k], RUL.z), rt[k], V(dy[k] > 0 ? 1 : -1, 0, 0)); });
  /* Mach Tuck: kopflastiges Moment, solange nicht getrimmt */
  const mo = pofTuck < -0.3;
  POV.mom.g.visible = POV.momH.visible = mo;
  if (mo) {
    const cc = bw(R.xcg, -0.45, 0), r = 3.1, a0 = 0.45, a1 = 2.35; setArc(POV.mom, cc, r, a0, a1, 'xy', 2);
    POV.momH.position.set(cc.x + r * Math.cos(a1), cc.y + r * Math.sin(a1), cc.z); POV.momH.quaternion.setFromUnitVectors(UPV, V(-Math.sin(a1), Math.cos(a1), 0));
    setL('mom', true, cc.clone().add(V(0, r + 1.0, 0)), 'Mach tuck: nose drops');
  } else setL('mom', false);
  /* Stoss */
  const sk = sh.shock ? R.shock : 0;
  if (sk > 0.02) { buildShock(R.xs, sk); SHK.sheet.visible = SHK.zone.visible = true; SHK.m1.opacity = 0.4 + 0.45 * sk; SHK.m2.opacity = 0.18 + 0.27 * sk; setL('shock', true, bw(foilPt(W, 6.5, R.xs, 1)[0], W.yr(6.5) + 0.7, 6.5), 'Shock wave', up); }
  else { if (SHK.sheet) SHK.sheet.visible = SHK.zone.visible = false; setL('shock', false); }
  /* Nachlauf und Höhenleitwerk */
  const wk = sh.wake && R.aI > R.ac - 1; WAKE.im.visible = !!wk;
  setL('wake', !!sh.wake, bw(35.2, 4.3, 0), R.wake > 0.5 ? 'Tail in the wake: elevators lose effect' : wk ? 'Tail still in clean air, wake below' : 'Tail in clean air', V(0, 1, 0));
  /* Strömung, Fäden, Wirbel: Sichtbarkeit */
  STRK.im.visible = !!sh.flow; TUFT.im.visible = !!sh.flow;
  VORT.g.forEach(v => { v.o.visible = !!sh.vortex; });
  const vt = bw(VORT.tip.x, VORT.tip.y, VORT.tip.z);
  setL('vort', !!sh.vortex, vt.clone().addScaledVector(wind, 19).add(V(0, 2.4, 0)), 'Tip vortex');
  setL('wind', !!sh.flow && !turn, C.clone().addScaledVector(wind, -29).add(V(0, 6.5, 0)), 'Airflow');
}
/* Animation je Bild: Böe, Streifen, Fäden, Wirbel, Wolken */
function pofFrame(dt) {
  PF.t += dt; let changed = false;
  if (PF.gust) {
    const sm = PR.sm, w0 = TAU / 2.8, K = w0 * w0 / 0.2, Cd = 2 * 0.42 * w0;
    PF.dAlV += (-K * sm * PF.dAl - Cd * PF.dAlV) * dt; PF.dAl = clamp(PF.dAl + PF.dAlV * dt, -14, 14); PF.gustT += dt;
    if (Math.abs(PF.dAl) >= 14) PF.dAlV = 0;
    pofRec();
    if ((Math.abs(PF.dAl) < 0.03 && Math.abs(PF.dAlV) < 0.05 && PF.gustT > 1) || PF.gustT > 12) { PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; }
    changed = true;
  }
  if (changed) { PR = pfSolve(PF); pofSync(); }
  pofPose(); pofOverlay();
  const R = PR, wind = XA.clone().applyQuaternion(QW), v = 10 + R.tas * 0.11;
  /* Streifen ziehen mit der Anströmung vorbei */
  if (STRK.im.visible) {
    for (let i = 0; i < STRK.n; i++) {
      const p = STRK.P[i]; p.x += v * dt; if (p.x > 62) { p.x -= 112; STRK.seed(p); }
      STRK.v.copy(p).applyQuaternion(QW).add(R0); STRK.m4.compose(STRK.v, QW, ONE3); STRK.im.setMatrixAt(i, STRK.m4);
    }
    STRK.im.instanceMatrix.needsUpdate = true;
  }
  /* Fäden: anliegend ruhig, abgelöst flatternd und teils nach vorn */
  if (TUFT.im.visible) {
    const slats = R.conf > 0;
    TUFT.L.forEach((t, i) => {
      const acl = R.ac + (slats ? -1 + 2.5 * t.s / TIP : 1.5 - 3 * t.s / TIP), front = 1 - clamp((R.aI - acl + 2) / 5, 0, 1);
      let tg = t.f > front ? 1 : 0; if (R.buf === 'high' && t.f > R.xs) tg = 1;
      t.sep = lerp(t.sep, tg, Math.min(1, dt * 4));
      const T1 = PF.t, ps = t.sep * (1.5 * Math.sin(T1 * 7.3 + t.ph) + 1.0 * Math.sin(T1 * 12.7 + 2 * t.ph) + PI * 0.55 * (1 + Math.sin(T1 * 1.4 + t.ph))) + (1 - t.sep) * 0.05 * Math.sin(T1 * 9 + t.ph);
      TUFT.e.set(0, ps, t.sep * 0.35 * (0.6 + Math.sin(T1 * 11 + t.ph))); TUFT.q.setFromEuler(TUFT.e); TUFT.m4.compose(t.p, TUFT.q, ONE3); TUFT.im.setMatrixAt(i, TUFT.m4);
    });
    TUFT.im.instanceMatrix.needsUpdate = true;
  }
  /* Wirbel: Stärke ~ Gewicht / (Dichte · Geschwindigkeit) */
  if (PF.show.vortex) {
    const s = clamp(R.Lreq / (R.at.rho * R.tas) / 7600, 0.12, 1.3) * (R.conf >= 3 ? 0.85 : 1);
    VORT.m.opacity = 0.14 + 0.45 * Math.min(1, s);
    VORT.g.forEach(o => { const t = o.side > 0 ? VORT.tip : V(VORT.tip.x, VORT.tip.y, -VORT.tip.z); o.o.position.copy(bw(t.x, t.y, t.z)); o.o.quaternion.copy(QW); o.me.rotation.x -= o.side * dt * 2.6 * s; });
  }
  /* Nachlauf: Anfang an der Flügelhinterkante, dann mit der Anströmung nach hinten; je grösser der Anstellwinkel, desto dicker */
  if (WAKE.im.visible) {
    const thick = 0.5 + 3.2 * sstep(R.ac - 1, R.ac + 12, R.aI);
    WAKE.P.forEach((p, i) => {
      p.x += dt * (4 + 5 * (1 - p.h * 0.3)); if (p.x > 20) p.x -= 20;
      const s = Math.abs(p.s), a = foilPt(W, s, 0.35 + 0.6 * p.h, 1), T1 = PF.t;
      STRK.v.set(a[0], a[1], p.s).applyMatrix4(root.matrixWorld).addScaledVector(wind, p.x);
      _pv.copy(UPV).applyQuaternion(QW); STRK.v.addScaledVector(_pv, (p.h - 0.35) * thick * (0.35 + p.x / 14) + 0.18 * Math.sin(T1 * 5 + p.ph));
      WAKE.e.set(0, 0.9 * Math.sin(T1 * 4.1 + p.ph), 1.1 * Math.sin(T1 * 5.3 + 2 * p.ph)); WAKE.q.setFromEuler(WAKE.e).premultiply(QW);
      WAKE.sc.setScalar(sstep(0, 1.5, p.x) * (1 - sstep(16, 20, p.x)) + 0.001); WAKE.m4.compose(STRK.v, WAKE.q, WAKE.sc); WAKE.im.setMatrixAt(i, WAKE.m4);
    });
    WAKE.im.instanceMatrix.needsUpdate = true;
  }
  CLOUDS.move(dt * R.tas * 0.35);
  if (PF.shT > 0) { PF.shT += dt; if (PF.shT > 0.35) { PF.shT = 0; shadowDirty = true; } }
  return true;
}
