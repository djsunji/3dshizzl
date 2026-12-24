// Die Flugzeuge: Dejans A321neo (a321neo/src) und für die Trimm-Lektion seine Boeing 737-200 (erst gebaut, wenn sie gebraucht wird).
// Dazu die drei Fahnen am Bug der A321neo, vergrössert und drehbar, und die Geisterbilder für die Wegansicht.
let E;
try { E = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const ACP = group(scene), CGA = E.P(20.6, -0.2, 0);
const A3G = group(ACP); A3G.add(E.ROOT); E.ROOT.position.copy(CGA).multiplyScalar(-1);
const PW = (X, y, z) => E.P(X, y, -(z || 0)).sub(CGA);              // Punkt im Flugzeug: Station ab Nase, Höhe über Rumpfmitte, rechts +
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
E.pose({ gear: 0, conf: 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: 0, roll: 0, yaw: 0 }); ACP.updateMatrixWorld(true);
let B7 = null;
function boeing() {
  if (B7) return B7; let m; try { m = window.makeB732(T, renderer); } catch (e) { console.error('737', e); return null; }
  const g = group(ACP); g.add(m.ROOT); m.ROOT.position.set(13.9, 0, 0); m.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); B7 = { m, g }; return B7;
}
const quatOf = (th, q) => q.setFromAxisAngle(V(0, 0, 1), th * DEG);

/* ---------- Haut am Bug: Punkt und Normale durch einen Strahl von der Seite ---------- */
const SKIN = ['rumpf', 'radom'].map(k => E.byId[k] && E.byId[k].g).filter(Boolean), ray = new T.Raycaster();
function skinAt(X, y, sd) {
  const from = PW(X, y, sd * 6), d = V(0, 0, -sd); ray.set(from, d); const h = ray.intersectObjects(SKIN, true).find(x => x.face); if (!h) return { p: PW(X, y, sd * 1.9), n: V(0, 0, sd) };
  const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z * sd < 0) n.negate(); return { p: h.point.clone(), n };
}
// Rumpfform vorn: Halbmesser und Mitte je Station, für die Strömung
const HULL = (() => {
  const X = [], R = [], Y = []; for (let i = 0; i <= 40; i++) { const x = 0.06 + i * 0.25; X.push(x); let up = 0, dn = 0; for (const s of [1, -1]) { ray.set(PW(x, s * 6, 0.02), V(0, -s, 0)); const h = ray.intersectObjects(SKIN, true)[0], y = h ? h.point.y - PW(x, 0, 0).y : 0; if (s > 0) up = y; else dn = y; } R.push(Math.max(0.05, (up - dn) / 2)); Y.push((up + dn) / 2); }
  for (let k = 0; k < 12; k++) for (let i = 1; i < 40; i++) { R[i] = (R[i - 1] + 2 * R[i] + R[i + 1]) / 4; Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4; }
  const at = (A, x) => { const u = clamp((x - 0.06) / 0.25, 0, 39.999), i = Math.floor(u); return lerp(A[i], A[i + 1], u - i); };
  return { r: x => x <= 0 ? 0 : at(R, x) * (x < 0.06 ? x / 0.06 : 1), y: x => at(Y, x) };
})();

/* ---------- Die drei Fahnen (vergrössert gezeichnet) ---------- */
const VK = 3.4;                                                          // Vergrösserung
// Fahne: Keil, vorn scharf, hinten stumpf. x zeigt nach vorn, z aus der Haut heraus; Fläche in der x-z-Ebene
function bladeGeo(L) {
  const [z0, z1] = [0, L * 0.92], P = [[0.1 * L, z0, 0.008 * L], [-0.62 * L, z0, 0.05 * L], [-1.02 * L, z1, 0.035 * L], [-0.62 * L, z1, 0.006 * L]], v = []; for (const s of [1, -1]) P.forEach(p => v.push([p[0], s * p[2], p[1]]));
  const Q = [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], pos = []; Q.forEach(q => [0, 1, 2, 0, 2, 3].forEach(i => pos.push(...v[q[i]]))); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
// Achse fast waagrecht gelegt (die Haut ist hier nach unten geneigt), damit man den Winkel von der Seite richtig sieht.
// Farbiger Zeiger: Richtung der Fahne. Dunkle Striche: Rumpfachse. Dazwischen liegt der gemessene Winkel.
const VANE = [skinAt(3.15, -1.13, -1), skinAt(3.15, -1.13, 1), skinAt(3.52, -1.24, 1)].map((q, i) => {
  const r = 0.05 * VK, bs = group(ACP); bs.position.copy(q.p); bs.quaternion.setFromUnitVectors(V(0, 0, 1), q.n); mesh(new T.CylinderGeometry(r * 1.25, r * 1.3, 0.04, 40), mStd('#8f99a6', { metalness: 0.6, roughness: 0.4 }), bs, [0, 0, 0.014], [Math.PI / 2, 0, 0]);
  const g = group(ACP); g.position.copy(q.p); const z = q.n.clone(); z.y *= 0.15; z.normalize(); const x = V(1, 0, 0).addScaledVector(z, -z.x).normalize(), y = z.clone().cross(x); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  const t = group(g, [0, 0, 0.03]); mesh(new T.CylinderGeometry(r * 0.62, r * 0.7, 0.16, 32), mStd(SRC[i].c, { roughness: 0.4 }), t, [0, 0, -0.03], [Math.PI / 2, 0, 0]);
  mesh(bladeGeo(0.105 * VK), new T.MeshStandardMaterial({ color: lin(SRC[i].c), roughness: 0.42, metalness: 0.25, side: T.DoubleSide, emissive: lin(SRC[i].c), emissiveIntensity: 0.12 }), t, [0, 0, 0.04]);
  const zP = 0.42, bar = (c, L, p) => { const m = mesh(new T.BoxGeometry(L, 0.034, 0.034), new T.MeshBasicMaterial({ color: lin(c) }), p, [-L / 2, 0, zP]); return m; }; bar(SRC[i].c, 1.15, t); for (let k = 0; k < 5; k++) mesh(new T.BoxGeometry(0.13, 0.026, 0.026), new T.MeshBasicMaterial({ color: lin('#0b2350') }), g, [-0.09 - k * 0.24, 0, zP + 0.03]);
  return { g, bs, t, p: q.p, n: z, sd: i ? 1 : -1, up: Math.sign(y.y) || 1 };
});
// Anströmwinkel an der Fahne: die Fahne zeigt mit der Strömung nach hinten und oben
const setVane = (i, loc) => { VANE[i].t.rotation.z = -loc * DEG * VANE[i].up; };

/* ---------- Geisterbilder: Rumpf, Flügel, Leitwerk, Gondeln in einem Netz ---------- */
const GHOST_N = 40, GH = {};
function ghostOf(k) {
  if (GH[k]) return GH[k]; const src = k === 'b737' ? boeing() && B7.m : E; ACP.position.set(0, 0, 0); ACP.quaternion.identity(); ACP.updateMatrixWorld(true); const P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3();
  for (const id of ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel']) {
    const c = src.byId[id]; if (!c) continue;
    c.g.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal) return; const ms = Array.isArray(o.material) ? o.material[0] : o.material; if (ms.transparent && ms.map) return;
      const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < cnt; i++) { const j = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, j).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); }
    });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); m.frustumCulled = false; m.count = 0; m.visible = false; m.setColorAt(0, new T.Color('#fff')); m.userData.span = k === 'b737' ? 28.4 : 35.8; GH[k] = m; return m;
}

/* ---------- Lage im Flug ---------- */
let poseK = '';
function placePlane(s, now) {
  const bo = s.C.ac === 'b737'; if (bo) boeing(); A3G.visible = !(bo && B7); if (B7) B7.g.visible = bo; VANE.forEach(v => { v.g.visible = v.bs.visible = !(bo && B7); });
  quatOf(s.th, ACP.quaternion); ACP.position.set(0, 0, 0);
  const buf = clamp((s.a - s.as + 0.6) / 2, 0, 1); if ((buf > 0.05 || s.warn && bo) && S.play && !s.done && !calm.matches) ACP.position.y += Math.sin(now * 0.083) * (0.04 + 0.09 * buf);
  const r2 = v => Math.round(v * 40) / 40, el = r2(clamp(s.q / 4 + (bo ? s.dih * 0.16 : 0) + (s.y || 0) * 0.35, -1, 1)), full = s.C.conf === 'full';
  if (bo && B7) { const m = B7.m; if (m.ANIM.ths) m.ANIM.ths.forEach(p => m.setPivot(p, -s.dih * DEG * 1.6)); if (m.ANIM.elev) m.ANIM.elev.forEach(p => m.setPivot(p, el * 12 * DEG * p.side)); }
  else { const k = el + '|' + full; if (k !== poseK) { poseK = k; E.pose({ gear: full ? 1 : 0, conf: full ? 4 : 0, speedbrake: 0, spoiler: 0, ths: 0, pitch: el, roll: 0, yaw: 0 }); } [0, 1, 2].forEach(i => setVane(i, KUP * s.sens[i])); }
}
