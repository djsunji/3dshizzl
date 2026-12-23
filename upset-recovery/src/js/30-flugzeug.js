// Das Flugzeug: Dejans A321neo mit Cockpit (a321neo/src). Die Ruder folgen der Rechnung, im Cockpit leben Bildschirme und Schubhebel.
// Für den Vergleich fliegen zwei Abzüge derselben Zelle mit, für die Wegansicht gibt es ein vereinfachtes Geisterbild.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, CG = E.PK(20.6, 3.6, 0), ACF = E.ROOT, ACP = group(scene);
ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
const PW = (X, y, z) => E.PK(X, y, z).sub(CG);                      // Punkt im Flugzeug: Station ab Nase, Höhe über Boden, rechts +
const HIDE = ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow'];
HIDE.forEach(k => { if (E.G[k]) E.G[k].visible = false; });
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk'), PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
// Innenleben nur im Blick vom Pilotensitz zeichnen
let insideOn = null;
function inside(on) { if (on === insideOn) return; insideOn = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; E.G.struct.visible = false; CKBULK.concat(PSEAT).forEach(o => { o.visible = !on; }); }
E.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 });
ACP.updateMatrixWorld(true);
const anchorOf = m => { const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V(0, 0, 0)), n = V(0, 0, 0).fromBufferAttribute(g.attributes.normal, 0); m.updateMatrixWorld(true); c.applyMatrix4(m.matrixWorld); n.transformDirection(m.matrixWorld); return { p: c, n }; };
const AN = { pfdL: anchorOf(AK.du.pfdL), ewd: anchorOf(AK.du.ewd) };

/* ---------- Abzüge der Zelle: sichtbare Netze mit fester Lage, Geometrie und Werkstoff geteilt ---------- */
function flatCopy() {
  inside(false); ACP.position.set(0, 0, 0); ACP.quaternion.identity(); ACP.updateMatrixWorld(true); const g = new T.Group();
  const walk = o => { if (!o.visible) return; if (o.isMesh && !(o.userData && o.userData.kind === 'beam')) { const m = o.isInstancedMesh ? null : new T.Mesh(o.geometry, o.material); if (m) { m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = o.renderOrder; g.add(m); } } o.children.forEach(walk); };
  walk(ACF); return g;
}
const TWINS = [];
function twin(i) { if (!TWINS[i]) { const h = group(scene); h.add(TWINS.length ? TWINS.find(Boolean).children[0].clone() : flatCopy()); TWINS[i] = h; } return TWINS[i]; }

/* ---------- Geisterbild: Rumpf, Flügel, Leitwerk, Gondeln in einem Netz ---------- */
const GHOST_N = 48;
const GHOST = (() => {
  inside(false); ACP.updateMatrixWorld(true); const P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3();
  for (const id of ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel']) {
    const c = E.byId[id]; if (!c) continue;
    c.g.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal) return; const ms = Array.isArray(o.material) ? o.material[0] : o.material; if (ms.transparent && ms.map) return;
      const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < cnt; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, k).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); }
    });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#fff')); m.tris = P.length / 9; scene.add(m); return m;
})();

/* ---------- Lage und Ruder ---------- */
const _m = new T.Matrix4(), _yq = new T.Quaternion(), YUP = V(0, 1, 0);
const quatOf = (R, q) => q.setFromRotationMatrix(_m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1));
let poseKey = '', fan = 0;
function placePlane(s, x, y, z, strip, now) {
  quatOf(s.R, ACP.quaternion); if (strip) ACP.quaternion.premultiply(_yq.setFromAxisAngle(YUP, strip)); ACP.position.set(x, y, z);
  // Schütteln (Buffet), wenn die Strömung abreisst
  if (s.buf > 0.05 && S.play && S.phase !== 'ask' && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const k = s.buf * (S.view === 'seat' ? 0.012 : 0.09); ACP.position.y += Math.sin(now * 0.083) * k; ACP.position.z += Math.sin(now * 0.061 + 1) * k * 0.6; }
  const de = s.de / DEG, r2 = v => Math.round(v * 50) / 50, o = { pitch: r2(clamp(de > 0 ? de / 30 : de / 17, -1, 1)), roll: r2(clamp(s.da, -1, 1)), yaw: r2(clamp(-s.dr / DEG / 25, -1, 1)), ths: Math.round(s.ih * 10) / 10, speedbrake: r2(s.sb) }, k = Object.values(o).join();
  if (k !== poseKey) { poseKey = k; E.pose(o); }
}
function placeTwin(i, s, x, y, z, strip) { const g = twin(i); g.visible = true; quatOf(s.R, g.quaternion); if (strip) g.quaternion.premultiply(_yq.setFromAxisAngle(YUP, strip)); g.position.set(x, y, z); }

/* ---------- Cockpit: PFD, ND und Notinstrument, Schubhebel, Störklappenhebel ---------- */
let ckT = 0;
function liveCockpit(s, now) {
  const C_ = AK.COCKPIT; C_.thr.forEach(g => { g.rotation.z = -0.30 + clamp(s.lever, 0, 1) * 0.65; }); if (C_.sb) C_.sb.rotation.z = 0.30 - 0.55 * s.sb; if (C_.trim) C_.trim.forEach(g => { g.rotation.z = s.ih * 0.9; });
  if (now - ckT < 60) return; ckT = now; const h = s.pos[1], sp = speeds(s.conf, h, clamp(s.n, 0.8, 2.4)), W = '#f1f3f5', thr = s.athr ? [['SPEED', '#3ce46c']] : s.lever > 0.95 ? [['MAN', W, 1], ['TOGA', W, 1]] : s.lever < 0.03 ? [['MAN THR', W]] : [['MAN THR', W]];
  const ps = { pwr: 1, roll: s.ph, pitch: s.th / DEG, slip: clamp(-s.b / DEG / 9, -1, 1), fd: 0, ias: s.kt, iasT: null, spdMan: true, vmax: vmoAt(h), vls: sp.vls, trend: s.vd / KT * 10, mach: s.M, alt: h / FT, altT: SCN[s.scn].ini.ft || 10000, altMan: true, gnd: false, vs: s.vv / FT * 60, hdg: (270 + s.psi / DEG + 720) % 360, trk: 270, fma: [thr, [], [], [], [['', W], ['1FD2', W], ['A/THR', s.athr ? W : '#33d3ff']]], std: h > 1829, gs: s.V / KT, tas: s.V / KT, air: true, rng: 20 };
  const d = AK.DU.pfd[0]; AK.drawPFD(d, ps); if (s.sw && now % 700 < 470) { d.x.fillStyle = 'rgba(0,0,0,.55)'; d.x.fillRect(183, 172, 110, 36); d.x.textBaseline = 'middle'; AK.tx(d.x, 'STALL', 238, 191, '#ff3a33', 28, 'center', 700); } AK.duEnd(d);
  AK.drawPFD(AK.DU.pfd[1], ps); if (AK.drawISIS && AK.DU.isis) AK.drawISIS(AK.DU.isis, ps); if (!liveCockpit.nd) { liveCockpit.nd = true; AK.drawND(AK.DU.nd[0], ps); AK.drawND(AK.DU.nd[1], ps); }
  const n1 = 0.2 + 0.75 * s.thr / thrMax(s); AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n1, n1], n2: [0.62 + n1 * 0.36, 0.62 + n1 * 0.36], thr: s.lever, lim: s.lever > 0.95 ? ['TOGA', '92.4%'] : ['CLB', '86.1%'], fob: 9200, slat: 0, flap: 0, conf: '0', memo: [] }); AK.duEnd(AK.DU.ewd);
}
