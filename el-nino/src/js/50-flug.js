// Flug bei positiver und negativer NAO: zwei A350-900 (aus a350-900/src) auf FL390 zwischen Zürich und New York, je auf der schnellsten Strecke
// im mittleren Wind auf 200 hPa. Beide starten zur gleichen Zeit. RUN Sekunden stehen für 8,2 Stunden.
const FK2 = [0, 1].map(() => { const g = group(GLOBE), i = group(g); g.rotation.order = 'YXZ'; return { g, i, fl: null, n: null }; }); let A350 = null;
const FCOL = ['#59c2ff', '#ff7ab8'], FNAME = ['Eastbound', 'Westbound'];
function makeOwn() {
  if (A350) return; try { A350 = window.makeA359(T, renderer, { srgb: false }); const k = 1 / 66; A350.ROOT.scale.setScalar(k); A350.ROOT.position.x = 0.5;
    A350.ROOT.traverse(c => { if (c.isSprite) c.visible = false; if (!c.isMesh) return; c.renderOrder = 30; for (const m of [].concat(c.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } }); if (A350.poseGear) A350.poseGear(0); FK2[0].i.add(A350.ROOT); FK2[1].i.add(A350.ROOT.clone(true)); } catch (e) { console.error('A350', e); A350 = {}; }
}
const RUN = 40, HRS = 8.2, KM = 12, FP = tubes(4.5), FG = tubes(2); [FP, FG].forEach((m, i) => { m.renderOrder = 17 + i; GLOBE.add(m); });
const FEND = [[8.55, 47.46], [-73.78, 40.64]].map(([lo, la]) => { const g = group(GLOBE, P3(lo, la, 0.6).toArray()); g.quaternion.setFromUnitVectors(V(0, 1, 0), g.position.clone().normalize()); mesh(new T.CylinderGeometry(1, 1, 0.4, 24), new T.MeshBasicMaterial({ color: '#ffffff' }), g).renderOrder = 19; return g; });
let flKey = '';
function updFlight() {
  const on = isF(); [FP, FG, FEND[0], FEND[1], FK2[0].g, FK2[1].g].forEach(m => { m.visible = on; }); if (!on) return; makeOwn(); const key = S.p.toFixed(2); if (key === flKey) return; flKey = key;
  FK2.forEach((q, i) => { q.fl = NK.flight(!!i, now()); }); FP.geometry = tubeGeo(FK2.map((q, i) => ({ p: q.fl.P.map(p => P3(p.lon, p.lat, KM)), c: FCOL[i] })), FP.geometry);
  FG.geometry = tubeGeo([{ p: seg(P3(8.55, 47.46, 0).normalize(), P3(-73.78, 40.64, 0).normalize(), 80).map(v => v.normalize().multiplyScalar(RE + 0.7)), c: '#ffffff', a: 0.6, dash: 60 }], FG.geometry);
}
function placeOwn(dt) {
  if (!isF() || !FK2[0].fl) return; const h = S.t / RUN * HRS; FK2.forEach(q => { const P = q.fl.P; let i = 0; while (i < P.length - 2 && P[i + 1].h < h) i++; const a = P[i], b = P[i + 1], f = clamp((h - a.h) / (b.h - a.h), 0, 1), n = q.n = {}; for (const k of ['nm', 'tail', 'lat', 'u', 'v']) n[k] = lerp(a[k], b[k], f); n.lon = lerp(a.lon, b.lon, f); let dc = b.crs - a.crs; if (dc > 180) dc -= 360; if (dc < -180) dc += 360; n.crs = a.crs + dc * f; n.done = h >= q.fl.h; n.h = Math.min(h, q.fl.h);
    const p = P3(n.lon, n.lat, KM), up = p.clone().normalize(), fw = eastV(n.lon).multiplyScalar(Math.sin(n.crs * DEG)).addScaledVector(northV(n.lon, n.lat), Math.cos(n.crs * DEG)).normalize(), rt = fw.clone().cross(up); q.g.position.copy(p); q.g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(fw, up, rt)); q.g.scale.setScalar(Math.max(3, camera.position.distanceTo(p) * PX.k * (phone() ? 46 : 64))); });
  FEND.forEach(g => g.scale.setScalar(Math.max(0.3, camera.position.distanceTo(g.position) * PX.k * 5))); if (A350 && A350.spin) A350.spin(dt * 9);
}
