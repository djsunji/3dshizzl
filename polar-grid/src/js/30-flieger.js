// Das Flugzeug (A350-900, 787-9 oder 737-200 aus dem Repo, beim Bauen ausgeschnitten, siehe gemeinsam/flugzeug-auszug.js) mit der Nordrose:
// drei Nordrichtungen, Winkel dazwischen, Kursring; dazu der Pfeil der magnetischen Kraft (Inklination).
const TYPES = { a359: { n: 'A350-900', fn: 'makeA359' }, b789: { n: '787-9', fn: 'makeB7879' }, b732: { n: '737-200', fn: 'makeB732' } }, plane = new T.Group(); scene.add(plane);
let acEnv = null;
function envTex() { // heller Himmel oben, dunkler Boden unten, für die Spiegelungen im Lack
  if (acEnv) return acEnv; const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [], top = new T.Color('#cfe2ff'), mid = new T.Color('#8fa9c8'), bot = new T.Color('#4a5870'), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(renderer); acEnv = pm.fromScene(es, 0.04).texture; pm.dispose(); return acEnv;
}
function acOf(k) {
  const Y = TYPES[k]; if (Y.g) return Y; const B = window[Y.fn](T, renderer, { srgb: false }), g = new T.Group(); g.add(B.ROOT); B.ROOT.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial) { m.envMap = envTex(); m.needsUpdate = true; } } });
  if (B.poseGear) B.poseGear(0); const b = new T.Box3().setFromObject(B.ROOT); Y.len = b.max.x - b.min.x; B.ROOT.position.x -= (b.max.x + b.min.x) / 2; B.ROOT.position.y -= (b.max.y + b.min.y) / 2 - Y.len * 0.02; Y.B = B; Y.g = g; plane.add(g); return Y;
}
/* ---------- Nordrose: eine Fläche, alles im Shader (Winkel ab Gitter-Nord im Uhrzeigersinn) ---------- */
const roseU = { uT: { value: 0 }, uG: { value: 0 }, uM: { value: 0 }, uH: { value: 0 }, uR: { value: 0 }, uSu: { value: -1 }, uOn: { value: new T.Vector4(1, 1, 1, 1) }, uOp: { value: 1 }, uC: { value: 1 } };
const rose = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: roseU, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy * 1.3; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uT; uniform float uM; uniform float uH; uniform float uR; uniform float uSu; uniform vec4 uOn; uniform float uOp; uniform float uC; varying vec2 vP; const float PI = 3.14159265;
float wr(float a){ return a - 2.0 * PI * floor(a / (2.0 * PI) + 0.5); }
vec4 over(vec4 a, vec3 c, float k){ k = clamp(k, 0.0, 1.0); return vec4(mix(a.rgb, c, k / max(k + a.a * (1.0 - k), 1e-4)), k + a.a * (1.0 - k)); }
float arrow(vec2 p, float a, float r0, float r1, float w, float px){ vec2 d = vec2(sin(a), cos(a)); float y = dot(p, d), x = abs(dot(p, vec2(d.y, -d.x))), h = 0.17; float s = max(x - w, max(r0 - y, y - (r1 - h * 0.7))), t = max(y - r1, -1.0); t = max(max(x - (r1 - y) * 0.42, y - r1), r1 - h - y); return 1.0 - smoothstep(-px, px, min(s, t)); }
float sector(float a, float r, float a0, float a1, float r0, float r1, float px){ float d = wr(a1 - a0), t = wr(a - a0); float in1 = d > 0.0 ? step(0.0, t) * step(t, d) : step(t, 0.0) * step(d, t); return in1 * smoothstep(r0 - px, r0 + px, r) * (1.0 - smoothstep(r1 - px, r1 + px, r)); }
void main(){ float r = length(vP), px = length(vec2(dFdx(r), dFdy(r))) + 1e-5, a = atan(vP.x, vP.y); vec4 c = vec4(0.0);
  c = over(c, vec3(0.03, 0.07, 0.15), (1.0 - smoothstep(1.16 - px, 1.16 + px, r)) * 0.32 * uC);
  float ar = wr(a - uR), t5 = PI / 36.0, t30 = PI / 6.0, d5 = abs(ar - t5 * floor(ar / t5 + 0.5)) * r, d30 = abs(ar - t30 * floor(ar / t30 + 0.5)) * r; float tk = max((1.0 - smoothstep(0.004, 0.004 + 1.5 * px, d5)) * step(1.08, r), (1.0 - smoothstep(0.009, 0.009 + 1.5 * px, d30)) * step(1.02, r)) * step(r, 1.14);
  c = over(c, vec3(1.0), tk * 0.85); c = over(c, vec3(1.0), (1.0 - smoothstep(0.004, 0.004 + 1.5 * px, abs(r - 1.145))) * 0.9);
  if (uOn.x * uOn.y > 0.5) c = over(c, vec3(0.62, 0.62, 1.0), sector(a, r, 0.0, uT, 0.50, 0.585, px) * 0.92);
  if (uOn.x * uOn.z > 0.5) c = over(c, vec3(1.0, 0.86, 0.35), sector(a, r, uT, uM, 0.62, 0.705, px) * 0.92);
  c = over(c, vec3(1.0), (1.0 - smoothstep(0.006, 0.006 + 1.5 * px, abs(dot(vP, vec2(cos(uH), -sin(uH)))))) * step(0.0, dot(vP, vec2(sin(uH), cos(uH)))) * step(0.25, r) * step(r, 1.24) * step(mod(r, 0.09), 0.055));
  if (uSu > -0.5) { c = over(c, vec3(1.0, 0.88, 0.40), arrow(vP, uSu, 0.0, 1.27, 0.016, px)); }
  if (uOn.y > 0.5) c = over(c, vec3(1.0, 0.31, 0.68), arrow(vP, 0.0, 0.0, 1.0, 0.024, px));
  if (uOn.x > 0.5) c = over(c, vec3(0.22, 0.84, 0.48), arrow(vP, uT, 0.0, 1.0, 0.024, px));
  if (uOn.z > 0.02) c = over(c, vec3(1.0, 0.63, 0.18), arrow(vP, uM, 0.0, 0.92, 0.024, px) * uOn.z);
  if (c.a * uOp < 0.004) discard; gl_FragColor = vec4(c.rgb, c.a * uOp); }` })); rose.renderOrder = 8; rose.frustumCulled = false; scene.add(rose);

/* ---------- Magnetische Kraft: gesamt, waagrecht (richtet den Kompass) und senkrecht ---------- */
const vecG = new T.Group(); scene.add(vecG); const mkA = (c, w) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: c }), s = new T.Mesh(new T.CylinderGeometry(w, w, 1, 16), m), h = new T.Mesh(new T.ConeGeometry(w * 2.6, w * 6.5, 24), m); s.position.y = 0.5; g.add(s, h); g.s = s; g.h = h; g.w = w; vecG.add(g); return g; };
const vF = mkA('#ff7a3c', 0.016), vH = mkA('#ffa02e', 0.024), vZ = mkA('#8fa6c8', 0.012), _y = V(0, 1, 0);
function setA(g, from, to, sc) { const d = to.clone().sub(from), L = d.length(), hl = g.w * 6.5 * sc; g.visible = L > 0.004 * sc; if (!g.visible) return; g.position.copy(from); g.quaternion.setFromUnitVectors(_y, d.divideScalar(L)); const k = Math.min(1, L / hl), sl = Math.max(1e-4, L - hl * k); g.h.scale.setScalar(k * sc); g.h.position.y = L - hl * k / 2; g.s.scale.set(sc, sl, sc); g.s.position.y = sl / 2; }

/* ---------- Flugzeug und Rose setzen ---------- */
// cur: { ll, gt, tt, conv, var, griv, mh, f } aus 40-strecke.js; Grösse: in der Ferne mit der Kamera mitwachsend, damit es sichtbar bleibt
const AC = { L: 0.14, up: V(0, 1, 0), fw: V(1, 0, 0), p: V(0, 0, 0), wob: 0, F: null }, _m = new T.Matrix4(); let wobT = 0;
const inChase = () => S.view === 'chase';
function placePlane(dt, now) {
  const k = acKey(), Y = acOf(k); for (const n in TYPES) if (TYPES[n].g) TYPES[n].g.visible = n === k;
  const F = AC.F = frameOf(cur.ll), g = cur.gt * DEG; AC.up = F.up; AC.fw = F.gn.clone().multiplyScalar(Math.cos(g)).addScaledVector(F.ge, Math.sin(g)); const rt = V(0, 0, 0).crossVectors(AC.fw, F.up).normalize();
  const dist = camera.position.distanceTo(F.p); AC.L = inChase() ? 0.16 : clamp(dist * (phone() ? 0.062 : 0.05), 0.16, 2.6); AC.p = F.p.clone().addScaledVector(F.up, AC.L * (S.vec ? 3.2 : 0.42));
  _m.makeBasis(AC.fw, F.up, rt); plane.quaternion.setFromRotationMatrix(_m); plane.position.copy(AC.p); plane.scale.setScalar(AC.L / Y.len); plane.updateMatrixWorld(); if (Y.B.spin) Y.B.spin(dt * 9);
  // Kompass: je schwächer die waagrechte Kraft, desto träger und unruhiger
  wobT += dt; const h = cur.f.h, w = h < 6000 ? Math.pow((6000 - h) / 6000, 1.6) : 0; AC.wob = w * (34 * Math.sin(wobT * 1.7) + 26 * Math.sin(wobT * 0.93 + 1) + 18 * Math.sin(wobT * 3.1 + 2)) * (S.mode === 'probe' && h > 2000 ? 0.12 : 1);
  const R = AC.L * 1.02; rose.visible = S.arrows; rose.scale.setScalar(R * 1.3); rose.position.copy(AC.p).addScaledVector(F.up, -AC.L * (inChase() ? 0.12 : 0.1)); _m.makeBasis(F.ge, F.gn, F.up); rose.quaternion.setFromRotationMatrix(_m);
  const on = c => S.norths.includes(c) ? 1 : 0; roseU.uT.value = n180(cur.conv) * DEG; roseU.uM.value = n180(cur.griv + AC.wob) * DEG; roseU.uH.value = n180(cur.gt) * DEG; roseU.uR.value = S.ring === 't' ? roseU.uT.value : 0; roseU.uSu.value = S.mode === 'sun' && S.season === 'summer' ? sunGrid(S.utc) * DEG : -1;
  roseU.uOn.value.set(on('t'), on('g'), on('m') * (h < 2000 ? 0.55 : 1), 0);
  vecG.visible = S.vec; if (!S.vec) return; const o = AC.p, q = cur.griv * DEG, sc = AC.L * 0.95, s = AC.L * 2.9, H = o.clone().addScaledVector(F.gn, Math.cos(q) * h / cur.f.f * s).addScaledVector(F.ge, Math.sin(q) * h / cur.f.f * s), E = H.clone().addScaledVector(F.up, -cur.f.z / cur.f.f * s);
  setA(vF, o, E, sc); setA(vH, o, H, sc); setA(vZ, H, E, sc);
}
