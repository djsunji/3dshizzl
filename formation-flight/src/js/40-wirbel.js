// Der Wirbel hinter dem Vordermann: Rauchfäden, die sich an den Flügelspitzen aufrollen, die Luft im Querschnitt am Hintermann als Farbe und Pfeile,
// die Karte des gesparten Treibstoffs, der sichere Platz und die Kondensstreifen. Vordermann im Ursprung, Flug nach +x, rechts = +z.
const GAP = () => S.view === 'cockpit' || S.real && S.mode === 'surf' ? CUR.d * FF.NM : 190 + 90 * CUR.d;   // gezeichneter Abstand in m
const COL = { up: '#1fc46b', dn: '#e23d6d', lead: '#ffffff', spot: '#ffe23d' };
const NSTR = 7, STR = [flowTubes(3.2, 1), flowTubes(3.2, 1)]; STR.forEach(m => { m.renderOrder = 4; m.material.uniforms.uB.value = 0.45; ovS.add(m); });
let sKey = '';
function strands() {
  const gap = GAP(), k = [gap | 0, K.sink.toFixed(1), K.drift.toFixed(1), CUR.m.toFixed(0), S.view === 'cockpit'].join(); if (k === sKey) return; sKey = k; const far = S.view === 'cockpit' ? 1.0 : gap > 1500 ? 1.12 : 1.55, b2 = FF.AC.a350.b / 2, n = 230;
  STR.forEach((m, si) => {
    const s = si ? 1 : -1, L = []; for (let j = 0; j < NSTR; j++) {
      const r1 = 1.6 + j * 1.75, om = K.G / (2 * Math.PI * (r1 * r1 + K.rc * K.rc)), y0 = s * (b2 - j * 2.6), p = [];
      for (let i = 0; i <= n; i++) { const u = i / n, a = u * far, t = a * K.t, roll = smooth(a, 0, 0.16), cy = lerp(b2 - 3, K.h, smooth(a, 0, 0.4)) * s, th = (s > 0 ? Math.PI : 0) + s * (om * t * (0.35 + 0.65 * roll) + j * 0.9 * roll), y = lerp(y0, cy + Math.cos(th) * r1, roll), z = lerp(1.4 + b2 * 0.07 - j * 0.15, Math.sin(th) * r1, roll); p.push(V(-a * gap - 6, z - K.sink * a, y + K.drift * a)); }
      L.push({ p, c: s < 0 ? '#bfe3ff' : '#ffd9ec', a: 0.95, a1: far > 1.2 ? 0.1 : 0.5, dash: 26 });
    } tubeGeo(L, m.geometry);
  });
}
/* ---------- Querschnitt ---------- */
const CWD = 310, CHT = 104, cutU = { uH: { value: 25 }, uG: { value: 430 }, uRc: { value: 3.3 }, uK: { value: 1 }, uM: { value: 0 }, tM: { value: null }, uT: { value: 0 } };
const CUT = new T.Mesh(new T.PlaneGeometry(CWD, CHT), new T.ShaderMaterial({ uniforms: cutU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uH, uG, uRc, uK, uM, uT; uniform sampler2D tM; varying vec2 vP;
void main(){ float w = 0.0; for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec2 q = vP - vec2(s * uH, 0.0); w += s * uG / 6.2831853 * q.x / (dot(q, q) + uRc * uRc); }
  vec3 up = vec3(0.10, 0.80, 0.42), dn = vec3(0.92, 0.20, 0.42); float m = abs(w), a = 0.10 + 0.62 * smoothstep(0.15, 5.5, m); vec3 c = mix(w > 0.0 ? up : dn, vec3(1.0), 0.25 * smoothstep(4.0, 9.0, m));
  float l = log2(max(m, 0.12)), fw = fwidth(l); c = mix(c, vec3(1.0), 0.45 * (1.0 - smoothstep(0.0, fw * 1.3, abs(fract(l + 0.5) - 0.5))) * step(0.25, m)); float z = 1.0 - smoothstep(0.0, fwidth(w) * 1.6, abs(w)); c = mix(c, vec3(1.0), z * step(length(vP), 130.0) * 0.7);
  if (uM > 0.5) { vec4 d = texture2D(tM, vP / vec2(${CWD}.0, ${CHT}.0) + 0.5); float g = d.r * 60.0 - 30.0, st = step(0.5, fract((vP.x + vP.y) / 7.0)); c = g < 0.0 ? mix(vec3(0.95, 0.72, 0.30), vec3(0.86, 0.14, 0.24), smoothstep(0.0, -9.0, g)) : mix(vec3(0.62, 0.80, 0.95), vec3(0.06, 0.72, 0.36), smoothstep(0.4, 6.0, g)); a = 0.18 + 0.55 * smoothstep(0.4, 5.5, abs(g)); float ro = smoothstep(0.40, 0.55, d.g); c = mix(c, mix(c, vec3(0.13, 0.10, 0.25), 0.8), ro * st); a = max(a, 0.62 * ro); float e = abs(fract(g / 2.0 + 0.5) - 0.5) * 2.0; c = mix(c, vec3(1.0), 0.45 * step(0.8, g) * (1.0 - smoothstep(0.0, fwidth(g) * 1.3, e))); }
  vec2 e2 = smoothstep(vec2(${CWD / 2}.0, ${CHT / 2}.0), vec2(${CWD / 2 - 34}.0, ${CHT / 2 - 16}.0), abs(vP)); gl_FragColor = vec4(c, a * e2.x * e2.y * uK); }` })); CUT.rotation.y = -Math.PI / 2; CUT.renderOrder = 1; ovS.add(CUT);
const MW = 104, MH = 36, mapD = new Uint8Array(MW * MH * 4), mapT = new T.DataTexture(mapD, MW, MH, T.RGBAFormat); mapT.minFilter = mapT.magFilter = T.LinearFilter; cutU.tM.value = mapT; let mKey = '';
function buildMap() { const k = [CUR.d.toFixed(2), CUR.m.toFixed(0), kind()].join(); if (k === mKey) return; mKey = k; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const r = FF.follow(K, K.drift + ((i + 0.5) / MW - 0.5) * CWD, ((j + 0.5) / MH - 0.5) * CHT - K.sink, kind()), o = (j * MW + i) * 4; mapD[o] = clamp((r.save + 30) / 60, 0, 1) * 255; mapD[o + 1] = clamp(Math.max(r.rough, (Math.abs(r.roll) - 40) / 30), 0, 1) * 255; mapD[o + 3] = 255; } mapT.needsUpdate = true; }
// Pfeile der Luft: Richtung und Stärke, Länge begrenzt
const AN = [25, 9], arrG = (() => { const s = new T.Shape(); s.moveTo(-0.5, -0.07); s.lineTo(0.12, -0.07); s.lineTo(0.12, -0.2); s.lineTo(0.5, 0); s.lineTo(0.12, 0.2); s.lineTo(0.12, 0.07); s.lineTo(-0.5, 0.07); return new T.ShapeGeometry(s); })();
const ARR = new T.InstancedMesh(arrG, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide }), AN[0] * AN[1]); ARR.frustumCulled = false; ARR.renderOrder = 2; ovS.add(ARR); let aKey = '';
const _m = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _qy = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.PI / 2), _zx = V(0, 0, 1);
function buildArrows() { const k = [K.G.toFixed(0), K.rc.toFixed(2)].join(); if (k === aKey) return; aKey = k; let n = 0; for (let j = 0; j < AN[1]; j++) for (let i = 0; i < AN[0]; i++) { const y = (i - (AN[0] - 1) / 2) * 10.4, z = (j - (AN[1] - 1) / 2) * 10.4, [v, w] = FF.air(K, y, z), a = Math.hypot(v, w), L = a < 0.35 ? 0 : 3 + 7.5 * Math.min(1, a / 6); _q.setFromAxisAngle(_zx, Math.atan2(w, v)); _q2.copy(_qy).multiply(_q); _m.compose(V(0.2, z, y), _q2, V(Math.max(L, 0.001), Math.max(L, 0.001), 1)); ARR.setMatrixAt(n++, _m); } ARR.instanceMatrix.needsUpdate = true; }
/* ---------- Sicherer Platz, Mitte des Wirbels, Kurs des Vordermanns ---------- */
const RING = tubes(4), UNC = tubes(2.6), TRK = tubes(2.4), AXIS = tubes(2.2); [RING, UNC, TRK, AXIS].forEach((m, i) => { m.renderOrder = 8 + i; ovS.add(m); }); let rKey = '';
const ell = (ry, rz, n) => [...Array(n || 48)].map((_, i) => V(0, Math.sin(i / (n || 48) * TAU) * rz, Math.cos(i / (n || 48) * TAU) * ry));
const SPOT = V(0, 0, 0);
function markers() {
  const gap = GAP(), k = [K.uy.toFixed(1), K.drift.toFixed(1), K.sink.toFixed(1), gap | 0].join(); SPOT.set(-gap, -K.sink, K.drift + FF.SPOT[kind()]); RING.position.copy(SPOT); if (k === rKey) return; rKey = k;
  tubeGeo([{ p: ell(6.5, 5), closed: true, c: COL.spot, a: 1 }], RING.geometry); tubeGeo([-1, 1].map(s => ({ p: ell(K.uy + K.rc, K.uz + K.rc).map(p => V(-gap, p.y - K.sink, p.z + K.drift + s * K.h)), closed: true, c: '#ffffff', a: 0.95, dash: 16 })), UNC.geometry);
  tubeGeo([{ p: seg(V(-30, 0, 0), V(-gap * 1.5, 0, 0), 60), c: '#ffffff', a: 0.95, dash: 34 }], TRK.geometry); tubeGeo([{ p: seg(V(-30, 0, 0), V(-gap * 1.5, -K.sink * 1.5, K.drift * 1.5), 60), c: '#6fd0ff', a: 0.95 }], AXIS.geometry);
}
/* ---------- Kondensstreifen beider Flugzeuge als Volumen ---------- */
const TR = [trail(), trail()];
function placeTrail(t, p, x, y, z, sideRate) { const U = t.U, g = GAP(); p.eng.forEach((e, i) => U.uE.value[i].set(e[0], e[1], e[2], 0)); U.uNE.value = 2; U.uB.value = FF.AC[p.k].b; U.uK.value = p.k === 'a350' ? 1.55 : 1; U.uA.value.set(0, K.t / g); U.uDense.value = 1; U.uOn.value = 0.12; U.uLife.value = 1e9; U.uCut.value = -4; U.uX.value = 200; U.uL.value = -170; U.uO.value.set(x, y, z); const a = -Math.atan2(sideRate, g); U.uF.value.set(Math.cos(a), Math.sin(a)); U.uFlow.value = -flowX % 90000; }
/* ---------- Alles an seinen Ort ---------- */
let shake = 0; const FOL = { p: null, x: 0, bank: 0 };
function placeAir(dt, now) {
  if (S.mode === 'surf') ease(dt); calc(); const g = geese(), gap = GAP(), L = plane('lead'), F = plane(kind()), y = folY(), z = folZ(), crab = S.mode === 'fly' ? 0 : Math.atan2(CUR.wind * FF.KT, K.V), cock = S.view === 'cockpit', fo = S.view === 'forces', fly = S.mode === 'fly';
  for (const k in PL) if (PL[k].g) { if (PL[k].g.parent !== scene) scene.add(PL[k].g); PL[k].g.visible = !g && (k === 'lead' || PL[k] === F && !cock); PL[k].g.scale.setScalar(1); }
  FOL.p = F; FOL.x = -gap; L.g.position.set(0, 0, 0); L.g.rotation.set(0, crab, 0.035);
  shake += dt * 21; const am = RES.rough * (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1), n1 = Math.sin(shake * 1.7) * Math.sin(shake * 0.61), n2 = Math.sin(shake * 1.1 + 2) * Math.sin(shake * 0.37 + 1), roll = RES.lost ? Math.sign(RES.roll) * Math.min(35, (Math.abs(RES.roll) - 100) * 0.5) : RES.roll * 0.03, bk = fly ? FLY.bank : clamp((S.y - CUR.y) * 0.35, -9, 9) + roll; FOL.bank += (bk - FOL.bank) * (dt ? Math.min(1, dt * 4) : 1);
  F.g.position.set(-gap, z + n1 * am * 0.8, y + n2 * am * 0.4); F.g.rotation.set((FOL.bank + n2 * am * 2.2) * DEG, crab, 0.035 + n1 * am * 0.006); aileron(F, clamp(-RES.roll / 100, -1, 1)); planeLife(L, dt, now); planeLife(F, dt, now);
  strands(); buildArrows(); markers(); STR.forEach((m, i) => { m.material.uniforms.uT.value = now / 1000; m.visible = !g && !(cock && !S.peekAir); m.position.set(0, 0, 0); });
  const air = !g && !cock && !fo && (fly ? S.peek : S.map !== 'off'), fm = !fly && S.map === 'fuel'; if (fm || S.card === 'map') buildMap(); CUT.visible = air; ARR.visible = air && !fm; CUT.position.set(-gap - 1.5, -K.sink, K.drift); ARR.position.set(-gap - 1.2, -K.sink, K.drift); cutU.uH.value = K.h; cutU.uG.value = K.G; cutU.uRc.value = K.rc; cutU.uM.value = fm ? 1 : 0;
  RING.visible = !g && !fo && !cock && (!fly || S.peek); UNC.visible = !g && !fly && !cock && !fo && S.unc === true; TRK.visible = AXIS.visible = !g && !fly && !cock && !fo && Math.abs(CUR.wind) > 0.5;
  if (S.hum && !g) { placeTrail(TR[0], L, 0, 0, 0, K.drift); placeTrail(TR[1], F, -gap, z, y, K.drift); } TR[0].m.visible = S.hum && !g && !fo; TR[1].m.visible = S.hum && !g && !fo && !cock;
}
