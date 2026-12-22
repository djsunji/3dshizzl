// Abläufe der fünf Orte: Einsatz auf der Piste, Kategorie auf dem Vorfeld, Löschversuch, heisse Bremsen, Handzeichen.
// Aus Zeit und Zustand wird das Bild gestellt, deshalb läuft die Zeitleiste vor und zurück.
let R = {};
const speed = () => S.mode === 'resp' ? (S.fast ? 4 : 1) : S.mode === 'pit' ? 2 : 1;
const FL = () => FLEET[S.ac];
function recompute() {
  const m = S.mode;
  if (m === 'resp') { R = NF.response(S); R.ev = NF.evac(R.u); R.T = Math.ceil(Math.min(600, (R.out || 400) + 40)); R.E = respEvents(); drawRoute(); }
  else if (m === 'cat') { const f = FL(), k = NF.category(f.L, f.W); let c = k.cat; if (S.cargo) c = NF.CARGO[c]; const full = c; c = S.cargo ? c : NF.remission(c, S.mov); R = { f, k, cat: c, full, ag: NF.AGENT[c], veh: NF.VEH[c], crit: NF.critical(f.L, f.W), T: 1, E: [[0, 'Category ' + c, '', 'blue']] }; }
  else if (m === 'pit') { R = NF.pit(S); R.E = pitEvents(); }
  else if (m === 'brake') { R = { T: S.bk === 'hot' ? 60 : 62 }; R.E = brakeEvents(); }
  else { R = { T: 24, E: [[0, SIGN[S.sig].n, SIGN[S.sig].d, SIGN[S.sig].c]] }; }
  S.t = Math.min(S.t, R.T);
}
/* ---------- Ereignisse: [Sekunde, Titel, Text, Farbe] ---------- */
function respEvents() {
  const L = [[0, 'Initial call', 'The tower alarms the fire station. The clock for the response time starts now.', 'red'], [NF.CMD, 'EVACUATE', 'The crew do not wait for the fire service. Doors on the side away from the fire.', 'red'], [S.turn, 'First truck rolls', 'Crew dressed and on board after ' + S.turn + ' s.', 'amber'],
    [R.first, 'First foam', 'Response time ' + mmss(R.first) + '. ' + (R.ok2 ? 'Within the objective of two minutes.' : R.ok3 ? 'Within three minutes, but over the objective of two.' : 'Later than three minutes.'), R.ok2 ? 'green' : R.ok3 ? 'amber' : 'red'], [NF.CMD + R.ev.total, 'Last passenger on the ground', 'Assembly upwind, away from the trucks.', 'green']];
  if (R.ctrl) L.push([R.ctrl, 'Fire under control', 'Foam covers nine tenths of the critical area. Now rescue trapped people.', 'blue']); if (R.out) L.push([R.out, 'Fire out', 'The foam blanket is kept closed against re-ignition.', 'green']);
  return L.sort((a, b) => a[0] - b[0]);
}
function pitEvents() {
  const a = S.agent, O = NF.ON, L = [[0, 'Kerosene burns', 'The vapour above the fuel burns, not the liquid.', 'red']];
  if (a === 'foam') L.push([O, 'Foam, level ' + S.lv, 'It flows over the fuel and shuts the vapour in.', 'blue'], [O + R.tc, 'Fire out', 'After ' + Math.round(R.tc) + ' s of foam. The blanket stays closed: no re-ignition.', 'green']);
  if (a === 'both') L.push([O, 'Powder first', 'Flames down in seconds.', 'amber'], [O + 9, 'Foam follows', 'The blanket secures what the powder has won.', 'blue'], [O + 9 + R.tc * 0.8, 'Fuel covered', 'No re-ignition.', 'green']);
  if (a === 'powder') L.push([O, 'Dry powder', 'It stops the chain reaction in the flames.', 'blue'], [O + 6, 'Flames gone', 'But the fuel is still hot and open.', 'amber'], [30, 'Re-ignition', 'Hot metal lights the vapour again.', 'red']);
  if (a === 'co2') L.push([O, 'CO₂', 'It displaces the oxygen as long as it stays there.', 'blue'], [24, 'Gas blown away', 'Outdoors the wind takes it and the fire comes back.', 'red']);
  if (a === 'water') L.push([O, 'Water jet', 'Water is heavier than kerosene and sinks below it.', 'amber'], [22, 'Fuel floats up and spills', 'The burning area grows.', 'red'], [44, 'Water off', 'The fire is larger than before.', 'red']);
  return L;
}
function brakeEvents() {
  if (S.bk === 'hot') return [[0, 'Aircraft stopped', 'Heavy braking. The brakes hold the heat, wheel and tyre are still cooler.', 'amber'], [6, 'Heat moves into the wheel', 'Keep everybody clear. Chocks in, then release the parking brake.', 'red'], [2 * NF.peak, 'Hottest point', 'About ' + Math.round(NF.peak) + ' minutes after the stop. Fusible plugs let the tyre pressure out before the wheel bursts.', 'red'], [36, 'Cooling slowly', 'Let the brakes cool by themselves or with a fan. No water jet, no CO₂.', 'blue'], [54, 'Still hot', 'Check temperature and tyres before anybody works on the wheel.', 'amber']];
  const b = S.way === 'side'; return [[0, 'Brake on fire', 'Flames at the left main gear. Pilots: left engine off, listen to the fire service.', 'red'], [4, b ? 'Approach from the side' : 'Approach from the ' + S.way, b ? 'In line with the axle: the worst place.' : 'Along the tread, clear of the axle line.', b ? 'red' : 'green'], ...(b ? [[22, 'Wheel bursts', 'Rim and tyre fragments fly out along the axle.', 'red'], [30, 'Never from the side', 'Anybody in the red sector can be killed.', 'red']] : [[18, 'Dry powder', 'It puts the fire out without a sudden shock of cold.', 'blue'], [27, 'Flames out', 'Stay clear and watch: the brake is still hot.', 'green'], [44, 'Watch', 'It can re-ignite. Passengers leave only if there is a reason.', 'amber']])];
}
const evAt = t => { let e = R.E[0]; for (const x of R.E) if (t >= x[0] - 1e-6) e = x; return e; };

/* ---------- Übungsbecken: vorne offen, damit man Wasser, Kerosin und Schaum sieht ---------- */
const TRAY = { g: group(LAND, [PITC.x, 0.06, PITC.z]) };
{
  const st = mStd('#5b636c', { roughness: 0.5, metalness: 0.6 }), g = TRAY.g, rim = 1.55;
  mesh(new T.BoxGeometry(8.4, 0.12, 5.3), st, g, [0, 0, 0]); mesh(new T.BoxGeometry(8.4, rim, 0.15), st, g, [0, rim / 2, -2.6]); for (const x of [-4.1, 4.1]) mesh(new T.BoxGeometry(0.15, rim, 5.3), st, g, [x, rim / 2, 0]);
  const lay = (c, o) => { const m = mesh(new T.BoxGeometry(8, 1, 5), new T.MeshStandardMaterial({ color: lin(c), roughness: 0.12, metalness: 0.0, transparent: true, opacity: o, depthWrite: true }), g); return m; };
  TRAY.w = lay('#2f86c9', 0.86); TRAY.k = lay('#c98a1c', 0.92); TRAY.F = mkFoam(new T.BoxGeometry(8, 1, 5, 96, 1, 56), true); TRAY.F.u.uR.value = 4; TRAY.F.u.uH.value = 0.55;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // Beckenrand mit Rippen, gelber Kante und Ablass
  for (const x of [-4.2, 4.2]) for (let i = 0; i < 5; i++) mesh(new T.BoxGeometry(0.10, rim, 0.09), st, g, [x, rim / 2, -2.3 + i * 1.15]); for (let i = 0; i < 8; i++) mesh(new T.BoxGeometry(0.09, rim, 0.10), st, g, [-3.6 + i * 1.03, rim / 2, -2.7]); for (const x of [-4.1, 4.1]) mesh(new T.BoxGeometry(0.21, 0.07, 5.4), TM.yel, g, [x, rim + 0.035, 0]); mesh(new T.BoxGeometry(8.4, 0.07, 0.21), TM.yel, g, [0, rim + 0.035, -2.6]);
  mesh(new T.CylinderGeometry(0.11, 0.11, 0.35, 16), TM.dk, g, [4.35, 0.25, 1.6], [0, 0, Math.PI / 2]); mesh(new T.CylinderGeometry(0.16, 0.16, 0.05, 16), TM.red, g, [4.52, 0.25, 1.6], [0, 0, Math.PI / 2]);
  // Übungsflugzeug als Kulisse: Stahlrumpf mit Rost und Russ, Flügelstumpf, Triebwerk, Türen, Treppe
  const rust = canvasTex(1024, 512, (c, W, H) => { c.fillStyle = '#77706a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const x = rnd() * W, y = rnd() * H, q = rnd(), k = 2 + rnd() * rnd() * 30; c.fillStyle = q < 0.4 ? 'rgba(138,78,42,.10)' : q < 0.62 ? 'rgba(52,46,43,.10)' : q < 0.88 ? 'rgba(168,162,154,.08)' : 'rgba(24,20,19,.13)'; c.beginPath(); c.ellipse(x, y, k * 1.5, k * 0.62, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(28,22,20,.55)'; c.lineWidth = 2; for (let x = 0; x <= W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 85) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.fillStyle = 'rgba(20,16,15,.5)'; for (let x = 6; x < W; x += 9) for (let y = 0; y <= H; y += 85) c.fillRect(x, y + 4, 2, 2); }).t; rust.wrapS = rust.wrapT = T.RepeatWrapping;
  const w = group(LAND, [PITC.x - 7, 0, PITC.z - 17]), rs = new T.MeshStandardMaterial({ map: rust, roughness: 0.78, metalness: 0.35 }), dk = mStd('#141210', { roughness: 0.95 }), gr = mStd('#7a8087', { roughness: 0.55, metalness: 0.6 });
  { const L = [[0.0, 12.6], [0.35, 12.5], [0.78, 12.15], [1.15, 11.6], [1.42, 10.9], [1.62, 10.0], [1.70, 9.0], [1.70, 2.0], [1.70, -6.0], [1.62, -7.6], [1.35, -9.4], [0.95, -11.2], [0.5, -12.6], [0.0, -12.9]].reverse().map(p => new T.Vector2(p[0], p[1])); mesh(new T.LatheGeometry(L, 40), rs, w, [0, 2.75, 0], [0, 0, -Math.PI / 2]); }
  const wing = (pts, d, y, rx) => { const s = new T.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0], p[1])); s.closePath(); const q = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.1, u.getY(i) * 0.15); return mesh(q, rs, w, [0, y, 0], [rx, 0, 0]); };
  wing([[2.6, 1.2], [-0.6, 7.4], [-2.4, 7.4], [-2.6, 1.2]], 0.22, 2.05, Math.PI / 2); wing([[2.6, -1.2], [-0.6, -7.4], [-2.4, -7.4], [-2.6, -1.2]], 0.22, 2.05, Math.PI / 2); wing([[-8.6, 3.9], [-10.6, 8.2], [-12.4, 8.2], [-12.2, 3.2]], 0.22, 0, 0).position.z = -0.11; wing([[-10.4, -0.4], [-12.0, -3.4], [-13.0, -3.4], [-12.4, -0.4]], 0.14, 3.2, Math.PI / 2); wing([[-10.4, 0.4], [-12.0, 3.4], [-13.0, 3.4], [-12.4, 0.4]], 0.14, 3.2, Math.PI / 2);
  { const e = mesh(new T.LatheGeometry([[0.52, 0], [0.72, 0.25], [0.78, 0.9], [0.70, 1.9], [0.48, 2.6]].map(p => new T.Vector2(p[0], p[1])), 28), rs, w, [2.9, 1.25, 4.3], [0, 0, Math.PI / 2]); e.material = rs; mesh(new T.CircleGeometry(0.62, 24), dk, w, [2.78, 1.25, 4.3], [0, Math.PI / 2, 0]); mesh(new T.BoxGeometry(1.6, 0.5, 0.16), dk, w, [1.4, 1.95, 4.3]); }
  for (const x of [-6.5, -3.5, 4.5, 8]) for (const z of [-0.9, 0.9]) mesh(new T.CylinderGeometry(0.13, 0.17, 1.7, 12), gr, w, [x, 0.7, z]); for (const z of [-0.9, 0.9]) mesh(new T.BoxGeometry(15, 0.14, 0.14), gr, w, [0.8, 1.35, z]);
  for (let i = 0; i < 17; i++) { const x = -6.2 + i * 0.86; if (Math.abs(x - 7.3) < 0.9 || Math.abs(x + 4.7) < 0.7) continue; mesh(new T.CapsuleGeometry(0.11, 0.13, 4, 12), dk, w, [x, 3.15, 1.61], [0.24, 0, 0]).scale.z = 0.5; }
  for (const x of [7.3, -4.7]) { const d = mesh(new T.CylinderGeometry(1.715, 1.715, 0.92, 14, 1, true, 0.05, 1.18), dk, w, [x, 2.75, 0], [0, 0, Math.PI / 2]); d.rotation.set(0, 0, Math.PI / 2); d.material = DKD; mesh(new T.BoxGeometry(1.06, 0.06, 0.08), TM.yel, w, [x, 2.2, 1.68]); }
  { const L = []; for (let i = 0; i < 9; i++) L.push(new T.BoxGeometry(1.1, 0.05, 0.3).translate(7.3, 0.25 + i * 0.235, 4.55 - i * 0.29)); L.push(new T.BoxGeometry(1.3, 0.06, 0.9).translate(7.3, 2.14, 2.05)); for (const s of [-1, 1]) { L.push(new T.CylinderGeometry(0.03, 0.03, 3.4, 8).rotateX(-Math.PI / 2 + 0.68).translate(7.3 + s * 0.6, 2.0, 3.3)); for (const [z, y] of [[4.5, 0.75], [3.3, 1.5], [2.45, 2.4]]) L.push(new T.CylinderGeometry(0.025, 0.025, 1.1, 6).translate(7.3 + s * 0.6, y, z)); } mesh(merge(L), TM.yel, w); }
  bake(w); w.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // Schlauch vom Fahrzeug zum Strahlrohr, fahrbarer Pulverlöscher, CO2-Flasche
  const c = new T.CatmullRomCurve3([V(15.2, 0.9, -4), V(13.6, 0.08, -3), V(11.4, 0.08, -0.6), V(9.9, 0.08, 0.7), V(9.2, 0.7, 0.35), V(8.55, 1.12, 0.22)]); TRAY.h = mesh(new T.TubeGeometry(c, 60, 0.05, 8), mStd('#d8c24a', { roughness: 0.8 }), g);
  const bot = (col, r, h) => { const b = group(g, [9.6, 0, 1.2]); mesh(new T.CylinderGeometry(r, r, h, 20), mStd(col, { roughness: 0.3 }), b, [0, h / 2 + 0.25, 0]); mesh(new T.SphereGeometry(r, 18, 10, 0, TAU, 0, Math.PI / 2), mStd(col, { roughness: 0.3 }), b, [0, h + 0.25, 0]); for (const z of [-0.3, 0.3]) mesh(new T.CylinderGeometry(0.22, 0.22, 0.08, 18), TM.dk, b, [0.12, 0.22, z], [Math.PI / 2, 0, 0]);
    const cc = new T.CatmullRomCurve3([V(0, h + 0.4, 0), V(-0.4, h + 0.35, -0.3), V(-0.7, 0.75, -0.8), V(-1.05, 1.1, -0.98)]); mesh(new T.TubeGeometry(cc, 24, 0.03, 8), TM.dk, b); return b; };
  TRAY.pw = bot('#1f57b8', 0.27, 0.95); TRAY.co = bot('#2c3036', 0.19, 1.15);
}
const NOZ = mesh(new T.CylinderGeometry(0.035, 0.06, 0.5, 12), TM.dk, LAND, null, [0, 0, Math.PI / 2]);
const PJET = [mkJet(TOUCH ? 900 : 2000, [0.86, 0.89, 0.92], 0.20), mkJet(TOUCH ? 700 : 1500, [0.84, 0.88, 0.94], 0.34)];

/* ---------- Zeichen: kritische Fläche, Masse, Wasserwürfel, Sektoren an der Bremse, Fahrweg ---------- */
const flat = (c, o) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30 });
const CG = { g: group(scene) };
{
  const q = new T.PlaneGeometry(1, 1); CG.th = mesh(q, flat('#f2a516', 0.42), CG.g, [0, 0.03, 0], [-Math.PI / 2, 0, 0]); CG.pr = mesh(q, flat('#e0364b', 0.45), CG.g, [0, 0.05, 0], [-Math.PI / 2, 0, 0]);
  const bar = c => { const g = group(CG.g), m = mStd(c, { roughness: 0.4, emissive: c, emissiveIntensity: 0.25 }); g.b = mesh(new T.BoxGeometry(1, 0.16, 0.16), m, g); g.e = [-1, 1].map(() => mesh(new T.BoxGeometry(0.16, 0.7, 0.9), m, g)); g.set = (x, y, z, L, rot) => { g.position.set(x, y, z); g.rotation.y = rot || 0; g.b.scale.x = L; g.e.forEach((e, i) => { e.position.x = (i ? 1 : -1) * L / 2; }); }; return g; };
  CG.L = bar('#1d6fe0'); CG.W = bar('#d6246e');
  CG.cu = ['A', 'B', 'C'].map(() => { const g = group(CG.g); g.m = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: lin('#2f86c9'), roughness: 0.08, transparent: true, opacity: 0.8 }), g, [0, 0.5, 0]); g.l = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: lin('#dff0ff') })); g.l.position.y = 0.5; g.add(g.l); g.m.castShadow = true; return g; });
  CG.p = mesh(new T.BoxGeometry(1, 1, 1), mStd('#e4d9a8', { roughness: 0.95 }), CG.g); CG.p.castShadow = true;
}
const BG = { g: group(scene) };
{
  const sec = (dir, half, r, c, o, z) => { const g = new T.CircleGeometry(r, 40, dir - half, half * 2); const m = mesh(g, flat(c, o), BG.g, [NF.OX - NF.MLG, 0.04, z], [-Math.PI / 2, 0, 0]); return m; };
  for (const z of [-1, 1]) { sec(z < 0 ? Math.PI / 2 : -Math.PI / 2, 35 * DEG, 27, '#e0364b', 0.42, z * 3.795); for (const d of [0, Math.PI]) sec(d, 24 * DEG, 19, '#16a34a', 0.42, z * 3.795); }
  BG.glow = []; for (const z of [-4.25, -3.34]) { const m = mesh(new T.TorusGeometry(0.27, 0.12, 12, 30), new T.MeshBasicMaterial({ color: 0x000000 }), BG.g, [NF.OX - NF.MLG, 0.6, z]); m.scale.z = 2.1; BG.glow.push(m); }
  // Bruchstücke, wenn das Rad birst
  BG.fr = Array.from({ length: 46 }, () => { const m = mesh(new T.BoxGeometry(0.06 + rnd() * 0.22, 0.05 + rnd() * 0.12, 0.05 + rnd() * 0.18), rnd() < 0.5 ? TM.dk : TM.al, BG.g); m.v = V((rnd() - 0.5) * 26, 1 + rnd() * 9, -(28 + rnd() * 40)); m.r = rnd() * 20; return m; });
}
const ROUTE = [0, 1].map(i => { const m = mesh(new T.BufferGeometry(), flat(i ? '#ff8fb8' : '#d6246e', 0.85), LAND, [0, 0.09, 0]); m.frustumCulled = false; return m; });
function drawRoute() { R.trucks.forEach((k, i) => { const P = [], I = [], w = 3.2, n = 260; for (let j = 0; j <= n; j++) { const q = k.at(lerp(k.t0, k.end, j / n)), nx = Math.sin(q.yaw), nz = Math.cos(q.yaw); P.push(q.x - nx * w, 0, q.z - nz * w, q.x + nx * w, 0, q.z + nz * w); if (j < n) { const a = 2 * j; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = ROUTE[i].geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); }); }
const WINDA = flatArrow('#1d6fe0', 0.13); scene.add(WINDA); WINDA.children.forEach(m => { m.material.depthTest = true; });
const ASP = mesh(new T.RingGeometry(17, 18.2, 64), flat('#16a34a', 0.9), scene, [0, 0.06, 0], [-Math.PI / 2, 0, 0]);

/* ---------- Welt und Licht je Ort ---------- */
let gearNow = '';
function applyMode() {
  const m = S.mode; if (!gearNow) { gearNow = 1; E.pose({ gear: 1 }); E.gearSep(0, 0, 0); } E.pose({ conf: m === 'resp' ? 3 : 0, spoiler: m === 'resp' ? 1 : 0 });
  ACF.visible = m !== 'pit' && (m !== 'cat' || S.ac === 'a321'); ACF.position.set(m === 'cat' ? PAD.x - OX + 44.5 / 2 : m === 'resp' ? S.px : 0, 0, m === 'cat' ? PAD.z : 0); ACF.rotation.set(0, 0, 0); ACF.updateMatrixWorld(true);
  fleet(m === 'cat' ? S.ac : ''); CG.g.visible = m === 'cat'; BG.g.visible = m === 'brake'; MAR.g.visible = m === 'sig'; TRAY.g.visible = m === 'pit'; TRAY.F.o.visible = m === 'pit'; NOZ.visible = false; WINDA.visible = m === 'resp'; ASP.visible = m === 'resp'; ROUTE.forEach(r => { r.visible = m === 'resp'; });
  FOAM.o.visible = m === 'resp'; hideSlides(); for (const d of DOORS) setDoor(d.id, 0); JETS.concat(PJET).forEach(j => { j.p.visible = false; }); TRUCKS.forEach(k => { k.g.visible = false; }); VU.uAg.value.w = 0; VU.uPl.value = 0; groundM.uniforms.uSpill.value.z = 0; groundM.uniforms.uFireQ.value = 0; fireL.intensity = 0;
  for (let i = 0; i < NP; i++) HM.hide(i); U.uGrey.value = m === 'resp' && (S.vis === 'low' || S.surf === 'snow') ? 0.8 : 0.10; VU.uCl.value.set(1000, 1900, U.uGrey.value > 0.5 ? 0.8 : 0.42, 1); groundM.uniforms.uSnow.value = m === 'resp' && S.surf === 'snow' ? 1 : 0;
  if (m === 'cat') placeCat(); lightMode(); shadowT = 0;
}
function lightMode() {
  const n = S.night ? 1 : 0, g = U.uGrey.value; U.uNight.value = n; hemiL.intensity = n ? 0.24 : 0.46 + 0.25 * g; keyL.intensity = n ? 0.26 : 2.5 * (1 - 0.75 * g); keyL.color.set(n ? 0x9fb8ff : 0xfff1dc);
  for (const d of NDIM) { if (!d[2]) d[2] = d[0].color.clone(); d[0].color.copy(d[2]).multiplyScalar(n ? d[1] : 1); }
  WINL.emissiveIntensity = n ? 1.6 : 0; for (const k in MS) { MS[k].emissive.set(0xbfd4ff).convertSRGBToLinear(); MS[k].emissiveIntensity = n ? (k === 'lane' ? 0.02 : 0.16) : 0; } if (PIPE) PIPE.CU.uExp.value = n ? 1.6 : 0.92; MAR.wand(!!n); makeEnv();
}
let shadowT = 0; const F0 = V(0, 0, 0), FOCUS = V(0, 0, 0);
const _yaw = (dx, dz) => Math.atan2(-dz, dx);
// Feuer mit Rauchfahne: Ort, Radius, Stärke, Windrichtung (wohin), Windstärke in m/s
function plume(x, y, z, r, q, wx, wz, ws, len) {
  VU.uPl.value = q; VU.uPS.value.set(x, y, z); VU.uPR.value = r; VU.uPW.value.set(wx, wz, ws); if (q <= 0.01) { fireL.intensity = 0; groundM.uniforms.uFireQ.value = 0; return; }
  const W = 4 * r + len * 0.42, ex = x + wx * len, ez = z + wz * len, h = Math.min(75, r * 14 + 34 / (ws + 5) * Math.pow(len, 0.62));
  VU.uPA.value.set(Math.min(x - r * 3, ex - Math.abs(wz) * W - r * 3), 0, Math.min(z - r * 3, ez - Math.abs(wx) * W - r * 3)); VU.uPB.value.set(Math.max(x + r * 3, ex + Math.abs(wz) * W + r * 3), y + h, Math.max(z + r * 3, ez + Math.abs(wx) * W + r * 3));
  const fl = 0.85 + 0.15 * Math.sin(S.t * 17) * Math.sin(S.t * 7.3), k = Math.min(1, r / 2.4); fireL.position.set(x, y + 1.2 * r, z); fireL.distance = 20 + 14 * r; fireL.intensity = (S.night ? 4.5 : 3) * q * fl * k; groundM.uniforms.uFire.value.set(x, 1, z); groundM.uniforms.uFireQ.value = (S.night ? 6 : 0.4) * q * k * fl;
}
const st0 = { th: [0.1, -0.1], kn: [0, 0], ar: [0.1, 0.1], vest: 0 }, hold = { th: [0.28, -0.22], kn: [0.1, 0], ar: [1.05, 0.95], vest: 0 };
const ff = (i, x, z, yaw, o, lean) => HM.set(NF.NPAX + i, F0.set(x, 0.92, z), yaw, lean || 0, o || st0);
const walkTo = (i, a, b, t, t0, t1, oEnd) => { const u = clamp((t - t0) / (t1 - t0), 0, 1), x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), y = _yaw(b[0] - a[0], b[1] - a[1]); if (u <= 0) ff(i, x, z, y, st0); else if (u >= 1) ff(i, x, z, oEnd && oEnd.yaw !== undefined ? oEnd.yaw : y, oEnd && oEnd.o, oEnd && oEnd.o ? 0.1 : 0); else ff(i, x, z, y, HM.walk(t * 7 + i, 0.6), 0.1); };

/* ---------- Einsatz ---------- */
function groundPath(p, e) { const as = R.ev.as, r = (p.i * 0.618) % 1, r2 = (p.i * 0.7548) % 1, an = p.i * 2.399, rr = 1.05 * Math.sqrt(p.i + 1); return [[e.x, 8.6], [e.x + (r - 0.5) * 6, 17 + r2 * 5], [as.x + Math.cos(an) * rr, as.z + Math.sin(an) * rr]]; }
function runResp(t) {
  const px = S.px, a = R.at(t), w = NF.windVec(S.from), F = NF.FIRE, fx = px + F.x, u = R.u, te = t - NF.CMD;
  plume(fx + u * -2.2 * smooth(a.c, 0.2, 1), F.y, F.z, 2.9 * Math.sqrt(Math.max(0.02, a.q)) + 0.05, a.q < 0.02 ? 0 : 0.55 + 0.45 * a.q, w.x, w.z, 7, 120); groundM.uniforms.uSpill.value.set(fx, F.z, 1, 12.5);
  VU.uFog.value = S.vis === 'low' && S.view !== 'high' ? 0.006 : 0; VU.uClO.value.set(-w.x * t * 6, -w.z * t * 6);
  FOAM.o.position.set(fx, 0.03, F.z); FOAM.u.uK.value = a.c; FOAM.o.visible = a.c > 0.01; FOAM.u.uHead.value.set(u * 0.94, -0.34); FOAM.u.uFl.value = 0;
  // Löschfahrzeuge: Fahrt, Blaulicht, Werfer auf das Feuer
  R.trucks.forEach((k, i) => { const T0 = TRUCKS[i], q = k.at(t); T0.g.visible = true; T0.g.position.set(q.x, 0, q.z); T0.g.rotation.y = t <= k.t0 ? -Math.PI / 2 : q.yaw; T0.wheels.forEach(o => { o.rotation.z = -q.s / 0.72; }); blink(T0, t, i, t > 6);
    if (t > k.end - 1) { const c = Math.min(1, a.c), tx = F0.set(fx + u * lerp(9, -6, smooth(c, 0, 1)) + (i ? 2.5 * Math.sin(t * 0.7) : 0), 0.5, F.z + (i ? 3.5 : -2.5) + 3 * Math.sin(t * 0.5 + i * 2)), o = T0.noz(), L = Math.hypot(tx.x - o.x, tx.z - o.z), v = JETS[i].set(o, tx, L / 17, k.foam, (R.out || R.T) + 18, 1.7); T0.aim(Math.atan2(-v.z, v.x), Math.atan2(v.y, Math.hypot(v.x, v.z))); } else { T0.aim(T0.g.rotation.y, 0); JETS[i].p.visible = false; } });
  TRUCKS[2].g.visible = true; TRUCKS[2].g.position.set(NF.STATIONS[S.st].x - 7, 0, -250); TRUCKS[2].g.rotation.y = -Math.PI / 2; blink(TRUCKS[2], t, 2, false); TRUCKS[2].aim(-Math.PI / 2, 0);
  // Mannschaft: zu den Fahrzeugen, später zum Flugzeug
  const sx = NF.STATIONS[S.st].x, en = Math.max(6, S.turn - 9);
  for (let i = 0; i < 4; i++) { const k = R.trucks[i % 2]; if (t < en) walkTo(i, [sx - 14 - i * 1.2, -238 + i], [sx + (i % 2 ? 7 : 0) - 2.1, -240 - i], t, 4, en); else if (t > k.end + 12) { const e = k.at(k.end); walkTo(i, [e.x - u * 5, e.z + (i < 2 ? 2.4 : -2.4)], [px + u * (24 + i * 1.3), -12 + i * 2.4], t, k.end + 12, k.end + 22, { yaw: u > 0 ? Math.PI : 0, o: hold }); } else HM.hide(NF.NPAX + i); }
  // Räumung über die rechte Seite
  for (const e of R.ev.use) { setDoor(e.id, smooth(te, 0.4, NF.DOOR_T)); setSlide(e.id, clamp((te - NF.DOOR_T) / NF.INFL_T, 0, 1), e.L, 0.52, 0); }
  const EX = {}; R.ev.use.forEach(e => { EX[e.id] = e; });
  for (const p of R.ev.pax) { const e = EX[p.e], s = SLIDES[p.e];
    if (te < p.out) { inside(p, e, te, Math.abs(p.z) + Math.abs(e.X - p.X) + 1.75); continue; }
    const v = (te - p.out) / NF.SLIDE_T; if (v < 1) { slidePt(s, v * 0.96, 0, 0.13, _v); slidePt(s, Math.min(1, v * 0.96 + 0.03), 0, 0.13, _w); HM.set(p.i, _v, _yaw(s.out.x, s.out.z), Math.atan2(_v.y - _w.y, Math.hypot(_w.x - _v.x, _w.z - _v.z)) - 0.35, HM.POSE.slide); continue; }
    let d = (te - p.gnd) * (2.6 + 0.7 * ((p.i * 0.37) % 1)); const G = groundPath(p, e); let i = 0, L = 0; for (; i < G.length - 1; i++) { L = Math.hypot(G[i + 1][0] - G[i][0], G[i + 1][1] - G[i][1]); if (d < L) break; d -= L; }
    if (i >= G.length - 1) { const q = G[G.length - 1]; HM.set(p.i, F0.set(px + q[0], 0.88, q[1]), Math.PI / 2 + Math.sin(p.i) * 0.8, 0, HM.POSE.stand); } else { const k = d / L, A = G[i], B = G[i + 1]; HM.set(p.i, F0.set(px + lerp(A[0], B[0], k), 0.85, lerp(A[1], B[1], k)), _yaw(B[0] - A[0], B[1] - A[1]), 0.18, HM.walk(te * 9 + p.i, 0.75)); } }
  ASP.position.set(px + R.ev.as.x, 0.06, R.ev.as.z); WINDA.visible = S.view === 'over' || S.view === 'high'; const big = S.view === 'high' ? 3.4 : 1; WINDA.position.set(px - w.x * 46 * big + (S.view === 'high' ? 0 : 0), 0.4, -w.z * 46 * big + (S.view === 'high' ? 60 : 24)); WINDA.rotation.y = _yaw(w.x, w.z); WINDA.scale.setScalar(17 * big); ROUTE.forEach(r => { r.visible = S.view === 'high'; });
}
// Fluggast in der Kabine: Sitz → Gang → Schlange → Tür
function inside(p, e, te, tot) {
  let r = tot; if (te > 2) r = Math.min(tot, Math.max(tot - 1.7 * (te - 2), (p.out - te) * 0.345)); const sx = Math.sign(OX - p.X - e.x) || 1, dx = Math.abs(e.X - p.X); let x, z, yaw;
  if (r >= tot - 0.02) { HM.set(p.i, F0.set(OX - p.X, FLY + (te > 2 ? 0.88 : 0.5), p.z), 0, te > 2 ? 0.05 : -0.1, te > 2 ? HM.POSE.stand : HM.POSE.sit, ACF.matrixWorld); return; }
  if (r < 1.75) { x = e.x; z = e.sd * (1.75 - r); yaw = -e.sd * Math.PI / 2; } else if (r < 1.75 + dx) { x = e.x + sx * (r - 1.75); z = 0; yaw = sx > 0 ? Math.PI : 0; } else { x = OX - p.X; z = Math.sign(p.z) * (r - 1.75 - dx); yaw = Math.sign(p.z) * Math.PI / 2; }
  HM.set(p.i, F0.set(x, FLY + 0.88, z), yaw, 0.1, HM.walk(te * 7 + p.i, 0.32), ACF.matrixWorld);
}

/* ---------- Kategorie ---------- */
let CATP = {};
function placeCat() {
  const f = R.f, c = R.crit, nose = PAD.x + f.L / 2, tx = nose + Math.max(8, f.L * 0.16) + 6, cx = tx - 1; CATP = { nose, tx };
  CG.th.position.set(PAD.x, 0.03, PAD.z); CG.th.scale.set(f.L, c.wid, 1); CG.pr.position.set(PAD.x, 0.05, PAD.z); CG.pr.scale.set(f.L, c.wid * 2 / 3, 1);
  CG.L.set(PAD.x, 0.4, PAD.z + c.wid / 2 + 2, f.L, 0); CG.W.set(nose + 1.6, 0.4, PAD.z, f.W, Math.PI / 2);
  TRUCKS.forEach((k, i) => { k.g.visible = i < R.veh; k.g.position.set(tx + 5, 0, PAD.z - 5 - i * 5.4); k.g.rotation.y = 0; k.aim(0, 0); blink(k, 0, 9, false); });
  let z = PAD.z + 2; ['A', 'B', 'C'].forEach((l, i) => { const g = CG.cu[i], s = Math.cbrt(R.ag[l][0] / 1000), on = S.lv === l; g.position.set(cx, 0.05, z + s / 2); g.scale.setScalar(s); g.m.material.opacity = on ? 0.88 : 0.26; g.m.material.color.copy(lin(on ? '#1f7fd0' : '#9db4c8')); CATP[l] = V(cx, s + 0.2, z + s / 2); z += s + 1.1; });
  const p = Math.cbrt(R.ag.P / 1000); CG.p.position.set(cx, 0.05 + p / 2, z + p / 2 + 0.4); CG.p.scale.setScalar(p); CATP.P = V(cx, p + 0.2, z + p / 2 + 0.4); CATP.z1 = z + 2; ff(0, cx + 0.4, PAD.z + 0.4, 0, st0); ff(1, cx + 0.6, z + 2.2, 0.3, st0);
}
function runCat() { const nv = S.view !== 'nose'; CG.cu.forEach(c => { c.visible = nv; }); CG.p.visible = nv; VU.uFog.value = 0; VU.uPl.value = 0; }

/* ---------- Löschversuch ---------- */
function runPit(t) {
  const q = R.at(t), a = S.agent, X = PITC.x, Z = PITC.z, hw = 0.42 + 0.42 * (q.w || 0), hk = 0.30 - 0.05 * (q.w || 0), y0 = 0.12, top = y0 + hw + hk; VU.uFog.value = 0;
  TRAY.w.scale.y = hw; TRAY.w.position.y = y0 + hw / 2 - 0.06; TRAY.k.scale.y = hk; TRAY.k.position.y = y0 + hw + hk / 2 - 0.06; TRAY.F.o.position.set(X, top, Z); TRAY.F.u.uK.value = q.c; TRAY.F.o.visible = q.c > 0.005; TRAY.F.u.uFl.value = 0.25 * q.q * (1 - q.c);
  const c = Math.min(1, q.c), r = 2.25 * (1 - 0.72 * c) * (a === 'water' ? 0.8 + 0.3 * (q.w || 0) : 1) * (0.45 + 0.55 * Math.min(1, q.q)); plume(X - 3.1 * c, top + 0.1, Z - 0.7, Math.max(0.3, r), q.q < 0.02 ? 0 : Math.min(1, 0.45 + 0.55 * q.q), -0.96, -0.28, 3.2, 60);
  groundM.uniforms.uSpill.value.set(X, Z + 1.5, q.w > 0.25 ? 1 : 0, 4 + 5.5 * (q.w || 0));
  TRUCKS[0].g.visible = true; TRUCKS[0].g.position.set(X + 20.5, 0, Z - 4); TRUCKS[0].g.rotation.y = Math.PI; TRUCKS[0].aim(Math.PI, 0); blink(TRUCKS[0], t, 0, true);
  const hose = a === 'foam' || a === 'water' || a === 'both', pw = a === 'powder' || a === 'both'; TRAY.h.visible = hose; TRAY.pw.visible = pw; TRAY.co.visible = a === 'co2'; NOZ.visible = true;
  const bz = hose && !pw ? 0.22 : a === 'both' ? 0.22 : 0.22, N = F0.set(X + 8.3, 1.2, Z + bz).clone(); NOZ.position.copy(N); ff(0, X + 8.75, Z + 0.05, Math.PI, hold, 0.1); ff(1, X + 9.9, Z - 0.35, Math.PI, hold, 0.05); if (pw || a === 'co2') ff(2, X + 10.2, Z + 1.7, Math.PI, st0); else HM.hide(NF.NPAX + 2);
  const wob = 1.5 * Math.sin(t * 0.9), T1 = V(X + lerp(3.4, -2.6, c), top + 0.1, Z + wob), on = q.on, O = NF.ON;
  if (a === 'foam' || a === 'both') { PJET[0].u.uC.value.setRGB(0.88, 0.9, 0.93); const t0 = a === 'both' ? O + 9 : O; PJET[0].set(N, T1, 0.75, t0, t0 + R.tc * (a === 'both' ? 0.8 : 1) + 3, 1.0); } else if (a === 'water') { PJET[0].u.uC.value.setRGB(0.5, 0.66, 0.82); PJET[0].set(N, T1, 0.6, O, 44, 0.5); } else PJET[0].p.visible = false;
  if (pw || a === 'co2') { const e = a === 'co2' ? 24 : O + 9, k = smooth(t, O, O + 2) * (1 - smooth(t, e, e + 5)); PJET[1].u.uC.value.setRGB(...(a === 'co2' ? [0.9, 0.93, 0.97] : [0.72, 0.80, 0.93])); PJET[1].set(V(X + 8.3, 1.2, Z + 0.22), V(X + 1.5, top + 0.4, Z + wob * 0.7), 0.7, O, e, 2.2, 2); VU.uAg.value.set(X + 0.3 - 0.5 * Math.max(0, t - e), top + 0.8, Z, k * (a === 'co2' ? 0.55 : 0.8)); VU.uAgR.value = a === 'co2' ? 2.0 : 2.5; VU.uAgC.value.set(...(a === 'co2' ? [0.82, 0.86, 0.9] : [0.62, 0.70, 0.84])); } else { PJET[1].p.visible = false; VU.uAg.value.w = 0; }
}

/* ---------- Heisse Bremsen ---------- */
const GX = NF.OX - NF.MLG, GZ = -3.795;
function runBrake(t) {
  VU.uFog.value = 0; const hot = S.bk === 'hot', side = S.way === 'side', out = !hot && !side ? smooth(t, 19, 27) : 0, bur = !hot && side ? t - 22 : -1, T0 = hot ? NF.brakeT(t / 2) : 620 - 60 * smooth(t, 0, 60), g = smooth(T0, 330, 640);
  BG.glow.forEach(m => { m.material.color.setRGB(2.4 * g * g, 0.55 * g * g * g, 0.05 * g * g * g); m.visible = g > 0.03; });
  plume(GX, 0.75, GZ, 0.5 * (1 - 0.6 * out), hot ? 0 : (1 - out) * 0.8, 0.2, 0.98, 2.2, 22); if (!hot && VU.uPl.value < 0.03) { VU.uPl.value = 0; }
  TRUCKS[0].g.visible = true; TRUCKS[0].g.position.set(35, 0, -15); TRUCKS[0].g.rotation.y = Math.PI; TRUCKS[0].aim(Math.PI, 0); blink(TRUCKS[0], t, 0, true);
  const d = S.way === 'rear' ? [-1, 0] : side ? [0, -1] : [1, 0], far = 21, near = side ? 11 : 6.2, w0 = [GX + d[0] * far, GZ + d[1] * far], w1 = [GX + d[0] * near, GZ + d[1] * near], y = _yaw(-d[0], -d[1]), pz = [d[1], -d[0]];
  if (hot) { ff(0, 24, -13, Math.PI + 0.3); ff(1, 25, -11.4, Math.PI + 0.3); HM.hide(NF.NPAX + 2); }
  else { for (let i = 0; i < 2; i++) { const o = i * 1.5; walkTo(i, [w0[0] + d[0] * o + pz[0] * 0.5 * i, w0[1] + d[1] * o + pz[1] * 0.5 * i], [w1[0] + d[0] * o + pz[0] * 0.5 * i, w1[1] + d[1] * o + pz[1] * 0.5 * i], t, 4, 17, { yaw: y, o: hold }); } ff(2, 25, -12, Math.PI + 0.3); }
  NOZ.visible = false; if (!hot && !side) { PJET[1].u.uC.value.setRGB(0.72, 0.80, 0.93); PJET[1].set(V(w1[0] - d[0] * 0.5, 1.2, w1[1]), V(GX + d[0] * 0.4, 0.75, GZ), 0.32, 18, 28, 0.8, 1); VU.uAg.value.set(GX + d[0] * 0.4, 1.0, GZ, 0.8 * smooth(t, 18, 20) * (1 - smooth(t, 28, 33))); VU.uAgR.value = 1.25; VU.uAgC.value.set(0.62, 0.70, 0.84); } else { PJET[1].p.visible = false; VU.uAg.value.w = 0; }
  if (bur > 0 && bur < 2.2) { VU.uAg.value.set(GX, 1.0, GZ - 1.2, 0.9 * (1 - smooth(bur, 0.2, 2.2))); VU.uAgR.value = 1.2 + bur * 1.2; VU.uAgC.value.set(0.42, 0.42, 0.44); }
  BG.fr.forEach(m => { m.visible = bur > 0; if (bur > 0) { const b = Math.min(bur, (m.v.y + Math.sqrt(m.v.y * m.v.y + 2 * 9.81 * 0.6)) / 9.81), dr = b / (1 + 0.5 * b); m.position.set(GX + m.v.x * dr, Math.max(0.05, 0.65 + m.v.y * b - 4.905 * b * b), GZ + m.v.z * dr); m.rotation.set(m.r * b, m.r * 0.6 * b, 0); } });
}

/* ---------- Handzeichen (ICAO Annex 2, Anhang 1; SERA Anhang 1) ---------- */
const SIGN = {
  evac: { n: 'Evacuation recommended', d: 'One arm held level with the hand at eye level, beckoning backwards. The other arm stays at the body.', c: 'red' },
  stop: { n: 'Recommended stop', d: 'Arms in front of the head, crossed at the wrists. Stop what you are doing: evacuation or aircraft movement.', c: 'amber' },
  cont: { n: 'Emergency contained', d: 'Arms out and down at 45°, moved in below the waist until the wrists cross, then out again.', c: 'green' },
  fire: { n: 'Fire', d: 'Right hand fans from shoulder to knee, left hand points to the fire.', c: 'red' },
};
const MARP = V(OX + 11, 0, -3.4);
function runSig(t) {
  VU.uFog.value = 0; MAR.g.position.copy(MARP); const k = 0.5 - 0.5 * Math.cos(t * 2.9), s = S.sig, rest = [0.02, -1, 0]; const mir = (sd, v) => [v[0], v[1], v[2] * sd];
  // rechte Hand des Einweisers: −z
  if (s === 'evac') { MAR.pose(-1, [-0.1, 0.02, -1], [lerp(-0.75, 0.75, k), 1, -0.12]); MAR.pose(1, mir(1, [0, -1, 0.05]), mir(1, [-0.05, -1, 0])); }
  else if (s === 'stop') for (const sd of [-1, 1]) MAR.pose(sd, mir(sd, [-0.95, 0.28, -0.08]), mir(sd, [-0.12 - 0.12 * sd, 0.9, -0.95]));
  else if (s === 'cont') for (const sd of [-1, 1]) { const u = mir(sd, [-0.12 - 0.3 * k, -1, lerp(0.95, 0.05, k)]); MAR.pose(sd, u, mir(sd, [-0.15 - 0.25 * k - 0.1 * sd * k, -1, lerp(0.95, -1.15, k)])); }
  else { MAR.pose(-1, [-0.5, lerp(0.05, -1, k), -0.55], [-0.62, lerp(0.35, -1, k), -0.1]); MAR.pose(1, [-1, 0.02, 0.12], [-1, 0.04, -0.06]); }
  if (s === 'fire') plume(OX - 17.4, 2.2, -5.75, 1.0, 0.85, -0.95, -0.3, 6, 70); else plume(0, 0, 0, 1, 0, 1, 0, 5, 10);
  TRUCKS[0].g.visible = true; TRUCKS[0].g.position.set(OX + 27, 0, -13); TRUCKS[0].g.rotation.y = Math.PI; TRUCKS[0].aim(Math.PI, 0); blink(TRUCKS[0], t, 0, true); ff(0, OX + 19, -9.5, Math.PI); ff(1, OX + 20, -8, Math.PI);
}
function runAll(t) {
  const m = S.mode; U.uT.value = m === 'cat' ? performance.now() / 1000 % 4000 : t;
  if (m === 'resp') runResp(t); else if (m === 'cat') runCat(); else if (m === 'pit') runPit(t); else if (m === 'brake') runBrake(t); else runSig(t);
  HM.done(); if (m === 'cat') FOCUS.set(PAD.x + 6, 0, PAD.z); else if (m === 'pit') FOCUS.set(PITC.x + 3, 0, PITC.z); else if (m === 'resp' && (S.view === 'truck' || S.view === 'station')) FOCUS.copy(TRUCKS[0].g.position); else FOCUS.set(m === 'resp' ? S.px : m === 'sig' ? 14 : 0, 0, 0);
  const sz = m === 'cat' && FL().L > 50 ? 62 : 42; if (keyL.shadow.camera.right !== sz) { Object.assign(keyL.shadow.camera, { left: -sz, right: sz, top: sz, bottom: -sz }); keyL.shadow.camera.updateProjectionMatrix(); }
  keyL.position.copy(FOCUS).addScaledVector(SUN, 120); keyL.target.position.copy(FOCUS); keyL.target.updateMatrixWorld(); shadeP.position.set(FOCUS.x, 0.012, FOCUS.z);
}
