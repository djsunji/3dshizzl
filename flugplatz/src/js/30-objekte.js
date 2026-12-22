// Flugzeuge: Dejans A321neo fliegt und rollt; für den Referenzcode stehen fünf echte Typen auf der Piste (Cessna 172, Dash 8-400,
// A321neo, 777-9, A380), erst beim ersten Zeigen gebaut. Dazu Schatten und Flugweg.
const OWN = group(scene); OWN.rotation.order = 'YXZ';
const headRot = t => (90 - t) * DEG;
let A321 = null;
const LEN_A = 0.0445;
const dim = (o, k) => o.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
(function makeOwn() {
  A321 = window.makeA321(T, renderer, { srgb: false });
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  A321.ROOT.scale.setScalar(0.001); A321.ROOT.position.set(-(A321.OX - 21.5) * 0.001, -A321.CY * 0.001, 0); dim(A321.ROOT, 0.45);
  A321.pose({ gear: 1, conf: 4 }); OWN.add(A321.ROOT);
})();
// Höhe der Rumpfmitte über dem Boden bei ausgefahrenem Fahrwerk
const GEAR_H = (() => { OWN.updateMatrixWorld(true); const b = new T.Box3().setFromObject(A321.ROOT); return -b.min.y; })();
let poseNow = '';
function poseOwn(gear, conf) { const k = gear + '|' + conf; if (k === poseNow) return; poseNow = k; try { A321.pose({ gear, conf }); } catch (e) {} }
let fanA = 0;
function spinFans(dt) { if (!A321.fans || S.ac.v < 1 && S.fl === 'over') return; fanA += dt * 9; for (const f of A321.fans) f.set(fanA); }

/* ---------- Reihe der Flugzeuge auf der Piste (Referenzcode) ---------- */
const LINE = group(scene), LN = {}; LINE.visible = false;
function shadowTex() { const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true; return K.t; }
const shTex = shadowTex();
function buildLine() {
  if (LN.done) return; LN.done = true;
  for (const p of FLEET) {
    const g = group(LINE, [p.x / 1000, TH_Y, 0]); let root = null;
    try {
      if (p.id === 'a321') { poseOwn(1, 0); root = A321.ROOT.clone(true); poseNow = ''; }
      else if (p.id === 'c172') { root = makeC172(T).root; root.rotation.z = 0; root.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.88); if (m.emissive) m.emissive.convertLinearToSRGB(); } }); root.scale.setScalar(0.001); }
      else { const M = window[p.fn](T, renderer, { srgb: false, spin: false }); if (M.poseGear) M.poseGear(1); root = M.ROOT; root.scale.setScalar(0.001); }
      dim(root, 0.45); root.position.set(0, 0, 0); const w = new T.Group(); w.add(root); w.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(w), c = b.getCenter(V(0, 0, 0)); root.position.set(-c.x, -b.min.y + 0.0009, -c.z); g.add(w); p.real = [(b.max.x - b.min.x) * 1000, (b.max.z - b.min.z) * 1000];
    } catch (e) { console.error(p.id, e); }
    const sh = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.8 }), g, [0, 0.0011, 0], [-Math.PI / 2, 0, 0]); sh.scale.set(p.len / 1000 * 1.05, p.span / 1000 * 0.8, 1); sh.renderOrder = 3;
  }
  // Nasen nach Osten, zum Betrachter. Mass der Spannweite vor der Nase: Strich mit Endmarken auf dem Boden
  const L = []; for (const p of FLEET) { const x = (p.x + p.len / 2 + 8) / 1000, s = p.span / 2000, y = TH_Y + 0.0016, c = '#ffd24a'; L.push({ p: [V(x, y, -s), V(x, y, s)], c }); for (const e of [-1, 1]) L.push({ p: [V(x - 0.004, y, e * s), V(x + 0.004, y, e * s)], c }); }
  const m = tubes(3, { depthTest: false }); m.renderOrder = 8; tubeGeo(L, m.geometry); LINE.add(m); LN.bars = m;
}
/* ---------- Schatten am Boden ---------- */
const SHADOW = (() => {
  const K = canvasTex(256, 256), g = K.g, m = 256 / 48, X = x => 128 + x * m, Z = z => 128 + z * m;
  g.filter = 'blur(2px)'; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(X(0), Z(0), 22.3 * m, 2.1 * m, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(X(5), Z(-2)); g.lineTo(X(-8), Z(-17.9)); g.lineTo(X(-10.5), Z(-17.9)); g.lineTo(X(-4), Z(-2)); g.lineTo(X(-4), Z(2)); g.lineTo(X(-10.5), Z(17.9)); g.lineTo(X(-8), Z(17.9)); g.lineTo(X(5), Z(2)); g.fill();
  g.beginPath(); g.moveTo(X(-15), Z(-1)); g.lineTo(X(-19.5), Z(-6.3)); g.lineTo(X(-21.5), Z(-6.3)); g.lineTo(X(-20), Z(-1)); g.lineTo(X(-20), Z(1)); g.lineTo(X(-21.5), Z(6.3)); g.lineTo(X(-19.5), Z(6.3)); g.lineTo(X(-15), Z(1)); g.fill();
  K.t.needsUpdate = true; const geo = new T.PlaneGeometry(0.048, 0.048); geo.rotateX(-Math.PI / 2);
  const sm = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.4, depthWrite: false, color: '#0b1a12' }), scene); sm.renderOrder = 3; sm.raycast = () => {};
  return () => { const p = OWN.position, agl = S.ac.h / 1000, t = agl / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.42 * (1 - sstep(0.05, 0.4, agl)); sm.visible = OWN.visible && o > 0.01; if (!sm.visible) return; sm.position.set(x, hW(x, z) + 0.0045 - 0.003, z); sm.rotation.y = headRot(S.ac.hdg); sm.scale.setScalar(OWN.scale.x); sm.material.opacity = o; };
})();
/* ---------- Weg ---------- */
const PG = group(scene, [0, TH_Y, 0]); PG.userData.y0 = TH_Y; EX.groups.push(PG);   // y in km über der Schwelle, mitgestreckt
const PATHL = tubes(3); PATHL.renderOrder = 9; PG.add(PATHL);
flHooks.push(F => {
  const a = []; F.P.forEach((p, i) => { if (i % 8 === 0 || i === F.P.length - 1) a.push(V(p.x / 1000, (p.h > 0 ? p.h / 1000 : 0) + 0.0012, p.z / 1000)); });
  const q = a.filter((p, i) => !i || p.distanceTo(a[i - 1]) > 1e-4); tubeGeo(q.length > 1 ? [{ p: q, c: '#d6246e', a: 0.95 }] : [], PATHL.geometry);
});
function acUpdate() { const F = flight(); S.t = clamp(S.t, 0, F.end); Object.assign(S.ac, posAt(F, S.t)); }
function placeOwn() {
  const a = S.ac; OWN.visible = !S.line && S.view !== 'pilot' && S.fl !== 'none'; PATHL.visible = OWN.visible && !GROUND(S.fl);
  const px = S.view === 'chase' ? 0 : a.h > 1 ? 46 : 16;
  const d = camera.position.distanceTo(OWN.position); OWN.scale.setScalar(clamp(d * PX.k * px / LEN_A, 1, 200));
  OWN.position.set(a.x / 1000, mY(a.h) + GEAR_H * OWN.scale.x + 0.0009, a.z / 1000); OWN.rotation.set(0, headRot(a.hdg), a.pit * DEG);
  poseOwn(a.gear, a.conf); SHADOW();
}
