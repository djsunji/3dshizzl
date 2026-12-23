// A321neo um die APU herum: Rumpfheck aufgeschnitten, Klappe, Zapfluftnetz und Kabel in der durchsichtigen Hülle.
// AF(x, y, z): Masse der Quelle in Metern (x ab Nase nach hinten, y ab Rumpfmitte, z nach links) im Rahmen des Flugzeugs.
let E; try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACW = group(scene, [-206, -45.6, 0]), ACI = group(ACW); ACI.scale.setScalar(10); ACI.rotation.y = Math.PI; ACI.add(E.ROOT); E.pose({ gear: 1, conf: 0 });
const AF = (x, y, z) => V(21 - x, 3.82 + y, -z), W2 = (x, y, z) => V((x - 41.6) * 10, (y - 0.74) * 10, z * 10), GROUND = -45.6;
for (const n of ['Gas turbine, gearbox, generator', 'Exhaust pipe and air intake', 'Inlet flap', 'Air ducts', 'Bleed ducts', 'APU exhaust']) for (const o of E.sub(n)) o.visible = false;
{ const show = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 0, interior: 0, cargo: 0, eng: 1, ac: 1, apu: 1, gear: 1, elec: 0, fire: 0, fuel: 0 }; for (const k in E.G) E.G[k].visible = !!show[k]; }
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.castShadow = o.receiveShadow = false; }); for (const o of E.pickables || []) if (o.userData.pid === 'o2pax') o.visible = false;
const CLIP = [new T.Plane(V(0, 0, -1), 0.02), new T.Plane(V(-1, 0, 0), -20)];                     // weg ist nur, was davor UND hinter der Station liegt
const HULL = E.matsOf(['rumpf', 'verkleidung', 'tueren']), HTP = E.matsOf(['hoehenleitwerk', 'hoehenruder']), clipOf = m => HULL.includes(m) ? CLIP : HTP.includes(m) ? [CLIP[0]] : null;
const PANE = []; E.byId.rumpf.g.traverse(o => { if (o.isMesh && /^(Windows|Cockpit windows)$/.test(o.userData.sub || '') && !E.skinMats.includes(o.material)) PANE.push([o.material, o.material.opacity]); });
function skin(op, cut) {
  for (const [m, a] of PANE) m.opacity = op < 0.999 ? a * 0.25 : a;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.clippingPlanes = cut ? clipOf(m) : null; m.clipIntersection = true; m.needsUpdate = true; } for (const m of E.decalMats) { m.opacity = Math.min(1, op * 1.6); m.clippingPlanes = cut ? clipOf(m) : null; m.clipIntersection = true; m.needsUpdate = true; }
}
/* Netze im Rahmen des Flugzeugs (Meter): Luft von der APU nach vorn, zu den Triebwerken, zu den Klimageräten; Kabel zur Verteilung */
const NW = {}; {
  const g = ACI, Tz = E.tubes.filter(t => t.id === 'zapfluft').map(t => t.pts.map(p => p.clone())), Te = E.tubes.filter(t => t.id === 'elektrik').map(t => t.pts.map(p => p.clone())), cv = P => new T.CatmullRomCurve3(P, false, 'centripetal');
  const duo = (P, r, v, sz) => { const c = cv(P), n = Math.max(6, Math.round(c.getLength() * 3)), d = duct(g, c, r, '#dbe7f2', { bands: false }), f = flow(g, c, { n, size: sz, rad: r * 0.6, v }), b = flow(g, cv(P.slice().reverse()), { n, size: sz, rad: r * 0.6, v, seed: 41 }); return { c, f, d, set(k, col) { f.on = k > 0; b.on = k < 0; f.v = b.v = Math.abs(k); f.set([[0, col || '#ff6a2e']]); b.set([[0, col || '#ff6a2e']]); tint(d, k ? col || '#ff6a2e' : '#9aa6b4', k ? 0.42 : 0.16); } }; };
  Tz[5][0] = AF(40.55, 1.24, 0); Tz[5].splice(1, 0, AF(39.9, 0.9, 0.3)); NW.apu = duo(Tz[5], 0.13, 6, 0.3); NW.e1 = duo(Tz[0], 0.13, 6, 0.3); NW.e2 = duo(Tz[2], 0.13, 6, 0.3); NW.x = duo([AF(17.4, -1.55, 0.55), AF(17.4, -1.55, 0), AF(17.4, -1.55, -0.55)], 0.13, 3, 0.28); NW.p1 = duo([AF(17.4, -1.55, 0.55), AF(16.9, -1.6, 0.8), AF(16.5, -1.75, 0.85)], 0.12, 3, 0.26); NW.p2 = duo([AF(17.4, -1.55, -0.55), AF(16.9, -1.6, -0.8), AF(16.5, -1.75, -0.85)], 0.12, 3, 0.26); NW.gc = duo([AF(18.6, -3.7, 2.4), AF(18.4, -3.2, 1.2), AF(18.1, -2.2, 0.4), AF(17.7, -1.7, 0.5), AF(17.4, -1.55, 0.55)], 0.13, 3, 0.28);
  const wire = (P) => { const c = cv(P), m = new T.MeshStandardMaterial({ color: lin('#8a7a2a'), emissive: lin('#ffd21a'), emissiveIntensity: 0, roughness: 0.5 }), t = new T.Mesh(new T.TubeGeometry(c, 160, 0.06, 10, false), m), f = flow(g, c, { n: Math.round(c.getLength() * 2), size: 0.2, rad: 0.02, v: 9, col: '#fff3a0' }); t.renderOrder = 4; g.add(t); return { c, set(on) { m.emissiveIntensity = on ? 0.9 : 0; f.on = !!on; f.v = on ? 1 : 0; } }; };
  Te[2][0] = AF(40.6, 1.0, -0.1); NW.wa = wire(Te[2]); NW.w1 = wire(Te[0]); NW.w2 = wire(Te[1]); NW.wg = wire([AF(1.2, -3.3, -3.2), AF(2.0, -3.2, -1.4), AF(2.65, -1.8, -0.12), AF(3.3, -1.45, -0.55), AF(5.7, -1.4, -0.7)]);
  NW.v = valve(g, AF(18.4, -1.45, 0.62).toArray(), [1, 0, 0], 0.17); NW.xv = valve(g, AF(17.4, -1.55, 0).toArray(), [0, 0, 1], 0.16);
  // Anlasser in den Gondeln: leuchten beim Start
  NW.st = [NW.e1, NW.e2].map(l => { const p = l.c.getPointAt(0), m = new T.Mesh(new T.SphereGeometry(0.3, 24, 16), new T.MeshStandardMaterial({ color: lin('#d8761f'), emissive: lin('#ff7a1a'), emissiveIntensity: 0, roughness: 0.4 })); m.position.copy(p); g.add(m); return m; });
  // Verteilung im Elektronikraum und Klimageräte
  NW.bus = rbox(g, 1.6, 0.8, 1.4, new T.MeshStandardMaterial({ color: lin('#574a86'), emissive: lin('#8a6bff'), emissiveIntensity: 0.3, roughness: 0.5 }), AF(6.6, -1.3, 0).toArray(), null, 0.08); NW.pack = [0.85, -0.85].map(z => rbox(g, 1.5, 0.6, 1.0, mStd('#4aa0c8', { metalness: 0.4, roughness: 0.45 }), AF(15.7, -1.75, z).toArray(), null, 0.1));
  // Bodengeräte: Stromwagen vorn, Luftwagen beim Flügel
  const cart = (x, z, c) => { const q = group(g, [AF(x, 0, 0).x, 0, -z]); rbox(q, 2.6, 1.2, 1.4, mStd(c, { roughness: 0.45 }), [0, 0.95, 0], null, 0.15, 0.05); rbox(q, 0.9, 0.5, 1.2, darkM, [0.5, 1.75, 0], null, 0.08, 0.03); for (const a of [-0.8, 0.8]) for (const b of [-0.62, 0.62]) mesh(new T.CylinderGeometry(0.3, 0.3, 0.2, 28), MATS.rubber, q, [a, 0.3, b], [Math.PI / 2, 0, 0]); return q; }; NW.gpu = cart(1.2, -4.2, '#e2a21c'); NW.cart = cart(18.9, 3.9, '#d8d3c4'); hose(NW.cart, [V(0.2, 1.0, 0.6), V(0.2, 0.5, 1.4), V(0.3, 0.12, 1.5)], 0.12, MATS.rubber, 0.3);
}
let acK = '', gearNow = -1, fanA = 0;
function placeAc(k, on, dt) {
  const c = R.AC[k], gnd = !!c.gnd, key = k + on; if (acK !== key) {
    acK = key; const air = c.a, apuA = air === 'apu', mes = !!c.st, H = '#ff6a2e'; NW.apu.set(apuA ? 1 : 0, H); NW.gc.set(air === 'cart' ? 1 : 0, H); NW.e1.set(air === 'eng' ? 1 : 0, H); NW.e2.set(air === 'eng' ? 1 : mes ? -1 : 0, H); NW.x.set(apuA || air === 'cart' ? 1 : 0, H); const pk = mes ? 0 : 1, one = c.use === 'one'; NW.p1.set(pk, H); NW.p2.set(pk && !one ? 1 : 0, H); NW.packs = [pk, pk && !one];
    NW.wa.set(c.e === 'apu' || c.e === 'mix'); NW.w1.set(c.e === 'eng'); NW.w2.set(c.e === 'eng' || c.e === 'mix'); NW.wg.set(c.e === 'gpu'); NW.gpu.visible = c.e === 'gpu'; NW.cart.visible = air === 'cart'; NW.v.set(apuA ? 1 : 0); NW.xv.set(apuA || air === 'cart' ? 1 : 0); NW.st[0].material.emissiveIntensity = 0; NW.st[1].material.emissiveIntensity = mes ? 1.2 : 0; const ge = gnd ? 1 : 0; if (gearNow !== ge) { gearNow = ge; E.pose({ gear: ge, conf: 0 }); }
  }
fanA += dt * (c.eng ? 6 : 0); for (const f of E.fans || []) f.set(fanA);
}
