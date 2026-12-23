/* Junkers Ju 52/3m, Teil 30: Kraftstoff (14 Zellen im Flügel), Trockensumpf-Schmierung, Steuerung mit Stangen und Seilen, Handrad-Kupplung von Klappen und Höhenflosse,
   Motorbedienung, Staudruck, Antennen und Lichter. Leitungsführung vereinfacht. */
/* ---------- Kraftstoff ---------- */
const pCell = part('fuel-cells', 'fuel'), pFLine = part('fuel-lines', 'fuel'), pCock = part('fire-cocks', 'fuel'), pFGau = part('fuel-gauges', 'fuel'), pFELine = epart('engine-fuel-line', 'fuel');
const gaugeFace = new T.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, 128, (x, W) => { x.fillStyle = '#f2efe6'; x.fillRect(0, 0, W, W); x.strokeStyle = '#1b1f24'; x.lineWidth = 4; for (let i = 0; i <= 6; i++) { const a = (135 + 45 * i) * D2R; x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(92, 38); x.stroke(); }) });
const fuelLiq = []; MAT.fuelLiq = M(0x3b8cf0, { roughness: 0.2, transparent: true, opacity: 0.72, depthWrite: false });
(function () {
  const cell = (z0, z1, c0, c1, s) => {
    const ring = (z, k) => { const o = []; const pt = (c, up) => { const p = wingPt(z, c, up); p.y -= up * 0.075; p.z = s * z; return p; }; [[c0, 1], [(c0 + c1) / 2, 1], [c1, 1], [c1, -1], [(c0 + c1) / 2, -1], [c0, -1]].forEach(q => o.push(pt(q[0], q[1]))); return o; }, g = loft([ring(z0), ring(z1)], { solid: true, capA: true, capB: true }), m = mesh(g, MAT.tank); m.userData.keep = true; pCell.g.add(m); g.computeBoundingBox(); const b = g.boundingBox, l = new T.Group(), q = mesh(g.clone().translate(0, -b.min.y, 0), MAT.fuelLiq); q.userData.keep = true; q.scale.set(0.985, 1, 0.985); q.position.set(((b.min.x + b.max.x) / 2) * 0.015, 0, ((b.min.z + b.max.z) / 2) * 0.015); l.position.y = b.min.y + 0.004; l.add(q); pCell.g.add(l); fuelLiq.push(l);
  };
  const L = SYS.fuel, on = i => () => E.e[i].running && E.fuel > 1;
  [-1, 1].forEach((s, k) => {
    for (let i = 0; i < 6; i++) cell(4.18 + i * 0.36, 4.50 + i * 0.36, 0.39, 0.59, s); cell(2.05, 2.75, 0.66, 0.80, s);
    const low = z => { const p = wingPt(z, 0.40, -1); return [p.x + 0.05, p.y + 0.10, s * z]; }, eng = k ? 2 : 0, ck = at(3.72, -0.95, s * 3.42);
    pipe(pFLine, [low(6.2), low(5.2), low(4.1), [ck.x - 0.5, ck.y, ck.z], [ck.x, ck.y, ck.z]], 0.016, MAT.s_fuel, { rad: 0.12, flow: { col: L, v: 0.5, gap: 0.2, on: on(eng) } });
    const v7 = wingPt(2.4, 0.66, -1); pipe(pFLine, [[v7.x + 0.03, v7.y + 0.11, s * 2.4], [ck.x - 0.7, v7.y + 0.1, s * 2.6], [ck.x - 0.5, ck.y, ck.z]], 0.012, MAT.s_fuel, { rad: 0.12, flow: { col: L, v: 0.5, gap: 0.2, on: on(eng) } });
    pipe(pFLine, [[ck.x - 0.5, ck.y, ck.z], [ck.x - 0.42, ck.y - 0.05, s * 2.2], at(4.0, -1.12, s * 0.7), at(3.3, -1.1, s * 0.3), at(1.75, -0.6, s * 0.18), at(1.47, -0.32, -0.12)], 0.013, MAT.s_fuel, { rad: 0.16, flow: { col: L, v: 0.6, gap: 0.22, on: on(1) } });
    pCock.g.add(rod(V(ck.x - 0.05, ck.y, ck.z), V(ck.x + 0.05, ck.y, ck.z), 0.036, MAT.brass, 14), box(0.02, 0.09, 0.02, MAT.red, ck.x, ck.y + 0.06, ck.z));
    /* Schwimmeranzeige oben auf der Gondel, aus dem Führerraum ablesbar */
    const g = at(4.21, -0.235, s * 3.52); pFGau.g.add(rod(g, g.clone().add(V(0, 0.09, 0)), 0.045, MAT.dark, 20), rod(g.clone().add(V(-0.03, 0.09, 0)), g.clone().add(V(-0.036, 0.15, 0)), 0.05, MAT.ceramic, 24)); const f = mesh(new T.CircleGeometry(0.044, 28).rotateY(-PI / 2), gaugeFace, g.x - 0.037, g.y + 0.13, g.z); f.userData.keep = true; pFGau.g.add(rod(V(g.x + 0.012, g.y + 0.13, g.z), V(g.x - 0.036, g.y + 0.13, g.z), 0.05, MAT.dark, 24), f);
  });
  const c = at(1.55, -0.32, -0.12); pCock.g.add(rod(V(c.x - 0.05, c.y, c.z), V(c.x + 0.05, c.y, c.z), 0.036, MAT.brass, 14), box(0.02, 0.09, 0.02, MAT.red, c.x, c.y + 0.06, c.z));
  pipe(pFELine, [[-0.93, -0.32, -0.12], [-0.6, -0.20, -0.12], [-0.45, -0.055, -0.115]], 0.011, MAT.s_fuel, { rad: 0.08, flow: { col: L, v: 0.5, gap: 0.09, on: e => e.running } }); pipe(pFELine, [[-0.44, -0.085, -0.12], [-0.44, -0.25, -0.15], [-0.36, -0.40, -0.13]], 0.010, MAT.s_fuel, { rad: 0.06, flow: { col: L, v: 0.5, gap: 0.09, on: e => e.running } });
})();

/* ---------- Schmierung: Trockensumpf. Vorratsbehälter hinter dem Motor, Druckpumpe, Rückförderpumpe, Kühler ---------- */
const pOTank = epart('oil-tank', 'oil', { ex: [-0.75, 0.25, 0] }), pOPump = epart('oil-pumps', 'oil', { ex: [-0.5, -0.12, 0] }), pSump = epart('oil-sump', 'oil', { ex: [0, -0.25, 0] }), pOCool = epart('oil-cooler', 'oil', { ex: [-0.5, -0.45, 0] }), pOLine = epart('oil-lines', 'oil', { exHide: true });
const oilPuddle = new T.Group();
(function () {
  const t = exNode(pOTank.g, pOTank.ex), tk = mesh(loft([-0.86, -0.82, -0.62, -0.58].map((x, i) => rectRing(x, 0.30, i % 3 ? 0.27 : 0.24, i % 3 ? 0.125 : 0.10)), { solid: true, capA: true, capB: true }), MAT.oilLiq); tk.userData.keep = true; t.add(tk, rod(V(-0.72, 0.42, 0.1), V(-0.72, 0.47, 0.1), 0.03, MAT.brass, 14)); [-0.79, -0.65].forEach(x => t.add(mesh(sweep(rectRing(x, 0.30, 0.277, 0.132).concat([rectRing(x, 0.30, 0.277, 0.132)[0]]), 0.007, 5), MAT.steel)));
  const p = exNode(pOPump.g, pOPump.ex); p.add(box(0.07, 0.07, 0.13, MAT.s_oil, -0.40, -0.13, 0.04)); [0.005, 0.075].forEach(z => p.add(rod(V(-0.43, -0.13, z), V(-0.46, -0.13, z), 0.028, MAT.brass, 18)));
  const s = exNode(pSump.g, pSump.ex); s.add(mesh(loft([[0.17, 0.050, 0.030], [0.15, 0.060, 0.05], [-0.09, 0.060, 0.05], [-0.115, 0.05, 0.03]].map(q => rectRing(q[0], -0.235, q[1] * 0.72, q[2])), { solid: true, capA: true, capB: true }), MAT.s_oil));
  const c = exNode(pOCool.g, pOCool.ex); c.add(rod(V(-0.62, -0.50, 0), V(-0.80, -0.50, 0), 0.105, MAT.brass, 30)); for (let i = -4; i <= 4; i++) c.add(box(0.19, 0.006, 2 * Math.sqrt(0.105 * 0.105 - i * i * 0.0005), MAT.copper, -0.71, -0.50 + i * 0.022, 0));
  const O = { col: SYS.oil, v: 0.45, gap: 0.07, on: e => e.rpm > 60 }; pipe(pOLine, [[-0.60, 0.22, 0], [-0.52, 0.10, 0.02], [-0.47, -0.05, 0.01], [-0.45, -0.13, 0.005]], 0.012, MAT.s_oil, { rad: 0.06, flow: O }); pipe(pOLine, [[-0.37, -0.12, 0.02], [-0.24, -0.02, 0.01], [-0.05, 0.0, 0]], 0.008, MAT.s_oil, { rad: 0.05, flow: O }); pipe(pOLine, [[-0.11, -0.235, 0.02], [-0.30, -0.24, 0.05], [-0.42, -0.165, 0.075]], 0.011, MAT.s_oil, { rad: 0.05, flow: O }); pipe(pOLine, [[-0.45, -0.13, 0.075], [-0.55, -0.24, 0.08], [-0.62, -0.42, 0.05]], 0.011, MAT.s_oil, { rad: 0.06, flow: O }); pipe(pOLine, [[-0.80, -0.44, 0.03], [-0.88, -0.2, 0.08], [-0.88, 0.2, 0.1], [-0.86, 0.32, 0.08]], 0.011, MAT.s_oil, { rad: 0.08, flow: O });
  /* Öl, das im Stand in den unteren Zylindern steht (Lektion zur Flüssigkeitssperre) */
  [4, 5].forEach(c2 => { const n = new T.Group(); n.rotation.x = cylA(c2); const m = mesh(new T.CylinderGeometry(EN.R - 0.002, EN.R - 0.002, 1, 28), MAT.oilLiq); m.userData.keep = true; m.renderOrder = 6; n.add(m); n.userData = { c: c2, m: m }; oilPuddle.add(n); }); pSump.g.add(oilPuddle); oilPuddle.visible = false;
})();
/* ---------- Steuerung ---------- */
const pDrive = part('flap-drive', 'ctl'), pScrew = part('stabiliser-screw', 'ctl'), pRods = part('control-rods', 'ctl'), pEC = part('engine-controls', 'cabin'), pInd = part('flap-indicator', 'cabin');
const screwRot = new T.Group(); let indN = null;
(function () {
  const w = at(3.05, -0.10, -0.14), g = pDrive.g, C = MAT.s_ctl, r = (a, b, k) => g.add(rod(a, b, k || 0.014, C, 8)), j = at(3.05, -0.92, -0.14), m = at(7.5, -1.18, -0.14);
  [-0.02, 0.02].forEach(d => g.add(rod(V(w.x + d, w.y, w.z), V(j.x + d, j.y, j.z), 0.006, MAT.dark, 6))); r(j, m, 0.018); g.add(rod(V(m.x + 0.06, m.y, m.z), V(m.x - 0.06, m.y, m.z), 0.07, MAT.gear, 24)); r(V(m.x, m.y, -1.75), V(m.x, m.y, 1.75), 0.024);
  [-1, 1].forEach(s => { [1.9, 3.05, 4.4, 5.9].forEach(z => { const h = auxAxis(z), p = at(h[0] - 0.5, h[1] + 0.13, s * z); g.add(rod(p, at(h[0] + 0.02, h[1] + 0.06, s * z), 0.011, C, 8)); }); const P = [V(m.x, m.y, s * 1.75)]; [1.9, 3.05, 4.4, 5.9].forEach(z => { const h = auxAxis(z); P.push(at(h[0] - 0.5, h[1] + 0.13, s * z)); }); for (let i = 1; i < P.length; i++) r(P[i - 1], P[i], 0.02); });
  /* Weg zur Höhenflosse: Welle nach hinten, Spindel am Vorderholm der Flosse */
  const S = pScrew.g, a = at(7.5, -1.10, 0.1), b = at(12.6, -0.55, 0.12), c = at(15.55, 0.28, 0.0); [[a, b], [b, c]].forEach(q => S.add(rod(q[0], q[1], 0.013, MAT.s_ctl, 8))); S.add(ball(0.03, MAT.steel, b.x, b.y, b.z, 12)); screwRot.position.copy(at(15.55, 0.28, 0)); const hx = range(0, 1, 120).map(t => V(0.017 * Math.cos(t * 14 * TAU), t * 0.5, 0.017 * Math.sin(t * 14 * TAU))); screwRot.add(rod(V(0, 0, 0), V(0, 0.52, 0), 0.014, MAT.steel, 12)); const th = mesh(sweep(hx, 0.004, 4), MAT.brass); th.userData.keep = true; screwRot.add(th); S.add(screwRot, rod(at(15.55, 0.26, 0), at(15.55, 0.32, 0), 0.045, MAT.gear, 18), box(0.08, 0.06, 0.09, MAT.brass, at(15.55, 0.74, 0).x, 0.74 + H0, 0));
  /* Querruder: Stangen im Flügel; Höhen- und Seitenruder: Stangen und Seile unter dem Boden */
  const R = pRods.g, st = P => { for (let i = 1; i < P.length; i++) { R.add(rod(P[i - 1], P[i], 0.012, MAT.s_ctl, 8)); if (i < P.length - 1) R.add(ball(0.022, MAT.steel, P[i].x, P[i].y, P[i].z, 10)); } };
  [-1, 1].forEach(s => { st([at(2.62, -0.50, s * 0.46), at(3.0, -0.92, s * 0.3), at(5.0, -1.02, s * 0.5), wingIn(1.7, 0.45, s), wingIn(4.0, 0.45, s), wingIn(6.5, 0.48, s), wingIn(8.7, 0.5, s), wingIn(10.5, 0.5, s)]); [6.9, 8.7, 10.5].forEach(z => { const h = auxAxis(z); st([wingIn(z, 0.5, s), at(h[0], h[1] + 0.06, s * z)]); }); });
  st([at(2.62, -0.56, 0.3), at(3.0, -0.90, 0.24), at(8.0, -0.92, 0.24), at(12.5, -0.45, 0.2), at(16.3, 0.45, 0.12), at(16.72, 0.68, 0.08)]); R.add(rod(at(16.72, 0.84, 0.08), at(16.72, 0.66, 0.08), 0.012, MAT.s_ctl, 8));
  [-1, 1].forEach(s => pipe(pRods, [at(2.02, -0.42, s * 0.34), at(2.5, -0.86, s * 0.36), at(8, -0.88, s * 0.36), at(13, -0.20, s * 0.24), at(17.3, 0.52, s * 0.12), at(17.6, 0.55, s * 0.17)], 0.0055, MAT.steel, { rad: 0.2 })); R.add(rod(at(17.6, 0.55, -0.18), at(17.6, 0.55, 0.18), 0.012, MAT.s_ctl, 8));
  /* Motorbedienung: Stangen vom Hebelblock zu den Motoren */
  const q = at(2.46, -0.2, 0); pipe(pEC, [q, at(2.2, -0.5, 0.02), at(1.35, -0.40, 0.08), at(0.87, -0.37, 0.12)], 0.007, MAT.s_ctl, { rad: 0.1 }); [-1, 1].forEach(s => pipe(pEC, [q, at(2.7, -0.7, s * 0.3), at(3.62, -1.0, s * 1.2), at(3.66, -0.92, s * 3.2), at(3.2, -1.14, s * 3.62)], 0.007, MAT.s_ctl, { rad: 0.14 }));
  /* Anzeige der Klappenstellung an der linken Wand */
  const p = at(2.80, 0.30, -0.80); pInd.g.add(box(0.05, 0.24, 0.014, MAT.panel, p.x, p.y, p.z)); for (let i = 0; i < 5; i++) pInd.g.add(box(0.03, 0.004, 0.004, MAT.ceramic, p.x, p.y + 0.09 - i * 0.045, p.z + 0.009)); indN = box(0.036, 0.009, 0.008, MAT.yel, p.x, p.y, p.z + 0.012); indN.userData.keep = true; pInd.g.add(indN); indN.userData.y0 = p.y + 0.09;
})();
function wingIn(z, c, s) { const a = wingPt(z, c, 1), b = wingPt(z, c, -1); return V((a.x + b.x) / 2, (a.y + b.y) / 2, s * z); }

/* ---------- Staudruck, Antennen, Lichter ---------- */
const pPit = part('pitot-tube', 'light'), pMast = part('antenna-mast', 'light'), pLand = part('landing-light', 'light'), pNav = part('navigation-lights', 'light'), LAMPS = {};
(function () {
  const le = wingAt(8.6), p = at(le[1], le[3], -8.6); pPit.g.add(rod(p, p.clone().add(V(0.62, -0.02, 0)), 0.014, MAT.steel, 12), rod(p.clone().add(V(0.60, -0.02, 0)), p.clone().add(V(0.82, -0.02, 0)), 0.021, MAT.s_pitot, 14, 0.018), rod(p.clone().add(V(0.60, -0.065, 0)), p.clone().add(V(0.76, -0.065, 0)), 0.012, MAT.s_stat, 12), rod(p.clone().add(V(0.60, -0.02, 0)), p.clone().add(V(0.60, -0.065, 0)), 0.009, MAT.steel, 8)); pipe(pPit, [p, wingIn(8.6, 0.12, -1), wingIn(4, 0.14, -1), wingIn(1.7, 0.14, -1), at(3.3, -0.9, -0.5), at(2.3, -0.1, -0.45), at(2.24, 0.35, -0.42)], 0.007, MAT.s_pitot, { rad: 0.15 });
  const b = at(3.6, 1.28, 0.48), t = at(3.55, 2.32, 0.48), f = at(17.05, 3.2, 0); pMast.g.add(rod(b, t, 0.03, MAT.alu, 12, 0.016), rod(t, f, 0.003, MAT.dark, 4), rod(t, at(3.62, 1.33, 0.2), 0.003, MAT.dark, 4), ball(0.018, MAT.ceramic, f.x, f.y, f.z, 8));
  const lz = wingAt(7.3), l = at(lz[1] - 0.01, lz[3], -7.3); pLand.g.add(rod(l.clone().add(V(-0.06, 0, 0)), l.clone().add(V(0.015, 0, 0)), 0.10, MAT.chrome, 28)); const lm = rod(l.clone().add(V(0.015, 0, 0)), l.clone().add(V(0.022, 0, 0)), 0.094, M(0xfff4dc, { emissive: 0xffe9b8, emissiveIntensity: 0, roughness: 0.2 }), 28); lm.userData.keep = true; pLand.g.add(lm); LAMPS.land = [lm]; const gl = glow(0xfff0cc, 2.4); gl.position.copy(l).add(V(0.12, 0, 0)); gl.visible = false; pLand.g.add(gl); LAMPS.landG = gl;
  LAMPS.nav = []; [[at(5.75, 0.30, -14.62), 0xff2a1c], [at(5.75, 0.30, 14.62), 0x24e06a], [at(18.84, 1.6, 0), 0xffffff]].forEach(q => { const m = ball(0.045, M(q[1], { emissive: q[1], emissiveIntensity: 0.15, roughness: 0.25 }), q[0].x, q[0].y, q[0].z, 14); m.userData.keep = true; pNav.g.add(m); const s = glow(q[1], 0.9); s.position.copy(q[0]); s.visible = false; pNav.g.add(s); LAMPS.nav.push([m, s]); });
})();
let lampKey = '';
function setLights() { const n = E.master && E.sw.nav, l = E.master && E.sw.land, k = n + '/' + l; if (k === lampKey) return false; lampKey = k; LAMPS.nav.forEach(q => { q[0].material.emissiveIntensity = n ? 2 : 0.15; q[1].visible = n; }); LAMPS.land[0].material.emissiveIntensity = l ? 2.2 : 0; LAMPS.landG.visible = l; return true; }
/* ---------- Ruder, Klappen, Handräder, Hebel ---------- */
function setSurfaces(c) {
  flapP.forEach(j => { j.pivot.rotation.z = j.s * c.flap * D2R; }); const dr = aileronDroop(c.flap); ailP.forEach(j => { const up = c.roll * j.s; j.pivot.rotation.z = j.s * (dr + (up > 0 ? -20 : -14) * up) * D2R; });          // Rolle nach rechts: rechtes Querruder nach oben
  elevJ.pivot.rotation.z = -c.pitch * 28 * D2R; stabJ.pivot.rotation.z = c.stab * D2R; rudJ.pivot.rotation.z = c.yaw * 31 * D2R; screwRot.rotation.y = c.stab * 4;
  columns.forEach(g => { g.rotation.z = c.pitch * 13 * D2R; }); yokes.forEach(g => { g.rotation.x = c.roll * 80 * D2R; }); pedals.forEach(g => { g.rotation.z = -g.userData.k * c.yaw * 0.32; }); handW.rotation.z = -c.wheelA * D2R; indN.position.y = indN.userData.y0 - c.flap / 40 * 0.18;
}
function setFuel(f) { fuelLiq.forEach(l => { l.scale.y = Math.max(0.02, f); }); }
