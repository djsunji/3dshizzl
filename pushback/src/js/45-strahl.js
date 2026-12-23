// Strahl und Ansaugung: farbiges Feld auf dem Boden (Schattierer rechnet mit den Tabellen aus 05), Stromfäden als Instanzen,
// Gefahrenzonen des Herstellers als Flächen, ein pulsierender Ring für Gefahrenstellen.
const VLIM = [30, 60, 90].map(k => k * PB.KT), VCOL = ['#ffd23c', '#ff8a1f', '#e5263c'];
const JET = group(scene);   // sitzt auf dem Flugzeug, dessen Strahl gezeigt wird
const fieldM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, extensions: { derivatives: true },
  uniforms: { uT: { value: Array.from({ length: 6 }, () => new T.Vector2(1, 1)) }, uN: { value: 3 }, uP: { value: new T.Vector4(1, 0.07, 60, 0) }, uE: { value: new T.Vector4(5.75, 2.3, 1, 1) }, uL: { value: V(15, 30, 46) }, uC1: { value: lin(VCOL[0]) }, uC2: { value: lin(VCOL[1]) }, uC3: { value: lin(VCOL[2]) }, uA: { value: 1 }, uTime: { value: 0 } },
  vertexShader: 'varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec2 uT[6]; uniform int uN; uniform vec4 uP; uniform vec4 uE; uniform vec3 uL; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform float uA; varying vec3 vL;
float ax(float d){ d = max(d, 0.5); float v = 0.0; for (int i = 0; i < 5; i++){ if (i >= uN - 1) break; float d0 = uT[i].y, d1 = uT[i + 1].y; if (i == 0 || d > d0) v = uT[i].x * pow(d / d0, log(uT[i + 1].x / uT[i].x) / log(d1 / d0)); } return min(uP.z, v); }
float jet(float d, float r){ if (d < 0.0) return 0.0; float w = uP.x + uP.y * d; return ax(d) * exp(-r * r / (w * w)); }
void main(){ float d = uE.y - vL.x; float v = max(uE.z * jet(d, vL.z + uE.x), uE.w * jet(d, vL.z - uE.x)); float w = fwidth(v) + 1e-4;
  float a1 = smoothstep(uL.x - w, uL.x + w, v), a2 = smoothstep(uL.y - w, uL.y + w, v), a3 = smoothstep(uL.z - w, uL.z + w, v); if (a1 < 0.01) discard;
  vec3 c = mix(mix(uC1, uC2, a2), uC3, a3); float e = max(max(1.0 - smoothstep(0.0, 2.6 * w, abs(v - uL.x)), 1.0 - smoothstep(0.0, 2.6 * w, abs(v - uL.y))), 1.0 - smoothstep(0.0, 2.6 * w, abs(v - uL.z)));
  gl_FragColor = vec4(mix(c, vec3(1.0), 0.75 * e), a1 * uA * mix(0.55, 0.9, e)); }` });
const FIELD = mesh(new T.PlaneGeometry(1, 1, 80, 10), fieldM, JET); FIELD.renderOrder = -2; FIELD.frustumCulled = false;
let fieldK = '';
function setField(ac, th, amp) {   // amp [links, rechts] 0 … 1: Anteil des Strahls
  const o = PB.AC[ac], q = o.th[th], u = fieldM.uniforms; u.uE.value.set(o.ez, o.noz, amp[0], amp[1]); const k = ac + th; if (fieldK === k) return; fieldK = k;
  q.u.forEach((p, i) => u.uT.value[i].set(p[0], p[1])); u.uN.value = q.u.length; u.uP.value.set(ac === 'b777' ? 1.7 : 1.0, q.k, q.max, 0); u.uL.value.set(...VLIM);
  const R = PB.reach(ac, th, VLIM[0]) * 1.03, W = o.ez + 1.7 * PB.wid(ac, th, R), g = new T.PlaneGeometry(1, 1, Math.max(40, Math.round(R / 3)), 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, o.noz - (p.getX(i) + 0.5) * R, 0.03, p.getY(i) * 2 * W); g.computeBoundingSphere(); FIELD.geometry.dispose(); FIELD.geometry = g;
}
/* ---------- Gefahrenzonen des Herstellers ---------- */
const zoneT = (c, o) => { const t = canvasTex(128, 128, (g, w, h) => { g.fillStyle = c; g.globalAlpha = o; g.fillRect(0, 0, w, h); g.globalAlpha = Math.min(1, o * 2.4); g.strokeStyle = c; g.lineWidth = 15; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 64 - 20, h + 20); g.lineTo(i * 64 + h + 20, -20); g.stroke(); } }).t; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.5, 0.5); return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }); };
const ZM = { in: zoneT('#e01e5a', 0.42), ex: zoneT('#ff8a1f', 0.36), ok: zoneT('#16b364', 0.3), pr: zoneT('#e01e5a', 0.42) }, ZONE = group(JET), edgeM = c => new T.LineBasicMaterial({ color: lin(c).multiplyScalar(1.4), transparent: true, depthWrite: false });
const flatS = (sh, mat, y, c) => { const g = group(ZONE), m = mesh(new T.ShapeGeometry(sh, 48), mat, g, [0, y, 0], [Math.PI / 2, 0, 0]); m.renderOrder = -1; const P = sh.getPoints(48).map(p => V(p.x, y + 0.02, p.y)); P.push(P[0].clone()); const l = new T.Line(new T.BufferGeometry().setFromPoints(P), edgeM(c)); l.renderOrder = 0; g.add(l); return g; };
let zoneK = '';
function setZone(ac, th, eng, kinds) {   // eng: welche Triebwerke [links, rechts]; kinds: 'in', 'ex', 'ok'
  const k = [ac, th, eng, kinds].join(); if (zoneK === k) return; zoneK = k; ZONE.children.slice().forEach(c => { c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); ZONE.remove(c); });
  if (ac === 'dash') { for (const s of [-1, 1]) if (eng[(s + 1) / 2]) { const q = new T.Shape(), x = 5.6, z = s * 4.4; q.moveTo(x + 1.6, z - 3.1); q.lineTo(x + 1.6, z + 3.1); q.lineTo(x - 1.6, z + 3.1); q.lineTo(x - 1.6, z - 3.1); q.closePath(); flatS(q, ZM.pr, 0.05, '#e01e5a'); } return; }
  const o = PB.AC[ac], q = o.th[th];
  for (const s of [-1, 1]) if (eng[(s + 1) / 2]) { const z = s * o.ez;
    if (kinds.includes('in')) { const c = new T.Shape(), x0 = o.lip - q.aft, h = Math.sqrt(q.R * q.R - q.aft * q.aft), a = Math.atan2(h, -q.aft); c.absarc(o.lip, z, q.R, -a, a, false); c.closePath(); void x0; flatS(c, ZM.in, 0.06, '#ff3d77'); }
    if (kinds.includes('ok')) { const c = new T.Shape(), x = o.lip - q.aft - 0.2; c.moveTo(x, z + s * 1.5); c.lineTo(x, z + s * 12.4); c.lineTo(x - 11, z + s * 12.4); c.lineTo(x - 4.2, z + s * 1.5); c.closePath(); flatS(c, ZM.ok, 0.045, '#22c974'); } }
  if (kinds.includes('ex') && q.cone) { const c = new T.Shape(), a = 15 * DEG, x = o.noz, zl = eng[0] ? -o.ez - 0.8 : o.ez - 0.8, zr = eng[1] ? o.ez + 0.8 : -o.ez + 0.8, L = q.cone, zc = (zl + zr) / 2; c.moveTo(x, zl); c.lineTo(x - L * Math.cos(a), zl - L * Math.sin(a)); c.quadraticCurveTo(x - L * 1.05, zc, x - L * Math.cos(a), zr + L * Math.sin(a)); c.lineTo(x, zr); c.closePath(); flatS(c, ZM.ex, 0.04, '#ff9a3c'); }
}
/* ---------- Stromfäden ---------- */
const NJ = TOUCH ? 420 : 760, NI = TOUCH ? 110 : 200, thread = new T.BoxGeometry(1, 0.035, 0.035);
const fil = n => { const m = new T.InstancedMesh(thread, new T.MeshBasicMaterial({ transparent: true, opacity: 0.72, depthWrite: false }), n); m.frustumCulled = false; m.renderOrder = 4; m.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setColorAt(i, new T.Color(1, 1, 1)); JET.add(m); return m; };
const FJ = fil(NJ), FI = fil(NI), PJ = Array.from({ length: NJ }, () => [rnd(), Math.sqrt(-Math.log(1 - rnd() * 0.93)) * 0.82, rnd() * TAU]), PI2 = Array.from({ length: NI }, () => [rnd(), Math.acos(1 - rnd() * 0.95), rnd() * TAU]);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = V(0, 0, 0), _s = V(1, 1, 1), _x = V(1, 0, 0), _d = V(0, 0, 0), _c = new T.Color(), JC = [lin('#f4f7fb'), lin('#ffd23c'), lin('#ff7a1f'), lin('#e5263c')];
function runThreads(ac, th, amp, now) {   // amp [links, rechts] 0 … 1
  const o = PB.AC[ac], q = o.th[th], D = PB.reach(ac, th, 10), Tl = D / PB.U(ac, th, D) / 2.1 * 1.5; let n = 0;
  for (let i = 0; i < NJ; i++) { const e = i % 2, a = amp[e]; if (a < 0.05) continue; const [ph, rho, az] = PJ[i], s = (now / Tl + ph) % 1, d = D * Math.pow(s, 0.48) * a, w = PB.wid(ac, th, d), r = rho * w, v = PB.UR(ac, th, d / Math.max(a, 0.2), r) * a, L = clamp(v * 0.045, 0.25, 7); const y = Math.abs(o.ey + Math.sin(az) * r - Math.min(o.ey * 0.35, d * 0.02)) + 0.08, z = (e ? 1 : -1) * o.ez + Math.cos(az) * r;
    _p.set(o.noz - d - L / 2, y, z); _d.set(-1, Math.sin(az) * q.k * rho, Math.cos(az) * q.k * rho).normalize(); _q.setFromUnitVectors(_x, _d); const f = smooth(s, 0, 0.06) * (1 - smooth(s, 0.8, 1)), k = ac === 'b777' ? 1.7 : 1; _s.set(L, k * f, k * f); _m.compose(_p, _q, _s); FJ.setMatrixAt(n, _m); _c.copy(v < VLIM[0] ? JC[0] : v < VLIM[1] ? JC[1] : v < VLIM[2] ? JC[2] : JC[3]); FJ.setColorAt(n++, _c); }
  FJ.count = n; FJ.instanceMatrix.needsUpdate = true; FJ.instanceColor.needsUpdate = true; FJ.visible = n > 0; n = 0; const R = q.R ? q.R * 1.45 : 0;
  if (R) for (let i = 0; i < NI; i++) { const e = i % 2, a = amp[e]; if (a < 0.05) continue; const [ph, tt, az0] = PI2[i], s = (now * 0.45 + ph) % 1, r = R * Math.cbrt(1 - s * 0.985) * lerp(0.5, 1, a), az = az0 + 1.2 * s, z0 = (e ? 1 : -1) * o.ez; _d.set(Math.cos(tt), Math.sin(tt) * Math.sin(az), Math.sin(tt) * Math.cos(az)); _p.set(o.lip, o.ey, z0).addScaledVector(_d, r); if (_p.y < 0.06) _p.y = 0.06; const L = clamp(1.6 / (r * r) * R * 0.5, 0.16, 1.3); _q.setFromUnitVectors(_x, _d); const f = smooth(s, 0, 0.12); _s.set(Math.min(L, r * 0.7), f, f); _m.compose(_p, _q, _s); FI.setMatrixAt(n, _m); _c.copy(r < q.R ? JC[3] : JC[0]); FI.setColorAt(n++, _c); }
  FI.count = n; FI.instanceMatrix.needsUpdate = true; FI.instanceColor.needsUpdate = true; FI.visible = n > 0;
}
/* ---------- Propellerkreis der Dash 8: fast unsichtbare Scheibe ---------- */
// Ring für die Gefahrenstelle, immer sichtbar
const ringT = canvasTex(256, 256, g => { g.lineWidth = 15; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(128, 128, 110, 0, TAU); g.stroke(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(128, 128, 110, 0, TAU); g.stroke(); }).t;
const RING = new T.Sprite(new T.SpriteMaterial({ map: ringT, transparent: true, depthTest: false, depthWrite: false })); RING.renderOrder = 50; scene.add(RING);
// Mass zwischen zwei Punkten am Boden (Flügelspitzen)
const GAPL = group(scene); { const m = new T.MeshBasicMaterial({ color: lin('#ffffff'), depthTest: false, transparent: true }); GAPL.b = mesh(new T.BoxGeometry(1, 0.12, 0.12), m, GAPL); GAPL.e = [-1, 1].map(() => mesh(new T.BoxGeometry(0.12, 1.6, 0.12), m, GAPL)); GAPL.traverse(o => { o.renderOrder = 40; }); }
