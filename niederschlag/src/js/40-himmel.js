// Draussen: Landschaft (Schweizer Seeland), Himmel, Niederschlag, Teilchen im Grossformat. Reiter Cloud: Wolken, Bahn eines Teilchens, 0-Grad-Linie.
// Gelände: echte Höhen (AWS Terrain Tiles) und Luftbild (SWISSIMAGE © swisstopo) aus vogelschlag/. In den Tropen (warme Wolke) liegt Meer darunter.
const texL = new T.TextureLoader(), SKY = { sun: V(-0.45, 0.62, 0.65).normalize() }, HZ = 'vec3(0.66, 0.77, 0.88)';
{ const s = new T.DirectionalLight(0xfff4e2, 1.9); s.position.copy(SKY.sun).multiplyScalar(100); out.add(s, new T.HemisphereLight(0xdcebff, 0x5a6b58, 0.95)); }
const skyU = { uGrey: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
  fragmentShader: `uniform float uGrey; varying vec3 vP; void main(){ float e = normalize(vP).y; vec3 c = mix(${HZ}, vec3(0.36, 0.58, 0.85), smoothstep(0.0, 0.14, e)); c = mix(c, vec3(0.10, 0.24, 0.52), smoothstep(0.10, 0.45, e)); c = mix(c, mix(vec3(0.70, 0.76, 0.82), vec3(0.40, 0.50, 0.62), smoothstep(0.0, 0.4, e)), uGrey); gl_FragColor = vec4(c, 1.0); }` }));
sky.renderOrder = -10; out.add(sky);
const landU = { tG: { value: null }, uOk: { value: 0 }, uSun: { value: SKY.sun }, uSea: { value: 0 }, uSnow: { value: -999 }, uT: clock };
{ const b = atob(LANDFAR.h), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const h = new Int16Array(u.buffer), n = LANDFAR.n, P = new Float32Array(n * n * 3), UV = new Float32Array(n * n * 2), I = [];
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { P.set([(LANDFAR.x + i * LANDFAR.s) / 1000, Math.max(0, h[k] / 4000), (LANDFAR.z + j * LANDFAR.s) / 1000], k * 3); UV.set([i / (n - 1), j / (n - 1)], k * 2); if (i < n - 1 && j < n - 1) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals();
  landU.tG.value = texL.load('../vogelschlag/fern.webp', t => { t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; landU.uOk.value = 1; }, undefined, () => {}); landU.tG.value.flipY = false;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: landU, vertexShader: 'uniform float uSea; varying vec2 vU; varying vec3 vN; varying vec3 vW; void main(){ vU = uv; vN = normal; vec3 p = position; p.y *= 1.0 - uSea; vW = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: `uniform sampler2D tG; uniform float uOk; uniform float uSea; uniform float uSnow; uniform float uT; uniform vec3 uSun; varying vec2 vU; varying vec3 vN; varying vec3 vW; ${NOISE}
void main(){ vec3 g = texture2D(tG, vU).rgb; vec3 c = mix(vec3(0.36, 0.45, 0.28), g, uOk); float li = max(dot(normalize(vN), uSun), 0.0); float lum = dot(c, vec3(0.3, 0.6, 0.1)); vec3 sn = vec3(0.80, 0.86, 0.93) * (0.55 + 0.9 * lum); c = mix(c, sn, (1.0 - smoothstep(uSnow - 1.2, uSnow + 1.2, vW.x)) * 0.88); c *= 0.52 + 0.72 * li;
  float dc = distance(cameraPosition, vW); c *= 1.0 + (fbm(vec3(vW.xz * 26.0, 1.0)) * 0.6 + vn(vec3(vW.xz * 140.0, 4.0)) * 0.4 - 0.5) * 0.7 * (1.0 - smoothstep(3.0, 14.0, dc)); float w = fbm(vec3(vW.xz * 2.2, uT * 0.12)); vec3 V = normalize(cameraPosition - vW); vec3 sea = mix(vec3(0.02, 0.17, 0.30), vec3(0.05, 0.38, 0.48), w); sea += vec3(0.55, 0.70, 0.82) * pow(1.0 - max(V.y, 0.0), 4.0) * 0.6; sea += vec3(0.9) * smoothstep(0.70, 0.80, fbm(vec3(vW.xz * 9.0, uT * 0.3))) * 0.22; c = mix(c, sea, uSea);
  float d = distance(cameraPosition, vW), ed = max(abs(vW.x), abs(vW.z)); float f = max(1.0 - exp(-d * d / 9500.0), smoothstep(44.0, 62.0, ed)); gl_FragColor = vec4(mix(c, ${HZ}, f), 1.0); }` })); out.add(m);
  const base = new T.Mesh(new T.CircleGeometry(880, 48), new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `void main(){ gl_FragColor = vec4(${HZ}, 1.0); }` })); base.rotation.x = -Math.PI / 2; base.position.y = -0.4; out.add(base); }

/* ---------- Linien fester Breite in Pixeln ---------- */
function ribbon(P, w, o) { // P: [[x, y, z, '#farbe', u]], u Anteil der Zeit; uCut blendet den Rest ab
  o = o || {}; const n = P.length - 1, A = [], B = [], M = [], C = [], I = [], c = new T.Color(); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = P[i], b = P[i + 1]; A.push(a[0], a[1], a[2]); B.push(b[0], b[1], b[2]); M.push(k < 2 ? 0 : 1, k % 2 ? 1 : -1, k < 2 ? a[4] || 0 : b[4] || 0); c.set((k < 2 ? a : b)[3]); C.push(c.r, c.g, c.b); if (!k) I.push(...[0, 1, 2, 2, 1, 3].map(q => q + i * 4)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 3)); g.setAttribute('aM', new T.Float32BufferAttribute(M, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const U = { uRes: RES, uW: { value: w }, uCut: { value: 2 }, uA: { value: o.a || 1 }, uDash: { value: o.dash || 0 } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: !o.over, side: T.DoubleSide,
    vertexShader: 'attribute vec3 aB; attribute vec3 aM; attribute vec3 aC; uniform vec2 uRes; uniform float uW; varying vec3 vC; varying vec3 vM; void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(aB, 1.0); vC = aC; vM = aM; vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(1.0, 0.0) : normalize(d); vec4 p = aM.x < 0.5 ? a : b; p.xy += (vec2(-d.y, d.x) * aM.y + d * (aM.x * 2.0 - 1.0) * 0.4) * uW / uRes * p.w; gl_Position = p; }',
    fragmentShader: 'uniform float uCut; uniform float uA; uniform float uDash; varying vec3 vC; varying vec3 vM; void main(){ float e = abs(vM.y); if (uDash > 0.0 && fract(vM.z * uDash) > 0.6) discard; float a = uA * (vM.z <= uCut ? 1.0 : 0.28); gl_FragColor = vec4(mix(vC, vec3(0.03, 0.08, 0.16), smoothstep(0.62, 0.75, e) * 0.85), a * (1.0 - smoothstep(0.85, 1.0, e))); }' })); m.frustumCulled = false; m.renderOrder = o.order || 12; m.U = U; return m;
}

/* ---------- Niederschlag draussen: Striche (Regen) und Punkte (Schnee) ---------- */
// PHASE(x, y) im Shader liefert Farbe und Form: rgb, a = 0 Schnee … 1 Regen. uLow: Höhe, wo alles verdunstet ist
function precip(n, box, phase, U0, o) {
  o = o || {}; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); const q = new Float32Array(n * 4), r = rng(o.seed || 19); for (let i = 0; i < n; i++) q.set([r(), r(), r(), r()], i * 4); g.setAttribute('aQ', new T.InstancedBufferAttribute(q, 4)); g.instanceCount = n;
  const U = Object.assign({ uRes: RES, uT: clock, uB: { value: new T.Vector4(...box) }, uTop: { value: 5 }, uLow: { value: -1 }, uLean: { value: 0 }, uSp: { value: 0.35 }, uA: { value: 0.75 }, uKeep: { value: 1 } }, U0);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute vec4 aQ; uniform vec2 uRes; uniform float uT; uniform vec4 uB; uniform float uTop; uniform float uLow; uniform float uLean; uniform float uSp; uniform float uKeep; varying vec4 vC; varying vec2 vQ; ${phase}
void main(){ float x = mix(uB.x, uB.y, aQ.x), z = mix(uB.z, uB.w, aQ.z), top = TOP(x), y = top * (1.0 - fract(aQ.y + uT * uSp * (0.8 + 0.4 * aQ.w) / top)); vec4 ph = PHASE(x, y); vec3 P = vec3(x + uLean * (top - y), y, z); float l = mix(0.012, 0.24, ph.a), w = mix(1.9, 1.15, ph.a);
  vec4 a = projectionMatrix * modelViewMatrix * vec4(P, 1.0), b = projectionMatrix * modelViewMatrix * vec4(P + vec3(-uLean * l, l, 0.0), 1.0); vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(0.0, 1.0) : normalize(d); vec4 p = position.x < 0.5 ? a : b; p.xy += (vec2(-d.y, d.x) * position.y + d * (position.x * 2.0 - 1.0) * w) * w * uRes.y / 700.0 / uRes * p.w;
  float ed = smoothstep(0.0, 0.12, aQ.x) * smoothstep(1.0, 0.88, aQ.x); vC = vec4(ph.rgb, (uLow > 0.0 ? smoothstep(uLow, uLow + 1.5, y) : 1.0) * mix(0.35, 1.0, ed) * step(aQ.w, uKeep) * smoothstep(top, top - 0.3, y)); vQ = vec2(position.x, position.y); gl_Position = p; }`,
    fragmentShader: 'uniform float uA; varying vec4 vC; varying vec2 vQ; void main(){ float a = vC.a * uA * (1.0 - vQ.y * vQ.y * 0.7); if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); }' })); m.frustumCulled = false; m.renderOrder = 8; m.U = U; return m;
}

/* ---------- Teilchen im Grossformat: zeigt, was an der Stelle gerade fällt ---------- */
let _f3 = null; const flake3 = () => { const U = iceU(), m = new T.Mesh(_f3 || (_f3 = flakeGeo(3)), iceMat(U)); m.U = U; return m; };
function bigSet() { const g = new T.Group(), M = { cloud: bead(0.55), drizzle: bead(0.75), rain: dropMesh(2.0), crystal: ice('dendrite', 23), flake: flake3(), graupel: graupel(), hail: hailStone(), pellet: pellet(), super: bead(1, '#f0b8ff') }; M.flake.scale.setScalar(0.62); M.melting = flake3(); M.melting.scale.setScalar(0.55); M.melting.U.uWet.value = 1; { const b = bead(0.42); b.position.y = -0.2; const w = new T.Group(); w.add(M.melting, b); M.melting = w; } M.snow = M.flake; for (const k in M) { M[k].visible = false; g.add(M[k]); }
  const ring = new T.Mesh(new T.RingGeometry(1.28, 1.36, 64), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false })), disc = new T.Mesh(new T.CircleGeometry(1.3, 64), new T.MeshBasicMaterial({ color: 0x14365e, transparent: true, opacity: 0.72, depthWrite: false })); disc.position.z = -0.02; const lens = new T.Group(); lens.add(disc, ring); lens.position.set(0, 0, 0); disc.renderOrder = 13; ring.renderOrder = 14; g.add(lens); g.lens = lens; for (const k in M) M[k].traverse(o => { o.renderOrder = 14; });
  g.setKind = k => { if (g.k === k) return; g.k = k; for (const j in M) M[j].visible = false; M[k].visible = true; ring.material.color.set(PH[k]); }; g.face = () => { lens.quaternion.copy(camera.quaternion); const d = V(0, 0, 0).subVectors(camera.position, g.position).normalize(); lens.position.copy(d).multiplyScalar(-1.1); for (const j in M) if (M[j].visible) { M[j].rotation.y = clock.value * 0.5; if (/crystal|flake|snow|melting/.test(j)) M[j].rotation.x = 0.75; } }; return g;
}

/* ---------- Wolken als Volumen, hinten bei z < 0: die Bahn davor bleibt frei ---------- */
function puffs(list, o) { try { const w = makeVolumenWolke(T, list, Object.assign({ renderer, sun: SKY.sun, uniforms: { uSun: { value: SKY.sun }, uT: clock }, steps: COARSE ? 60 : 96, res: 80 }, o)); return w ? w.mesh : new T.Group(); } catch (e) { console.warn('Wolke', e); return new T.Group(); } }
const CLOUDS = {
  warm: { n: 'Warm cumulus', s: 'Tropics, no ice', zero: 4.83, top: 4, base: 0.7, tr: warmTrack, px: [-1.1, 1.5, -1.7, 0.3], pn: 900, lean: 0.02, t: 'RA', T: 30, sea: 1, grey: 0.05, H: 5.1 },
  ns: { n: 'Nimbostratus', s: 'Layer cloud, steady rain', zero: 2.4, top: 7, base: 1.0, tr: nsTrack, px: [-9, 9, -5, 0.5], pn: 5200, lean: 0.12, t: 'RA', T: 34, sea: 0, grey: 0.7, H: 7.2 },
  cb: { n: 'Cumulonimbus', s: 'Showers and hail', zero: CB.zero, top: 12, base: 1.4, px: [0.4, 5.6, -3.2, 0.3], pn: 2600, lean: 0.03, t: 'GR', T: 36, sea: 0, grey: 0.18, H: 12.6 },
  st: { n: 'Stratus', s: 'Low and thin, drizzle', zero: 1.33, top: 0.7, base: 0.25, tr: stTrack, px: [-2.2, 2.2, -1.6, 0.25], pn: 1500, lean: 0.05, t: 'DZ', T: 26, sea: 0, grey: 0.8, H: 1.0 },
  virga: { n: 'Virga', s: 'Rain that never lands', zero: 3.1, top: 5.4, base: 3.5, tr: virgaTrack, px: [-5, 5, -3.5, 0.4], pn: 2600, lean: 0.22, t: '–', T: 28, sea: 0, grey: 0.15, H: 5.8 },
};
const cloudG = new T.Group(); out.add(cloudG);
const PH_CL = 'uniform float uZero; uniform vec3 uCol; float TOP(float x){ return uTop; } vec4 PHASE(float x, float y){ float u = smoothstep(uZero, uZero - 0.35, y); return vec4(mix(vec3(1.0), uCol, u), u); }';
function cloudList(k) {
  const L = [], r = rng(k.length * 97 + 5), c = CLOUDS[k];
  if (k === 'ns') { for (let i = 0; i < 90; i++) { const x = -15 + 30 * r(), z = -1.6 - 6 * r(), y = 2.0 + 4.7 * r(); L.push([x, y, z, 2.6 + r(), 1.0 + 0.5 * r(), 1.5 + 0.6 * r(), 0.35 + 0.65 * (y - 2.0) / 4.7, 0]); } }
  else if (k === 'st') { for (let i = 0; i < 90; i++) L.push([-4 + 8 * r(), 0.42 + 0.1 * r(), -0.35 - 2.2 * r(), 0.5 + 0.3 * r(), 0.16 + 0.06 * r(), 0.32 + 0.14 * r(), 0.45 + 0.4 * r(), 0]); }
  else if (k === 'virga') { for (let i = 0; i < 70; i++) L.push([-8 + 16 * r(), 4.25 + 0.95 * r(), -1.3 - 4 * r(), 1.5 + 0.8 * r(), 0.55 + 0.25 * r(), 1.1 + 0.4 * r(), 0.5 + 0.5 * r(), 0]); }
  else if (k === 'warm') { for (let i = 0; i < 46; i++) { const h = r(), w = 1.35 - 0.55 * h, a = r() * TAU, d = Math.sqrt(r()) * w; L.push([Math.cos(a) * d - 0.1, 1.05 + 2.8 * h, -1.35 + Math.sin(a) * d * 0.62, 0.62 - 0.12 * h, 0.5, 0.5, 0.35 + 0.65 * h, 0]); } }
  else { for (let i = 0; i < 70; i++) { const h = r(), w = 2.5 - 0.7 * h, a = r() * TAU, d = Math.sqrt(r()) * w; L.push([Math.cos(a) * d + 0.2, 2.2 + 7.8 * h, -2.7 + Math.sin(a) * d * 0.72, 1.15, 1.0, 0.95, 0.3 + 0.7 * h, 0]); } for (let i = 0; i < 60; i++) { const a = r() * TAU, d = Math.sqrt(r()); L.push([1.9 + Math.cos(a) * d * 6.4, 10.9 + 0.5 * r() - 0.2 * d, -3.2 + Math.sin(a) * d * 2.0, 1.5, 0.55 + 0.25 * (1 - d), 1.1, 0.75 + 0.25 * r(), 0]); } for (let i = 0; i < 16; i++) L.push([-4.4 + 2 * r(), 2 + 1.3 * r() * r(), -2 - 1.6 * r(), 0.7, 0.55, 0.6, 0.5, 0]); }
  return L;
}
const big = bigSet(); cloudG.add(big); let CC = null;
const zeroLine = { m: null };
function buildCloud(k) { const c = CLOUDS[k]; if (c.g) return c; c.g = new T.Group(); cloudG.add(c.g); c.g.add(puffs(cloudList(k), { density: k === 'st' ? 9 : k === 'cb' ? 3.2 : k === 'warm' ? 6 : 1.7 }));
  c.p = precip(c.pn, c.px, PH_CL, { uZero: { value: c.zero }, uCol: { value: new T.Color(k === 'st' ? '#7ab8ea' : '#3c8fe8') }, uTop: { value: k === 'cb' ? 5.5 : k === 'warm' ? 2.2 : k === 'st' ? 0.45 : c.top - 1.2 }, uLean: { value: c.lean }, uLow: { value: k === 'virga' ? 1.1 : -1 }, uSp: { value: k === 'st' ? 0.05 : 0.5 } }); c.g.add(c.p);
  if (k === 'st') { c.p.material.vertexShader = c.p.material.vertexShader.replace('mix(0.012, 0.24, ph.a)', '0.012'); }
  if (k === 'cb' || k === 'warm') { const w = k === 'cb' ? 1 : 0.42; c.up = streaks(k === 'cb' ? 70 : 34, [1.7 * w, (k === 'cb' ? 4.8 : 1.6), 0.8 * w], { a: 1, w: 3.4, c: '#ff9500', seed: 71 }); c.up.position.set(k === 'cb' ? 0.1 : -0.35, k === 'cb' ? 5.4 : 2.1, 0.1); c.up.U.uL.value = k === 'cb' ? 0.9 : 0.35; c.up.renderOrder = 9; c.g.add(c.up); }
  const W = k === 'st' ? 3 : k === 'warm' ? 3.2 : k === 'cb' ? 7 : 10, Z = 0.55; c.W = W; if (c.zero < c.H + 0.5) { const P = []; for (let i = 0; i <= 40; i++) P.push([-W + 2 * W * i / 40, c.zero, Z, '#58d0ff', i / 40]); c.g.add(ribbon(P, 2.4, { dash: 20, order: 11 })); } return c; }
const cloudT = () => CLOUDS[S.cloud].T;
function setCloud() { const c = buildCloud(S.cloud); for (const k in CLOUDS) if (CLOUDS[k].g) CLOUDS[k].g.visible = k === S.cloud; if (S.cloud === 'cb') { if (c.w !== S.w) { c.w = S.w; const h = hailNow(); c.run = { L: h.L, T: h.T }; c.dirty = true; } } else if (!c.run) { c.run = c.tr(); c.dirty = true; }
  if (c.dirty) { c.dirty = false; if (c.path) { c.g.remove(c.path); c.path.geometry.dispose(); } const L = c.run.L, n = Math.min(260, L.length - 1), P = []; for (let i = 0; i <= n; i++) { const q = L[Math.round(i / n * (L.length - 1))]; P.push([q.x, q.y, 0.6, PH[q.k], i / n]); } c.path = ribbon(P, 4.6, { order: 12 }); c.g.add(c.path); }
  landU.uSea.value = c.sea; landU.uSnow.value = -999; skyU.uGrey.value = c.grey; CC = c; }
const cloudAt = () => { const L = CC.run.L, i = clamp(S.t / cloudT(), 0, 1) * (L.length - 1), k = Math.min(L.length - 2, Math.floor(i)), f = i - k, a = L[k], b = L[k + 1]; return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), D: lerp(a.D, b.D, f), T: a.T, w: a.w, v: a.v, k: a.k, wet: a.wet, t: lerp(a.t, b.t, f) }; };
const bigR = () => S.cloud === 'st' ? 0.065 : S.cloud === 'warm' ? 0.24 : S.cloud === 'cb' ? 0.62 : 0.42;
let Q = null;
function placeCloud(dt) { setCloud(); Q = cloudAt(); const R = bigR(); big.position.set(Q.x, Math.max(Q.y, 0) + (S.t >= cloudT() - 0.01 ? R * 0.9 : 0), 0.75); big.setKind(Q.k); big.scale.setScalar(R); big.face(); CC.path.U.uCut.value = S.t / cloudT(); if (CC.up) CC.up.U.uP.value = (CC.up.U.uP.value + dt * (S.cloud === 'cb' ? S.w / 35 * 0.28 : 0.2)) % 1; if (S.cloud === 'cb') CC.p.U.uKeep.value = clamp(S.w / 30, 0.35, 1); }

/* ---------- Flugzeug: A321neo, vergrössert ---------- */
const jet = new T.Group(); out.add(jet);
function envFor() { const es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), sky.material)); const pm = new T.PMREMGenerator(renderer), t = pm.fromScene(es, 0.03).texture; pm.dispose(); return t; }
let jetOk = false;
function buildJet() { if (jetOk) return; jetOk = true; try {
  const A = window.makeA321(T, renderer, { srgb: true }); A.ROOT.traverse(c => { if (c.isSprite) c.visible = false; else if (c.userData && c.userData.kind === 'beam') c.visible = false; if (c.isMesh) c.castShadow = c.receiveShadow = false; }); for (const s of A.surfs) s.piv.quaternion.identity();
  if (A.gearN) A.gearN.grp.rotation.z = 92 * DEG; for (const m of A.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); } for (const b of A.braces) b.visible = false;
  A.ROOT.updateMatrixWorld(true); const c = new T.Box3().setFromObject(A.ROOT).getCenter(V(0, 0, 0)); A.ROOT.position.sub(c); jet.add(A.ROOT); out.environment = envFor(); } catch (e) { console.error('A321', e); } }

/* ---------- Beschriftungen ---------- */
const CLL = (h, get, o) => mkLabel(h, 'tag', get, Object.assign({ pr: 3, c: '#9fd0ff' }, o, { show: () => S.mode === 'cloud' && !!CC && (!o || !o.on || o.on()) }));
const bigLb = CLL('', () => V(big.position.x, big.position.y + bigR() * 1.45, 0.75), { pr: 0 });
const zeroLb = CLL('', () => V(-CC.W * 0.86, CC.zero, 0.55), { pr: 1, c: '#58d0ff', on: () => CC.zero < CC.H + 0.5 });
CLL('Updraught', () => V(S.cloud === 'cb' ? -0.6 : -0.75, S.cloud === 'cb' ? 7.4 : 3.1, 0.4), { pr: 2, c: '#ff9500', on: () => !!CC.up });
CLL('Cloud base', () => V(CC.W * (S.cloud === 'warm' ? 0.42 : 0.5), CC.base, 0), { pr: 4, on: () => S.cloud !== 'cb' && S.cloud !== 'ns' });
CLL('Anvil of ice crystals', () => V(5, 11.4, -1), { pr: 4, c: '#ffffff', on: () => S.cloud === 'cb' });
CLL('Dry air: drops evaporate', () => V(2.6, 1.9, 0.2), { pr: 2, c: '#ffc233', on: () => S.cloud === 'virga' });
CLL('−38 °C: no liquid water above', () => V(-5.2, (25 + 38) / 6.8, 0.4), { pr: 3, c: '#ffffff', on: () => S.cloud === 'cb' });
mkLabel('A321neo<small>enlarged</small>', 'tag', () => jet.position.clone().add(V(0, jet.scale.x * 9, 0)), { pr: 4, c: '#8c9cab', show: () => !inMicro() && jet.visible });
function hudCloud() { const q = Q; if (!q) return ''; return row('Particle', PN[q.k]) + row('Diameter', len(q.D)) + row('Height', ftOf(Math.max(0, q.y))) + row('Temperature', tC(q.T)) + row('Falls at', spd(q.v)) + row('Updraught here', q.w > 0.05 ? f1(q.w) + ' m/s' : 'none', '', 1) + row('Time', Math.round(q.t / 60) + ' min', '', 1); }
function callCloud() { const q = Q; if (!q) return null; const end = S.t >= cloudT() - 0.05; if (S.cloud === 'virga' && end) return ['amber', 'Virga', 'Evaporated before it reached the ground']; if (end) return ['green', 'On the ground', q.k === 'hail' ? 'Hail, ' + len(q.D) : q.k === 'drizzle' ? 'Drizzle, ' + len(q.D) : 'Rain, ' + len(q.D)];
  if (q.w > q.v + 0.02) return ['amber', 'Rising', 'Updraught stronger than the fall']; if (q.k === 'hail' && q.T > 0) return ['blue', 'Below the 0 °C level', 'The hailstone starts to melt']; if (q.k === 'melting') return ['blue', 'Melting layer', 'Snow turns into rain']; return ['blue', 'Falling', { cloud: 'Hardly any fall speed yet', crystal: 'Grows from vapour', flake: 'Crystals hook together', graupel: 'Collects supercooled droplets', hail: 'Too heavy for the updraught', rain: S.cloud === 'virga' ? 'Shrinking in dry air' : 'Collects droplets on the way', drizzle: 'Small and slow' }[q.k] || '']; }
