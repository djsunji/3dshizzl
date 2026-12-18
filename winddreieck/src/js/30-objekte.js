// Flugzeug und Linien: Dejans Cessna 172 (aus cessna-172/src, siehe instrumente/src/c172-auszug.js), für die Bildschirmgrösse
// vergrössert; Luftposition als blasse Kopie; Strecke Brunnau–Seedorf mit Marken alle 10 NM und Fächerlinien; Winddreieck aus drei
// Pfeilen (HDG/TAS ein Pfeil, TR/GS zwei, W/V drei, wie in der Prüfung); Windfahnen und Luftmasse, die mit dem Wind ziehen;
// 1-in-60 mit Kursfehler und Schliesswinkel; Koppelort (DR) und Standort (Fix).
const OWN = group(scene), OWN_IN = group(OWN);
OWN.rotation.order = 'YXZ';
const GHOST = group(scene), GHOST_IN = group(GHOST);
const SHADOW = group(scene), SHADOW_IN = group(SHADOW);
GHOST.rotation.order = 'YXZ';
let PROP = null, PLANE_L = 0.0083;
(function makeOwn() {
  try {
    const C = makeC172(T), r = C.root; r.rotation.z = 0;
    r.traverse(o => {
      if (o.userData && o.userData.part) o.userData = {};
      // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) { if (m._lin) continue; m._lin = 1; if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB(); }
    });
    const cab = r.getObjectByName('seats'); if (cab) cab.visible = false;
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
    const k = 0.001; r.scale.setScalar(k); r.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c);
    PLANE_L = (b.max.x - b.min.x);
    // Nase nach +x im Modell; OWN dreht so, dass +x zum Steuerkurs zeigt
    OWN_IN.add(r);
    // Luftposition: dieselbe Form, blass und blau
    const gm = new T.MeshBasicMaterial({ color: new T.Color('#1d6fe0'), transparent: true, opacity: 0.38, depthWrite: false });
    const g = r.clone(true); g.traverse(o => { if (o.isMesh) { o.material = gm; o.renderOrder = 5; } }); GHOST_IN.add(g);
    // Schatten am Boden: flach gedrückte dunkle Kopie
    const sm = new T.MeshBasicMaterial({ color: '#0b1a10', transparent: true, opacity: 0.28, depthWrite: false });
    const s2 = r.clone(true); s2.traverse(o => { if (o.isMesh) { o.material = sm; o.renderOrder = 2; } }); SHADOW_IN.add(s2); SHADOW_IN.scale.y = 0.02;
  } catch (e) {
    console.error('C172', e);
    const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.0005, 0.0005, 0.008, 12), m, OWN_IN, [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(0.0015, 0.0002, 0.011), m, OWN_IN, [0.001, 0.0005, 0]);
  }
})();
function spinProp(dt) { if (PROP) { PROP.rotation.x += dt * 40; } }
const headRot = t => (90 - t) * DEG;
function placeOwn() {
  const a = S.ac;
  OWN.position.set(a.x, Y(a.ft), a.z);
  OWN.rotation.set(a.bank * DEG, headRot(a.hdg), 0);
  SHADOW.position.set(a.x - SUN.x / SUN.y * Y(a.ft) * 0.05, 0.03, a.z - SUN.z / SUN.y * Y(a.ft) * 0.05); SHADOW.rotation.set(0, headRot(a.hdg), 0);
  const ap = AIR.p; GHOST.visible = S.apos && S.tri === 'fix' && !!AIR.fix && AIR.t > 0.01 && S.ws > 0;
  if (GHOST.visible) { GHOST.position.set(ap.x, Y(a.ft), ap.z); GHOST.rotation.set(0, headRot(a.hdg), 0); }
}
function scaleOwn() {
  const d = camera.position.distanceTo(OWN.position), k = clamp(d * PX.k * (S.view === 'chase' ? 120 : S.view === 'top' ? 46 : 62) / PLANE_L, 1, 6000);
  OWN.scale.setScalar(k); GHOST.scale.setScalar(k); SHADOW.scale.setScalar(k * 0.9);
}

/* ---------- Luftposition und Fix ---------- */
// AIR.fix: letzter Standort (Fix); AIR.p: Luftposition (wo das Flugzeug ohne Wind wäre); AIR.t: Stunden seit dem Fix;
// AIR.dr: Koppelort mit dem Wind, mit dem der Pilot rechnet (fwd/fws)
const AIR = { fix: null, p: { x: 0, z: 0 }, dr: { x: 0, z: 0 }, t: 0 };
function setFix() { AIR.fix = { x: S.ac.x, z: S.ac.z }; AIR.p = { x: S.ac.x, z: S.ac.z }; AIR.dr = { x: S.ac.x, z: S.ac.z }; AIR.t = 0; }
// nach jedem Flugschritt (h Sekunden): Luftposition mit Steuerkurs und TAS, Koppelort dazu mit dem vorhergesagten Wind
function airStep(h) {
  if (!AIR.fix) return;
  const d = dirT(S.ac.hdg), k = S.tas * NMK / 3600 * h, w = windVec(S.fwd, S.fws), kw = NMK / 3600 * h;
  AIR.p.x += d.x * k; AIR.p.z += d.z * k;
  AIR.dr.x += d.x * k + w.x * kw; AIR.dr.z += d.z * k + w.z * kw;
  AIR.t += h / 3600;
}

/* ---------- Spur am Boden ---------- */
const TRAIL = { pts: [], mesh: tubes(2.6), last: null };
scene.add(TRAIL.mesh); onTop(TRAIL.mesh, 2);
function trailAdd(force) {
  const a = S.ac, p = V(a.x, 0.03, a.z);
  if (!force && TRAIL.last && TRAIL.last.distanceTo(p) < 0.25) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 900) TRAIL.pts.shift(); TRAIL.last = p;
  if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: '#16a34a', a: 0.15, a1: 0.95 }], TRAIL.mesh.geometry);
}
function trailClear() { TRAIL.pts = []; TRAIL.last = null; tubeGeo([], TRAIL.mesh.geometry); trailAdd(true); }

/* ---------- Strecke, Marken alle 10 NM, Fächerlinien ---------- */
const ROUTE_M = tubes(5.5), TICKS = tubes(3), FAN = tubes(2.2);
scene.add(ROUTE_M, TICKS, FAN);
// Linien am Boden: ohne Tiefentest (von hoch oben flimmern sie sonst mit dem Boden); das Gelände in der Mitte ist flach
function onTop(m, o) { m.material.depthTest = false; m.renderOrder = o || 3; }
[ROUTE_M, TICKS, FAN].forEach(m => onTop(m));
(function route() {
  const A = ROUTE.A, B = ROUTE.B, y = 0.04, d = ROUTE.d;
  // lange Linien in kurze Stücke teilen: sonst wird ein Stück hinter der Kamera riesig breit
  tubeGeo([{ p: seg(V(A.x, y, A.z), V(B.x, y, B.z), 240), c: '#d6246e', a: 0.95 }], ROUTE_M.geometry);
  const T1 = [];
  for (let nm = 10; nm < ROUTE.nm; nm += 10) { const a = onLeg(nm, -0.6), b = onLeg(nm, 0.6); T1.push({ p: [V(a.x, y, a.z), V(b.x, y, b.z)], c: '#d6246e', a: 0.95 }); }
  tubeGeo(T1, TICKS.geometry);
  // Fächer: 5° und 10° von Brunnau aus (Kursfehler), 5° und 10° nach Seedorf (Schliesswinkel), je 30 NM lang
  const F = [];
  for (const a of [-10, -5, 5, 10]) {
    const u = dirT(ROUTE.trk + a), L = 30 * NMK, v = dirT(ROUTE.trk + 180 - a);
    F.push({ p: seg(V(A.x, y, A.z), V(A.x + u.x * L, y, A.z + u.z * L), 120), c: '#1e293b', a: 0.8, dash: 22 });
    F.push({ p: seg(V(B.x, y, B.z), V(B.x + v.x * L, y, B.z + v.z * L), 120), c: '#1e293b', a: 0.8, dash: 22 });
  }
  tubeGeo(F, FAN.geometry);
})();

/* ---------- Pfeile des Winddreiecks ---------- */
// Schaft als Linie fester Breite, Spitze und Marken (1, 2 oder 3 kleine Spitzen in der Mitte) als Kegel, mit dem Abstand vergrössert
const coneGeo = new T.ConeGeometry(0.5, 1.6, 18); coneGeo.translate(0, -0.8, 0);
function vecArrow(color, marks) {
  const g = group(scene), halo = tubes(9.5), line = tubes(5.5); g.add(halo, line); halo.renderOrder = 4;
  const mat = new T.MeshBasicMaterial({ color: new T.Color(color), depthWrite: false, transparent: true });
  const tip = new T.Mesh(coneGeo, mat); g.add(tip); tip.renderOrder = 6;
  const mk = [...Array(marks)].map(() => { const m = new T.Mesh(coneGeo, mat); m.renderOrder = 6; g.add(m); return m; });
  line.renderOrder = 5;
  const up = V(0, 1, 0), q = new T.Quaternion(), u = V(0, 0, 0);
  return {
    g, a: V(0, 0, 0), b: V(0, 0, 0), color,
    set(a, b) {
      this.a.copy(a); this.b.copy(b); const L = a.distanceTo(b); g.visible = L > 0.05;
      if (!g.visible) return;
      u.subVectors(b, a).normalize(); q.setFromUnitVectors(up, u);
      const s = clamp(camera.position.distanceTo(b) * PX.k * 9, 0.002, L * 0.3);
      tip.position.copy(b); tip.quaternion.copy(q); tip.scale.setScalar(s);
      const end = b.clone().addScaledVector(u, -s * 1.2);
      const P = seg(a, end, 40); tubeGeo([{ p: P, c: color, a: 1 }], line.geometry); tubeGeo([{ p: P, c: isDark() ? '#0b1426' : '#ffffff', a: 0.75 }], halo.geometry);
      mk.forEach((m, i) => { const t = 0.5 + (i - (marks - 1) / 2) * 0.07 * Math.min(1, 40 / Math.max(L, 1e-3)) ; m.position.copy(a).lerp(b, clamp(t, 0.2, 0.8)).addScaledVector(u, s * 0.4); m.quaternion.copy(q); m.scale.setScalar(s * 0.7); });
    },
  };
}
const VH = vecArrow('#1d6fe0', 1), VG = vecArrow('#16a34a', 2), VW = vecArrow('#e8590c', 3);
// Dreieck: im Modus 'fix' von Fix über Luftposition zum Flugzeug (am Boden), im Modus 'six' je 6 Minuten am Flugzeug (auf seiner Höhe)
const TRI = { o: V(0, 0, 0), ap: V(0, 0, 0), p: V(0, 0, 0) };
function triPts() {
  const a = S.ac;
  if (S.tri === 'six') {
    const y = Y(a.ft), h = dirT(a.hdg), w = windVec(S.wd, S.ws), k = 0.1 * NMK, tk = S.tas * k;
    TRI.o.set(a.x, y, a.z); TRI.ap.set(a.x + h.x * tk, y, a.z + h.z * tk); TRI.p.set(TRI.ap.x + w.x * k, y, TRI.ap.z + w.z * k);
  } else {
    const f = AIR.fix || a, y = 0.12; TRI.o.set(f.x, y, f.z); TRI.ap.set(AIR.p.x, y, AIR.p.z); TRI.p.set(a.x, y, a.z);
  }
  return TRI;
}
// Fläche des Dreiecks: zart gefüllt, damit es als Form lesbar ist
const TRI_FILL = (() => {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color('#fff3c4'), transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
  themeHooks.push(d => { m.material.color.set(d ? '#ffd166' : '#fff3c4'); m.material.opacity = d ? 0.16 : 0.32; });
  return m;
})();
function placeTri() {
  const on = S.tri !== 'off' && !(S.quiz && !QZ.answered);
  [VH, VG, VW].forEach(v => { v.g.visible = on; }); TRI_FILL.visible = on && S.ws > 0.5;
  if (!on) return;
  const t = triPts();
  VH.set(t.o, t.ap); VW.set(t.ap, t.p); VG.set(t.o, t.p);
  { const a = TRI_FILL.geometry.attributes.position; a.setXYZ(0, t.o.x, t.o.y, t.o.z); a.setXYZ(1, t.ap.x, t.ap.y, t.ap.z); a.setXYZ(2, t.p.x, t.p.y, t.p.z); a.needsUpdate = true; }
  if (S.ws < 0.5) VW.g.visible = false;
}

/* ---------- Lot vom Flugzeug zum Boden ---------- */
const LIVE = tubes(2);
scene.add(LIVE);
function liveLines() {
  const a = S.ac, P = V(a.x, Y(a.ft), a.z), G = V(a.x, 0.04, a.z), L = [{ p: [P, G], c: isDark() ? '#dbe6f5' : '#334155', a: 0.55, dash: 10 }];
  if (GHOST.visible) L.push({ p: [V(AIR.p.x, Y(a.ft), AIR.p.z), V(AIR.p.x, 0.04, AIR.p.z)], c: '#1d6fe0', a: 0.45, dash: 10 });
  tubeGeo(L, LIVE.geometry);
}

/* ---------- Windfahnen: kurze Striche, die mit dem Wind ziehen ---------- */
const STREAK = { n: 46, box: 34, pts: [], mesh: tubes(1.6) };
scene.add(STREAK.mesh);
(function () { const R = rnd(91); for (let i = 0; i < STREAK.n; i++) STREAK.pts.push({ x: (R() - 0.5) * STREAK.box, y: 0.2 + R() * 1.8, z: (R() - 0.5) * STREAK.box, ph: R() }); })();
function streaks(dtFly) {
  STREAK.mesh.visible = S.streaks && S.ws > 0.5;
  if (!STREAK.mesh.visible) return;
  const w = windVec(S.wd, S.ws), k = NMK / 3600 * dtFly, Bx = STREAK.box, c = S.ac, L = 0.7 + S.ws / 25 * 1.4, u = dirT(S.wd + 180), lines = [];
  const col = isDark() ? '#e6f0ff' : '#ffffff';
  for (const p of STREAK.pts) {
    p.x += w.x * k; p.z += w.z * k;
    // in einem Kasten um das Flugzeug halten (wer hinten hinausläuft, kommt vorne wieder herein)
    let rx = p.x - c.x, rz = p.z - c.z;
    rx = ((rx + Bx / 2) % Bx + Bx) % Bx - Bx / 2; rz = ((rz + Bx / 2) % Bx + Bx) % Bx - Bx / 2;
    p.x = c.x + rx; p.z = c.z + rz;
    const edge = 1 - Math.max(Math.abs(rx), Math.abs(rz)) / (Bx / 2), a = clamp(edge * 3, 0, 1) * 0.55;
    const dc = Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z), a2 = a * clamp((dc - 1) / 3, 0, 1);
    if (a2 < 0.03) continue;
    lines.push({ p: [V(p.x - u.x * L, p.y, p.z - u.z * L), V(p.x, p.y, p.z)], c: col, a: 0, a1: a2 });
  }
  tubeGeo(lines, STREAK.mesh.geometry);
}

/* ---------- Luftmasse: Gitter auf Flughöhe, das mit dem Wind zieht ---------- */
const AIRM = { off: { x: 0, z: 0 }, cell: 3, n: 8, g: group(scene) };
const airGrid = tubes(1.6); AIRM.g.add(airGrid);
(function () {
  const L = [], n = AIRM.n, c = AIRM.cell, e = n * c;
  for (let i = -n; i <= n; i++) {
    const f = 1 - Math.abs(i) / (n + 0.5);
    L.push({ p: seg(V(i * c, 0, -e), V(i * c, 0, 0), 8), c: '#1d6fe0', a: 0, a1: 0.5 * f });
    L.push({ p: seg(V(i * c, 0, 0), V(i * c, 0, e), 8), c: '#1d6fe0', a: 0.5 * f, a1: 0 });
    L.push({ p: seg(V(-e, 0, i * c), V(0, 0, i * c), 8), c: '#1d6fe0', a: 0, a1: 0.5 * f });
    L.push({ p: seg(V(0, 0, i * c), V(e, 0, i * c), 8), c: '#1d6fe0', a: 0.5 * f, a1: 0 });
  }
  tubeGeo(L, airGrid.geometry);
})();
function airMass(dtFly) {
  AIRM.g.visible = S.air;
  const w = windVec(S.wd, S.ws), k = NMK / 3600 * dtFly; AIRM.off.x += w.x * k; AIRM.off.z += w.z * k;
  if (!S.air) return;
  const c = AIRM.cell, a = S.ac, sx = Math.round((a.x - AIRM.off.x) / c) * c + AIRM.off.x, sz = Math.round((a.z - AIRM.off.z) / c) * c + AIRM.off.z;
  AIRM.g.position.set(sx, Y(a.ft) - 0.03, sz);
}

/* ---------- 1-in-60: Kursfehler und Schliesswinkel ---------- */
const SIX = { g: group(scene), lines: tubes(3.4), thin: tubes(2), fixM: null };
SIX.g.add(SIX.lines, SIX.thin); onTop(SIX.lines, 4); onTop(SIX.thin, 4);
function arcPts(c, r, a0, a1, y) { const P = []; for (let i = 0; i <= 24; i++) { const d = dirT(lerp(a0, a1, i / 24)); P.push(V(c.x + d.x * r, y, c.z + d.z * r)); } return P; }
function placeSixty() {
  SIX.g.visible = S.sixty && !!SIXV.p;
  if (!SIX.g.visible) return;
  const y = 0.07, A = ROUTE.A, B = ROUTE.B, P = SIXV.p, on = onLeg(SIXV.along, 0), trA = brgT(A, P), trB = brgT(P, B);
  const ext = dirT(trA), E = { x: P.x + ext.x * 18, z: P.z + ext.z * 18 };
  tubeGeo([
    { p: [V(P.x, y, P.z), V(on.x, y, on.z)], c: '#e0364b', a: 1 },
    { p: seg(V(P.x, y, P.z), V(B.x, y, B.z), 160), c: '#7c3aed', a: 1, dash: 30 },
  ], SIX.lines.geometry);
  tubeGeo([
    { p: seg(V(A.x, y, A.z), V(P.x, y, P.z), 80), c: '#16a34a', a: 0.9 },
    { p: [V(P.x, y, P.z), V(E.x, y, E.z)], c: '#16a34a', a: 0.7, dash: 14 },
    { p: arcPts(A, 22, ROUTE.trk, trA, y), c: '#e0364b', a: 1 },
    { p: arcPts(B, 22, ROUTE.trk + 180, w360(trB + 180), y), c: '#7c3aed', a: 1 },
  ], SIX.thin.geometry);
}
// Werte der 1-in-60-Lage (beim Anhalten gesetzt)
const SIXV = { p: null, along: 0, off: 0, togo: 0, te: 0, ca: 0 };
function takeSixty() {
  const l = legPos(S.ac);
  Object.assign(SIXV, { p: { x: S.ac.x, z: S.ac.z }, along: l.along, off: l.xt, togo: l.togo, te: trackErr(Math.abs(l.xt), l.along), ca: closingAng(Math.abs(l.xt), l.togo) });
}

/* ---------- Marken: Fix (Kreis mit Punkt) und Koppelort (Quadrat) ---------- */
const markTex = (kind, c) => {
  const K = canvasTex(64, 64), g = K.g; g.lineWidth = 6; g.strokeStyle = c; g.fillStyle = c;
  if (kind === 'fix') { g.beginPath(); g.arc(32, 32, 22, 0, TAU); g.stroke(); g.beginPath(); g.arc(32, 32, 6, 0, TAU); g.fill(); }
  else { g.strokeRect(12, 12, 40, 40); g.beginPath(); g.arc(32, 32, 5, 0, TAU); g.fill(); }
  K.t.needsUpdate = true; return K.t;
};
function marker(kind, c) { const s = new T.Sprite(new T.SpriteMaterial({ map: markTex(kind, c), depthWrite: false, depthTest: false, transparent: true, sizeAttenuation: false })); s.scale.setScalar(0.05); s.renderOrder = 9; scene.add(s); return s; }
const FIXM = marker('fix', '#0e1b2c'), DRM = marker('dr', '#1d6fe0');
themeHooks.push(d => { FIXM.material.map = markTex('fix', d ? '#f1f5fb' : '#0e1b2c'); });
function placeMarks() {
  FIXM.visible = !!AIR.fix && (S.tri === 'fix' || S.dr) && !S.quiz; if (FIXM.visible) FIXM.position.set(AIR.fix.x, 0.08, AIR.fix.z);
  DRM.visible = !!AIR.fix && S.dr && !S.quiz && AIR.t > 0.01; if (DRM.visible) DRM.position.set(AIR.dr.x, 0.08, AIR.dr.z);
}
