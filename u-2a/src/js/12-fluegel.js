/* U-2A, Teil 12: Flügel, der sich mit der Last biegt, Klappen, Querruder, Höhenruder, Seitenruder, Bremsklappen und Titankufen an den Flügelspitzen.
   Ausschläge: Klappen −4° (Böenstellung) bis 35°, Querruder bis rund 16° je Seite, beide 10° nach oben in der Böenstellung. setSurfaces(E) stellt alle Flächen ein. */
const P_WING = part('wings', 'airframe'), P_SKID = part('wingtip-skids', 'airframe'), P_FLAP = part('flaps', 'ctl'), P_AIL = part('ailerons', 'ctl'), P_ELEV = part('elevators', 'ctl', { parent: TAILG }), P_RUD = part('rudder', 'ctl', { parent: TAILG }), P_SBK = part('speed-brakes', 'ctl', { parent: TAILG });
const HINGE = { flap: [], ail: [], elev: [], rud: null, sbk: [] }, RIGID = [];
/* Profil: 9 % dick, gewölbt (in der Art eines NACA 64A409) */
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * (WING.te(z) - WING.le(z)) * 0.09 * Math.sqrt(clamp((12.26 - z) / 0.22, 0.25, 1));
const wingP = (s, z, c, side) => V(X(lerp(WING.le(z), WING.te(z), c)), WING.y(z) + camb(z, c) + side * wingT(z, c), s * z);
function wingSeg(s, z0, z1, c0, c1, nz) {
  const R = [], N = 14; for (let i = 0; i <= nz; i++) {
    const z = lerp(z0, z1, i / nz), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(wingP(s, z, lerp(c0, c1, c0 ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(wingP(s, z, lerp(c0, c1, c0 ? f : f * f), -1)); }
    if (c0) { const t = wingT(z, c0), a = wingP(s, z, c0, 0); r.push(V(a.x + t * 0.6, a.y - t * 0.55, a.z), V(a.x + t * 0.8, a.y, a.z), V(a.x + t * 0.6, a.y + t * 0.55, a.z)); }                      // runde Nase der Ruder
    R.push(r);
  } return loft(R, { solid: true, capA: true, capB: true, uvf: planUV });
}
/* Gruppe, die der Biegung des Flügels als starres Stück folgt; Punkte in Rumpfkoordinaten */
function bendGroup(host, s, z) { const a = new T.Group(), b = new T.Group(); a.position.set(0, WING.y(z), s * z); b.position.copy(a.position).negate(); a.add(b); host.add(a); a.userData.rigid = true; RIGID.push({ g: a, s: s, z: z }); return b; }
[1, -1].forEach(s => {
  P_WING.g.add(new T.Mesh(wingSeg(s, 0.6, 12.2, 0, 0.765, 46), MAT.plan)); P_WING.g.add(new T.Mesh(wingSeg(s, 11.98, 12.2, 0.765, 1, 3), MAT.plan));
  const P = (z0, z1, host, key, n) => { for (let i = 0; i < n; i++) { const a = lerp(z0, z1, i / n) + (i ? 0.012 : 0), b = lerp(z0, z1, (i + 1) / n), g = bendGroup(host, s, (a + b) / 2), pa = wingP(s, a, 0.785, -0.7), pb = wingP(s, b, 0.785, -0.7), h = hinge(pa, pb, V(1, 0, 0)); h.add(new T.Mesh(wingSeg(s, a, b, 0.772, 1, 6), MAT.planC)); g.add(h.g); HINGE[key].push([h.pivot, s]); } };
  P(0.8, 7.4, P_FLAP.g, 'flap', 4); P(7.46, 11.95, P_AIL.g, 'ail', 2);
  { const g = bendGroup(P_WING.g, s, 7.43), a = wingP(s, 7.43, 0.86, -1), b = wingP(s, 7.43, 1, 0); g.add(rod(V(a.x, a.y - 0.012, a.z), V(b.x - 0.1, b.y - 0.03, b.z), 0.017, MAT.alu, 10)); }                    // Ablassrohr für Kraftstoff zwischen Klappe und Querruder
  /* Titankufe unter der Flügelspitze */
  const sk = bendGroup(P_SKID.g, s, 12.0), y = WING.y(12), k = []; for (let i = 0; i <= 20; i++) { const u = i / 20; k.push(V(X(lerp(7.95, 8.9, u)), y - 0.05 - 0.2 * Math.pow(Math.sin(PI * lerp(0.03, 0.97, u)), 0.6), s * 12.13)); } sk.add(new T.Mesh(sweep(k, 0.028, 10), MAT.titan)); [8.15, 8.42, 8.7].forEach(d => sk.add(box(0.09, 0.2, 0.024, MAT.g2, X(d), y - 0.12, s * 12.13)));
  sk.add(new T.Mesh(loft(span(7.9, 8.94, 16).map(d => { const u = (d - 7.9) / 1.04, r = 0.075 * Math.pow(Math.sin(PI * clamp(u, 0.02, 0.98)), 0.5), q = []; for (let j = 0; j < 16; j++) { const a = j / 16 * TAU; q.push(V(X(d), y + 0.02 + r * Math.sin(a) * 0.85, s * 12.18 + r * Math.cos(a))); } return q; }), { solid: true, capA: true, capB: true }), MAT.g2));
  /* Höhenruder */
  const ea = stabP(s, 0.4, STAB.hc + 0.012, 0), eb = stabP(s, 3.1, STAB.hc + 0.012, 0), he = hinge(ea, eb, V(1, 0, 0)); he.add(new T.Mesh(stabSeg(s, 0.4, 3.1, STAB.hc + 0.008, 1), MAT.bodyC)); P_ELEV.g.add(he.g); HINGE.elev.push([he.pivot, s]);
  he.add(new T.Mesh(surf((u, v) => { const z = lerp(0.6, 1.5, u); return stabP(s, z, lerp(0.92, 1, v), 1).add(V(0, 0.004, 0)); }, 6, 3, { out: V(0, 1, 0) }), MAT.dark));                                       // Trimmklappe
  /* Bremsklappe seitlich am Heck gleich hinter der Trennstelle, vorn angeschlagen, je rund 0,65 m² */
  const d0 = 9.95, d1 = 10.9, y0 = 1.3, y1 = 1.96, B = o => (u, v) => { const d = lerp(d0, d1, u), yy = lerp(y0, y1, v); return V(X(d), yy, s * (halfAt(coreC, d, yy) + o)); }, hb = hinge(B(0.01)(0, 0), B(0.01)(0, 1), V(-1, 0, 0));
  hb.add(new T.Mesh(surf(B(0.013), 12, 10, { out: V(0, 0, s), uv: (u, v) => sideUV(B(0)(u, v)) }), MAT.bodyC)); hb.add(new T.Mesh(surf(B(0.008), 12, 10, { out: V(0, 0, -s) }), MAT.liner)); P_SBK.g.add(hb.g);
  P_TAIL.g.add(new T.Mesh(surf(B(0.004), 12, 10, { out: V(0, 0, s) }), MAT.liner)); const c = new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 1, 10), MAT.chrome); c.userData.keep = true; P_SBK.g.add(c); HINGE.sbk.push({ p: hb.pivot, g: hb.g, s: s, c: c, a: B(-0.06)(0.35, 0.5), b: B(0)(0.62, 0.5).applyMatrix4(hb.inv) });
});
{ const a = finP(0.075, 0.69, 0), b = finP(0.935, 0.69, 0), h = hinge(a, b, V(1, 0, 0)); h.add(new T.Mesh(finSeg(0.072, 0.94, 0.688, 1), MAT.bodyC)); P_RUD.g.add(h.g); HINGE.rud = h.pivot; }

/* ---------- Biegung: die Flügelspitze hängt am Boden voller Kraftstoff etwas durch und hebt sich im Flug um rund einen Meter (angenähert) ---------- */
let BEND = 0; const SOFT = [];
const bendAt = z => BEND * Math.pow(Math.min(1, Math.max(0, Math.abs(z) - 0.6) / 11.6), 2);
/* sammelt nach dem Zusammenfassen alle Körper, die sich mit dem Flügel verformen */
function initBend() {
  ['wings', 'structure', 'main-tanks', 'aux-tanks', 'fuel-lines', 'control-cables', 'hydraulic-lines', 'actuators', 'position-lights', 'wiring'].forEach(id => byId[id].g.traverse(m => {
    if (!m.isMesh || m.isInstancedMesh || m.userData.nobend) return; for (let q = m.parent; q && q !== root; q = q.parent) if (q.userData.rigid) return;
    if (m.parent !== byId[id].g) return; m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1); m.updateMatrix();
    m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; if (Math.max(-b.min.z, b.max.z) < 1.4) return; SOFT.push({ p: m.geometry.attributes.position, y: Float32Array.from({ length: m.geometry.attributes.position.count }, (_, i) => m.geometry.attributes.position.getY(i)) }); m.frustumCulled = false; }));
}
function setBend(b) {
  if (Math.abs(b - BEND) < 0.004) return; BEND = b;
  SOFT.forEach(q => { const p = q.p; for (let i = 0; i < p.count; i++) p.setY(i, q.y[i] + bendAt(p.getZ(i))); p.needsUpdate = true; });
  RIGID.forEach(r => { r.g.position.y = WING.y(r.z) + bendAt(r.z); r.g.rotation.x = -r.s * (bendAt(r.z + 0.1) - bendAt(r.z - 0.1)) / 0.2; });
}
const _s1 = V(0, 0, 0);
function setSurfaces(E) {
  const lift = !E.fly ? 0 : E.scene === 'runway' ? clamp(E.L / (massOf(E) * G0), 0, 1) : E.gz * (1 - 0.25 * E.gust); setBend(-0.16 - 0.09 * clamp(fuelSum(E) / 3968, 0, 1) + 1.15 * lift);
  HINGE.flap.forEach(q => { q[0].rotation.z = q[1] * E.flap * D2R; }); HINGE.ail.forEach(q => { q[0].rotation.z = q[1] * E.ail[q[1] > 0 ? 1 : 0] * D2R; }); HINGE.elev.forEach(q => { q[0].rotation.z = q[1] * E.elev * D2R; }); HINGE.rud.rotation.z = E.rud * D2R;
  HINGE.sbk.forEach(q => { q.p.rotation.z = q.s * E.sbk * 52 * D2R; q.p.updateMatrix(); q.g.updateMatrix(); _s1.copy(q.b).applyMatrix4(q.p.matrix).applyMatrix4(q.g.matrix).sub(q.a); const L = _s1.length(); q.c.visible = E.sbk > 0.03; q.c.scale.y = Math.max(0.02, L); q.c.position.copy(q.a).addScaledVector(_s1, 0.5); q.c.quaternion.setFromUnitVectors(_Y, _s1.normalize()); });
}
