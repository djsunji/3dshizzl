// Landungen eines Schülers auf der Piste: Pfosten am Ort des Aufsetzens, Höhe = Härte. Die A321neo fliegt die gezeigte Landung.
const ACW = group(CKP); ACW.add(ACF);
const LAND = group(LANDG), NMX = 60, PH1 = 0.09, POSTC = ['#2f8cff', '#e9edf3', '#ff8a1f'];
const postG = new T.CylinderGeometry(1.1, 1.1, 1, 14).translate(0, 0.5, 0), headG = new T.SphereGeometry(4, 20, 14), postM = new T.MeshBasicMaterial({ toneMapped: false, fog: false }), headM = new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0, fog: false });
const POST = new T.InstancedMesh(postG, postM, NMX), HEADS = new T.InstancedMesh(headG, headM, NMX), DISC = new T.InstancedMesh(new T.CircleGeometry(5, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false }), NMX);
[POST, HEADS, DISC].forEach(m => { m.frustumCulled = false; m.raycast = () => {}; m.setColorAt(0, new T.Color(1, 1, 1)); LAND.add(m); }); DISC.renderOrder = -4;
// Zielfeld: Streifen quer über die Piste bei 400 m, die Aufsetzzone von 300 bis 700 m
const zoneM = mesh(new T.PlaneGeometry(400, 45).rotateX(-Math.PI / 2), glow(GRN2, 0.26), LAND, [500, 0.25, 0]), aimM = mesh(new T.PlaneGeometry(9, 45).rotateX(-Math.PI / 2), glow(GRN2, 0.95), LAND, [R.AIM, 0.3, 0]); zoneM.renderOrder = -6; aimM.renderOrder = -5;
let LSET = [], landK = '', lastN = 0; const LD = { t: 0, i: 0, h: 0 };
const landSet = () => S.lk === 'block' || S.lk === 'mix' ? R.mixPlan(S.lk, S.test) : R.landings(S.lk);
const landN = () => Math.min(LSET.length, S.lk === 'block' || S.lk === 'mix' ? LSET.length : S.ln);
const bad2 = new T.Color(), good2 = new T.Color();
function landCol(l, out) { if (l.c !== undefined) return out.copy(lin(POSTC[l.c])); good2.copy(lin('#19c37d')); bad2.copy(lin('#ff4b3e')); return out.copy(good2).lerp(bad2, clamp((Math.hypot(l.x - R.AIM, l.z * 6) - 25) / 190, 0, 1)); }
function placeLand() {
  const k = [S.lk, S.test, S.ln].join(); if (k === landK) return; landK = k; LSET = landSet(); const N = landN(), m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), s = V(), p = V();
  for (let i = 0; i < NMX; i++) { const l = LSET[i], on = i < N, fresh = S.lk === 'block' || S.lk === 'mix' || S.lk === 'blind' ? 1 : i >= N - 12 ? 1 : 0.55, h = on ? l.fpm * PH1 : 0; if (!on) { m.makeScale(0, 0, 0); POST.setMatrixAt(i, m); HEADS.setMatrixAt(i, m); DISC.setMatrixAt(i, m); continue; }
    landCol(l, c); m.compose(p.set(l.x, 0, l.z), q, s.set(fresh, h, fresh)); POST.setMatrixAt(i, m); POST.setColorAt(i, c); m.compose(p.set(l.x, h, l.z), q, s.setScalar(fresh)); HEADS.setMatrixAt(i, m); HEADS.setColorAt(i, c); m.compose(p.set(l.x, 0.35, l.z), q, s.set(1, 1, 1)); DISC.setMatrixAt(i, m); DISC.setColorAt(i, c); }
  [POST, HEADS, DISC].forEach(o => { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }); LD.i = N - 1; LD.t = 0; dirty = true;
}
// Anflug, Abfangen, Ausrollen der gezeigten Landung (6,5 s), dann die nächste davor
function tickLand(dt) {
  LD.t += dt; if (LD.t > 6.5) { LD.t = 0; const N = landN(), lo = Math.max(0, N - 6); LD.i = LD.i <= lo ? N - 1 : LD.i - 1; } const l = LSET[clamp(LD.i, 0, LSET.length - 1)]; if (!l) return;
  const V0 = 70, td = 4, x = l.x + (LD.t - td) * V0 * (LD.t > td ? 1 - 0.09 * (LD.t - td) : 1), d = l.x - x, ap = d > 0 ? Math.max(0, d - 90) * 0.0524 + (d < 200 ? 4 * Math.pow(Math.min(d, 90) / 90, 1.7) : 4) : 0, pit = d > 220 ? 2.5 : d > 0 ? lerp(6, 2.5, d / 220) : lerp(6, 0, clamp((LD.t - td) / 1.5, 0, 1)), z = l.z + Math.max(0, d) * 0.012 * (l.z > 0 ? 1 : -1);
  ACW.position.set(x + 1, ap, z); ACW.rotation.set(0, 0, pit * DEG);
}
const landTop = i => { const l = LSET[i]; return l ? LANDG.localToWorld(V(l.x, l.fpm * PH1 + 5, l.z)) : V(); };
