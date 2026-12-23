// Das Flugzeug: der A321neo mit allen Systemen (a321neo/src/a321-auszug.js), Haut wahlweise durchsichtig. Dazu Tankfüllung, Leitungen mit
// wandernden Lichtpunkten, Pumpen, Crossfeed-Ventil und Ventile im Pylon.
// P(X, y, z): X von der Nase nach hinten (m), y ab Boden, z nach rechts.
let E; try { E = window.makeA321Kabine(T, renderer, { srgb: false }); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
renderer.localClippingEnabled = true;
const ACG = new T.Group(); scene.add(ACG); ACG.add(E.ROOT); E.ROOT.updateMatrixWorld(true);
const P0 = (X, y, z) => E.PK(X, y, z), REF = P0(20.4, 3.0, 0); E.ROOT.position.sub(REF); const P = (X, y, z) => P0(X, y, z).sub(REF);
const ZE = E.ZE, YE = E.YE, XE = E.DIM.eng.x;
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const k in E.G) E.G[k].visible = ['skin', 'surf', 'doorP', 'eng', 'gear', 'fuel'].includes(k);
{ const env = t => E.ROOT.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.isMeshStandardMaterial) { m.envMap = t; m.needsUpdate = true; } }); }); envHooks.push(env); }
const AT0 = new Map(E.skinMats.map(m => [m, m.alphaTest || 0])), PANE = []; E.byId.rumpf.g.traverse(o => { if (o.isMesh && /^(Windows|Cockpit windows)$/.test(o.userData.sub || '') && !E.skinMats.includes(o.material)) PANE.push([o.material, o.material.opacity]); });
let skinOp = -1; function setSkin(op) { if (op === skinOp) return; skinOp = op; for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.alphaTest = AT0.get(m) * op; m.needsUpdate = true; } for (const [m, o] of PANE) { m.transparent = true; m.opacity = op >= 0.999 ? o : 0.3; m.depthWrite = op >= 0.999; } for (const m of E.decalMats) { m.transparent = true; m.opacity = op; } E.G.fuel.visible = op < 0.999; }

for (const o of E.sub('Gear bay')) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.16; o.material.depthWrite = false; }   // der dunkle Kasten des Bugfahrwerksschachts stört

/* ---------- Tankfüllung ---------- Flügel: Schnitt quer zur Spannweite, der Rest sammelt sich innen. Mitteltank: waagrechter Schnitt.
   Schnittebenen gelten in der Welt: jede Ebene wird im Flugzeug gemerkt und mit der Schräglage mitgedreht. */
const TANKS = {}, PLANES = [], ROOT0 = E.ROOT;
function cutPlane(n, c) { const q = { l: new T.Plane(n, c), w: new T.Plane(n.clone(), c) }; PLANES.push(q); return q; }
{
  const wing = E.sub('Wing tank, fuel')[0], ctr = E.sub('Centre tank, fuel')[0], loc = o => { const b = new T.Box3(), a = o.geometry.attributes.position, v = V(0, 0, 0); ACG.updateMatrixWorld(true); for (let i = 0; i < a.count; i++) b.expandByPoint(v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld)); return b; };
  const mat = pl => { const m = wing.material.clone(); m.clippingPlanes = pl.map(q => q.w); m.side = T.DoubleSide; m.color.set('#ff8f1a'); m.opacity = 0.9; m.transparent = true; if (m.emissive) { m.emissive.set('#c25a00'); m.emissiveIntensity = 0.45; } return m; };
  const edge = o => { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 28), new T.LineBasicMaterial({ color: '#6b4a00', transparent: true, opacity: 0.75 })); o.parent.add(e); e.position.copy(o.position); e.quaternion.copy(o.quaternion); };
  const other = new T.Mesh(wing.geometry, wing.material); wing.parent.add(other); const b = loc(wing), z1 = Math.max(Math.abs(b.min.z), b.max.z);
  [[0, wing, -1], [1, other, 1]].forEach(([i, o, sd]) => { const lv = cutPlane(V(0, 0, -sd), 0); o.material = mat([cutPlane(V(0, 0, sd), 0), lv]); TANKS[i] = { lv, z0: 2, z1 }; }); edge(wing);
  const c = loc(ctr), lv = cutPlane(V(0, -1, 0), 0); ctr.material = mat([lv]); TANKS.c = { lv, y0: c.min.y, y1: c.max.y }; edge(ctr);
}
function fillTanks(l, r, c) {
  [l, r].forEach((q, i) => { const t = TANKS[i], f = q / FL.AC.capW; t.lv.l.constant = f < 0.004 ? t.z0 - 0.6 : f > 0.996 ? t.z1 + 0.5 : t.z0 + (t.z1 - t.z0) * FL.uOf(f); });
  const t = TANKS.c, f = c / FL.AC.capC; t.lv.l.constant = f < 0.004 ? t.y0 - 0.3 : t.y0 + (t.y1 - t.y0) * f + (f > 0.99 ? 0.3 : 0);
  for (const q of PLANES) q.w.copy(q.l).applyMatrix4(ACG.matrixWorld);
}

/* ---------- Leitungen ---------- aus den Rohren des Modells, als Linien über dem Flugzeug, nur bei durchsichtiger Haut */
const LINES = new T.Group(); ACG.add(LINES);
const curve = pts => new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.12).getSpacedPoints(60), fT = E.tubes.filter(t => t.id === 'kraftstoff').map(t => t.pts.map(p => p.clone().sub(REF)));
const isR = p => p.reduce((a, q) => a + q.z, 0) > 0, feeds = fT.filter(p => p.some(q => Math.abs(Math.abs(q.z) - ZE) < 0.5) && p.length === 7);
const FEED = [curve(feeds.find(p => !isR(p))), curve(feeds.find(p => isR(p)))], XV0 = P(17.95, 2.27, 0), XF = curve([FEED[0][0].clone(), V(FEED[0][0].x, XV0.y, -1.2), V(XV0.x, XV0.y, -0.6), XV0, V(XV0.x, XV0.y, 0.6), V(FEED[1][0].x, XV0.y, 1.2), FEED[1][0].clone()]);
const flows = flowTubes(COARSE ? 5 : 6, 1.3), base = tubes(COARSE ? 2.2 : 2.6); for (const m of [flows, base]) { m.material.depthTest = false; m.renderOrder = 30; LINES.add(m); } base.renderOrder = 29;
const CL = { run: '#ffe04a', bad: '#ff3b4e', off: '#7d8796', x: '#36d0ff' };
let lineKey = '';
function drawLines(s) {
  const sd = s.side, lk = s.leak > 0 && (s.case === 'line' || s.case === 'hp'), on = [0, 1].map(i => s.eng[i] || lk && i === sd), x = s.xf ? Math.sign(Math.round(s.cross / 20)) : 0, red = lk && S.pr !== 1, k = [on, x, red, sd].join(); if (k === lineKey) return; lineKey = k;
  tubeGeo([...FEED.map((p, i) => ({ p, c: on[i] ? '#5f5520' : CL.off, a: 0.9 })), { p: XF, c: x ? '#1c5d74' : CL.off, a: 0.9 }], base.geometry);
  const L = FEED.map((p, i) => on[i] ? { p, c: red && i === sd ? CL.bad : CL.run, dash: 9 } : null); if (x) L.push({ p: x > 0 ? XF : XF.slice().reverse(), c: CL.x, dash: 7 }); tubeGeo(L.filter(Boolean), flows.geometry); flows.visible = L.some(Boolean);
}
// Ventil: Ring mit Balken, Balken längs = offen
function valve(p, ax) { const g = group(LINES, [p.x, p.y, p.z]), m = new T.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true }), d = new T.MeshBasicMaterial({ color: '#0b1626', depthTest: false, transparent: true }); const f = mesh(new T.CircleGeometry(0.42, 28), d, g), r = mesh(new T.RingGeometry(0.34, 0.46, 32), m, g), b = mesh(new T.PlaneGeometry(0.72, 0.15), m, g); [f, r, b].forEach((o, i) => { o.renderOrder = 31 + i; }); g.userData = { m, b, r, f, ax }; return g; }
const VX = valve(XV0), VE = [0, 1].map(i => valve(FEED[i][Math.round(FEED[i].length * 0.55)])), PUMP = [0, 1].map(i => { const p = FEED[i][0], g = group(LINES, [p.x, p.y, p.z]); g.userData.m = new T.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true }); const o = mesh(new T.PlaneGeometry(0.62, 0.62), g.userData.m, g); o.renderOrder = 33; return g; });
function setValve(g, open, col) { g.quaternion.copy(ACG.quaternion).invert().multiply(camera.quaternion); g.userData.m.color.set(col); g.userData.b.rotation.z = open ? 0 : Math.PI / 2; const s = clamp(camera.position.distanceTo(g.getWorldPosition(v3)) / 42, 0.45, 1.5); g.scale.setScalar(s); }
function placeParts(s) { setValve(VX, s.xf, s.xf ? CL.x : '#ffffff'); VE.forEach((g, i) => setValve(g, !s.cut[i], s.cut[i] ? '#ff9f1a' : '#42e283')); PUMP.forEach((g, i) => { g.quaternion.copy(camera.quaternion); g.userData.m.color.set(s.pump[i] ? '#42e283' : '#ff9f1a'); g.scale.setScalar(clamp(camera.position.distanceTo(g.getWorldPosition(v3)) / 42, 0.45, 1.5) * 0.9); }); }

/* ---------- Lüfter, Haltung ---------- */
let fanA = [0, 0], poseK = ''; const fanS = [1, 1];
function spin(dt, eng) { [0, 1].forEach(i => { fanS[i] += ((eng[i] ? 1 : 0.07) - fanS[i]) * Math.min(1, dt * 1.2); fanA[i] += dt * 9 * fanS[i]; }); (E.fans || []).forEach((f, j) => { const i = f.left === undefined ? j : f.left ? 0 : 1; f.set(fanA[i]); }); }
function setPose(gear, conf, roll) { const k = [gear, conf, Math.round(roll * 100)].join(); if (k === poseK) return; poseK = k; E.pose({ gear, conf, roll }); }
