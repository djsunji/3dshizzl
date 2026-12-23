// Echte Muster aus ihren Seiten: A321neo (eigenes Flugzeug und Nachbar), 777-9, Dash 8-400, Cessna 172. Jede Gruppe hat die Nase nach +x und
// die Räder auf y = 0. Ursprung wie im A321-Modell (x = 21 − Station), bei der 777-9 das Hauptfahrwerk.
let E;
try { E = window.makeA321(T, renderer, { low: TOUCH, spin: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const tidy = r => r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind === 'beam') o.visible = false; if (o.isMesh) { o.raycast = () => {}; o.castShadow = !(o.material && o.material.transparent); o.receiveShadow = true; } });
E.pose({ gear: 1, conf: 0 }); tidy(E.ROOT);
const ACF = group(scene); ACF.add(E.ROOT); ACF.updateMatrixWorld(true);
// Bugrad drehbar machen: alles am Bugfahrwerk kommt in einen Halter auf der Lenkachse
const STEER = (() => { const inn = E.ANIM.gearN.inner, h = new T.Group(), p = inn.worldToLocal(V(PB.NX, 0, 0)); h.position.copy(p); inn.add(h); inn.updateMatrixWorld(true); inn.children.slice().forEach(c => { if (c !== h) h.attach(c); }); return h; })();
// Zusammenstossleuchten: oben und unten am Rumpf
const beacon = (par, L) => { const g = group(par); g.sp = L.map(p => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: new T.Color(1.5, 0.10, 0.05), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.position.set(...p); s.scale.setScalar(2.6); g.add(s); mesh(new T.CylinderGeometry(0.09, 0.12, 0.16, 14), mStd('#d9202c', { emissive: '#ff2a1a', emissiveIntensity: 0.5 }), g, [p[0], p[1] - Math.sign(p[1] - 3) * 0.16, p[2]]); return s; }); return g; };
const setBeacon = (b, on, now) => { const u = (now % 1.1) / 1.1, f = on ? (u < 0.12 ? 1 : u < 0.3 ? Math.exp(-(u - 0.12) * 18) : 0) : 0; b.sp.forEach(s => { s.visible = f > 0.03; s.scale.setScalar(1.4 + 2.6 * f); s.material.opacity = f; }); };
const BEA = beacon(ACF, [[1, 6.12, 0], [1, 1.42, 0]]);
// Nachbar an Stand 14: gleiche Geometrien, eigenes Bugrad
const NB = group(scene); { const keep = []; E.ROOT.traverse(o => { keep.push([o, o.userData]); o.userData = {}; }); const c = E.ROOT.clone(true); keep.forEach(([o, u]) => { o.userData = u; }); c.traverse(o => { o.raycast = () => {}; }); NB.add(c); }
const BEA2 = beacon(NB, [[1, 6.12, 0], [1, 1.42, 0]]);
// Lage aus dem Rechenkern: p.x, p.z ist das Hauptfahrwerk
const setPose = (g, p, mx) => { g.position.set(p.x - mx * Math.cos(p.a), 0, p.z + mx * Math.sin(p.a)); g.rotation.y = p.a; };
const steer = d => { STEER.rotation.y = -d * DEG; };
/* ---------- Grössere und kleinere Muster, erst beim ersten Gebrauch gebaut ---------- */
const BIG = {};
function craft(k) {
  if (BIG[k]) return BIG[k]; const out = group(scene); let r, A = null;
  try { if (k === 'b777') { A = window.makeB7779(T, renderer, { low: true, spin: false }); if (A.poseGear) A.poseGear(1); r = A.ROOT; } if (k === 'dash') { A = window.makeDash8(T, renderer, { low: true, spin: false }); if (A.poseGear) A.poseGear(1); r = A.ROOT; } if (k === 'c172') { A = makeC172(T); r = A.root; } } catch (e) { console.error('Flugzeug ' + k, e); r = new T.Group(); }
  // Dash 8: die Haut hat Türausschnitte, die Türblätter gehören zur Kabine und fehlen im Auszug. Gewölbte Bleche schliessen sie
  if (k === 'dash' && A) for (const [x, l, r0, r1, y] of [[5.01, 1.0, 1.31, 1.31, 0], [21.77, 0.9, 1.29, 1.27, 0.02], [23.65, 1.6, 1.24, 1.05, 0.12]]) for (const s of x > 23 ? [0] : [0, Math.PI]) mesh(new T.CylinderGeometry(r0, r1, l, 20, 1, true, s - 0.68, 1.36), mStd('#f2f4f7', { roughness: 0.4, side: T.DoubleSide }), A.root, [x, y, 0], [0, 0, Math.PI / 2]);
  tidy(r); out.add(r); out.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); r.traverseVisible(o => { if (o.isMesh && o.geometry && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(q.min.x)) b.union(q); } });
  const nose = { b777: PB.AC.b777.nose, dash: 16, c172: 2.9 }[k]; if (!b.isEmpty()) { r.position.x += nose - b.max.x; r.position.y -= b.min.y; r.position.z -= (b.min.z + b.max.z) / 2; } out.A = A; if (k === 'b777') out.bea = beacon(out, [[6, 8.75, 0], [6, 1.9, 0]]); if (k === 'dash') out.bea = beacon(out, [[2, 4.75, 0], [2, 0.95, 0]]); out.box = b; return BIG[k] = out;
}
let fanA = [0, 0]; function fans(r, dt) { r.forEach((v, i) => { fanA[i] += Math.min(0.17, dt * 15 * v); if (E.fans[i]) E.fans[i].set(E.fans[i].left === (i === 0) ? fanA[i] : fanA[1 - i]); }); }
