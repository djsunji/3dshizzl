// Ablauf: aus dem wirklichen Tag und den Zahlen im FMS wird der Start (EF.sim), dazu der blaue Start mit den richtigen Zahlen.
const RUN = { a: null, b: null, T: 1 }, cur = { a: null, b: null };
const CT = { on: false, done: false, c: null, pick: null, score: { n: 0, ok: 0 } };     // Übung «Catch it», siehe 65-uebung.js
const fmsOf = r => r && r.ok ? { v1: r.v1, vr: r.vr, v2: r.v2, T: r.T, flex: r.flex } : null;
const parked = () => { const x = RT.startX(EF.cond(S.q)), R = { park: true, q: S.q, o: S.o, x0: x, ev: [], T: 1, get: () => null, lof: null, tail: null, end: null, stop: null, off: false }; R.tr = [0, 1].map(t => ({ t, x, h: 0, v: 0, th: 0, gam: 0, gear: 1, brk: 0, eng: [0.05, 0.05], lev: 0, gs: 0, a: 0, lim: 9.7, tail: 0, sp: 0, cl: 0 })); return R; };
function recompute() {
  RUN.a = S.fms ? EF.sim(S.q, S.fms, S.o) : parked(); const B = EF.calc(S.q); RUN.B = B; RUN.b = S.cmp && B.ok && S.fms ? EF.sim(S.q, fmsOf(B), S.o) : null; RUN.ref = B.ok ? RUN.b || EF.sim(S.q, fmsOf(B), S.o) : null;
  RUN.T = Math.min(RUN.a.T, (RUN.a.lof ? RUN.a.lof.t + 26 : 999)); S.t = clamp(S.t, 0, RUN.T); setStrips(); buildMarks(); setSurface(); setSock(); PADS.forEach(p => { p.dirty = true; }); changed();
}
const RSF = { color: RM.rwy.color.clone(), r: RM.rwy.roughness };
function setSurface() { const k = S.q.sfc, m = RM.rwy; if (m.userData.k === k) return; const w0 = m.userData.k === 'wet'; m.userData.k = k; if (w0) applyTheme(); else setWeather(); m.color.copy(RSF.color); if (k === 'wet') m.color.multiplyScalar(0.55); m.roughness = k === 'wet' ? 0.16 : RSF.r; m.envMapIntensity = k === 'wet' ? 1.3 : 0.45; }
// Regen, wenn die Piste nass ist: Linien in einem Kasten um die Kamera; am Tag dazu grauer Himmel, fast bedeckt, und dunkleres Gras
const RAIN = (() => {
  const N = 1500, p = new Float32Array(N * 6), e = new Float32Array(N * 2), g = new T.BufferGeometry(); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const a = [r(), r(), r()]; p.set([...a, ...a], i * 6); e[i * 2 + 1] = 1; } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aE', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new T.Vector3() }, uA: { value: 0.34 } },
    vertexShader: 'attribute float aE; uniform float uT; uniform vec3 uC; varying float vA; void main() { vec3 B = vec3(46.0, 30.0, 46.0), q = mod(position * B - vec3(0.0, uT * 9.0, 0.0) - uC, B) - B * 0.5; q.y += aE * 0.8; q.x += aE * 0.09; vA = (0.35 + 0.65 * aE) * smoothstep(23.0, 9.0, length(q)) * smoothstep(1.5, 4.0, length(q)); gl_Position = projectionMatrix * viewMatrix * vec4(q + uC, 1.0); }',
    fragmentShader: 'uniform float uA; varying float vA; void main() { gl_FragColor = vec4(0.80, 0.86, 0.93, vA * uA); }' });
  const o = new T.LineSegments(g, m); o.frustumCulled = false; o.renderOrder = 30; o.visible = false; scene.add(o); return { o, u: m.uniforms };
})();
function setWeather() {
  const w = !!S.q && S.q.sfc === 'wet', d = isDark(); RAIN.o.visible = w; RAIN.u.uA.value = d ? 0.3 : 0.6; terrU.uWetG.value = w ? 1 : 0; U.uCov.value = w ? 0.74 : 0.36; if (!w || d) return;
  terrU.uHor.value.set('#b3bfca'); terrU.uTop.value.set('#6f8194'); skyU.uTop.value.set('#6f8194'); skyU.uHor.value.set('#b3bfca'); skyU.uBot.value.set('#aeb9c3'); skyU.uSunC.value.set('#c9ced2'); skyU.uGlow.value.set('#050505');
  U.uFogC.value.set('#a9b6c2'); U.uFogD.value = 0.00006; hemiL.intensity = 0.98; sunL.intensity = 0.85; VOLU.uTint.value.set('#aab3bd');
}
themeHooks.push(setWeather);
function setSock() { if (!WSOCK.piv) return; WSOCK.piv.rotation.y = S.q.wind < 0 ? Math.PI : 0; WSOCK.sock.rotation.z = Math.PI / 2 + (1 - clamp(Math.abs(S.q.wind) / 15, 0, 1)) * 0.9; }   // steht vor der Piste, zeigt in Windrichtung
function buildMarks() {
  for (const m of MARKS) m.on = false; const L = [], R = RUN.a; let i = 0;
  const add = (e, h, col, txt, cls) => { if (!e || i >= MARKS.length) return; const w = RW.H + 6, m = MARKS[i++], x = e.x; m.on = true; m.p.set(x, h + 2, -w); L.push({ p: seg(V(x, 0.3, -w), V(x, h, -w), 6), c: col }, { p: seg(V(x, 0.3, w), V(x, h, w), 6), c: col }, { p: seg(V(x, h, -w), V(x, h, w), 12), c: col, a: 0.6 }); setLabel(m.o, txt, undefined, 'lbl v ' + cls); };
  if (!R.park) {
    if (S.o.fail === 'stop') { add(R.get('v1'), 9, '#0b2350', `V1 <small>${Math.round(S.fms.v1)} kt</small>`, ''); if (R.stop) add(R.stop, 14, R.off ? C.bad : C.ok, R.off ? 'Off the end' : 'Stopped', R.off ? 'red' : 'grn'); if (RUN.b && RUN.b.stop && Math.abs(RUN.b.stop.x - (R.stop ? R.stop.x : 0)) > 40) add(RUN.b.stop, 11, C.b, 'Blue stops', 'bl'); }
    else { add(R.get('vr'), 9, C.a, `VR <small>${Math.round(S.fms.vr)} kt</small>`, 'pk'); if (R.tail) add(R.tail, 13, C.bad, 'Tail strike', 'red'); add(R.lof, 17, R.lof && R.lof.x > RW.L ? C.bad : C.a, 'Lift-off', 'pk'); if (!R.lof) { const e = R.get('out'); if (e) add(e, 14, C.bad, 'Never flew', 'red'); } if (RUN.b && RUN.b.lof && (!R.lof || Math.abs(RUN.b.lof.x - R.lof.x) > 60)) add(RUN.b.lof, 13, C.b, 'Blue lifts off', 'bl'); }
  }
  if (!L.length) L.push({ p: [V(0, -50, 0), V(1, -50, 0)], c: C.a }); tubeGeo(L, markL.geometry);
}

/* ---------- Flugzeuge an die Stelle ---------- */
const nameLb = label('ac own', () => craft.position.clone().add(V(0, 15 * craft.scale.x, 0)), () => /^(over|side|end|chase)$/.test(S.view), 0), ghostLb = label('ac two', () => ghost.position.clone().add(V(0, 15 * ghost.scale.x, 0)), () => ghost.visible && /^(over|side|end|chase)$/.test(S.view), 1);
function poseAt(g, s, k) { g.scale.setScalar(k || 1); g.position.set(s.x, s.h + (s.h < 1 ? lift(s.th) * (1 - clamp(s.h, 0, 1)) : 0), 0); g.rotation.set(0, 0, s.th * DEG); }
function bigK(p) { if (S.view !== 'over') return 1; const d = camera.position.distanceTo(p), px = phone() ? 40 : 50; return clamp(px * PX.k * d / 44.5, 1, 3.0); }   // Übersicht: höchstens dreifach vergrössert
const htTxt = s => s.h > 3 ? fmt(Math.round(s.h / FT / 5) * 5) + ' ft' : Math.round(s.v) + ' kt';
function placeCraft() {
  const s = cur.a = RT.at(RUN.a.tr, S.t), o = cur.b = RUN.b ? RT.at(RUN.b.tr, S.t) : null; poseAt(craft, s, bigK(V(s.x, s.h, 0))); setCfg(s.gear, RT.FLAP[S.q.flap].idx, s.sp, S.o.fail === 'go' && s.h > 0 ? -0.35 : 0);
  const far = o ? Math.hypot(o.x - s.x, o.h - s.h) : 0; ghost.visible = !!o && !RUN.a.park && far > 30 * craft.scale.x && /^(over|side|chase|end)$/.test(S.view) && !(S.mode === 'catch' && !CT.done);
  if (o) { poseAt(ghost, o, bigK(V(o.x, o.h, 0))); if (ghost.up) { const dn = o.gear > 0.4; ghost.dn.visible = dn; ghost.up.visible = !dn; } }
  [[s, craft, true], [o, ghost, ghost.visible]].forEach(([q, g, v], i) => { const b = blobs[i]; b.visible = v && !!q && q.h < 200; if (b.visible) { b.position.set(q.x + 5, 0.3, 0); b.scale.setScalar(g.scale.x); b.material.opacity = (i ? 0.45 : 0.85) * (1 - q.h / 200); } });
  const sc = sunL.shadow.camera, sr = 40 * Math.max(1, craft.scale.x); if (Math.abs(sc.right - sr) > 1) { sc.left = sc.bottom = -sr; sc.right = sc.top = sr; sc.updateProjectionMatrix(); } sunL.target.position.copy(craft.position); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position);
  FANS.forEach((f, i) => { f.target = 0.25 + 1.5 * s.eng[i ? 1 : 0]; });
  setLabel(nameLb, RUN.a.park ? 'Waiting for numbers' : `${S.id === 'none' ? 'This take-off' : 'With the error'} <small>${htTxt(s)}</small>`); if (o) setLabel(ghostLb, `Correct numbers <small>${htTxt(o)}</small>`);
  setLabel(FLB, `Flap lever <small>${RT.FLAP[S.q.flap].n}</small>`, C.b); OV.visible = !inCk(); markL.visible = laneOn(); placeStrips(); placeTail(s); placeAngle(s);
}
const inCk = () => /^(cockpit|efb|inside)$/.test(S.view);
function spinFans(dt) { for (const f of FANS) { f.w = lerp(f.w, f.target, clamp(dt * 1.5, 0, 1)); f.a += f.w * TAU * dt; f.set(f.a); } }
