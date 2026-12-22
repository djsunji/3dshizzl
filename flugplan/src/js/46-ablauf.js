// Der Tag auf dem Vorfeld: Abfertigung bis «ready», warten auf den Slot, Zurückstossen, Rollen, Start. Wege in Metern, Zeiten aus DAY.
const poly = P => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L[L.length - 1] }; };
const arc = (cx, cz, r, a0, a1) => Array.from({ length: 17 }, (_, i) => { const a = lerp(a0, a1, i / 16); return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
function on(p, s) { s = clamp(s, 0, p.len); let i = 1; while (i < p.P.length - 1 && s > p.L[i]) i++; const a = p.P[i - 1], b = p.P[i], u = (s - p.L[i - 1]) / Math.max(1e-6, p.L[i] - p.L[i - 1]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
const PUSHP = poly([[0, 0], ...arc(-32, -30, 30, Math.PI / 2, Math.PI), [-62, -50]]);
const TAXIP = poly([[-62, -50], [-62, 160], ...arc(-92, 160, 30, 0, Math.PI / 2), [-1540, 190], ...arc(-1540, 220, 30, -Math.PI / 2, -Math.PI), [-1570, 300], ...arc(-1540, 300, 30, Math.PI, Math.PI / 2), [-1530, 330]]);
const TOA = 2.35, TOS = 41, LIFT = -1530 + TOA * TOS * TOS / 2;           // Beschleunigung m/s², Startlauf 41 s
const ACP = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, air: false };
function gearTo(g) { if (!E || !E.gearN) return; const e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2; E.gearN.grp.rotation.z = (1 - e) * 92 * DEG; for (const m of E.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); } for (const b of E.braces || []) b.visible = g > 0.55; }
function poseAircraft(t) {
  const A = ACP; A.y = 0; A.pitch = 0; A.air = false; let gear = 1;
  if (t <= DAY.push) Object.assign(A, { x: 0, z: 0, yaw: 0 });
  else if (t < DAY.taxi) { const p = on(PUSHP, PUSHP.len * smooth(t, DAY.push, DAY.push + 3)); A.x = p[0]; A.z = p[1]; A.yaw = -(p[2] + Math.PI); if (t <= DAY.push + 0.001) A.yaw = 0; }
  else {
    const t0 = DAY.to - TOS / 60, u = clamp((t - DAY.taxi) / (t0 - 0.6 - DAY.taxi), 0, 1);
    if (t < t0) { const p = on(TAXIP, TAXIP.len * (0.5 * u + 0.5 * u * u * (3 - 2 * u))); A.x = p[0]; A.z = p[1]; A.yaw = -p[2]; }
    else { const s = (t - t0) * 60, af = Math.max(0, s - TOS), v = TOA * TOS; A.z = 330; A.yaw = 0; A.x = s < TOS ? -1530 + TOA * s * s / 2 : LIFT + v * af * 0.97; A.y = af < 6 ? 1.3 * af * af / 2 : 23.4 + 7.8 * 1.25 * (af - 6); A.pitch = 13 * DEG * smooth(s, TOS - 3.5, TOS + 4); A.air = af > 0; gear = 1 - smooth(af, 5, 12); }
  }
  ACG.position.set(A.x, A.y, A.z); ACG.rotation.order = 'YZX'; ACG.rotation.set(0, A.yaw, A.pitch); gearTo(gear);
}
/* ---------- Lichter am Flugzeug: Beacon ab Anlassen, Strobes auf der Piste ---------- */
const ACL = []; if (E) E.ROOT.traverse(c => { if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.visible = true; c.material.depthWrite = false; } });
function acLights(t, now) {
  const s = now / 1000, ph = s % 1.2, b = s % 1, day = S.mode === 'day', run = day && t > DAY.push - 1, rw = day && t > DAY.to - 2;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; c.scale.setScalar(k === 'nav' ? z * 0.5 : k === 'land' ? (rw ? 1.6 : 0.001) : k === 'strobe' ? (rw && (ph < 0.05 || (ph > 0.15 && ph < 0.2)) ? 3 : 0.001) : run && (k === 'beaconT' ? b < 0.12 : b > 0.5 && b < 0.62) ? 1.7 : 0.001); }
}
// Terminal, Brücken und Tower: beim Flugplanformular ausgeblendet, damit das Flugzeug rundum frei steht
const HOUSE = [...APR.children, ...ENV.children].filter(o => o !== ACG && o !== BR.g && !GSE.some(q => q.g === o) && o.position.x > 26 && o.position.x < 80 && Math.abs(o.position.z) < 110).concat(BR.g);
/* ---------- Alles zur Zeit t (UTC-Minuten); Abfertigung so gelegt, dass sie bei DAY.rea fertig ist ---------- */
const TK = id => taskOf('fsc', id);
function placeApron(t) {
  const ft = S.mode === 'form' ? 43.4 : t < DAY.rea ? clamp(47 - (DAY.rea - t), 15.5, 47) : 50, asleep = S.mode === 'day' && t < DAY.rea - 45;
  if (S.mode === 'form') { Object.assign(ACP, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, air: false }); ACG.position.set(0, 0, 0); ACG.rotation.set(0, 0, 0); gearTo(1); } else poseAircraft(t);
  const br = asleep || S.mode === 'form' ? 0 : 1 - smooth(ft, 45, 47);
  const parkC = V(25.2, 0, -8.5), doorC = V(DOOR.L1.x + 0.3, 0, DOOR.L1.z - 1.75), c = parkC.clone().lerp(doorC, br), yC = lerp(3.6, SILL + 1.5, br);
  brCab.position.set(c.x, yC, c.z); brCab.rotation.y = lerp(0.3, 0, br);
  const piv = V(BR.piv.x, yC + 0.1, BR.piv.z), dv = V(c.x - piv.x, 0, c.z - piv.z), L = dv.length();
  brTun.position.set((piv.x + c.x) / 2, (piv.y + yC) / 2 + 0.05, (piv.z + c.z) / 2); brTun.scale.x = Math.max(1, L - 1.6); brTun.rotation.y = -Math.atan2(dv.z, dv.x);
  brLeg.position.set(lerp(piv.x, c.x, 0.7), 0.25, lerp(piv.z, c.z, 0.7)); brLeg.children[0].scale.y = brLeg.children[1].scale.y = yC - 0.4; brLeg.children[0].position.y = brLeg.children[1].position.y = (yC - 0.4) / 2 + 0.2; brLeg.rotation.y = brTun.rotation.y;
  const g0 = asleep ? -5 : S.mode === 'form' ? 50 : ft;                    // Feld für Feld: Flugzeug frei von Fahrzeugen
  const bF = poseGse(BELT_F, 'fsc', g0); poseGse(BELT_A, 'fsc', g0); poseGse(TRAIN_F, 'fsc', g0); poseGse(TRAIN_A, 'fsc', g0);
  const fu = poseGse(FUEL, 'fsc', g0), cF = poseGse(CAT_F, 'fsc', g0); poseGse(CAT_A, 'fsc', g0);
  HOUSE.forEach(o => { o.visible = S.mode !== 'form'; });
  if (S.mode === 'form') GSE.forEach(o => { o.g.visible = false; });
  const load = TK('load'), runL = g0 > load[2] && g0 < load[3]; [BELT_F, BELT_A].forEach(o => placeBags(o.g, g0, bF > 0.98 && runL, true));
  const cat = TK('cat'); [CAT_F, CAT_A].forEach(o => liftCatering(o.g, Math.min(smooth(g0, cat[2] - 0.2, cat[2] + 1), 1 - smooth(g0, cat[3] - 1.2, cat[3] - 0.2)) * cF));
  const fuel = TK('fuel'); HOSE.visible = fu > 0.98 && g0 > fuel[2] && g0 < fuel[3];
  if (HOSE.visible && !HOSE.userData.ok) { const a = V(FUEL.serve[0] - 3.5, 1.2, FUEL.serve[1] - 1.3), b = V(ST(23.5), 3.35, 8.6); HOSE.geometry.dispose(); HOSE.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a, V(a.x, 0.15, a.z - 0.6), V((a.x + b.x) / 2, 0.15, b.z + 0.4), V(b.x, 0.6, b.z + 0.2), b]), 30, 0.06, 6, false); HOSE.userData.ok = true; }
  CONES.visible = S.mode === 'form' || t < DAY.push - 2;
  const tug = S.mode === 'day' && t > DAY.push - 4 && t < DAY.taxi - 1; TUG.visible = tug;
  TUG.position.set(ST(5.07) + 5.9 + 30 * (1 - smooth(t, DAY.push - 4, DAY.push - 1.5)) + 22 * smooth(t, DAY.push + 3.2, DAY.taxi - 1), 0, 0); TUG.userData.bar.visible = t > DAY.push - 1.5 && t < DAY.push + 3.2;
  const op = (a, b) => Math.min(smooth(g0, a, a + 0.8), 1 - smooth(g0, b - 0.8, b));
  doorOpen(1, true, br > 0.98 ? 1 : smooth(br, 0.5, 0.98)); doorOpen(1, false, op(cat[2] + 0.6, cat[3] - 0.6)); doorOpen(4, false, op(cat[2] + 0.6, cat[3] - 0.6));
  cargoOpen(0, op(1.8, load[3] + 0.2)); cargoOpen(1, op(1.8, load[3] + 0.2));
  if (E && E.fans) { const s = S.mode === 'day' && t > DAY.push + 1 ? (t - DAY.push - 1) * 240 : 0; E.fans.forEach(f => f.set(s)); }
}
/* ---------- Volumenwolken über dem Platz (nie aus Kugeln) ---------- */
const VOLU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: V(0.35, 1, 0.55).normalize() }, uTint: { value: new T.Color('#ffffff') } };
{
  let s = 4711; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, forms = [];
  for (let f = 0; f < 3; f++) { const L = [], sz = 150 + f * 30, n = 13 + f; for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = sz * (1 - 0.62 * u) * Math.sqrt(R()), r = sz * (0.46 - 0.2 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.45, r * 0.4 + sz * 0.6 * u * (0.7 + 0.5 * R()), Math.sin(a) * d, r * 1.35, r * 0.9, r * 1.15, clamp(0.2 + 0.8 * Math.pow(u, 0.7) + 0.15 * (R() - 0.5), 0.05, 1), 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer, uniforms: VOLU, steps: matchMedia('(pointer: coarse)').matches ? 32 : 48, res: 48 }); } catch (e) { console.warn(e); } if (v) forms.push(v); }
  if (forms.length) for (let i = 0; i < 11; i++) { const F = forms[i % forms.length], m = F.mesh.clone(); m.onBeforeRender = F.mesh.onBeforeRender; m.raycast = () => {}; const a = (i + 0.6 * R()) / 11 * TAU, d = 1350 + R() * 550; m.position.set(Math.cos(a) * d, 420 + R() * 260, Math.sin(a) * d); m.renderOrder = 2; APR.add(m); }
}
themeHooks.push(d => { VOLU.uDark.value = d ? 1 : 0; VOLU.uTint.value.set(d ? '#a7afc0' : '#ffffff'); });
/* ---------- Kopien des A321neo für die Karte ---------- */
if (E) {
  gearTo(0);                                                               // im Reiseflug Fahrwerk eingefahren
  const j = E.ROOT.clone(true); j.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) o.castShadow = true; }); j.rotation.y = -Math.PI / 2; const w = new T.Group(); w.add(j); w.scale.setScalar(0.85 / 44.5); w.position.y = -0.05; JET.add(w);
  buildTraffic(E.ROOT); gearTo(1);
}
/* ---------- Marken am Flugzeug zu den Feldern 7, 9, 10 und 19 (Lage ungefähr) ---------- */
const PINS = { '10': [['S V O L: ILS aerials', 1.2, 0.2, 0], ['VHF radio', 12, 2.3, 0], ['G: GNSS', 8.4, 2.2, 0], ['D: DME', 10, -2.3, 0], ['L B1: transponder', 7, -2.3, 0], ['V: VOR', 41.5, 7.6, 0]],
  '9': [['A21N: A321neo', 20, 2.4, 0], ['M: Medium', 24, 0.4, -17]], '7': [['HB-RDY, flight RDY418', 34, 1.4, -2]], '19': [['Life jackets', 16, 1, -2], ['Endurance ' + hm4(ENDUR).replace(/(..)(..)/, '$1:$2'), 20, 0, -12], ['P/186 on board', 28, 1, -2]] };
Object.keys(PINS).forEach(k => PINS[k].forEach(([t, st, y, z]) => { const p = V(VX + ST(st), CYF + y, z); label('tag', t, '#d6246e', () => p, () => S.scene === 'apron' && S.mode === 'form' && S.item === k, 2); }));
