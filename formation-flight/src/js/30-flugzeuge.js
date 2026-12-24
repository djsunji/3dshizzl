// Flugzeuge aus den eigenen Ordnern: zwei Airbus A350-900 (Vordermann, Hintermann) und ein A321neo als kleiner Hintermann.
// eng: Austritt des Strahls je Triebwerk (x, y, z in m, Ursprung = Mitte des Rumpfs) für die Kondensstreifen.
const PL = { lead: { fn: 'makeA359', k: 'a350', eng: [[4.6, -2.9, -10.5], [4.6, -2.9, 10.5]] }, a350: { fn: 'makeA359', k: 'a350', eng: [[4.6, -2.9, -10.5], [4.6, -2.9, 10.5]] }, a321: { fn: 'makeA321', k: 'a321', eng: [[4.2, -2.2, -5.75], [4.2, -2.2, 5.75]] } };
let glowT = null;
function lamp(root, col, size, kind, pos) { if (!glowT) { const Q = canvasTex(64, 64), g = Q.g, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowT = Q.t; } const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(size); s.position.copy(pos); s.userData.kind = kind; s.layers.set(1); root.add(s); return s; }
function plane(k) {
  const p = PL[k]; if (p.g) return p; const g = p.g = new T.Group(); g.rotation.order = 'YZX'; p.lamps = [];
  try {
    const A = window[p.fn](T, renderer, { srgb: false }); p.A = A; const Q = A.ROOT || A.root; g.add(Q); if (A.pose) A.pose({ gear: 0, conf: 0 }); else if (A.poseGear) A.poseGear(0);
    Q.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); Q.updateMatrixWorld(true);
    const box = new T.Box3(); Q.traverse(o => { if (o.isMesh && o.visible) box.expandByObject(o); }); Q.position.x -= (box.min.x + box.max.x) / 2; if (A.CY) Q.position.y -= A.CY; p.half = (box.max.x - box.min.x) / 2;
    const v = V(0, 0, 0); let L = null, R = null, H = null; g.updateMatrixWorld(true); Q.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (!L || v.z < L.z) L = v.clone(); if (!R || v.z > R.z) R = v.clone(); if (!H || v.x < H.x) H = v.clone(); } });
    p.tip = R; p.lamps.push(lamp(g, '#ff3030', 1.6, 'nav', L), lamp(g, '#30ff60', 1.6, 'nav', R), lamp(g, '#ffffff', 1.7, 'nav', H), lamp(g, '#ffffff', 3.6, 'strobe', L.clone()), lamp(g, '#ffffff', 3.6, 'strobe', R.clone()));
    const env = t => Q.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture);
  } catch (e) { console.error(k, e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
  return p;
}
let fanA = 0;
function planeLife(p, dt, now) { fanA += dt * 4.5; if (p.A.fans) for (const f of p.A.fans) f.set(fanA); else if (p.A.spin) p.A.spin(fanA); const s = now % 1100 < 70; for (const l of p.lamps) if (l.userData.kind === 'strobe') l.visible = s; }
// Querruder: r = Anteil des vollen Ausschlags, positiv rollt nach rechts
function aileron(p, r) { if (Math.abs((p.ail || 0) - r) < 0.004) return; p.ail = r; if (p.A.ANIM && p.A.setPivot && p.k === 'a350') p.A.ANIM.ail.forEach(q => p.A.setPivot(q, -(q.side > 0 ? r : -r) * 22 * DEG * q.side)); else if (p.A.pose && p.A.state) { p.A.state.roll = r; p.A.pose({ gear: 0, conf: 0 }); } }
