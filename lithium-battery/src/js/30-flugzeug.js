// Flugzeug: A321neo mit Kabine und Cockpit (a321neo/src/a321-auszug.js), in der Mitte aufgeschnitten, ein Gepäckfach zum Öffnen,
// Menschen mit Gelenken: Fluggäste, Kabinenbesatzung und durchsichtige Piloten mit Lunge, Herz und Gehirn.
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
const LAVS = E.pickables.filter(o => o.userData.pid === 'lav' && /Lavatories/.test(o.userData.sub)); for (const o of LAVS) { o.material = o.material.clone(); o.material.transparent = true; o.material.side = T.DoubleSide; KABM.push(o.material); }

for (const m of [...KABM, ...FUSM]) m.clipShadows = true;
const glassLav = on => { for (const o of LAVS) { o.material.opacity = on ? 0.22 : 1; o.material.depthWrite = !on; } };

/* ---------- Ein Gepäckfach zum Öffnen: der feste Block wird dort ausgeschnitten ---------- */
const BX0 = 19.65, BX1 = 20.96, BIN = { door: null, g: group(ACF) };
{ const src = E.pickables.find(o => o.userData.pid === 'bins'), inv = new T.Matrix4().copy(ACF.matrixWorld).invert(); ACF.updateMatrixWorld(true); inv.copy(ACF.matrixWorld).invert().multiply(src.matrixWorld);
  const g = (src.geometry.index ? src.geometry.toNonIndexed() : src.geometry.clone()).applyMatrix4(inv), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal, keep = [], x0 = OX - 24.1, x1 = OX - 14.6;
  for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2); if (!(z > 0 && x > x0 && x < x1)) keep.push(i, i + 1, i + 2); }
  const cp = (a, s) => { const r = new Float32Array(keep.length * s); keep.forEach((q, j) => { for (let c = 0; c < s; c++) r[j * s + c] = a.array[q * s + c]; }); return new T.BufferAttribute(r, s); };
  const k = new T.BufferGeometry(); k.setAttribute('position', cp(p, 3)); k.setAttribute('normal', cp(n, 3)); k.setAttribute('uv', cp(uv, 2)); src.visible = false; mesh(k, src.material, BIN.g);
  const prof = [[1.80, 1.12], [1.55, 1.12], [0.62, 1.16], [0.52, 1.28], [0.50, 1.62], [1.25, 1.70], [1.80, 1.70]], shp = new T.Shape(); prof.forEach((q, i) => i ? shp.lineTo(q[0], q[1]) : shp.moveTo(q[0], q[1]));
  const clampZ = g2 => { const a = g2.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.min(a.getZ(i), E.zAt(OX - a.getX(i), a.getY(i), 0.1))); g2.computeVertexNormals(); return g2; };
  for (const [a, b] of [[14.63, BX0], [BX1, 24.05]]) { const e = new T.ExtrudeGeometry(shp, { depth: b - a, bevelEnabled: false }); e.rotateY(-Math.PI / 2); const q = e.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + OX - a, q.getY(i) + CY, q.getZ(i)); clampZ(e); const u = e.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, (OX - q.getX(i)) / 1.31, (q.getY(i) - CY - 1.1) / 0.62); const m = mesh(e, src.material, BIN.g); m.material.side = T.DoubleSide; }
  // offenes Fach: Boden, Decke, Rückwand, Seiten, Klappe mit Gelenk oben
  const inn = mStd('#b9bcbf', { roughness: 0.8, side: T.DoubleSide }), xm = OX - (BX0 + BX1) / 2, w = BX1 - BX0, zb = E.zAt(20.3, CY + 1.4, 0.13); KABM.push(inn);
  const sl = (y0, z0, y1, z1, t) => { const L = Math.hypot(y1 - y0, z1 - z0), m = mesh(new T.BoxGeometry(w, t || 0.014, L), inn, BIN.g, [xm, CY + (y0 + y1) / 2, (z0 + z1) / 2]); m.rotation.x = -Math.atan2(y1 - y0, z1 - z0); m.receiveShadow = true; return m; };
  sl(1.165, 0.62, 1.13, zb + 0.06); sl(1.61, 0.52, 1.69, zb - 0.1); sl(1.14, zb + 0.02, 1.69, zb - 0.1);
  for (const s of [-1, 1]) { const q = new T.ShapeGeometry(shp), a = q.attributes.position; q.rotateY(-Math.PI / 2); for (let i = 0; i < a.count; i++) a.setXYZ(i, xm + s * w / 2, a.getY(i) + CY, Math.min(a.getZ(i), zb + 0.03)); q.computeVertexNormals(); mesh(q, inn, BIN.g); }
  const D = group(BIN.g, [xm, CY + 1.62, 0.5]), rows = [[0, 0], [-0.17, 0.006], [-0.34, 0.02], [-0.41, 0.06], [-0.465, 0.12]], dg = new T.BufferGeometry(), dp = [], du = [], di = []; rows.forEach(([y, z]) => { for (const s of [-1, 1]) { dp.push(s * (w / 2 - 0.004), y, z); du.push(((OX - xm) - s * w / 2) / 1.31, (1.62 + y - 1.1) / 0.62); } });
  for (let i = 0; i < 4; i++) { const a = i * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } dg.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new T.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals(); const dm = src.material.clone(); dm.side = T.DoubleSide; KABM.push(dm); mesh(dg, dm, D); mesh(new T.BoxGeometry(0.16, 0.022, 0.02), mStd('#8f979f', { metalness: 0.6, roughness: 0.35 }), D, [0, -0.39, 0.03]); BIN.door = D; }
const setBin = a => { BIN.door.rotation.x = a; };                                    // Winkel: 0 zu, 0.16 Spalt, 1.25 offen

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
const FX = 20.15, isMover = s => Math.abs(s.X - FX) < 1.0, MOV = SEATS.filter(isMover), rs = rng(41), free = SEATS.filter(s => s.X > 14.5 && s.X < 18.8).map(s => [rs(), s]).sort((a, b) => a[0] - b[0]).slice(0, MOV.length).map(q => q[1]);
const PAX = (function () {
  const sit = SEATS.filter(s => !isMover(s) && !free.includes(s)), K = 10, IM = [], o3 = new T.Object3D(), zero = new T.Matrix4().makeScale(0, 0, 0);
  for (let v = 0; v < K; v++) { const p = person(outfit(v, 0.12)); legSit(p, 1); armRest(p, 1); if (v % 3 === 0) p.userData.hd.rotation.y = 0.25; p.updateMatrixWorld(true); const L = []; p.traverse(o => { if (o.isMesh) L.push({ geo: o.geometry, m: o.matrixWorld, c: o.material.color }); }); const list = sit.filter((_, i) => i % K === v), m = new T.InstancedMesh(mergeC(L), PM, list.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; ACF.add(m); IM.push({ m, list }); }
  function show(right) { for (const q of IM) { q.list.forEach((s, i) => { if (right && s.z < 0) { q.m.setMatrixAt(i, zero); return; } o3.position.copy(P(s.X, FLY + 0.5, s.z)); o3.rotation.set(0, ((i * 0.37) % 1 - 0.5) * 0.12, 0); o3.updateMatrix(); q.m.setMatrixAt(i, o3.matrix); }); q.m.instanceMatrix.needsUpdate = true; } }
  return { IM, show };
})();
function paxShow() { PAX.show(cutNow === 'cab'); }
const MOVERS = MOV.map((s, i) => { const p = compact(person(outfit(i * 3 + 4, 0.35))); ACF.add(p); return { p, s, i }; });
// Wer am Gang sitzt, geht zuerst; Ziel ist ein freier Platz weiter vorn
{ const ord = MOVERS.slice().sort((a, b) => Math.abs(a.s.z) - Math.abs(b.s.z) || a.s.X - b.s.X), dst = free.slice().sort((a, b) => a.X - b.X); ord.forEach((m, k) => { m.k = k; m.d = dst[k]; }); }
// Wem das Telefon gehört: steht zuerst auf (Sitz am Gang rechts, Reihe am Brandherd)
const OWNER = MOVERS.filter(m => m.s.z > 0 && m.s.z < 0.6).sort((a, b) => Math.abs(a.s.X - 20.35) - Math.abs(b.s.X - 20.35))[0];
function posePax(t, st, look) {
  const go = st.pax === undefined ? 1e9 : st.pax;
  for (const m of MOVERS) {
    const p = m.p, u = p.userData, t0 = m === OWNER && S.mode === 'cab' && S.place !== 'bin' ? (S.place === 'mech' ? -60 : 17.5) : go + 0.6 + m.k * 0.62, L1 = Math.abs(m.s.z), L2 = Math.abs(m.s.X - m.d.X), L3 = Math.abs(m.d.z), v = 1.25, s = clamp((t - t0) * v, 0, L1 + L2 + L3), up_ = smooth(t, t0 - 0.9, t0), dn = smooth((t - t0) * v, L1 + L2 + L3, L1 + L2 + L3 + 0.6);
    p.visible = !(cutNow === 'cab' && m.s.z < 0 && s < L1 * 0.8) && !(cutNow === 'cab' && m.d.z < 0 && s > L1 + L2 + L3 * 0.3); let X, z, yaw = 0, w = 1;
    if (s <= 0) { X = m.s.X; z = m.s.z; w = 0; } else if (s < L1) { X = m.s.X; z = Math.sign(m.s.z) * (L1 - s); yaw = Math.sign(m.s.z) * Math.PI / 2; } else if (s < L1 + L2) { X = m.s.X - (s - L1); z = 0; } else { X = m.d.X; z = Math.sign(m.d.z) * (s - L1 - L2); yaw = -Math.sign(m.d.z) * Math.PI / 2; if (s >= L1 + L2 + L3) { yaw = 0; w = 0; } }
    const stand = s <= 0 ? up_ : dn >= 1 ? 0 : 1 - dn; p.position.copy(P(X, FLY + lerp(0.5, 0.915, stand), z)); p.rotation.y = yaw; legSit(p, 1 - stand, w && stand > 0.9 ? s * 5.2 : undefined); armRest(p, 1 - stand); if (stand > 0.5 && w) u.arms.forEach(a => { a.sh.rotation.z = Math.sin(s * 5.2 + (a.s > 0 ? 0 : Math.PI)) * 0.3; a.el.rotation.z = -1.0; });
    u.up.rotation.z = -0.12 * (w ? stand : 0); u.hd.rotation.y = s <= 0 && look ? clamp(Math.atan2(-(look.z - z), (OX - look.X) - (OX - X)), -1.1, 1.1) : 0;
  }
}

/* ---------- Kabinenbesatzung ---------- */
const uni = { shirt: '#1f3a68', tr: '#141c2c', tie: '#d6246e', long2: true };
const FF = compact(person(Object.assign({ skin: '#e0b48e', hair: '#4a2c18', long: true }, uni))), AS = compact(person(Object.assign({ skin: '#8d5b3e', hair: '#1a1512' }, uni))), CO = compact(person(Object.assign({ skin: '#e6c3a3', hair: '#8a6a42', long: true }, uni))); ACF.add(FF, AS, CO);
// Rauchschutzhaube und Handschuhe
const HOODM = new T.MeshPhysicalMaterial({ color: lin('#f2b93a'), roughness: 0.18, transparent: true, opacity: 0.62, depthWrite: false });
function addHood(p) { const g = group(p.userData.hd); mesh(new T.SphereGeometry(0.17, 26, 18), HOODM, g, [0.0, 0.11, 0]).scale.set(1, 1.12, 0.95); mesh(new T.CylinderGeometry(0.1, 0.16, 0.13, 26, 1, true), mStd('#e0a52c', { side: T.DoubleSide, roughness: 0.6 }), g, [-0.02, -0.06, 0]); mesh(new T.SphereGeometry(0.1, 20, 12, -0.7, 1.4, 1.0, 1.0), new T.MeshPhysicalMaterial({ color: lin('#dff1fb'), roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }), g, [0.075, 0.1, 0]); g.visible = false; p.userData.hood = g; }
function addGloves(p) { p.userData.gl = p.userData.arms.map(a => { const m = mesh(roundBox(0.14, 0.075, 0.09, 0.03), mStd('#c8ccd2', { metalness: 0.35, roughness: 0.45 }), a.el, [0.245, 0, 0]); m.visible = false; return m; }); }
addHood(FF); addHood(AS); addGloves(FF); addGloves(AS);

/* ---------- Durchsichtige Piloten: gemeinsam/glasmensch.js, dazu Atemweg, dunkle Lunge, Cockpitmaske mit Brille ---------- */
const GM = makeGlasmensch(T, { low: TOUCH, linear: true });
function glassPerson(o) {
  const p = GM.person({ stripes: o.stripes, headset: 1 }), u = p.userData, M = u.mat, d = u.dose = { value: 0 }; M.u.uDose = d;
  // Farben des Schattierers in den linearen Raum dieser Bildkette; Rauch färbt die Lunge
  const fx = (m, x) => { m.fragmentShader = 'uniform float uDose;\n' + m.fragmentShader.replace(/\}\s*$/, ' gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * 1.1; ' + x + ' }'); m.needsUpdate = true; };
  fx(M.glass, 'if (vK.x > 1.5) { gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.012, 0.011, 0.010), min(uDose * 2.4, 0.96)); gl_FragColor.a = mix(max(gl_FragColor.a, 0.3), 0.9, min(uDose * 3.0, 1.0)); }'); fx(M.solid, '');
  // Atemweg von der Maske in beide Lungenflügel, darin wandernde Punkte: Sauerstoff blau, Rauch dunkel
  const H = u.hd.position, pts = [V(H.x + 0.09, H.y + 0.055, 0), V(H.x + 0.02, H.y + 0.05, 0), V(0.075, 0.68, 0), V(0.035, 0.6, 0), V(0.02, 0.53, 0)], airM = new T.MeshBasicMaterial({ color: lin('#bfe3ff'), transparent: true, opacity: 0.8 }); u.airM = airM; u.air = [-1, 1].map(s => new T.CatmullRomCurve3([...pts, V(0.012, 0.47, s * 0.045), V(0.008, 0.41, s * 0.075)])); u.air.forEach(c => mesh(new T.TubeGeometry(c, 32, 0.0075, 8), airM, u.up));
  u.dotM = new T.MeshBasicMaterial({ color: lin('#1d6fe0') }); u.dots = Array.from({ length: 14 }, (_, i) => mesh(new T.SphereGeometry(0.0125, 10, 8), u.dotM, u.up)); u.dots.forEach(d => { d.frustumCulled = false; });
  // Sauerstoffmaske mit Schlauch und Rauchschutzbrille; Haube für den, der löscht
  const mk = group(u.hd), dk = mStd('#23272d', { roughness: 0.5 }); u.mask = mk; mesh(new T.SphereGeometry(0.052, 20, 14), mStd('#5b6470', { roughness: 0.5 }), mk, [0.088, 0.058, 0]).scale.set(0.95, 1.05, 0.95); mesh(new T.CylinderGeometry(0.026, 0.022, 0.06, 14), dk, mk, [0.142, 0.045, 0], [0, 0, 1.3]); mesh(new T.TorusGeometry(0.106, 0.009, 6, 30), dk, mk, [-0.004, 0.08, 0], [Math.PI / 2, -0.12, 0]).scale.set(1, 0.92, 1);
  const go = mesh(new T.CapsuleGeometry(0.03, 0.08, 4, 14), new T.MeshPhysicalMaterial({ color: lin('#bfe6f5'), roughness: 0.08, transparent: true, opacity: 0.5, depthWrite: false }), mk, [0.078, 0.118, 0], [Math.PI / 2, 0, 0]); go.renderOrder = 6; mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.16, 0.035, 0), V(0.19, -0.12, o.side * 0.05), V(0.12, -0.32, o.side * 0.2), V(0, -0.5, o.side * 0.3)]), 24, 0.011, 8), dk, mk); mk.visible = false; return p;
}
const CAP = glassPerson({ stripes: 4, side: -1 }), FO = glassPerson({ stripes: 3, side: 1 }); ACF.add(CAP, FO); addHood(CAP);
function setBreath(p, t, on, dose, smoke) { const u = p.userData; u.dose.value = dose; const bad = !on && smoke > 0.02; u.dotM.color.copy(lin(bad ? '#17181a' : on ? '#0f7bff' : '#5fb4ff')); u.airM.color.copy(lin(bad ? '#6d6a66' : '#bfe3ff')); u.dots.forEach((d, i) => { const f = ((t * 0.42 + i / 14) % 1); u.air[i % 2].getPoint(f, d.position); }); u.mask.visible = on && !u.hoodOn; }
// Cockpit: Griffe von Sidestick und Schubhebeln, Sitze
ACF.updateMatrixWorld(true);
const locOf = (o, y) => { const v = V(0, y || 0, 0); o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = E.ck.COCKPIT.stick.map(g => ({ g, p: locOf(g, 0.13) })).sort((a, b) => a.p.z - b.p.z), LEV = () => locOf(E.ck.COCKPIT.thr[0], 0.36), PSX = 2.86, PSY = 3.815, PSZ = 0.56;
function sitPilot(p, s) { p.position.copy(P(PSX, PSY, s * PSZ)); p.rotation.set(0, 0, 0); legSit(p, 1); armRest(p, 1); p.userData.up.rotation.set(0, 0, 0); p.userData.hd.rotation.set(0, 0, 0); }
