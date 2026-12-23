// Der Flugplatz für die Lichtsignale: läuft im selben Geltungsbereich wie die Teile aus rollen/ (siehe build.js). Cessna 172 auf den Wegen
// aus SCN (05-rechnen.js), Lichtkanone und Leuchtkugel aus rollen/, landende A321neo, Fahrzeug auf der Piste, Blick aus der Kanzel.
const EYET = V(TOWER.x, 42.4, TOWER.z + 4), CAB = new T.Group(); CAB.visible = false; scene.add(CAB);
{
  const dk = new T.MeshBasicMaterial({ color: 0x10151c, toneMapped: false, fog: false }), md = new T.MeshBasicMaterial({ color: 0x1b222c, toneMapped: false, fog: false });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, m = new T.Mesh(new T.BoxGeometry(0.1, 6, 0.1), dk); m.position.set(TOWER.x + Math.sin(a) * 7, 41.5, TOWER.z + Math.cos(a) * 7); CAB.add(m); }
  const s = new T.Mesh(new T.CylinderGeometry(6.6, 6.2, 1.1, 8, 1, true), md); s.material.side = T.DoubleSide; s.position.set(TOWER.x, 40.75, TOWER.z); s.rotation.y = Math.PI / 8; CAB.add(s); const d = new T.Mesh(new T.RingGeometry(4.6, 6.6, 8, 1, Math.PI / 8), dk); d.rotation.x = -Math.PI / 2; d.position.set(TOWER.x, 41.3, TOWER.z); CAB.add(d);
}
craft.visible = false;
/* ---------- Cessna 172: Drehpunkt am Boden unter der Mitte, Nase nach +x ---------- */
const CS1 = new T.Group(); CS1.rotation.order = 'YZX'; scene.add(CS1); const TILT = new T.Group(); CS1.add(TILT); let C1 = null, H1 = 2.7, L1 = 8.3;
{
  C1 = makeC172(T); const r = C1.root; r.traverse(o => { if (o.isMesh) o.castShadow = true; });
  r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.x -= c.x; r.position.y -= b.min.y; r.position.z -= c.z; H1 = b.max.y - b.min.y; L1 = b.max.x - b.min.x; TILT.add(r); inFront(CS1);
}
const PRP = (C1.root.getObjectByName('propeller') || { children: [] }).children[0];
const mkGlow = (c, s) => { const o = new T.Sprite(new T.SpriteMaterial({ map: TXR.glow, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, fog: false })); o.scale.setScalar(s); o.renderOrder = 29; o.visible = false; return o; };
const LL = mkGlow(0xfff1d0, 5), NR = mkGlow(0x20ff50, 1.4), NL = mkGlow(0xff2a1a, 1.4), NW = mkGlow(0xffffff, 1.4), BC = mkGlow(0xff3018, 2.4); LL.position.set(L1 / 2 - 0.4, 1.1, 0); NR.position.set(0.6, H1 * 0.8, 5.5); NL.position.set(0.6, H1 * 0.8, -5.5); NW.position.set(-L1 / 2, H1 * 0.6, 0); BC.position.set(-L1 / 2 + 0.6, H1 + 0.1, 0); TILT.add(LL, NR, NL, NW, BC);
// Bewegte Querruder als Zeichen am Boden: zwei Flächen an der Hinterkante der Flügel
const AIL = [-1, 1].map(s => { const p = new T.Group(); p.position.set(-0.52, H1 * 0.815, s * 4); const m = new T.Mesh(new T.BoxGeometry(0.34, 0.035, 2.4), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.5 })); m.position.x = -0.17; p.add(m); p.visible = false; TILT.add(p); return p; });
const sh1 = new T.Mesh(new T.PlaneGeometry(12, 12), blobMat()); sh1.rotation.x = -Math.PI / 2; sh1.position.y = 0.07; sh1.renderOrder = 8; CS1.add(sh1);
const TRK1 = tubes(2.4); TRK1.renderOrder = 26; scene.add(TRK1); let trkK = '';
const st = { p: null, sig: '', ack: 0, tr: null, night: false };
for (const h of X.HOLDS) if (h.pat !== 'I') setBar(h.id, true);
applyTheme();
// o: { k: Szene, t, night, view, now, dt, tt }
function step(o) {
  const c = SCN[o.k], t = o.t, tod = o.night ? 'night' : 'day'; if (S.tod !== tod) { S.tod = tod; applyTheme(); cloudsOn(); } S.view = o.view;
  const p = scnAt(o.k, t), air = p.y > 0.6, u = c.ack === null ? -1 : t - c.ack, ack = u >= 0 && u < 6; let bank = air ? clamp(p.turn * 2.4, -28, 28) * DEG : 0; const rock = ack && air && !o.night; if (rock) bank += Math.sin(u / 6 * TAU * 2) * 24 * DEG * Math.min(1, u, 6 - u);
  CS1.position.set(p.x, p.y, p.z); CS1.rotation.set(0, Math.atan2(-p.dz, p.dx), 0); TILT.rotation.set(bank, 0, (air ? clamp(p.vs * 1.6 + 1, -4, 8) : 0) * DEG); sh1.visible = !air; CS1.scale.setScalar(o.view === 'field' ? clamp(camera.position.distanceTo(CS1.position) * PX.k * 46 / L1, 1, 14) : 1); st.p = p; st.air = air;   // in der Übersicht vergrössert
  st.ack = ack; st.night = o.night;
  // Scheinwerfer: nachts an, zur Bestätigung zweimal aus und ein
  const fl = ack && o.night, lamp = fl ? u % 3 < 1.5 : o.night && (air || p.v > 1.5); LL.visible = lamp; LL.scale.setScalar(clamp(camera.position.distanceTo(CS1.position) * (fl ? 0.05 : 0.03), 2.4, 90)); for (const q of [NR, NL, NW]) { q.visible = o.night; q.scale.setScalar(clamp(camera.position.distanceTo(CS1.position) * 0.008, 0.9, 16)); } BC.visible = o.now % 1.1 < 0.12;
  const wag = ack && !air && !o.night; AIL.forEach((a, i) => { a.visible = wag; a.rotation.z = (i ? 1 : -1) * Math.sin(u / 6 * TAU * 2.5) * 0.45; });
  if (PRP && o.dt) PRP.rotation.x += o.dt * 37;
  // Signal
  const s = sigOn(o.k, t); st.sig = GUN.step(s, t, V(p.x, p.y + 1.5, p.z)) ? s : ''; st.want = s;
  // übriger Verkehr
  TRF.a321.visible = TRF.car.visible = false; st.tr = null; if (c.tr !== undefined && t > c.tr) { const q = X.landing(t - c.tr, 2600, null); putTraffic(TRF.a321, q); TRF.a321.userData.land.visible = q.ph !== 'taxi'; st.tr = q; } if (c.car) { TRF.car.visible = true; putTraffic(TRF.car, { x: 520, y: 0, z: 0, dx: 1, dz: 0 }); }
  if (trkK !== o.k) { trkK = o.k; const P = c.L.filter((_, i) => i % 3 === 0).map(q => V(q.x, q.v[0] + 1.6, q.z)); tubeGeo([{ p: P, c: '#ff4fa0', a: 0.55, dash: Math.round(c.K.L / 60) }], TRK1.geometry); } TRK1.visible = o.view !== 'pilot';
  CAB.visible = o.view === 'tower'; CS1.visible = o.view !== 'pilot'; stepRgl(o.now); sunL.target.position.set(p.x, p.y, p.z); sunL.position.copy(SUN).multiplyScalar(400).add(sunL.target.position); sunL.target.updateMatrixWorld();
}
const local = (x, y, z) => { const c = Math.cos(CS1.rotation.y), s = Math.sin(CS1.rotation.y); return V(CS1.position.x + x * c + z * s, CS1.position.y + y, CS1.position.z - x * s + z * c); };
const px = k => { PX.k = k; lineMats.forEach(m => { m.uniforms.uPx.value = k; }); };
return { scene, step, local, px, craft: CS1, TOWER, EYET, GUN, st, U, TRF };
