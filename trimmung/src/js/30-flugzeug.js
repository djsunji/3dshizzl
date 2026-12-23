// Die Flugzeuge: Dejans Boeing 737-200 mit Cockpit (b737-200/src) und für die Airbus-Lektionen seine A321neo (a321neo/src, erst gebaut,
// wenn sie gebraucht wird). Flosse, Höhenruder und Klappen folgen der Rechnung, im Cockpit leben Rundinstrumente, Hebel und Trimmräder.
let B;
try { B = window.makeB732(T, renderer); } catch (e) { console.error('737', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const CGX = 13.9, ACP = group(scene), CK = B.COCKPIT, ANI = B.ANIM; ACP.add(B.ROOT); B.ROOT.position.set(CGX, 0, 0);
const PW = (X, y, z) => V(CGX - X, y, z || 0);                       // Punkt im Flugzeug: Meter ab Nase, Höhe über Rumpfmitte, rechts +
const CKX = -0.40, CKY = -0.22, CP = (x, y, z) => PW(x + CKX, y + CKY, -z);   // Punkt im Cockpit (Mass des Cockpitmodells, z links +)
let A3 = null;
function airbus3() {
  if (A3) return A3; let m; try { m = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); return null; }
  m.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); const g = group(ACP); m.ROOT.position.set(0, -m.CY, 0); g.add(m.ROOT);
  A3 = { m, g, key: '' }; m.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); return A3;
}
ACP.updateMatrixWorld(true);

/* ---------- Ruder, Flosse, Klappen der 737 ---------- */
const KEY7 = { f: -1, g: -1 };
function pose732(o) {
  const D = DEG; ANI.ths.forEach(p => B.setPivot(p, o.tu * D)); ANI.elev.forEach(p => B.setPivot(p, o.de * D * p.side));
  if (KEY7.f !== o.flap) {
    KEY7.f = o.flap; const slat = Math.min(25, o.flap * 5), fl = o.flap;
    ANI.slats.forEach(p => { const k = slat / 25, ch = B.W.ch(Math.abs(p.A.z)); B.setPivot(p, slat * D * p.side, V(-0.06 * ch * k, -0.032 * ch * k, 0)); });
    ANI.kruger.forEach(p => B.setPivot(p, -B.KRUG_ANG * smooth(slat / 25, 0, 1) * D * p.side));
    ANI.flaps.forEach(p => { const k = Math.min(1, fl / 30), a = Math.min(fl, 30) * 0.85; B.setPivot(p, -a * D * p.side, V(0.85 * p.cf * k, -0.12 * p.cf * k, 0)); });
    ANI.tabs.forEach(p => B.setPivot(p, -Math.max(0, fl - 5) / 35 * 25 * D * p.side));
  }
  if (KEY7.g !== o.gear) { KEY7.g = o.gear; B.poseGear(o.gear); }
}
pose732({ tu: 0, de: 0, flap: 0, gear: 0 });

/* ---------- Abzüge der Zelle: sichtbare Netze mit fester Lage, Geometrie und Werkstoff geteilt ---------- */
function flatCopy() {
  ACP.position.set(0, 0, 0); ACP.quaternion.identity(); ACP.updateMatrixWorld(true); const g = new T.Group(), skip = new Set(['cockpit', 'struktur', 'fluegelstruktur'].map(k => B.byId[k] && B.byId[k].g).filter(Boolean));
  const walk = o => { if (!o.visible || skip.has(o) || o === JACK.g) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = o.renderOrder; g.add(m); } o.children.forEach(walk); };
  walk(B.ROOT); return g;
}
const TWINS = [];
function twin(i) { if (!TWINS[i]) { const h = group(scene); h.add(TWINS.length && TWINS.find(Boolean) ? TWINS.find(Boolean).children[0].clone() : flatCopy()); TWINS[i] = h; } return TWINS[i]; }

/* ---------- Geisterbild für die Wegansicht: Rumpf, Flügel, Leitwerk, Gondeln in einem Netz ---------- */
const GHOST_N = 48, SPAN = 28.35;
const GHOST = (() => {
  ACP.updateMatrixWorld(true); const P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3();
  for (const id of ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel']) {
    const c = B.byId[id]; if (!c) continue;
    c.g.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal) return; const ms = Array.isArray(o.material) ? o.material[0] : o.material; if (ms.transparent && ms.map) return;
      const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < cnt; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, k).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); }
    });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#fff')); m.tris = P.length / 9; scene.add(m); return m;
})();

/* ---------- Lage ---------- */
const _m = new T.Matrix4(), quatOf = (R, q) => q.setFromRotationMatrix(_m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1));
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
function placePlane(s, x, y, z, now) {
  quatOf(s.R, ACP.quaternion); ACP.position.set(x, y, z);
  if (s.sw && S.play && S.phase === 'fly' && !calmMotion.matches) ACP.position.y += Math.sin(now * 0.083) * 0.06;   // Schütteln nahe am Strömungsabriss
  const bus = s.id === 'a321'; if (bus) airbus3(); B.ROOT.visible = !bus || !A3; if (A3) A3.g.visible = bus;
  if (bus && A3) { const r2 = v => Math.round(v * 50) / 50, o = { pitch: r2(clamp(s.de > 0 ? s.de / 30 : s.de / 17, -1, 1)), ths: Math.round(s.tu * 20) / 20 }, k = o.pitch + '|' + o.ths; if (k !== A3.key) { A3.key = k; A3.m.pose(o); } }
  else { pose732({ tu: s.tu, de: s.de, flap: s.conf, gear: s.gear ? 1 : 0 }); JACK.pose(s); }
}
function placeTwin(i, s, x, y, z) { const g = twin(i); g.visible = true; quatOf(s.R, g.quaternion); g.position.set(x, y, z); }

/* ---------- Cockpit: Trennschalter, Trimmanzeige, Trimmschalter am Horn, Rundinstrumente ---------- */
const CKG = B.byId.cockpit.g, SWI = [], IND = (() => { const k = canvasTex(96, 560); k.t.encoding = T.sRGBEncoding; k.v = null; return k; })();
{
  const red = mStd('#c81e28', { roughness: 0.45 }), met = mStd('#d5dae0', { metalness: 0.8, roughness: 0.25 }), blk = mStd('#14181c', { roughness: 0.6 });
  [0.13, -0.07].forEach(z => {
    const g = group(CKG, [3.285, 0.036, z]); mesh(new T.CylinderGeometry(0.017, 0.02, 0.016, 20), blk, g, [0, 0.006, 0]); const l = group(g, [0, 0.012, 0]); mesh(new T.CylinderGeometry(0.0062, 0.0045, 0.05, 12), met, l, [0, 0.027, 0]); mesh(new T.SphereGeometry(0.0085, 14, 10), met, l, [0, 0.053, 0]);
    mesh(new T.BoxGeometry(0.004, 0.03, 0.05), red, g, [-0.032, 0.014, 0]); mesh(new T.BoxGeometry(0.004, 0.03, 0.05), red, g, [0.032, 0.014, 0]); SWI.push(l);
  });
  // Anzeigestreifen neben dem linken Trimmrad: 0 vorn (Nase tief) bis 17 hinten (Nase hoch), grünes Band für den Start
  const p = mesh(new T.PlaneGeometry(0.05, 0.29), new T.MeshStandardMaterial({ map: IND.t, emissiveMap: IND.t, emissive: new T.Color('#ffffff'), emissiveIntensity: 0.25, roughness: 0.6 }), CKG); p.rotation.set(-Math.PI / 2, 0, Math.PI, 'YXZ'); p.rotation.y = -Math.PI / 2; p.position.set(2.8, 0.1645, 0.13);
}
// Trimmräder etwas höher und grösser, mit weissen Marken auf der Lauffläche, damit das Drehen von oben zu sehen ist
CK.trim.forEach(g => { g.position.y = -0.045; g.scale.set(1.12, 1.12, 1.25); const w = mStd('#f2f4f6', { roughness: 0.5 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, b = mesh(new T.BoxGeometry(0.03, 0.006, 0.037), w, g, [Math.cos(a) * 0.159, Math.sin(a) * 0.159, 0], [0, 0, a + Math.PI / 2]); b.scale.x = 1.3; } });
const THUMB = CK.yoke.map((g, i) => mesh(new T.CylinderGeometry(0.009, 0.009, 0.03, 12), new T.MeshStandardMaterial({ color: lin('#d8dde3'), roughness: 0.4, emissive: lin('#ff9f1c'), emissiveIntensity: 0 }), g, [0.034, 0.098, i ? -0.17 : 0.17], [0, 0, Math.PI / 2]));
function drawInd(s) {
  const u = Math.round(s.units * 20) / 20; if (IND.v === u) return; IND.v = u; const g = IND.g, y = v => 30 + v / 17 * 500; g.fillStyle = '#181c1b'; g.fillRect(0, 0, 96, 560); g.fillStyle = '#1f8f45'; g.fillRect(30, y(2), 16, y(8) - y(2)); g.strokeStyle = g.fillStyle = '#f0f2ee'; g.font = '700 26px "Barlow Condensed", Arial'; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let v = 0; v <= 17; v++) { g.lineWidth = v % 5 ? 2 : 4; g.beginPath(); g.moveTo(30, y(v)); g.lineTo(v % 5 ? 46 : 54, y(v)); g.stroke(); if (v % 5 === 0) g.fillText(v, 27, y(v)); }
  g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(50, y(s.units)); g.lineTo(90, y(s.units) - 15); g.lineTo(90, y(s.units) + 15); g.fill(); IND.t.needsUpdate = true;
}
// Die Kamera schaut von hinten zwischen den Sitzen durch: die Rückwand (hinter x = 3.2 m) kommt weg
CKG.traverse(o => {
  if (!o.isMesh || o.userData.sub !== 'Footwell and rear wall') return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, K = Object.keys(g.attributes), out = {}; K.forEach(k => { out[k] = []; });
  for (let i = 0; i < p.count; i += 3) { if (Math.min(p.getX(i), p.getX(i + 1), p.getX(i + 2)) > 3.2) continue; K.forEach(k => { const a = g.attributes[k]; for (let j = 0; j < 3 * a.itemSize; j++) out[k].push(a.array[i * a.itemSize + j]); }); }
  const n = new T.BufferGeometry(); K.forEach(k => n.setAttribute(k, new T.Float32BufferAttribute(out[k], g.attributes[k].itemSize))); o.geometry = n;
});
let ckT = 0;
function liveCockpit(s, now) {
  const y = clamp(s.de > 0 ? s.de / 20 : s.de / 15, -1, 1); CK.anim({ rev: 0, thr: s.lever, sb: 0, gs: 0, conf: s.conf ? 2 : 0, ths: 0, trimSpin: 0, pitch: y * 1.6, roll: 0, yaw: 0, gearCmd: 0 });
  const w = -(s.wheel % 1) * TAU; CK.trim.forEach(g => { g.rotation.z = w; }); SWI.forEach((l, i) => { const t = (i ? s.cutAp : s.cutMain) ? 0.5 : -0.5; l.rotation.z += (t - l.rotation.z) * 0.35; });
  const u = S.who === 'user' ? ST.sw : PIL[0] && PIL[0].o ? PIL[0].o.sw : 0; THUMB[0].material.emissiveIntensity = u ? 1.2 : 0; THUMB[0].position.x = 0.034 - (u || 0) * 0.008; drawInd(s);
  if (now - ckT < 90) return; ckT = now; const n1 = 25 + 70 * clamp(s.thr / thrMax(s), 0, 1), e = { epr: 1 + n1 * 0.011, n1, egt: 250 + n1 * 3.2, n2: 55 + n1 * 0.42, ff: n1 * 0.05 }, st = { ias: s.kt, roll: 0, pitch: s.th / DEG, alt: s.pos[1] / FT, vs: s.vv / FT * 60, hdg: 270, crs: 270, dev: 0, ap: s.ap, caution: s.apOff > 0 && s.t - s.apOff < 4 };
  B.drawMIP(Object.assign({ fo: st, eng: [e, e], flapInd: s.conf, gearDn: false, gearTr: false, le: s.conf ? 1 : 0, t: s.t }, st));
}
