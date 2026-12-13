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
const padLight = new T.PointLight(0xffe2b0, 0, 160, 1.6); padLight.position.set(0, 26, 0); GG.add(padLight);

/* ---------- Schnee auf den Flügeln, Flüssigkeit darüber (in Stücken entlang der Spannweite) ---------- */
const NCH = 14, CHS = [];
const snowM = M.snow, frostM2 = new T.MeshStandardMaterial({ color: lin('#f4f8fc'), roughness: 0.75, transparent: true, opacity: 0.85, emissive: lin('#506072'), emissiveIntensity: 0.25 });
const reMat = new T.MeshStandardMaterial({ color: lin('#fbfdff'), roughness: 0.95, transparent: true, opacity: 0, emissive: lin('#46566a'), emissiveIntensity: 0.22, depthWrite: false });
const nzS = noise1(71);
function snowPatch(SS, s0, s1, th, nsn) {
  const ns = 4, nf = 12, pos = [], idx = [];
  for (let j = 0; j <= ns; j++) for (let i = 0; i <= nf; i++) {
    const s = lerp(s0, s1, j / ns), f = lerp(0.02, 0.92, i / nf), p = SS.pt(s, f, 1), n = p.clone().sub(wm(SS, s, clamp(f, 0.03, 0.97))).normalize();
    const edge = smooth(f, 0.02, 0.09) * (1 - smooth(f, 0.82, 0.92));
    p.addScaledVector(n, 0.004 + th * edge * (0.75 + 0.5 * (nzS(s * 3 + f * 11 + nsn) * 0.5 + 0.5))); pos.push(p.x, p.y, p.z);
  }
  for (let j = 0; j < ns; j++) for (let i = 0; i < nf; i++) { const a = j * (nf + 1) + i, b = a + 1, c = a + nf + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const WSNOW = group(E195.ROOT); WSNOW.visible = false;
for (const sd of [1, -1]) for (let k = 0; k < NCH; k++) {
  const s0 = lerp(1.4, 17.2, k / NCH), s1 = lerp(1.4, 17.2, (k + 1) / NCH);
  const snow = mesh(snowPatch(EW[sd], s0, s1, 0.045, k * 7 + sd), snowM, WSNOW), frost = mesh(snowPatch(EW[sd], s0, s1, 0.003, 0), frostM2, WSNOW);
  const fl1 = mesh(snowPatch(EW[sd], s0, s1, 0.006, 0), M.t1, WSNOW), fl4 = mesh(snowPatch(EW[sd], s0, s1, 0.009, 0), M.t4, WSNOW), re = mesh(snowPatch(EW[sd], s0, s1, 0.02, k * 3 - sd), reMat, WSNOW);
  CHS.push({ sd, k, u: (k + 0.5) / NCH, snow, frost, fl1, fl4, re, s: (s0 + s1) / 2 });
}
// Höhenleitwerk: ebenfalls Schnee (ein Stück je Seite), wird mit dem letzten Flügelstück behandelt
for (const sd of [1, -1]) { const snow = mesh(snowPatch(EH[sd], 0.3, 4.8, 0.035, 9), snowM, WSNOW), frost = mesh(snowPatch(EH[sd], 0.3, 4.8, 0.003, 0), frostM2, WSNOW), fl1 = mesh(snowPatch(EH[sd], 0.3, 4.8, 0.006, 0), M.t1, WSNOW), fl4 = mesh(snowPatch(EH[sd], 0.3, 4.8, 0.009, 0), M.t4, WSNOW), re = mesh(snowPatch(EH[sd], 0.3, 4.8, 0.015, 5), reMat, WSNOW); CHS.push({ sd, k: -1, u: 1.02, snow, frost, fl1, fl4, re, tail: true }); }

/* ---------- Enteisungsfahrzeuge ---------- */
function makeTruck(col) {
  const g = new T.Group(), body = mStd(col, { roughness: 0.45, metalness: 0.2 });
  mesh(new T.BoxGeometry(9, 1.0, 2.5), M.dark, g, [0, 1.0, 0]);
  mesh(new T.BoxGeometry(2.4, 2.3, 2.5), body, g, [3.6, 2.4, 0]);
  mesh(new T.BoxGeometry(2.3, 0.9, 2.52), M.glass, g, [3.75, 2.95, 0]);
  const tank = mesh(new T.CylinderGeometry(1.15, 1.15, 5.2, 24), body, g, [-1.2, 2.6, 0]); tank.rotation.z = Math.PI / 2;
  for (const x of [-3.2, -1.7, 3.4]) for (const z of [-1.15, 1.15]) { const w = mesh(new T.CylinderGeometry(0.55, 0.55, 0.4, 18), M.rubber, g, [x, 0.55, z]); w.rotation.x = Math.PI / 2; }
  const turret = group(g, [-2.6, 3.8, 0]); mesh(new T.CylinderGeometry(0.6, 0.7, 0.5, 18), M.dark, turret);
  const boom1 = group(turret, [0, 0.2, 0]); mesh(new T.BoxGeometry(0.45, 0.45, 9), M.yellow, boom1, [0, 0, 4.5]);
  const boom2 = group(boom1, [0, 0, 9]); mesh(new T.BoxGeometry(0.35, 0.35, 6), M.yellow, boom2, [0, 0, 3]);
  const basket = group(boom2, [0, 0, 6]); mesh(new T.BoxGeometry(1.3, 1.1, 1.3), mStd('#e6e9ee', { roughness: 0.5 }), basket, [0, -0.3, 0.5]);
  const op = mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(0.25, 0.6, 4, 8) : new T.CylinderGeometry(0.25, 0.25, 1, 8), mStd('#f28c28', { roughness: 0.6 }), basket, [0, 0.35, 0.5]);
  const nozzleP = group(basket, [0, 0.4, 1.3]);
  g.userData = { turret, boom1, boom2, basket, nozzleP }; return g;
}
const TRUCKS = [makeTruck('#e8edf3'), makeTruck('#e8edf3')]; TRUCKS.forEach(t => GG.add(t));
// Sprühstrahl: Teilchen vom Korb zum Flügel; heisse Flüssigkeit (Typ I) dampft
const NSP = 600, sprayIM = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), NSP);
sprayIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NSP * 3).fill(1), 3); sprayIM.frustumCulled = false; GG.add(sprayIM);
const SPR = []; { const r = rng(17); for (let i = 0; i < NSP; i++) SPR.push({ u: r(), j: [r() - 0.5, r() - 0.5, r() - 0.5], side: i % 2, steam: r() < 0.25 }); }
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
      const q = a.clone().lerp(b, s.u); q.y += Math.sin(s.u * Math.PI) * 1.2; q.x += s.j[0] * s.u * 1.6; q.z += s.j[2] * s.u * 1.6; q.y += s.j[1] * s.u * 0.6;
      const isSteam = s.steam && g.ph === 'step1';
      if (isSteam) { q.y += s.u * 2.5; }
      _s.setScalar(isSteam ? 0.25 + s.u * 0.5 : 0.07); _m4.compose(q, _q.identity(), _s); sprayIM.setMatrixAt(i, _m4); sprayIM.setColorAt(i, isSteam ? steam : col);
    }
    sprayIM.instanceMatrix.needsUpdate = true; sprayIM.instanceColor.needsUpdate = true;
  }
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
