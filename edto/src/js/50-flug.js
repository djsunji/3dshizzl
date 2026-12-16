// Der Flug auf der Zeitleiste: je Teil eine Folge von Abschnitten (Strecke, Umleitung, Warteschleife), das Flugzeug darauf,
// ein zweites Flugzeug für den Vergleich am ETP, Kondensstreifen, Treibstoff an Bord. 5 Sekunden im Bild = 1 Stunde Flug.
const SPH = 5; // Bildsekunden pro Flugstunde
const ACS = 0.0021; // Massstab des Flugzeugs auf dem Globus (rund 2000-fach, sonst unsichtbar)
const plane = TWIN.root; plane.scale.setScalar(ACS); scene.add(plane);
const ghost = TWIN.root.clone(); ghost.scale.setScalar(ACS); ghost.visible = false; scene.add(ghost);
const ghostFans = []; ghost.traverse(o => { if (o.userData.fan) ghostFans.push(o); });

/* ---------- Ring um das Flugzeug: in den fernen Ansichten sonst kaum zu finden ---------- */
const haloTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,0.5)'); r.addColorStop(0.2, 'rgba(175,212,255,0.28)'); r.addColorStop(0.55, 'rgba(110,170,255,0.08)'); r.addColorStop(1, 'rgba(110,170,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3.5; g.beginPath(); g.arc(64, 64, 38, 0, Math.PI * 2); g.stroke();
  return new T.CanvasTexture(c);
})();
function mkHalo(col) { const h = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: col, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false })); h.renderOrder = 9; scene.add(h); return h; }
const acHalo = mkHalo('#ffffff'), ghostHalo = mkHalo('#b9c8de');
function updHalo(t) {
  for (const [h, o] of [[acHalo, plane], [ghostHalo, ghost]]) {
    const k = smooth(camera.position.distanceTo(o.position), 0.8, 2.0);
    h.visible = o.visible && k > 0.01 && !behindEarth(o.position); if (!h.visible) continue;
    h.position.copy(o.position); h.material.opacity = k; const sc = 0.042 * (1 + 0.07 * Math.sin(t * 3)); h.scale.set(sc, sc, 1);
  }
}

/* ---------- Abschnitte ---------- */
// route: { k:'route', s0, s1, back } · div: { k:'div', ll, id, sc, ft0, D } · hold: { k:'hold', id, sc } · Dauer h in Stunden
let TL = { segs: [], T: 0, ghost: null, ev: [] };
function routeSeg(s0, s1, back) { const RT = C.RT; const h = back ? Math.abs(atS(RT.tBack, s0) - atS(RT.tBack, s1)) : atS(RT.tOut, s1) - atS(RT.tOut, s0); return { k: 'route', s0, s1, back: !!back, h }; }
function divSeg(ll, id, sc, ft0, h) { return { k: 'div', ll, id, sc, ft0, D: distNM(ll, AP[id].ll), h }; }
function buildTimeline() {
  const segs = [], ev = []; let gh = null;
  if (S.mode === 'edto') {
    segs.push(routeSeg(0, ROUTE.D));
    if (C.cov.edto) { ev.push({ s: C.cov.sEntry, n: 'EDTO entry point' }, { s: C.cov.sExit, n: 'EDTO exit point' }); }
  } else if (S.mode === 'etp' && C.etp) {
    const e = C.etp;
    segs.push(routeSeg(0, e.s));
    const toB = e.B === 'KJFK' ? Object.assign(routeSeg(e.s, ROUTE.D), { h: e.tB, sc: S.sc }) : divSeg(e.ll, e.B, S.sc, altRoute(e.s), e.tB);
    const toA = e.A === 'LSZH' ? Object.assign(routeSeg(e.s, 0, true), { h: e.tA, sc: S.sc }) : divSeg(e.ll, e.A, S.sc, altRoute(e.s), e.tA);
    segs.push(toB); gh = { at: segs[0].h, seg: toA };
    ev.push({ s: e.s, n: 'ETP' });
  } else if (S.mode === 'pnr' && C.pnr) {
    segs.push(routeSeg(0, C.pnr.s), routeSeg(C.pnr.s, 0, true));
  } else if (S.mode === 'fuel' && C.fsel) {
    const f = C.fsel;
    segs.push(routeSeg(0, f.e.s), divSeg(f.e.ll, f.alt, f.sc, altRoute(f.e.s), f.f.t), { k: 'hold', id: f.alt, sc: f.sc, h: 0.25 }, { k: 'land', id: f.alt, h: 0.08 });
  }
  let t = 0; segs.forEach(s => { s.t0 = t; t += s.h; s.t1 = t; });
  TL = { segs, T: t * SPH, ghost: gh, ev };
}

/* ---------- Lage im Flug ---------- */
// Ergebnis: ll, ft, Kurs, Abschnitt, Anteil, Zeit h
function stateAt(h, seg) {
  const sg = seg || TL.segs.find(s => h <= s.t1 + 1e-9) || TL.segs[TL.segs.length - 1]; if (!sg) return null;
  const u = clamp((h - sg.t0) / (sg.h || 1), 0, 1);
  if (sg.k === 'route') {
    // Zeit → Strecke über die Zeiten entlang der Strecke (Grundgeschwindigkeit wechselt)
    const RT = C.RT, arr = sg.back ? RT.tBack : RT.tOut, tA = atS(arr, sg.s0), tB = atS(arr, sg.s1), tt = lerp(tA, tB, u);
    let lo = Math.min(sg.s0, sg.s1), hi = Math.max(sg.s0, sg.s1);
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (atS(arr, m) < tt) lo = m; else hi = m; }
    const s = (lo + hi) / 2, tr = (routeTr(s) + (sg.back ? 180 : 0)) % 360;
    let ft = altRoute(s); if (sg.back && sg.s1 === 0) ft = AC.flCr * 100 * Math.min(1, smooth(s, 0, 160)); // zurück: Sinkflug am Ende
    return { ll: routeAt(s), ft, tr, sg, u, s, h };
  }
  if (sg.k === 'div') {
    const d = u * sg.D, ll = slerpLL(sg.ll, AP[sg.id].ll, u), q = slerpLL(sg.ll, AP[sg.id].ll, Math.min(1, u + 0.002));
    return { ll, ft: divAlt(sg.sc, d, sg.D, sg.ft0), tr: courseOf(ll, q), sg, u, h };
  }
  if (sg.k === 'hold') {
    // Warteschleife über dem Flughafen in 1500 ft (vereinfacht: ein Kreis)
    const a = AP[sg.id], f = frameOf(a.ll), r = 18 / NM_R, q = u * TAU;
    const dir = f.north.clone().multiplyScalar(Math.cos(q)).addScaledVector(f.east, Math.sin(q));
    const v = f.up.clone().multiplyScalar(Math.cos(r)).addScaledVector(dir, Math.sin(r)); const ll = [Math.asin(v.y) / DEG, Math.atan2(-v.z, v.x) / DEG];
    return { ll, ft: 1500, tr: (q / DEG + 90) % 360, sg, u, h };
  }
  if (sg.k === 'land') { const a = AP[sg.id]; return { ll: a.ll, ft: 1500 * (1 - u), tr: 270, sg, u, h }; }
  return null;
}
// Treibstoff an Bord zur Zeit h (t)
function fuelOnBoard(h) {
  if (S.mode === 'pnr' && C.pnr) return Math.max(0, S.fob - AC.taxi - AC.climbExtra * smooth(h, 0, 0.35) - h * AC.ffCr);
  if (!C.plan) return 0;
  if (S.mode === 'fuel' && C.fsel) {
    const f = C.fsel, s0 = TL.segs[0]; if (h <= s0.t1) return fuelAt(C.plan, stateAt(h).s);
    const c = AC.SC[f.sc], d = TL.segs[1]; let used = Math.min(h, d.t1) - d.t0; let fuel = f.have - used * c.ff * (1.05 + (S.ice ? 0.1 : 0)) - (S.apu ? AC.APU * used : 0); // die 5 % für Prognosefehler als verbraucht angenommen
    if (h > d.t1) { const hs = TL.segs[2], u = clamp((h - hs.t0) / hs.h, 0, 1); fuel -= c.hold * u; }
    if (h > TL.segs[2].t1) { const ls = TL.segs[3], u = clamp((h - ls.t0) / ls.h, 0, 1); fuel -= c.app * u; }
    return fuel;
  }
  const st = stateAt(h); if (!st) return 0;
  if (st.sg.k === 'route' && !st.sg.back) return fuelAt(C.plan, st.s);
  const base = fuelAt(C.plan, TL.segs[0].s1), sc = AC.SC[S.sc] || AC.SC.normal; return base - (h - TL.segs[0].t1) * sc.ff;
}

/* ---------- Flugzeug setzen ---------- */
const _f = V(0, 0, 0), _u = V(0, 0, 0), _r = V(0, 0, 0), _m = new T.Matrix4();
function placePlane(obj, st, pitch) {
  if (!st) { obj.visible = false; return; }
  obj.visible = true; posOf(st.ll, st.ft, obj.position);
  _u.copy(obj.position).normalize(); obj.position.addScaledVector(_u, 0.014); // knapp über der Linie der Strecke
  _f.copy(dirOf(st.ll, st.tr));
  if (pitch) _f.addScaledVector(_u, pitch).normalize();
  _r.crossVectors(_f, _u).normalize(); const up = V(0, 0, 0).crossVectors(_r, _f);
  _m.makeBasis(_f, up, _r); obj.quaternion.setFromRotationMatrix(_m);
}
let curSt = null, ghostSt = null;
function engineState(st) {
  // nach dem Ereignis am ETP (Teile CP und Fuel): Triebwerk rechts aus, wenn der Fall ein Triebwerk verliert
  const sc = S.mode === 'fuel' && C.fsel ? C.fsel.sc : S.mode === 'etp' ? S.sc : 'normal';
  const failed = AC.SC[sc] && AC.SC[sc].oei && st && st.sg !== TL.segs[0];
  TWIN.ENG[1].on = !failed;
}
function placeFlight() {
  const h = S.t / SPH; curSt = stateAt(h);
  if (curSt) TWIN.gear(1 - smooth(curSt.ft, 1500, 3000)); // Fahrwerk unter 1500 ft draussen, bis 3000 ft eingefahren
  const prev = curSt && stateAt(Math.max(0, h - 0.01));
  const pitch = curSt && prev ? clamp((altU(curSt.ft) - altU(prev.ft)) * 60, -0.18, 0.18) : 0;
  placePlane(plane, curSt, pitch); engineState(curSt);
  ghostSt = null;
  if (TL.ghost && h >= TL.ghost.at - 1e-6) { const g = TL.ghost.seg; g.t0 = TL.ghost.at; g.t1 = g.t0 + g.h; ghostSt = stateAt(Math.min(h, g.t1), g); }
  placePlane(ghost, ghostSt, 0); if (!ghostSt) ghost.visible = false;
}

/* ---------- Kondensstreifen ---------- */
const trailT = tubes(3.2), TR = [[], []]; let trailH = -1;
function updTrails() {
  const h = S.t / SPH;
  if (Math.abs(h - trailH) > 0.3 || h < trailH) { TR[0].length = 0; TR[1].length = 0; }
  trailH = h;
  if (curSt && plane.visible) TWIN.ENG.forEach((e, i) => { const p = e.pos().applyMatrix4(plane.matrixWorld); const L = TR[i]; if (!e.on || curSt.ft < 27000) { L.length = 0; return; } if (!L.length || L[L.length - 1].distanceTo(p) > 0.004) L.push(p); if (L.length > 90) L.shift(); });
  const lines = TR.filter(L => L.length > 1).map(L => ({ p: L.slice().reverse(), c: '#ffffff', a: 0.8, fade: 1.2 }));
  setTubes(trailT, lines);
}
