// Eis auf einfachen Körpern (ohne Farbwerte je Ecke, sonst schwarz)
const RIME_P = M.rime.clone(); RIME_P.vertexColors = false; const MIXED_P = M.mixed.clone(); MIXED_P.vertexColors = false;
// Teil «Protection»: Flügel-Enteisung mit Heissluft (Piccolo-Rohr in den Vorflügeln), Triebwerkseinlauf, elektrische
// Heizung mit Eiswarngerät, Gummimatten (Boots) am Turboprop-Flügelschnitt und Vergaservereisung am Kolbenmotor.

/* ---------- Abläufe (Zeit in Sekunden, gerafft) ---------- */
const PROT_T = { wing: 24, engine: 24, elec: 24, boots: 24, carb: 30 };
const PROT_INFO = {
  wing: { h: 'Leading edge temperature and ice', sw: ['Wing anti-ice', 'Hot bleed air to the slats'], cap: on => on ? 'Anti-icing: the slats are kept warm before any ice can form. Bleed air costs thrust and fuel.' : 'Switched off: supercooled drops freeze on the slats. Anti-ice is meant to be on before ice forms, not to remove a thick layer.' },
  engine: { h: 'Inlet lip temperature and ice', sw: ['Engine anti-ice', 'Hot bleed air to the inlet lip'], cap: on => on ? 'The inlet lip is always protected by anti-icing: ice must never break off in front of the fan.' : 'Switched off: ice grows on the lip, breaks off and is swallowed by the engine: damage, vibration, even flameout.' },
  elec: { h: 'Ice detector and airspeed', sw: ['Windshield and probe heat', 'Electric heating elements'], cap: on => on ? 'The detector probe vibrates; ice makes it heavier and its frequency falls. At the threshold it signals ICE, heats itself free and starts again.' : 'Probe heat off: the pitot tube ices up and the airspeed becomes unreliable. The windshield frosts over.' },
  boots: { h: 'Boot pressure and ice', sw: ['De-ice boots', 'Inflate in cycles'], cap: on => on ? 'De-icing: the ice is allowed to form, then the tubes inflate, crack it and the airflow carries it away. Between cycles suction holds the boots flat.' : 'Boots not used: the ice keeps growing on the leading edge.' },
  carb: { h: 'Engine rpm and carburettor ice', sw: ['Carburettor heat', 'Used when the rpm drops'], cap: on => on ? 'Carb heat on: the rpm first drops (warm air is less dense, water from melting ice), then rises as the ice melts. Off again: the rpm returns to normal.' : 'No carb heat: the ice closes the venturi, the mixture becomes rich and the rpm keeps falling until the engine may stop.' },
};
let PRUN = null, prKey = '';
function protRun() {
  const k = S.prot + S.on; if (k === prKey) return PRUN; prKey = k;
  const T = PROT_T[S.prot], on = S.on, R = [], ev = [];
  for (let t = 0; t <= T + 1e-9; t += 0.1) {
    let a = 0, b = 0, x = {};
    if (S.prot === 'wing' || S.prot === 'engine') {
      const tOn = 2; a = on ? 3 + (S.prot === 'wing' ? 32 : 70) * smooth(t, tOn, tOn + 5) : 3 - 6 * smooth(t, 0, 4);
      b = on ? 0 : 1.1 * Math.max(0, t - 2);
      if (S.prot === 'engine' && !on && t > 16) b = Math.max(0, 1.1 * (t - 16) - 2);
      x.ice = b;
    } else if (S.prot === 'elec') {
      // Eiswarngerät: Frequenz sinkt mit dem Eis; bei der Schwelle heizt es sich frei
      const cyc = 6.5, u = t < 2 ? 0 : ((t - 2) % cyc) / cyc; a = t < 2 ? 100 : (u < 0.85 ? 100 - 1.0 * (u / 0.85) : 99 + (u - 0.85) / 0.15); b = on ? 250 : 250 - 250 * smooth(t, 13, 19); x.det = t >= 2 && u >= 0.85;
    } else if (S.prot === 'boots') {
      const cyc = 10, u = t % cyc, inf = on && t > 5 ? (u >= 8.6 && u < 9.8 ? 1 : 0) : 0; a = inf ? 18 : (on ? -3 : 0);
      b = on ? (u < 8.6 ? 1.0 * u : u < 9.8 ? 1.0 * 8.6 * (1 - smooth(u, 8.6, 9.2)) : 0) : 1.0 * t; if (on && t < 5) b = t;
      if (on && t >= 5 && t < 8.6) b = t; // erster Zyklus: Eis wächst bis zum ersten Aufblasen
      x.inf = inf;
    } else {
      // Vergaser: 2300 U/min, Eis wächst; ab 12 s Vorwärmung (wenn eingeschaltet)
      const ice = on ? (t < 12 ? t / 12 : t < 13.5 ? 1 : Math.max(0, 1 - (t - 13.5) / 5)) : Math.min(1.6, t / 12); b = ice;
      a = 2300 - 160 * Math.min(ice, 1) - (ice > 1 ? 450 * (ice - 1) : 0);
      if (on && t >= 12 && t < 26) a -= 90 * smooth(t, 12, 13) - 30 * smooth(t, 18, 22) + (t < 17 ? 25 * Math.sin(t * 9) * smooth(t, 12.5, 13.5) * (1 - smooth(t, 15, 17)) : 0);
      if (!on && t > 20) a += 30 * Math.sin(t * 11);
      x.heat = on && t >= 12 && t < 26;
    }
    R.push({ t, a, b, x });
  }
  const E = {
    wing: on ? [[0, 'Entering cloud, TAT +3 °C', 'Icing conditions: TAT 10 °C or colder with visible moisture.'], [2, 'Wing anti-ice on', 'The valve opens: hot bleed air flows into the piccolo tube in the slats.'], [6, 'Leading edge hot', 'Drops that hit the slats cannot freeze: they evaporate or run back.']]
      : [[0, 'Entering cloud, TAT +3 °C', 'Icing conditions, but the wing anti-ice stays off.'], [3, 'Ice builds on the slats', 'Supercooled drops freeze where they hit.'], [12, 'ICE DETECTED', 'The detector warns. The ice already raises the stall speed.']],
    engine: on ? [[0, 'Entering cloud', ''], [2, 'Engine anti-ice on', 'Hot air from the high-pressure compressor flows round the inlet lip and leaves through a grille.'], [7, 'Lip hot', 'No ice can form in front of the fan.']]
      : [[0, 'Entering cloud', 'Engine anti-ice stays off.'], [3, 'Ice on the inlet lip', 'It grows into the airflow in front of the fan.'], [16, 'Ice breaks off', 'The pieces are swallowed: fan damage, vibration, even flameout.']],
    elec: on ? [[0, 'Probes and windshield heated', 'Pitot, static, angle-of-attack vane and TAT probe are heated electrically.'], [2, 'Entering icing conditions', 'The detector probe starts to collect ice.'], [7.5, 'ICE detected', 'Frequency at the threshold: signal, probe heats itself free.'], [14, 'Next cycle', 'Fast cycling means heavy icing.']]
      : [[0, 'Probe heat off', ''], [2, 'Entering icing conditions', ''], [13, 'Pitot tube blocked', 'With the drain hole also blocked the airspeed acts like an altimeter; with it open it falls towards zero.'], [19, 'Airspeed unreliable', 'The windshield is frosted over.']],
    boots: on ? [[0, 'Ice builds on the boots', 'De-icing allows a thin layer to form first.'], [8.6, 'Boots inflate', 'The tubes swell, the ice cracks and blows away.'], [9.8, 'Suction holds them flat', 'The aerofoil keeps its shape until the next cycle.'], [18.6, 'Next cycle', '']]
      : [[0, 'Ice builds on the boots', 'The boots are not used.'], [12, 'Ice keeps growing', 'Lift falls, drag and stall speed rise.']],
    carb: on ? [[0, 'Cruise 2,300 rpm, OAT +12 °C, dew point +10 °C', 'Humid air: carb icing likely even in clear air.'], [4, 'Ice in the venturi', 'Fuel evaporation and the pressure drop cool the air by up to 30 °C.'], [12, 'Carb heat on', 'The rpm drops first: warm air is less dense, melting ice gives water.'], [18, 'Ice melts, rpm rises', 'Proof that there was ice.'], [26, 'Carb heat off', 'Back to cold air: the rpm returns to 2,300.']]
      : [[0, 'Cruise 2,300 rpm, OAT +12 °C, dew point +10 °C', ''], [4, 'Ice in the venturi', 'Fixed-pitch propeller: the first sign is a slow drop in rpm.'], [16, 'Rpm keeps falling', 'The engine runs rough.'], [24, 'Engine about to stop', 'Carb heat must be used early and fully.']],
  }[S.prot];
  PRUN = { T, R, ev: E.map(([t, b, s]) => ({ t, b, s })) }; return PRUN;
}
const prAt = t => PRUN.R[clamp(Math.round(t / 0.1), 0, PRUN.R.length - 1)];

/* ---------- Werkstoffe zum Durchsehen ---------- */
const _ghost = new WeakMap();
function ghostMat(m, op) { const g = m.clone(); g.transparent = true; g.opacity = op; g.depthWrite = false; g.side = T.DoubleSide; return g; }
function setGhost(meshes, on, op) { meshes.forEach(o => { if (!_ghost.has(o)) _ghost.set(o, { m: o.material, g: Array.isArray(o.material) ? o.material.map(x => ghostMat(x, op)) : ghostMat(o.material, op) }); const e = _ghost.get(o); o.material = on ? e.g : e.m; }); dirty = true; }
// Aufgeschnitten: Schnittebene (im Rumpf-Rahmen) wird in Weltkoordinaten umgerechnet; Innenseiten sichtbar
const _cut = new WeakMap();
function cutMat(m, pl) { const g = m.clone(); g.clippingPlanes = Array.isArray(pl) ? pl : [pl]; g.clipIntersection = Array.isArray(pl); g.clipShadows = true; g.side = T.DoubleSide; return g; }
function setCut(meshes, on, pl) { meshes.forEach(o => { if (!_cut.has(o) && !on) return; if (!_cut.has(o)) _cut.set(o, { m: o.material, c: Array.isArray(o.material) ? o.material.map(x => cutMat(x, pl)) : cutMat(o.material, pl) }); const e = _cut.get(o); o.material = on ? e.c : e.m; }); dirty = true; }
const CUT_ENG = new T.Plane(), CUT_SLAT = new T.Plane(), CUT_ENG_L = new T.Plane(), CUT_SLAT_L = new T.Plane();
// Vorflügel: nur ein Fenster (Oberseite weg zwischen zwei Spannweiten-Stationen), sonst bleibt der Flügel ganz
const CUT_S0 = new T.Plane(), CUT_S1 = new T.Plane(), CUT_S0_L = new T.Plane(), CUT_S1_L = new T.Plane(), CUT_WIN = [CUT_SLAT, CUT_S0, CUT_S1];
function cutPlanes() { A321.ROOT.updateMatrixWorld(true); const mw = A321.ROOT.matrixWorld; CUT_ENG.copy(CUT_ENG_L).applyMatrix4(mw); CUT_SLAT.copy(CUT_SLAT_L).applyMatrix4(mw); CUT_S0.copy(CUT_S0_L).applyMatrix4(mw); CUT_S1.copy(CUT_S1_L).applyMatrix4(mw); }
const SLATS_L = A321.slatMeshes[-1];
const NAC_L = []; { // Gondel und Einlauflippe des linken Triebwerks (Schalen: gross in Höhe und Breite)
  A321.ROOT.updateMatrixWorld(true); const xl = A321.OX - A321.XL, zl = -A321.ZE, inv = new T.Matrix4().copy(A321.ROOT.matrixWorld).invert();
  A321.ROOT.traverse(o => { if (!o.isMesh || !o.visible) return; const b = new T.Box3().setFromObject(o).applyMatrix4(inv), c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3());
    if (Math.abs(c.z - zl) < 0.6 && c.x > xl - 5.5 && c.x < xl + 0.6 && Math.abs(c.y - A321.YE) < 0.8 && sz.y > 1.2 && sz.z > 1.0 && sz.y < 3.2) NAC_L.push(o); }); }

/* ---------- Flügel: Piccolo-Rohr und Heissluft ---------- */
const GW = group(A321.ROOT); GW.visible = false;
{ // Vorflügel: Oberseite weggeschnitten (Ebene entlang der Spannweite knapp über dem Rohr), Triebwerk: äussere Hälfte weg
  const A = wm(EW[-1], 9, 0.045), B = wm(EW[-1], 15.5, 0.045), n = B.clone().sub(A).cross(V(1, 0, 0)).normalize(); if (n.y > 0) n.negate();
  CUT_SLAT_L.setFromNormalAndCoplanarPoint(n, A.clone().add(V(0, 0.05, 0)));
  const d = B.clone().sub(A).normalize(); // nach aussen
  CUT_S0_L.setFromNormalAndCoplanarPoint(d.clone().negate(), wm(EW[-1], 10.3, 0.045)); CUT_S1_L.setFromNormalAndCoplanarPoint(d, wm(EW[-1], 14.6, 0.045));
  CUT_ENG_L.setFromNormalAndCoplanarPoint(V(0, 0, 1), V(0, 0, -A321.ZE));
}
const PIC = []; for (let s = 8.8; s <= 16.1; s += 0.35) PIC.push(wm(EW[-1], s, 0.045));
const picPipe = pipe(PIC.map(p => [p.x, p.y, p.z]), 0.035, M.copper, GW);
const VLV = wm(EW[-1], 7.4, 0.045);                     // Enteisungsventil im Flügel, vor den geheizten Vorflügeln 3 bis 5
const duct = pipe([[A321.OX - A321.DIM.eng.x - 2.2, A321.YE + 0.6, -A321.ZE], [A321.OX - A321.DIM.eng.x - 3.0, A321.YE + 1.05, -A321.ZE], wm(EW[-1], A321.ZE, 0.045).toArray(), VLV.toArray(), wm(EW[-1], 8.8, 0.045).toArray()], 0.06, M.steel, GW);
const valveW = mesh(new T.CylinderGeometry(0.11, 0.11, 0.2, 20), M.green, GW, VLV.toArray());
const hotIM = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), 420); hotIM.frustumCulled = false; hotIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(420 * 3).fill(1), 3);
A321.ROOT.add(hotIM); hotIM.visible = false;
const HOTP = []; { const r = rng(57); for (let i = 0; i < 420; i++) HOTP.push({ s: 10.4 + r() * 4.1, u: r(), up: r() < 0.55, sp: 0.6 + r() * 0.5 }); }
const cHot = new T.Color('#ff5a1f'), cWarm2 = new T.Color('#ffc233');
function wingHotPlace(dt, on) {
  hotIM.visible = on && S.flow; if (!hotIM.visible) return;
  for (let i = 0; i < HOTP.length; i++) {
    const h = HOTP[i]; if (S.play) h.u = (h.u + dt * 0.45 * h.sp) % 1;
    const tube = wm(EW[-1], h.s, 0.045), nose = EW[-1].pt(h.s, 0.004, 1).lerp(EW[-1].pt(h.s, 0.004, 0), 0.5);
    let p; const mid = wm(EW[-1], h.s, 0.3);
    if (h.u < 0.3) p = tube.clone().lerp(nose, h.u / 0.3);
    else { const f = 0.006 + (h.u - 0.3) / 0.7 * 0.12, q = EW[-1].pt(h.s, f, h.up ? 1 : 0); p = q.addScaledVector(mid.clone().sub(q).normalize(), 0.035); }
    _s.setScalar(0.013); _m4.compose(p, _q.identity(), _s); hotIM.setMatrixAt(i, _m4); _c.copy(cHot).lerp(cWarm2, smooth(h.u, 0.3, 1)); hotIM.setColorAt(i, _c);
  }
  hotIM.instanceMatrix.needsUpdate = true; hotIM.instanceColor.needsUpdate = true;
}
// warme Haut an der Vorderkante (Leuchten nach Temperatur)
const glowMat = new T.MeshBasicMaterial({ color: lin('#ff6a2a'), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, clippingPlanes: CUT_WIN, clipIntersection: true });
const glowW = [mesh(surfPatch(EW[-1], 8.75, 16.15, 0.0, 0.07, 1, 0.012, 30, 5), glowMat, GW), mesh(surfPatch(EW[-1], 8.75, 16.15, 0.0, 0.07, 0, 0.012, 30, 5), glowMat, GW)];

/* ---------- Triebwerkseinlauf: Ringkanal (D-duct) mit Heissluft ---------- */
const GE = group(A321.ROOT); GE.visible = false;
const XLIP = A321.OX - A321.XL, ZL = -A321.ZE, YLIP = A321.YE;
const ringE = mesh(new T.TorusGeometry(0.985, 0.05, 12, 80), M.copper, GE, [XLIP - 0.08, YLIP, ZL]); ringE.rotation.y = Math.PI / 2;
const supE = pipe([[XLIP - 0.08, YLIP + 0.96, ZL], [XLIP - 0.5, YLIP + 0.93, ZL], [XLIP - 2.3, YLIP + 0.82, ZL], [XLIP - 2.6, YLIP + 0.52, ZL], [XLIP - 2.75, YLIP + 0.42, ZL]], 0.045, M.copper, GE);
const valveE = mesh(new T.CylinderGeometry(0.08, 0.08, 0.16, 18), M.green, GE, [XLIP - 1.6, YLIP + 0.86, ZL]);
const grille = mesh(new T.BoxGeometry(0.35, 0.04, 0.22), M.dark, GE, [XLIP - 0.45, YLIP - 1.06, ZL]);
const hotE = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), 260); hotE.frustumCulled = false; hotE.instanceColor = new T.InstancedBufferAttribute(new Float32Array(260 * 3).fill(1), 3); GE.add(hotE);
const HOTE = []; { const r = rng(61); for (let i = 0; i < 260; i++) HOTE.push({ u: r(), dir: r() < 0.5 ? 1 : -1, sp: 0.7 + r() * 0.5, j: r() }); }
const supCurve = supE.userData.curve;
function engHotPlace(dt, on) {
  hotE.visible = on && S.flow; if (!hotE.visible) return;
  for (let i = 0; i < HOTE.length; i++) {
    const h = HOTE[i]; if (S.play) h.u = (h.u + dt * 0.3 * h.sp) % 1; let p;
    if (h.u < 0.35) p = supCurve.getPointAt(1 - h.u / 0.35);
    else if (h.u < 0.9) { const a = Math.PI / 2 + h.dir * (h.u - 0.35) / 0.55 * Math.PI; p = V(XLIP - 0.08, YLIP + Math.sin(a) * 0.985, ZL + Math.cos(a) * 0.985 * (1)); p.y += (h.j - 0.5) * 0.04; }
    else { const u = (h.u - 0.9) / 0.1; p = V(XLIP - 0.08 - u * 0.37, YLIP - 0.985 - u * 0.1, ZL + (h.j - 0.5) * 0.15); }
    _s.setScalar(0.026); _m4.compose(p, _q.identity(), _s); hotE.setMatrixAt(i, _m4); _c.copy(cHot).lerp(cWarm2, smooth(h.u, 0.35, 1)); hotE.setColorAt(i, _c);
  }
  hotE.instanceMatrix.needsUpdate = true; hotE.instanceColor.needsUpdate = true;
}
const glowMatE = glowMat.clone(); glowMatE.clippingPlanes = [CUT_ENG];
const lipGlow = mesh(new T.TorusGeometry(1.005, 0.06, 10, 80), glowMatE, GE, [XLIP + 0.01, YLIP, ZL]); lipGlow.rotation.y = Math.PI / 2;
// abgebrochene Eisstücke fliegen in den Fan
const chunkGeo = new T.DodecahedronGeometry(1, 0);
const chunkE = new T.InstancedMesh(chunkGeo, RIME_P, 40); chunkE.frustumCulled = false; GE.add(chunkE);
const CHE = []; { const r = rng(91); for (let i = 0; i < 40; i++) CHE.push({ a: r() * TAU, d: r() * 0.6, s: 0.03 + r() * 0.05, sp: r() }); }
const lipIceM = mesh(new T.TorusGeometry(1.0, 0.04, 10, 64), RIME_P, GE, [XLIP + 0.04, YLIP, ZL]); lipIceM.rotation.y = Math.PI / 2;

/* ---------- elektrische Heizung: Fenster, Sonden, Eiswarngerät ---------- */
const GL = group(A321.ROOT); GL.visible = false;
const WS = []; A321.ROOT.traverse(o => { if (o.isMesh && o.userData && o.userData.pid === 'cockpitfenster') WS.push(o); });
const WS_C = V(0, 0, 0); // wird nach den Sonden gesetzt: Mitte der linken Frontscheibe
const wsHeatMat = new T.MeshBasicMaterial({ color: lin('#ffb347'), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
const wsFrostMat = new T.MeshStandardMaterial({ color: lin('#f4f8fc'), roughness: 0.9, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, emissive: lin('#6d7f93'), emissiveIntensity: 0.25 });
const wsOver = WS.map(o => { const a = new T.Mesh(o.geometry, wsHeatMat), b = new T.Mesh(o.geometry, wsFrostMat); [a, b].forEach((m, i) => { m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale).multiplyScalar(1 + 0.0015 * (i + 1)); o.parent.add(m); m.visible = false; }); return [a, b]; });
// Sonden: Lage auf der linken Rumpfseite per Strahl gesucht
const ray = new T.Raycaster();
function skinPoint(X, y) {
  A321.ROOT.updateMatrixWorld(true); const o = acW(V(A321.OX - X, y, -6)), d = acW(V(A321.OX - X, y, 0)).sub(o).normalize();
  ray.set(o, d); const h = ray.intersectObject(A321.G.skin, true)[0]; if (!h) return V(A321.OX - X, y, -1.4);
  return A321.ROOT.worldToLocal(h.point.clone());
}
const heatTip = new T.MeshStandardMaterial({ color: lin('#c9ced4'), metalness: 0.9, roughness: 0.3, emissive: lin('#ff5a1f'), emissiveIntensity: 0 });
const PROBES = {};
// Sonden aus Dejans A321neo (Luftdatensonden «adp», TAT-Sonde, Eiswarngeräte «iced»): nur die linke Seite, Mittelpunkt im Rumpf-Rahmen
function pidMeshes(pid) { const L = []; A321.ROOT.updateMatrixWorld(true); A321.ROOT.traverse(o => { if (o.isMesh && o.userData && o.userData.pid === pid) { const bb = new T.Box3().setFromObject(o), c = A321.ROOT.worldToLocal(bb.getCenter(new T.Vector3())); const mx = A321.ROOT.worldToLocal(bb.max.clone()); L.push({ o, c, mx }); } }); return L; }
{
  const g = (k, p, build) => { const grp = group(GL); grp.position.copy(p); build(grp); PROBES[k] = { grp, p }; };
  const adp = pidMeshes('adp'), tat = pidMeshes('tat'), ice = pidMeshes('iced');
  // die verchromten Rohre sind die Pitotrohre: sie werden geheizt
  const tubes = adp.filter(a => a.o.material === A321.M.chrome || (a.mx.x - a.c.x) > 0.06);
  tubes.forEach(a => { a.o.material = heatTip; });
  tat.forEach(a => { a.o.material = heatTip; }); ice.forEach(a => { a.o.material = heatTip; });
  const left = L => L.filter(a => a.c.z < 0).sort((u, v) => v.c.y - u.c.y);
  const tp = left(tubes)[0] || left(adp)[0] || { c: V(A321.OX - 1.5, 1.0, -1.2), mx: V(A321.OX - 1.3, 1, -1.2) };
  g('pitot', V(tp.mx.x, tp.c.y, tp.c.z), gr => { mesh(new T.SphereGeometry(0.03, 10, 8), RIME_P, gr).name = 'ice'; });
  const tt = left(tat)[0] || { c: V(A321.OX - 2.9, 0.3, -1.3) };
  g('tat', tt.c, gr => { });
  const ic = left(ice)[0] || { c: V(A321.OX - 2.2, 0.7, -1.3) };
  g('det', ic.c, gr => { mesh(new T.CylinderGeometry(0.03, 0.03, 0.016, 12), RIME_P, gr, [0, 0, -0.035]).name = 'ice'; gr.children[0].rotation.x = Math.PI / 2; });
  PROBES.det.probe = ic.o || mesh(new T.CylinderGeometry(0.018, 0.018, 0.07, 8), heatTip, PROBES.det.grp);
  WS_C.copy(A321.probes.ws);
  const ap = A321.probes.aoa.clone();
  g('aoa', ap, gr => { const v = mesh(new T.BoxGeometry(0.16, 0.08, 0.012), heatTip, gr, [-0.04, 0, -0.03]); v.name = 'vane'; mesh(new T.CylinderGeometry(0.05, 0.05, 0.015, 16), M.dark, gr, [0, 0, -0.005]).rotation.x = Math.PI / 2; });
}
// Pitot-Eis ein- und ausblenden
const probeIce = k => PROBES[k].grp.getObjectByName('ice');

/* ---------- Gummimatten am Turboprop-Flügelschnitt (Teil der Szene «Ice») ---------- */
const BOOT_N = 5;
const bootMat = mStd('#16181b', { roughness: 0.55, metalness: 0 });
const bootMesh = mesh(new T.BufferGeometry(), bootMat, GI); bootMesh.visible = false;
const bootInfl = new Array(BOOT_N).fill(0);
function bootGeo() {
  const n = 120, pos = [], idx = [], zs = SPN / 2 - 0.05;
  const s0 = PROT[0], s1 = PROT[1];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= n; i++) {
    const s = lerp(s0, s1, i / n), p = foilAt(s), u = (s - s0) / (s1 - s0) * BOOT_N, k = Math.min(BOOT_N - 1, Math.floor(u)), w = Math.sin((u - k) * Math.PI);
    const off = 0.0035 + bootInfl[k] * 0.022 * Math.pow(Math.max(0, w), 0.8) - (1 - bootInfl[k]) * 0.0005;
    pos.push(PX(p.x) + p.nx * off, PY(p.y) + p.ny * off, j ? zs : -zs);
  }
  for (let i = 0; i < n; i++) { const a = i, b = i + 1, c = n + 1 + i, d = n + 2 + i; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let bootKey = '';
function bootUpdate() { const k = bootInfl.map(v => v.toFixed(2)).join(); if (k === bootKey) return; bootKey = k; bootMesh.geometry.dispose(); bootMesh.geometry = bootGeo(); dirty = true; }
const bootChunks = new T.InstancedMesh(chunkGeo, MIXED_P, 160); bootChunks.frustumCulled = false; GI.add(bootChunks); bootChunks.visible = false;
const BCH = []; { const r = rng(101); for (let i = 0; i < 160; i++) BCH.push({ s: lerp(PROT[0] + 0.005, PROT[1] - 0.003, r()), z: (r() * 2 - 1) * (SPN / 2 - 0.1), v: 0.6 + r() * 1.4, a: r() * TAU, sc: 0.6 + r() * 0.8, up: r() }); }
let BDROP = null;
function bootIce(mm) {
  if (!BDROP) BDROP = droplets(25, 90, CH, AOA, 41);
  const keep = DROP; DROP = BDROP;
  const key = 'boot|' + Math.round(mm * 4);
  if (iceMeshI !== key) { iceMeshI = key; iceMesh.visible = mm > 0.2; if (iceMesh.visible) { iceMesh.geometry.dispose(); iceMesh.geometry = buildIceGeo('mixed', mm / 1000, false, false); iceMesh.material = M.mixed; } }
  DROP = keep;
}

/* ---------- Vergaser (eigene kleine Szene) ---------- */
const GC = new T.Group(); scene.add(GC); GC.visible = false;
const half = (pts, seg, mat, parent, pos) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 48, Math.PI * 0.5, Math.PI); const m = mesh(g, mat, parent, pos); return m; };
const carbBody = mStd('#b7bec7', { metalness: 0.75, roughness: 0.35, side: T.DoubleSide });
const carbIn = mStd('#6c7682', { metalness: 0.5, roughness: 0.5, side: T.DoubleSide });
// Lufttrichter (Venturi) von unten nach oben: Luft strömt aufwärts (Fallstromvergaser wäre umgekehrt)
const VENT = [[0.34, -1.0], [0.34, -0.55], [0.3, -0.35], [0.2, -0.12], [0.16, 0.0], [0.2, 0.14], [0.27, 0.36], [0.3, 0.6], [0.3, 1.05]];
half(VENT, 48, carbBody, GC);
half(VENT.map(p => [p[0] + 0.06, p[1]]), 48, carbIn, GC);
// Drosselklappe oberhalb des Venturi
const throttle = mesh(new T.CylinderGeometry(0.29, 0.29, 0.02, 40), M.brass, GC, [0, 0.62, 0]); throttle.rotation.z = 0.5; throttle.rotation.x = 0;
const shaft = mesh(new T.CylinderGeometry(0.02, 0.02, 0.9, 10), M.steel, GC, [0, 0.62, 0]); shaft.rotation.x = Math.PI / 2;
// Schwimmerkammer rechts, Hauptdüse in den Venturi
const floatBox = mesh(new T.BoxGeometry(0.5, 0.6, 0.6), ghostMat(carbBody, 0.35), GC, [0.75, -0.35, 0]);
const fuelLvl = mesh(new T.BoxGeometry(0.46, 0.34, 0.56), new T.MeshStandardMaterial({ color: lin('#e0a43a'), transparent: true, opacity: 0.55, roughness: 0.2 }), GC, [0.75, -0.48, 0]);
const floatB = mesh(new T.BoxGeometry(0.3, 0.1, 0.36), mStd('#5b4a3a', { roughness: 0.6 }), GC, [0.75, -0.3, 0]);
const nozzle = pipe([[0.6, -0.55, 0], [0.25, -0.55, 0], [0.05, -0.4, 0], [0.0, -0.05, 0]], 0.025, M.brass, GC);
// Luftkasten unten mit Vorwärmklappe: kalte Luft von links (Filter), warme Luft von rechts (Abgas-Heizmantel)
const airbox = mesh(new T.BoxGeometry(1.2, 0.5, 0.75), ghostMat(mStd('#8792a0', { metalness: 0.4, roughness: 0.5 }), 0.3), GC, [0, -1.25, 0]);
const filter = mesh(new T.BoxGeometry(0.08, 0.42, 0.65), mStd('#c84b3a', { roughness: 0.8 }), GC, [-0.62, -1.25, 0]);
const hotDuct = pipe([[0.6, -1.25, 0], [1.1, -1.25, 0], [1.4, -1.45, 0], [1.6, -1.8, 0]], 0.1, M.steel, GC);
const flap = mesh(new T.BoxGeometry(0.02, 0.44, 0.66), M.dark, GC, [0.3, -1.25, 0]);
const manif = pipe([[0, 1.05, 0], [0, 1.4, 0], [-0.3, 1.7, 0], [-1.2, 1.9, 0]], 0.28, ghostMat(carbBody, 0.3), GC);
// Eis an der engsten Stelle und an der Drosselklappe
const carbIce = half([[0.16, -0.25], [0.11, -0.12], [0.08, 0.0], [0.11, 0.12], [0.18, 0.3]], 40, RIME_P, GC); carbIce.scale.set(1, 1, 1);
const thrIce = mesh(new T.TorusGeometry(0.29, 0.03, 8, 40), RIME_P, GC, [0, 0.62, 0]); thrIce.rotation.x = Math.PI / 2; thrIce.rotation.y = 0.5;
// Teilchen: Luft (Farbe = Temperatur), Treibstoff (gelb)
const NCA = 340, carbIM = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), NCA); carbIM.frustumCulled = false;
carbIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(NCA * 3).fill(1), 3); GC.add(carbIM);
const CAP = []; { const r = rng(5); for (let i = 0; i < NCA; i++) CAP.push({ u: r(), a: r() * Math.PI, rr: Math.sqrt(r()), fuel: i % 6 === 0, hot: r() }); }
const cAirW = new T.Color('#f2a516'), cAirC = new T.Color('#3aa0ff'), cFuel = new T.Color('#ffd23f'), cHotA = new T.Color('#ff5a1f');
const ventR = y => { for (let i = 1; i < VENT.length; i++) if (VENT[i][1] >= y) { const a = VENT[i - 1], b = VENT[i], u = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * u; } return 0.3; };
function carbPlace(dt, r) {
  const heat = r.x.heat, ice = Math.min(1, r.b), choke = Math.min(1, r.b);
  flap.rotation.y = heat ? -0.9 : 0; flap.position.x = heat ? 0.45 : 0.3;
  carbIce.visible = ice > 0.03; carbIce.scale.set(0.6 + 0.4 * ice, 1, 0.6 + 0.4 * ice); carbIce.material = RIME_P;
  carbIce.scale.x = carbIce.scale.z = 1 + (1 - ice) * 0.6;
  thrIce.visible = ice > 0.25; thrIce.scale.setScalar(0.85 + 0.15 * ice);
  throttle.rotation.z = 0.55;
  carbIM.visible = S.flow; if (!S.flow) return;
  for (let i = 0; i < NCA; i++) {
    const c = CAP[i]; if (S.play) c.u = (c.u + dt * (c.fuel ? 0.5 : 0.42) * (1 - 0.5 * choke)) % 1; let p, col;
    if (c.fuel) {
      const u = c.u; if (u < 0.3) { p = nozzle.userData.curve.getPointAt(u / 0.3); col = cFuel; }
      else { const y = lerp(-0.05, 1.0, (u - 0.3) / 0.7), rad = ventR(y) * 0.6 * c.rr * smooth(u, 0.3, 0.6); p = V(Math.cos(c.a) * rad, y, -Math.abs(Math.sin(c.a)) * rad); col = cFuel.clone().lerp(cAirC, smooth(u, 0.4, 0.8)); }
      _s.setScalar(0.018 * (1 - 0.6 * smooth(c.u, 0.4, 1)));
    } else {
      const y = lerp(-1.5, 1.35, c.u); let rad = (y < -1.0 ? 0.28 : ventR(clamp(y, -1, 1.05))) * 0.85 * c.rr; if (y > 1.05) rad = 0.22 * c.rr;
      let x = Math.cos(c.a) * rad, z = -Math.abs(Math.sin(c.a)) * rad;
      if (y < -1.0) { const w = (y + 1.5) / 0.5; x = heat ? lerp(1.2, x, w) : lerp(-0.55, x, w); }
      p = V(x, y, z);
      // Temperatur: vor dem Venturi warm (oder heiss mit Vorwärmung), in der Engstelle bis 30 °C kälter
      const cold = smooth(y, -0.4, 0.0) * (heat ? 0.25 : 1);
      col = (heat ? cHotA : cAirW).clone().lerp(cAirC, cold);
      _s.setScalar(0.022);
    }
    _m4.compose(p, _q.identity(), _s); carbIM.setMatrixAt(i, _m4); carbIM.setColorAt(i, col);
  }
  carbIM.instanceMatrix.needsUpdate = true; carbIM.instanceColor.needsUpdate = true;
}
label('Venturi', 'pressure and temperature drop', '#1d6fe0', () => V(-0.2, 0.0, -0.05), () => S.mode === 'prot' && S.prot === 'carb', 2);
label('Throttle valve', '', '#c99a3c', () => V(-0.25, 0.72, 0), () => S.mode === 'prot' && S.prot === 'carb', 3);
label('Float chamber', 'fuel', '#e0a43a', () => V(0.75, 0.0, 0), () => S.mode === 'prot' && S.prot === 'carb', 4);
label('Fuel nozzle', 'fuel evaporates: cooling', '#e0a43a', () => V(0.3, -0.55, 0), () => S.mode === 'prot' && S.prot === 'carb', 4);
label('Carb heat valve', 'cold or hot air', '#26303f', () => V(0.3, -1.5, 0), () => S.mode === 'prot' && S.prot === 'carb', 3);
label('Hot air', 'from the exhaust shroud', '#ff5a1f', () => V(1.5, -1.65, 0), () => S.mode === 'prot' && S.prot === 'carb', 5);
label('Filtered cold air', '', '#2f8cff', () => V(-0.75, -1.0, 0), () => S.mode === 'prot' && S.prot === 'carb', 5);
label('Ice', 'in the venturi and at the throttle', '#5a6b80', () => V(0.14, 0.3, -0.1), () => S.mode === 'prot' && S.prot === 'carb' && carbIce.visible, 1);
label('To the cylinders', '', '#8796ab', () => V(-1.0, 1.95, 0), () => S.mode === 'prot' && S.prot === 'carb', 6);
// Beschriftungen am Flugzeug
label('Piccolo tube', 'hot bleed air in the slats', '#c27a48', () => acW(wm(EW[-1], 12.4, 0.045)), () => S.mode === 'prot' && S.prot === 'wing', 1);
label('Bleed air from the engine', 'anti-ice valve', '#2fa84f', () => acW(VLV), () => S.mode === 'prot' && S.prot === 'wing', 2);
label('Ice on the slats', '', '#5a6b80', () => acW(EW[-1].pt(13, 0, 1)), () => S.mode === 'prot' && S.prot === 'wing' && ACICE.visible, 2);
label('Ring duct in the inlet lip', 'hot air goes round', '#c27a48', () => acW(V(XLIP - 0.08, YLIP + 0.99, ZL)), () => S.mode === 'prot' && S.prot === 'engine', 1);
label('Hot air from the compressor', '', '#ff5a1f', () => acW(V(XLIP - 2.3, YLIP + 0.82, ZL)), () => S.mode === 'prot' && S.prot === 'engine', 3);
label('Exhaust grille', '', '#5a6b80', () => acW(V(XLIP - 0.45, YLIP - 1.06, ZL)), () => S.mode === 'prot' && S.prot === 'engine', 5);
label('Ice on the lip', '', '#5a6b80', () => acW(V(XLIP + 0.04, YLIP + 1.0, ZL - 0.2)), () => S.mode === 'prot' && S.prot === 'engine' && lipIceM.visible, 1);
label('Heated windshield', '', '#f2a516', () => acW(WS_C), () => S.mode === 'prot' && S.prot === 'elec', 2);
label('Pitot probe', 'electric heater inside', '#ff5a1f', () => acW(PROBES.pitot.p.clone().add(V(0.2, 0, -0.2))), () => S.mode === 'prot' && S.prot === 'elec', 1);
label('Angle-of-attack vane', '', '#ff5a1f', () => acW(PROBES.aoa.p.clone().add(V(0, 0.05, -0.1))), () => S.mode === 'prot' && S.prot === 'elec', 3);
label('TAT probe', '', '#ff5a1f', () => acW(PROBES.tat.p.clone().add(V(0, -0.05, -0.1))), () => S.mode === 'prot' && S.prot === 'elec', 4);
label('Ice detector', 'vibrating probe', '#7c3aed', () => acW(PROBES.det.p.clone().add(V(0, 0.08, -0.15))), () => S.mode === 'prot' && S.prot === 'elec', 1);
label('De-ice boot', 'rubber with tubes', '#26303f', () => { const p = foilAt(-0.02); return V(PX(p.x) - 0.04, PY(p.y) - 0.04, SPN / 2 - 0.3); }, () => S.mode === 'prot' && S.prot === 'boots', 1);
label('Ice', '', '#5a6b80', () => { const p = foilAt(0.01); return V(PX(p.x) - 0.03, PY(p.y) + 0.06, -0.6); }, () => S.mode === 'prot' && S.prot === 'boots' && iceMesh.visible, 2);

/* ---------- Teil «Protection» platzieren ---------- */
let prLast = null;
function protPlace(dt) {
  protRun(); const r = prAt(S.t); prLast = r; const sys = S.prot, on = S.on;
  const onAc = sys === 'wing' || sys === 'engine' || sys === 'elec';
  GF.visible = onAc; GI.visible = sys === 'boots'; GC.visible = sys === 'carb';
  GW.visible = sys === 'wing'; GE.visible = sys === 'engine'; GL.visible = sys === 'elec';
  cutPlanes(); setCut(SLATS_L, sys === 'wing', CUT_WIN); setCut(NAC_L, sys === 'engine', CUT_ENG);
  wsOver.forEach(([a, b]) => { a.visible = b.visible = sys === 'elec'; });
  if (onAc) {
    GA.rotation.set(0, 0, 3 * DEG); cfg(0, 0); sepPlace(0, 0, false); flowPlace(dt, 0, 0, false); puffSpeed = 1.3; puffPlace(dt, true);
    const ice = r.x.ice || 0; glowMat.opacity = 0; glowMatE.opacity = 0;
    if (sys === 'wing') { acIce(clamp(ice / 26, 0, 1), 'rime', { wing: 1, tail: 0, lip: 0 }); glowMat.opacity = on ? 0.32 * smooth(r.a, 5, 35) : 0; wingHotPlace(dt, on); }
    else acIce(0, 'rime');
    if (sys === 'engine') {
      glowMat.opacity = 0; glowMatE.opacity = on ? 0.5 * smooth(r.a, 5, 70) : 0; engHotPlace(dt, on); valveE.material = on ? M.green : M.red;
      lipIceM.visible = !on && ice > 0.3; lipIceM.scale.set(1, 1, 0.3 + Math.min(ice, 14) / 8); lipIceM.geometry !== null;
      const shed = !on && S.t > 16 && S.t < 18.5; chunkE.visible = shed;
      if (!on) { lipIceM.visible = ice > 0.3 && !(S.t > 16 && S.t < 16.4); }
      if (shed) { const u = (S.t - 16) / 2.5; CHE.forEach((c, i) => { const p = V(XLIP + 0.04 - u * 0.95, YLIP + Math.sin(c.a) * (0.95 - c.d * u), ZL + Math.cos(c.a) * (0.95 - c.d * u)); _q.setFromEuler(new T.Euler(u * 7 + c.a, u * 5, 0)); _s.setScalar(c.s * (1 - 0.6 * u)); _m4.compose(p, _q, _s); chunkE.setMatrixAt(i, _m4); }); chunkE.instanceMatrix.needsUpdate = true; }
    } else { lipIceM.visible = false; chunkE.visible = false; }
    if (sys === 'elec') {
      const h = on ? 1 : 0; wsHeatMat.opacity = 0.18 * h; wsFrostMat.opacity = on ? 0 : 0.85 * smooth(S.t, 3, 16);
      heatTip.emissiveIntensity = on ? 0.9 : 0; probeIce('pitot').visible = !on && S.t > 8; probeIce('pitot').scale.setScalar(0.4 + 0.8 * smooth(S.t, 8, 14));
      const det = PROBES.det.probe, di = probeIce('det'); const u = S.t < 2 ? 0 : ((S.t - 2) % 6.5) / 6.5;
      di.visible = S.t >= 2 && u < 0.85; di.scale.set(0.5 + u * 1.2, 1 + u * 1.5, 0.5 + u * 1.2);
      det.position.z = Math.sin(performance.now() / 12) * 0.003;
      det.material = u >= 0.85 ? M.hot : heatTip;
    }
  } else { glowMat.opacity = 0; glowMatE.opacity = 0; }
  if (sys === 'boots') {
    heatBand.visible = false; dropIM.visible = false; frostIM.visible = frostLayer.visible = false; limMarks.visible = false; airLines.visible = false; bootMesh.visible = true;
    const cyc = 10, u = S.t % cyc, inf = on && S.t > 5 && u >= 8.6 && u < 9.8;
    for (let k = 0; k < BOOT_N; k++) { const ph = (k % 2) ? 0.25 : 0; bootInfl[k] = inf ? smooth(u, 8.6 + ph, 8.85 + ph) * (1 - smooth(u, 9.45, 9.8)) : 0; }
    bootUpdate(); bootIce(r.b * 1.4);
    const sh = on && S.t > 5 && u >= 8.75 && u < 10.6; bootChunks.visible = sh;
    if (sh) { const w = (u - 8.75) / 1.85; BCH.forEach((c, i) => { const p = foilAt(c.s), d = w * c.v; _p.set(PX(p.x) + p.nx * 0.01 + d * 1.6, PY(p.y) + p.ny * (0.01 + d * 0.25) + (c.up - 0.5) * d * 0.2, c.z); _q.setFromEuler(new T.Euler(c.a + w * 6, c.a * 2 + w * 4, 0)); _s.set(0.012 * c.sc, 0.006 * c.sc, 0.02 * c.sc).multiplyScalar(1 - 0.5 * w); _m4.compose(_p, _q, _s); bootChunks.setMatrixAt(i, _m4); }); bootChunks.instanceMatrix.needsUpdate = true; }
  } else { bootMesh.visible = false; bootChunks.visible = false; }
  if (sys === 'carb') carbPlace(dt, r);
}
