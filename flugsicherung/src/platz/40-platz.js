// Der Flugplatz im Abschnitt «vor dem Start»: läuft im selben Geltungsbereich wie die Teile aus rollen/ (siehe build.js). Standplatz,
// Zurückstossen, Rollen und Start der A321neo nach der Zeitreihe aus 05-rechnen.js; Blick aus der Turmkanzel; gefärbte Bewegungsflächen;
// Fahrzeug auf der Piste mit durchstartendem Verkehr; Ringe der ATIS.
const P1 = { man: 0x2f6fe4, apr: 0xf08a24 }, OVL = {};
{
  const h = X.TW / 2 + 4, ov = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -32 });
  let q = []; rc(q, -60, RW.L + 60, -RW.H - 7, RW.H + 7);
  { const u = X.X2, a1 = (-X.AZ - RW.H - 7) / u.uz, a2 = (-X.AZ + RW.H + 7) / u.uz, b = h / u.uz + 10; orc(q, u.cx, u.cz, u.ux, u.uz, u.s0, -b, -18, 18); orc(q, u.cx, u.cz, u.ux, u.uz, b, a1 - 10, -18, 18); orc(q, u.cx, u.cz, u.ux, u.uz, a2 + 10, u.s1, -18, 18); }
  rc(q, 14 - h, 2786 + h, X.AZ - h, X.AZ + h); for (const x of [14, 900, 1650, 2786]) rc(q, x - h, x + h, X.AZ + h, -RW.H - 7); for (const x of [900, 1400]) rc(q, x - h, x + h, APZ, X.AZ - h);
  OVL.man = quads(q, ov(P1.man), 0.1); q = []; rc(q, 780, 1660, X.AZ - 247, APZ); OVL.apr = quads(q, ov(P1.apr), 0.1); for (const k in OVL) { OVL[k].renderOrder = 7; OVL[k].visible = false; airport.add(OVL[k]); }
}
// Kanzel: Pfosten, Brüstung und Pult rundherum, nur im Blick aus dem Turm sichtbar
const EYET = V(TOWER.x, 42.4, TOWER.z + 4), CAB = new T.Group(); CAB.visible = false; scene.add(CAB);
{
  const dk = new T.MeshBasicMaterial({ color: 0x10151c, toneMapped: false, fog: false }), md = new T.MeshBasicMaterial({ color: 0x1b222c, toneMapped: false, fog: false });
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, m = new T.Mesh(new T.BoxGeometry(0.1, 6, 0.1), dk); m.position.set(TOWER.x + Math.sin(a) * 7, 41.5, TOWER.z + Math.cos(a) * 7); CAB.add(m); }
  const s = new T.Mesh(new T.CylinderGeometry(6.6, 6.2, 1.1, 8, 1, true), md); s.material.side = T.DoubleSide; s.position.set(TOWER.x, 40.75, TOWER.z); s.rotation.y = Math.PI / 8; CAB.add(s); const d = new T.Mesh(new T.RingGeometry(4.6, 6.6, 8, 1, Math.PI / 8), dk); d.rotation.x = -Math.PI / 2; d.position.set(TOWER.x, 41.3, TOWER.z); CAB.add(d);
}
// ATIS: Ringe, die sich vom Turm ausbreiten
const WAVES = [...Array(4)].map(() => { const m = new T.Mesh(new T.RingGeometry(0.975, 1, 96), new T.MeshBasicMaterial({ color: 0x8b5cf0, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(TOWER.x, TOWER.y + 14, TOWER.z); m.renderOrder = 20; scene.add(m); return m; });
const fieldState = { p: null, y: 0, t: 0, tr: null, car: false, phase: '' };
applyTheme(); S.view = 'chase'; for (const h of X.HOLDS) if (h.pat !== 'I') setBar(h.id, true);
// o: { t, F, field, area, fog, view, dt, now, tt }
function step(o) {
  const G = GROUND.T, t = o.t, fog = o.fog ? 'lvp' : 'day'; if (S.tod !== fog) { S.tod = fog; applyTheme(); cloudsOn(); } S.view = o.view;
  let p, y = 0, pitch = 0, bank = 0, conf = t > G.cross ? 2 : 0, gear = 1; TRF.tug.visible = false;
  if (t < TLIFT) {
    const L = GROUND.L, i = Math.min(L.length - 2, Math.floor(t)), a = L[i], b = L[i + 1], u = t - i, s = a.m === b.m ? lerp(a.s, b.s, u) : b.s; p = X.poseAt(a.m === 'push' && b.m === 'push' ? PUSH : TAXI, s); fieldState.v = lerp(a.v, b.v, u);
    if (t < G.taxi - 8) { TRF.tug.visible = true; TRF.tug.position.set(p.nx + p.dx, 0, p.nz + p.dz); TRF.tug.rotation.y = Math.atan2(-p.dz, p.dx); }
    if (t > TLIFT - 5) pitch = (t - TLIFT + 5) / 5 * 9;
  } else {
    const F = o.F, k = Math.min(F.n - 2, Math.floor(t - TLIFT)), u = t - TLIFT - k, h = (F.HDG[k] + w180(F.HDG[k + 1] - F.HDG[k]) * u) * DEG, dt = t - TLIFT; p = { x: liftPose.x + (F.X[0] - lerp(F.X[k], F.X[k + 1], u)) * 1000, z: -(lerp(F.Z[k], F.Z[k + 1], u) - ZRH.z) * 1000, dx: -Math.sin(h), dz: Math.cos(h) }; p.nx = p.x + p.dx * 17; p.nz = p.z + p.dz * 17;
    const c = (lerp(F.FT[k], F.FT[k + 1], u) - ZRH.el) * 0.3048; y = c * smooth(dt, 0, 14); pitch = lerp(9, 13, smooth(dt, 0, 8)); gear = 1 - smooth(dt, 5, 14); bank = lerp(F.BANK[k], F.BANK[k + 1], u) * DEG;
  }
  setCfg(conf, 0, 0, gear); LIT.taxi = t > G.taxi; LIT.strobe = t > G.line; placeCraft(p, y, pitch, bank); acLights(o.now); stepRgl(o.now); if (o.dt) for (const f of FANS) { f.a += Math.min(0.16, o.dt * 8); f.set(f.a); }
  Object.assign(fieldState, { p, y, t });
  // Haltebalken: aus, wenn die Freigabe da ist
  setBar('HXW', !(t > G.cross + 8 && t < G.hold)); setBar('H1', !(t > G.hold + 18 && t < G.lined)); if (BARS.H1C) setBar('H1C', !(t > G.hold + 18 && t < G.lined));
  // Landung mit und ohne Fahrzeug auf der Piste
  TRF.a321.visible = TRF.car.visible = false; fieldState.tr = null; fieldState.phase = '';
  if (o.field === 'clear' || o.field === 'car') { const tt = o.tt % 62, q = X.landing(tt, 2600, o.field === 'car' ? 900 : null); putTraffic(TRF.a321, q); TRF.a321.userData.land.visible = q.ph !== 'taxi'; fieldState.tr = q; fieldState.phase = q.ph; if (o.field === 'car') { TRF.car.visible = true; const u = Math.min(tt * 9, 162); putTraffic(TRF.car, { x: 900, y: 0, z: -165 + u, dx: 0, dz: 1 }); } }
  for (const k in OVL) OVL[k].visible = o.area === 'mov' || o.area === k;
  WAVES.forEach((m, i) => { const u = (o.now * 0.16 + i / 4) % 1; m.visible = o.field === 'atis'; m.scale.setScalar(40 + u * 1900); m.material.opacity = 0.85 * (1 - u); });
  CAB.visible = o.view === 'tower'; craft.visible = o.field !== 'car' && o.field !== 'clear' || t < TLIFT;
}
const local = (x, y, z) => { const c = Math.cos(craft.rotation.y), s = Math.sin(craft.rotation.y); return V(craft.position.x + x * c + z * s, craft.position.y + y, craft.position.z - x * s + z * c); };
const px = k => { PX.k = k; lineMats.forEach(m => { m.uniforms.uPx.value = k; }); };
return { scene, step, local, px, craft, TOWER, EYET, RW, TRF, st: fieldState, U };
