// Stand «Kabinentür»: Rumpfausschnitt mit Tür, Anschlägen, Sperrhaken, Griff, Druckanzeige und Tragarm. Aussen ist +z, die Nase liegt links (−x).
const DR = { u: 0, v: 0, msg: '', msgT: 0, rise: 0, fly: 0 };
const DG = group(HALL), RB = 1.975, FY = 1.15, YC = FY + 0.43, ZC = -0.6;
const barrel = (x, y, off) => V(x, y, ZC + Math.sqrt(Math.max(0.0001, Math.pow(RB + (off || 0), 2) - (y - YC) * (y - YC))));
const barA = (x, a, off) => V(x, YC + Math.sin(a) * (RB + (off || 0)), ZC + Math.cos(a) * (RB + (off || 0)));
const aOf = y => Math.asin(clamp((y - YC) / RB, -1, 1));
// Hautstück: x0…x1, Winkel a0…a1, aussen und innen, mit Rand
function shell(x0, x1, a0, a1, off, th, mat, parent, n) {
  const nx = 6, na = n || 16, pos = [], idx = [], push = p => pos.push(p.x, p.y, p.z), G2 = (o, flip) => { const b = pos.length / 3; for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) push(barA(lerp(x0, x1, i / nx), lerp(a0, a1, j / na), o)); for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = b + i * (na + 1) + j, c = a + na + 1; flip ? idx.push(a, a + 1, c, c, a + 1, c + 1) : idx.push(a, c, a + 1, c, c + 1, a + 1); } };
  G2(off, false); G2(off - th, true);
  const strip = f => { const b = pos.length / 3, m = 16; for (let i = 0; i <= m; i++) { push(f(i / m, off)); push(f(i / m, off - th)); } for (let i = 0; i < m; i++) { const a = b + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } };
  strip((u, o) => barA(x0, lerp(a0, a1, u), o)); strip((u, o) => barA(x1, lerp(a1, a0, u), o)); strip((u, o) => barA(lerp(x1, x0, u), a0, o)); strip((u, o) => barA(lerp(x0, x1, u), a1, o));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, mat, parent); m.castShadow = m.receiveShadow = true; return m;
}
const SMt = { skin: mStd('#eef2f6', { roughness: 0.36, metalness: 0.1, side: T.DoubleSide }), frame: mStd('#8fa46a', { roughness: 0.55, metalness: 0.3 }), rib: mStd('#a9b7c6', { roughness: 0.45, metalness: 0.5 }), door: mStd('#f7f9fb', { roughness: 0.32, metalness: 0.1, side: T.DoubleSide, transparent: true }), beam: mStd('#c5d0db', { roughness: 0.4, metalness: 0.55 }),
  cdoor: mStd('#f7f9fb', { roughness: 0.32, side: T.DoubleSide }), near: mStd('#eef2f6', { roughness: 0.36, metalness: 0.1, side: T.DoubleSide, transparent: true }), stop: mStd('#e8590c', { roughness: 0.35, metalness: 0.3, emissive: '#ff5a1c', emissiveIntensity: 0 }), fit: mStd('#1d6fe0', { roughness: 0.35, metalness: 0.3 }), hook: mStd('#16a34a', { roughness: 0.35, metalness: 0.3 }), seal: mStd('#1a1d21', { roughness: 0.9 }), handle: mStd('#d8262e', { roughness: 0.35 }), floor: mStd('#5f6b7a', { roughness: 0.8 }), lining: mStd('#dcdad3', { roughness: 0.85 }) };
const DW = 0.405, D0 = FY + 0.05, D1 = FY + 1.90, GAP = 0.075, HX = 1.75, SY = [0.16, 0.45, 0.74, 1.03, 1.32, 1.61].map(h => FY + 0.05 + h);
const bxr = (w, h, d, m, p, parent, a) => { const q = mesh(new T.BoxGeometry(w, h, d), m, parent, [p.x, p.y, p.z]); if (a !== undefined) q.rotation.x = -a; q.castShadow = q.receiveShadow = true; return q; };
{
  const A0 = -1.0, A1 = 1.32, wo = DW + GAP, a0 = aOf(D0 - GAP), a1 = aOf(D1 + GAP);
  for (const s of [-1, 1]) { const w = wo + 0.13, X = (a, b) => s < 0 ? [-b, -a] : [a, b]; shell(...X(w, HX), A0, A1, 0, 0.02, SMt.skin, DG, 30); shell(...X(wo, w), A0, a0, 0, 0.02, SMt.skin, DG); shell(...X(wo, w), a1, A1, 0, 0.02, SMt.skin, DG); shell(...X(wo, w), a0, a1, 0, 0.02, SMt.near, DG, 24).renderOrder = 2; } shell(-wo, wo, A0, a0, 0, 0.02, SMt.skin, DG); shell(-wo, wo, a1, A1, 0, 0.02, SMt.skin, DG);
  for (const x of [-wo - 0.05, wo + 0.05]) shell(x - 0.045, x + 0.045, A0, A1, -0.02, 0.16, SMt.frame, DG, 30);
  for (const x of [-1.68, -1.12, 1.12, 1.68]) shell(x - 0.02, x + 0.02, A0, A1, -0.02, 0.1, SMt.rib, DG, 30);
  for (let i = 0; i < 9; i++) { const a = lerp(A0 + 0.08, A1 - 0.08, i / 8); for (const s of [-1, 1]) shell(s < 0 ? -HX : wo + 0.1, s < 0 ? -wo - 0.1 : HX, a - 0.008, a + 0.008, -0.02, 0.045, SMt.rib, DG, 2); }
  shell(-wo - 0.09, wo + 0.09, a0 - 0.05, a0, -0.02, 0.16, SMt.frame, DG, 4); shell(-wo - 0.09, wo + 0.09, a1, a1 + 0.05, -0.02, 0.16, SMt.frame, DG, 4);
  // Kabinenboden und Ständer
  bxr(HX * 2, 0.06, 1.7, SMt.floor, V(0, FY - 0.03, ZC + 0.98), DG); for (const x of [-1.6, 1.6]) for (const z of [ZC + 0.25, ZC + 1.05]) bxr(0.1, FY - 0.06, 0.1, M.dark, V(x, (FY - 0.06) / 2, z), DG); bxr(3.4, 0.1, 0.1, M.dark, V(0, 0.05, ZC + 0.25), DG); bxr(3.4, 0.1, 0.1, M.dark, V(0, 0.05, ZC + 1.05), DG);
  // Anschläge am Rahmen, je sechs auf beiden Seiten: sie liegen aussen vor den Beschlägen der Tür
  DR.stops = []; for (const s of [-1, 1]) for (const y of SY) { const p = barrel(s * (wo - 0.022), y, -0.045); const b = bxr(0.066, 0.075, 0.04, SMt.stop, p, DG, aOf(y)); DR.stops.push(b); }
  // Rollen für die Sperrhaken
  for (const s of [-1, 1]) { const p = barrel(s * (wo - 0.015), D0 + 0.03, -0.12); mesh(new T.CylinderGeometry(0.022, 0.022, 0.06, 18), M.steel, DG, [p.x, p.y, p.z], [0, 0, Math.PI / 2]).castShadow = true; }
}
/* ---------- Türblatt ---------- */
const LEAF = group(DG);
{
  const w2 = DW + 0.062, a0 = aOf(D0 - 0.06), a1 = aOf(D1 + 0.06);
  DR.skin = shell(-w2, w2, a0, a1, 0.004, 0.012, SMt.door, LEAF, 24); DR.skin.renderOrder = 3;
  for (const s of [-1, 1]) shell(s * DW - 0.02, s * DW + 0.02, aOf(D0), aOf(D1), -0.02, 0.11, SMt.beam, LEAF, 20);
  for (const y of [D0 + 0.02, ...SY, D1 - 0.02]) shell(-DW, DW, aOf(y) - 0.011, aOf(y) + 0.011, -0.02, 0.09, SMt.beam, LEAF, 2);
  // Dichtung rundum
  const P = [], e = (x, y) => P.push(barrel(x, y, -0.024)), ww = DW + 0.05; for (let i = 0; i < 6; i++) e(lerp(-ww, ww, i / 6), D0 - 0.045); for (let i = 0; i < 20; i++) e(ww, lerp(D0 - 0.045, D1 + 0.045, i / 20)); for (let i = 0; i < 6; i++) e(lerp(ww, -ww, i / 6), D1 + 0.045); for (let i = 0; i < 20; i++) e(-ww, lerp(D1 + 0.045, D0 - 0.045, i / 20));
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P, true, 'catmullrom', 0.02), 200, 0.013, 8, true), SMt.seal, LEAF);
  // Beschläge der Tür: gleiche Höhe wie die Anschläge, eine Handbreit weiter innen
  for (const s of [-1, 1]) for (const y of SY) { const p = barrel(s * (DW + 0.03), y, -0.083); bxr(0.08, 0.065, 0.036, SMt.fit, p, LEAF, aOf(y)); }
  // Sperrwelle mit zwei Haken unten, Griff innen, Griffklappe aussen
  const ys = D0 + 0.12, ps = barrel(0, ys, -0.13); mesh(new T.CylinderGeometry(0.014, 0.014, DW * 2 + 0.06, 14), M.steel, LEAF, [0, ps.y, ps.z], [0, 0, Math.PI / 2]);
  DR.hooks = [-1, 1].map(s => { const g = group(LEAF, [s * (DW + 0.035), ps.y, ps.z]), sh = new T.Shape(); sh.moveTo(-0.022, 0.03); sh.lineTo(0.022, 0.03); sh.lineTo(0.022, -0.075); sh.absarc(0, -0.09, 0.048, 0.4, -Math.PI * 1.05, true); sh.lineTo(-0.026, -0.09); sh.absarc(0, -0.09, 0.026, Math.PI, 0.7, false); sh.lineTo(-0.022, -0.05); const m = mesh(new T.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 14 }), SMt.hook, g, [-0.01, 0, 0], [0, Math.PI / 2, 0]); m.castShadow = true; return g; });
  const hy = D0 + 0.98, ph = barrel(0, hy, -0.14); DR.hIn = group(LEAF, [0.12, ph.y, ph.z]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.06, 20), M.steel, DR.hIn, [0, 0, 0], [Math.PI / 2, 0, 0]); { const q = mesh(new T.BoxGeometry(0.045, 0.32, 0.025), SMt.handle, DR.hIn, [0, -0.14, -0.035]); q.castShadow = true; }
  mesh(new T.CylinderGeometry(0.008, 0.008, hy - ys, 10), M.steel, LEAF, [0.12, (hy + ys) / 2, ps.z - 0.01 + (ph.z - ps.z) * 0.5], [Math.atan2(ps.z - ph.z, hy - ys), 0, 0]);
  const po = barrel(0.0, hy - 0.05, 0.006); mesh(new T.BoxGeometry(0.26, 0.12, 0.008), mStd('#c2cbd5', { roughness: 0.4, metalness: 0.4 }), LEAF, [0, po.y, po.z]).rotation.x = -aOf(hy); DR.hOut = group(LEAF, [0, po.y + 0.035, po.z + 0.008]); mesh(new T.BoxGeometry(0.2, 0.035, 0.014), SMt.handle, DR.hOut, [0, -0.02, 0]);
  // Türfenster und rote Lampe für den Restdruck
  const pw = barrel(0, D0 + 1.36, 0.006), wa = -aOf(D0 + 1.36), win = mesh(new T.CylinderGeometry(0.085, 0.085, 0.02, 40), mStd('#26313d', { roughness: 0.3, metalness: 0.1 }), LEAF, [0, pw.y, pw.z], [Math.PI / 2 + wa, 0, 0]); void win; mesh(new T.TorusGeometry(0.092, 0.01, 10, 48), M.alu, LEAF, [0, pw.y, pw.z + 0.004], [wa, 0, 0]);
  DR.lampM = new T.MeshBasicMaterial({ color: lin('#4a1216'), toneMapped: false }); DR.lamp = mesh(new T.CircleGeometry(0.024, 24), DR.lampM, LEAF, [0, pw.y - 0.035, pw.z + 0.0135], [wa, 0, 0]); DR.lampI = mesh(new T.CircleGeometry(0.026, 24), DR.lampM, LEAF, [0, pw.y - 0.03, pw.z - 0.17], [0, Math.PI, 0]);
  DR.halo = new T.Sprite(new T.SpriteMaterial({ map: (() => { const c = canvasTex(64, 64), g = c.g.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,90,90,.9)'); g.addColorStop(1, 'rgba(255,40,40,0)'); c.g.fillStyle = g; c.g.fillRect(0, 0, 64, 64); return c.t; })(), transparent: true, depthWrite: false, toneMapped: false })); DR.halo.scale.setScalar(0.22); DR.halo.position.set(0, pw.y - 0.035, pw.z + 0.03); LEAF.add(DR.halo);
  // Rutschenkasten innen
  const pk = barrel(0, D0 + 0.42, -0.2); const pack = mesh(new T.BoxGeometry(DW * 1.7, 0.42, 0.14), mStd('#aeb6be', { roughness: 0.8 }), LEAF, [0, pk.y, pk.z - 0.02]); pack.castShadow = true; DR.pack = pack;
}
// Tragarm vom vorderen Rahmen zur Türmitte
const ARM = mesh(new T.BoxGeometry(1, 0.09, 0.045), M.alu, DG); ARM.castShadow = true; const ARMJ = [0, 1].map(() => mesh(new T.CylinderGeometry(0.035, 0.035, 0.16, 18), M.steel, DG));
// Druckpfeile: innen nach aussen (bernstein), Gegenkraft der Anschläge (orange)
const DPA = []; for (const x of [-0.2, 0.2]) for (const y of [0.3, 0.62, 1.2, 1.62]) { const a = arrow('#f2a516', 0.013); a.userData.o = [x, D0 + y]; DG.add(a); DPA.push(a); }
let doorT = 0;
function tryDoor(up) {                                                          // Griff nach oben (true) oder zu
  if (up && !R.canOpen(S.psi)) { S.want = 0; DR.jam = 1.2; DR.msg = 'jam'; } else { S.want = up ? 1 : 0; DR.msg = up && R.violent(S.psi) ? 'violent' : ''; DR.kick = DR.msg === 'violent'; }
}
function resetDoor() { Object.assign(DR, { u: S.want, jam: 0, msg: '', rise: 0, fly: 0, kick: false, cyc: 0 }); doorT = 0; }
function placeDoor(dt) {
  doorT += dt; DR.jam = Math.max(0, (DR.jam || 0) - dt);
  // ohne Sicherung kriecht die Tür mit jedem Flug etwas höher, bis die Beschläge zwischen den Anschlägen durchrutschen
  if (!S.bolts) { if (DR.fly <= 0) { DR.cyc = (DR.cyc || 0) + dt / 2.4; DR.rise = Math.min(0.075, Math.floor(DR.cyc) * 0.013 + 0.013 * smooth(DR.cyc % 1, 0.7, 1)); const k = DR.cyc % 1; DR.p = 8 * smooth(k, 0, 0.3) * (1 - smooth(k, 0.55, 0.7)); if (DR.rise >= 0.064 && DR.p > 3) DR.fly = 0.001; } else { DR.fly += dt; DR.p = 0; } } else { DR.rise = 0; DR.fly = 0; DR.p = S.psi; if (DR.u > 0.25) { S.psi = Math.max(0, S.psi - dt * 2); } }
  const sp = DR.kick ? 1.6 : 0.42; DR.u = dt > 0 ? clamp(DR.u + Math.sign(S.want - DR.u) * Math.min(Math.abs(S.want - DR.u), dt * sp), 0, 1) : S.want; if (Math.abs(DR.u - S.want) < 1e-4) DR.kick = false;
  const j = DR.jam > 0 ? Math.sin(Math.min(1, (1.2 - DR.jam) / 0.3) * Math.PI / 2) * (DR.jam > 0.3 ? 1 : DR.jam / 0.3) : 0, q = R.doorPose(DR.u), f = DR.fly;
  LEAF.position.set(-q.fwd * 1.08, q.up + DR.rise - 0.5 * 9.81 * f * f * 0.6, q.out + (f > 0 ? 16 * f * f + 2 * f : 0)); LEAF.rotation.set(f * 1.6, 0, f * 0.7); LEAF.visible = f < 1.6 && !(LEAF.position.y < -3);
  DR.hIn.rotation.z = (q.handle + 0.12 * j) * 2.0; DR.hOut.rotation.x = -(q.handle + 0.2 * j) * 0.9; DR.hooks.forEach(h => { h.rotation.x = (1 - q.hook) * 1.15; h.visible = S.bolts; });
  const p0 = barrel(-DW - 0.19, D0 + 0.95, -0.2), p1 = barrel(-0.18, D0 + 0.95, -0.19).add(V(LEAF.position.x, q.up, q.out)), d = p1.clone().sub(p0), l = d.length(); ARM.visible = ARMJ[1].visible = !f; ARM.position.copy(p0).addScaledVector(d, 0.5); ARM.scale.x = l; ARM.rotation.y = -Math.atan2(d.z, d.x); ARM.position.y = p0.y; ARMJ[0].position.copy(p0); ARMJ[1].position.copy(p1);
  const load = clamp(DR.p / 8, 0, 1) * (DR.u < 0.05 && !f ? 1 : 0); SMt.stop.emissiveIntensity = 0.1 + 1.1 * load;
  for (const a of DPA) { const [x, y] = a.userData.o; a.set(barrel(x, y, -0.32 - 0.62 * clamp(DR.p / 8, 0, 1)), V(0, 0, 1), DR.p > 0.02 && DR.u < 0.12 && !f ? 0.1 + 0.62 * clamp(DR.p / 8, 0, 1) : 0); }
  for (const m of [SMt.door, SMt.near]) { m.opacity = S.cut ? 0.13 : 1; m.depthWrite = !S.cut; } DR.pack.visible = !S.cut;
  const lit = DR.p > 0.05 && DR.p < 3 && S.bolts && DR.u < 0.3 && Math.sin(doorT * 9) > -0.1; DR.lampM.color.copy(lin(lit ? '#ff3b3b' : '#4a1216')); DR.halo.visible = lit;
}
// In der Nahansicht «Stop» sind Rahmen und Rippen durchsichtig, in «Hooks» die Haut der Frachttür
function ghost() { const g = S.place === 'door' && S.view === 'stop' && S.cut, set = (m, on, o) => { if (m.transparent !== on) { m.transparent = on; m.needsUpdate = true; } m.opacity = on ? o : 1; m.depthWrite = !on; }; set(SMt.frame, g, 0.22); set(SMt.beam, g, 0.22); set(SMt.cdoor, S.place === 'cargo' && S.view === 'hold', 0.16); }
