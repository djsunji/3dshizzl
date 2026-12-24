// Airbus A350-900 aus dem eigenen Ordner, dazu die Flügeltanks mit Treibstoff, dessen Farbe die Temperatur zeigt.
const PL = {};
function sicht(o) { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }
function plane() {
  if (PL.g) return PL; const g = PL.g = new T.Group();
  try {
    const A = PL.A = window.makeA359(T, renderer, { srgb: false }); g.add(A.ROOT); A.poseGear(1); A.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); A.ROOT.updateMatrixWorld(true);
    const box = new T.Box3(), b1 = new T.Box3(); A.ROOT.traverse(o => { if (o.isMesh && sicht(o)) b1.expandByObject(o); }); PL.wheel = b1.min.y; A.poseGear(0); A.ROOT.updateMatrixWorld(true); A.ROOT.traverse(o => { if (o.isMesh && sicht(o)) box.expandByObject(o); });
    PL.len = box.max.x - box.min.x; PL.cx = (box.min.x + box.max.x) / 2; A.ROOT.position.x = -PL.cx;
    const env = t => A.ROOT.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); if (envRT) env(envRT.texture);
    PL.gear = 0;
  } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
  return PL;
}
const setGear = k => { if (PL.gear !== k) { PL.gear = k; PL.A.poseGear(k); } };
let fanA = 0; function spinFans(dt, k) { fanA += dt * 9 * k; if (k) PL.A.spin(fanA); }
// nur die grossen Teile, zu einem Netz verschmolzen: Geisterflugzeug im Anflug, Hülle für den Glasflügel
let GG = null; function glassGeo() {
  if (GG) return GG; const p = plane(), P = [], N = [], v = V(0, 0, 0), nm = new T.Matrix3(), inv = new T.Matrix4(), mw = new T.Matrix4(); p.g.updateMatrixWorld(true); inv.copy(p.g.matrixWorld).invert();
  p.A.ROOT.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !sicht(o) || !o.geometry.attributes.normal) return; o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 2.6) return; const M = Array.isArray(o.material) ? o.material[0] : o.material; if (M.userData.tank || M.transparent && M.opacity < 0.9) return; const a = o.geometry.attributes.position, n = o.geometry.attributes.normal;
    mw.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mw); const ix = o.geometry.index, c = ix ? ix.count : a.count; for (let i = 0; i < c; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(a, j).applyMatrix4(mw); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); } });
  GG = new T.BufferGeometry(); GG.setAttribute('position', new T.Float32BufferAttribute(P, 3)); GG.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return GG;
}
const glassMat = (c, op) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new T.Color(c) }, uO: { value: op } }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec3 vN, vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(mix(uC, vec3(1.0), f * 0.35), uO * (0.22 + 0.78 * pow(f, 1.6))); }' });

/* ---------- Tanks ---------- */
// Farbskala der Treibstofftemperatur (°C): warm orange, dann grün, blau, violett; weiss = Wachs
const TCOL = [[15, '#ff8a2a'], [0, '#ffd23c'], [-12, '#5fd66a'], [-24, '#22b8d8'], [-34, '#2f74ff'], [-42, '#7a3cf0'], [-50, '#d42bd0']], _tc = TCOL.map(([t, c]) => [t, new T.Color(c)]);
function tcol(t, out) { out = out || new T.Color(); let i = 1; while (i < _tc.length - 1 && _tc[i][0] > t) i++; const a = _tc[i - 1], b = _tc[i]; return out.copy(a[1]).lerp(b[1], clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); }
const TCOL_GL = 'vec3 tcol(float t){ ' + _tc.slice(1).reduce((s, [t, c], i) => s + `c = mix(c, vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)}), clamp((${_tc[i][0].toFixed(1)} - t) / ${(_tc[i][0] - t).toFixed(1)}, 0.0, 1.0)); `, `vec3 c = vec3(${_tc[0][1].r.toFixed(3)}, ${_tc[0][1].g.toFixed(3)}, ${_tc[0][1].b.toFixed(3)}); `) + 'return c; }';
const TKU = { uOut: { value: 10 }, uMain: { value: 12 }, uFp: { value: -47 }, uT: { value: 0 }, uA: { value: 1 } }, TK = [];
// Tankvolumen aus dem Flügelprofil: s = Abstand von der Mitte, f = Lage in der Flügeltiefe. Der Füllstand senkt im Shader die Oberseite ab.
function tankGeo(W, s0, s1, sg, n) {
  const F0 = 0.15, F1 = 0.62, nf = 14, pos = [], rel = [], bot = [], ix = [], prof = f => 5 * (0.2969 * Math.sqrt(f) - 0.126 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1015 * f * f * f * f), ring = 2 * (nf + 1);
  for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), le = W.le(s), c = W.ch(s), t = W.tc(s) * c * 0.84, y = W.yr(s); for (const top of [0, 1]) for (let k = 0; k <= nf; k++) { const f = lerp(F0, F1, k / nf), h = prof(f) * t; pos.push(-(le + f * c), y + (top ? h : -h), -sg * s); bot.push(y - h, y + h); rel.push(s, top, f); } }
  const q = (a, b, c, d) => ix.push(a, b, c, b, d, c); for (let i = 0; i < n; i++) { const a = i * ring, b = a + ring; for (let k = 0; k < nf; k++) { q(a + k, b + k, a + k + 1, b + k + 1); q(a + nf + 1 + k, b + nf + 1 + k, a + nf + 2 + k, b + nf + 2 + k); } q(a, b, a + nf + 1, b + nf + 1); q(a + nf, b + nf, a + 2 * nf + 1, b + 2 * nf + 1); } for (const a of [0, n * ring]) for (let k = 0; k < nf; k++) q(a + k, a + k + 1, a + nf + 1 + k, a + nf + 2 + k);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aR', new T.Float32BufferAttribute(rel, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(bot, 2)); g.setIndex(ix); return g;
}
function buildTanks() {
  const p = plane(), W = p.A.W, g = PL.tanks = group(p.A.ROOT), mk = (geo, sh) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: Object.assign({ uLev: { value: 1 } }, TKU),
    vertexShader: 'attribute vec3 aR; attribute vec2 aB; uniform float uLev; varying vec3 vR, vP; varying float vH; void main(){ vec3 p = position; float y = min(p.y, mix(aB.x, aB.y, uLev)); vH = (y - aB.x) / max(aB.y - aB.x, 0.01); p.y = y; vR = aR; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: TCOL_GL + `uniform float uOut, uMain, uFp, uT, uA, uLev; varying vec3 vR, vP; varying float vH;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
float vz(vec2 p){ vec2 i = floor(p), f = p - i; float d = 9.0; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 q = vec2(float(a), float(b)); d = min(d, length(q + vec2(h2(i + q), h2(i + q + 9.0)) - f)); } return d; }
void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float aus = smoothstep(15.0, 22.0, vR.x), t = mix(uMain, uOut, aus) - 2.0 * (1.0 - vH) + 1.0; vec3 c = tcol(t) * (0.78 + 0.30 * abs(n.y) + 0.12 * vH);
  float w = smoothstep(uFp + 1.5, uFp - 2.5, t); if (w > 0.0) { float v = vz(vP.xz * 3.2), k = smoothstep(0.42, 0.10, v) ; c = mix(c, vec3(0.97, 0.98, 1.0), w * (0.35 + 0.6 * k)); }
  if (uLev < 0.012) discard; gl_FragColor = vec4(c, uA); }` })); m.material.userData.tank = 1; m.renderOrder = sh || 2; g.add(m); return m; };
  TK.length = 0; for (const sg of [1, -1]) TK.push(mk(tankGeo(W, 5.6, 26.2, sg, 40))); TK.cen = []; for (const sg of [1, -1]) TK.cen.push(mk(tankGeo(W, 0.02, 5.4, sg, 10)));
  // Leitung vom Tank zum Triebwerk mit Pumpe und Sieb
  PL.pipe = flowTubes(5, 1.2); const L = []; for (const sg of [1, -1]) { const y = W.yr(8.6), x0 = -(W.le(8.6) + 0.3 * W.ch(8.6)), z0 = -sg * 8.6, z1 = -sg * 10.5; L.push({ p: new T.CatmullRomCurve3([V(x0, y - 0.3, z0), V(x0 + 1.8, y - 0.35, z0), V(-(W.le(10.5) + 0.2), y - 0.6, z1), V(-(W.le(10.5) - 2.6), y - 1.6, z1)]).getPoints(24), c: '#ffffff', dash: 4 }); PL.pump = V(x0, y - 0.3, z0); } tubeGeo(L, PL.pipe.geometry); g.add(PL.pipe);
  // Flügel, Rumpf und Vorfeldteile durchsichtig schalten: eigene Kopien der Werkstoffe
  const XR = PL.xr = [];
  p.A.comps.forEach(q => { const id = q.id, k = /^(fluegel|spitze|vorfluegel|klappen|querruder|spoiler)$/.test(id) ? 0.17 : id === 'verkleidung' ? 0.2 : 0; if (!k) return; q.g.traverse(o => { if (o.isMesh) { const m0 = o.material, cp = m => { const n = m.clone(); n.transparent = true; n.opacity = k; n.depthWrite = false; if (n.envMapIntensity !== undefined) n.envMapIntensity = 0.7; return n; }; const m1 = Array.isArray(m0) ? m0.map(cp) : cp(m0); XR.push([o, m0, m1]); } }); }); const env = t => XR.forEach(x => [].concat(x[2]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } })); envHooks.push(env); if (envRT) env(envRT.texture);
}
let xrOn = false; function xray(on) { if (on === xrOn || !PL.xr) return; xrOn = on; PL.xr.forEach(([o, a, b]) => { o.material = on ? b : a; o.renderOrder = on ? 4 : 0; }); PL.tanks.visible = on; const G = PL.A.byId; G.hauptfahrwerk.g.visible = !on; G.fluegelstruktur.g.visible = false; }
function setTanks(f) {   // f: Zustand aus fuelRun: erst leert sich der mittlere Tank, dann die Flügel
  TKU.uOut.value = f.out; TKU.uMain.value = f.main; const L = f.fr * 0.72 + 0.04, wing = clamp(L / 0.55, 0, 1), cen = clamp((L - 0.55) / 0.3, 0, 1); TK.forEach(m => { m.material.uniforms.uLev.value = 0.06 + 0.92 * wing; }); TK.cen.forEach(m => { m.material.uniforms.uLev.value = cen; m.visible = cen > 0.01; }); return { wing, cen };
}
