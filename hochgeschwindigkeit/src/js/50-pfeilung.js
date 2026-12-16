// Pfeilung: zwei Flugzeuge im gleichen Massstab nebeneinander, links Dejans Dash 8-400 mit ihrem geraden Flügel, rechts Dejans A321neo mit
// Pfeilflügel. Beide Flügel rechnen mit demselben Profil. Der Flügel des A321neo wird nach dem Regler geschert: jeder Schnitt bleibt gleich,
// nur die Lage entlang der Spannweite ändert sich, die Triebwerke wandern mit.
// Bei derselben Flugmachzahl zählt am Pfeilflügel nur der Anteil senkrecht zur 25-%-Linie (M · cos Λ): auf dem Flügel die Farben der örtlichen
// Machzahl, Pfeile für die Zerlegung, Stromlinien mit Querströmung. Langsam und steil angestellt: Wollfäden zeigen, wo der Flügel zuerst abreisst.
const SWP = group(scene);
const WS = { gap: 13, k: 0.52, zr: 2.0, s1: 16.6, ox: -0.45, oy: -3.0 };
// Dash 8-400 (Achsen im Modell: x nach hinten ab Radomspitze, y nach oben ab Rumpfmitte, z nach links): um 180° gedreht, Flügel von
// der Wurzel (zr) bis vor die Randkappe (s1); dx und dy setzen ihre 25-%-Linie an der Wurzel neben die des A321neo und die Rumpfmitten gleich hoch
const DS = { zr: 1.6, s1: 13.4, dx: 0, dy: YC + WS.oy, blade: 38 * DEG };
let DASH = null;
try { DASH = window.makeDash8(T, renderer); } catch (e) { console.error('Dash8 ' + (e && e.stack || e)); }
if (DASH && A321) { const q = A321.W[1].pl(WS.zr), w = DASH.W; DS.dx = OX - q.xle - 0.25 * q.c + WS.ox + (w.le(DS.zr) + 0.25 * w.ch(DS.zr)); }
// Pfeilung der 25-%-Linie am Aussenflügel des Originals
const E2_L0 = (() => { if (!A321) return 23 * DEG; const a = A321.W[1].pl(5.5), b = A321.W[1].pl(16.3); return Math.atan(((b.xle + 0.25 * b.c) - (a.xle + 0.25 * a.c)) / (16.3 - 5.5)); })();
const shearK = lam => Math.tan(E2_L0) - Math.tan(lam * DEG);   // so viel rückt der Flügel je Meter Spannweite nach vorne
const WSHEAR = new Set(['fluegel', 'flap', 'ail', 'slat', 'gs', 'mfs']);
const wingVC = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.18 });
function pidOf(o) { for (let q = o; q && q !== A321.ROOT; q = q.parent) if (q.userData && q.userData.pid) return q.userData.pid; return null; }
function shownIn(o) { for (let q = o; q && q !== A321.ROOT; q = q.parent) if (!q.visible) return false; return true; }
// Kopie der A321 aus denselben Teilen (Geometrie und Farben geteilt), nur die Flügelteile werden eigene, scherbare Geometrie
function makePlane(zc) {
  const g = group(SWP, [0, 0, zc]), h = group(g, [WS.ox * WS.k, WS.oy * WS.k, 0]); h.scale.setScalar(WS.k);
  const P = { g, h, lam: null, sh: [], rg: [] };
  if (!A321) return P;
  A321.ROOT.updateMatrixWorld(true);
  const Mi = A321.ROOT.matrixWorld.clone().invert(), bb = new T.Box3(), c = V(0, 0, 0);
  for (const grp of Object.values(A321.G)) grp.traverse(o => {
    if (!(o.isMesh || o.isLine) || !shownIn(o)) return;
    if ((o.material && o.material.blending === T.AdditiveBlending) || (o.userData && o.userData.kind === 'beam')) return;
    const M = new T.Matrix4().multiplyMatrices(Mi, o.matrixWorld), pid = pidOf(o);
    if (o.isMesh && WSHEAR.has(pid)) {
      const geo = o.geometry.clone(); geo.applyMatrix4(M);
      const pos = geo.attributes.position, nrm = geo.attributes.normal, n = pos.count;
      const w = { geo, p0: Float32Array.from(pos.array), n0: nrm ? Float32Array.from(nrm.array) : null, f: new Float32Array(n), up: new Uint8Array(n), sr: new Float32Array(n), orig: o.material, vc: wingVC };
      for (let i = 0; i < n; i++) { const az = Math.min(Math.abs(w.p0[i * 3 + 2]), 17.9), q = A321.W[1].pl(az); w.f[i] = clamp((OX - w.p0[i * 3] - q.xle) / q.c, 0, 1); w.up[i] = !w.n0 || w.n0[i * 3 + 1] >= 0 ? 1 : 0; w.sr[i] = az / 17.9; }
      geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      w.m = new T.Mesh(geo, wingVC); w.m.renderOrder = o.renderOrder; h.add(w.m); P.sh.push(w);
    } else {
      const m = new o.constructor(o.geometry, o.material);
      m.matrixAutoUpdate = false; m.matrix.copy(M); m.renderOrder = o.renderOrder; h.add(m);
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      bb.copy(o.geometry.boundingBox).applyMatrix4(M); bb.getCenter(c);
      // Triebwerke, Fahrwerk, Lampen am Flügel: als Ganzes mitschieben (Leitwerk bleibt)
      if (Math.abs(c.z) > WS.zr && c.x > -9) P.rg.push({ m, M, d: Math.abs(c.z) - WS.zr });
    }
  });
  return P;
}
// Dash 8-400 als Ganzes (sie wird nur hier gebraucht): Fahrwerk eingefahren (Beine weg, Klappen zu), Kerntriebwerk weg, Propeller drehen;
// die Flügelteile bekommen Eckenfarben für die örtliche Machzahl
const WINGD = new Set(['fluegel', 'klappen', 'querruder', 'spoiler']);
function makeDashPlane(zc) {
  const g = group(SWP, [0, 0, zc]), h = group(g, [DS.dx * WS.k, DS.dy * WS.k, 0]); h.rotation.y = Math.PI; h.scale.setScalar(WS.k); h.add(DASH.root);
  const P = { g, h, lam: 0, fixed: true, dash: true, sh: [], rg: [], props: DASH.ANIM.props }, B = DASH.byId, W = DASH.W;
  B.hauptfahrwerk.g.visible = false; B.triebwerk.g.visible = false;
  B.bugfahrwerk.g.traverse(o => { if (o.isMesh && !/tür|schacht/i.test(o.userData.sub || '')) o.visible = false; });
  for (const p of P.props) { p.blades.forEach(b => { b.rotation.y = DS.blade; }); p.disc.visible = p.tipRing.visible = true; p.disc.material.opacity = 0.16; p.tipRing.material.opacity = 0.35; }
  const vc = wingVC.clone(); vc.side = T.DoubleSide;
  for (const id of WINGD) B[id].g.traverse(o => {
    if (!o.isMesh || /licht/i.test(o.userData.sub || '')) return;
    const geo = o.geometry.clone(), pos = geo.attributes.position, nrm = geo.attributes.normal, n = pos.count;
    const w = { geo, f: new Float32Array(n), up: new Uint8Array(n), sr: new Float32Array(n), orig: o.material, vc, m: o };
    for (let i = 0; i < n; i++) { const az = Math.min(Math.abs(pos.getZ(i)), W.tip); w.f[i] = clamp((pos.getX(i) - W.le(az)) / W.ch(az), 0, 1); w.up[i] = !nrm || nrm.getY(i) >= 0 ? 1 : 0; w.sr[i] = az / W.tip; }
    geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); o.geometry = geo; P.sh.push(w);
  });
  return P;
}
const PL = { str: DASH ? makeDashPlane(-WS.gap) : makePlane(-WS.gap), swp: makePlane(WS.gap) };
// Flügel auf die Pfeilung lam scheren (Normalen mit der transponierten Inversen)
function shapePlane(P, lam) {
  if (P.fixed || P.lam === lam) return; P.lam = lam; const kx = shearK(lam);
  for (const r of P.rg) r.m.matrix.makeTranslation(kx * r.d, 0, 0).multiply(r.M);
  for (const w of P.sh) {
    const pa = w.geo.attributes.position, na = w.geo.attributes.normal, pos = pa.array, nrm = na ? na.array : null;
    for (let i = 0, n = w.f.length; i < n; i++) {
      const o = i * 3, z = w.p0[o + 2], az = Math.abs(z), d = az > WS.zr ? az - WS.zr : 0;
      pos[o] = w.p0[o] + kx * d;
      if (nrm) { const nx = w.n0[o], ny = w.n0[o + 1], nz = w.n0[o + 2] - (d > 0 ? Math.sign(z) : 0) * kx * nx, l = Math.hypot(nx, ny, nz) || 1; nrm[o] = nx / l; nrm[o + 1] = ny / l; nrm[o + 2] = nz / l; }
    }
    pa.needsUpdate = true; if (na) na.needsUpdate = true; w.geo.computeBoundingSphere(); w.geo.computeBoundingBox();
  }
}
// Punkt auf dem Flügel im Halter des Flugzeugs k ('str' oder 'swp'): Seite sd (+1 rechts), Anteil Spannweite u, Anteil Sehne f, oben/unten
function wingPt(k, lam, sd, u, f, up) {
  if (PL.str.dash && k === 'str') {
    const s = DS.zr + u * (DS.s1 - DS.zr), p = DASH.foilPt(DASH.W, s, f, up, -sd);
    return [(DS.dx - p[0]) * WS.k, (p[1] + DS.dy) * WS.k, -p[2] * WS.k];
  }
  const s = WS.zr + u * (WS.s1 - WS.zr);
  if (!A321) return [0, 0, sd * s * WS.k];
  const p = A321.W[sd].pt(s, f, up); p.x += shearK(lam) * (s - WS.zr);
  return [(p.x + WS.ox) * WS.k, (p.y + WS.oy) * WS.k, p.z * WS.k];
}
const chordAt = (k, u) => (PL.str.dash && k === 'str' ? DASH.W.ch(DS.zr + u * (DS.s1 - DS.zr)) : A321 ? A321.W[1].pl(WS.zr + u * (WS.s1 - WS.zr)).c : 3) * WS.k;
// Farben der örtlichen Machzahl auf Ober- und Unterseite; langsam: Originalfarben
function paintPlane(P, sec) {
  for (const w of P.sh) {
    w.m.material = S.lowspd ? w.orig : w.vc; if (S.lowspd) continue;
    const col = w.geo.attributes.color.array;
    for (let i = 0, n = w.f.length; i < n; i++) {
      const k = 1 - 0.3 * smooth(w.sr[i], 0.7, 1);
      machRGB(sec.M + (mlAt(w.up[i] ? sec.U : sec.Lo, w.f[i]) - sec.M) * k, _rgb);
      col[i * 3] = 0.2 + 0.8 * _rgb[0]; col[i * 3 + 1] = 0.2 + 0.8 * _rgb[1]; col[i * 3 + 2] = 0.2 + 0.8 * _rgb[2];
    }
    w.geo.attributes.color.needsUpdate = true;
  }
}
// Zerlegung der Anströmung am Pfeilflügel (Mitte des linken Flügels, zwischen den beiden Flugzeugen)
const DSD = -1, DECL = 5.0, decA = { m: arrow(C.blue, 0.17), n: arrow(C.red, 0.17), s: arrow(C.green, 0.17) };
Object.values(decA).forEach(a => PL.swp.g.add(a));
const qcLine = tubes(3); PL.swp.g.add(qcLine);
// 25-%-Linie nach hinten-aussen (qd) und die Normale dazu in der Flügelebene nach hinten (nd)
const qDir = l => V(-Math.sin(l), 0, DSD * Math.cos(l)), nDir = l => V(-Math.cos(l), 0, -DSD * Math.sin(l));
const decAnchor = () => { const p = wingPt('swp', S.lam, DSD, 0.55, 0.25, 1); return V(p[0] + 3.4, p[1] + 0.7, p[2]); };
function placeDecomp() {
  const lam = S.lam * DEG, a = decAnchor(), L = DECL * S.wM / 0.8, qd = qDir(lam), nd = nDir(lam);
  const Ln = L * Math.cos(lam), Ls = L * Math.sin(lam);
  decA.m.set(a, V(-1, 0, 0), L); decA.n.set(a, nd, Ln); decA.s.set(a.clone().addScaledVector(nd, Ln), qd, Ls);
  decA.s.visible = Ls > 0.15;
  const q0 = wingPt('swp', S.lam, DSD, 0, 0.25, 1), q1 = wingPt('swp', S.lam, DSD, 1, 0.25, 1);
  tubeGeo([{ p: seg(V(q0[0], q0[1] + 0.1, q0[2]), V(q1[0], q1[1] + 0.1, q1[2]), 20), c: '#0e1b2c', a: 0.7, dash: 14 }], qcLine.geometry);
  Object.values(decA).forEach(x => { x.visible = x.visible && !S.lowspd; }); qcLine.visible = true;
}
// Stromlinien über die Oberseite: am Pfeilflügel biegen sie nach aussen ab (Querströmung)
const WSTR = { str: flowTubes(2.2, 0.9), swp: flowTubes(2.2, 0.9) };
WSTR.str.material.uniforms.uB.value = WSTR.swp.material.uniforms.uB.value = 0.04; // nur die wandernden Lichtpunkte, keine starren Striche
PL.str.g.add(WSTR.str); PL.swp.g.add(WSTR.swp);
function buildWingStreams(k) {
  const lam = k === 'swp' ? S.lam : 0, L = [], dk = TH.field, c = dk ? '#ffffff' : '#1d4f9a';
  for (const sd of [1, -1]) for (let i = 0; i < 5; i++) {
    let u = 0.1 + i * 0.18; const pts = [];
    for (let f = -1.6; f <= 2.8; f += 0.04) {
      if (lam > 0.5 && f > 0 && f < 1) u += 0.04 * 0.07 * Math.sin(lam * DEG) * (S.lowspd ? 2.5 : 1) * (0.4 + f);
      const uu = clamp(u, 0, 1), ff = clamp(f, 0, 1), q = wingPt(k, lam, sd, uu, ff, 1), cc = chordAt(k, uu);
      const ext = f < 0 ? -f * cc : f > 1 ? -(f - 1) * cc : 0, h = 0.09 + (f < 0 ? Math.min(1, -f) * 0.06 : f > 1 ? (f - 1) * 0.05 : 0);
      pts.push(V(q[0] + ext, q[1] + h, q[2]));
      if (u > 1.02) break;
    }
    let tot = 0; for (let j = 1; j < pts.length; j++) tot += pts[j].distanceTo(pts[j - 1]);
    L.push({ p: pts, c, a: dk ? 0.8 : 0.55, dash: tot / 1.6 });
  }
  tubeGeo(L, WSTR[k].geometry);
}
// Wollfäden (langsam, grosser Anstellwinkel): Richtung der Strömung an der Oberfläche, rot wo abgerissen
const TUFT = { str: tubes(2.6), swp: tubes(2.6) };
PL.str.g.add(TUFT.str); PL.swp.g.add(TUFT.swp);
function placeTufts(k, t) {
  const lam = k === 'swp' ? S.lam : 0, L = [];
  if (S.lowspd) for (const sd of [1, -1]) for (let i = 1; i <= 9; i++) for (let j = 0; j < 4; j++) {
    const u = i / 10, f = 0.2 + j * 0.2, q = wingPt(k, lam, sd, u, f, 1), a = V(q[0], q[1] + 0.05, q[2]);
    // abgerissen: Pfeilflügel an den Spitzen (aussen), gerader Flügel an der Wurzel (innen)
    const stalled = lam > 15 ? u > 0.62 + 0.25 * (1 - smooth(lam, 15, 35)) && f > 0.15 : u < 0.35 && f > 0.35;
    let ang = lam > 0.5 ? -sd * (0.25 + 0.5 * u) * Math.sin(lam * DEG) * 1.6 : 0;
    if (stalled) ang = Math.PI + Math.sin(t * 9 + i * 3 + j * 5) * 1.3;
    const d = V(-Math.cos(ang), 0, -Math.sin(ang)), b = a.clone().addScaledVector(d, 0.55);
    L.push({ p: [a, b], c: stalled ? '#e0364b' : '#1d6fe0', a: 1 });
  }
  tubeGeo(L, TUFT[k].geometry); TUFT[k].visible = L.length > 0;
}
let SWN = null;
function sweepCompute() { SWN = { str: section(S.wM, 4.3, 'conv'), swp: section(sweepEff(S.wM, S.lam), 4.3, 'conv') }; SWN.swp.Mflight = S.wM; return SWN; }
function sweepRebuild() {
  sweepCompute();
  shapePlane(PL.str, 0); shapePlane(PL.swp, S.lam);
  paintPlane(PL.str, SWN.str); paintPlane(PL.swp, SWN.swp); placeDecomp(); buildWingStreams('str'); buildWingStreams('swp');
}
let swT = 0;
function sweepPlace(dt) {
  swT += dt;
  if (!SWN) return;
  if (PL.str.props) for (const p of PL.str.props) p.hub.rotation.x = -swT * 10;
  for (const k of ['str', 'swp']) { WSTR[k].visible = S.flow && !S.lowspd; WSTR[k].material.uniforms.uT.value = swT; placeTufts(k, swT); }
  // Buffet am geraden Flügel, wenn der Stoss die Strömung ablöst
  PL.str.g.position.y = SWN.str.buffet && !S.lowspd ? Math.sin(swT * 47) * 0.05 : 0;
  PL.swp.g.position.y = SWN.swp.buffet && !S.lowspd ? Math.sin(swT * 47) * 0.05 : 0;
}
// Namensschilder knapp hinter dem Heck des jeweiligen Flugzeugs
const TAILX = { str: new T.Box3().setFromObject(PL.str.h).min.x, swp: new T.Box3().setFromObject(PL.swp.h).min.x };
label('Straight wing', PL.str.dash ? 'Dash 8-400' : '', '#5a6b80', () => V(TAILX.str - 1.6, 2.2, -WS.gap), () => S.mode === 'sweep', 2);
const lblSw = label('Swept wing', PL.str.dash ? 'A321neo' : '', '#5a6b80', () => V(TAILX.swp - 1.6, 2.2, WS.gap), () => S.mode === 'sweep', 2);
const lblStrM = label('', '', '#d6246e', () => { const q = wingPt('str', 0, 1, 0.45, 0.6, 1); return V(q[0], q[1] + 0.9, q[2] - WS.gap); }, () => S.mode === 'sweep' && !S.lowspd, 3);
const lblSwM = label('', '', '#d6246e', () => { const q = wingPt('swp', S.lam, 1, 0.45, 0.6, 1); return V(q[0], q[1] + 0.9, q[2] + WS.gap); }, () => S.mode === 'sweep' && !S.lowspd, 3);
label('M', 'flight Mach number', C.blue, () => decAnchor().add(V(-1.6, 0.7, WS.gap)), () => S.mode === 'sweep' && !S.lowspd, 4);
label('M · cos Λ', 'sets the pressures', C.red, () => { const l = S.lam * DEG; return decAnchor().addScaledVector(nDir(l), DECL * S.wM / 0.8 * Math.cos(l) * 0.6).add(V(0, 0.6, WS.gap)); }, () => S.mode === 'sweep' && !S.lowspd && S.lam > 3, 4);
label('Spanwise flow', 'along the wing', C.green, () => { const q = wingPt('swp', S.lam, DSD, 0.8, 0.5, 1); return V(q[0], q[1] + 0.6, q[2] + WS.gap); }, () => S.mode === 'sweep' && S.lam > 8, 5);
label('Tip stall', 'tips first, CP moves forward', '#e0364b', () => { const q = wingPt('swp', S.lam, -1, 0.88, 0.4, 1); return V(q[0], q[1] + 0.6, q[2] + WS.gap); }, () => S.mode === 'sweep' && S.lowspd && S.lam > 15, 1);
label('Root stall', 'ailerons keep working', '#e0364b', () => { const q = wingPt('str', 0, -1, 0.2, 0.5, 1); return V(q[0], q[1] + 0.6, q[2] - WS.gap); }, () => S.mode === 'sweep' && S.lowspd, 1);
