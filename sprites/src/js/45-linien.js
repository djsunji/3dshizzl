// Hilfen im Bild: Schichten der Atmosphäre, Ladungen in der Wolke, Feld über der Wolke, Sichtlinien im Reiter Spot.
const LAYER = tubes(1.3), SEHEN = tubes(2.2); LAYER.material.depthTest = SEHEN.material.depthTest = true; ortO.add(LAYER, SEHEN); LAYER.renderOrder = 2; let lyK = '', seK = '';
const showLay = () => S.labels && (S.mode === 'lights' && S.view === 'side' || S.mode === 'trigger' && S.view === 'side'), layW = () => evNow() === 'elve' ? 300 : evNow() === 'starter' ? 26 : 175;
function layers() {
  LAYER.visible = showLay(); if (!LAYER.visible) return; const st = stormOf(), k = st + evNow(); if (k === lyK) return; lyK = k; const w = layW(), P = (h, c, a, dash) => ({ p: [...Array(61)].map((_, i) => { const x = -w + 2 * w * i / 60; return AT(x, h, 0); }), c, a, dash });
  tubeGeo([P(SP.TROP[st], '#9ec5ff', 0.42, 60), ...(evNow() === 'starter' ? [] : [P(50, '#9ec5ff', 0.42, 60), P(90, '#8df0b0', 0.42, 60)])], LAYER.geometry);
}
/* ---------- Ladungen: Plus und Minus im Schnitt ---------- */
const CHG = (() => { const mk = (s, c) => { const K = canvasTex(64, 64), g = K.g; g.fillStyle = c; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, 32); g.lineTo(46, 32); if (s > 0) { g.moveTo(32, 18); g.lineTo(32, 46); } g.stroke(); return K.t; }, tp = mk(1, '#e0364b'), tm = mk(-1, '#2f6fe0'), A = [];
  const add = (x, y, s, weg) => { const m = new T.Sprite(new T.SpriteMaterial({ map: s > 0 ? tp : tm, transparent: true, depthTest: false })); m.position.set(x, y + kr(x, 0), 0.3); m.userData = { s, weg }; ortO.add(m); A.push(m); };
  for (let i = 0; i < 13; i++) add(-82 + i * 10, 6.2 + 0.5 * Math.sin(i * 2.1), 1, true); for (let i = 0; i < 11; i++) add(-74 + i * 11, 9.8 + 0.3 * Math.sin(i * 1.7), -1); for (let i = 0; i < 4; i++) { add(51 + i * 4.6, 5.8 + (i % 2) * 0.8, -1); add(50 + i * 4.8, 11.4 + (i % 2) * 0.7, 1); } return A; })();
/* ---------- Feld gegen Durchbruch auf der Schnittebene ---------- */
const FU = { uM: { value: 1200 }, uK: { value: 0 }, uX: { value: boltAt.x } }, FELD = mesh(new T.PlaneGeometry(260, 78, 1, 1), new T.ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy + vec2(0.0, 56.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uM, uK, uX; varying vec2 vP; const float RH[11] = float[11](${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(z => Math.log(SP.rho(z)).toFixed(4)).join(', ')});
float br(float z){ float q = clamp(z, 0.0, 99.99) / 10.0; int i = int(q); return 3.2e6 * exp(mix(RH[i], RH[i + 1], fract(q))) / 1.225; }
void main(){ float z = vP.y, x = vP.x - uX; vec2 e = vec2(0.0); for (int n = -1; n <= 1; n++) { float h = z - float(n) * ${2 * SP.HI}.0, r2 = x * x + h * h, r = sqrt(r2); e += vec2(3.0 * h * x, 3.0 * h * h - r2) / (r2 * r2 * r); } float E = length(e) * uM * 1000.0 / (2.0 * 3.14159265 * 8.854e-12) * 1e-9 * (1.0 - 0.96 * smoothstep(81.2, 88.0, z)), q = E / br(z); if (z > 89.5) discard;
  vec3 c = q < 1.0 ? mix(vec3(0.16, 0.35, 0.85), vec3(1.0, 0.72, 0.18), smoothstep(0.15, 1.0, q)) : vec3(1.0, 0.24, 0.22); float a = q < 1.0 ? 0.34 * smoothstep(0.06, 1.0, q) : 0.40, l = smoothstep(0.06, 0.0, abs(q - 1.0) / max(fwidth(q) * 14.0, 0.02)); float rd = smoothstep(130.0, 95.0, abs(vP.x)) * smoothstep(17.0, 28.0, z);
  gl_FragColor = vec4(mix(c, vec3(1.0, 0.85, 0.8), l * 0.7), (a + l * 0.35) * uK * rd); }` }), ortO, [0, 56, 0]);
/* ---------- Sichtlinien ---------- */
function sehen() {
  SEHEN.visible = S.mode === 'spot' && S.view === 'geo'; if (!SEHEN.visible) return; const k = [S.D, S.ho].join(); if (k === seK) return; seK = k; const h = hoKm(), o = obsLocal(S.D, h), y = z => V(0, z, 0), q = SP.sight(S.D, h, S.sky), hd = SP.reach(0, h), far = (el, L) => { const a = S.D / RE, up = V(OU.x * Math.sin(a), Math.cos(a), OU.z * Math.sin(a)), f = V(-OU.x * Math.cos(a), Math.sin(a), -OU.z * Math.cos(a)); return o.clone().addScaledVector(f, Math.cos(el * DEG) * L).addScaledVector(up, Math.sin(el * DEG) * L); };
  tubeGeo([{ p: seg(o, y(88)), c: '#ff6b7c', a: 0.95 }, { p: seg(o, y(45)), c: '#ff6b7c', a: 0.95 }, { p: seg(o, far(q.hz, Math.min(S.D * 1.02, hd * 1.6))), c: '#9ec5ff', a: 0.75, dash: 40 }, { p: seg(y(45), y(88)), c: '#ffffff', a: 0.8 }], SEHEN.geometry);
}
function hilfen(dt) {
  layers(); sehen(); const tr = S.mode === 'trigger', sec = tr && S.view === 'side'; CU.uCut.value = sec ? 1 : 0; const live = S.sp !== 'photo', nach = live && !S.hold ? 1 : 0;
  const D = camera.position.distanceTo(controls.target), px = 2 * Math.tan(camera.fov * DEG / 2) * D / stage.clientHeight; for (const m of CHG) { m.visible = sec; const weg = m.userData.weg, a = weg && nach ? S.pol === '+' ? 0.10 + 0.9 * Math.exp(-S.t / 1.5) : 1 : 1; m.material.opacity += (a - m.material.opacity) * Math.min(1, dt ? dt * 8 : 1); m.scale.setScalar(Math.max(2.1, px * 11)); }
  FELD.visible = tr && S.view === 'side'; FU.uM.value = S.M; const f = nach ? smooth(S.t, 0, 0.8) * lerp(0.35, 1, Math.exp(-Math.max(0, S.t - 6) / 18)) : 0.12; FU.uK.value += (f - FU.uK.value) * Math.min(1, dt ? dt * 8 : 1);
}
