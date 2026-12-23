// Flugzeug: A321neo mit Kabine und Cockpit (a321neo/src/a321-auszug.js), links aufgeschnitten; Menschen mit Gelenken; Fluggäste als Instanzen,
// jeder mit eigener Flugbahn; durchsichtige Piloten (gemeinsam/glasmensch.js). Gestalten nach lithium-battery/src/js/30-flugzeug.js.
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
const FIN = ['seitenleitwerk', 'seitenruder'].map(id => E.byId[id]).filter(Boolean);
function setCut(how) {
  if (cutNow === how) return; cutNow = how; for (const [L, p] of [[WINC, PLW], [CONC, PLC]]) for (const m of L) { m.clippingPlanes = how === 'deck' ? p : null; m.needsUpdate = true; } for (const m of PAN) { m.clippingPlanes = how ? PLW : null; m.needsUpdate = true; } for (const m of [...FUSM, ...E.decalMats, E.M.ckWall].filter(Boolean)) { m.clippingPlanes = how ? CUT : null; m.needsUpdate = true; } for (const m of KABM) { m.clippingPlanes = how === 'cab' || how === 'deck' ? CUTC : null; m.needsUpdate = true; } S.paxK = ''; SIGNL.visible = how !== 'cab';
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
const SKN = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HAI = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#8f8a84', '#3a2a1e'], SHI = ['#4c6f9c', '#8d4550', '#c9c4b6', '#4d7a60', '#c2974a', '#6b5f8f', '#3c4a5e', '#a8643f', '#7fa3b8', '#dcdad4'], TRO = ['#2b3340', '#3d4048', '#55606e', '#6e5f4b'];
const outfit = (i, q) => ({ q, shirt: SHI[i % 10], skin: SKN[(i * 7 + 2) % 6], hair: HAI[(i * 5 + 1) % 6], tr: TRO[i % 4], long: i % 3 === 1, long2: i % 2 === 0 });

/* ---------- Plätze ---------- */
const MK = 0.92, ST_H = 0.915 * MK, SIT_H = 0.52, FLOOR_H = 0.15;             // Körpergrösse, Hüfthöhe im Stehen, im Sitz, am Boden
const CLR = { stand: 0.5, sit: 0.16 };                                       // Luft über dem Kopf: im Gang bis zur Decke, am Platz bis zum Gepäckfach
const TRIO = E.rows.find(q => q.X > 25), FREE = E.rows[E.rows.length - 8], JS = { X: 35.6, z: [0.76, 1.18] };
const SEATS = []; for (let r = 0; r < 4; r++) for (const z of [-1.32, -0.62, 0.62, 1.32]) SEATS.push({ X: 6.33 + r * 0.89, z });
for (const q of E.rows) for (const z of q.six ? [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] : [-1.0, -0.49, 0.49, 1.0]) SEATS.push({ X: q.X + 0.13, z, row: q });

/* ---------- Fluggäste als Instanzen, zwei Haltungen: ruhig und mit den Armen nach oben ---------- */
const armsUp = (p, u) => p.userData.arms.forEach(a => { a.sh.rotation.z = lerp(a.sh.rotation.z, 2.45, u); a.el.rotation.z = lerp(a.el.rotation.z, -0.85, u); });
const PAX = (() => {
  const r = rng(77), list = SEATS.filter(s => !(s.row === TRIO && s.z > 0) && !(s.row === FREE && s.z > 0 && s.z < 0.6)).filter(() => r() < 0.86), K = 10, A = [], B = [], o3 = new T.Object3D(), zero = new T.Matrix4().makeScale(0, 0, 0), ord = list.map((_, i) => i).sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101)); ord.forEach((i, k) => { list[i].rank = (k + 0.5) / list.length * 100; });
  for (let v = 0; v < K; v++) for (const up of [0, 1]) {
    const p = person(outfit(v, 0.12)); legSit(p, 1); armRest(p, 1); if (up) { armsUp(p, 1); p.userData.legs.forEach(l => { l.hip.rotation.z = -0.35; l.kn.rotation.z = 0.5; }); p.userData.hd.rotation.z = -0.35; } else if (v % 3 === 0) p.userData.hd.rotation.y = 0.25; p.updateMatrixWorld(true); const L = []; p.traverse(o => { if (o.isMesh) L.push({ geo: o.geometry, m: o.matrixWorld, c: o.material.color }); });
    const sub = list.filter((_, i) => i % K === v), m = new T.InstancedMesh(mergeC(L), PM, sub.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; ACF.add(m); (up ? B : A).push({ m, list: sub });
  }
  // Gurt über dem Schoss: grün geschlossen, rot offen neben dem Sitz
  const strap = new T.InstancedMesh(new T.TorusGeometry(0.16, 0.02, 6, 16, Math.PI).applyMatrix4(new T.Matrix4().makeRotationY(Math.PI / 2)).scale(1.7, 0.95, 1.12), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), list.length), cG = lin('#22b35a'), cR = lin('#d63348'); strap.frustumCulled = false; ACF.add(strap); let sims = {}, key = '';
  function show(o, t, share, hide, all) {
    const k = [hide, all, share, t.toFixed(3), JSON.stringify(o)].join(); if (k === key) return; key = k; const sk = JSON.stringify(o); if (sims.k !== sk) sims = { k: sk }; const get = (s, b) => { const q = Math.round(s.X * 2) + (b ? 'b' : 'o'); return sims[q] || (sims[q] = TC.fly(o, { X: s.X, clear: CLR.sit, slack: b ? 0.012 : null })); };
    for (let v = 0; v < K; v++) A[v].list.forEach((s, i) => { const off = all || (hide && s.z < 0), b = s.rank < share, a = off ? null : get(s, b).at(t), up = a && !b && (a.h > 0.03), j = v + i * K; if (off) { A[v].m.setMatrixAt(i, zero); B[v].m.setMatrixAt(i, zero); strap.setMatrixAt(j, zero); return; }
      o3.position.copy(P(s.X, FLY + 0.5 + a.h, s.z)); o3.rotation.set(up ? ((j * 0.61) % 1 - 0.5) * 0.4 : 0, ((j * 0.37) % 1 - 0.5) * 0.12, 0); o3.scale.setScalar(MK); o3.updateMatrix(); (up ? B : A)[v].m.setMatrixAt(i, o3.matrix); (up ? A : B)[v].m.setMatrixAt(i, zero);
      o3.position.copy(P(s.X - 0.13, FLY + 0.49, s.z)); o3.rotation.set(0, 0, 0); o3.scale.set(1, b ? 1 : 0.25, b ? 1 : 1.25); o3.updateMatrix(); strap.setMatrixAt(j, o3.matrix); strap.setColorAt(j, b ? cG : cR); });
    for (const q of [...A, ...B]) q.m.instanceMatrix.needsUpdate = true; strap.instanceMatrix.needsUpdate = true; if (strap.instanceColor) strap.instanceColor.needsUpdate = true;
  }
  return { show, n: list.length, list };
})();

/* ---------- Menschen mit Gelenken ---------- */
const uni = { shirt: '#1f3a68', tr: '#141c2c', tie: '#d6246e', long2: true };
const mk = o => { const p = compact(person(o)); p.scale.setScalar(MK); ACF.add(p); return p; };
const YOU = mk(Object.assign({ skin: '#e0b48e', hair: '#4a2c18', long: true }, uni)), MATE = mk(Object.assign({ skin: '#8d5b3e', hair: '#1a1512' }, uni)), WALK = mk(Object.assign(outfit(7, 0.7), { shirt: '#c2974a' }));
const P3 = [0.49, 1.0, 1.5].map((z, i) => ({ z, p: mk(Object.assign(outfit([4, 1, 8][i], 0.8), { shirt: ['#c2453f', '#4c6f9c', '#4d7a60'][i] })) }));
// Gurt mit Spiel: Bogen über dem Schoss, wächst mit der Höhe des Körpers
const BCOL = { tight: lin('#22b35a'), loose: lin('#f0a21a'), open: lin('#d63348') };
function mkBelt() { const g = group(ACF), m = new T.MeshStandardMaterial({ color: '#fff', roughness: 0.55 }), k = mStd('#d5dade', { metalness: 0.85, roughness: 0.3 }), t = mesh(new T.TorusGeometry(0.17, 0.021, 8, 26, Math.PI), m, g, null, [0, Math.PI / 2, 0]); t.scale.set(1.08, 1, 1.5); const b = mesh(roundBox(0.02, 0.05, 0.07, 0.008), k, g, [0.0, 0.17, 0]); return { g, set(X, z, how, h) { g.visible = true; m.color.copy(BCOL[how]); const s = how === 'open' ? 0.2 : how === 'loose' ? 1.02 + Math.max(0.35, h / 0.17) : 0.95 + h / 0.17; g.position.copy(P(X, FLY + 0.49, z)); t.scale.set(how === 'open' ? 1.32 : 1.08, s, 1.5); b.position.set(0, 0.172 * s, how === 'open' ? 0.2 : 0); } }; }
const BELT3 = P3.map(mkBelt), BELTY = mkBelt();
// Kinderpuppe wie im Schlittenversuch (10 kg) auf dem Schoss, mit eigenem Schlaufengurt
const DUM = mk({ shirt: '#e8b21c', skin: '#dca53a', hair: '#dca53a', tr: '#2b3340', q: 0.7 }); DUM.scale.setScalar(MK * 0.5); DUM.userData.hd.scale.setScalar(1.45);
const LOOP = mesh(new T.TorusGeometry(0.088, 0.013, 8, 28), new T.MeshStandardMaterial({ color: '#22b35a', roughness: 0.55 }), ACF, null, [Math.PI / 2, 0, 0]); LOOP.scale.set(0.95, 1.2, 1); LOOP.castShadow = true;

/* ---------- Haltung aus der Flugbahn ---------- */
const TMP = V(0, 0, 0);
// m: { p, X, z, yaw, sit, how }, f: TC.fly, t: Zeit in der Böe, n: Last am Ort; hands: Handziele, solange ruhig
function poseBody(m, f, t, n, hands) {
  const p = m.p, u = p.userData, a = f ? f.at(t) : { h: 0, v: 0 }, free = f && (m.how === 'open' || !m.how), air = free ? smooth(a.h, 0.01, 0.16) : 0, top = free ? smooth(a.h, (m.sit ? CLR.sit : CLR.stand) - 0.16, m.sit ? CLR.sit : CLR.stand) : 0;
  let hit = null; if (free) for (const e of f.ev) if (e.k === 'floor' && e.v > 1.2 && t >= e.t) { hit = e; break; } const dn = hit ? smooth(t, hit.t, hit.t + 0.55) : 0, neg = clamp(-n, 0, 0.8), sq = clamp((n - 1) * 0.3, 0, 0.4) * (1 - air) * (1 - dn);
  p.visible = true; let y; const sit = m.sit ? 1 : 0; u.up.rotation.set(0, 0, 0); u.hd.rotation.set(0, m.look || 0, 0); u.arms.forEach(q => q.sh.quaternion.identity()); armRest(p, sit); p.rotation.set(0, m.yaw || 0, 0);
  if (sit) {
    y = SIT_H * 1 + a.h; legSit(p, 1); u.legs.forEach(l => { l.hip.rotation.z = -0.45 * air + 0.12 * neg; l.kn.rotation.z = 0.06 + 0.45 * air + 0.35 * neg; }); u.up.rotation.z = -0.16 * top - 0.42 * dn - sq * 0.4; u.hd.rotation.z = -0.5 * top - 0.35 * dn - sq * 0.5 + 0.1 * neg * (1 - air);
    armsUp(p, Math.max(air, m.how && m.how !== 'open' ? neg * 0.42 : 0)); if (dn) { u.arms.forEach(q => { q.sh.rotation.z = lerp(q.sh.rotation.z, 2.2, dn); q.el.rotation.z = lerp(q.el.rotation.z, 0.55, dn); }); }
  } else {
    const kb = sq * (1 - dn), hip = lerp(-Math.PI / 2 + kb * 1.4 + 0.45 * air, 0, 0); legSit(p, 0); y = ST_H - 0.8 * MK * (1 - Math.cos(kb * 1.4)) + a.h; u.legs.forEach((l, i) => { l.hip.rotation.z = lerp(hip + (i ? 0.25 : -0.1) * air, i ? 0.85 : 0.05, dn); l.kn.rotation.z = lerp(Math.PI / 2 - kb * 2.6 - 0.75 * air, i ? -0.45 : Math.PI / 2 - 0.12, dn); });
    if (m.walk !== undefined) legSit(p, 0, m.walk); u.up.rotation.z = -0.3 * top - 0.15 * air - kb * 0.9 + 0.12 * dn; u.hd.rotation.z = -0.45 * top - 0.3 * dn; armsUp(p, air * (1 - dn)); if (dn) u.arms.forEach((q, i) => { q.sh.rotation.z = lerp(q.sh.rotation.z, 0.75, dn); q.el.rotation.z = lerp(q.el.rotation.z, 0.2, dn); }); y = lerp(y, FLOOR_H + 0.03 + a.h, dn); p.rotation.x = 0.22 * air * (1 - dn) * (m.tilt || 1);
  }
  const d = free ? (m.drift || 0) * smooth(t, f.ev[0] ? f.ev[0].t : 1e9, (f.ev[0] ? f.ev[0].t : 1e9) + 1.6) : 0; p.position.copy(P(m.X + d, FLY + y, m.z));
  if (hands && air < 0.02 && !dn) hands.forEach((q, k) => { if (q) reach(p, k, q, 1); }); return { a, air, dn, hit };
}

/* ---------- Trolley, Kaffee, Küche, Klappsitze, Zeichen ---------- */
const BXM = new Map(), bx = (w, h, d, c, par, pos, o) => { const k = c + JSON.stringify(o || 0); if (!BXM.has(k)) BXM.set(k, mStd(c, o)); const m = mesh(roundBox(w, h, d, Math.min(w, h, d) * 0.12), BXM.get(k), par, pos); m.castShadow = m.receiveShadow = true; return m; };
const cyl = (r0, r1, h, c, par, pos, rot, o) => { const m = mesh(new T.CylinderGeometry(r0, r1, h, 24), mStd(c, o), par, pos, rot); m.castShadow = true; return m; };
const TROL = group(ACF); { const m = { metalness: 0.65, roughness: 0.34 }; bx(0.8, 0.86, 0.3, '#c3cad1', TROL, [0, 0.55, 0], m); for (const s of [-1, 1]) { bx(0.012, 0.74, 0.25, '#2f5f9e', TROL, [s * 0.404, 0.53, 0], { roughness: 0.45 }); bx(0.02, 0.05, 0.12, '#d8dde2', TROL, [s * 0.414, 0.86, 0], m); bx(0.03, 0.03, 0.27, '#22262b', TROL, [s * 0.4, 1.0, 0]); bx(0.03, 0.028, 0.05, s > 0 ? '#1fa552' : '#d63348', TROL, [s * 0.42, 0.13, 0.06]); for (const z of [-0.11, 0.11]) cyl(0.045, 0.045, 0.028, '#22262b', TROL, [s * 0.33, 0.045, z], [Math.PI / 2, 0, 0]); } bx(0.76, 0.02, 0.27, '#8f979f', TROL, [0, 0.99, 0]); }
const POT = group(ACF); { cyl(0.05, 0.062, 0.17, '#c9ced3', POT, [0, 0.085, 0], null, { metalness: 0.8, roughness: 0.25 }); cyl(0.036, 0.05, 0.03, '#1d2024', POT, [0, 0.185, 0]); mesh(new T.TorusGeometry(0.05, 0.01, 8, 18, Math.PI), mStd('#1d2024'), POT, [0.06, 0.09, 0], [0, 0, -Math.PI / 2]); }
const CUPS = [0, 1, 2].map(() => { const g = group(ACF); cyl(0.036, 0.026, 0.08, '#f4f3ef', g, [0, 0.04, 0]); return g; });
const LAPT = group(ACF); bx(0.22, 0.016, 0.31, '#8d959e', LAPT, [0, 0.01, 0], { metalness: 0.6, roughness: 0.35 }); { const l = bx(0.012, 0.21, 0.31, '#23272d', LAPT, [0.13, 0.11, 0]); l.rotation.z = -0.3; }
// Kaffee: viele kleine Tropfen mit eigener Bahn (keine Wolke)
const DROPN = 90, DROPS = new T.InstancedMesh(new T.SphereGeometry(0.0085, 8, 6), mStd('#4a2a14', { roughness: 0.15 }), DROPN); DROPS.frustumCulled = false; ACF.add(DROPS); const dR = (() => { const r = rng(9); return Array.from({ length: DROPN }, () => [r(), r(), r(), r()]); })();
// Bordküche hinten: Fächer, Öfen, Kaffeemaschine, Ablage, Riegel
const LATCH = [], GAL = group(ACF); { const X = 36.775, st = { metalness: 0.6, roughness: 0.36 }; for (let i = 0; i < 4; i++) { const z = 0.17 + i * 0.32; if (z > 1.25) break; bx(0.02, 0.84, 0.295, '#cfd5da', GAL, P(X, FLY + 0.47, z).toArray(), st); const l = group(GAL, P(X - 0.025, FLY + 0.92, z).toArray()); bx(0.014, 0.075, 0.022, '#e0364b', l, [0, 0, 0]); LATCH.push(l); }
  bx(0.24, 0.025, 1.36, '#aab2ba', GAL, P(X - 0.11, FLY + 0.985, 0.69).toArray(), st); for (let i = 0; i < 2; i++) { const z = 0.24 + i * 0.44; bx(0.02, 0.32, 0.4, '#3a4048', GAL, P(X, FLY + 1.4, z).toArray(), { metalness: 0.4, roughness: 0.3 }); bx(0.03, 0.02, 0.3, '#cfd5da', GAL, P(X - 0.02, FLY + 1.3, z).toArray(), st); const l = group(GAL, P(X - 0.025, FLY + 1.6, z).toArray()); bx(0.014, 0.06, 0.022, '#e0364b', l, [0, 0, 0]); LATCH.push(l); } bx(0.12, 0.34, 0.24, '#565e67', GAL, P(X - 0.05, FLY + 1.18, 1.17).toArray(), st); }
{ const g = group(ACF); for (const z of JS.z) { bx(0.05, 0.92, 0.38, '#2b4a78', g, P(JS.X - 0.03, FLY + 0.98, z).toArray(), { roughness: 0.8 }); bx(0.38, 0.07, 0.38, '#2b4a78', g, P(JS.X + 0.2, FLY + 0.44, z).toArray(), { roughness: 0.8 }); bx(0.05, 0.18, 0.28, '#c9ced4', g, P(JS.X, FLY + 1.5, z).toArray(), { roughness: 0.7 }); } }
const harness = p => { const g = group(p.userData.up), m = mStd('#22b35a', { roughness: 0.6 }); for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([V(-0.12, 0.62, s * 0.09), V(0.0, 0.69, s * 0.085), V(0.105, 0.55, s * 0.075), V(0.15, 0.3, s * 0.04), V(0.155, 0.14, s * 0.012)]); mesh(new T.TubeGeometry(c, 20, 0.017, 6), m, g); } const t = mesh(new T.TorusGeometry(0.17, 0.02, 8, 24, Math.PI), m, g, [0, 0.03, 0], [Math.PI / 2, 0, -Math.PI / 2]); t.scale.set(1.05, 0.95, 1.4); g.visible = false; return g; };
const HARY = harness(YOU), HARM = harness(MATE);
const SIGNT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#14181d'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#ffc23a'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.arc(128, 30, 13, 0, TAU); g.fill(); g.beginPath(); g.moveTo(112, 104); g.lineTo(112, 62); g.quadraticCurveTo(128, 46, 144, 62); g.lineTo(144, 104); g.stroke(); g.beginPath(); g.moveTo(58, 86); g.lineTo(112, 86); g.moveTo(144, 86); g.lineTo(198, 86); g.stroke(); g.fillRect(117, 76, 22, 20); });
const SIGNM = new T.MeshBasicMaterial({ map: SIGNT.t, side: T.DoubleSide }), SIGNS = group(ACF), SIGNL = group(ACF); for (const q of E.rows) for (const s of [-1, 1]) { const m = mesh(new T.PlaneGeometry(0.15, 0.075), SIGNM, SIGNS, P(q.X - 0.1, FLY + 1.536, s * 0.92).toArray()); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2, Math.PI / 2, 0); (s < 0 ? SIGNL : SIGNS).add(m); }
for (const s of [-1, 1]) { const m = mesh(new T.PlaneGeometry(0.34, 0.17), SIGNM, SIGNS, P(34.62, FLY + 1.76, s * 0.78).toArray()); m.rotation.y = Math.PI / 2; if (s < 0) SIGNL.add(m); }

/* ---------- Durchsichtige Piloten ---------- */
const GM = makeGlasmensch(T, { low: TOUCH, linear: true });
const PIL = [-1, 1].map(s => { const p = GM.person({ stripes: s < 0 ? 4 : 3, headset: 1 }), M = p.userData.mat; for (const m of [M.glass, M.solid]) { m.fragmentShader = m.fragmentShader.replace(/\}\s*$/, ' gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)) * 1.1; }'); m.needsUpdate = true; } ACF.add(p); p.position.copy(P(2.86, 3.815, s * 0.56)); return p; });
ACF.updateMatrixWorld(true);
const locOf = (o, y) => { const v = V(0, y || 0, 0); o.localToWorld(v); return ACF.worldToLocal(v); };
const STK = E.ck.COCKPIT.stick.map(g => locOf(g, 0.13)).sort((a, b) => a.z - b.z), LEV = () => locOf(E.ck.COCKPIT.thr[0], 0.36), SWP = P(2.72, 5.04, 0.12);
