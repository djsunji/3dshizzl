// Leitwerk und Deep Stall mit zwei echten Flugzeugen auf einem Drehlager im Windkanal: CRJ900 (T-Leitwerk, 52-crj900.js) und A321neo (tiefes
// Leitwerk, Aussenmodell aus a321neo/src). Der Nachlauf des abgerissenen Flügels (Rauch) trifft bei grossem Anstellwinkel das T-Leitwerk.
const KS = 0.82, TLG = group(scene), TB = group(TLG); TLG.scale.setScalar(KS);   // TB dreht mit dem Anstellwinkel um den Schwerpunkt
// Tragfläche aus Schnitten: [z, xNase, y, Sehne], Profil sym oder round
function foilSolid(secs, foil, mat, parent, vert, x0, x1) {
  const n = 28, pos = [], idx = [], a = x0 || 0, b = x1 === undefined ? 1 : x1, R = [];
  for (let i = 0; i <= n; i++) R.push([lerp(b, a, 0.5 - 0.5 * Math.cos(i / n * Math.PI)), 1]); for (let i = 1; i <= n; i++) R.push([lerp(a, b, 0.5 - 0.5 * Math.cos(i / n * Math.PI)), 0]);
  const m = R.length;
  secs.forEach(([z, xl, y, c, t]) => R.forEach(([f, u]) => { const q = BL.surf(foil, f, u); const px = xl + q[0] * c, py = q[1] * c * (t || 1); if (vert) pos.push(px, z, py + y); else pos.push(px, y + py, z); }));
  for (let s = 0; s < secs.length - 1; s++) for (let i = 0; i < m - 1; i++) { const p = s * m + i; idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m); }
  for (const s of [0, secs.length - 1]) for (let i = 1; i < n; i++) { const p = s * m; idx.push(p + i, p + i + 1, p + m - 1 - i, p + i, p + m - 1 - i, p + m - i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const me = mesh(g, mat, parent); if (mat.side !== T.DoubleSide) { me.material = mat.clone(); me.material.side = T.DoubleSide; } return me;
}
/* ---------- Die beiden Flugzeuge: k = Modell-Einheiten je Meter, x0 = Station des Schwerpunkts, Flügelgrundriss le/te/y bei der Station s ---------- */
const AC = {
  T: { n: 'CRJ900', k: 0.467, x0: 19.6, y0: 0, semi: CRJ.semi, sb: 1.35, le: CRJ.le, te: CRJ.te, y: CRJ.y, hx: s => CRJ.hle(s), hc: CRJ.hch, hy: () => CRJ.hy, hs: CRJ.hsemi, vane: [3.05, 1.24], g: null },
  low: { n: 'A321neo', k: 0.44, x0: 20.9, y0: 0, semi: 16.4, sb: 1.98, le: s => 17.10 + Math.max(0, s - 1.98) * 0.5095, te: s => s <= 6.3 ? 23.17 + Math.max(0, s - 1.98) * 0.0208 : 23.26 + (s - 6.3) * 0.29163, y: s => -1.25 + 0.0893 * s, hx: s => 38.35 + 0.668 * s, hc: s => 3.9 - 0.4578 * s, hy: s => 0.98 + 0.105 * s, hs: 6.2, vane: [3.4, 1.62], g: null },
};
const ac = () => AC[S.cfg];
// Flügel in Einheiten der Bühne (z = Abstand von der Mitte)
const wx = z => { const A = ac(); return (A.le(Math.abs(z) / A.k) - A.x0) * A.k; }, wc = z => { const A = ac(), q = Math.abs(z) / A.k; return (A.te(q) - A.le(q)) * A.k; }, wy = z => { const A = ac(); return (A.y(Math.abs(z) / A.k) - A.y0) * A.k; }, wsemi = () => ac().semi * ac().k;
// Abgelöster Teil der Flügeloberseite rot: Anteil der Sehne aus der Lage im Flugzeug, für die Werkstoffe der Flügelteile
const SEPU = { uF: { value: 1 }, uSep: { value: new T.Color(COL.sep) } };
function paintSep(m, A, inv) {
  if (m.userData.sep) return; m.userData.sep = true; const L = [], n = 8; for (let i = 0; i <= n; i++) { const q = lerp(A.sb, A.semi, i / n); L.push(new T.Vector3(q, A.le(q), A.te(q))); }
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, SEPU, { uInv: { value: inv }, uPl: { value: L } });
    sh.vertexShader = 'uniform mat4 uInv; varying vec3 vSt; varying vec3 vUp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 stp = vec4(transformed, 1.0); vSt = (uInv * modelMatrix * stp).xyz; vUp = mat3(uInv) * mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = 'uniform float uF; uniform vec3 uSep; uniform vec3 uPl[9]; varying vec3 vSt; varying vec3 vUp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float s = abs(vSt.z), le = uPl[0].y, te = uPl[0].z; for (int i = 0; i < 8; i++) { float t = clamp((s - uPl[i].x) / (uPl[i + 1].x - uPl[i].x), 0.0, 1.0); if (t > 0.0) { le = mix(uPl[i].y, uPl[i + 1].y, t); te = mix(uPl[i].z, uPl[i + 1].z, t); } }
        float f = (vSt.x - le) / max(te - le, 0.1); float e = uF + 0.02 * sin(s * 5.0); float k = smoothstep(e - 0.04, e + 0.04, f) * smoothstep(0.15, 0.45, normalize(vUp).y) * step(uF, 0.98) * smoothstep(${(A.sb - 0.15).toFixed(2)}, ${(A.sb + 0.05).toFixed(2)}, s);
        diffuseColor.rgb = mix(diffuseColor.rgb, uSep, 0.72 * k); }`);
  };
  m.customProgramCacheKey = () => 'sep' + A.n; m.needsUpdate = true;
}
function acGet(cfg) {
  const A = AC[cfg]; if (A.g) return A;
  const g = A.g = group(TB), inv = A.inv = new T.Matrix4(); g.scale.setScalar(A.k); g.position.set(-A.x0 * A.k, -A.y0 * A.k, 0);
  if (cfg === 'T') { const c = makeCRJ900(); g.add(c.root); c.wing.forEach(m => paintSep(m.material, A, inv)); A.elev = d => c.elev.forEach(f => f(-d * DEG)); }
  else {
    const a = window.makeA321(T, renderer, { srgb: false, shadow: false }); a.root.removeFromParent(); a.root.rotation.set(0, 0, 0); a.root.position.set(0, 0, 0); g.add(a.root); a.pose({ gear: 0 });
    // eigene Werkstoffe für die Flügelteile, damit nur sie die Ablösung zeigen
    const cl = new Map(), own = m => { if (!cl.has(m)) { const c = m.clone(); cl.set(m, c); if (c.isMeshStandardMaterial) paintSep(c, A, inv); } return cl.get(m); };
    for (const id of ['fluegel', 'vorfluegel', 'klappen', 'querruder', 'spoiler']) if (a.byId[id]) a.byId[id].g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
    A.elev = d => a.pose({ pitch: d > 0 ? -d / 17 : -d / 30 });
  }
  A.vg = group(g, [A.vane[0], 0.1, A.vane[1]]); A.vg.add(VANE);
  return A;
}
// Drehlager und Mast, Anstellwinkel-Fahne am Bug (vergrössert, damit man sie sieht)
mesh(new T.CylinderGeometry(0.17, 0.32, -YB / KS - 0.5, 24), TM.steel, TLG, [0, (YB / KS - 0.5) / 2, 0]); mesh(new T.CylinderGeometry(1.0, 1.1, 0.14, 40), TM.navy, TLG, [0, YB / KS + 0.08, 0]); mesh(new T.SphereGeometry(0.26, 24, 16), TM.navy, TLG, [0, -0.62, 0]);
const vaneM = new T.MeshStandardMaterial({ color: new T.Color('#d6246e'), roughness: 0.4 });
const VANE = group(null); { mesh(new T.CylinderGeometry(0.15, 0.15, 0.08, 20), TM.steel, VANE, [0, 0, 0.02], [Math.PI / 2, 0, 0]); const s = new T.Shape(); s.moveTo(0, 0.05); s.lineTo(1.05, 0.2); s.lineTo(1.05, -0.2); s.lineTo(0, -0.05); mesh(new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), vaneM, VANE, [0, 0, 0.06]); }

/* ---------- Nachlauf des Flügels als Rauch, Rauchlinien, Nickmoment ---------- */
const TWK = new T.Mesh(new T.BufferGeometry(), smokeMat(0.30, 0.75)); TWK.frustumCulled = false; TWK.renderOrder = 6; TLG.add(TWK);
const TFLO = flowTubes(2.4, 0.9); TFLO.renderOrder = 5; TFLO.material.uniforms.uB.value = 0.45; TLG.add(TFLO);
const mArc = tubes(7), mTip = mesh(new T.ConeGeometry(0.2, 0.55, 20), new T.MeshBasicMaterial({ color: C.red }), TLG); mArc.renderOrder = 9; TLG.add(mArc);
let TN = null; const TEW = V(0, 0, 0), TAILW = V(0, 0, 0), WKP = V(0, 0, 0), RUNC = {};
const runOf = k => RUNC[k] || (RUNC[k] = BL.run(k));
const inTLG = v => v.applyMatrix4(TB.matrix), toW = v => TLG.localToWorld(_lv.copy(v));
const teAt = z => inTLG(V(wx(z) + wc(z), wy(z), z));
function wakeAt(a, z, x) { const w = BL.wake(a, x), n = smooth(x, 0, 2.2), k = 1 - 0.25 * Math.abs(z) / wsemi(); const top = lerp(wc(z) * Math.sin(Math.max(0, a) * DEG) * 0.95 + 0.08, w.c + w.h, n), bot = lerp(-0.03, w.c - w.h * 0.95, n); return [bot, lerp(bot, top, k)]; }
function tailRebuild() {
  const run = RUNS[S.run] && RUNS[S.run].mode === 'tail'; if (run) { const r = runOf(S.run), q = r.at(S.t); S.cfg = r.cfg; S.tA = q[1]; S.de = q[2]; TN = { cm: q[3], w: q[4], push: q[5] }; } else { TN = { w: BL.tailWake(S.cfg, S.tA), push: 0 }; TN.cm = BL.cmOf(S.cfg, S.tA, S.de); }
  const a = S.tA; TN.full = BL.cmOf(S.cfg, a, 20); for (const k in AC) if (AC[k].g) AC[k].g.visible = k === S.cfg; const A = acGet(S.cfg); TB.rotation.z = -a * DEG; TB.position.y = 0; TLG.updateMatrixWorld(true); A.inv.copy(A.g.matrixWorld).invert(); A.vg.add(VANE); VANE.rotation.z = a * DEG; A.elev(S.de);
  const f = clamp(BL.sepF(a, { a1: BL.ASW, s1: 1.2, s2: 2.4 }), 0.03, 1); TN.f = f;
  SEPU.uF.value = f;
  // Rauch: senkrechte Schichten über die Spannweite
  const s = smooth(a, BL.ASW - 3, BL.ASW + 4); TWK.visible = s > 0.02;
  if (TWK.visible) smokeStrip(TWK.geometry, [...Array(13)].map((_, k) => ({ n: 34, z: wsemi() * 0.93 * (k / 6 - 1) })), 9, (q, u, v) => { const t = teAt(q.z), x = u * 13.5, [b, h] = wakeAt(a, q.z, x), k = Math.max(0, 1 - x / 1.6), wing = wc(q.z) * 0.8 * k * (1 - v * 0) ; const y = lerp(b, h, v); return [t.x + x - wing * (v * Math.cos(a * DEG)), t.y + y, q.z]; }, (u, q) => s * smooth(u, 0, 0.05) * (1 - smooth(u, 0.55, 1)) * (1 - 0.5 * Math.abs(q.z) / wsemi()));
  // Rauchlinien darüber und darunter
  const L = []; for (const e of [-0.6, -0.3, 0.3, 0.6]) { const z = e * wsemi(), t = teAt(z), le = inTLG(V(wx(z), wy(z), z)); for (let j = 0; j < 11; j++) { const y0 = -4.7 + 9.6 * j / 10, P = []; for (let i = 0; i <= 74; i++) { const x = lerp((XA + 1) / KS, (XE - 1) / KS, i / 74), d = x - t.x; let c, h; if (x < le.x) { const u = Math.exp((x - le.x) / 1.8); c = le.y; h = 0.12 * u; } else if (x < t.x) { const u = (x - le.x) / (t.x - le.x || 1), y = lerp(le.y, t.y, u), [b, q] = wakeAt(a, z, 0); const tp = Math.max(y + 0.1, y + (le.y - t.y) * u * smooth(1 - f, 0.05, 0.6)); c = (y + tp) / 2; h = (tp - y) / 2 + 0.12; } else { const [b, q] = wakeAt(a, z, d); c = t.y + (b + q) / 2; h = Math.max(0.04, (q - b) / 2 * lerp(0.12, 1, s)) * (1 - 0.5 * smooth(d, 7, 14)); } const r = y0 - (le.y * 0.6 + 0.1), sg = r >= 0 ? 1 : -1, off = c + sg * Math.sqrt(h * h + r * r), w = Math.exp(-(r * r) / 14); P.push(V(x, lerp(y0, off, smooth(x, le.x - 5, le.x) * w), z)); } L.push({ p: P, c: '#ffffff', a: Math.abs(e) > 0.45 ? 0.22 : 0.42, a1: 0.18, dash: 15 }); } }
  tubeGeo(L, TFLO.geometry);
  // Nickmoment als Bogenpfeil
  const cm = TN.cm, k = clamp(Math.abs(cm) / 0.35, 0, 1), sg = cm > 0 ? 1 : -1, arc = [], on = Math.abs(cm) > 0.012; mArc.visible = mTip.visible = on;
  if (on) { const a0 = 180, a1 = 180 - sg * (18 + 55 * k), R = 10.2; for (let i = 0; i <= 30; i++) { const q = lerp(a0, a1, i / 30) * DEG - a * DEG; arc.push(V(R * Math.cos(q), R * Math.sin(q), 0)); } const col = cm > 0 ? C.red : C.green; tubeGeo([{ p: arc, c: col }], mArc.geometry); mTip.material.color.set(col); const e = arc[30], g = arc[29]; mTip.position.copy(e); mTip.quaternion.setFromUnitVectors(_up, _d.subVectors(e, g).normalize()); }
  { const q = A.hs * 0.6; TAILW.copy(toW(inTLG(V((A.hx(q) + 0.4 * A.hc(q) - A.x0) * A.k, (A.hy(q) - A.y0) * A.k + 0.1, q * A.k)))); } const t = teAt(2), [b, h] = wakeAt(a, 2, 4.2); WKP.copy(toW(_lw.set(t.x + 4.2, t.y + (b + h) / 2, 2)));
}
const TTF = tufts(44, TB);
function tailPlace(dt) {
  tph += dt; TFLO.visible = S.flow; let id = 0; TTF.visible = S.tufts; const A = ac(), k = A.k, wk = TN ? TN.w : 0;
  for (const sd of [1, -1]) for (let j = 0; j < 11; j++) for (let i = 0; i < 2; i++) { const q = lerp(0.12, 0.93, j / 10) * A.hs, r = hash(id), a = S.tA * DEG; _p.set((A.hx(q) + (0.18 + 0.36 * i) * A.hc(q) - A.x0) * k, (A.hy(q) + 0.055 * A.hc(q) - A.y0) * k + 0.03, sd * q * k); if (wk > 0.3) { const p = Math.sin(tph * (6 + 4 * r) + r * 50), z = Math.sin(tph * (9 + 4 * r) + r * 20); _d.set(0.4 + 0.9 * p * wk, 0.35 + 0.5 * z * wk, 0.8 * z * wk); } else _d.set(Math.cos(a * 0.4), 0.06 + 0.25 * Math.sin(a * 0.4), 0.05 * Math.sin(tph * 9 + r * 30)); setTuft(TTF, id++, _p, _d, 0.26, wk > 0.3 ? '#c4001a' : '#12233c'); }
  TTF.instanceMatrix.needsUpdate = true; TTF.instanceColor.needsUpdate = true;
  const b = smooth(wk, 0.2, 0.8); TB.position.y = b ? Math.sin(tph * 33) * 0.02 * b : 0;
}
const inT = () => S.mode === 'tail';
label('Wake of the wing', 'slow, turbulent air', COL.sep, () => WKP, () => inT() && S.tA > BL.ASW, 2);
const lblTail = label('Tailplane', '', C.mag, () => TAILW, () => inT(), 1);
label('Angle-of-attack vane', 'turns into the airflow', C.mag, () => VANE.getWorldPosition(_lv).add(_lw.set(0.2, 0.15, 0)), () => inT() && S.view !== 'tail', 4);
label('Pitching moment', '', C.red, () => toW(mTip.position), () => inT() && mTip.visible && S.view !== 'tail', 3);
