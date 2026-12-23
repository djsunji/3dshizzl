// Dejans E195-E2 (Drehpunkt am Boden zwischen den Hauptfahrwerken; Ruder, Klappen, Spoiler, Fahrwerk) mit Schatten, Lichtern, Rauch
// und Reifenspuren, dazu die Gleitwege als Bänder, die Abstände über den Hochhäusern und die Aufsetzzone.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let E195 = null; const ACL = [], EYE = V(20.75 - 3.0 - 0.66, 3.35, -0.5);       // Augpunkt des linken Piloten, etwa
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => { if (c.isSprite && c.userData && c.userData.kind) { ACL.push(c); c.material.toneMapped = false; } else if (c.userData && c.userData.kind) c.visible = false; if (c.isMesh) c.castShadow = true; });
  E195.G.glow.visible = true; E195.ROOT.position.set(-0.66, -0.15, 0); body.add(E195.ROOT);
} catch (e) { console.error('E195', e); }
const NGY = E195 ? E195.gearN.grp.position.clone() : null, MGP = E195 ? E195.gearM.map(m => m.grp.position.clone()) : [];
const SPP = V(-3, 3, 6); if (E195) { craft.updateMatrixWorld(true); const L = E195.surfs.filter(u => u.type === 'mfs' && u.piv.getWorldPosition(V()).z > 0).map(u => u.piv.getWorldPosition(V())); if (L.length) { SPP.set(0, 0, 0); L.forEach(p => SPP.add(p)); SPP.multiplyScalar(1 / L.length); } }   // Mitte der Spoiler rechts
// Spoilerklappen: eigenes Material, damit die Flügelansicht sie einfärben kann
const SPM = []; if (E195) for (const u of E195.surfs) if (u.type === 'mfs') u.piv.traverse(m => { if (m.isMesh && !Array.isArray(m.material)) { m.material = m.material.clone(); m.material.side = T.DoubleSide; SPM.push({ m: m.material, c: m.material.color.clone() }); } }); const SPC = lin('#ff9f1c');
// s: Zustand aus SA (Winkel in rad). sp: Spoiler im Steep-Modus, gsp: am Boden, el: Höhenruder −1 … 1
function setAc(s) {
  if (!E195) return; const f = s.flap, g = s.gear, sp = Math.max(s.sp * 0.42 * (1 - 0.35 * Math.max(0, s.el || 0)), s.gsp);
  for (const u of E195.surfs) { let a = 0; if (u.type === 'flap') a = u.sd * 37 * f; else if (u.type === 'slat') a = -u.sd * 25 * f; else if (u.type === 'elev') a = -u.sd * (s.el || 0) * 25; else if (u.type === 'gs') a = -u.sd * s.gsp * 55; else if (u.type === 'mfs') a = -u.sd * Math.min(55, sp * 60); else continue; u.piv.quaternion.setFromAxisAngle(u.axis, a * DEG); }
  { const k = S.view === 'wing' ? Math.min(1, Math.max(s.sp, s.gsp)) * 0.85 : 0; if (setAc.k !== k) { setAc.k = k; for (const q of SPM) q.m.color.copy(q.c).lerp(SPC, k); } }
  E195.gearN.grp.rotation.z = (1 - g) * 92 * DEG; E195.gearM.forEach((m, i) => { m.grp.rotation.x = m.sd * (1 - g) * 88 * DEG; m.grp.position.set(MGP[i].x, MGP[i].y - (1 - g) * 0.04, MGP[i].z - m.sd * (1 - g) * 0.6); });
  for (const b of E195.braces) if (b && b.m ? (b.m.visible = g > 0.55, 0) : b && b.isObject3D) b.visible = g > 0.55;
  E195.G.gear.visible = g > 0.01;
}
const _pt = V(), acPt = (x, y, z) => craft.localToWorld(_pt.set(x, y, z)).clone();
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(42, 36), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);
// Schattenfänger: der Boden rechnet selbst, ohne Schatten der Bühne. Nur nahe am Flugzeug nötig
const catcher = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.34, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; catcher.renderOrder = 1; scene.add(catcher);
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 2.6 : 1.4; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}
/* ---------- Abgestellte E195 am Vorfeld: ein Mesh je Material ---------- */
{
  const PARKED = COARSE ? [[172, 148]] : [[94, 147], [172, 148], [246, 148]];   // auf dem Handy nur eines
  if (E195) { const by = new Map(), ns = new T.Matrix3(); E195.ROOT.position.set(0, 0, 0); setAc({ sp: 0, gsp: 0, el: 0, flap: 0, gear: 1 }); E195.ROOT.updateMatrixWorld(true); const inv = E195.ROOT.matrixWorld.clone().invert();
    E195.ROOT.traverse(m => { if (!m.isMesh || !m.visible || Array.isArray(m.material) || !m.geometry.attributes.position || (m.userData && m.userData.kind)) return; let p = m, hid = false; while (p) { if (!p.visible) hid = true; p = p.parent; } if (hid) return; if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); });
    const G = new T.Group(); for (const [mat, L] of by) { let n = 0; for (const m of L) n += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 2), v = V(), M4 = new T.Matrix4(); let o = 0;
      for (const m of L) { const a = m.geometry.attributes, ix = m.geometry.index, c = ix ? ix.count : a.position.count; M4.multiplyMatrices(inv, m.matrixWorld); ns.getNormalMatrix(M4); for (let i = 0; i < c; i++, o++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(a.position, k).applyMatrix4(M4); P.set([v.x, v.y, v.z], 3 * o); if (a.normal) { v.fromBufferAttribute(a.normal, k).applyMatrix3(ns).normalize(); N.set([v.x, v.y, v.z], 3 * o); } if (a.uv) { Q[2 * o] = a.uv.getX(k); Q[2 * o + 1] = a.uv.getY(k); } } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(Q, 2)); G.add(new T.Mesh(g, mat)); }
    PARKED.forEach(([x, z], i) => { const g = i ? G.clone() : G; g.position.set(x, -0.15, z - 27); g.rotation.y = -Math.PI / 2; world.add(g); const b = new T.Mesh(new T.PlaneGeometry(40, 44), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.position.set(x + 2, 0.05, z - 21); b.renderOrder = 6; world.add(b); }); E195.ROOT.position.set(-0.66, -0.15, 0); }
}
/* ---------- Reifenspuren und Rauch ---------- */
const softSpr = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
const spr = col => { const s = new T.Sprite(new T.SpriteMaterial({ map: softSpr, color: col, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.renderOrder = 26; scene.add(s); return s; };
const SMK = [...Array(12)].map(() => spr(0xe9ebee)), MARK = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x050506, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -60 })), MARK2 = MARK.clone(), GEARZ = 2.95; for (const m of [MARK, MARK2]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 7; m.scale.set(26, 0.9, 1); scene.add(m); }
function effects(R, t) {
  const d = R && R.td[0], on = d && t >= d.t; MARK.visible = MARK2.visible = !!on; let k = 0;
  if (on) { MARK.position.set(wX(d.x + 13), 0.06, GEARZ); MARK2.position.set(wX(d.x + 13), 0.06, -GEARZ); const a = t - d.t; if (a < 2.6) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const s = SMK[k++], u = i / 6, q = a - u * 0.18; s.visible = q > 0; if (q <= 0) continue; s.position.set(wX(d.x + d.gs * KT * (u * 0.18 + 0.12 * (1 - Math.exp(-q * 3)))), 0.5 + q * 1.1, sd * GEARZ); s.scale.setScalar(1.8 + q * 4.6); s.material.opacity = clamp(d.fpm / 400, 0.4, 1) * 0.75 * Math.max(0, 1 - q / 2.4); } }
  for (; k < SMK.length; k++) SMK[k].visible = false;
}
/* ---------- Gleitwege, Türme, Aufsetzzone, eigener Flugweg ---------- */
const PCOL = { 3: C.g3, 4.49: C.g45, 5.5: C.g55 }, pcol = g => PCOL[g] || C.blue;
const PATHS = tubes(4), GAPS = tubes(3), ownRest = tubes(2.4), ownDone = tubes(5), SHEET = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: C.g55, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
for (const m of [PATHS, GAPS, ownRest, ownDone]) { m.renderOrder = 21; scene.add(m); } SHEET.renderOrder = 20; SHEET.frustumCulled = false; scene.add(SHEET);
const zoneM = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -14, polygonOffsetUnits: -80 });
const plane = c => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), zoneM(c)); m.rotation.x = -Math.PI / 2; m.renderOrder = 9; scene.add(m); return m; }, ZTD = plane('#22c55e'), ZLD = plane('#38b6ff'), AIMS = [plane(C.g3), plane(C.g45), plane(C.g55)]; AIMS.forEach(m => { m.material.opacity = 0.95; });
const put = (m, a, b, w) => { m.position.set((wX(a) + wX(b)) / 2, 0.1, 0); m.scale.set(Math.abs(b - a), w, 1); };
const shownG = () => S.paths === 'all' ? [3, 4.49, 5.5] : S.paths === 'two' ? [3, 5.5] : S.paths === 'none' ? [] : [S.scene === 'calc' ? S.cg : S.g];
let geoK = '';
function buildGuides() {
  const L = shownG(), k = [L.join(), S.rwy, S.tower, S.zone, S.scene, S.view === 'calc'].join('|'); if (k === geoK) return; geoK = k; const far = 9000;
  tubeGeo(L.map(g => ({ p: seg(V(wX(-far), SA.pathH(-far, g), 0), V(wX(SA.aim(g)), 0.4, 0), 60), c: pcol(g) })), PATHS.geometry);
  const g = L.length === 1 ? L[0] : null; SHEET.visible = !!g && S.scene === 'calc' && S.view === 'calc'; if (g) { SHEET.material.color.set(pcol(g)); const G = SHEET.geometry; G.setAttribute('position', new T.Float32BufferAttribute([wX(-far), SA.pathH(-far, g), 0, wX(-far), 0, 0, wX(SA.aim(g)), 0, 0], 3)); }
  const Q = []; if (S.tower && S.rwy === '09') for (const t of SA.TOWERS) { for (const a of L) { const y = SA.pathH(t.x, a); if (L.length === 1 || a === 3 || a === 5.5) { const z = t.z + (L.length > 1 && a === 5.5 ? 0 : 0); Q.push({ p: [V(t.x, t.h, z), V(t.x, y, z)], c: SA.gap(t, a) < 100 ? C.red : C.ok, a: a === 3 || L.length === 1 ? 1 : 0.6 }); if (Math.abs(t.z) > 30) Q.push({ p: [V(t.x, y, t.z), V(t.x, y, 0)], c: '#5a6b80', a: 0.6 }); } } } tubeGeo(Q, GAPS.geometry); GAPS.visible = Q.length > 0;
  ZTD.visible = S.zone; ZLD.visible = false; if (S.zone) put(ZTD, 0, RWY.tdz, 28); AIMS.forEach((m, i) => { const a = [3, 4.49, 5.5][i], x = SA.aim(a); m.visible = S.zone && L.includes(a); put(m, x - 3, x + 3, 29); m.position.y = 0.12; }); dirty = true;
}
const thin = (tr, t0, t1, d) => { const p = []; let q = null; for (const o of tr) { if (o.t < t0) continue; if (o.t > t1) break; if (q && Math.hypot(o.x - q.x, o.h - q.h) < d) continue; q = o; p.push(V(wX(o.x), o.h + 0.5, 0)); } return p; };
let ownLast = -9; function buildPath(R) { const p = thin(R.tr, 0, 1e9, 8); tubeGeo(p.length > 1 ? [{ p, c: '#ffffff', a: 0.75 }] : [], ownRest.geometry); ownLast = -9; }
function drawDone(R, t) { if (Math.abs(ownLast - t) < 0.15) return; ownLast = t; const p = thin(R.tr, 0, t, 8), s = SA.at(R.tr, t); p.push(V(wX(s.x) + 0.1, s.h + 0.5, 0)); tubeGeo(p.length > 1 ? [{ p, c: '#0b63e5' }] : [], ownDone.geometry); }
// Abstand Heck zu Piste
const TAILP = [-14.2, 2.45], TGAP = tubes(3); TGAP.renderOrder = 25; TGAP.material.depthTest = false; scene.add(TGAP); let tailD = 9;
function tailGap(show) { TGAP.visible = show; if (!show) return; const p = acPt(TAILP[0], TAILP[1], 0); tailD = Math.max(0, p.y); const c = tailD < 0.1 ? C.red : tailD < 0.8 ? C.amb : C.ok, y = Math.max(0.06, p.y); tubeGeo([{ p: [V(p.x, 0.04, 0), V(p.x, y, 0)], c }, { p: [V(p.x - 0.8, 0.06, 0), V(p.x + 0.8, 0.06, 0)], c }], TGAP.geometry); TGAP.userData = { c, p: p.setY(y) }; }
