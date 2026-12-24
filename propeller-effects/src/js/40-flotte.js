// Flugzeuge: Cessna 172 (aus cessna-172/) und Spitfire V und XIV (aus fluegelformen/, hier mit Fahrwerk und Propeller). Dazu Kopien für den Vergleich.
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const keyed = f => { let k = ''; return o => { const n = JSON.stringify(o); if (n !== k) { k = n; f(o); shadows(); } }; }, r2 = v => Math.round(v * 50) / 50;
// geo: px Propeller, fl Radunterkante unter der Achse, xm Haupträder, fin Mitte des Leitwerks, rf Rumpfradius, stance Lage am Boden
const MAKE = {
  c172() {
    const C1 = makeC172(T), r = C1.root, W = C1.WHEEL, cx = -1.05; r.rotation.z = 0; r.position.set(-cx, 0, 0); const g = group(null); g.add(r);
    return { g, geo: { px: C1.PROPX - cx, fl: -(W.my - W.mr), xm: W.mx - cx, zm: W.mz, wy: W.my, fin: [-5.35, 0.95], tip: [-0.5, 0.95, 4.3], st: C1.STANCE / DEG, rf: 0.6 }, spin: a => { C1.propSpin.rotation.x = a; }, pose: keyed(o => C1.setSurfaces({ flap: 0, roll: o.ail, pitch: o.el, yaw: o.ru, doors: 0, trim: 0 })) };
  },
  v: () => spit(5), xiv: () => spit(14), contra: () => spit(15),
};
function spit(mk) {
  const R = TY.spitfire(mk), s = R.g, cx = 2.75, g = group(null), big = mk > 5, sh = big ? 0.62 : 0; s.position.x = cx; g.add(s);
  if (big) {                                                               // Griffon: längere Nase, zwei Beulen über den Zylinderköpfen
    for (const m of [s.children[0], s.children[1]]) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x > -3.35) p.setX(i, x + sh * (3.35 + x) / 3.35); } p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); }
    for (const q of [1, -1]) R.body([[0.0, 0.10, 0.16, 0.03, 0.5, 2, 2], [0.3, 0.10, 0.32, 0.085, 0.5, 2, 2], [1.0, 0.10, 0.43, 0.115, 0.5, 2, 2], [1.7, 0.10, 0.43, 0.105, 0.5, 2, 2], [2.3, 0.10, 0.36, 0.03, 0.5, 2, 2]], R.skin, s, { z: q * 0.2, n: 26, nose: false });
  }
  // Propeller: Drehsinn vom Cockpit aus im Uhrzeigersinn (+1) oder dagegen (−1)
  const dark = R.flat('#1c1f22', { roughness: 0.6 }), P = []; const add = (x, r, n, d) => { const p = R.prop(x, 0, r, n, dark, '0.75,0.62,0.10', s, d); p.children[0].renderOrder = 4; P.push([p, d]); }; if (mk === 5) add(0.36, 1.63, 3, 1); else if (mk === 14) add(0.36 - sh, 1.59, 5, -1); else { add(0.30 - sh, 1.59, 3, -1); add(0.52 - sh, 1.59, 3, 1); }
  // Fahrwerk: Bein, Rad mit Felge, Abdeckung; klappt nach aussen in den Flügel. Dazu das Spornrad.
  const legs = [], tyre = mStd('#17191c', { roughness: 0.9 }), rim = mStd('#8d959e', { metalness: 0.7, roughness: 0.4 }), steel = mStd('#aab3bc', { metalness: 0.8, roughness: 0.3 });
  for (const q of [1, -1]) { const p = group(s, [-2.52, -0.66, q * 0.72]); mesh(new T.CylinderGeometry(0.045, 0.045, 1.05, 14), steel, p, [0.2, -0.46, q * 0.08], [0, 0, 0.42]).rotation.x = q * -0.14; const w = group(p, [0.42, -0.95, q * 0.15]); mesh(new T.TorusGeometry(0.225, 0.085, 14, 36), tyre, w); mesh(new T.CylinderGeometry(0.2, 0.2, 0.12, 28), rim, w, null, [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(0.05, 0.05, 0.17, 14), steel, w, null, [Math.PI / 2, 0, 0]);
    const f = mesh(new T.BoxGeometry(0.34, 0.95, 0.018), R.flat('#8f9a9f', { roughness: 0.6 }), p, [0.21, -0.47, q * 0.2], [0, 0, 0.42]); f.rotation.x = q * -0.10; p.traverse(o => { if (o.isMesh) o.castShadow = true; }); legs.push([p, q]); }
  const tw = group(s, [-8.02, -0.50, 0]); mesh(new T.TorusGeometry(0.085, 0.04, 10, 24), tyre, tw, [-0.05, -0.10, 0]); mesh(new T.CylinderGeometry(0.022, 0.022, 0.3, 8), steel, tw, [0, 0.03, 0.055]); mesh(new T.CylinderGeometry(0.022, 0.022, 0.3, 8), steel, tw, [0, 0.03, -0.055]);
  return { g, geo: { px: cx - 0.36 + sh, fl: 1.92, xm: cx - 2.1, zm: 0.87, wy: -1.61, fin: [cx - 8.15, 0.55], tip: [0.05, -0.2, 4.1], st: 0, rf: 0.5 }, spin: a => { for (const [p, d] of P) p.rotation.x = a * d * (mk === 14 ? -1 : 1); },
    pose: keyed(o => { R.RUD.rotation.y = o.ru * 28 * DEG; for (const [p, q] of legs) { p.visible = o.gear > 0.02; p.rotation.x = -q * (1 - o.gear) * 88 * DEG; } }) };
}
const FLEET = {};
function cloneOf(src) { const k = []; src.traverse(o => { k.push([o, o.userData]); o.userData = {}; }); const c = src.clone(true); k.forEach(([o, u]) => { o.userData = u; }); return c; }   // userData zeigt teils im Kreis: vor dem Kopieren beiseite legen
const GHM = new T.MeshStandardMaterial({ color: lin('#cfe0f5'), roughness: 0.5, transparent: true, opacity: 0.42, emissive: lin('#5d86bd'), emissiveIntensity: 0.35 });
function ghostOf(src) { const c = cloneOf(src), rm = []; c.traverse(o => { if (o.isSprite || o.isLine || o.isLight) { rm.push(o); return; } if (o.isMesh) { const m = [].concat(o.material)[0]; if (m && (m.transparent || m.isShaderMaterial)) rm.push(o); o.material = GHM; o.castShadow = o.receiveShadow = false; o.renderOrder = 3; o.onBeforeRender = () => {}; } }); rm.forEach(o => { if (o.parent) o.parent.remove(o); }); return c; }
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M; try { M = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const g = group(scene), body = group(g); body.rotation.order = 'YZX'; body.add(M.g); calm(M.g); M.pose({ ru: 0, ail: 0, el: 0, gear: 1 }); M.g.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.castShadow = true; });
  return FLEET[id] = { id, A: PE.AC[id], g, body, M, geo: M.geo, gh: null };
}
// Bezugspunkt über der Piste, wenn die Haupträder auf h stehen; th ist die Lage in der Rechnung (am Boden 0 oder Sporn unten)
const refY = (f, h, th) => { const a = (th + f.geo.st) * DEG; return h - f.geo.xm * Math.sin(a) + f.geo.fl * Math.cos(a); };
function setPose(o, f, q, z) { o.position.set(q.X || 0, q.y, z || 0); (o.b || f.body).rotation.set((q.bank || 0) * DEG, -(q.psi || 0), (q.th + (q.ground ? f.geo.st : 0)) * DEG); }
function ghost(f) { if (!f.gh) { f.gh = group(scene); f.gh.b = group(f.gh); f.gh.b.rotation.order = 'YZX'; f.gh.b.add(ghostOf(f.M.g)); } return f.gh; }
// Vier Cessnas nebeneinander: jede spürt nur eine Wirkung
const FOUR = ['s', 't', 'p', 'g'], LANE = { s: -18, t: -6, p: 6, g: 18 }, QU = {};
function quad(f) { for (const k of FOUR) if (!QU[k]) { const g = group(scene); g.b = group(g); g.b.rotation.order = 'YZX'; const c = cloneOf(f.M.g); g.b.add(c); const p = c.getObjectByName('propeller'); g.prop = p && p.children[0]; QU[k] = g; } return QU; }
