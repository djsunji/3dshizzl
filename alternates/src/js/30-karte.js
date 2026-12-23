// Europa als Tischplatte mit echtem Relief (karte.webp und 06-hoehen.js aus flugplan/, wie in treibstoffplanung/). Über jedem Flugplatz steht ein Glas:
// die Wolke darin hängt auf der vorhergesagten Untergrenze, der blaue Ring zeigt die nötige. Wolke über dem Ring = genug.
const tU = { uT: { value: 0 } };
const MAPG = new T.Group(); scene.add(MAPG);
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon));
const P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat));
const mapTexture = new T.TextureLoader().load('/*KARTE*/', () => { dirty = true; });
mapTexture.encoding = T.sRGBEncoding; mapTexture.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapTexture, roughness: 0.95, metalness: 0 }), sideMat = mStd('#24364f', { roughness: 0.6 });
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v;
    if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new T.Mesh(g, landMat); m.receiveShadow = true; MAPG.add(m);
}
const shTex = (() => { const t = canvasTex(256, 256), g = t.g, d = g.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = Math.abs(i - 128) / 128, v = Math.abs(j - 128) / 128, k = (1 - smooth(u, 0.35, 0.98)) * (1 - smooth(v, 0.35, 0.98)), n = (j * 256 + i) * 4; d.data[n] = d.data[n + 1] = d.data[n + 2] = 255 * k; d.data[n + 3] = 255; } g.putImageData(d, 0, 0); t.t.encoding = T.LinearEncoding; t.t.needsUpdate = true; return t.t; })();
const plateSh = [];
function plateFor(grp, w, h, cx, cz) {
  const b = new T.Mesh(new T.BoxGeometry(w, 0.45, h), sideMat); b.position.set(cx, -0.232, cz); grp.add(b);
  const s = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.6), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.35, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(cx + 0.6, -0.9, cz + 1); grp.add(s); plateSh.push(s.material);
}
plateFor(MAPG, MW, MH, MCX, MCZ);
themeHooks.push(d => { landMat.color.set(d ? '#7f8ba6' : '#ffffff'); landMat.color.convertSRGBToLinear(); sideMat.color.copy(lin(d ? '#121c30' : '#33475f')); plateSh.forEach(m => { m.opacity = d ? 0.3 : 0.18; }); });

/* ---------- Flughäfen ---------- */
function pin(grp, p, y, c) {
  const g = new T.Group(); g.position.copy(p).setY(y); grp.add(g);
  const st = new T.Mesh(new T.CylinderGeometry(0.02, 0.028, 0.32, 10), mStd('#1d2533')); st.position.y = 0.16; g.add(st);
  const m = mStd(c, { emissive: lin(c), emissiveIntensity: 0.35 }), hd = new T.Mesh(new T.OctahedronGeometry(0.095, 2), m); hd.position.y = 0.36; hd.castShadow = true; g.add(hd);
  const rm = new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }), ring = new T.Mesh(new T.RingGeometry(0.17, 0.2, 48), rm); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  return { g, col(k) { m.color.copy(lin(k)); m.emissive.copy(lin(k)); rm.color.copy(lin(k)); }, top: () => g.position.clone().add(V(0, 0.5, 0)) };
}
/* ---------- Wege als Röhren mit Vorhang ---------- */
function tubeMat(col) { return new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 }, uT: tU.uT, uFl: { value: 0 } }, transparent: true,
  vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA, uT, uFl; varying float vU; void main(){ vec3 c = mix(uC, vec3(1.0), uFl * 0.55 * smoothstep(0.86, 1.0, sin(vU * 60.0 - uT * 5.0))); gl_FragColor = linearToOutputTexel(vec4(c, uA)); }' }); }
function makePath(grp, pts, col, ground, r) {
  const g = new T.Group(), cu = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = pts.length * 3, m = tubeMat(col); const tube = new T.Mesh(new T.TubeGeometry(cu, n, r || 0.034, 8, false), m); tube.renderOrder = 6; g.add(tube);
  let cm = null;
  if (ground) { const pos = [], h = [], idx = []; pts.forEach((p, i) => { const y0 = ground(p) + 0.01; pos.push(p.x, Math.min(y0, p.y), p.z, p.x, p.y, p.z); h.push(0, 1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('h', new T.Float32BufferAttribute(h, 1)); cg.setIndex(idx);
    cm = new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 } }, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'attribute float h; varying float vH; void main(){ vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vH; void main(){ gl_FragColor = linearToOutputTexel(vec4(uC, uA * (0.04 + 0.28 * vH * vH))); }' });
    const c = new T.Mesh(cg, cm); c.renderOrder = 5; g.add(c); }
  grp.add(g); return { g, a(v, fl) { m.uniforms.uA.value = v; m.uniforms.uFl.value = fl || 0; if (cm) cm.uniforms.uA.value = v; } };
}
const euG = p => gY(LAT0 - p.z / KZ, LON0 + p.x / KX);
/* ---------- Flugzeug und Wege ---------- */
const flOn = d => d < 110 ? 360 * smooth(d, -40, 112) : d > D - 125 ? 360 * smooth(D - d, -8, 125) : 360;
const mainPts = []; for (let i = 0; i <= 90; i++) { const d = D * i / 90, q = posAt(d); mainPts.push(P3(q[0], q[1], Math.max(3, flOn(d)))); }
const MAIN = makePath(MAPG, mainPts, '#2f7de1', euG);
const altPt = (k, u) => { const a = AD.LEMD, b = AD[k]; return P3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.max(3, 190 * Math.sin(Math.PI * u) ** 0.8)); };
const ALTP = {}; ALTS.forEach(k => { ALTP[k] = makePath(MAPG, Array.from({ length: 31 }, (_, i) => altPt(k, i / 30)), '#f97316', euG); });
const TOPT = {}; TOK.forEach(k => { const a = AD.LSZH, b = AD[k]; TOPT[k] = makePath(MAPG, Array.from({ length: 21 }, (_, i) => { const u = i / 20; return P3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.max(3, 120 * Math.sin(Math.PI * u))); }), '#16a34a', euG, 0.026); });

/* ---------- Gläser mit Wetter ---------- */
const JY = ft => Math.min(ft, 3000) / 1000 * 0.42, JR = 0.38, JH = JY(3000) + 0.3;
const JARS = {}, PIN = {}, PLACES = Object.keys(AD);
const JCU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() } };
const soft = m => { m.fragmentShader = m.fragmentShader.replace('vec3(0.58, 0.63, 0.73)', 'vec3(0.74, 0.79, 0.87)').replace('(0.4 + 0.55 * sun + 0.18 * ms)', '(0.56 + 0.36 * sun + 0.16 * ms)').replace('max(s, 0.05) * 1.3', 'max(s, 0.05) * 0.95'); };
const COARSE = matchMedia('(pointer: coarse)').matches;
// Steckt die Kamera im Kasten der Wolke, werden die Rückseiten gezeichnet, sonst fehlt sie von innen
const inv4 = new T.Matrix4(), cpV = V(0, 0, 0);
const innen = m => { m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.03); return (r, sc, cam) => { inv4.copy(m.matrixWorld).invert(); cpV.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv4); m.material.side = bb.containsPoint(cpV) ? T.BackSide : T.FrontSide; }; };
function volume(L, U, o) { let v = null; try { v = makeVolumenWolke(T, L, Object.assign({ renderer, uniforms: U, steps: COARSE ? 32 : 52, res: 48 }, o)); } catch (e) { console.warn(e); } if (v) { soft(v.material); v.mesh.raycast = () => {}; v.mesh.renderOrder = 7; } return v; }
const rndS = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const jarCloud = (() => { const R = rndS(77), L = []; for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 0.27 * Math.sqrt(R()), r = 0.07 + R() * 0.07; L.push([Math.cos(a) * d, 0.07 + R() * 0.12, Math.sin(a) * d, r * 1.25, r * 0.75, r * 1.25, 0.35 + R() * 0.5, 0]); } return volume(L, JCU, { density: 34, noise: 6 }); })();
const jarFog = (() => { const R = rndS(31), L = []; for (let i = 0; i < 30; i++) { const a = R() * TAU, d = 0.27 * Math.sqrt(R()), r = 0.08 + R() * 0.05; L.push([Math.cos(a) * d, 0.06 + R() * 0.16, Math.sin(a) * d, r * 1.3, r, r * 1.3, 0.5 + R() * 0.3, 0]); } return volume(L, JCU, { density: 12, noise: 5 }); })();
const jarGlass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, roughness: 0.05, metalness: 0, side: T.DoubleSide, depthWrite: false });
PLACES.forEach(k => {
  const a = AD[k], y = gY(a[0], a[1]); PIN[k] = pin(MAPG, V(mx(a[1]), 0, mz(a[0])), y, '#8b98a8');
  const g = new T.Group(); g.position.set(mx(a[1]), y + 0.03, mz(a[0])); MAPG.add(g);
  const cyl = new T.Mesh(new T.CylinderGeometry(JR, JR, JH, 48, 1, true), jarGlass); cyl.position.y = JH / 2; cyl.renderOrder = 9; g.add(cyl);
  const rimM = mStd('#cfe0f2', { transparent: true, opacity: 0.8 }); [0.01, JH].forEach(h => { const r = new T.Mesh(new T.TorusGeometry(JR, 0.009, 8, 64), rimM); r.rotation.x = Math.PI / 2; r.position.y = h; g.add(r); });
  const base = new T.Mesh(new T.CylinderGeometry(JR + 0.04, JR + 0.06, 0.05, 48), mStd('#8b98a8', { roughness: 0.4 })); base.position.y = 0; base.castShadow = true; g.add(base);
  const ringM = mStd('#2f7de1', { emissive: lin('#2f7de1'), emissiveIntensity: 0.5 }), ring = new T.Mesh(new T.TorusGeometry(JR + 0.012, 0.022, 10, 64), ringM); ring.rotation.x = Math.PI / 2; ring.renderOrder = 8; g.add(ring);
  const disc = new T.Mesh(new T.CircleGeometry(JR, 48), new T.MeshBasicMaterial({ color: lin('#2f7de1'), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 6; g.add(disc);
  const cl = jarCloud && jarCloud.mesh.clone(), fo = jarFog && jarFog.mesh.clone(), c0 = cl ? cl.position.y : 0; [cl, fo].forEach(m => { if (m) { m.onBeforeRender = innen(m); g.add(m); } });
  JARS[k] = { g, base, ring, disc, cl, fo, c0, cy: 9, fy: 0,
    set(w, n, col) { base.material.color.copy(lin(col)).multiplyScalar(0.62); ring.visible = disc.visible = n > 0; ring.position.y = disc.position.y = JY(n); this.w = w; this.go(1); },
    go(u) { const w = this.w; if (!w) { if (cl) cl.visible = false; if (fo) fo.visible = false; return; } const y = JY(w.ceil); this.cy = lerp(this.cy, w.ceil > 5000 ? 9 : y, u); if (cl) { cl.visible = this.cy < 2; cl.position.y = c0 + this.cy; } if (fo) fo.visible = w.vis < 1000; } };
  PIN[k].l = label('ap', a[2], '#8b98a8', () => g.visible ? g.position.clone().add(V(0, JH + 0.06, 0)) : PIN[k].top(), () => S.scene === 'map' && (g.visible || PIN[k].g.visible), k === 'LEMD' ? 1 : 3);
});
const JET = new T.Group(); MAPG.add(JET); let E = null, E2 = null;
function mount(root, len, grp, size) { root.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.castShadow = true; }); root.rotation.y = -Math.PI / 2; const w = new T.Group(); w.add(root); w.scale.setScalar(size / len); grp.add(w); return w; }
function gearUp(e) { if (!e.gearN) return; e.gearN.grp.rotation.z = 92 * DEG; for (const m of e.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); } for (const b of e.braces || []) b.visible = false; }
try { E = window.makeA321(T, renderer); gearUp(E); mount(E.ROOT, 44.5, JET, 0.8); } catch (e) { console.error(e); }

/* ---------- Kreise: Startausweichflugplatz um Zürich, Fuel ERA vor Madrid ---------- */
// Am Rand der Karte abgeschnitten: der Kreis für vier Triebwerke ist grösser als die Platte
function ground(c, r, col) {
  const pos = [], uv = [], idx = [], N = 160, K = 40;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { const a = i / N * TAU, q = r * (j / K), la = c[0] + q / 60 * Math.cos(a), lo = c[1] + q / 60 * Math.sin(a) / Math.cos(c[0] * DEG); pos.push(mx(lo), Math.max(0, gY(clamp(la, MAP.lat0, MAP.lat1), clamp(lo, MAP.lon0, MAP.lon1))) + 0.03, mz(la)); uv.push(j / K, i / N); if (i && j) { const n = i * (K + 1) + j; idx.push(n, n - 1, n - K - 1, n - 1, n - K - 2, n - K - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, uniforms: { uC: { value: lin(col) }, uB: { value: new T.Vector4(MCX, MCZ, MW / 2, MH / 2) } },
    vertexShader: 'varying vec2 vU; varying vec2 vP; void main(){ vU = uv; vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; uniform vec4 uB; varying vec2 vU; varying vec2 vP; void main(){ vec2 d = abs(vP - uB.xy) - uB.zw; if (max(d.x, d.y) > 0.0) discard; float w = max(fwidth(vU.x), 1e-5), e = smoothstep(1.0 - 5.0 * w, 1.0 - 4.0 * w, vU.x); gl_FragColor = linearToOutputTexel(vec4(mix(uC, vec3(1.0), 0.25 * e), 0.16 + 0.75 * e)); }' }));
  m.renderOrder = 3; MAPG.add(m); return m;
}
const RINGS = {}; for (const k in TOA) RINGS[k] = ground(AD.LSZH, TOA[k][1], '#16a34a');
const ERAG = ground(ERACP, ERAC.r, '#0d9488');
{ const p = P3(ERACP[0], ERACP[1], 360), g = new T.Group(); const rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, p.y, 8), mStd('#0d9488')); rod.position.copy(p).setY(p.y / 2); g.add(rod); const o = new T.Mesh(new T.OctahedronGeometry(0.11), mStd('#0d9488', { emissive: lin('#0d9488'), emissiveIntensity: 0.4 })); o.position.copy(p); g.add(o); MAPG.add(g); ERAG.userData.rod = g;
  label('tag', `Centre<small>${fmt(ERAC.back)} NM before Madrid</small>`, '#0d9488', () => p.clone().add(V(0, 0.16, 0)), () => S.scene === 'map' && ERAG.visible, 2); }
for (const k in TOA) { const a = 3.62, la = AD.LSZH[0] + TOA[k][1] / 60 * Math.cos(a), lo = AD.LSZH[1] + TOA[k][1] / 60 * Math.sin(a) / Math.cos(AD.LSZH[0] * DEG), p = V(mx(lo), 0.1, mz(la)); label('tag', `${fmt(TOA[k][1])} NM`, '#16a34a', () => p, () => S.scene === 'map' && RINGS[k].visible, 2); }
themeHooks.push(d => { JCU.uDark.value = d ? 1 : 0; });

/* ---------- Flug auf der Karte ---------- */
// Zeit in Minuten UTC; ab Madrid weiter zum ersten gewählten Ausweichflugplatz, wenn S.div gesetzt ist
const MT = { a: T_OFF - 10, get b() { return S.div && S.alts[0] ? etaAt(S.alts[0]) : ETA + 5; } };
function posJet(t) { if (S.div && S.alts[0] && t > ETA) { const u = clamp((t - ETA) / altMin(S.alts[0]), 0, 1); return altPt(S.alts[0], u); } const d = D * smoothFlight(clamp((t - T_OFF) / (ETA - T_OFF), 0, 1)), q = posAt(d); return P3(q[0], q[1], Math.max(3, S.div && d > D - 130 ? Math.max(flOn(d), 12) : flOn(d))); }
const smoothFlight = u => { const a = 0.1; return u < a ? u * u / (2 * a) / (1 - a) : u > 1 - a ? 1 - (1 - u) * (1 - u) / (2 * a) / (1 - a) : (u - a / 2) / (1 - a); };
function aim(j, f, t) { const p = f(t), b = f(t + 0.4), c = f(t - 0.4), d = b.distanceTo(p) > 1e-4 ? b.sub(p) : p.clone().sub(c); j.position.copy(p); j.position.y += 0.05; if (d.length() > 1e-4) { d.y *= 0.3; j.lookAt(j.position.clone().add(d)); } }
