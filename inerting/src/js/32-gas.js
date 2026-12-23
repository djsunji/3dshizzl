// Farben dieses Modells, liegender Behälter mit Spiegel, Tropfen, Kugelhahn (aus wasser/); Gasteilchen, Flammenfront und Lichtbogen (neu).
const HPI = Math.PI / 2, KG = { o2: '#ff4a36', n2: '#3f8dff', vap: '#ffc21f', bleed: '#ff9a4a', cond: '#f2d28a', nea: '#4f9dff', oea: '#ff5a48', vent: '#dfe8f2', ram: '#8fd8ff' };
const JETA = fluid('#d9b24a', { roughness: 0.12 }), STEEL = castLook(mStd('#aeb6be', { metalness: 0.85, roughness: 0.33 }), 0.25), RUB = mStd('#23262b', { roughness: 0.85, metalness: 0 }), REDP = mStd('#c62228', { roughness: 0.36, metalness: 0.15 }), ALUM = castLook(mStd('#c3cbd2', { metalness: 0.75, roughness: 0.4 }), 0.25), PRIM = castLook(mStd('#8f9a55', { metalness: 0.15, roughness: 0.55 }), 0.4);
const surfM = m => new T.MeshPhysicalMaterial({ color: m.color.clone().lerp(lin('#ffffff'), 0.32), roughness: 0.08, metalness: 0, clearcoat: 1, envMapIntensity: 1.6, side: T.DoubleSide });
/* Kapselprofil für einen liegenden Behälter: halbe Länge a, Radius r, Bodentiefe e. Profil [r, x] um die Achse +x */
const capProf = (a, r, e) => { const p = []; for (let i = 0; i <= 14; i++) { const w = i / 14 * HPI; p.push([r * Math.sin(w), -a + e - e * Math.cos(w)]); } for (let i = 14; i >= 0; i--) { const w = i / 14 * HPI; p.push([r * Math.sin(w), a - e + e * Math.cos(w)]); } return p; };
const capR = (x, a, r, e) => { const d = Math.max(0, Math.abs(x) - (a - e)) / e; return d >= 1 ? 0 : r * Math.sqrt(1 - d * d); };
/* aufgeschnittener liegender Behälter mit Wand w; Füllung mit waagrechtem Spiegel. set(Anteil 0…1) */
function lyingTank(parent, pos, a, r, e, w, wall, liq) {
  const g = group(parent, pos), o = capProf(a + w, r + w, e + w), i = capProf(a, r, e); halfRev(g, o.concat(i.slice().reverse()), wall, [0, 0], 0, { crease: 50, seg: 56 });
  const m = liq.clone(); m.onBeforeCompile = liq.onBeforeCompile; m.customProgramCacheKey = liq.customProgramCacheKey; const pl = new T.Plane(V(0, -1, 0), 0); m.clippingPlanes = [pl]; const f = halfRev(g, capProf(a * 0.998, r * 0.996, e), m, [0, 0], 0, { cut: m, crease: 60, seg: 56 }); f.position.z = -0.012; f.traverse(q => { q.castShadow = false; });
  const N = 60, P = new Float32Array((N + 1) * 6), ix = [], G = new T.BufferGeometry(); for (let k = 0; k < N; k++) ix.push(2 * k, 2 * k + 2, 2 * k + 1, 2 * k + 1, 2 * k + 2, 2 * k + 3); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setIndex(ix); const nn = new Float32Array(P.length); for (let k = 1; k < nn.length; k += 3) nn[k] = 1; G.setAttribute('normal', new T.BufferAttribute(nn, 3)); const s = mesh(G, surfM(m), g); s.frustumCulled = false; s.receiveShadow = true;
  const U = { g, y: 0, set(v) { f.visible = s.visible = v > 0.004; const y = U.y = R.hCyl(v) * r * 0.996; pl.constant = g.getWorldPosition(v3).y + y; for (let k = 0; k <= N; k++) { const x = lerp(-a, a, k / N), q = capR(x, a, r, e), d = q > Math.abs(y) ? Math.sqrt(q * q - y * y) : 0; P.set([x, y, -0.012, x, y, -0.012 - d], k * 6); } G.attributes.position.needsUpdate = true; } }; U.set(0.5); return U;
}
/* Tropfen auf einem Weg, set2(Stärke) */
function drops(parent, pts, col, o) { o = o || {}; const f = flow(parent, pts.getPointAt ? pts : new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), Object.assign({ n: 26, size: 0.13, v: 4, rad: 0.05, col }, o)); f.v = 0; f.set2 = v => { f.on = v > 0.02; f.v = v > 0.02 ? 1 : 0; f.dens = clamp(v, 0, 1); }; return f; }
const arr = (parent, pts, col, o) => { const f = stream(parent, pts, Object.assign({ col, size: 0.17, per: 1.8, v: 2.4 }, o)); f.run = v => { f.on = v > 0.01; f.v = v; }; f.run(0); return f; };
/* Kugelhahn im Schnitt: Kugel mit Bohrung. set(0 zu … 1 offen) */
function ballValve(parent, pos, r, w, mat, key) { const g = group(parent, pos); g.rotation.z = (w || 0) * DEG; block(g, key, { boxes: [[-r * 2.1, -r * 1.75, r * 2.1, r * 1.75, r * 1.7]], bores: [[[-r * 3, 0], [r * 3, 0], r], [[-r * 1.36, 0], [r * 1.36, 0], r * 1.38]], h: 0.07, mat, screws: false }); const b = group(g), n = 24, B = r * 1.36, q = Math.asin(r / B); for (const k of [0, 1]) { const sh = new T.Shape(); for (let i = 0; i <= n; i++) { const a = q + (Math.PI - 2 * q) * i / n + (k ? Math.PI : 0); i ? sh.lineTo(B * Math.cos(a), B * Math.sin(a)) : sh.moveTo(B * Math.cos(a), B * Math.sin(a)); } sh.closePath(); shadow(mesh(new T.ExtrudeGeometry(sh, { depth: r * 1.0, bevelEnabled: false }), MATS.bolt, b, [0, 0, -r * 1.0 - 0.02])); } mesh(new T.CylinderGeometry(B * 0.98, B * 0.98, 0.05, 40), MATS.iron, b, [0, 0, -r - 0.05], [HPI, 0, 0]); g.set = v => { b.rotation.z = (1 - clamp(v, 0, 1)) * HPI; }; g.set(0); return g; }

/* ---------- Gasteilchen ---------- Rot Sauerstoff, blau Stickstoff, gelb Treibstoffdampf. where(u, v, w) → [x, y, z]; set(O2 %, Dampf 0…1, Dichte 0…1, t) */
const CG = [lin(KG.n2), lin(KG.o2), lin(KG.vap), lin('#9aa3ad')];
function gasMix(parent, n, r, seed) {
  const im = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), n), o = new T.Object3D(), rd = rng(seed || 515), P = []; for (let i = 0; i < n; i++) P.push([rd(), rd(), rd(), rd() * TAU, 0.5 + rd() * 0.8, (i * 0.6180339 + 0.37) % 1, (i * 0.7548776 + 0.11) % 1]);
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.frustumCulled = false; parent.add(im); const w01 = (a, b) => { const x = ((a + b) % 2 + 2) % 2; return x > 1 ? 2 - x : x; };
  return { im, set(where, o2, vap, dens, t, burnt) { const fv = 0.16 * vap, fo = o2 / 100 * (1 - fv); P.forEach((p, i) => { const u = w01(p[0], 0.05 * Math.sin(p[3] + t * p[4]) + 0.03 * Math.sin(p[3] * 3 + t * p[4] * 2.3)), v = w01(p[1], 0.07 * Math.sin(p[3] * 2 + t * p[4] * 1.3)), w = w01(p[2], 0.06 * Math.cos(p[3] + t * p[4] * 1.1)), q = where(u, v, w, i), on = q && p[6] < dens; o.position.set(...(q || [0, 0, 0])); const k = p[5] < fv ? 2 : p[5] < fv + fo ? 1 : 0; o.scale.setScalar(on ? k === 2 ? 1.5 : k === 1 ? 1.15 : 0.85 : 1e-4); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, CG[burnt && k ? 3 : k]); }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } };
}

/* ---------- Flammenfront ---------- echtes Volumen: die Front läuft vom Funken aus durch den Raum. c Mitte, d Grösse des Kastens,
   ig Ort des Funkens (vom Mittelpunkt aus), o.rad: runder Raum um eine Achse entlang x bei z = o.az. set(Front 0…1, Stärke) */
const BURNS = [];
function burn(parent, c, d, ig, o) {
  o = o || {}; const far = Math.hypot(Math.abs(ig[0]) + d[0] / 2, Math.abs(ig[1]) + d[1] / 2, Math.abs(ig[2]) + d[2] / 2);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: o.test !== false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, toneMapped: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uR: { value: 0 }, uI: { value: V(...ig) }, uD: { value: V(...d) }, uCam: { value: V(0, 0, 0) }, uQ: { value: new T.Vector3(o.rad || 0, o.az || 0, o.end || 0) }, uF: { value: o.f || 1.1 }, uLv: { value: -1e3 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uA, uR, uF, uLv; uniform vec3 uI, uD, uCam, uQ; varying vec3 vP;
float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return vn(p) * 0.5 + vn(p * 2.1 + 7.3) * 0.3 + vn(p * 4.4 + 3.1) * 0.2; }
void main(){ vec3 rd = normalize(vP - uCam), iv = 1.0 / rd, a = (-0.5 - uCam) * iv, b = (0.5 - uCam) * iv; vec3 lo = min(a, b), hi = max(a, b); float t0 = max(0.0, max(lo.x, max(lo.y, lo.z))), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0 || uA < 0.01) discard;
  const int N = 34; float st = (t1 - t0) / float(N), t = t0 + st * h3(vec3(gl_FragCoord.xy, 1.0)), ws = st * length(rd * uD); vec3 col = vec3(0.0); float al = 0.0;
  for (int i = 0; i < N; i++) { vec3 p = uCam + rd * t, w = p * uD; vec3 q = w * uF + vec3(uT * 0.7, -uT * 1.6, uT * 0.5); float n = fb(q), dist = length(w - uI), fr = uR * (0.86 + 0.28 * n);
      float ins = smoothstep(0.0, 0.5, fr - dist), shell = exp(-max(0.0, fr - dist) * 0.55); vec3 e = (0.5 - abs(p)) * uD; float ed = smoothstep(0.0, 0.12, min(e.x, e.y)) * smoothstep(-0.05, 0.12, w.y - uLv);
      if (uQ.x > 0.0) { float dx = max(0.0, abs(w.x) - uQ.z); ed *= 1.0 - smoothstep(uQ.x - 0.2, uQ.x, length(vec3(dx * 1.6, w.y, w.z - uQ.y))); }
      float dn = ins * ed * clamp(0.25 + (n - 0.36) * 2.6, 0.0, 1.0), hot = dn * (0.45 + 0.75 * shell);
      if (dn > 0.01) { vec3 c = mix(vec3(0.62, 0.08, 0.01), vec3(1.0, 0.4, 0.05), smoothstep(0.08, 0.4, hot)); c = mix(c, vec3(1.0, 0.88, 0.5), smoothstep(0.45, 0.95, hot)); float k = 1.0 - exp(-dn * 1.7 * ws * uA); col += (1.0 - al) * k * c * 1.15; al += (1.0 - al) * k; if (al > 0.97) break; } t += st; }
  gl_FragColor = vec4(col, al); }` });
  const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); b.scale.set(...d); b.position.set(...c); b.renderOrder = 7; b.frustumCulled = false; b.visible = false; parent.add(b);
  const O = { b, m, set(f, a) { b.visible = a > 0.012 && f > 0.001; m.uniforms.uR.value = f * far * 1.15 + 0.15; m.uniforms.uA.value = a; }, level(y) { m.uniforms.uLv.value = y; } }; BURNS.push(O); return O;
}
function stepBurns(t) { for (const v of BURNS) { if (!v.b.visible || !shownUp(v.b)) continue; v.b.updateWorldMatrix(true, false); _im.copy(v.b.matrixWorld).invert(); v.m.uniforms.uCam.value.copy(camera.position).applyMatrix4(_im); v.m.uniforms.uT.value = t; } }

/* ---------- Funke ---------- gezackte Linie von a nach b mit Lichtschein. set(an) */
const GLOWT = (function () { const c = canvasTex(128, 128), g = c.g.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(190,220,255,.75)'); g.addColorStop(0.5, 'rgba(90,150,255,.22)'); g.addColorStop(1, 'rgba(60,120,255,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 128, 128); c.t.needsUpdate = true; return c.t; })();
function spark(parent, a, b, w, size) {
  const g = group(parent), N = 9, seg = Array.from({ length: N }, () => mesh(new T.CylinderGeometry(w, w, 1, 6), new T.MeshBasicMaterial({ color: 0xeaf4ff, toneMapped: false }), g)), s = new T.Sprite(new T.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); g.add(s); const A = V(...a), B2 = V(...b), up = V(0, 1, 0), L = A.distanceTo(B2); s.position.copy(A).lerp(B2, 0.5).add(V(0, 0, 0.15)); g.visible = false; let n = 0;
  g.set = v => { g.visible = v > 0; if (!v) return; if (n++ % 3) return; let p = A.clone(); for (let i = 0; i < N; i++) { const q = A.clone().lerp(B2, (i + 1) / N); if (i < N - 1) q.add(V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(L * 0.3)); const d = q.clone().sub(p), l = d.length(); seg[i].position.copy(p).addScaledVector(d, 0.5); seg[i].scale.set(1, l, 1); seg[i].quaternion.setFromUnitVectors(up, d.divideScalar(l || 1)); p = q; } s.scale.setScalar((size || 1.6) * (0.75 + 0.5 * Math.random())); }; return g;
}
/* heisse Luft: Farbe eines Rohres mit der Temperatur */
const heatCol = T1 => fC.copy(lin('#8fc4ff')).lerp(lin('#ff7a2a'), clamp((T1 - 40) / 140, 0, 1));
