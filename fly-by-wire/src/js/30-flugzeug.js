// Drei A321neo (Dejans Modell aus a321neo/src): eine zum Selberfliegen, im Vergleich fliegen drei nebeneinander, je mit einem
// eigenen Gesetz. Ruder folgen der Rechnung; ausgefallene Ruder werden rot. Pfeile für Last und Gewicht, Spur der Flugbahn.
const PL = [];
const okMat = new T.Color('#29b765'), badMat = new T.Color('#e0364b');
function makePlane(low) {
  const g = group(scene), h = group(g);
  const A = window.makeA321(T, renderer, low ? { srgb: false, low: true } : { srgb: false });
  A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  h.add(A.ROOT); h.position.set(-(A.OX - 21.0), -3.82, 0);
  // Eigene Werkstoffe je Ruder, damit jedes einzeln gefärbt werden kann
  const tag = (p, k) => { p.inner.traverse(o => { if (o.isMesh && !(o.userData && o.userData.sk)) { o.material = o.material.clone(); o.userData.sk = k; o.userData.c0 = o.material.color.clone(); o.userData.map0 = o.material.map || null; SURF.push(o); } }); };
  const SURF = [];
  A.ANIM.ail.forEach(p => tag(p, p.side > 0 ? 'ailL' : 'ailR'));
  A.ANIM.spoil.forEach(p => tag(p, 'sp' + p.n)); A.ANIM.elev.forEach(p => tag(p, p.side > 0 ? 'elevL' : 'elevR'));
  A.ANIM.rud.forEach(p => tag(p, 'rud')); A.ANIM.ths.forEach(p => tag(p, 'ths'));
  return { g, A, SURF, trail: tubes(3.4), hist: [], conf: -1, gear: -1, key: '' };
}
function plane(i) {
  if (!PL[i]) { try { PL[i] = makePlane(i > 0); scene.add(PL[i].trail); } catch (e) { console.error('A321', e); if (i === 0) fail('The aircraft model could not be built. Please reload the page.'); throw e; } }
  return PL[i];
}
// Ruder färben: im Blick «Controls» grün (arbeitet) und rot (ausgefallen), sonst nur die ausgefallenen rot
function tint(P, act, show) {
  const key = show + JSON.stringify(act || {}) + (isDark() ? 1 : 0); if (P.key === key) return; P.key = key; okMat.set(isDark() ? '#29b765' : '#0b7a3a'); badMat.set(isDark() ? '#e0364b' : '#b80f26');
  for (const o of P.SURF) {
    const lost = act && act[o.userData.sk] === false, m = o.material, on = lost || show;
    m.map = on ? null : o.userData.map0; m.color.copy(on ? (lost ? badMat : okMat) : o.userData.c0);
    if (m.emissive) { m.emissive.copy(on ? (lost ? badMat : okMat) : new T.Color(0)); m.emissiveIntensity = on ? 0.28 : 0; }
    m.needsUpdate = true;
  }
}
const _m = new T.Matrix4(), _q1 = new T.Quaternion(), _yq = new T.Quaternion(), YUP = V(0, 1, 0);
// Lage aus der Rechnung (Matrix Körper → Welt); strip: Kurs herausnehmen (Vergleich)
function placePlane(P, s, x, y, z, strip) {
  const R = s.R; _m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1);
  P.g.quaternion.setFromRotationMatrix(_m);
  if (strip) { _yq.setFromAxisAngle(YUP, strip); P.g.quaternion.premultiply(_yq); }
  P.g.position.set(x, y, z); P.g.visible = true;
  // Ruder: Höhenruder (30° hoch, 17° tief), Querruder und Rollspoiler, Seitenruder, Höhenflosse
  const de = s.de / DEG, act = s.act || {};
  const o = { pitch: clamp(de > 0 ? de / 30 : de / 17, -1, 1), roll: clamp(s.da, -1, 1), yaw: clamp(-s.dr / DEG / 25, -1, 1), ths: s.ih, spoiler: s.ground ? s.sb : 0 };
  P.lag = P.lag || { conf: s.conf, gear: s.gear ? 1 : 0 };
  P.lag.gear += clamp((s.gear ? 1 : 0) - P.lag.gear, -0.012, 0.012); P.lag.conf += clamp(s.conf - P.lag.conf, -0.03, 0.03);
  o.gear = P.lag.gear; o.conf = P.lag.conf; P.A.pose(o);
  // Ausgefallene Ruder stehen neutral (pose() stellt immer beide Seiten)
  const Z = P.A.ANIM, dead = (p, k) => { if (act[k] === false) { p.g.quaternion.identity(); p.g.position.copy(p.A); } };
  Z.ail.forEach(p => dead(p, p.side > 0 ? 'ailL' : 'ailR')); Z.elev.forEach(p => dead(p, p.side > 0 ? 'elevL' : 'elevR')); Z.spoil.forEach(p => dead(p, 'sp' + p.n));
}

/* ---------- Pfeile: Auftrieb (Lastvielfaches) und Gewicht, gleicher Massstab ---------- */
const ARR = group(scene), aN = arrow('#1d6fe0', 0.34), aW = arrow('#334155', 0.34); ARR.add(aN, aW);
const GLEN = 8.5;                      // Länge für 1 g (m)
const tipN = V(0, 0, 0), tipW = V(0, 0, 0);
function placeArrows(s, on) {
  ARR.visible = on; if (!on) return;
  const R = s.R, up = V(R[1], R[4], R[7]), n = s.ground ? 1 : s.n, L = Math.max(0.6, Math.abs(n) * GLEN), sg = n < 0 ? -1 : 1;
  const a = up.clone().multiplyScalar(2.1 * sg); aN.set(a, up.clone().multiplyScalar(sg), L); tipN.copy(a).addScaledVector(up, sg * L);
  aW.set(V(0, -2.3, 0), V(0, -1, 0), GLEN); tipW.set(0, -2.3 - GLEN, 0);
}
/* ---------- Spur: Flugbahn der letzten Sekunden ---------- */
function placeTrail(P, s, color, slot, strip) {
  const H = s.hist, pts = [];
  for (let i = Math.max(0, H.length - 90); i < H.length; i += 2) { const q = H[i]; pts.push(strip ? V((q.d - s.dist) + slot.x, q.p[1] - s.pos[1] + slot.y, slot.z) : V(q.p[0] - s.pos[0], q.p[1] - s.pos[1], q.p[2] - s.pos[2])); }
  if (pts.length > 3) { pts.pop(); pts.push(V(slot.x, slot.y, slot.z)); }
  tubeGeo(pts.length > 2 ? [{ p: pts, c: color, a: 0, a1: 0.9 }] : [], P.trail.geometry); P.trail.visible = pts.length > 2;
}
