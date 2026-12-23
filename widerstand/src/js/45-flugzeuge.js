// Echte Flugzeuge aus dem Repo im grossen Kanal (je beim ersten Gebrauch gebaut), Nase gegen den Wind (−x). Der A321neo ist ein verkleinertes Modell.
const ACG = group(BIG, [0, BIGY, 0]), ASC = { c172: 1, da42: 0.86, a321: 0.28 };
const calm = r => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.8; } });
const MAKE = {
  c172() { const A = makeC172(T), by = A.byId; A.root.rotation.z = 0; const vis = (id, v) => { const p = by[id]; if (p) (p.g || p).visible = v; }; return { g: A.root, by, spin: a => { A.propSpin.rotation.x = a; }, set: () => vis('wheel-fairings', S.spats) }; },
  da42() { const A = makeDA42(T); return { g: A.ROOT, by: A.byId, spin: A.spin, set: u => A.setGear(u, 0, 0) }; },
  a321() { const A = window.makeA321(T, renderer, {}); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; }); return { g: A.ROOT, by: A.byId || {}, spin: a => { if (A.fans) for (const f of A.fans) f.set(a * 0.8); }, set: (u, b) => A.pose({ gear: u, conf: 0, speedbrake: b }) }; },
};
/* Höhenkarten des Flugzeugs von oben, unten und der Seite: damit legt sich der Rauch an die echte Form an */
const DM = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uA: { value: V(0, 1, 0) }, uR: { value: new T.Vector2(-5, 5) } }, vertexShader: 'varying vec3 w; void main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n p = modelMatrix * p; w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'varying vec3 w; uniform vec3 uA; uniform vec2 uR; void main(){ float v = clamp((dot(w, uA) - uR.x) / (uR.y - uR.x), 0.0, 1.0) * 65535.0; float h = floor(v / 256.0); gl_FragColor = vec4(h / 255.0, floor(v - h * 256.0) / 255.0, 1.0, 1.0); }' });
const MN = 220;
function scan(g, B) {
  const rt = new T.WebGLRenderTarget(MN, MN, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), sc = new T.Scene(), par = g.parent, px = new Uint8Array(MN * MN * 4), out = {}, cc = new T.Color(), ca = renderer.getClearAlpha(), au = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate; renderer.getClearColor(cc); renderer.shadowMap.needsUpdate = false; const wr = new T.Group(); par.updateWorldMatrix(true, false); wr.matrixAutoUpdate = false; wr.matrix.copy(par.matrixWorld); sc.add(wr); wr.add(g); sc.overrideMaterial = DM; renderer.setClearColor(0, 0);
  for (const [k, ax, sg] of [['top', 'y', 1], ['bot', 'y', -1], ['side', 'z', 1]]) { const v = ax === 'y' ? 'z' : 'y', cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), w = B.max.x - B.min.x, h = B.max[v] - B.min[v], c = B.getCenter(V(0, 0, 0)); cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.position.copy(c); cam.position[ax] += sg * 50; cam.up.set(0, ax === 'y' ? 0 : 1, ax === 'y' ? -1 : 0); cam.lookAt(c); cam.updateProjectionMatrix(); DM.uniforms.uA.value.set(0, ax === 'y' ? 1 : 0, ax === 'z' ? 1 : 0); DM.uniforms.uR.value.set(B.min[ax] - 0.1, B.max[ax] + 0.1);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, MN, MN, px); const d = new Float32Array(MN * MN), a0 = B.min[ax] - 0.1, da = B.max[ax] - B.min[ax] + 0.2, right = V(1, 0, 0).applyQuaternion(cam.quaternion).x, upv = V(0, 1, 0).applyQuaternion(cam.quaternion)[v];
    for (let j = 0; j < MN; j++) for (let i = 0; i < MN; i++) { const q = (j * MN + i) * 4, I = right > 0 ? i : MN - 1 - i, K = upv > 0 ? j : MN - 1 - j; d[K * MN + I] = px[q + 3] > 100 ? a0 + (px[q] * 256 + px[q + 1]) / 65535 * da : NaN; } out[k] = (x, t) => { const i = Math.round((x - B.min.x) / w * MN - 0.5), j = Math.round((t - B.min[v]) / h * MN - 0.5); return i < 0 || j < 0 || i >= MN || j >= MN ? NaN : d[j * MN + i]; }; }
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = au; renderer.shadowMap.needsUpdate = nu || true; par.add(g); rt.dispose(); return out;
}
/* Orte der Pfeile und Wirbel je Flugzeug, als Anteile: siehe place() */
const FLEET = {};
function craft(id) {
  if (FLEET[id]) return FLEET[id]; let M; try { M = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; }
  const g = group(ACG), k = ASC[id], f = { id, g, M, k, skins: [] }; M.g.rotation.y = Math.PI; g.add(M.g); g.scale.setScalar(k); calm(M.g); M.g.traverse(o => { if (o.isMesh) { const m = [].concat(o.material); if (!m.some(q => q && q.transparent)) o.castShadow = true; } });
  M.set(id === 'a321' ? 0 : id === 'da42' ? 0 : 1, 0); ACG.updateMatrixWorld(true); const vb = o => { const b = new T.Box3(); o.traverseVisible(c => { if (c.isMesh && c.geometry) { if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld)); } }); return b; }; f.vb = vb;
  const B0 = vb(M.g), c = B0.getCenter(V(0, 0, 0)); M.g.position.set(-(c.x - BIG.position.x) / k, -(c.y - BIGY) / k, -c.z / k); ACG.updateMatrixWorld(true); f.box = vb(M.g); f.lbox = f.box.clone().translate(V(0, -BIGY, 0));   // Mitte des Flugzeugs in die Mitte des Strahls
  f.part = n => { const p = M.by[n]; if (!p) return null; const o = p.g || p; return vb(o).translate(V(0, -BIGY, 0)); };
  f.st = makeStrands(ACG, 0.011 * (id === 'a321' ? 0.75 : 1)); f.lines = strandsFor(f); f.st.set(f.lines, 2.2, 0.8); f.wk = []; f.ar = {}; return FLEET[id] = f;
}
// Rauchfaden legt sich als weiche Hülle über das Höhenprofil h(x); s: +1 darüber, −1 darunter
function drape(xs, h, y0, s, gap) {
  const n = xs.length, dx = xs[1] - xs[0], a = xs.map(h).map(v => isNaN(v) ? -1e9 : (v - y0) * s + gap), o = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < n; j++) if (a[j] > 0) { const d = (j - i) * dx; m = Math.max(m, a[j] - (d > 0 ? d * 0.55 + d * d * 0.05 : -d * 0.24)); } o[i] = m; }
  for (let q = 0; q < 10; q++) { for (let i = 1; i < n - 1; i++) o[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; if (q < 9) for (let i = 0; i < n; i++) if (a[i] > o[i]) o[i] = a[i]; } return Array.from(o, v => y0 + s * v);
}
function strandsFor(f) {
  const B = f.lbox, sc = scan(f.M.g, f.box.clone().translate(V(0, 0, 0))), oy = -BIGY, L = [], x0 = B.min.x - 2.6, x1 = B.max.x + 3.2, xs = Array.from({ length: 110 }, (_, i) => lerp(x0, x1, i / 109)), hs = B.max.z, gap = 0.05;
  const prof = (fn, t) => x => { let m = NaN; for (const e of [-0.05, 0, 0.05]) { const v = fn(x, t + e); if (!isNaN(v) && (isNaN(m) || (fn === sc.bot ? v < m : v > m))) m = v; } return m; };
  const mid = z => { let first = NaN; for (const x of xs) { const a = sc.top(x, z), b = sc.bot(x, z); if (!isNaN(a) && !isNaN(b)) { first = (a + b) / 2; break; } } return first; };
  for (let i = -8; i <= 8; i++) { const z = i / 8.4 * hs, m = mid(z); if (isNaN(m)) continue; const y0 = m + oy; L.push({ c: '#a9d3ff', a: 0.9, p: drape(xs, x => prof(sc.top, z)(x) + oy, y0, 1, gap).map((y, k) => V(xs[k], y, z)) }); if (i % 2 === 0 || Math.abs(i) < 3) L.push({ c: '#dbe9fb', a: 0.6, p: drape(xs, x => prof(sc.bot, z)(x) + oy, y0, -1, gap).map((y, k) => V(xs[k], y, z)) }); }
  return L;
}
/* ---------- Widerstandspfeile je Teil ---------- */
const PC = { wing: CC.form, fus: CC.form, nac: CC.form, tail: CC.form, gear: CC.fric, strut: CC.fric, cool: '#19b3c4', inter: CC.inter, sb: CC.fric, dirt: '#8a6d3b' };
// Lage der Pfeile im Bild (Mitte des Flugzeugs = 0, schon im Massstab des Modells): Hinterkante oder Ende des Teils
const two = (x, y, z) => [V(x, y, z), V(x, y, -z)];
const SPOTS = {
  c172: { wing: two(-0.5, 0.44, 3.5), fus: [V(1.7, -0.25, 0.42)], tail: [V(3.72, -0.17, 1.1)], gear: two(-0.8, -1.3, 1.28), strut: [V(-1.72, -0.28, 1.56)], cool: [V(-2.72, -1.0, 0.3)], inter: [V(-0.5, 0.4, 0.62)] },
  da42: { wing: two(-0.2, -0.16, 3.7), fus: [V(1.3, -0.12, 0.3)], nac: two(0.14, -0.4, 1.63), tail: [V(3.68, 0.78, 0.85)], gear: two(-0.92, -1.15, 1.3), cool: [V(-1.2, -0.72, 1.63)], inter: [V(-0.1, -0.5, 0.72)] },
  a321: { wing: two(0.78, -0.72, 3.2), fus: [V(3.4, -0.7, 0.5)], nac: two(-0.72, -1.2, 1.62), tail: [V(6.0, -0.26, 1.15)], gear: two(0.2, -1.6, 1.08), inter: [V(1.0, -0.95, 0.72)], sb: two(0.66, -0.55, 2.2) },
};
const NOSEG = { c172: -2.9, da42: -2.5, a321: -4.75 };
const ASCALE = { c172: 1.7, da42: 1.7, a321: 0.9 };                    // Länge des Flügelpfeils bei Normalfahrt
/* gleichwertige Platte: Quadrat mit Beiwert 1 und gleichem Widerstand */
const EQ = group(ACG), eqP = mesh(new T.BoxGeometry(0.03, 1, 1), mStd('#e0364b', { roughness: 0.45, emissive: '#e0364b', emissiveIntensity: 0.12 }), EQ), eqS = box(0.05, 1, 0.05, JM.post, EQ), eqW = makeWake(EQ, LOW ? 500 : 1100); eqP.castShadow = true;
const post = [box(0.18, 1, 0.1, JM.post, ACG), box(1.0, 0.12, 1.0, JM.post, ACG)];
const AP = { t: 0, gear: 0, sb: 0, id: '' };
function soil(f) { if (f.soil === S.dirt) return; f.soil = S.dirt; const done = new Set(); f.M.g.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (done.has(m) || !m.color || m.transparent) continue; done.add(m); if (!m._c) { m._c = m.color.clone(); m._r = m.roughness; } if (S.dirt) { m.color.copy(m._c).multiply(new T.Color(0.74, 0.66, 0.53)); if (m._r !== undefined) m.roughness = 0.95; } else { m.color.copy(m._c); if (m._r !== undefined) m.roughness = m._r; } } }); }
function placeAc(dt) {
  const f = craft(S.ac), id = S.ac, A = R.AC[id], B = f.lbox, k = f.k; for (const n in FLEET) { FLEET[n].g.visible = FLEET[n].st.visible = n === id; for (const w of FLEET[n].wk) w.visible = false; for (const a in FLEET[n].ar) FLEET[n].ar[a].forEach(q => { q.visible = false; }); }
  AP.t += dt; f.M.spin(AP.t * 14); const ga = id === 'c172' ? 1 : S.gear ? 1 : 0, sb = id === 'a321' && S.sb ? 1 : 0; if (!dt || AP.id !== id) { AP.gear = ga; AP.sb = sb; AP.id = id; } else { AP.gear += clamp(ga - AP.gear, -dt / 1.6, dt / 1.6); AP.sb += clamp(sb - AP.sb, -dt / 0.8, dt / 0.8); } const key = [AP.gear.toFixed(3), AP.sb.toFixed(3), S.spats].join(); if (f.key !== key) { f.key = key; f.M.set(AP.gear, AP.sb); shadows(); } soil(f); f.st.visible = S.smoke;
  const d = R.drag(id, S.kt, S), q0 = R.qOf(A.v * R.KT), sc = ASCALE[id] / (A.f.wing / 2 * q0), sp = f.sp || (f.sp = SPOTS[id]); for (const n in sp) { if (!f.ar[n]) f.ar[n] = sp[n].map(() => { const a = arrow(PC[n], 0.028); ACG.add(a); return a; }); const v = (d.p[n] || 0) * (n === 'gear' && id !== 'c172' ? AP.gear : 1), L = v * d.q * sc / sp[n].length; f.ar[n].forEach((a, i) => { a.set(sp[n][i], X1, Math.max(0.06, L)); a.visible = S.force && v > 0; a.userData.L = L; }); }
  // Wirbel hinter Fahrwerk, Streben, Klappen am Flügel, Ecken und Heck
  if (!f.wk.length) for (let i = 0; i < 8; i++) f.wk.push(makeWake(ACG, LOW ? 300 : 700)); const W2 = []; const s = sp; if (id === 'c172') { for (const p of s.gear) W2.push([p.clone().add(V(-0.1, 0.05, 0)), S.spats ? 0.16 : 0.34, 2.6, S.spats ? 0.35 : 0.8]); W2.push([V(NOSEG.c172, s.gear[0].y, 0), S.spats ? 0.15 : 0.3, 2.4, S.spats ? 0.35 : 0.75]); W2.push([s.cool[0], 0.2, 2.2, 0.4]); for (const z of [1, -1]) W2.push([V(s.inter[0].x - 0.2, s.inter[0].y, z * 0.6), 0.16, 2, 0.35]); }
  if (id !== 'c172' && AP.gear > 0.05) { for (const p of s.gear) W2.push([p.clone().add(V(-0.1, (1 - AP.gear) * 0.3 + 0.1, 0)), 0.42, 3.2, AP.gear * 0.9]); W2.push([V(NOSEG[id], s.gear[0].y + 0.1, 0), 0.3, 3, AP.gear * 0.75]); }
  if (id === 'a321' && AP.sb > 0.05) for (const p of s.sb) W2.push([p.clone().add(V(0, 0.06, 0)), 0.5, 3.4, AP.sb]); if (id !== 'c172') for (const z of [1, -1]) W2.push([V(s.inter[0].x - 0.1, s.inter[0].y + 0.05, z * s.inter[0].z), 0.13, 1.8, 0.3]);
  if (S.dirt) for (const z of [1, -1]) W2.push([V(s.wing[0].x - 0.1, s.wing[0].y, z * B.max.z * 0.55), 0.14, 1.8, 0.45, B.max.z * 0.5]);
  f.wk.forEach((w, i) => { const a = W2[i]; if (!a || !S.smoke) { w.visible = false; return; } w.set(a[0], V(0.12, a[1], a[4] || a[1] * 0.8), a[2], 0.075, 2.2, a[4] ? 0.12 : 0.8); w.str(a[3]); });
  // Stütze und Platte
  post.forEach(p => { p.visible = true; }); const yb = B.min.y + (id === 'c172' ? 0.35 : id === 'da42' ? 0.32 : 0.22) * (B.max.y - B.min.y), h = yb + BIGY; post[0].scale.y = h; post[0].position.set(lerp(B.min.x, B.max.x, id === 'a321' ? 0.52 : 0.4), yb - h / 2, 0); post[1].position.set(post[0].position.x, -BIGY + 0.06, 0);
  EQ.visible = S.eq; if (S.eq) { const a = Math.sqrt(d.f) * k, x = B.min.x + (B.max.x - B.min.x) * 0.3, z = B.max.z * 0.5, y = B.min.y - a / 2 - 0.35; EQ.position.set(x, y, z); eqP.scale.set(1, a, a); const l = y - a / 2 + BIGY; eqS.scale.y = l + a / 2; eqS.position.set(0.05, -(l + a / 2) / 2, 0); eqW.set(V(0.05, 0, 0), V(0.05, a, a), 3.4, 0.07, 2.2, 0.8); eqW.str(S.smoke ? 0.9 : 0); EQ.a = a; }
}
