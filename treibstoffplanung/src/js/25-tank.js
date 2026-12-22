// Der gläserne Tank links neben der Karte: jede Treibstoffmenge ist eine farbige Schicht, der Spiegel sinkt mit dem Verbrauch. Verbrauchte
// Schichten bleiben als blasser Umriss stehen. Die Marke am Glas zeigt den Treibstoff, der bei der Landung in Porto erwartet wird.
const TK = { w: 2.7, d: 1.9, h: 6.2, cap: 10500 }, TANK = new T.Group(); scene.add(TANK);
const TX = mx(MAP.lon0) - 2.3, TZ = MCZ + 1.2, TY = -0.05;
TANK.position.set(TX, TY, TZ);
const NL = 9, tU = {
  uB: { value: new Float32Array(NL) }, uC: { value: Array.from({ length: NL }, () => new T.Color()) }, uL: { value: 0 }, uT: { value: 0 }, uF: { value: new Float32Array(NL) }, uDk: { value: 0 }, uH: { value: TK.h }, uAny: { value: 0 },
};
const WAVE = 'float wv(vec2 p, float t){ return 0.022 * sin(p.x * 3.1 + t * 1.7) + 0.016 * sin(p.y * 4.3 - t * 1.3 + p.x * 1.1); }';
const PICK = `uniform float uB[${NL}]; uniform vec3 uC[${NL}]; uniform float uF[${NL}]; uniform float uT, uL, uDk, uH, uAny;
 vec3 lay(float y, out float edge, out float foc){ vec3 c = uC[0]; float lo = 0.0; edge = 1.0; foc = uF[0];
  for (int i = 0; i < ${NL}; i++) { if (y >= lo) { c = uC[i]; foc = uF[i]; } if (i > 0 || y > 0.0) edge = min(edge, abs(y - uB[i])); lo = uB[i]; } return c; }`;
const fuelMat = new T.ShaderMaterial({ uniforms: tU, transparent: true, side: T.DoubleSide,
  vertexShader: 'varying vec3 vP, vN, vE; void main(){ vP = position; vec4 m = modelViewMatrix * vec4(position, 1.0); vE = -m.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * m; }',
  fragmentShader: `varying vec3 vP, vN, vE; ${PICK} ${WAVE}
  void main(){ float top = uL + wv(vP.xz, uT); if (vP.y > top) discard; float e, f; vec3 c = lay(vP.y, e, f);
   vec3 n = normalize(vN), v = normalize(vE); float fr = pow(1.0 - abs(dot(n, v)), 3.0);
   float sh = 0.74 + 0.26 * abs(n.x) + 0.10 * sin(vP.x * 2.0 + vP.z * 2.6 + sin(vP.y * 3.0 + uT * 0.5) * 1.1);
   c *= sh; c = mix(c, vec3(1.0), 0.28 * fr); c += c * 0.35 * smoothstep(0.12, 0.0, top - vP.y);
   c = mix(c, c * 0.45, smoothstep(0.022, 0.008, e) * step(0.03, vP.y));
   if (uAny > 0.5) c = mix(mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))), 0.72) * 0.8, c * (1.12 + 0.12 * sin(uT * 3.0)), f);
   gl_FragColor = linearToOutputTexel(vec4(c, 0.95)); }` });
const fuelBody = new T.Mesh(new T.BoxGeometry(TK.w - 0.08, TK.h, TK.d - 0.08, 1, 1, 1).translate(0, TK.h / 2, 0), fuelMat); fuelBody.renderOrder = 2; TANK.add(fuelBody);
const topMat = new T.ShaderMaterial({ uniforms: tU, side: T.DoubleSide,
  vertexShader: `uniform float uL, uT; varying vec3 vP, vE; ${WAVE} void main(){ vec3 p = position; p.y = uL + wv(p.xz, uT); vP = p; vec4 m = modelViewMatrix * vec4(p, 1.0); vE = -m.xyz; gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec3 vP, vE; ${PICK} void main(){ float e, f; vec3 c = lay(max(0.0, uL - 0.01), e, f), n = normalize(cross(dFdx(vE), dFdy(vE))); float fr = pow(1.0 - abs(dot(n, normalize(vE))), 2.0);
   c = mix(c * 1.12, vec3(1.0), 0.16 + 0.5 * fr); if (uL < 0.004) discard; gl_FragColor = linearToOutputTexel(vec4(c, 1.0)); }`, extensions: { derivatives: true } });
const fuelTop = new T.Mesh(new T.PlaneGeometry(TK.w - 0.08, TK.d - 0.08, 24, 18).rotateX(-Math.PI / 2), topMat); fuelTop.renderOrder = 3; fuelTop.frustumCulled = false; TANK.add(fuelTop);
// Verbrauchte Schichten: blass, mit feinen Trennlinien
const ghostMat = new T.ShaderMaterial({ uniforms: tU, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vP; ${PICK} void main(){ if (vP.y < uL || vP.y > uB[${NL - 1}]) discard; float e, f; vec3 c = lay(vP.y, e, f); float a = 0.13 + 0.55 * smoothstep(0.02, 0.006, e); if (uAny > 0.5) a = mix(a * 0.5, a + 0.22, f); gl_FragColor = linearToOutputTexel(vec4(c, a)); }` });
const ghost = new T.Mesh(new T.BoxGeometry(TK.w - 0.1, TK.h, TK.d - 0.1).translate(0, TK.h / 2, 0), ghostMat); ghost.renderOrder = 4; TANK.add(ghost);
/* ---------- Glas, Rahmen, Skala ---------- */
const steel = mStd('#aeb9c6', { metalness: 0.85, roughness: 0.32 }), baseM = mStd('#2b3a50', { metalness: 0.3, roughness: 0.5 });
{
  const box = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; TANK.add(b); return b; };
  box(TK.w + 0.5, 0.3, TK.d + 0.5, 0, -0.16, 0, baseM); box(TK.w + 0.2, 0.07, TK.d + 0.2, 0, 0.0, 0, steel).position.y = -0.03;
  [-1, 1].forEach(a => [-1, 1].forEach(b => { const c = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, TK.h + 0.25, 14), steel); c.position.set(a * TK.w / 2, TK.h / 2 + 0.1, b * TK.d / 2); c.castShadow = true; TANK.add(c); const k = new T.Mesh(new T.SphereGeometry(0.085, 16, 12), steel); k.position.set(a * TK.w / 2, TK.h + 0.24, b * TK.d / 2); TANK.add(k); }));
  [-1, 1].forEach(a => { box(TK.w, 0.06, 0.06, 0, TK.h + 0.16, a * TK.d / 2, steel); box(0.06, 0.06, TK.d, a * TK.w / 2, TK.h + 0.16, 0, steel); });
  const glass = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.04, metalness: 0.0, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide });
  const g = new T.Mesh(new T.BoxGeometry(TK.w, TK.h + 0.12, TK.d).translate(0, TK.h / 2 + 0.06, 0), glass); g.renderOrder = 8; TANK.add(g);
  const sh = new T.Mesh(new T.PlaneGeometry(TK.w * 2.6, TK.d * 3), new T.MeshBasicMaterial({ color: 0x0a1424, transparent: true, opacity: 0.3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(0.3, -0.5, 0.4); TANK.add(sh); TANK.userData.sh = sh.material;
}
const scT = canvasTex(256, 1792), scMat = new T.MeshBasicMaterial({ map: scT.t, transparent: true, depthWrite: false, toneMapped: false });
const scaleM = new T.Mesh(new T.PlaneGeometry(1, TK.h).translate(-0.5, TK.h / 2, 0), scMat); scaleM.position.set(-TK.w / 2 - 0.1, 0, TK.d / 2); scaleM.renderOrder = 9; TANK.add(scaleM);
function drawScale() {
  const g = scT.g, H = 1792, big = TK.cap > 20000 ? 10000 : 2000, sm = big / (big > 5000 ? 5 : 2); g.clearRect(0, 0, 256, H); g.fillStyle = g.strokeStyle = TH.ink; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let v = 0; v <= TK.cap; v += sm) { const y = H - v / TK.cap * H, b = v % big === 0; g.lineWidth = b ? 9 : 5; g.beginPath(); g.moveTo(256, clamp(y, 4, H - 4)); g.lineTo(b ? 196 : 222, clamp(y, 4, H - 4)); g.stroke(); if (b) { g.font = '700 68px ' + FONT; g.fillText(v / 1000 + (v ? ' t' : ''), 182, clamp(y, 34, H - 34)); } }
  scT.t.needsUpdate = true;
}
/* ---------- Marke: erwarteter Treibstoff bei der Landung ---------- */
const MARK = new T.Group(); TANK.add(MARK); const markM = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
{ const w = TK.w + 0.2, d = TK.d + 0.2; [[w, 0.055, 0.055, 0, d / 2], [w, 0.055, 0.055, 0, -d / 2], [0.055, 0.055, d, w / 2, 0], [0.055, 0.055, d, -w / 2, 0]].forEach(q => { const m = new T.Mesh(new T.BoxGeometry(q[0], q[1], q[2]), markM); m.position.set(q[3], 0, q[4]); m.renderOrder = 10; MARK.add(m); }); const c = new T.Mesh(new T.ConeGeometry(0.09, 0.2, 4), markM); c.rotation.z = Math.PI / 2; c.position.set(w / 2 + 0.13, 0, d / 2); MARK.add(c); }
/* ---------- Schichten setzen und beschriften ---------- */
let LAYS = []; const tagN = {}, LEAD = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffffff, toneMapped: false })); LEAD.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(NL * 12), 3)); LEAD.frustumCulled = false; TANK.add(LEAD);
themeHooks.push(d => { tU.uDk.value = d ? 1 : 0; LEAD.material.color.set(d ? '#c8d5ea' : '#34465e'); drawScale(); TANK.userData.sh.opacity = d ? 0.4 : 0.14; });
Object.keys(LAY).forEach(k => { const o = { y: 0, on: false }; tagN[k] = o; o.l = label('lay', LAY[k][0], LAY[k][1], () => V(TANK.position.x + TK.w / 2 + 0.62, TY + o.y, TZ + TK.d / 2), () => o.on, 1); o.l.d.setAttribute('data-ar-keep', ''); });
const markL = label('mk', '', '#ffffff', () => V(TANK.position.x - TK.w / 2 + (phone() ? 0.12 : -0.25), TY + MARK.position.y, TZ + TK.d / 2), () => MARK.visible, 0); markL.d.setAttribute('data-ar-keep', '');
const ORDER = ['frf', 'add', 'alt', 'cont', 'extra', 'disc', 'trip', 'taxi'];   // von unten nach oben
function setLayers(L, names) {
  let y = 0; LAYS = []; for (const k in tagN) tagN[k].on = false;
  ORDER.forEach(k => { const v = L[k] || 0; if (v < 1) return; const h = v / TK.cap * TK.h; LAYS.push({ k, y0: y, y1: y + h, v, c: LAY[k][1] }); y += h; });
  for (let i = 0; i < NL; i++) { const q = LAYS[Math.min(i, LAYS.length - 1)]; tU.uB.value[i] = q.y1; tU.uC.value[i].copy(lin(q.c)); tU.uF.value[i] = S.focus === q.k || (S.focus === 'div' && (q.k === 'alt' || q.k === 'frf')) || (S.focus === 'two' && (q.k === 'add' || q.k === 'frf')) ? 1 : 0; }
  tU.uAny.value = S.focus && Array.from(tU.uF.value).some(v => v) ? 1 : 0;
  spread(names);
}
// Schilder auseinanderziehen, damit sie sich im Bild nicht decken: Abstand nach der Entfernung der Kamera, Reihenfolge bleibt
let gapNow = 0.45, lastNames = null;
function labelGap() { const d = camera.position.distanceTo(V(TANK.position.x, 2, TZ)), g = (phone() ? 23 : 28) * 2 * Math.tan(camera.fov / 2 * DEG) * d / Math.max(200, stage.clientHeight); if (Math.abs(g - gapNow) > gapNow * 0.04) { gapNow = g; spread(lastNames); } }
function spread(names) {
  lastNames = names; const gap = gapNow, Y = LAYS.map(q => (q.y0 + q.y1) / 2); for (let r = 0; r < 60; r++) for (let i = 1; i < Y.length; i++) { const e = gap - (Y[i] - Y[i - 1]); if (e > 0) { Y[i] += e / 2; Y[i - 1] -= e / 2; } } const low = 0.05 - Y[0]; if (low > 0) { Y[0] += low; for (let i = 1; i < Y.length; i++) Y[i] = Math.max(Y[i], Y[i - 1] + gap); }
  const p = LEAD.geometry.attributes.position; let n = 0; const z = TK.d / 2, x0 = TK.w / 2 + 0.03;
  LAYS.forEach((q, i) => { const o = tagN[q.k]; o.y = Y[i]; o.on = true; setLabel(o.l, `${names && names[q.k] || LAY[q.k][0]}<small>${kg10(q.v)} kg</small>`, q.c); const m = (q.y0 + q.y1) / 2; p.setXYZ(n++, x0, m, z); p.setXYZ(n++, x0 + 0.2, m, z); p.setXYZ(n++, x0 + 0.2, m, z); p.setXYZ(n++, x0 + 0.5, Y[i], z); });
  LEAD.geometry.setDrawRange(0, n); p.needsUpdate = true;
}
const level = { v: 0 };
function setLevel(kg) { level.v = kg; tU.uL.value = Math.max(0, kg / TK.cap * TK.h); }
