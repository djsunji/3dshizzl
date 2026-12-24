// Schwerpunktzeichen, Lineal in % MAC unter dem Rumpf mit erlaubtem Bereich und Ziel, mittlere Flügeltiefe am Flügel, Kraftpfeile, Neutralpunkt.
const RUL = new T.Group(); AC.add(RUL); const RY = -8.6, px = p => X0 - CG.arm(p), PM = CG.MAC / 100;
const flat = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), side: T.DoubleSide }, o));
{ // Lineal: Teilung von 0 bis 100 %, Zahlen alle 10 %
  const w = 2048, h = 200, x = canvasTex(w, h), g = x.g; g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, w, h); g.fillStyle = '#14202f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= 100; i++) { const u = w - 28 - i / 100 * (w - 56), B = i % 10 === 0; g.fillRect(u - (B ? 4 : 2), 0, B ? 8 : 4, B ? 62 : i % 5 ? 28 : 44); if (B) { g.font = `800 66px ${FONT}`; g.fillText(String(i), clamp(u, 60, w - 60), 124); } } x.t.needsUpdate = true;
  for (const sd of [1, -1]) { const m = mesh(new T.PlaneGeometry(CG.MAC * w / (w - 56), 1.35), new T.MeshBasicMaterial({ map: x.t }), RUL, [px(50), RY, sd * 0.13]); if (sd < 0) { m.rotation.y = Math.PI; m.material = m.material.clone(); m.material.map = (() => { const t = x.t.clone(); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; t.needsUpdate = true; return t; })(); } }
  mesh(new T.BoxGeometry(CG.MAC * 1.03, 1.42, 0.24), mStd('#c9d2de'), RUL, [px(50), RY, 0]);
}
// Zonen als Balken über dem Lineal: rot, grün, rot
const zone = c => mesh(new T.BoxGeometry(1, 0.42, 0.6), flat(c), RUL, [0, RY + 0.98, 0]), Zf = zone('#ef3348'), Zg = zone('#18b45b'), Za = zone('#ef3348');
const tri = (c, up) => { const g = mesh(new T.ConeGeometry(0.42, 0.95, 4), flat(c), RUL); if (!up) g.rotation.z = Math.PI; return g; }, TG = tri('#1d6fe0', false), NPm = tri('#7c3aed', false);
const setZone = (m, a, b) => { const l = Math.max(0.01, (b - a) * PM); m.scale.x = l; m.position.x = px((a + b) / 2); m.visible = l > 0.02; };
// Schwerpunktzeichen: Kugel mit vier Feldern, Lot zum Lineal
const CGM = (() => {
  const x = canvasTex(256, 256), g = x.g; g.fillStyle = '#ffd400'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#0b111b'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, 0, Math.PI / 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, Math.PI, Math.PI * 1.5); g.closePath(); g.fill(); g.strokeStyle = '#0b111b'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 119, 0, TAU); g.stroke(); x.t.needsUpdate = true;
  const o = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ map: x.t, depthTest: false, transparent: true }), AC); o.renderOrder = 40; return o;
})(), LOT = mesh(new T.CylinderGeometry(0.09, 0.09, 1, 8), flat('#ffd400', { depthTest: false, transparent: true }), AC), NEEDLE = mesh(new T.BoxGeometry(0.16, 2.6, 0.75), flat('#ffd400'), RUL); LOT.renderOrder = 38;
// Das Lineal wird über das durchsichtige Triebwerk gezeichnet
RUL.traverse(o => { if (!o.isMesh) return; const m = o.material; m.transparent = true; m.depthTest = false; m.side = T.FrontSide; m.needsUpdate = true; o.renderOrder = o === NEEDLE ? 37 : o === TG || o === NPm ? 36 : o === Zf || o === Zg || o === Za ? 35 : o.geometry.type === 'PlaneGeometry' ? 34 : 33; });
// Mittlere Flügeltiefe: Linie auf dem Flügel bei ihrer Station, mit Loten zum Lineal
const MACL = tubes(4); MACL.material.depthTest = false; MACL.renderOrder = 36; AC.add(MACL);
{ let s = 4; while (CG.lin(CG.LE, s) < CG.LEMAC) s += 0.01; const a = foil(E.W, s, 0, 1), x1 = CG.LEMAC + CG.MAC, y = a[1] + 0.5, L = []; for (const sd of [1, -1]) L.push({ p: [P(CG.LEMAC, y, sd * s), P(x1, y, sd * s)], c: '#19c5ff' }); for (const x of [CG.LEMAC, x1]) L.push({ p: seg(P(x, y, s), P(x, RY + 0.6, 0.2), 20), c: '#19c5ff', a: 0.8, dash: 12 }); tubeGeo(L, MACL.geometry); MACL.userData.p = P(CG.arm(50), y, s); }

/* ---------- Kräfte ---------- Gewicht und Flügel im gleichen Massstab, die Flosse fünfzehnmal so gross */
const FG = new T.Group(); AC.add(FG); const aW = arrow('#ffd400', 0.42), aL = arrow('#36d0ff', 0.42), aT = arrow('#ff3d8b', 0.42); FG.add(aW, aL, aT);
const KS = 1 / 330, TS = 1 / 22;
function placeForces(f, x) { aW.set(V(X0 - x, 0, 0), V(0, -1, 0), f.W * KS); aL.set(V(px(CG.A.AC), 3.8, 0), V(0, 1, 0), f.Lw * KS); const l = Math.abs(f.Lt) * TS; aT.set(V(X0 - CG.A.XT, f.Lt > 0 ? 3 : 1.5, 0), V(0, Math.sign(f.Lt) || 1, 0), Math.max(0.05, l)); }
const Q = new T.Quaternion();
function placeScale(s, np) {
  setZone(Zf, 20, s.fwd); setZone(Zg, s.fwd, s.aft); setZone(Za, s.aft, 60); const y = RY + 1.75; TG.position.set(px(s.tg), y, 0); NPm.visible = !!np; NPm.position.set(px(CG.A.NP), y, 0);
  const x = px(s.p); AC.updateMatrixWorld(true); CGM.position.set(x, 0, 0); CGM.quaternion.copy(AC.getWorldQuaternion(Q).invert()).multiply(camera.quaternion); const d = camera.position.distanceTo(ACG.position), r = clamp(d / 95, 0.35, 1.25) * 1.25; CGM.scale.setScalar(r); NEEDLE.position.set(x, RY + 0.9, 0); const y0 = RY + 2; LOT.position.set(x, y0 / 2, 0); LOT.scale.set(1, -y0, 1);
}
