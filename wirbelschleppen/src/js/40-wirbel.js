// Bilder der Luft: die beiden Wirbelkerne (Farbe nach Stärke), Rauch, der um die Kerne kreist (wie die Rauchspuren bei
// Versuchen mit Rauchpatronen an den Flügelspitzen), ein Querschnitt mit Pfeilen für Ab- und Aufwind, und der Microburst
// (Gewitterwolke, Regenschacht, Strömung bis zum Boden und nach aussen, Pfeile für den Wind entlang der Flugbahn).

/* ---------- Kerne ---------- */
const VX = new T.Group(); scene.add(VX);
const coreT = tubes(3.2); coreT.renderOrder = 30; VX.add(coreT);
const GMIN = 0.07;                                          // schwächer als 7 % der Anfangsstärke: zerfallen (nicht mehr gezeichnet)
let wakeKey = '';
// Alle Querschnitte zur Zeit t: [{ i, x, zL, yL, zR, yR, g, tau }]
function stripsAt(W, t) {
  const out = [];
  for (let i = 0; i < W.S.length; i++) {
    const s = W.S[i]; if (s.tg > t) break; if (!s.run) { out.push(null); continue; }
    const tau = t - s.tg, v = WK.stripAt(W, i, tau);
    if (!v || v.G / W.base.G0 < GMIN) { out.push(null); continue; }
    v.g = v.G / W.base.G0; v.tau = tau; v.i = i; out.push(v);
  }
  return out;
}
function buildCores(L) {
  const lines = [];
  for (const sd of ['L', 'R']) {
    let cur = null, band = null;
    for (const v of L) {
      if (!v) { cur = null; continue; }
      const p = V(v.x, v['y' + sd], v['z' + sd]), b = strengthCol(v.g);
      if (!cur || b !== band) { const prev = cur && cur.p[cur.p.length - 1]; cur = { p: prev ? [prev] : [], c: b, a: clamp(0.35 + v.g, 0.35, 1) }; band = b; lines.push(cur); }
      cur.p.push(p);
    }
  }
  tubeGeo(lines.filter(l => l.p.length > 1), coreT.geometry);
}

/* ---------- Rauch ---------- */
const SMOKE_VS = 'attribute float aA; attribute float aS; uniform float uPx; uniform float uPR; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float px = aS / (uPx * max(-mv.z, 1.0)); gl_PointSize = clamp(px, 1.6, 110.0) * uPR; vA = aA * min(1.0, px / 3.0); }';
const SMOKE_FS = 'uniform vec3 uC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; if (r > 1.0) discard; float k = 1.0 - r * r; gl_FragColor = vec4(uC, vA * k * k); }';
// uPx: Meter pro Pixel und Meter Abstand (wie PX.k in 20-szene, nachgeführt in resize), uPR: Pixelverhältnis
const smokeU = { uPx: { value: 0.001 }, uPR: { value: 1 }, uC: { value: new T.Color(0xf2f4f7) } };
const NSM = 16000, smPos = new Float32Array(NSM * 3), smA = new Float32Array(NSM), smS = new Float32Array(NSM);
const smGeo = new T.BufferGeometry(); smGeo.setAttribute('position', new T.BufferAttribute(smPos, 3)); smGeo.setAttribute('aA', new T.BufferAttribute(smA, 1)); smGeo.setAttribute('aS', new T.BufferAttribute(smS, 1));
const smoke = new T.Points(smGeo, new T.ShaderMaterial({ uniforms: smokeU, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, toneMapped: false }));
smoke.frustumCulled = false; smoke.renderOrder = 31; VX.add(smoke);
const hashf = (i, k) => { let h = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
function buildSmoke(L, W) {
  const K = 3, M = 4, rc = W.base.rc; let n = 0;
  for (let a = 0; a + 1 < L.length && n < NSM - 2 * K * M; a++) {
    const A = L[a], B = L[a + 1]; if (!A || !B) continue;
    for (let j = 0; j < K; j++) {
      const u = j / K, x = lerp(A.x, B.x, u), tau = lerp(A.tau, B.tau, u), g = lerp(A.g, B.g, u), G = lerp(A.G, B.G, u);
      for (const sd of [-1, 1]) {
        const zc = sd < 0 ? lerp(A.zL, B.zL, u) : lerp(A.zR, B.zR, u), yc = sd < 0 ? lerp(A.yL, B.yL, u) : lerp(A.yR, B.yR, u);
        for (let m = 0; m < M; m++) {
          const hsh = hashf(A.i * K + j, m + (sd > 0 ? 50 : 0)), r = rc * (0.9 + 1.5 * hsh) * Math.sqrt(1 + tau / 40);
          const om = Math.min(2.6, G / (TAU * r * r) * (1 - Math.exp(-(r * r) / (rc * rc)))), an = TAU * (m / M + hsh) + sd * om * tau;
          smPos[n * 3] = x + (hsh - 0.5) * 6; smPos[n * 3 + 1] = Math.max(0.3, yc + r * Math.sin(an)); smPos[n * 3 + 2] = zc + r * Math.cos(an);
          smA[n] = 0.55 * Math.pow(g, 0.6) * clamp(tau / 1.5, 0, 1); smS[n] = rc * 1.9 * Math.sqrt(1 + tau / 25); n++;
        }
      }
    }
  }
  smGeo.setDrawRange(0, n); for (const k of ['position', 'aA', 'aS']) smGeo.attributes[k].needsUpdate = true;
}

/* ---------- Querschnitt mit Pfeilen ---------- */
const CUT = new T.Group(); scene.add(CUT);
const cutPlane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
cutPlane.rotation.y = Math.PI / 2; cutPlane.renderOrder = 28; CUT.add(cutPlane);
const cutFrame = tubes(1.6); cutFrame.renderOrder = 29; CUT.add(cutFrame);
const cutArr = tubes(2.2); cutArr.renderOrder = 32; CUT.add(cutArr);
const cutLab = label('tag', () => V(CUT.userData.x || 0, CUT.userData.top || 0, CUT.userData.zc || 0), () => CUT.visible, 2);
let cutInfo = null;
function buildCut(W, x, t) {
  cutInfo = null;
  const f = WK.stripNear(W, x, t); if (f < 0) { CUT.visible = false; return; }
  const i = Math.round(f), s = W.S[i]; if (!s || !s.run) { CUT.visible = false; return; }
  const v = WK.stripAt(W, i, t - s.tg); if (!v || v.G / W.base.G0 < GMIN) { CUT.visible = false; return; }
  const b = W.b, zc = (v.zL + v.zR) / 2, yc = (v.yL + v.yR) / 2, st = b / 6, rc = W.base.rc;
  const z0 = zc - 1.6 * b, z1 = zc + 1.6 * b, y0 = Math.max(0, yc - 0.9 * b), y1 = yc + 0.9 * b;
  CUT.visible = true; CUT.userData = { x: v.x, top: y1 + 2, zc };
  cutPlane.position.set(v.x, (y0 + y1) / 2, zc); cutPlane.scale.set(z1 - z0, y1 - y0, 1);
  tubeGeo([{ p: [V(v.x, y0, z0), V(v.x, y1, z0), V(v.x, y1, z1), V(v.x, y0, z1)], c: '#6b8fc7', a: 0.8, closed: true }], cutFrame.geometry);
  const L = [], vmax = v.G / (TAU * rc) * 0.7, k = st * 0.9 / Math.max(vmax * 0.35, 0.5);
  let wMid = 0, wOut = 0;
  for (let zz = z0 + st / 2; zz < z1; zz += st) for (let yy = y0 + st / 2; yy < y1; yy += st) {
    const [u, w] = WK.induced(v, rc, zz, yy), sp = Math.hypot(u, w); if (sp < 0.15) continue;
    const len = Math.min(st * 0.92, sp * k), dz = u / sp * len, dy = w / sp * len, a = V(v.x, yy - dy / 2, zz - dz / 2), e = V(v.x, yy + dy / 2, zz + dz / 2);
    const c = w < -Math.abs(u) * 0.35 ? C.down : w > Math.abs(u) * 0.35 ? C.up : '#7d8ea8', al = clamp(0.35 + sp / vmax, 0.35, 1);
    L.push({ p: [a, e], c, a: al });
    const hx = -dz * 0.35, hy = -dy * 0.35, nz = -dy * 0.22, ny = dz * 0.22;
    L.push({ p: [V(v.x, e.y + hy + ny, e.z + hx + nz), e, V(v.x, e.y + hy - ny, e.z + hx - nz)], c, a: al });
  }
  // Ab- und Aufwind: in der Mitte zwischen den Kernen und eine halbe Spannweite ausserhalb
  wMid = WK.induced(v, rc, zc, yc)[1]; wOut = WK.induced(v, rc, v.zR + b * 0.5, v.yR)[1];
  tubeGeo(L, cutArr.geometry);
  cutInfo = { v, tau: t - s.tg, g: v.G / W.base.G0, wMid, wOut, x: v.x };
  setLabel(cutLab, `Cross-section <small>${Math.round(t - s.tg)} s old · ${fpm(-wMid)} down in the middle</small>`, '#6b8fc7');
}

/* ---------- Microburst ---------- */
const MBG = new T.Group(); scene.add(MBG); MBG.visible = false;
const rainTex = cnvT(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const px = rnd() * w, py = rnd() * h, l = 14 + rnd() * 40; x.strokeStyle = `rgba(190,205,225,${0.12 + rnd() * 0.3})`; x.lineWidth = 0.8 + rnd(); x.beginPath(); x.moveTo(px, py); x.lineTo(px - 2, py + l); x.stroke(); } });
rainTex.wrapS = rainTex.wrapT = T.RepeatWrapping;
const rainMat = new T.MeshBasicMaterial({ map: rainTex, color: 0x9fb0c6, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const CB = 1500;                                           // Wolkenbasis über dem Platz (m)
const rain = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48, 1, true), rainMat); rain.renderOrder = 26; MBG.add(rain);
const rain2 = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 48, 1, true), rainMat.clone()); rain2.material.opacity = 0.3; rain2.renderOrder = 26; MBG.add(rain2);
const cloudMat = new T.MeshStandardMaterial({ color: 0x5d6673, roughness: 1, metalness: 0, transparent: true, opacity: 0.94, envMapIntensity: 0.3 });
const cloud = new T.Group(); MBG.add(cloud);
{ for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1.9, s = 0.5 + rnd() * 0.6, up = rnd();
    const m = new T.Mesh(new T.SphereGeometry(1, 20, 14), cloudMat); m.position.set(Math.cos(a) * r, 0.35 + up * 1.4 * (1 - r / 2.4), Math.sin(a) * r); m.scale.set(s, s * (0.6 + up * 0.6), s); cloud.add(m); }
  const base = new T.Mesh(new T.CylinderGeometry(2.2, 2.0, 0.35, 40), cloudMat); base.position.y = 0.2; cloud.add(base); }
// Strömungslinien in der Ebene der Flugbahn (vom Wolkenfuss hinunter und am Boden nach aussen) und Teilchen darauf
const flowT = tubes(1.6); flowT.renderOrder = 27; MBG.add(flowT);
const flowP = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uPx: smokeU.uPx, uPR: smokeU.uPR, uC: { value: new T.Color(0xd9c7a8) } }, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, toneMapped: false }));
flowP.frustumCulled = false; flowP.renderOrder = 27; MBG.add(flowP);
const windT = tubes(2.6); windT.renderOrder = 33; scene.add(windT);
const pathAll = tubes(1.6); pathAll.renderOrder = 21; scene.add(pathAll);
const pathDone = tubes(3.4); pathDone.renderOrder = 22; scene.add(pathDone);
const mbLab = label('tag', () => V(MBG.userData.xc || 0, CB * 0.55, (MBG.userData.R || 0) * -0.9), () => MBG.visible, 3);
const FLOW = { lines: [], key: '' };
function buildBurst(B) {
  MBG.visible = !!B; windT.visible = !!B; if (!B) return;
  const key = B.xc + '/' + B.dv; if (FLOW.key === key) return; FLOW.key = key;
  MBG.userData = { xc: B.xc, R: B.R };
  rain.position.set(B.xc, CB / 2, B.zc); rain.scale.set(B.R * 0.72, CB, B.R * 0.72); rain.geometry.dispose(); rain.geometry = new T.CylinderGeometry(0.85, 1.0, 1, 48, 1, true);
  rain2.position.set(B.xc, 90, B.zc); rain2.scale.set(B.R * 1.15, 180, B.R * 1.15); rain2.geometry.dispose(); rain2.geometry = new T.CylinderGeometry(0.75, 1.15, 1, 48, 1, true);
  rainTex.repeat.set(14, 6);
  cloud.position.set(B.xc, CB, B.zc); cloud.scale.set(B.R * 1.05, 420, B.R * 1.05);
  // Strömungslinien: Start unter der Wolke, Schritt 1 s, in der Ebene z = zc (beidseits) und schräg dazu
  const lines = [];
  for (const ang of [0, Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4, 3 * Math.PI / 4, -3 * Math.PI / 4]) for (const r0 of [0.12, 0.3, 0.5, 0.7]) {
    let x = B.xc + Math.cos(ang) * r0 * B.R, z = B.zc + Math.sin(ang) * r0 * B.R, y = CB - 80; const p = [V(x, y, z)];
    for (let k = 0; k < 400; k++) { const w = WK.burstWind(B, x, y, z), dt = 2; x += w[0] * dt; y += w[1] * dt; z += w[2] * dt; if (y < 4) y = 4; p.push(V(x, y, z)); if (Math.hypot(x - B.xc, z - B.zc) > B.R * 2.6) break; }
    lines.push({ p, main: Math.abs(Math.sin(ang)) < 0.01 });
  }
  FLOW.lines = lines;
  tubeGeo(lines.filter(l => l.main).map(l => ({ p: l.p, c: '#a08660', a: 0.5, a1: 0.15 })), flowT.geometry);
  const n = lines.reduce((s, l) => s + 10, 0), pos = new Float32Array(n * 3), aA = new Float32Array(n), aS = new Float32Array(n);
  const g = flowP.geometry; g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aA', new T.BufferAttribute(aA, 1)); g.setAttribute('aS', new T.BufferAttribute(aS, 1));
  setLabel(mbLab, `Microburst <small>${(2 * B.R / 1000).toFixed(1)} km across · ${B.dv} kt from headwind to tailwind</small>`, '#7c3aed');
}
// Teilchen wandern auf den Strömungslinien (Zeit in s)
function animFlow(time) {
  if (!MBG.visible || !FLOW.lines.length) return;
  const g = flowP.geometry, pos = g.attributes.position.array, aA = g.attributes.aA.array, aS = g.attributes.aS.array; let n = 0;
  for (let li = 0; li < FLOW.lines.length; li++) { const p = FLOW.lines[li].p, L = p.length - 1;
    for (let j = 0; j < 10; j++) { const f = ((time * 0.6 + j / 10 * L + li * 3.7) % L), i = Math.floor(f), u = f - i, a = p[i], b = p[Math.min(L, i + 1)];
      pos[n * 3] = lerp(a.x, b.x, u); pos[n * 3 + 1] = lerp(a.y, b.y, u); pos[n * 3 + 2] = lerp(a.z, b.z, u);
      aA[n] = 0.5 * Math.sin(Math.PI * f / L); aS[n] = 38; n++; } }
  g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aS.needsUpdate = true;
}
// Pfeile für den Wind entlang der Flugbahn (alle 250 m): grün Gegenwind, rot Rückenwind, violett Abwind
function buildWindArrows(R) {
  const L = []; if (!R.B) { tubeGeo(L, windT.geometry); return; }
  let lastX = -1e9;
  for (const p of R.tr) {
    if (p.x - lastX < 250) continue; lastX = p.x;
    const sp = Math.hypot(p.wx, p.wy); if (sp < 1.2) continue;
    const k = 14, a = V(p.x, p.y + 8, p.z), e = V(p.x + p.wx * k, p.y + 8 + p.wy * k, p.z);
    const c = p.wy < -Math.abs(p.wx) * 0.8 ? C.dd : p.wx < 0 ? C.hw : C.tw, dx = e.x - a.x, dy = e.y - a.y;
    L.push({ p: [a, e], c, a: 0.95 }); L.push({ p: [V(e.x - dx * 0.25 - dy * 0.15, e.y - dy * 0.25 + dx * 0.15, p.z), e, V(e.x - dx * 0.25 + dy * 0.15, e.y - dy * 0.25 - dx * 0.15, p.z)], c, a: 0.95 });
  }
  tubeGeo(L, windT.geometry);
}
