// Das NDB in echten Massen (m, Halter mit Massstab 0.001): zwei Gittermasten mit T-Antenne, Senderhaus, Erdnetz und Zaun; dazu ein drehbarer
// Prüfrahmen (3 m) am Boden, an dem man die Rahmenantenne ausprobiert, mit Welle, Spannungen und Richtdiagramm.
const G0Y = THR_FT * FTK - 0.003, MH = 24, MD = 26;           // Boden, Masthöhe, halber Mastabstand (m)
const STG = group(ENV, [STN.x, G0Y, STN.z]); STG.scale.setScalar(0.001); STG.rotation.y = 0.5;
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#aeb6be', { metalness: 0.45, roughness: 0.5, envMapIntensity: 0.5 }), hut: mStd('#d9dcde', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r0, r1, h, x, y, z, n) => { const g = new T.CylinderGeometry(r0, r1, h, n || 20); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
const lattice = (x, z, H, w) => { const L = [], C = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const c of C) L.push(stab([x + c[0], 0, z + c[1]], [x + c[0] * 0.55, H, z + c[1] * 0.55], 0.055)); for (let y = 0, k = 0; y < H - 0.5; y += 1.5, k++) { const f = 1 - 0.45 * y / H, g = 1 - 0.45 * Math.min(H, y + 1.5) / H; for (let i = 0; i < 4; i++) { const p = C[i], q = C[(i + 1) % 4], a = k % 2 ? p : q, b = k % 2 ? q : p; L.push(stab([x + a[0] * f, y, z + a[1] * f], [x + b[0] * g, Math.min(H, y + 1.5), z + b[1] * g], 0.03)); } } return L; };
{
  // Masten rot und weiss gestreift
  const R0 = [], W0 = []; for (const sx of [-1, 1]) { const L = lattice(sx * MD, 0, MH, 0.42); L.forEach(g => { g.computeBoundingBox(); }); W0.push(...L); for (let k = 0; k < 4; k++) R0.push(boxG(0.72 - k * 0.1, 2.6, 0.72 - k * 0.1, sx * MD, 3 + k * 6, 0)); }
  mesh(mergeGeo(W0), AM.wh, STG); const rm = mStd('#d63a2a', { roughness: 0.6, envMapIntensity: 0.25, transparent: true, opacity: 0.82 }); mesh(mergeGeo(R0), rm, STG);
  // Antenne: drei Drähte zwischen den Masten, Speiseleitung in der Mitte zum Haus; Isolatoren
  const wire = new T.MeshStandardMaterial({ color: '#c98a4b', roughness: 0.4, metalness: 0.5, emissive: '#7a4a1e', emissiveIntensity: 0.35 }), L = [], sag = x => MH - 1.4 - 1.0 * (1 - (x / MD) ** 2);
  for (const z of [-1.2, 0, 1.2]) for (let i = -8; i < 8; i++) { const x0 = i / 8 * (MD - 1.6), x1 = (i + 1) / 8 * (MD - 1.6); L.push(stab([x0, sag(x0), z], [x1, sag(x1), z], 0.05)); } for (const z of [-1.2, 0, 1.2]) L.push(stab([0, sag(0), z], [0, 14, 0], 0.045)); L.push(stab([0, 14, 0], [0, 3.6, 0], 0.07));
  for (const sx of [-1, 1]) L.push(stab([sx * (MD - 1.6), sag(MD - 1.6), -1.4], [sx * (MD - 1.6), sag(MD - 1.6), 1.4], 0.06)); mesh(mergeGeo(L), wire, STG); mesh(mergeGeo([-1, 1].map(sx => stab([sx * (MD - 1.6), sag(MD - 1.6), 0], [sx * (MD - 0.3), MH - 0.6, 0], 0.09))), AM.wh, STG);
  mesh(mergeGeo([boxG(4.4, 2.7, 3.2, 0, 1.35, 0), boxG(4.7, 0.18, 3.5, 0, 2.78, 0)]), AM.hut, STG); mesh(boxG(0.95, 2.05, 0.08, 1.1, 1.02, 1.62), AM.dk, STG); mesh(cylG(0.16, 0.22, 0.8, 0, 3.2, 0, 14), AM.wh, STG); mesh(boxG(5.4, 0.16, 4.2, 0, 0.08, 0), AM.con, STG);
  // Zaun
  const F = [], fx = 34, fz = 13; for (const [x0, z0, x1, z1] of [[-fx, -fz, fx, -fz], [fx, -fz, fx, fz], [fx, fz, -fx, fz], [-fx, fz, -fx, -fz]]) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 4); for (let i = 0; i < n; i++) { const u = i / n; F.push(stab([lerp(x0, x1, u), 0, lerp(z0, z1, u)], [lerp(x0, x1, u), 1.9, lerp(z0, z1, u)], 0.045)); } for (const h of [0.7, 1.3, 1.85]) F.push(stab([x0, h, z0], [x1, h, z1], 0.018)); } mesh(mergeGeo(F), AM.al, STG);
}
const MLAMP = [-1, 1].map(s => mesh(new T.SphereGeometry(0.35, 14, 10), new T.MeshBasicMaterial({ color: '#ff3b30' }), STG, [s * MD, MH + 0.3, 0]));
// Erdnetz (vergraben), nur in der Nahansicht als feine Linien
const RADL = tubes(1.3); { const L = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; L.push({ p: seg(V(0, 0.15, 0), V(Math.cos(a) * 30, 0.15, Math.sin(a) * 30), 4), c: '#e8a35c', a: 0.75, a1: 0.15 }); } tubeGeo(L, RADL.geometry); RADL.renderOrder = 3; STG.add(RADL); }
const antY = () => G0Y + 0.012;

/* ---------- Prüfrahmen ---------- */
const LPOS = { x: STN.x - 0.6, z: STN.z + 0.02 }, LPY = Math.max(G0Y, hAt(LPOS.x, LPOS.z)), LPG = group(ENV, [LPOS.x, LPY, LPOS.z]); LPG.scale.setScalar(0.001);
const LTO = w360(Math.atan2(STN.x - LPOS.x, -(STN.z - LPOS.z)) / DEG), LW = 1.5, LCY = 3.4;   // Richtung zur Station, halbe Rahmenbreite, Höhe der Mitte
const LFR = group(LPG, [0, LCY, 0]), copper = new T.MeshStandardMaterial({ color: '#e08a3c', roughness: 0.35, metalness: 0.6, emissive: '#8a4a14', emissiveIntensity: 0.4 });
mesh(mergeGeo([boxG(LW * 2 + 0.14, 0.14, 0.14, 0, LW, 0), boxG(LW * 2 + 0.14, 0.14, 0.14, 0, -LW, 0)]), AM.wh, LFR); mesh(mergeGeo([boxG(0.16, LW * 2, 0.16, -LW, 0, 0), boxG(0.16, LW * 2, 0.16, LW, 0, 0)]), copper, LFR); mesh(cylG(0.05, 0.05, LW * 2, 0, 0, 0, 10), AM.al, LFR);
mesh(mergeGeo([cylG(0.09, 0.09, LCY - LW, 0, (LCY - LW) / 2, 0, 14), ...[0, 1, 2].map(i => stab([0, 1.1, 0], [Math.cos(i * TAU / 3) * 1.1, 0, Math.sin(i * TAU / 3) * 1.1], 0.05))]), AM.dk, LPG);
const SENSE = group(LPG); mesh(cylG(0.05, 0.06, 6.2, 0, 3.1, 0, 10), mStd('#22c55e', { emissive: '#16a34a', emissiveIntensity: 0.5 }), SENSE, [0, 0, -2.6]);
const VA = [arrow(CAMB, 0.09), arrow(CAMB, 0.09)]; VA.forEach(a => LFR.add(a)); const LSUM = arrow('#ffffff', 0.12); LPG.add(LSUM);
// Richtdiagramm um den Rahmen: Acht (Rahmen), Kreis (Hilfsantenne), Herzkurve (beide)
const PR0 = 5.2, polP = f => [...Array(121)].map((_, i) => { const a = i / 120 * TAU, r = f(i * 3) * PR0; return V(Math.cos(a) * r, 0, Math.sin(a) * r); });
const fillG = P => { const s = new T.Shape(); P.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p.x, -p.z)); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; }, fillM = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, fog: false });
const PAT8 = group(LFR), PATC = group(LFR), PATO = group(LPG, [0, LCY, 0]);
{ const lob = s => { const L = [V(0, 0, 0)]; for (let a = -90; a <= 90; a += 3) { const r = Math.cos(a * DEG) * PR0; L.push(V(s * Math.cos(a * DEG) * r, 0, Math.sin(a * DEG) * r)); } return L; }; for (const [s, c] of [[1, CGW], [-1, CAMB]]) { const P = lob(s); mesh(fillG(P), fillM(c, 0.26), PAT8).renderOrder = 4; const t = tubes(2.6); tubeGeo([{ p: P, c, closed: true }], t.geometry); t.renderOrder = 5; PAT8.add(t); }
  const C1 = polP(a => cardV(a)); mesh(fillG(C1), fillM(CNDL, 0.26), PATC).renderOrder = 4; const t = tubes(3); tubeGeo([{ p: C1, c: CNDL }], t.geometry); t.renderOrder = 5; PATC.add(t); const O = tubes(2.2); tubeGeo([{ p: polP(() => 0.5), c: CGRN, dash: 40 }], O.geometry); O.renderOrder = 5; PATO.add(O); }
// Welle: senkrechtes elektrisches Feld auf dem Weg von der Station. Wellenlänge im Bild 14 m statt 857 m
const WLAM = 14, EW = tubes(2.2), LDIR = tubes(2.2); EW.renderOrder = 6; LPG.add(EW, LDIR); { const d = dirT(LTO); tubeGeo([{ p: seg(V(0, 0.12, 0), V(d.x * 40, 0.12, d.z * 40), 40), c: '#ffffff', a: 0.9, dash: 24 }], LDIR.geometry); }
function placeStation(dt) {
  const lv = S.view === 'loop', on = !failed(); MLAMP.forEach(m => m.scale.setScalar(S.night ? 1.6 : 1)); RADL.visible = S.view === 'stn'; LPG.visible = lv; if (!lv) return;
  LFR.rotation.y = headRot(LTO + S.lt); SENSE.visible = S.sense; PATO.visible = S.sense && S.pat; PATC.visible = S.sense && S.pat; PAT8.visible = !S.sense && S.pat;
  const k = TAU / WLAM, w = WT * 2.2, c = Math.cos(S.lt * DEG), d = dirT(LTO), E = s => Math.sin(k * s + w), L = [], P = []; for (let i = 0; i <= 96; i++) { const s = -9 + i * 0.4; P.push(V(d.x * s, LCY + 1.5 * E(s), d.z * s)); if (i % 2 === 0) L.push({ p: [V(d.x * s, LCY, d.z * s), V(d.x * s, LCY + 0.75 * E(s), d.z * s), V(d.x * s, LCY + 1.5 * E(s), d.z * s)], c: CGRN, a: 0.5 }); } L.push({ p: P, c: CGRN, a: 1 }); tubeGeo(on ? L : [], EW.geometry);
  // Spannung in den beiden Seiten (+x-Seite liegt um halbe Breite · cos näher an der Station)
  const e = [E(-LW * c), E(LW * c)]; VA.forEach((a, i) => { const v = e[i] * 1.35; a.set(V(i ? LW + 0.45 : -LW - 0.45, 0, 0), V(0, Math.sign(v) || 1, 0), Math.abs(v)); }); S.lv = e; const df = (e[1] - e[0]) * 1.1; LSUM.set(V(0, LCY + LW + 0.5, 0), V(0, 1, 0), Math.abs(df)); LSUM.visible = !S.pat && Math.abs(df) > 0.03; VA.forEach(a => { a.visible = !S.pat; });
}
