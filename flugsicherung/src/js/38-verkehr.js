// Übriger Verkehr und Hinweise auf der Karte: Anflüge nach Zürich, Überflüge in der CTA, Platzrunde in Samedan, Gegenverkehr der Cessna,
// Wetterballon, ausgefallenes VOR, Ringe des Alarmdienstes.
const RUNNER = P0 => { const C = [0]; for (let i = 1; i < P0.length; i++) C.push(C[i - 1] + Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1])); const L = C[C.length - 1]; return { L, at(s) { s = clamp(s, 0, L); let i = 0; while (i < C.length - 2 && C[i + 1] < s) i++; const u = (s - C[i]) / Math.max(1e-6, C[i + 1] - C[i]), a = P0[i], b = P0[i + 1], c = P0[Math.max(0, i - 3)], d = P0[Math.min(P0.length - 1, i + 4)]; const h0 = Math.atan2(c[0] - b[0], b[1] - c[1]) / DEG + 180, h1 = Math.atan2(d[0] - a[0], a[1] - d[1]) / DEG; return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, hdg: Math.atan2(d[0] - c[0], c[1] - d[1]) / DEG, bank: clamp(w180(h1 - h0) * 1.6, -25, 25) }; } }; };
const ARR = RUNNER(fillet([[43, -74], [41, -106.7], [ZRH.x + 1.4, -106.7]], [0, 6, 0], 0.4)), arrFt = s => Math.min(9500, ZRH.el + (ARR.L - s) / NMK * 318);
const OVF = [[[-40, -34], [76, -22], 22000], [[74, -44], [-42, -6], 24000], [[30, 12], [-12, -54], 22000], [[-38, 2], [40, -52], 24000]];
const smvAx = 25 * DEG, SMVR = (() => { const f = [Math.sin(smvAx), -Math.cos(smvAx)], r = [Math.cos(smvAx), Math.sin(smvAx)], P0 = [], p = (u, v) => P0.push([SMV.x + f[0] * u + r[0] * v, SMV.z + f[1] * u + r[1] * v]), W = 1.5, H = 3.4; for (let i = 0; i <= 20; i++) p(-H + 2 * H * i / 20, 0); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI; p(H + Math.sin(a) * W / 2, -W / 2 + Math.cos(a) * W / 2); } for (let i = 1; i <= 20; i++) p(H - 2 * H * i / 20, -W); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI; p(-H - Math.sin(a) * W / 2, -W / 2 - Math.cos(a) * W / 2); } return RUNNER(P0); })();
const smvFt = s => { const u = s / SMVR.L, g = SMV.el; return g + 1000 * (u < 0.12 ? 0.02 : u < 0.45 ? (u - 0.12) / 0.33 : u < 0.78 ? 1 : (1 - u) / 0.22 + 0.02); };
// Platzrunde fürs Bild: nie unter dem gezeichneten Talboden
const smvShow = (p, s) => Math.max(smvFt(s), (hY(p.x, p.z) + 0.16) / Y(1));
const TRJ = [0, 1, 2, 3].map(() => cloneOf(A321B)), TRC = cloneOf(C172B), TRP = tubes(2); TRP.renderOrder = 11; scene.add(TRP); let trK = '';
const TRPOS = [];
// tt: laufende Zeit des Verkehrs in s (steht mit der Pause still)
function stepTraffic(tt) {
  TRPOS.length = 0; const px = S.view === 'near' ? 40 : 30;
  TRJ.forEach((o, i) => {
    o.visible = false;
    if (S.tr === 'app' && i < 3) { const s = (tt * 0.082 + i * ARR.L / 3) % ARR.L, p = ARR.at(s); p.ft = arrFt(s); o.visible = true; putAc(o, p, OWNL, px, 1); TRPOS.push(p); }
    if (S.tr === 'acc') { const [a, b, ft] = OVF[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = (tt * 0.22 + L * (0.15 + i * 0.27)) % L, u = s / L; const p = { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), ft, hdg: Math.atan2(b[0] - a[0], a[1] - b[1]) / DEG }; o.visible = true; putAc(o, p, OWNL, px, 2); TRPOS.push(p); }
  });
  TRC.visible = false;
  if (S.tr === 'afis') { const s = (tt * 0.047) % SMVR.L, p = SMVR.at(s); p.ft = smvShow(p, s); TRC.visible = true; putAc(TRC, p, CESL, 46, 3); TRPOS.push(p); }
  if (/trf|all/.test(S.fis)) { const c = 6 - ((tt * 0.108) % 8), v = S.v, h = v.hdg * DEG; const p = { x: v.x + Math.sin(h) * c - Math.cos(h) * 1.1, z: v.z - Math.cos(h) * c - Math.sin(h) * 1.1, ft: v.ft + 300, hdg: v.hdg + 180 }; TRC.visible = true; putAc(TRC, p, CESL, 40, 1); TRPOS.push(p); }
  if (S.al) { const v = S.v, p = { x: v.x - 17, z: v.z + 9, ft: 7200, hdg: 60 }; TRC.visible = true; putAc(TRC, p, CESL, 40, 1); TRPOS.push(p); }
  if (S.tr !== trK) { trK = S.tr; const L = []; if (S.tr === 'app') { const P0 = []; for (let s = 0; s <= ARR.L; s += 1) { const p = ARR.at(s); P0.push(V(p.x, Y(arrFt(s)), p.z)); } L.push({ p: P0, c: '#ffffff', a: 0.85, dash: 34 }); } if (S.tr === 'acc') OVF.forEach(([a, b, ft]) => L.push({ p: seg(V(a[0], Y(ft), a[1]), V(b[0], Y(ft), b[1]), 60), c: '#ffffff', a: 0.6, dash: 30 })); if (S.tr === 'afis') { const P0 = []; for (let s = 0; s <= SMVR.L; s += 0.2) { const p = SMVR.at(s); P0.push(V(p.x, Y(smvShow(p, s)), p.z)); } L.push({ p: P0, c: CU.fis }); } tubeGeo(L, TRP.geometry); TRP.visible = L.length > 0; }
}
/* ---------- Wetterballon (unbemannter Freiballon) mit Sonde und ausgefallenes VOR ---------- */
const BALP = { x: -15, z: -12, ft: 12500 }, VORP = { x: 21, z: 14 };
const BAL = group(scene); { const m = mStd('#f6f1e6', { roughness: 0.55 }); mesh(new T.LatheGeometry([[0, -0.62], [0.05, -0.6], [0.12, -0.5], [0.34, -0.2], [0.47, 0.08], [0.45, 0.3], [0.3, 0.48], [0.12, 0.56], [0, 0.57]].map(p => new T.Vector2(...p)), 32), m, BAL, [0, 0.9, 0]); mesh(new T.CylinderGeometry(0.008, 0.008, 1.1, 6), mStd('#444'), BAL, [0, -0.25, 0]); mesh(new T.ConeGeometry(0.16, 0.18, 14, 1, true), mStd('#e0364b', { side: T.DoubleSide }), BAL, [0, 0.12, 0]); mesh(new T.BoxGeometry(0.13, 0.16, 0.1), mStd('#ffffff'), BAL, [0, -0.86, 0]); }
const VORM = tubes(3); VORM.renderOrder = 12; scene.add(VORM); { const y = hY(VORP.x, VORP.z) + 0.6, h = [...Array(6)].map((_, i) => V(VORP.x + Math.cos(i * TAU / 6) * 2.4, y, VORP.z + Math.sin(i * TAU / 6) * 2.4)); tubeGeo([{ p: h, c: '#ffffff', closed: true }, { p: [V(VORP.x - 2.4, y, VORP.z - 2.4), V(VORP.x, y, VORP.z), V(VORP.x + 2.4, y, VORP.z + 2.4)], c: CU.alr }, { p: [V(VORP.x + 2.4, y, VORP.z - 2.4), V(VORP.x, y, VORP.z), V(VORP.x - 2.4, y, VORP.z + 2.4)], c: CU.alr }], VORM.geometry); }
const fisOn = k => S.fis === k || S.fis === 'all';
function stepFis(time) {
  CB.step(fisOn('wx'), time); BAL.visible = fisOn('bal'); VORM.visible = fisOn('nav');
  if (BAL.visible) { BAL.position.set(BALP.x, Y(BALP.ft) + Math.sin(time * 0.6) * 0.25, BALP.z); BAL.rotation.z = Math.sin(time * 0.9) * 0.05; BAL.scale.setScalar(clamp(camera.position.distanceTo(BAL.position) * PX.k * 26, 0.5, 9)); }
}
/* ---------- Alarmdienst: letzte bekannte Position, Ringe in der Farbe der Phase, Anfragen und Meldungen ---------- */
// Wer den Alarmdienst bekommt: Ring um das Flugzeug, durchgezogen = immer, gestrichelt = soweit möglich; das dritte Flugzeug kennt niemand
const SAFE = tubes(3.6, { depthTest: false }); SAFE.renderOrder = 14; scene.add(SAFE);
function stepSafe() { SAFE.visible = !!S.al; if (!S.al) return; const L = []; for (const [o, len, c, d] of [[OWN, OWNL, '#ff3b4a', 0], [CES, CESL, '#ffb020', 22]]) { if (!o.visible) continue; const r = o.scale.x * len * 0.85; L.push({ p: [...Array(64)].map((_, i) => V(o.position.x + Math.cos(i / 64 * TAU) * r, o.position.y, o.position.z + Math.sin(i / 64 * TAU) * r)), c, dash: d, closed: true }); } tubeGeo(L, SAFE.geometry); }
const ALC = ['', '#ffc233', '#ff8a1f', '#ff3b4a'], LOST = 47, lostP = VFR.at(LOST), ALR = tubes(3.4, { depthTest: false }), ALB = flowTubes(3.4, 0.8), RCCP = { x: ZRH.x + 17, z: ZRH.z - 5 }; ALR.renderOrder = 13; ALB.renderOrder = 13; ALB.material.uniforms.uB.value = 0.4; scene.add(ALR, ALB); let albK = '';
HOUSE.rcc = (() => { const g = group(scene), w = mStd('#f1f4f8', { roughness: 0.7 }), r = mStd(CU.alr, { roughness: 0.5 }); mesh(new T.BoxGeometry(1, 0.5, 0.7), w, g, [0, 0.25, 0]); mesh(new T.BoxGeometry(1.06, 0.1, 0.76), r, g, [0, 0.55, 0]); mesh(new T.CylinderGeometry(0.02, 0.02, 0.6, 6), r, g, [0.35, 0.85, 0]); g.position.set(RCCP.x, hY(RCCP.x, RCCP.z), RCCP.z); g.userData = { px: 30, h: 1.2 }; return g; })();
const VFROM = ll(47.4436, 8.2336), VTO = ll(46.161, 8.879);
function stepAlr(time) {
  const a = S.alr; ALR.visible = ALB.visible = a > 0; HOUSE.rcc.visible = a > 0; if (!a) return; const y = Y(lostP.ft), L = [], c = ALC[a], n = a + 1;
  for (let i = 0; i < n; i++) { const u = (time * 0.28 + i / n) % 1, r = 2 + u * (14 + a * 7); L.push({ p: [...Array(48)].map((_, q) => { const x = lostP.x + Math.cos(q / 48 * TAU) * r, z = lostP.z + Math.sin(q / 48 * TAU) * r; return V(x, Math.max(hY(x, z) + 0.3, y - 3), z); }), c, a: 1 - u, closed: true }); }
  L.push({ p: seg(V(lostP.x, hY(lostP.x, lostP.z), lostP.z), V(lostP.x, y + 3, lostP.z), 6), c }); tubeGeo(L, ALR.geometry);
  const k = a + HOUSE.rcc.scale.y.toFixed(1); if (k === albK) return; albK = k; const f = houseTop('zac'), g = p => V(p.x, hY(p.x, p.z) + 0.6, p.z), B = [{ p: bow(f, g(VTO), 0.12), c, dash: 5 }, { p: bow(f, g(VFROM), 0.12), c, dash: 4 }]; if (a === 1) B.push({ p: bow(f, V(lostP.x, y, lostP.z), 0.1), c, a: 0.7, dash: 5 }); if (a >= 1) B.push({ p: bow(f, V(HOUSE.rcc.position.x, HOUSE.rcc.position.y + HOUSE.rcc.scale.y, HOUSE.rcc.position.z), 0.5), c: CU.alr, dash: 3 }); tubeGeo(B, ALB.geometry);
}
/* ---------- Freigabe: der ganze Weg bis zur Freigabegrenze als Band ---------- */
const CLR = flowTubes(9, 1.2); CLR.renderOrder = 11; CLR.material.uniforms.uB.value = 0.3; scene.add(CLR); { const R = fly({}), P0 = []; for (let i = 0; i <= R.nTd; i += 6) P0.push(V(R.X[i], Y(R.FT[i]), R.Z[i])); tubeGeo([{ p: P0, c: '#ffe066', dash: 16 }], CLR.geometry); }
