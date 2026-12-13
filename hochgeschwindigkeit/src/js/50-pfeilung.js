// Pfeilung: zwei gleiche Flugzeuge mit demselben Profil nebeneinander, links mit geradem Flügel, rechts mit Pfeilflügel. Bei derselben
// Flugmachzahl zählt am Pfeilflügel nur der Anteil senkrecht zur 25-%-Linie (M · cos Λ): oben die Farben der örtlichen Machzahl,
// Pfeile für die Zerlegung, Luftteilchen mit Querströmung. Langsam und steil angestellt: Wollfäden zeigen, wo der Flügel zuerst abreisst.
const SWP = group(scene);
const WS = { b: 8.2, cr: 3.6, ct: 2.0, nu: 22, nv: 34, gap: 13 };
const FV2 = [...Array(WS.nv + 1)].map((_, j) => 0.5 - 0.5 * Math.cos(j / WS.nv * Math.PI));
const bodyMat = mStd('#dfe4ea', { roughness: 0.4, metalness: 0.2 });
function makePlane(zc) {
  const g = group(SWP, [0, 0, zc]);
  const body = new T.LatheGeometry([...Array(25)].map((_, i) => { const u = i / 24, x = -11 + 22 * u; const r = 1.05 * Math.min(1, Math.sqrt(Math.max(0, (x + 11) / 4.5))) * (x > 5 ? Math.max(0.25, 1 - (x - 5) / 7) : 1); return new T.Vector2(Math.max(0.02, r), x); }), 28);
  const bm = mesh(body, bodyMat, g); bm.rotation.z = -Math.PI / 2; bm.rotation.y = 0; bm.scale.y = -1; // Nase nach +x
  const fin = new T.Shape(); fin.moveTo(-6.5, 0.6); fin.lineTo(-9.8, 4.0); fin.lineTo(-11.2, 4.0); fin.lineTo(-10.6, 0.6);
  mesh(new T.ExtrudeGeometry(fin, { depth: 0.18, bevelEnabled: false }), bodyMat, g, [0, 0, -0.09]);
  const tp = new T.Shape(); tp.moveTo(-8.6, 0); tp.lineTo(-10.8, 3.6); tp.lineTo(-11.6, 3.6); tp.lineTo(-10.9, 0); tp.lineTo(-11.6, -3.6); tp.lineTo(-10.8, -3.6);
  const tm = mesh(new T.ExtrudeGeometry(tp, { depth: 0.12, bevelEnabled: false }), bodyMat, g); tm.rotation.x = Math.PI / 2; tm.position.y = 0.5;
  const wg = new T.BufferGeometry(), wm = mesh(wg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.15, side: T.DoubleSide }), g);
  return { g, wg, wm, lam: 0 };
}
const PL = { str: makePlane(-WS.gap), swp: makePlane(WS.gap) };
// Punkt auf dem Flügel: Seite sd (+1 rechts), Anteil Spannweite u, Anteil Sehne f, oben/unten
function wingPt(lam, sd, u, f, up) {
  const c = lerp(WS.cr, WS.ct, u), y = u * WS.b, xq = 0.6 - y * Math.tan(lam * DEG), xle = xq + 0.25 * c, x = xle - f * c;
  const t = (up ? 1 : -1) * yt(f, 0.11) * c + yc24(f) * c;
  return [x, 0.15 + y * 0.05 + t, sd * (1.05 + y)];
}
function buildSweep(P, lam) {
  const pos = [], idx = [], row = WS.nv + 1;
  for (const up of [1, 0]) for (const sd of [1, -1]) for (let i = 0; i <= WS.nu; i++) for (let j = 0; j <= WS.nv; j++) pos.push(...wingPt(lam, sd, i / WS.nu, FV2[j], up));
  const blk = (WS.nu + 1) * row;
  for (let q = 0; q < 4; q++) { const up = q < 2, sd = q % 2 ? -1 : 1, o = q * blk; for (let i = 0; i < WS.nu; i++) for (let j = 0; j < WS.nv; j++) { const a = o + i * row + j, b = a + 1, c = a + row, d = c + 1; if (up === (sd > 0)) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); } }
  P.wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); P.wg.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length).fill(1), 3));
  P.wg.setIndex(idx); P.wg.computeVertexNormals(); P.lam = lam;
}
function paintSweep(P, sec) {
  const col = P.wg.attributes.color, row = WS.nv + 1, blk = (WS.nu + 1) * row, white = [0.93, 0.94, 0.96];
  for (let q = 0; q < 4; q++) { const up = q < 2, side = up ? sec.U : sec.Lo;
    for (let i = 0; i <= WS.nu; i++) { const u = i / WS.nu, k = (1 - 0.3 * smooth(u, 0.7, 1));
      for (let j = 0; j <= WS.nv; j++) { const o = (q * blk + i * row + j) * 3;
        if (S.lowspd) { col.array[o] = white[0]; col.array[o + 1] = white[1]; col.array[o + 2] = white[2]; continue; }
        machRGB(sec.M + (mlAt(side, FV2[j]) - sec.M) * k, _rgb); col.array[o] = 0.2 + 0.8 * _rgb[0]; col.array[o + 1] = 0.2 + 0.8 * _rgb[1]; col.array[o + 2] = 0.2 + 0.8 * _rgb[2]; } } }
  col.needsUpdate = true;
}
// Zerlegung der Anströmung am Pfeilflügel (in der Mitte des rechten Flügels)
const decA = { m: arrow(C.blue, 0.13), n: arrow(C.red, 0.13), s: arrow(C.green, 0.13) };
Object.values(decA).forEach(a => PL.swp.g.add(a));
const qcLine = tubes(3); PL.swp.g.add(qcLine);
function placeDecomp() {
  const lam = S.lam * DEG, u = 0.55, p = wingPt(S.lam, 1, u, 0.25, 1), a = V(p[0] + 3.4, p[1] + 0.7, p[2]);
  const L = 4.2 * S.wM / 0.8, flow = V(-1, 0, 0), nrmD = V(-Math.cos(lam), 0, Math.sin(lam) * -1).normalize();
  // senkrecht zur 25-%-Linie: die Linie läuft nach hinten-aussen (−x, +z); die Normale in der Ebene zeigt nach hinten-innen
  const qd = V(-Math.sin(lam), 0, Math.cos(lam)), nd = V(-Math.cos(lam), 0, -Math.sin(lam));
  const Ln = L * Math.cos(lam), Ls = L * Math.sin(lam);
  decA.m.set(a, flow, L); decA.n.set(a, nd, Ln); decA.s.set(a.clone().addScaledVector(nd, Ln), qd.clone().multiplyScalar(-1).negate(), Ls);
  decA.s.visible = Ls > 0.15;
  const q0 = wingPt(S.lam, 1, 0, 0.25, 1), q1 = wingPt(S.lam, 1, 1, 0.25, 1);
  tubeGeo([{ p: seg(V(q0[0], q0[1] + 0.1, q0[2]), V(q1[0], q1[1] + 0.1, q1[2]), 20), c: '#0e1b2c', a: 0.7, dash: 14 }], qcLine.geometry);
  Object.values(decA).forEach(x => { x.visible = x.visible && !S.lowspd; }); qcLine.visible = true;
}
// Luftteilchen auf beiden Flügeln, auf dem Pfeilflügel mit Querströmung nach aussen
const NPW = 520, WPRT = { str: dots(NPW, 4), swp: dots(NPW, 4) };
PL.str.g.add(WPRT.str); PL.swp.g.add(WPRT.swp);
const WPS = { str: [], swp: [] };
for (const k of ['str', 'swp']) for (let i = 0; i < NPW; i++) WPS[k].push({ f: Math.random() * 1.6 - 0.3, u: Math.random() * 0.95, sd: i % 2 ? 1 : -1, h: Math.random() * 0.25 + 0.04, s: Math.random() });
function stepWingParticles(k, P, sec, dt) {
  const g = WPRT[k].geometry, pos = g.attributes.position, col = g.attributes.color, lam = k === 'swp' ? S.lam : 0, dk = TH.field, base = dk ? [0.95, 0.97, 1] : [0.06, 0.1, 0.18];
  for (let i = 0; i < NPW; i++) {
    const p = WPS[k][i], m = p.f >= 0 && p.f <= 1 ? mlAt(sec.U, p.f) : sec.M;
    const c = lerp(WS.cr, WS.ct, p.u);
    p.f += dt * 0.12 * (m / 0.8) * (3.0 / c);
    // Querströmung: auf dem Pfeilflügel driftet die Grenzschicht nach aussen, stärker nahe der Oberfläche und hinten
    if (lam > 0.5) p.u += dt * 0.05 * Math.sin(lam * DEG) * (1.3 - p.h * 3) * (S.lowspd ? 2.2 : 1) * clamp(p.f, 0, 1);
    if (p.f > 1.45 || p.u > 1) { p.f = -0.3 - Math.random() * 0.1; p.u = Math.random() * 0.92; }
    const ff = clamp(p.f, 0, 1), q = wingPt(lam, p.sd, clamp(p.u, 0, 1), ff, 1);
    const ext = p.f < 0 ? p.f * lerp(WS.cr, WS.ct, p.u) * -1 : p.f > 1 ? -(p.f - 1) * lerp(WS.cr, WS.ct, p.u) : 0;
    pos.array[i * 3] = q[0] + ext * (p.f < 0 ? 1 : 1); pos.array[i * 3 + 1] = q[1] + p.h * (1 + Math.abs(ext) * 0.15); pos.array[i * 3 + 2] = q[2];
    col.array[i * 3] = base[0]; col.array[i * 3 + 1] = base[1]; col.array[i * 3 + 2] = base[2];
  }
  pos.needsUpdate = col.needsUpdate = true;
}
// Wollfäden (langsam, grosser Anstellwinkel): Richtung der Strömung an der Oberfläche, rot wo abgerissen
const TUFT = { str: tubes(2.6), swp: tubes(2.6) };
PL.str.g.add(TUFT.str); PL.swp.g.add(TUFT.swp);
function placeTufts(k, t) {
  const lam = k === 'swp' ? S.lam : 0, L = [];
  if (S.lowspd) for (const sd of [1, -1]) for (let i = 1; i <= 9; i++) for (let j = 0; j < 4; j++) {
    const u = i / 10, f = 0.2 + j * 0.2, q = wingPt(lam, sd, u, f, 1), a = V(q[0], q[1] + 0.05, q[2]);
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
  if (PL.str.lam !== 0 || !PL.str.wg.attributes.position) buildSweep(PL.str, 0);
  if (PL.swp.lam !== S.lam || !PL.swp.wg.attributes.position) buildSweep(PL.swp, S.lam);
  paintSweep(PL.str, SWN.str); paintSweep(PL.swp, SWN.swp); placeDecomp();
}
let swT = 0;
function sweepPlace(dt) {
  swT += dt;
  if (!SWN) return;
  for (const k of ['str', 'swp']) { WPRT[k].visible = S.flow && !S.lowspd; if (WPRT[k].visible) stepWingParticles(k, PL[k], SWN[k], dt); placeTufts(k, swT); }
  // Buffet am geraden Flügel, wenn der Stoss die Strömung ablöst
  PL.str.g.position.y = SWN.str.buffet && !S.lowspd ? Math.sin(swT * 47) * 0.05 : 0;
  PL.swp.g.position.y = SWN.swp.buffet && !S.lowspd ? Math.sin(swT * 47) * 0.05 : 0;
}
label('Straight wing', '', '#5a6b80', () => V(2, 2.6, -WS.gap - 9.5), () => S.mode === 'sweep', 2);
const lblSw = label('Swept wing', '', '#5a6b80', () => V(2 - 8 * Math.tan(S.lam * DEG), 2.6, WS.gap + 9.5), () => S.mode === 'sweep', 2);
const lblStrM = label('', '', '#d6246e', () => V(-1.2, 1.4, -WS.gap - 4.5), () => S.mode === 'sweep' && !S.lowspd, 3);
const lblSwM = label('', '', '#d6246e', () => { const q = wingPt(S.lam, 1, 0.45, 0.6, 1); return V(q[0], q[1] + 0.9, q[2]); }, () => S.mode === 'sweep' && !S.lowspd, 3);
label('M', 'flight Mach number', C.blue, () => { const q = wingPt(S.lam, 1, 0.55, 0.25, 1); return V(q[0] + 1.4, q[1] + 1.3, q[2] + WS.gap); }, () => S.mode === 'sweep' && !S.lowspd, 4);
label('M · cos Λ', 'sets the pressures', C.red, () => { const q = wingPt(S.lam, 1, 0.55, 0.25, 1), l = S.lam * DEG, L = 4.2 * S.wM / 0.8 * Math.cos(l); return V(q[0] + 3.4 - Math.cos(l) * L * 0.6, q[1] + 1.2, q[2] - Math.sin(l) * L * 0.6 + WS.gap); }, () => S.mode === 'sweep' && !S.lowspd && S.lam > 3, 4);
label('Spanwise flow', 'along the wing', C.green, () => { const q = wingPt(S.lam, 1, 0.8, 0.5, 1); return V(q[0], q[1] + 0.6, q[2] + WS.gap); }, () => S.mode === 'sweep' && S.lam > 8, 5);
label('Tip stall', 'tips first, CP moves forward', '#e0364b', () => { const q = wingPt(S.lam, -1, 0.88, 0.4, 1); return V(q[0], q[1] + 0.6, q[2] + WS.gap); }, () => S.mode === 'sweep' && S.lowspd && S.lam > 15, 1);
label('Root stall', 'ailerons keep working', '#e0364b', () => { const q = wingPt(0, -1, 0.2, 0.5, 1); return V(q[0], q[1] + 0.6, q[2] - WS.gap); }, () => S.mode === 'sweep' && S.lowspd, 1);
