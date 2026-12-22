// NTZ und NOZ im Raum: durchscheinende Keile vom Boden bis über den Gleitweg, zwischen den verlängerten Pistenachsen. Die NTZ beginnt an der
// näheren Schwelle und endet, wo das höhere Flugzeug den Gleitweg trifft und die 1,000 ft verloren gehen. Den Boden malt ZONE (25-gelaende.js).
const zMat = (c, o) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o }, uHot: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute float aV; varying float vV; varying vec3 vW; void main(){ vV = aV; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; uniform float uHot; varying float vV; varying vec3 vW; void main(){ float w = fwidth(vV); float nah = smoothstep(0.3, 2.2, length(cameraPosition - vW)); gl_FragColor = vec4(uC, nah * (uO * (0.35 + 0.65 * vV) * (1.0 + uHot) + 0.55 * smoothstep(1.0 - 2.0 * w, 1.0, vV))); }', extensions: { derivatives: true } });
const NTZM = new T.Mesh(new T.BufferGeometry(), zMat('#e0263c', 0.2)), NOZM = [0, 1].map(() => new T.Mesh(new T.BufferGeometry(), zMat('#19b866', 0.12)));
[NTZM, ...NOZM].forEach((m, i) => { m.renderOrder = 4 + i * 0.01; m.frustumCulled = false; m.raycast = () => {}; scene.add(m); });
const topFt = nm => gsFt(nm) + 700;
// Keil zwischen z0 und z1 von x0 bis x1: zwei Seitenwände, Deckel, hintere Stirnseite
function wedge(m, x0, x1, z0, z1) {
  const pos = [], av = [], ix = [], n = 24, xT = THR27.x + Math.max(0, S.stg / 1000), top = x => Y(topFt(Math.max(0, x - xT) / NMK));
  const quad = (a, b, c, d) => { const o = pos.length / 3; for (const [p, v] of [a, b, c, d]) { pos.push(...p); av.push(v); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n);
    for (const z of [z0, z1]) quad([[a, hAt(a, z), z], 0], [[b, hAt(b, z), z], 0], [[b, top(b), z], 1], [[a, top(a), z], 1]);
    quad([[a, top(a), z0], 0.15], [[b, top(b), z0], 0.15], [[b, top(b), z1], 0.15], [[a, top(a), z1], 0.15]); }
  for (const x of [x0, x1]) quad([[x, hAt(x, z0), z0], 0], [[x, hAt(x, z1), z1], 0], [[x, top(x), z1], 1], [[x, top(x), z0], 1]);
  m.geometry.dispose(); const g = m.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(av, 1)); g.setIndex(ix);
}
const ntzEnd = () => THR27.x + Math.max(0, S.stg / 1000) + gsNm(HIGH_FT) * NMK;
let zoneK = '';
function showZones() {
  const zc = -S.sp / 2000, h = NTZ_W / 2000, x0 = THR27.x + Math.max(0, S.stg / 1000), x1 = ntzEnd(), k = [S.sp, S.stg].join();
  if (k !== zoneK) { zoneK = k; const f = Math.min(h, S.sp / 2000 - 0.02); wedge(NTZM, x0, x1, zc - f, zc + f); wedge(NOZM[0], x0, x1, zc + f, 0); wedge(NOZM[1], x0, x1, zc - f, -S.sp / 1000); }
  const on = S.mode === 'ind' && !inCab(S.view), noz = S.noz && S.sp > NTZ_W + 40;
  NTZM.visible = on && S.ntz; NOZM.forEach(m => { m.visible = on && noz; });
  ZONE.uN.value.set(x0, x1, zc, Math.min(h, S.sp / 2000 - 0.02)); ZONE.uNtz.value = NTZM.visible ? 1 : 0; ZONE.uNoz.value = on && noz ? 1 : 0;
  ZONE.uAx.value = inCab(S.view) ? 0 : 1; ZONE.uAxP.value.set(0, -S.sp / 1000, S.mode === 'ind' || S.mode === 'dep' ? 32 : 12);
}
