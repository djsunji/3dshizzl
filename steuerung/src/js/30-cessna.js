// Cessna 172 (cessna-172/src, geschnitten von propeller/src/c172-auszug.js): fliegt in der Bildmitte, Ruder bewegen sich, Pfeile für Auftrieb und Widerstand,
// Trimmklappe, Massenausgleich am Querruder, Querruderflattern und Divergenz.
const C1G = group(scene); let C1;
try { C1 = makeC172(T); } catch (e) { console.error('C172', e); fail('The aircraft could not be built.'); throw e; }
C1.root.rotation.z = 0; C1G.add(C1.root); C1G.rotation.order = 'YZX';
C1.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
const CB = C1.byId, CP = (z, f, up) => C1.wingPt(z, f, up);
tint(CB.elevator.g, CC.elev); tint(CB.rudder.g, CC.rud); tint(CB['trim-tab'].g, CC.tab);
const CU = flexU(C1G, 5.52);
for (let i = 0; i < NW; i++) { const z = i / (NW - 1) * 5.52; CU.uX.value[i] = lerp(CP(z, 0, true).x, CP(z, 1, true).x, 0.38); }
// Massenausgleich: Bleistücke an der unteren Nasenkante des Querruders
const BALW = [];
[1, -1].forEach(s => { const h = CB.ailerons.hinges[s]; for (let i = 0; i < 6; i++) { const z = s * (2.75 + i * 0.44), p = CP(z, 0.752, false).add(V(0.012, -0.004, 0)), m = mesh(new T.BoxGeometry(0.055, 0.035, 0.3), mStd('#3c4650', { metalness: 0.8, roughness: 0.35 }), null, [p.x, p.y, p.z]); h.add(m); BALW.push(m); } });
BALW.forEach(b => { b.userData.noTint = true; });
['wings', 'flaps', 'ailerons'].forEach(id => flexGroup(CB[id].g, CU, 'c172')); tint(CB.ailerons.g, CC.ail, true);
const CAR = { lift: [], drag: [] };
for (const s of [1, -1]) { for (const z of [3.1, 4.4]) CAR.lift.push({ s, z: s * z, a: arrow(CC.lift, 0.035) }); CAR.drag.push({ s, z: s * 4, a: arrow(CC.drag, 0.045) }); }
Object.values(CAR).flat().forEach(o => C1G.add(o.a));
const YAWA = turnArrow(CC.drag, 1.25, 0.03, 'y'); YAWA.position.set(0.2, 1.25, 0); C1G.add(YAWA);
const TAILA = arrow(CC.elev, 0.045), RUDA = arrow(CC.rud, 0.045), TABA = arrow(CC.tab, 0.025); C1G.add(TAILA, RUDA, TABA);
const CS = { s: { ph: 0, p: 0, ps: 0, r: 0, th: 0, hd: 0 }, u: { a: 0, e: 0, r: 0, kt: 80, type: 'diff' }, t: 0, f: { y: 0, v: 0, a: 0, w: 0 }, vf: Infinity, tw: 0, prop: 0, kick: 0, next: 1 };
const FTR = { y: [], a: [] };                                           // Verlauf für die Anzeige oben rechts
function ftrPush(y, a) { FTR.y.push(y); FTR.a.push(a); if (FTR.y.length > 200) { FTR.y.shift(); FTR.a.shift(); } }
// Vorführungen: Sollwerte über die Zeit, die Querruder regeln auf die Schräglage
function demoC(t) {
  const s = CS.s, u = CS.u, bank = b => clamp((b - s.ph) * 0.09 - s.p * 0.018, -1, 1); u.a = u.e = u.r = 0;
  if (S.demo === 'roll') { const k = t % 12, B = S.view === 'ail' ? 9 : 32, b = k < 1 ? 0 : k < 4.6 ? B : k < 10 ? -B : 0; u.a = bank(b); }
  else if (S.demo === 'yaw') { const k = t % 11; u.r = k > 1 && k < 3.6 ? 1 : k > 6.4 && k < 9 ? -1 : 0; u.a = u.r ? 0 : bank(0); }
  else if (S.demo === 'pitch') { const k = t % 9; u.e = k > 0.8 && k < 3.2 ? 0.7 : k > 5 && k < 7.2 ? -0.6 : 0; u.a = bank(0); }
  else if (S.demo === 'level') { u.a = bank(0); if (Math.abs(s.ph) < 0.5 && Math.abs(s.p) < 0.5) S.demo = ''; }
}
const liftK = z => 1.35 * Math.sqrt(1 - (z / 5.9) ** 2);
function placeC172(dt) {
  const s = CS.s, u = CS.u, fly = S.cm === 'fly'; CS.t += dt; u.kt = S.ckt; u.type = S.type;
  if (S.demo && fly) demoC(CS.t); else { const k = 1 - Math.exp(-dt * 9); u.a += (S.a - u.a) * k; u.e += (S.e - u.e) * k; u.r += (S.r - u.r) * k; }
  if (S.co) u.r = clamp(-R.adverse(u.type, u.a, u.kt) / R.RUDD + (S.demo ? 0 : S.r), -1, 1);
  if (fly) R.c172Step(s, u, dt); else { for (const k of ['ph', 'p', 'ps', 'r', 'th']) s[k] *= Math.exp(-dt * 3); u.a = u.e = u.r = 0; }
  s.ph = clamp(s.ph, -65, 65); if (S.view === 'tab') { s.th = 0; s.ph *= Math.exp(-dt * 3); }
  C1.setSurfaces({ flap: 0, roll: u.a, pitch: u.e, yaw: u.r, trim: S.trim });
  const A = R.AIL[S.type];                                              // Hinterkante nach unten positiv
  let dR = -(u.a > 0 ? A.up : A.dn) * u.a, dL = (u.a > 0 ? A.dn : A.up) * u.a, bend = 0, amp = 0; CS.tw = 0;
  if (S.cm === 'flut') {
    const p = R.ailPar(S), key = [S.bal, S.play, S.ice].join(); if (CS.k !== key) { CS.k = key; CS.vf = R.vFlutter(p, 320); }
    CS.next -= dt; let kick = 0; if (CS.kick > 0) { kick = 15 * (CS.kick > 0.06 ? 1 : 0); CS.kick -= dt; } else if (CS.next < 0) { CS.next = 4; CS.kick = 0.1; }
    if (dt > 0) R.fStep(CS.f, p, S.fkt, dt, { y: 1, a: 0.3 }, kick); amp = Math.hypot(CS.f.y / 0.14, CS.f.a / 0.35); bend = CS.f.y * 2.0; dR = CS.f.a / DEG; dL = -dR; ftrPush(CS.f.y / 0.18, CS.f.a / 0.5);
  } else if (S.cm === 'div') { const want = R.divTwist(S.dkt); CS.dv = CS.dv === undefined ? want : CS.dv + (want - CS.dv) * Math.min(1, dt * 2.2); CS.tw = CS.dv; }
  CS.amp = amp; CS.ab = bend;
  CB.ailerons.hinges[1].pivot.rotation.z = dR * DEG; CB.ailerons.hinges[-1].pivot.rotation.z = dL * DEG; CS.dR = dR; CS.dL = dL;
  for (let i = 0; i < NW; i++) { const z = i / (NW - 1) * 5.52, k = clamp((z - 2.3) / 3.2, 0, 1); CU.uW.value[i] = S.cm === 'flut' ? bend * Math.pow(k, 1.7) : S.cm === 'div' ? CS.tw / 14 * 0.45 * k * k : 0; CU.uT.value[i] = CS.tw * DEG * Math.pow(z / 5.52, 1.2) * smooth(z, 0.5, 1.4); }
  CU.uSgn.value = S.cm === 'flut' ? -1 : 1;
  C1G.rotation.set(s.ph * DEG, -s.ps * DEG, s.th * DEG); flexSync(CU);
  CS.prop += dt * 21; C1.propSpin.rotation.x = CS.prop;
  BALW.forEach(b => { b.visible = S.cm === 'flut' && S.bal > 0.02; b.scale.set(0.5 + 0.5 * S.bal, 0.5 + 0.5 * S.bal, S.bal); });
  // Pfeile
  const on = S.arrows, main = fly && !['tail', 'fin', 'tab'].includes(S.view);
  for (const o of CAR.lift) { const dn = o.s > 0 ? dR : dL, p = CP(o.z, 0.3, true); p.y += o.s * (S.cm === 'flut' ? arr(CU.uW.value, o.z, 5.52) : 0) + (S.cm === 'div' ? arr(CU.uW.value, o.z, 5.52) : 0) + 0.05; const L = liftK(o.z) * (S.cm === 'div' ? 0.6 + CS.tw * 0.13 : S.cm === 'flut' ? 0.6 : 1) + dn * (S.cm === 'flut' ? 0.024 : 0.036); o.a.set(p, V(0, 1, 0), on && (main || S.cm !== 'fly') ? Math.max(0.12, L) : 0); }
  for (const o of CAR.drag) { const dn = o.s > 0 ? dR : dL, up = Math.max(0, -dn), p = CP(o.z, 1, true); p.y -= 0.02; const k = clamp((90 / S.ckt) ** 2, 0.4, 2), ind = 0.45 + 0.03 * dn * k, fr = S.type === 'frise' ? up * 0.024 * k : S.type === 'diff' ? up * 0.006 * k : 0; o.a.set(p.add(V(-0.08, 0, 0)), V(-1, 0, 0), on && main ? Math.max(0.12, ind + fr) : 0); }
  YAWA.set(on && main && !S.co ? clamp(R.adverse(S.type, u.a, S.ckt) / 9, -1, 1) : 0);
  const tl = u.e * 1.3 * (S.ckt / 100) ** 2;
  TAILA.set(V(-5.85, tl > 0 ? 1.6 : -0.9, 0.95), V(0, tl > 0 ? -1 : 1, 0), on && fly && S.view !== 'tab' ? Math.abs(tl) : 0);
  const ry = u.r * 1.2 * (S.ckt / 100) ** 2; RUDA.set(V(-6.2, 1.25, ry > 0 ? 0.12 : -0.12), V(0, 0, ry > 0 ? 1 : -1), 0);
  // Seitenruder rechts: Hinterkante rechts, Kraft am Heck nach links
  if (on && fly && S.view !== 'tab' && Math.abs(ry) > 0.03) RUDA.set(V(-6.2, 1.25, ry > 0 ? 0.25 + Math.abs(ry) : -0.25 - Math.abs(ry)), V(0, 0, ry > 0 ? -1 : 1), Math.abs(ry));
  const tb = S.trim; TABA.set(V(-6.5, tb > 0 ? -0.35 : 0.75, 0.55), V(0, tb > 0 ? 1 : -1, 0), on && S.view === 'tab' && Math.abs(tb) > 0.05 ? 0.42 * Math.abs(tb) : 0);
}
