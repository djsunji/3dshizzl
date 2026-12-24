// Hubschrauber: Airbus H125 aus dem Vollmodell des Repos (gemeinsam/heli-auszug.js), dazu Lastgeschirr mit Haken unter dem Rumpf, Langseil, Löschkübel,
// gläserner Pilot (gemeinsam/glasmensch.js), Bildschirme mit Hakenlast. Lage und Seil aus der Rechnung.
const HG = group(scene), HM = window.makeH125(T, { low: COARSE }), KIPP = group(HG); KIPP.rotation.order = 'YZX'; HM.ROOT.position.y = -PIV; KIPP.add(HM.ROOT);
// Lehrwerte aus der Rechnung in Rumpfachsen: Haken bei (0, PIV, 0), der Rumpf dreht um diesen Punkt
const bodyPt = (a, out) => HM.ROOT.localToWorld((out || V(0, 0, 0)).set(...a));
// Cockpit innen dunkel, wenn der Pilot hinausschaut (wie in helikopter-leistung/src/js/30-heli.js)
const GLAS_M = []; HM.ROOT.traverse(o => { const m = o.material; if (m && m.transparent && m.opacity > 0.15 && m.opacity < 0.7 && !GLAS_M.includes(m)) { m.userData.op = m.opacity; m.userData.en = m.envMapIntensity; GLAS_M.push(m); } });
// von innen sieht man klar durch die Scheiben
const glasInnen = an => GLAS_M.forEach(m => { m.opacity = an ? 0.05 : m.userData.op; m.envMapIntensity = an ? 0.25 : m.userData.en; });
const HAUT_M = []; HM.ROOT.traverse(o => { const m = o.material; if (m && m.map && m.color && m.roughness > 0.5 && !m.transparent && !HAUT_M.includes(m)) HAUT_M.push(m); });
let inAn = null; function innen(an) { if (inAn === an) return; inAn = an; const M = HM.MAT; HAUT_M.forEach(m => { if (!m.userData.hell) { m.userData.hell = m.color.clone(); m.userData.env = m.envMapIntensity; } m.envMapIntensity = an ? 0.1 : m.userData.env; m.color.copy(m.userData.hell).multiplyScalar(an ? 0.3 : 1); }); ['white', 'red', 'cred', 'liner'].forEach(k => { const m = M[k]; if (!m || !m.color) return; if (!m.userData.aus) m.userData.aus = [m.color.clone(), m.roughness, m.envMapIntensity, m.clearcoat]; const a = m.userData.aus; an ? m.color.set('#2c3036').convertSRGBToLinear() : m.color.copy(a[0]); m.roughness = an ? 1 : a[1]; m.envMapIntensity = an ? 0.12 : a[2]; if (a[3] !== undefined) m.clearcoat = an ? 0 : a[3]; }); }
/* Lastgeschirr: Rahmen an vier Seilen unter dem Rumpf, daran der Haken; Spiegel vorn links */
(() => {
  const B = bauer(), M = MATS, y = 0.36; for (const a of [-1, 1]) for (const b of [-1, 1]) B.beam(M.stahl, [a * 0.42, 0.72, b * 0.4], [a * 0.13, y, b * 0.13], 0.011, 6); for (const s of [-1, 1]) { B.beam(M.stahl, [-0.14, y, s * 0.14], [0.14, y, s * 0.14], 0.02, 8); B.beam(M.stahl, [s * 0.14, y, -0.14], [s * 0.14, y, 0.14], 0.02, 8); }
  B.box(M.grau, 0.2, 0.17, 0.1, 0, y - 0.09, 0); B.box(M.org, 0.12, 0.08, 0.108, -0.03, y - 0.05, 0); B.add(new T.TorusGeometry(0.052, 0.017, 8, 20, 4.6), M.stahl, [0.01, PIV + 0.05, 0], [0, 0, 2.4]); B.beam(M.blk, [-0.1, y - 0.05, 0], [-0.45, 0.72, 0.1], 0.008, 5);
  B.beam(M.blk, [2.55, 0.62, -0.42], [2.95, 0.5, -0.62], 0.014, 6); B.add(new T.SphereGeometry(0.13, 20, 10, 0, TAU, 0, 1.1), M.stahl, [2.95, 0.5, -0.62], [0, 0, 1.9]); B.end(HM.ROOT);
})();
/* Gläserner Pilot rechts, rechte Hand am Knüppel, linke am Blattverstellhebel */
const PILOT = makeGlasmensch(T, { low: COARSE, linear: true }).sitz({ at: [1.6, 1.335, 0.42], k: 0.93, lean: -0.02, hands: [{ x: 1.94, y: 1.21, z: 0.155 }, { x: 2.03, y: 1.53, z: 0.44 }], feet: [{ x: 2.62, y: 1.06, z: 0.32 }, { x: 2.62, y: 1.06, z: 0.52 }] }); HM.ROOT.add(PILOT);
/* Bildschirme im Brett: aussen Fluglage, in der Mitte Hakenlast und Leistung */
const SCR = (() => { const P = HM.byId.panel, pg = group(P.pg || P.g, [2.5, 1.16, 0.06]); pg.rotation.z = -0.13; return [-0.29, 0, 0.29].map((z, i) => { mesh(new T.BoxGeometry(0.014, 0.21, 0.268), HM.MAT.black, pg, [-0.006, 0.27, z]).raycast = () => {}; const k = canvasTex(512, 384), m = mesh(new T.PlaneGeometry(0.24, 0.18), new T.MeshBasicMaterial({ map: k.t, toneMapped: false }), pg, [-0.0145, 0.27, z], [0, -PI / 2, 0]); m.raycast = () => {}; return { k, e: i === 1 }; }); })();
const hookKg = h => h.b === '' ? 0 : (h.ten || 0) / G;
function drawScr(s) {
  const x = s.k.g, h = S.h, W = 512, H = 384, F = (n, w) => { x.font = `${w || 700} ${n}px Inter, Arial`; }; x.fillStyle = '#05070a'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (s.e) { const kg = Math.round(hookKg(h) / 10) * 10, p = clamp((h.P || 0) / FL.pa * 100, 0, 110); x.fillStyle = '#9fb0c2'; F(26, 600); x.fillText('HOOK LOAD', 170, 46); x.fillStyle = kg > HK.hook ? '#ff4a3c' : '#3fe06a'; F(92); x.fillText(kg, 170, 130); F(26, 600); x.fillText('kg', 170, 196); x.fillStyle = '#1b232c'; x.fillRect(40, 240, 260, 34); x.fillStyle = kg > HK.hook ? '#ff4a3c' : '#3fe06a'; x.fillRect(40, 240, 260 * clamp(kg / 1600, 0, 1), 34); x.fillStyle = '#ff4a3c'; x.fillRect(40 + 260 * HK.hook / 1600, 230, 5, 54); x.fillStyle = '#9fb0c2'; F(22, 600); x.fillText('MAX ' + HK.hook, 200, 312); x.fillStyle = '#1b232c'; x.fillRect(376, 60, 64, 260); x.fillStyle = p > 98 ? '#ffb02a' : '#3fe06a'; x.fillRect(376, 320 - 2.36 * p, 64, 2.36 * p); x.fillStyle = '#f2f5f8'; F(34); x.fillText(Math.round(p), 408, 34); F(22, 600); x.fillText('TRQ %', 408, 350); }
  else { const y = 192 + h.pit / DEG * 6; x.save(); x.beginPath(); x.rect(96, 20, 320, 344); x.clip(); x.translate(256, y); x.rotate(-h.rol); x.fillStyle = '#2a78d0'; x.fillRect(-400, -700, 800, 700); x.fillStyle = '#7a4a22'; x.fillRect(-400, 0, 800, 700); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-400, 0); x.lineTo(400, 0); for (const p of [-10, 10]) { x.moveTo(-40, -p * 6); x.lineTo(40, -p * 6); } x.stroke(); x.restore(); x.strokeStyle = '#ffd21f'; x.lineWidth = 7; x.beginPath(); x.moveTo(176, 192); x.lineTo(226, 192); x.moveTo(286, 192); x.lineTo(336, 192); x.stroke(); x.fillStyle = '#f2f5f8'; F(36); x.fillText(Math.round((h.as || 0) / KTM), 48, 192); x.fillText(Math.round((h.h - hAt(h.s, h.l)) / FTM / 5) * 5, 464, 192); F(18, 600); x.fillStyle = '#9fb0c2'; x.fillText('IAS kt', 48, 156); x.fillText('RA ft', 464, 156); }
  s.k.t.needsUpdate = true;
}
let scrT = 0;
/* ---------- Seil und Kübel ---------- */
const SEILM = new T.MeshStandardMaterial({ color: lin('#e9e4d6'), roughness: 0.8 });
const seil = (r, c) => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8, 1, true), c); m.raycast = () => {}; m.castShadow = true; scene.add(m); return { m, set(a, b, px) { const d = b.clone().sub(a), L = d.length(); m.visible = L > 0.02; if (!m.visible) return; const q = Math.max(r, camera.position.distanceTo(a.clone().lerp(b, 0.5)) * PX.k * (px || 1.1)); m.position.copy(a).lerp(b, 0.5); m.scale.set(q, L, q); m.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); }, hide() { m.visible = false; } }; };
const LINIE = seil(0.016, SEILM), LOSE = tubes(2.4); LOSE.renderOrder = 3; scene.add(LOSE);
const BOJE = group(scene); { const B = bauer(); B.beam(MATS.alt, [-3.2, -0.5, 1], [2.6, 0.25, -0.8], 0.24, 10); B.beam(MATS.alt, [0.4, -0.1, -0.1], [1.5, 1.15, 0.5], 0.09, 7); B.beam(MATS.alt, [-1.2, -0.3, 0.4], [-1.7, 0.8, -0.3], 0.07, 7); B.end(BOJE); BOJE.position.set(DIP.x + 1.6, LAKE.y, DIP.z + 0.5); }   // versunkener Baumstamm

/* ---------- Bahn → Welt ---------- */
const toW = (s, l, h, out) => (out || V(0, 0, 0)).set(s, h, l);
const HP0 = V(0, 0, 0), LP = V(0, 0, 0), AP = V(0, 0, 0), HKP = V(0, 0, 0), LUP = V(0, 1, 0); let rotA = 0;
function placeHeli(dt) {
  const h = S.h; toW(h.s, h.l, h.h, HP0); KIPP.position.set(HP0.x, HP0.y + PIV, HP0.z); KIPP.rotation.set(h.rol, -h.psi, h.pit, 'YZX'); KIPP.scale.setScalar(S.att ? 2 : 1); KUEBEL.g.scale.setScalar(S.att ? 2 : 1);   // im Zeitraffer weit weg: doppelt so gross gezeichnet
  innen(S.view === 'pilot'); rotA += dt * 41; const lift = clamp((h.th || 0) / (HK.max * G), 0.2, 1.3), a = clamp(-h.pit * 1.2, -0.7, 0.7); HM.rotor(-rotA, { nr: 100, lift, coll: clamp(0.18 + 0.4 * lift, 0, 1), lon: a, lat: clamp(h.rol, -0.4, 0.4) }); HM.lights(performance.now() / 1000, true, false);
  PILOT.visible = S.view !== 'pilot'; if (S.view === 'pilot' && performance.now() - scrT > 80) { scrT = performance.now(); SCR.forEach(drawScr); } HG.updateMatrixWorld(true); bodyPt([0, PIV, 0], AP);
  const frei = h.b === '', lapp = h.b.includes('~'); toW(h.bs, h.bl, h.bh, LP); KUEBEL.voll.visible = !lapp; KUEBEL.flach.visible = lapp;
  if (frei) { const u = clamp((h.t - (FL.tRel || 0)) / 5, 0, 1); LP.y -= 1.6 * u; LUP.set(0.5, 1, 0.2).normalize(); } else { LUP.copy(AP).sub(LP).normalize(); if (LUP.y < 0.05) LUP.set(LUP.x, 0.05, LUP.z).normalize(); }
  KUEBEL.g.position.copy(LP); KUEBEL.g.quaternion.setFromUnitVectors(UP, LUP); const fu = clamp(h.W / BK.vol, 0, 1); KUEBEL.w.visible = fu > 0.02; KUEBEL.w.position.y = -0.5 + 0.92 * Math.pow(fu, 0.85); KUEBEL.w.scale.setScalar(clamp(0.45 + fu, 0.45, 1)); HKP.copy(LP).addScaledVector(LUP, BK.leg - 0.04);
  const straff = !frei && AP.distanceTo(LP) > (FL.o.L + BK.leg) * 0.985; if (straff) LINIE.set(AP, HKP); else LINIE.hide();
  LOSE.visible = !straff; if (!straff) { const P = [], L = FL.o.L; if (!frei) { const d = AP.distanceTo(HKP), sag = Math.sqrt(Math.max(0, L * L - d * d)) * 0.42; for (let i = 0; i <= 20; i++) { const u = i / 20, p = AP.clone().lerp(HKP, u); p.x += sag * Math.sin(u * PI) * 0.7; p.z += sag * Math.sin(u * PI) * 0.35; P.push(p); } } else { const u = clamp((h.t - (FL.tRel || 0)) / 2.2, 0, 1), Y = lerp(AP.y - 1, LAKE.y + 0.05, u * u); for (let i = 0; i <= 40; i++) { const k = i / 40, a = k * 8, r = 3 * k + 1.5; P.push(V(lerp(HKP.x, LP.x + Math.cos(a) * r, u), Math.max(LAKE.y + 0.05, lerp(lerp(HKP.y, AP.y - 1, k), LAKE.y + 0.05, u * u)), lerp(HKP.z, LP.z + Math.sin(a) * r, u))); } } tubeGeo([{ p: P, c: '#cfc9b8' }], LOSE.geometry); }
  BOJE.visible = S.kind === 'dip' && S.react === 'snag'; const ueb = h.h - LAKE.y; SEE.U.uW.value.set(HP0.x, HP0.z, lakeR(HP0.x, HP0.z) < 1.1 ? 1 - sstep(16, 52, ueb) : 0); SEE.U.uK.value.set(LP.x, LP.z, !frei && lakeR(LP.x, LP.z) < 1 && Math.abs(LP.y - LAKE.y) < 1.4 ? 1 : 0);
  crewStep(h);
}
/* Bodenmannschaft: A und B löschen am Ankerpunkt nach, C und D stehen an der Südflanke */
function crewStep(h) {
  const t = h.t, z = ANKER_P; if (S.att) { const p = S.att.crew; stell(CREW.A, p[0], p[1], p[2], p[3], HALT.greif); stell(CREW.B, p[0] - 1.6, p[1] + 1.2, p[2], p[3], HALT.greif); } else { stell(CREW.A, 281.5, 7.2, 300, 6, HALT.greif); stell(CREW.B, 279, 9, 300, 6, HALT.greif); }
  const an = S.people && !S.att, gef = an && S.react !== 'hold'; if (gef) { leg(CREW.C, TGT.x - 3, runZ(TGT.x) + 13.5); leg(CREW.D, TGT.x + 2.4, runZ(TGT.x) + 17); } else { stell(CREW.C, GLADE.x - 5, GLADE.z - 6, HP0.x, HP0.z, HALT.funk); stell(CREW.D, GLADE.x + 1, GLADE.z - 3, HP0.x, HP0.z, HALT.steh); } if (an && !gef) { stell(CREW.C, TGT.x - 3, runZ(TGT.x) + 14, TGT.x - 3, runZ(TGT.x), HALT.greif); stell(CREW.D, TGT.x + 2, runZ(TGT.x) + 17, HP0.x, HP0.z, HALT.funk); }
}
