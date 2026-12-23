// Hubschrauber: R44 und H145 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js) mit durchsichtiger Zelle, Tanks mit Inhalt,
// gläserner Besatzung (gemeinsam/glasmensch.js), Gepäck, ausgebauten Türen und Winde. Lage, Rotor und Steuerknüppel aus der Rechnung.
const HG = group(scene), KIPP = group(HG); KIPP.rotation.order = 'YZX';
const GMENSCH = makeGlasmensch(T, { low: COARSE, linear: true });
const HP0 = V(0, 0, 0), FLUG = {}; let rotA = 0;
/* ---------- Zelle durchsichtig: jedes Material hat eine gläserne Fassung ---------- */
const GLASM = new Map();
function glasOf(m, op) { if (!GLASM.has(m)) { const c = m.clone(); c.transparent = true; c.opacity = op; c.depthWrite = false; if (c.alphaTest) c.alphaTest = op * 0.5; c.onBeforeCompile = m.onBeforeCompile; c.side = T.DoubleSide; GLASM.set(m, c); } return GLASM.get(m); }
function durchsicht(H, ids, on, op) { for (const id of ids) { const p = H.byId[id]; if (!p) continue; p.g.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; if (!o.userData.fest) { o.userData.fest = o.material; o.userData.sch = o.castShadow; o.userData.ro = o.renderOrder; } o.material = on ? (o.userData.fest.transparent ? o.userData.fest : glasOf(o.userData.fest, op)) : o.userData.fest; o.castShadow = o.userData.sch; o.renderOrder = on ? 6 : o.userData.ro; }); } }
/* ---------- Koffer: abgerundeter Quader mit Griff ---------- */
function koffer(par, at, farbe, w) { const g = group(par, at), M = mStd(farbe, { roughness: 0.5, envMapIntensity: 0.6 }), D = mStd('#20262e'); const s = new T.Shape(), a = w / 2, b = 0.1, r = 0.03; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const G0 = new T.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); G0.translate(0, 0, -0.17); mesh(G0, M, g); mesh(new T.TorusGeometry(0.05, 0.009, 6, 16, PI), D, g, [0, 0.11, 0]); for (const z of [-0.09, 0.09]) mesh(new T.BoxGeometry(w + 0.03, 0.212, 0.025), D, g, [0, 0, z]); g.traverse(o => { o.raycast = () => {}; }); return g; }
const TINTS = { pf: '#8fc0ff', pl: '#74dcc6', ar: '#f2c078', al: '#cda6ff', op: '#ff9f6b' };
// Vor der durchsichtigen Zelle verliert sich der gläserne Körper: hier etwas dichter und nach der Zelle gezeichnet
const dichter = p => { p.traverse(o => { if (o.userData.glas === 'glass' && o.material.uniforms.uA) o.material.uniforms.uA.value = 0.34; }); return p; };
const sitz = o => dichter(GMENSCH.sitz(Object.assign({ headset: true, order: 8 }, o)));
/* ---------- R44 ---------- */
FLUG.r44 = () => {
  const H = window.makeR44(T, { low: COARSE }), g = group(null), I = {}; g.add(H.ROOT); H.ROOT.updateMatrixWorld(true);
  const ps = (id, o) => { const p = sitz(Object.assign({ tint: TINTS[id], k: 0.86 }, o)); H.ROOT.add(p); I[id] = { g: p, p0: p.position.clone(), at: V(o.at[0] + 0.1, o.at[1] + 0.3, o.at[2]), k: 0.86 }; };
  ps('pf', { at: [0.99, 0.99, 0.29], lean: -0.12, hands: [V(1.27, 0.86, 0.05), V(1.34, 1.12, 0.29)], feet: [V(1.72, 0.66, 0.2), V(1.72, 0.66, 0.38)] });
  ps('pl', { at: [0.99, 0.99, -0.29], lean: -0.12, hands: [V(1.38, 1.06, -0.4), V(1.38, 1.06, -0.2)], feet: [V(1.66, 0.66, -0.38), V(1.66, 0.66, -0.2)] });
  ps('ar', { at: [0.32, 0.99, 0.3], lean: -0.05, hands: [V(0.7, 1.06, 0.22), V(0.7, 1.06, 0.4)], feet: [V(0.74, 0.66, 0.22), V(0.74, 0.66, 0.4)] });
  ps('al', { at: [0.32, 0.99, -0.3], lean: -0.05, hands: [V(0.7, 1.06, -0.4), V(0.7, 1.06, -0.22)], feet: [V(0.74, 0.66, -0.4), V(0.74, 0.66, -0.22)] });
  I.bf = { g: koffer(H.ROOT, [1.12, 0.76, -0.29], '#d6246e', 0.36), at: V(1.2, 0.76, -0.29) }; I.ba = { g: koffer(H.ROOT, [0.42, 0.76, -0.3], '#e8590c', 0.34), at: V(0.42, 0.76, -0.3) };
  const M = H.MAT, HAUT = ['fuselage', 'windshield', 'doors', 'cowlings', 'mast-fairing', 'firewalls'];
  M.tank.depthWrite = false; for (const k of ['main-tank', 'aux-tank']) H.byId[k].g.traverse(o => { if (o.isMesh) o.renderOrder = o.material === M.tank ? 4 : 3; });
  const LTUER = [], B = new T.Box3(); H.byId.doors.g.children.forEach(d => { if (B.setFromObject(d).max.z < 0) LTUER.push(d); });
  let xr = null; return { H, g, I, weg: HAUT.concat('seats'), hub: [0, 3.15, 0], tr: [-5.87, 1.93, -0.3], eye: [1.13, 1.6, 0.29], half: 6.6, tankP: { aux: [-0.2, 1.47, 0.42], main: [-0.28, 1.4, -0.42] },
    set(s, c, dt) { LTUER.forEach(d => { d.visible = !S.L.doors; }); const Q = tanks(TYP.r44, S.fuel); H.setFuel(Q.main / 80.3 * 29.5, Q.aux / 46.3 * 17); if (H.cycStick) H.cycStick.rotation.set(s.c2 * 0.9, 0, -s.c1 * 0.9); const cab = S.view === 'pilot', x = S.xray && !cab; if (x !== xr) { xr = x; durchsicht(H, HAUT, x, 0.13); durchsicht(H, ['seats', 'floor'], x, 0.42); for (const id of ['main-tank', 'aux-tank']) H.byId[id].g.visible = x; for (const id of ['bf', 'ba']) I[id].on = x; } 
      const nr = clamp(s.T / (c.m * G) + 0.2, 0.9, 1) * 100, L = s.T / (c.m * G); H.rotor(rotA, { nr, lift: L, coll: clamp(0.08 + 0.42 * L, 0, 1), lon: s.c1 - blow(TYP.r44, s.u), lat: s.c2, ped: 0.35 * L, cone: 0.012 + 0.036 * L, blur: cab ? 0.45 : 0.8, tt: rotA * 5.7 }); H.lights(performance.now() / 1000, true, isDark());
      if (H.panel && cab && performance.now() - panT > 90) { panT = performance.now(); H.panel({ eng: 102, rot: 102, V: Math.max(0, s.u), h: Math.max(0, s.h), vs: s.vh, pit: s.pit / DEG, rol: s.rol / DEG, map: 12 + 11 * L, coll: 0.5 * L, lights: true, main: Q.main / 80.3 * 29.5, aux: Q.aux / 46.3 * 17 }); } } };
};
let panT = 0;
/* ---------- H145 mit Rettungswinde rechts ---------- */
FLUG.h145 = () => {
  const H = window.makeH145(T, { low: COARSE }), g = group(null), I = {}; g.add(H.ROOT); H.ROOT.updateMatrixWorld(true); const F = 0.94;
  const ps = (id, o) => { const p = sitz(Object.assign({ tint: TINTS[id], k: 0.88 }, o)); H.ROOT.add(p); I[id] = { g: p, at: V(o.at[0] + 0.1, o.at[1] + 0.35, o.at[2]) }; };
  for (const [id, z] of [['pf', 0.4], ['pl', -0.4]]) ps(id, { at: [1.75, F + 0.42, z], lean: -0.1, hands: [V(2.1, F + 0.26, z - 0.27), V(2.17, F + 0.6, z)], feet: [V(2.6, F + 0.1, z - 0.1), V(2.6, F + 0.1, z + 0.1)] });
  for (const [id, z] of [['al', -0.55], ['ar', 0.55]]) ps(id, { at: [-0.66, F + 0.42, z], lean: -0.05, hands: [V(-0.28, F + 0.56, z - 0.1), V(-0.28, F + 0.56, z + 0.1)], feet: [V(-0.2, F + 0.05, z - 0.1), V(-0.2, F + 0.05, z + 0.1)] });
  { const p = sitz({ tint: TINTS.op, k: 0.88, at: [0, 0, 0], lean: 0.18, hands: [V(0.36, 0.42, -0.3), V(0.34, 0.2, 0.2)], feet: [V(0.62, -0.42, -0.12), V(0.62, -0.42, 0.12)] }), w = group(H.ROOT, [0.66, F + 0.05, 0.46]); w.rotation.y = -PI / 2; w.add(p); I.op = { g: w, at: V(0.66, F + 0.4, 0.62) }; }
  // Winde: Gehäuse über der Tür, Ausleger und Umlenkrolle; Seil und Last hängen senkrecht darunter
  const HO = [1.15, 2.62, 1.42], wh = mStd('#eef0f2', { roughness: 0.35 }), dk = mStd('#2a3036', { roughness: 0.5, metalness: 0.4 }), W = group(H.ROOT); mesh(new T.CapsuleGeometry(0.14, 0.4, 6, 18), wh, W, [HO[0] - 0.02, HO[1] + 0.17, HO[2]], [0, 0, PI / 2]); mesh(new T.CylinderGeometry(0.155, 0.155, 0.05, 20), dk, W, [HO[0] + 0.18, HO[1] + 0.17, HO[2]], [0, 0, PI / 2]);
  const rohr = (a, b, r) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = mesh(new T.CylinderGeometry(r, r, d.length(), 10), dk, W); m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; rohr([HO[0] - 0.25, HO[1] + 0.2, 0.5], [HO[0] - 0.12, HO[1] + 0.24, HO[2]], 0.045); rohr([HO[0] + 0.35, HO[1] + 0.15, 0.55], [HO[0] + 0.12, HO[1] + 0.24, HO[2]], 0.04); W.traverse(o => { o.castShadow = true; });
  const LAST = group(HG), leute = [0, 1].map(i => { const p = dichter(GMENSCH.person({ tint: i ? '#ff8f8f' : '#ffd166', stand: true, belt: true })); GMENSCH.pose(p, { stand: true, hands: [V(0.2, 0.75, -0.06), V(0.2, 0.75, 0.06)] }); p.userData.legs.forEach((l, k) => { l.hip.rotation.z += 0.5 - 0.25 * k; l.kn.rotation.z -= 0.35; }); p.scale.setScalar(0.88); LAST.add(p); return p; }), seilM = new T.MeshStandardMaterial({ color: lin('#30353a'), roughness: 0.5, metalness: 0.6 }), seil = mesh(new T.CylinderGeometry(1, 1, 1, 8, 1, true), seilM, HG);
  I.ho = { g: LAST, at: V(HO[0], HO[1] - 3.4, HO[2]), welt: true };
  // Schiebetür rechts offen
  const TU = H.byId['sliding-doors'].g; let tr = null, best = 0; TU.children.forEach(c => { const b = new T.Box3().setFromObject(c), z = (b.min.z + b.max.z) / 2; if (z > best) { best = z; tr = c; } }); if (tr) { tr.position.x -= 1.22; tr.position.z += 0.1; }
  // Eigene Flüssigkeit: die des Vollmodells bewegt sich nur in seiner eigenen Schleife
  H.byId['main-tank'].g.traverse(o => { if (o.userData.q) o.visible = false; else if (o.isMesh && o.material.transparent) { o.material.depthWrite = false; o.renderOrder = 4; } });
  const inh = [[0.44, 1.42, 0.60, 0.90, -0.6, 0.6], [-0.98, -0.16, 0.66, 0.90, -0.54, 0.54], [-0.12, 0.40, 0.64, 0.90, -0.6, 0.6]].map(b => { const q = b.map((v, i) => v + (i % 2 ? -0.012 : 0.012)), m = mesh(new T.BoxGeometry(q[1] - q[0], 1, q[5] - q[4]), new T.MeshStandardMaterial({ color: lin('#2f7fe6'), roughness: 0.25, transparent: true, opacity: 0.75 }), H.ROOT); m.renderOrder = 3; m.raycast = () => {}; return { m, b: q }; });
  const HAUT = ['fuselage', 'windows', 'cockpit-doors', 'sliding-doors', 'rear-doors', 'cowling']; let xr = null; const _h = V(0, 0, 0);
  return { H, g, I, weg: HAUT.concat('crew-seats', 'cabin-seats'), hub: [0, 3.33, 0], tr: [-6.95, 2.3, 0], eye: [1.83, 2.13, 0.4], half: 7.2, tankP: { main: [0.3, 0.75, 0.4] },
    set(s, c) { const f = clamp(S.fuel / 723, 0, 1), cab = S.view === 'pilot', x = S.xray && !cab; inh.forEach(({ m, b }) => { const h = Math.max(0.002, (b[3] - b[2]) * f); m.visible = x && f > 0.005; m.scale.y = h; m.position.set((b[0] + b[1]) / 2, b[2] + h / 2, (b[4] + b[5]) / 2); }); if (x !== xr) { xr = x; durchsicht(H, HAUT, x, 0.13); durchsicht(H, ['cabin-floor', 'crew-seats', 'cabin-seats'], x, 0.35); H.byId['main-tank'].g.visible = x; }
      const L = s.T / (c.m * G); H.rotor(rotA, { nr: 100, lift: clamp(L, 0.1, 1.2), coll: 0.1 + 0.45 * L, lon: clamp(s.c1 / (12 * DEG), -1, 1), lat: clamp(s.c2 / (8 * DEG), -1, 1) }); H.lights(performance.now() / 1000, true, isDark());
      const ho = S.L.ho || 0; LAST.visible = seil.visible = ho > 0; if (ho) { g.updateWorldMatrix(true, true); H.ROOT.localToWorld(_h.set(...HO)); const ly = _h.y - 3.4, t = performance.now() / 1000; LAST.position.set(_h.x + 0.05 * Math.sin(t * 1.1), ly, _h.z + 0.05 * Math.sin(t * 0.9)); LAST.rotation.y = -PI / 2 + 0.3 * Math.sin(t * 0.4); leute[1].visible = ho > 125; leute[0].position.set(0, -0.95, ho > 125 ? -0.24 : 0); leute[1].position.set(0, -0.95, 0.24); const a = _h.clone(), b = LAST.position.clone(); seil.position.copy(a).lerp(b, 0.5); const r = Math.max(0.008, camera.position.distanceTo(b) * PX.k * 0.9); seil.scale.set(r, a.distanceTo(b), r); seil.quaternion.setFromUnitVectors(V(0, 1, 0), a.sub(b).normalize()); } } };
};
const FL_ = {}; let AC = null, acT = '';
function flieger() { if (acT !== S.ty) { if (AC) { KIPP.remove(AC.g); if (AC.I.ho) AC.I.ho.g.visible = false; } if (!FL_[S.ty]) { FL_[S.ty] = FLUG[S.ty](); FL_[S.ty].H.ROOT.traverse(o => { o.raycast = () => {}; }); } AC = FL_[S.ty]; KIPP.add(AC.g); acT = S.ty; for (const k in FL_) if (k !== S.ty) { const s = FL_[k]; s.g.visible = false; if (k === 'h145') HG.children.forEach(c => { if (c !== KIPP) c.visible = false; }); } AC.g.visible = true; } return AC; }
// Schwerpunkt im Rahmen des Hubschraubers (m)
const cgBody = c => { const t = T_(); return [(t.xm - c.x) / 1000, t.cg, c.y / 1000]; };
function placeHeli(dt) {
  const s = SIM, a = flieger(), c = curCG(), t = T_(), b = cgBody(c); if (S.play) rotA += dt * t.om * 0.5;
  // Die Rechnung führt den Schwerpunkt; h ist die Höhe der Kufen in der waagrechten Lage. Gedreht wird um den Schwerpunkt.
  KIPP.position.set(s.x + b[0], s.h + b[1], s.z + b[2]); KIPP.rotation.set(s.rol, 0, s.pit, 'YZX'); a.g.position.set(-b[0], -b[1], -b[2]); HP0.copy(KIPP.position); HG.updateMatrixWorld(true);
  for (const q of t.items) { const i = a.I[q.id]; if (!i || q.k === 'h') continue; const m = S.L[q.id] || 0; i.g.visible = m > 0 && i.on !== false && !nahV(S.view) && !(q.id === 'pf' && S.view === 'pilot'); if (m && i.k) i.g.scale.set(i.k, i.k, i.k * clamp(Math.pow(m / 75, 0.5), 0.85, 1.25)); }
  a.set(s, c, dt); if (S.xray && S.view !== 'pilot') { const n = !nahV(S.view); for (const id of a.weg) if (a.H.byId[id]) a.H.byId[id].g.visible = n; } else for (const id of a.weg) if (a.H.byId[id]) a.H.byId[id].g.visible = true; HG.updateMatrixWorld(true);
}
const bodyPt = (p, out) => AC.H.ROOT.localToWorld((out || V(0, 0, 0)).set(...p));
const hubP = out => bodyPt(AC.hub, out), cgP = () => KIPP.position;
function discN(out) { const s = SIM, a = s.c1 - blow(T_(), s.u) - s.pit, b = s.c2 + s.rol; return out.set(Math.sin(a), Math.sqrt(Math.max(0.05, 1 - Math.sin(a) ** 2 - Math.sin(b) ** 2)), Math.sin(b)); }
