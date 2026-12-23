// Flugzeuge aus dem Repo: du = A321neo, Cessna 172 oder F/A-18C (rosa Weg), der andere = 777-9, Cessna 172 oder A321neo (blauer Weg).
// Beim Fall «slow» ist der zweite A321neo der alte Plan, ganz in Grün. Im Blick aus dem Cockpit stimmt die Grösse, sonst sind sie vergrössert.
const COL = { own: '#ff4fa0', oth: '#46a6ff', plan: '#22c36b', rel: '#ffa726', white: '#ffffff', red: '#ff3b4a', ok: '#34d17c' };
const calm = (r, k) => r.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; o.raycast = () => {}; for (const m of o.material ? [].concat(o.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k; } });
function mid(R) { R.scale.setScalar(0.001); const g = new T.Group(); g.add(R); g.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); R.traverse(o => { if (o.isMesh && o.visible) b.union(q.setFromObject(o)); }); R.position.sub(b.getCenter(V(0, 0, 0))); return g; }
const MAKE = {
  c172() { const r = makeC172(T).root; r.rotation.z = 0;   // Farben für sRGB-Ausgabe zurückrechnen (diese Bühne gibt linear aus)
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? [].concat(o.material) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } }); return mid(r); },
  a321() { const A = window.makeA321(T, renderer, { srgb: false }); calm(A.ROOT, 0.45); A.pose({ gear: 0, conf: 0 }); return mid(A.ROOT); },
  b779() { const A = window.makeB7779(T, renderer, { srgb: false, low: true, spin: false }); calm(A.ROOT, 0.45); return mid(A.ROOT); },
  f18() { const H = window.makeFA18C(T, { srgb: false, low: COARSE }); calm(H.ROOT, 1); H.MAT.duct.color.multiplyScalar(0.16); ['g1', 'g2', 'missile', 'white'].forEach(m => H.MAT[m].color.multiplyScalar(0.8)); H.gear(0); H.surfaces({ lef: 0, tef: 0 }); H.ROOT.traverse(o => { o.userData = {}; }); return mid(H.ROOT); },
};
const SRC = {}, POOL = {};
function source(k) { if (!SRC[k]) try { SRC[k] = MAKE[k](); } catch (e) { console.error(k, e); fail('The aircraft could not be built. Please reload the page.'); SRC[k] = new T.Group(); } return SRC[k]; }
const GREEN = mStd('#17a85a', { roughness: 0.6, metalness: 0, envMapIntensity: 0.25, emissive: new T.Color('#05301a'), emissiveIntensity: 0.8 });
function plane(k, i, gr) {
  const id = k + i + (gr ? 'g' : ''); if (POOL[id]) return POOL[id]; const g = source(k).clone(true); if (gr) g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(() => GREEN) : GREEN; });
  const pr = g.getObjectByName('propeller'); g.userData.prop = pr ? pr.children[0] : null; g.visible = false; scene.add(g); return POOL[id] = g;
}
/* ---------- Gewitter: eine Volumenwolke (gemeinsam/volumenwolken.js; Dejan: Wolken nie aus Kugeln) ---------- */
const CB = group(scene); CB.visible = false; let cbDone = false;
function buildCb() {
  cbDone = true; const R = rng(4417), L = [], H = Y(40000), q = 1.55;
  for (let k = 0; k < 64; k++) { const u = k / 63, top = u > 0.8, a = R() * TAU, w = top ? 11 : 5.6 + 1.5 * Math.sin(u * 5), d = w * Math.sqrt(R()) * 0.75, r = (top ? 3.9 : 3.5) * (0.8 + 0.45 * R()); L.push([Math.cos(a) * d - (top ? 3 : u * 2), 1.7 + (H - 2.4) * (top ? 0.9 + 0.06 * R() : u * 1.08), Math.sin(a) * d, r, top ? 1.5 : r * 1.05, r, clamp(0.15 + 0.85 * u, 0, 1), 0]); }
  let W = null; try { W = makeVolumenWolke(T, L, { renderer, uniforms: { uOp: { value: 1 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, steps: COARSE ? 40 : 64, res: 64, density: 1.1, noise: 0.11 }); } catch (e) { console.warn(e); }
  if (!W) return; const m = W.mesh, inv = new T.Matrix4(), cp = V(0, 0, 0); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05); m.onBeforeRender = (r, s, cam) => { inv.copy(m.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.side = bb.containsPoint(cp) ? T.BackSide : T.FrontSide; }; m.renderOrder = 3; CB.add(m);
}
/* ---------- Lage und Grösse ---------- */
let AC = [null, null];
flHooks.push(F => { for (const k in POOL) POOL[k].visible = false; AC = [plane(F.own, 0), F.oth === 'cb' ? CB : plane(F.oth, 1, F.ghost)]; if (F.oth === 'cb' && !cbDone) buildCb(); });
const _m = new T.Matrix4(), hB = p => p.hv === undefined ? p.h : p.hv, pV = p => V(p.x, Y(hB(p)), p.z);
function placeAll(dt) {
  NOW = rel(FL, S.t); [FL.P, FL.Q].forEach((P, i) => {
    const g = AC[i], p = at(P, S.t); if (g === CB) { g.position.set(p.x, 0, p.z); return; }
    const q = at(P, Math.max(0, S.t - FL.T / 200)), ds = Math.hypot(p.x - q.x, p.z - q.z), gam = ds > 1e-5 ? Math.atan((hB(p) - hB(q)) * FTM / 1000 * EX / ds) / DEG : 0, pt = clamp(gam + 1.5, -14, 16) * DEG, h = p.trk * DEG, b = p.bank * DEG;
    const f = V(Math.sin(h) * Math.cos(pt), Math.sin(pt), -Math.cos(h) * Math.cos(pt)), hr = V(Math.cos(h), 0, Math.sin(h)), u0 = hr.clone().cross(f), r = hr.clone().multiplyScalar(Math.cos(b)).addScaledVector(u0, -Math.sin(b)), u = r.clone().cross(f);
    g.position.copy(pV(p)); g.quaternion.setFromRotationMatrix(_m.makeBasis(f, u, r)); if (g.userData.prop) g.userData.prop.rotation.x += dt * 34;
  });
}
const sizeK = i => { const t = TYPES[i ? FL.oth : FL.own]; return Math.max(t.len, t.span) / 1000; };
function scaleAll() {
  const eye = S.view === 'eye', ph = phone() ? 0.7 : 1; CB.visible = AC[1] === CB;
  AC.forEach((g, i) => { if (g === CB) return; g.visible = !(eye && !i); g.scale.setScalar(eye ? 1 : clamp(camera.position.distanceTo(g.position) * PX.k * (S.view === 'rel' ? 78 : 66) * ph / sizeK(i), 1, 6000)); });
}
