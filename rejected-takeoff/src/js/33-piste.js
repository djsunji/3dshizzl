// An der Piste: farbiger Streifen mit den Abschnitten des Laufs, RESA und EMAS, Reifenspuren, Gummistücke, Rauch und Feuer am Flugzeug,
// das aufgeschnittene Rad neben dem Hauptfahrwerk und die Säulen der Energie.
const OV = new T.Group(); scene.add(OV);
const flatM = (c, a, off) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -(off || 10), polygonOffsetUnits: -6 * (off || 10), toneMapped: false });
const unit = new T.PlaneGeometry(1, 1); unit.rotateX(-Math.PI / 2); unit.translate(0.5, 0, 0);
const laneOn = () => /^(over|side|end|chase)$/.test(S.view) && S.mode !== 'heat' && !(S.mode === 'decide' && !TR.done);
// Leuchtband: helle Ränder, durchscheinende Fläche und Pfeile in Rollrichtung, die mit der Laufzeit wandern
const bandT = { value: 0 }, bandF = { value: 0.4 };
const bandM = (c, a) => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -60, uniforms: { uC: { value: new T.Color(c) }, uA: { value: a }, uL: { value: 1 }, uW: { value: 8 }, uT: bandT, uF: bandF },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.x, position.z + 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uA, uL, uW, uT, uF; varying vec2 vU;
void main(){ float x = vU.x * uL, y = vU.y * uW, px = max(length(vec2(dFdx(x), dFdy(x))), 0.001), py = max(length(vec2(dFdx(y), dFdy(y))), 0.001), e = min(y, uW - y), ex = min(x, uL - x), w = uW * 0.055;
  float rim = 1.0 - smoothstep(w, w + py * 1.4, e); rim = max(rim, 1.0 - smoothstep(w, w + px * 1.4, ex));
  float P = uW * 2.6, q = fract((x - uT * 14.0 + abs(y - uW * 0.5) * 0.9) / P), aa = clamp(px / P * 1.5, 0.004, 0.3), ch = smoothstep(0.0, aa, q) * (1.0 - smoothstep(0.24, 0.24 + aa, q)) * (1.0 - smoothstep(0.18, 0.5, px / P));
  float a = mix(uF + 0.22 * ch, 1.0, rim); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.16 * ch + 0.22 * rim), a * uA); }` });
const strip = (c, a, z, w, o) => { const m = new T.Mesh(unit, bandM(c, a)); m.position.set(0, 0.12, z); m.scale.z = w; m.renderOrder = 9; m.frustumCulled = false; OV.add(m); return m; };
/* Streifen A (dieses Flugzeug) mit Schildern, Streifen B (blaues Flugzeug) schmal dahinter */
const SEG = {}, SEGB = {}; let zA = 50, zB = 61;
for (const k in PH) { SEG[k] = { m: strip(PH[k][0], k === 'left' ? 0.55 : 0.96, 50, 8), x0: 0, x1: 0, on: false }; SEGB[k] = { m: strip(PH[k][0], k === 'left' ? 0.35 : 0.6, 61, 4), on: false };
  const g = SEG[k]; g.lab = label('dim', () => V((g.x0 + g.x1) / 2, 3, zA + 1), () => laneOn() && g.on && g.x1 - g.x0 > (k === 'over' ? 60 : 8) && !(k === 'acc' && S.view !== 'over'), k === 'over' ? 0 : k === 'left' ? 1 : k === 'rea' ? 2 : 3); }
// Abschnitte eines Laufs: [Name, von, bis]
function phases(R) {
  const e = k => { const z = RJ.evOf(R, k); return z ? z.x : null; }, end = R.tr[R.tr.length - 1].x, ev = e('event'), ac = e('act'), out = [], P = (k, a, b) => { if (b > a + 0.5) out.push([k, a, b]); };
  if (ac !== null) { const s0 = ev !== null && ev < ac ? ev : ac, full = (R.tr.find(q => q.x > ac && q.brk > 0.98) || { x: end }).x; P('acc', R.x0, s0); P('rea', s0, ac); P('tra', ac, Math.min(full, end)); P('brk', full, Math.min(end, RW.L)); if (R.left > 0) P('left', end, RW.L); if (end > RW.L) P('over', RW.L, end); }
  else { const lo = e('lof'), sc = e('scr'), x1 = sc !== null ? sc : end; if (ev !== null && lo !== null) { P('acc', R.x0, ev); P('roll', ev, lo); P('air', lo, x1); } else if (lo !== null) { P('acc', R.x0, lo); P('air', lo, x1); } else { P('acc', R.x0, Math.min(end, RW.L)); P('over', RW.L, end); } }
  return out;
}
function setStrips() {
  for (const [host, R, lab] of [[SEG, RUN.a, 1], [SEGB, RUN.b, 0]]) { for (const k in host) host[k].on = false; if (!R) continue; for (const [k, a, b] of phases(R)) { const g = host[k]; g.on = true; g.x0 = a; g.x1 = b; g.m.position.x = a; g.m.scale.x = b - a; if (lab) setLabel(g.lab, `${PH[k][1]} <small>${fmt(Math.round((b - a) / 5) * 5)} m</small>`, k === 'left' ? C.ok : PH[k][0]); } }
}
function placeStrips() {
  const on = laneOn(), wd = S.view === 'over' ? 4 : 1; zA = wd > 1 ? 64 : 48; zB = wd > 1 ? 94 : 56;
  for (const [h, z, w] of [[SEG, zA, 8 * wd], [SEGB, zB, 4 * wd]]) for (const k in h) { const g = h[k]; g.m.visible = on && g.on && (h === SEG || !!RUN.b); g.m.position.z = z; g.m.scale.z = w; g.m.material.uniforms.uL.value = g.m.scale.x; g.m.material.uniforms.uW.value = w; }
  bandT.value = S.t % 1000; bandF.value = wd > 1 ? 0.72 : 0.48; markL.scale.y = wd > 1 ? 2.6 : 1; for (const m of CURT) m.material.uniforms.uA.value = wd > 1 ? 1 : smooth(Math.abs(m.position.x - cur.a.x), 30, 120);   // nah am Flugzeug nur die Bodenlinie, damit nichts eingefärbt wird
}

/* ---------- RESA und EMAS ---------- */
const resaL = tubes(2.5); resaL.renderOrder = 12; scene.add(resaL);
{ const [a, b] = RJ.RESA, w = 45, y = 0.25, q = [[a, -w], [b, -w], [b, w], [a, w], [a, -w]], L = []; for (let i = 0; i < 4; i++) { const A = V(q[i][0], y, q[i][1]), B = V(q[i + 1][0], y, q[i + 1][1]); for (let k = 0; k < 24; k += 2) L.push({ p: seg(A.clone().lerp(B, k / 24), A.clone().lerp(B, (k + 1.1) / 24), 4), c: '#ffb52e', a: 0.95 }); } tubeGeo(L, resaL.geometry); }
const resaM = new T.Mesh(unit, flatM('#c9a86a', 0.32, 7)); resaM.position.set(RJ.RESA[0], 0.08, 0); resaM.scale.set(RJ.RESA[1] - RJ.RESA[0], 1, 90); resaM.renderOrder = 6; scene.add(resaM);
label('tag', () => V(RJ.RESA[0] + 150, 4, -46), () => /^(over|end|side)$/.test(S.view) && S.mode === 'run', 4); const resaLb = LB[LB.length - 1]; setLabel(resaLb, 'RESA <small>240 m</small>', C.amb);
const EMS = new T.Group(); scene.add(EMS);
{ // Bett aus Schaumbetonblöcken: 130 m lang, vorne flach, hinten 0,6 m hoch; Fugen als Bild
  const [a, b] = RJ.EMAS, w = 46, t = cnvT(256, 256, x => { x.fillStyle = '#9f9c94'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '30,32,36' : '235,238,242'},${rnd() * 0.12})`; x.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 10, 3 + rnd() * 10); } x.strokeStyle = 'rgba(30,34,40,.75)'; x.lineWidth = 5; for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((b - a) / 9.6, w / 9.6); const g = new T.BoxGeometry(b - a, 0.6, w, 40, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.3 - 0.52 * (1 - smooth(p.getX(i) + (b - a) / 2, 0, 45))); g.computeVertexNormals();
  const m = new T.Mesh(g, mS(0xffffff, { map: t, roughness: 0.95 })); m.position.set((a + b) / 2, 0.3, 0); m.receiveShadow = true; EMS.add(m);
  const ye = new T.Mesh(unit, flatM('#f2b705', 0.95, 8)); ye.position.set(a - 6, 0.1, 0); ye.scale.set(3, 1, w); EMS.add(ye); }
const emsLb = label('tag', () => V((RJ.EMAS[0] + RJ.EMAS[1]) / 2, 5, -24), () => EMS.visible && /^(over|end|side|chase)$/.test(S.view), 1); setLabel(emsLb, 'EMAS <small>crushable blocks</small>', '#7c8794');

/* ---------- Reifenspuren, Gummistücke ---------- */
const RUBB = new T.InstancedMesh(new T.BoxGeometry(1, 0.6, 0.8), mS(0x9b978d, { roughness: 1 }), 150), RUBD = (() => { const R = rng(4177); return [...Array(150)].map((_, i) => [i / 150, (i % 2 ? 1 : -1) * (3.8 + (R() < 0.5 ? -1 : 1) * (0.75 + 1.3 * R() * R())), 0.1 + 0.34 * R() * R(), R() * 6, R() * 6]); })(); RUBB.frustumCulled = false; RUBB.castShadow = RUBB.receiveShadow = true; scene.add(RUBB);
const TRK = [-4.26, -3.34, 3.34, 4.26].map(z => { const m = new T.Mesh(unit, flatM('#0c0d10', 0.55, 12)); m.position.set(0, 0.1, z); m.scale.z = 0.36; m.renderOrder = 10; m.frustumCulled = false; scene.add(m); return m; });
const RUTS = [-3.8, 3.8].map(z => { const m = new T.Mesh(unit, flatM('#3b2a1a', 0.8, 13)); m.position.set(0, 0.13, z); m.scale.z = 1.3; m.renderOrder = 11; m.frustumCulled = false; scene.add(m); return m; });
const BITS = new T.InstancedMesh(new T.BoxGeometry(0.42, 0.07, 0.3), mS(0x15171a, { roughness: 0.95 }), 34), BITD = (() => { const R = rng(977); return [...Array(34)].map(() => [R(), R() - 0.5, R(), R() * 6, R() * 6]); })(); BITS.frustumCulled = false; BITS.castShadow = true; scene.add(BITS); const _bo = new T.Object3D();
function placeTracks(s) {
  const a = RJ.evOf(RUN.a, 'act'), on = !!a && s.x > a.x + 2 && s.h < 0.1 && S.view !== 'energy', x0 = a ? a.x + 25 : 0, locked = S.o && !RUN.a.o.skid;
  TRK.forEach(m => { m.visible = on && s.x > x0 && S.c.sfc === 'dry'; if (m.visible) { m.position.x = x0; m.scale.x = Math.min(s.x, RW.L) - x0; m.material.opacity = locked ? 0.8 : 0.26; m.scale.z = locked ? 0.44 : 0.36; } });
  const rx = RW.L + 60, h = s.h < 0.1 && s.x > rx; RUTS.forEach(m => { m.visible = h; if (h) { m.position.x = rx; m.scale.x = s.x - rx; m.position.y = EMS.visible ? 0.62 : 0.13; m.material.color.copy(lin(EMS.visible ? '#5b5f64' : '#4b3622')); } });
  RUBB.visible = EMS.visible && h && s.x > RJ.EMAS[0] + 20; if (RUBB.visible) { const a0 = RJ.EMAS[0] + 18, len = RJ.EMAS[1] - a0; RUBD.forEach((r, i) => { const x = a0 + r[0] * len, k = x < s.x - 1 ? r[2] : 0.0001; _bo.position.set(x, 0.62 + r[2] * 0.25, r[1]); _bo.rotation.set(r[3], r[4], r[3]); _bo.scale.setScalar(k); _bo.updateMatrix(); RUBB.setMatrixAt(i, _bo.matrix); }); _bo.scale.setScalar(1); RUBB.instanceMatrix.needsUpdate = true; }
  const e = RUN.a.o.ev === 'tyre' ? RJ.evOf(RUN.a, 'event') : null, dt = e ? S.t - e.t : -1; BITS.visible = dt > 0; if (dt > 0) { const v0 = e.v * KT; BITD.forEach((b, i) => { const T1 = 0.5 + b[0], u = Math.min(dt, T1 * 2), fr = 0.15 + 0.5 * b[2]; _bo.position.set(e.x + v0 * fr * (1 - Math.exp(-u * 1.4)) / 1.4 * 1.6, Math.max(0.06, 0.3 + u * (1.5 + 5 * b[0]) - 4.9 * u * u), 3.8 + b[1] * (3 + 9 * u)); _bo.rotation.set(b[3] + u * 9 * (dt < T1 * 2 ? 1 : 0), b[4], _bo.position.y > 0.08 ? u * 7 : 0); _bo.updateMatrix(); BITS.setMatrixAt(i, _bo.matrix); }); BITS.instanceMatrix.needsUpdate = true; }
}

/* ---------- Rauch und Feuer am Flugzeug (Volumen) ---------- */
if (A321) for (const E of A321.ENG) { craft.updateMatrixWorld(true); const c = E.byId.fancowl; if (c) new T.Box3().setFromObject(c.g).getCenter(ENGP[E.side > 0 ? 0 : 1]); }
const FX = group(craft), VX = {
  fire: volume(FX, [ENGP[1].x - 0.6, ENGP[1].y - 0.5, ENGP[1].z], [0, 0, Math.PI], 17, 5.4, 0, { r0: 0.26, sp: 1.8 }), fireS: volume(FX, [ENGP[1].x - 3, ENGP[1].y, ENGP[1].z], [0, 0, Math.PI - 0.08], 62, 17, 1, { r0: 0.1, sp: 1.5 }),
  bang: volume(FX, [ENGP[1].x - 2.2, ENGP[1].y, ENGP[1].z], [0, 0, Math.PI], 9, 3.2, 0, { r0: 0.32, sp: 2.4 }), bangS: volume(FX, [ENGP[1].x - 2.2, ENGP[1].y, ENGP[1].z], [0, 0, Math.PI - 0.05], 22, 6, 1, { r0: 0.18, sp: 1.6 }),
  tyre: volume(FX, [-0.5, 0.7, 3.8], [0, 0, Math.PI - 0.14], 16, 5, 2, { r0: 0.12, sp: 1.8 }),
  bl: volume(FX, [-0.2, 0.7, -3.8], [0, 0, Math.PI - 0.1], 9, 2.8, 2, { r0: 0.14, sp: 1.2, soft: 0.3 }), br: volume(FX, [-0.2, 0.7, 3.8], [0, 0, Math.PI - 0.1], 9, 2.8, 2, { r0: 0.14, sp: 1.2, soft: 0.3 }),
  fl: volume(FX, [0, 0.45, -3.8], [0, 0, Math.PI / 2], 2.2, 1.7, 0, { r0: 0.3, sp: 1.1 }), fr: volume(FX, [0, 0.45, 3.8], [0, 0, Math.PI / 2], 2.2, 1.7, 0, { r0: 0.3, sp: 1.1 }), dust: volume(FX, [-1, 0.6, 0], [0, 0, Math.PI - 0.1], 20, 9, 3, { r0: 0.3, sp: 1.6 }),
  wl: volume(FX, [-0.6, 0.35, -3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wr: volume(FX, [-0.6, 0.35, 3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wn: volume(FX, [16.2, 0.2, 0], [0, 0, Math.PI - 0.1], 15, 4, 2, { r0: 0.1, sp: 2.2, soft: 0.15 }),
}; L1(FX);
// Feuerschein auf Flügel und Rumpf, Glut im Rad
const FLIT = new T.PointLight(0xff7a22, 0, 26, 2); FLIT.position.copy(ENGP[1]).add(V(-4, -0.6, 1.5)); craft.add(FLIT); FLIT.layers.enable(1);
const glowS = (c, par, p) => { const m = new T.Sprite(new T.SpriteMaterial({ map: TXR.glow, color: lin(c), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.copy(p); m.renderOrder = 8; par.add(m); return m; };
const FGLO = glowS('#ff7a1e', craft, ENGP[1].clone().add(V(-3.5, -0.4, 0))); FGLO.scale.set(15, 10, 1); FGLO.layers.set(1);
// s: Zustand des Laufs, T: Temperatur der Scheiben, min: Minuten nach dem Halt (oder null)
function placeFx(s, T1, min) {
  const ev = RUN.a.o.ev, e = RJ.evOf(RUN.a, 'event'), dt = e ? S.t - e.t : -1, hide = S.view === 'cockpit' || S.view === 'energy', k = hide ? 0 : 1, sp = clamp(s.gs / 25, 0, 1);
  VX.fire.set(ev === 'fire' && dt > 0 && min === null ? k * smooth(dt, 0, 0.7) * 0.95 : 0); VX.fireS.set(ev === 'fire' && dt > 0 && min === null ? k * smooth(dt, 0.2, 2) * (S.view === 'chase' ? 0.35 : 0.8) : 0); VX.fire.H.rotation.z = lerp(Math.PI / 2 + 0.35, Math.PI, sp); VX.fireS.H.rotation.z = lerp(Math.PI / 2 + 0.3, Math.PI - 0.08, sp);
  const en = ev === 'eng' || ev === 'jam2'; VX.bang.set(en && dt > 0 && dt < 0.9 ? k * (1 - dt / 0.9) : 0); VX.bangS.set(en && dt > 0 && dt < 5 ? k * 0.75 * (1 - dt / 5) : 0); VX.tyre.set(ev === 'tyre' && dt > 0 && s.h < 0.2 && s.gs > 4 ? k * 0.55 * Math.exp(-dt / 7) : 0);
  const fk = VX.fire.a * (0.8 + 0.2 * Math.sin(S.t * 31) * Math.sin(S.t * 17.3)), bk = VX.bang.a; FLIT.intensity = 7 * Math.max(fk, bk); FGLO.material.opacity = 0.42 * Math.max(fk, bk); FGLO.visible = FGLO.material.opacity > 0.01;
  const wet = S.c.sfc === 'wet' && s.h < 0.2 && min === null ? k * 0.55 * smooth(s.gs, 14, 45) : 0; VX.wl.set(wet); VX.wr.set(wet); VX.wn.set(wet * 0.8);
  const sm1 = clamp((T1 - 330) / 520, 0, 1) * (min === null ? 1 : Math.exp(-min / 14)) * (S.view === 'wheel' ? 0.35 : 0.6); for (const n of ['bl', 'br']) { VX[n].set(k * sm1); VX[n].H.rotation.z = lerp(Math.PI / 2 + 0.25, Math.PI - 0.1, sp); }
  const fl = min !== null && T1 > 1180 && S.view !== 'wheel' ? clamp((T1 - 1180) / 150, 0, 1) * 0.8 : 0; VX.fl.set(k * fl); VX.fr.set(k * fl); VX.dust.set(s.h < 0.2 && s.x > RW.L + 62 && s.gs > 3 ? k * 0.5 * sp : 0);
}

/* ---------- Das aufgeschnittene Rad (echtes Mass) neben dem rechten Hauptfahrwerk ---------- */
const WX = { dx: 0.4, dz: 7.4, g: new T.Group(), W: null, CS: null, def: 0.93, a: 0 }; scene.add(WX.g); WX.g.visible = false;
function buildWheel() {
  if (WX.W) return; const P = [new T.Plane(V(-1, 0, 0), 0), new T.Plane(V(0, -1, 0), 0)]; WX.CS = WHEEL.cutSet(P); const W = WX.W = WHEEL.makeWheel({ cut: WX.CS, brake: true, axIn: -4.2 }); W.g.scale.setScalar(0.1); WX.g.add(W.g); W.U.uR0.value = WHEEL.WR.R * 0.1; W.U.uRb.value = WHEEL.WR.rb * 0.1; W.brake.lines.visible = false;
  const at = cnvT(1024, 1024, x => { for (let i = 0; i < 9; i++) x.drawImage(TXR.asph.image, (i % 3) * 342, Math.floor(i / 3) * 342, 342, 342); x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(512, 512, 200, 512, 512, 512); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); });
  const st = new T.Mesh(new T.CircleGeometry(6.5, 64), mS(0xa8a5a0, { map: at, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.012, 0); st.receiveShadow = true; st.renderOrder = 13; WX.g.add(st);
  const rg = new T.Mesh(new T.RingGeometry(0.86, 0.885, 96), new T.MeshBasicMaterial({ color: lin('#7fb2ff'), transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false })); rg.rotation.x = -Math.PI / 2; rg.position.set(0, 0.022, -0.05); rg.renderOrder = 14; WX.g.add(rg);
  WX.lit = new T.PointLight(0xff6a1c, 0, 3, 2); WX.lit.position.set(0.32, 0.72, 0.3); WX.g.add(WX.lit); WX.glo = glowS('#ff6414', WX.g, V(0.12, 0.72, 0.1)); WX.glo.scale.setScalar(1.15); WX.glo.material.depthTest = false; WX.glo.renderOrder = 20; WX.g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
}
const wAt = (x, y, z) => V(WX.g.position.x + x, y, WX.g.position.z + z), wheelOn = () => S.view === 'wheel' && WX.g.visible;
const wLb = { disc: label('note up', () => wAt(0.05, WX.y + 0.27, 0.02), wheelOn, 1), fuse: label('note up', () => wAt(0.26, WX.y + 0.02, 0.1), wheelOn, 2), tyre: label('note up', () => wAt(-0.3, WX.y + 0.56, 0.05), wheelOn, 3) };
function placeWheel(x, h, brk, worn) {
  const on = S.view === 'wheel'; WX.g.visible = on; if (!on) return; buildWheel(); const W = WX.W, G = WX.g; G.position.set(x + WX.dx, 0.03, WX.dz); const want = h.melt ? 2.62 : 0.93; WX.def += (want - WX.def) * (S.play || S.hold ? 0.12 : 1); WX.y = 0.045 + (WHEEL.WR.R - WX.def) * 0.1;
  W.g.position.y = WX.y - 0.03; G.updateMatrixWorld(true); W.g.getWorldPosition(W.U.uC.value); W.U.uDef.value = WX.def * 0.1; WX.CS.planes[0].constant = W.U.uC.value.x; WX.CS.planes[1].constant = W.U.uC.value.y;
  W.spin.rotation.z = WX.a; WHEEL.setBrake(W, { p: brk, wear: worn ? 1 : 0, ex: 0, sys: 'g' }); WHEEL.heatCols(W, h); { const q = smooth(h.T, 450, 1200); WX.lit.intensity = 0.7 * q; WX.glo.material.opacity = 0.2 * q; WX.glo.visible = q > 0.01; } W.plugs.forEach(p => { p.core.visible = !h.melt; });
  setLabel(wLb.disc, `Carbon discs <small>${fmt(Math.round(h.T / 10) * 10)} °C</small>`, WHEEL.thermoCss(h.T)); setLabel(wLb.fuse, h.melt ? 'Fuse plug <small>melted, tyre empty</small>' : `Wheel, fuse plugs <small>${Math.round(h.W)} °C of 177</small>`, WHEEL.thermoCss(h.W)); setLabel(wLb.tyre, `Tyre <small>${Math.round(h.psi)} psi</small>`, WHEEL.thermoCss(h.G));
}

/* ---------- Säulen der Energie: Bewegungsenergie wird zu Wärme. Glaszylinder, die sich füllen; Tropfen zeigen, wohin die Energie geht ---------- */
const EB = new T.Group(); scene.add(EB); const EK = [['ke', 'Kinetic energy', '#2f7de1'], ['Eb', 'Brakes', '#ff4a2a'], ['Er', 'Reverse', '#8b5cf6'], ['Ed', 'Drag', '#94a3b8']], EH = 0.115, EBAR = {}, ER = 2.5;
const _eg = new T.CylinderGeometry(1, 1, 1, 48, 1); _eg.translate(0, 0.5, 0); const _et = new T.TorusGeometry(ER + 0.12, 0.13, 10, 56); _et.rotateX(Math.PI / 2);
const glassM = new T.MeshStandardMaterial({ color: lin('#dcecff'), roughness: 0.06, metalness: 0, transparent: true, opacity: 0.17, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide }), rimM = mS(0xc8d0da, { roughness: 0.25, metalness: 0.75, envMapIntensity: 1 }), footM = mS(0x2a3038, { roughness: 0.45, metalness: 0.35 });
EK.forEach(([k, n, c], i) => {
  const x = -9.5 + i * 7.6 + (i ? 3 : 0), col = lin(c), m = new T.Mesh(_eg, new T.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.7), emissive: col, emissiveIntensity: 0.28, roughness: 0.3, metalness: 0, envMapIntensity: 0.5 })); m.castShadow = true; m.scale.set(ER * 0.93, 0.01, ER * 0.93); m.position.set(x, 0.62, 0); EB.add(m);
  const gl = new T.Mesh(_eg, glassM); gl.position.set(x, 0.62, 0); gl.scale.set(ER, 10, ER); gl.renderOrder = 15; EB.add(gl); const r = new T.Mesh(_et, rimM); r.position.set(x, 10, 0); r.castShadow = true; EB.add(r); const f = new T.Mesh(_eg, footM); f.position.set(x, 0, 0); f.scale.set(ER + 0.45, 0.6, ER + 0.45); f.castShadow = f.receiveShadow = true; EB.add(f);
  EBAR[k] = { m, gl, r, x, n, c, mj: 0, lab: label('bar', () => V(EB.position.x + x, EB.position.y + m.position.y + m.scale.y + 0.6, EB.position.z), () => EB.visible && b0(k), 1) };
});
const DROPN = 42, DROPS = new T.InstancedMesh(new T.SphereGeometry(0.34, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.12, envMapIntensity: 0.6 }), DROPN), _dc = new T.Color(), _d0 = lin('#2f7de1'); DROPS.frustumCulled = false; EB.add(DROPS);
for (let i = 0; i < DROPN; i++) DROPS.setColorAt(i, _d0);
const b0 = k => k === 'ke' || EBAR[k].mj >= 0.5;
function placeEnergy(s) {
  EB.visible = S.view === 'energy'; if (!EB.visible) return; EB.position.set(s.x + 3, 0.1, -34); const F = RUN.a, E = { ke: 0.5 * F.c.m * s.gs * s.gs, Eb: s.Eb, Er: s.Er, Ed: s.Ed }, top = Math.max(4, F.ke / 1e6 * EH) + 0.4;
  for (const k in EBAR) { const b = EBAR[k], mj = b.mj = E[k] / 1e6; b.m.scale.y = Math.max(0.04, mj * EH); b.gl.scale.y = top; b.r.position.y = top + 0.62; setLabel(b.lab, `${b.n} <small>${Math.round(mj)} MJ</small>`, b.c); }
  // Anteile der Leistung in diesem Moment: so viele Tropfen fliegen vom blauen Zylinder in die anderen
  const q = RT.at(F.tr, Math.max(0, S.t - 0.4)), dE = ['Eb', 'Er', 'Ed'].map(k => Math.max(0, s[k] - q[k])), sum = dE[0] + dE[1] + dE[2], on = S.mode !== 'heat' && s.a < -0.3 && s.gs > 2 && sum > 1e4; DROPS.visible = on; if (!on) return;
  const y0 = EBAR.ke.m.scale.y + 0.8; let acc = 0, t = 0; const cnt = dE.map(d => Math.round(DROPN * d / sum));
  for (let i = 0; i < DROPN; i++) { while (t < 2 && i - acc >= cnt[t]) { acc += cnt[t]; t++; } const b = EBAR[['Eb', 'Er', 'Ed'][t]], u = (S.t * 0.55 + (i - acc) / Math.max(1, cnt[t]) + t * 0.37) % 1, y1 = b.m.scale.y + 0.8, pk = top + 3.5 - Math.max(y0, y1), j = Math.sin(i * 12.9) * 0.8;
    _bo.position.set(lerp(EBAR.ke.x, b.x, u) + j * 0.5, lerp(y0, y1, u) + 4 * pk * u * (1 - u), Math.cos(i * 7.3) * 0.8); _bo.rotation.set(0, 0, 0); _bo.scale.setScalar(0.55 + 0.45 * Math.sin(Math.PI * u)); _bo.updateMatrix(); DROPS.setMatrixAt(i, _bo.matrix); DROPS.setColorAt(i, _dc.copy(_d0).lerp(lin(b.c), smooth(u, 0.35, 0.75))); }
  _bo.scale.setScalar(1); DROPS.instanceMatrix.needsUpdate = true; DROPS.instanceColor.needsUpdate = true;
}
/* Lichtvorhänge quer zur Piste: V1, erste Handlung, Halt */
const markL = new T.Group(); OV.add(markL); const _cg = new T.PlaneGeometry(1, 1); _cg.translate(0, 0.5, 0); _cg.rotateY(Math.PI / 2);
const CURT = [...Array(8)].map(() => { const m = new T.Mesh(_cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uC: { value: new T.Color() }, uA: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.z + 0.5, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float v = vU.y, e = min(vU.x, 1.0 - vU.x), a = 0.5 * pow(1.0 - v, 1.8); a = max(a, 0.9 * (1.0 - smoothstep(0.004, 0.008, e)) * (1.0 - v)); a *= uA; a = max(a, 1.0 - smoothstep(0.02, 0.035, v)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * (1.0 - smoothstep(0.0, 0.05, v))), a); }' })); m.renderOrder = 23; m.frustumCulled = false; m.visible = false; markL.add(m); return m; });
const MARKS = [...Array(8)].map((_, i) => ({ o: label('v', () => MARKS[i].p, () => MARKS[i].on && OV.visible && /^(over|side|end|chase)$/.test(S.view), 2), p: V(), on: false }));
