// Dinge im Bild: Schnitt mit den Schichten, Ionosphäre um die Erde, Strahlen, Bodenwelle und tote Zone, Stationen, Flugzeug,
// VHF-Sicht, Satelliten (geostationär und Iridium) mit den Wegen der Datenpakete.

/* ---------- Der Schnitt: senkrechte Wand entlang des Grosskreises, die Schichten als leuchtende Bänder ---------- */
const HMAX = 560; // km, oberer Rand der Wand
const curtainU = { uL: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, uC: { value: ['D', 'E', 'F1', 'F2'].map(k => new T.Color(COL[k])) }, uT: { value: 0 }, uK: { value: 1 }, uDay: { value: 1 } };
const curtain = (() => {
  const NU = 260, NV = 56, pos = [], hs = [], ss = [], idx = [], v = new T.Vector3();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const s = S0 + (S1 - S0) * i / NU, h = HMAX * j / NV; at(s, h, v); pos.push(v.x, v.y, v.z); hs.push(h); ss.push(s);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(hs, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(ss, 1)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: curtainU, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute float aH; attribute float aS; varying float vH; varying float vS; void main(){ vH = aH; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec4 uL[4]; uniform vec3 uC[4]; uniform float uT; uniform float uK; uniform float uDay; varying float vH; varying float vS;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  float top = 1.0 - smoothstep(${HMAX * 0.78}, ${HMAX}.0, vH);
  float side = smoothstep(${S0}.0, ${S0 + 260}.0, vS) * (1.0 - smoothstep(${S1 - 320}.0, ${S1}.0, vS));
  vec3 col = mix(vec3(0.015, 0.03, 0.075), vec3(0.03, 0.06, 0.13), uDay) ; float a = 0.62 * top;
  float grid = 1.0 - smoothstep(0.0, 1.6, abs(mod(vH + 50.0, 100.0) - 50.0) * 1.0);
  col += vec3(0.25, 0.35, 0.5) * grid * 0.22 * step(8.0, vH);
  for (int k = 0; k < 4; k++) {
    vec4 L = uL[k]; float w = (L.y - L.x);
    float band = smoothstep(L.x - 0.18 * w, L.x + 0.22 * w, vH) * (1.0 - smoothstep(L.y - 0.35 * w, L.y + 0.12 * w, vH));
    float peak = exp(-pow((vH - L.w) / (0.42 * w), 2.0));
    float tex = 0.75 + 0.25 * n2(vec2(vS * 0.004 - uT * 0.05, vH * 0.03 + float(k) * 7.0)) + 0.12 * n2(vec2(vS * 0.02 + uT * 0.08, vH * 0.12));
    float d = band * (0.35 + 0.65 * peak) * tex * L.z;
    col = mix(col, uC[k] * (0.55 + 0.6 * peak), clamp(d * 0.85, 0.0, 1.0)); a = max(a, d * 0.9 * top);
  }
  gl_FragColor = vec4(col, a * side * uK);
}` }));
  m.renderOrder = 1; m.frustumCulled = false; scene.add(m); return m;
})();
// Rand der Wand (dünn, damit man den Schnitt als Fläche erkennt)
const curtainEdge = tubes(1.2); scene.add(curtainEdge);
tubeGeo([{ p: [...Array(121)].map((_, i) => at(S0 + (S1 - S0) * i / 120, HMAX * 0.9)), c: '#6f86ad', a: 0.35 },
  { p: [...Array(121)].map((_, i) => at(S0 + (S1 - S0) * i / 120, 0.5)), c: '#9fb3d6', a: 0.5 }], curtainEdge.geometry);
function setLayerUniforms() {
  const L = layers(S.dayK), u = curtainU.uL.value;
  L.forEach((l, k) => { const on = l.id === 'E' ? l.on : l.on; u[k].set(l.lo, l.hi, S.layers ? on : 0, l.id === 'D' ? 70 : l.id === 'E' ? 110 : l.id === 'F1' ? 195 : l.h + 10); });
  curtainU.uDay.value = S.dayK;
}

/* ---------- Ionosphäre um die ganze Erde (Ansicht Globe): Tagseite dicht, Nachtseite dünn ---------- */
const shellU = k => ({ uC: { value: new T.Color(COL[k]) }, uSun: { value: sunDir }, uK: { value: 1 } });
const SHELLS = [['D', 0.07, 1], ['E', 0.11, 0.35], ['F2', 0.32, 0.55]].map(([k, h, night]) => {
  const U = shellU(k);
  const m = new T.Mesh(new T.SphereGeometry(RE + VX * h, 128, 64), new T.ShaderMaterial({ uniforms: Object.assign(U, { uNight: { value: k === 'D' ? 0 : night } }), transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 uC; uniform vec3 uSun; uniform float uK; uniform float uNight; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float day = smoothstep(-0.12, 0.25, dot(vP, normalize(uSun))); float k = mix(uNight, 1.0, day); gl_FragColor = vec4(uC, (0.015 + pow(f, 3.0) * 0.5) * k * uK); }' }));
  m.renderOrder = 0; m.userData.k = k; scene.add(m); return m;
});

/* ---------- Strahlen der Raumwelle, Bodenwelle, tote Zone ---------- */
const rayMesh = tubes(2.1, {}, 1.2); rayMesh.renderOrder = 4; scene.add(rayMesh);
const keyRay = tubes(4.2, {}, 1.2); keyRay.renderOrder = 5; scene.add(keyRay); // Sprungstrahl und Strahl zum Flugzeug
const groundMesh = tubes(5, {}, 1.4); groundMesh.renderOrder = 4; scene.add(groundMesh);
const deadMesh = tubes(7); deadMesh.renderOrder = 4; scene.add(deadMesh);
const BETAS = [...Array(15)].map((_, k) => 3 + k * 6); // Erhebungswinkel der Strahlen im Fächer
// Punkte eines Strahls ab s0: hinauf bis knapp unter die Spiegelhöhe, Bogen (wahre Höhe liegt unter der scheinbaren), hinunter
function hopPts(beta, r, s0) {
  const out = [], h = r.h, dh = Math.min(45, h * 0.3), n = 16;
  for (let k = 0; k <= n; k++) { const hh = (h - dh) * k / n; out.push([s0 + R_E * arcTo(beta, hh), hh]); }
  const sIn = s0 + R_E * arcTo(beta, h - dh), sMid = s0 + r.hop / 2, sOut = 2 * sMid - sIn;
  for (let k = 1; k < 12; k++) { const u = k / 12, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; out.push([a * sIn + b * sMid + c * sOut, a * (h - dh) + b * h + c * (h - dh)]); }
  for (let k = n; k >= 0; k--) { const hh = (h - dh) * k / n; out.push([2 * sMid - (s0 + R_E * arcTo(beta, hh)), hh]); }
  return out;
}
function upPts(beta, s0, hTop) { const out = [], n = 26; for (let k = 0; k <= n; k++) { const hh = hTop * k / n; out.push([s0 + R_E * arcTo(beta, hh), hh]); } return out; }
const toV = (pts, lift) => pts.map(([s, h]) => at(s, h + (lift || 0)));
const clipS = pts => { const o = []; for (const p of pts) { if (p[0] > S1 - 40) break; o.push(p); } return o; };
function dashN(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += pts[i].distanceTo(pts[i - 1]); return Math.max(2, Math.round(L / 0.07)); }
function rayLines(beta, col, a, hops, wantFade) {
  const out = []; let s0 = 0, aa = a;
  for (let n = 0; n < hops; n++) {
    const r = ray(S.f, beta * DEG, S.dayK);
    if (r.kind === 'reflected') {
      const pts = clipS(hopPts(beta * DEG, r, s0)); if (pts.length < 2) break;
      const v = toV(pts, 1.5); out.push({ p: v, c: col, a: aa * (1 - 0.75 * r.a), dash: dashN(v) });
      s0 += r.hop; aa *= 0.62; if (s0 > S1) break;
    } else if (r.kind === 'escaped') {
      const v = toV(clipS(upPts(beta * DEG, s0, HMAX * 0.95)), 1.5); if (v.length > 1) out.push({ p: v, c: COL.esc, a: aa * 0.75, dash: dashN(v), fade: 1.3 });
      break;
    } else {
      const v = toV(clipS(upPts(beta * DEG, s0, 82)), 1.5); if (v.length > 1) out.push({ p: v, c: COL.abs, a: aa * 0.9, dash: dashN(v), fade: 1.6 });
      break;
    }
  }
  return out;
}
function buildRays() {
  const P = G.P, show = S.rays && (S.view === 'hf' || S.view === 'globe');
  rayMesh.visible = keyRay.visible = groundMesh.visible = deadMesh.visible = show;
  if (!show) return;
  const lines = [];
  BETAS.forEach(b => lines.push(...rayLines(b, COL.sky, 0.8, 2)));
  tubeGeo(lines, rayMesh.geometry);
  // hervorgehoben: der steilste Strahl, der noch zurückkommt (er bestimmt die Sprungdistanz), und der Strahl zum Flugzeug
  const key = [];
  if (P.sky && P.skip > 30) { const r = ray(S.f, P.skipBeta * DEG, S.dayK); if (r.kind === 'reflected') { const v = toV(clipS(hopPts(P.skipBeta * DEG, r, 0)), 2); key.push({ p: v, c: COL.crit, a: 0.95, dash: dashN(v) }); } }
  const rc = G.rx;
  if (rc && rc.how === 'sky') {
    const L = layers(S.dayK).find(l => l.id === rc.layer), b = betaFor(S.d / rc.hops, L.h);
    if (b !== null) { let s0 = 0; const r = ray(S.f, b, S.dayK); for (let n = 0; n < rc.hops; n++) { const v = toV(hopPts(b, r, s0), 2.5); key.push({ p: v, c: '#ffe08a', a: 1, dash: dashN(v) }); s0 += r.hop; } }
  }
  tubeGeo(key, keyRay.geometry);
  // Bodenwelle: dem Boden entlang, am Ende schwächer
  const g = Math.min(P.ground, S1 - 50), gp = [...Array(60)].map((_, i) => at(g * i / 59, 3));
  tubeGeo([{ p: gp, c: COL.ground, a: 0.95, dash: dashN(gp), fade: 0.8 }], groundMesh.geometry);
  // tote Zone: zwischen dem Ende der Bodenwelle und dem ersten Auftreffen der Raumwelle
  if (P.dead) { const a = P.dead[0], b = Math.min(P.dead[1], S1 - 40), dp = [...Array(60)].map((_, i) => at(a + (b - a) * i / 59, 2)); tubeGeo([{ p: dp, c: COL.dead, a: 0.85 }], deadMesh.geometry); deadMesh.visible = true; }
  else deadMesh.visible = false;
}

/* ---------- Stationen ---------- */
const stMat = c => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(0.35) });
const pinGeo = (() => { const g = new T.CylinderGeometry(0.16, 0.16, 1.4, 10); g.translate(0, 0.7, 0); return g; })(), headGeo = new T.SphereGeometry(0.42, 16, 12);
const stG = new T.Group(); scene.add(stG);
function pin(p, c, s) { const m = new T.Group(); m.add(new T.Mesh(pinGeo, stMat(c))); const h = new T.Mesh(headGeo, stMat(c)); h.position.y = 1.5; m.add(h); m.position.copy(p); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.clone().normalize()); m.userData.s = s || 1; stG.add(m); return m; }
// Antennenmast der HF- und VHF-Station (Gitter-Mast mit Dipol)
const mast = (() => {
  const g = new T.Group(), m = stMat('#e6edf7'), r = stMat('#ff5a5f');
  const tw = new T.Mesh(new T.CylinderGeometry(0.08, 0.32, 3.2, 4, 1, true), new T.MeshLambertMaterial({ color: 0xe6edf7, wireframe: true })); tw.position.y = 1.6; g.add(tw);
  const core = new T.Mesh(new T.CylinderGeometry(0.05, 0.12, 3.2, 6), m); core.position.y = 1.6; g.add(core);
  const top = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), r); top.position.y = 3.25; g.add(top);
  const dip = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.6, 6), m); dip.rotation.z = Math.PI / 2; dip.position.y = 2.7; g.add(dip);
  g.position.copy(PLACES.bal.p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), PLACES.bal.u); g.userData.s = 1.2; stG.add(g); return g;
})();
const pins = { pik: pin(PLACES.pik.p, '#38bdf8', 1), gan: pin(PLACES.gan.p, '#38bdf8', 1), jfk: pin(PLACES.jfk.p, '#94a3b8', 0.8), ges: pin(PLACES.ges.p, '#f0abfc', 1) };
let stPx = 7;
function placeStations() { stG.children.forEach(m => m.scale.setScalar(stPx * m.userData.s * PX.k * camera.position.distanceTo(m.position))); }

/* ---------- Flugzeug auf dem Nordatlantik ---------- */
function flat(pts, depth) { const sh = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); return new T.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); }
const plane = (() => {
  const g = new T.Group(), w = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a4250 }), acc = new T.MeshLambertMaterial({ color: 0x2f6fe4, emissive: 0x0c2257 }), grey = new T.MeshLambertMaterial({ color: 0x9aa7b8, emissive: 0x2a313c });
  const fus = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 7.2, 18), w); fus.rotation.z = Math.PI / 2; g.add(fus);
  const nose = new T.Mesh(new T.SphereGeometry(0.55, 18, 12), w); nose.scale.set(2.2, 1, 1); nose.position.x = 3.6; g.add(nose);
  const tail = new T.Mesh(new T.ConeGeometry(0.55, 2.0, 18), w); tail.rotation.z = Math.PI / 2; tail.position.x = -4.6; g.add(tail);
  const wing = new T.Mesh(flat([[1.2, 0], [-1.6, 5.4], [-2.4, 5.4], [-1.4, 0], [-2.4, -5.4], [-1.6, -5.4]], 0.14), w); wing.rotation.x = -Math.PI / 2; wing.position.y = -0.22; g.add(wing);
  const hs = new T.Mesh(flat([[-3.8, 0], [-4.8, 2.0], [-5.3, 2.0], [-5.0, 0], [-5.3, -2.0], [-4.8, -2.0]], 0.1), w); hs.rotation.x = -Math.PI / 2; hs.position.y = 0.05; g.add(hs);
  const fin = new T.Mesh(flat([[-3.3, 0.3], [-4.9, 2.5], [-5.5, 2.5], [-5.2, 0.3]], 0.12), acc); fin.position.z = -0.06; g.add(fin);
  [-1.9, 1.9].forEach(z => { const e = new T.Mesh(new T.CylinderGeometry(0.42, 0.36, 1.5, 14), grey); e.rotation.z = Math.PI / 2; e.position.set(0.5, -0.55, z); g.add(e); });
  const ant = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.14, 14), acc); ant.position.set(0.4, 0.6, 0); g.add(ant); // SATCOM-Antenne oben auf dem Rumpf
  const hf = new T.Mesh(new T.BoxGeometry(1.6, 0.08, 0.08), acc); hf.position.set(-4.4, 2.5, 0); g.add(hf); // HF-Antenne an der Flosse
  return g;
})();
scene.add(plane);
const ACP = new T.Vector3();
let planePx = 36;
function placePlane() {
  acAt(ACP); plane.position.copy(ACP);
  const up = ACP.clone().normalize(), nose = dirAt(S.d + 10).sub(dirAt(S.d)).normalize(), right = new T.Vector3().crossVectors(nose, up);
  plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(nose, up, right));
  plane.scale.setScalar(planePx * PX.k * camera.position.distanceTo(ACP) / 11);
}

/* ---------- VHF: Sichtlinie, Funkhorizont und Reichweite (Höhen VXV-fach) ---------- */
const vhfG = new T.Group(); scene.add(vhfG);
const losMesh = tubes(3.2, {}, 0.9); losMesh.renderOrder = 6; vhfG.add(losMesh);
const losUnder = tubes(2.2, { depthTest: false }); losUnder.renderOrder = 7; vhfG.add(losUnder); // Teil unter der Erde, durchscheinend
const horMesh = tubes(1.8); horMesh.renderOrder = 6; vhfG.add(horMesh);
const ringMesh = tubes(2.2); vhfG.add(ringMesh);
const vhfCap = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COL.vhf, transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false })); vhfG.add(vhfCap);
const stTop = new T.Vector3(), HOR = { st: 0, ac: 0 };
function circleAround(u0, radKm, hKm, n, k) { // Kreis um die Richtung u0 im Abstand radKm (am Boden gemessen), Höhe hKm (k-fach)
  const a = radKm / R_E, e1 = new T.Vector3().crossVectors(u0, new T.Vector3(0, 1, 0)).normalize(), e2 = new T.Vector3().crossVectors(e1, u0);
  return [...Array(n)].map((_, j) => { const q = j / n * 2 * Math.PI; return u0.clone().multiplyScalar(Math.cos(a)).addScaledVector(e1, Math.sin(a) * Math.cos(q)).addScaledVector(e2, Math.sin(a) * Math.sin(q)).normalize().multiplyScalar(RE + (k || VX) * hKm / 1000); });
}
// gerade Linie zwischen zwei Antennen (über der 4/3-Erde), als Punkte im Bild
const losPts = (s1, h1, s2, h2, n) => [...Array(n + 1)].map((_, k) => { const q = losPoint(s2 - s1, h1, h2, k / n); return [s1 + q.s, q.h]; });
function buildVhf() {
  vhfG.visible = S.view === 'vhf';
  if (!vhfG.visible) return;
  const hs = S.hs * FT, ha = S.alt * FT, rngKm = G.vhfNm * NM, ok = S.d <= rngKm;
  atV(0, hs, stTop);
  // Sichtlinie zwischen Station und Flugzeug; der Teil unter der Erde rot und durchscheinend
  const P = losPts(0, hs, S.d, ha, 120), above = [], under = [];
  let seg = [], u0 = P[0][1] < 0;
  const pv = (s, h) => atV(s, h < 0 ? h / 5 : h); // unter der Erde weniger gestreckt
  P.forEach(([s, h]) => { const u = h < -0.01; if (u !== u0 && seg.length) { seg.push(pv(s, h)); (u0 ? under : above).push(seg); seg = []; u0 = u; } seg.push(pv(s, h)); });
  if (seg.length > 1) (u0 ? under : above).push(seg);
  tubeGeo(above.map(p => ({ p, c: ok ? COL.vhf : '#ffb4b4', a: ok ? 1 : 0.85, dash: dashN(p) })), losMesh.geometry);
  tubeGeo(under.map(p => ({ p, c: COL.vhfBad, a: 0.9, dash: 40 })), losUnder.geometry);
  // Funkhorizont jeder Antenne: Linie bis dorthin, wo sie die Erde streift
  HOR.st = horizonKm(S.hs); HOR.ac = S.d - horizonKm(S.alt);
  const hl = [];
  if (S.hs > 0) { const p = losPts(0, hs, HOR.st, 0, 40).map(([s, h]) => atV(s, h)); hl.push({ p, c: '#e2e8f0', a: 0.55, dash: dashN(p) }); }
  if (S.alt > 0) { const p = losPts(S.d, ha, HOR.ac, 0, 40).map(([s, h]) => atV(s, h)); hl.push({ p, c: '#e2e8f0', a: 0.55, dash: dashN(p) }); }
  [HOR.st, HOR.ac].forEach(s => { if (s > S0 && s < S1) hl.push({ p: [atV(s, 0), atV(s, 5)], c: '#e2e8f0', a: 0.9 }); });
  tubeGeo(hl, horMesh.geometry);
  // Reichweite in Flughöhe rund um die Station, dazu eine durchsichtige Wand bis zum Boden
  const ring = circleAround(PLACES.bal.u, rngKm, ha, 200, VXV), ground = circleAround(PLACES.bal.u, rngKm, 0, 200, VXV);
  tubeGeo([{ p: ring, c: COL.vhf, a: 0.95, closed: true, dash: 90 }, { p: ground, c: COL.vhf, a: 0.4, closed: true }], ringMesh.geometry);
  const n = ring.length, pos = new Float32Array((n * 2) * 3), idx = [];
  ring.forEach((v, k) => { pos.set([v.x, v.y, v.z], k * 3); pos.set([ground[k].x, ground[k].y, ground[k].z], (n + k) * 3); const j = (k + 1) % n; idx.push(k, n + k, j, j, n + k, n + j); });
  vhfCap.geometry.dispose(); vhfCap.geometry = new T.BufferGeometry(); vhfCap.geometry.setAttribute('position', new T.BufferAttribute(pos, 3)); vhfCap.geometry.setIndex(idx);
}
// Mast der VHF-Station in der Ansicht VHF so hoch wie die Antenne (VXV-fach)
const vhfMast = tubes(4); vhfMast.renderOrder = 6; scene.add(vhfMast);
function buildMast() { vhfMast.visible = S.view === 'vhf' && S.hs > 0; if (vhfMast.visible) tubeGeo([{ p: [atV(0, 0), atV(0, S.hs * FT)], c: '#e6edf7', a: 1 }], vhfMast.geometry); }

/* ---------- Satelliten: geostationär und Iridium ---------- */
const R_GEO = 42.164, GEO_LON = -15;
const satMat = new T.MeshLambertMaterial({ color: 0xdfe6ee, emissive: 0x333a44 }), panelMat = new T.MeshPhongMaterial({ color: 0x2a4aa8, emissive: 0x0a1844, specular: 0x6b7fb0, shininess: 40 });
function satModel(span) {
  const g = new T.Group(); g.add(new T.Mesh(new T.BoxGeometry(2.4, 2.4, 2.4), satMat));
  [-1, 1].forEach(s => { const p = new T.Mesh(new T.BoxGeometry(span, 2.2, 0.12), panelMat); p.position.x = s * (1.2 + span / 2 + 0.3); g.add(p); });
  const dish = new T.Mesh(new T.SphereGeometry(1.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 3), satMat); dish.rotation.x = Math.PI; dish.position.y = -1.9; g.add(dish);
  return g;
}
const geoSat = satModel(4.2); geoSat.position.copy(llh(0, GEO_LON, R_GEO)); scene.add(geoSat);
geoSat.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), geoSat.position.clone().normalize());
const geoFoot = tubes(2); scene.add(geoFoot);
(() => { const u = geoSat.position.clone().normalize(), lines = [];
  // Rand der Sicht: Satellit 0° und 5° über dem Horizont
  [[0, 0.5], [5, 0.95]].forEach(([el, a]) => { const ang = Math.acos(RE / R_GEO * Math.cos(el * DEG)) - el * DEG; lines.push({ p: circleAround(u, ang * R_E, 0, 220), c: COL.sat, a, closed: true, dash: el ? 120 : 0 }); });
  tubeGeo(lines, geoFoot.geometry); })();
const geoRing = tubes(1.2); scene.add(geoRing);
tubeGeo([{ p: [...Array(240)].map((_, k) => llh(0, k * 1.5, R_GEO)), c: '#8b7fd0', a: 0.35, closed: true, dash: 200 }], geoRing.geometry);
// Iridium: 66 Satelliten in 6 Bahnebenen, 86.4°, 780 km, 100 min; Ebenen über 180° verteilt, Nachbarebenen versetzt
const IRI = [], IR_A = RE + 0.78, IR_T = 6027, IR_I = 86.4 * DEG;
for (let p = 0; p < 6; p++) for (let k = 0; k < 11; k++) IRI.push({ om: p * 31.6 * DEG, u0: (k / 11 + (p % 2) / 22) * 2 * Math.PI, p: new T.Vector3() });
const iriBody = new T.InstancedMesh(new T.BoxGeometry(1, 1.6, 1), new T.MeshLambertMaterial({ color: 0xf0abfc, emissive: 0x4a1d52 }), IRI.length);
const iriWing = new T.InstancedMesh(new T.BoxGeometry(5.2, 0.1, 1.2), panelMat, IRI.length);
[iriBody, iriWing].forEach(m => { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); });
const iriOrb = tubes(1); scene.add(iriOrb);
function iriPos(s, t, v) {
  const u = s.u0 + 2 * Math.PI * t / IR_T, cu = Math.cos(u), su = Math.sin(u), co = Math.cos(s.om), so = Math.sin(s.om), ci = Math.cos(IR_I), si = Math.sin(IR_I);
  return v.set((co * cu - so * su * ci) * IR_A, su * si * IR_A, -(so * cu + co * su * ci) * IR_A);
}
tubeGeo([0, 1, 2, 3, 4, 5].map(p => ({ p: [...Array(120)].map((_, k) => iriPos({ om: p * 31.6 * DEG, u0: k / 120 * 2 * Math.PI }, 0, new T.Vector3())), c: COL.iri, a: 0.3, closed: true })), iriOrb.geometry);
let satPx = 26;
const _m4 = new T.Matrix4(), _q4 = new T.Quaternion(), _sc = new T.Vector3(), _up = new T.Vector3(0, 1, 0);
function placeSats() {
  const sv = S.view === 'sat' || S.view === 'globe';
  geoSat.visible = geoFoot.visible = geoRing.visible = sv && S.geo;
  if (geoSat.visible) geoSat.scale.setScalar(satPx * PX.k * camera.position.distanceTo(geoSat.position) / 9);
  iriBody.visible = iriWing.visible = iriOrb.visible = sv && S.iri;
  if (!iriBody.visible) return;
  IRI.forEach((s, i) => {
    iriPos(s, S.t, s.p); const k = satPx * 0.55 * PX.k * camera.position.distanceTo(s.p) / 5;
    _q4.setFromUnitVectors(_up, s.p.clone().normalize()); _m4.compose(s.p, _q4, _sc.set(k, k, k));
    iriBody.setMatrixAt(i, _m4); iriWing.setMatrixAt(i, _m4);
  });
  iriBody.instanceMatrix.needsUpdate = iriWing.instanceMatrix.needsUpdate = true;
}

/* ---------- Datenwege: Flugzeug – Satellit – Bodenstation – Kontrollzentrum ---------- */
const linkMesh = tubes(2.6, {}, 1.6); linkMesh.renderOrder = 6; scene.add(linkMesh);
const vis = (p, q) => { // sehen sich p und q (Erde dazwischen)?
  const d = q.clone().sub(p), L = d.length(); d.divideScalar(L); const b = p.dot(d), c = p.lengthSq() - RE * RE, disc = b * b - c;
  if (disc <= 0) return true; const t = -b - Math.sqrt(disc); return !(t > 0 && t < L);
};
function iriRoute(from, to) { // Satellit über dem Flugzeug, dann über Querverbindungen zum Satelliten über der Bodenstation
  const near = p => IRI.filter(s => vis(p, s.p)).sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0];
  const a = near(from), b = near(to); if (!a || !b) return null;
  const path = [a]; let cur = a;
  for (let i = 0; i < 12 && cur !== b; i++) { const nx = IRI.filter(s => s !== cur && s.p.distanceTo(cur.p) < 4.6).sort((x, y) => x.p.distanceTo(b.p) - y.p.distanceTo(b.p))[0]; if (!nx || nx.p.distanceTo(b.p) >= cur.p.distanceTo(b.p)) break; path.push(nx); cur = nx; }
  return path;
}
function arcG(a, b, h, n) { // Weg am Boden (Bodenleitung)
  const ua = a.clone().normalize(), ub = b.clone().normalize(), w = Math.acos(clamp(ua.dot(ub), -1, 1));
  return [...Array(n + 1)].map((_, k) => { const t = k / n, v = ua.clone().multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(ub, Math.sin(t * w)).divideScalar(Math.sin(w) || 1); return v.multiplyScalar(RE + h); });
}
const lineSeg = (a, b, n) => [...Array((n || 40) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 40)));
function buildLinks() {
  linkMesh.visible = S.view === 'sat';
  if (!linkMesh.visible) return;
  const L = [], gesUp = PLACES.ges.p.clone().multiplyScalar(1.0008), atc = (S.d > S30W ? PLACES.gan : PLACES.pik).p;
  if (S.geo) {
    const g = geoSat.position;
    [lineSeg(ACP, g, 60), lineSeg(g, gesUp, 60)].forEach(p => L.push({ p, c: COL.sat, a: 0.95, dash: dashN(p) * 0.6 }));
  }
  if (S.iri) {
    const r = iriRoute(ACP, gesUp); G.iriNear = r && r[0];
    if (r) { const pts = [ACP, ...r.map(s => s.p), gesUp]; for (let i = 0; i < pts.length - 1; i++) { const p = lineSeg(pts[i], pts[i + 1], 20); L.push({ p, c: COL.iri, a: 0.95, dash: dashN(p) }); } }
  }
  const gl = arcG(gesUp, atc, 0.004, 60); L.push({ p: gl, c: '#38bdf8', a: 0.9, dash: dashN(gl) });
  tubeGeo(L, linkMesh.geometry);
}
