// Die Aschewolke über der Karte: echtes Volumen. Das Dichtefeld aus 05-rechnen.js liegt als 3D-Textur vor, ein Strahl läuft durch
// den Kasten, 3D-Rauschen frisst die Ränder an. Dieselbe Textur färbt die Konzentrationskarte (QVA) auf der gewählten Höhe.
// Dazu die Aschesäule über dem Vulkan und die Vorhersagegebiete (VAG) als durchsichtige Körper.
const ASHG = new T.Group(); MAPG.add(ASHG);
const GRID = VA.G, D3T = T.Data3DTexture || T.DataTexture3D, GL2 = renderer.capabilities.isWebGL2 && !!D3T;
const HBOX = GRID.ft1 * KY;
/* Aschesäule: Ballenliste nur als Grobform für das Volumen (gezeichnet wird das Rauschen, keine Kugeln) */
const colU = { uTint: { value: new T.Color('#6d6157') }, uT: { value: 0 }, uProg: { value: 1 }, uOp: { value: 0.96 }, uDark: { value: 0 } };
const COLUMN = GL2 ? (() => {
  const L = [], r = rng(9), x0 = mx(VA.VOL.lon), z0 = mz(VA.VOL.lat);
  for (let i = 0; i < 26; i++) { const u = i / 25, h = 0.16 + u * 1.95, w = 0.16 + 0.34 * Math.pow(u, 1.5); L.push([x0 + 0.42 * u * u + (r() - 0.5) * 0.08, h, z0 + 0.12 * u * u + (r() - 0.5) * 0.08, w * (0.9 + r() * 0.3), 0.17, w * (0.9 + r() * 0.3), 0.35 + 0.5 * u, u * 0.98]); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.9; L.push([x0 + 0.85 + Math.cos(a) * d * 1.3, 2.0 + r() * 0.18, z0 + 0.3 + Math.sin(a) * d * 0.85, 0.5, 0.2, 0.44, 0.8, 0.97]); }
  return makeVolumenWolke(T, L, { renderer, sun: V(-0.5, 0.6, 0.6).normalize(), uniforms: colU, density: 16, noise: 1.6, steps: 90, colorChunks: true });
})() : null;
if (COLUMN) {                                                      // Farbumrechnung vor dem Vormultiplizieren, sonst helle Säume um dunkle Asche
  const m = COLUMN.material, a = 'gl_FragColor = vec4(col * uOp, al);', b = '#include <encodings_fragment>'; if (!m.fragmentShader.includes(a) || !m.fragmentShader.includes(b)) throw new Error('volumenwolken.js hat sich geändert');
  m.fragmentShader = m.fragmentShader.replace(a, 'gl_FragColor = vec4(col / max(1.0 - Tr, 0.004), 1.0);').replace(b, b + '\n  gl_FragColor = vec4(gl_FragColor.rgb * al, al);');
}
if (COLUMN) { COLUMN.mesh.renderOrder = 6; ASHG.add(COLUMN.mesh); }

/* ---------- Dichtefeld als Textur ---------- */
const fldN = GRID.nx * GRID.ny * GRID.nz, fldA = new Float32Array(fldN), fldB = new Uint8Array(fldN);
let fldT = -99, fldTex = null;
if (GL2) { fldTex = new D3T(fldB, GRID.nx, GRID.ny, GRID.nz); fldTex.format = T.RedFormat; fldTex.type = T.UnsignedByteType; fldTex.magFilter = fldTex.minFilter = T.LinearFilter; fldTex.unpackAlignment = 1; fldTex.wrapS = fldTex.wrapT = fldTex.wrapR = T.ClampToEdgeWrapping; }
function setField(t) {
  if (!GL2 || Math.abs(t - fldT) < 0.12) return; fldT = t; VA.field(t, fldA);
  for (let i = 0; i < fldN; i++) { const v = fldA[i]; fldB[i] = v < 0.002 ? 0 : Math.min(255, Math.round(255 * Math.sqrt(v / VENC))); }
  fldTex.needsUpdate = true;
}
const BMIN = V(mx(GRID.lon0), 0.02, mz(GRID.lat1)), BEXT = V(MW, HBOX, MH);
const ashU = { tF: { value: fldTex }, tN: { value: makeVolumenWolke.noise || null }, uV: { value: new T.Vector2(mx(VA.VOL.lon), mz(VA.VOL.lat)) }, uMin: { value: BMIN }, uExt: { value: BEXT }, uSun: { value: V(-0.45, 0.75, 0.5).normalize() }, uT: { value: 0 }, uDark: { value: 0 }, uOp: { value: 1 }, uSteps: { value: matchMedia('(pointer: coarse)').matches ? 56 : 88 }, uJit: { value: 1 } };
const ashMat = new T.ShaderMaterial({
  uniforms: ashU, transparent: true, depthWrite: false, side: T.BackSide, depthTest: false,
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `precision highp sampler3D; uniform sampler3D tF, tN; uniform vec3 uMin, uExt, uSun; uniform vec2 uV; uniform float uT, uDark, uOp; uniform int uSteps; varying vec3 vP;
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float base(vec3 p){ float s = texture(tF, (p - uMin) / uExt).r; vec2 d = p.xz - uV;
    return s * smoothstep(-0.05, 1.5, d.x * 0.93 + d.y * 0.37 - 0.55 * (1.0 - p.y / uExt.y)); }   // am Vulkan steht nur die Säule, die Wolke beginnt im Lee
  float dens(vec3 p, float s){
    if (s < 0.018) return 0.0;
    vec3 q = vec3(p.x * 0.16, p.y * 0.42, p.z * 0.16) + vec3(-uT * 0.012, 0.0, -uT * 0.008);
    float n = texture(tN, q).r * 0.6 + texture(tN, q * 2.7 + 0.31).r * 0.27 + texture(tN, q * 6.1 + 0.7).r * 0.13;
    float k = smoothstep(0.02, 0.24, s);
    return clamp((n - (1.0 - k) * 0.82) / max(k, 0.08), 0.0, 1.0) * (0.10 + 0.9 * smoothstep(0.03, 0.42, s));
  }
  void main(){
    vec3 ro = cameraPosition, rd = normalize(vP - ro), a = (uMin - ro) / rd, b = (uMin + uExt - ro) / rd, lo = min(a, b), hi = max(a, b);
    float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn) discard;
    float dt = min((tf - tn) / float(uSteps), 0.34), t = tn + dt * h12(gl_FragCoord.xy); vec3 col = vec3(0.0); float Tr = 1.0;
    for (int i = 0; i < 240; i++) {
      if (t > tf || Tr < 0.03) break;
      vec3 p = ro + rd * t; float s = base(p), d = dens(p, s);
      if (d > 0.003) {
        vec3 l1 = p + uSun * 0.16, l2 = p + uSun * 0.42; float sh = dens(l1, base(l1)) * 0.2 + dens(l2, base(l2)) * 0.34;
        float sun = exp(-sh * 7.0), al = 1.0 - exp(-d * dt * 5.2);
        vec3 c = mix(vec3(0.60, 0.53, 0.45), vec3(0.23, 0.19, 0.16), smoothstep(0.1, 0.6, s)) * (0.42 + 0.72 * sun);
        c = mix(c, c * vec3(0.55, 0.6, 0.78), uDark);
        col += Tr * al * c; Tr *= 1.0 - al; t += dt;
      } else t += s < 0.004 ? dt * 1.7 : dt;
    }
    float al = (1.0 - Tr) * uOp; if (al < 0.004) discard; gl_FragColor = vec4(col / max(1.0 - Tr, 0.004), 1.0);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * al, al);          // vormultipliziert erst nach der Farbumrechnung, sonst helle Säume
  }`,
});
const ashBox = new T.Mesh(new T.BoxGeometry(MW, HBOX, MH), ashMat); ashBox.geometry.translate(BMIN.x + MW / 2, BMIN.y + HBOX / 2, BMIN.z + MH / 2); ashBox.renderOrder = 5; ashBox.frustumCulled = false; ashBox.visible = GL2; ASHG.add(ashBox);

/* ---------- Schatten der Asche auf der Karte und Konzentrationskarte (QVA) auf der gewählten Höhe ---------- */
const qvaU = { tF: { value: fldTex }, uY: { value: 0.8 }, uMode: { value: 0 }, uA: { value: 0.62 }, uDark: { value: 0 } };
const qvaMat = new T.ShaderMaterial({
  uniforms: qvaU, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `precision highp sampler3D; uniform sampler3D tF; uniform float uY, uMode, uA, uDark; varying vec2 vU;
  void main(){ vec2 p = vec2(vU.x, 1.0 - vU.y);
    if (uMode < 0.5) { float s = 0.0; for (int j = 0; j < 8; j++) s += texture(tF, vec3(p.x, (float(j) + 0.5) / 8.0, p.y)).r; gl_FragColor = vec4(0.09, 0.07, 0.06, smoothstep(0.05, 1.3, s) * 0.4); }
    else { float s = texture(tF, vec3(p.x, uY, p.y)).r, c = s * s * ${VENC.toFixed(1)}; if (c < 0.2) discard;
      vec3 k = c < 2.0 ? vec3(0.107, 0.578, 0.723) : c < 5.0 ? vec3(0.871, 0.397, 0.024) : c < 10.0 ? vec3(0.745, 0.060, 0.078) : vec3(0.205, 0.014, 0.147);
      float w = fwidth(s) * 1.2, e = 0.0; e = max(e, 1.0 - smoothstep(0.0, w, abs(s - sqrt(0.2 / ${VENC.toFixed(1)})))); e = max(e, 1.0 - smoothstep(0.0, w, abs(s - sqrt(2.0 / ${VENC.toFixed(1)})))); e = max(e, 1.0 - smoothstep(0.0, w, abs(s - sqrt(5.0 / ${VENC.toFixed(1)})))); e = max(e, 1.0 - smoothstep(0.0, w, abs(s - sqrt(10.0 / ${VENC.toFixed(1)}))));
      gl_FragColor = vec4(mix(k, k * 0.45, e), mix(uA, 0.95, e)); }
    #include <encodings_fragment>
  }`, extensions: { derivatives: true },
});
const qvaPl = new T.Mesh(new T.PlaneGeometry(MW, MH), qvaMat); qvaPl.rotation.x = -Math.PI / 2; qvaPl.position.set(MCX, 0.012, MCZ); qvaPl.renderOrder = 2; qvaPl.visible = GL2; ASHG.add(qvaPl);

/* ---------- Vorhersagegebiete (VAG): je Schicht ein durchsichtiger Körper ---------- */
const VAGG = new T.Group(); MAPG.add(VAGG);
const BCOL = ['#2f7de1', '#f0862b', '#b13bd1'];
let vagKey = '';
function buildVag(t) {
  const th = Math.min(VA.TEND, Math.round(t / 6) * 6), key = String(th); if (key === vagKey) return; vagKey = key;
  clearGroup(VAGG);
  [0, 1, 2].forEach(b => {
    const H = th > 0 ? VA.polyAt(th, b) : null; if (!H) return;
    const y0 = VA.BANDS[b][0] * 100 * KY + 0.02, y1 = Math.min(400, VA.BANDS[b][1]) * 100 * KY - 0.02, P = H.map(p => [mx(p[0]), mz(p[1])]);
    const sh = new T.Shape(P.map(p => new T.Vector2(p[0], -p[1]))), g = new T.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: lin(BCOL[b]), transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3 + b; VAGG.add(m);
    const e = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; [y0, y1].forEach(y => e.push(p[0], y, p[1], q[0], y, q[1])); e.push(p[0], y0, p[1], p[0], y1, p[1]); });
    const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(e, 3)); const l = new T.LineSegments(eg, new T.LineBasicMaterial({ color: lin(BCOL[b]) })); l.renderOrder = 8; VAGG.add(l);
    const o = P.reduce((a, p) => p[0] > a[0] ? p : a, P[0]); VAGG.userData['p' + b] = V(o[0], y1, o[1]);
  });
  VAGG.userData.has = [0, 1, 2].map(b => th > 0 && !!VA.polyAt(th, b)); VAGG.userData.t = th;
}
[0, 1, 2].forEach(b => label('tag', VA.flTxt(VA.BANDS[b]), BCOL[b], () => VAGG.userData['p' + b], () => S.scene === 'map' && S.show === 'vag' && VAGG.userData.has && VAGG.userData.has[b], 2 + b));
function clearGroup(g) { while (g.children.length) { const o = g.children.pop(); o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); } }

/* ---------- Vulkan, Flughäfen, Verkehr, eigene Strecke ---------- */
{ const g = new T.ConeGeometry(0.3, 0.2, 40, 6, true), p = g.attributes.position, r = rng(4), col = []; for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 0.2 + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.12 * Math.sin(a * 7) * (1 - h) + 0.06 * Math.sin(a * 13); if (h < 0.99) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } else { p.setX(i, Math.cos(a) * 0.055); p.setZ(i, Math.sin(a) * 0.055); } const c = lin(h > 0.45 + 0.1 * Math.sin(a * 5) ? '#eef3f7' : '#5b554e'); col.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide })); m.position.set(mx(VA.VOL.lon), 0.1, mz(VA.VOL.lat)); m.castShadow = true; MAPG.add(m);
  const l = new T.Mesh(new T.CircleGeometry(0.05, 20), new T.MeshBasicMaterial({ color: new T.Color(3, 0.7, 0.12) })); l.rotation.x = -Math.PI / 2; l.position.set(mx(VA.VOL.lon), 0.185, mz(VA.VOL.lat)); MAPG.add(l); }
label('st', 'Katla', '#e0364b', () => mp(VA.VOL.lat, VA.VOL.lon, 5200), () => S.scene === 'map', 1);
const apG = new T.CylinderGeometry(0.075, 0.09, 0.07, 16), apOk = mStd('#ffffff', { roughness: 0.4 }), apBad = mStd('#e0364b', { roughness: 0.4, emissive: lin('#e0364b'), emissiveIntensity: 0.4 }), APM = {};
Object.keys(VA.AP).forEach(id => { const m = new T.Mesh(apG, apOk); m.position.copy(mp(VA.AP[id][0], VA.AP[id][1])); MAPG.add(m); APM[id] = m; });
[['ZRH', 'Zurich'], ['OSL', 'Oslo'], ['CPH', 'Copenhagen'], ['EDI', 'Edinburgh']].forEach(([id, n], i) => label('st', n, '#2f7de1', () => mp(VA.AP[id][0], VA.AP[id][1], 1500), () => S.scene === 'map', i < 2 ? 3 : 7));
const TRG = new T.Group(); MAPG.add(TRG); let TRST = { st: [], go: 0, n: VA.TRAF.length }, trKey = '';
const TRM = VA.TRAF.map((f, i) => { const m = new T.Mesh(geoOf('jet', ['#2f7de1', '#16a34a', '#d6246e', '#f08a24'][i % 4]), PLANE_MAT); m.scale.setScalar(0.62); m.userData.L = VA.lenNm(VA.path(f.a, f.b, 0, 8)); TRG.add(m); return m; });
function setTraffic(t) { const k = Math.round(t) + '|' + S.lim; if (k === trKey) return; trKey = k; TRST = VA.traffic(Math.round(t), S.lim); Object.keys(APM).forEach(id => { const a = VA.AP[id]; let c = 0; for (let f = 2000; f < 40000; f += 4000) c = Math.max(c, VA.concAt(a[0], a[1], f, Math.round(t))); APM[id].material = c >= S.lim ? apBad : apOk; }); }
const LEGH = f => 1 / 7;                                                    // Umlauf auf der Karte (h⁻¹), alle Flüge gleich lang gezeigt
function placeOn(m, P, u, L, fl) { const n = P.length - 1, q = clamp(u, 0, 0.9999) * n, i = Math.floor(q), w = q - i, A = P[i], B = P[i + 1], p = mp(lerp(A[0], B[0], w), lerp(A[1], B[1], w), VA.ftOn(u, L, fl)); m.position.copy(p); const b = mp(B[0], B[1], 0), a = mp(A[0], A[1], 0); m.rotation.set(0, Math.atan2(b.x - a.x, b.z - a.z), 0); return p; }
function placeTraffic(t) { TRM.forEach((m, i) => { const f = VA.TRAF[i]; m.visible = S.traffic && !!TRST.st[i]; if (!m.visible) return; const u = ((t * LEGH(f) + f.ph) % 1 + 1) % 1; placeOn(m, f.P || (f.P = VA.path(f.a, f.b, 0, 14)), u, m.userData.L, f.fl); }); }
// eigener Flug Zürich – Oslo: direkte Strecke und Umweg
const OWNG = new T.Group(); MAPG.add(OWNG); let OWN = null, ownKey = '';
const ownM = new T.Mesh(geoOf('jet', '#d6246e'), PLANE_MAT); ownM.scale.setScalar(1.5); MAPG.add(ownM);
const ribM = {}; const rib = (P, L, fl, r, c, op) => { const pts = P.map((p, i) => mp(p[0], p[1], VA.ftOn(i / (P.length - 1), L, fl))), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, r, 6, false); const m = new T.Mesh(g, ribM[c] || (ribM[c] = new T.MeshBasicMaterial({ color: lin(c), transparent: op < 1, opacity: op, depthWrite: op >= 1 }))); m.renderOrder = 7; return m; };
function setOwn(t) {
  const k = Math.round(t * 2) / 2 + '|' + S.lim + '|' + S.fl + '|' + S.avoid; if (k === ownKey) return; ownKey = k;
  clearGroup(OWNG); OWN = VA.reroute('ZRH', 'OSL', S.fl, Math.round(t * 2) / 2, S.lim);
  const d = VA.path('ZRH', 'OSL', 0, 48); OWNG.add(rib(d, OWN.L0, S.fl, 0.03, OWN.c0 < S.lim ? '#16a34a' : '#e0364b', 1));
  if (OWN.off) OWNG.add(rib(OWN.P, OWN.L, S.fl, 0.04, '#16a34a', 1));
}
function placeOwn(t) { const P = OWN.ok ? OWN.P : VA.path('ZRH', 'OSL', 0, 48); ownM.visible = S.scene === 'map' && S.own !== false && OWN.ok; if (ownM.visible) placeOn(ownM, P, ((t * 0.32) % 1 + 1) % 1, OWN.L, S.fl); }
label('ac', 'Direct', '', () => { const p = VA.path('ZRH', 'OSL', 0, 2)[1]; return mp(p[0], p[1], S.fl * 100); }, () => S.scene === 'map' && S.own && OWN && OWN.off !== 0, 2);
label('ac own', 'Around the ash', '', () => { const p = OWN.P[24]; return mp(p[0], p[1], S.fl * 100); }, () => S.scene === 'map' && S.own && OWN && OWN.off !== 0, 1);
themeHooks.push(d => { ashU.uDark.value = colU.uDark.value = d ? 1 : 0; });
function placeMap(now) {
  setField(S.t); colU.uProg.value = S.t < 0.05 ? 0 : clamp(VA.plumeFL(S.t) / 370 * Math.min(1, S.t / 0.5), 0, 1); colU.uT.value = now * 9; ashU.uT.value = S.t;
  ashBox.visible = GL2 && S.show === 'cloud'; if (COLUMN) COLUMN.mesh.visible = S.show === 'cloud'; VAGG.visible = S.show === 'vag'; if (S.show === 'vag') buildVag(S.t);
  qvaU.uMode.value = S.show === 'qva' ? 1 : 0; qvaU.uY.value = S.fl * 100 / GRID.ft1; qvaPl.visible = GL2 && S.show !== 'vag'; qvaPl.position.y = S.show === 'qva' ? S.fl * 100 * KY : 0.012;
  setTraffic(S.t); placeTraffic(S.t); setOwn(S.t); OWNG.visible = !!S.own; ownM.visible = false; if (S.own) placeOwn(S.t);
}
