// Ort earth: Erdkugel mit Kreiseln. Im Bild «space» steht der Raum still und die Erde dreht, bei «route» steht die Erde, in den anderen Bildern steht der Ort still und die Sterne wandern.
const EG = group(scene), ER = 4, GLB = group(EG);
const earthMat = new T.MeshStandardMaterial({ color: lin('#3d78c2'), roughness: 0.75, metalness: 0 });
mesh(new T.SphereGeometry(ER, 96, 64), earthMat, GLB);
new T.TextureLoader().load('../navigationsglobus/earth.webp', t => { t.encoding = T.sRGBEncoding; t.anisotropy = 8; earthMat.map = t; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; changed(); }, undefined, () => {});
mesh(new T.SphereGeometry(ER * 1.03, 64, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float k = pow(1.0 - abs(dot(vN, vV)), 2.4); gl_FragColor = vec4(0.25, 0.5, 1.0, 1.0) * k * 0.9; }' }), GLB);
// Gradnetz: Meridiane und Breitenkreise alle 15°, Äquator kräftiger
{ const P = [], Q = [], pt = (la, lo, r) => { const f = GYR.frame(la, lo).U; return [f[0] * r, f[1] * r, f[2] * r]; }; for (let lo = 0; lo < 360; lo += 15) for (let la = -88; la < 88; la += 4) P.push(...pt(la, lo, ER * 1.002), ...pt(la + 4, lo, ER * 1.002)); for (let la = -75; la <= 75; la += 15) for (let lo = 0; lo < 360; lo += 4) (la ? P : Q).push(...pt(la, lo, ER * 1.002), ...pt(la, lo + 4, ER * 1.002));
  for (const [A, o] of [[P, 0.28], [Q, 0.85]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); GLB.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, depthWrite: false }))); } }
mesh(new T.CylinderGeometry(0.03, 0.03, ER * 2.6, 12), mStd('#dfe6ee', { roughness: 0.4 }), EG);
const STARS = group(EG); { const P = [], K = []; for (let i = 0; i < 1500; i++) { const u = rnd() * 2 - 1, a = rnd() * TAU, r = 220, q = Math.sqrt(1 - u * u); P.push(q * Math.cos(a) * r, u * r, q * Math.sin(a) * r); const b = 0.25 + 1.2 * Math.pow(rnd(), 3); K.push(b, b, b * 1.05); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); const p = new T.Points(g, new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true })); p.frustumCulled = false; STARS.add(p); }

/* ---------- Plattform mit Kursrose und Kreisel ---------- */
const roseT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#f3f6fa'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, TAU); g.fill(); g.translate(w / 2, w / 2); for (let a = 0; a < 360; a += 5) { g.save(); g.rotate(a * DEG); g.strokeStyle = '#22324a'; g.lineWidth = a % 30 ? 3 : 7; g.beginPath(); g.moveTo(0, -w * 0.49); g.lineTo(0, -w * (a % 10 ? 0.47 : 0.45)); g.stroke(); if (a % 30 === 0) { g.fillStyle = a ? '#16243a' : '#13803a'; g.font = (a % 90 ? '600 54px ' : '800 88px ') + FONT; g.textAlign = 'center'; g.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || String(a / 10), 0, -w * 0.36); } g.restore(); } });
const discM = new T.MeshStandardMaterial({ map: roseT.t, roughness: 0.6 }), rimM = mStd('#9aa7b8', { metalness: 0.6, roughness: 0.35 });
function makeSite(R, low) {
  const g = group(EG), plate = group(g, [0, 0.03, 0]), d = mesh(new T.CircleGeometry(R * 1.75, low ? 40 : 80), discM, plate, [0, 0.032, 0], [-Math.PI / 2, 0, 0]); d.receiveShadow = true; mesh(new T.CylinderGeometry(R * 1.75, R * 1.75, 0.06, low ? 40 : 80), rimM, plate);
  const G = makeGyro(g, R, { low: true }); G.root.position.y = R * 1.16 + 0.08; const aw = R * (low ? 0.11 : 0.055), ax = arrow(C.mag, aw, g), ref = arrow(C.green, aw, g), s1 = sect(C.mag, g);
  return { g, G, ax, ref, s1, R, k: low ? 1.7 : 1, O: V(0, R * 1.16 + 0.08, 0), place(F, h) { g.position.copy(VA(F.U)).multiplyScalar(ER * 1.004 + (h || 0)); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(VA(F.E), VA(F.U), VA(F.N).negate())); g.updateMatrixWorld(true); },
    show(a, r, dt) { const A = VA(a), W = A.clone().applyQuaternion(g.getWorldQuaternion(new T.Quaternion())); G.axis(W); G.spin(dt); ax.set3(this.O.clone().addScaledVector(A, -R * 1.5), A, R * 3.1); ref.set3(this.O, VA(r), R * 1.72); setSect(s1, this.O, VA(r), A, R * 1.5); } };
}
const SITE = makeSite(0.42), LATS = [80, 60, 40, 20, 0, -20, -40], RING = LATS.map(() => makeSite(0.27, true));
/* ---------- Flug: Concorde schleppt den Kreisel über die Erde ---------- */
let CONC = null; const CG = group(EG); try { CONC = window.makeConcorde(T, renderer, {}); const h = group(CG); h.add(CONC.ROOT); CONC.ROOT.position.set(31, -4.6, 0); h.scale.setScalar(1.25 / 61.7); CG.traverse(o => { if (o.isMesh) o.castShadow = false; }); } catch (e) { console.error('Concorde', e); }
const PTH = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(C.amber) }), EG); PTH.frustumCulled = false;
const CRB = Array.from({ length: 7 }, () => { const g = group(EG); return { g, n: arrow(C.green, 0.018, g), a: arrow(C.mag, 0.018, g) }; });
let TR = null, trK = '', pthK = ''; const eNow = { p: null, a: [0, 0, -1], az: 0, el: 0, rate: 0 };
const ax0 = () => S.kind === 'vg' ? [0, 1, 0] : [Math.sin((S.kind === 'hg' ? S.ax : 0) * DEG), 0, -Math.cos((S.kind === 'hg' ? S.ax : 0) * DEG)];
const eRot = t => S.er === 0 ? 0 : GYR.ER * t, spaceV = () => S.view === 'space';
function trackNow() { const k = [S.lat, S.gs, S.trk, S.nut, S.real, S.er, S.T].join(); if (k !== trK) { trK = k; TR = GYR.track({ lat: S.lat, gs: S.gs, trk: S.trk, nut: S.nut, real: S.real, er: S.er, T: S.T }); } return TR; }
function runEarth(t, dt) {
  const P = trackNow(), p = GYR.at(P, t), sp = spaceV(), many = !!S.many, rot = eRot(t), dl = p.lon, spin = S.play ? dt : 0;
  // Länge im Bild: der Ort beginnt vorn (−90°). Im Raumbild dreht die Erde weiter, sonst bleibt der Ort vorn und die Sterne laufen
  const rt = S.view === 'route' && !many, mid = P[P.length - 1].lon / 2, lonS = -90, wl = sp ? lonS + dl + rot : rt ? lonS + dl - mid : lonS, gl = sp ? rot : rt ? -mid : -dl; GLB.rotation.y = (gl + lonS - 9) * DEG; STARS.rotation.y = sp ? 0 : -(rot + (rt ? 0 : dl)) * DEG;
  EG.rotation.x = !many && !sp && !rt ? -(90 - p.lat) * DEG : 0; EG.updateMatrixWorld(true); // am Boden liegt der Ort oben, Norden hinten
  SITE.g.visible = !many; SITE.g.scale.setScalar(sp ? 1.7 : 1); RING.forEach(r => { r.g.visible = many; });
  if (many) LATS.forEach((la, i) => { const F = GYR.frame(la, wl), r = RING[i]; r.place(F); const a = S.kind === 'dg' ? (() => { const d = -GYR.earth(la) * t * DEG; return [Math.sin(d), 0, -Math.cos(d)]; })() : GYR.free(ax0(), la, la, 0, t, S.er); r.show(a, S.kind === 'vg' ? [0, 1, 0] : [Math.sin(S.kind === 'hg' ? S.ax * DEG : 0), 0, -Math.cos(S.kind === 'hg' ? S.ax * DEG : 0)], spin); });
  let a; if (S.kind === 'dg') { const d = -p.d * DEG; a = [Math.sin(d), 0, -Math.cos(d)]; } else a = GYR.free(ax0(), S.lat, p.lat, dl, t, S.er); eNow.p = p; eNow.a = a; eNow.az = Math.atan2(a[0], -a[2]) / DEG; eNow.el = Math.asin(clamp(a[1], -1, 1)) / DEG; eNow.rate = GYR.total({ lat: p.lat, gs: S.gs, trk: S.trk, nut: S.nut, real: S.real, er: S.er });
  if (!many) { const F = GYR.frame(p.lat, wl); SITE.place(F); SITE.show(a, S.kind === 'hg' ? ax0() : S.kind === 'vg' ? [0, 1, 0] : [0, 0, -1], spin); }
  const fl = !many && S.gs > 0; CG.visible = fl && !!CONC; PTH.visible = fl;
  if (fl) {
    const c = Math.sin(S.trk * DEG), n = Math.cos(S.trk * DEG), ah = 17, la2 = clamp(p.lat + n * ah, -88, 88), lo2 = wl + c * ah / Math.max(0.2, Math.cos(p.lat * DEG)), F = GYR.frame(la2, lo2), f = VA(F.E).multiplyScalar(c).addScaledVector(VA(F.N), n).normalize(), u = VA(F.U); CG.position.copy(u).multiplyScalar(ER + 0.42); CG.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f, u, V(0, 0, 0).crossVectors(f, u)));
    const k = trK + (sp ? 's' : S.view) + Math.round(t * 20); if (k !== pthK) { pthK = k; const pts = []; for (let i = 0; i <= 60; i++) { const q = GYR.at(P, t * i / 60); pts.push(VA(GYR.frame(q.lat, wl - dl + q.lon).U).multiplyScalar(ER * 1.006)); } PTH.geometry.dispose(); PTH.geometry = t > 0.02 ? new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.022, 8) : new T.BufferGeometry(); }
  }
  CRB.forEach((b, i) => { const ti = S.T * i / (CRB.length - 1); b.g.visible = fl && !!S.crumbs && ti <= t - S.T * 0.04; if (!b.g.visible) return; const q = GYR.at(P, ti), F = GYR.frame(q.lat, wl - dl + q.lon), o = VA(F.U).multiplyScalar(ER * 1.015), nn = VA(F.N), ee = VA(F.E), d = -q.d * DEG; b.n.set3(o, nn, 0.7); b.a.set3(o, nn.clone().multiplyScalar(Math.cos(d)).addScaledVector(ee, Math.sin(d)), 0.7); });
}
