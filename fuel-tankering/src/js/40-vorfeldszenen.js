// Auf dem Vorfeld: Betanken in Palma (oder eben nicht), Reif auf dem kalten Flügeltank, CO₂ als Gaswürfel im Massstab der A321neo.
SRG.visible = false; SRGs.forEach(m => { m.visible = false; });
const W0 = 7645, C0 = 8200;                                                 // Liter je Flügel, Mitteltank (wie treibstoff/)
function setWing(kg) { const l = kg / 0.8, w = Math.min(W0, l / 2), c = Math.max(0, l - 2 * W0); [1, -1].forEach(sd => { TKJ[sd].pl.constant = TKJ[sd].y(w / W0); }); TKJ.c.pl.constant = TKJ.c.y(c / C0); }

/* ---------- Tankwagen mit Schlauch: Bänder zeigen die Strömung ---------- */
const vO = V(0, 0, 0), vN = V(0, 0, 0), qO = new T.Quaternion(), aZ = V(0, 0, 1);
function poseTruck(now, q) {
  const on = S.mode === 'turn' && P.buy > 30; [TK, HOS, HB, CPG, BND].forEach(o => { o.visible = on; }); if (!on) return; const run = S.play && q.s.id === 'turn' && q.u > 0.25 && q.u < 0.75, cu = HOS.userData.curve;
  for (let i = 0; i < 26; i++) { if (!run) { setI(HB, i, 0, 0, 0, 0); continue; } const u = (i / 26 + now * 0.00014) % 1; cu.getPointAt(u, vO); cu.getTangentAt(u, vN); qO.setFromUnitVectors(aZ, vN); O3.position.copy(vO); O3.quaternion.copy(qO); O3.scale.set(1, 1, 1); O3.updateMatrix(); HB.setMatrixAt(i, O3.matrix); } O3.rotation.set(0, 0, 0); HB.instanceMatrix.needsUpdate = true;
  const done = q.s.id === 'turn' ? clamp((q.fob - q.s.fob0) / Math.max(1, P.buy), 0, 1) : q.back ? 1 : 0; TK.show(fmt(Math.round(P.buy * done / 0.8 / 10) * 10), 'litres');
}

/* ---------- Reif auf Ober- und Unterseite über dem kalten Treibstoff ---------- */
const frU = { uF: { value: 0 } }, FROST = group(APR);
{
  const mat = new T.ShaderMaterial({ uniforms: frU, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vU; varying vec3 vP, vN; void main(){ vU = uv; vP = position; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uF; varying vec2 vU; varying vec3 vP, vN;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vP.xz; float a = 0.55 * n(p * 1.3) + 0.3 * n(p * 4.1) + 0.15 * n(p * 13.0), e = smoothstep(0.0, 0.10, vU.x) * smoothstep(1.0, 0.90, vU.x) * smoothstep(0.0, 0.05, vU.y) * smoothstep(1.0, 0.93, vU.y);
        float k = smoothstep(1.0 - uF, 1.25 - uF, a * 0.75 + e * 0.5) * e; float g = n(p * 60.0) * 0.5 + n(p * 140.0) * 0.5; vec3 c = mix(vec3(0.56, 0.78, 1.0), vec3(0.97, 1.0, 1.0), g * 0.75 + 0.25 * k); float l = 0.72 + 0.28 * abs(normalize(vN).y);
        gl_FragColor = linearToOutputTexel(vec4(c * l, k * (0.80 + 0.2 * g))); }` });
  for (const sd of [1, -1]) for (const up of [1, 0]) { const NS = 60, NF = 12, pos = [], uv = [], idx = []; for (let j = 0; j <= NS; j++) for (let i = 0; i <= NF; i++) { const p = E.W[sd].pt(lerp(2.6, 15.7, j / NS), lerp(0.13, 0.63, i / NF), up); pos.push(p.x, p.y + (up ? 0.018 : -0.018), p.z); uv.push(i / NF, j / NS); if (i && j) { const a = j * (NF + 1) + i; idx.push(a, a - 1, a - NF - 1, a - 1, a - NF - 2, a - NF - 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.renderOrder = 5; FROST.add(m); }
}

const pFr = [1, -1].map(sd => E.W[sd].pt(8.5, 0.35, 1)).find(p => p.z > 0) || V(0, 4, 8), lFr = tag('tag', 'Frost', '', '#7dd3fc', () => V(pFr.x, pFr.y + 0.5, pFr.z), () => S.mode === 'frost' && S.frost > 0 && S.view !== 'tanks', 1); lFr.d.setAttribute('data-ar-keep', '');

/* ---------- CO₂ als Gaswürfel ---------- */
const cuU = { uT: { value: 0 }, uDk: { value: 0 } };
function gasCube(col) {
  const g = group(APR), m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({ uniforms: { uT: cuU.uT, uC: { value: lin(col) }, uE: { value: 1 }, uCam: { value: V(0, 0, 0) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uE; uniform vec3 uC, uCam; varying vec3 vP;
      float h(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 d = normalize(vP - uCam), o = vP, iv = 1.0 / d, t1 = max((-0.5 - o) * iv, (0.5 - o) * iv); float L = min(t1.x, min(t1.y, t1.z)), a = 0.0, s = L / 14.0; vec3 q = o + d * s * h(vec3(gl_FragCoord.xy, 1.0));
        float w = 0.0; for (int i = 0; i < 14; i++) { vec3 p = q * 4.0 + vec3(0.0, -uT * 0.12, uT * 0.05); float v = n(p) * 0.6 + n(p * 2.3) * 0.4, k = smoothstep(0.38, 0.72, v) * s * 2.2 + s * 0.30; a += (1.0 - a) * k; w += (1.0 - a) * k * (q.y + 0.5); q += d * s; }
        vec3 e = step(vec3(0.488), abs(vP)); float ed = step(1.5, e.x + e.y + e.z); a = clamp(a, 0.0, 0.86); vec3 c = uC * (0.72 + 0.55 * clamp(w / max(a, 0.05), 0.0, 1.0));
        c = mix(c, vec3(1.0), ed * 0.75); gl_FragColor = linearToOutputTexel(vec4(c, max(a, ed * 0.9))); }` }));
  m.renderOrder = 9; m.position.y = 0.5; g.add(m); const inv = new T.Matrix4(); m.onBeforeRender = (r, sc, cam) => { inv.copy(m.matrixWorld).invert(); m.material.uniforms.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv); m.material.uniformsNeedUpdate = true; };
  const sh = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.05 ; g.add(sh);
  return g;
}
const CUB = { big: gasCube('#6f86a6'), small: gasCube('#f97316'), day: gasCube('#7b8fae') };
const cubeP = { big: [-13, -42], small: [-41, -30], day: [-215, -35] }, cubeE = { big: 0.001, small: 0.001 };
const edgeOf = kg => R.edge(kg / 1000), DAYE = R.edge(R.ECAC.co2 / 365);
Object.keys(CUB).forEach(k => CUB[k].position.set(cubeP[k][0], 0, cubeP[k][1]));
const apV = (k, u) => V(cubeP[k][0], (k === 'day' ? DAYE : cubeE[k]) * u, cubeP[k][1]);
const lBig = tag('tag', 'The whole flight', '', '#6f86a6', () => apV('big', 1.06), () => S.mode === 'co2', 2), lSm = tag('tag', 'Only for carrying fuel', '', COL.burn, () => apV('small', 1.12), () => S.mode === 'co2' && P.x > 1, 1), lDay = tag('tag', 'One day of tankering in Europe', fmt(R.ECAC.co2 / 365) + ' t CO₂', COL.burn, () => apV('day', 1.03), () => S.mode === 'day', 1); [lBig, lSm, lDay].forEach(o => o.d.setAttribute('data-ar-keep', ''));
function poseCubes(dt) {
  const e = dt === null ? 1 : 1 - Math.exp(-dt * 4), c = S.mode === 'co2'; cubeE.big = lerp(cubeE.big, edgeOf(P.co2trip), e); cubeE.small = lerp(cubeE.small, P.x > 1 ? edgeOf(P.co2) : 0.001, e); CUB.big.scale.setScalar(cubeE.big); CUB.small.scale.setScalar(cubeE.small); CUB.day.scale.setScalar(DAYE); CUB.big.visible = c; CUB.small.visible = c && cubeE.small > 0.1; CUB.day.visible = S.mode === 'day'; setLabel(lBig, 'The whole flight', (P.co2trip / 1000).toFixed(1) + ' t CO₂'); setLabel(lSm, 'Only for carrying fuel', fmt(P.co2) + ' kg CO₂');
}
let fr = 0;
function poseAp(now, dt, q) {
  cuU.uT.value = now / 1000 % 1000; const cold = S.mode === 'frost', x = cold || S.view === 'tanks'; setXray(S.view === 'tanks', false); void x; JET.visible = S.view === 'tanks'; setWing(cold ? P.rsv + P.x : q.fob);
  fr = dt === null ? S.frost : lerp(fr, S.frost, 1 - Math.exp(-dt * 0.9)); frU.uF.value = cold ? 0.05 + fr * (0.35 + 0.65 * clamp(P.x / 3000, 0, 1)) : 0; FROST.visible = cold && S.view !== 'tanks' && fr > 0.02 && P.x > 200; poseTruck(now, q); poseCubes(dt);
}
