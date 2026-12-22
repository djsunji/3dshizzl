// Der Stand mit Schleppern und Geräten, je Defekt die Teile am Flugzeug: Marke, Schilder, Sicherungen, Wetter. Danach die Leute am Stand.
const RAMP = group(scene), WX = (X, y, z) => P(X, y, z);
/* ---------- Geräte: Bodenstrom, Luftstarter, Treppe, Keile, Pylonen ---------- */
const hoseM = mStd('#1c1f24', { roughness: 0.8 }), pipe = (pts, r, m, par) => { const q = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, r, 10, false), m); q.castShadow = true; (par || RAMP).add(q); return q; };
function cart(par, col, txt) { const g = group(par); bx(3.0, 1.25, 1.6, mStd(col, { roughness: 0.45 }), 0, 1.15, 0, g); bx(3.1, 0.2, 1.66, GM.dark, 0, 0.5, 0, g); wheels(g, [-1.05, 1.05], [-0.72, 0.72], 0.3); bx(0.7, 0.5, 1.3, GM.dark, -1.16, 1.5, 0, g); bx(1.3, 0.09, 0.09, GM.steel, 2.1, 0.45, 0, g);
  const t = canvasTex(512, 160, (q, w, h) => { q.fillStyle = '#fff'; q.font = '800 78px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, w / 2, h / 2); }); for (const s of [-1, 1]) mesh(new T.PlaneGeometry(1.9, 0.6), new T.MeshStandardMaterial({ map: t.t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), g, [0.35, 1.2, s * 0.806], [0, s < 0 ? Math.PI : 0, 0]); return g; }
const GPU = group(RAMP), ASU = group(RAMP);
{ const g = cart(GPU, '#d9a514', 'GROUND POWER'); g.position.set(23.5, 0, 5.2); g.rotation.y = -0.5; pipe([V(22.4, 0.9, 4.7), V(21.4, 0.12, 3.6), V(20.0, 0.1, 1.6), V(18.6, 0.5, 0.35), V(18.35, 1.98, 0.12)], 0.05, hoseM, GPU); }
{ const g = cart(ASU, '#2468c9', 'AIR START'); g.position.set(8.5, 0, -11.5); g.rotation.y = 0.4; pipe([V(7.0, 0.8, -10.8), V(5.6, 0.13, -8.6), V(4.2, 0.13, -4.6), V(3.4, 0.4, -1.6), V(3.0, 1.55, -0.45)], 0.11, mStd('#e07a1c', { roughness: 0.7 }), ASU); }
const STAIR = makeStairs(); STAIR.position.set(15.35, 0, -7.95); STAIR.rotation.y = -Math.PI / 2; RAMP.add(STAIR);
{ for (const [x, z] of [[15.9, 0], [-0.95, 3.8], [-0.95, -3.8]]) for (const s of [-1, 1]) { const c = bx(0.34, 0.22, 0.9, GM.yellow, x + s * (x > 5 ? 0.52 : 0.76), 0.11, z, RAMP); c.rotation.z = s * -0.12; }
  for (const [x, z] of [[22.6, 0], [-3.6, 18.6], [-3.6, -18.6], [-25, 0], [8.0, 8.4], [8.0, -8.4]]) { const c = mesh(new T.ConeGeometry(0.17, 0.72, 16), GM.orange, RAMP, [x, 0.4, z]); c.castShadow = true; bx(0.42, 0.05, 0.42, GM.dark, x, 0.03, z, RAMP); } }

/* ---------- Schilder ---------- */
function plate(w, h, lines, o) {
  o = o || {}; const k = 512, t = canvasTex(k, Math.round(k * h / w), (g, W, H) => { g.fillStyle = o.bg || '#c8102e'; g.fillRect(0, 0, W, H); g.strokeStyle = o.fg || '#fff'; g.lineWidth = 12; g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = o.fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { let s = (H - 50) / lines.length * 0.82; g.font = `800 ${s}px ${FONT}`; const m = g.measureText(l).width; if (m > W - 60) { s *= (W - 60) / m; g.font = `800 ${s}px ${FONT}`; } g.fillText(l, W / 2, 25 + (H - 50) * (i + 0.5) / lines.length); }); });
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t.t, side: T.DoubleSide, roughness: 0.5, emissive: 0xffffff, emissiveMap: t.t, emissiveIntensity: 0.12 }));
}
// Fähnchen «REMOVE BEFORE FLIGHT»: hängt an einem Stift
const flagT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#d3122c'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 46px ' + FONT; g.fillText('REMOVE BEFORE', 0, -26); g.fillText('FLIGHT', 0, 28); g.restore(); }).t;
const FLAGS = [];
function flag(par, p, L) { const g = group(par, p), geo = new T.PlaneGeometry(0.15 * L, 0.62 * L, 1, 10); geo.translate(0, -0.33 * L, 0); const m = mesh(geo, new T.MeshStandardMaterial({ map: flagT, side: T.DoubleSide, roughness: 0.8 }), g); m.castShadow = true; mesh(new T.CylinderGeometry(0.025, 0.025, 0.16, 10), GM.steel, g, [0, 0.02, 0], [Math.PI / 2, 0, 0]); m.userData.y0 = geo.attributes.position.array.slice(); m.userData.L = L; FLAGS.push(m); return g; }
function wave(t) { FLAGS.forEach((m, i) => { if (!m.parent.parent.visible) return; const a = m.geometry.attributes.position, b = m.userData.y0; for (let k = 0; k < a.count; k++) { const d = -b[3 * k + 1]; a.setZ(k, b[3 * k + 2] + Math.sin(t * 3.4 + i * 1.7 - d * 7) * d * 0.13); } a.needsUpdate = true; m.geometry.computeVertexNormals(); }); }
// Marke: pulsierender Ring vor der Stelle, immer sichtbar
const ringT = canvasTex(256, 256, g => { g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 104, 0, TAU); g.stroke(); g.lineWidth = 5; g.globalAlpha = 0.6; g.beginPath(); g.arc(128, 128, 84, 0, TAU); g.stroke(); }).t;
const RINGS = [0, 1].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: ringT, transparent: true, depthTest: false, depthWrite: false })); s.renderOrder = 40; scene.add(s); s.visible = false; return s; });

/* ---------- Je Defekt: Ort der Marke, Kamera (Versatz), Schnitt, sichtbare Systeme ---------- */
const DV = {
  rev: { p: V(4.1, 2.6, -6.6), c: V(-4.6, 1.7, -7.6), r: 1.0 }, pack: { p: V(4.6, 2.1, -0.72), c: V(7.6, -1.2, -2.2), cut: '', sys: ['ac'], r: 0.9 },
  apu: { p: V(-20.8, 4.5, -0.1), c: V(-4.5, 1.4, -8.6), cut: 'l', sys: ['apu'], r: 1.0 }, nav: { p: V(-3.5, 3.97, -16.62), c: V(2.6, 0.75, -2.7), r: 0.24 },
  wai: { p: V(-0.9, 3.55, -11.2), c: V(5.4, 1.5, -2.6), r: 0.8 }, radar: { p: V(20.25, 3.25, 0), c: V(5.6, 1.0, -3.4), r: 0.65 },
  brake: { p: V(-0.95, 0.65, -4.4), c: V(2.2, 0.8, -4.4), r: 0.56 }, wiper: { p: V(19.35, 4.5, -0.12), c: V(3.1, 1.5, -1.7), r: 0.3 },
  lav: { p: V(16.6, 4.5, -0.38), c: V(-1.1, 0.5, 4.0), cut: 'r', sys: ['cabin', 'interior'], r: 0.5 }, seat: { p: V(7.8, 4.05, -1.0), c: V(2.7, 0.9, -1.5), cut: 'l', sys: ['cabin'], r: 0.5 },
  cvr: { p: V(-14.4, 3.2, 0.4), c: V(4.4, -0.05, -3.4), cut: 'l', sys: ['cabin', 'interior', 'elec'], r: 0.33 }, fdr: { p: V(-14.4, 3.2, -0.4), c: V(4.4, -0.05, -3.4), cut: 'l', sys: ['cabin', 'interior', 'elec'], r: 0.33 },
  cdl: { p: V(-3.6, 3.15, -11.7), c: V(-4.2, -0.9, -4.6), r: 0.9 }, leak: { p: V(-1.6, 1.2, -8.4), c: V(6.2, 3.0, -5.6), o: V(0, -0.5, 0), r: 0.9 }, cof: { p: V(16.6, 4.6, 0.36), c: V(-1.2, 0.5, -3.8), cut: 'l', sys: ['cabin', 'interior'], r: 0.34 },
};
const DG = {}; for (const k in DV) { DG[k] = { bad: group(RAMP), fix: group(RAMP) }; }
const redM = mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.5, roughness: 0.5, transparent: true, opacity: 0.5, depthWrite: false }), okM = mStd('#28b463', { emissive: '#16a34a', emissiveIntensity: 0.35, roughness: 0.5, transparent: true, opacity: 0.45, depthWrite: false });
const put = (m, par, p, r) => { m.position.set(...p); if (r) m.rotation.set(...r); par.add(m); return m; };
// Schubumkehrer: Stifte mit Fähnchen rund um die Hülse, Schild
{ const g = DG.rev.fix; for (const a of [0.15, -0.42]) flag(g, [3.95, 1.8 + Math.sin(a) * 1.3, -5.75 - Math.cos(a) * 1.29], 1.0); put(plate(0.62, 0.3, ['REVERSER 1', 'DEACTIVATED']), g, [4.3, 2.35, -6.99], [0.42, Math.PI, 0]); }
// Klimaanlage: Kasten um Pack 1 und Pack 2
{ const b = z => { const m = new T.Mesh(rboxG(2.5, 0.95, 1.05, 0.1), z < 0 ? redM : okM); m.position.set(4.6, 2.15, z); m.renderOrder = 4; return m; }; DG.pack.bad.add(b(-0.72)); const o = b(0.72); DG.pack.bad.add(o); }
// APU: Kasten
{ const m = new T.Mesh(rboxG(1.75, 0.95, 0.95, 0.12), redM); m.position.set(-20.75, 4.5, -0.08); m.renderOrder = 4; DG.apu.bad.add(m); }
// Vereisung: Eis auf der linken Vorderkante (nur bei Vereisung), rechts warm
const iceM = new T.MeshStandardMaterial({ color: new T.Color(0.86, 0.93, 1.0), roughness: 0.35, transparent: true, opacity: 0.96 }), warmM = mStd('#ff7a2a', { emissive: '#ff5a10', emissiveIntensity: 0.7, roughness: 0.5, transparent: true, opacity: 0.75 }), coldM = mStd('#3c8df0', { emissive: '#1d6fe0', emissiveIntensity: 0.4, roughness: 0.4 });
const ICE = group(RAMP), WARM = group(RAMP), COLD = group(RAMP); ACF.updateMatrixWorld(true);
for (let i = 3; i <= 5; i++) for (const sd of ['left', 'right']) for (const o of E.sub(`Heated slat leading edge ${i} ${sd}`)) {
  const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), geo = new T.BufferGeometry(); geo.setAttribute('position', g.attributes.position.clone()); geo.computeVertexNormals();
  const off = (k, rough) => { const q = geo.clone(), p = q.attributes.position, n = q.attributes.normal; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), f = rough ? k * (0.55 + 0.45 * Math.sin(z * 41 + y * 17) * Math.sin(x * 33 + z * 13) + 0.35 * Math.sin(z * 7.3)) : k; p.setXYZ(j, x + (rough ? f * 1.2 : f), y + n.getY(j) * f * 0.4, z); } q.computeVertexNormals(); return q; };
  if (sd === 'left') { mesh(off(0.075, true), iceM, ICE); mesh(off(0.012), coldM, COLD); } else mesh(off(0.012), warmM, WARM);
}
// Bremse: abgeklemmte Leitung, Schild
{ const g = DG.brake.fix; flag(g, [-0.62, 0.98, -4.52], 0.55); put(plate(0.5, 0.24, ['BRAKE 1', 'DEACTIVATED']), g, [-0.95, 0.65, -4.6], [0, Math.PI, 0]); const m = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.2, 40), redM); m.rotation.x = Math.PI / 2; m.position.set(-0.95, 0.65, -4.44); DG.brake.bad.add(m); }
// Radar: Antenne rot, Schild am offenen Radom
{ const m = new T.Mesh(new T.CylinderGeometry(0.37, 0.37, 0.05, 48), redM); m.rotation.z = Math.PI / 2; m.position.set(20.34, 3.25, 0); DG.radar.bad.add(m); }
// Waschraum: Schild an der Tür, Melder an der Decke
{ const lk = DG.lav.fix; put(plate(0.4, 0.3, ['LAVATORY', 'INOP', 'CREW ONLY']), lk, [16.6, 4.75, -0.355]); bx(0.5, 0.035, 0.02, GM.red, 16.6, 4.45, -0.375, lk); const m = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 0.05, 24), GM.white); m.position.set(16.6, 5.38, -0.6); DG.lav.bad.add(m); const d = new T.Mesh(rboxG(0.62, 1.8, 0.03, 0.03), mStd('#c9d2dc', { roughness: 0.4 })); d.position.set(16.6, 4.35, -0.392); const kn = bx(0.03, 0.12, 0.03, GM.steel, 16.36, 4.35, -0.37, DG.lav.bad); kn.castShadow = false; DG.lav.bad.add(d); }
// Sitz: rot, dann Gurt und Schild
const SEATG = DG.seat; { const im = E.sub('Economy seats (3-3)')[0]; const m4 = new T.Matrix4(), v = V(0, 0, 0); im.updateWorldMatrix(true, false); let best = 0, bd = 1e9; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(im.matrixWorld); const d = Math.hypot(v.x - 8.4, v.z + 1.5); if (d < bd) { bd = d; best = i; } } im.getMatrixAt(best, m4); v.setFromMatrixPosition(m4).applyMatrix4(im.matrixWorld); SEATG.o = v.clone(); DV.seat.p.set(v.x - 0.45, FLY + 0.75, v.z);
  const m = new T.Mesh(im.geometry, mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.25, roughness: 0.8 })); m.applyMatrix4(new T.Matrix4().multiplyMatrices(im.matrixWorld, m4)); m.scale.multiplyScalar(1.012); SEATG.bad.add(m);
  put(plate(0.34, 0.24, ['DO NOT', 'OCCUPY']), SEATG.fix, [v.x - 0.13, FLY + 0.92, v.z], [0, Math.PI / 2, 0]); bx(0.3, 0.045, 0.5, mStd('#ffd21a', { roughness: 0.6 }), v.x - 0.28, FLY + 0.56, v.z, SEATG.fix); }
// Recorder: orange Kästen hervorgehoben
for (const [k, z] of [['cvr', 0.4], ['fdr', -0.4]]) { const m = new T.Mesh(rboxG(0.5, 0.26, 0.5, 0.04), redM); m.position.set(-14.4, 3.2, z); DG[k].bad.add(m); }
const RECO = group(RAMP); for (const z of [0.4, -0.4]) { const m = new T.Mesh(rboxG(0.42, 0.2, 0.42, 0.03), mStd('#ff5a00', { roughness: 0.4 })); m.position.set(-14.4, 3.2, z); RECO.add(m); }
// Kaffeemaschine in der vorderen Küche
{ const g = DG.cof.bad; bx(0.34, 0.36, 0.05, mStd('#2a3038', { roughness: 0.4, metalness: 0.5 }), 16.6, 4.62, 0.38, g); bx(0.2, 0.16, 0.04, mStd('#15181c', { roughness: 0.2 }), 16.6, 4.56, 0.345, g); bx(0.05, 0.03, 0.02, mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 1.2 }), 16.7, 4.76, 0.35, g); put(plate(0.24, 0.11, ['INOP']), DG.cof.fix, [16.6, 4.88, 0.35], [0, Math.PI, 0]); }
// Kraftstoff: Tropfen und Lache
const DROP = []; { const g = DG.leak.bad, m = mStd('#2c2410', { roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.8 }); const s = new T.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 1.5 + 0.35 * Math.sin(a * 3 + 1) + 0.2 * Math.sin(a * 5); const x = Math.cos(a) * r * 1.3, y = Math.sin(a) * r * 0.8; i ? s.lineTo(x, y) : s.moveTo(x, y); } const pd = mesh(new T.ShapeGeometry(s, 40), m, g, [-1.6, 0.03, -8.4], [-Math.PI / 2, 0, 0]); pd.renderOrder = 2; pd.material = new T.MeshBasicMaterial({ color: lin('#17130a'), transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
  const dm = mStd('#c79a3a', { roughness: 0.05, transparent: true, opacity: 0.8 }), dg = new T.SphereGeometry(0.035, 10, 8); dg.scale(0.8, 1.5, 0.8); for (let i = 0; i < 14; i++) { const d = mesh(dg, dm, g, [-1.6, 1, -8.4]); d.userData.k = i / 14; DROP.push(d); } const wet = new T.Mesh(new T.CircleGeometry(0.4, 24), m); wet.scale.set(1.8, 0.7, 1); wet.position.set(-1.6, 2.93, -8.4); wet.rotation.x = Math.PI / 2; g.add(wet); }
// Wischer und Positionslicht: das defekte Teil selbst rot, die dunkle Lampe mit Fassung
{ const hot = mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.7, roughness: 0.5, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 }), v = V(0, 0, 0);
  for (const o of E.sub('Windshield wipers')) { o.updateWorldMatrix(true, false); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, a = []; for (let i = 0; i < p.count; i += 3) { const t = [0, 1, 2].map(k => v.fromBufferAttribute(p, i + k).applyMatrix4(o.matrixWorld).clone()); if (t[0].z + t[1].z + t[2].z < 0) t.forEach(q => a.push(q.x + 0.012, q.y + 0.012, q.z)); } const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(a, 3)); w.computeVertexNormals(); mesh(w, hot, DG.wiper.bad); }
  mesh(new T.SphereGeometry(0.07, 24, 16), mStd('#3a0a10', { roughness: 0.12, metalness: 0.2 }), DG.nav.bad, [-3.5, 3.97, -16.62]).scale.set(1.5, 0.8, 1); }
// Das fehlende Stück der Verkleidung als durchscheinender Umriss
{ for (const g of LOST) { const m = new T.Mesh(g, mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.4, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 4; DG.cdl.bad.add(m); m.castShadow = false; } }
// Fehlende Verkleidung: Bruchkante mit Schild am Boden, das gefundene Loch im Umriss
{ const g = DG.cdl.fix; put(plate(0.5, 0.24, ['CDL 57-02'], { bg: '#1d4f9c' }), g, [-2.55, 3.05, -11.98], [0, Math.PI, 0]); }

/* ---------- Lichter am Flugzeug (als Schein) ---------- */
const LAMP = {}; for (const [k, c, p, s] of [['l', [3.2, 0.12, 0.1], V(-3.5, 3.97, -16.62), 1.5], ['r', [0.15, 2.6, 0.6], V(-3.5, 3.97, 16.62), 1.5], ['t', [2.4, 2.4, 2.5], V(-23.65, 4.63, 0), 1.3], ['b', [3.4, 0.2, 0.12], V(0, 6.05, 0), 1.7]]) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: new T.Color(...c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.position.copy(p); sp.scale.setScalar(s); ACF.add(sp); LAMP[k] = sp; sp.userData.s = s; }

/* ---------- Regen: Striche in einem Kasten um die Kamera ---------- */
const RAIN = (() => { const N = TOUCH ? 1400 : 3000, p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = rnd(), y = rnd(), z = rnd(); p.set([x, y, z, x, y, z], i * 6); e[2 * i + 1] = 1; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, uNight: U.uNight }, vertexShader: 'attribute float e; uniform float uT; varying float vA; void main(){ vec3 b = vec3(34.0, 18.0, 34.0), q = position * b; q.y -= uT * 11.0; q.xz += vec2(0.09, 0.04) * uT * 11.0; vec3 o = cameraPosition - b * 0.5; q = o + mod(q - o, b); q += e * vec3(-0.03, 0.34, -0.015); vec4 v = viewMatrix * vec4(q, 1.0); float d = -v.z; vA = smoothstep(1.0, 3.0, d) * (1.0 - smoothstep(12.0, 17.0, d)); gl_Position = projectionMatrix * v; if (q.y < 0.0) vA = 0.0; }', fragmentShader: 'uniform float uNight; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.75, 0.82, 0.9) * mix(1.0, 0.25, uNight), vA * 0.32); }' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 8; l.visible = false; scene.add(l); return l; })();

/* ---------- Leute am Stand: 2 = Techniker beim Defekt, 0 = Kommandant, 3–6 weitere ---------- */
const MECH = { rev: [6.6, -8.6, -2.6, 'point'], pack: [3.4, 3.0, -0.6, 'write'], apu: [-17.5, -4.2, 2.3, 'point'], nav: [-1.6, -18.6, 2.2, 'point'], wai: [2.4, -12.4, 2.6, 'point'], radar: [21.6, 2.4, 1.9, 'write'], brake: [-2.6, -5.3, 0.5, 'point'], wiper: [21.4, -2.6, 2.2, 'point'], lav: [15.55, -0.15, 0.4, 'write', FLY], seat: [6.9, -0.2, 0.7, 'write', FLY], cvr: [-11.5, -4.4, 2.2, 'write'], fdr: [-11.5, -4.4, 2.2, 'write'], cdl: [-0.4, -13.6, 2.6, 'point'], leak: [-4.6, -9.6, 0.5, 'write'], cof: [15.55, 0.1, -0.4, 'write', FLY] };
