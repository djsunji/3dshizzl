// Teil «Ground»: Enteisungsplatz vor der Piste. Schnee oder Reif auf den Flügeln, zwei Enteisungsfahrzeuge mit Korb
// spritzen Typ I (orange, heiss) und Typ IV (grün). Danach läuft die Holdover-Zeit; Start mit Abfliessen der Flüssigkeit.
const GG = new T.Group(); scene.add(GG); GG.visible = false;
const GPLANE = new T.Group(); GG.add(GPLANE);           // Flugzeug am Boden (fährt entlang +x)
const RWY0 = 70, RWYL = 2200, RWYW = 45;                // Piste beginnt 70 m vor dem Platz
// Boden: Asphalt mit Schneeschleier, Piste, Rollweg, Enteisungsplatz
function groundTex() {
  const { c, g, t } = canvasTex(1024, 1024); const r = rng(3);
  g.fillStyle = '#5a6068'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const v = 70 + r() * 60; g.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(120, 30); t.needsUpdate = true; return t;
}
const gMat = new T.MeshStandardMaterial({ color: lin('#c9cfd6'), map: groundTex(), roughness: 0.92, metalness: 0 });
const ground = mesh(new T.PlaneGeometry(3200, 900), gMat, GG, [900, -0.3, 0], [-Math.PI / 2, 0, 0]);
const snowField = mesh(new T.PlaneGeometry(3200, 760), new T.MeshStandardMaterial({ color: lin('#e9eef3'), roughness: 1 }), GG, [900, 0.005, 0], [-Math.PI / 2, 0, 0]);
snowField.material.polygonOffset = true;
// Piste und Platz liegen über dem Schneefeld
const rwy = mesh(new T.PlaneGeometry(RWYL, RWYW), M.asphalt, GG, [RWY0 + RWYL / 2, 0.02, 0], [-Math.PI / 2, 0, 0]);
const pad = mesh(new T.PlaneGeometry(130, 70), mStd('#4a5058', { roughness: 0.95, metalness: 0 }), GG, [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
const markM = new T.MeshBasicMaterial({ color: lin('#f4f6f8') }), yelM = new T.MeshBasicMaterial({ color: lin('#f2c21a') });
for (let i = 0; i < 12; i++) mesh(new T.PlaneGeometry(30, 1.8), markM, GG, [RWY0 + 20, 0.03, -19 + i * 3.45 + (i >= 6 ? 4 : 0)], [-Math.PI / 2, 0, 0]);
for (let x = RWY0 + 70; x < RWY0 + RWYL - 40; x += 50) mesh(new T.PlaneGeometry(30, 0.9), markM, GG, [x, 0.03, 0], [-Math.PI / 2, 0, 0]);
mesh(new T.PlaneGeometry(RWYL, 0.9), markM, GG, [RWY0 + RWYL / 2, 0.028, RWYW / 2 - 1], [-Math.PI / 2, 0, 0]);
mesh(new T.PlaneGeometry(RWYL, 0.9), markM, GG, [RWY0 + RWYL / 2, 0.028, -RWYW / 2 + 1], [-Math.PI / 2, 0, 0]);
mesh(new T.PlaneGeometry(RWY0, 0.4), yelM, GG, [RWY0 / 2 - 20, 0.03, 0], [-Math.PI / 2, 0, 0]);
// Halteposition vor der Piste (gelbe Doppelstriche)
for (const dz of [-1, 1]) for (const k of [0, 1]) mesh(new T.PlaneGeometry(0.3, 22), yelM, GG, [RWY0 - 14 - k * 0.9 + (dz > 0 ? 0 : 0), 0.031, 0], [-Math.PI / 2, 0, 0]);
// Platzmarkierung «DE-ICING PAD»
const padBox = []; for (const s of [-1, 1]) padBox.push(mesh(new T.PlaneGeometry(110, 0.4), yelM, GG, [0, 0.031, s * 30], [-Math.PI / 2, 0, 0]));
// Lampenmasten mit Licht für die Nacht
const lampM = mStd('#7b8592', { metalness: 0.6, roughness: 0.4 }), lampH = new T.MeshBasicMaterial({ color: lin('#ffe2a8') });
const LAMPS = [];
for (const [x, z] of [[-55, 42], [55, 42], [-55, -42], [55, -42]]) { mesh(new T.CylinderGeometry(0.2, 0.3, 22, 10), lampM, GG, [x, 11, z]); const h = mesh(new T.BoxGeometry(2.4, 0.4, 1.2), lampH, GG, [x, 22, z - Math.sign(z) * 0.6]); LAMPS.push(h); }
// Umgebung: Schneewälle am Platz, Waldrand und Hangar in der Ferne (verschwinden im Dunst)
{
  const bankM = M.snow;
  for (const z of [-37, 37]) for (let x = -58; x <= 58; x += 13) { const b = mesh(new T.SphereGeometry(1, 16, 8), bankM, GG, [x + Math.sin(x) * 2, 0, z + Math.cos(x) * 1.2]); b.scale.set(7 + Math.abs(Math.sin(x * 3)) * 3, 1.1 + Math.abs(Math.cos(x)) * 0.6, 2.4); }
  const r = rng(99), NT = 520, cone = new T.ConeGeometry(1, 1, 8); cone.translate(0, 0.5, 0);
  const trees = new T.InstancedMesh(cone, mStd('#34433d', { roughness: 0.9, metalness: 0 }), NT), caps = new T.InstancedMesh(cone, M.snow, NT);
  for (let i = 0; i < NT; i++) {
    const side = i % 2 ? 1 : -1, x = -500 + r() * 2300, z = side * (210 + r() * 90), h = 9 + r() * 9, w = h * (0.28 + r() * 0.08);
    _m4.compose(_p.set(x, 0, z), _q.identity(), _s.set(w, h, w)); trees.setMatrixAt(i, _m4);
    _m4.compose(_p.set(x, h * 0.55, z), _q.identity(), _s.set(w * 0.62, h * 0.47, w * 0.62)); caps.setMatrixAt(i, _m4);
  }
  GG.add(trees, caps);
  const hang = group(GG, [-280, 0, 270]);
  mesh(new T.BoxGeometry(95, 20, 62), mStd('#aeb7c1', { roughness: 0.7, metalness: 0.3 }), hang, [0, 10, 0]);
  const roof = mesh(new T.CylinderGeometry(34, 34, 96, 40, 1, false, 0, Math.PI), M.snow, hang, [0, 12, 0]); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, 0.3);
  mesh(new T.BoxGeometry(70, 15, 0.5), mStd('#59636e', { roughness: 0.6, metalness: 0.4 }), hang, [0, 7.5, -31.3]);
}
const padLight = new T.PointLight(0xffe2b0, 0, 160, 1.6); padLight.position.set(0, 26, 0); GG.add(padLight);

/* ---------- Schnee auf den Flügeln, Flüssigkeit darüber (in Stücken entlang der Spannweite) ---------- */
const NCH = 14, CHS = [];
const snowM = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0, flatShading: true, side: T.DoubleSide, emissive: lin('#3a4a5e'), emissiveIntensity: 0.1 }), frostM2 = new T.MeshStandardMaterial({ color: lin('#f4f8fc'), roughness: 0.75, transparent: true, opacity: 0.85, side: T.DoubleSide, emissive: lin('#506072'), emissiveIntensity: 0.25 });
const reMat = new T.MeshStandardMaterial({ color: lin('#fbfdff'), roughness: 0.95, transparent: true, opacity: 0, side: T.DoubleSide, emissive: lin('#46566a'), emissiveIntensity: 0.22, depthWrite: false });
const nzS = noise1(71);
const nzS2 = noise1(73);
function snowPatch(SS, s0, s1, th, nsn) {
  const big = th > 0.03, ns = big ? 9 : 4, nf = big ? 18 : 12, pos = [], idx = [], col = [], cA = new T.Color(lin('#c9d6e6')), cB = new T.Color(lin('#ffffff')), cc = new T.Color();
  for (let j = 0; j <= ns; j++) for (let i = 0; i <= nf; i++) {
    const s = lerp(s0, s1, j / ns), f = lerp(0.02, 0.92, i / nf), p = SS.pt(s, f, 1), n = p.clone().sub(wm(SS, s, clamp(f, 0.03, 0.97))).normalize();
    const edge = smooth(f, 0.02, 0.09) * (1 - smooth(f, 0.82, 0.92));
    p.addScaledVector(n, 0.004 + th * edge * (0.45 + 0.8 * (nzS(s * 3 + f * 11 + nsn) * 0.5 + 0.5) + (big ? 0.35 * nzS2(s * 17 + f * 43 + nsn * 3) : 0))); pos.push(p.x, p.y, p.z);
    if (big) { cc.copy(cA).lerp(cB, clamp(0.55 + 0.6 * nzS2(s * 23 + f * 61 + nsn) + 0.25 * edge, 0, 1)); col.push(cc.r, cc.g, cc.b); }
  }
  for (let j = 0; j < ns; j++) for (let i = 0; i < nf; i++) { const a = j * (nf + 1) + i, b = a + 1, c = a + nf + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (col.length) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const WSNOW = group(A321.ROOT); WSNOW.visible = false;
for (const sd of [1, -1]) for (let k = 0; k < NCH; k++) {
  const s0 = lerp(2.1, 16.7, k / NCH), s1 = lerp(2.1, 16.7, (k + 1) / NCH);
  const snow = mesh(snowPatch(EW[sd], s0, s1, 0.1, k * 7 + sd), snowM, WSNOW), frost = mesh(snowPatch(EW[sd], s0, s1, 0.003, 0), frostM2, WSNOW);
  const fl1 = mesh(snowPatch(EW[sd], s0, s1, 0.006, 0), M.t1, WSNOW), fl4 = mesh(snowPatch(EW[sd], s0, s1, 0.009, 0), M.t4, WSNOW), re = mesh(snowPatch(EW[sd], s0, s1, 0.02, k * 3 - sd), reMat, WSNOW);
  CHS.push({ sd, k, u: (k + 0.5) / NCH, snow, frost, fl1, fl4, re, s: (s0 + s1) / 2 });
}
// Höhenleitwerk: ebenfalls Schnee (ein Stück je Seite), wird mit dem letzten Flügelstück behandelt
for (const sd of [1, -1]) { const snow = mesh(snowPatch(EH[sd], HS0, HS1, 0.035, 9), snowM, WSNOW), frost = mesh(snowPatch(EH[sd], HS0, HS1, 0.003, 0), frostM2, WSNOW), fl1 = mesh(snowPatch(EH[sd], HS0, HS1, 0.006, 0), M.t1, WSNOW), fl4 = mesh(snowPatch(EH[sd], HS0, HS1, 0.009, 0), M.t4, WSNOW), re = mesh(snowPatch(EH[sd], HS0, HS1, 0.015, 5), reMat, WSNOW); CHS.push({ sd, k: -1, u: 1.02, snow, frost, fl1, fl4, re, tail: true }); }

/* ---------- Enteisungsfahrzeuge ---------- */
function decalTex(txt, bg, fg) { const { c, g, t } = canvasTex(512, 128); g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg; g.font = '800 64px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68); t.needsUpdate = true; return t; }
const TRK = {
  cab: mStd('#f2b324', { roughness: 0.38, metalness: 0.2 }), tank: mStd('#eef1f4', { roughness: 0.35, metalness: 0.25 }), frame: mStd('#2b3036', { roughness: 0.6, metalness: 0.5 }),
  glass: new T.MeshPhysicalMaterial({ color: lin('#1d2a38'), roughness: 0.05, metalness: 0.2, clearcoat: 1, envMapIntensity: 2.2 }), rim: mStd('#b8bfc7', { metalness: 0.9, roughness: 0.3 }),
  orange: mStd('#f08a24', { roughness: 0.4 }), green: mStd('#2fa84f', { roughness: 0.4 }), boom: mStd('#f2b324', { roughness: 0.42, metalness: 0.25 }),
  beacon: mStd('#ff9a1f', { emissive: '#ff7a00', emissiveIntensity: 1.2, roughness: 0.3 }), lamp: new T.MeshBasicMaterial({ color: lin('#fff4d6') }),
  side: new T.MeshStandardMaterial({ map: decalTex('DE-ICING', '#eef1f4', '#1d2a38'), roughness: 0.4, metalness: 0.2 }),
};
function makeTruck() {
  const g = new T.Group();
  // Fahrgestell, Stossstange, Räder mit Felgen
  mesh(new T.BoxGeometry(9.4, 0.45, 2.1), TRK.frame, g, [0, 0.95, 0]); mesh(new T.BoxGeometry(0.25, 0.45, 2.5), TRK.frame, g, [4.85, 0.85, 0]);
  for (const x of [-3.3, -1.9, 3.3]) for (const z of [-1.12, 1.12]) { const w = mesh(new T.CylinderGeometry(0.56, 0.56, 0.42, 22), M.rubber, g, [x, 0.56, z]); w.rotation.x = Math.PI / 2; const h = mesh(new T.CylinderGeometry(0.3, 0.3, 0.44, 14), TRK.rim, g, [x, 0.56, z]); h.rotation.x = Math.PI / 2; }
  for (const x of [-2.6, 3.3]) mesh(new T.BoxGeometry(1.5, 0.12, 2.56), TRK.frame, g, [x, 1.22, 0]);
  // Führerhaus mit schräger Frontscheibe, Seitenfenster, Rundumleuchte, Scheinwerfer
  mesh(new T.BoxGeometry(2.2, 1.25, 2.5), TRK.cab, g, [3.75, 1.85, 0]);
  mesh(new T.BoxGeometry(1.75, 1.05, 2.5), TRK.cab, g, [3.52, 3.0, 0]);
  const ws = mesh(new T.BoxGeometry(0.06, 1.0, 2.3), TRK.glass, g, [4.47, 2.98, 0]); ws.rotation.z = 0.22;
  for (const z of [-1.26, 1.26]) mesh(new T.BoxGeometry(1.2, 0.75, 0.03), TRK.glass, g, [3.5, 3.05, z]);
  mesh(new T.BoxGeometry(1.7, 0.08, 2.52), TRK.frame, g, [3.5, 3.56, 0]);
  mesh(new T.CylinderGeometry(0.13, 0.15, 0.2, 14), TRK.beacon, g, [3.3, 3.7, 0]);
  for (const z of [-0.95, 0.95]) mesh(new T.BoxGeometry(0.05, 0.18, 0.34), TRK.lamp, g, [4.86, 1.55, z]);
  // Tanks: Typ I (orange Band) und Typ IV (grün), Aufschrift an der Seite
  mesh(new T.BoxGeometry(5.6, 1.9, 2.4), TRK.tank, g, [-0.75, 2.2, 0]);
  for (const [x, m] of [[-2.6, TRK.orange], [0.8, TRK.green]]) mesh(new T.BoxGeometry(0.45, 1.92, 2.42), m, g, [x, 2.2, 0]);
  for (const z of [-1.215, 1.215]) { const d = mesh(new T.PlaneGeometry(2.6, 0.65), TRK.side, g, [-0.9, 2.35, z]); if (z < 0) d.rotation.y = Math.PI; }
  mesh(new T.BoxGeometry(5.7, 0.08, 2.5), TRK.frame, g, [-0.75, 3.18, 0]);
  // Drehkranz, Knickarm mit Hydraulikzylindern, geschlossene Kabine mit Düse
  const turret = group(g, [-2.7, 3.25, 0]); mesh(new T.CylinderGeometry(0.75, 0.85, 0.45, 24), TRK.frame, turret, [0, 0.2, 0]);
  mesh(new T.BoxGeometry(0.9, 0.9, 0.9), TRK.boom, turret, [0, 0.75, 0]);
  const boom1 = group(turret, [0, 0.95, 0]); mesh(new T.BoxGeometry(0.5, 0.5, 9), TRK.boom, boom1, [0, 0, 4.5]);
  const hyd1 = mesh(new T.CylinderGeometry(0.09, 0.09, 4.2, 10), M.chrome, boom1, [0, -0.42, 2.4]); hyd1.rotation.x = Math.PI / 2 - 0.08;
  const boom2 = group(boom1, [0, 0, 9]); mesh(new T.BoxGeometry(0.4, 0.4, 6.2), TRK.boom, boom2, [0, 0, 3.1]);
  const hyd2 = mesh(new T.CylinderGeometry(0.07, 0.07, 2.6, 10), M.chrome, boom2, [0, 0.34, 1.5]); hyd2.rotation.x = Math.PI / 2;
  const basket = group(boom2, [0, 0, 6.2]);
  mesh(new T.BoxGeometry(1.5, 0.12, 1.5), TRK.frame, basket, [0, -0.72, 0.55]);
  mesh(new T.BoxGeometry(1.5, 0.6, 1.5), TRK.tank, basket, [0, -0.36, 0.55]);
  mesh(new T.BoxGeometry(1.42, 0.85, 1.42), TRK.glass, basket, [0, 0.36, 0.55]);
  for (const [x, z] of [[-0.72, -0.17], [0.72, -0.17], [-0.72, 1.27], [0.72, 1.27]]) mesh(new T.BoxGeometry(0.07, 0.9, 0.07), TRK.tank, basket, [x, 0.36, z]);
  mesh(new T.BoxGeometry(1.6, 0.12, 1.6), TRK.cab, basket, [0, 0.85, 0.55]);
  mesh(new T.SphereGeometry(0.22, 12, 10), mStd('#f28c28', { roughness: 0.6 }), basket, [0, 0.25, 0.6]);
  const noz = mesh(new T.CylinderGeometry(0.05, 0.08, 0.7, 10), M.chrome, basket, [0, -0.55, 1.55]); noz.rotation.x = Math.PI / 2 + 0.5;
  const nozzleP = group(basket, [0, -0.75, 1.9]);
  g.userData = { turret, boom1, boom2, basket, nozzleP }; return g;
}
const TRUCKS = [makeTruck(), makeTruck()]; TRUCKS.forEach(t => GG.add(t));
// Sprühstrahl: Teilchen vom Korb zum Flügel; heisse Flüssigkeit (Typ I) dampft
const XA = new T.Vector3(1, 0, 0), NSP = 700, sprayIM = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), NSP);
sprayIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NSP * 3).fill(1), 3); sprayIM.frustumCulled = false; GG.add(sprayIM);
const SPR = []; { const r = rng(17); for (let i = 0; i < NSP; i++) SPR.push({ u: r(), j: [r() - 0.5, r() - 0.5, r() - 0.5], side: i % 2, steam: false }); }
// Dampf über heisser Flüssigkeit (Typ I): weiche Wolkenbilder, die aufsteigen und verblassen
const STEAMT = cloudTex(12), STEAM = []; { const r = rng(29); for (let i = 0; i < 70; i++) { const m = new T.SpriteMaterial({ map: STEAMT, color: 0xf4f6f8, transparent: true, opacity: 0, depthWrite: false }); const sp = new T.Sprite(m); sp.visible = false; GG.add(sp); STEAM.push({ sp, u: r(), side: i % 2, j: [r() - 0.5, r() - 0.5, r() - 0.5] }); } }
// fallender Schnee / Regen um das Flugzeug
const NSN = 2600, snowPts = new T.BufferGeometry(), snowArr = new Float32Array(NSN * 3); { const r = rng(23); for (let i = 0; i < NSN; i++) { snowArr[i * 3] = (r() - 0.5) * 140; snowArr[i * 3 + 1] = r() * 40; snowArr[i * 3 + 2] = (r() - 0.5) * 100; } }
snowPts.setAttribute('position', new T.BufferAttribute(snowArr, 3));
function dotTex() { const { c, g, t } = canvasTex(32, 32); const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); t.needsUpdate = true; return t; }
const snowPM = new T.PointsMaterial({ color: 0xffffff, size: 0.16, map: dotTex(), transparent: true, depthWrite: false, opacity: 0.9 });
const snowP = new T.Points(snowPts, snowPM); snowP.frustumCulled = false; GG.add(snowP);

/* ---------- Ablauf: Szenenzeit (s) → Minuten seit Beginn des Enteisens ---------- */
let GP = null, gpKey = '';
function gndRecompute() {
  const k = [S.wx, S.band, S.proc, S.toMin].join('|'); if (k === gpKey) return; gpKey = k;
  const p = groundPlan(S.proc, S.band, S.wx, S.toMin), two = S.proc === 'two';
  // Abschnitte: [Szene von, bis, Minuten von, bis, Phase]
  const seg = [[0, 3, 0, 0, 'before'], [3, two ? 12 : 15, 0, p.step1[1], 'step1']];
  if (two) seg.push([12, 18, p.step2[0], p.step2[1], 'step2']);
  const tw = seg[seg.length - 1][1]; seg.push([tw, tw + 12, p.end, S.toMin, 'wait']);
  const th = tw + 12; seg.push([th, th + 3, S.toMin, S.toMin, 'check']);
  if (p.st !== 'out') seg.push([th + 3, th + 17, S.toMin, S.toMin + 1, 'takeoff']);
  GP = Object.assign(p, { seg, T: seg[seg.length - 1][1] });
}
function gndAt(t) {
  for (const s of GP.seg) if (t <= s[1] + 1e-9) { const u = s[1] > s[0] ? clamp((t - s[0]) / (s[1] - s[0]), 0, 1) : 1; return { ph: s[4], u, m: lerp(s[2], s[3], u) }; }
  const s = GP.seg[GP.seg.length - 1]; return { ph: s[4], u: 1, m: s[3] };
}
// Startlauf: Fahrt und Weg über die Zeit (Rotation bei 130 kt nach 31 s, hier 12 s gerafft)
const VR = 130;
function takeoffAt(u) { const tt = u * 14, a = VR * 0.5144 / 11.5, v = Math.min(a * tt, 85), x = 0.5 * a * Math.min(tt, 11.5) ** 2 + (tt > 11.5 ? (tt - 11.5) * a * 11.5 * 1.08 : 0), kt = v / 0.5144; return { kt, x, rot: smooth(tt, 11.0, 12.5), air: tt > 12.4 ? (tt - 12.4) * 6 : 0 }; }

let gLast = null, taxiX = 0;
function gndPlace(dt) {
  gndRecompute(); const g = gndAt(S.t), p = GP; gLast = g;
  const two = S.proc === 'two', frost = S.wx === 'frost';
  // Behandlungsfortschritt (0 … 1 entlang der Spannweite)
  const pr1 = g.ph === 'before' ? 0 : g.ph === 'step1' ? g.u : 1, pr2 = !two ? 0 : g.ph === 'step2' ? g.u : (['wait', 'check', 'takeoff'].includes(g.ph) ? 1 : 0);
  // Versagen der Flüssigkeit: im Bereich der HOT beginnend, nach dem Ende deutlich
  const fail = g.m <= p.h0 ? 0 : 0.3 * smooth(g.m, p.hotA, p.hotB) + 0.7 * smooth(g.m, p.hotB, p.hotB + 12);
  // Startlauf
  let x = 0, y = 0, pitch = 0, kt = 0;
  if (g.ph === 'wait') x = 60 * smooth(g.u, 0.55, 1);
  if (g.ph === 'check') x = 60 + 32 * smooth(g.u, 0.2, 1) * (p.st === 'out' ? 0 : 1);
  if (g.ph === 'takeoff') { const tk = takeoffAt(g.u); x = 92 + tk.x; pitch = 8 * tk.rot; y = tk.air; kt = tk.kt; }
  taxiX = x; GPLANE.position.set(x, y, 0); GA.rotation.set(0, 0, pitch * DEG);
  const shear = smooth(kt, 60, VR - 15);
  const ft = (g.ph === 'takeoff') ? 2 : 0; cfg(1, g.ph === 'takeoff' || g.ph === 'check' ? 2 : (g.ph === 'wait' ? 2 * smooth(g.u, 0.5, 0.8) : 0));
  for (const c of CHS) {
    const done1 = pr1 > c.u, done2 = pr2 > c.u;
    c.snow.visible = !frost && !done1; c.frost.visible = frost && !done1;
    c.fl1.visible = done1 && !(two && done2); c.fl4.visible = two && done2;
    const fo = 1 - shear; c.fl1.material.opacity = 0.55 * fo; c.fl4.material.opacity = 0.62 * fo;
    if (fo < 0.02) c.fl1.visible = c.fl4.visible = false;
    c.re.visible = fail > 0.01 && (done1 || done2) && !frost; reMat.opacity = clamp(fail, 0, 1) * 0.95;
    if (frost && fail > 0.01 && (done1 || done2)) { c.frost.visible = true; }
  }
  frostM2.opacity = 0.85;
  WSNOW.visible = true;
  // Fahrzeuge: fahren entlang der Vorderkante, Korb über dem Flügel
  const spraying = g.ph === 'step1' || g.ph === 'step2', prog = g.ph === 'step1' ? g.u : g.ph === 'step2' ? g.u : (g.ph === 'before' ? 0 : 1);
  TRUCKS.forEach((tr, i) => {
    const sd = i ? 1 : -1, sSpan = lerp(3, 16.5, clamp(prog, 0, 1)), le = acW(EW[sd].pt(sSpan, 0.35, 1));
    const away = g.ph === 'before' ? 1 - smooth(g.u, 0, 0.9) : (g.ph === 'wait' || g.ph === 'check' || g.ph === 'takeoff') ? 1 : 0;
    tr.position.set(le.x + 13 + away * 25, 0, le.z + sd * (5 + away * 20)); tr.rotation.y = Math.PI * (i ? 0.5 : -0.5) * 0 + (i ? -0.35 : 0.35);
    const u = tr.userData; tr.updateMatrixWorld(true);
    // Korb zielt auf die Flügelmitte: Drehung und Neigung grob ausgerichtet
    const tgt = le.clone().add(V(0, 3.2, 0)), base = u.turret.getWorldPosition(new T.Vector3()), d = tgt.clone().sub(base);
    u.turret.rotation.y = Math.atan2(d.x, d.z) - tr.rotation.y; const hd = Math.hypot(d.x, d.z);
    u.boom1.rotation.x = -Math.atan2(d.y + 3, hd) * 0.9 - 0.15; u.boom2.rotation.x = 0.35; u.basket.rotation.x = -u.boom1.rotation.x - u.boom2.rotation.x;
    tr.visible = !(g.ph === 'takeoff');
    tr.userData.tgt = acW(EW[sd].pt(sSpan, 0.45, 1));
  });
  // Sprühstrahl
  sprayIM.visible = spraying;
  if (spraying) {
    const col = new T.Color(g.ph === 'step2' ? C.t4 : C.t1), steam = new T.Color('#eef2f5');
    for (let i = 0; i < NSP; i++) {
      const s = SPR[i]; if (S.play) s.u = (s.u + dt * 1.6) % 1; const tr = TRUCKS[s.side], a = tr.userData.nozzleP.getWorldPosition(new T.Vector3()), b = tr.userData.tgt;
      const q = a.clone().lerp(b, s.u); q.y += Math.sin(s.u * Math.PI) * 1.2; q.x += s.j[0] * s.u * 1.1; q.z += s.j[2] * s.u * 1.1; q.y += s.j[1] * s.u * 0.6;
      const dir = b.clone().sub(a); dir.y += Math.cos(s.u * Math.PI) * 1.2 * Math.PI; dir.normalize();
      _q.setFromUnitVectors(XA, dir); _s.set(0.22, 0.03, 0.03).multiplyScalar(0.8 + s.u * 0.6); _m4.compose(q, _q, _s); sprayIM.setMatrixAt(i, _m4); sprayIM.setColorAt(i, col);
    }
    sprayIM.instanceMatrix.needsUpdate = true; sprayIM.instanceColor.needsUpdate = true;
  }
  const hotSteam = spraying && g.ph === 'step1';
  STEAM.forEach(st => {
    st.sp.visible = hotSteam; if (!hotSteam) return; if (S.play) st.u = (st.u + dt * 0.35) % 1;
    const b = TRUCKS[st.side].userData.tgt; st.sp.position.set(b.x + st.j[0] * 4, b.y + 0.3 + st.u * 4.5, b.z + st.j[2] * 4);
    const sc = 1.6 + st.u * 3.5; st.sp.scale.set(sc, sc * 0.8, 1); st.sp.material.opacity = 0.55 * Math.sin(Math.PI * st.u);
  });
  // Niederschlag
  const wx = S.wx, rain = wx === 'fzra' || wx === 'fzdz', fall = wx === 'msn' ? 1 : wx === 'lsn' ? 0.5 : rain ? 1 : 0;
  snowP.visible = fall > 0; snowPM.size = rain ? 0.07 : 0.16; snowPM.color.set(rain ? '#bcd6f0' : '#ffffff');
  if (snowP.visible && S.play) {
    const v = rain ? 14 : 2.2, a = snowPts.attributes.position.array, n = Math.round(NSN * fall);
    snowPts.setDrawRange(0, n);
    for (let i = 0; i < n; i++) { a[i * 3 + 1] -= v * dt; a[i * 3] += Math.sin(i + performance.now() / 900) * dt * (rain ? 0 : 0.4); if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 40; }
    snowPts.attributes.position.needsUpdate = true;
  }
  snowP.position.set(GPLANE.position.x * 0.98, 0, 0);
  scene.fog = S.mode === 'gnd' ? gFog : null; gFog.near = wx === 'fzfg' ? 30 : 140; gFog.far = wx === 'fzfg' ? 260 : 1100;
}
const gFog = new T.Fog(0xc9d1da, 140, 1100);
themeHooks.push(d => { gFog.color.set(d ? '#1c2534' : '#c9d1da'); padLight.intensity = d ? 1.6 : 0; LAMPS.forEach(l => l.material.color.set(d ? '#ffe2a8' : '#cfd6de')); gMat.color.set(d ? '#7d858f' : '#c9cfd6'); snowField.material.color.set(d ? '#9aa6b5' : '#e9eef3'); });
label('Contaminated wing', 'snow must be removed', '#5a6b80', () => acW(EW[-1].pt(11, 0.5, 1)).add(V(0, 0.4, 0)), () => S.mode === 'gnd' && gLast && gLast.ph === 'before' && S.wx !== 'frost', 1);
label('Frost on the wing', 'even thin frost must go', '#5a6b80', () => acW(EW[-1].pt(11, 0.5, 1)).add(V(0, 0.3, 0)), () => S.mode === 'gnd' && gLast && gLast.ph === 'before' && S.wx === 'frost', 1);
label('Type I', 'heated, orange: de-icing', '#f08a24', () => TRUCKS[0].userData.nozzleP.getWorldPosition(new T.Vector3()).add(V(0, 1, 0)), () => S.mode === 'gnd' && gLast && gLast.ph === 'step1', 1);
label('Type IV', 'thickened, green: anti-icing', '#2fa84f', () => TRUCKS[0].userData.nozzleP.getWorldPosition(new T.Vector3()).add(V(0, 1, 0)), () => S.mode === 'gnd' && gLast && gLast.ph === 'step2', 1);
label('Fluid failing', 'snow no longer absorbed', '#e0364b', () => acW(EW[-1].pt(10, 0.4, 1)).add(V(0, 0.4, 0)), () => S.mode === 'gnd' && gLast && reMat.opacity > 0.3 && gLast.ph !== 'takeoff', 1);
label('Fluid flows off', 'before rotation', '#2fa84f', () => acW(EW[-1].pt(10, 0.9, 1)).add(V(0, 0.3, 0)), () => S.mode === 'gnd' && gLast && gLast.ph === 'takeoff' && takeoffAt(gLast.u).kt > 50 && takeoffAt(gLast.u).kt < 125, 1);
label('Holding point', '', '#f2c21a', () => V(RWY0 - 14, 0.5, 12), () => S.mode === 'gnd' && gLast && (gLast.ph === 'wait' || gLast.ph === 'check'), 4);
