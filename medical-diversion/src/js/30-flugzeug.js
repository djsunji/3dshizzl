// Flugzeug: A321neo mit Kabine und Cockpit (a321neo/src/a321-auszug.js), in der Mitte aufgeschnitten,
// Menschen mit Gelenken: Fluggäste, Kabinenbesatzung, Rettungskräfte, dazu durchsichtig der Patient und die Piloten.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = 21, FLY = E.FLY, CY = E.CY, CFL = E.CFY; scene.add(ACF);
{ const on = { skin: 1, surf: 1, doorP: 1, cabin: 1, interior: 1, eng: 1 }; for (const k in E.G) E.G[k].visible = !!on[k]; if (E.byId.sensoren) E.byId.sensoren.g.visible = false; }
E.pose({ gear: 0, conf: 0, spoiler: 0 });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'rumpf']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });

/* ---------- Schnitt: Haut und linke Kabinenhälfte weg ---------- */
const WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = E.skinMats.filter(m => !WINGM.includes(m)), CUT = [new T.Plane(V(0, 0, 1), 0.01)], CUTC = [new T.Plane(V(0, 0, 1), 0.27)];
const FLOORM = E.sub('Cabin floor with carpet').map(o => o.material), KABM = E.matsOf(['kabine']).filter(m => !FLOORM.includes(m));
// Cockpit von links offen: Fenster und Rahmen der linken Seite weg, Seitenkonsole bis zum Sidestick
const WINC = [], CONC = [], PAN = [], PLW = [new T.Plane(V(0, 0, 1), -0.02)], PLC = [new T.Plane(V(0, 0, 1), 1.16)];
for (const id of ['cockpit', 'rumpf']) E.byId[id].g.traverse(o => { if (!o.isMesh || !o.userData.sub) return; const u = o.userData.sub, n = u === 'Windows', w = /^(Window frame|Cockpit windows|Cockpit lining)$/.test(u), c = /^(Instrument panel, pedestal, consoles|Side console|Oxygen mask box|Floor|Rear wall|Cockpit)$/.test(u); if (!w && !c && !n) return; o.material = o.material.clone(); (n ? PAN : w ? WINC : CONC).push(o.material); });
let cutNow = null;
// how: 'cab' Kabine aufgeschnitten, 'deck' Cockpit aufgeschnitten, '' alles zu
function setCut(how) {
  if (cutNow === how) return; cutNow = how; for (const [L, p] of [[WINC, PLW], [CONC, PLC]]) for (const m of L) { m.clippingPlanes = how === 'deck' ? p : null; m.needsUpdate = true; } for (const m of PAN) { m.clippingPlanes = how ? PLW : null; m.needsUpdate = true; } for (const m of [...FUSM, ...E.decalMats, E.M.ckWall].filter(Boolean)) { m.clippingPlanes = how ? CUT : null; m.needsUpdate = true; } for (const m of KABM) { m.clippingPlanes = how === 'cab' || how === 'deck' ? CUTC : null; m.needsUpdate = true; } paxShow();
}
for (const m of [...KABM, ...FUSM]) m.clipShadows = true;

/* ---------- Menschen ---------- */
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
// Blick nach +x, linke Seite −z, Ursprung in der Hüfte. Gestalt aus incapacitation/src/js/30-flugzeug.js. o.q: Feinheit 0 … 1
function person(o) {
  const g = new T.Group(), up = group(g), q = o.q === undefined ? 1 : o.q, sg = n => Math.max(6, Math.round(n * (0.42 + 0.58 * q))), mt = c => { const m = mStd(c); m.userData.tag = 'c'; return m; };
  const sh_ = mt(o.shirt), skin = mt(o.skin), hair = mt(o.hair), tr = mt(o.tr || '#141a26'), shoe = mt('#121418'), slv = o.long2 ? sh_ : skin, navy = mt(o.tie || '#141c2c'), white = mt('#fbfbf8'), iris = mt('#33404a'), lip = mt(o.lip || '#b8736a'), gold = mt('#e5b84a');
  const cap = (r, l) => new T.CapsuleGeometry(r, l, q > 0.6 ? 5 : 2, sg(14)), sph = (r, a, b) => new T.SphereGeometry(r, sg(a), sg(b));
  const hy = 0.86, tl = hy - 0.42, prof = [[0, 0], [0.13, 0], [0.14, 0.08], [0.155, tl * 0.55 + 0.1], [0.165, tl + 0.13], [0.135, tl + 0.2], [0.07, tl + 0.24], [0.05, tl + 0.25], [0, tl + 0.25]].map(v => new T.Vector2(v[0], v[1]));
  mesh(new T.LatheGeometry(prof, sg(26)), sh_, up, [0.01, 0.11, 0], [0, 0, 0.1]).scale.set(0.72, 1, 1.32); const fr = group(up, [0.01, 0.11, 0]); fr.rotation.z = 0.1;
  if (o.tie) { const tie = new T.Shape(); tie.moveTo(-0.012, 0); tie.lineTo(0.012, 0); tie.lineTo(0.022, -tl - 0.02); tie.lineTo(0, -tl - 0.05); tie.lineTo(-0.022, -tl - 0.02); tie.closePath(); mesh(new T.ExtrudeGeometry(tie, { depth: 0.008, bevelEnabled: false }), navy, fr, [0.116, tl + 0.17, 0], [0, Math.PI / 2, 0]); }
  if (q > 0.5) for (const s of [-1, 1]) { mesh(new T.BoxGeometry(0.012, 0.05, 0.05), sh_, fr, [0.105, tl + 0.18, s * 0.03], [s * 0.6, 0, -0.25]); if (o.stripes) { const ep = group(fr, [-0.01, tl + 0.2, s * 0.125]); ep.rotation.x = s * -0.18; mesh(roundBox(0.11, 0.012, 0.05, 0.005), navy, ep).userData.solid = 1; for (let k = 0; k < o.stripes; k++) mesh(new T.BoxGeometry(0.006, 0.004, 0.052), gold, ep, [0.035 - k * 0.016, 0.007, 0]).userData.solid = 1; } }
  mesh(sph(0.15, 18, 12), tr, g, [-0.02, 0.07, 0]).scale.set(1, 0.55, 1.2);
  const legs = [-1, 1].map(s => { const hip = group(g, [0.02, 0.06, s * 0.095]); mesh(cap(0.07, 0.34), tr, hip, [0.19, 0, 0], [0, 0, Math.PI / 2]); const kn = group(hip, [0.4, 0, 0]); mesh(cap(0.056, 0.32), tr, kn, [0, -0.21, 0]); mesh(q > 0.5 ? roundBox(0.25, 0.075, 0.095, 0.03) : new T.BoxGeometry(0.25, 0.075, 0.095), shoe, kn, [0.06, -0.44, 0]); return { hip, kn, s }; });
  const arms = [-1, 1].map(s => { const sh = group(up, [0.01, hy - 0.25, s * 0.205]); mesh(cap(0.05, 0.11), sh_, sh, [0, -0.06, 0]); mesh(cap(0.042, 0.12), slv, sh, [0, -0.17, 0]); const el = group(sh, [0, -0.27, 0]); mesh(cap(0.037, 0.2), slv, el, [0.12, 0, 0], [0, 0, Math.PI / 2]); mesh(sph(0.038, 14, 10), skin, el, [0.265, 0, 0]).scale.set(1.35, 0.7, 0.85); return { sh, el, s }; });
  mesh(new T.CylinderGeometry(0.041, 0.047, 0.09, sg(16)), skin, up, [0.07, hy - 0.14, 0]);
  const hd = group(up, [0.07, hy - 0.1, 0]); mesh(sph(0.1, 28, 20), skin, hd, [0, 0.11, 0]).scale.set(0.98, 1.1, 0.84); mesh(sph(0.07, 20, 14), skin, hd, [0.012, 0.07, 0]).scale.set(0.95, 0.92, 1); mesh(sph(0.016, 10, 8), skin, hd, [0.097, 0.088, 0], [0, 0, -0.5]).scale.set(0.9, 1.7, 0.85); if (q > 0.5) mesh(new T.CapsuleGeometry(0.004, 0.026, 4, 8), lip, hd, [0.094, 0.045, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { if (q > 0.5) mesh(sph(0.024, 10, 8), skin, hd, [0, 0.1, s * 0.084]).scale.set(0.75, 1.15, 0.35); mesh(sph(0.013, 10, 8), white, hd, [0.083, 0.115, s * 0.033]).scale.set(0.6, 0.8, 1.15); mesh(sph(0.0075, 8, 6), iris, hd, [0.09, 0.115, s * 0.033]); if (q > 0.5) mesh(new T.CapsuleGeometry(0.003, 0.026, 3, 6), hair, hd, [0.094, 0.137, s * 0.035], [Math.PI / 2 + s * 0.12, 0, 0]); }
  mesh(new T.SphereGeometry(0.106, sg(28), sg(14), 0, TAU, 0, Math.PI * 0.5), hair, hd, [-0.006, 0.122, 0], [0, 0, 0.62]).scale.set(1, 1.06, 0.9); mesh(sph(0.096, 20, 14), hair, hd, [-0.035, 0.1, 0]).scale.set(0.8, 1.02, 0.87); if (o.long) mesh(sph(0.045, 12, 10), hair, hd, [-0.1, 0.13, 0]);
  if (o.headset) { const m = mStd('#23272d', { roughness: 0.4 }), a = [mesh(new T.TorusGeometry(0.115, 0.009, 8, 32, Math.PI), m, hd, [-0.005, 0.11, 0], [0, Math.PI / 2, 0])]; for (const s of [-1, 1]) a.push(mesh(new T.CylinderGeometry(0.036, 0.036, 0.026, 24), m, hd, [0, 0.1, s * 0.097], [Math.PI / 2, 0, 0])); a.forEach(x => { x.userData.solid = 1; }); }
  g.userData = { up, hd, arms, legs }; return g;
}
// Alle Teile eines Gelenks zu einem Netz mit Farben an den Ecken verschmelzen: rund zehn Netze je Mensch
const PM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 });
function mergeC(list) {                                                  // [{ geo, m: Matrix4, c: Color }]
  let n = 0; const L = list.map(q => { const g = q.geo.index ? q.geo.toNonIndexed() : q.geo.clone(); g.applyMatrix4(q.m); n += g.attributes.position.count; return [g, q.c]; }), p = new Float32Array(n * 3), no = new Float32Array(n * 3), co = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of L) { p.set(g.attributes.position.array, o * 3); no.set(g.attributes.normal.array, o * 3); for (let i = 0; i < g.attributes.position.count; i++) { co[(o + i) * 3] = c.r; co[(o + i) * 3 + 1] = c.g; co[(o + i) * 3 + 2] = c.b; } o += g.attributes.position.count; }
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(p, 3)); r.setAttribute('normal', new T.BufferAttribute(no, 3)); r.setAttribute('color', new T.BufferAttribute(co, 3)); return r;
}
const jointsOf = g => { const u = g.userData; return [g, u.up, u.hd, ...u.arms.flatMap(a => [a.sh, a.el]), ...u.legs.flatMap(l => [l.hip, l.kn])]; };
// f(Gelenk, verschmolzene Geometrie): was aus den Teilen wird; feste Teile (solid) bleiben eigene Netze
function compact(g, f) {
  const J = jointsOf(g), set = new Set(J);
  for (const j of J) { const L = []; const walk = (o, m) => { for (const c of o.children.slice()) { if (set.has(c)) continue; c.updateMatrix(); const mm = new T.Matrix4().multiplyMatrices(m, c.matrix); if (c.isMesh && !c.userData.solid) { L.push({ geo: c.geometry, m: mm, c: c.material.color, o: c }); } else walk(c, mm); } }; walk(j, new T.Matrix4()); if (!L.length) continue; const geo = mergeC(L); L.forEach(q => q.o.parent.remove(q.o)); (f || ((jj, gg) => { const m = mesh(gg, PM, jj); m.castShadow = m.receiveShadow = true; }))(j, geo); }
  return g;
}
const armRest = (p, sit) => p.userData.arms.forEach(a => { a.sh.rotation.set(0, a.s * 0.3 * sit, 0.1 * sit); a.el.rotation.set(0, 0, sit ? -0.2 : -1.35); });
const legSit = (p, sit, ph) => p.userData.legs.forEach(l => { const k = l.s > 0 ? Math.PI : 0, w = ph === undefined ? 0 : Math.sin(ph + k) * 0.42; l.hip.rotation.z = lerp(-Math.PI / 2 + w, 0, sit); l.kn.rotation.z = lerp(Math.PI / 2 - (ph === undefined ? 0 : Math.max(0, -Math.sin(ph + 1 + k)) * 0.5), 0.06, sit); });
// Hand zu einem Punkt (im Rahmen des Flugzeugs) führen: Zwei-Glied-Gelenk, w mischt mit der Ruhelage
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0), _q = new T.Quaternion(), _q0 = new T.Quaternion();
function reach(p, k, tgt, w) {
  const a = p.userData.arms[k], U = 0.27; p.updateMatrixWorld(true); _a.copy(tgt); ACF.localToWorld(_a); a.sh.parent.worldToLocal(_a); _a.sub(a.sh.position); const d = clamp(_a.length(), 0.12, 2 * U - 0.012), e = -Math.PI / 2 + (Math.PI - Math.acos(clamp((2 * U * U - d * d) / (2 * U * U), -1, 1)));
  a.el.rotation.z = lerp(a.el.rotation.z, e, w); _b.set(U * Math.cos(e), -U + U * Math.sin(e), 0).normalize(); _c.copy(_a).normalize(); _q.setFromUnitVectors(_b, _c); _q0.copy(a.sh.quaternion); a.sh.quaternion.copy(_q0.slerp(_q, w));
}
const handOf = (p, k, o) => { p.updateMatrixWorld(true); o = (o || V(0, 0, 0)).set(0.285, -0.005, 0); p.userData.arms[k].el.localToWorld(o); return ACF.worldToLocal(o); };

/* ---------- Fluggäste: zehn sitzende Gestalten als Instanzen; die Reihen am Brandherd gehen weg ---------- */
const SEATS = []; for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.33 + r * 0.89, z });
for (const q of E.rows) for (const z of q.six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]) SEATS.push({ X: q.X + 0.13, z });
const SKN = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HAI = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#8f8a84', '#3a2a1e'], SHI = ['#4c6f9c', '#8d4550', '#c9c4b6', '#4d7a60', '#c2974a', '#6b5f8f', '#3c4a5e', '#a8643f', '#7fa3b8', '#dcdad4'], TRO = ['#2b3340', '#3d4048', '#55606e', '#6e5f4b'];
const outfit = (i, q) => ({ q, shirt: SHI[i % 10], skin: SKN[(i * 7 + 2) % 6], hair: HAI[(i * 5 + 1) % 6], tr: TRO[i % 4], long: i % 3 === 1, long2: i % 2 === 0 });
// Sitz des Patienten: erste Reihe rechts am Gang, davor ist Platz am Boden
const PSEAT = SEATS.find(s => s.X < 6.5 && s.z > 0 && s.z < 0.7), DSEAT = SEATS.find(s => s.X > 11 && s.X < 11.5 && s.z > 0 && s.z < 0.6);
const PAX = (function () {
  const sit = SEATS.filter(s => s !== PSEAT && s !== DSEAT), K = 10, IM = [], o3 = new T.Object3D(), zero = new T.Matrix4().makeScale(0, 0, 0);
  for (let v = 0; v < K; v++) { const p = person(outfit(v, 0.12)); legSit(p, 1); armRest(p, 1); if (v % 3 === 0) p.userData.hd.rotation.y = 0.25; p.updateMatrixWorld(true); const L = []; p.traverse(o => { if (o.isMesh) L.push({ geo: o.geometry, m: o.matrixWorld, c: o.material.color }); }); const list = sit.filter((_, i) => i % K === v), m = new T.InstancedMesh(mergeC(L), PM, list.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; ACF.add(m); IM.push({ m, list }); }
  function show(right) { for (const q of IM) { q.list.forEach((s, i) => { if (right && s.z < 0) { q.m.setMatrixAt(i, zero); return; } o3.position.copy(P(s.X, FLY + 0.5, s.z)); o3.rotation.set(0, ((i * 0.37) % 1 - 0.5) * 0.12, 0); o3.updateMatrix(); q.m.setMatrixAt(i, o3.matrix); }); q.m.instanceMatrix.needsUpdate = true; } }
  return { IM, show };
})();
function paxShow() { PAX.show(cutNow === 'cab'); }

/* ---------- Kabinenbesatzung, Ärztin aus Reihe 3, zwei Rettungskräfte ---------- */
const uni = { shirt: '#1f3a68', tr: '#141c2c', tie: '#d6246e', long2: true };
const FF = compact(person(Object.assign({ skin: '#e0b48e', hair: '#4a2c18', long: true }, uni))), AS = compact(person(Object.assign({ skin: '#8d5b3e', hair: '#1a1512' }, uni))), CO = compact(person(Object.assign({ skin: '#e6c3a3', hair: '#8a6a42', long: true }, uni)));
const DOC = compact(person({ shirt: '#4d8a7a', skin: '#d2a27c', hair: '#5a3d24', tr: '#3d4048', long: true, long2: true })), RT = [0, 1].map(i => compact(person({ shirt: '#e8590c', skin: i ? '#8d5b3e' : '#e0b896', hair: i ? '#1a1512' : '#5a3d24', tr: '#e8590c', long2: true })));
const PPL = group(scene); PPL.add(FF, AS, CO, DOC, ...RT); const CREW = [FF, AS, CO, DOC, ...RT];
{ const m = mStd('#e9f36b', { emissive: '#e9f36b', emissiveIntensity: 0.25 }); for (const p of RT) for (const y of [0.24, 0.42]) mesh(new T.TorusGeometry(0.135, 0.016, 8, 28), m, p.userData.up, [0.0, y, 0], [Math.PI / 2, 0, 0]).scale.set(0.9, 1.33, 1); }

/* ---------- Durchsichtige Menschen: Piloten als Hülle (gemeinsam/glasmensch.js), Patient mit Innenleben (patient.js) ---------- */
const GM = makeGlasmensch(T, { low: TOUCH, linear: true }), PATM = makePatient(T, { low: TOUCH, linear: true });
const linOut = (m, head, x) => { m.fragmentShader = head + m.fragmentShader.replace(/\}\s*$/, x + ' gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * 1.1; }'); m.needsUpdate = true; };
const shell = o => { const p = GM.person(o), M = p.userData.mat; linOut(M.glass, '', ''); linOut(M.solid, '', ''); return p; };
// Farben des Schattierers in den linearen Raum dieser Bildkette; uHb und uHh: betroffene Stelle im Gehirn und im Herzen
function sickBody(o) {
  const p = PATM.person(o), M = p.userData.mat; M.u.uHb = { value: new T.Vector4(0, 0, 0, 0) }; M.u.uHh = { value: new T.Vector4(0, 0, 0, 0) }; M.u.uLung = { value: 0 };
  const fx = (m, x) => linOut(m, 'uniform vec4 uHb, uHh; uniform float uLung;\n', x);
  fx(M.glass, ' if (vK.x > 0.5 && vK.x < 1.5 && uHb.w > 0.0) { float h = 1.0 - smoothstep(uHb.w * 0.55, uHb.w, distance(vQ, uHb.xyz)); gl_FragColor = mix(gl_FragColor, vec4(vec3(0.17, 0.15, 0.2), 0.92 * uOp), h); } if (vK.x > 1.5) { float g = uLung * (0.55 + 0.45 * sin(vQ.x * 90.0 + 2.0 * sin(vQ.y * 70.0)) * sin(vQ.y * 80.0 + vQ.z * 60.0)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.62, 0.66, 0.2), g); gl_FragColor.a = max(gl_FragColor.a, 0.55 * g); }');
  fx(M.solid, ' if (vK.x > 0.5 && vK.x < 1.5 && uHh.w > 0.0) { float h = 1.0 - smoothstep(uHh.w * 0.6, uHh.w, distance(vQ, uHh.xyz)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.16, 0.10, 0.13), h * 0.93); }');
  return p;
}
// Patient zweimal: sitzend und gestreckt gerechnet, je nach Lage ist einer zu sehen
const PTS = sickBody({ tint: '#9cc6f4' }), PTL = sickBody({ tint: '#9cc6f4', stand: true }), CAP = shell({ stripes: 4, headset: 1 }), FO = shell({ stripes: 3, headset: 1 }); ACF.add(CAP, FO); PPL.add(PTS, PTL);
const HEART = V(0.035, 0.47, -0.018), HEADC = V(0.07, 0.875, 0);
// Cockpit: Griffe von Sidestick und Schubhebeln, Sitze
ACF.updateMatrixWorld(true);
const locOf = (o, y) => { const v = V(0, y || 0, 0); o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = E.ck.COCKPIT.stick.map(g => ({ g, p: locOf(g, 0.13) })).sort((a, b) => a.p.z - b.p.z), LEV = () => locOf(E.ck.COCKPIT.thr[0], 0.36), PSX = 2.86, PSY = 3.815, PSZ = 0.56;
function sitPilot(p, s) { p.position.copy(P(PSX, PSY, s * PSZ)); p.rotation.set(0, 0, 0); legSit(p, 1); armRest(p, 1); p.userData.up.rotation.set(0, 0, 0); p.userData.hd.rotation.set(0, 0, 0); }
