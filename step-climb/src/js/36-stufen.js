// Reiter Level: die Flugflächen als gläserne Etagen über dem Meer. Auf jeder erlaubten Fläche fliegt eine 787-9; alle haben gleich viel Treibstoff
// verbraucht, wer weiter hinten ist, kam weniger weit (gestreckt: OFF m je Prozent). Die Bugspitzen zeichnen so die Kurve der NM je Tonne.
const yL = fl => (fl - 362) * 3.3, OFF = 15, PX0 = -205, PX1 = 62, PZ = 37;
const xOf = pen => -Math.min(pen, 11.5) * OFF;
const NLV = 7, PLATES = [];
for (let i = 0; i < NLV; i++) {
  const g = group(scene), m = new T.MeshBasicMaterial({ transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide }), sh = new T.Shape(); { const a = PX0, b = PX1, c = PZ, r = 12; sh.moveTo(a + r, -c); sh.lineTo(b - r, -c); sh.quadraticCurveTo(b, -c, b, -c + r); sh.lineTo(b, c - r); sh.quadraticCurveTo(b, c, b - r, c); sh.lineTo(a + r, c); sh.quadraticCurveTo(a, c, a, c - r); sh.lineTo(a, -c + r); sh.quadraticCurveTo(a, -c, a + r, -c); }
  const p = mesh(new T.ShapeGeometry(sh, 6).rotateX(-Math.PI / 2), m, g), e = tubes(2.2); tubeGeo([{ p: sh.getPoints(6).map(q => V(q.x, 0, q.y)), closed: true, c: '#ffffff', a: 1 }], e.geometry); e.material.fragmentShader = 'uniform vec3 uC; varying vec4 vCol; varying float vL; void main(){ gl_FragColor = vec4(uC, 0.95); }'; e.material.uniforms.uC = { value: new T.Color() }; g.add(e); p.renderOrder = 2; e.renderOrder = 3; PLATES.push({ g, m, e, y: null });
}
const GLASS = new T.InstancedMesh(glassGeo(), new T.MeshStandardMaterial({ transparent: true, opacity: 0.62, roughness: 0.25, metalness: 0.1 }), NLV); GLASS.frustumCulled = false; GLASS.renderOrder = 1; scene.add(GLASS); envHooks.push(t => { GLASS.material.envMap = t; GLASS.material.envMapIntensity = 0.6; GLASS.material.needsUpdate = true; });
// OPT und MAX als Rahmen, MAX mit rotem Raster darüber
function frameLine(c, w) { const m = tubes(w); tubeGeo([{ p: [V(PX0 - 14, 0, -PZ - 9), V(PX1 + 14, 0, -PZ - 9), V(PX1 + 14, 0, PZ + 9), V(PX0 - 14, 0, PZ + 9)], closed: true, c, a: 1 }], m.geometry); m.renderOrder = 5; scene.add(m); return m; }
const OPTL = frameLine('#ffe23d', 4.5), MAXL = frameLine('#ff2f45', 3.6), BWL = frameLine('#4fd8ff', 3.6);
const MAXP = mesh(new T.PlaneGeometry(PX1 - PX0 + 28, PZ * 2 + 18).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vP; void main(){ float s = step(0.5, fract((vP.x + vP.z) / 13.0)); gl_FragColor = vec4(1.0, 0.18, 0.27, 0.10 + 0.20 * s); }' }), scene); MAXP.renderOrder = 4;
const CURVE = tubes(4); CURVE.renderOrder = 7; scene.add(CURVE); const FIN = tubes(1.6); FIN.renderOrder = 6; scene.add(FIN);
/* ---------- Widerstand am eigenen Flugzeug (Ansicht Forces): drei Stäbe hintereinander hinter dem Heck ---------- */
const DRG = ['#3d8bff', '#ff9a2e', '#ff3b5c'].map(c => { const m = mesh(new T.CylinderGeometry(2.1, 2.1, 1, 24).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.4 }), scene); return m; });
const AR = { lift: arrow('#3ddc84', 1.1), wt: arrow('#ffffff', 1.1), thr: arrow('#ffe23d', 1.6) }; for (const k in AR) scene.add(AR[k]);
const OWN = { y: null, x: 0, pitch: 0 }, KD = 0.36; let kKey = '';
const forces = () => S.view === 'forces';
function placeLevel(dt, now) {
  const q = calc(); if (S.how === 'step') { const f = stepLevel(); if (f !== S.fl) S.fl = f; } const fl = ownFL(), me = q.at(fl), e = dt ? 1 - Math.exp(-dt * 2.6) : 1, P = plane('b789'), ty = yL(fl), tx = xOf(me.pen), F = forces();
  if (P.g.parent !== scene) scene.add(P.g); P.g.scale.setScalar(1); if (OWN.y === null || !dt) { OWN.y = ty; OWN.x = tx; } const dy = (ty - OWN.y) * e; OWN.y += dy; OWN.x += (tx - OWN.x) * e; OWN.pitch += ((dt ? clamp(dy / dt / 160, -0.12, 0.12) : 0) - OWN.pitch) * Math.min(1, e * 2); P.g.position.set(OWN.x, OWN.y, 0); P.g.rotation.set(0, 0, OWN.pitch + 0.035); spinFans(dt);
  const M4 = new T.Matrix4(), cl0 = new T.Color(); PLATES.forEach((p, i) => { const s = q.lv[i]; p.g.visible = !!s && !F; if (!s) { M4.makeScale(0, 0, 0); GLASS.setMatrixAt(i, M4); return; } p.g.position.y = yL(s.fl); const c = s.ok ? pcol(s.pen, cl0) : cl0.set('#e0243f'); p.m.color.copy(c); p.m.opacity = s.ok ? 0.34 : 0.10; p.e.material.uniforms.uC.value.copy(c); p.x = p.x === undefined || !dt ? xOf(s.pen) : p.x + (xOf(s.pen) - p.x) * e; const hide = F || !s.ok || Math.abs(yL(s.fl) - OWN.y) < 24; if (hide) M4.makeScale(0, 0, 0); else M4.makeTranslation(p.x, yL(s.fl), 0); GLASS.setMatrixAt(i, M4); GLASS.setColorAt(i, cl0.lerp(_ca.set('#ffffff'), 0.45)); });
  GLASS.instanceMatrix.needsUpdate = true; if (GLASS.instanceColor) GLASS.instanceColor.needsUpdate = true;
  OPTL.position.y = yL(q.opt); MAXL.position.y = MAXP.position.y = yL(q.max); BWL.position.y = yL(q.bw); OPTL.visible = MAXL.visible = MAXP.visible = CURVE.visible = FIN.visible = !F; BWL.visible = !F && Math.abs(S.jet) > 1;
  if (kKey !== qKey) { kKey = qKey; const h = P.half, pts = [], cs = []; for (let f = 292; f <= q.max; f += 3) { const s = q.at(f); if (s.pen > 11.4) continue; pts.push(V(xOf(s.pen) + h + 2, yL(f), 0)); cs.push(pcol(s.pen).toArray()); } tubeGeo([{ p: pts, cs, a: 1 }], CURVE.geometry); tubeGeo([{ p: [V(h + 2, yL(290), 0), V(h + 2, yL(434), 0)], c: '#ffffff', a: 0.7, dash: 30 }], FIN.geometry); }
  const D3 = [me.Dp, me.Di, me.Dw]; let x = OWN.x - P.half - 4; DRG.forEach((m, i) => { const L = D3[i] / 1000 * KD; m.visible = F && L > 0.15; m.scale.x = Math.max(L, 0.01); m.position.set(x - L / 2, OWN.y + 2, 0); m.userData.x = x - L / 2; x -= L; }); DRG.end = x;
  for (const k in AR) AR[k].visible = F; if (F) { AR.lift.set(V(OWN.x + 1, OWN.y + 4, 0), V(0, 1, 0), 34 * q.m / 245); AR.wt.set(V(OWN.x + 1, OWN.y - 4, 0), V(0, -1, 0), 34 * q.m / 245); AR.thr.set(V(OWN.x + P.half + 4, OWN.y, 0), V(1, 0, 0), me.D / 1000 * KD); }
}
